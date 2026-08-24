import { NextResponse } from 'next/server';
import { audit, dbEnabled, query } from '@/lib/db';
import { checkRateLimit, clientIp } from '@/lib/rate-limit';
import { waitlistSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// POST /api/waitlist
//
// Re-engagement capture for the four sources we do not cover yet. A zero-match
// on EPF must never read as a dead end -- the user's money may well be sitting
// in a bank or an insurer, and we should be able to tell them the day we can
// look.

export async function POST(req: Request) {
  const ip = clientIp(req.headers);

  const rate = checkRateLimit(`waitlist:${ip}`);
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

  const parsed = waitlistSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { ok: false, code: 'validation_failed', message: first?.message ?? 'Please check the details entered.' },
      { status: 400 }
    );
  }

  const input = parsed.data;

  if (dbEnabled) {
    await query(
      `INSERT INTO waitlist_signups (phone, name, interested_sources, session_ref)
       VALUES ($1, $2, $3::discovery_source[], $4)
       ON CONFLICT (phone) DO UPDATE
         SET interested_sources = EXCLUDED.interested_sources,
             name = COALESCE(EXCLUDED.name, waitlist_signups.name)`,
      [input.phone, input.name ?? null, input.sources, input.sessionRef ?? null]
    );
  }

  await audit({
    entityType: 'waitlist',
    entityId: input.sessionRef ?? 'anonymous',
    action: 'waitlist_signup',
    actor: 'user',
    metadata: { sources: input.sources }
  });

  return NextResponse.json({ ok: true });
}
