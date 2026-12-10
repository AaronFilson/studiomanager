import { URL } from 'node:url';

export const DEMO_STUDIO_ID = '5d1c0000-0000-4000-8000-000000000001';
export const BIG_SKUTT_ID = '5d1c0000-0000-4000-8000-000000000101';
export const EASY_FIRE_ID = '5d1c0000-0000-4000-8000-000000000102';
export const TEST_KILN_ID = '5d1c0000-0000-4000-8000-000000000103';
export const DEMO_INVOICE_ID = '5d1c0000-0000-4000-8000-000000000401';

const OWNER_PERMISSIONS = [
  'activity.read',
  'glazes.studio.edit',
  'imports.run',
  'invoices.manage',
  'kilns.manage',
  'maintenance.manage',
  'members.invite',
  'members.read',
  'members.role.assign',
  'money.payables.manage',
  'money.read',
  'notices.send',
  'owners.manage',
  'pieces.intake_for_others',
  'pieces.move',
  'proposals.review',
  'schedule.manage',
  'studio.ai_key.manage',
  'studio.export',
  'studio.roles.manage',
  'studio.settings.edit',
  'supplies.manage',
  'supplies.purchase.approve',
  'today.read',
  'webhooks.manage',
];

function svgDataUrl(svg) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

function potThumb({ bg, body, glaze, rim, shape }) {
  const paths = {
    jar: `
      <ellipse cx="40" cy="63" rx="18" ry="4" fill="rgba(0,0,0,0.12)"/>
      <path d="M24 31 C20 40, 21 55, 27 62 L53 62 C59 55, 60 40, 56 31 Z" fill="${body}" stroke="#3a2f28" stroke-width="1.5"/>
      <path d="M24 31 C21 38, 22 46, 25 50 C33 47, 46 51, 55 48 C58 43, 58 37, 56 31 Z" fill="${glaze}"/>
      <rect x="26" y="25" width="28" height="6" rx="2" fill="${rim}" stroke="#3a2f28" stroke-width="1.5"/>
      <circle cx="40" cy="22" r="4" fill="${rim}" stroke="#3a2f28" stroke-width="1.5"/>
    `,
    bowl: `
      <ellipse cx="40" cy="60" rx="20" ry="4" fill="rgba(0,0,0,0.12)"/>
      <path d="M14 34 C16 50, 26 58, 40 58 C54 58, 64 50, 66 34 Z" fill="${body}" stroke="#3a2f28" stroke-width="1.5"/>
      <path d="M14 34 C16 44, 26 49, 40 49 C54 49, 64 44, 66 34 Z" fill="${glaze}"/>
      <ellipse cx="40" cy="34" rx="26" ry="5" fill="${rim}" stroke="#3a2f28" stroke-width="1.5"/>
      <rect x="31" y="57" width="18" height="3" rx="1" fill="${body}" stroke="#3a2f28" stroke-width="1.2"/>
    `,
    teapot: `
      <ellipse cx="40" cy="61" rx="17" ry="4" fill="rgba(0,0,0,0.12)"/>
      <path d="M16 40 L24 37 L24 44 L14 44 Z" fill="${glaze}" stroke="#3a2f28" stroke-width="1.4"/>
      <path d="M55 36 C64 36, 65 50, 55 51" fill="none" stroke="#3a2f28" stroke-width="3.2" stroke-linecap="round"/>
      <ellipse cx="40" cy="46" rx="17" ry="14" fill="${body}" stroke="#3a2f28" stroke-width="1.5"/>
      <path d="M24 44 C26 35, 54 35, 56 44 C49 48, 31 47, 24 44 Z" fill="${glaze}"/>
      <ellipse cx="40" cy="33" rx="10" ry="3" fill="${rim}" stroke="#3a2f28" stroke-width="1.4"/>
      <circle cx="40" cy="29.5" r="2.8" fill="${rim}" stroke="#3a2f28" stroke-width="1.3"/>
    `,
    vase: `
      <ellipse cx="40" cy="64" rx="14" ry="3.5" fill="rgba(0,0,0,0.12)"/>
      <path d="M33 19 L47 19 L45 28 C53 35, 54 52, 48 63 L32 63 C26 52, 27 35, 35 28 Z" fill="${body}" stroke="#3a2f28" stroke-width="1.5"/>
      <path d="M33 19 L47 19 L45 28 C51 33, 52 43, 50 49 C43 46, 36 51, 29 47 C28 40, 30 33, 35 28 Z" fill="${glaze}"/>
    `,
    cup: `
      <ellipse cx="40" cy="62" rx="14" ry="3.5" fill="rgba(0,0,0,0.12)"/>
      <path d="M25 27 L55 27 L51 60 L29 60 Z" fill="${body}" stroke="#3a2f28" stroke-width="1.5"/>
      <path d="M25 27 L55 27 L53 47 C45 49, 34 45, 27 48 Z" fill="${glaze}"/>
      <ellipse cx="40" cy="27" rx="15" ry="3.2" fill="${rim}" stroke="#3a2f28" stroke-width="1.4"/>
    `,
  };
  return svgDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
      <rect width="80" height="80" rx="10" fill="${bg}"/>
      ${paths[shape] ?? paths.jar}
    </svg>
  `);
}

const THUMBS = {
  floatingBlueJar: potThumb({ bg: '#eef3f7', body: '#c7b299', glaze: '#3d6b8c', rim: '#2d526d', shape: 'jar' }),
  speckledBowl: potThumb({ bg: '#f6f0e8', body: '#bfa07a', glaze: '#efe6d8', rim: '#d9cbb8', shape: 'bowl' }),
  budVase: potThumb({ bg: '#f3eee8', body: '#b89672', glaze: '#5b7058', rim: '#485b46', shape: 'vase' }),
  celadonTeapot: potThumb({ bg: '#edf4ef', body: '#e9e6df', glaze: '#9ec1a3', rim: '#88af8e', shape: 'teapot' }),
  tenmokuCup: potThumb({ bg: '#f5efe9', body: '#d8cfc4', glaze: '#3d261c', rim: '#6b3e26', shape: 'cup' }),
};

const INVOICE_SCAN_URL = svgDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" width="640" height="760" viewBox="0 0 640 760">
    <rect width="640" height="760" fill="#faf7f2"/>
    <rect x="24" y="24" width="592" height="712" rx="6" fill="#ffffff" stroke="#d8cfc4" stroke-width="2"/>
    <text x="52" y="74" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="#2b2622">RIVERBEND CLAY SUPPLY</text>
    <text x="52" y="98" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#6b625a">1420 Industrial Way · Tacoma, WA 98421</text>
    <text x="430" y="74" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700" fill="#9a4a1f">INVOICE</text>
    <text x="430" y="98" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">No: RB-20417</text>
    <text x="430" y="118" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">Date: Oct 14, 2026</text>
    <line x1="52" y1="142" x2="588" y2="142" stroke="#e4dcd2" stroke-width="1.5"/>
    <text x="52" y="170" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#6b625a">BILL TO</text>
    <text x="52" y="190" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="600" fill="#2b2622">Demo Clay Co.</text>
    <text x="52" y="210" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#6b625a">Attn: Mara Lindqvist · Kiln &amp; Glaze Room</text>
    <rect x="52" y="240" width="536" height="32" rx="4" fill="#f3ede5"/>
    <text x="64" y="261" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#2b2622">SKU</text>
    <text x="140" y="261" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#2b2622">DESCRIPTION</text>
    <text x="392" y="261" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#2b2622">QTY</text>
    <text x="454" y="261" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#2b2622">PRICE</text>
    <text x="526" y="261" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#2b2622">AMOUNT</text>
    <text x="64" y="302" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">WC-401</text>
    <text x="140" y="302" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">B-Mix 5 cone 5 clay, 50 lb box</text>
    <text x="392" y="302" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">5 box</text>
    <text x="454" y="302" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">$32.50</text>
    <text x="526" y="302" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">$162.50</text>
    <line x1="52" y1="320" x2="588" y2="320" stroke="#efe9e1"/>
    <text x="64" y="352" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">WC-415</text>
    <text x="140" y="352" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">Speckled Buff, 25 lb bag</text>
    <text x="392" y="352" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">2 bag</text>
    <text x="454" y="352" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">$25.00</text>
    <text x="526" y="352" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">$50.00</text>
    <line x1="52" y1="374" x2="588" y2="374" stroke="#e4dcd2" stroke-width="1.5"/>
    <text x="410" y="416" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#6b625a">Subtotal</text>
    <text x="526" y="416" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">$212.50</text>
    <text x="410" y="444" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#6b625a">Pallet freight</text>
    <text x="526" y="444" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">$35.00</text>
    <text x="410" y="472" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#6b625a">Sales tax (8.25%)</text>
    <text x="526" y="472" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#2b2622">$17.53</text>
    <line x1="400" y1="490" x2="588" y2="490" stroke="#2b2622" stroke-width="1.5"/>
    <text x="410" y="518" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" fill="#2b2622">Total Due</text>
    <text x="518" y="518" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" fill="#9a4a1f">$265.03</text>
  </svg>
`);

