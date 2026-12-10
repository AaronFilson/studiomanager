# Plan 27 — Zero-Signup Public Demo Mode & Senior/Staff Portfolio Signals

## Goal

Eliminate cold-visitor sign-in friction on `https://studiomanager.glazecalcapp.com` so an anonymous
recruiter, hiring manager, or prospective studio owner can explore **Demo Clay Co.** in one click
(mirroring Glazecalc's *"try it without an account"* conversion path) with **zero cloud spend, LLM
quota risk, or cross-visitor data vandalism** — followed by optional high-signal backend additions
(local OpenTelemetry trace visualization, published invoice-reader eval benchmarks, and multi-replica
`k6` load-test metrics).

---

## 1. Problem Statement: What Cold Visitors Hit Today

1. **Unauthenticated wall on `/` (`web/src/routes/index.tsx`):**
   - Visitors arriving from `github.com/AaronFilson` or `aaronfilson.github.io` see the landing hero
     (*"The studio manager that knows what a kiln is."*) and a single **`Sign in`** button that
     redirects to Microsoft Entra External ID. Most reviewers doing a 60-second portfolio screen will
     not complete third-party OAuth registration.
2. **Empty `/studios` state even after OAuth sign-in (`web/src/routes/studios/index.tsx`):**
   - Even when an interviewer signs in with GitHub or email, their fresh account has zero studio
     memberships (`"You're not in any studios yet. Create one below, or ask your studio for an
     invite"`). **Demo Clay Co.** (`DemoStudio.java`) is owned by `DemoPeople.MARA` plus the platform
     admin who last triggered `POST /api/v1/admin/demo/reset` (`docs/runbooks/demo-rehearsal.md`).
3. **Scale-to-zero cold start on first API call:**
   - Azure Container Apps scales idle dev revisions to `0` (`ADR 8`). Even with the Java 25 AOT
     cache, a cold container wake-up adds several seconds on the first live API hit.

---

## 2. Architecture Options for Zero-Signup "Explore Demo Clay Co."

### Option A (Recommended Primary Path): Lazy-Loaded In-Browser Interactive Sandbox (`?demo=1`)

Reuse the clean `Auth` seam in `web/src/auth/auth.ts` (nothing outside `MsalAuthProvider.tsx` imports
MSAL) plus a shared deterministic fixture adapter factored from `e2e/scripts/demo-fixtures.mjs`:

- **How it works:**
  1. Add a primary/secondary CTA pair on `web/src/routes/index.tsx`:
     - **`Explore Demo Clay Co.`** (no account required — opens `/studios/5d1c0000-0000-4000-8000-000000000001/today?demo=1` or activates session `sessionStorage['sm.demo'] = '1'`)
     - **`Sign in`** (real Microsoft Entra External ID / GitHub OAuth flow)
  2. When demo mode is active, dynamically `import('./demo/demoRuntime')` (zero bytes added to the
     normal authenticated bundle) which:
     - Supplies a `DemoAuthProvider` implementing `Auth` (`isAuthenticated: true`,
       `user: { name: 'Mara Lindqvist (Demo)', username: 'mara@democlay.example' }`, `signOut` exits
       demo mode back to `/`).
     - Intercepts `@studiomanager/api-client` `fetch` calls in-memory against a per-tab clone of the
       deterministic **Demo Clay Co.** dataset (shared between `web/src/demo/` and
       `e2e/scripts/demo-fixtures.mjs` so screenshots and live sandbox never drift).
  3. Render a slim, non-intrusive top banner across demo pages:
     > **Demo Clay Co. (Interactive Sandbox)** — Try Classic A vs. Workbench B, batch shelf moves,
     > invoice reader comparison, and MCP proposals. Changes stay in this browser tab.
     > **[Reset demo]** · **[Sign in to a real studio]**
- **Why Option A wins for a public portfolio URL:**
  - **Instant (`<100 ms`) load** even while Azure Container Apps is scaled to zero.
  - **Full safe interactivity:** Visitors can actually click `Approve` on an MCP suggestion, `Move 2
    to Picked up →`, `Load 3 pieces`, `Compare readers` on the Riverbend Clay Supply invoice, and
    flip `Classic A` ↔ `Workbench B` without mutating another visitor's database rows.
  - **Zero abuse surface:** Anonymous bots cannot trigger Claude / Document AI spend, exhaust rate
    buckets, or write arbitrary text into a shared database.

### Option B (Optional Complement): Live Read-Only Guest Session on the Real API

If proving live Java 25 + PostgreSQL 18 RLS round-trips to unauthenticated technical reviewers is
desired alongside or instead of Option A:

- Mint or expose a dedicated read-only public demo endpoint (or pre-configured `TokenScope.READ`
  viewer principal `DemoPeople.VIEWER` with `StudioRole.MEMBER` / read-only floor inspector role)
  strictly rate-limited per IP and hard-blocked (`403`) on all mutating verbs, file uploads, AI
  invoice reads, webhooks, and admin endpoints.
- Trade-off: Requires waking the Azure Container App from zero on cold visits, and visitors cannot
  test interactive mutations (`Approve` suggestion, `Load 3 pieces`, `Drop off a piece`).
- **Verdict:** Ship **Option A** first (and record an ADR `0027-interactive-browser-demo-sandbox.md`
  explaining why an isolated in-browser sandbox beats shared mutable demo state for an open SaaS).

---

## 3. Step-by-Step Implementation Plan (Wave 1: Zero-Signup Demo Sandbox)

1. **ADR first (`docs/adr/0027-interactive-browser-demo-sandbox.md`):**
   - Document Option A vs. shared mutable DB demo vs. read-only backend token, security boundaries
     (never active unless explicitly entered via `?demo=1` / landing CTA; never mixes tokens or
     TanStack Query cache entries with real MSAL sessions; clears query cache on enter/exit).
2. **Single source of truth for Demo Clay Co. fixtures (`packages/` or `web/src/demo/`):**
   - Extract the pure JSON fixture state and stateful in-memory route handlers from
     `e2e/scripts/demo-fixtures.mjs` into a shared TypeScript/ESM module consumed by both Playwright
     (`capture-screenshots.mjs`) and the lazy-loaded browser sandbox (`web/src/demo/demoTransport.ts`).
   - Support realistic in-tab stateful transitions for the key demo flows:
     - Dropping off a piece (`POST .../pieces`) & advancing/batch-moving piece stages
     - Loading a kiln (`POST .../kilns/{id}/loads`) respecting per-member caps
     - Approving or rejecting the 3 pending MCP assistant suggestions
     - Viewing and re-running the deterministic 3-reader Riverbend Clay Supply invoice comparison
     - `Reset demo` button restoring initial seed state and invalidating TanStack Query caches
3. **Auth & API client wiring (`web/src/`):**
   - Add `DemoModeProvider` around `MsalAuthProvider` (even if Entra env vars are absent in a local
     checkout, `?demo=1` works out of the box with zero cloud setup — huge bonus for interviewers
     cloning the repo locally!).
   - Configure the generated `@studiomanager/api-client` custom `fetch` wrapper when demo mode is
     active; guarantee `queryClient.clear()` runs whenever transitioning between demo and MSAL auth.
   - Update `web/src/routes/index.tsx` (both Classic A and Workbench B landing variants) with a
     prominent **`Explore Demo Clay Co.`** button beside **`Sign in`**, plus deep-link support for
     `https://studiomanager.glazecalcapp.com/?demo=1&ui=b`.
4. **Tests & Verification Gates:**
   - **Vitest (`web/src/test/`):**
     - Landing page renders `Explore Demo Clay Co.` in both `?ui=a` and `?ui=b`.
     - Clicking `Explore Demo Clay Co.` enters `Today` at Demo Clay Co. without calling MSAL, shows
       the sandbox banner, supports approving an MCP proposal and switching `Classic A` ↔ `Workbench
       B`, and `Exit / Sign in` clears the demo query cache cleanly.
     - Production bundle check: verify `demoTransport` is code-split into a separate lazy chunk.
   - **Playwright (`e2e/`):**
     - Smoke spec opening `/?demo=1&ui=b`, navigating `Today` → `Pieces` → `Supplies (Compare
       readers)` → `Assistant suggestions`, approving one suggestion, resetting demo state, and
       passing `axe` WCAG 2.2 AA checks.
   - Run full repo gate: `bash scripts/check.sh`.

---

## 4. Optional Wave 2 — High-Signal Senior/Staff Backend Receipts

If targeting Staff / Principal backend, platform, or applied-AI roles where interviewers probe
observability, quantitative LLM evals, and multi-replica scaling:

### 4.1 Local OpenTelemetry + Grafana LGTM Profile (`compose.yaml` + `docs/runbooks/observability.md`)
- Add an optional `observability` profile to `compose.yaml` (`grafana/otel-lgtm`) wired to the API's
  existing OpenTelemetry exporter.
- Emit custom spans/attributes for `tenant.studio_id` (hashed/UUID), Spring Modulith outbox
  dispatch, and invoice-reader provider latency, and capture 1–2 trace waterfall screenshots for the
  architecture docs.

### 4.2 Published Quantitative Invoice-Reader Eval Table (`docs/evals/invoice-readers.md`)
- Turn `scripts/eval-sources.sh` + the reader harness into a reproducible markdown benchmark table
  reporting field-level extraction accuracy (supplier, date, line totals, freight/tax reconciliation
  catch rate), p50/p95 latency, and cost per 1,000 pages across Claude, Google Document AI, and Azure
  Document Intelligence.

### 4.3 Multi-Replica `k6` Load & Contention Benchmark (`docs/benchmarks/load-test.md`)
- Run `.github/workflows/load-test.yml` / `k6` against 2+ API replicas with PostgreSQL 18 RLS,
  connection-pool sizing, and keyset pagination, recording p50/p95/p99 latency and throughput before
  and after tuning.
