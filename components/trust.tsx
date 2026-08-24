'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, ShieldOff, ThumbsDown, ThumbsUp } from 'lucide-react';
import { Field, Note } from './ui';
import { useLang } from './lang-provider';
import { formatInr } from '@/lib/i18n';
import { FEE_CAP_INR, quoteFee } from '@/lib/estimator';
import { COMPARISON, NEVER_ASK, WHEN_WE_DONT, WHEN_WE_HELP } from '@/lib/trust-content';

// ---------------------------------------------------------------------------
// "What we will never ask you for"
//
// The strongest trust signal available to a brand nobody has heard of, in a
// category people have been actively defrauded in. It costs nothing and it
// arms the reader against our competitors' worst behaviour as well as against
// anyone impersonating us.
// ---------------------------------------------------------------------------

export function NeverAsk() {
  const { lang, t } = useLang();

  return (
    <section>
      <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-navy-900">
        <ShieldOff className="h-6 w-6 shrink-0 text-navy-500" aria-hidden="true" />
        {t('trust.never.title')}
      </h2>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-navy-600">{t('trust.never.sub')}</p>

      <ul className="mt-6 grid gap-3 md:grid-cols-2">
        {NEVER_ASK.map((line) => (
          <li key={line.id} className="rounded-card border-l-4 border-danger-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-navy-900">{line.never[lang]}</p>
            <p className="mt-1 text-sm leading-relaxed text-navy-600">{line.why[lang]}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Fee calculator.
//
// Shows the cap doing its work, and shows the effective percentage falling as
// the recovery grows. Also shows, without flinching, that the fee is a real
// amount of money.
// ---------------------------------------------------------------------------

const PRESETS = [25_000, 96_450, 250_000, 597_190];

export function FeeCalculator() {
  const { t } = useLang();
  const [value, setValue] = useState('96450');

  const recovered = Number(value.replace(/[^\d]/g, '')) || 0;
  const quote = quoteFee(recovered);

  return (
    <section>
      <h2 className="text-2xl font-bold tracking-tight text-navy-900">{t('fee.title')}</h2>

      <div className="mt-5 max-w-md">
        <Field
          label={t('fee.recovered')}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          inputMode="numeric"
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setValue(String(p))}
              className="rounded-full border border-navy-200 px-3 py-1 text-xs font-medium text-navy-600 hover:bg-navy-50"
            >
              {formatInr(p)}
            </button>
          ))}
        </div>
      </div>

      {recovered > 0 ? (
        <div className="mt-5 grid max-w-md gap-3 sm:grid-cols-2">
          <div className="pw-card">
            <p className="text-xs uppercase tracking-wide text-navy-400">{t('fee.fee')}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-navy-900">{formatInr(quote.fee)}</p>
            <p className="mt-1 text-xs text-navy-500">
              {t('fee.effective', quote.effectivePercent.toFixed(1))}
            </p>
          </div>
          <div className="pw-card border-found-200">
            <p className="text-xs uppercase tracking-wide text-navy-400">{t('fee.keep')}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-found-700">{formatInr(quote.youKeep)}</p>
          </div>
        </div>
      ) : null}

      <div className="mt-3 max-w-md">
        <Note tone={quote.capped ? 'found' : 'neutral'}>
          {quote.capped ? t('fee.capped', FEE_CAP_INR.toLocaleString('en-IN')) : t('fee.none')}
        </Note>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Honest comparison.
//
// Including the row where we lose. A pricing page that concedes the point where
// it genuinely loses is worth more than one that pretends there is no contest.
// ---------------------------------------------------------------------------

export function Comparison() {
  const { lang, t } = useLang();

  return (
    <section>
      <h2 className="text-2xl font-bold tracking-tight text-navy-900">{t('compare.title')}</h2>

      {/* Wide table scrolls inside its own container; the page never does. */}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-navy-200">
              <th scope="col" className="p-3 text-left font-semibold text-navy-500" />
              <th scope="col" className="p-3 text-left font-semibold text-navy-900">
                {t('compare.diy')}
              </th>
              <th scope="col" className="p-3 text-left font-semibold text-navy-900">
                {t('compare.agent')}
              </th>
              <th scope="col" className="p-3 text-left font-semibold text-navy-900">
                {t('compare.us')}
              </th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map((row) => (
              <tr key={row.id} className="border-b border-navy-100 align-top">
                <th scope="row" className="p-3 text-left font-semibold text-navy-700">
                  {row.label[lang]}
                </th>
                <td className="p-3 leading-relaxed text-navy-600">{row.diy[lang]}</td>
                <td className="p-3 leading-relaxed text-navy-600">{row.agent[lang]}</td>
                <td className="bg-navy-50 p-3 leading-relaxed text-navy-700">{row.us[lang]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-card border-2 border-found-200 bg-white p-5">
          <p className="flex items-center gap-2 font-semibold text-navy-900">
            <ThumbsUp className="h-4 w-4 shrink-0 text-found-600" aria-hidden="true" />
            {lang === 'hi' ? 'हमें लेना कब समझदारी है' : 'When we are worth paying for'}
          </p>
          <ul className="mt-3 space-y-2">
            {WHEN_WE_HELP[lang].map((line) => (
              <li key={line} className="text-sm leading-relaxed text-navy-600">
                {line}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-card border-2 border-navy-200 bg-white p-5">
          <p className="flex items-center gap-2 font-semibold text-navy-900">
            <ThumbsDown className="h-4 w-4 shrink-0 text-navy-400" aria-hidden="true" />
            {lang === 'hi' ? 'कब हमें न लें' : 'When you should not bother with us'}
          </p>
          <ul className="mt-3 space-y-2">
            {WHEN_WE_DONT[lang].map((line) => (
              <li key={line} className="text-sm leading-relaxed text-navy-600">
                {line}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function GuideTeaser() {
  const { t } = useLang();
  return (
    <div className="pw-card-quiet">
      <h3 className="text-lg font-semibold text-navy-900">{t('trust.diy.title')}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-navy-600">{t('trust.diy.sub')}</p>
      <Link href="/guide" className="pw-btn-secondary mt-4 inline-flex">
        {t('trust.diy.cta')}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