const STUDIO = {
  id: DEMO_STUDIO_ID,
  name: 'Demo Clay Co.',
  unitSystem: 'US_CUSTOMARY',
  timeZone: 'America/Los_Angeles',
  country: 'US',
  currency: 'USD',
  myRole: 'OWNER',
  memberCount: 18,
  createdAt: '2026-09-01T16:00:00Z',
};

const MEMBERS = [
  { accountId: 'acc-mara', displayName: 'Mara Lindqvist', role: 'OWNER', duties: ['KILN_TECH'] },
  { accountId: 'acc-theo', displayName: 'Theo Okafor', role: 'STAFF', duties: ['KILN_TECH', 'GLAZE_TECH'] },
  { accountId: 'acc-priya', displayName: 'Priya Shah', role: 'MEMBER', duties: [] },
  { accountId: 'acc-sam', displayName: 'Sam Rivera', role: 'MEMBER', duties: [] },
  { accountId: 'acc-jun', displayName: 'Jun Takahashi', role: 'MEMBER', duties: [] },
];

const KILNS = [
  {
    id: BIG_SKUTT_ID,
    name: 'Big Skutt',
    location: 'Kiln room',
    kind: 'ELECTRIC',
    available: true,
    maxPiecesPerMember: 6,
    totalFirings: 48,
    version: 3,
  },
  {
    id: EASY_FIRE_ID,
    name: 'L&L Easy-Fire',
    location: 'Kiln room',
    kind: 'ELECTRIC',
    available: true,
    totalFirings: 31,
    version: 2,
  },
  {
    id: TEST_KILN_ID,
    name: 'Test kiln',
    location: 'Glaze lab',
    kind: 'ELECTRIC',
    available: false,
    downReason: 'Element 2 burned out; replacement on order',
    totalFirings: 92,
    version: 5,
  },
];

