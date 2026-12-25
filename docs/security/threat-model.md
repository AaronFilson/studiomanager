# Threat model

Plan 22, lane E (plan 15's "threat model"). Written 2026-11-07 against what is built and deployed
to dev, and updated 2026-11-27 for Glazecalc OAuth/imports (ADR 17), invoice v2 hygiene (plans 16
and 24), and MCP OAuth 2.1 with verified identity linking (ADR 26).
- It names what's worth protecting, who could go after it, and the control in place for each threat.
- It also lists what's still open.
- Review it whenever a new way in is added: an endpoint family, an integration, or a new identity.

## What's worth protecting

| Asset | Why it matters |
|---|---|
| One studio's data from another studio | The core promise. Members' names, emails, balances, pieces |
| Private member recipes inside a studio | Unshared glaze recipes, test-tile photos, and a member's Glazecalc connection belong to that member |
| Money records (ledger, payables, stored value) | Wrong balances cost a studio money and trust |
| Members' personal data | Names, emails, consignment payouts (1099 data in the US) |
| Secrets studios and members give us | Studio Claude API keys, webhook signing secrets, member Glazecalc OAuth tokens |
| Platform settings and paid readers | A runaway reader or lifted limit costs the platform money |
| Availability | A studio runs its front desk on it |

## Who

- **A member of one studio** trying to see or change another studio's data, to read another
  member's private glaze recipes, or to act above their role in their own studio.
- **A staff member** trying to do what their role doesn't allow (refunds, roles, export, or editing
  another member's private recipe).
- **A leaked API token or an assistant (MCP)**, used by someone else, via a rogue OAuth client, or
  by a model that was prompt-injected through untrusted studio text or an uploaded document.
- **An outsider on the internet:** no account, or a free account in a studio of their own.
- **A compromised dependency or CI step.**

## Boundaries and controls

### Tenant and member isolation (spoofing, information disclosure)

- **Two layers** (ADR 3, ADR 21):
  - Postgres row-level security filters every studio table by the studio bound to the
    transaction;
  - Hibernate's `@TenantId` adds the same filter to every entity query.
  - A bug in one layer is caught by the other.
- **Owner-layered RLS inside a studio** (ADR 17):
  - `glaze_recipe` splits RLS by command: `SELECT` allows studio glazes, shared recipes, or
    `owner_account_id = app.current_account_id()`, while writes allow only studio glazes or the
    recipe's owner (even staff cannot edit another member's recipe).
  - `glaze_line` and `glaze_photo` follow their parent recipe via `EXISTS` policies, and
    `glazecalc_connection` restricts all commands to both `current_studio_id()` and
    `current_account_id()`.
- The studio is bound per request by `TenantContextFilter`, only after the caller's membership is
  found. A path's studio id with no membership is refused, so guessing ids gets nothing.
- Cross-studio work (accepting an invite, sweeps, admin usage summaries) goes through
  security-definer functions that check the principal kind or platform-admin flag (ADR 10, ADR 16,
  ADR 24).
- **Tests and guards:**
  - `TenantIsolationTests` checks that one studio can't reach another's rows, through the API and
    in the database alone. It also checks that every table with a `studio_id` has row-level
    security and a policy, so a new table can't skip it.
  - `RowLevelSecurityGuard` refuses to start the app if its database login could bypass row-level
    security (superuser, `BYPASSRLS`, or owner of a protected table).

### Authorization inside a studio (elevation of privilege)

- Every studio endpoint checks one named permission (ADR 25). Two tests keep it that way: one
  fails on an operation without `x-permission`, the other on an endpoint without
  `@PreAuthorize`.
- Owner-only permissions can't be given to another role. The API refuses it, and a database check
  refuses it too.
- **Nobody gives more than they hold:** roles, invites and assignments are checked against the
  caller's own permissions.
- **A studio always has an owner:** a deferred trigger, plus a row lock against two owners
  demoting each other at once.
- Every access change is logged with actor and "via token", and sent as an `access.changed`
  webhook and stream event.

### API tokens and MCP (spoofing, repudiation, elevation)

- **Personal API tokens (`smpat_...`):** stored only as a SHA-256 hash and shown once. They expire,
  and stop working after 90 days unused (ADR 19).
