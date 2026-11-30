# Plan 26 — Pottery Studio Workflow Research, Workbench B & Test Acceleration

## Goal

Synthesize day-to-day operational friction in community pottery studios, align the **Workbench B**
(`?ui=b`) productivity interface around fast floor execution with zero business-software jargon,
bridge the physical-to-digital shelf gap (printable firing slips, shelf-zone notes, instant `#piece`
lookup), and keep developer feedback loops fast across Web, Mobile, and API integration suites.

---

## 1. Community Pottery Studio Use-Case Research

Building on `docs/planning/01-market-survey.md`, `docs/planning/reports/Pottery studio manager role.md`,
and industry practitioner workflows across community access studios, coop kilns, and teaching studios,
five operational bottlenecks account for most staff interruptions:

### 1.1 Physical-to-Digital Shelf & Kiln Disconnect ("Mystery Pots")
- **What happens on the floor:** Makers scratch initials (`MM`, a spiral, or nothing at all) into wet
  clay. Iron-spotted stoneware or dark slip obscures marks after bisque; glaze drips cover marks
  after glaze firing. Paper slips get separated when greenware moves from drying racks to kiln carts.
- **What studios need:**
  1. **Printable firing slips / ware-board tags** at drop-off or during batch shelf triage showing
     `#Piece`, studio name, maker, maker's mark, clay body, measured size, quoted fee, and stage so
     a slip can tuck inside the pot until loading.
  2. **Prominent physical shelf notes (`Shelf B2`, `Rack 3 top`)** visible directly on Both Web and
     Mobile shelf cards without opening each pot's timeline.
  3. **Instant `#number` lookup** (`Ctrl+K` -> `#42` or `/` search) when a member walks up to the
     front desk asking *"Is my jar #42 out of the glaze kiln yet?"*

### 1.2 Cognitive Overload on Multi-Task Studio Screens
- **What happens on the floor:** Studio managers and volunteer monitors wear clay-dusted aprons and
  split attention between students, kilns, and walk-in clay sales. Long vertical pages that stack
  creation forms above lists (intake forms above the piece shelf, 6 accounting/consignment forms on
  one payables screen, or 6 glaze panels stacked vertically) force constant scrolling to reach the
  one task they came to perform.
- **What studios need:**
  - **Action-first, shelf-first views** with slide-over drawers (`Drop off a piece`, `Add item`,
    `New glaze`) and task-oriented tabs (*Inventory* vs. *Sell to member* vs. *Orders & invoices*;
    *Artists & statements* vs. *Consignment shelf* vs. *Batch payout* vs. *1099-NEC*; *Recipe &
    batch scale* vs. *Chemistry & UMF* vs. *Test tiles & mix log*).
  - **Plain-English guidance for first-timers** (contextual `(?)` help buttons deep-linked to a
    searchable `role="tree"` Help Guide, focusable hover hints, and a 5-step Setup & Tour Wizard)
    paired with **zero-chrome keyboard speed for veterans** (`Ctrl+K`, `N`, `/`, `?`, `G + letter`,
    batch piece checkboxes, `×1/×2/×5` clay counter chips, cone preset chips, and `100 g / 1 kg /
    5 kg / 10 kg` glaze batch chips).

### 1.3 Kiln Unload & Ready-Shelf Bottlenecks
- **What happens on the floor:** Ready shelves are the #1 space constraint in every studio. Techs
  unload 20–40 pots at once with a phone in one hand and need to record shelf locations (`Shelf B2`)
  while advancing pieces, then periodically sweep overdue pieces past the studio's hold window.
- **What studios need:**
  - Optional shelf/firing note input directly on Mobile `PieceDetail` stage transitions (matching
    Web) plus visible current-stage notes on both Mobile `PieceList` and Web `WorkbenchPieceShelf`.
  - One-click **Print slips** on selected shelf pieces so batches of greenware or unclaimed review
    tags can print cleanly on standard paper or label sheets via `@media print`.

