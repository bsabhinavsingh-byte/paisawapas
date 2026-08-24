'use client';

import Link from 'next/link';
import { PersistentDisclaimer, SiteFooter, SiteHeader } from '@/components/chrome';
import { useLang } from '@/components/lang-provider';

export default function NotFound() {
  const { t } = useLang();
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="pw-container-narrow py-20 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">{t('notfound.title')}</h1>
          <p className="mt-3 text-base leading-relaxed text-navy-600">{t('notfound.body')}</p>
          <Link href="/" className="pw-btn-primary mt-8 inline-flex">
            {t('error.home')}
          </Link>
        </div>
      </main>
      <PersistentDisclaimer />
      <SiteFooter />
    </>
  );
}
