import { NextResponse } from 'next/server';
import { audit, recordConsent, hashIp } from '@/lib/db';
import { checkAndRecordAttempt, checkRateLimit, clientIp } from '@/lib/rate-limit';
import { epfSource } from '@/lib/discovery/epf';
import { CONSENT_VERSION, startDiscoverySchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// POST /api/discovery/uan/start
//
// Records itemised consent, runs the abuse guards, then asks EPFO to dispatch a
// verification code to the MEMBER'S OWN registered mobile. Returns a challenge
// reference; no account data is read until the member supplies that code.

export async function POST(req: Request) {
  const ip = clientIp(req.headers);

  const rate = checkRateLimit(`start:${ip}`);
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

  const parsed = startDiscoverySchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { ok: false, code: 'validation_failed', message: first?.message ?? 'Please check the details entered.' },
      { status: 400 }
    );
  }

  const input = parsed.data;

  // Consent is recorded BEFORE anything is attempted, not after it succeeds.
  await recordConsent({
    subjectKind: 'user',
    sessionRef: input.sessionRef,
    consentVersion: CONSENT_VERSION,
    grantedItems: input.consent,
    ipHash: hashIp(ip),
    userAgent: req.headers.get('user-agent')
  });

  const anomaly = await checkAndRecordAttempt({
    ip,
    sessionRef: input.sessionRef,
    name: input.name,
    dob: input.dob,
    pan: input.pan,
    source: 'epf'
  });

  if (!anomaly.allowed) {
    return NextResponse.json(
      { ok: false, code: anomaly.code, message: anomaly.message },
      { status: 429, headers: { 'Retry-After': String(anomaly.retryAfterSec) } }
    );
  }

  const outcome = await epfSource.begin({
    name: input.name,
    dob: input.dob,
    phone: input.phone,
    pan: input.pan,
    externalRef: input.uan
  });

  await audit({
    entityType: 'discovery',
    entityId: input.sessionRef,
    action: 'uan_connect_begin',
    actor: 'user',
    metadata: { source: 'epf', outcome: outcome.kind, hasPan: Boolean(input.pan), hasUan: Boolean(input.uan) }
  });

  if (outcome.kind === 'otp_required') {
    return NextResponse.json({
      ok: true,
      stage: 'otp_required',
      challengeRef: outcome.challengeRef,
      maskedTarget: outcome.maskedTarget,
      expiresInSec: outcome.expiresInSec
    });
  }

  if (outcome.kind === 'failed') {
    return NextResponse.json(
      {
        ok: false,
        code: 'source_failed',
        reasonCode: outcome.reasonCode,
        message: outcome.reason,
        retryable: outcome.retryable
      },
      { status: 422 }
    );
  }

  // A source in background_bulk_scan mode can resolve without an OTP. EPF never
  // does, but the envelope stays uniform so Phase 2 sources need no new shape.
  return NextResponse.json({ ok: true, stage: outcome.kind, outcome });
}