### 1.4 Glaze Room Drift & Bucket Maintenance
- **What happens on the floor:** Dipping buckets evaporate or settle between classes; specific
  gravity (SG) drifts from 1.45 to 1.53+, causing crawling, pinholing, and wasted glaze firings.
- **What studios need:**
  - Quick dry-batch presets (`100 g test`, `1 kg`, `5 kg`, `10 kg bucket`) right beside the slurry
    SG water/decant calculator, plus separated UMF chemistry and bucket mix/SG logs.

### 1.5 Artist Consignment & Instructor Splits
- **What happens on the floor:** Many studios run a small front gallery shelf (60/40 or 70/30 artist
  split) and pay instructors a share of class revenue. Mixing artist statements, gallery POS, batch
  cheque runs, and annual 1099-NEC exports on a single 800-line scroll page obscures missing W-9s
  and items due back to artists.
- **What studios need:**
  - At-a-glance KPI cards (total owed, active payees, items on shelf, missing W-9 count) and
    dedicated tabs for *Payees & statements*, *Consignment shelf*, *Batch payment run*, and
    *1099-NEC*.

---

## 2. Shipped UX & Workflow Architecture

| Area | Classic A (`?ui=a`) | Workbench B (`?ui=b`) |
|---|---|---|
| **Switching & Telemetry** | Default baseline (`localStorage` `sm.ui.variant`) | Sticky header switcher (`Classic A` / `Workbench B`), `?ui=a\|b\|auto` 50/50 split, and `A/B Lab` session task metrics |
| **Navigation** | Flat horizontal wrap nav | Grouped icon sidebar (*Studio floor*, *Schedule & care*, *Operations & books*, collapsible *Studio setup*) |
| **Onboarding & Help** | Inline badge notes | 5-step interactive Owner Setup Wizard (3-step Member Tour), 6-branch / 22-article `role="tree"` Help Guide, contextual `(?)` buttons, and focusable `<HintTooltip>` badges |
| **Power-User Speed** | Standard mouse navigation | `Ctrl+K` Command & Piece `#` Lookup Bar, `N` drop-off chord, `/` search focus, `?` page help, `G + O/T/P/K/S/G/C/R/M` jump chords |
| **Pieces & Physical Tags** | Intake form stacked above table | Shelf-first cards with current-stage shelf note badge, batch multi-select stage moves, slide-over intake drawer, and `@media print` firing slips (single piece or batch selection) |
| **Glazes, Supplies & Books** | Stacked single-column cards | Tabbed workspaces with quick-preset chips (`×1/×2/×5` clay bags, `04/06/5/6/10` cones, `100 g / 1 kg / 5 kg / 10 kg` glaze batches) across every studio & admin route |

---

## 3. Bugs Found & Fixed Along the Way

1. **Settings firing-fee & hold-policy confirmation wipe (`web/src/routes/studios/$studioId/settings.tsx`):**
   `FeeForm` was keyed on `fees.data.version` and `HoldForm` on `policy.data.holdDays`. Saving
   updated the React Query cache, incremented `version` / changed `holdDays`, and immediately
   unmounted the form, wiping `save.isSuccess` (`"Saved as version X."` / `"Saved."`). Keyed both
   forms on `studio.id` instead and added regression coverage in `web/src/test/settings.test.tsx`.
2. **Duplicate React sibling keys on studio glazes (`web/src/routes/studios/$studioId/glazes/$glazeId.tsx`):**
   `<GlazePhotos key={g.id}>` and `<GlazeMixLog key={g.id}>` shared the same Fragment parent with
   identical keys, logging duplicate-key errors on every studio glaze render. Scoped keys to
   `batch-${g.id}`, `photos-${g.id}`, and `mixes-${g.id}`.
