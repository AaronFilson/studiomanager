# studiomanager

[![CI](https://github.com/AaronFilson/studiomanager/actions/workflows/ci.yml/badge.svg)](https://github.com/AaronFilson/studiomanager/actions/workflows/ci.yml)
[![CodeQL](https://github.com/AaronFilson/studiomanager/actions/workflows/codeql.yml/badge.svg)](https://github.com/AaronFilson/studiomanager/actions/workflows/codeql.yml)
[![Deploy dev](https://github.com/AaronFilson/studiomanager/actions/workflows/deploy-dev.yml/badge.svg)](https://github.com/AaronFilson/studiomanager/actions/workflows/deploy-dev.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Studiomanager runs a community pottery studio. It tracks pieces from greenware to pickup, loads
kilns, charges firing fees, keeps the books, and watches supplies and equipment. It is built to
help a studio manager, or to stand in for one: an AI assistant can read the studio's data and
propose changes over MCP, and staff approve them. The backend is a Spring Boot modular monolith
on Java 25 and PostgreSQL. The clients are a React web app and an Expo mobile app.

**Live:** [studiomanager.glazecalcapp.com](https://studiomanager.glazecalcapp.com)
([try Demo Clay Co. with no sign-up](https://studiomanager.glazecalcapp.com/?demo=1&ui=b) ·
[architecture case study](https://aaronfilson.github.io/case-studies/studiomanager-architecture.html)) — a dev
environment runs on Azure (West US), deployed by CI on every merge to `main`. No studio uses it yet.
The [first-deploy runbook](docs/runbooks/first-deploy.md) takes an empty Azure subscription to a
running environment. Recent plans cover [glaze chemistry & Glazecalc](docs/planning/14-glaze-book-plan.md),
[MCP OAuth 2.1](docs/planning/17-mcp-and-api-tokens-plan.md),
[reading real invoices](docs/planning/24-invoice-reading-upgrade-plan.md),
[mobile parity](docs/planning/25-mobile-parity-plan.md), and
[public demo, OpenTelemetry & benchmarks](docs/planning/27-public-demo-and-portfolio-signals-plan.md).

## Feature tour

- **Today.** One page with what's in the kilns, who's on duty, and what needs doing.
- **Pieces.** Each piece moves from greenware through bisque and glaze to pickup, with photos and
  a hold period for unclaimed work.
- **Kilns.** Queues with per-member caps, kiln loads, firing log with controller CSV curve import,
  and one "ready" notice per batch.
- **Money.** A double-entry ledger: member balances, stored value, firing fees, tax by date,
  consignment sales, payables to artists and instructors, and a journal export.
- **Supplies.** Clay and supplies with par levels, last purchase price from confirmed invoices,
  purchase requests, and sales to members.
- **Schedule.** Duties, expiring certifications, a bookable calendar and rosters with credited
  hours.
- **Maintenance.** Recurring tasks for kilns, equipment and the building, counted in days or
  firings, with reminders and problem reports from a phone.
- **Glaze book.** The studio's glaze recipes, offline UMF chemistry & cone-band limit checks,
  slurry SG helper, studio bucket mix/SG logs, test-tile photos, and Glazecalc import/sync.
- **Imports.** Members and consignment items from a CSV file.
- **Invoices.** Upload a supplier invoice and a reader pulls out the lines for review. Three
  readers are available: Claude (with the studio's own key), Google Document AI and Azure Document
  Intelligence. "Compare readers" shows their answers side by side.
- **Assistant.** Personal API tokens (and optional OAuth 2.1 with RFC 9728/7591/8707 metadata) let
  an assistant connect over MCP. It reads freely, but changes arrive as suggestions that staff
  approve or reject.
- **Webhooks and events.** Signed outbound webhooks to a studio's own tools, and an optional Kafka
  event stream.
- **Platform admin.** Which studios may use the platform-paid invoice readers, with monthly page
  caps, and per-studio API call limits with temporary boosts.
- **Demo studio.** "Demo Clay Co.", seeded with members, kilns, pieces and more—playable in one
  click in an isolated browser sandbox with no account required
  ([ADR 27](docs/adr/0027-interactive-browser-demo-sandbox.md)).
- **Dual UI & A/B Lab.** Switch live between **Classic A** (`?ui=a`, calm single-column forms) and
  **Workbench B** (`?ui=b`, high-density floor sidebar, batch shelf moves, printable firing slips,
  slide-over drawers, and `Ctrl+K` / `G`-chord shortcuts), with a zero-tracker `localStorage`
  **A/B Lab** (`?ui=auto`).

## Architecture

```mermaid
flowchart LR
  subgraph Clients
    web["Web<br/>React 19, Vite, TanStack"]
    mobile["Mobile<br/>Expo / React Native"]
    assistant["AI assistant<br/>(MCP client)"]
  end

  subgraph Identity
    entra["Microsoft Entra<br/>External ID"]
    bridge["Auth & MCP OAuth bridge<br/>(auth/, optional)"]
  end

  subgraph API["API: Spring Boot 4.2, Java 25, Spring Modulith (Azure Container Apps)"]
    direction TB
    rest["REST, generated from OpenAPI"]
    mcp["MCP endpoint<br/>API tokens & OAuth 2.1"]
    modules["Modules: studio, access, piece, kiln, schedule,<br/>ledger, supplies, maintenance, glaze, invoice,<br/>proposal, notify, webhook, apitoken, admin, demo"]
    outbox["Event publication registry<br/>(transactional outbox)"]
    rest --> modules
    mcp --> modules
    modules --> outbox
  end

  pg[("PostgreSQL 18<br/>row-level security<br/>+ Hibernate @TenantId")]
  blob[("Azure Blob Storage<br/>photos, invoices")]
  kafka[["Kafka<br/>(off by default)"]]

  subgraph External["External services"]
    acs["Azure Communication<br/>Services email"]
    hooks["Studio webhooks"]
    claude["Claude API"]
    gdai["Google Document AI"]
    adi["Azure Document<br/>Intelligence"]
    appi["Application Insights<br/>(or local Grafana LGTM)"]
  end

  web --> rest
  mobile --> rest
  assistant --> mcp
  web -. sign in .-> entra
  mobile -. sign in .-> entra
  assistant -. "OAuth 2.1" .-> bridge
  entra -. GitHub .-> bridge
  web -. upload / read by signed URL .-> blob
  modules --> pg
  outbox --> pg
  modules --> blob
  outbox --> acs
  outbox --> hooks
  outbox --> kafka
  modules --> claude
  modules --> gdai
  modules --> adi
  API -. OpenTelemetry .-> appi

  subgraph Deploy["Deploy path"]
    gha["GitHub Actions"]
    ghcr["GHCR images"]
    tf["Terraform"]
    gha --> ghcr
    gha -- OIDC, no secrets --> tf
  end
  tf --> API
  ghcr --> API
  gha -- migration job, then rollout --> API
  gha -- Static Web Apps --> web
```

### In more detail

- **One deployable, many modules.** Spring Modulith verifies the module boundaries in a test
  ([ADR 2](docs/adr/0002-modular-monolith.md)). That test also writes Modulith's generated module
  diagrams (PlantUML) to `api/build/spring-modulith-docs/`.
- **Tenant isolation in two layers.** PostgreSQL row-level security sits under every
  studio-owned table. The tenant is bound per transaction from a Java 25 `ScopedValue`, and the
  app refuses to start if its database login could bypass RLS
  ([ADR 3](docs/adr/0003-tenant-isolation-with-row-level-security.md)). On the write side,
  Hibernate's `@TenantId` fills in and filters the studio too
  ([ADR 21](docs/adr/0021-hibernate-with-tenant-id-for-the-write-side.md);
  [2-replica `k6` RLS benchmark](docs/benchmarks/load-test.md)).
- **OpenAPI first.** The server interfaces and the TypeScript client are generated from
  [`studiomanager.yaml`](api/src/main/openapi/studiomanager.yaml). Drift fails the build
  ([ADR 4](docs/adr/0004-openapi-first-contract.md)).
- **Money is double-entry,** and the database refuses unbalanced entries
  ([ADR 9](docs/adr/0009-double-entry-ledger.md)).
- **Outbox for side effects.** Email, webhooks and the Kafka stream go through Spring Modulith's
  event publication registry, so nothing is sent for work that rolled back and nothing is lost
  when a send fails ([ADR 11](docs/adr/0011-transactional-outbox-for-email.md),
  [14](docs/adr/0014-outbound-webhooks.md), [15](docs/adr/0015-event-streaming-to-kafka.md);
  AsyncAPI 3.0 contract in [`studio-events.yaml`](docs/asyncapi/studio-events.yaml)).
- **MCP with propose and approve.** The MCP endpoint runs on the official MCP Java SDK
  ([ADR 22](docs/adr/0022-mcp-on-the-official-sdk.md)). Assistants sign in with personal API
  tokens ([ADR 19](docs/adr/0019-personal-api-tokens.md)) or audience-bound MCP OAuth 2.1 tokens
  ([ADR 26](docs/adr/0026-mcp-oauth.md)). Each caller sees only the tools their live studio
  permissions and scopes allow, and proposed changes wait as pending actions until a person
  approves.
- **Invoice readers** sit behind one interface: Claude on the studio's own key, and the
  platform's Azure Document Intelligence and Google Document AI, which the admin turns on per
  studio under page caps. Google is reached keylessly from Azure by workload identity federation
  once its project is applied ([runbook](docs/runbooks/google-document-ai.md)). "Compare readers"
  runs one invoice through all three and says why any of them didn't run
  ([ADR 18](docs/adr/0018-invoice-readers.md), [24](docs/adr/0024-platform-admin-and-live-settings.md),
  [plan 24](docs/planning/24-invoice-reading-upgrade-plan.md),
  [eval corpus](docs/evals/invoice-readers.md)).
- **Identity** comes from Microsoft Entra External ID; the API is a plain OAuth resource server
  ([ADR 7](docs/adr/0007-identity-with-entra-external-id.md)). A small Spring Authorization Server
  bridge adds GitHub sign-in ([ADR 20](docs/adr/0020-github-sign-in-bridge.md)) and MCP OAuth 2.1
  ([ADR 26](docs/adr/0026-mcp-oauth.md)).
- **No passwords or service keys.** The API reaches Postgres through its managed identity, and
  studios' own AI keys are stored encrypted under a key Terraform generates. Migrations run
  as a separate job under a separate identity
  ([ADR 5](docs/adr/0005-passwordless-database-and-migration-job.md)). GitHub Actions signs in to
  Azure through OIDC federation and applies Terraform
  ([ADR 6](docs/adr/0006-terraform-and-keyless-ci.md)).
- **Azure Container Apps** run the API and scale to zero. A JVM AOT cache trained in the image
  build shortens cold starts ([ADR 8](docs/adr/0008-jvm-aot-cache-for-cold-starts.md)).

## Engineering practices

- **Error Prone** runs on every compile of the main code with its default checks, and
  **NullAway** runs through it in JSpecify mode. Every javac lint and Error Prone warning fails the
  build (`-Werror`). Test code is compiled without Error Prone.
- **Spotless** with google-java-format; the Gradle build checks it.
- **Testcontainers integration tests** against real PostgreSQL and Kafka, **jqwik** property-based
  tests with shrinking (ledger journal invariants, firing fees, glaze batch math), and
  **Playwright** end-to-end smoke and webhook specs.
- **CodeQL** on pushes, pull requests and weekly; **Dependabot** for updates; STRIDE
  [threat model](docs/security/threat-model.md) and [security policy](SECURITY.md).
- **Terraform** is checked in CI (fmt, validate, `terraform test`, TFLint) and planned on PRs.
- **ADRs** record each decision ([28 ADRs](docs/adr)).
- **OpenTelemetry observability:** OTLP export locally to Grafana LGTM
  (`docker compose --profile observability up -d`,
  [runbook & Tempo trace waterfalls](docs/runbooks/observability.md)) and Application Insights in
  Azure ([ADR 13](docs/adr/0013-opentelemetry-to-application-insights.md)), propagating
  `tenant.studio_id` across virtual-thread transactional outbox and invoice-reader spans.
- **Invoice eval corpus & multi-replica benchmarks:** a CI-gated
  [invoice-reader evaluation corpus](docs/evals/invoice-readers.md) of 31 documents with
  hand-checked answer keys (`13 dev` / `18 test`). CI runs fixture answers in each reader's format
  through the production mapper, checks and scorer, and pins what the checks say about every
  document. No live reader has been scored on it yet, so there is no accuracy, latency or cost
  figure to quote ([plan 28](docs/planning/28-prove-then-pilot-plan.md)). Also a reproducible
  2-replica `k6` + PostgreSQL 18 RLS
  [load and contention benchmark](docs/benchmarks/load-test.md) (`48` concurrent VUs across 4
  studios: `+51.0%` throughput and `-60.6%` RLS read `p95` to `423.7 ms` after HikariCP & `Capped`
  `LIMIT N+1` tuning, `50/50` replica balance, `0` `5xx` errors).
- **Web and mobile:** CI type-checks, lints, tests and builds them, and fails if the generated
  client is out of date. The web tests use Vitest, Testing Library and MSW.

## Repository layout

| Path | What |
|---|---|
| [`api/`](api) | Spring Boot 4.2 on Java 25: Spring Modulith, PostgreSQL 18, Flyway, Hibernate |
| [`auth/`](auth) | GitHub OIDC sign-in bridge and MCP OAuth 2.1 authorization server |
| [`packages/api-client/`](packages/api-client) | Generated TypeScript client, permission helpers, and TanStack Query options |
| [`packages/glaze-chemistry/`](packages/glaze-chemistry) | Shared offline UMF, cone-band limits, and slurry SG calculator |
| [`web/`](web) | React 19, Vite, TanStack Router and Query, MSAL |
| [`mobile/`](mobile) | Expo and React Native |
| [`infra/`](infra) | Terraform for Azure (and the Google Document AI project) |
| [`.github/workflows/`](.github/workflows) | CI, CodeQL, and deploy on merge |
| [`docs/`](docs) | ADRs, plans, runbooks and the pilot kit |

## Running locally

You need JDK 25, Node 24, and Docker for the database and the integration tests. In this repo,
builds and tests run through the scripts in [`scripts/`](scripts), from the repo root:

```sh
bash scripts/check.sh                  # everything: API, generated client, packages, web, mobile
bash scripts/api.sh                    # API build and tests
bash scripts/api.sh bootRun            # any Gradle task, e.g. run the API on :8080
bash scripts/js.sh -r run test         # API client, glaze chemistry, web and mobile tests
bash scripts/integration.sh test       # API with Docker integration tests, inside WSL
bash scripts/web-linux.sh              # the CI JS job (packages, web, mobile) in a node:24 container
bash scripts/sync-generated.sh         # regenerate OpenAPI client, routeTree and mobile assets in WSL Docker
bash scripts/eval-sources.sh --list    # list or sparse-clone public invoice eval datasets
bash scripts/invoice-eval-report.sh    # regenerate docs/evals/invoice-readers.md from committed recordings
bash scripts/benchmark-multi-replica.sh # run 2-replica k6 + PostgreSQL 18 RLS benchmark in Docker
```

The scripts find a JDK 25 and run the pinned pnpm. `docker compose up -d` starts PostgreSQL 18
with the app's database roles and Azurite (`docker compose --profile observability up -d` adds
Grafana, Tempo, Prometheus and Loki on `:3000`). Signing in needs an Entra External ID tenant and two app
registrations; steps 1 to 4 of the [first-deploy runbook](docs/runbooks/first-deploy.md) set them
up, and the free tier is enough. Copy `web/.env.example` to `web/.env.local` for the web app.

After changing the API contract, regenerate the client with
`bash scripts/js.sh --filter @studiomanager/api-client run generate` and commit the result.

## Screenshots

A community pottery studio has two very different kinds of days at the screen: a casual member
checking whether a mug is out of the glaze kiln, and a kiln tech or studio manager moving dozens of
pots across shelves, selling bags of clay at the counter, and reconciling supplier invoices. Rather
than forcing occasional members through a dense back-office console—or slowing floor staff down with
one-at-a-time forms—the web app ships **two full interfaces over the exact same routes, permissions,
and live TanStack Query cache**:

- **Classic A (`?ui=a`)** — calm, narrow single-column pages where forms sit in plain sight and
  nothing hides behind drawers, tabs, or hotkeys. Zero learning curve for members or a volunteer
  covering one shift.
- **Workbench B (`?ui=b`)** — a wide studio-floor cockpit: persistent icon sidebar, clickable KPI
  strips and one-click triage pills, shelf-first piece cards with multi-select batch moves and
  black-and-white `@media print` ware-board firing slips, slide-over drawers (`N` to drop off
  greenware without leaving the shelf), quick cone and glaze-bucket preset chips, a counter clay POS
  tab, `G`-chord navigation (`G T`, `G P`, `G K`), a `Ctrl+K` command and `#piece` jump bar, a
  layer-aware `?` reference guide (`Escape` closes help without losing unsaved drawer input), and a
  role-aware setup wizard.
- **Built-in, zero-tracker A/B Lab (`?ui=auto`)** — flip between **Classic A** and **Workbench B**
  mid-task in the header without losing your place. Sharing a `?ui=auto` link deals newcomers a
  sticky 50/50 split, and the **A/B Lab** popover counts views, completed tasks, and switches purely
  in `localStorage`—no third-party analytics SDKs—so [pilot studios](docs/pilot) can judge floor
  ergonomics from real task counts instead of guesswork.

![UI A/B Testing Lab popover open over Workbench B at Demo Clay Co.](docs/screenshots/ab-lab.png)

### Classic A vs. Workbench B side by side

Click any screenshot to inspect the full `1440×900` view. See
[docs/screenshots](docs/screenshots/README.md) to regenerate all 13 UI screenshots deterministically
with Playwright (`--demo` or against a live deployment), plus 2 OpenTelemetry Grafana Tempo trace
waterfalls.

#### 1. Studio Today (`/studios/{id}/today`)
Linear handover bullet list in **Classic A** vs. clickable floor KPI cards, direct triage action
pills (`Inspect kiln →`, `Maintenance →`, `Review shelf →`, `Triage →`), and persistent floor
navigation in **Workbench B**.

| Classic A (`?ui=a`) | Workbench B (`?ui=b`) |
|---|---|
| ![Today at Demo Clay Co. — Classic A](docs/screenshots/today-a.png) | ![Today at Demo Clay Co. — Workbench B](docs/screenshots/today-b.png) |

#### 2. Pieces & Shelf Management (`/studios/{id}/pieces`)
**Classic A** places the greenware intake form inline at the top of the page above a table;
**Workbench B** tucks intake into an `N`-hotkey slide-over drawer so the piece shelf, pottery
thumbnails, shelf tags (`Shelf B2`), stage pills, `/` instant search, and multi-select batch bar
(`Print 2 slips`, `Move 2 to Picked up →`) own the screen.

| Classic A (`?ui=a`) | Workbench B (`?ui=b`) |
|---|---|
| ![Pieces — Classic A](docs/screenshots/pieces-a.png) | ![Pieces — Workbench B](docs/screenshots/pieces-b.png) |

#### 3. Kiln Loading & Per-Member Queue Caps (`/studios/{id}/kilns/{kilnId}`)
**Classic A** stacks kiln facts, the waiting queue, CSV log import, and firing history on one page;
**Workbench B** organizes the kiln into focused tabs (`Load kiln`, `Firing log`,
`Import controller CSV`, `Service status`) with a live service pill, one-tap `Cone 06` / `Cone 04`
chips, and longest-waiting queue fill that greys out pieces over the per-member load cap.

| Classic A (`?ui=a`) | Workbench B (`?ui=b`) |
|---|---|
| ![Kiln load — Classic A](docs/screenshots/kiln-load-a.png) | ![Kiln load — Workbench B](docs/screenshots/kiln-load-b.png) |

#### 4. Supplier Invoice Review & Compare Readers (`/studios/{id}/supplies`)
Side-by-side evaluation of **Claude**, **Google Document AI**, and **Azure Document Intelligence**
on the same clay supplier invoice—comparing extracted totals, catching a missing pallet-freight line
automatically, and reporting latency, page count, and USD cost—inline in **Classic A** vs. under the
badged `Orders & invoices` workflow tab in **Workbench B**.

| Classic A (`?ui=a`) | Workbench B (`?ui=b`) |
|---|---|
| ![Invoice review, comparing readers — Classic A](docs/screenshots/invoice-compare-readers-a.png) | ![Invoice review, comparing readers — Workbench B](docs/screenshots/invoice-compare-readers-b.png) |

#### 5. Platform Admin: Rate Limits & Demo Boosts (`/admin`)
Stacked service administration in **Classic A** vs. a 5-tab platform console (`Limits & boosts`,
`API & MCP usage`, `Demo studio`, `Invoice readers`, `History`) in **Workbench B**, showing per-user
MCP and API token buckets alongside an active 30-minute unlimited demo boost easing back to normal.

| Classic A (`?ui=a`) | Workbench B (`?ui=b`) |
|---|---|
| ![Admin: call limits and demo boost — Classic A](docs/screenshots/admin-limits-a.png) | ![Admin: call limits and demo boost — Workbench B](docs/screenshots/admin-limits-b.png) |

#### 6. AI Assistant Suggestions over MCP (`/studios/{id}/suggestions`)
Human-in-the-loop MCP proposals—a par-level glaze material reorder, a follow-up maintenance schedule
for a grinding wheel pedal, and a shelf pickup notice—with token attribution and `Approve` /
`Reject` controls in **Classic A** vs. **Workbench B** (`3 waiting` status badge and contextual `?`
help).

| Classic A (`?ui=a`) | Workbench B (`?ui=b`) |
|---|---|
| ![Assistant suggestions — Classic A](docs/screenshots/assistant-suggestions-a.png) | ![Assistant suggestions — Workbench B](docs/screenshots/assistant-suggestions-b.png) |

### OpenTelemetry Trace Waterfalls (Grafana Tempo)

Captured via the local `observability` Docker Compose profile (`grafana/otel-lgtm` +
`SPRING_PROFILES_ACTIVE=observability`; see [observability.md](docs/runbooks/observability.md)).
Left: `POST /api/v1/studios/{studioId}/notices` propagating `tenant.studio_id` across a virtual
thread into `outbox.dispatch` (`NotificationCreated`). Right:
`POST /api/v1/studios/{studioId}/invoices/{invoiceId}/complete` handing off to `SystemActor.INVOICE_READER`
(`tenant.principal_kind="SYSTEM"`) and `invoice.reader.read` (`CLAUDE` / `claude-opus-5-5`) with
zero HikariCP database connection held during the 2.06 s LLM call.

| Transactional Outbox Dispatch (`outbox.dispatch`) | Zero-Connection LLM Invoice Read (`invoice.reader.read`) |
|---|---|
| ![Grafana Tempo waterfall — studio notice to async outbox.dispatch](docs/screenshots/otel-outbox-waterfall.png) | ![Grafana Tempo waterfall — async InvoiceReadingJob and invoice.reader.read](docs/screenshots/otel-invoice-waterfall.png) |

## Further reading

- [Architecture case study](https://aaronfilson.github.io/case-studies/studiomanager-architecture.html)
- [28 architecture decision records](docs/adr)
- [Invoice-reader evaluation corpus and checks](docs/evals/invoice-readers.md)
- [Multi-replica `k6` load & PostgreSQL 18 RLS benchmark](docs/benchmarks/load-test.md)
- [Local OpenTelemetry & Grafana LGTM runbook](docs/runbooks/observability.md)
- [Plans and research](docs/planning), including the
  [invoice reading plan](docs/planning/24-invoice-reading-upgrade-plan.md) and
  [mobile parity plan](docs/planning/25-mobile-parity-plan.md)
- [Runbooks](docs/runbooks)

## License

[MIT](LICENSE)

## Related pottery projects

Part of an open-source ceramics toolset built alongside [Updraft Pottery Studio](https://updraftpotterystudio.com) by Aaron Filson:

- **Studio & Pots:** [Updraft Pottery Studio](https://updraftpotterystudio.com) ([repo](https://github.com/AaronFilson/updraftwebsite)): live ceramics storefront in Tacoma, WA with static gallery pages and stock-aware Square checkout
- **Glaze & Clay Chemistry:**
  - [Glazecalc](https://glazecalcapp.com) ([repo](https://github.com/AaronFilson/glazecalc)): free web glaze chemistry calculator (UMF, limits, swaps, firing logs, 105 languages, MCP)
  - [`glazecalc-core`](https://github.com/AaronFilson/glazecalc-core): pure, stateless glaze and clay-body chemistry library powering Glazecalc and Glaze Vault
  - [`glazecalc-catalog`](https://github.com/AaronFilson/glazecalc-catalog): verified oxide, Orton/SK cone, limit formula, density, expansion, and material tables
  - [`glaze-vault`](https://github.com/AaronFilson/glaze-vault): encrypted offline desktop and mobile recipe vault built on Glazecalc's chemistry engine
  - [DCI Tailor](https://dci-tailor.glazecalcapp.com) ([repo](https://github.com/AaronFilson/detective-ceramic-ingredient-tailor)): field evaluation, OGC/WFS geology, EPA/USGS hazard screening, empirical studio testing, and lab-handoff guide for wild clays, rocks, and wood ash
- **Kiln Engineering:**
  - [`kilndesigner`](https://github.com/AaronFilson/kilndesigner): first-principles masonry statics, transient heat & combustion, 2D SVG blueprints, BOMs, and printable build plans
  - [`kilnscrub`](https://github.com/AaronFilson/kilnscrub): exhaust scrubber designer, CAD/BOM build-packet exporter, and controller for wood, gas, soda, and salt kilns
