'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calculator, Info } from 'lucide-react';
import { Button, Field, Note } from './ui';
import { useLang } from './lang-provider';
import { estimate } from '@/lib/estimator';
import { formatInr } from '@/lib/i18n';

// The value moment, before any personal data.
//
// The previous flow opened with five consent checkboxes and demanded a 12-digit
// UAN. Most people do not know their UAN, and nobody should surrender a date of
// birth to find out whether a product is worth their time. This asks for three
// numbers, keeps them in component state, sends nothing anywhere, and still
// tells the user something genuinely useful -- usually that far more is sitting
// there than they assumed, because a decade of interest is invisible to them.

export function Estimator() {
  const { t } = useLang();

  const [basic, setBasic] = useState('');
  const [years, setYears] = useState('');
  const [since, setSince] = useState('');

  const parsed = {
    basic: Number(basic.replace(/[^\d]/g, '')),
    years: Number(years.replace(/[^\d.]/g, '')),
    since: Number(since.replace(/[^\d.]/g, ''))
  };

  const ready = parsed.basic > 0 && parsed.years > 0;

  const result = useMemo(() => {
    if (!ready) return null;
    return estimate({
      lastMonthlyBasic: parsed.basic,
      yearsOfService: parsed.years,
      yearsSinceLeaving: Number.isFinite(parsed.since) ? parsed.since : 0
    });
  }, [ready, parsed.basic, parsed.years, parsed.since]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          <Calculator className="h-6 w-6 shrink-0 text-navy-500" aria-hidden="true" />
          {t('est.title')}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-navy-600">{t('est.sub')}</p>
      </div>

      <div className="space-y-4">
        <Field
          label={t('est.basic')}
          help={t('est.basic.help')}
          value={basic}
          onChange={(e) => setBasic(e.target.value)}
          inputMode="numeric"
          placeholder="25000"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={t('est.years')}
            value={years}
            onChange={(e) => setYears(e.target.value)}
            inputMode="decimal"
            placeholder="4"
          />
          <Field
            label={t('est.since')}
            value={since}
            onChange={(e) => setSince(e.target.value)}
            inputMode="decimal"
            placeholder="3"
          />
        </div>
      </div>

      {result ? (
        <div className="mt-6 animate-fade-up">
          <div className="rounded-card border-2 border-found-200 bg-found-50 p-5">
            <p className="text-sm font-medium text-found-700">{t('est.result.title')}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-found-700">
              {formatInr(result.totalLow)} – {formatInr(result.totalHigh)}
            </p>

            <dl className="mt-4 space-y-2 border-t border-found-200 pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-navy-600">{t('est.result.epf')}</dt>
                <dd className="shrink-0 font-semibold tabular-nums text-navy-900">
                  {formatInr(result.epfLow)} – {formatInr(result.epfHigh)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy-600">{t('est.result.eps')}</dt>
                <dd className="shrink-0 font-semibold tabular-nums text-navy-900">
                  {formatInr(result.epsLow)} – {formatInr(result.epsHigh)}
                </dd>
              </div>
              {result.interestEarnedHigh > 0 ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-navy-600">{t('est.result.interest')}</dt>
                  <dd className="shrink-0 font-semibold tabular-nums text-found-700">
                    {formatInr(result.interestEarnedLow)} – {formatInr(result.interestEarnedHigh)}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>

          <div className="mt-3">
            <Note tone={result.epsWithdrawable ? 'neutral' : 'pending'}>
              {result.epsWithdrawable ? t('est.result.eps.free') : t('est.result.eps.locked')}
            </Note>
          </div>

          <p className="mt-3 flex gap-2 text-xs leading-relaxed text-navy-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {t('est.disclaimer')}
          </p>

          <div className="mt-6 rounded-card border border-navy-200 bg-navy-50 p-5">
            <Link href="/connect-uan" className="pw-btn-primary pw-btn-block">
              {t('est.cta')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <p className="mt-2 text-center text-sm text-navy-500">{t('est.cta.sub')}</p>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-sm text-navy-500">{t('est.nothing')}</p>
      )}
    </div>
  );
}
