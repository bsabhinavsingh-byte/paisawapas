import type { DiscoveredAccount, Lang, WorkOwner } from './types';

// ---------------------------------------------------------------------------
// Claim gap analysis :: the actual product.
//
// Reading a PF balance is not a business -- EPFO's own UMANG app does it free.
// This engine is the part worth paying for: given a discovered account and the
// member's situation, it decides WHICH form applies, WHICH documents are
// needed for this specific person, WHAT will get the claim rejected, and WHAT
// it will cost in tax if they file today.
//
// The grounding fact: EPFO rejected roughly 174 lakh of 796 lakh claims in
// FY2024-25 (~22%), having peaked near 34% in 2022-23, overwhelmingly because
// of record mismatches and missing employer action. Every rule below exists to
// catch one of those failure modes BEFORE filing, not after.
//
// Pure functions, no I/O. Fully unit-testable, and reused unchanged by the
// Phase 4 submission flow and the Phase 9 ops panel.
// ---------------------------------------------------------------------------

export type EmploymentStatus =
  | 'employed_elsewhere' // currently contributing to PF at a new employer
  | 'not_working' // between jobs / left the workforce
  | 'retiring'; // at or approaching 58

export type EpfFormId = 'form_19' | 'form_10c' | 'form_10d' | 'form_13';

export interface MemberSituation {
  employmentStatus: EmploymentStatus;
  monthsSinceExit: number | null; // null when the employer never marked an exit
  ageYears: number | null;
}

export interface AccountFacts {
  serviceMonths: number;
  aadhaarSeeded: boolean;
  bankSeeded: boolean;
  panSeeded: boolean;
  employerStatus: 'active' | 'closed' | 'merged';
  exitMarked: boolean;
  balance: number;
}

export type BlockerSeverity = 'blocker' | 'risk' | 'note';

export interface Finding {
  id: string;
  severity: BlockerSeverity;
  owner: WorkOwner;
  title: Record<Lang, string>;
  detail: Record<Lang, string>;
}

export interface RequiredDoc {
  id: string;
  label: Record<Lang, string>;
  why: Record<Lang, string>;
  owner: WorkOwner;
}

export interface ClaimPlan {
  forms: EpfFormId[];
  formLabels: Record<Lang, string>[];
  route: 'online_esign' | 'physical_attested';
  routeReason: Record<Lang, string>;
  findings: Finding[];
  documents: RequiredDoc[];
  requiresHumanOps: boolean;
  humanOpsReasons: string[];
  // EPFO's own citizen-charter benchmark, not a promise of ours.
  agencySlaDays: number;
  tds: TdsAssessment;
  rejectionRisk: 'low' | 'medium' | 'high';
}

export interface TdsAssessment {
  applies: boolean;
  ratePercent: number;
  estimatedAmount: number;
  // The single most valuable thing we can tell someone: sometimes the correct
  // advice is "do not withdraw yet". A product that never says this is not
  // acting for the member.
  avoidable: boolean;
  message: Record<Lang, string>;
}

// ---------------------------------------------------------------------------
// TDS on premature EPF withdrawal (Section 192A).
//
// Service under 5 years and withdrawal over Rs 50,000 attracts TDS: 10% with a
// seeded PAN, 30% (max marginal rate) without one. Continuous service of 5
// years or more is fully exempt. Transferring instead of withdrawing preserves
// service continuity and avoids the deduction entirely.
// ---------------------------------------------------------------------------

const TDS_THRESHOLD = 50_000;
const FIVE_YEARS_MONTHS = 60;

