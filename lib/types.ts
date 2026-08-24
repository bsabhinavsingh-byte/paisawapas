// PaisaWapas :: shared domain types.
//
// The central architectural commitment lives here: DiscoverySource (where money
// is FOUND) and ClaimAgency (where a claim is FILED and TRACKED) are separate
// abstractions. For EPF they happen to be the same institution; for IEPFA the
// discovery is a public bulk ledger while the claim is filed through a wholly
// different IEPFA-5 workflow. Keeping them apart from day one means Phase 2
// sources plug in without touching claim logic.

export type Lang = 'en' | 'hi';

export type DiscoverySourceId =
  | 'epf'
  | 'udgam'
  | 'mitra'
  | 'bima_bharosa'
  | 'iepfa';

export type ClaimAgencyId =
  | 'epfo'
  | 'rbi_udgam'
  | 'amfi_mitra'
  | 'irdai_bima_bharosa'
  | 'iepfa';

export type DiscoveryStatus =
  | 'pending'
  | 'awaiting_otp'
  | 'connected'
  | 'matched'
  | 'no_match'
  | 'partial_match'
  | 'failed'
  | 'expired';

export type ClaimType =
  | 'epf_form_19'
  | 'epf_form_10c'
  | 'epf_form_13'
  | 'epf_form_20'
  | 'bank_deposit'
  | 'mutual_fund'
  | 'insurance'
  | 'shares_dividend';

export type ClaimStatus =
  | 'discovered'
  | 'agreement_accepted'
  | 'documents_pending'
  | 'documents_collected'
  | 'ready_to_submit'
  | 'submitted'
  | 'under_verification'
  | 'query_raised'
  | 'rejected'
  | 'approved'
  | 'disbursed'
  | 'abandoned';

export type SubjectKind = 'user' | 'family_member';

export interface SubjectRef {
  kind: SubjectKind;
  id: string;
}

// ---------------------------------------------------------------------------
// Discovery layer
// ---------------------------------------------------------------------------

// How a source is accessed. This distinction is user-facing and load-bearing:
// we must never present an OTP-gated assisted self-lookup as if we had searched
// on the user's behalf in the background.
export type AccessMode =
  // Requires the subject's own credentials/OTP. We automate an authorised
  // session the user themselves opened. EPF, UDGAM.
  | 'assisted_self_lookup'
  // Genuinely public bulk data we can scan before the user ever asks. IEPFA.
  | 'background_bulk_scan';

export interface DiscoveryIdentity {
  name: string;
  dob: string; // ISO yyyy-mm-dd
  pan?: string;
  phone: string;
  // Source-specific handle: UAN for EPF, folio for MITRA, policy no for Bima.
  externalRef?: string;
}

export interface DiscoveredAccount {
  externalRef: string;
  holderName: string;
  institutionName: string; // employer for EPF, bank for UDGAM, AMC for MITRA
  servicePeriodFrom?: string;
  servicePeriodTo?: string;
  amountMin: number | null;
  amountMax: number | null;
  amountIsExact: boolean;
  // Facts the gap-analysis engine needs later. Deliberately loose-typed: each
  // source contributes its own signals without widening this interface.
  signals: Record<string, string | number | boolean | null>;
}

// Every non-success outcome carries a stable `reasonCode` as well as English
// prose. The code is what the UI translates; the prose is a developer-facing
// fallback and what lands in logs. Returning only prose would have meant a
// Hindi user reading English error messages -- which is exactly what happened
// before this existed.
export type DiscoveryReasonCode =
  | 'uan_not_found_for_details'
  | 'no_epfo_record'
  | 'challenge_expired'
  | 'too_many_attempts'
  | 'otp_mismatch'
  | 'passbook_unreadable'
  | 'portal_timeout'
  | 'not_configured'
  | 'all_accounts_settled'
  | 'figure_not_published';

export type DiscoveryOutcome =
  | { kind: 'otp_required'; challengeRef: string; maskedTarget: string; expiresInSec: number }
  | { kind: 'matched'; accounts: DiscoveredAccount[] }
  | { kind: 'partial_match'; accounts: DiscoveredAccount[]; reasonCode: DiscoveryReasonCode; reason: string }
  | { kind: 'no_match'; reasonCode: DiscoveryReasonCode; reason: string }
  | { kind: 'failed'; reasonCode: DiscoveryReasonCode; reason: string; retryable: boolean };

// Every discovery source implements exactly this. Nothing above the interface
// knows whether it is scraping an authorised portal session or reading a CSV.
export interface DiscoverySource {
  readonly id: DiscoverySourceId;
  readonly accessMode: AccessMode;
  readonly displayName: Record<Lang, string>;
  // The agency a match from this source will be claimed against.
  readonly claimAgency: ClaimAgencyId;
  readonly live: boolean; // false = architected but not shipped to users yet

  // Step 1: open an authorised session (dispatches the subject's own OTP), or
  // for background_bulk_scan sources, run the scan directly.
  begin(identity: DiscoveryIdentity): Promise<DiscoveryOutcome>;

  // Step 2: only meaningful for assisted_self_lookup sources.
  completeWithOtp(challengeRef: string, otp: string): Promise<DiscoveryOutcome>;
}

// ---------------------------------------------------------------------------
// Claim layer
// ---------------------------------------------------------------------------

export interface ClaimAgency {
  readonly id: ClaimAgencyId;
  readonly displayName: Record<Lang, string>;
  // Published/observed processing benchmarks, in days. Shown to users as the
  // agency's timeline, never as a promise of ours.
  readonly slaDays: Record<string, number>;
  readonly supportsAutomatedSubmission: boolean;
}

// ---------------------------------------------------------------------------
// Honest-framing model. Rendered on the landing page and again at gap analysis.
// A step is either genuinely automated, genuinely done by a human on the user's
// behalf, or an action only the user can take. There is no fourth category and
// nothing may be miscategorised to look better.
// ---------------------------------------------------------------------------

export type WorkOwner = 'automated' | 'our_team' | 'you';

export interface WorkStep {
  id: string;
  owner: WorkOwner;
  label: Record<Lang, string>;
  detail: Record<Lang, string>;
}

// ---------------------------------------------------------------------------
// API envelopes
// ---------------------------------------------------------------------------

export interface ApiError {
  ok: false;
  code: string;
  message: string;
}

export type ApiResult<T> = ({ ok: true } & T) | ApiError;
