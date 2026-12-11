// Multi-replica PostgreSQL 18 Row-Level Security (RLS) load, write-contention, and per-replica
// rate-limit benchmark (plan 27 §4.3).
//
// Driven locally against 2+ API replicas behind an Nginx round-robin load balancer via:
//   bash scripts/benchmark-multi-replica.sh
//
// Environment variables:
//   K6_API_URL            Load-balanced API base URL (e.g. http://lb:8080)
//   K6_STUB_OIDC_URL      Local OIDC token minter for benchmark setup (e.g. http://oidc:18090)
//   K6_USE_STAGE_FILTER   "true" for stage-filtered indexed Capped reads, "false" for full studio scan
//   K6_SEED_PIECES        Pieces seeded per studio during setup (default: 200 across 4 studios = 800)
import http from 'k6/http';
import { check } from 'k6';
import { Counter, Trend } from 'k6/metrics';

const api = __ENV.K6_API_URL;
const oidc = __ENV.K6_STUB_OIDC_URL;
const useStageFilter = (__ENV.K6_USE_STAGE_FILTER || 'true') === 'true';
const seedPiecesPerStudio = Number(__ENV.K6_SEED_PIECES || '200');

const rlsReadLatency = new Trend('rls_read_latency', true);
const rlsWriteLatency = new Trend('rls_write_latency', true);
const contentionLatency = new Trend('rls_contention_latency', true);

const replica1Hits = new Counter('replica_1_hits');
const replica2Hits = new Counter('replica_2_hits');
const crossTenantBlocked = new Counter('cross_tenant_blocked');
const optimisticConflicts409 = new Counter('optimistic_conflicts_409');
const optimisticMoves200 = new Counter('optimistic_moves_200');
const tokenBurstServed = new Counter('token_burst_served_200');
const tokenBurstLimited = new Counter('token_burst_limited_429');
const unexpected5xx = new Counter('unexpected_5xx');

export const options = {
  setupTimeout: '3m',
  scenarios: {
    rls_reads: {
      executor: 'constant-vus',
      exec: 'rlsReads',
      vus: 32,
      duration: '20s',
    },
    rls_writes_and_contention: {
      executor: 'constant-vus',
      exec: 'rlsWritesAndContention',
      vus: 16,
      duration: '20s',
    },
    replica_token_burst: {
      executor: 'shared-iterations',
      exec: 'replicaTokenBurst',
      startTime: '22s',
      vus: 12,
      iterations: 520,
      maxDuration: '30s',
    },
  },
  thresholds: {
    unexpected_5xx: ['count==0'],
    cross_tenant_blocked: ['count>0'],
    replica_1_hits: ['count>0'],
    replica_2_hits: ['count>0'],
    token_burst_limited_429: ['count>0'],
  },
};

function recordUpstream(res) {
  const upstream = res.headers['X-Upstream-Replica'] || '';
  if (upstream.includes(':8081')) {
    replica1Hits.add(1);
  } else if (upstream.includes(':8082')) {
    replica2Hits.add(1);
  }
  if (res.status >= 500) {
    unexpected5xx.add(1);
  }
}

export function setup() {
  for (let i = 0; i < 30; i++) {
    const ready = http.get(`${api}/actuator/health/readiness`);
    if (ready.status === 200) {
      break;
    }
  }

  const studios = [];
  const studioNames = ['Alpha Clayworks', 'Beta Kiln Collective', 'Gamma Pottery Co', 'Delta Mud Studio'];
  const stages = ['BISQUE_FIRED', 'READY'];

  for (let s = 0; s < studioNames.length; s++) {
    const mintRes = http.get(
      `${oidc}/mint?sub=bench-owner-${s}&name=Owner+${s}&email=owner${s}@bench.test`,
    );
    if (mintRes.status !== 200) {
      throw new Error(`Failed to mint JWT: ${mintRes.status} ${mintRes.body}`);
    }
    const jwt = mintRes.json('token');
    const authHeaders = {
      Authorization: `Bearer ${jwt}`,
      'Content-Type': 'application/json',
    };

    const createRes = http.post(
      `${api}/api/v1/studios`,
      JSON.stringify({
        name: studioNames[s],
        unitSystem: 'US_CUSTOMARY',
        timeZone: 'America/Chicago',
        country: 'US',
      }),
      { headers: authHeaders },
    );
    if (createRes.status !== 201) {
      throw new Error(`Failed to create studio ${s}: ${createRes.status} ${createRes.body}`);
    }
    const studioId = createRes.json('id');

    // Seed pieces across stages so RLS B-tree indexes have realistic multi-tenant cardinality
    const batchSize = 25;
    let hotPieceId = '';
    for (let offset = 0; offset < seedPiecesPerStudio; offset += batchSize) {
      const batch = [];
      const count = Math.min(batchSize, seedPiecesPerStudio - offset);
      for (let k = 0; k < count; k++) {
        const idx = offset + k + 1;
        batch.push([
          'POST',
          `${api}/api/v1/studios/${studioId}/pieces`,
          JSON.stringify({
            description: `Stoneware vessel #${idx} (${studioNames[s]})`,
            clayBody: idx % 2 === 0 ? 'B-Mix 5' : 'Speckled Buff',
            makerMark: `S${s}`,
            size: {},
          }),
          { headers: authHeaders },
        ]);
      }
      const responses = http.batch(batch);
      for (let r = 0; r < responses.length; r++) {
        if (responses[r].status !== 201) {
          throw new Error(`Seed piece failed: ${responses[r].status}`);
        }
        const pid = responses[r].json('id');
        if (!hotPieceId) {
          hotPieceId = pid;
        } else if ((offset + r) % 3 !== 0) {
          // Move ~2/3 of pieces out of RECEIVED so stage=RECEIVED selectivity is ~33%
          const targetStage = stages[(offset + r) % stages.length];
          http.post(
            `${api}/api/v1/studios/${studioId}/pieces/${pid}/moves`,
            JSON.stringify({ to: targetStage, expectedVersion: 0 }),
            { headers: authHeaders },
          );
        }
      }
    }

    // Issue a personal API token (read scope) for Studio 0 to test multi-replica Bucket4j limits
    let readApiToken = '';
    if (s === 0) {
      const tokRes = http.post(
        `${api}/api/v1/studios/${studioId}/api-tokens`,
        JSON.stringify({
          name: 'k6 multi-replica burst',
          scopes: ['read'],
          expiresInDays: 30,
        }),
        { headers: authHeaders },
      );
      if (tokRes.status !== 201) {
        throw new Error(`Token creation failed: ${tokRes.status} ${tokRes.body}`);
      }
      readApiToken = tokRes.json('secret');
    }

    studios.push({ studioId, jwt, hotPieceId, studioName: studioNames[s], readApiToken });
  }

  return { studios };
}

