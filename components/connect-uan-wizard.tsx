'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Info, ShieldCheck } from 'lucide-react';
import { Button, ConsentCheckbox, Field, Note, ProgressStatus, StepDots } from './ui';
import { WorkSplit } from './work-split';
import { ClaimPlanView } from './claim-plan';
import { useLang } from './lang-provider';
import { formatInr, translateOr } from '@/lib/i18n';
import { FEE_CAP_INR, quoteFee } from '@/lib/estimator';
import { PLANNED_SOURCES } from '@/lib/sources-meta';
import { REQUIRED_CONSENT_ITEMS, type ConsentItem } from '@/lib/validation';
import type { DiscoveredAccount, DiscoverySourceId } from '@/lib/types';
import {
  buildClaimPlan,
  factsFromAccount,
  monthsSince,
  type EmploymentStatus
} from '@/lib/gap-analysis';

// ---------------------------------------------------------------------------
// The UAN connect flow.
//
// Labelled "Connect your UAN" throughout -- never "searching for your money".
// EPFO opens a passbook only to its own member, so this is an assisted
// self-lookup that runs inside a session the user authorises with their own
// OTP. Presenting it as a background search would be a lie the user discovers
// at exactly the moment they are asked to trust us with a bank account number.
// ---------------------------------------------------------------------------

type Stage = 'consent' | 'identity' | 'situation' | 'uan' | 'otp' | 'result';

interface Totals {
  min: number;
  max: number;
  exact: boolean;
}

interface ResultState {
  kind: 'matched' | 'partial_match' | 'no_match';
  accounts: DiscoveredAccount[];
  total: Totals | null;
  reasonCode?: string;
  reason?: string;
}

const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE !== 'false';
const MOCK_OTP_HINT = process.env.NEXT_PUBLIC_MOCK_EPFO_OTP ?? '123456';

const STAGE_ORDER: Stage[] = ['consent', 'identity', 'situation', 'uan', 'otp', 'result'];

// Server responses carry a stable reasonCode plus English prose. We show the
// translated code where we have one and fall back to the server's own wording
// otherwise -- never a raw key, never English text in a Hindi interface when a
// translation exists.
interface ServerReason {
  reasonCode?: string;
  message?: string;
  reason?: string;
}

function useServerText() {
  const { lang } = useLang();
  return (r: ServerReason, fallback: string): string => {
    const prose = r.message ?? r.reason ?? fallback;
    return r.reasonCode ? translateOr(lang, `reason.${r.reasonCode}`, prose) : prose;
  };
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return (await res.json()) as T;
}

