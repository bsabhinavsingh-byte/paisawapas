import type { Lang } from './types';

// ---------------------------------------------------------------------------
// Trust content.
//
// The PF-recovery space is full of agents who take an upfront fee and vanish,
// and of outright phishing that harvests EPFO passwords. A new entrant with no
// brand has to actively prove it is not one of them, and the cheapest, most
// credible way to do that is to state the lines we do not cross and to publish
// the free alternative to using us at all.
//
// This content is deliberately not marketing. It costs us conversions from
// people who go and do it themselves, and it earns the trust of everyone else.
// ---------------------------------------------------------------------------

export interface TrustLine {
  id: string;
  never: Record<Lang, string>;
  why: Record<Lang, string>;
}

export const NEVER_ASK: TrustLine[] = [
  {
    id: 'epfo_password',
    never: { en: 'Your EPFO or UAN password', hi: 'आपका ईपीएफओ या यूएएन पासवर्ड' },
    why: {
      en: 'We never need it. Everything we do runs on an OTP that EPFO sends to your own phone, which you type in yourself. Anyone asking for your password is trying to take over your account.',
      hi: 'हमें इसकी ज़रूरत ही नहीं। हमारा सारा काम उस ओटीपी से चलता है जो ईपीएफओ आपके ही फ़ोन पर भेजता है और जिसे आप ख़ुद डालते हैं। पासवर्ड माँगने वाला आपका खाता हड़पना चाहता है।'
    }
  },
  {
    id: 'money_upfront',
    never: { en: 'Money before your claim is paid', hi: 'दावा मिलने से पहले पैसा' },
    why: {
      en: 'Our fee is deducted from nothing until EPFO has actually paid you and you have confirmed it. An upfront "processing fee" or "file charge" is the single most common PF scam.',
      hi: 'जब तक ईपीएफओ वाकई भुगतान न कर दे और आप पुष्टि न करें, हमारा कोई शुल्क नहीं। पहले माँगा गया "प्रोसेसिंग शुल्क" या "फ़ाइल चार्ज" पीएफ ठगी का सबसे आम तरीक़ा है।'
    }
  },
  {
    id: 'atm_upi',
    never: { en: 'Your ATM PIN, UPI PIN, or card details', hi: 'आपका एटीएम पिन, यूपीआई पिन या कार्ड विवरण' },
    why: {
      en: 'EPFO pays into your bank account directly. Nobody needs your PIN to put money in. There is no situation where we would ask.',
      hi: 'ईपीएफओ सीधे आपके बैंक खाते में भुगतान करता है। पैसा डालने के लिए किसी को आपका पिन नहीं चाहिए। ऐसी कोई स्थिति नहीं जिसमें हम यह माँगें।'
    }
  },
  {
    id: 'remote_access',
    never: { en: 'To install an app or take control of your screen', hi: 'कोई ऐप डलवाना या आपकी स्क्रीन का नियंत्रण' },
    why: {
      en: 'Screen-sharing and remote-access apps are how people get emptied out. Everything we need happens on this website, in your own browser.',
      hi: 'स्क्रीन शेयर और रिमोट-एक्सेस ऐप से ही लोगों के खाते ख़ाली होते हैं। हमें जो चाहिए, वह सब इसी वेबसाइट पर, आपके ही ब्राउज़र में होता है।'
    }
  },
  {
    id: 'original_docs',
    never: { en: 'Your original documents by courier', hi: 'कूरियर से आपके मूल दस्तावेज़' },
    why: {
      en: 'Photos of your documents are enough for every step. Never post originals to anyone who asks for them over the phone.',
      hi: 'हर चरण के लिए दस्तावेज़ों की तस्वीरें काफ़ी हैं। फ़ोन पर माँगने वाले किसी भी व्यक्ति को मूल दस्तावेज़ कभी न भेजें।'
    }
  }
];