function makePiece({
  id,
  number,
  makerId,
  makerName,
  makerMark,
  description,
  clayBody,
  dims,
  stage,
  fee,
  overdue = false,
  holdUntil,
  nextStages,
  thumb,
  note,
}) {
  const [l, w, h] = dims;
  const timeline = [
    {
      to: 'RECEIVED',
      actorAccountId: 'acc-theo',
      actorName: 'Theo Okafor',
      actorKind: 'PERSON',
      occurredAt: '2026-11-01T17:15:00Z',
    },
  ];
  if (stage !== 'RECEIVED') {
    timeline.push({
      from: 'RECEIVED',
      to: stage,
      ...(note ? { note } : {}),
      actorAccountId: 'acc-theo',
      actorName: 'Theo Okafor',
      actorKind: 'PERSON',
      occurredAt: '2026-11-08T14:30:00Z',
    });
  }
  return {
    id,
    number,
    makerAccountId: makerId,
    makerName,
    ...(makerMark ? { makerMark } : {}),
    description,
    clayBody,
    size: { dimensions: { length: l, width: w, height: h, unit: 'INCH' } },
    stage,
    fee: {
      amount: { amount: fee, currency: 'USD' },
      scheduleVersion: 1,
      taxCategory: 'FIRING_SERVICE',
      breakdown: `${l} × ${w} × ${h} in × $0.04/in³`,
    },
    receivedAt: '2026-11-01T17:15:00Z',
    ...(holdUntil ? { holdUntil } : {}),
    overdue,
    nextStages,
    version: 1,
    photos: thumb
      ? [
          {
            id: `photo-${id}`,
            url: thumb,
            thumbnailUrl: thumb,
            stage,
            takenAt: '2026-11-08T14:32:00Z',
          },
        ]
      : [],
    timeline,
  };
}

const PIECES = [
  makePiece({
    id: 'p-103',
    number: 103,
    makerId: 'acc-sam',
    makerName: 'Sam Rivera',
    makerMark: 'SR',
    description: 'Serving bowl',
    clayBody: 'Speckled Buff',
    dims: ['10', '10', '4'],
    stage: 'READY',
    fee: '16.00',
    holdUntil: '2026-11-28',
    nextStages: ['PICKED_UP'],
    thumb: THUMBS.speckledBowl,
    note: 'Shelf B2',
  }),
  makePiece({
    id: 'p-104',
    number: 104,
    makerId: 'acc-priya',
    makerName: 'Priya Shah',
    makerMark: 'PS',
    description: 'Floating Blue lidded jar',
    clayBody: 'B-Mix 5',
    dims: ['5', '5', '7'],
    stage: 'READY',
    fee: '7.00',
    holdUntil: '2026-11-28',
    nextStages: ['PICKED_UP'],
    thumb: THUMBS.floatingBlueJar,
    note: 'Shelf B2',
  }),
  makePiece({
    id: 'p-105',
    number: 105,
    makerId: 'acc-jun',
    makerName: 'Jun Takahashi',
    makerMark: 'JT',
    description: 'Celadon teapot',
    clayBody: 'Porcelain',
    dims: ['7', '5', '6'],
    stage: 'GLAZED',
    fee: '8.40',
    nextStages: ['READY'],
    thumb: THUMBS.celadonTeapot,
    note: 'Glaze cart 1',
  }),
  makePiece({
    id: 'p-106',
    number: 106,
    makerId: 'acc-jun',
    makerName: 'Jun Takahashi',
    makerMark: 'JT',
    description: 'Tenmoku yunomi pair',
    clayBody: 'Porcelain',
    dims: ['4', '4', '4.5'],
    stage: 'BISQUE_FIRED',
    fee: '4.00',
    nextStages: ['GLAZED'],
    thumb: THUMBS.tenmokuCup,
  }),
  makePiece({
    id: 'p-107',
    number: 107,
    makerId: 'acc-sam',
    makerName: 'Sam Rivera',
    makerMark: 'SR',
    description: 'Thrown pitcher',
    clayBody: 'Speckled Buff',
    dims: ['6', '5', '9'],
    stage: 'RECEIVED',
    fee: '10.80',
    nextStages: ['BISQUE_FIRED', 'GLAZED'],
    thumb: THUMBS.budVase,
    note: 'Greenware rack A',
  }),
  makePiece({
    id: 'p-108',
    number: 108,
    makerId: 'acc-priya',
    makerName: 'Priya Shah',
    makerMark: 'PS',
    description: 'Carved spoon rest',
    clayBody: 'B-Mix 5',
    dims: ['5', '3', '1'],
    stage: 'RECEIVED',
    fee: '4.00',
    nextStages: ['BISQUE_FIRED', 'GLAZED'],
  }),
];

