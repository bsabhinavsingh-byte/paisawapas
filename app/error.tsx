'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useLang } from '@/components/lang-provider';

// Route-level error boundary. Deliberately renders nothing from the failed
// subtree and shows no stack trace: an error message on a claims product is a
// place PII leaks into a screenshot the user then sends to support.

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLang();

  useEffect(() => {
    console.error('[pw] route error', error.digest ?? 'no-digest');
  }, [error]);

  return (
    <div className="pw-container-narrow py-20 text-center">
      <h1 className="text-2xl font-bold tracking-tight text-navy-900">{t('error.title')}</h1>
      <p className="mt-3 text-base leading-relaxed text-navy-600">{t('error.body')}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="pw-btn-primary">
          {t('error.retry')}
        </button>
        <Link href="/" className="pw-btn-secondary">
          {t('error.home')}
        </Link>
      </div>
    </div>
  );
}