// ---------------------------------------------------------------------------
// Honest comparison.
//
// The competitive facts here are real and checkable. EPFO's own portal is free.
// Established PF consultancies advertise flat fees from around Rs 499, or caps
// around 2% of the amount. Our 10% (capped at Rs 5,000) is genuinely more
// expensive than those on small and mid-sized claims, and the comparison says
// so rather than hiding it -- a pricing page that loses an argument honestly is
// worth more than one that wins it dishonestly.
// ---------------------------------------------------------------------------

export interface CompareRow {
  id: string;
  label: Record<Lang, string>;
  diy: Record<Lang, string>;
  agent: Record<Lang, string>;
  us: Record<Lang, string>;
}

export const COMPARISON: CompareRow[] = [
  {
    id: 'cost',
    label: { en: 'Cost', hi: 'खर्च' },
    diy: { en: 'Free', hi: 'मुफ़्त' },
    agent: {
      en: 'Flat fees from around ₹499, or 2%+ of the amount. Many take it upfront.',
      hi: 'लगभग ₹499 से शुरू, या राशि का 2%+। कई पहले ही ले लेते हैं।'
    },
    us: {
      en: '10%, capped at ₹5,000. Nothing upfront, nothing if it fails. Honestly: on a small claim a ₹499 consultant is cheaper than us.',
      hi: '10%, अधिकतम ₹5,000। पहले कुछ नहीं, असफल होने पर कुछ नहीं। सच यह है: छोटे दावे पर ₹499 वाला सलाहकार हमसे सस्ता है।'
    }
  },
  {
    id: 'time',
    label: { en: 'Your time', hi: 'आपका समय' },
    diy: {
      en: 'Several hours, spread over weeks — plus chasing your old HR yourself.',
      hi: 'कई घंटे, हफ़्तों में बँटे — साथ ही पुराने एचआर के पीछे ख़ुद भागना।'
    },
    agent: { en: 'Varies. Often you still chase the agent.', hi: 'अलग-अलग। अक्सर आप एजेंट के ही पीछे भागते हैं।' },
    us: { en: 'About 15 minutes of yours. We do the chasing.', hi: 'आपके लगभग 15 मिनट। पीछा हम करते हैं।' }
  },
  {
    id: 'rejection',
    label: { en: 'If it gets rejected', hi: 'अस्वीकार होने पर' },
    diy: {
      en: 'You read the rejection code and start again. About 22% of claims hit this.',
      hi: 'आप अस्वीकृति कोड पढ़कर फिर से शुरू करते हैं। लगभग 22% दावों के साथ यही होता है।'
    },
    agent: { en: 'Depends entirely on the agent. Often another fee.', hi: 'पूरी तरह एजेंट पर निर्भर। अक्सर एक और शुल्क।' },
    us: {
      en: 'We diagnose and refile at no extra cost. Our fee does not change.',
      hi: 'हम कारण पहचानकर बिना अतिरिक्त शुल्क दोबारा दाखिल करते हैं। हमारा शुल्क नहीं बदलता।'
    }
  },
  {
    id: 'transparency',
    label: { en: 'Transparency', hi: 'पारदर्शिता' },
    diy: { en: 'Total — it is your own account.', hi: 'पूरी — खाता आपका ही है।' },
    agent: { en: 'Usually a phone number and a promise.', hi: 'आमतौर पर एक फ़ोन नंबर और एक वादा।' },
    us: {
      en: 'Every status change logged and pushed to you on WhatsApp. Our fee is published before you start.',
      hi: 'हर स्थिति परिवर्तन दर्ज होता है और व्हाट्सएप पर आपको भेजा जाता है। शुल्क शुरू करने से पहले प्रकाशित है।'
    }
  }
];

// ---------------------------------------------------------------------------
// The free DIY guide. Given away deliberately.
// ---------------------------------------------------------------------------

export interface GuideStep {
  id: string;
  title: Record<Lang, string>;
  body: Record<Lang, string>;
  gotcha?: Record<Lang, string>;
}

