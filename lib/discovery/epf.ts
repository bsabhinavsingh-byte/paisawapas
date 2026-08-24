import crypto from 'node:crypto';
import type {
  DiscoveredAccount,
  DiscoveryIdentity,
  DiscoveryOutcome,
  DiscoverySource
} from '../types';
import { findPassbook, MOCK_UAN_BY_PAN, type MockPassbook } from './epf-fixtures';

// ---------------------------------------------------------------------------
// EPF discovery adapter.
//
// ACCESS MODE IS assisted_self_lookup, AND THAT IS NOT A DETAIL.
// EPFO has no third-party balance lookup. This adapter automates the parsing of
// a passbook session that the MEMBER THEMSELVES authorised with THEIR OWN OTP.
// It never searches a stranger's record. The UI must label it "Connect your
// UAN", not "searching for your money" -- the moment a user discovers the step
// needed their own login, a mislabelled flow destroys the trust the whole
// product depends on.
//
// MOCK_MODE=true serves the fixtures in ./epf-fixtures. Setting MOCK_MODE=false
// requires a real authorised-session integration behind EPFO_PORTAL_BASE_URL;
// the adapter fails loudly rather than silently returning nothing.
// ---------------------------------------------------------------------------

const MOCK_MODE = process.env.MOCK_MODE !== 'false';
const MOCK_OTP = process.env.MOCK_EPFO_OTP ?? '123456';
const CHALLENGE_TTL_SEC = 300;

// Non-functional requirement: the connect flow completes or clearly fails
// within 30 seconds. Enforced here, at the adapter, so no caller can exceed it.
export const CONNECT_DEADLINE_MS = Number(process.env.UAN_CONNECT_DEADLINE_MS ?? 30_000);

interface Challenge {
  challengeRef: string;
  uan: string;
  attempts: number;
  expiresAt: number;
}

// In-process store. Single-instance only -- Phase 2 moves this to Redis, which
// the worker already requires. Kept deliberately small and explicit so the swap
// is a one-file change.
const challenges = new Map<string, Challenge>();

function sweepExpired(): void {
  const now = Date.now();
  for (const [ref, c] of challenges) {
    if (c.expiresAt <= now) challenges.delete(ref);
  }
}

