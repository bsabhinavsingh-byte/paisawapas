// Gap-analysis test suite. Run: node scripts/test-gap-analysis.mjs
// Uses tsx-free plain assertions against the compiled logic via ts import.

import { strict as assert } from 'node:assert';
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';

// Minimal TS stripping is not available in plain node, so this suite imports
// the transpiled output produced by `npm run build:lib`. See package.json.
const { buildClaimPlan } = await import('../.testbuild/gap-analysis.js');
const { estimate, quoteFee } = await import('../.testbuild/estimator.js');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  pass  ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
  }
}

const base = {
  serviceMonths: 48,
  aadhaarSeeded: true,
  bankSeeded: true,
  panSeeded: true,
  employerStatus: 'active',
  exitMarked: true,
  balance: 184320
};

const notWorking = { employmentStatus: 'not_working', monthsSinceExit: 24, ageYears: 38 };

console.log('\nForm selection');

test('employed elsewhere -> transfer only, never a withdrawal', () => {
  const p = buildClaimPlan(base, { employmentStatus: 'employed_elsewhere', monthsSinceExit: 6, ageYears: 34 });
  assert.deepEqual(p.forms, ['form_13']);
});

test('unemployed, under 10 years -> Form 19 + 10C', () => {
  const p = buildClaimPlan(base, notWorking);
  assert.deepEqual(p.forms, ['form_19', 'form_10c']);
});

test('unemployed, over 10 years -> Form 19 only, EPS stays locked', () => {
  const p = buildClaimPlan({ ...base, serviceMonths: 140 }, notWorking);
  assert.deepEqual(p.forms, ['form_19']);
  assert.ok(p.findings.some((f) => f.id === 'eps_locked_pension'));
});

test('retiring, over 10 years -> Form 19 + 10D pension', () => {
  const p = buildClaimPlan({ ...base, serviceMonths: 200 }, { employmentStatus: 'retiring', monthsSinceExit: 1, ageYears: 58 });
  assert.deepEqual(p.forms, ['form_19', 'form_10d']);
});

console.log('\nRoute selection');

test('Aadhaar seeded -> online e-sign', () => {
  assert.equal(buildClaimPlan(base, notWorking).route, 'online_esign');
});

test('Aadhaar not seeded -> physical attested + blocker raised', () => {
  const p = buildClaimPlan({ ...base, aadhaarSeeded: false }, notWorking);
  assert.equal(p.route, 'physical_attested');
  assert.ok(p.findings.some((f) => f.id === 'aadhaar_not_seeded' && f.severity === 'blocker'));
});

console.log('\nTDS');

test('over 5 years service -> exempt', () => {
  const p = buildClaimPlan({ ...base, serviceMonths: 72 }, notWorking);
  assert.equal(p.tds.applies, false);
});

test('under 5 years, under 50k -> no TDS', () => {
  const p = buildClaimPlan({ ...base, balance: 40000 }, notWorking);
  assert.equal(p.tds.applies, false);
});

test('under 5 years, over 50k, PAN seeded -> 10%', () => {
  const p = buildClaimPlan(base, notWorking);
  assert.equal(p.tds.applies, true);
  assert.equal(p.tds.ratePercent, 10);
  assert.equal(p.tds.estimatedAmount, 18432);
});

test('under 5 years, over 50k, no PAN -> 30% and a fix-it finding', () => {
  const p = buildClaimPlan({ ...base, panSeeded: false }, notWorking);
  assert.equal(p.tds.ratePercent, 30);
  assert.ok(p.findings.some((f) => f.id === 'pan_not_seeded_tds'));
});

test('transfer route marks the tax as avoidable', () => {
  const p = buildClaimPlan(base, { employmentStatus: 'employed_elsewhere', monthsSinceExit: 6, ageYears: 34 });
  assert.equal(p.tds.avoidable, true);
});

console.log('\nBlockers and human ops');

test('exit not marked -> blocker routed to our team', () => {
  const p = buildClaimPlan({ ...base, exitMarked: false }, notWorking);
  const f = p.findings.find((x) => x.id === 'exit_not_marked');
  assert.ok(f);
  assert.equal(f.severity, 'blocker');
  assert.equal(f.owner, 'our_team');
  assert.equal(p.requiresHumanOps, true);
});

test('closed employer -> human ops + officer attestation doc', () => {
  const p = buildClaimPlan({ ...base, employerStatus: 'closed', aadhaarSeeded: false }, notWorking);
  assert.equal(p.requiresHumanOps, true);
  const doc = p.documents.find((d) => d.id === 'attestation');
  assert.ok(doc);
  assert.equal(doc.owner, 'you', 'closed employer cannot attest, so the member gets it signed');
});

test('active employer on paper route -> we chase the attestation', () => {
  const p = buildClaimPlan({ ...base, aadhaarSeeded: false }, notWorking);
  const doc = p.documents.find((d) => d.id === 'attestation');
  assert.equal(doc.owner, 'our_team');
});

test('two-month rule enforced', () => {
  const p = buildClaimPlan(base, { employmentStatus: 'not_working', monthsSinceExit: 1, ageYears: 30 });
  assert.ok(p.findings.some((f) => f.id === 'two_month_wait' && f.severity === 'blocker'));
});

console.log('\nRisk grading');

test('clean account -> low risk, no human ops', () => {
  const p = buildClaimPlan({ ...base, serviceMonths: 72 }, notWorking);
  assert.equal(p.rejectionRisk, 'low');
  assert.equal(p.requiresHumanOps, false);
});

test('merged employer alone -> medium risk', () => {
  const p = buildClaimPlan({ ...base, serviceMonths: 72, employerStatus: 'merged' }, notWorking);
  assert.equal(p.rejectionRisk, 'medium');
});

