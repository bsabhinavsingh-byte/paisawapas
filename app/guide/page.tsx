'use client';

import Link from 'next/link';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { PersistentDisclaimer, SiteFooter, SiteHeader } from '@/components/chrome';
import { Comparison, FeeCalculator, NeverAsk } from '@/components/trust';
import { useLang } from '@/components/lang-provider';
import { DIY_STEPS } from '@/lib/trust-content';

// The free DIY guide.
//
// Giving away the thing we charge for looks like a mistake and is not. Anyone
// whose KYC is clean and whose employer is alive should file it themselves in
// ten minutes; telling them so costs us a customer we would have served badly
// and earns the trust of the far larger group whose claims are genuinely stuck.
// It is also the only page here that will earn organic search traffic, because
// it is the only one that answers the question people actually type.

export default function GuidePage() {
  const { lang, t } = useLang();

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="pw-container py-10 sm:py-14">
          <header className="max-w-2xl">
            <h1 className="text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
              {t('trust.diy.title')}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-navy-600">{t('trust.diy.sub')}</p>
          </header>

          <ol className="mt-10 max-w-2xl space-y-6">
            {DIY_STEPS.map((step) => (
              <li key={step.id}>
                <h2 className="text-lg font-semibold text-navy-900">{step.title[lang]}</h2>
                <p className="mt-1.5 text-base leading-relaxed text-navy-600">{step.body[lang]}</p>
                {step.gotcha ? (
                  <div className="mt-3 rounded-lg border-l-4 border-pending-200 bg-pending-50 p-3">
                    <p className="flex gap-2 text-sm leading-relaxed text-pending-700">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      {step.gotcha[lang]}
                    </p>
                  </div>
                ) : null}
              </li>
            ))}
          </ol>

          <div className="mt-14 border-t border-navy-100 pt-12">
            <Comparison />
          </div>

          <div className="mt-14 border-t border-navy-100 pt-12">
            <FeeCalculator />
          </div>

          <div className="mt-14 border-t border-navy-100 pt-12">
            <NeverAsk />
          </div>

          <div className="mt-14 rounded-card border-2 border-navy-200 bg-navy-50 p-6 text-center">
            <p className="text-lg font-semibold text-navy-900">
              {lang === 'hi'
                ? 'देखें कि आपका दावा किस श्रेणी में आता है'
                : 'Find out which of these your claim actually is'}
            </p>
            <Link href="/claim-check" className="pw-btn-primary mt-4 inline-flex">
              {t('nav.checker')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
      <PersistentDisclaimer />
      <SiteFooter />
    </>
  );
}
