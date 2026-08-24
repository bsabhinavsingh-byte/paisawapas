import { audit, dbEnabled, hashIp, identityFingerprint, query } from './db';
import type { DiscoverySourceId } from './types';

// ---------------------------------------------------------------------------
// Rate limiting + anomaly detection on discovery endpoints.
//
// The plain rate limit stops abuse. The anomaly rule is the one that matters
// for this product: an actor running discovery against MANY DISTINCT IDENTITIES
// is the signature of exactly the recovery-agent scam operation this space is
// full of. We block it, and we audit it, because "we visibly do not resemble
// that" is a feature, not a compliance checkbox.
//
// In-process counters are correct for a single instance. The worker's Redis is
// the Phase 2 home for these; the interface below does not change when it moves.
// ---------------------------------------------------------------------------

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = Number(process.env.RATE_LIMIT_MAX ?? 20);
// More than this many distinct identities from one actor in a day is not a
// person helping their family; it is an agency running a list.
const MAX_DISTINCT_IDENTITIES_PER_DAY = Number(process.env.ANOMALY_MAX_IDENTITIES ?? 5);
const DAY_MS = 24 * 60 * 60 * 1000;

interface Bucket {
  count: number;
  windowStart: number;
}

interface IdentityTrail {
  fingerprints: Map<string, number>; // fingerprint -> last seen
}

const buckets = new Map<string, Bucket>();
const trails = new Map<string, IdentityTrail>();

function sweep(): void {
  const now = Date.now();
  for (const [k, b] of buckets) {
    if (now - b.windowStart > WINDOW_MS) buckets.delete(k);
  }
  for (const [k, t] of trails) {
    for (const [fp, seen] of t.fingerprints) {
      if (now - seen > DAY_MS) t.fingerprints.delete(fp);
    }
    if (t.fingerprints.size === 0) trails.delete(k);
  }
}

export function clientIp(headers: Headers): string {
  const fwd = headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0]!.trim();
  return headers.get('x-real-ip') ?? '0.0.0.0';
}

export type GuardVerdict =
  | { allowed: true }
  | { allowed: false; code: 'rate_limited' | 'anomaly_blocked'; message: string; retryAfterSec: number };

export function checkRateLimit(key: string): GuardVerdict {
  sweep();
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now - bucket.windowStart > WINDOW_MS) {
    buckets.set(key, { count: 1, windowStart: now });
    return { allowed: true };
  }

  bucket.count += 1;
  if (bucket.count > MAX_REQUESTS_PER_WINDOW) {
    const retryAfterSec = Math.ceil((bucket.windowStart + WINDOW_MS - now) / 1000);
    return {
      allowed: false,
      code: 'rate_limited',
      message: 'Too many attempts. Please wait a few minutes and try again.',
      retryAfterSec
    };
  }
  return { allowed: true };
}

export interface AnomalyCheckInput {
  ip: string;
  sessionRef: string;
  userId?: string | null;
  name: string;
  dob: string;
  pan?: string;
  source: DiscoverySourceId;
}

export async function checkAndRecordAttempt(input: AnomalyCheckInput): Promise<GuardVerdict> {
  sweep();

  const ipHash = hashIp(input.ip);
  const fingerprint = identityFingerprint(input.name, input.dob, input.pan);

  const trail = trails.get(ipHash) ?? { fingerprints: new Map<string, number>() };
  trail.fingerprints.set(fingerprint, Date.now());
  trails.set(ipHash, trail);

  const distinctCount = trail.fingerprints.size;
  const blocked = distinctCount > MAX_DISTINCT_IDENTITIES_PER_DAY;

  if (dbEnabled) {
    await query(
      `INSERT INTO discovery_attempts
         (session_ref, user_id, ip_hash, identity_fingerprint, source, outcome)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        input.sessionRef,
        input.userId ?? null,
        ipHash,
        fingerprint,
        input.source,
        blocked ? 'anomaly_blocked' : 'allowed'
      ]
    );
  }

  if (blocked) {
    await audit({
      entityType: 'security',
      entityId: ipHash,
      action: 'anomaly_blocked_multi_identity',
      actor: 'system',
      metadata: { distinctIdentities: distinctCount, source: input.source, sessionRef: input.sessionRef }
    });

    return {
      allowed: false,
      code: 'anomaly_blocked',
      message:
        'This device has searched for an unusual number of different people. For everyone’s protection we have paused it. If you are genuinely helping several family members, contact support and we will lift this.',
      retryAfterSec: 3600
    };
  }

  return { allowed: true };
}