export function rlsReads(data) {
  const idx = (__VU + __ITER) % data.studios.length;
  const tenant = data.studios[idx];
  const otherTenant = data.studios[(idx + 1) % data.studios.length];
  const headers = { Authorization: `Bearer ${tenant.jwt}` };

  const listPath = useStageFilter
    ? `${api}/api/v1/studios/${tenant.studioId}/pieces?stage=RECEIVED`
    : `${api}/api/v1/studios/${tenant.studioId}/pieces`;

  const res = http.get(listPath, { headers });
  recordUpstream(res);
  rlsReadLatency.add(res.timings.duration);

  check(res, {
    'RLS list is 200': (r) => r.status === 200,
    'RLS returns only tenant rows': (r) => {
      if (r.status !== 200) return false;
      const body = r.body || '';
      return !body.includes(otherTenant.studioName);
    },
  });

  // Every 20th read iteration verifies cross-tenant isolation (tenant JWT probing another studio)
  if (__ITER % 20 === 0) {
    const cross = http.get(`${api}/api/v1/studios/${otherTenant.studioId}/pieces`, {
      headers,
      responseCallback: http.expectedStatuses(403),
    });
    recordUpstream(cross);
    if (cross.status === 403) {
      crossTenantBlocked.add(1);
    }
    check(cross, { 'cross-tenant probe blocked with 403': (r) => r.status === 403 });
  }
}

export function rlsWritesAndContention(data) {
  const idx = (__VU + __ITER) % data.studios.length;
  const tenant = data.studios[idx];
  const headers = {
    Authorization: `Bearer ${tenant.jwt}`,
    'Content-Type': 'application/json',
  };

  if (__ITER % 4 === 0) {
    // Deliberate optimistic-lock contention across replicas on a shared piece
    const current = http.get(`${api}/api/v1/studios/${tenant.studioId}/pieces/${tenant.hotPieceId}`, {
      headers: { Authorization: `Bearer ${tenant.jwt}` },
    });
    recordUpstream(current);
    if (current.status === 200) {
      const version = current.json('version');
      const nextStages = current.json('nextStages') || [];
      // Attempt move with current or stale version so racing writers trigger @Version 409 Conflict
      const target = nextStages.length > 0 ? nextStages[0] : 'BISQUE_FIRED';
      const moveRes = http.post(
        `${api}/api/v1/studios/${tenant.studioId}/pieces/${tenant.hotPieceId}/moves`,
        JSON.stringify({ to: target, expectedVersion: Math.max(0, version - (__VU % 2)) }),
        {
          headers,
          responseCallback: http.expectedStatuses(200, 400, 409),
        },
      );
      recordUpstream(moveRes);
      contentionLatency.add(moveRes.timings.duration);
      if (moveRes.status === 409 || moveRes.status === 400) {
        optimisticConflicts409.add(1);
      } else if (moveRes.status === 200) {
        optimisticMoves200.add(1);
      }
      check(moveRes, {
        'contention returns 200 or clean 400/409, never 5xx': (r) =>
          r.status === 200 || r.status === 400 || r.status === 409,
      });
    }
    return;
  }

  // Concurrent atomic piece_counter upsert + RLS-enforced INSERT across replicas
  const intakeRes = http.post(
    `${api}/api/v1/studios/${tenant.studioId}/pieces`,
    JSON.stringify({
      description: `Concurrent bowl VU${__VU}-IT${__ITER}`,
      clayBody: 'B-Mix 5',
      makerMark: `V${__VU}`,
      size: {},
    }),
    { headers },
  );
  recordUpstream(intakeRes);
  rlsWriteLatency.add(intakeRes.timings.duration);
  check(intakeRes, {
    'concurrent intake is 201': (r) => r.status === 201,
  });
}

export function replicaTokenBurst(data) {
  const primary = data.studios[0];
  const res = http.get(`${api}/api/v1/studios/${primary.studioId}/kilns`, {
    headers: { Authorization: `Bearer ${primary.readApiToken}` },
    responseCallback: http.expectedStatuses(200, 429),
  });
  recordUpstream(res);
  if (res.status === 429) {
    tokenBurstLimited.add(1);
    check(res, {
      '429 includes Retry-After': (r) => r.headers['Retry-After'] !== undefined,
    });
  } else if (res.status === 200) {
    tokenBurstServed.add(1);
  }
}
