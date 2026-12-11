#!/usr/bin/env bash
# Reproducible multi-replica PostgreSQL 18 Row-Level Security (RLS) k6 benchmark (plan 27 §4.3).
#
# Runs e2e/k6/multi-replica-rls.js against 2 live studiomanager-api replicas behind an Nginx
# round-robin load balancer and PostgreSQL 18 (FORCE ROW LEVEL SECURITY), comparing:
#   1. "before" tuning: undersized HikariCP pool (max=3/replica) + unfiltered studio list scans
#   2. "after"  tuning: right-sized warm HikariCP pool (max=16, minIdle=16/replica,
#                       reWriteBatchedInserts=true) + stage-filtered Capped (LIMIT N+1) index scans
#
# Usage:
#   bash scripts/benchmark-multi-replica.sh [output-dir]
source "$(dirname "$0")/lib.sh"

OUT_DIR="${1:-/tmp/sm-k6-results}"

# On Windows Git Bash without local docker CLI, delegate into WSL where Docker and integration.sh run.
if ! command -v docker >/dev/null 2>&1; then
    if ! command -v wsl.exe >/dev/null 2>&1; then
        echo "Docker is required to run scripts/benchmark-multi-replica.sh." >&2
        exit 1
    fi
    bash "$REPO_ROOT/scripts/integration.sh" :bootJar
    DISTRO="${STUDIOMANAGER_WSL_DISTRO:-Debian}"
    WSL_REPO="$(wsl_repo_path)"
    if [[ "$OUT_DIR" == /mnt/* || "$OUT_DIR" == /tmp/* ]]; then
        WSL_OUT="$OUT_DIR"
    else
        WSL_OUT="/tmp/sm-k6-results"
    fi
    MSYS_NO_PATHCONV=1 exec wsl.exe -d "$DISTRO" -- bash "$WSL_REPO/scripts/benchmark-multi-replica.sh" "$WSL_OUT"
fi

mkdir -p "$OUT_DIR"

# Locate or build studiomanager-api.jar (prefer the freshest jar between local build/ and WSL verify)
JAR=""
if compgen -G "/tmp/sm-verify/checkouts/*/api/build/libs/studiomanager-api.jar" >/dev/null 2>&1; then
    JAR="$(ls -t /tmp/sm-verify/checkouts/*/api/build/libs/studiomanager-api.jar | head -n 1)"
fi
if [[ -f "$REPO_ROOT/api/build/libs/studiomanager-api.jar" ]]; then
    if [[ -z "$JAR" || "$REPO_ROOT/api/build/libs/studiomanager-api.jar" -nt "$JAR" ]]; then
        JAR="$REPO_ROOT/api/build/libs/studiomanager-api.jar"
    fi
fi
if [[ -z "$JAR" ]]; then
    bash "$REPO_ROOT/scripts/api.sh" :bootJar
    JAR="$REPO_ROOT/api/build/libs/studiomanager-api.jar"
fi
echo "Using API jar: $JAR"

NET="sm-bench-net"
WORK_TMP=""

cleanup_containers() {
    docker rm -f sm-bench-lb sm-bench-api-1 sm-bench-api-2 sm-bench-oidc sm-bench-azurite sm-bench-pg >/dev/null 2>&1 || true
    docker network rm "$NET" >/dev/null 2>&1 || true
}

cleanup() {
    cleanup_containers
    if [[ -n "$WORK_TMP" && -d "$WORK_TMP" ]]; then
        rm -rf "$WORK_TMP"
    fi
}
trap cleanup EXIT

cleanup_containers
WORK_TMP="$(mktemp -d /tmp/sm-bench.XXXXXX)"
chmod 777 "$WORK_TMP"

cat > "$WORK_TMP/oidc-stub.mjs" <<'EOF'
import http from 'node:http';
import crypto from 'node:crypto';
import { URL } from 'node:url';

const PORT = 18090;
const ISSUER = 'http://sm-bench-oidc:18090';
const AUDIENCE = 'studiomanager-bench';

const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const publicJwk = { ...publicKey.export({ format: 'jwk' }), kid: 'bench-1', alg: 'RS256', use: 'sig' };
const b64u = (b) => Buffer.from(b).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

function send(res, code, obj) {
  const body = Buffer.from(JSON.stringify(obj));
  res.writeHead(code, { 'Content-Type': 'application/json', 'Content-Length': String(body.length) });
  res.end(body);
}

http.createServer((req, res) => {
  const u = new URL(req.url || '/', ISSUER);
  if (u.pathname === '/.well-known/openid-configuration') {
    return send(res, 200, { issuer: ISSUER, jwks_uri: `${ISSUER}/jwks`, id_token_signing_alg_values_supported: ['RS256'] });
  }
  if (u.pathname === '/jwks') {
    return send(res, 200, { keys: [publicJwk] });
  }
  if (u.pathname === '/mint') {
    const now = Math.floor(Date.now() / 1000);
    const sub = u.searchParams.get('sub') || 'bench-user';
    const name = u.searchParams.get('name') || 'Bench User';
    const email = u.searchParams.get('email') || `${sub}@bench.test`;
    const hdr = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'bench-1' }));
    const pay = b64u(JSON.stringify({ iss: ISSUER, aud: AUDIENCE, sub, name, email, scp: 'access_as_user', iat: now - 5, exp: now + 3600 }));
    const sig = b64u(crypto.sign('RSA-SHA256', Buffer.from(`${hdr}.${pay}`), privateKey));
    return send(res, 200, { token: `${hdr}.${pay}.${sig}` });
  }
  send(res, 404, { error: 'not_found' });
}).listen(PORT, '0.0.0.0');
EOF

