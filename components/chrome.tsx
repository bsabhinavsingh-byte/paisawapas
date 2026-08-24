'use client';

import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { LangToggle, useLang } from './lang-provider';

// Header, persistent disclaimer and footer. Grouped because they are the frame
// every page sits inside and they share the same language context.

export function SiteHeader({ showCta = true }: { showCta?: boolean }) {
  const { t } = useLang();

  return (
    <header className="sticky top-0 z-20 border-b border-navy-100 bg-white/95 backdrop-blur">
      <div className="pw-container flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-bold tracking-tight text-navy-900">{t('brand.name')}</span>
          <span className="hidden text-sm text-navy-500 sm:inline">{t('brand.tagline')}</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/claim-check"
            className="hidden text-sm font-medium text-navy-600 hover:text-navy-900 sm:inline"
          >
            {t('nav.checker')}
          </Link>
          <Link href="/guide" className="hidden text-sm font-medium text-navy-600 hover:text-navy-900 sm:inline">
            {t('nav.guide')}
          </Link>
          <LangToggle />
          {showCta ? (
            <Link href="/check" className="pw-btn-primary hidden px-4 py-2 text-sm sm:inline-flex">
              {t('nav.cta')}
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}

// Persistent, non-dismissible. Present on every claim-facing screen. It states
// the three things a user must not be able to misunderstand: we are not the
// government, we do not control the timeline, and we are not paid until they
// are.
export function PersistentDisclaimer() {
  const { t } = useLang();

  return (
    <div className="pw-disclaimer" role="note">
      <div className="pw-container flex items-start gap-2">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-navy-400" aria-hidden="true" />
        <p>{t('disclaimer.persistent')}</p>
      </div>
    </div>
  );
}

export function SiteFooter() {
  const { t } = useLang();

  return (
    <footer className="mt-auto border-t border-navy-100 bg-navy-50">
      <div className="pw-container flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-navy-600">{t('footer.rights')}</p>
        <nav className="flex gap-5 text-sm text-navy-600">
          <Link href="/privacy" className="hover:text-navy-900">
            {t('footer.privacy')}
          </Link>
          <Link href="/terms" className="hover:text-navy-900">
            {t('footer.terms')}
          </Link>
          <Link href="/fees" className="hover:text-navy-900">
            {t('footer.fees')}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