- **Phase 2 MCP OAuth 2.1** (ADR 26):
  - `auth/` handles rate-limited RFC 7591 dynamic client registration restricted to public PKCE
    (`S256`) clients with `https://` or loopback `http://` redirect URIs and `read`/`propose`
    scopes.
  - `/oauth2/consent` renders with strict CSP (`default-src 'none'; style-src 'self'; form-action
    'self'; frame-ancestors 'none'`) and never caches consent across authorizations, so approval for
    one studio can never silently mint a token for another.
  - RS256 access tokens are audience-bound (RFC 8707) and accepted **only** on
    `/api/v1/studios/{studioId}/mcp`; `McpOAuthAuthenticationFilter` rejects tokens from the MCP
    issuer with `401` on every non-MCP route before Entra's decoder runs.
  - Account identity linking (`account_identity`, `POST /api/v1/me/identities`) requires an
    Entra-authenticated session **plus** a live cryptographically verified MCP OAuth JWT proving
    possession of the linked subject.
- **Never more than its person:** a token's (or MCP OAuth token's) permissions are its person's
  live permissions ∩ its scopes, recomputed on every call.
  - Money, access, tokens, webhooks, imports, invoices, pending-action approvals and the export are
    never reachable by a token (`TokenPolicy`).
- **MCP:**
  - `tools/list` is filtered per caller (`McpToolCalls.visibilityFilter()`) and `tools/call`
    re-checks live studio permissions and token scopes; read-only MCP resources
    (`studio://policies`, `studio://glazes/{id}`) run under the same tenant RLS context;
  - assistant writes (`propose_purchase_request`, `propose_maintenance_task`, `propose_notice`) go
    through `propose` as `pending_action` rows that a human must approve in the app (the one direct
    low-risk log tool, `log_glaze_mix`, requires both `glazes.studio.edit` and `write:glazes`).
  - That approval gate is the defence against prompt injection from untrusted piece notes, problem
    reports, or member text: a manipulated assistant can suggest, not execute.
- Work done with a token is attributed "via <token name>" in histories (repudiation), and every
  token/MCP call is recorded in `api_call_log` and surfaced on the `/admin` API & MCP usage card.
- Rate limits per person, per studio and per channel stop runaway loops (plan 20 §6).

### Sign-in

- **Entra External ID** (ADR 7):
  - The API validates issuer, audience and signature on every request.
  - The web and mobile apps use PKCE.
- **The GitHub bridge** (ADR 20):
  - Its own OpenID provider in front of GitHub's OAuth, rate-limited on `/oauth2/authorize`.
  - Refuses GitHub accounts without a verified primary email, keys subjects by immutable numeric ID
    (`github:<id>`), and keeps no GitHub tokens after sign-in.
  - Off in dev until its OAuth app is set up.
- **A person can switch their own account off** (ADR 28):
  - while it's off, `TenantContextFilter` refuses them everywhere but their own account, whether
    they arrive by sign-in, API token or MCP token;
  - a studio that others use can't be left with no owner able to sign in;
  - it deletes nothing;
  - **it is not a lock-out.** Any session already signed in as them can switch it back on, so it
    doesn't protect a lost phone. Signing the device out at the identity provider does that.
- **Platform admin** is an Entra app role. Its pages are refused to every studio role and to
  every token.
  - Its settings writes are also refused by the database unless the transaction is bound as an
    admin (ADR 24).

### Outbound requests (SSRF)

- **Webhooks:** URLs are resolved, and the connection goes only to the addresses that were checked.
  Private, loopback, link-local (including the metadata endpoint), multicast and reserved ranges
  are refused, including IPv6 forms that carry an IPv4 address (`PublicAddresses`, ADR 14).
  Webhooks are signed (Standard Webhooks), and each endpoint's secret is encrypted at rest and can
  be rotated with an overlap window.
- **Glazecalc share links & OAuth** (ADR 17): `POST /glazes/import-share` allowlists only the
  configured Glazecalc host (`glazecalcapp.com` by default) and checks resolved addresses through
  `PublicAddresses` at DNS resolution time to prevent SSRF and DNS rebinding. Glazecalc OAuth uses
  PKCE (`S256`) with stateless AES-256-GCM encrypted `state` bound to `caller.accountId()`.

### Secrets at rest

- **Encrypted:** studio AI keys, webhook signing secrets, and member Glazecalc OAuth access/refresh
  tokens, with AES-256-GCM under a versioned keyring (`SecretCipher`), bound to the owning studio
  or connection ID as associated data so a row copied across tenants won't decrypt.
- **Where keys live:** the keyring comes from Container App secrets set by Terraform (and RSA
  signing keys for `auth/` come from Key Vault references), never from the repository.
