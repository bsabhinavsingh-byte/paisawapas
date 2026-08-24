// ---------------------------------------------------------------------------
// PF corpus estimator.
//
// This exists to solve a funnel problem that is also an honesty problem: the
// old flow demanded five consent checkboxes and a 12-digit UAN before showing
// the user anything at all. Most people do not know their UAN, and nobody
// should have to hand over a date of birth to find out whether this product is
// worth their time.
//
// This asks for three numbers, stores nothing, sends nothing to a server, and
// gives a real answer. It is a genuine value moment with zero personal data.
//
// It is an ESTIMATE and the UI must say so plainly. It cannot know actual
// contribution history, non-contributory periods, or past withdrawals.
// ---------------------------------------------------------------------------

// EPF interest, credited annually. 8.25% is the rate declared for 2024-25.
const INTEREST_RATE = 0.0825;
const INTEREST_RATE_LOW = 0.08;

// Statutory split. Employee puts in 12% of basic + DA. The employer matches
// 12%, but 8.33% of wages up to the Rs 15,000 ceiling is diverted to the
// pension scheme (EPS) rather than the PF corpus.
const EMPLOYEE_RATE = 0.12;
const EMPLOYER_RATE = 0.12;
const EPS_RATE = 0.0833;
const EPS_WAGE_CEILING = 15_000;

// Salary growth assumptions used to walk backwards from the last drawn basic.
const GROWTH_LOW = 0.0;
const GROWTH_HIGH = 0.07;

export interface EstimatorInput {
  // Last drawn monthly basic + DA at that employer, in rupees.
  lastMonthlyBasic: number;
  yearsOfService: number;
  yearsSinceLeaving: number;
}

export interface EstimatorResult {
  epfLow: number;
  epfHigh: number;
  epsLow: number;
  epsHigh: number;
  // EPS is only withdrawable as a lump sum under ten years of service. At or
  // beyond ten years it converts to a monthly pension from 58 and cannot be
  // taken out -- so it must not be added into a "what you can withdraw" total.
  epsWithdrawable: boolean;
  totalLow: number;
  totalHigh: number;
  interestEarnedLow: number;
  interestEarnedHigh: number;
}

function monthlyEpfInflow(basic: number): number {
  const epsCut = EPS_RATE * Math.min(basic, EPS_WAGE_CEILING);
  const employerToEpf = EMPLOYER_RATE * basic - epsCut;
  return EMPLOYEE_RATE * basic + employerToEpf;
}

function monthlyEpsInflow(basic: number): number {
  return EPS_RATE * Math.min(basic, EPS_WAGE_CEILING);
}

interface Accumulation {
  epf: number;
  eps: number;
  contributed: number;
}

function accumulate(input: EstimatorInput, growth: number, rate: number): Accumulation {
  const years = Math.max(0, Math.floor(input.yearsOfService));
  let epf = 0;
  let eps = 0;
  let contributed = 0;

  // Walk each year of service. The user tells us the LAST drawn basic, so
  // earlier years are discounted back by the assumed growth rate.
  for (let y = 0; y < years; y += 1) {
    const yearsBeforeExit = years - 1 - y;
    const basicThatYear = input.lastMonthlyBasic / Math.pow(1 + growth, yearsBeforeExit);

    const epfThatYear = monthlyEpfInflow(basicThatYear) * 12;
    const epsThatYear = monthlyEpsInflow(basicThatYear) * 12;

    // Compound from that year to the exit date.
    epf += epfThatYear * Math.pow(1 + rate, yearsBeforeExit);
    contributed += epfThatYear;
    // EPS is a defined-benefit pool: no interest accrues to the member's credit.
    eps += epsThatYear;
  }

  // After leaving, an EPF balance keeps earning interest until age 58. This is
  // the part people are most surprised by -- money left behind for a decade has
  // usually more than doubled.
  const idle = Math.max(0, input.yearsSinceLeaving);
  epf *= Math.pow(1 + rate, idle);

  return { epf, eps, contributed };
}

