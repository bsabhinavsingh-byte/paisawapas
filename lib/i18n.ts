import type { Lang } from './types';

// English + Hindi from day one. Flat keys, no interpolation library: values that
// vary are passed as {0}, {1} placeholders and filled by t().

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी' }
];

type Dict = Record<string, string>;

const en: Dict = {
  'brand.name': 'PaisaWapas',
  'brand.tagline': 'We find it. We finish it.',

  'nav.how': 'How it works',
  'nav.trust': 'Why trust us',
  'nav.cta': 'Check my PF',

  'hero.headline': 'We find it. We finish it.',
  'hero.sub':
    'Finding your old PF is the easy half — EPFO’s own app does that. The hard half is that roughly one in five claims gets rejected, usually over a mismatched name or a date your employer never filed. That half is what we do.',
  'hero.stat.title': 'EPFO rejected about 174 lakh of 796 lakh claims last year',
  'hero.stat.note':
    'Source: EPFO Annual Report, FY 2024-25 — roughly 22% of claims rejected, down from about 34% in 2022-23. Rejections are attributed overwhelmingly to mismatched member records and missing employer action. Unclaimed-balance totals cited elsewhere on this site come from the RBI Annual Report 2023-24 and IEPFA disclosures.',
  'hero.cta': 'Check my PF — Free',
  'hero.cta.sub': 'No signup. No fee to look.',

  'trust.1.title': 'No fee unless money reaches your account',
  'trust.1.body':
    'We charge 10% of what you actually recover, capped at ₹5,000 per claim. Nothing upfront, nothing if the claim fails.',
  'trust.2.title': 'A registered claims facilitator — not a government body',
  'trust.2.body':
    'PaisaWapas is a private company. We act on your behalf with your written authorisation. We are not EPFO, RBI, IRDAI or any government department, and we cannot influence their decisions.',
  'trust.3.title': 'Your data, in plain language',
  'trust.3.body':
    'We use your name, date of birth and PAN only to identify your accounts. PAN and date of birth are encrypted. We never sell your data, never share it with advertisers, and delete abandoned searches after 180 days.',

  'split.title': 'What is automatic, and what we chase for you',
  'split.sub':
    'This is the honest version. Some of this is software. Some of it is a person on the phone to your old employer’s HR. We tell you which is which before you start, not after.',
  'split.automated': 'Automatic',
  'split.automated.sub': 'Software does it, in seconds',
  'split.ourteam': 'Our team chases it',
  'split.ourteam.sub': 'A real person, over days or weeks',
  'split.you': 'Only you can do it',
  'split.you.sub': 'Needs your OTP, signature or visit',

  'split.a1.label': 'Reading your PF passbook',
  'split.a1.detail': 'Once you authorise the session, we parse every employer, every stint, every balance.',
  'split.a2.label': 'Working out the right form',
  'split.a2.detail': 'Form 19, 10C or 13 — chosen from your employment status, KYC and account age.',
  'split.a3.label': 'Filling the claim form',
  'split.a3.detail': 'Your details are read off your documents and put into the actual EPFO PDF.',
  'split.a4.label': 'Watching for status changes',
  'split.a4.detail': 'We poll your claim and message you on WhatsApp the day anything moves.',

  'split.o1.label': 'Chasing your old employer for attestation',
  'split.o1.detail':
    'If your company has closed, merged, or simply will not respond, a person from our team calls and emails them until we get it.',
  'split.o2.label': 'Refiling a rejected claim',
  'split.o2.detail':
    'EPFO rejections are often one wrong field. We read the rejection reason, fix it and refile — we do not hand you back a PDF and wish you luck.',
  'split.o3.label': 'Legal-heir cases',
  'split.o3.detail':
    'When the account holder has passed away, the paperwork is heavier. We walk your family through succession documents one at a time.',

  'split.y1.label': 'Authorising the EPFO connection',
  'split.y1.detail':
    'EPFO only opens a passbook to the member. You enter your own OTP — we cannot and would not do this without you.',
  'split.y2.label': 'Signing the claim',
  'split.y2.detail':
    'If your UAN is Aadhaar-linked you e-sign in the app. If not, you sign a printed form and submit it — we tell you exactly where.',
  'split.y3.label': 'Confirming the money landed',
  'split.y3.detail': 'You tell us when it arrives. That is the only moment our fee becomes payable.',

  'sources.title': 'What we can check today',
  'sources.live': 'Live now',
  'sources.soon': 'Coming next',
  'sources.epf.name': 'EPF (Provident Fund)',
  'sources.epf.what':
    'Money sitting in PF accounts from jobs you have left. The single largest pool, and the one we handle end to end.',

  'disclaimer.persistent':
    'PaisaWapas is a private claims facilitator, not a government body. Processing timelines are set by EPFO and other agencies, not by us. We charge a fee only after money reaches your account.',

  'consent.title': 'Before we connect to your UAN',
  'consent.sub':
    'Please read these. Each one is a separate permission, and we log the moment you give it. You can withdraw any of them later by writing to us.',
  'consent.identity_use': 'Use my name, date of birth and PAN to identify my PF accounts.',
  'consent.authorised_session':
    'Let PaisaWapas read my EPFO passbook during a session that I authorise with my own OTP.',
  'consent.store_encrypted':
    'Store my details securely, encrypted, and delete them if I abandon this search for 180 days.',
  'consent.not_government':
    'I understand PaisaWapas is a private company acting on my behalf, and is not EPFO or any government body.',
  'consent.contact_by_whatsapp': 'Contact me on WhatsApp and SMS about this claim.',
  'consent.accept_all': 'Accept all and continue',
  'consent.incomplete': 'Please accept every item — we cannot proceed on partial permission.',

  'wizard.step': 'Step {0} of {1}',
  'wizard.back': 'Back',
  'wizard.continue': 'Continue',

  'identity.title': 'Your details',
  'identity.sub': 'Exactly as they appear on your PF record — a mismatch is the most common reason a claim stalls.',
  'identity.name': 'Full name',
  'identity.dob': 'Date of birth',
  'identity.phone': 'Your mobile number (for us to reach you)',
  'identity.pan': 'PAN (optional, improves the match)',
  'identity.pan.help': 'We use PAN only to find your UAN and match your accounts.',

  'situation.title': 'Where are you now?',
  'situation.sub':
    'This decides which form you actually need. Getting it wrong is one of the most common reasons EPFO rejects a claim.',
  'situation.employed_elsewhere': 'I have a new job with PF',
  'situation.employed_elsewhere.detail':
    'You are contributing to PF somewhere else. EPFO will not settle this account — it has to be transferred, which is also the tax-free option.',
  'situation.not_working': 'I am not working right now',
  'situation.not_working.detail':
    'Between jobs, or out of the workforce. You can withdraw two months after your exit date.',
  'situation.retiring': 'I am retiring, or already 58',
  'situation.retiring.detail':
    'Different forms apply, and your pension may be payable monthly rather than as a lump sum.',

  'uan.title': 'Your UAN',
  'uan.sub': 'Your 12-digit Universal Account Number. It is on your payslip, or in any EPFO SMS.',
  'uan.field': 'UAN',
  'uan.unknown': 'I don’t know my UAN',
  'uan.lookup.title': 'Find my UAN',
  'uan.lookup.sub': 'We can look up your UAN from your PAN. This still needs your own OTP at the next step.',
  'uan.lookup.action': 'Find my UAN',
  'uan.lookup.found': 'Found your UAN: {0}',
  'uan.lookup.notfound': 'No UAN is linked to that PAN in EPFO’s records. Try entering your UAN directly.',
  'uan.back': 'Enter UAN instead',

  'connect.title': 'Connect your UAN',
  'connect.sub':
    'EPFO opens a passbook only to its member. We will ask EPFO to send a code to your registered mobile — you enter it, and we read the passbook in that authorised session. We never access anyone’s account without them.',
  'connect.action': 'Send me the EPFO code',
  'connect.otp.title': 'Enter the EPFO code',
  'connect.otp.sub': 'EPFO sent a code to {0} — the mobile in your UAN record, not the number you gave us. Expires in 5 minutes.',
  'connect.otp.mismatch': 'Not your number? It has to be changed on the EPFO member portal first — we cannot change it for you.',
  'connect.otp.field': 'Code from EPFO',
  'connect.otp.action': 'Connect and read my passbook',
  'connect.progress.sending': 'Asking EPFO for a verification code…',
  'connect.progress.reading': 'Reading your passbook…',
  'connect.progress.slow': 'EPFO is being slow. We will stop and tell you at 30 seconds.',
  'connect.mock.hint': 'Sample mode: the code is {0}. Try UAN 100200300400, 100200300401, 100200300402 or 100200300403.',

  'result.matched.title': 'We found your money',
  'result.partial.title': 'We found your accounts',
  'result.none.title': 'Nothing sitting in EPF right now',
  'result.total': 'Total found',
  'result.approx': 'Estimated range',
  'result.employer': 'Employer',
  'result.period': 'Service period',
  'result.balance': 'Balance',
  'result.exact': 'Exact, from your passbook',
  'result.range': 'Range — passbook does not publish a figure for this account',
  'result.present': 'present',
  'result.employer.closed': 'This company has closed — we will chase the attestation for you',
  'result.employer.merged': 'This company was merged — we will trace the successor for you',
  'result.next': 'See what it takes to claim this',
  'result.none.body':
    'Your UAN is active, but every PF account under it has already been settled. That is good news — nothing of yours is stuck here.',

  'nomatch.title': 'We check EPF only right now',
  'nomatch.body':
    'Banks, insurance, mutual funds and shares are next. If your money is sitting in one of those, tell us where to reach you and we will come back the day we can check it.',
  'nomatch.cta': 'Tell me when you can check these',
  'waitlist.phone': 'Mobile number',
  'waitlist.name': 'Name (optional)',
  'waitlist.sources': 'What should we check for you?',
  'waitlist.submit': 'Add me to the list',
  'waitlist.done': 'Done. We will message you on WhatsApp the day each one goes live.',

  'error.generic': 'Something went wrong at our end. Nothing was lost — please try again.',
  'error.retry': 'Try again',

  'reason.uan_not_found_for_details':
    'We could not find a UAN for these details. Check your PAN, or enter your UAN directly.',
  'reason.no_epfo_record': 'No EPFO record is linked to that UAN.',
  'reason.challenge_expired': 'This verification has expired. Start the connection again.',
  'reason.too_many_attempts': 'Too many incorrect codes. Start the connection again.',
  'reason.otp_mismatch': 'That code did not match. Check the SMS from EPFO and try again.',
  'reason.passbook_unreadable': 'The EPFO passbook could not be read.',
  'reason.portal_timeout':
    'EPFO did not respond in time. This is usually temporary, so try again in a minute.',
  'reason.not_configured': 'The live EPFO connection is not set up yet.',
  'reason.all_accounts_settled':
    'Your UAN is active, but every PF account under it has already been settled.',
  'reason.figure_not_published':
    'Your passbook does not publish a settled figure for one of these accounts, so we are showing a range estimated from your contribution history.',

  'est.title': 'How much PF might be sitting there?',
  'est.sub':
    'Three numbers, no signup, nothing stored. This is an estimate — connect your UAN afterwards for the exact figure from EPFO.',
  'est.basic': 'Last monthly basic + DA at that job',
  'est.basic.help': 'Basic salary plus dearness allowance, not your full CTC.',
  'est.years': 'Years you worked there',
  'est.since': 'Years since you left',
  'est.calculate': 'Estimate my PF',
  'est.result.title': 'Roughly what should be there',
  'est.result.epf': 'PF you can withdraw',
  'est.result.eps': 'Pension (EPS) share',
  'est.result.interest': 'Of that, interest earned since you left',
  'est.result.eps.locked':
    'You crossed ten years of service, so the pension share is not withdrawable — it pays you monthly from age 58 instead.',
  'est.result.eps.free': 'Under ten years of service, so the pension share can be withdrawn too.',
  'est.disclaimer':
    'An estimate from statutory contribution rates and the current 8.25% EPF interest rate. It cannot know gaps in contribution, past withdrawals, or months your employer did not deposit. The real figure comes from your passbook.',
  'est.cta': 'Get the exact figure from EPFO',
  'est.cta.sub': 'Takes about a minute. Needs an OTP that EPFO sends to you.',
  'est.nothing': 'Enter your salary and years to see an estimate.',

  'plan.title': 'What it takes to claim this',
  'plan.form': 'The form you need',
  'plan.route': 'How it gets filed',
  'plan.route.online': 'Online, e-signed',
  'plan.route.physical': 'On paper, with attestation',
  'plan.risk': 'Rejection risk',
  'plan.risk.low': 'Low',
  'plan.risk.medium': 'Medium',
  'plan.risk.high': 'High',
  'plan.risk.sub':
    'EPFO rejected about 22% of all claims last year, almost always for exactly these reasons. This is what we check before filing.',
  'plan.blockers': 'Must be fixed before filing',
  'plan.risks': 'Will slow this down',
  'plan.notes': 'Worth knowing',
  'plan.docs': 'Documents needed — yours specifically',
  'plan.tds': 'Tax on this withdrawal',
  'plan.tds.avoidable': 'You can avoid this tax entirely',
  'plan.sla': 'EPFO’s own benchmark once filed correctly',
  'plan.sla.days': '{0} days',
  'plan.humanops': 'We handle this part for you',
  'plan.start': 'Start my claim',
  'plan.start.sub': 'Free to start. We charge only if money reaches your account.',

  'fee.title': 'What this would cost you',
  'fee.recovered': 'If we recover',
  'fee.fee': 'Our fee',
  'fee.keep': 'You keep',
  'fee.capped': 'Capped — our fee never exceeds ₹{0} per claim',
  'fee.effective': 'Effective rate {0}%',
  'fee.none': 'If nothing is recovered, you pay nothing.',
  'fee.combined.title': 'Total fee across all {0} accounts',
  'fee.combined.note':
    'The ₹{0} cap applies per claim, and each PF account is filed as its own claim. Here is the combined figure so there is no surprise later.',
  'fee.combined.keep': 'Combined, you keep',

  'trust.never.title': 'What we will never ask you for',
  'trust.never.sub':
    'This industry has a scam problem. These are the lines we do not cross — if anyone claiming to be us asks for these, it is not us.',
  'trust.diy.title': 'You can do this yourself, free',
  'trust.diy.sub':
    'We would rather tell you than have you find out later. Here is the whole process, and an honest view of when we are worth paying for.',
  'trust.diy.cta': 'Read the free DIY guide',

  'compare.title': 'Us, a local agent, or yourself',
  'compare.diy': 'Do it yourself',
  'compare.agent': 'Local PF agent',
  'compare.us': 'PaisaWapas',
  'compare.cost': 'Cost',
  'compare.time': 'Your time',
  'compare.rejection': 'If it gets rejected',
  'compare.transparency': 'Transparency',

  'nav.guide': 'Free guide',

  'cc.title': 'Will your PF claim get rejected?',
  'cc.sub':
    'About one in five EPF claims is rejected, almost always for something the member could have fixed first. Answer seven questions and find out which ones apply to you. No signup, no UAN, no OTP — nothing you type here leaves your phone.',
  'cc.free': 'Free, and it stays free. This part of what we do costs you nothing.',
  'cc.q.situation': 'Where are you now?',
  'cc.q.service': 'How long did you work at that employer?',
  'cc.q.service.help': 'Roughly is fine. Five years is the line that decides whether tax applies.',
  'cc.q.balance': 'Roughly how much is in that account?',
  'cc.q.balance.help': 'A rough figure is fine — it only decides whether tax rules kick in.',
  'cc.q.employer': 'Is that employer still operating?',
  'cc.q.employer.active': 'Yes, still running',
  'cc.q.employer.closed': 'No, it shut down',
  'cc.q.employer.merged': 'It merged into another company',
  'cc.q.aadhaar': 'Is your Aadhaar linked and verified on your UAN?',
  'cc.q.bank': 'Is your bank account verified on your UAN?',
  'cc.q.pan': 'Is your PAN linked to your UAN?',
  'cc.q.exit': 'Has your employer marked your date of exit?',
  'cc.yes': 'Yes',
  'cc.no': 'No',
  'cc.unsure': 'Not sure',
  'cc.kyc.where':
    'All three are on one screen: log in at the EPFO member portal and open Manage → KYC.',
  'cc.exit.where': 'Check Manage → Mark Exit on the same portal.',
  'cc.run': 'Show me what would go wrong',
  'cc.again': 'Change my answers',
  'cc.unsure.flag':
    'You weren’t sure about this one, so we assumed the worse case. Check it on the EPFO portal — if it is already done, ignore this item.',
  'cc.unsure.count':
    'You answered “not sure” to {0} question(s). Those are marked below. Checking them takes two minutes and changes the answer.',
  'cc.result.title': 'Your claim, before you file it',
  'cc.result.clean':
    'Nothing here should stop your claim. File it yourself on the EPFO portal — you do not need us, and we would rather tell you that.',
  'cc.result.issues':
    'Here is what would have gone wrong, in the order it matters. Fix the blockers first.',
  'cc.print': 'Print or save this',
  'cc.help.title': 'Want us to handle it instead?',
  'cc.help.sub':
    'If the list above involves chasing a dead employer or refiling a rejection, that is the part we do. Fee only if money reaches your account.',
  'cc.help.cta': 'See what that costs',
  'cc.disclaimer':
    'Based on the answers you gave, not on your actual EPFO record. We cannot see your account from here. Rules described are EPFO’s and the Income Tax Act’s, current as of August 2026.',

  'nav.checker': 'Rejection check',

  'legal.privacy.title': 'Privacy',
  'legal.privacy.intro':
    'What we collect, why, how long we keep it, and how to make us delete it. Written to be read, not to be skipped.',
  'legal.terms.title': 'Terms and fee agreement',
  'legal.terms.intro':
    'What we do for you, what we genuinely cannot do, and exactly what it costs. You accept this before any claim is filed, never after.',
  'legal.fees.title': 'Fees',
  'legal.fees.intro':
    'One number, capped, charged only after money reaches your account. Below is the calculator and an honest comparison — including where a flat-fee consultant beats us.',
  'legal.fees.terms': 'Read the full fee agreement',

  'error.title': 'Something broke at our end',
  'error.body':
    'Your data is safe and nothing was lost. This was our fault, not yours — try again, and tell us if it keeps happening.',
  'error.home': 'Back to the start',
  'notfound.title': 'That page does not exist',
  'notfound.body': 'The link may be old or mistyped. Everything still works from here.',

  'footer.rights': 'PaisaWapas is a registered claims facilitator. Not affiliated with any government body.',
  'footer.privacy': 'Privacy',
  'footer.terms': 'Terms',
  'footer.fees': 'Fees'
};

