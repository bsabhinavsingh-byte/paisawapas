import { NextResponse } from 'next/server';
import { audit, dbEnabled, query } from '@/lib/db';
import { checkRateLimit, clientIp } from '@/lib/rate-limit';
import { epfSource } from '@/lib/discovery/epf';
import { verifyDiscoverySchema } from '@/lib/validation';
import type { DiscoveredAccount } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// POST /api/discovery/uan/verify
//
// The member supplies the code EPFO sent them; we read the passbook inside that
// authorised session and persist what we found.

interface TotalRange {
  min: number;
  max: number;
  exact: boolean;
}

function totalRange(accounts: DiscoveredAccount[]): TotalRange {
  return accounts.reduce<TotalRange>(
    (acc, a) => ({
      min: acc.min + (a.amountMin ?? 0),
      max: acc.max + (a.amountMax ?? 0),
      exact: acc.exact && a.amountIsExact
    }),
    { min: 0, max: 0, exact: true }
  );
}

async function persistDiscoveries(
  sessionRef: string,
  accounts: DiscoveredAccount[],
  status: 'matched' | 'partial_match'
): Promise<void> {
  if (!dbEnabled) return;

  // Phase 1 has no auth yet, so there is no users row to hang these off. The
  // rows are written against the session and re-parented when the user signs in
  // during Phase 2, rather than being thrown away and re-fetched -- refetching
  // would mean asking EPFO for a second OTP for data we already lawfully hold.
  for (const a of accounts) {
    await query(
      `INSERT INTO discoveries
         (subject_kind, subject_id, source, status, external_ref, employer_name,
          service_period_from, service_period_to,
          estimated_amount_min, estimated_amount_max, amount_is_exact,
          raw_response_json, discovered_at)
       VALUES ('user', $1, 'epf', $2, $3, $4, $5, $6, $7, $8, $9, $10, now())`,
      [
        sessionRef,
        status,
        a.externalRef,
        a.institutionName,
        a.servicePeriodFrom ?? null,
        a.servicePeriodTo ?? null,
        a.amountMin,
        a.amountMax,
        a.amountIsExact,
        JSON.stringify({ signals: a.signals })
      ]
    );
  }
}

export async function POST(req: Request) {
  const ip = clientIp(req.headers);

  const rate = checkRateLimit(`verify:${ip}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, code: rate.code, message: rate.message },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, code: 'bad_json', message: 'Malformed request.' }, { status: 400 });
  }

  const parsed = verifyDiscoverySchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { ok: false, code: 'validation_failed', message: first?.message ?? 'Please check the code entered.' },
      { status: 400 }
    );
  }

  const { sessionRef, challengeRef, otp } = parsed.data;
  const outcome = await epfSource.completeWithOtp(challengeRef, otp);

  await audit({
    entityType: 'discovery',
    entityId: sessionRef,
    action: 'uan_connect_verify',
    actor: 'user',
    metadata: {
      source: 'epf',
      outcome: outcome.kind,
      accountCount: 'accounts' in outcome ? outcome.accounts.length : 0
    }
  });

  if (outcome.kind === 'failed') {
    return NextResponse.json(
      {
        ok: false,
        code: 'verification_failed',
        reasonCode: outcome.reasonCode,
        message: outcome.reason,
        retryable: outcome.retryable
      },
      { status: 422 }
    );
  }

  if (outcome.kind === 'no_match') {
    return NextResponse.json({
      ok: true,
      stage: 'no_match',
      reasonCode: outcome.reasonCode,
      reason: outcome.reason
    });
  }

  if (outcome.kind === 'otp_required') {
    // EPFO occasionally re-challenges. Pass it straight back rather than
    // pretending the connection succeeded.
    return NextResponse.json({
      ok: true,
      stage: 'otp_required',
      challengeRef: outcome.challengeRef,
      maskedTarget: outcome.maskedTarget,
      expiresInSec: outcome.expiresInSec
    });
  }

  const stage = outcome.kind;
  await persistDiscoveries(sessionRef, outcome.accounts, stage);

  return NextResponse.json({
    ok: true,
    stage,
    accounts: outcome.accounts,
    total: totalRange(outcome.accounts),
    reasonCode: stage === 'partial_match' ? outcome.reasonCode : undefined,
    reason: stage === 'partial_match' ? outcome.reason : undefined
  });
}
