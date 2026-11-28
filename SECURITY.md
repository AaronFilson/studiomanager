# Security Policy

## Supported Scope

Studio Manager is developed on `main` and continuously deployed to the `dev` environment. Security fixes land directly on `main`.

| Branch / Target | Supported |
|---|---|
| `main` (`api/`, `auth/`, `web/`, `mobile/`, `packages/`, `infra/`) | Yes |
| Feature or historical branches | No |

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues, discussions, or pull requests.

Instead, report them privately through **GitHub Private Vulnerability Reporting**:

- <https://github.com/AaronFilson/studiomanager/security/advisories/new>

Include:
1. The affected component (`api`, `auth`, `web`, `mobile`, `infra`, or CI workflows).
2. A clear description of the issue and its impact (for example, cross-tenant data access, privilege escalation, SSRF, or secret exposure).
3. Minimal steps, request payloads, or configuration needed to reproduce it.

## Security Architecture & Controls

Full STRIDE boundaries, assets, controls, and open trade-offs are documented in the **[Threat Model](docs/security/threat-model.md)**. Key architectural controls include:

- **Two-layer tenant isolation:** PostgreSQL Row-Level Security bound per transaction from a Java 25 `ScopedValue` plus a startup `RowLevelSecurityGuard` ([ADR 3](docs/adr/0003-tenant-isolation-with-row-level-security.md)), paired with Hibernate `@TenantId` discriminator filtering ([ADR 21](docs/adr/0021-hibernate-with-tenant-id-for-the-write-side.md)) and member-owner RLS on private glaze recipes and OAuth connections ([ADR 17](docs/adr/0017-glaze-book-and-glazecalc.md)).
- **Audited cross-tenant and background work:** Narrow `SECURITY DEFINER` PostgreSQL functions ([ADR 10](docs/adr/0010-security-definer-functions-for-cross-tenant-work.md)) and explicit `SystemActor` principals with role ceilings ([ADR 16](docs/adr/0016-system-principal-for-background-work.md)).
- **Fine-grained studio RBAC:** Named permissions enforced on every OpenAPI operation and controller method, verified by ratchet tests, with last-owner database locks and full access history ([ADR 25](docs/adr/0025-studio-permissions.md)).
- **Identity & least-privilege assistants:** Microsoft Entra External ID ([ADR 7](docs/adr/0007-identity-with-entra-external-id.md)), optional GitHub OIDC bridge ([ADR 20](docs/adr/0020-github-sign-in-bridge.md)), hashed personal API tokens ([ADR 19](docs/adr/0019-personal-api-tokens.md)), and audience-fenced MCP OAuth 2.1 ([ADR 26](docs/adr/0026-mcp-oauth.md)) where assistant mutations become human-approved proposals ([ADR 22](docs/adr/0022-mcp-on-the-official-sdk.md)).
- **Keyless infrastructure & encrypted tenant secrets:** Azure Managed Identity for PostgreSQL, Blob Storage, Email, and Document Intelligence ([ADR 5](docs/adr/0005-passwordless-database-and-migration-job.md)), GitHub OIDC for CI/CD ([ADR 6](docs/adr/0006-terraform-and-keyless-ci.md)), GCP Workload Identity Federation for Document AI ([ADR 18](docs/adr/0018-invoice-readers.md)), and AES-256-GCM keyring encryption (`SecretCipher`) bound per tenant/record.
- **Untrusted input & outbound network guards:** DNS-pinned `PublicAddresses` SSRF protection on outbound webhooks ([ADR 14](docs/adr/0014-outbound-webhooks.md)) and Glazecalc share-link fetches, direct-to-blob SAS photo uploads ([ADR 12](docs/adr/0012-direct-to-blob-photo-uploads.md)), magic-byte and page-count checks on invoices, and schema-only LLM extraction with human confirmation.
