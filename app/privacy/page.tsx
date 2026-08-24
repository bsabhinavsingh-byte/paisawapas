'use client';

import { LegalPage } from '@/components/legal-page';
import { PRIVACY_SECTIONS } from '@/lib/legal-content';

export default function PrivacyPage() {
  return (
    <LegalPage
      titleKey="legal.privacy.title"
      introKey="legal.privacy.intro"
      sections={PRIVACY_SECTIONS}
      updated="Last updated: 23 August 2026"
    />
  );
}
