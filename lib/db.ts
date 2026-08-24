import { Pool, type PoolClient, type QueryResultRow } from 'pg';
import crypto from 'node:crypto';
import type { SubjectKind } from './types';

// ---------------------------------------------------------------------------
// Connection
//
// DATABASE_URL is optional in MOCK_MODE so the discovery flow can be exercised
// end-to-end with no Postgres running. Everything that writes degrades to a
// no-op that still logs, rather than throwing and hiding the real flow.
// ---------------------------------------------------------------------------

const connectionString = process.env.DATABASE_URL;

export const dbEnabled = Boolean(connectionString);

let pool: Pool | null = null;

function getPool(): Pool {
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set');
  }
  if (!pool) {
    pool = new Pool({
      connectionString,
      max: Number(process.env.PGPOOL_MAX ?? 10),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      ssl: process.env.PGSSL === 'disable' ? undefined : { rejectUnauthorized: false }
    });
  }
  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  if (!dbEnabled) return [];
  const res = await getPool().query<T>(text, params);
  return res.rows;
}

export async function withTransaction<T>(fn: (c: PoolClient) => Promise<T>): Promise<T | null> {
  if (!dbEnabled) return null;
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const out = await fn(client);
    await client.query('COMMIT');
    return out;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// ---------------------------------------------------------------------------
// PII encryption
//
// PAN / Aadhaar / DOB are encrypted at rest with pgcrypto. Encryption happens
// in SQL (pgp_sym_encrypt) so plaintext never lands in a query log as a bound
// parameter of a column we later index. The key comes from PII_ENCRYPTION_KEY.
//
// panFingerprint gives us a deterministic blind index for de-duplication and
// lookup without ever decrypting -- an HMAC, not a bare hash, so the fingerprint
// cannot be brute-forced from the small PAN keyspace without the pepper.
// ---------------------------------------------------------------------------

function requireKey(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is not set`);
  return v;
}

export function encryptionKey(): string {
  return requireKey('PII_ENCRYPTION_KEY');
}

// The HMAC pepper behind every blind index and IP hash.
//
// In production this MUST come from the environment -- there is no fallback,
// because a guessable pepper makes the PAN keyspace trivially brute-forceable
// and would quietly defeat the whole point of storing fingerprints instead of
// values.
//
// In development it is optional. When absent we mint a random per-process
// pepper so phase 1 runs with nothing but the MOCK_MODE block set. That is
// deliberately ephemeral: fingerprints do not survive a restart, which is
// harmless without a database and impossible to mistake for a real secret.
let devPepper: string | null = null;

function fingerprintPepper(): string {
  const configured = process.env.PII_FINGERPRINT_PEPPER;
  if (configured) return configured;

  if (process.env.NODE_ENV === 'production') {
    throw new Error('PII_FINGERPRINT_PEPPER must be set in production');
  }

  if (!devPepper) {
    devPepper = crypto.randomBytes(32).toString('hex');
    console.warn(
      '[pw] PII_FINGERPRINT_PEPPER is not set. Using an ephemeral development pepper. ' +
        'Fingerprints will not survive a restart. Set it before using a real database.'
    );
  }
  return devPepper;
}

export function panFingerprint(pan: string): string {
  return crypto
    .createHmac('sha256', fingerprintPepper())
    .update(pan.trim().toUpperCase())
    .digest('hex');
}

// Identity fingerprint for anomaly detection. Lets us count DISTINCT identities
// searched by one actor without retaining the identities themselves.
export function identityFingerprint(name: string, dob: string, pan?: string): string {
  const basis = `${name.trim().toLowerCase()}|${dob.trim()}|${(pan ?? '').trim().toUpperCase()}`;
  return crypto.createHmac('sha256', fingerprintPepper()).update(basis).digest('hex');
}

export function hashIp(ip: string): string {
  return crypto.createHmac('sha256', fingerprintPepper()).update(ip).digest('hex');
}

// ---------------------------------------------------------------------------
// Audit log :: append-only, every state change everywhere writes here.
//
// scrub() exists because the single easiest way to leak PII is an error trace
// pasted wholesale into metadata. Anything resembling a PAN, Aadhaar, phone,
// UAN or email is redacted before it is ever persisted.
// ---------------------------------------------------------------------------

const PAN_RE = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g;
const AADHAAR_RE = /\b\d{4}\s?\d{4}\s?\d{4}\b/g;
const PHONE_RE = /\b(?:\+?91[-\s]?)?[6-9]\d{9}\b/g;
const UAN_RE = /\b\d{12}\b/g;
const EMAIL_RE = /\b[\w.+-]+@[\w-]+\.[\w.]+\b/g;

export function scrub(value: unknown): unknown {
  if (typeof value === 'string') {
    return value
      .replace(EMAIL_RE, '[email]')
      .replace(PAN_RE, '[pan]')
      .replace(AADHAAR_RE, '[aadhaar]')
      .replace(UAN_RE, '[uan]')
      .replace(PHONE_RE, '[phone]');
  }
  if (Array.isArray(value)) return value.map(scrub);
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const lower = k.toLowerCase();
      if (['pan', 'aadhaar', 'otp', 'password', 'dob', 'uan', 'phone', 'email'].includes(lower)) {
        out[k] = '[redacted]';
      } else {
        out[k] = scrub(v);
      }
    }
    return out;
  }
  return value;
}

export type AuditActor = 'user' | 'system' | 'ops_agent' | 'agency_webhook';

export interface AuditEntry {
  entityType: string;
  entityId: string;
  action: string;
  actor: AuditActor;
  actorId?: string | null;
  metadata?: Record<string, unknown>;
}

export async function audit(entry: AuditEntry): Promise<void> {
  const metadata = scrub(entry.metadata ?? {}) as Record<string, unknown>;

  if (!dbEnabled) {
    // No DB attached (MOCK_MODE dev). Still emit the record so the audit trail
    // is observable during development rather than silently dropped.
    console.info('[audit]', JSON.stringify({ ...entry, metadata }));
    return;
  }

  await query(
    `INSERT INTO audit_log (entity_type, entity_id, action, actor, actor_id, metadata_json)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [entry.entityType, entry.entityId, entry.action, entry.actor, entry.actorId ?? null, metadata]
  );
}

// ---------------------------------------------------------------------------
// Consent
// ---------------------------------------------------------------------------

export interface ConsentGrantInput {
  subjectKind: SubjectKind;
  subjectId?: string | null;
  sessionRef: string;
  consentVersion: string;
  grantedItems: string[];
  ipHash?: string | null;
  userAgent?: string | null;
}

export async function recordConsent(input: ConsentGrantInput): Promise<void> {
  if (dbEnabled) {
    await query(
      `INSERT INTO consent_grants
         (subject_kind, subject_id, session_ref, consent_version, granted_items, ip_hash, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        input.subjectKind,
        input.subjectId ?? null,
        input.sessionRef,
        input.consentVersion,
        JSON.stringify(input.grantedItems),
        input.ipHash ?? null,
        input.userAgent ?? null
      ]
    );
  }

  await audit({
    entityType: 'consent',
    entityId: input.sessionRef,
    action: 'consent_granted',
    actor: 'user',
    metadata: {
      consentVersion: input.consentVersion,
      grantedItems: input.grantedItems,
      itemCount: input.grantedItems.length
    }
  });
}