3. **Post-test React Query & MSW teardown DNS race (`web/src/test/renderApp.tsx`, `setup.ts`, `server.ts`):**
   `renderApp` left active `QueryClient` instances running across test teardown, causing background
   `/me/permissions` and `/roles/assignable` inner `fetch('http://api.test/...')` calls to hit real
   Node DNS (`ENOTFOUND api.test`) when `server.close()` ran. Tracked and cancelled all `QueryClient`
   instances in `afterEach` and guarded inner `fetch` calls in `server.ts`.
4. **Unhandled clipboard rejection (`web/src/routes/studios/$studioId/webhooks.tsx`):**
   Added a rejection handler to `navigator.clipboard.writeText(secret)` in `SecretCard`.
5. **Mobile piece timeline duplicate key risk & missing move note (`mobile/src/features/PieceDetail.tsx`, `PieceList.tsx`):**
   Added index disambiguation on timeline keys, added optional shelf/firing note input when moving
   pieces on mobile (`Note (optional)`), surfaced the active stage note badge on `PieceList` rows,
   and added regression assertions in `mobile/src/features/pieces.test.tsx`.

---

## 4. Test Harness Speed & Reliability Improvements

- **Web Vitest (`web/vite.config.ts`, `web/src/test/setup.ts`):**
  Moved the canvas-free `preparePhoto` mock into `setup.ts`, kept MSW listening cleanly across the
  worker lifecycle with full per-test state reset (`cleanupQueryClients`, `resetWakeState`,
  `localStorage`, URL history, and MSW handlers), enabled `isolate: false`, and enabled Vite's test
  dependency optimizer (`deps.optimizer.web`) for React, TanStack Router/Query, Testing Library, and
  MSW.
- **Linux CI JS runner (`scripts/wsl/web-linux-inner.sh`):**
  Collapsed two sequential `node:24` Docker container runs into one, cached Corepack (`COREPACK_HOME`),
  and preserved `node_modules` keyed by SHA-256 of `pnpm-lock.yaml` + workspace `package.json`
  manifests while purging all non-`node_modules` files before extracting the fresh `git archive`.
- **API & Testcontainers (`TestcontainersConfiguration.java`, `JobProfilesStartTests.java`, `api/build.gradle.kts`, `auth/build.gradle.kts`):**
  Replaced 12 separate PostgreSQL 18 + Azurite Docker container startups/shutdowns across cached
  Spring contexts (`@IntegrationTest`, `TelemetryTests`, `RateLimitApiTests`, `StreamTests`, 7
  `@ApplicationModuleTest` slices, and `JobProfilesStartTests`) with a single JVM-wide
  `postgres:18-alpine` container (`max_connections=300`, `fsync=off`, `synchronous_commit=off`,
  `full_page_writes=off`) + single Azurite container, compact Hikari pools (`maximum-pool-size=4`,
  `minimum-idle=1`), and per-context `CREATE DATABASE ctx_<uuid>` isolation, plus
  `--enable-native-access=ALL-UNNAMED` for JDK 25 cleanly silencing Netty warnings.

### Measured Impact
- **Web Vitest (`web`):** Cut from ~41.8 s (29 isolated worker spawns) down to ~16–25 s (~40–60% faster)
  with 0 duplicate-key warnings and 0 post-teardown `ENOTFOUND api.test` errors.
- **Full Linux JS CI (`scripts/web-linux.sh`):** Single-container execution with lockfile-keyed
  `node_modules` and cached Corepack completes `openapi-ts` + 5 `typecheck` + 5 `eslint` + 3 Vitest
  suites + Mobile Jest + `vite build` + Android `expo export` in ~2m44s (warm container overhead <2 s
  vs. ~18 s previously).
- **API + Auth + Testcontainers (`scripts/integration.sh`):** Eliminated 22 redundant Docker
  container startups/shutdowns, cutting context-shutdown time from ~25 s to 220 ms and `:test`
  execution from ~7m40s to ~6m15s (and ~12 s on Gradle build-cache hits).
