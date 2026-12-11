# Multi-Replica `k6` Load, Contention & PostgreSQL 18 RLS Benchmark

Plan 27 §4.3, [ADR 3](../adr/0003-tenant-isolation-with-row-level-security.md),
[ADR 21](../adr/0021-hibernate-with-tenant-id-for-the-write-side.md), and
[ADR 24](../adr/0024-platform-admin-and-live-settings.md).

This benchmark measures `studiomanager-api` running as **2 horizontal replicas** behind an Nginx
round-robin load balancer against **PostgreSQL 18 with `FORCE ROW LEVEL SECURITY`**, where every
transaction binds the caller's `ScopedValue<TenantContext>` into transaction-local Postgres settings
(`select set_config('app.account_id', ?, true), set_config('app.studio_id', ?, true), ...`) via
`TenantAwareJpaTransactionManager`.

---

## 1. Topology & Workload (`e2e/k6/multi-replica-rls.js`)

Executed via `bash scripts/benchmark-multi-replica.sh` inside an isolated Docker bridge network:

```mermaid
flowchart LR
  k6["grafana/k6<br/>48 concurrent VUs (reads + writes)<br/>+ 12-VU token burst"]
  lb["nginx:1.27-alpine<br/>round-robin upstream<br/>X-Upstream-Replica header"]
  api1["studiomanager-api #1<br/>Java 25 (Temurin JRE, 1 GB)<br/>Virtual threads + HikariCP"]
  api2["studiomanager-api #2<br/>Java 25 (Temurin JRE, 1 GB)<br/>Virtual threads + HikariCP"]
  pg[("PostgreSQL 18<br/>FORCE ROW LEVEL SECURITY<br/>studiomanager_app (app_rw)")]

  k6 --> lb
  lb --> api1
  lb --> api2
  api1 --> pg
  api2 --> pg
```

### Seeded Multi-Tenant Dataset (`setup()`)
- **4 isolated studios** (`Alpha Clayworks`, `Beta Kiln Collective`, `Gamma Pottery Co`,
  `Delta Mud Studio`), each owned by a distinct OIDC principal.
- **200 pieces per studio (800 pieces total)** distributed across `RECEIVED` (~33%), `BISQUE_FIRED`,
  and `READY`, plus a personal read-scoped API token (`smpat_...`) for rate-limit burst verification.

### Concurrent Scenarios
1. **`rls_reads` (32 constant VUs, 20 s):**
   - Queries `GET /api/v1/studios/{studioId}/pieces` across all 4 studios simultaneously, asserting
     `200 OK` and verifying zero cross-tenant rows appear in any payload.
   - Every 20th iteration probes another studio's UUID with the current tenant's JWT, asserting
     `403 Forbidden` (`cross_tenant_blocked`).
2. **`rls_writes_and_contention` (16 constant VUs, 20 s — running concurrently with `rls_reads` for
   48 active VUs total):**
   - **75% intake writes (`POST /api/v1/studios/{studioId}/pieces`):** exercises race-free per-studio
     piece numbering (`INSERT INTO piece_counter ... ON CONFLICT (studio_id) DO UPDATE ... RETURNING
     last_number`), piece + timeline inserts, and `PieceReceived` domain events under RLS.
   - **25% optimistic-lock contention (`POST /api/v1/studios/{studioId}/pieces/{hotPieceId}/moves`):**
     races writers across both replicas against a shared piece's `@Version` (`expectedVersion`),
     asserting losing writers receive clean RFC 9457 `409 Conflict` / `400 Bad Request` responses
     and **never `5xx`**.
3. **`replica_token_burst` (520 shared iterations across 12 VUs, starting at `t = 22 s`):**
   - Fires 520 rapid requests with one read-scoped personal API token (`default burst = 200` per
     replica in Bucket4j) to measure multi-replica token bucket behavior and `429 Retry-After`
     compliance.

---

## 2. Tuning Parameters: Before vs. After

With Java 25 virtual threads (`spring.threads.virtual.enabled: true`), Tomcat does not throttle
concurrency at the servlet thread pool; all 48 concurrent VUs enter
`TenantAwareJpaTransactionManager.doBegin()` simultaneously across the two replicas.

| Parameter | Baseline ("Before Tuning") | Tuned ("After Tuning") | Why It Matters |
|---|---|---|---|
| **HikariCP pool per replica** | `maximum-pool-size: 3`, `minimum-idle: 1` (6 DB connections across 2 replicas) | `maximum-pool-size: 16`, `minimum-idle: 16` (32 warm fixed connections across 2 replicas) | With 48 concurrent virtual threads across 2 replicas, a 3-connection pool starves virtual threads in `HikariPool.getConnection()`, inflating `p95`/`p99` tail latency past 1 second. Sizing `16` warm connections per replica keeps total connections (`32`) well below PostgreSQL's `max_connections=120` while eliminating pool-wait queueing. |
| **PostgreSQL JDBC batching** | Default JDBC URL | `reWriteBatchedInserts=true` (paired with Hibernate `jdbc.batch_size: 32`, `order_inserts: true`) | Collapses multi-row JPA flushes into single multi-VALUES PostgreSQL statements. |
| **List query pagination & selectivity** | Unfiltered `GET /pieces` (fetches all studio pieces + timeline/photo enrichment) | Stage-filtered `Capped` query `GET /pieces?stage=RECEIVED` (`LIMIT N + 1`, zero `COUNT(*)`) | `Capped.fetchSize(limit)` (`LIMIT 2001` with `truncated` flag instead of a second `SELECT COUNT(*)` scan under RLS) combined with stage filtering narrows row hydration and JSON payload serialization on shelf views. |

