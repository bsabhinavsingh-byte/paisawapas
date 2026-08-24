-- PaisaWapas :: 001_init.sql
-- Full schema. Phase 1 uses a subset, but every table/enum below is present from
-- day one so Phase 2 agencies (UDGAM / MITRA / Bima Bharosa / IEPFA) plug in by
-- adding enum values and form templates only -- never new tables.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

-- Where money was DISCOVERED. Separate from claim_agency on purpose: a claim's
-- data source and its filing/tracking workflow are not always the same system.
CREATE TYPE discovery_source AS ENUM (
  'epf',
  'udgam',
  'mitra',
  'bima_bharosa',
  'iepfa'
);

-- Who the claim is actually FILED WITH and tracked against.
CREATE TYPE claim_agency AS ENUM (
  'epfo',
  'rbi_udgam',
  'amfi_mitra',
  'irdai_bima_bharosa',
  'iepfa'
);

CREATE TYPE discovery_status AS ENUM (
  'pending',        -- user started, not yet connected
  'awaiting_otp',   -- OTP dispatched to the subject's own registered number
  'connected',      -- authorised session established
  'matched',        -- money found
  'no_match',       -- searched, found nothing on this source
  'partial_match',  -- found an account but amount not exposed
  'failed',         -- source/portal error
  'expired'         -- authorised session lapsed before completion
);

CREATE TYPE claim_type AS ENUM (
  'epf_form_19',    -- full PF withdrawal
  'epf_form_10c',   -- pension withdrawal benefit
  'epf_form_13',    -- transfer to current employer
  'epf_form_20',    -- deceased member, legal heir
  'bank_deposit',
  'mutual_fund',
  'insurance',
  'shares_dividend'
);

CREATE TYPE claim_status AS ENUM (
  'discovered',
  'agreement_accepted',
  'documents_pending',
  'documents_collected',
  'ready_to_submit',
  'submitted',
  'under_verification',
  'query_raised',
  'rejected',
  'approved',
  'disbursed',
  'abandoned'
);

CREATE TYPE submission_path AS ENUM (
  'automated',
  'manual_confirmed'
);

CREATE TYPE ops_ticket_type AS ENUM (
  'noc_chase',
  'resubmission',
  'legal_heir',
  'kyc_correction',
  'general_followup'
);

CREATE TYPE ops_ticket_status AS ENUM (
  'open',
  'in_progress',
  'waiting_on_user',
  'waiting_on_agency',
  'waiting_on_employer',
  'resolved',
  'closed'
);

CREATE TYPE consent_status AS ENUM (
  'not_requested',
  'otp_sent',
  'verified',
  'deceased_documented',
  'refused',
  'expired'
);

CREATE TYPE doc_verification_status AS ENUM (
  'pending',
  'ocr_processing',
  'accepted',
  'rejected_wrong_doc',
  'rejected_unreadable',
  'rejected_mismatch'
);

CREATE TYPE payment_status AS ENUM (
  'not_due',
  'link_generated',
  'paid',
  'failed',
  'waived',
  'refunded'
);

CREATE TYPE audit_actor AS ENUM (
  'user',
  'system',
  'ops_agent',
  'agency_webhook'
);

CREATE TYPE subject_kind AS ENUM (
  'user',
  'family_member'
);

CREATE TYPE notification_channel AS ENUM (
  'whatsapp',
  'sms',
  'email',
  'push'
);

-- ---------------------------------------------------------------------------
-- Core identity
-- ---------------------------------------------------------------------------

CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone           TEXT NOT NULL UNIQUE,
  email           TEXT UNIQUE,
  name            TEXT,
  -- DOB and PAN are PII: stored as pgcrypto ciphertext, never plaintext.
  dob_encrypted   BYTEA,
  pan_encrypted   BYTEA,
  -- Deterministic blind index so we can de-dupe/lookup by PAN without decrypting.
  pan_fingerprint TEXT,
  preferred_lang  TEXT NOT NULL DEFAULT 'en' CHECK (preferred_lang IN ('en', 'hi')),
  referred_by_code TEXT,
  referral_code   TEXT UNIQUE,
  last_active_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX users_pan_fingerprint_idx ON users (pan_fingerprint);
CREATE INDEX users_last_active_idx ON users (last_active_at);

CREATE TABLE family_members (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  searcher_user_id    UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name                TEXT NOT NULL,
  dob_encrypted       BYTEA,
  pan_encrypted       BYTEA,
  relation            TEXT NOT NULL,
  is_deceased         BOOLEAN NOT NULL DEFAULT FALSE,
  contact_phone       TEXT,
  consent_status      consent_status NOT NULL DEFAULT 'not_requested',
  consent_verified_at TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- A living family member must consent via their own OTP; a deceased one goes
  -- down the legal-heir document path instead. Never both, never neither.
  CONSTRAINT family_consent_coherent CHECK (
    (is_deceased = TRUE  AND consent_status <> 'verified')
    OR
    (is_deceased = FALSE AND consent_status <> 'deceased_documented')
  )
);

