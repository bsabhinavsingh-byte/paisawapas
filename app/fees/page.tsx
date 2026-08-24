'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PersistentDisclaimer, SiteFooter, SiteHeader } from '@/components/chrome';
import { Comparison, FeeCalculator } from '@/components/trust';
import { useLang } from '@/components/lang-provider';

// Fees, stated in full: the calculator, the cap, and the comparison that
// concedes where a flat-fee consultant beats us on price.

export default function FeesPage() {
  const { t } = useLang();

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="pw-container py-10 sm:py-14">
          <header className="max-w-2xl">
            <h1 className="text-3xl font-bold tracking-tight text-navy-950">{t('legal.fees.title')}</h1>
            <p className="mt-3 text-base leading-relaxed text-navy-600">{t('legal.fees.intro')}</p>
          </header>

          <div className="mt-10">
            <FeeCalculator />
          </div>

          <div className="mt-14 border-t border-navy-100 pt-12">
            <Comparison />
          </div>

          <div className="mt-12">
            <Link href="/terms" className="pw-btn-secondary inline-flex">
              {t('legal.fees.terms')}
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
