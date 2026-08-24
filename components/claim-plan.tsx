'use client';

import { AlertTriangle, Bot, CheckCircle2, FileText, Headset, Info, Receipt, User } from 'lucide-react';
import { Note } from './ui';
import { useLang } from './lang-provider';
import { formatInr } from '@/lib/i18n';
import { quoteFee } from '@/lib/estimator';
import type { ClaimPlan } from '@/lib/gap-analysis';
import type { WorkOwner } from '@/lib/types';

// The claim plan.
//
// This is what separates the product from EPFO's own passbook app, which shows
// a balance for free. A balance is not useful; knowing that your claim will be
// rejected because nobody marked your exit date, that you will lose 30% to tax
// because your PAN is not linked, and that your pension cannot be withdrawn at
// all after ten years -- that is the thing worth paying for.
//
// Every finding names who owns it, using the same automated / our-team / you
// vocabulary as the landing page, so the honesty promise is consistent from the
// first screen to the one where money is on the line.

const OWNER_PILL: Record<WorkOwner, string> = {
  automated: 'pw-owner-automated',
  our_team: 'pw-owner-team',
  you: 'pw-owner-you'
};

const OWNER_ICON: Record<WorkOwner, typeof Bot> = {
  automated: Bot,
  our_team: Headset,
  you: User
};

const OWNER_LABEL_KEY: Record<WorkOwner, string> = {
  automated: 'split.automated',
  our_team: 'split.ourteam',
  you: 'split.you'
};

function OwnerPill({ owner }: { owner: WorkOwner }) {
  const { t } = useLang();
  const Icon = OWNER_ICON[owner];
  return (
    <span className={OWNER_PILL[owner]}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {t(OWNER_LABEL_KEY[owner])}
    </span>
  );
}

// Red is reserved for genuine errors, so a high rejection risk reads amber
// here rather than alarming red -- the claim is not broken, it is fixable, and
// that is exactly the message. The individual blockers below still carry a red
// left border, because each of those really will sink the claim if ignored.
const RISK_TONE = {
  low: { note: 'pw-note-found', key: 'plan.risk.low' },
  medium: { note: 'pw-note-pending', key: 'plan.risk.medium' },
  high: { note: 'pw-note-pending', key: 'plan.risk.high' }
} as const;

export function ClaimPlanView({ plan, amount }: { plan: ClaimPlan; amount: number }) {
  const { lang, t } = useLang();

  const blockers = plan.findings.filter((f) => f.severity === 'blocker');
  const risks = plan.findings.filter((f) => f.severity === 'risk');
  const notes = plan.findings.filter((f) => f.severity === 'note');
  const fee = quoteFee(amount);
  const risk = RISK_TONE[plan.rejectionRisk];

  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold tracking-tight text-navy-900">{t('plan.title')}</h2>

      {/* Form + route + risk, the three facts that determine everything else. */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="pw-card">
          <p className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-navy-400">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            {t('plan.form')}
          </p>
          <ul className="mt-2 space-y-1">
            {plan.formLabels.map((f, i) => (
              <li key={plan.forms[i]} className="text-sm font-semibold text-navy-900">
                {f[lang]}
              </li>
            ))}
          </ul>
        </div>

        <div className="pw-card">
          <p className="text-xs uppercase tracking-wide text-navy-400">{t('plan.route')}</p>
          <p className="mt-2 text-sm font-semibold text-navy-900">
            {plan.route === 'online_esign' ? t('plan.route.online') : t('plan.route.physical')}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-navy-600">{plan.routeReason[lang]}</p>
        </div>
      </div>

      {/* Rejection risk, anchored to the real EPFO rejection rate. */}
      <div className="mt-3">
        <div className={risk.note}>
          <p className="font-semibold">
            {t('plan.risk')}: {t(risk.key)}
          </p>
          <p className="mt-1">{t('plan.risk.sub')}</p>
        </div>
      </div>

      <FindingGroup title={t('plan.blockers')} findings={blockers} icon={AlertTriangle} tone="danger" />
      <FindingGroup title={t('plan.risks')} findings={risks} icon={AlertTriangle} tone="pending" />
      <FindingGroup title={t('plan.notes')} findings={notes} icon={Info} tone="neutral" />

      {/* Tax. Often the single most valuable thing on this screen. */}
      {plan.tds.applies ? (
        <div className="mt-6">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-navy-500">
            <Receipt className="h-4 w-4" aria-hidden="true" />
            {t('plan.tds')}
          </h3>
          <div className="mt-2">
            <Note tone={plan.tds.avoidable ? 'pending' : 'neutral'}>
              <p>{plan.tds.message[lang]}</p>
              {plan.tds.avoidable ? (
                <p className="mt-2 font-semibold">{t('plan.tds.avoidable')}</p>
              ) : null}
            </Note>
          </div>
        </div>
      ) : (
        <div className="mt-6">
          <Note tone="found">
            <span className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {plan.tds.message[lang]}
            </span>
          </Note>
        </div>
      )}

      {/* Documents, specific to this person. */}
      <div className="mt-6">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-navy-500">{t('plan.docs')}</h3>
        <ul className="mt-2 space-y-2">
          {plan.documents.map((doc) => (
            <li key={doc.id} className="pw-card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-sm font-semibold text-navy-900">{doc.label[lang]}</p>
                <OwnerPill owner={doc.owner} />
              </div>
              <p className="mt-1 text-sm leading-relaxed text-navy-600">{doc.why[lang]}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Agency timeline and fee. */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="pw-card-quiet">
          <p className="text-xs uppercase tracking-wide text-navy-400">{t('plan.sla')}</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-navy-900">
            {t('plan.sla.days', plan.agencySlaDays)}
          </p>
        </div>
        <div className="pw-card-quiet">
          <p className="text-xs uppercase tracking-wide text-navy-400">{t('fee.title')}</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-navy-900">
            {formatInr(fee.fee)}
            {fee.capped ? (
              <span className="ml-2 text-xs font-medium text-found-700">
                {t('fee.effective', fee.effectivePercent.toFixed(1))}
              </span>
            ) : null}
          </p>
          <p className="mt-1 text-sm text-navy-600">
            {t('fee.keep')}: <span className="font-semibold tabular-nums">{formatInr(fee.youKeep)}</span>
          </p>
        </div>
      </div>
    </section>
  );
}

function FindingGroup({
  title,
  findings,
  icon: Icon,
  tone
}: {
  title: string;
  findings: ClaimPlan['findings'];
  icon: typeof AlertTriangle;
  tone: 'danger' | 'pending' | 'neutral';
}) {
  const { lang } = useLang();
  if (findings.length === 0) return null;

  const border =
    tone === 'danger' ? 'border-danger-200' : tone === 'pending' ? 'border-pending-200' : 'border-navy-200';

  return (
    <div className="mt-6">
      <h3 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-navy-500">
        <Icon className="h-4 w-4" aria-hidden="true" />
        {title}
      </h3>
      <ul className="mt-2 space-y-2">
        {findings.map((f) => (
          <li key={f.id} className={`rounded-card border-l-4 bg-white p-4 shadow-sm ${border}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-sm font-semibold text-navy-900">{f.title[lang]}</p>
              <OwnerPill owner={f.owner} />
            </div>
            <p className="mt-1 text-sm leading-relaxed text-navy-600">{f.detail[lang]}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
