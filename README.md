# PaisaWapas

**We find it. We finish it.**

Discovery is commoditised — EPFO's own UMANG app shows a balance for free. The
product is claim **completion**: working out which form applies, catching what
will get the claim rejected, chasing the employer, and refiling when EPFO
bounces it.

**The number this product exists for:** EPFO rejected roughly **174 lakh of 796
lakh claims in FY 2024-25 — about 22%**, down from ~34% in 2022-23, attributed
overwhelmingly to mismatched member records and missing employer action. Finding
the money is not the hard part. Getting it out is.

---

## Build status

| # | Build-order phase | State |
|---|---|---|
| 1 | Landing + automated/chased framing + UAN-connect discovery (EPF, `MOCK_MODE`) | **Done** |
| 1b | Zero-PII estimator, gap-analysis engine, DIY guide, fee calculator, anti-scam page | **Done** |
| 1c | Free rejection checker, legal/fees pages, PWA, error boundaries, print report | **Done** |
| 2 | Auth (OTP) + dashboard shell | Not started |
| 3 | Document upload/OCR + PDF form fill (gap analysis shipped in 1b) | Partly done |
| 4 | Submission (automated + manual-confirm) + human-ops ticket creation | Not started |
| 5 | Claim tracker + WhatsApp notification pipeline | Not started |
| 6 | Success-fee payment (Razorpay, capped, agreement-logged) | Not started |
| 7 | Family / legal-heir multi-person flow | Not started |
| 8 | Referral system | Not started |
| 9 | Admin / ops panel | Not started |

The full database schema for **all nine phases** ships in phase 1
(`db/migrations/001_init.sql`). Phase 2 agencies plug in by adding enum values
and form templates — never new tables.

---

## Run phase 1

Requires Node 18.18+.

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

Open <http://localhost:3000>.

### One-line verification

```bash
npm test
```

31 unit tests over the gap-analysis and estimator logic. For the UI: go to
`/check`, enter `25000 / 4 / 3` — you should see roughly **₹3,45,800 – ₹3,83,600**
with the range ascending. Then `/connect-uan` → accept consent → any name, DOB,
mobile → "I am not working right now" → UAN `100200300401` → code `123456`. You
should land on **₹96,450** plus a claim plan naming Form 19 + 10C, a paper
filing route, and a high rejection risk.

### Sample UANs

| UAN | What it exercises |
|---|---|
| `100200300400` | Two employers, exact balances, Aadhaar-seeded (Path A) |
| `100200300401` | Closed employer → must route to human ops; not Aadhaar-seeded (Path B) |
| `100200300402` | Passbook publishes no figure → range, not an invented number |
| `100200300403` | Everything already settled → honest zero-match + waitlist |

PANs `ABCDE1234F`, `BXYPS5678K`, `CQRTA9012M`, `DLMNO3456P` resolve to those
UANs via the "I don't know my UAN" sub-flow.

### With Postgres

Set `DATABASE_URL`, `PII_ENCRYPTION_KEY` and `PII_FINGERPRINT_PEPPER` in
`.env.local`, then:

```bash
npm run db:migrate
```

Without `DATABASE_URL` the flow still runs end to end; the audit trail is
written to stdout instead of `audit_log`.

---

## Architecture notes

### `DiscoverySource` vs `ClaimAgency`

Two separate abstractions (`lib/types.ts`), deliberately. A claim's *data
source* and its *filing workflow* are not always the same system — IEPFA
discovery is a public bulk ledger while the claim goes through an unrelated
IEPF-5 process. Keeping them apart means Phase 2 sources land without touching
claim logic.

### `accessMode` is a user-facing fact, not an implementation detail

EPFO exposes no third-party balance lookup. `epfSource.accessMode` is
`assisted_self_lookup`: the app automates parsing of a passbook session the
member authorised **with their own OTP**. The UI says "Connect your UAN", never
"searching for your money". The one source that will genuinely support
background discovery is IEPFA (`background_bulk_scan`), because its data is
actually public.

