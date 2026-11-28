# Changelog

All notable changes to Studio Manager are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- **Piece shelf, firing fees, and photos:** Piece intake in US customary or metric units, configurable volume/weight/flat fee rules with rounding and minimums, stage transitions (`RECEIVED` -> `BISQUE_FIRED` -> `GLAZED` -> `READY` -> `PICKED_UP`), hold-period expiry tracking, and direct-to-blob piece photos with thumbnails.
- **Kilns and firing log telemetry:** Kiln management, bisque/glaze load tracking with per-member load caps, firing history, and controller log imports (Bartlett Genesis, Skutt KilnLink, Orton AutoFire, TAP) with target/peak temperature badges and firing curve sparklines on web and mobile.
- **Glaze book and UMF chemistry:** Studio bucket glazes, private and member-shared recipes, batch scaling, specific-gravity mix logs, test-tile photos, shared `@studiomanager/chemistry` Unity Molecular Formula (UMF) calculation, Glazy JSON/CSV import, and Glazecalc OAuth 2.0 PKCE recipe sync.
- **Supplies, purchase requests, and AI invoice reading (v2):** Par-level inventory, stock movements, counter sales to members, purchase-request approvals, multi-provider OCR/LLM invoice extraction (`GEMINI`, `CLAUDE`, `OPENAI`, `AZURE_DOCUMENT_INTELLIGENCE`, `GOOGLE_DOCUMENT_AI`) with studio-held KMS-encrypted API keys, deterministic math/duplicate/price-drift checks, credit-memo handling, and a 31-case invoice evaluation suite.
- **Double-entry money ledger and payables:** Member statements, payment recording, prepaid firing cards / class packs / gift cards, processor clearing and payout reconciliation, balanced daily journal CSV exports for QuickBooks/Xero, and artist consignment + instructor split payables.
- **Schedule, roster, and equipment maintenance:** Resource bookings, volunteer/monitor shift roster with cover requests, studio assets, calendar- or firing-interval maintenance tasks, and member problem reports.
- **Fine-grained RBAC, co-owners, and audit trail:** Custom studio roles over 20+ permission keys, co-owner billing-contact handoff, PostgreSQL row-level security (`app.studio_id`, `app.account_id`), full studio JSON export, and append-only activity log with token attribution.
- **Personal API tokens, MCP server, and webhooks:** Scoped `sm_pat_` personal access tokens, Streamable HTTP MCP server (`/mcp`) with OAuth 2.1 Authorization Server metadata + PKCE (`auth/`) and review-gated write proposals, plus HMAC-signed outbound webhooks and optional Kafka domain events (`api/src/main/asyncapi/studio-events.yaml`).
- **Expo mobile parity (`mobile/`):** React Native / Expo app sharing `@studiomanager/api-client` and `@studiomanager/chemistry` across pieces, kilns, firing sparklines, supplies, glazes, calendar, roster, and today's floor.
- **Alternate Workbench UI & A/B testing (`web/`):** Built-in Classic (`A`) vs. Workbench (`B`) UI variant switcher (`?ui=a|b|auto` + `A/B Lab` session metrics) with custom stroke iconography, grouped sidebar navigation, and streamlined daily workflows.