// Outer bounds on what a human PF history can be. These are not validation --
// the UI already strips non-digits -- they are a guarantee that the ENGINE can
// never return a number no screen can render.
//
// Without them, "500 years of service" compounds to ~8.6e+35 and the result
// prints as a 43-digit rupee figure that pushes the mobile layout to 719px
// inside a 375px viewport. Clamping here rather than in the component means
// every caller inherits the protection, including the static build.
const MAX_MONTHLY_BASIC = 10_000_000; // Rs 1 crore a month
const MAX_SERVICE_YEARS = 50; // 18 to 68
const MAX_IDLE_YEARS = 50;

function clampInput(input: EstimatorInput): EstimatorInput {
  const safe = (n: number, cap: number) =>
    !Number.isFinite(n) || n < 0 ? 0 : Math.min(n, cap);

  return {
    lastMonthlyBasic: safe(input.lastMonthlyBasic, MAX_MONTHLY_BASIC),
    yearsOfService: safe(input.yearsOfService, MAX_SERVICE_YEARS),
    yearsSinceLeaving: safe(input.yearsSinceLeaving, MAX_IDLE_YEARS)
  };
}

export function estimate(rawInput: EstimatorInput): EstimatorResult {
  const input = clampInput(rawInput);

  // Two scenarios, and we deliberately do NOT assume which one lands higher.
  //
  // The assumed salary growth works backwards from the last drawn basic, so a
  // higher growth rate implies SMALLER earlier salaries and therefore a smaller
  // corpus -- the opposite of the intuition that "high growth" means "high
  // number". Naming the scenarios after their assumptions produced an inverted
  // range on screen. Bounds are now derived from the results themselves, which
  // cannot invert regardless of how the assumptions are tuned later.
  const flatSalary = accumulate(input, GROWTH_LOW, INTEREST_RATE_LOW);
  const risingSalary = accumulate(input, GROWTH_HIGH, INTEREST_RATE);

  const epsWithdrawable = input.yearsOfService < 10;

  const round = (n: number) => Math.round(n / 100) * 100;
  const lo = (a: number, b: number) => round(Math.min(a, b));
  const hi = (a: number, b: number) => round(Math.max(a, b));

  const epfLow = lo(flatSalary.epf, risingSalary.epf);
  const epfHigh = hi(flatSalary.epf, risingSalary.epf);
  const epsLow = lo(flatSalary.eps, risingSalary.eps);
  const epsHigh = hi(flatSalary.eps, risingSalary.eps);

  const interestA = flatSalary.epf - flatSalary.contributed;
  const interestB = risingSalary.epf - risingSalary.contributed;

  return {
    epfLow,
    epfHigh,
    epsLow,
    epsHigh,
    epsWithdrawable,
    totalLow: epsWithdrawable ? epfLow + epsLow : epfLow,
    totalHigh: epsWithdrawable ? epfHigh + epsHigh : epfHigh,
    interestEarnedLow: Math.max(0, lo(interestA, interestB)),
    interestEarnedHigh: Math.max(0, hi(interestA, interestB))
  };
}

// ---------------------------------------------------------------------------
// Success fee. The cap is enforced logic, not a policy note.
// ---------------------------------------------------------------------------

export const FEE_PERCENT = Number(process.env.NEXT_PUBLIC_SUCCESS_FEE_PERCENT ?? 10);
export const FEE_CAP_INR = Number(process.env.NEXT_PUBLIC_SUCCESS_FEE_CAP_INR ?? 5000);

export interface FeeQuote {
  recovered: number;
  fee: number;
  capped: boolean;
  effectivePercent: number;
  youKeep: number;
}

export function quoteFee(rawRecovered: number): FeeQuote {
  // A negative or non-finite recovery is not a real state, but it must never
  // produce a negative fee -- "we owe you money" is a worse bug to demo than
  // a zero.
  const recovered = Number.isFinite(rawRecovered) ? Math.max(0, rawRecovered) : 0;
  const raw = (recovered * FEE_PERCENT) / 100;
  const fee = Math.min(raw, FEE_CAP_INR);
  const capped = raw > FEE_CAP_INR;
  return {
    recovered,
    fee: Math.round(fee),
    capped,
    effectivePercent: recovered > 0 ? (fee / recovered) * 100 : 0,
    youKeep: Math.round(recovered - fee)
  };
}