---

## 3. Measured Results (WSL 2 Docker, 2 API Replicas + PostgreSQL 18)

Measured on 2026-12-10 using `bash scripts/benchmark-multi-replica.sh`:

### Latency & Throughput Summary

| Metric | Before Tuning | After Tuning | Delta |
|---|---:|---:|---:|
| **Scenario throughput (`iterations/s`)** | `58.45 iter/s` (2,896 iters) | **`88.24 iter/s`** (4,379 iters) | **+51.0%** |
| **Total HTTP throughput (`http_reqs/s`)** | `91.21 req/s` (4,519 reqs) | **`123.26 req/s`** (6,117 reqs) | **+35.1%** |
| **RLS Read `p50` (`rls_read_latency` med)** | `233.99 ms` | **`187.67 ms`** | **-19.8%** |
| **RLS Read `p95` (`rls_read_latency`)** | `1,074.66 ms` | **`423.66 ms`** | **-60.6%** |
| **RLS Read `p99` (`rls_read_latency`)** | `1,454.36 ms` | **`619.65 ms`** | **-57.4%** |
| **RLS Write `p95` (`rls_write_latency`)** | `1,097.34 ms` | **`669.43 ms`** | **-39.0%** |
| **RLS Write `p99` (`rls_write_latency`)** | `1,444.38 ms` | **`996.59 ms`** | **-31.0%** |
| **Contention `p95` (`rls_contention_latency`)** | `1,018.42 ms` | **`443.66 ms`** | **-56.4%** |
| **Contention `p99` (`rls_contention_latency`)** | `1,194.53 ms` | **`672.39 ms`** | **-43.7%** |
| **Overall HTTP `p95` (`http_req_duration`)** | `938.96 ms` | **`435.67 ms`** | **-53.6%** |
| **Overall HTTP `p99` (`http_req_duration`)** | `1,303.36 ms` | **`659.94 ms`** | **-49.4%** |

### Correctness, Isolation & Multi-Replica Behavior

| Check / Counter | Before Tuning | After Tuning | Verification |
|---|---:|---:|---|
| **`checks_succeeded`** | `4,253 / 4,253` (**100.00%**) | `7,086 / 7,086` (**100.00%**) | Zero failed functional or isolation assertions |
| **`unexpected_5xx`** | **0** | **0** | Zero unhandled server errors under 48-VU read/write contention |
| **Replica distribution (`api-1` / `api-2`)** | `1,589` / `1,588` (**50.0% / 50.0%**) | `2,389` / `2,386` (**50.0% / 50.0%**) | Stateless JWT + per-transaction `set_config(..., true)` scales horizontally with zero sticky-session requirement |
| **Cross-tenant probes blocked (`403`)** | `97` (**100%**) | `162` (**100%**) | Pooled HikariCP connections never leak `app.studio_id` across transactions |
| **Optimistic-lock conflicts (`409` / `400`)** | `174` clean rejections | `224` clean rejections | `@Version` prevents lost stage updates across replicas without DB deadlocks |
| **Token burst (`200 OK` / `429 Retry-After`)** | `410` served / `110` `429` | `412` served / `108` `429` | Confirms [ADR 24](../adr/0024-platform-admin-and-live-settings.md)'s intentional per-replica in-memory Bucket4j design: 2 replicas × 200 burst + 2/s refill ≈ 412 requests before `429` with `Retry-After` |

---

## 4. Reproducing Locally & Against Deployed Environments

### Local 2-Replica Docker Benchmark (`before` + `after`)

Requires Docker (runs natively on Linux/macOS or automatically delegates into WSL 2 on Windows):

```sh
bash scripts/benchmark-multi-replica.sh
```

Exports full `k6` JSON summaries (`before-summary.json` and `after-summary.json`) with
`avg`, `min`, `med` (`p50`), `max`, `p(90)`, `p(95)`, and `p(99)` trend statistics and tears down
all benchmark containers on exit.

### Deployed Azure Container Apps Burst Check (`.github/workflows/load-test.yml`)

To verify API token rate limits and `p95` REST latency against the deployed Azure Container Apps
environment (`e2e/k6/token-limits.js`), trigger **Actions → Load test → Run workflow** (see
[smoke-and-load.md](../runbooks/smoke-and-load.md)).
