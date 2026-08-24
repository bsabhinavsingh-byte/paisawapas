import type { AccessMode, DiscoverySourceId, Lang } from './types';

// Client-safe source metadata.
//
// Kept apart from lib/discovery/registry.ts on purpose: the registry imports
// the actual adapters, which reach for node:crypto and (later) a portal client.
// The landing page and the wizard need nothing but display strings, so they
// import this file and the adapters never enter the browser bundle.

export interface PlannedSource {
  id: Exclude<DiscoverySourceId, 'epf'>;
  displayName: Record<Lang, string>;
  what: Record<Lang, string>;
  accessMode: AccessMode;
  live: false;
}

export const PLANNED_SOURCES: PlannedSource[] = [
  {
    id: 'udgam',
    displayName: { en: 'Bank deposits (UDGAM)', hi: 'बैंक जमा (उद्गम)' },
    what: {
      en: 'Inactive savings accounts and matured deposits lying with RBI-transferred banks.',
      hi: 'निष्क्रिय बचत खाते और परिपक्व जमा जो बैंकों से RBI को भेजे जा चुके हैं।'
    },
    accessMode: 'assisted_self_lookup',
    live: false
  },
  {
    id: 'mitra',
    displayName: { en: 'Mutual funds (MITRA)', hi: 'म्यूचुअल फंड (मित्रा)' },
    what: {
      en: 'Folios you stopped tracking, often from an old address or an old phone number.',
      hi: 'पुराने फोलियो, अक्सर पुराने पते या पुराने मोबाइल नंबर से जुड़े हुए।'
    },
    accessMode: 'assisted_self_lookup',
    live: false
  },
  {
    id: 'bima_bharosa',
    displayName: { en: 'Insurance (Bima Bharosa)', hi: 'बीमा (बीमा भरोसा)' },
    what: {
      en: 'Matured policies and unclaimed death benefits held by insurers.',
      hi: 'परिपक्व पॉलिसी और बीमा कंपनियों के पास पड़ा अदावाकृत मृत्यु लाभ।'
    },
    accessMode: 'assisted_self_lookup',
    live: false
  },
  {
    id: 'iepfa',
    displayName: { en: 'Shares & dividends (IEPFA)', hi: 'शेयर और लाभांश (IEPFA)' },
    what: {
      en: 'Unclaimed dividends and shares transferred to the government IEPF fund. This is the one source with genuinely public data — we can find it before you ask.',
      hi: 'अदावाकृत लाभांश और शेयर जो सरकारी IEPF फंड में गए हैं। यही एक स्रोत है जिसका डेटा वाकई सार्वजनिक है — इसे हम आपके पूछने से पहले ढूंढ सकते हैं।'
    },
    accessMode: 'background_bulk_scan',
    live: false
  }
];