export const DIY_STEPS: GuideStep[] = [
  {
    id: 'find_uan',
    title: { en: '1. Find your UAN', hi: '1. अपना यूएएन ढूंढें' },
    body: {
      en: 'It is printed on your payslips. If you cannot find one, use the "Know your UAN" option on the EPFO member portal — it asks for your registered mobile and sends you an OTP.',
      hi: 'यह आपकी सैलरी स्लिप पर छपा होता है। न मिले तो ईपीएफओ सदस्य पोर्टल पर "Know your UAN" चुनें — यह आपका पंजीकृत मोबाइल माँगकर ओटीपी भेजता है।'
    }
  },
  {
    id: 'check_kyc',
    title: { en: '2. Check your KYC before anything else', hi: '2. सबसे पहले अपना केवाईसी जाँचें' },
    body: {
      en: 'Log in to the member portal and open Manage → KYC. Aadhaar, PAN and bank must all show "Verified". This one screen decides whether your claim succeeds.',
      hi: 'सदस्य पोर्टल में लॉग इन कर Manage → KYC खोलें। आधार, पैन और बैंक — तीनों पर "Verified" दिखना चाहिए। यही एक स्क्रीन तय करती है कि दावा सफल होगा या नहीं।'
    },
    gotcha: {
      en: 'Your name must match across UAN, Aadhaar, PAN and your bank account — exactly, including initials. A single mismatched letter is the most common rejection cause there is.',
      hi: 'यूएएन, आधार, पैन और बैंक खाते में आपका नाम बिल्कुल एक जैसा हो — आद्याक्षर सहित। एक अक्षर का फ़र्क़ अस्वीकृति का सबसे आम कारण है।'
    }
  },
  {
    id: 'exit_date',
    title: { en: '3. Make sure your exit date is marked', hi: '3. देखें कि निकास तिथि दर्ज है' },
    body: {
      en: 'Under Manage → Mark Exit, check that your last employer recorded a date of exit. If it is blank, a final settlement will be rejected outright. Since 2021 you can mark it yourself two months after leaving.',
      hi: 'Manage → Mark Exit में देखें कि पिछले नियोक्ता ने निकास तिथि दर्ज की है या नहीं। खाली हो तो अंतिम निपटान सीधे अस्वीकार हो जाएगा। 2021 से आप नौकरी छोड़ने के दो महीने बाद इसे ख़ुद दर्ज कर सकते हैं।'
    }
  },
  {
    id: 'wait',
    title: { en: '4. Wait the two months', hi: '4. दो महीने रुकें' },
    body: {
      en: 'A final PF settlement can only be filed two months after your exit date, unless you are moving abroad permanently or retiring. Filing early is an automatic rejection.',
      hi: 'अंतिम पीएफ निपटान निकास तिथि के दो महीने बाद ही दाखिल हो सकता है — जब तक आप स्थायी रूप से विदेश न जा रहे हों या सेवानिवृत्त न हो रहे हों। जल्दी दाखिल करना सीधी अस्वीकृति है।'
    }
  },
  {
    id: 'right_form',
    title: { en: '5. Pick the right form', hi: '5. सही फॉर्म चुनें' },
    body: {
      en: 'Form 19 for the PF balance. Form 10C for the pension share if you served under ten years. Form 13 to transfer instead, if you have a new job. Form 10D for a monthly pension at ten years or more.',
      hi: 'पीएफ राशि के लिए फॉर्म 19। दस साल से कम सेवा पर पेंशन हिस्से के लिए फॉर्म 10C। नई नौकरी हो तो स्थानांतरण के लिए फॉर्म 13। दस साल या अधिक पर मासिक पेंशन के लिए फॉर्म 10D।'
    },
    gotcha: {
      en: 'At ten years or more of service the pension share cannot be withdrawn at all. Asking for it on Form 10C gets the whole claim bounced.',
      hi: 'दस साल या अधिक सेवा पर पेंशन हिस्सा निकाला ही नहीं जा सकता। फॉर्म 10C पर उसे माँगने से पूरा दावा लौट आता है।'
    }
  },
  {
    id: 'file',
    title: { en: '6. File it', hi: '6. दाखिल करें' },
    body: {
      en: 'Online Services → Claim (Form 31, 19, 10C & 10D). Enter the last four digits of your bank account to verify, choose your claim type, and submit with the Aadhaar OTP.',
      hi: 'Online Services → Claim (Form 31, 19, 10C & 10D)। सत्यापन के लिए बैंक खाते के अंतिम चार अंक डालें, दावे का प्रकार चुनें, और आधार ओटीपी से जमा करें।'
    }
  },
  {
    id: 'tds',
    title: { en: '7. Know what tax you will pay', hi: '7. जानें कि कितना कर लगेगा' },
    body: {
      en: 'Under five years of service with more than ₹50,000 withdrawn attracts TDS — 10% if your PAN is linked, 30% if it is not. Five years or more is fully exempt. If your yearly income is below the taxable limit, Form 15G stops the deduction.',
      hi: 'पाँच साल से कम सेवा और ₹50,000 से अधिक निकासी पर टीडीएस लगता है — पैन जुड़ा हो तो 10%, न हो तो 30%। पाँच साल या अधिक पूरी तरह कर-मुक्त। सालाना आय कर-योग्य सीमा से कम हो तो फॉर्म 15G कटौती रोक देता है।'
    }
  },
  {
    id: 'rejected',
    title: { en: '8. If it comes back rejected', hi: '8. अगर अस्वीकार होकर लौटे' },
    body: {
      en: 'Read the exact rejection remark under Track Claim Status — it names the field that failed. Fix that one thing and refile. You can file again as many times as you need.',
      hi: 'Track Claim Status में अस्वीकृति की टिप्पणी ध्यान से पढ़ें — वह बताती है कि कौन-सा खाना ग़लत था। उसी एक चीज़ को ठीक कर दोबारा दाखिल करें। जितनी बार ज़रूरत हो, दाखिल कर सकते हैं।'
    }
  }
];