const SUPPLIES = [
  {
    id: 'sup-bmix',
    name: 'B-Mix 5 with grog',
    category: 'CLAY',
    unit: '50 lb box',
    supplier: 'Riverbend Clay Supply',
    onHand: '24',
    onOrder: '0',
    parLevel: '10',
    reorderQuantity: '20',
    salePrice: '32.00',
    lastPurchasePrice: '32.50',
    low: false,
    needsOrdering: false,
    version: 2,
  },
  {
    id: 'sup-buff',
    name: 'Speckled Buff',
    category: 'CLAY',
    unit: '25 lb bag',
    supplier: 'Riverbend Clay Supply',
    onHand: '4',
    onOrder: '0',
    parLevel: '8',
    reorderQuantity: '16',
    salePrice: '28.00',
    lastPurchasePrice: '25.00',
    low: true,
    needsOrdering: true,
    version: 1,
  },
  {
    id: 'sup-gb',
    name: 'Gerstley borate',
    category: 'GLAZE_MATERIAL',
    unit: 'lb',
    supplier: 'Bailey Pottery',
    onHand: '6',
    onOrder: '0',
    parLevel: '10',
    reorderQuantity: '25',
    low: true,
    needsOrdering: true,
    version: 1,
  },
  {
    id: 'sup-element',
    name: 'Skutt 1027 element',
    category: 'KILN_SUPPLY',
    unit: 'each',
    supplier: 'Skutt',
    onHand: '0',
    onOrder: '2',
    parLevel: '1',
    reorderQuantity: '2',
    low: true,
    needsOrdering: false,
    version: 3,
  },
];

const PURCHASE_REQUESTS = [
  {
    id: 'pr-1',
    itemId: 'sup-buff',
    itemName: 'Speckled Buff',
    unit: '25 lb bag',
    quantity: '16',
    status: 'REQUESTED',
    note: 'Running low after the Tuesday beginners wheel class.',
    requestedByName: 'Theo Okafor',
    requestedAt: '2026-11-10T09:15:00Z',
    version: 0,
  },
  {
    id: 'pr-2',
    itemId: 'sup-element',
    itemName: 'Skutt 1027 element',
    unit: 'each',
    quantity: '2',
    status: 'ORDERED',
    note: 'For Test kiln element 2 replacement, plus one spare.',
    requestedByName: 'Theo Okafor',
    requestedAt: '2026-11-08T11:40:00Z',
    version: 2,
  },
];

const TODAY = {
  date: '2026-11-12',
  kilns: KILNS,
  openFirings: [
    {
      id: 'f-easy-1',
      kilnId: EASY_FIRE_ID,
      kilnName: 'L&L Easy-Fire',
      kind: 'BISQUE',
      cone: '04',
      status: 'FIRING',
      pieceCount: 8,
      createdAt: '2026-11-12T07:30:00Z',
      startedAt: '2026-11-12T08:00:00Z',
      version: 1,
      pieces: [],
    },
  ],
  outOfService: [KILNS[2]],
  waitingForBisque: 9,
  waitingForGlaze: 6,
  readyForPickup: 11,
  pastHold: 2,
  unclaimed: 0,
  maintenanceDue: [
    {
      id: 'mt-1',
      assetId: 'asset-big-skutt',
      assetName: 'Big Skutt',
      title: 'Vacuum element grooves & inspect thermocouple',
      everyFirings: 25,
      firingsLeft: 0,
      status: 'DUE',
      checklist: ['Vacuum element grooves', 'Inspect thermocouple tip'],
      version: 1,
    },
  ],
  lowStock: [SUPPLIES[1], SUPPLIES[2]],
  openPurchaseRequests: 1,
  shifts: [
    {
      id: 'sh-1',
      title: 'Morning kiln & shelf handover',
      duty: 'KILN_TECH',
      startsAt: '2026-11-12T17:00:00Z',
      endsAt: '2026-11-12T21:00:00Z',
      accountId: 'acc-theo',
      accountName: 'Theo Okafor',
    },
    {
      id: 'sh-2',
      title: 'Evening open-studio monitor',
      duty: 'OPEN_STUDIO',
      startsAt: '2026-11-13T01:00:00Z',
      endsAt: '2026-11-13T04:00:00Z',
      accountId: 'acc-mara',
      accountName: 'Mara Lindqvist',
    },
  ],
  uncoveredShifts: [],
  bookings: [
    {
      id: 'bk-1',
      resourceId: 'res-wheels',
      resourceName: 'Wheel Room (8 wheels)',
      kind: 'CLASS',
      title: 'Intermediate Throwing — Lidded Jars',
      startsAt: '2026-11-12T22:00:00Z',
      endsAt: '2026-11-13T00:30:00Z',
      accountName: 'Theo Okafor',
      mine: false,
    },
  ],
  openProblems: [
    {
      id: 'prob-1',
      assetId: 'asset-wheel-3',
      assetName: 'Wheel 3 (Brent CXC)',
      description: 'Pedal grinds slightly when speeding up past halfway.',
      reportedByName: 'Sam Rivera',
      reportedAt: '2026-11-11T19:20:00Z',
      status: 'OPEN',
      version: 0,
    },
  ],
};

const GLAZE_CURVE = [
  { elapsedMinutes: 0, temp: 72, setpoint: 72 },
  { elapsedMinutes: 90, temp: 248, setpoint: 250 },
  { elapsedMinutes: 210, temp: 890, setpoint: 900 },
  { elapsedMinutes: 360, temp: 1580, setpoint: 1585 },
  { elapsedMinutes: 510, temp: 2085, setpoint: 2090 },
  { elapsedMinutes: 615, temp: 2232, setpoint: 2232 },
  { elapsedMinutes: 630, temp: 2230, setpoint: 2232 },
  { elapsedMinutes: 690, temp: 1840 },
];