test('missing Aadhaar -> high risk', () => {
  const p = buildClaimPlan({ ...base, aadhaarSeeded: false }, notWorking);
  assert.equal(p.rejectionRisk, 'high');
});

console.log('\nDocuments');

test('short service adds Form 15G', () => {
  const p = buildClaimPlan(base, notWorking);
  assert.ok(p.documents.some((d) => d.id === 'form_15g'));
});

test('long service does not add Form 15G', () => {
  const p = buildClaimPlan({ ...base, serviceMonths: 72 }, notWorking);
  assert.ok(!p.documents.some((d) => d.id === 'form_15g'));
});

test('every document carries a person-specific reason', () => {
  const p = buildClaimPlan(base, notWorking);
  for (const d of p.documents) {
    assert.ok(d.why.en.length > 20, `${d.id} has no real explanation`);
    assert.ok(d.why.hi.length > 10, `${d.id} missing Hindi`);
  }
});

console.log('\nBilingual integrity');

test('every finding is translated', () => {
  const cases = [
    [{ ...base, exitMarked: false }, notWorking],
    [{ ...base, aadhaarSeeded: false, employerStatus: 'closed' }, notWorking],
    [{ ...base, serviceMonths: 140 }, notWorking],
    [base, { employmentStatus: 'employed_elsewhere', monthsSinceExit: 3, ageYears: 30 }]
  ];
  for (const [f, s] of cases) {
    const p = buildClaimPlan(f, s);
    for (const finding of p.findings) {
      assert.ok(finding.title.hi && finding.title.hi !== finding.title.en, `${finding.id} title not translated`);
      assert.ok(finding.detail.hi && finding.detail.hi !== finding.detail.en, `${finding.id} detail not translated`);
    }
    assert.ok(p.tds.message.hi, 'tds message not translated');
    assert.ok(p.routeReason.hi, 'route reason not translated');
  }
});

console.log('\nEstimator');

// Regression: the displayed range came out inverted, because the two scenarios
// were labelled by their assumptions rather than by their results. Assumed
// salary growth discounts EARLIER years downward, so the "high growth" case
// actually produces the SMALLER corpus.
test('ranges are never inverted, across an input sweep', () => {
  for (const basic of [8000, 15000, 25000, 80000]) {
    for (const years of [1, 3, 4, 9, 10, 25]) {
      for (const since of [0, 1, 7, 20]) {
        const r = estimate({ lastMonthlyBasic: basic, yearsOfService: years, yearsSinceLeaving: since });
        const at = 'basic=' + basic + ' years=' + years + ' since=' + since;
        assert.ok(r.epfLow <= r.epfHigh, 'epf inverted at ' + at);
        assert.ok(r.epsLow <= r.epsHigh, 'eps inverted at ' + at);
        assert.ok(r.totalLow <= r.totalHigh, 'total inverted at ' + at);
        assert.ok(r.interestEarnedLow <= r.interestEarnedHigh, 'interest inverted at ' + at);
      }
    }
  }
});

test('ten years or more locks the pension out of the withdrawable total', () => {
  const under = estimate({ lastMonthlyBasic: 25000, yearsOfService: 9, yearsSinceLeaving: 0 });
  const over = estimate({ lastMonthlyBasic: 25000, yearsOfService: 10, yearsSinceLeaving: 0 });
  assert.equal(under.epsWithdrawable, true);
  assert.equal(over.epsWithdrawable, false);
  assert.equal(over.totalHigh, over.epfHigh, 'EPS must not be added once it is locked');
});

test('EPS respects the Rs 15,000 wage ceiling', () => {
  const at = estimate({ lastMonthlyBasic: 15000, yearsOfService: 4, yearsSinceLeaving: 0 });
  const above = estimate({ lastMonthlyBasic: 80000, yearsOfService: 4, yearsSinceLeaving: 0 });
  assert.equal(at.epsHigh, above.epsHigh, 'EPS is capped, so it cannot grow past the ceiling');
});

test('idle years visibly grow the balance', () => {
  const fresh = estimate({ lastMonthlyBasic: 25000, yearsOfService: 4, yearsSinceLeaving: 0 });
  const stale = estimate({ lastMonthlyBasic: 25000, yearsOfService: 4, yearsSinceLeaving: 10 });
  assert.ok(stale.epfHigh > fresh.epfHigh * 1.5, 'a decade of interest should be very visible');
});

test('zero service yields zero, not NaN', () => {
  const r = estimate({ lastMonthlyBasic: 25000, yearsOfService: 0, yearsSinceLeaving: 0 });
  assert.equal(r.totalHigh, 0);
  assert.ok(Number.isFinite(r.epfLow));
});

console.log('\nFee cap');

test('fee is 10% below the cap', () => {
  const q = quoteFee(25000);
  assert.equal(q.fee, 2500);
  assert.equal(q.capped, false);
});

test('fee is hard-capped at 5000', () => {
  const q = quoteFee(597190);
  assert.equal(q.fee, 5000);
  assert.equal(q.capped, true);
  assert.ok(q.effectivePercent < 1);
});

test('cap engages exactly past 50k', () => {
  assert.equal(quoteFee(50000).capped, false);
  assert.equal(quoteFee(50001).capped, true);
});

test('fee never exceeds what was recovered', () => {
  for (const amt of [0, 1, 100, 5000, 50000, 1000000]) {
    const q = quoteFee(amt);
    assert.ok(q.fee <= amt, 'fee exceeded recovery at ' + amt);
    assert.ok(q.youKeep >= 0);
  }
});

console.log(`\n${passed} passed, ${failed} failed\n`);
process.exit(failed > 0 ? 1 : 0);
