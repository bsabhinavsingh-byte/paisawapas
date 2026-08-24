import type { WorkOwner, WorkStep } from './types';

// ---------------------------------------------------------------------------
// The honesty model, as data.
//
// This list is rendered on the landing page (setting expectation before the
// user searches) and again at gap analysis (at the moment it actually costs
// something). It lives here, once, so the two can never drift apart and quietly
// tell the user two different stories.
//
// Rule for editing this file: a step goes under 'automated' only if software
// genuinely completes it with no human in the loop. If a person has to make a
// phone call, it is 'our_team'. If it needs the user's OTP, signature or feet,
// it is 'you'. Nothing gets promoted to make the product look better.
// ---------------------------------------------------------------------------

export const WORK_STEPS: WorkStep[] = [
  {
    id: 'read-passbook',
    owner: 'automated',
    label: { en: 'Reading your PF passbook', hi: 'आपकी पीएफ पासबुक पढ़ना' },
    detail: {
      en: 'Once you authorise the session, we parse every employer, every stint, every balance.',
      hi: 'आपकी अनुमति के बाद हम हर नियोक्ता, हर अवधि, हर बैलेंस निकाल लेते हैं।'
    }
  },
  {
    id: 'pick-form',
    owner: 'automated',
    label: { en: 'Working out the right form', hi: 'सही फॉर्म तय करना' },
    detail: {
      en: 'Form 19, 10C or 13 — chosen from your employment status, KYC and account age.',
      hi: 'फॉर्म 19, 10C या 13 — आपकी नौकरी की स्थिति, केवाईसी और खाते की उम्र से तय।'
    }
  },
  {
    id: 'fill-form',
    owner: 'automated',
    label: { en: 'Filling the claim form', hi: 'दावा फॉर्म भरना' },
    detail: {
      en: 'Your details are read off your documents and put into the actual EPFO PDF.',
      hi: 'आपके दस्तावेज़ों से जानकारी पढ़कर असली ईपीएफओ पीडीएफ में भरी जाती है।'
    }
  },
  {
    id: 'track-status',
    owner: 'automated',
    label: { en: 'Watching for status changes', hi: 'स्थिति पर नज़र' },
    detail: {
      en: 'We poll your claim and message you on WhatsApp the day anything moves.',
      hi: 'हम आपके दावे की जाँच करते रहते हैं और कुछ भी बदले उसी दिन व्हाट्सएप पर बताते हैं।'
    }
  },
  {
    id: 'chase-noc',
    owner: 'our_team',
    label: { en: 'Chasing your old employer for attestation', hi: 'पुराने नियोक्ता से सत्यापन कराना' },
    detail: {
      en: 'If your company has closed, merged, or simply will not respond, a person from our team calls and emails them until we get it.',
      hi: 'कंपनी बंद हो गई, किसी में मिल गई, या जवाब ही नहीं देती — तो हमारी टीम का इंसान फ़ोन और ईमेल करता रहता है जब तक काम न हो।'
    }
  },
  {
    id: 'refile',
    owner: 'our_team',
    label: { en: 'Refiling a rejected claim', hi: 'अस्वीकृत दावा दोबारा भरना' },
    detail: {
      en: 'EPFO rejections are often one wrong field. We read the rejection reason, fix it and refile — we do not hand you back a PDF and wish you luck.',
      hi: 'ईपीएफओ की अस्वीकृति अक्सर एक गलत खाने की वजह से होती है। हम कारण पढ़ते हैं, ठीक करते हैं, दोबारा भरते हैं — आपको पीडीएफ थमा कर छोड़ नहीं देते।'
    }
  },
  {
    id: 'legal-heir',
    owner: 'our_team',
    label: { en: 'Legal-heir cases', hi: 'कानूनी वारिस के मामले' },
    detail: {
      en: 'When the account holder has passed away, the paperwork is heavier. We walk your family through succession documents one at a time.',
      hi: 'खाताधारक के निधन के बाद कागज़ी काम भारी होता है। हम आपके परिवार को एक-एक दस्तावेज़ समझाते हुए साथ चलते हैं।'
    }
  },
  {
    id: 'authorise',
    owner: 'you',
    label: { en: 'Authorising the EPFO connection', hi: 'ईपीएफओ कनेक्शन की अनुमति' },
    detail: {
      en: 'EPFO only opens a passbook to the member. You enter your own OTP — we cannot and would not do this without you.',
      hi: 'ईपीएफओ पासबुक सिर्फ़ सदस्य को दिखाता है। ओटीपी आप खुद डालते हैं — आपके बिना हम यह न कर सकते हैं, न करेंगे।'
    }
  },
  {
    id: 'sign',
    owner: 'you',
    label: { en: 'Signing the claim', hi: 'दावे पर हस्ताक्षर' },
    detail: {
      en: 'If your UAN is Aadhaar-linked you e-sign in the app. If not, you sign a printed form and submit it — we tell you exactly where.',
      hi: 'यूएएन आधार से जुड़ा है तो ऐप में ई-साइन। नहीं जुड़ा तो छपे फॉर्म पर हस्ताक्षर — कहाँ जमा करना है, हम ठीक-ठीक बताते हैं।'
    }
  },
  {
    id: 'confirm-money',
    owner: 'you',
    label: { en: 'Confirming the money landed', hi: 'पैसा आने की पुष्टि' },
    detail: {
      en: 'You tell us when it arrives. That is the only moment our fee becomes payable.',
      hi: 'पैसा आने पर आप हमें बताते हैं। हमारा शुल्क सिर्फ़ उसी क्षण देय होता है।'
    }
  }
];

export function stepsByOwner(owner: WorkOwner): WorkStep[] {
  return WORK_STEPS.filter((s) => s.owner === owner);
}
