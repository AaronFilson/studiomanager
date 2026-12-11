# Local OpenTelemetry & Grafana LGTM Runbook

Plan 27 §4.1 and [ADR 13](../adr/0013-opentelemetry-to-application-insights.md).

In Azure Container Apps (`SPRING_PROFILES_ACTIVE=azure`), `studiomanager-api` exports OpenTelemetry
traces, metrics, and structured logs directly to Application Insights via
`spring-cloud-azure-starter-monitor` (`APPLICATIONINSIGHTS_CONNECTION_STRING`).

Locally, the optional `observability` Docker Compose profile runs [`grafana/otel-lgtm`](https://github.com/grafana/docker-otel-lgtm)
(OpenTelemetry Collector + Grafana + Tempo + Prometheus + Loki), and the `observability` Spring
profile switches export to vendor-neutral OTLP/HTTP (`http://localhost:4318`) with zero changes to
application code or the JVM AOT cache.

---

## 1. Quick Start

1. **Start PostgreSQL 18, Azurite, and Grafana LGTM:**

   ```sh
   docker compose --profile observability up -d
   ```

   | Service | Default Host Port | Purpose |
   |---|---|---|
   | `postgres` | `5432` (`STUDIOMANAGER_DB_PORT`) | PostgreSQL 18 with `FORCE ROW LEVEL SECURITY` |
   | `azurite` | `10000` | Local Blob Storage emulator for piece photos & invoices |
   | `lgtm` (Grafana) | `3000` (`STUDIOMANAGER_GRAFANA_PORT`) | Grafana UI (Tempo, Prometheus, Loki pre-wired; `admin` / `admin`) |
   | `lgtm` (OTLP gRPC) | `4317` (`STUDIOMANAGER_OTLP_GRPC_PORT`) | OpenTelemetry Collector OTLP/gRPC receiver |
   | `lgtm` (OTLP HTTP) | `4318` (`STUDIOMANAGER_OTLP_HTTP_PORT`) | OpenTelemetry Collector OTLP/HTTP receiver |

2. **Start `studiomanager-api` with the `observability` profile:**

   ```sh
   SPRING_PROFILES_ACTIVE=observability \
   STUDIOMANAGER_AUTH_ISSUER_URI=https://<tenant>.ciamlogin.com/<tenant>/v2.0 \
   STUDIOMANAGER_AUTH_AUDIENCE=<api-client-id> \
     bash scripts/api.sh bootRun
   ```

   > Why `application-observability.yaml` excludes `AzureSpringMonitorAutoConfiguration`: when
   > `APPLICATIONINSIGHTS_CONNECTION_STRING` is unset, `spring-cloud-azure-starter-monitor`
   > registers an `AutoConfigurationCustomizerProvider` (`NO_EXPORT_CUSTOMER_PROVIDER`) that forces
   > `otel.{traces,metrics,logs}.exporter=none`. Excluding that auto-configuration locally lets
   > OpenTelemetry's Spring Boot starter honor `otel.*.exporter=otlp` cleanly while `azure` keeps
   > full Application Insights export (verified by `TelemetryTests` and `TelemetrySpansTests`).

3. **Explore traces, metrics, and logs:**
   Open <http://localhost:3000/explore> and select the **Tempo**, **Prometheus**, or **Loki**
   datasource.

---

## 2. Custom Span & Attribute Schema (`StudioTelemetry`)

On top of OpenTelemetry's auto-instrumented Spring WebMVC (`SERVER`) and PostgreSQL JDBC (`CLIENT`)
spans, `io.github.aaronfilson.studiomanager.platform.telemetry.StudioTelemetry` emits domain-level
attributes and spans across request threads and virtual threads:

### Tenant & Principal Attributes

Stamped onto every authenticated studio HTTP server span (`TenantContextFilter`) and every studio-bound
background job or outbox span:

| Attribute | Type | Example | Notes |
|---|---|---|---|
| `tenant.studio_id` | `string` (UUID) | `"01a26262-33f7-72c2-9c2d-bca0d63be5fb"` | Bound only after membership & token scope checks succeed; matches PostgreSQL `set_config('app.studio_id', ..., true)` |
| `tenant.principal_kind` | `string` | `"PERSON"` or `"SYSTEM"` | Distinguishes interactive/API-token callers from `SystemActor` background principals ([ADR 16](../adr/0016-system-principal-for-background-work.md)) |

### Transactional Outbox & Post-Commit Delivery Spans (`outbox.dispatch`)

`OutboxConfiguration` installs an OpenTelemetry `Context.current()::wrap` `TaskDecorator` on Spring's
virtual-thread `@Async` executor so post-commit listeners inherit the originating HTTP request's
`traceId` and render in a single end-to-end waterfall:

| Span Name | Kind | Attributes | Emitted By |
|---|---|---|---|
| `outbox.dispatch` | `CONSUMER` | `outbox.channel` (`notify`, `invite`, `apitoken`, `webhook`, `invoice`, `outbox`), `outbox.event_type` (`NotificationCreated`, `InviteEmailRequested`, `ApiTokenRevoked`, `WebhookDelivery`, `MemberJoined`, `InvoiceReceived`, `OutboxRetrySweep`), `outbox.outcome` (`completed`, `delivered`, `skipped`, `will_retry`, `gave_up`, `failed`), `tenant.studio_id`, `tenant.principal_kind` | `NotificationEmails`, `InviteEmails`, `ApiTokenRevokedEmails`, `WebhookSender`, `WebhookFanOut`, `InvoiceReadingJob`, `OutboxRetry` |

### Invoice-Reader Provider Spans (`invoice.reader.read`)

`InvoiceReadingJob` (async inbox reads) and `ReaderComparison` (`Executors.newVirtualThreadPerTaskExecutor()`
parallel fan-out with explicit `Context.current().wrap(...)` propagation) wrap every provider call
in a `CLIENT` span:

| Span Name | Kind | Attributes | Emitted By |
|---|---|---|---|
| `invoice.reader.read` | `CLIENT` | `invoice.reader.provider` (`CLAUDE`, `GOOGLE_DOCUMENT_AI`, `AZURE_DOCUMENT_INTELLIGENCE`), `invoice.reader.mode` (`inbox`, `compare`), `invoice.reader.outcome` (`READ`, `BAD_KEY`, `UNREADABLE`, `UNAVAILABLE`, …), `invoice.reader.model`, `invoice.reader.pages`, `tenant.studio_id`, `tenant.principal_kind` | `InvoiceReadingJob`, `ReaderComparison` |

---

## 3. Useful TraceQL & PromQL Queries

### TraceQL (Grafana Explore → Tempo)

- **All requests and async work for one studio:**
  ```traceql
  { span.tenant.studio_id = "01a26262-33f7-72c2-9c2d-bca0d63be5fb" }
  ```
- **Transactional outbox deliveries (or failures/retries):**
  ```traceql
  { name = "outbox.dispatch" && span.outbox.channel = "notify" }
  ```
  ```traceql
  { name = "outbox.dispatch" && span.outbox.outcome != "completed" && span.outbox.outcome != "delivered" }
  ```
- **Invoice-reader provider latency & errors across inbox and Compare Readers:**
  ```traceql
  { name = "invoice.reader.read" && span.invoice.reader.provider = "CLAUDE" }
  ```
  ```traceql
  { name = "invoice.reader.read" && duration > 2s }
  ```

### PromQL (Grafana Explore → Prometheus)

- **Transactional outbox backlog (`OutboxMetrics`):**
  ```promql
  studiomanager_outbox_incomplete
  studiomanager_outbox_oldest_age_seconds
  ```
- **Webhook delivery outcomes (`WebhookSender`):**
  ```promql
  sum by (result) (rate(studiomanager_webhook_deliveries_total[5m]))
  ```

---

## 4. Reference Trace Waterfalls

### Studio Notice → PostgreSQL 18 RLS → Spring Modulith Outbox → Async Email Dispatch

`POST /api/v1/studios/{studioId}/notices` writes the studio notice and `EVENT_PUBLICATION` row inside
one RLS-bound transaction, then dispatches `NotificationEmails` (`outbox.dispatch`,
`outbox.channel="notify"`, `outbox.event_type="NotificationCreated"`) on a virtual thread within the
same trace before marking the publication completed:

![Grafana Tempo waterfall showing POST /api/v1/studios/{studioId}/notices propagating into async outbox.dispatch](../screenshots/otel-outbox-waterfall.png)

### Direct-to-Blob Invoice Upload Completion → `SYSTEM` Outbox → `invoice.reader.read`

`POST /api/v1/studios/{studioId}/invoices/{invoiceId}/complete` verifies the uploaded PDF header,
commits `InvoiceReceived` to `EVENT_PUBLICATION`, and hands off to `InvoiceReadingJob` running as
`SystemActor.INVOICE_READER` (`tenant.principal_kind="SYSTEM"`). Notice how the JDBC `SELECT` spans
finish *before* `invoice.reader.read` (`2.06s`, `CLAUDE` / `claude-opus-5-5`) begins and resume only
after the provider returns — holding **zero HikariCP database connections** while waiting on external
AI/OCR I/O ([ADR 18](../adr/0018-invoice-readers.md)):

![Grafana Tempo waterfall showing async InvoiceReadingJob executing invoice.reader.read with zero database connection held during the LLM call](../screenshots/otel-invoice-waterfall.png)

---

## 5. Automated Verification

Both telemetry profiles are gated in CI by Testcontainers integration tests:

```sh
bash scripts/integration.sh :test --tests '*TelemetryTests' --tests '*TelemetrySpansTests'
```

- `TelemetryTests` boots the application under the Azure Application Insights configuration to catch
  OpenTelemetry SDK / `spring-cloud-azure-starter-monitor` version skew at test time.
- `TelemetrySpansTests` boots under `observability`, asserts `tenant.studio_id`, virtual-thread
  `outbox.dispatch` trace propagation, `invoice.reader.read` provider spans (`inbox` and `compare`),
  and verifies OTLP/HTTP trace batch delivery to `/v1/traces`.