function assessTds(facts: AccountFacts, situation: MemberSituation): TdsAssessment {
  const longService = facts.serviceMonths >= FIVE_YEARS_MONTHS;
  const aboveThreshold = facts.balance > TDS_THRESHOLD;

  if (longService || !aboveThreshold) {
    return {
      applies: false,
      ratePercent: 0,
      estimatedAmount: 0,
      avoidable: false,
      message: longService
        ? {
            en: 'You completed five years of service, so this withdrawal is fully tax-exempt.',
            hi: 'आपकी सेवा पाँच साल पूरी हो चुकी है, इसलिए यह निकासी पूरी तरह कर-मुक्त है।'
          }
        : {
            en: 'This balance is under ₹50,000, so no TDS is deducted.',
            hi: 'यह राशि ₹50,000 से कम है, इसलिए कोई टीडीएस नहीं कटेगा।'
          }
    };
  }

  const ratePercent = facts.panSeeded ? 10 : 30;
  const estimatedAmount = Math.round((facts.balance * ratePercent) / 100);
  // If they could transfer instead of withdraw, the tax is entirely avoidable.
  const avoidable = situation.employmentStatus === 'employed_elsewhere';

  return {
    applies: true,
    ratePercent,
    estimatedAmount,
    avoidable,
    message: facts.panSeeded
      ? {
          en: `Your service here is under five years and the balance is over ₹50,000, so EPFO will deduct 10% TDS — about ₹${estimatedAmount.toLocaleString('en-IN')}.`,
          hi: `यहाँ आपकी सेवा पाँच साल से कम है और राशि ₹50,000 से ज़्यादा, इसलिए ईपीएफओ 10% टीडीएस काटेगा — लगभग ₹${estimatedAmount.toLocaleString('en-IN')}।`
        }
      : {
          en: `Your PAN is not linked to this UAN. Service under five years with a balance over ₹50,000 is taxed at 30% without a PAN — about ₹${estimatedAmount.toLocaleString('en-IN')}. Linking your PAN first cuts this to 10%.`,
          hi: `आपका पैन इस यूएएन से नहीं जुड़ा है। पाँच साल से कम सेवा और ₹50,000 से अधिक राशि पर बिना पैन 30% कर लगता है — लगभग ₹${estimatedAmount.toLocaleString('en-IN')}। पहले पैन जोड़ने पर यह 10% रह जाएगा।`
        }
  };
}

// ---------------------------------------------------------------------------
// Form selection
// ---------------------------------------------------------------------------

const FORM_LABELS: Record<EpfFormId, Record<Lang, string>> = {
  form_19: { en: 'Form 19 — final PF settlement', hi: 'फॉर्म 19 — अंतिम पीएफ निपटान' },
  form_10c: { en: 'Form 10C — EPS withdrawal benefit', hi: 'फॉर्म 10C — ईपीएस निकासी लाभ' },
  form_10d: { en: 'Form 10D — monthly pension', hi: 'फॉर्म 10D — मासिक पेंशन' },
  form_13: { en: 'Form 13 — transfer to your current employer', hi: 'फॉर्म 13 — वर्तमान नियोक्ता को स्थानांतरण' }
};

const TEN_YEARS_MONTHS = 120;

function selectForms(facts: AccountFacts, situation: MemberSituation): EpfFormId[] {
  // Still contributing somewhere else: EPFO does not permit a final settlement.
  // The correct action is a transfer, and it is also the tax-efficient one.
  if (situation.employmentStatus === 'employed_elsewhere') {
    return ['form_13'];
  }

  if (situation.employmentStatus === 'retiring') {
    return facts.serviceMonths >= TEN_YEARS_MONTHS ? ['form_19', 'form_10d'] : ['form_19', 'form_10c'];
  }

  // Not working. PF is withdrawable after two months of unemployment.
  // The pension side depends on service length: ten years or more makes the
  // member pension-eligible and the EPS corpus can no longer be withdrawn as
  // a lump sum -- a rule people routinely get wrong and then get rejected on.
  return facts.serviceMonths >= TEN_YEARS_MONTHS ? ['form_19'] : ['form_19', 'form_10c'];
}

// ---------------------------------------------------------------------------
// Findings :: everything that will stall or sink this claim.
// ---------------------------------------------------------------------------

