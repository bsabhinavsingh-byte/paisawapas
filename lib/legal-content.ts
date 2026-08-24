import type { Lang } from './types';

// ---------------------------------------------------------------------------
// Legal and policy content.
//
// These pages are linked from the footer of every screen, so they cannot be
// stubs. They are written to be substantive and plain-language rather than a
// wall of boilerplate -- the DPDP Act 2023 expects notice a person can actually
// understand, and this audience is being asked to hand over a PAN.
//
// PLACEHOLDERS: entity name, CIN, registered address, grievance officer and
// support channels are marked [[LIKE THIS]] because inventing them would be
// fabricating corporate identity. Fill them in and have counsel review before
// launch -- COMPANY_DETAILS below is the single place to do it.
// ---------------------------------------------------------------------------

export const COMPANY_DETAILS = {
  legalName: '[[REGISTERED COMPANY NAME]]',
  cin: '[[CIN]]',
  address: '[[REGISTERED ADDRESS]]',
  grievanceOfficer: '[[GRIEVANCE OFFICER NAME]]',
  grievanceEmail: '[[grievance@yourdomain.in]]',
  supportEmail: '[[support@yourdomain.in]]',
  supportPhone: '[[+91 XXXXX XXXXX]]'
};

export const LEGAL_REVIEW_PENDING: Record<Lang, string> = {
  en: 'Draft pending legal review. Company details in [[double brackets]] must be completed before launch.',
  hi: 'मसौदा — कानूनी समीक्षा बाकी है। [[दोहरे कोष्ठक]] वाली कंपनी जानकारी लॉन्च से पहले भरनी ज़रूरी है।'
};

export interface LegalSection {
  id: string;
  heading: Record<Lang, string>;
  paragraphs: Record<Lang, string[]>;
}