- **No passwords anywhere:**
  - the database login is the API's managed identity;
  - email, blob storage and Document Intelligence use the same identity;
  - Google is reached through workload identity federation (ADR 5, ADR 18).

### Files and untrusted imports

- **Photos** (pieces, maintenance records, glaze test tiles) go straight to Blob Storage on
  short-lived, single-blob upload URLs (ADR 12). The API never handles the bytes, and
  `PHOTO_CLEANUP` sweeps purge abandoned uploads.
- **Invoices** (plans 16 and 24):
  - the file type is checked by magic bytes, not by file name or declared `Content-Type`;
  - uploads are capped at 10 MB and **10 PDF pages** (`PdfPageCounter`, checked before any OCR or
    LLM spend), and large photos are subsampled into a bounded JPEG reading copy;
  - only the document goes to a reader (no member data), the LLM adapter uses a single structured
    output schema with no tools, and every extracted value is sanitized and arithmetic-checked
    before a human confirms stock or balanced `SUPPLIER_BILL` ledger postings;
  - customer names and addresses are stripped from stored Azure/Google answers and eval-export ZIPs,
    and `InvoiceSweep` (`SystemActor.INVOICE_CLEANUP`) purges raw reader JSON after 90 days and
    abandoned uploads + blobs after 24 hours.
- **Glaze JSON & kiln controller CSV imports** (ADR 17, plan 09):
  - rejected past 2 MB before parsing (`413`), capped by recipe/line/row counts (500 recipes × 60
    lines; 50,000 CSV rows), stripped of HTML/control characters, and previewed via `dryRun` before
    all-or-nothing commit.

### Data leaving the platform

- The studio export is owner-only, and every download is logged in the studio's access history
  (`STUDIO_EXPORTED`) and emitted as an `access.changed` event.
- The Kafka stream carries ids only, never names or emails, matching the AsyncAPI 3.0 contract
  (`docs/asyncapi/studio-events.yaml`).
- Webhook payloads do carry names and emails. The Webhooks page says so before an endpoint is
  saved.

### Supply chain and CI

- **Actions** are pinned by commit SHA where third-party.
- **Deploys** are keyless (GitHub OIDC to Azure, ADR 6). Production identity is scoped to the
  resource group, with a condition on role assignments.
- **Dependencies:**
  - Dependabot is on;
  - pnpm enforces supply-chain checks on the lockfile;
  - images carry SBOM and provenance attestations.
- CodeQL runs on every PR. Error Prone and NullAway run on every compile, with `-Werror`.

### Availability and cost

- Rate limits on tokens and MCP, plus live visibility and temporary boosts on `/admin`.
- List caps with a `truncated` flag (plan 20 §4).
- 10-page PDF cap and per-studio/platform monthly page caps on platform-paid invoice readers.
- Log quota and trace sampling, so the logs can't run up the bill.

### Accountability

- Each download of a studio's export is in its access history (`STUDIO_EXPORTED`), with the
  account and token that took it. Co-owners see it on the roles page and through `access.changed`.
- Platform-paid readers have per-studio and platform page caps, and are off by default.

## Open

| Item | Risk | Plan |
|---|---|---|
| Rate limits are per replica, in memory | With two replicas the ceiling is up to twice the setting | Accepted (plan 20 §6); Bucket4j's Postgres backend if it matters |
| `auth/` dynamic clients & authorizations are in memory | Restarting the single `auth/` replica drops active dynamic registrations/codes | Accepted while `max_replicas = 1` (ADR 20, ADR 26); move to JDBC in an `auth` schema if scaling out |
| No limit on signed-in web use | A signed-in user could script the API with their session | Watch usage; add a per-person limit if seen |
| Email from the Azure-managed domain | Phishing look-alikes are easier; mail lands in junk | `docs/runbooks/email-domain.md`, before the pilot |
| No WAF in front of the API | Only the app's own checks and Azure's platform defences | Revisit at the pilot; Front Door's WAF costs money even when idle |
| Smoke tests don't sign in | A broken sign-in flow is caught by people, not CI | External ID has no non-interactive test sign-in for this app type |
| An account can be deactivated but not deleted | A person's name and email stay until an operator removes them by hand | Plan 29, lane S2; the app stores require it before a release |
| Trace sampling unverified | A traffic spike could hit the log quota and hide logs | `docs/runbooks/smoke-and-load.md`, "Check trace volume" |
