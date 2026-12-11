# Screenshots

Deterministic `1440×900` light-mode screenshots of **Demo Clay Co.**, captured across both built-in UI variants — **Classic A** (`?ui=a`) and **Workbench B** (`?ui=b`) — plus the header **UI A/B Testing Lab** popover.

| Files | Screen | Route | Classic A (`-a.png`) vs. Workbench B (`-b.png`) |
|---|---|---|---|
| `ab-lab.png` | UI A/B Testing Lab | `/studios/{id}/today?ui=b` | Header switcher (`Classic A` / `Workbench B`) and live local session telemetry popover (`?ui=a`, `?ui=b`, `?ui=auto`) |
| `today-a.png`, `today-b.png` | Studio today | `/studios/{id}/today` | Linear handover bullet list vs. clickable KPI cards, triage action pills, and persistent floor sidebar |
| `pieces-a.png`, `pieces-b.png` | Pieces | `/studios/{id}/pieces` | Inline single-column intake form above a table vs. shelf-first cards with photos, stage pills, `/` search, `N` intake drawer, and batch move / printable firing slips |
| `kiln-load-a.png`, `kiln-load-b.png` | Kiln load | `/studios/{id}/kilns/{kilnId}` | Stacked facts, queue, CSV log import, and firing history vs. tabbed kiln workspace with one-tap `Cone 06` / `Cone 04` chips and live service status pill |
| `invoice-compare-readers-a.png`, `invoice-compare-readers-b.png` | Invoice review & Compare readers | `/studios/{id}/supplies` | Side-by-side Claude, Google Document AI, and Azure Document Intelligence comparison (fields, discrepancies, latency, pages, USD cost) in single-page view vs. dedicated `Orders & invoices` workflow tab |
| `admin-limits-a.png`, `admin-limits-b.png` | Platform admin | `/admin` | Stacked service console vs. 5-tab platform console (`Limits & boosts`, `API & MCP usage`, `Demo studio`, `Invoice readers`, `History`) with an active demo rate-limit boost |
| `assistant-suggestions-a.png`, `assistant-suggestions-b.png` | Assistant suggestions | `/studios/{id}/suggestions` | Pending MCP proposals (par-level reorder, equipment maintenance schedule, studio notice) awaiting staff approval in Classic vs. Workbench layout |
| `otel-outbox-waterfall.png` | OpenTelemetry outbox waterfall | Grafana Explore → Tempo | `POST /api/v1/studios/{studioId}/notices` propagating `tenant.studio_id` into async virtual-thread `outbox.dispatch` (`NotificationCreated`) |
| `otel-invoice-waterfall.png` | OpenTelemetry invoice-reader waterfall | Grafana Explore → Tempo | `POST /api/v1/studios/{studioId}/invoices/{invoiceId}/complete` handing off to `SYSTEM` `outbox.dispatch` and `invoice.reader.read` (`CLAUDE`) with zero DB connection held during LLM I/O |

## Regenerating deterministically (no credentials or cloud spend)

Run the offline Demo Clay Co. Vite + Playwright harness to regenerate every Classic A, Workbench B, and A/B Lab screenshot in one command:

```sh
pnpm --filter @studiomanager/e2e exec node scripts/capture-screenshots.mjs --demo
```

## Capturing against a live deployed environment

1. Record an authenticated owner/staff browser session once (keep the file outside the repo, never commit it):

   ```sh
   bash scripts/js.sh --filter @studiomanager/e2e exec playwright codegen --save-storage=/tmp/studiomanager-staff.json https://<web-url>
   ```

2. Capture both variants (`-a.png` and `-b.png`) plus `ab-lab.png` at `1440×900` in light mode:

   ```sh
   bash scripts/js.sh --filter @studiomanager/e2e exec node scripts/capture-screenshots.mjs --base-url https://<web-url> --studio-id <demo-studio-id> --storage-state /tmp/studiomanager-staff.json
   ```

Options: pass `--variant a` or `--variant b` to capture one variant, omit `--studio-id` to auto-discover "Demo Clay Co." from `/studios`, pass `--kiln-id <uuid>` to pin a specific kiln for `kiln-load-{a,b}.png`, pass `--only today,pieces` to recapture a subset, or pass `--skip-compare` to avoid triggering a live reader comparison call. Environment variables `SCREENSHOT_BASE_URL`, `SCREENSHOT_STUDIO_ID`, `SCREENSHOT_STORAGE_STATE`, and `SCREENSHOT_KILN_ID` are also supported.
