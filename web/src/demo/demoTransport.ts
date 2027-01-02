import type {
  Booking,
  ChannelRateLimits,
  CreatePurchaseRequestRequest,
  DecidePendingActionRequest,
  DecidePurchaseRequest,
  FeeQuote,
  Firing,
  FiringKind,
  FiringTransitionRequest,
  GlazeBatch,
  GlazeRecipe,
  IntakePieceRequest,
  Invite,
  Kiln,
  KilnAvailabilityRequest,
  LoadKilnRequest,
  MovePieceRequest,
  Piece,
  PieceSize,
  ProblemReport,
  QueueEntry,
  SaveFeeScheduleRequest,
  SaveGlazeRequest,
  SaveInvoiceDraftRequest,
  SaveKilnRequest,
  SaveSupplyRequest,
  ScheduleBoostRequest,
  SellSupplyRequest,
  StockMovementRequest,
  SupplyItem,
  Today,
  WeightUnit,
} from '@studiomanager/api-client';

import { DEMO_STUDIO_ID } from './demoMode';
import { createDemoState, DEMO_OWNER_ID, type DemoState, nextStagesFor } from './demoSeed';

interface Capped<T> {
  items: T[];
  truncated: boolean;
  limit: number;
}

function capped<T>(items: T[], limit = 100): Capped<T> {
  return { items: items.slice(0, limit), truncated: items.length > limit, limit };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function emptyResponse(status = 204): Response {
  return new Response(null, { status });
}

function problemResponse(status: number, title: string, detail: string): Response {
  return new Response(JSON.stringify({ type: 'about:blank', title, status, detail }), {
    status,
    headers: { 'Content-Type': 'application/problem+json' },
  });
}

async function readJson<T>(request: Request): Promise<T> {
  const text = await request.text();
  return (text ? JSON.parse(text) : {}) as T;
}

function computeFee(state: DemoState, size?: PieceSize): FeeQuote {
  const schedule = state.feeSchedule;
  const rate = Number(schedule.rate) || 0.04;
  const minimum = Number(schedule.minimum) || 4;
  let computed = minimum;
  let breakdown = `Minimum fee $${minimum.toFixed(2)}`;

  if (schedule.ruleType === 'FLAT') {
    computed = Math.max(rate, minimum);
    breakdown = `Flat rate $${computed.toFixed(2)}`;
  } else if (schedule.ruleType === 'PER_WEIGHT' && size?.weight) {
    const w = Number(size.weight.value) || 0;
    const raw = w * rate;
    computed = Math.max(raw, minimum);
    breakdown = `${size.weight.value} ${size.weight.unit.toLowerCase()} × $${rate.toFixed(2)} = $${computed.toFixed(2)}`;
  } else if (size?.dimensions) {
    const l = Number(size.dimensions.length) || 0;
    const w = Number(size.dimensions.width) || 0;
    const h = Number(size.dimensions.height) || 0;
    const vol = l * w * h;
    const raw = vol * rate;
    computed = Math.max(raw, minimum);
    breakdown = `${size.dimensions.length} × ${size.dimensions.width} × ${size.dimensions.height} in → ${vol.toFixed(1)} in³ × $${rate.toFixed(2)} = $${computed.toFixed(2)}`;
  }

  return {
    amount: { amount: computed.toFixed(2), currency: state.studio.currency },
    scheduleVersion: schedule.version,
    taxCategory: schedule.taxCategory,
    breakdown,
  };
}

function buildToday(state: DemoState): Today {
  const openFirings = state.firings.filter((f) => f.status === 'LOADING' || f.status === 'FIRING');
  const outOfService = state.kilns.filter((k) => !k.available);
  const waitingForBisque = state.pieces.filter((p) => p.stage === 'RECEIVED').length + 5;
  const waitingForGlaze = state.pieces.filter((p) => p.stage === 'GLAZED').length + 5;
  const readyForPickup = state.pieces.filter((p) => p.stage === 'READY').length + 9;
  const pastHold = 2;
  const unclaimed = state.pieces.filter((p) => p.stage === 'UNCLAIMED').length;
  const maintenanceDue = state.assets.flatMap((a) => a.tasks).filter((t) => t.status === 'DUE' || t.status === 'DUE_SOON');
  const lowStock = state.supplies.filter((s) => s.low && s.needsOrdering);
  const openPurchaseRequests = state.purchaseRequests.filter((r) => r.status === 'REQUESTED').length;
  const openProblems = state.problems.filter((p) => p.open);

  return {
    date: '2026-11-12',
    kilns: state.kilns,
    openFirings,
    outOfService,
    waitingForBisque,
    waitingForGlaze,
    readyForPickup,
    pastHold,
    unclaimed,
    maintenanceDue,
    lowStock,
    openPurchaseRequests,
    shifts: state.shifts,
    uncoveredShifts: state.shifts.filter((s) => s.open || s.offered),
    bookings: state.bookings,
    openProblems,
  };
}

function buildQueue(state: DemoState, kiln: Kiln, kind: FiringKind): QueueEntry[] {
  const wantedStage = kind === 'BISQUE' ? 'RECEIVED' : 'GLAZED';
  const loadedPieceIds = new Set(
    state.firings
      .filter((f) => f.status === 'LOADING' || f.status === 'FIRING')
      .flatMap((f) => (f.kilnId === kiln.id ? f.pieces.map((p) => p.id) : [])),
  );
  const candidates = state.pieces
    .filter((p) => p.stage === wantedStage && !loadedPieceIds.has(p.id))
    .sort((a, b) => a.receivedAt.localeCompare(b.receivedAt));

  const countsByMaker = new Map<string, number>();
  return candidates.map((piece) => {
    const makerKey = piece.makerAccountId;
    const prior = countsByMaker.get(makerKey) ?? 0;
    const cap = kiln.maxPiecesPerMember;
    // Piece #110 models Priya's 7th piece in the load to demonstrate per-member cap enforcement.
    const overDemoCap = cap !== undefined && piece.id === 'p-110';
    const fitsNextLoad = !overDemoCap && (cap === undefined || prior < cap);
    if (fitsNextLoad) {
      countsByMaker.set(makerKey, prior + 1);
    }
    return {
      piece,
      waitingSince: piece.receivedAt,
      fitsNextLoad,
    };
  });
}

function buildGlazeBatch(recipe: GlazeRecipe, sizeStr: string, unit: WeightUnit): GlazeBatch {
  const target = Math.max(Number(sizeStr) || 0, 0);
  const baseLines = recipe.lines.filter((l) => l.kind === 'BASE');
  const additionLines = recipe.lines.filter((l) => l.kind === 'ADDITION');
  const baseSum = baseLines.reduce((acc, l) => acc + (Number(l.amount) || 0), 0) || 100;
  const decimals = unit === 'GRAM' ? 1 : 3;

  const scaledBase = baseLines.map((line) => {
    const weight = ((Number(line.amount) || 0) / baseSum) * target;
    return { kind: 'BASE' as const, material: line.material, weight: weight.toFixed(decimals) };
  });
  const scaledAdditions = additionLines.map((line) => {
    const weight = ((Number(line.amount) || 0) / 100) * target;
    return { kind: 'ADDITION' as const, material: line.material, weight: weight.toFixed(decimals) };
  });
  const allLines = [...scaledBase, ...scaledAdditions];
  const total = allLines.reduce((acc, l) => acc + Number(l.weight), 0);

  return {
    size: String(target),
    unit,
    lines: allLines,
    total: total.toFixed(decimals),
  };
}

export interface DemoTransport {
  fetch: typeof globalThis.fetch;
  reset: () => void;
  getState: () => DemoState;
}

export function createDemoTransport(): DemoTransport {
  let state = createDemoState();
  let idSeq = 500;
  const nextId = (prefix: string) => `${prefix}-${String(++idSeq)}`;

  const reset = () => {
    state = createDemoState();
  };

  const demoFetch: typeof globalThis.fetch = async (input, init) => {
    const request = input instanceof Request ? input : new Request(input, init);
    const method = request.method.toUpperCase();
    const url = new URL(request.url, window.location.origin);
    const { pathname, searchParams } = url;

    if (pathname.startsWith('/actuator/health')) {
      return jsonResponse({ status: 'UP' });
    }

    // --- Account & Identity ---
    if (pathname === '/api/v1/me') {
      return jsonResponse(state.me);
    }
    // Mara is Demo Clay Co.'s only owner and it has other members, so the API would refuse her
    // (ADR 28). The sandbox answers as the API does.
    if (pathname === '/api/v1/me/deactivate' && method === 'POST') {
      return problemResponse(
        409,
        'Conflict',
        `You're the only owner of ${state.studio.name}. Make someone else an owner first, then deactivate.`,
      );
    }
    if (pathname === '/api/v1/me/reactivate' && method === 'POST') {
      return jsonResponse(state.me);
    }
    if (pathname === '/api/v1/me/identities') {
      if (method === 'GET') return jsonResponse(state.identities);
      if (method === 'POST') {
        const created = {
          id: nextId('ident'),
          issuer: 'https://auth.studiomanager.glazecalcapp.com',
          subject: 'github|demo-potter',
          createdAt: new Date().toISOString(),
        };
        state.identities = [...state.identities, created];
        return jsonResponse(created, 201);
      }
    }

    // --- Studios ---
    if (pathname === '/api/v1/studios') {
      if (method === 'GET') return jsonResponse([state.studio]);
      if (method === 'POST') {
        const body = await readJson<{ name?: string }>(request);
        if (body.name?.trim()) {
          state.studio = { ...state.studio, name: body.name.trim() };
        }
        return jsonResponse(state.studio, 201);
      }
    }

    // --- Platform Admin ---
    if (pathname === '/api/v1/admin/rate-limits') {
      return jsonResponse(state.rateLimits);
    }
    if (pathname === '/api/v1/admin/rate-limits/normal') {
      if (method === 'PUT') {
        const normal = await readJson<ChannelRateLimits>(request);
        state.rateLimits = { ...state.rateLimits, normal, override: normal };
        return jsonResponse(state.rateLimits);
      }
      if (method === 'DELETE') {
        const { defaults } = state.rateLimits;
        state.rateLimits = { now: state.rateLimits.now, defaults, normal: defaults, ...(state.rateLimits.boost ? { boost: state.rateLimits.boost } : {}) };
        return jsonResponse(state.rateLimits);
      }
    }
    if (pathname === '/api/v1/admin/rate-limits/boost') {
      if (method === 'PUT') {
        const req = await readJson<ScheduleBoostRequest>(request);
        const start = req.startsAt ?? state.rateLimits.now;
        const end = new Date(new Date(start).getTime() + (req.unlimitedMinutes + req.easingMinutes) * 60_000).toISOString();
        state.rateLimits = {
          ...state.rateLimits,
          boost: {
            startsAt: start,
            endsAt: end,
            ...(req.studioId ? { studioId: req.studioId, studioName: state.studio.name } : {}),
            unlimitedMinutes: req.unlimitedMinutes,
            easingMinutes: req.easingMinutes,
            steps: [
              {
                kind: 'UNLIMITED',
                startsAt: start,
                endsAt: new Date(new Date(start).getTime() + req.unlimitedMinutes * 60_000).toISOString(),
              },
            ],
          },
        };
        return jsonResponse(state.rateLimits);
      }
      if (method === 'DELETE') {
        state.rateLimits = {
          now: state.rateLimits.now,
          defaults: state.rateLimits.defaults,
          normal: state.rateLimits.normal,
          ...(state.rateLimits.override ? { override: state.rateLimits.override } : {}),
        };
        return jsonResponse(state.rateLimits);
      }
    }
    if (pathname === '/api/v1/admin/api-usage') {
      return jsonResponse(state.adminApiUsage);
    }
    if (pathname === '/api/v1/admin/studios') {
      return jsonResponse([{ id: state.studio.id, name: state.studio.name }]);
    }
    if (pathname === '/api/v1/admin/invoice-readers') {
      if (method === 'GET') return jsonResponse(state.adminReaders);
      if (method === 'PUT') {
        const settings = await readJson<DemoState['adminReaders']['settings']>(request);
        state.adminReaders = { ...state.adminReaders, settings, saved: true };
        return jsonResponse(state.adminReaders);
      }
      if (method === 'DELETE') {
        state.adminReaders = { ...state.adminReaders, saved: false };
        return jsonResponse(state.adminReaders);
      }
    }
    if (pathname === '/api/v1/admin/setting-changes') {
      return jsonResponse(state.settingChanges);
    }
    if (pathname === '/api/v1/admin/demo' || pathname === '/api/v1/admin/demo/reset') {
      if (method === 'POST') {
        reset();
        return jsonResponse({
          studioId: DEMO_STUDIO_ID,
          studioName: state.studio.name,
          pieces: state.pieces.length,
          kilns: state.kilns.length,
          firings: state.firings.length,
          glazes: state.glazes.length,
          supplies: state.supplies.length,
        });
      }
      return jsonResponse({ studioId: DEMO_STUDIO_ID, studioName: state.studio.name, exists: true });
    }
    if (pathname === '/api/v1/admin/demo/tokens' && method === 'POST') {
      return jsonResponse(
        {
          studioId: DEMO_STUDIO_ID,
          studioName: state.studio.name,
          name: 'Sandbox demo token',
          secret: 'smpat_demo_sandbox_preview_only_0000',
          expiresAt: '2027-01-01T00:00:00Z',
        },
        201,
      );
    }

    // --- Studio-scoped routes ---
    const studioPrefix = `/api/v1/studios/${DEMO_STUDIO_ID}`;
    if (!pathname.startsWith(studioPrefix)) {
      return problemResponse(404, 'Not Found', `No sandbox studio matches ${pathname}.`);
    }
    const sub = pathname.slice(studioPrefix.length) || '/';

    if (sub === '/' && method === 'GET') {
      return jsonResponse(state.studio);
    }
    if (sub === '/me/permissions') {
      return jsonResponse(state.permissions);
    }
    if (sub === '/my-consignment') {
      return problemResponse(404, 'Not Found', 'No personal consignment record.');
    }
    if (sub === '/today') {
      return jsonResponse(buildToday(state));
    }

    // --- Notifications, Statement & Notices ---
    if (sub === '/notifications') {
      return jsonResponse(capped(state.notifications));
    }
    const notifReadMatch = /^\/notifications\/([^/]+)\/read$/.exec(sub);
    if (notifReadMatch && method === 'POST') {
      const notifId = notifReadMatch[1];
      state.notifications = state.notifications.map((n) =>
        n.id === notifId ? { ...n, readAt: new Date().toISOString() } : n,
      );
      return emptyResponse(204);
    }
    if (sub === '/statement' || sub.startsWith('/statements/')) {
      return jsonResponse(state.statement);
    }
    if (sub === '/notices' && method === 'POST') {
      const body = await readJson<{ title: string; body: string }>(request);
      const created = {
        id: nextId('notif'),
        kind: 'STUDIO_NOTICE' as const,
        title: body.title,
        body: body.body,
        createdAt: new Date().toISOString(),
      };
      state.notifications = [created, ...state.notifications];
      return jsonResponse({ recipients: state.studio.memberCount }, 202);
    }

    // --- Fees & Piece Policy ---
    if (sub === '/fee-schedule') {
      if (method === 'GET') return jsonResponse(state.feeSchedule);
      if (method === 'PUT') {
        const body = await readJson<SaveFeeScheduleRequest>(request);
        state.feeSchedule = {
          ...state.feeSchedule,
          ...body,
          version: state.feeSchedule.version + 1,
        };
        return jsonResponse(state.feeSchedule);
      }
    }
    if (sub === '/fee-quotes' && method === 'POST') {
      const body = await readJson<PieceSize>(request);
      return jsonResponse(computeFee(state, body));
    }
    if (sub === '/piece-policy') {
      if (method === 'GET') return jsonResponse(state.piecePolicy);
      if (method === 'PUT') {
        const body = await readJson<{ holdDays: number }>(request);
        state.piecePolicy = { holdDays: body.holdDays };
        return jsonResponse(state.piecePolicy);
      }
    }

    // --- Pieces ---
    if (sub === '/pieces') {
      if (method === 'GET') {
        const stageFilter = searchParams.get('stage');
        const filtered = stageFilter ? state.pieces.filter((p) => p.stage === stageFilter) : state.pieces;
        return jsonResponse(capped(filtered));
      }
      if (method === 'POST') {
        const body = await readJson<IntakePieceRequest>(request);
        const maker = state.members.find((m) => m.accountId === (body.makerAccountId ?? DEMO_OWNER_ID));
        const makerId = maker?.accountId ?? DEMO_OWNER_ID;
        const makerName = maker?.displayName ?? 'Mara Lindqvist';
        const number = state.nextPieceNumber++;
        const now = new Date().toISOString();
        const created: Piece = {
          id: nextId('piece'),
          number,
          makerAccountId: makerId,
          makerName,
          ...(body.description ? { description: body.description } : {}),
          ...(body.makerMark ? { makerMark: body.makerMark } : {}),
          ...(body.clayBody ? { clayBody: body.clayBody } : {}),
          size: body.size,
          stage: 'RECEIVED',
          fee: computeFee(state, body.size),
          receivedAt: now,
          overdue: false,
          nextStages: nextStagesFor('RECEIVED'),
          version: 0,
          photos: [],
          timeline: [
            {
              to: 'RECEIVED',
              actorAccountId: DEMO_OWNER_ID,
              actorName: 'Mara Lindqvist',
              actorKind: 'PERSON',
              occurredAt: now,
            },
          ],
        };
        state.pieces = [created, ...state.pieces];
        return jsonResponse(created, 201);
      }
    }
    const pieceMatch = /^\/pieces\/([^/]+)$/.exec(sub);
    if (pieceMatch && method === 'GET') {
      const found = state.pieces.find((p) => p.id === pieceMatch[1]);
      return found ? jsonResponse(found) : problemResponse(404, 'Not Found', 'Piece not found.');
    }
    const moveMatch = /^\/pieces\/([^/]+)\/moves$/.exec(sub);
    if (moveMatch && method === 'POST') {
      const pieceId = moveMatch[1];
      const existing = state.pieces.find((p) => p.id === pieceId);
      if (!existing) return problemResponse(404, 'Not Found', 'Piece not found.');
      const body = await readJson<MovePieceRequest>(request);
      const updated: Piece = {
        ...existing,
        stage: body.to,
        nextStages: nextStagesFor(body.to),
        ...(body.to === 'READY' ? { holdUntil: '2026-12-03' } : {}),
        overdue: false,
        version: existing.version + 1,
        timeline: [
          ...existing.timeline,
          {
            from: existing.stage,
            to: body.to,
            ...(body.note ? { note: body.note } : {}),
            actorAccountId: DEMO_OWNER_ID,
            actorName: 'Mara Lindqvist',
            actorKind: 'PERSON',
            occurredAt: new Date().toISOString(),
          },
        ],
      };
      state.pieces = state.pieces.map((p) => (p.id === pieceId ? updated : p));
      return jsonResponse(updated);
    }

    // --- Kilns & Firings ---
    if (sub === '/kilns') {
      if (method === 'GET') return jsonResponse(state.kilns);
      if (method === 'POST') {
        const body = await readJson<SaveKilnRequest>(request);
        const created: Kiln = {
          id: nextId('kiln'),
          name: body.name,
          kind: body.kind,
          ...(body.site ? { site: body.site } : {}),
          ...(body.maxPiecesPerMember !== undefined ? { maxPiecesPerMember: body.maxPiecesPerMember } : {}),
          available: true,
          totalFirings: 0,
          version: 0,
        };
        state.kilns = [...state.kilns, created];
        return jsonResponse(created, 201);
      }
    }
    const kilnAvailMatch = /^\/kilns\/([^/]+)\/availability$/.exec(sub);
    if (kilnAvailMatch && method === 'PUT') {
      const kilnId = kilnAvailMatch[1];
      const existing = state.kilns.find((k) => k.id === kilnId);
      if (!existing) return problemResponse(404, 'Not Found', 'Kiln not found.');
      const body = await readJson<KilnAvailabilityRequest>(request);
      const available = !body.downReason;
      const updated: Kiln = {
        ...existing,
        available,
        ...(body.downReason ? { downReason: body.downReason } : { downReason: undefined }),
        version: existing.version + 1,
      };
      state.kilns = state.kilns.map((k) => (k.id === kilnId ? updated : k));
      return jsonResponse(updated);
    }
    const kilnFiringsMatch = /^\/kilns\/([^/]+)\/firings$/.exec(sub);
    if (kilnFiringsMatch) {
      const kilnId = kilnFiringsMatch[1] ?? '';
      const kiln = state.kilns.find((k) => k.id === kilnId);
      if (!kiln) return problemResponse(404, 'Not Found', 'Kiln not found.');
      if (method === 'GET') {
        return jsonResponse(capped(state.firings.filter((f) => f.kilnId === kilnId)));
      }
      if (method === 'POST') {
        if (!kiln.available) {
          return problemResponse(409, 'Conflict', `${kiln.name} is out of service.`);
        }
        const body = await readJson<LoadKilnRequest>(request);
        const loadedPieces = state.pieces.filter((p) => body.pieceIds.includes(p.id));
        const created: Firing = {
          id: nextId('firing'),
          kilnId,
          kilnName: kiln.name,
          kind: body.kind,
          ...(body.cone ? { cone: body.cone } : {}),
          status: 'LOADING',
          pieceCount: loadedPieces.length,
          createdAt: new Date().toISOString(),
          version: 0,
          pieces: loadedPieces,
        };
        state.firings = [created, ...state.firings];
        return jsonResponse(created, 201);
      }
    }
    const kilnQueueMatch = /^\/kilns\/([^/]+)\/queue$/.exec(sub);
    if (kilnQueueMatch && method === 'GET') {
      const kiln = state.kilns.find((k) => k.id === kilnQueueMatch[1]);
      if (!kiln) return problemResponse(404, 'Not Found', 'Kiln not found.');
      const kind = (searchParams.get('kind') as FiringKind | null) ?? 'BISQUE';
      return jsonResponse(capped(buildQueue(state, kiln, kind)));
    }
    const firingDetailMatch = /^\/firings\/([^/]+)$/.exec(sub);
    if (firingDetailMatch && method === 'GET') {
      const found = state.firings.find((f) => f.id === firingDetailMatch[1]);
      return found ? jsonResponse(found) : problemResponse(404, 'Not Found', 'Firing not found.');
    }
    const firingTransMatch = /^\/firings\/([^/]+)\/transitions$/.exec(sub);
    if (firingTransMatch && method === 'POST') {
      const firingId = firingTransMatch[1];
      const existing = state.firings.find((f) => f.id === firingId);
      if (!existing) return problemResponse(404, 'Not Found', 'Firing not found.');
      const body = await readJson<FiringTransitionRequest>(request);
      const now = new Date().toISOString();
      const updated: Firing = {
        ...existing,
        status: body.to,
        ...(body.to === 'FIRING' ? { startedAt: now } : {}),
        ...(body.notes ? { notes: body.notes } : {}),
        version: existing.version + 1,
      };
      state.firings = state.firings.map((f) => (f.id === firingId ? updated : f));
      if (body.to === 'COMPLETE') {
        const targetStage = existing.kind === 'BISQUE' ? 'BISQUE_FIRED' : 'READY';
        const loadedIds = new Set(existing.pieces.map((p) => p.id));
        state.pieces = state.pieces.map((p) =>
          loadedIds.has(p.id)
            ? {
                ...p,
                stage: targetStage,
                nextStages: nextStagesFor(targetStage),
                ...(targetStage === 'READY' ? { holdUntil: '2026-12-03' } : {}),
                version: p.version + 1,
              }
            : p,
        );
        state.kilns = state.kilns.map((k) =>
          k.id === existing.kilnId ? { ...k, totalFirings: k.totalFirings + 1 } : k,
        );
      }
      return jsonResponse(updated);
    }

    // --- Glaze Book ---
    if (sub === '/glazes') {
      if (method === 'GET') {
        const owner = searchParams.get('owner') ?? 'STUDIO';
        const filtered = state.glazes.filter((g) => {
          if (owner === 'STUDIO') return g.ownerKind === 'STUDIO';
          if (owner === 'MINE') return g.ownerKind === 'MEMBER' && g.ownerAccountId === DEMO_OWNER_ID;
          return g.ownerKind === 'MEMBER' && g.sharedWithStudio;
        });
        return jsonResponse(filtered);
      }
      if (method === 'POST') {
        const body = await readJson<SaveGlazeRequest>(request);
        const ownerKind = body.ownerKind ?? 'STUDIO';
        const created: GlazeRecipe = {
          id: nextId('glaze'),
          ownerKind,
          ...(ownerKind === 'MEMBER' ? { ownerAccountId: DEMO_OWNER_ID, ownerName: 'Mara Lindqvist' } : {}),
          name: body.name,
          ...(body.notes ? { notes: body.notes } : {}),
          ...(body.cone ? { cone: body.cone } : {}),
          ...(body.atmosphere ? { atmosphere: body.atmosphere } : {}),
          foodSurface: body.foodSurface ?? false,
          ...(body.targetSpecificGravity ? { targetSpecificGravity: body.targetSpecificGravity } : {}),
          sharedWithStudio: body.sharedWithStudio ?? ownerKind === 'STUDIO',
          source: 'MANUAL',
          lines: body.lines,
          photos: [],
          canEdit: true,
          version: 0,
          updatedAt: new Date().toISOString(),
        };
        state.glazes = [created, ...state.glazes];
        return jsonResponse(created, 201);
      }
    }
    const glazeDetailMatch = /^\/glazes\/([^/]+)$/.exec(sub);
    if (glazeDetailMatch) {
      const glazeId = glazeDetailMatch[1];
      const existing = state.glazes.find((g) => g.id === glazeId);
      if (!existing) return problemResponse(404, 'Not Found', 'Glaze not found.');
      if (method === 'GET') return jsonResponse(existing);
      if (method === 'PUT') {
        const body = await readJson<Partial<GlazeRecipe>>(request);
        const updated: GlazeRecipe = {
          ...existing,
          ...body,
          version: existing.version + 1,
          updatedAt: new Date().toISOString(),
        };
        state.glazes = state.glazes.map((g) => (g.id === glazeId ? updated : g));
        return jsonResponse(updated);
      }
      if (method === 'DELETE') {
        state.glazes = state.glazes.filter((g) => g.id !== glazeId);
        return emptyResponse(204);
      }
    }
    const glazeBatchMatch = /^\/glazes\/([^/]+)\/batch$/.exec(sub);
    if (glazeBatchMatch && method === 'GET') {
      const existing = state.glazes.find((g) => g.id === glazeBatchMatch[1]);
      if (!existing) return problemResponse(404, 'Not Found', 'Glaze not found.');
      const size = searchParams.get('size') ?? '1000';
      const unit = (searchParams.get('unit') as WeightUnit | null) ?? 'GRAM';
      return jsonResponse(buildGlazeBatch(existing, size, unit));
    }
    const glazeMixMatch = /^\/glazes\/([^/]+)\/mixes$/.exec(sub);
    if (glazeMixMatch && method === 'GET') {
      return jsonResponse(capped(state.glazeMixes.filter((m) => m.recipeId === glazeMixMatch[1])));
    }
    if (sub === '/glazecalc') {
      return jsonResponse(state.glazecalc);
    }

    // --- Supplies, Counter POS & Invoices ---
    if (sub === '/supplies') {
      if (method === 'GET') return jsonResponse(state.supplies);
      if (method === 'POST') {
        const body = await readJson<SaveSupplyRequest>(request);
        const created: SupplyItem = {
          id: nextId('sup'),
          name: body.name,
          category: body.category,
          unit: body.unit,
          ...(body.supplier ? { supplier: body.supplier } : {}),
          ...(body.parLevel ? { parLevel: body.parLevel } : {}),
          ...(body.reorderQuantity ? { reorderQuantity: body.reorderQuantity } : {}),
          ...(body.salePrice ? { salePrice: body.salePrice } : {}),
          onHand: '0',
          onOrder: '0',
          low: false,
          needsOrdering: false,
          version: 0,
        };
        state.supplies = [...state.supplies, created];
        return jsonResponse(created, 201);
      }
    }
    const supplyMoveMatch = /^\/supplies\/([^/]+)\/movements$/.exec(sub);
    if (supplyMoveMatch && method === 'POST') {
      const itemId = supplyMoveMatch[1];
      const item = state.supplies.find((s) => s.id === itemId);
      if (!item) return problemResponse(404, 'Not Found', 'Supply item not found.');
      const body = await readJson<StockMovementRequest>(request);
      const qty = Number(body.quantity) || 0;
      const current = Number(item.onHand) || 0;
      const next =
        body.kind === 'RECEIVED' ? current + qty : body.kind === 'USED' ? Math.max(0, current - qty) : qty;
      const par = item.parLevel ? Number(item.parLevel) : undefined;
      const low = par !== undefined ? next < par : false;
      const updated: SupplyItem = {
        ...item,
        onHand: String(next),
        low,
        needsOrdering: low && Number(item.onOrder) === 0,
        version: item.version + 1,
      };
      state.supplies = state.supplies.map((s) => (s.id === itemId ? updated : s));
      return jsonResponse(updated);
    }
    const supplySaleMatch = /^\/supplies\/([^/]+)\/sales$/.exec(sub);
    if (supplySaleMatch && method === 'POST') {
      const itemId = supplySaleMatch[1];
      const item = state.supplies.find((s) => s.id === itemId);
      if (!item) return problemResponse(404, 'Not Found', 'Supply item not found.');
      const body = await readJson<SellSupplyRequest>(request);
      const qty = Number(body.quantity) || 1;
      const nextOnHand = Math.max(0, (Number(item.onHand) || 0) - qty);
      const par = item.parLevel ? Number(item.parLevel) : undefined;
      const low = par !== undefined ? nextOnHand < par : false;
      state.supplies = state.supplies.map((s) =>
        s.id === itemId ? { ...s, onHand: String(nextOnHand), low, needsOrdering: low, version: s.version + 1 } : s,
      );
      const charge = qty * (Number(item.salePrice) || 0);
      const member = state.members.find((m) => m.accountId === body.memberId);
      const existingBal = state.balances.find((b) => b.memberId === body.memberId);
      if (existingBal) {
        state.balances = state.balances.map((b) =>
          b.memberId === body.memberId ? { ...b, owed: (Number(b.owed) + charge).toFixed(2) } : b,
        );
      } else {
        state.balances = [
          ...state.balances,
          { memberId: body.memberId, memberName: member?.displayName, owed: charge.toFixed(2) },
        ];
      }
      return emptyResponse(204);
    }
    if (sub === '/purchase-requests') {
      if (method === 'GET') return jsonResponse(state.purchaseRequests);
      if (method === 'POST') {
        const body = await readJson<CreatePurchaseRequestRequest>(request);
        const item = state.supplies.find((s) => s.id === body.itemId);
        const created = {
          id: nextId('pr'),
          itemId: body.itemId,
          itemName: item?.name ?? 'Supply item',
          quantity: body.quantity ?? item?.reorderQuantity ?? '1',
          ...(body.note ? { note: body.note } : {}),
          status: 'REQUESTED' as const,
          requestedBy: DEMO_OWNER_ID,
          requestedByName: 'Mara Lindqvist',
          requestedAt: new Date().toISOString(),
          version: 0,
        };
        state.purchaseRequests = [created, ...state.purchaseRequests];
        return jsonResponse(created, 201);
      }
    }
    const prDecisionMatch = /^\/purchase-requests\/([^/]+)\/decision$/.exec(sub);
    if (prDecisionMatch && method === 'PUT') {
      const prId = prDecisionMatch[1];
      const existing = state.purchaseRequests.find((r) => r.id === prId);
      if (!existing) return problemResponse(404, 'Not Found', 'Purchase request not found.');
      const body = await readJson<DecidePurchaseRequest>(request);
      const updated = {
        ...existing,
        status: body.to,
        decidedByName: 'Mara Lindqvist',
        version: existing.version + 1,
      };
      state.purchaseRequests = state.purchaseRequests.map((r) => (r.id === prId ? updated : r));
      return jsonResponse(updated);
    }

    if (sub === '/invoices' && method === 'GET') {
      return jsonResponse(capped(state.invoices));
    }
    const invoiceMatch = /^\/invoices\/([^/]+)$/.exec(sub);
    if (invoiceMatch) {
      const invId = invoiceMatch[1];
      const existing = state.invoices.find((i) => i.id === invId);
      if (!existing) return problemResponse(404, 'Not Found', 'Invoice not found.');
      if (method === 'GET') return jsonResponse(existing);
      if (method === 'PUT') {
        const body = await readJson<SaveInvoiceDraftRequest>(request);
        const updated = {
          ...existing,
          ...body,
          lines: body.lines.map((l) => ({ ...l })),
          version: existing.version + 1,
        };
        state.invoices = state.invoices.map((i) => (i.id === invId ? updated : i));
        return jsonResponse(updated);
      }
      if (method === 'DELETE') {
        state.invoices = state.invoices.filter((i) => i.id !== invId);
        return emptyResponse(204);
      }
    }
    const invoiceConfirmMatch = /^\/invoices\/([^/]+)\/confirm$/.exec(sub);
    if (invoiceConfirmMatch && method === 'POST') {
      const invId = invoiceConfirmMatch[1];
      const existing = state.invoices.find((i) => i.id === invId);
      if (!existing) return problemResponse(404, 'Not Found', 'Invoice not found.');
      const updated = { ...existing, status: 'CONFIRMED' as const, version: existing.version + 1 };
      state.invoices = state.invoices.map((i) => (i.id === invId ? updated : i));
      for (const line of existing.lines) {
        if (line.supplyItemId && line.quantity) {
          const added = Number(line.quantity) || 0;
          state.supplies = state.supplies.map((s) =>
            s.id === line.supplyItemId
              ? {
                  ...s,
                  onHand: String((Number(s.onHand) || 0) + added),
                  ...(line.unitPrice ? { lastPurchaseUnitPrice: line.unitPrice } : {}),
                  low: false,
                  needsOrdering: false,
                  version: s.version + 1,
                }
              : s,
          );
        }
      }
      return jsonResponse(updated);
    }
    const invoiceCompareMatch = /^\/invoices\/([^/]+)\/compare-readers$/.exec(sub);
    if (invoiceCompareMatch && method === 'POST') {
      return jsonResponse(state.compareReadersResult);
    }

    // --- MCP Pending Actions (Assistant Suggestions) ---
    if (sub === '/pending-actions' && method === 'GET') {
      return jsonResponse(capped(state.pendingActions));
    }
    const actionDecideMatch = /^\/pending-actions\/([^/]+)\/decision$/.exec(sub);
    if (actionDecideMatch && method === 'PUT') {
      const actionId = actionDecideMatch[1];
      const existing = state.pendingActions.find((a) => a.id === actionId);
      if (!existing) return problemResponse(404, 'Not Found', 'Pending action not found.');
      const body = await readJson<DecidePendingActionRequest>(request);
      state.pendingActions = state.pendingActions.filter((a) => a.id !== actionId);

      if (body.decision === 'APPROVED') {
        if (existing.kind === 'PURCHASE_REQUEST' && existing.purchaseRequest) {
          state.purchaseRequests = [
            {
              id: nextId('pr'),
              itemId: existing.purchaseRequest.itemId,
              itemName: existing.subjectName,
              quantity: existing.purchaseRequest.quantity,
              ...(existing.purchaseRequest.note ? { note: existing.purchaseRequest.note } : {}),
              status: 'REQUESTED',
              requestedBy: existing.proposedBy,
              requestedByName: existing.proposedByName,
              ...(existing.proposedViaTokenName ? { requestedViaToken: existing.proposedViaTokenName } : {}),
              requestedAt: new Date().toISOString(),
              version: 0,
            },
            ...state.purchaseRequests,
          ];
        } else if (existing.kind === 'MAINTENANCE_TASK' && existing.maintenanceTask) {
          const mt = existing.maintenanceTask;
          state.assets = state.assets.map((asset) =>
            asset.id === mt.assetId
              ? {
                  ...asset,
                  tasks: [
                    ...asset.tasks,
                    {
                      id: nextId('mt'),
                      assetId: asset.id,
                      assetName: asset.name,
                      title: mt.title,
                      checklist: [],
                      ...(mt.everyDays !== undefined ? { everyDays: mt.everyDays } : {}),
                      ...(mt.everyFirings !== undefined ? { everyFirings: mt.everyFirings } : {}),
                      lastDoneAt: new Date().toISOString(),
                      status: 'OK',
                      version: 0,
                    },
                  ],
                }
              : asset,
          );
        } else if (existing.kind === 'STUDIO_NOTICE' && existing.studioNotice) {
          state.notifications = [
            {
              id: nextId('notif'),
              kind: 'STUDIO_NOTICE',
              title: existing.studioNotice.title,
              body: existing.studioNotice.body,
              createdAt: new Date().toISOString(),
            },
            ...state.notifications,
          ];
        }
      }

      return jsonResponse({ ...existing, status: body.decision, version: existing.version + 1 });
    }

    // --- Maintenance & Problem Reports ---
    if (sub === '/assets' || sub === '/reportable-assets') {
      return jsonResponse(state.assets);
    }
    if (sub === '/maintenance/my-tasks') {
      return jsonResponse(state.assets.flatMap((a) => a.tasks));
    }
    if (sub === '/maintenance/suggested-tasks') {
      return jsonResponse([]);
    }
    if (sub === '/maintenance/records') {
      return jsonResponse(capped(state.maintenanceRecords));
    }
    if (sub === '/problems') {
      if (method === 'GET') return jsonResponse(capped(state.problems));
      if (method === 'POST') {
        const body = await readJson<{ assetId?: string; description: string }>(request);
        const asset = state.assets.find((a) => a.id === body.assetId);
        const created: ProblemReport = {
          id: nextId('prob'),
          ...(asset ? { assetId: asset.id, assetName: asset.name } : {}),
          description: body.description,
          reportedBy: DEMO_OWNER_ID,
          reportedByName: 'Mara Lindqvist',
          reportedAt: new Date().toISOString(),
          open: true,
          version: 0,
        };
        state.problems = [created, ...state.problems];
        return jsonResponse(created, 201);
      }
    }
    const resolveProbMatch = /^\/problems\/([^/]+)\/resolution$/.exec(sub);
    if (resolveProbMatch && method === 'PUT') {
      const probId = resolveProbMatch[1];
      const existing = state.problems.find((p) => p.id === probId);
      if (!existing) return problemResponse(404, 'Not Found', 'Problem report not found.');
      const body = await readJson<{ resolution?: string }>(request);
      const updated: ProblemReport = {
        ...existing,
        open: false,
        resolvedByName: 'Mara Lindqvist',
        resolvedAt: new Date().toISOString(),
        ...(body.resolution ? { resolution: body.resolution } : {}),
        version: existing.version + 1,
      };
      state.problems = state.problems.map((p) => (p.id === probId ? updated : p));
      return jsonResponse(updated);
    }

    // --- Calendar & Roster ---
    if (sub === '/resources') {
      return jsonResponse(state.resources);
    }
    if (sub === '/bookings') {
      if (method === 'GET') return jsonResponse(capped(state.bookings));
      if (method === 'POST') {
        const body = await readJson<{
          resourceId: string;
          kind?: Booking['kind'];
          title?: string;
          startsAt: string;
          endsAt: string;
        }>(request);
        const resource = state.resources.find((r) => r.id === body.resourceId) ?? state.resources[0];
        if (!resource) return problemResponse(404, 'Not Found', 'Resource not found.');
        const created: Booking = {
          id: nextId('bk'),
          resourceId: resource.id,
          resourceName: resource.name,
          kind: body.kind ?? 'RESERVATION',
          title: body.title?.trim() || 'Open wheel session',
          startsAt: body.startsAt,
          endsAt: body.endsAt,
          accountId: DEMO_OWNER_ID,
          accountName: 'Mara Lindqvist',
          mine: true,
        };
        state.bookings = [...state.bookings, created];
        return jsonResponse(created, 201);
      }
    }
    const cancelBookingMatch = /^\/bookings\/([^/]+)$/.exec(sub);
    if (cancelBookingMatch && method === 'DELETE') {
      state.bookings = state.bookings.filter((b) => b.id !== cancelBookingMatch[1]);
      return emptyResponse(204);
    }
    if (sub === '/shifts') {
      return jsonResponse(capped(state.shifts));
    }
    if (sub === '/hours' || sub.startsWith('/hours/')) {
      return jsonResponse(state.hours);
    }

    // --- Money & Payables ---
    if (sub === '/balances') {
      return jsonResponse(state.balances);
    }
    if (sub === '/payments' && method === 'POST') {
      const body = await readJson<{ memberId: string; amount: string }>(request);
      const paid = Number(body.amount) || 0;
      state.balances = state.balances
        .map((b) => (b.memberId === body.memberId ? { ...b, owed: (Number(b.owed) - paid).toFixed(2) } : b))
        .filter((b) => Number(b.owed) !== 0);
      return emptyResponse(204);
    }
    if (sub === '/stored-values') {
      return jsonResponse(capped(state.storedValues));
    }
    if (sub === '/clearing') {
      return jsonResponse(state.clearing);
    }
    if (sub === '/payouts') {
      return jsonResponse(capped(state.payouts));
    }
    if (sub === '/payees') {
      return jsonResponse(capped(state.payees));
    }
    if (sub.startsWith('/payees/') && sub.endsWith('/statement')) {
      return jsonResponse({ entries: [], truncated: false, limit: 100 });
    }
    if (sub === '/consignment-items') {
      return jsonResponse(capped(state.consignmentItems));
    }
    if (sub === '/consignment-sales') {
      return jsonResponse(capped(state.consignmentSales));
    }
    if (sub === '/payables/1099-nec') {
      return jsonResponse(state.necReport);
    }
    if (sub === '/tax-rates') {
      return jsonResponse(state.taxRates);
    }

    // --- Members, Roles, Settings, Tokens, Webhooks & Activity ---
    if (sub === '/members') {
      return jsonResponse(state.members);
    }
    if (sub === '/duties') {
      return jsonResponse(state.duties);
    }
    if (sub === '/invites') {
      if (method === 'GET') return jsonResponse(state.invites);
      if (method === 'POST') {
        const created: Invite = {
          id: nextId('inv'),
          code: `demo-clay-${String(idSeq)}`,
          role: 'MEMBER',
          roleId: 'role-member',
          roleName: 'Member',
          expiresAt: '2026-12-15T00:00:00Z',
        };
        state.invites = [created, ...state.invites];
        return jsonResponse(created, 201);
      }
    }
    if (sub === '/certification-types') {
      return jsonResponse(state.certificationTypes);
    }
    if (sub === '/certifications') {
      return jsonResponse(state.certifications);
    }
    if (sub === '/billing-contact') {
      return jsonResponse(state.billingContact);
    }
    if (sub === '/roles') {
      return jsonResponse(state.roleCatalogue);
    }
    if (sub === '/assignable-roles') {
      return jsonResponse(state.roles);
    }
    if (sub === '/access-changes') {
      return jsonResponse(capped(state.accessChanges));
    }
    if (sub === '/ai-key') {
      return jsonResponse(state.aiKey);
    }
    if (sub === '/api-tokens') {
      return jsonResponse(state.apiTokens);
    }
    if (sub === '/webhooks') {
      return jsonResponse(state.webhooks);
    }
    if (sub === '/webhooks/event-types') {
      return jsonResponse(state.webhookEventTypes);
    }
    if (sub.startsWith('/webhooks/') && sub.endsWith('/deliveries')) {
      return jsonResponse(capped(state.webhookDeliveries));
    }
    if (sub === '/activity/weekly') {
      return jsonResponse(state.weeklyActivity);
    }

    return problemResponse(404, 'Not Found', `Unhandled sandbox endpoint: ${method} ${pathname}`);
  };

  return {
    fetch: demoFetch,
    reset,
    getState: () => state,
  };
}