const BIG_SKUTT_FIRINGS = [
  {
    id: 'f-skutt-glaze-48',
    kilnId: BIG_SKUTT_ID,
    kilnName: 'Big Skutt',
    kind: 'GLAZE',
    cone: '6',
    status: 'COMPLETE',
    pieceCount: 14,
    createdAt: '2026-11-10T06:00:00Z',
    startedAt: '2026-11-10T06:15:00Z',
    completedAt: '2026-11-10T17:45:00Z',
    notes: "Cone 6 witness bent cleanly at 4 o'clock; Floating Blue ran 3mm as expected.",
    peakTemp: 2232,
    tempUnit: 'F',
    durationMinutes: 690,
    logSource: 'GENESIS',
    temperatureCurve: GLAZE_CURVE,
    version: 3,
    pieces: [PIECES[0], PIECES[1]],
  },
  {
    id: 'f-skutt-bisque-47',
    kilnId: BIG_SKUTT_ID,
    kilnName: 'Big Skutt',
    kind: 'BISQUE',
    cone: '04',
    status: 'COMPLETE',
    pieceCount: 18,
    createdAt: '2026-11-06T07:00:00Z',
    completedAt: '2026-11-06T16:40:00Z',
    notes: '120 °F candle for 2 hours; zero cracks.',
    peakTemp: 1945,
    tempUnit: 'F',
    durationMinutes: 580,
    logSource: 'GENESIS',
    version: 2,
    pieces: [],
  },
];

const BIG_SKUTT_QUEUE = [
  { piece: PIECES[4], waitingSince: '2026-11-03T15:20:00Z', fitsNextLoad: true },
  { piece: PIECES[5], waitingSince: '2026-11-04T11:05:00Z', fitsNextLoad: true },
  {
    piece: makePiece({
      id: 'p-109',
      number: 109,
      makerId: 'acc-jun',
      makerName: 'Jun Takahashi',
      description: 'Fluted porcelain guinomi set (4)',
      clayBody: 'Porcelain',
      dims: ['6', '6', '3'],
      stage: 'RECEIVED',
      fee: '4.32',
      nextStages: ['BISQUE_FIRED'],
    }),
    waitingSince: '2026-11-05T16:40:00Z',
    fitsNextLoad: true,
  },
  {
    piece: makePiece({
      id: 'p-110',
      number: 110,
      makerId: 'acc-priya',
      makerName: 'Priya Shah',
      description: 'Extra test cylinders (7th piece — over per-member cap)',
      clayBody: 'B-Mix 5',
      dims: ['4', '4', '5'],
      stage: 'RECEIVED',
      fee: '4.00',
      nextStages: ['BISQUE_FIRED'],
    }),
    waitingSince: '2026-11-06T18:10:00Z',
    fitsNextLoad: false,
  },
];

const INVOICE_DETAIL = {
  id: DEMO_INVOICE_ID,
  status: 'READY',
  documentType: 'INVOICE',
  fileType: 'PNG',
  fileUrl: INVOICE_SCAN_URL,
  reader: 'CLAUDE',
  vendorName: 'Riverbend Clay Supply',
  invoiceNumber: 'RB-20417',
  invoiceDate: '2026-10-14',
  subtotal: '212.50',
  shipping: '35.00',
  tax: '17.53',
  total: '265.03',
  payableAmount: '265.03',
  lines: [
    {
      description: 'B-Mix 5 cone 5 clay, 50 lb box',
      sku: 'WC-401',
      quantity: '5',
      unit: 'box',
      unitPrice: '32.50',
      lineTotal: '162.50',
      kind: 'ITEM',
      supplyItemId: 'sup-bmix',
      matchSource: 'NAME',
    },
    {
      description: 'Speckled Buff, 25 lb bag',
      sku: 'WC-415',
      quantity: '2',
      unit: 'bag',
      unitPrice: '25.00',
      lineTotal: '50.00',
      kind: 'ITEM',
      supplyItemId: 'sup-buff',
      matchSource: 'NAME',
    },
  ],
  problems: [],
  uploadedBy: 'acc-mara',
  uploadedAt: '2026-11-11T16:10:00Z',
  version: 1,
};

