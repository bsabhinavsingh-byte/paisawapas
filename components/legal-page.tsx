'use client';

import { AlertTriangle } from 'lucide-react';
import { PersistentDisclaimer, SiteFooter, SiteHeader } from './chrome';
import { useLang } from './lang-provider';
import { LEGAL_REVIEW_PENDING, type LegalSection } from '@/lib/legal-content';

// Shared shell for the policy pages. They are linked from the footer of every
// screen, so they must render real content -- a 404 behind "Privacy" on a site
// asking for a PAN destroys more trust than the page could ever build.

export function LegalPage({
  titleKey,
  introKey,
  sections,
  updated
}: {
  titleKey: string;
  introKey: string;
  sections: LegalSection[];
  updated: string;
}) {
  const { lang, t } = useLang();

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="pw-container-narrow py-10 sm:py-14">
          <h1 className="text-3xl font-bold tracking-tight text-navy-950">{t(titleKey)}</h1>
          <p className="mt-3 text-base leading-relaxed text-navy-600">{t(introKey)}</p>
          <p className="mt-2 text-sm text-navy-400">{updated}</p>

          {/* Honest about its own status. Shipping a policy page that quietly
              contains placeholder company details would be worse than saying so. */}
          <div className="mt-6 rounded-lg border-l-4 border-pending-200 bg-pending-50 p-4">
            <p className="flex gap-2 text-sm leading-relaxed text-pending-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {LEGAL_REVIEW_PENDING[lang]}
            </p>
          </div>

          <div className="mt-10 space-y-10">
            {sections.map((section) => (
              <section key={section.id}>
                <h2 className="text-lg font-semibold text-navy-900">{section.heading[lang]}</h2>
                <div className="mt-2 space-y-3">
                  {section.paragraphs[lang].map((para, i) => (
                    <p key={i} className="text-base leading-relaxed text-navy-600">
                      {para}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>
      <PersistentDisclaimer />
      <SiteFooter />
    </>
  );
}
