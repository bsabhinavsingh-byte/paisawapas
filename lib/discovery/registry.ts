import 'server-only';

import type { ClaimAgency, ClaimAgencyId, DiscoverySource, DiscoverySourceId } from '../types';
import { epfSource } from './epf';

// ---------------------------------------------------------------------------
// Server-only registries.
//
// This module imports the actual adapters, which reach for node:crypto and will
// later hold a portal client. It must never enter a browser bundle -- the
// 'server-only' import above turns that mistake into a build error rather than
// a mysterious webpack failure.
//
// Client components that only need source names import lib/sources-meta.ts.
//
// Phase 1 ships EPF alone. Adding a Phase 2 source is one import and one array
// entry here, plus its metadata in lib/sources-meta.ts -- no claim logic moves.
// ---------------------------------------------------------------------------

export const LIVE_SOURCES: DiscoverySource[] = [epfSource];

export function getSource(id: DiscoverySourceId): DiscoverySource | undefined {
  return LIVE_SOURCES.find((s) => s.id === id);
}

// ---------------------------------------------------------------------------
// Claim agency registry.
//
// Separate from the source registry by design: a claim's data source and its
// filing/tracking workflow are not always the same system. SLA figures are the
// agencies' own published/observed processing benchmarks -- displayed to users
// as the agency's timeline, never as a promise PaisaWapas makes.
// ---------------------------------------------------------------------------

export const CLAIM_AGENCIES: Record<ClaimAgencyId, ClaimAgency> = {
  epfo: {
    id: 'epfo',
    displayName: { en: 'EPFO', hi: 'ईपीएफओ' },
    slaDays: {
      // EPFO's own citizen charter target for settling a complete claim.
      online_settlement: 20,
      physical_settlement: 30,
      transfer_form_13: 20,
      employer_attestation: 15
    },
    supportsAutomatedSubmission: true
  },
  rbi_udgam: {
    id: 'rbi_udgam',
    displayName: { en: 'RBI UDGAM / bank', hi: 'आरबीआई उद्गम / बैंक' },
    slaDays: { bank_settlement: 30 },
    supportsAutomatedSubmission: false
  },
  amfi_mitra: {
    id: 'amfi_mitra',
    displayName: { en: 'AMFI MITRA / RTA', hi: 'एएमएफआई मित्रा / आरटीए' },
    slaDays: { rta_settlement: 30 },
    supportsAutomatedSubmission: false
  },
  irdai_bima_bharosa: {
    id: 'irdai_bima_bharosa',
    displayName: { en: 'IRDAI Bima Bharosa', hi: 'आईआरडीएआई बीमा भरोसा' },
    slaDays: { insurer_settlement: 30 },
    supportsAutomatedSubmission: false
  },
  iepfa: {
    id: 'iepfa',
    displayName: { en: 'IEPF Authority', hi: 'आईईपीएफ प्राधिकरण' },
    slaDays: { iepf5_settlement: 60 },
    supportsAutomatedSubmission: false
  }
};