### The one thing here that can ship without EPFO

`buildClaimPlan` imports **types and nothing else** — no database, no auth, no
portal, no PII. That makes `/claim-check` shippable today, while discovery stays
blocked on an EPFO integration that does not exist and may take months.

The member answers seven questions they can see on their own EPFO KYC page. No
name, no UAN, no PAN, no phone; nothing is sent to a server, nothing is stored.
They get a personalised rejection report they can print and work through.

It is free permanently, and it tells a large share of users to file it
themselves and keep the fee — the paid upsell is suppressed entirely unless the
plan genuinely needs a human. The people it sends away were never going to be
good customers; the people it keeps arrive already understanding why their claim
is hard. It is also the only page here that answers what people actually search
for, so it is the only realistic organic acquisition channel.

### The gap-analysis engine is the product

`lib/gap-analysis.ts` is pure, dependency-free logic and the reason a fee is
defensible at all. Given an account and the member's situation it decides:

- **Which form** — Form 13 if they have a new job (EPFO will not settle an
  account while they are contributing elsewhere), Form 19 + 10C under ten years
  of service, Form 19 alone past ten years because the pension can no longer be
  withdrawn, Form 10D at retirement. Asking for the pension after ten years
  bounces the whole claim, and people do it constantly.
- **Which route** — Aadhaar-seeded UANs e-sign online; the rest go on paper with
  attestation, and the attestor differs depending on whether the employer still
  exists.
- **What will sink it** — unmarked exit date, unseeded Aadhaar or bank, the
  two-month unemployment rule, a closed or merged employer.
- **What it costs in tax** — Section 192A: under five years of service and over
  ₹50,000 is taxed at 10% with a seeded PAN, 30% without. The engine says so,
  including when the honest advice is *transfer instead of withdrawing*.

A product that never tells a user "do not withdraw this yet" is not acting for
them.

### Value before the ask

The original funnel opened with five consent checkboxes and demanded a 12-digit
UAN. Most people do not know their UAN, and nobody should surrender a date of
birth to find out whether a product is worth their time. `/check` now asks for
three numbers, stores nothing, sends nothing to a server, and still tells the
user something useful — usually that idle interest has quietly doubled the
balance. Consent moved to where it is actually needed: the EPFO connection.

### We publish the free alternative

`/guide` gives away the entire DIY process, plus a comparison table that
concedes where we lose. This is deliberate. Anyone with clean KYC and a live
employer should file it themselves in ten minutes, and saying so earns the trust
of the much larger group whose claims are genuinely stuck.

### Server messages are translated, not passed through

Discovery outcomes return a stable `reasonCode` (`lib/types.ts`) alongside
English prose. The client translates the code and falls back to the prose only
when no translation exists, so a Hindi user never reads an English error.

### Layout ownership

`WorkSplit` supplies no page container and no horizontal padding — the caller
owns width. It renders inside a wide marketing section on the landing page and
inside the narrow wizard column on the result screen; a container baked into the
component overflowed the wizard and made the whole page scroll sideways. It
takes a `layout` prop: `columns` (three across on desktop) or `stacked` (one
column at every width, for the narrow wizard).

### The honesty split lives in one place

`lib/work-steps.ts` classifies every step as `automated`, `our_team` or `you`.
The landing page and the result screen render the same data through the same
component (`components/work-split.tsx`), so the two can never drift and tell
the user different stories. A step is `automated` only if software completes it
with no human in the loop — no promotions to make the product look better.

### Compliance is built, not documented

- Itemised consent (five separate permissions) recorded **before** any connect
  attempt, with version, timestamp, hashed IP and user agent.
- `audit_log` is append-only, enforced by a trigger, not by convention.
- All metadata is run through `scrub()` — PAN, Aadhaar, phone, UAN and email
  patterns are redacted before anything is persisted, including error traces.
