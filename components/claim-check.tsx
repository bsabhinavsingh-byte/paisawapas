'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, HelpCircle, Info, Printer } from 'lucide-react';
import { Button, Field, Note } from './ui';
import { ClaimPlanView } from './claim-plan';
import { useLang } from './lang-provider';
import { buildClaimPlan, type AccountFacts, type EmploymentStatus } from '@/lib/gap-analysis';

// ---------------------------------------------------------------------------
// The free rejection checker.
//
// This is the only part of the product that can reach a real person right now.
// Discovery is blocked on an EPFO integration that does not exist and may take
// months; the claim plan is not blocked on anything. buildClaimPlan imports
// types and nothing else -- no database, no auth, no portal, no PII.
//
// So the member supplies the seven facts themselves. Every one of them is
// visible on their own EPFO KYC page or their payslip, and none of them is
// personally identifying: no name, no UAN, no PAN, no phone. Nothing is sent to
// a server and nothing is stored. It runs entirely in the browser.
//
// It is deliberately free, permanently. It tells a large share of users that
// they should file it themselves and keep the fee. That is the point: the
// people it sends away were never going to be good customers, and the people it
// keeps arrive already understanding why their claim is hard.
// ---------------------------------------------------------------------------

type Tri = 'yes' | 'no' | 'unsure';

// A tri-state answer collapses to the pessimistic case, and the UI says so.
// Silently assuming the optimistic case would produce a clean report for
// someone whose claim is about to bounce, which is the exact failure this tool
// exists to prevent.
function triToBool(v: Tri): boolean {
  return v === 'yes';
}

interface Answers {
  situation: EmploymentStatus;
  serviceYears: string;
  balance: string;
  employer: AccountFacts['employerStatus'];
  aadhaar: Tri;
  bank: Tri;
  pan: Tri;
  exit: Tri;
}

const DEFAULTS: Answers = {
  situation: 'not_working',
  serviceYears: '',
  balance: '',
  employer: 'active',
  aadhaar: 'unsure',
  bank: 'unsure',
  pan: 'unsure',
  exit: 'unsure'
};