// ---------------------------------------------------------------------------
// Privacy (DPDP Act 2023)
// ---------------------------------------------------------------------------

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: 'who',
    heading: { en: 'Who we are', hi: 'हम कौन हैं' },
    paragraphs: {
      en: [
        `PaisaWapas is operated by ${COMPANY_DETAILS.legalName} (CIN ${COMPANY_DETAILS.cin}), registered at ${COMPANY_DETAILS.address}. We are a private claims facilitator. We are not EPFO, RBI, IRDAI, IEPFA or any government department, and we have no ability to influence their decisions.`,
        'Under the Digital Personal Data Protection Act 2023 we are the Data Fiduciary for the personal data described below. You are the Data Principal.'
      ],
      hi: [
        `पैसावापस का संचालन ${COMPANY_DETAILS.legalName} (CIN ${COMPANY_DETAILS.cin}) करती है, पंजीकृत पता ${COMPANY_DETAILS.address}। हम एक निजी दावा सुविधाकर्ता हैं। हम ईपीएफओ, आरबीआई, आईआरडीएआई, IEPFA या कोई सरकारी विभाग नहीं हैं, और उनके निर्णयों पर हमारा कोई प्रभाव नहीं।`,
        'डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम 2023 के तहत नीचे बताए गए व्यक्तिगत डेटा के लिए हम डेटा फ़िड्यूशरी हैं। आप डेटा प्रिंसिपल हैं।'
      ]
    }
  },
  {
    id: 'what',
    heading: { en: 'What we collect, and why', hi: 'हम क्या लेते हैं, और क्यों' },
    paragraphs: {
      en: [
        'Name, date of birth and PAN — used only to identify PF accounts that belong to you and to match them against EPFO records. Date of birth and PAN are encrypted at rest.',
        'Mobile number and email — used to send you claim status updates and to reach you about your claim. Nothing else.',
        'UAN and passbook data — read during a session that you authorise with an OTP EPFO sends to your own registered mobile. We never hold your EPFO password, because we never ask for it.',
        'Documents you upload — stored encrypted, used only to complete your claim, and deleted when your claim closes or on your request.',
        'The PF estimator on our site sends nothing to our servers at all. Those three numbers stay in your browser.'
      ],
      hi: [
        'नाम, जन्मतिथि और पैन — केवल आपके पीएफ खाते पहचानने और ईपीएफओ रिकॉर्ड से मिलान के लिए। जन्मतिथि और पैन एन्क्रिप्टेड रखे जाते हैं।',
        'मोबाइल नंबर और ईमेल — दावे की स्थिति बताने और आपसे संपर्क के लिए। और किसी काम के लिए नहीं।',
        'यूएएन और पासबुक डेटा — उस सत्र में पढ़ा जाता है जिसे आप ईपीएफओ द्वारा आपके ही पंजीकृत मोबाइल पर भेजे ओटीपी से अधिकृत करते हैं। आपका ईपीएफओ पासवर्ड हमारे पास कभी नहीं होता, क्योंकि हम माँगते ही नहीं।',
        'आपके अपलोड किए दस्तावेज़ — एन्क्रिप्टेड रखे जाते हैं, केवल आपका दावा पूरा करने के लिए, और दावा बंद होने पर या आपके कहने पर मिटा दिए जाते हैं।',
        'हमारी साइट का पीएफ अनुमानक हमारे सर्वर को कुछ नहीं भेजता। वे तीन आंकड़े आपके ब्राउज़र में ही रहते हैं।'
      ]
    }
  },
  {
    id: 'never',
    heading: { en: 'What we never do', hi: 'हम कभी क्या नहीं करते' },
    paragraphs: {
      en: [
        'We do not sell your data. We do not share it with advertisers or data brokers.',
        'We run no advertising pixels or third-party analytics on any authenticated screen.',
        'We do not access anyone’s EPFO account without that person authorising the session with their own OTP.',
        'We do not write your PAN, Aadhaar, phone number or UAN into our logs. Log entries are scrubbed of these patterns before they are stored, including inside error traces.'
      ],
      hi: [
        'हम आपका डेटा न बेचते हैं, न विज्ञापनदाताओं या डेटा ब्रोकरों को देते हैं।',
        'किसी भी लॉग-इन स्क्रीन पर हम कोई विज्ञापन पिक्सेल या तीसरे पक्ष का एनालिटिक्स नहीं चलाते।',
        'किसी के ईपीएफओ खाते तक हम तब तक नहीं पहुँचते जब तक वह व्यक्ति अपने ओटीपी से सत्र अधिकृत न करे।',
        'आपका पैन, आधार, फ़ोन नंबर या यूएएन हम अपने लॉग में नहीं लिखते। सहेजने से पहले लॉग से ये पैटर्न हटा दिए जाते हैं — त्रुटि विवरण के भीतर से भी।'
      ]
    }
  },
  {
    id: 'retention',
    heading: { en: 'How long we keep it', hi: 'हम इसे कब तक रखते हैं' },
    paragraphs: {
      en: [
        'If you start a search and never file a claim, everything about that search is automatically deleted after 180 days. This runs as a scheduled job, not on request.',
        'If you do file a claim, we keep the claim record for as long as the law requires us to retain financial and facilitation records, and then delete it.',
        'You can ask us to delete your data at any time by writing to our Grievance Officer. Where a claim is already filed with an agency, we will tell you plainly what we are legally required to retain and for how long.'
      ],
      hi: [
        'यदि आप खोज शुरू करके कोई दावा दाखिल नहीं करते, तो उस खोज से जुड़ा सब कुछ 180 दिन बाद अपने आप मिट जाता है। यह निर्धारित प्रक्रिया से होता है, माँगने पर नहीं।',
        'यदि आप दावा दाखिल करते हैं, तो वित्तीय और सुविधा-संबंधी रिकॉर्ड जितने समय तक कानून रखने को कहता है, हम उतने समय रखते हैं, फिर मिटा देते हैं।',
        'आप कभी भी हमारे शिकायत अधिकारी को लिखकर अपना डेटा मिटाने को कह सकते हैं। यदि दावा किसी एजेंसी में दाखिल हो चुका है, तो हम साफ़-साफ़ बताएँगे कि कानूनन क्या और कितने समय रखना ज़रूरी है।'
      ]
    }
  },
  {
    id: 'rights',
    heading: { en: 'Your rights', hi: 'आपके अधिकार' },
    paragraphs: {
      en: [
        'You can ask what data we hold about you, ask us to correct it, ask us to delete it, and withdraw any consent you gave — each consent item separately, not all or nothing.',
        `Write to ${COMPANY_DETAILS.grievanceOfficer}, Grievance Officer, at ${COMPANY_DETAILS.grievanceEmail}. We respond within 30 days.`,
        'If you are not satisfied with our response, you may complain to the Data Protection Board of India.'
      ],
      hi: [
        'आप पूछ सकते हैं कि हमारे पास आपका कौन-सा डेटा है, उसे सुधरवा सकते हैं, मिटवा सकते हैं, और दी गई कोई भी सहमति वापस ले सकते हैं — हर सहमति अलग-अलग, सब एक साथ नहीं।',
        `${COMPANY_DETAILS.grievanceOfficer}, शिकायत अधिकारी को ${COMPANY_DETAILS.grievanceEmail} पर लिखें। हम 30 दिन में जवाब देते हैं।`,
        'हमारे जवाब से संतुष्ट न हों तो आप भारतीय डेटा संरक्षण बोर्ड में शिकायत कर सकते हैं।'
      ]
    }
  }
];

