import type {
  FeeSchedule,
  IntakePieceRequest,
  Kiln,
  KilnType,
  MovePieceRequest,
  Piece,
  SaveFeeScheduleRequest,
  SupplyItem,
  Today,
} from '@studiomanager/api-client';
import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import { UI_VARIANT_STORAGE_KEY } from '../uiVariant';
import { aPiece, aStudio, renderApp } from './renderApp';
import { API, capped, server } from './server';

const studio = aStudio({ unitSystem: 'US_CUSTOMARY' });

const aSupplyItem = (overrides: Partial<SupplyItem> = {}): SupplyItem => ({
  id: '9911d4a5-90b3-4f0e-8a51-2e7f5c6d9b99',
  name: 'B-Mix Cone 5',
  category: 'CLAY',
  unit: '25 lb bag',
  onHand: '14',
  onOrder: '0',
  low: false,
  needsOrdering: false,
  salePrice: '22.00',
  version: 0,
  ...overrides,
});

const aToday = (overrides: Partial<Today> = {}): Today => ({
  date: '2026-10-20',
  kilns: [
    {
      id: 'k1',
      name: 'Big Skutt',
      kind: 'ELECTRIC',
      available: false,
      downReason: 'Broken relay',
      totalFirings: 42,
      version: 0,
    },
  ],
  openFirings: [],
  outOfService: [
    {
      id: 'k1',
      name: 'Big Skutt',
      kind: 'ELECTRIC',
      available: false,
      downReason: 'Broken relay',
      totalFirings: 42,
      version: 0,
    },
  ],
  waitingForBisque: 7,
  waitingForGlaze: 3,
  readyForPickup: 5,
  pastHold: 2,
  unclaimed: 0,
  maintenanceDue: [],
  lowStock: [],
  openPurchaseRequests: 0,
  shifts: [],
  uncoveredShifts: [],
  bookings: [],
  openProblems: [],
  ...overrides,
});

