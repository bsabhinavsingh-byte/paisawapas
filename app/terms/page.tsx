'use client';

import { LegalPage } from '@/components/legal-page';
import { TERMS_SECTIONS } from '@/lib/legal-content';

export default function TermsPage() {
  return (
    <LegalPage
      titleKey="legal.terms.title"
      introKey="legal.terms.intro"
      sections={TERMS_SECTIONS}
      updated="Last updated: 23 August 2026"
    />
  );
}