export function ClaimCheck() {
  const { t } = useLang();
  const [a, setA] = useState<Answers>(DEFAULTS);
  const [submitted, setSubmitted] = useState(false);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) =>
    setA((prev) => ({ ...prev, [k]: v }));

  const serviceYears = Number(a.serviceYears.replace(/[^\d.]/g, ''));
  const balance = Number(a.balance.replace(/[^\d]/g, ''));
  const ready = serviceYears > 0 && balance > 0;

  const unsureCount = [a.aadhaar, a.bank, a.pan, a.exit].filter((x) => x === 'unsure').length;

  const plan = useMemo(() => {
    if (!ready || !submitted) return null;
    const facts: AccountFacts = {
      serviceMonths: Math.round(serviceYears * 12),
      aadhaarSeeded: triToBool(a.aadhaar),
      bankSeeded: triToBool(a.bank),
      panSeeded: triToBool(a.pan),
      employerStatus: a.employer,
      exitMarked: triToBool(a.exit),
      balance
    };
    return buildClaimPlan(facts, {
      employmentStatus: a.situation,
      // The member told us their situation directly, so there is no exit date
      // to derive a waiting period from. The two-month rule is surfaced in the
      // guide instead of guessed at here.
      monthsSinceExit: null,
      ageYears: null
    });
  }, [ready, submitted, serviceYears, balance, a.aadhaar, a.bank, a.pan, a.employer, a.exit, a.situation]);

  if (plan) {
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">{t('cc.result.title')}</h1>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              {t('cc.print')}
            </Button>
            <Button variant="ghost" onClick={() => setSubmitted(false)}>
              {t('cc.again')}
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <Note tone={plan.rejectionRisk === 'low' ? 'found' : 'pending'}>
            {plan.rejectionRisk === 'low' ? (
              <span className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {t('cc.result.clean')}
              </span>
            ) : (
              t('cc.result.issues')
            )}
          </Note>
        </div>

        {unsureCount > 0 ? (
          <div className="mt-3">
            <Note tone="neutral">
              <span className="flex items-start gap-2">
                <HelpCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {t('cc.unsure.count', unsureCount)}
              </span>
            </Note>
          </div>
        ) : null}

        <ClaimPlanView plan={plan} amount={balance} />

        <p className="mt-6 flex gap-2 text-xs leading-relaxed text-navy-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {t('cc.disclaimer')}
        </p>

        {/* Only offered when the plan actually needs a human. Pitching our paid
            service to someone whose claim is clean would undo the credibility
            the free report just earned. */}
        {plan.requiresHumanOps ? (
          <div className="pw-card-quiet mt-8 print:hidden">
            <h2 className="text-lg font-semibold text-navy-900">{t('cc.help.title')}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-navy-600">{t('cc.help.sub')}</p>
            <Link href="/fees" className="pw-btn-primary mt-4 inline-flex">
              {t('cc.help.cta')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">{t('cc.title')}</h1>
      <p className="mt-3 text-base leading-relaxed text-navy-600">{t('cc.sub')}</p>
      <p className="mt-3 text-sm font-medium text-found-700">{t('cc.free')}</p>

      <div className="mt-8 space-y-7">
        <Choice
          legend={t('cc.q.situation')}
          value={a.situation}
          onChange={(v) => set('situation', v as EmploymentStatus)}
          options={[
            { value: 'employed_elsewhere', label: t('situation.employed_elsewhere') },
            { value: 'not_working', label: t('situation.not_working') },
            { value: 'retiring', label: t('situation.retiring') }
          ]}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={t('cc.q.service')}
            help={t('cc.q.service.help')}
            value={a.serviceYears}
            onChange={(e) => set('serviceYears', e.target.value)}
            inputMode="decimal"
            placeholder="4"
          />
          <Field
            label={t('cc.q.balance')}
            help={t('cc.q.balance.help')}
            value={a.balance}
            onChange={(e) => set('balance', e.target.value)}
            inputMode="numeric"
            placeholder="180000"
          />
        </div>

        <Choice
          legend={t('cc.q.employer')}
          value={a.employer}
          onChange={(v) => set('employer', v as AccountFacts['employerStatus'])}
          options={[
            { value: 'active', label: t('cc.q.employer.active') },
            { value: 'closed', label: t('cc.q.employer.closed') },
            { value: 'merged', label: t('cc.q.employer.merged') }
          ]}
        />

        <div>
          <TriQuestion legend={t('cc.q.aadhaar')} value={a.aadhaar} onChange={(v) => set('aadhaar', v)} />
          <div className="mt-4">
            <TriQuestion legend={t('cc.q.bank')} value={a.bank} onChange={(v) => set('bank', v)} />
          </div>
          <div className="mt-4">
            <TriQuestion legend={t('cc.q.pan')} value={a.pan} onChange={(v) => set('pan', v)} />
          </div>
          <p className="mt-3 text-sm text-navy-500">{t('cc.kyc.where')}</p>
        </div>

        <div>
          <TriQuestion legend={t('cc.q.exit')} value={a.exit} onChange={(v) => set('exit', v)} />
          <p className="mt-3 text-sm text-navy-500">{t('cc.exit.where')}</p>
        </div>
      </div>

      <Button className="mt-8" block disabled={!ready} onClick={() => setSubmitted(true)}>
        {t('cc.run')}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Button>

      <p className="mt-4 flex gap-2 text-xs leading-relaxed text-navy-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {t('cc.disclaimer')}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------

function Choice({
  legend,
  value,
  onChange,
  options
}: {
  legend: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  const name = legend.replace(/\s+/g, '-').toLowerCase();

  return (
    <fieldset>
      <legend className="pw-label">{legend}</legend>
      <div className="mt-1 space-y-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={
              value === o.value
                ? 'flex cursor-pointer items-center gap-3 rounded-lg border-2 border-navy-700 bg-navy-50 p-3'
                : 'flex cursor-pointer items-center gap-3 rounded-lg border-2 border-navy-100 bg-white p-3 hover:border-navy-300'
            }
          >
            <input
              type="radio"
              name={name}
              className="h-4 w-4 shrink-0 border-navy-300 text-navy-700 focus:ring-navy-500"
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            <span className="text-sm font-medium text-navy-900">{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function TriQuestion({
  legend,
  value,
  onChange
}: {
  legend: string;
  value: Tri;
  onChange: (v: Tri) => void;
}) {
  const { t } = useLang();
  const name = legend.replace(/\s+/g, '-').toLowerCase();

  const opts: { value: Tri; label: string }[] = [
    { value: 'yes', label: t('cc.yes') },
    { value: 'no', label: t('cc.no') },
    { value: 'unsure', label: t('cc.unsure') }
  ];

  return (
    <fieldset>
      <legend className="pw-label">{legend}</legend>
      <div className="mt-1 flex flex-wrap gap-2">
        {opts.map((o) => (
          <label
            key={o.value}
            className={
              value === o.value
                ? 'cursor-pointer rounded-full border-2 border-navy-700 bg-navy-800 px-4 py-1.5 text-sm font-medium text-white'
                : 'cursor-pointer rounded-full border-2 border-navy-200 bg-white px-4 py-1.5 text-sm font-medium text-navy-700 hover:border-navy-400'
            }
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