cat > "$WORK_TMP/nginx.conf" <<'EOF'
worker_processes auto;
events {
    worker_connections 2048;
}
http {
    upstream studiomanager_api {
        server sm-bench-api-1:8081;
        server sm-bench-api-2:8082;
        keepalive 64;
    }
    server {
        listen 8080;
        location / {
            proxy_http_version 1.1;
            proxy_set_header Connection "";
            proxy_set_header Host $host;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            add_header X-Upstream-Replica $upstream_addr always;
            proxy_pass http://studiomanager_api;
        }
    }
}
EOF

cp "$JAR" "$WORK_TMP/studiomanager-api.jar"
cp "$REPO_ROOT/e2e/k6/multi-replica-rls.js" "$WORK_TMP/multi-replica-rls.js"
chmod 644 "$WORK_TMP"/*

docker network create "$NET" >/dev/null

docker run -d --name sm-bench-azurite --network "$NET" \
    mcr.microsoft.com/azure-storage/azurite:3.35.0 \
    azurite-blob --blobHost 0.0.0.0 --skipApiVersionCheck --location /data >/dev/null

docker run -d --name sm-bench-oidc --network "$NET" \
    -v "$WORK_TMP/oidc-stub.mjs:/app/oidc-stub.mjs:ro" \
    node:22-alpine node /app/oidc-stub.mjs >/dev/null

AZURITE_CONN="DefaultEndpointsProtocol=http;AccountName=devstoreaccount1;AccountKey=Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==;BlobEndpoint=http://sm-bench-azurite:10000/devstoreaccount1;"

run_pass() {
    local label="$1"
    local max_pool="$2"
    local min_idle="$3"
    local jdbc_extra="$4"
    local stage_filter="$5"

    echo ""
    echo "=================================================================="
    echo "Running multi-replica k6 pass: $label (2 API replicas, pool=$max_pool, stageFilter=$stage_filter)"
    echo "=================================================================="

    docker rm -f sm-bench-lb sm-bench-api-1 sm-bench-api-2 sm-bench-pg >/dev/null 2>&1 || true

    docker run -d --name sm-bench-pg --network "$NET" \
        -e POSTGRES_DB=studiomanager \
        -e POSTGRES_USER=studiomanager \
        -e POSTGRES_PASSWORD=studiomanager \
        -v "$REPO_ROOT/api/dev/postgres-init:/docker-entrypoint-initdb.d:ro" \
        postgres:18-alpine \
        postgres -c max_connections=120 -c shared_buffers=256MB >/dev/null

    for _ in $(seq 1 30); do
        if docker exec sm-bench-pg pg_isready -U studiomanager -d studiomanager >/dev/null 2>&1; then
            break
        fi
        sleep 1
    done

    local jdbc_url="jdbc:postgresql://sm-bench-pg:5432/studiomanager${jdbc_extra}"

    # Start replica 1 first so Flyway runs cleanly once before replica 2 joins
    docker run -d --name sm-bench-api-1 --network "$NET" --memory=1g \
        -v "$WORK_TMP/studiomanager-api.jar:/app/studiomanager-api.jar:ro" \
        -e SPRING_DATASOURCE_URL="$jdbc_url" \
        -e STUDIOMANAGER_DB_HOST=sm-bench-pg \
        -e SPRING_DATASOURCE_HIKARI_MAXIMUM_POOL_SIZE="$max_pool" \
        -e SPRING_DATASOURCE_HIKARI_MINIMUM_IDLE="$min_idle" \
        -e STUDIOMANAGER_AUTH_ISSUER_URI="http://sm-bench-oidc:18090" \
        -e STUDIOMANAGER_AUTH_AUDIENCE="studiomanager-bench" \
        -e STUDIOMANAGER_STORAGE_CONNECTION_STRING="$AZURITE_CONN" \
        eclipse-temurin:25-jre \
        java -XX:+UseG1GC -XX:MaxRAMPercentage=75 -jar /app/studiomanager-api.jar --server.port=8081 >/dev/null

    for _ in $(seq 1 90); do
        if docker exec sm-bench-oidc wget -qO- http://sm-bench-api-1:8081/actuator/health/readiness >/dev/null 2>&1; then
            break
        fi
        sleep 1
    done

    docker run -d --name sm-bench-api-2 --network "$NET" --memory=1g \
        -v "$WORK_TMP/studiomanager-api.jar:/app/studiomanager-api.jar:ro" \
        -e SPRING_DATASOURCE_URL="$jdbc_url" \
        -e STUDIOMANAGER_DB_HOST=sm-bench-pg \
        -e SPRING_FLYWAY_ENABLED=false \
        -e SPRING_DATASOURCE_HIKARI_MAXIMUM_POOL_SIZE="$max_pool" \
        -e SPRING_DATASOURCE_HIKARI_MINIMUM_IDLE="$min_idle" \
        -e STUDIOMANAGER_AUTH_ISSUER_URI="http://sm-bench-oidc:18090" \
        -e STUDIOMANAGER_AUTH_AUDIENCE="studiomanager-bench" \
        -e STUDIOMANAGER_STORAGE_CONNECTION_STRING="$AZURITE_CONN" \
        eclipse-temurin:25-jre \
        java -XX:+UseG1GC -XX:MaxRAMPercentage=75 -jar /app/studiomanager-api.jar --server.port=8082 >/dev/null

    for _ in $(seq 1 60); do
        if docker exec sm-bench-oidc wget -qO- http://sm-bench-api-2:8082/actuator/health/readiness >/dev/null 2>&1; then
            break
        fi
        sleep 1
    done

    docker run -d --name sm-bench-lb --network "$NET" \
        -v "$WORK_TMP/nginx.conf:/etc/nginx/nginx.conf:ro" \
        nginx:1.27-alpine >/dev/null

    sleep 2

    docker run --rm --network "$NET" \
        -v "$WORK_TMP:/work" \
        -e K6_API_URL="http://sm-bench-lb:8080" \
        -e K6_STUB_OIDC_URL="http://sm-bench-oidc:18090" \
        -e K6_USE_STAGE_FILTER="$stage_filter" \
        -e K6_SEED_PIECES="${K6_SEED_PIECES:-200}" \
        grafana/k6:latest run \
        --summary-trend-stats="avg,min,med,max,p(90),p(95),p(99)" \
        --summary-export="/work/${label}-summary.json" \
        /work/multi-replica-rls.js

    cp "$WORK_TMP/${label}-summary.json" "$OUT_DIR/${label}-summary.json"
    echo "Saved $OUT_DIR/${label}-summary.json"
}

run_pass "before" "3"  "1"  ""                                 "false"
run_pass "after"  "16" "16" "?reWriteBatchedInserts=true"      "true"

echo ""
echo "Benchmark summaries written to:"
echo "  $OUT_DIR/before-summary.json"
echo "  $OUT_DIR/after-summary.json"