const COMPARE_READERS_RESULT = {
  results: [
    {
      reader: 'CLAUDE',
      outcome: 'READ',
      documentType: 'INVOICE',
      vendorName: 'RIVERBEND CLAY SUPPLY',
      invoiceNumber: 'RB-20417',
      invoiceDate: '2026-10-14',
      subtotal: '212.50',
      shipping: '35.00',
      tax: '17.53',
      total: '265.03',
      payableAmount: '265.03',
      lines: [
        { description: 'B-MIX 5 CONE 5 CLAY 50LB BOX', sku: 'WC-401', quantity: '5', unitPrice: '32.50', lineTotal: '162.50' },
        { description: 'SPECKLED BUFF 25LB', sku: 'WC-415', quantity: '2', unitPrice: '25.00', lineTotal: '50.00' },
      ],
      problems: [],
      elapsedMs: 3240,
      pages: 1,
      costUsd: '0.0084',
    },
    {
      reader: 'GOOGLE_DOCUMENT_AI',
      outcome: 'READ',
      documentType: 'INVOICE',
      vendorName: 'Riverbend Clay Supply',
      invoiceNumber: 'RB-20417',
      invoiceDate: '2026-10-14',
      subtotal: '212.50',
      shipping: '35.00',
      tax: '17.53',
      total: '265.03',
      payableAmount: '265.03',
      lines: [
        { description: 'B-Mix 5 cone 5 clay, 50 lb box', sku: 'WC-401', quantity: '5', unitPrice: '32.50', lineTotal: '162.50' },
        { description: 'Speckled Buff, 25 lb bag', sku: 'WC-415', quantity: '2', unitPrice: '25.00', lineTotal: '50.00' },
      ],
      problems: [],
      elapsedMs: 1620,
      pages: 1,
      costUsd: '0.0100',
    },
    {
      reader: 'AZURE_DOCUMENT_INTELLIGENCE',
      outcome: 'READ',
      documentType: 'INVOICE',
      vendorName: 'Riverbend Clay Supply',
      invoiceNumber: 'RB-20417',
      invoiceDate: '2026-10-14',
      subtotal: '212.50',
      tax: '17.53',
      total: '265.03',
      payableAmount: '265.03',
      lines: [
        { description: 'B-Mix 5 cone 5 clay, 50 lb box', sku: 'WC-401', quantity: '5', unitPrice: '32.50', lineTotal: '162.50' },
        { description: 'Speckled Buff, 25 lb bag', sku: 'WC-415', quantity: '2', unitPrice: '25.00', lineTotal: '50.00' },
      ],
      problems: ['Subtotal and tax (230.03) are 35.00 short of total (265.03): check pallet freight.'],
      elapsedMs: 1940,
      pages: 1,
      costUsd: '0.0100',
    },
  ],
};

const PENDING_ACTIONS = [
  {
    id: 'pa-1',
    kind: 'PURCHASE_REQUEST',
    status: 'PENDING',
    subjectName: 'Gerstley borate',
    purchaseRequest: {
      itemId: 'sup-gb',
      quantity: '25',
      note: '6 lb on hand is below the 10 lb par level, and Floating Blue uses 27% Gerstley borate.',
    },
    reason: 'Checked glaze materials against par levels before Saturday glaze mixing.',
    proposedBy: 'acc-mara',
    proposedByName: 'Mara Lindqvist',
    proposedViaTokenId: 'tok-claude',
    proposedViaTokenName: 'Claude Desktop (MCP OAuth 2.1)',
    proposedAt: '2026-11-12T15:42:00Z',
    version: 0,
  },
  {
    id: 'pa-2',
    kind: 'MAINTENANCE_TASK',
    status: 'PENDING',
    subjectName: 'Wheel 3 (Brent CXC)',
    maintenanceTask: {
      assetId: 'asset-wheel-3',
      title: 'Inspect drive belt tension and foot-pedal potentiometer',
      everyDays: 30,
    },
    reason: 'Follow-up to Sam Rivera’s grinding pedal report on Wheel 3.',
    proposedBy: 'acc-theo',
    proposedByName: 'Theo Okafor',
    proposedViaTokenId: 'tok-cli',
    proposedViaTokenName: 'Studio floor assistant',
    proposedAt: '2026-11-12T16:05:00Z',
    version: 0,
  },
  {
    id: 'pa-3',
    kind: 'STUDIO_NOTICE',
    status: 'PENDING',
    subjectName: 'Cone 6 glaze unload ready on Shelf B2',
    studioNotice: {
      title: 'Cone 6 glaze unload ready on Shelf B2',
      body: 'Big Skutt glaze firing #48 is unloaded. Two pieces from early October are nearing the 21-day hold window—please swing by this week.',
    },
    reason: 'Drafted weekly shelf pickup reminder for ready ware.',
    proposedBy: 'acc-mara',
    proposedByName: 'Mara Lindqvist',
    proposedViaTokenId: 'tok-claude',
    proposedViaTokenName: 'Claude Desktop (MCP OAuth 2.1)',
    proposedAt: '2026-11-12T16:18:00Z',
    version: 0,
  },
];

const RATE_LIMITS = {
  now: '2026-11-12T17:07:00Z',
  defaults: {
    mcp: { burst: 30, refillTokens: 1, refillPeriodSeconds: 10, dailyCap: 500 },
    token: { burst: 200, refillTokens: 2, refillPeriodSeconds: 1, dailyCap: 5000 },
  },
  normal: {
    mcp: { burst: 30, refillTokens: 1, refillPeriodSeconds: 10, dailyCap: 500 },
    token: { burst: 200, refillTokens: 2, refillPeriodSeconds: 1, dailyCap: 5000 },
  },
  boost: {
    startsAt: '2026-11-12T17:00:00Z',
    endsAt: '2026-11-12T18:30:00Z',
    unlimitedMinutes: 30,
    easingMinutes: 60,
    steps: [
      { kind: 'UNLIMITED', startsAt: '2026-11-12T17:00:00Z', endsAt: '2026-11-12T17:30:00Z' },
      { kind: 'EASING', startsAt: '2026-11-12T17:30:00Z', endsAt: '2026-11-12T17:50:00Z', multiplier: 8 },
      { kind: 'EASING', startsAt: '2026-11-12T17:50:00Z', endsAt: '2026-11-12T18:10:00Z', multiplier: 4 },
      { kind: 'EASING', startsAt: '2026-11-12T18:10:00Z', endsAt: '2026-11-12T18:30:00Z', multiplier: 2 },
    ],
  },
};