function withDeadline<T>(work: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} exceeded ${ms}ms`)), ms);
    work.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      }
    );
  });
}

// Simulated portal latency. Real EPFO responses are slow and variable; a mock
// that returns instantly would let us ship a progress UI that has never once
// been seen under load.
function portalDelay(): Promise<void> {
  const ms = 900 + Math.floor(Math.random() * 1600);
  return new Promise((r) => setTimeout(r, ms));
}

function toAccount(pb: MockPassbook, m: MockPassbook['members'][number]): DiscoveredAccount {
  return {
    externalRef: m.memberId,
    holderName: pb.holderName,
    institutionName: m.employerName,
    servicePeriodFrom: m.joinedOn,
    servicePeriodTo: m.exitedOn ?? undefined,
    amountMin: m.balanceExact ?? m.balanceMin,
    amountMax: m.balanceExact ?? m.balanceMax,
    amountIsExact: m.balanceExact !== null,
    // These signals are exactly what the Phase 3 gap-analysis engine consumes
    // to pick Form 19 / 10C / 13 and to decide whether an employer NOC chase
    // has to be ticketed to a human.
    signals: {
      uan: pb.uan,
      establishmentId: m.establishmentId,
      employerStatus: m.employerStatus,
      aadhaarSeeded: pb.aadhaarSeeded,
      bankSeeded: pb.bankSeeded,
      panSeeded: pb.panSeeded,
      exitedOn: m.exitedOn,
      lastContributionOn: m.lastContributionOn
    }
  };
}

async function resolveUan(identity: DiscoveryIdentity): Promise<string | null> {
  if (identity.externalRef && identity.externalRef.trim()) {
    return identity.externalRef.trim();
  }
  // "I don't know my UAN" sub-flow. Still gated by the member's own OTP at the
  // next step -- resolving a UAN is not the same as accessing an account.
  if (identity.pan) {
    return MOCK_UAN_BY_PAN[identity.pan.trim().toUpperCase()] ?? null;
  }
  return null;
}

async function beginMock(identity: DiscoveryIdentity): Promise<DiscoveryOutcome> {
  await portalDelay();
  sweepExpired();

  const uan = await resolveUan(identity);
  if (!uan) {
    return {
      kind: 'failed',
      reasonCode: 'uan_not_found_for_details',
      reason: 'We could not find a UAN for these details. Check your PAN, or enter your UAN directly.',
      retryable: true
    };
  }

  const pb = findPassbook(uan);
  if (!pb) {
    return {
      kind: 'failed',
      reasonCode: 'no_epfo_record',
      reason: 'No EPFO record is linked to that UAN.',
      retryable: true
    };
  }

  const challengeRef = crypto.randomUUID();
  challenges.set(challengeRef, {
    challengeRef,
    uan,
    attempts: 0,
    expiresAt: Date.now() + CHALLENGE_TTL_SEC * 1000
  });

  return {
    kind: 'otp_required',
    challengeRef,
    maskedTarget: pb.maskedMobile,
    expiresInSec: CHALLENGE_TTL_SEC
  };
}

async function completeMock(challengeRef: string, otp: string): Promise<DiscoveryOutcome> {
  sweepExpired();
  const challenge = challenges.get(challengeRef);

  if (!challenge) {
    return {
      kind: 'failed',
      reasonCode: 'challenge_expired',
      reason: 'This verification has expired. Start the connection again.',
      retryable: true
    };
  }

  challenge.attempts += 1;
  if (challenge.attempts > 5) {
    challenges.delete(challengeRef);
    return {
      kind: 'failed',
      reasonCode: 'too_many_attempts',
      reason: 'Too many incorrect codes. Start the connection again.',
      retryable: false
    };
  }

  if (otp.trim() !== MOCK_OTP) {
    return {
      kind: 'failed',
      reasonCode: 'otp_mismatch',
      reason: 'That code did not match. Check the SMS from EPFO and try again.',
      retryable: true
    };
  }

  challenges.delete(challengeRef);
  await portalDelay();

  const pb = findPassbook(challenge.uan);
  if (!pb) {
    return {
      kind: 'failed',
      reasonCode: 'passbook_unreadable',
      reason: 'The EPFO passbook could not be read.',
      retryable: true
    };
  }

  if (pb.members.length === 0) {
    return {
      kind: 'no_match',
      reasonCode: 'all_accounts_settled',
      reason: 'Your UAN is active but every PF account under it has already been settled.'
    };
  }

  const accounts = pb.members.map((m) => toAccount(pb, m));
  const anyInexact = accounts.some((a) => !a.amountIsExact);

  if (anyInexact) {
    return {
      kind: 'partial_match',
      accounts,
      reasonCode: 'figure_not_published',
      reason:
        'Your passbook does not publish a settled figure for one of these accounts, so we are showing a range estimated from your contribution history.'
    };
  }

  return { kind: 'matched', accounts };
}

function notImplemented(): Promise<DiscoveryOutcome> {
  return Promise.resolve({
    kind: 'failed',
    reasonCode: 'not_configured',
    reason:
      'Live EPFO connection is not configured. Set MOCK_MODE=true for the sample flow, or configure EPFO_PORTAL_BASE_URL.',
    retryable: false
  });
}

export const epfSource: DiscoverySource = {
  id: 'epf',
  accessMode: 'assisted_self_lookup',
  displayName: { en: 'EPF (Provident Fund)', hi: 'ईपीएफ (भविष्य निधि)' },
  claimAgency: 'epfo',
  live: true,

  async begin(identity: DiscoveryIdentity): Promise<DiscoveryOutcome> {
    const work = MOCK_MODE ? beginMock(identity) : notImplemented();
    try {
      return await withDeadline(work, CONNECT_DEADLINE_MS, 'EPFO connect');
    } catch {
      return {
        kind: 'failed',
        reasonCode: 'portal_timeout',
        reason: 'EPFO did not respond in time. This is usually temporary, so try again in a minute.',
        retryable: true
      };
    }
  },

  async completeWithOtp(challengeRef: string, otp: string): Promise<DiscoveryOutcome> {
    const work = MOCK_MODE ? completeMock(challengeRef, otp) : notImplemented();
    try {
      return await withDeadline(work, CONNECT_DEADLINE_MS, 'EPFO passbook read');
    } catch {
      return {
        kind: 'failed',
        reasonCode: 'portal_timeout',
        reason: 'EPFO did not respond in time. This is usually temporary, so try again in a minute.',
        retryable: true
      };
    }
  }
};

// Exposed for the "I don't know my UAN" sub-flow, which resolves a UAN before
// the OTP step rather than as part of it.
export async function lookupUanByPan(pan: string): Promise<string | null> {
  if (!MOCK_MODE) return null;
  await portalDelay();
  return MOCK_UAN_BY_PAN[pan.trim().toUpperCase()] ?? null;
}