export const WHEN_WE_HELP: Record<Lang, string[]> = {
  en: [
    'Your old employer has shut down, merged, or simply will not respond to you.',
    'Your claim has already been rejected once and the remark does not make sense.',
    'Your name or date of birth differs between UAN, Aadhaar and your bank.',
    'The account holder has passed away and you are claiming as a legal heir.',
    'You have accounts from several old jobs and do not know where to start.'
  ],
  hi: [
    'आपका पुराना नियोक्ता बंद हो गया, किसी में मिल गया, या जवाब ही नहीं देता।',
    'आपका दावा एक बार अस्वीकार हो चुका है और टिप्पणी समझ नहीं आ रही।',
    'यूएएन, आधार और बैंक में आपका नाम या जन्मतिथि अलग-अलग है।',
    'खाताधारक का निधन हो चुका है और आप कानूनी वारिस के तौर पर दावा कर रहे हैं।',
    'कई पुरानी नौकरियों के खाते हैं और समझ नहीं आ रहा कहाँ से शुरू करें।'
  ]
};

export const WHEN_WE_DONT: Record<Lang, string[]> = {
  en: [
    'Your KYC is green, your exit date is marked, and your employer is active — file it yourself in ten minutes and keep the fee.',
    'Your balance is small enough that a flat-fee consultant costs you less than our percentage.',
    'You only need to transfer to a new employer and your KYC is clean — Form 13 is genuinely straightforward.'
  ],
  hi: [
    'आपका केवाईसी हरा है, निकास तिथि दर्ज है, नियोक्ता सक्रिय है — दस मिनट में ख़ुद दाखिल करें और शुल्क बचाएँ।',
    'आपकी राशि इतनी कम है कि तय शुल्क वाला सलाहकार हमारे प्रतिशत से सस्ता पड़ेगा।',
    'आपको सिर्फ़ नए नियोक्ता को स्थानांतरण चाहिए और केवाईसी साफ़ है — फॉर्म 13 वाकई सीधा है।'
  ]
};