const ADMIN_API_USAGE = {
  asOf: '2026-11-12T17:07:00Z',
  studios: [
    {
      studioId: DEMO_STUDIO_ID,
      studioName: 'Demo Clay Co.',
      channel: 'MCP',
      callsLastHour: 18,
      callsLastDay: 94,
      refusalsLastHour: 0,
      refusalsLastDay: 0,
      errorsLastHour: 0,
      errorsLastDay: 0,
    },
    {
      studioId: DEMO_STUDIO_ID,
      studioName: 'Demo Clay Co.',
      channel: 'TOKEN',
      callsLastHour: 6,
      callsLastDay: 41,
      refusalsLastHour: 0,
      refusalsLastDay: 0,
      errorsLastHour: 0,
      errorsLastDay: 0,
    },
  ],
  tokens: [
    {
      tokenId: 'tok-cli',
      tokenName: 'Studio floor assistant',
      studioId: DEMO_STUDIO_ID,
      studioName: 'Demo Clay Co.',
      callsLastHour: 6,
      callsLastDay: 41,
      refusalsLastHour: 0,
      refusalsLastDay: 0,
      activeHoursLastDay: 5,
    },
  ],
};

const ADMIN_READERS = {
  settings: {
    readers: [
      {
        reader: 'GOOGLE_DOCUMENT_AI',
        enabled: true,
        scope: 'CHOSEN',
        studioIds: [DEMO_STUDIO_ID],
        studioMonthlyPages: 50,
        platformMonthlyPages: 400,
      },
      {
        reader: 'AZURE_DOCUMENT_INTELLIGENCE',
        enabled: true,
        scope: 'CHOSEN',
        studioIds: [DEMO_STUDIO_ID],
        studioMonthlyPages: 50,
        platformMonthlyPages: 400,
      },
    ],
    studioOrders: [{ studioId: DEMO_STUDIO_ID, readers: ['CLAUDE', 'GOOGLE_DOCUMENT_AI', 'AZURE_DOCUMENT_INTELLIGENCE'] }],
  },
  setUp: ['CLAUDE', 'GOOGLE_DOCUMENT_AI', 'AZURE_DOCUMENT_INTELLIGENCE'],
  saved: true,
  monthStart: '2026-11-01T00:00:00Z',
  accuracy: [
    { reader: 'CLAUDE', confirmedInvoices: 12, exactMatches: 11, fieldAccuracy: 0.98, lineAccuracy: 0.96 },
    { reader: 'GOOGLE_DOCUMENT_AI', confirmedInvoices: 12, exactMatches: 11, fieldAccuracy: 0.97, lineAccuracy: 0.95 },
    { reader: 'AZURE_DOCUMENT_INTELLIGENCE', confirmedInvoices: 12, exactMatches: 9, fieldAccuracy: 0.91, lineAccuracy: 0.94 },
  ],
  usage: [
    {
      reader: 'GOOGLE_DOCUMENT_AI',
      reads: 8,
      pages: 11,
      costUsd: '0.1100',
      studios: [{ studioId: DEMO_STUDIO_ID, studioName: 'Demo Clay Co.', reads: 8, pages: 11, costUsd: '0.1100' }],
    },
    {
      reader: 'AZURE_DOCUMENT_INTELLIGENCE',
      reads: 6,
      pages: 8,
      costUsd: '0.0800',
      studios: [{ studioId: DEMO_STUDIO_ID, studioName: 'Demo Clay Co.', reads: 6, pages: 8, costUsd: '0.0800' }],
    },
  ],
};

const SETTING_CHANGES = [
  {
    key: 'rate-limit.boost',
    version: 4,
    newValue: { unlimitedMinutes: 30, easingMinutes: 60 },
    changedById: 'acc-mara',
    changedByName: 'Mara Lindqvist',
    changedAt: '2026-11-12T17:00:00Z',
  },
  {
    key: 'invoice-readers',
    version: 3,
    newValue: { demoStudioMonthlyPages: 50 },
    changedById: 'acc-mara',
    changedByName: 'Mara Lindqvist',
    changedAt: '2026-11-04T18:22:00Z',
  },
];

function capped(items, limit = 100) {
  return { items, truncated: false, limit };
}

function json(route, body, status = 200) {
  return route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });
}

/**
 * Installs deterministic Demo Clay Co. API route handlers on a Playwright BrowserContext so
 * README screenshots can be regenerated offline without Entra External ID credentials or paid OCR calls.
 */
