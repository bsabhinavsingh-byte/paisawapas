import { NextResponse } from 'next/server';
import { audit } from '@/lib/db';
import { checkRateLimit, clientIp } from '@/lib/rate-limit';
import { lookupUanByPan } from '@/lib/discovery/epf';
import { lookupUanSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// POST /api/discovery/uan/lookup
//
// The "I don't know my UAN" sub-flow. Resolves a UAN from a PAN. Deliberately
// NOT an account-access endpoint: knowing a UAN reveals nothing about a balance,
// and the member's own OTP is still required at the next step before anything
// is read. Rate-limited harder than the others because it is the one endpoint
// that could otherwise be used to enumerate.

export async function POST(req: Request) {
  const ip = clientIp(req.headers);

  const rate = checkRateLimit(`lookup:${ip}`);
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

  const parsed = lookupUanSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { ok: false, code: 'validation_failed', message: first?.message ?? 'Please check the PAN entered.' },
      { status: 400 }
    );
  }

  const { sessionRef, pan } = parsed.data;
  const uan = await lookupUanByPan(pan);

  await audit({
    entityType: 'discovery',
    entityId: sessionRef,
    action: 'uan_lookup_by_pan',
    actor: 'user',
    metadata: { source: 'epf', found: Boolean(uan) }
  });

  if (!uan) {
    return NextResponse.json({ ok: true, found: false });
  }

  return NextResponse.json({ ok: true, found: true, uan });
}
