# 27. Interactive browser demo sandbox

- **Status:** accepted
- **Date:** 2026-12-10
- **Extends:** [ADR 4](0004-openapi-first-contract.md), [ADR 7](0007-identity-with-entra-external-id.md),
  [ADR 8](0008-jvm-aot-cache-for-cold-starts.md), [ADR 24](0024-platform-admin-and-live-settings.md)

## Context

The live deployment (`studiomanager.glazecalcapp.com`) requires a Microsoft Entra External ID
sign-in before routing past `/` ([ADR 7](0007-identity-with-entra-external-id.md)), and a newly
registered account begins with zero studio memberships. Meanwhile, the Azure Container App hosting
the API scales to zero when idle ([ADR 8](0008-jvm-aot-cache-for-cold-starts.md)), and the platform
admin's seeded **Demo Clay Co.** (`DemoStudio.java`) is owned by internal `urn:studiomanager:demo`
accounts plus the administrator who triggered the reset.

Prospective studio managers, pilot participants, and technical reviewers visiting the public site or
running a fresh local checkout without Entra tenant credentials need a one-click way to explore
**Demo Clay Co.**—including **Classic A** vs. **Workbench B**, batch shelf moves, kiln loading,
side-by-side invoice reader comparison, and MCP assistant proposal approval—without:

1. Forcing third-party OAuth registration before seeing the product.
2. Exposing a shared mutable database studio where concurrent anonymous visitors overwrite or
   vandalize each other's state.
3. Allowing anonymous traffic or bots to trigger paid Claude / Google Document AI / Azure Document
   Intelligence calls, exhaust rate-limit buckets, or hold the Container App awake.

### Options considered

1. **Lazy-loaded in-browser interactive sandbox (`?demo=1`)** — **chosen.** Dynamically import a
   code-split demo runtime behind the existing `Auth` context seam (`web/src/auth/auth.ts`) and
   `@studiomanager/api-client`'s `fetch` hook, backed by a per-tab mutable clone of an
   OpenAPI-typechecked **Demo Clay Co.** dataset.
2. **Shared mutable backend demo session.** Rejected for unauthenticated traffic: visitors collide
   on shared rows, arbitrary unauthenticated text lands in Postgres, and bots can keep the Container
   App scaled up.
3. **Read-only public guest token (`TokenScope.READ` viewer principal).** Preserves live Postgres
   row-level security round-trips, but still incurs Container App cold-start latency on the first
   click and turns every mutating workflow (`Drop off a piece`, batch shelf moves, `Load 3 pieces`,
   `Approve` MCP suggestion) into a `403`. Left open as an optional future complement rather than
   the primary entry path.

## Decision

1. **Landing and deep-link entry (`?demo=1`):**
   - The landing page (`web/src/routes/index.tsx`) offers **`Explore Demo Clay Co.`** alongside
     **`Sign in`** in both **Classic A** and **Workbench B**, and any deep link carrying `?demo=1`
     (such as `/?demo=1&ui=b` or `/studios/{demoStudioId}/today?demo=1`) enters the sandbox
     immediately and persists the flag in `sessionStorage` (`sm.demo = '1'`) for the lifetime of
     that browser tab.
   - Local checkouts with no `VITE_ENTRA_*` configuration (`AuthNotConfigured`) can still enter
     `?demo=1` or click **`Explore Demo Clay Co.`** with zero cloud setup.

2. **Zero main-bundle overhead via dynamic `import()`:**
   - Fixture data and the stateful in-memory HTTP transport (`web/src/demo/demoRuntime.ts`) load
     only when demo mode is entered, keeping Vite/Rolldown's authenticated application chunk free of
     fixture payloads.

3. **Strict session, transport, and cache isolation:**
   - Entering demo mode clears the TanStack `QueryClient`, resets any in-flight `wakeApi` state so
     scaled-to-zero Container Apps are neither woken nor shown as waking, reconfigures
     `@studiomanager/api-client` with the in-memory `demoFetch` transport (refusing network egress
     for `/api/v1/**`), and supplies a `DemoAuth` context (`Mara Lindqvist`, owner of **Demo Clay
     Co.**).
   - Exiting demo mode (`Sign out` or **`Sign in to a real studio`** in the sandbox banner) clears
     `sessionStorage['sm.demo']`, clears the `QueryClient`, restores `globalThis.fetch` and the MSAL
     token provider on `@studiomanager/api-client`, and never reads or writes MSAL account storage.

4. **Single OpenAPI-typed source of truth:**
   - Every fixture and stateful transition in `web/src/demo/` is typed against the generated
     `@studiomanager/api-client` OpenAPI types so contract drift fails `tsc -b` in CI
     ([ADR 4](0004-openapi-first-contract.md)).
   - Playwright's deterministic screenshot generator (`e2e/scripts/capture-screenshots.mjs --demo`)
     drives the web app's built-in `?demo=1` sandbox directly rather than maintaining a second copy
     of Demo Clay Co. fixtures.

5. **Persistent disclosure and one-click reset:**
   - Every sandbox view renders a slim top banner clarifying that changes stay in the current
     browser tab, with **`Reset demo`** (restoring initial seed state and invalidating active
     queries) and **`Sign in to a real studio`** actions.

## Consequences

- Cold visitors open **Demo Clay Co.** in under 100 ms even when the Azure Container App is scaled
  to zero, with `$0` API, database, or OCR spend.
- Visitors can exercise full stateful workflows—piece intake, batch shelf moves, printable firing
  slips, per-member capped kiln loads, counter clay sales, three-reader invoice comparison, and MCP
  suggestion approvals—without affecting other visitors.
- Authenticated Entra External ID / GitHub sign-in, token acquisition, and row-level security
  behavior on the real API are untouched.
- Because the sandbox executes in-memory TypeScript logic rather than the Java 25 / PostgreSQL 18
  backend, backend rules remain covered by the Testcontainers, jqwik, and live smoke suites rather
  than by sandbox UI interactions.

## In an interview

"A public portfolio or SaaS demo has three competing constraints: sub-second time-to-first-click
when containers scale to zero, real mutating interactivity so visitors can actually load kilns and
approve MCP proposals, and zero anonymous LLM spend or cross-user vandalism. Because we kept MSAL
behind a narrow `Auth` context and generated our TypeScript SDK from OpenAPI, we added a
code-split `?demo=1` runtime that swaps in an OpenAPI-typechecked, per-tab stateful transport,
flushes the TanStack Query cache across auth boundaries, and powers our Playwright visual-regression
screenshots from the same seed."