function buildFindings(facts: AccountFacts, situation: MemberSituation): Finding[] {
  const out: Finding[] = [];

  if (!facts.exitMarked) {
    out.push({
      id: 'exit_not_marked',
      severity: 'blocker',
      owner: 'our_team',
      title: {
        en: 'Your employer never marked your exit date',
        hi: 'आपके नियोक्ता ने आपकी निकास तिथि दर्ज ही नहीं की'
      },
      detail: {
        en: 'EPFO rejects a final settlement outright when no date of exit is recorded. If your employer is reachable we get them to update it; if not, we file the exit-date correction with EPFO on your behalf.',
        hi: 'निकास तिथि दर्ज न हो तो ईपीएफओ अंतिम निपटान सीधे अस्वीकार कर देता है। नियोक्ता से संपर्क हो सका तो हम उनसे अपडेट कराते हैं; नहीं तो आपकी ओर से ईपीएफओ में निकास-तिथि सुधार दाखिल करते हैं।'
      }
    });
  }

  if (!facts.aadhaarSeeded) {
    out.push({
      id: 'aadhaar_not_seeded',
      severity: 'blocker',
      owner: 'you',
      title: {
        en: 'Your Aadhaar is not linked to your UAN',
        hi: 'आपका आधार आपके यूएएन से नहीं जुड़ा है'
      },
      detail: {
        en: 'Without Aadhaar e-KYC you cannot file online at all — the claim has to go on paper with your employer’s attestation, which is slower and far more likely to be rejected. Linking Aadhaar first is almost always worth the delay.',
        hi: 'आधार ई-केवाईसी के बिना ऑनलाइन दावा हो ही नहीं सकता — दावा कागज़ पर, नियोक्ता के सत्यापन के साथ जाएगा, जो धीमा है और अस्वीकृति की आशंका कहीं ज़्यादा। पहले आधार जोड़ना लगभग हमेशा बेहतर रहता है।'
      }
    });
  }

  if (!facts.bankSeeded) {
    out.push({
      id: 'bank_not_seeded',
      severity: 'blocker',
      owner: 'you',
      title: {
        en: 'No verified bank account on your UAN',
        hi: 'आपके यूएएन पर कोई सत्यापित बैंक खाता नहीं है'
      },
      detail: {
        en: 'EPFO pays only into a bank account seeded and approved against your UAN. A wrong IFSC is one of the most common rejection reasons. We check yours against the account before anything is filed.',
        hi: 'ईपीएफओ केवल उसी बैंक खाते में भुगतान करता है जो आपके यूएएन पर दर्ज और स्वीकृत हो। गलत आईएफएससी अस्वीकृति के सबसे आम कारणों में है। दाखिल करने से पहले हम इसे मिलाकर जाँचते हैं।'
      }
    });
  }

  if (facts.employerStatus === 'closed') {
    out.push({
      id: 'employer_closed',
      severity: 'risk',
      owner: 'our_team',
      title: {
        en: 'This employer has shut down',
        hi: 'यह नियोक्ता बंद हो चुका है'
      },
      detail: {
        en: 'A closed company cannot attest anything. The claim goes through EPFO with attestation by a bank manager or gazetted officer instead. We prepare that route and chase the regional office — this is the case people give up on.',
        hi: 'बंद कंपनी कुछ भी सत्यापित नहीं कर सकती। तब दावा बैंक प्रबंधक या राजपत्रित अधिकारी के सत्यापन के साथ ईपीएफओ से होता है। यही रास्ता हम तैयार करते हैं और क्षेत्रीय कार्यालय में पीछा करते हैं — इसी मामले में लोग हार मान लेते हैं।'
      }
    });
  }

  if (facts.employerStatus === 'merged') {
    out.push({
      id: 'employer_merged',
      severity: 'risk',
      owner: 'our_team',
      title: {
        en: 'This employer was merged into another company',
        hi: 'यह नियोक्ता किसी दूसरी कंपनी में मिल गया'
      },
      detail: {
        en: 'The successor company holds the establishment records now. We trace who that is and route the attestation to them, which is the step that usually stalls for months.',
        hi: 'अब स्थापना रिकॉर्ड उत्तराधिकारी कंपनी के पास हैं। हम पता लगाते हैं कि वह कौन है और सत्यापन वहीं भेजते हैं — यही वह चरण है जो आमतौर पर महीनों अटकता है।'
      }
    });
  }

  if (!facts.panSeeded && facts.serviceMonths < FIVE_YEARS_MONTHS && facts.balance > TDS_THRESHOLD) {
    out.push({
      id: 'pan_not_seeded_tds',
      severity: 'risk',
      owner: 'you',
      title: {
        en: 'Linking your PAN first will save you 20% in tax',
        hi: 'पहले पैन जोड़ने से आपका 20% कर बचेगा'
      },
      detail: {
        en: 'Without a seeded PAN this withdrawal is taxed at 30% instead of 10%. Linking PAN takes a few days and is worth far more than the wait.',
        hi: 'पैन दर्ज न हो तो इस निकासी पर 10% के बजाय 30% कर लगता है। पैन जोड़ने में कुछ दिन लगते हैं, पर बचत उससे कहीं ज़्यादा है।'
      }
    });
  }

  if (
    situation.employmentStatus === 'not_working' &&
    situation.monthsSinceExit !== null &&
    situation.monthsSinceExit < 2
  ) {
    out.push({
      id: 'two_month_wait',
      severity: 'blocker',
      owner: 'you',
      title: {
        en: 'You must be out of work for two months before final settlement',
        hi: 'अंतिम निपटान से पहले दो महीने बेरोज़गार रहना ज़रूरी है'
      },
      detail: {
        en: 'EPFO requires a two-month gap after your exit date before a final PF settlement can be filed. Filing early is an automatic rejection. We will hold your claim and file it the day you become eligible.',
        hi: 'ईपीएफओ अंतिम पीएफ निपटान के लिए निकास तिथि के बाद दो महीने का अंतराल माँगता है। जल्दी दाखिल करना सीधी अस्वीकृति है। हम आपका दावा रोककर पात्रता वाले दिन दाखिल करेंगे।'
      }
    });
  }

  if (facts.serviceMonths >= TEN_YEARS_MONTHS && situation.employmentStatus !== 'employed_elsewhere') {
    out.push({
      id: 'eps_locked_pension',
      severity: 'note',
      owner: 'automated',
      title: {
        en: 'Your pension cannot be withdrawn — and you would not want to',
        hi: 'आपकी पेंशन निकाली नहीं जा सकती — और निकालना ठीक भी नहीं'
      },
      detail: {
        en: 'Past ten years of service you are pension-eligible, so the EPS portion stays put and pays you monthly from 58. Only the PF portion is withdrawable now. Claims that ask for both get rejected.',
        hi: 'दस साल की सेवा के बाद आप पेंशन के पात्र हैं, इसलिए ईपीएस हिस्सा वहीं रहता है और 58 से मासिक भुगतान देता है। अभी केवल पीएफ हिस्सा निकाला जा सकता है। दोनों माँगने वाले दावे अस्वीकार होते हैं।'
      }
    });
  }

  if (situation.employmentStatus === 'employed_elsewhere') {
    out.push({
      id: 'transfer_not_withdraw',
      severity: 'note',
      owner: 'automated',
      title: {
        en: 'Transfer this, do not withdraw it',
        hi: 'इसे स्थानांतरित करें, निकालें नहीं'
      },
      detail: {
        en: 'You are contributing to PF at a new job, so EPFO will not settle this account. Transferring keeps your service continuous, which protects your pension eligibility and avoids tax entirely.',
        hi: 'आप नई नौकरी में पीएफ दे रहे हैं, इसलिए ईपीएफओ यह खाता निपटाएगा नहीं। स्थानांतरण से आपकी सेवा निरंतर रहती है, जिससे पेंशन पात्रता बचती है और कर पूरी तरह टल जाता है।'
      }
    });
  }

  return out;
}