CREATE INDEX family_members_searcher_idx ON family_members (searcher_user_id);

-- ---------------------------------------------------------------------------
-- Discovery
-- ---------------------------------------------------------------------------

CREATE TABLE discoveries (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_kind         subject_kind NOT NULL,
  subject_id           UUID NOT NULL,   -- users.id or family_members.id
  source               discovery_source NOT NULL,
  status               discovery_status NOT NULL DEFAULT 'pending',
  external_ref         TEXT,            -- UAN / folio / policy no / DP-client id
  employer_name        TEXT,
  service_period_from  DATE,
  service_period_to    DATE,
  -- Range, not a single number: some sources expose an exact balance, others
  -- only a band. min = max when exact.
  estimated_amount_min NUMERIC(14, 2),
  estimated_amount_max NUMERIC(14, 2),
  amount_is_exact      BOOLEAN NOT NULL DEFAULT FALSE,
  raw_response_json    JSONB,
  discovered_at        TIMESTAMPTZ,
  last_polled_at       TIMESTAMPTZ,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT discoveries_amount_range CHECK (
    estimated_amount_min IS NULL
    OR estimated_amount_max IS NULL
    OR estimated_amount_min <= estimated_amount_max
  )
);

CREATE INDEX discoveries_subject_idx ON discoveries (subject_kind, subject_id);
CREATE INDEX discoveries_source_status_idx ON discoveries (source, status);
CREATE INDEX discoveries_created_idx ON discoveries (created_at);

-- ---------------------------------------------------------------------------
-- Claims
-- ---------------------------------------------------------------------------