// ---------------------------------------------------------------------------
// Terms / success-fee agreement
// ---------------------------------------------------------------------------

export const TERMS_SECTIONS: LegalSection[] = [
  {
    id: 'what_we_do',
    heading: { en: 'What we do for you', hi: 'हम आपके लिए क्या करते हैं' },
    paragraphs: {
      en: [
        'We act as your authorised representative to prepare, file and follow up a claim with EPFO or another agency. You remain the claimant throughout. We act only on the instructions and consents you give us.',
        'We prepare your claim forms, tell you exactly which documents you need, file where we are permitted to, chase your employer or the agency where a human has to, and refile at no extra charge if the claim is rejected.'
      ],
      hi: [
        'हम आपके अधिकृत प्रतिनिधि के रूप में ईपीएफओ या किसी अन्य एजेंसी में दावा तैयार करते, दाखिल करते और उसका अनुसरण करते हैं। दावेदार आप ही रहते हैं। हम केवल आपके दिए निर्देशों और सहमतियों पर काम करते हैं।',
        'हम आपके दावा फॉर्म तैयार करते हैं, ठीक-ठीक बताते हैं कि कौन-से दस्तावेज़ चाहिए, जहाँ अनुमति हो वहाँ दाखिल करते हैं, जहाँ इंसान की ज़रूरत हो वहाँ नियोक्ता या एजेंसी का पीछा करते हैं, और दावा अस्वीकार होने पर बिना अतिरिक्त शुल्क दोबारा दाखिल करते हैं।'
      ]
    }
  },
  {
    id: 'what_we_cannot',
    heading: { en: 'What we cannot do', hi: 'हम क्या नहीं कर सकते' },
    paragraphs: {
      en: [
        'We cannot make an agency approve your claim, and we cannot make it move faster than that agency chooses to. Any timeline shown to you is the agency’s own published benchmark, not a promise from us.',
        'We cannot access your EPFO account without you authorising each session with an OTP sent to your own registered mobile.',
        'We do not give investment or tax advice. Where we explain a tax rule, we are describing the law as it stands, not advising you on your personal position.'
      ],
      hi: [
        'हम किसी एजेंसी से आपका दावा मंज़ूर नहीं करा सकते, और न ही उसे उससे तेज़ चला सकते हैं जितना वह एजेंसी चाहे। आपको दिखाई गई कोई भी समय-सीमा उस एजेंसी का अपना प्रकाशित मानक है, हमारा वादा नहीं।',
        'आपके ईपीएफओ खाते तक हम तब तक नहीं पहुँच सकते जब तक आप हर सत्र को अपने पंजीकृत मोबाइल पर आए ओटीपी से अधिकृत न करें।',
        'हम निवेश या कर संबंधी सलाह नहीं देते। जहाँ हम कोई कर नियम समझाते हैं, वहाँ हम मौजूदा कानून बता रहे होते हैं, आपकी व्यक्तिगत स्थिति पर सलाह नहीं दे रहे।'
      ]
    }
  },
  {
    id: 'fee',
    heading: { en: 'Our fee', hi: 'हमारा शुल्क' },
    paragraphs: {
      en: [
        'We charge 10% of the amount actually credited to your bank account, capped at ₹5,000 per claim. The cap is enforced in our systems, not merely stated here.',
        'Nothing is payable upfront. Nothing is payable if the claim fails, is withdrawn, or recovers nothing.',
        'The fee becomes payable only after you confirm the money has reached your account. We send a payment link and a GST invoice at that point.',
        'You accept this fee agreement, with a timestamp we record, before any claim is submitted on your behalf — never afterwards.'
      ],
      hi: [
        'आपके बैंक खाते में वास्तव में जमा हुई राशि का 10% हमारा शुल्क है, अधिकतम ₹5,000 प्रति दावा। यह सीमा हमारी प्रणाली में लागू है, केवल यहाँ लिखी नहीं है।',
        'पहले कुछ देय नहीं। दावा असफल हो, वापस लिया जाए, या कुछ वापस न मिले — तब कुछ देय नहीं।',
        'शुल्क तभी देय होता है जब आप पुष्टि करें कि पैसा आपके खाते में पहुँच गया। उसी समय हम भुगतान लिंक और जीएसटी चालान भेजते हैं।',
        'आपकी ओर से कोई दावा दाखिल होने से पहले आप यह शुल्क अनुबंध स्वीकार करते हैं और हम उसका समय दर्ज करते हैं — बाद में कभी नहीं।'
      ]
    }
  },
  {
    id: 'your_duties',
    heading: { en: 'What we need from you', hi: 'हमें आपसे क्या चाहिए' },
    paragraphs: {
      en: [
        'Accurate information. A claim filed on wrong details will be rejected, and correcting it costs everyone time.',
        'You must be the account holder, or a legal heir entitled to claim, or hold the account holder’s explicit consent. Searching for someone else without their consent is a misuse of this service and we monitor for it.',
        'Timely responses when we ask for a document or a signature. Agencies close queries that go unanswered.'
      ],
      hi: [
        'सही जानकारी। ग़लत विवरण पर दाखिल दावा अस्वीकार होगा, और उसे सुधारने में सबका समय जाता है।',
        'आप खाताधारक हों, या दावा करने के हक़दार कानूनी वारिस, या आपके पास खाताधारक की स्पष्ट सहमति हो। किसी और की खोज बिना उसकी सहमति के करना इस सेवा का दुरुपयोग है और हम इस पर नज़र रखते हैं।',
        'दस्तावेज़ या हस्ताक्षर माँगे जाने पर समय पर जवाब। जिन प्रश्नों का उत्तर नहीं आता, एजेंसियाँ उन्हें बंद कर देती हैं।'
      ]
    }
  },
  {
    id: 'cancel',
    heading: { en: 'Cancelling', hi: 'रद्द करना' },
    paragraphs: {
      en: [
        'You can stop using our service at any time, at no cost, by writing to us. If a claim has already been filed, it stays with the agency in your name — it is your claim, not ours, and you can continue it yourself.',
        'If you recover the money without our involvement after cancelling, no fee is payable.'
      ],
      hi: [
        'आप कभी भी, बिना किसी खर्च के, हमें लिखकर सेवा बंद कर सकते हैं। यदि दावा दाखिल हो चुका है, तो वह एजेंसी के पास आपके ही नाम रहता है — दावा आपका है, हमारा नहीं, और आप उसे ख़ुद जारी रख सकते हैं।',
        'रद्द करने के बाद यदि आप हमारी भागीदारी के बिना पैसा वापस पाते हैं, तो कोई शुल्क देय नहीं।'
      ]
    }
  },
  {
    id: 'grievance',
    heading: { en: 'Complaints', hi: 'शिकायतें' },
    paragraphs: {
      en: [
        `Write to ${COMPANY_DETAILS.grievanceOfficer}, Grievance Officer, at ${COMPANY_DETAILS.grievanceEmail}, or call ${COMPANY_DETAILS.supportPhone}. We acknowledge within 48 hours and resolve within 30 days.`
      ],
      hi: [
        `${COMPANY_DETAILS.grievanceOfficer}, शिकायत अधिकारी को ${COMPANY_DETAILS.grievanceEmail} पर लिखें, या ${COMPANY_DETAILS.supportPhone} पर कॉल करें। हम 48 घंटे में पावती देते हैं और 30 दिन में समाधान करते हैं।`
      ]
    }
  }
];