// ---------------------------------------------------------------------------
// Documents :: person-specific, never a generic checklist.
// ---------------------------------------------------------------------------

function buildDocuments(facts: AccountFacts, forms: EpfFormId[], route: ClaimPlan['route']): RequiredDoc[] {
  const docs: RequiredDoc[] = [];

  docs.push({
    id: 'aadhaar',
    label: { en: 'Aadhaar card (front)', hi: 'आधार कार्ड (सामने)' },
    why: {
      en: 'Identity check against your UAN record. The name must match exactly.',
      hi: 'आपके यूएएन रिकॉर्ड से पहचान मिलान। नाम बिल्कुल वही होना चाहिए।'
    },
    owner: 'you'
  });

  docs.push({
    id: 'pan',
    label: { en: 'PAN card', hi: 'पैन कार्ड' },
    why:
      facts.serviceMonths < FIVE_YEARS_MONTHS
        ? {
            en: 'Keeps TDS at 10% instead of 30% on a withdrawal before five years of service.',
            hi: 'पाँच साल से कम सेवा पर निकासी में टीडीएस 30% के बजाय 10% रखता है।'
          }
        : {
            en: 'Standard identity proof on the claim form.',
            hi: 'दावा फॉर्म पर सामान्य पहचान प्रमाण।'
          },
    owner: 'you'
  });

  docs.push({
    id: 'bank_proof',
    label: { en: 'Cancelled cheque or bank passbook front page', hi: 'रद्द चेक या बैंक पासबुक का पहला पृष्ठ' },
    why: {
      en: 'Your name, account number and IFSC must be legible. A wrong IFSC is one of the most common rejection causes.',
      hi: 'नाम, खाता संख्या और आईएफएससी स्पष्ट दिखने चाहिए। गलत आईएफएससी अस्वीकृति के सबसे आम कारणों में है।'
    },
    owner: 'you'
  });

  if (forms.includes('form_19') && facts.serviceMonths < FIVE_YEARS_MONTHS) {
    docs.push({
      id: 'form_15g',
      label: { en: 'Form 15G / 15H', hi: 'फॉर्म 15G / 15H' },
      why: {
        en: 'If your total income for the year is below the taxable limit, this stops the TDS deduction altogether. We fill it and tell you whether you qualify.',
        hi: 'यदि वर्ष की कुल आय कर-योग्य सीमा से कम है, तो यह टीडीएस कटौती पूरी तरह रोक देता है। हम इसे भरते हैं और बताते हैं कि आप पात्र हैं या नहीं।'
      },
      owner: 'automated'
    });
  }

  if (route === 'physical_attested') {
    docs.push({
      id: 'attestation',
      label:
        facts.employerStatus === 'active'
          ? { en: 'Employer attestation on the printed form', hi: 'छपे फॉर्म पर नियोक्ता का सत्यापन' }
          : {
              en: 'Attestation by a bank manager or gazetted officer',
              hi: 'बैंक प्रबंधक या राजपत्रित अधिकारी द्वारा सत्यापन'
            },
      why:
        facts.employerStatus === 'active'
          ? {
              en: 'A paper claim needs your old employer’s signature and stamp. We chase them for it.',
              hi: 'कागज़ी दावे पर पुराने नियोक्ता के हस्ताक्षर और मुहर चाहिए। हम उनसे यह लेते हैं।'
            }
          : {
              en: 'Your employer no longer exists, so EPFO accepts attestation from a bank manager or gazetted officer instead. We prepare the form and tell you exactly who can sign it.',
              hi: 'आपका नियोक्ता अब नहीं है, इसलिए ईपीएफओ बैंक प्रबंधक या राजपत्रित अधिकारी का सत्यापन स्वीकार करता है। हम फॉर्म तैयार कर बताते हैं कि कौन हस्ताक्षर कर सकता है।'
            },
      owner: facts.employerStatus === 'active' ? 'our_team' : 'you'
    });
  }

  return docs;
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

export function buildClaimPlan(facts: AccountFacts, situation: MemberSituation): ClaimPlan {
  const forms = selectForms(facts, situation);
  const route: ClaimPlan['route'] = facts.aadhaarSeeded ? 'online_esign' : 'physical_attested';

  const routeReason: Record<Lang, string> = facts.aadhaarSeeded
    ? {
        en: 'Your UAN is Aadhaar-verified, so this can be filed online and e-signed. This is the fast path.',
        hi: 'आपका यूएएन आधार-सत्यापित है, इसलिए यह ऑनलाइन दाखिल कर ई-साइन किया जा सकता है। यही तेज़ रास्ता है।'
      }
    : {
        en: 'Your UAN is not Aadhaar-verified, so this claim has to be filed on paper with attestation. We prepare the filled form and tell you exactly where to submit it.',
        hi: 'आपका यूएएन आधार-सत्यापित नहीं है, इसलिए यह दावा कागज़ पर सत्यापन के साथ दाखिल होगा। हम भरा हुआ फॉर्म तैयार कर बताते हैं कि कहाँ जमा करना है।'
      };

  const findings = buildFindings(facts, situation);
  const documents = buildDocuments(facts, forms, route);
  const tds = assessTds(facts, situation);

  const humanOpsReasons = findings.filter((f) => f.owner === 'our_team').map((f) => f.id);

  const blockers = findings.filter((f) => f.severity === 'blocker').length;
  const risks = findings.filter((f) => f.severity === 'risk').length;
  const rejectionRisk: ClaimPlan['rejectionRisk'] =
    blockers > 0 ? 'high' : risks > 0 ? 'medium' : 'low';

  // EPFO citizen-charter benchmarks. Displayed as the agency's timeline.
  const agencySlaDays = forms.includes('form_13') ? 20 : route === 'online_esign' ? 20 : 30;

  return {
    forms,
    formLabels: forms.map((f) => FORM_LABELS[f]),
    route,
    routeReason,
    findings,
    documents,
    requiresHumanOps: humanOpsReasons.length > 0,
    humanOpsReasons,
    agencySlaDays,
    tds,
    rejectionRisk
  };
}

// Bridge from a discovery result to gap-analysis input. Keeps the loose-typed
// `signals` bag confined to this one function.
export function factsFromAccount(account: DiscoveredAccount): AccountFacts {
  const s = account.signals;
  const from = account.servicePeriodFrom ? new Date(account.servicePeriodFrom) : null;
  const to = account.servicePeriodTo ? new Date(account.servicePeriodTo) : null;

  const serviceMonths =
    from && to ? Math.max(0, Math.round((to.getTime() - from.getTime()) / (30.44 * 864e5))) : 0;

  return {
    serviceMonths,
    aadhaarSeeded: s.aadhaarSeeded === true,
    bankSeeded: s.bankSeeded === true,
    panSeeded: s.panSeeded === true,
    employerStatus:
      s.employerStatus === 'closed' || s.employerStatus === 'merged' ? s.employerStatus : 'active',
    exitMarked: Boolean(s.exitedOn),
    balance: account.amountMin ?? 0
  };
}

export function monthsSince(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return Math.max(0, Math.round((Date.now() - d.getTime()) / (30.44 * 864e5)));
}