- `purge_abandoned_discoveries()` implements the DPDP 180-day retention limit
  in SQL, ready for the worker's nightly cron.
- Anomaly detection blocks one actor searching many distinct identities — the
  recovery-agent-scam signature this product must visibly not resemble.
- No analytics or ad pixels anywhere.

### Non-functional

The 30-second UAN-connect budget is enforced at the adapter
(`CONNECT_DEADLINE_MS`), so no caller can exceed it. The progress UI shows real
elapsed seconds rather than a fake percentage — a bar that pretends to know its
own progress is the same dishonesty the product exists to avoid.

---

## Credentials still needed

Every one is named in `.env.example`. None are required for phase 1.

| Phase | Service | Env var |
|---|---|---|
| 1 (real) | EPFO authorised-session integration — no public sandbox exists | `EPFO_PORTAL_BASE_URL` |
| 2 | MSG91 / Twilio OTP | `MSG91_AUTH_KEY`, `TWILIO_VERIFY_SERVICE_SID` |
| 3 | S3-compatible storage | `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` |
| 3 | OCR (swappable) | `OCR_PROVIDER`, `OCR_API_KEY` |
| 5 | WhatsApp Business API — Gupshup / Interakt | `GUPSHUP_API_KEY`, `INTERAKT_API_KEY` |
| 6 | Razorpay | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` |
| 5–9 | Redis (BullMQ worker) | `REDIS_URL` |

---

## Commercial risk you should know about

**Our pricing is uncompetitive on small and mid-sized claims, and this was not
checked before it was specified.** Established PF consultancies advertise flat
fees from around ₹499, or caps near 2% of the amount. At 10% capped at ₹5,000:

| Recovered | Our fee | A 2% competitor | Verdict |
|---|---|---|---|
| ₹25,000 | ₹2,500 | ₹500 | We are 5x more expensive |
| ₹96,450 | ₹5,000 | ₹1,929 | We are 2.6x more expensive |
| ₹2,50,000 | ₹5,000 | ₹5,000 | Parity |
| ₹5,97,190 | ₹5,000 | ₹11,944 | We are less than half |

**The cap is per claim, and it compounds.** Each PF account is filed as its own
claim, so a UAN with two old employers is charged twice — ₹10,000 on a ₹5.97L
recovery, not ₹5,000. The result screen now shows that combined figure up front
with the reason, because discovering it at invoice time would be indefensible on
a product sold on fee honesty. Whether a single UAN should be capped once is a
**pricing policy decision that has not been made.**

The cap only makes us competitive above roughly ₹2.5 lakh. Below that the
proposition has to rest on the completion work — rejection diagnosis, free
refiling, employer chasing — not on price. The comparison table on `/guide` says
this in the user's face rather than hiding it. **Worth revisiting before launch:
a lower percentage with a floor, or a flat fee for clean claims.**

## Known limits of this phase

- **No auth yet.** Discoveries are keyed to a client-generated `sessionRef` and
  re-parented to a real user in phase 2. They are not thrown away — refetching
  would mean asking EPFO for a second OTP for data already lawfully held.
- **In-process state.** The OTP challenge store (`lib/discovery/epf.ts`) and the
  rate-limit counters (`lib/rate-limit.ts`) are single-instance. Both move to
  the worker's Redis in phase 2; each is one file. In `next dev` this also means
  a hot reload between sending and entering a code invalidates the challenge —
  you get "This verification has expired". Send the code again; it does not
  happen once the routes are compiled, and not at all in `next start`.
- **`PII_FINGERPRINT_PEPPER` is optional in development only.** When unset, a
  random per-process pepper is minted and a warning is logged. In production the
  app refuses to start without it — there is no fallback, because a guessable
  pepper makes the PAN keyspace brute-forceable.
- **`/privacy`, `/terms`, `/fees`** are linked from the footer but not yet
  written — they need legal review, not code.