CREATE TABLE claims (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discovery_id          UUID NOT NULL REFERENCES discoveries (id) ON DELETE RESTRICT,
  user_id               UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  agency                claim_agency NOT NULL,
  claim_type            claim_type NOT NULL,
  requires_human_ops    BOOLEAN NOT NULL DEFAULT FALSE,
  human_ops_reason      TEXT,
  submission_path       submission_path,
  current_status        claim_status NOT NULL DEFAULT 'discovered',
  sla_estimate_date     DATE,
  agreement_accepted_at TIMESTAMPTZ,
  agreement_version     TEXT,
  submitted_at          TIMESTAMPTZ,
  disbursed_at          TIMESTAMPTZ,
  agency_reference_no   TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX claims_user_idx ON claims (user_id);
CREATE INDEX claims_status_idx ON claims (current_status);
CREATE INDEX claims_agency_idx ON claims (agency);
CREATE INDEX claims_human_ops_idx ON claims (requires_human_ops) WHERE requires_human_ops = TRUE;

CREATE TABLE documents (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id            UUID NOT NULL REFERENCES claims (id) ON DELETE CASCADE,
  doc_type            TEXT NOT NULL,
  s3_url              TEXT NOT NULL,
  s3_key              TEXT NOT NULL,
  mime_type           TEXT,
  byte_size           INTEGER,
  ocr_json            JSONB,
  verification_status doc_verification_status NOT NULL DEFAULT 'pending',
  rejection_reason    TEXT,
  uploaded_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX documents_claim_idx ON documents (claim_id);

CREATE TABLE ops_tickets (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id          UUID NOT NULL REFERENCES claims (id) ON DELETE CASCADE,
  assigned_agent_id UUID REFERENCES users (id) ON DELETE SET NULL,
  ticket_type       ops_ticket_type NOT NULL,
  status            ops_ticket_status NOT NULL DEFAULT 'open',
  next_action_due   TIMESTAMPTZ,
  sla_hours         INTEGER NOT NULL DEFAULT 72,
  contact_log_json  JSONB NOT NULL DEFAULT '[]'::jsonb,
  opened_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at       TIMESTAMPTZ
);

CREATE INDEX ops_tickets_status_due_idx ON ops_tickets (status, next_action_due);
CREATE INDEX ops_tickets_agent_idx ON ops_tickets (assigned_agent_id);

CREATE TABLE payments (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id            UUID NOT NULL REFERENCES claims (id) ON DELETE RESTRICT,
  recovered_amount    NUMERIC(14, 2) NOT NULL,
  fee_amount          NUMERIC(14, 2) NOT NULL,
  fee_percent_applied NUMERIC(5, 2) NOT NULL,
  fee_capped          BOOLEAN NOT NULL DEFAULT FALSE,
  razorpay_link_id    TEXT,
  razorpay_payment_id TEXT,
  invoice_s3_url      TEXT,
  status              payment_status NOT NULL DEFAULT 'not_due',
  paid_at             TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT payments_non_negative CHECK (recovered_amount >= 0 AND fee_amount >= 0),
  CONSTRAINT payments_fee_not_above_recovery CHECK (fee_amount <= recovered_amount)
);

CREATE INDEX payments_claim_idx ON payments (claim_id);

-- ---------------------------------------------------------------------------
-- Consent, audit, notifications
-- ---------------------------------------------------------------------------

-- Itemised consent. One row per grant, immutable, timestamped. This is the
-- record that proves we acted on the user's explicit authorisation.
CREATE TABLE consent_grants (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_kind    subject_kind NOT NULL,
  subject_id      UUID,
  session_ref     TEXT NOT NULL,
  consent_version TEXT NOT NULL,
  granted_items   JSONB NOT NULL,
  ip_hash         TEXT,
  user_agent      TEXT,
  granted_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX consent_grants_session_idx ON consent_grants (session_ref);

-- Append-only. Every state change everywhere writes here.
CREATE TABLE audit_log (
  id            BIGSERIAL PRIMARY KEY,
  entity_type   TEXT NOT NULL,
  entity_id     TEXT NOT NULL,
  action        TEXT NOT NULL,
  actor         audit_actor NOT NULL,
  actor_id      UUID,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX audit_log_entity_idx ON audit_log (entity_type, entity_id);
CREATE INDEX audit_log_created_idx ON audit_log (created_at);

REVOKE UPDATE, DELETE ON audit_log FROM PUBLIC;

CREATE OR REPLACE FUNCTION audit_log_is_append_only() RETURNS TRIGGER AS $fn$
BEGIN
  RAISE EXCEPTION 'audit_log is append-only; % is not permitted', TG_OP;
END;
$fn$ LANGUAGE plpgsql;

CREATE TRIGGER audit_log_no_update
  BEFORE UPDATE OR DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION audit_log_is_append_only();

CREATE TABLE notifications_log (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID REFERENCES users (id) ON DELETE SET NULL,
  claim_id            UUID REFERENCES claims (id) ON DELETE SET NULL,
  channel             notification_channel NOT NULL,
  template_id         TEXT NOT NULL,
  provider_message_id TEXT,
  status              TEXT NOT NULL DEFAULT 'queued',
  error_text          TEXT,
  sent_at             TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX notifications_log_user_idx ON notifications_log (user_id);

-- Re-engagement capture for sources we do not cover yet. Deliberately minimal:
-- no PII beyond a contact handle.
CREATE TABLE waitlist_signups (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone              TEXT NOT NULL,
  name               TEXT,
  interested_sources discovery_source[] NOT NULL DEFAULT '{}',
  session_ref        TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (phone)
);

-- Anomaly detection: one row per identity searched per actor. A single actor
-- running searches against many distinct identities is the recovery-agent-scam
-- pattern we must visibly not resemble.
CREATE TABLE discovery_attempts (
  id                   BIGSERIAL PRIMARY KEY,
  session_ref          TEXT NOT NULL,
  user_id              UUID REFERENCES users (id) ON DELETE SET NULL,
  ip_hash              TEXT NOT NULL,
  identity_fingerprint TEXT NOT NULL,
  source               discovery_source NOT NULL,
  outcome              TEXT NOT NULL,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX discovery_attempts_ip_idx ON discovery_attempts (ip_hash, created_at);
CREATE INDEX discovery_attempts_session_idx ON discovery_attempts (session_ref, created_at);

-- ---------------------------------------------------------------------------
-- DPDP Act 2023 :: 180-day auto-purge of abandoned searches.
-- Called by the worker's nightly cron. Deletes discoveries that never became a
-- claim and have been untouched for 180 days, plus stale attempt rows.
-- The audit_log entry survives (it holds no PII) so the purge itself is provable.
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION purge_abandoned_discoveries(retention_days INTEGER DEFAULT 180)
RETURNS INTEGER AS $fn$
DECLARE
  purged INTEGER;
BEGIN
  WITH doomed AS (
    SELECT d.id
    FROM discoveries d
    LEFT JOIN claims c ON c.discovery_id = d.id
    WHERE c.id IS NULL
      AND d.created_at < now() - (retention_days || ' days')::INTERVAL
  ), deleted AS (
    DELETE FROM discoveries WHERE id IN (SELECT id FROM doomed) RETURNING id
  )
  SELECT count(*) INTO purged FROM deleted;

  DELETE FROM discovery_attempts
  WHERE created_at < now() - (retention_days || ' days')::INTERVAL;

  INSERT INTO audit_log (entity_type, entity_id, action, actor, metadata_json)
  VALUES ('system', 'retention', 'purge_abandoned_discoveries', 'system',
          jsonb_build_object('purged_count', purged, 'retention_days', retention_days));

  RETURN purged;
END;
$fn$ LANGUAGE plpgsql;

COMMIT;
