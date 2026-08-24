// PaisaWapas :: realistic sample UAN passbook responses for MOCK_MODE.
//
// EPFO exposes no third-party balance API, so there is nothing to integrate
// against until a real authorised-session automation is built. These fixtures
// are shaped like what an authorised member passbook actually yields, and
// deliberately cover the awkward cases -- closed employer, merged employer,
// non-e-KYC UAN, balance withheld -- because those are what drive the Phase 3
// gap-analysis engine and the human-ops queue.

export interface MockPassbookMember {
  memberId: string;
  employerName: string;
  employerStatus: 'active' | 'closed' | 'merged';
  establishmentId: string;
  joinedOn: string; // ISO
  exitedOn: string | null;
  // null when the passbook does not expose a settled figure (common for very
  // old or un-updated accounts). The band is then estimated from wage history.
  balanceExact: number | null;
  balanceMin: number;
  balanceMax: number;
  lastContributionOn: string;
}

export interface MockPassbook {
  uan: string;
  holderName: string;
  dob: string;
  maskedMobile: string;
  aadhaarSeeded: boolean; // drives Path A (online e-sign) vs Path B (physical)
  bankSeeded: boolean;
  panSeeded: boolean;
  members: MockPassbookMember[];
}

export const MOCK_PASSBOOKS: MockPassbook[] = [
  {
    // Happy path: e-KYC complete, two stints, exact balances, employer alive.
    uan: '100200300400',
    holderName: 'Ramesh Kumar Sharma',
    dob: '1988-04-12',
    maskedMobile: '******3421',
    aadhaarSeeded: true,
    bankSeeded: true,
    panSeeded: true,
    members: [
      {
        memberId: 'MHBAN00123450000001234',
        employerName: 'Infotech Solutions Pvt Ltd',
        employerStatus: 'active',
        establishmentId: 'MHBAN0012345',
        joinedOn: '2012-07-02',
        exitedOn: '2016-03-31',
        balanceExact: 184320,
        balanceMin: 184320,
        balanceMax: 184320,
        lastContributionOn: '2016-03-31'
      },
      {
        memberId: 'KNBNG00456780000004321',
        employerName: 'Meridian Logistics India Ltd',
        employerStatus: 'active',
        establishmentId: 'KNBNG0045678',
        joinedOn: '2016-05-16',
        exitedOn: '2021-11-30',
        balanceExact: 412870,
        balanceMin: 412870,
        balanceMax: 412870,
        lastContributionOn: '2021-11-30'
      }
    ]
  },
  {
    // Closed employer: cannot get an attestation from a company that no longer
    // exists. This is the case that must route to the human-ops queue, not be
    // dressed up as automated.
    uan: '100200300401',
    holderName: 'Sunita Devi Patel',
    dob: '1979-09-23',
    maskedMobile: '******8890',
    aadhaarSeeded: false,
    bankSeeded: true,
    panSeeded: false,
    members: [
      {
        memberId: 'GJAHD00998870000000456',
        employerName: 'Sardar Textiles Mills Ltd',
        employerStatus: 'closed',
        establishmentId: 'GJAHD0099887',
        joinedOn: '2005-01-10',
        exitedOn: '2013-08-14',
        balanceExact: 96450,
        balanceMin: 96450,
        balanceMax: 96450,
        lastContributionOn: '2013-08-14'
      }
    ]
  },
  {
    // Passbook does not expose a figure. We show a band and say why, rather
    // than inventing a number.
    uan: '100200300402',
    holderName: 'Abdul Rahman Sheikh',
    dob: '1971-02-05',
    maskedMobile: '******1177',
    aadhaarSeeded: false,
    bankSeeded: false,
    panSeeded: true,
    members: [
      {
        memberId: 'DLCPM00334450000007788',
        employerName: 'Northern Engineering Works (merged into Apex Industries Ltd)',
        employerStatus: 'merged',
        establishmentId: 'DLCPM0033445',
        joinedOn: '1998-06-01',
        exitedOn: '2009-12-31',
        balanceExact: null,
        balanceMin: 120000,
        balanceMax: 260000,
        lastContributionOn: '2009-12-31'
      }
    ]
  },
  {
    // Fully settled already. A real and common outcome -- must not be dressed
    // up as a find.
    uan: '100200300403',
    holderName: 'Priya Nair',
    dob: '1992-11-30',
    maskedMobile: '******2043',
    aadhaarSeeded: true,
    bankSeeded: true,
    panSeeded: true,
    members: []
  }
];

// UAN lookup by Aadhaar/PAN, for the "I don't know my UAN" sub-flow. Keyed by
// PAN in the fixture set; the real flow is EPFO's own OTP-gated Know-Your-UAN.
export const MOCK_UAN_BY_PAN: Record<string, string> = {
  ABCDE1234F: '100200300400',
  BXYPS5678K: '100200300401',
  CQRTA9012M: '100200300402',
  DLMNO3456P: '100200300403'
};

export function findPassbook(uan: string): MockPassbook | undefined {
  return MOCK_PASSBOOKS.find((p) => p.uan === uan.trim());
}
