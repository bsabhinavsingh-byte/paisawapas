# Deploying PaisaWapas

Everything below has been run locally. Nothing here is aspirational.

---

## 1. Run it on your machine

```bash
npm install
```

```bash
npm run genkeys >> .env.local
```

That appends the two secrets the app refuses to start in production without.
Then copy the rest of the config:

```bash
cp .env.example .env.local.example && cat .env.example >> .env.local
```

If `.env.local` already has the keys, just make sure `MOCK_MODE=true` and
`NEXT_PUBLIC_MOCK_MODE=true` are present.

**Development** (hot reload, but the in-process OTP challenge is lost whenever a
route recompiles — send the code again if you see "verification has expired"):

```bash
npm run dev
```

**Production build** (recommended for demos — no OTP churn):

```bash
npm run build && npm run start
```

Open <http://localhost:3000>.

### Verify before you show anyone

```bash
npm test
```

31 unit tests across the gap-analysis and estimator logic. Then walk the flow:
`/check` → `25000 / 4 / 3` → expect **₹3,45,800 – ₹3,83,600**. Then
`/connect-uan` → consent → any name/DOB/mobile → "I am not working right now" →
UAN `100200300400` → code `123456`.

---

## 2. What must be real before launch

These are hard blockers, not polish.

| # | Item | Where | Why it blocks |
|---|---|---|---|
| 1 | **EPFO integration** | `lib/discovery/epf.ts` | The entire discovery layer is fixtures. `MOCK_MODE=false` makes the adapter fail loudly rather than fake success. There is no public EPFO API — this needs an authorised-session automation, and its legality and ToS position need counsel. |
| 2 | **Company identity** | `lib/legal-content.ts` → `COMPANY_DETAILS` | Legal name, CIN, registered address and grievance officer are `[[placeholders]]`. The privacy and terms pages render a visible "pending legal review" banner until these are filled. |
| 3 | **Legal review** | `/privacy`, `/terms` | Drafted to be substantive and DPDP-shaped, but not reviewed by a lawyer. A claims facilitator handling PAN data cannot launch on an unreviewed policy. |
| 4 | **Auth** | not built | Phase 2. Discoveries currently key to a client-generated `sessionRef`. |
| 5 | **Pricing decision** | see README | Our fee is 2.6–5x competitors below ₹2.5L. Decide before launch, not after. |

---

## 2b. You can launch a useful product before item 1 is solved

`/claim-check`, `/check`, `/guide` and `/fees` have **no dependency on EPFO, on a
database, or on auth**. They render statically and run entirely in the browser.

That means a real, honest, useful site can go live while the EPFO integration is
still being built — one that helps people avoid the 22% rejection rate for free
and collects an audience for the paid completion service. Items 2 and 3 (company
identity and legal review) still apply, because the footer links to policy pages
and the fee pages describe a commercial service.

To ship only that surface, deploy as-is and leave `/connect-uan` unlinked from
the header. Discovery can arrive later without touching any of it.

## 3. Hosting

**Web (Vercel).** Framework preset Next.js, zero config needed.

Environment variables to set in the Vercel dashboard:

```
MOCK_MODE=false
NEXT_PUBLIC_MOCK_MODE=false
PII_FINGERPRINT_PEPPER=<from npm run genkeys>
PII_ENCRYPTION_KEY=<from npm run genkeys>
DATABASE_URL=<postgres connection string>
NEXT_PUBLIC_SITE_URL=https://yourdomain.in
RATE_LIMIT_MAX=20
ANOMALY_MAX_IDENTITIES=5
SUCCESS_FEE_PERCENT=10
SUCCESS_FEE_CAP_INR=5000
```

Set the two PII secrets as **sensitive** so they are not readable back from the
dashboard. Generate them **once** — rotating `PII_FINGERPRINT_PEPPER`
invalidates every stored fingerprint, and rotating `PII_ENCRYPTION_KEY` makes
existing PAN/DOB ciphertext unreadable.

**Database (Neon or Supabase).** Then:

```bash
DATABASE_URL=<your url> npm run db:migrate
```

The migration is forward-only and tracked in `schema_migrations`. It creates
every table for all nine phases, so Phase 2 agencies need no new tables.

**Worker (Railway or Render).** Not built yet — Phase 5. It will own the BullMQ
queues, the nightly `purge_abandoned_discoveries()` cron, and status polling.
`REDIS_URL` is already reserved in `.env.example`.

---

## 4. Move these out of process memory before you scale past one instance

Both are single-instance today and both are one file each:

- **OTP challenge store** — `lib/discovery/epf.ts`, the `challenges` Map.
- **Rate limit + anomaly counters** — `lib/rate-limit.ts`, `buckets` and `trails`.

On more than one instance, a user could be issued a challenge by one process and
verified by another, and the anomaly detector would count per-instance. Both move
to the worker's Redis in Phase 2.

---

## 5. Security posture as shipped

| Control | Status |
|---|---|
| PAN / DOB encrypted at rest | Schema + helpers ready; no writes yet (no auth) |
| PII scrubbed from logs and audit metadata | **Live** — `scrub()` in `lib/db.ts`, verified against real output |
| `audit_log` append-only | **Live** — enforced by DB trigger, not convention |
| Itemised consent, timestamped, before any connection | **Live** — 5 separate grants, server-enforced |
| DPDP 180-day purge of abandoned searches | SQL function ready; needs the Phase 5 cron to call it |
| Rate limiting | **Live** — 20 requests / 15 min per IP |
| Multi-identity anomaly blocking | **Live** — blocks at 6 distinct identities/day/IP |
| Production refuses to boot without real PII secrets | **Live** — verified by an actual failed boot |
| No analytics or ad pixels | **Live** — none present anywhere |
| Claim surfaces excluded from indexing | **Live** — `public/robots.txt` |
| Security headers | **Live** — `next.config.mjs` (nosniff, DENY framing, referrer policy) |

---

## 6. Routes

| Route | Purpose |
|---|---|
| `/` | Landing — rejection-rate hook, honest work split, anti-scam |
| `/check` | Zero-PII PF estimator. The value moment. |
| `/claim-check` | Free rejection checker. **Ships without EPFO integration.** |
| `/connect-uan` | Consent → identity → situation → UAN → OTP → result + claim plan |
| `/guide` | Free DIY guide, comparison table, fee calculator, anti-scam |
| `/fees` | Fee calculator + honest competitor comparison |
| `/privacy` | DPDP privacy notice |
| `/terms` | Terms and success-fee agreement |
| `/api/discovery/uan/start` | Records consent, runs guards, dispatches EPFO OTP |
| `/api/discovery/uan/verify` | Reads the passbook in the authorised session |
| `/api/discovery/uan/lookup` | "I don't know my UAN" → resolve from PAN |
| `/api/waitlist` | Re-engagement capture for sources not yet live |