const hi: Dict = {
  'brand.name': 'पैसावापस',
  'brand.tagline': 'हम ढूंढते हैं। हम पूरा भी करते हैं।',

  'nav.how': 'यह कैसे काम करता है',
  'nav.trust': 'हम पर भरोसा क्यों',
  'nav.cta': 'मेरा पीएफ देखें',

  'hero.headline': 'हम ढूंढते हैं। हम पूरा भी करते हैं।',
  'hero.sub':
    'पुराना पीएफ ढूंढना आसान हिस्सा है — वह तो ईपीएफओ का अपना ऐप भी कर देता है। मुश्किल यह है कि हर पांच में से लगभग एक दावा अस्वीकार हो जाता है — अक्सर नाम के फ़र्क़ या उस तारीख़ से जो नियोक्ता ने दर्ज ही नहीं की। वही आधा काम हम करते हैं।',
  'hero.stat.title': 'पिछले साल ईपीएफओ ने 796 लाख में से लगभग 174 लाख दावे अस्वीकार किए',
  'hero.stat.note':
    'स्रोत: ईपीएफओ वार्षिक रिपोर्ट, वित्त वर्ष 2024-25 — लगभग 22% दावे अस्वीकृत, जो 2022-23 के लगभग 34% से कम है। अस्वीकृति का कारण मुख्यतः रिकॉर्ड में फ़र्क़ और नियोक्ता की निष्क्रियता बताया गया है। इस साइट पर दिए अदावाकृत राशि के आंकड़े आरबीआई वार्षिक रिपोर्ट 2023-24 और IEPFA प्रकटन से हैं।',
  'hero.cta': 'मेरा पीएफ देखें — मुफ़्त',
  'hero.cta.sub': 'न साइनअप। देखने का कोई शुल्क नहीं।',

  'trust.1.title': 'पैसा खाते में आए बिना कोई शुल्क नहीं',
  'trust.1.body':
    'जो पैसा वाकई वापस मिलता है, उसका 10% — अधिकतम ₹5,000 प्रति दावा। पहले कुछ नहीं, और दावा असफल हो तो कुछ नहीं।',
  'trust.2.title': 'पंजीकृत दावा सुविधाकर्ता — सरकारी संस्था नहीं',
  'trust.2.body':
    'पैसावापस एक निजी कंपनी है। हम आपकी लिखित अनुमति से आपकी ओर से काम करते हैं। हम ईपीएफओ, आरबीआई, आईआरडीएआई या कोई सरकारी विभाग नहीं हैं, और उनके निर्णय पर हमारा कोई प्रभाव नहीं।',
  'trust.3.title': 'आपका डेटा, सीधी भाषा में',
  'trust.3.body':
    'आपका नाम, जन्मतिथि और पैन सिर्फ़ आपके खाते पहचानने के लिए। पैन और जन्मतिथि एन्क्रिप्टेड रहते हैं। हम आपका डेटा न बेचते हैं, न विज्ञापनदाताओं को देते हैं, और अधूरी खोज 180 दिन बाद मिटा देते हैं।',

  'split.title': 'क्या अपने आप होता है, और किसका पीछा हम करते हैं',
  'split.sub':
    'यह ईमानदार तस्वीर है। कुछ काम सॉफ़्टवेयर करता है। कुछ में हमारा आदमी आपके पुराने एचआर को फ़ोन करता है। कौन सा क्या है, यह हम शुरू से बताते हैं — बाद में नहीं।',
  'split.automated': 'अपने आप',
  'split.automated.sub': 'सॉफ़्टवेयर, कुछ सेकंड में',
  'split.ourteam': 'हमारी टीम पीछा करती है',
  'split.ourteam.sub': 'असली इंसान, दिनों या हफ़्तों में',
  'split.you': 'सिर्फ़ आप कर सकते हैं',
  'split.you.sub': 'आपका ओटीपी, हस्ताक्षर या जाना ज़रूरी',

  'split.a1.label': 'आपकी पीएफ पासबुक पढ़ना',
  'split.a1.detail': 'आपकी अनुमति के बाद हम हर नियोक्ता, हर अवधि, हर बैलेंस निकाल लेते हैं।',
  'split.a2.label': 'सही फॉर्म तय करना',
  'split.a2.detail': 'फॉर्म 19, 10C या 13 — आपकी नौकरी की स्थिति, केवाईसी और खाते की उम्र से तय।',
  'split.a3.label': 'दावा फॉर्म भरना',
  'split.a3.detail': 'आपके दस्तावेज़ों से जानकारी पढ़कर असली ईपीएफओ पीडीएफ में भरी जाती है।',
  'split.a4.label': 'स्थिति पर नज़र',
  'split.a4.detail': 'हम आपके दावे की जाँच करते रहते हैं और कुछ भी बदले उसी दिन व्हाट्सएप पर बताते हैं।',

  'split.o1.label': 'पुराने नियोक्ता से सत्यापन कराना',
  'split.o1.detail':
    'कंपनी बंद हो गई, किसी में मिल गई, या जवाब ही नहीं देती — तो हमारी टीम का इंसान फ़ोन और ईमेल करता रहता है जब तक काम न हो।',
  'split.o2.label': 'अस्वीकृत दावा दोबारा भरना',
  'split.o2.detail':
    'ईपीएफओ की अस्वीकृति अक्सर एक गलत खाने की वजह से होती है। हम कारण पढ़ते हैं, ठीक करते हैं, दोबारा भरते हैं — आपको पीडीएफ थमा कर छोड़ नहीं देते।',
  'split.o3.label': 'कानूनी वारिस के मामले',
  'split.o3.detail':
    'खाताधारक के निधन के बाद कागज़ी काम भारी होता है। हम आपके परिवार को एक-एक दस्तावेज़ समझाते हुए साथ चलते हैं।',

  'split.y1.label': 'ईपीएफओ कनेक्शन की अनुमति',
  'split.y1.detail':
    'ईपीएफओ पासबुक सिर्फ़ सदस्य को दिखाता है। ओटीपी आप खुद डालते हैं — आपके बिना हम यह न कर सकते हैं, न करेंगे।',
  'split.y2.label': 'दावे पर हस्ताक्षर',
  'split.y2.detail':
    'यूएएन आधार से जुड़ा है तो ऐप में ई-साइन। नहीं जुड़ा तो छपे फॉर्म पर हस्ताक्षर — कहाँ जमा करना है, हम ठीक-ठीक बताते हैं।',
  'split.y3.label': 'पैसा आने की पुष्टि',
  'split.y3.detail': 'पैसा आने पर आप हमें बताते हैं। हमारा शुल्क सिर्फ़ उसी क्षण देय होता है।',

  'sources.title': 'आज हम क्या जाँच सकते हैं',
  'sources.live': 'अभी उपलब्ध',
  'sources.soon': 'आगे आ रहा है',
  'sources.epf.name': 'ईपीएफ (भविष्य निधि)',
  'sources.epf.what':
    'छोड़ी हुई नौकरियों के पीएफ खातों में पड़ा पैसा। सबसे बड़ा हिस्सा, और यही हम शुरू से आख़िर तक संभालते हैं।',

  'disclaimer.persistent':
    'पैसावापस एक निजी दावा सुविधाकर्ता है, सरकारी संस्था नहीं। समय-सीमा ईपीएफओ और अन्य एजेंसियाँ तय करती हैं, हम नहीं। शुल्क तभी, जब पैसा आपके खाते में पहुँचे।',

  'consent.title': 'आपके यूएएन से जुड़ने से पहले',
  'consent.sub':
    'कृपया इन्हें पढ़ें। हर एक अलग अनुमति है, और आपके देने का समय हम दर्ज करते हैं। बाद में लिखकर आप कोई भी अनुमति वापस ले सकते हैं।',
  'consent.identity_use': 'मेरे पीएफ खाते पहचानने के लिए मेरा नाम, जन्मतिथि और पैन इस्तेमाल करें।',
  'consent.authorised_session':
    'मेरे अपने ओटीपी से अधिकृत सत्र के दौरान पैसावापस मेरी ईपीएफओ पासबुक पढ़ सकता है।',
  'consent.store_encrypted':
    'मेरी जानकारी सुरक्षित, एन्क्रिप्टेड रखें, और 180 दिन तक खोज अधूरी रहे तो मिटा दें।',
  'consent.not_government':
    'मैं समझता/समझती हूँ कि पैसावापस मेरी ओर से काम करने वाली निजी कंपनी है, ईपीएफओ या कोई सरकारी संस्था नहीं।',
  'consent.contact_by_whatsapp': 'इस दावे के बारे में मुझे व्हाट्सएप और एसएमएस पर संपर्क करें।',
  'consent.accept_all': 'सब स्वीकार कर आगे बढ़ें',
  'consent.incomplete': 'कृपया हर बिंदु स्वीकार करें — अधूरी अनुमति पर हम आगे नहीं बढ़ सकते।',

  'wizard.step': 'चरण {0} / {1}',
  'wizard.back': 'पीछे',
  'wizard.continue': 'आगे बढ़ें',

  'identity.title': 'आपकी जानकारी',
  'identity.sub': 'बिल्कुल वैसे जैसे आपके पीएफ रिकॉर्ड में है — मेल न खाना दावा अटकने का सबसे आम कारण है।',
  'identity.name': 'पूरा नाम',
  'identity.dob': 'जन्मतिथि',
  'identity.phone': 'आपका मोबाइल नंबर (हमें आपसे संपर्क करने के लिए)',
  'identity.pan': 'पैन (वैकल्पिक, मिलान बेहतर करता है)',
  'identity.pan.help': 'पैन का इस्तेमाल सिर्फ़ आपका यूएएन ढूंढने और खाते मिलाने के लिए।',

  'situation.title': 'अभी आपकी स्थिति क्या है?',
  'situation.sub':
    'इसी से तय होता है कि आपको कौन-सा फॉर्म चाहिए। इसमें गलती ईपीएफओ द्वारा दावा अस्वीकार करने के सबसे आम कारणों में से है।',
  'situation.employed_elsewhere': 'मेरी नई नौकरी है, पीएफ कट रहा है',
  'situation.employed_elsewhere.detail':
    'आप कहीं और पीएफ दे रहे हैं। ईपीएफओ यह खाता निपटाएगा नहीं — इसे स्थानांतरित करना होगा, जो कर-मुक्त विकल्प भी है।',
  'situation.not_working': 'अभी मैं काम नहीं कर रहा/रही',
  'situation.not_working.detail':
    'नौकरियों के बीच, या काम से बाहर। निकास तिथि के दो महीने बाद आप निकाल सकते हैं।',
  'situation.retiring': 'मैं सेवानिवृत्त हो रहा/रही हूँ, या 58 का/की हूँ',
  'situation.retiring.detail':
    'अलग फॉर्म लगते हैं, और आपकी पेंशन एकमुश्त के बजाय मासिक देय हो सकती है।',

  'uan.title': 'आपका यूएएन',
  'uan.sub': 'आपका 12 अंकों का यूनिवर्सल अकाउंट नंबर। यह सैलरी स्लिप पर या ईपीएफओ के किसी भी एसएमएस में होता है।',
  'uan.field': 'यूएएन',
  'uan.unknown': 'मुझे अपना यूएएन नहीं पता',
  'uan.lookup.title': 'मेरा यूएएन ढूंढें',
  'uan.lookup.sub': 'हम आपके पैन से यूएएन ढूंढ सकते हैं। अगले चरण में फिर भी आपका अपना ओटीपी लगेगा।',
  'uan.lookup.action': 'मेरा यूएएन ढूंढें',
  'uan.lookup.found': 'आपका यूएएन मिला: {0}',
  'uan.lookup.notfound': 'ईपीएफओ के रिकॉर्ड में इस पैन से कोई यूएएन नहीं जुड़ा। सीधे यूएएन डालकर देखें।',
  'uan.back': 'यूएएन खुद डालें',

  'connect.title': 'अपना यूएएन जोड़ें',
  'connect.sub':
    'ईपीएफओ पासबुक सिर्फ़ अपने सदस्य को खोलता है। हम ईपीएफओ से कहेंगे कि आपके पंजीकृत मोबाइल पर कोड भेजे — आप उसे डालते हैं, और उसी अधिकृत सत्र में हम पासबुक पढ़ते हैं। किसी के खाते तक उसकी अनुमति के बिना हम कभी नहीं पहुँचते।',
  'connect.action': 'मुझे ईपीएफओ का कोड भेजें',
  'connect.otp.title': 'ईपीएफओ का कोड डालें',
  'connect.otp.sub': 'ईपीएफओ ने {0} पर कोड भेजा — यह आपके यूएएन में दर्ज मोबाइल है, वह नहीं जो आपने हमें दिया। 5 मिनट में समाप्त।',
  'connect.otp.mismatch': 'आपका नंबर नहीं है? इसे पहले ईपीएफओ सदस्य पोर्टल पर बदलना होगा — हम नहीं बदल सकते।',
  'connect.otp.field': 'ईपीएफओ का कोड',
  'connect.otp.action': 'जोड़ें और मेरी पासबुक पढ़ें',
  'connect.progress.sending': 'ईपीएफओ से सत्यापन कोड मांगा जा रहा है…',
  'connect.progress.reading': 'आपकी पासबुक पढ़ी जा रही है…',
  'connect.progress.slow': 'ईपीएफओ धीमा चल रहा है। 30 सेकंड पर हम रुककर आपको बता देंगे।',
  'connect.mock.hint': 'नमूना मोड: कोड है {0}। यूएएन 100200300400, 100200300401, 100200300402 या 100200300403 आज़माएँ।',

  'result.matched.title': 'हमें आपका पैसा मिला',
  'result.partial.title': 'हमें आपके खाते मिले',
  'result.none.title': 'ईपीएफ में अभी कुछ नहीं पड़ा है',
  'result.total': 'कुल मिला',
  'result.approx': 'अनुमानित सीमा',
  'result.employer': 'नियोक्ता',
  'result.period': 'सेवा अवधि',
  'result.balance': 'बैलेंस',
  'result.exact': 'सटीक, आपकी पासबुक से',
  'result.range': 'अनुमानित सीमा — इस खाते का आंकड़ा पासबुक में प्रकाशित नहीं है',
  'result.present': 'अब तक',
  'result.employer.closed': 'यह कंपनी बंद हो चुकी है — सत्यापन का पीछा हम करेंगे',
  'result.employer.merged': 'यह कंपनी किसी और में मिल गई — उत्तराधिकारी कंपनी हम खोजेंगे',
  'result.next': 'देखें कि इसे पाने में क्या लगेगा',
  'result.none.body':
    'आपका यूएएन सक्रिय है, पर उसके सारे पीएफ खाते पहले ही निपट चुके हैं। यह अच्छी ख़बर है — आपका कुछ भी यहाँ अटका नहीं है।',

  'nomatch.title': 'फ़िलहाल हम सिर्फ़ ईपीएफ जाँचते हैं',
  'nomatch.body':
    'बैंक, बीमा, म्यूचुअल फंड और शेयर अगले हैं। अगर आपका पैसा उनमें से किसी में है, हमें बताइए कहाँ संपर्क करें — जिस दिन जाँच शुरू होगी, हम आएँगे।',
  'nomatch.cta': 'जब ये जाँच सकें, मुझे बताएँ',
  'waitlist.phone': 'मोबाइल नंबर',
  'waitlist.name': 'नाम (वैकल्पिक)',
  'waitlist.sources': 'हम आपके लिए क्या जाँचें?',
  'waitlist.submit': 'मुझे सूची में जोड़ें',
  'waitlist.done': 'हो गया। हर सेवा शुरू होने के दिन हम व्हाट्सएप पर बताएँगे।',

  'error.generic': 'हमारी तरफ़ कुछ गड़बड़ हुई। कुछ खोया नहीं — कृपया दोबारा कोशिश करें।',
  'error.retry': 'दोबारा कोशिश करें',

  'reason.uan_not_found_for_details':
    'इन जानकारियों से हमें कोई यूएएन नहीं मिला। अपना पैन जाँचें, या यूएएन सीधे डालें।',
  'reason.no_epfo_record': 'उस यूएएन से कोई ईपीएफओ रिकॉर्ड जुड़ा नहीं है।',
  'reason.challenge_expired': 'यह सत्यापन समाप्त हो चुका है। कनेक्शन दोबारा शुरू करें।',
  'reason.too_many_attempts': 'कई बार गलत कोड डाला गया। कनेक्शन दोबारा शुरू करें।',
  'reason.otp_mismatch': 'यह कोड मेल नहीं खाया। ईपीएफओ के एसएमएस को देखकर दोबारा कोशिश करें।',
  'reason.passbook_unreadable': 'ईपीएफओ पासबुक पढ़ी नहीं जा सकी।',
  'reason.portal_timeout':
    'ईपीएफओ ने समय पर जवाब नहीं दिया। यह आमतौर पर अस्थायी होता है — एक मिनट बाद कोशिश करें।',
  'reason.not_configured': 'ईपीएफओ का लाइव कनेक्शन अभी तैयार नहीं है।',
  'reason.all_accounts_settled':
    'आपका यूएएन सक्रिय है, पर उसके सारे पीएफ खाते पहले ही निपट चुके हैं।',
  'reason.figure_not_published':
    'इनमें से एक खाते का तय आंकड़ा आपकी पासबुक में प्रकाशित नहीं है, इसलिए हम आपके अंशदान इतिहास से अनुमानित सीमा दिखा रहे हैं।',

  'est.title': 'आपका कितना पीएफ पड़ा हो सकता है?',
  'est.sub':
    'तीन आंकड़े, न साइनअप, कुछ सहेजा नहीं जाता। यह अनुमान है — सटीक आंकड़े के लिए बाद में अपना यूएएन जोड़ें।',
  'est.basic': 'उस नौकरी में आख़िरी मासिक बेसिक + डीए',
  'est.basic.help': 'बेसिक वेतन और महंगाई भत्ता — पूरा सीटीसी नहीं।',
  'est.years': 'वहाँ कितने साल काम किया',
  'est.since': 'छोड़े हुए कितने साल हुए',
  'est.calculate': 'मेरा पीएफ आँकें',
  'est.result.title': 'लगभग इतना होना चाहिए',
  'est.result.epf': 'निकाला जा सकने वाला पीएफ',
  'est.result.eps': 'पेंशन (ईपीएस) हिस्सा',
  'est.result.interest': 'इसमें से, छोड़ने के बाद मिला ब्याज',
  'est.result.eps.locked':
    'आपकी सेवा दस साल पार कर चुकी है, इसलिए पेंशन हिस्सा निकाला नहीं जा सकता — वह 58 की उम्र से मासिक मिलेगा।',
  'est.result.eps.free': 'दस साल से कम सेवा, इसलिए पेंशन हिस्सा भी निकाला जा सकता है।',
  'est.disclaimer':
    'यह अनुमान वैधानिक अंशदान दरों और मौजूदा 8.25% ईपीएफ ब्याज दर से निकाला गया है। इसे अंशदान के अंतराल, पहले की निकासी, या जिन महीनों में नियोक्ता ने जमा नहीं किया — कुछ पता नहीं। असली आंकड़ा आपकी पासबुक से आता है।',
  'est.cta': 'ईपीएफओ से सटीक आंकड़ा लें',
  'est.cta.sub': 'लगभग एक मिनट। ईपीएफओ आपको एक ओटीपी भेजेगा।',
  'est.nothing': 'अनुमान देखने के लिए अपना वेतन और साल भरें।',

  'plan.title': 'इसे पाने में क्या लगेगा',
  'plan.form': 'आपके लिए ज़रूरी फॉर्म',
  'plan.route': 'यह कैसे दाखिल होगा',
  'plan.route.online': 'ऑनलाइन, ई-साइन के साथ',
  'plan.route.physical': 'कागज़ पर, सत्यापन के साथ',
  'plan.risk': 'अस्वीकृति का जोखिम',
  'plan.risk.low': 'कम',
  'plan.risk.medium': 'मध्यम',
  'plan.risk.high': 'ज़्यादा',
  'plan.risk.sub':
    'पिछले साल ईपीएफओ ने लगभग 22% दावे अस्वीकार किए — लगभग हमेशा इन्हीं कारणों से। दाखिल करने से पहले हम यही जाँचते हैं।',
  'plan.blockers': 'दाखिल करने से पहले ठीक करना ज़रूरी',
  'plan.risks': 'इससे देरी होगी',
  'plan.notes': 'जानना ज़रूरी है',
  'plan.docs': 'ज़रूरी दस्तावेज़ — ख़ास आपके लिए',
  'plan.tds': 'इस निकासी पर कर',
  'plan.tds.avoidable': 'यह कर आप पूरी तरह टाल सकते हैं',
  'plan.sla': 'सही दाखिल होने पर ईपीएफओ का अपना मानक',
  'plan.sla.days': '{0} दिन',
  'plan.humanops': 'यह हिस्सा हम आपके लिए संभालते हैं',
  'plan.start': 'मेरा दावा शुरू करें',
  'plan.start.sub': 'शुरू करना मुफ़्त। शुल्क तभी, जब पैसा आपके खाते में पहुँचे।',

  'fee.title': 'आपको कितना देना होगा',
  'fee.recovered': 'अगर हम दिलाते हैं',
  'fee.fee': 'हमारा शुल्क',
  'fee.keep': 'आपके पास रहेगा',
  'fee.capped': 'सीमित — हमारा शुल्क प्रति दावा ₹{0} से ज़्यादा कभी नहीं',
  'fee.effective': 'प्रभावी दर {0}%',
  'fee.none': 'कुछ वापस न मिले तो आप कुछ नहीं देते।',
  'fee.combined.title': 'सभी {0} खातों को मिलाकर कुल शुल्क',
  'fee.combined.note':
    '₹{0} की सीमा हर दावे पर अलग लागू होती है, और हर पीएफ खाता अपने आप में एक दावा होता है। बाद में कोई चौंकाने वाली बात न हो, इसलिए मिलाकर आंकड़ा यहाँ है।',
  'fee.combined.keep': 'मिलाकर आपके पास रहेगा',

  'trust.never.title': 'हम आपसे कभी ये नहीं माँगेंगे',
  'trust.never.sub':
    'इस क्षेत्र में ठगी की बड़ी समस्या है। ये वे रेखाएँ हैं जो हम नहीं लाँघते — कोई हमारा नाम लेकर ये माँगे, तो वह हम नहीं हैं।',
  'trust.diy.title': 'यह काम आप ख़ुद, मुफ़्त में कर सकते हैं',
  'trust.diy.sub':
    'बाद में पता चलने से बेहतर है कि हम ख़ुद बता दें। यह रही पूरी प्रक्रिया, और ईमानदार बात कि हमें पैसे देना कब सही है।',
  'trust.diy.cta': 'मुफ़्त गाइड पढ़ें',

  'compare.title': 'हम, कोई एजेंट, या आप ख़ुद',
  'compare.diy': 'ख़ुद करें',
  'compare.agent': 'स्थानीय पीएफ एजेंट',
  'compare.us': 'पैसावापस',
  'compare.cost': 'खर्च',
  'compare.time': 'आपका समय',
  'compare.rejection': 'अस्वीकार होने पर',
  'compare.transparency': 'पारदर्शिता',

  'nav.guide': 'मुफ़्त गाइड',

  'cc.title': 'क्या आपका पीएफ दावा अस्वीकार हो जाएगा?',
  'cc.sub':
    'हर पाँच में से लगभग एक ईपीएफ दावा अस्वीकार होता है — लगभग हमेशा किसी ऐसी वजह से जिसे सदस्य पहले ठीक कर सकता था। सात सवालों के जवाब दीजिए और जानिए कौन-सी वजह आप पर लागू है। न साइनअप, न यूएएन, न ओटीपी — यहाँ लिखा कुछ भी आपके फ़ोन से बाहर नहीं जाता।',
  'cc.free': 'मुफ़्त है, और मुफ़्त ही रहेगा। हमारे काम के इस हिस्से का आपसे कोई शुल्क नहीं।',
  'cc.q.situation': 'अभी आपकी स्थिति क्या है?',
  'cc.q.service': 'उस नियोक्ता के पास आपने कितने समय काम किया?',
  'cc.q.service.help': 'अंदाज़ा भी चलेगा। पाँच साल वह रेखा है जो तय करती है कि कर लगेगा या नहीं।',
  'cc.q.balance': 'उस खाते में लगभग कितना है?',
  'cc.q.balance.help': 'मोटा अंदाज़ा काफ़ी है — इससे बस यह तय होता है कि कर नियम लगेंगे या नहीं।',
  'cc.q.employer': 'क्या वह नियोक्ता अब भी चल रहा है?',
  'cc.q.employer.active': 'हाँ, अब भी चल रहा है',
  'cc.q.employer.closed': 'नहीं, बंद हो गया',
  'cc.q.employer.merged': 'किसी दूसरी कंपनी में मिल गया',
  'cc.q.aadhaar': 'क्या आपका आधार यूएएन पर जुड़ा और सत्यापित है?',
  'cc.q.bank': 'क्या आपका बैंक खाता यूएएन पर सत्यापित है?',
  'cc.q.pan': 'क्या आपका पैन यूएएन से जुड़ा है?',
  'cc.q.exit': 'क्या आपके नियोक्ता ने आपकी निकास तिथि दर्ज की है?',
  'cc.yes': 'हाँ',
  'cc.no': 'नहीं',
  'cc.unsure': 'पता नहीं',
  'cc.kyc.where':
    'तीनों एक ही स्क्रीन पर हैं: ईपीएफओ सदस्य पोर्टल में लॉग इन कर Manage → KYC खोलें।',
  'cc.exit.where': 'उसी पोर्टल पर Manage → Mark Exit देखें।',
  'cc.run': 'दिखाइए क्या गड़बड़ होगी',
  'cc.again': 'जवाब बदलें',
  'cc.unsure.flag':
    'इस पर आप निश्चित नहीं थे, इसलिए हमने ख़राब स्थिति मान ली। ईपीएफओ पोर्टल पर जाँच लें — पहले से हो चुका हो तो इसे छोड़ दें।',
  'cc.unsure.count':
    'आपने {0} सवाल पर “पता नहीं” चुना। वे नीचे चिह्नित हैं। उन्हें जाँचने में दो मिनट लगते हैं और जवाब बदल जाता है।',
  'cc.result.title': 'दाखिल करने से पहले, आपका दावा',
  'cc.result.clean':
    'यहाँ ऐसा कुछ नहीं जो आपका दावा रोके। ईपीएफओ पोर्टल पर ख़ुद दाखिल कर दीजिए — हमारी ज़रूरत नहीं, और यह हम ख़ुद बता रहे हैं।',
  'cc.result.issues': 'यह रहा वह सब जो ग़लत होता, महत्व के क्रम में। पहले रुकावटें ठीक करें।',
  'cc.print': 'प्रिंट करें या सहेजें',
  'cc.help.title': 'चाहते हैं कि यह काम हम संभालें?',
  'cc.help.sub':
    'ऊपर की सूची में बंद हो चुकी कंपनी के पीछे भागना या अस्वीकृति दोबारा दाखिल करना शामिल है, तो वही हिस्सा हम करते हैं। शुल्क तभी, जब पैसा आपके खाते में पहुँचे।',
  'cc.help.cta': 'देखें इसका कितना खर्च है',
  'cc.disclaimer':
    'यह आपके दिए जवाबों पर आधारित है, आपके वास्तविक ईपीएफओ रिकॉर्ड पर नहीं। यहाँ से हम आपका खाता नहीं देख सकते। बताए गए नियम ईपीएफओ और आयकर अधिनियम के हैं, अगस्त 2026 तक मान्य।',

  'nav.checker': 'अस्वीकृति जाँच',

  'legal.privacy.title': 'गोपनीयता',
  'legal.privacy.intro':
    'हम क्या लेते हैं, क्यों लेते हैं, कब तक रखते हैं, और आप हमसे कैसे मिटवा सकते हैं। यह पढ़ने के लिए लिखा गया है, छोड़ देने के लिए नहीं।',
  'legal.terms.title': 'शर्तें और शुल्क अनुबंध',
  'legal.terms.intro':
    'हम आपके लिए क्या करते हैं, वाकई क्या नहीं कर सकते, और इसका ठीक-ठीक कितना खर्च है। दावा दाखिल होने से पहले आप इसे स्वीकार करते हैं, बाद में कभी नहीं।',
  'legal.fees.title': 'शुल्क',
  'legal.fees.intro':
    'एक ही दर, अधिकतम सीमा के साथ, और वसूली आपके खाते में पहुँचने के बाद ही। नीचे कैलकुलेटर है और ईमानदार तुलना — यह भी कि कहाँ तय-शुल्क वाला सलाहकार हमसे बेहतर है।',
  'legal.fees.terms': 'पूरा शुल्क अनुबंध पढ़ें',

  'error.title': 'हमारी तरफ़ कुछ टूट गया',
  'error.body':
    'आपका डेटा सुरक्षित है और कुछ खोया नहीं। यह हमारी ग़लती है, आपकी नहीं — दोबारा कोशिश करें, और बार-बार हो तो हमें बताएँ।',
  'error.home': 'शुरुआत पर लौटें',
  'notfound.title': 'यह पृष्ठ मौजूद नहीं है',
  'notfound.body': 'लिंक पुराना या ग़लत टाइप हुआ हो सकता है। यहाँ से सब कुछ चालू है।',

  'footer.rights': 'पैसावापस एक पंजीकृत दावा सुविधाकर्ता है। किसी सरकारी संस्था से संबद्ध नहीं।',
  'footer.privacy': 'गोपनीयता',
  'footer.terms': 'शर्तें',
  'footer.fees': 'शुल्क'
};

const DICTS: Record<Lang, Dict> = { en, hi };

export function translate(lang: Lang, key: string, ...args: (string | number)[]): string {
  const raw = DICTS[lang][key] ?? DICTS.en[key] ?? key;
  return args.reduce<string>((acc, val, i) => acc.replaceAll(`{${i}}`, String(val)), raw);
}

// Used for server-supplied reason codes. When a code has no translation yet we
// show the server's own English prose rather than leaking a raw key like
// "reason.foo" into the interface.
export function translateOr(lang: Lang, key: string, fallback: string): string {
  return DICTS[lang][key] ?? DICTS.en[key] ?? fallback;
}

// Indian digit grouping. ₹4,12,870 -- not ₹412,870, which reads as foreign.
export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}