describe('UI A/B variants (Classic A vs Workbench B)', () => {
  it('defaults to Classic A, switches to Workbench B, and supports A/B Lab reset and Escape close', async () => {
    server.use(
      http.get(`${API}/api/v1/studios/:studioId`, () => HttpResponse.json(studio)),
      http.get(`${API}/api/v1/studios/:studioId/pieces`, () => HttpResponse.json(capped([aPiece()]))),
    );

    const { user } = renderApp(`/studios/${studio.id}/pieces`);

    expect(await screen.findByRole('heading', { name: 'Drop off a piece' })).toBeInTheDocument();
    expect(document.documentElement.dataset.ui).toBe('a');

    await user.click(screen.getByRole('button', { name: /Workbench B/i }));

    expect(document.documentElement.dataset.ui).toBe('b');
    expect(localStorage.getItem(UI_VARIANT_STORAGE_KEY)).toBe('b');
    expect(screen.queryByRole('heading', { name: 'Drop off a piece' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Drop off a piece/i })).toBeInTheDocument();
    expect(screen.getByText('Studio setup')).toBeInTheDocument();

    // Open A/B Lab popover, verify switch count, reset counts, and dismiss with Escape
    await user.click(screen.getByRole('button', { name: /A\/B Lab/i }));
    const lab = screen.getByRole('region', { name: 'A/B testing lab' });
    expect(within(lab).getByText('Variant switches this session: 1')).toBeInTheDocument();

    await user.click(within(lab).getByRole('button', { name: 'Reset counts' }));
    expect(within(lab).getByText('Variant switches this session: 0')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: 'A/B testing lab' })).not.toBeInTheDocument();
  });

  it('assigns a sticky 50/50 bucket when ?ui=auto is visited', async () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.8);
    try {
      server.use(http.get(`${API}/api/v1/studios/:studioId`, () => HttpResponse.json(studio)));

      renderApp(`/studios/${studio.id}?ui=auto`);
      expect(await screen.findByRole('heading', { name: 'Hello, Clay Collective' })).toBeInTheDocument();
      expect(document.documentElement.dataset.ui).toBe('b');
      expect(localStorage.getItem(UI_VARIANT_STORAGE_KEY)).toBe('b');
    } finally {
      randomSpy.mockRestore();
    }
  });

  it('activates Workbench B from ?ui=b, supports batch shelf moves, and opens the intake drawer', async () => {
    let intakeBody: IntakePieceRequest | undefined;
    const movedIds: string[] = [];
    const lastMoveBody: { current?: MovePieceRequest } = {};
    let pieces: Piece[] = [
      aPiece(),
      aPiece({ id: '88888888-8888-4888-8888-888888888888', number: 43, description: 'Matcha bowl' }),
    ];

    server.use(
      http.get(`${API}/api/v1/studios/:studioId`, () => HttpResponse.json(studio)),
      http.get(`${API}/api/v1/studios/:studioId/pieces`, () => HttpResponse.json(capped(pieces))),
      http.post(`${API}/api/v1/studios/:studioId/pieces`, async ({ request }) => {
        intakeBody = (await request.json()) as IntakePieceRequest;
        const created = aPiece({ id: '22222222-2222-4222-8222-222222222222', number: 77, description: 'Tea bowl' });
        pieces = [created, ...pieces];
        return HttpResponse.json(created, { status: 201 });
      }),
      http.post(`${API}/api/v1/studios/:studioId/pieces/:pieceId/moves`, async ({ params, request }) => {
        const id = String(params.pieceId);
        movedIds.push(id);
        lastMoveBody.current = (await request.json()) as MovePieceRequest;
        const existing = pieces.find((p) => p.id === id) ?? aPiece({ id });
        const updated: Piece = { ...existing, stage: 'BISQUE_FIRED', version: 1, nextStages: ['GLAZED'] };
        pieces = pieces.map((p) => (p.id === id ? updated : p));
        return HttpResponse.json(updated);
      }),
    );

    const { user } = renderApp(`/studios/${studio.id}/pieces?ui=b`);
    expect(await screen.findByText('#42')).toBeInTheDocument();
    expect(screen.getByText('#43')).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: /Select all 2 shown/i }));
    const batchBar = screen.getByRole('region', { name: 'Batch actions' });
    await user.click(within(batchBar).getByRole('button', { name: /Move 2 to Bisque fired/i }));

    await waitFor(() => {
      expect(screen.queryByRole('region', { name: 'Batch actions' })).not.toBeInTheDocument();
    });
    expect(movedIds).toEqual([aPiece().id, '88888888-8888-4888-8888-888888888888']);
    expect(lastMoveBody.current).toEqual({ to: 'BISQUE_FIRED', expectedVersion: 0 });

    await user.click(screen.getByRole('button', { name: /Drop off a piece/i }));
    const dialog = screen.getByRole('dialog', { name: 'Drop off a piece' });
    await user.type(within(dialog).getByLabelText('Description'), 'Tea bowl');
    await user.click(within(dialog).getByRole('button', { name: 'Drop off' }));

    expect(await screen.findByText('Piece 77 is in.')).toBeInTheDocument();
    expect(intakeBody).toEqual({ description: 'Tea bowl', size: {} });
  });

  it('closes only the top Help Guide on Escape when opened over an active drawer, preserving form input', async () => {
    server.use(
      http.get(`${API}/api/v1/studios/:studioId`, () => HttpResponse.json(studio)),
      http.get(`${API}/api/v1/studios/:studioId/pieces`, () => HttpResponse.json(capped([aPiece()]))),
    );

    const { user } = renderApp(`/studios/${studio.id}/pieces?ui=b`);
    expect(await screen.findByText('#42')).toBeInTheDocument();

    // Open intake drawer and type an unsaved description
    await user.click(screen.getByRole('button', { name: /Drop off a piece/i }));
    const intakeDialog = screen.getByRole('dialog', { name: 'Drop off a piece' });
    await user.type(within(intakeDialog).getByLabelText('Description'), 'Tall stoneware vase');

    // Click the contextual (?) button inside the drawer
    await user.click(within(intakeDialog).getByRole('button', { name: 'Help: Dropping off greenware' }));
    const helpDialog = screen.getByRole('dialog', { name: /Studio Help & Reference Guide/i });
    expect(within(helpDialog).getByRole('tree')).toBeInTheDocument();

    // Searching in the Help Guide auto-previews the top matching article immediately
    await user.type(within(helpDialog).getByLabelText('Search help topics'), 'specific gravity');
    expect(within(helpDialog).getByText(/Slurry Specific Gravity helper/i)).toBeInTheDocument();

    // Move focus out of input and press Escape once: Help closes, Intake drawer stays open with text intact
    await user.click(within(helpDialog).getByRole('heading', { name: /Studio Help & Reference Guide/i }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: /Studio Help & Reference Guide/i })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Drop off a piece' })).toBeInTheDocument();
    expect(within(intakeDialog).getByLabelText('Description')).toHaveValue('Tall stoneware vase');

    // Second Escape closes the Intake drawer
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Drop off a piece' })).not.toBeInTheDocument();
  });

  it('hydrates existing studio fees in the Wizard, configures clay & invite links, and adapts for members', async () => {
    let savedFeeBody: SaveFeeScheduleRequest | undefined;
    let createdKiln: { name: string; kind: KilnType; maxPiecesPerMember?: number } | undefined;
    let createdSupply: { name: string; category: string; salePrice?: string } | undefined;

    const existingFees: FeeSchedule = {
      version: 2,
      ruleType: 'PER_VOLUME',
      unit: 'CUBIC_INCH',
      rate: '0.06',
      rounding: 'HALF_UNIT',
      minimum: '3.50',
      taxCategory: 'FIRING_SERVICE',
    };

    server.use(
      http.get(`${API}/api/v1/studios/:studioId`, () => HttpResponse.json(studio)),
      http.get(`${API}/api/v1/studios/:studioId/fee-schedule`, () => HttpResponse.json(existingFees)),
      http.put(`${API}/api/v1/studios/:studioId/fee-schedule`, async ({ request }) => {
        savedFeeBody = (await request.json()) as SaveFeeScheduleRequest;
        return HttpResponse.json({ ...existingFees, ...savedFeeBody, version: 3 });
      }),
      http.get(`${API}/api/v1/studios/:studioId/piece-policy`, () => HttpResponse.json({ holdDays: 21 })),
      http.put(`${API}/api/v1/studios/:studioId/piece-policy`, async ({ request }) => {
        const body = (await request.json()) as { holdDays: number };
        return HttpResponse.json({ holdDays: body.holdDays });
      }),
      http.get(`${API}/api/v1/studios/:studioId/kilns`, () => HttpResponse.json([])),
      http.post(`${API}/api/v1/studios/:studioId/kilns`, async ({ request }) => {
        createdKiln = (await request.json()) as { name: string; kind: KilnType; maxPiecesPerMember?: number };
        return HttpResponse.json(
          { id: 'k-new', name: createdKiln.name, kind: createdKiln.kind, available: true, totalFirings: 0 },
          { status: 201 },
        );
      }),
      http.post(`${API}/api/v1/studios/:studioId/supplies`, async ({ request }) => {
        createdSupply = (await request.json()) as { name: string; category: string; salePrice?: string };
        return HttpResponse.json(aSupplyItem({ name: createdSupply.name }), { status: 201 });
      }),
      http.post(`${API}/api/v1/studios/:studioId/invites`, () =>
        HttpResponse.json({
          id: 'inv-1',
          code: 'join-clay-99',
          role: 'MEMBER',
          expiresAt: '2026-11-15T12:00:00Z',
          expired: false,
        }),
      ),
    );

    const { user } = renderApp(`/studios/${studio.id}?ui=b`);
    expect(await screen.findByText('New to Studio Manager?')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Start wizard/i }));
    expect(screen.getByRole('dialog', { name: 'How your pottery studio flows' })).toBeInTheDocument();

    // Step 2: Hydrates saved fee rate (0.06) and hold days (21), then switches to By weight preset
    await user.click(screen.getByRole('button', { name: /Next step/i }));
    expect(await screen.findByText(/version 2 · 21-day pickup hold/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Rate \(USD\)/i)).toHaveValue('0.06');
    expect(screen.getByLabelText(/Pickup hold \(days\)/i)).toHaveValue(21);

    await user.click(screen.getByRole('button', { name: /By weight/i }));
    await user.click(screen.getByRole('button', { name: /Save fees & hold policy/i }));
    expect(await screen.findByText('Saved firing fee rule and pickup hold window.')).toBeInTheDocument();
    expect(savedFeeBody?.ruleType).toBe('PER_WEIGHT');

    // Step 3: Add kiln
    await user.click(screen.getByRole('button', { name: /Next step/i }));
    await user.click(screen.getByRole('button', { name: /Add kiln/i }));
    await waitFor(() => expect(createdKiln?.name).toBe('Kiln 1 (Skutt 1027)'));

    // Step 4: Choose Speckled Buff template and stock item
    await user.click(screen.getByRole('button', { name: /Next step/i }));
    await user.click(screen.getByRole('button', { name: 'Speckled Buff' }));
    await user.click(screen.getByRole('button', { name: /Add stocked item/i }));
    await waitFor(() => expect(createdSupply?.name).toBe('Speckled Buff'));

    // Step 5: Generate invite link and finish — onboarding card disappears immediately
    await user.click(screen.getByRole('button', { name: /Next step/i }));
    await user.click(screen.getByRole('button', { name: /Create a member invite link/i }));
    expect(await screen.findByDisplayValue(/\/invites\/join-clay-99/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Finish & start working/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('New to Studio Manager?')).not.toBeInTheDocument();
  });

  it('shows the 3-step member tour when a regular member opens the Setup & Feature Tour', async () => {
    const memberStudio = aStudio({ ...studio, myRole: 'MEMBER' });
    server.use(http.get(`${API}/api/v1/studios/:studioId`, () => HttpResponse.json(memberStudio)));

    const { user } = renderApp(`/studios/${studio.id}?ui=b`);
    expect(await screen.findByRole('heading', { name: 'Hello, Clay Collective' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Start wizard/i }));
    const wizard = screen.getByRole('dialog', { name: 'Welcome to the studio' });
    expect(within(wizard).getByText(/Step 1 of 3/)).toBeInTheDocument();
    expect(within(wizard).getByRole('button', { name: /2\. Your Pots/i })).toBeInTheDocument();
    expect(within(wizard).queryByRole('button', { name: /Fees & Pickup/i })).not.toBeInTheDocument();
  });

  it('supports G-chords, ? help, N drop-off, Ctrl+K navigation, and ignores chords inside inputs', async () => {
    let soldPayload: { memberId: string; quantity: string } | undefined;
    server.use(
      http.get(`${API}/api/v1/studios/:studioId`, () => HttpResponse.json(studio)),
      http.get(`${API}/api/v1/studios/:studioId/supplies`, () => HttpResponse.json([aSupplyItem()])),
      http.get(`${API}/api/v1/studios/:studioId/purchase-requests`, () => HttpResponse.json([])),
      http.get(`${API}/api/v1/studios/:studioId/invoices`, () => HttpResponse.json(capped([]))),
      http.get(`${API}/api/v1/studios/:studioId/today`, () => HttpResponse.json(aToday())),
      http.get(`${API}/api/v1/studios/:studioId/pieces`, () => HttpResponse.json(capped([aPiece()]))),
      http.get(`${API}/api/v1/studios/:studioId/balances`, () => HttpResponse.json([])),
      http.get(`${API}/api/v1/studios/:studioId/stored-values`, () => HttpResponse.json(capped([]))),
      http.get(`${API}/api/v1/studios/:studioId/clearing`, () => HttpResponse.json([])),
      http.get(`${API}/api/v1/studios/:studioId/payouts`, () => HttpResponse.json(capped([]))),
      http.get(`${API}/api/v1/studios/:studioId/members`, () =>
        HttpResponse.json([{ accountId: 'm1', displayName: 'Maya Member', role: 'MEMBER', duties: [] }]),
      ),
      http.post(`${API}/api/v1/studios/:studioId/supplies/:itemId/sales`, async ({ request }) => {
        soldPayload = (await request.json()) as { memberId: string; quantity: string };
        return new HttpResponse(null, { status: 204 });
      }),
    );

    const { user } = renderApp(`/studios/${studio.id}/supplies?ui=b`);
    expect(await screen.findByText('B-Mix Cone 5')).toBeInTheDocument();

    // "/" focuses search; typing "gt" inside the search box does NOT trigger G+T navigation
    await user.keyboard('/');
    const searchBox = screen.getByLabelText('Search supplies');
    expect(searchBox).toHaveFocus();
    await user.keyboard('gt');
    expect(searchBox).toHaveValue('gt');

    // Counter POS tab + ×2 quick chip
    await user.click(screen.getByRole('tab', { name: /Sell to member/i }));
    await user.selectOptions(screen.getByLabelText('Member'), 'm1');
    await user.click(screen.getByRole('button', { name: '×2' }));
    expect(screen.getByText('$44.00')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Charge member/i }));
    expect(await screen.findByText(/Charged 2 × B-Mix Cone 5/)).toBeInTheDocument();
    expect(soldPayload).toEqual({ memberId: 'm1', quantity: '2' });

    // "?" opens Help Guide to Clay & material inventory, Escape closes it
    await user.keyboard('?');
    expect(screen.getByRole('dialog', { name: /Studio Help & Reference Guide/i })).toBeInTheDocument();
    await user.keyboard('{Escape}');

    // G then T jumps to Today's Floor, rendering KPI strip and actionable Needs attention links
    await user.keyboard('gt');
    expect(await screen.findByText('Waiting bisque')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Inspect kiln/i })).toBeInTheDocument();

    // N jumps from Today to Pieces with the Drop off a piece drawer open
    await user.keyboard('n');
    expect(await screen.findByRole('dialog', { name: 'Drop off a piece' })).toBeInTheDocument();
    await user.keyboard('{Escape}');

    // Ctrl+K -> type "money" -> Enter jumps to Money and switches tabs
    await user.keyboard('{Control>}k{/Control}');
    const cmdDialog = screen.getByRole('dialog', { name: /Quick Command & Jump Bar/i });
    await user.type(within(cmdDialog).getByLabelText('Type a command or page name'), 'money');
    await user.keyboard('{Enter}');

    expect(await screen.findByRole('heading', { name: 'Money' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Bookkeeper export/i }));
    expect(screen.getByRole('heading', { name: 'Export for your bookkeeper' })).toBeInTheDocument();
  });

  it('renders Workbench piece stepper, kiln cone chips, and auto-closing Calendar booking modal', async () => {
    const kiln: Kiln = {
      id: 'k1',
      name: 'Cone 6 Skutt',
      kind: 'ELECTRIC',
      available: true,
      totalFirings: 18,
      maxPiecesPerMember: 6,
      version: 0,
    };
    let booked = false;

    server.use(
      http.get(`${API}/api/v1/studios/:studioId`, () => HttpResponse.json(studio)),
      http.get(`${API}/api/v1/studios/:studioId/pieces/:pieceId`, () =>
        HttpResponse.json(aPiece({ stage: 'GLAZED', nextStages: ['READY'] })),
      ),
      http.get(`${API}/api/v1/studios/:studioId/kilns`, () => HttpResponse.json([kiln])),
      http.get(`${API}/api/v1/studios/:studioId/kilns/:kilnId/firings`, () => HttpResponse.json(capped([]))),
      http.get(`${API}/api/v1/studios/:studioId/kilns/:kilnId/queue`, () => HttpResponse.json(capped([]))),
      http.get(`${API}/api/v1/studios/:studioId/bookings`, () => HttpResponse.json(capped([]))),
      http.get(`${API}/api/v1/studios/:studioId/resources`, () =>
        HttpResponse.json([{ id: 'r1', name: 'Wheel Room', kind: 'WHEEL_ROOM', capacity: 8, version: 0 }]),
      ),
      http.post(`${API}/api/v1/studios/:studioId/bookings`, () => {
        booked = true;
        return HttpResponse.json(
          {
            id: 'b1',
            resourceId: 'r1',
            resourceName: 'Wheel Room',
            kind: 'RESERVATION',
            title: 'Wheel practice',
            startsAt: '2026-10-21T14:00:00Z',
            endsAt: '2026-10-21T16:00:00Z',
            mine: true,
          },
          { status: 201 },
        );
      }),
    );

    // 1. Piece detail pipeline stepper
    const { user, router } = renderApp(`/studios/${studio.id}/pieces/${aPiece().id}?ui=b`);
    const stepper = await screen.findByRole('list', { name: 'Firing pipeline progress' });
    expect(within(stepper).getByText('Glazed').closest('li')).toHaveClass('current');
    expect(within(stepper).getByText('Bisque fired').closest('li')).toHaveClass('done');

    // 2. Kiln detail tabs & quick cone chips
    await router.navigate({ to: '/studios/$studioId/kilns/$kilnId', params: { studioId: studio.id, kilnId: kiln.id } });
    expect(await screen.findByRole('heading', { name: 'Cone 6 Skutt' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cone 04' }));
    expect(screen.getByLabelText('Cone')).toHaveValue('04');

    // 3. Calendar booking modal auto-closes on submit
    await router.navigate({ to: '/studios/$studioId/calendar', params: { studioId: studio.id } });
    await user.click(await screen.findByRole('button', { name: /Book space/i }));
    const bookingModal = screen.getByRole('dialog', { name: 'Book studio space' });
    await user.type(within(bookingModal).getByLabelText('From'), '2026-10-21T14:00');
    await user.type(within(bookingModal).getByLabelText('Until'), '2026-10-21T16:00');
    await user.click(within(bookingModal).getByRole('button', { name: 'Book it' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Book studio space' })).not.toBeInTheDocument();
    });
    expect(booked).toBe(true);
  });

  it('prints ware-board firing slips, shows shelf notes, and looks up #piece numbers in Ctrl+K', async () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const pieceOnShelfB2 = aPiece({
      stage: 'READY',
      nextStages: ['PICKED_UP'],
      clayBody: 'Speckled Buff',
      makerMark: 'MM',
      timeline: [
        ...aPiece().timeline,
        {
          from: 'GLAZED',
          to: 'READY',
          note: 'Shelf B2',
          actorAccountId: 'a2',
          actorName: 'Olive',
          actorKind: 'PERSON',
          occurredAt: '2026-10-21T10:00:00Z',
        },
      ],
    });

    server.use(
      http.get(`${API}/api/v1/studios/:studioId`, () => HttpResponse.json(studio)),
      http.get(`${API}/api/v1/studios/:studioId/pieces`, () => HttpResponse.json(capped([pieceOnShelfB2]))),
      http.get(`${API}/api/v1/studios/:studioId/pieces/:pieceId`, () => HttpResponse.json(pieceOnShelfB2)),
    );

    try {
      const { user, router } = renderApp(`/studios/${studio.id}/pieces?ui=b`);

      // Shelf note appears right on the piece card and filters cleanly
      expect(await screen.findByText('Shelf B2')).toBeInTheDocument();
      const searchBox = screen.getByLabelText('Search pieces');
      await user.type(searchBox, 'Shelf B2');
      expect(screen.getByText('#42')).toBeInTheDocument();
      await user.clear(searchBox);

      // Select piece and open printable ware-board slip modal
      await user.click(screen.getByRole('checkbox', { name: 'Select piece 42' }));
      const batchBar = screen.getByRole('region', { name: 'Batch actions' });
      await user.click(within(batchBar).getByRole('button', { name: /Print 1 slip/i }));

      const slipModal = screen.getByRole('dialog', { name: 'Firing slip for piece #42' });
      expect(within(slipModal).getByText('Speckled Buff')).toBeInTheDocument();
      expect(within(slipModal).getByText(/Shelf \/ firing note: Shelf B2/)).toBeInTheDocument();
      await user.click(within(slipModal).getByRole('button', { name: /Print now/i }));
      expect(printSpy).toHaveBeenCalledOnce();
      await user.click(within(slipModal).getByRole('button', { name: 'Close' }));

      // Ctrl+K instant #42 lookup jumps directly to Piece 42 detail page
      await user.keyboard('{Control>}k{/Control}');
      const cmdDialog = screen.getByRole('dialog', { name: /Quick Command & Jump Bar/i });
      await user.type(within(cmdDialog).getByLabelText('Type a command or page name'), '#42');
      expect(within(cmdDialog).getByText('Piece #42: Lidded jar')).toBeInTheDocument();
      await user.keyboard('{Enter}');

      expect(await screen.findByRole('heading', { name: 'Piece 42: Lidded jar' })).toBeInTheDocument();
      expect(router.state.location.pathname).toBe(`/studios/${studio.id}/pieces/${pieceOnShelfB2.id}`);
      expect(screen.getByRole('button', { name: /Print slip/i })).toBeInTheDocument();
    } finally {
      printSpy.mockRestore();
    }
  });

  it('supports Workbench glaze quick-batch chips and tabbed Payables KPIs', async () => {
    let batchQuery = '';
    server.use(
      http.get(`${API}/api/v1/studios/:studioId`, () => HttpResponse.json(studio)),
      http.get(`${API}/api/v1/studios/:studioId/glazes/:glazeId`, () =>
        HttpResponse.json({
          id: 'g1',
          ownerKind: 'STUDIO',
          name: 'Floating Blue',
          cone: '6',
          atmosphere: 'OXIDATION',
          foodSurface: true,
          targetSpecificGravity: '1.46',
          sharedWithStudio: false,
          source: 'MANUAL',
          lines: [
            { kind: 'BASE', material: 'Nepheline Syenite', amount: '50', unit: 'PARTS' },
            { kind: 'BASE', material: 'Silica', amount: '30', unit: 'PARTS' },
            { kind: 'BASE', material: 'Whiting', amount: '20', unit: 'PARTS' },
          ],
          canEdit: true,
          version: 1,
          updatedAt: '2026-11-05T12:00:00Z',
        }),
      ),
      http.get(`${API}/api/v1/studios/:studioId/glazes/:glazeId/batch`, ({ request }) => {
        batchQuery = new URL(request.url).search;
        return HttpResponse.json({
          size: '10',
          unit: 'KILOGRAM',
          lines: [{ kind: 'BASE', material: 'Nepheline Syenite', weight: '5.000' }],
          total: '10.000',
        });
      }),
      http.get(`${API}/api/v1/studios/:studioId/payees`, () =>
        HttpResponse.json(
          capped([
            {
              id: 'p1',
              name: 'Ana Ruiz',
              files1099: true,
              consignorShare: '0.6',
              discountsFrom: 'SHARED',
              archived: false,
              owed: '85.00',
            },
          ]),
        ),
      ),
      http.get(`${API}/api/v1/studios/:studioId/consignment-items`, () => HttpResponse.json(capped([]))),
      http.get(`${API}/api/v1/studios/:studioId/consignment-sales`, () => HttpResponse.json(capped([]))),
      http.get(`${API}/api/v1/studios/:studioId/payables/1099-nec`, () =>
        HttpResponse.json({ year: 2026, threshold: '2000', payees: [] }),
      ),
    );

    const { user, router } = renderApp(`/studios/${studio.id}/glazes/g1?ui=b`);
    expect(await screen.findByRole('heading', { name: 'Floating Blue' })).toBeInTheDocument();

    // Tap 10 kg bucket preset chip
    await user.click(screen.getByRole('button', { name: '10 kg bucket' }));
    expect(await screen.findByText('10.000 kg')).toBeInTheDocument();
    expect(batchQuery).toBe('?size=10&unit=KILOGRAM');

    // Switch to Chemistry & UMF tab
    await user.click(screen.getByRole('tab', { name: /Chemistry & UMF/i }));
    expect(await screen.findByRole('heading', { name: 'Chemistry & UMF analysis' })).toBeInTheDocument();

    // Navigate to Workbench Payables and inspect KPIs + tabs
    await router.navigate({ to: '/studios/$studioId/payables', params: { studioId: studio.id } });
    expect(await screen.findByRole('heading', { name: 'Artists and instructors' })).toBeInTheDocument();
    expect(screen.getByText('Total owed now')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Batch payout/i }));
    expect(await screen.findByRole('heading', { name: 'Pay everyone owed' })).toBeInTheDocument();
  });
});