export async function installDemoApiRoutes(context) {
  await context.route('**/actuator/health/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"UP"}' }),
  );

  await context.route('**/api/v1/**', (route) => {
    const req = route.request();
    const method = req.method();
    const { pathname } = new URL(req.url());

    if (pathname === '/api/v1/me') {
      return json(route, {
        account: { id: 'acc-mara', displayName: 'Mara Lindqvist', email: 'mara@democlay.example' },
        memberships: [{ studio: STUDIO, role: 'OWNER' }],
        platformAdmin: true,
      });
    }
    if (pathname === '/api/v1/studios') {
      return json(route, [STUDIO]);
    }
    if (pathname === `/api/v1/studios/${DEMO_STUDIO_ID}`) {
      return json(route, STUDIO);
    }
    if (pathname === `/api/v1/studios/${DEMO_STUDIO_ID}/me/permissions`) {
      return json(route, {
        role: 'OWNER',
        roleName: 'Owner',
        permissions: OWNER_PERMISSIONS,
        duties: ['KILN_TECH'],
      });
    }
    if (pathname === `/api/v1/studios/${DEMO_STUDIO_ID}/today`) {
      return json(route, TODAY);
    }
    if (pathname === `/api/v1/studios/${DEMO_STUDIO_ID}/pieces`) {
      return json(route, capped(PIECES));
    }
    if (pathname === `/api/v1/studios/${DEMO_STUDIO_ID}/members`) {
      return json(route, MEMBERS);
    }
    if (pathname === `/api/v1/studios/${DEMO_STUDIO_ID}/kilns`) {
      return json(route, KILNS);
    }
    if (pathname === `/api/v1/studios/${DEMO_STUDIO_ID}/kilns/${BIG_SKUTT_ID}/firings`) {
      return json(route, capped(BIG_SKUTT_FIRINGS));
    }
    if (pathname === `/api/v1/studios/${DEMO_STUDIO_ID}/kilns/${BIG_SKUTT_ID}/queue`) {
      return json(route, capped(BIG_SKUTT_QUEUE));
    }
    if (pathname === `/api/v1/studios/${DEMO_STUDIO_ID}/supplies`) {
      return json(route, SUPPLIES);
    }
    if (pathname === `/api/v1/studios/${DEMO_STUDIO_ID}/purchase-requests`) {
      return json(route, PURCHASE_REQUESTS);
    }
    if (pathname === `/api/v1/studios/${DEMO_STUDIO_ID}/invoices`) {
      return json(route, capped([INVOICE_DETAIL]));
    }
    if (pathname === `/api/v1/studios/${DEMO_STUDIO_ID}/invoices/${DEMO_INVOICE_ID}`) {
      return json(route, INVOICE_DETAIL);
    }
    if (method === 'POST' && pathname === `/api/v1/studios/${DEMO_STUDIO_ID}/invoices/${DEMO_INVOICE_ID}/compare-readers`) {
      return json(route, COMPARE_READERS_RESULT);
    }
    if (pathname === `/api/v1/studios/${DEMO_STUDIO_ID}/pending-actions`) {
      return json(route, capped(PENDING_ACTIONS));
    }
    if (pathname === '/api/v1/admin/rate-limits') {
      return json(route, RATE_LIMITS);
    }
    if (pathname === '/api/v1/admin/api-usage') {
      return json(route, ADMIN_API_USAGE);
    }
    if (pathname === '/api/v1/admin/studios') {
      return json(route, [{ id: DEMO_STUDIO_ID, name: 'Demo Clay Co.', memberCount: 18, createdAt: STUDIO.createdAt }]);
    }
    if (pathname === '/api/v1/admin/invoice-readers') {
      return json(route, ADMIN_READERS);
    }
    if (pathname === '/api/v1/admin/setting-changes') {
      return json(route, SETTING_CHANGES);
    }
    if (pathname === '/api/v1/admin/demo') {
      return json(route, { studioId: DEMO_STUDIO_ID, studioName: 'Demo Clay Co.', exists: true });
    }

    return json(route, {});
  });
}

/**
 * In-memory Vite plugin used ONLY by `capture-screenshots.mjs --demo` so the real web app renders
 * signed in as Mara Lindqvist without modifying `web/src` or requiring Entra External ID credentials.
 */
export function demoAuthVitePlugin() {
  return {
    name: 'studiomanager-demo-screenshot-auth',
    enforce: 'pre',
    load(id) {
      const normalized = id.replace(/\\/g, '/');
      if (normalized.endsWith('/web/src/config.ts')) {
        return `
          export function readConfig(_env, origin) {
            return {
              apiBaseUrl: origin,
              auth: {
                authority: 'https://demo.ciamlogin.com/demo.onmicrosoft.com',
                knownAuthority: 'demo.ciamlogin.com',
                clientId: '00000000-0000-4000-8000-000000000000',
                scopes: ['api://demo/access_as_user'],
              },
              problems: [],
            };
          }
        `;
      }
      if (normalized.endsWith('/web/src/auth/msal.ts')) {
        return `
          export function createMsalInstance() { return {}; }
          export function currentAccount() { return { name: 'Mara Lindqvist', username: 'mara@democlay.example' }; }
          export function silentRedirectUri() { return window.location.origin + '/redirect.html'; }
          export async function acquireApiToken() { return 'demo-screenshot-token'; }
        `;
      }
      if (normalized.endsWith('/web/src/auth/MsalAuthProvider.tsx')) {
        return `
          import { createElement } from 'react';
          import { AuthContext } from './auth';
          const demoAuth = {
            isAuthenticated: true,
            user: { name: 'Mara Lindqvist', username: 'mara@democlay.example' },
            signIn: async () => undefined,
            signOut: async () => undefined,
            getAccessToken: async () => 'demo-screenshot-token',
          };
          export function MsalAuthProvider({ children }) {
            return createElement(AuthContext, { value: demoAuth }, children);
          }
        `;
      }
      return null;
    },
  };
}