export function ConnectUanWizard() {
  const { t } = useLang();
  const serverText = useServerText();

  const [stage, setStage] = useState<Stage>('consent');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // One session reference per attempt, generated client-side. It ties consent,
  // attempts and discoveries together before there is any user account.
  const sessionRef = useMemo(
    () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : ''),
    []
  );

  const [consent, setConsent] = useState<Record<ConsentItem, boolean>>({
    identity_use: false,
    authorised_session: false,
    store_encrypted: false,
    not_government: false,
    contact_by_whatsapp: false
  });

  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [phone, setPhone] = useState('');
  const [pan, setPan] = useState('');
  const [uan, setUan] = useState('');
  // Drives form selection in the gap-analysis engine. Without it we cannot tell
  // a transfer (Form 13) from a withdrawal (Form 19), which is the single most
  // consequential fork in the whole product.
  const [employmentStatus, setEmploymentStatus] = useState<EmploymentStatus>('not_working');
  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupNote, setLookupNote] = useState<string | null>(null);

  const [challengeRef, setChallengeRef] = useState('');
  const [maskedTarget, setMaskedTarget] = useState('');
  const [otp, setOtp] = useState('');

  const [progressLabel, setProgressLabel] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [result, setResult] = useState<ResultState | null>(null);

  const startTimer = useCallback((label: string) => {
    setProgressLabel(label);
    setElapsed(0);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setProgressLabel('');
  }, []);

  useEffect(() => () => stopTimer(), [stopTimer]);

  const allConsented = REQUIRED_CONSENT_ITEMS.every((k) => consent[k]);

  // -------------------------------------------------------------------------
  // Actions
  // -------------------------------------------------------------------------

  async function handleLookupUan() {
    setError(null);
    setLookupNote(null);
    if (!pan.trim()) {
      setError(t('identity.pan'));
      return;
    }
    setBusy(true);
    try {
      const data = await postJson<{ ok: boolean; found?: boolean; uan?: string; message?: string }>(
        '/api/discovery/uan/lookup',
        { sessionRef, pan: pan.trim().toUpperCase() }
      );
      if (!data.ok) {
        setError(serverText(data, t('error.generic')));
      } else if (data.found && data.uan) {
        setUan(data.uan);
        setLookupOpen(false);
        setLookupNote(t('uan.lookup.found', data.uan));
      } else {
        setLookupNote(t('uan.lookup.notfound'));
      }
    } catch {
      setError(t('error.generic'));
    } finally {
      setBusy(false);
    }
  }

  async function handleSendOtp() {
    setError(null);
    setBusy(true);
    startTimer(t('connect.progress.sending'));

    try {
      const data = await postJson<{
        ok: boolean;
        stage?: string;
        challengeRef?: string;
        maskedTarget?: string;
        reasonCode?: string;
        message?: string;
      }>('/api/discovery/uan/start', {
        sessionRef,
        name: name.trim(),
        dob,
        phone: phone.trim(),
        pan: pan.trim() ? pan.trim().toUpperCase() : undefined,
        uan: uan.trim() ? uan.trim() : undefined,
        consent: REQUIRED_CONSENT_ITEMS.filter((k) => consent[k])
      });

      if (!data.ok || !data.challengeRef) {
        setError(serverText(data, t('error.generic')));
        return;
      }

      setChallengeRef(data.challengeRef);
      setMaskedTarget(data.maskedTarget ?? '');
      setStage('otp');
    } catch {
      setError(t('error.generic'));
    } finally {
      stopTimer();
      setBusy(false);
    }
  }

  async function handleVerifyOtp() {
    setError(null);
    setBusy(true);
    startTimer(t('connect.progress.reading'));

    try {
      const data = await postJson<{
        ok: boolean;
        stage?: string;
        accounts?: DiscoveredAccount[];
        total?: Totals;
        reasonCode?: string;
        reason?: string;
        message?: string;
      }>('/api/discovery/uan/verify', { sessionRef, challengeRef, otp: otp.trim() });

      if (!data.ok) {
        setError(serverText(data, t('error.generic')));
        return;
      }

      if (data.stage === 'no_match') {
        setResult({
          kind: 'no_match',
          accounts: [],
          total: null,
          reasonCode: data.reasonCode,
          reason: data.reason
        });
      } else if (data.stage === 'matched' || data.stage === 'partial_match') {
        setResult({
          kind: data.stage,
          accounts: data.accounts ?? [],
          total: data.total ?? null,
          reasonCode: data.reasonCode,
          reason: data.reason
        });
      } else {
        setError(t('error.generic'));
        return;
      }

      setStage('result');
    } catch {
      setError(t('error.generic'));
    } finally {
      stopTimer();
      setBusy(false);
    }
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  const stepIndex = STAGE_ORDER.indexOf(stage);

  return (
    <div className="pw-container-narrow py-8 sm:py-12">
      <div className="mb-6 flex items-center justify-between gap-4">
        <StepDots
          total={STAGE_ORDER.length}
          current={stepIndex}
          label={t('wizard.step', stepIndex + 1, STAGE_ORDER.length)}
        />
        <Link href="/" className="pw-btn-ghost">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {t('wizard.back')}
        </Link>
      </div>

      {error ? (
        <div className="mb-5">
          <Note tone="danger">{error}</Note>
        </div>
      ) : null}

      {stage === 'consent' ? (
        <section>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">{t('consent.title')}</h1>
          <p className="mt-2 text-sm leading-relaxed text-navy-600">{t('consent.sub')}</p>

          <div className="mt-5 space-y-1">
            {REQUIRED_CONSENT_ITEMS.map((key) => (
              <ConsentCheckbox
                key={key}
                checked={consent[key]}
                onChange={(v) => setConsent((c) => ({ ...c, [key]: v }))}
              >
                {t(`consent.${key}`)}
              </ConsentCheckbox>
            ))}
          </div>

          {!allConsented ? (
            <p className="mt-3 text-sm text-navy-500">{t('consent.incomplete')}</p>
          ) : null}

          <Button
            className="mt-6"
            block
            disabled={!allConsented}
            onClick={() => {
              setError(null);
              setStage('identity');
            }}
          >
            {t('consent.accept_all')}
          </Button>
        </section>
      ) : null}

      {stage === 'identity' ? (
        <section>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">{t('identity.title')}</h1>
          <p className="mt-2 text-sm leading-relaxed text-navy-600">{t('identity.sub')}</p>

          <div className="mt-5 space-y-4">
            <Field
              label={t('identity.name')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              inputMode="text"
            />
            <Field
              label={t('identity.dob')}
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              autoComplete="bday"
            />
            <Field
              label={t('identity.phone')}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              inputMode="numeric"
              autoComplete="tel"
              maxLength={13}
            />
            <Field
              label={t('identity.pan')}
              help={t('identity.pan.help')}
              value={pan}
              onChange={(e) => setPan(e.target.value.toUpperCase())}
              maxLength={10}
              autoCapitalize="characters"
            />
          </div>

          <div className="mt-6 flex gap-3">
            <Button variant="secondary" onClick={() => setStage('consent')}>
              {t('wizard.back')}
            </Button>
            <Button
              block
              disabled={!name.trim() || !dob || !phone.trim()}
              onClick={() => {
                setError(null);
                setStage('situation');
              }}
            >
              {t('wizard.continue')}
            </Button>
          </div>
        </section>
      ) : null}

      {stage === 'situation' ? (
        <section>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">{t('situation.title')}</h1>
          <p className="mt-2 text-sm leading-relaxed text-navy-600">{t('situation.sub')}</p>

          <div className="mt-5 space-y-3">
            {(['employed_elsewhere', 'not_working', 'retiring'] as EmploymentStatus[]).map((opt) => (
              <label
                key={opt}
                htmlFor={`sit-${opt}`}
                className={
                  employmentStatus === opt
                    ? 'flex cursor-pointer items-start gap-3 rounded-card border-2 border-navy-700 bg-navy-50 p-4'
                    : 'flex cursor-pointer items-start gap-3 rounded-card border-2 border-navy-100 bg-white p-4 hover:border-navy-300'
                }
              >
                <input
                  id={`sit-${opt}`}
                  type="radio"
                  name="employment-status"
                  className="mt-1 h-4 w-4 shrink-0 border-navy-300 text-navy-700 focus:ring-navy-500"
                  checked={employmentStatus === opt}
                  onChange={() => setEmploymentStatus(opt)}
                />
                <span>
                  <span className="block text-sm font-semibold text-navy-900">{t(`situation.${opt}`)}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-navy-600">
                    {t(`situation.${opt}.detail`)}
                  </span>
                </span>
              </label>
            ))}
          </div>

          <div className="mt-6 flex gap-3">
            <Button variant="secondary" onClick={() => setStage('identity')}>
              {t('wizard.back')}
            </Button>
            <Button
              block
              onClick={() => {
                setError(null);
                setStage('uan');
              }}
            >
              {t('wizard.continue')}
            </Button>
          </div>
        </section>
      ) : null}

      {stage === 'uan' ? (
        <section>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">
            {lookupOpen ? t('uan.lookup.title') : t('uan.title')}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-navy-600">
            {lookupOpen ? t('uan.lookup.sub') : t('uan.sub')}
          </p>

          {lookupNote ? (
            <div className="mt-4">
              <Note tone={uan ? 'found' : 'pending'}>{lookupNote}</Note>
            </div>
          ) : null}

          <div className="mt-5 space-y-4">
            {lookupOpen ? (
              <>
                <Field
                  label="PAN"
                  value={pan}
                  onChange={(e) => setPan(e.target.value.toUpperCase())}
                  maxLength={10}
                  autoCapitalize="characters"
                />
                <Button block loading={busy} onClick={handleLookupUan}>
                  {t('uan.lookup.action')}
                </Button>
                <Button variant="ghost" onClick={() => setLookupOpen(false)}>
                  {t('uan.back')}
                </Button>
              </>
            ) : (
              <>
                <Field
                  label={t('uan.field')}
                  value={uan}
                  onChange={(e) => setUan(e.target.value.replace(/\D/g, ''))}
                  inputMode="numeric"
                  maxLength={12}
                />
                <Button variant="ghost" onClick={() => setLookupOpen(true)}>
                  {t('uan.unknown')}
                </Button>
              </>
            )}
          </div>

          {/* The connect step is explained here, before it happens, because the
              user is about to be asked for an OTP they may not expect. */}
          <div className="mt-6">
            <Note tone="neutral" title={t('connect.title')}>
              <p className="flex gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('connect.sub')}</span>
              </p>
            </Note>
          </div>

          {MOCK_MODE ? (
            <p className="mt-3 flex gap-2 text-xs leading-relaxed text-navy-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {t('connect.mock.hint', MOCK_OTP_HINT)}
            </p>
          ) : null}

          {busy && progressLabel ? (
            <div className="mt-5">
              <ProgressStatus
                label={progressLabel}
                elapsedSec={elapsed}
                slowLabel={t('connect.progress.slow')}
              />
            </div>
          ) : null}

          <div className="mt-6 flex gap-3">
            <Button variant="secondary" onClick={() => setStage('situation')} disabled={busy}>
              {t('wizard.back')}
            </Button>
            <Button block loading={busy} disabled={!uan.trim() && !pan.trim()} onClick={handleSendOtp}>
              {t('connect.action')}
            </Button>
          </div>
        </section>
      ) : null}

      {stage === 'otp' ? (
        <section>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">{t('connect.otp.title')}</h1>
          <p className="mt-2 text-sm leading-relaxed text-navy-600">
            {t('connect.otp.sub', maskedTarget)}
          </p>

          {/* The number EPFO sends to is its own record, which is very often an
              old handset the member no longer holds -- and it is nearly never the
              number they just typed into our form. Left unexplained this reads as
              a bug in our app, when it is actually the single most common real
              reason a member cannot proceed. Say so here, and be clear we cannot
              fix it for them. */}
          <div className="mt-3">
            <Note tone="pending">{t('connect.otp.mismatch')}</Note>
          </div>

          <div className="mt-5">
            <Field
              label={t('connect.otp.field')}
              className="pw-otp"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={8}
            />
          </div>

          {MOCK_MODE ? (
            <p className="mt-3 flex gap-2 text-xs leading-relaxed text-navy-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {t('connect.mock.hint', MOCK_OTP_HINT)}
            </p>
          ) : null}

          {busy && progressLabel ? (
            <div className="mt-5">
              <ProgressStatus
                label={progressLabel}
                elapsedSec={elapsed}
                slowLabel={t('connect.progress.slow')}
              />
            </div>
          ) : null}

          <div className="mt-6 flex gap-3">
            <Button variant="secondary" onClick={() => setStage('uan')} disabled={busy}>
              {t('wizard.back')}
            </Button>
            <Button block loading={busy} disabled={otp.trim().length < 4} onClick={handleVerifyOtp}>
              {t('connect.otp.action')}
            </Button>
          </div>
        </section>
      ) : null}

      {stage === 'result' && result ? (
        <ResultView result={result} sessionRef={sessionRef} employmentStatus={employmentStatus} />
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Result
// ---------------------------------------------------------------------------

function ResultView({
  result,
  sessionRef,
  employmentStatus
}: {
  result: ResultState;
  sessionRef: string;
  employmentStatus: EmploymentStatus;
}) {
  const { t } = useLang();
  const serverText = useServerText();

  if (result.kind === 'no_match') {
    return (
      <section>
        <h1 className="text-2xl font-bold tracking-tight text-navy-900">{t('result.none.title')}</h1>
        <div className="mt-4">
          <Note tone="found">{serverText(result, t('result.none.body'))}</Note>
        </div>
        <ZeroMatchWaitlist sessionRef={sessionRef} />
      </section>
    );
  }

  const { total } = result;
  const exact = total?.exact ?? false;

  return (
    <section>
      <h1 className="text-2xl font-bold tracking-tight text-navy-900">
        {result.kind === 'matched' ? t('result.matched.title') : t('result.partial.title')}
      </h1>

      {total ? (
        <div className="mt-5 rounded-card border-2 border-found-500/30 bg-found-50 p-5">
          <p className="text-sm font-medium text-found-700">{exact ? t('result.total') : t('result.approx')}</p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-found-700">
            {exact ? formatInr(total.min) : `${formatInr(total.min)} – ${formatInr(total.max)}`}
          </p>
        </div>
      ) : null}

      {result.reason || result.reasonCode ? (
        <div className="mt-4">
          <Note tone="pending">{serverText(result, '')}</Note>
        </div>
      ) : null}

      <ul className="mt-5 space-y-3">
        {result.accounts.map((a) => {
          const employerStatus = String(a.signals.employerStatus ?? 'active');
          return (
            <li key={a.externalRef} className="pw-card">
              <p className="text-xs uppercase tracking-wide text-navy-400">{t('result.employer')}</p>
              <p className="mt-0.5 font-semibold text-navy-900">{a.institutionName}</p>

              <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-navy-400">{t('result.period')}</dt>
                  <dd className="mt-0.5 text-sm tabular-nums text-navy-700">
                    {a.servicePeriodFrom ?? '—'} → {a.servicePeriodTo ?? t('result.present')}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-navy-400">{t('result.balance')}</dt>
                  <dd className="mt-0.5 text-sm font-semibold tabular-nums text-navy-900">
                    {a.amountIsExact
                      ? formatInr(a.amountMin ?? 0)
                      : `${formatInr(a.amountMin ?? 0)} – ${formatInr(a.amountMax ?? 0)}`}
                  </dd>
                  <dd className="mt-0.5 text-xs text-navy-500">
                    {a.amountIsExact ? t('result.exact') : t('result.range')}
                  </dd>
                </div>
              </dl>

              {/* A closed or merged employer is the single biggest predictor of
                  a claim needing a human. We say so here, at the moment of
                  discovery, rather than letting the user find out three weeks
                  in. */}
              {employerStatus === 'closed' ? (
                <div className="mt-3">
                  <Note tone="pending">{t('result.employer.closed')}</Note>
                </div>
              ) : null}
              {employerStatus === 'merged' ? (
                <div className="mt-3">
                  <Note tone="pending">{t('result.employer.merged')}</Note>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      {/* The cap is per claim, and each PF account is filed as its own claim,
          so two accounts mean two capped fees. Showing only the per-account
          figures would let a user reach the end believing they owe half what
          they actually owe. On a product whose entire pitch is fee honesty,
          that surprise is unaffordable. */}
      {result.accounts.length > 1 ? <CombinedFee accounts={result.accounts} /> : null}

      {/* The person-specific gap analysis: which form, which documents, what
          will get this rejected, and what it costs in tax. This is the part
          EPFO's own passbook app cannot give them, and the reason a fee is
          defensible at all. */}
      {result.accounts.map((a) => {
        const facts = factsFromAccount(a);
        const plan = buildClaimPlan(facts, {
          employmentStatus,
          monthsSinceExit: monthsSince(a.servicePeriodTo),
          ageYears: null
        });
        return (
          <ClaimPlanView key={`plan-${a.externalRef}`} plan={plan} amount={facts.balance} />
        );
      })}

      {/* The generic ownership split still closes the screen, so the promise
          made on the landing page is repeated where money is on the line. */}
      <div className="mt-10">
        <h2 className="mb-4 text-lg font-semibold text-navy-900">{t('split.title')}</h2>
        <WorkSplit showHeading={false} layout="stacked" />
      </div>

      <ZeroMatchWaitlist sessionRef={sessionRef} />
    </section>
  );
}

// ---------------------------------------------------------------------------
// Combined fee across multiple accounts.
// ---------------------------------------------------------------------------

function CombinedFee({ accounts }: { accounts: DiscoveredAccount[] }) {
  const { t } = useLang();

  const quotes = accounts.map((a) => quoteFee(a.amountMin ?? 0));
  const totalFee = quotes.reduce((sum, q) => sum + q.fee, 0);
  const totalKeep = quotes.reduce((sum, q) => sum + q.youKeep, 0);

  return (
    <div className="mt-6 rounded-card border-2 border-navy-200 bg-white p-5">
      <p className="text-sm font-semibold text-navy-900">
        {t('fee.combined.title', accounts.length)}
      </p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-navy-900">{formatInr(totalFee)}</p>
      <p className="mt-1 text-sm text-navy-600">
        {t('fee.combined.keep')}:{' '}
        <span className="font-semibold tabular-nums text-found-700">{formatInr(totalKeep)}</span>
      </p>
      <p className="mt-3 text-sm leading-relaxed text-navy-500">
        {t('fee.combined.note', FEE_CAP_INR.toLocaleString('en-IN'))}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Waitlist. Shown on BOTH a zero match and a successful match: finding PF money
// says nothing about whether the user also has a dormant bank account, and a
// result screen that ends in a full stop wastes the only moment they are paying
// attention.
// ---------------------------------------------------------------------------

const WAITLIST_SOURCES = PLANNED_SOURCES.map((s) => s.id) as Exclude<DiscoverySourceId, 'epf'>[];

function ZeroMatchWaitlist({ sessionRef }: { sessionRef: string }) {
  const { lang, t } = useLang();
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [picked, setPicked] = useState<string[]>(WAITLIST_SOURCES);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    setBusy(true);
    try {
      const data = await postJson<{ ok: boolean; message?: string }>('/api/waitlist', {
        sessionRef,
        phone: phone.trim(),
        name: name.trim() || undefined,
        sources: picked
      });
      if (data.ok) setDone(true);
      else setError(data.message ?? t('error.generic'));
    } catch {
      setError(t('error.generic'));
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="mt-6">
        <Note tone="found">
          <span className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {t('waitlist.done')}
          </span>
        </Note>
      </div>
    );
  }

  return (
    <div className="pw-card-quiet mt-6">
      <h2 className="text-lg font-semibold text-navy-900">{t('nomatch.title')}</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-navy-600">{t('nomatch.body')}</p>

      {error ? (
        <div className="mt-3">
          <Note tone="danger">{error}</Note>
        </div>
      ) : null}

      <fieldset className="mt-4">
        <legend className="pw-label">{t('waitlist.sources')}</legend>
        <div className="space-y-1">
          {PLANNED_SOURCES.map((src) => (
            <ConsentCheckbox
              key={src.id}
              checked={picked.includes(src.id)}
              onChange={(v) =>
                setPicked((p) => (v ? [...new Set([...p, src.id])] : p.filter((x) => x !== src.id)))
              }
            >
              {src.displayName[lang]}
            </ConsentCheckbox>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 space-y-4">
        <Field
          label={t('waitlist.phone')}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          inputMode="numeric"
          autoComplete="tel"
          maxLength={13}
        />
        <Field
          label={t('waitlist.name')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
        />
      </div>

      <Button
        className="mt-4"
        block
        loading={busy}
        disabled={!phone.trim() || picked.length === 0}
        onClick={submit}
      >
        {t('waitlist.submit')}
      </Button>
    </div>
  );
}
