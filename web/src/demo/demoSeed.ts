import type {
  AccessChange,
  AiKeyStatus,
  ApiToken,
  ApiUsageOverview,
  Asset,
  BillingContact,
  Booking,
  Certification,
  CertificationType,
  ClearingBalance,
  CompareInvoiceReadersResponse,
  ConsignmentItem,
  ConsignmentSale,
  FeeSchedule,
  Firing,
  GlazecalcStatus,
  GlazeMix,
  GlazeRecipe,
  HoursLedger,
  Invite,
  Invoice,
  InvoiceReaderOverview,
  Kiln,
  LinkedIdentity,
  MaintenanceRecord,
  Me,
  Member,
  MemberBalance,
  MemberDuties,
  MyPermissions,
  NecReport,
  Notification,
  Payee,
  Payout,
  PendingAction,
  Piece,
  PiecePolicy,
  PieceStage,
  ProblemReport,
  PurchaseRequest,
  RateLimitOverview,
  Resource,
  Role,
  RoleCatalogue,
  SettingChange,
  Shift,
  Statement,
  StoredValue,
  Studio,
  SupplyItem,
  TaxRate,
  TemperaturePoint,
  WebhookDelivery,
  WebhookEndpoint,
  WebhookEventType,
  WeeklyActivity,
} from '@studiomanager/api-client';

import { BIG_SKUTT_ID, DEMO_STUDIO_ID } from './demoMode';

export const EASY_FIRE_ID = '5d1c0000-0000-4000-8000-000000000102';
export const TEST_KILN_ID = '5d1c0000-0000-4000-8000-000000000103';
export const DEMO_INVOICE_ID = '5d1c0000-0000-4000-8000-000000000401';
export const DEMO_OWNER_ID = 'acc-mara';

const OWNER_PERMISSIONS: string[] = [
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

const STAFF_PERMISSIONS: string[] = OWNER_PERMISSIONS.filter(
  (p) =>
    p !== 'owners.manage' &&
    p !== 'studio.ai_key.manage' &&
    p !== 'studio.export' &&
    p !== 'studio.roles.manage' &&
    p !== 'supplies.purchase.approve',
);

function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

type PotShape = 'jar' | 'bowl' | 'teapot' | 'vase' | 'cup';

function potThumb({
  bg,
  body,
  glaze,
  rim,
  shape,
}: {
  bg: string;
  body: string;
  glaze: string;
  rim: string;
  shape: PotShape;
}): string {
  const paths: Record<PotShape, string> = {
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
      ${paths[shape]}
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

interface PieceInit {
  id: string;
  number: number;
  makerId: string;
  makerName: string;
  makerMark?: string;
  description: string;
  clayBody: string;
  dims: [string, string, string];
  stage: PieceStage;
  fee: string;
  overdue?: boolean;
  holdUntil?: string;
  nextStages: PieceStage[];
  thumb?: string;
  note?: string;
  receivedAt?: string;
}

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
  receivedAt = '2026-11-01T17:15:00Z',
}: PieceInit): Piece {
  const [l, w, h] = dims;
  const timeline: Piece['timeline'] = [
    {
      to: 'RECEIVED',
      actorAccountId: 'acc-theo',
      actorName: 'Theo Okafor',
      actorKind: 'PERSON',
      occurredAt: receivedAt,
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
    receivedAt,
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
            uploadedByAccountId: 'acc-theo',
            uploadedAt: '2026-11-08T14:32:00Z',
          },
        ]
      : [],
    timeline,
  };
}

export function nextStagesFor(stage: PieceStage): PieceStage[] {
  switch (stage) {
    case 'RECEIVED':
      return ['BISQUE_FIRED', 'GLAZED'];
    case 'BISQUE_FIRED':
      return ['GLAZED', 'READY'];
    case 'GLAZED':
      return ['READY'];
    case 'READY':
      return ['PICKED_UP', 'UNCLAIMED'];
    case 'UNCLAIMED':
      return ['PICKED_UP', 'DISPOSED'];
    case 'PICKED_UP':
    case 'DISPOSED':
      return [];
  }
}

const GLAZE_CURVE: TemperaturePoint[] = [
  { elapsedMinutes: 0, temp: 72, setpoint: 72 },
  { elapsedMinutes: 90, temp: 248, setpoint: 250 },
  { elapsedMinutes: 210, temp: 890, setpoint: 900 },
  { elapsedMinutes: 360, temp: 1580, setpoint: 1585 },
  { elapsedMinutes: 510, temp: 2085, setpoint: 2090 },
  { elapsedMinutes: 615, temp: 2232, setpoint: 2232 },
  { elapsedMinutes: 630, temp: 2230, setpoint: 2232 },
  { elapsedMinutes: 690, temp: 1840 },
];

export interface DemoState {
  me: Me;
  studio: Studio;
  permissions: MyPermissions;
  members: Member[];
  duties: MemberDuties[];
  roles: Role[];
  roleCatalogue: RoleCatalogue;
  accessChanges: AccessChange[];
  invites: Invite[];
  certificationTypes: CertificationType[];
  certifications: Certification[];
  billingContact: BillingContact;
  feeSchedule: FeeSchedule;
  piecePolicy: PiecePolicy;
  taxRates: TaxRate[];
  aiKey: AiKeyStatus;
  apiTokens: ApiToken[];
  identities: LinkedIdentity[];
  kilns: Kiln[];
  firings: Firing[];
  pieces: Piece[];
  nextPieceNumber: number;
  glazes: GlazeRecipe[];
  glazeMixes: GlazeMix[];
  glazecalc: GlazecalcStatus;
  supplies: SupplyItem[];
  purchaseRequests: PurchaseRequest[];
  invoices: Invoice[];
  compareReadersResult: CompareInvoiceReadersResponse;
  pendingActions: PendingAction[];
  assets: Asset[];
  maintenanceRecords: MaintenanceRecord[];
  problems: ProblemReport[];
  resources: Resource[];
  bookings: Booking[];
  shifts: Shift[];
  hours: HoursLedger;
  balances: MemberBalance[];
  storedValues: StoredValue[];
  clearing: ClearingBalance[];
  payouts: Payout[];
  payees: Payee[];
  consignmentItems: ConsignmentItem[];
  consignmentSales: ConsignmentSale[];
  necReport: NecReport;
  statement: Statement;
  notifications: Notification[];
  webhooks: WebhookEndpoint[];
  webhookEventTypes: WebhookEventType[];
  webhookDeliveries: WebhookDelivery[];
  weeklyActivity: WeeklyActivity;
  rateLimits: RateLimitOverview;
  adminApiUsage: ApiUsageOverview;
  adminReaders: InvoiceReaderOverview;
  settingChanges: SettingChange[];
}

function buildInitialDemoState(): DemoState {
  const studio: Studio = {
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

  const roles: Role[] = [
    {
      id: 'role-owner',
      key: 'owner',
      role: 'OWNER',
      name: 'Owner',
      permissions: OWNER_PERMISSIONS,
      editable: false,
      custom: false,
      memberCount: 1,
    },
    {
      id: 'role-staff',
      key: 'staff',
      role: 'STAFF',
      name: 'Staff',
      permissions: STAFF_PERMISSIONS,
      editable: true,
      custom: false,
      memberCount: 1,
    },
    {
      id: 'role-member',
      key: 'member',
      role: 'MEMBER',
      name: 'Member',
      permissions: [],
      editable: true,
      custom: false,
      memberCount: 16,
    },
  ];

  const members: Member[] = [
    {
      accountId: DEMO_OWNER_ID,
      displayName: 'Mara Lindqvist',
      role: 'OWNER',
      roleId: 'role-owner',
      roleName: 'Owner',
      joinedAt: '2026-09-01T16:00:00Z',
    },
    {
      accountId: 'acc-theo',
      displayName: 'Theo Okafor',
      role: 'STAFF',
      roleId: 'role-staff',
      roleName: 'Staff',
      joinedAt: '2026-09-02T17:00:00Z',
    },
    {
      accountId: 'acc-priya',
      displayName: 'Priya Shah',
      role: 'MEMBER',
      roleId: 'role-member',
      roleName: 'Member',
      joinedAt: '2026-09-10T18:30:00Z',
    },
    {
      accountId: 'acc-sam',
      displayName: 'Sam Rivera',
      role: 'MEMBER',
      roleId: 'role-member',
      roleName: 'Member',
      joinedAt: '2026-09-12T19:00:00Z',
    },
    {
      accountId: 'acc-jun',
      displayName: 'Jun Takahashi',
      role: 'MEMBER',
      roleId: 'role-member',
      roleName: 'Member',
      joinedAt: '2026-09-15T20:15:00Z',
    },
  ];

  const kilns: Kiln[] = [
    {
      id: BIG_SKUTT_ID,
      name: 'Big Skutt',
      site: 'Kiln room',
      kind: 'ELECTRIC',
      available: true,
      maxPiecesPerMember: 6,
      totalFirings: 48,
      version: 3,
    },
    {
      id: EASY_FIRE_ID,
      name: 'L&L Easy-Fire',
      site: 'Kiln room',
      kind: 'ELECTRIC',
      available: true,
      totalFirings: 31,
      version: 2,
    },
    {
      id: TEST_KILN_ID,
      name: 'Test kiln',
      site: 'Glaze lab',
      kind: 'ELECTRIC',
      available: false,
      downReason: 'Element 2 burned out; replacement on order',
      totalFirings: 92,
      version: 5,
    },
  ];

  const pieces: Piece[] = [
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
      receivedAt: '2026-11-03T15:20:00Z',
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
      receivedAt: '2026-11-04T11:05:00Z',
    }),
    makePiece({
      id: 'p-109',
      number: 109,
      makerId: 'acc-jun',
      makerName: 'Jun Takahashi',
      makerMark: 'JT',
      description: 'Fluted porcelain guinomi set (4)',
      clayBody: 'Porcelain',
      dims: ['6', '6', '3'],
      stage: 'RECEIVED',
      fee: '4.32',
      nextStages: ['BISQUE_FIRED', 'GLAZED'],
      receivedAt: '2026-11-05T16:40:00Z',
    }),
    makePiece({
      id: 'p-110',
      number: 110,
      makerId: 'acc-priya',
      makerName: 'Priya Shah',
      makerMark: 'PS',
      description: 'Extra test cylinders (7th piece — over per-member cap)',
      clayBody: 'B-Mix 5',
      dims: ['4', '4', '5'],
      stage: 'RECEIVED',
      fee: '4.00',
      nextStages: ['BISQUE_FIRED', 'GLAZED'],
      receivedAt: '2026-11-06T18:10:00Z',
    }),
  ];

  const firings: Firing[] = [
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
      pieces: pieces.slice(4, 6),
    },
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
      notes: "Cone 6 witness bent cleanly at 4 o'clock; Floating Blue ran 3mm as expected.",
      peakTemp: 2232,
      tempUnit: 'F',
      durationMinutes: 690,
      logSource: 'GENESIS',
      temperatureCurve: GLAZE_CURVE,
      version: 3,
      pieces: pieces.slice(0, 2),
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
      notes: '120 °F candle for 2 hours; zero cracks.',
      peakTemp: 1945,
      tempUnit: 'F',
      durationMinutes: 580,
      logSource: 'GENESIS',
      version: 2,
      pieces: [],
    },
  ];

  const glazes: GlazeRecipe[] = [
    {
      id: 'glaze-floating-blue',
      ownerKind: 'STUDIO',
      name: 'Floating Blue',
      notes: 'Runs on vertical surfaces; keep it off the bottom half-inch.',
      cone: '6',
      atmosphere: 'OXIDATION',
      foodSurface: false,
      targetSpecificGravity: '1.48',
      sharedWithStudio: true,
      source: 'MANUAL',
      lines: [
        { kind: 'BASE', material: 'Nepheline Syenite', amount: '47.3', unit: 'PARTS' },
        { kind: 'BASE', material: 'Gerstley Borate', amount: '27.0', unit: 'PARTS' },
        { kind: 'BASE', material: 'Silica', amount: '20.6', unit: 'PARTS' },
        { kind: 'BASE', material: 'EPK', amount: '5.1', unit: 'PARTS' },
        { kind: 'ADDITION', material: 'Red Iron Oxide', amount: '2.0', unit: 'PERCENT' },
        { kind: 'ADDITION', material: 'Cobalt Carbonate', amount: '1.0', unit: 'PERCENT' },
        { kind: 'ADDITION', material: 'Rutile', amount: '4.0', unit: 'PERCENT' },
      ],
      photos: [],
      canEdit: true,
      version: 2,
      updatedAt: '2026-11-05T14:20:00Z',
    },
    {
      id: 'glaze-studio-clear',
      ownerKind: 'STUDIO',
      name: 'Studio Clear',
      notes: 'The liner glaze. Dip for a count of three.',
      cone: '6',
      atmosphere: 'OXIDATION',
      foodSurface: true,
      targetSpecificGravity: '1.42',
      sharedWithStudio: true,
      source: 'MANUAL',
      lines: [
        { kind: 'BASE', material: 'Ferro Frit 3134', amount: '20', unit: 'PARTS' },
        { kind: 'BASE', material: 'Wollastonite', amount: '15', unit: 'PARTS' },
        { kind: 'BASE', material: 'EPK', amount: '20', unit: 'PARTS' },
        { kind: 'BASE', material: 'Silica', amount: '25', unit: 'PARTS' },
        { kind: 'BASE', material: 'Nepheline Syenite', amount: '20', unit: 'PARTS' },
      ],
      photos: [],
      canEdit: true,
      version: 1,
      updatedAt: '2026-10-28T10:00:00Z',
    },
    {
      id: 'glaze-tenmoku',
      ownerKind: 'STUDIO',
      name: 'Tenmoku',
      notes: 'Breaks warm rust on thrown rims where thin.',
      cone: '6',
      atmosphere: 'OXIDATION',
      foodSurface: true,
      targetSpecificGravity: '1.45',
      sharedWithStudio: true,
      source: 'MANUAL',
      lines: [
        { kind: 'BASE', material: 'Custer Feldspar', amount: '40', unit: 'PARTS' },
        { kind: 'BASE', material: 'Silica', amount: '25', unit: 'PARTS' },
        { kind: 'BASE', material: 'Whiting', amount: '15', unit: 'PARTS' },
        { kind: 'BASE', material: 'EPK', amount: '10', unit: 'PARTS' },
        { kind: 'BASE', material: 'Talc', amount: '10', unit: 'PARTS' },
        { kind: 'ADDITION', material: 'Red Iron Oxide', amount: '10', unit: 'PERCENT' },
      ],
      photos: [],
      canEdit: true,
      version: 1,
      updatedAt: '2026-10-20T18:10:00Z',
    },
    {
      id: 'glaze-juns-celadon',
      ownerKind: 'MEMBER',
      ownerAccountId: 'acc-jun',
      ownerName: 'Jun Takahashi',
      name: "Jun's Celadon",
      notes: 'Pale blue-green pooling over carved porcelain.',
      cone: '6',
      atmosphere: 'OXIDATION',
      foodSurface: true,
      sharedWithStudio: true,
      source: 'GLAZECALC',
      lines: [
        { kind: 'BASE', material: 'Custer Feldspar', amount: '30', unit: 'PARTS' },
        { kind: 'BASE', material: 'Silica', amount: '30', unit: 'PARTS' },
        { kind: 'BASE', material: 'Whiting', amount: '20', unit: 'PARTS' },
        { kind: 'BASE', material: 'EPK', amount: '20', unit: 'PARTS' },
        { kind: 'ADDITION', material: 'Red Iron Oxide', amount: '1', unit: 'PERCENT' },
      ],
      photos: [],
      canEdit: false,
      version: 1,
      updatedAt: '2026-11-02T19:45:00Z',
    },
  ];

  const supplies: SupplyItem[] = [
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
      lastPurchaseUnitPrice: '32.50',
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
      lastPurchaseUnitPrice: '25.00',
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

  const purchaseRequests: PurchaseRequest[] = [
    {
      id: 'pr-1',
      itemId: 'sup-buff',
      itemName: 'Speckled Buff',
      quantity: '16',
      status: 'REQUESTED',
      note: 'Running low after the Tuesday beginners wheel class.',
      requestedBy: 'acc-theo',
      requestedByName: 'Theo Okafor',
      requestedAt: '2026-11-10T09:15:00Z',
      version: 0,
    },
    {
      id: 'pr-2',
      itemId: 'sup-element',
      itemName: 'Skutt 1027 element',
      quantity: '2',
      status: 'ORDERED',
      note: 'For Test kiln element 2 replacement, plus one spare.',
      requestedBy: 'acc-theo',
      requestedByName: 'Theo Okafor',
      decidedByName: 'Mara Lindqvist',
      requestedAt: '2026-11-08T11:40:00Z',
      version: 2,
    },
  ];

  const invoiceDetail: Invoice = {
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
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-11-11T16:10:00Z',
    version: 1,
  };

  const skuttVacuumTask = {
    id: 'mt-1',
    assetId: 'asset-big-skutt',
    assetName: 'Big Skutt',
    title: 'Vacuum element grooves & inspect thermocouple',
    checklist: ['Vacuum element grooves', 'Inspect thermocouple tip', 'Check lid brick for cracks'],
    everyFirings: 25,
    assignedDuty: 'TECHNICIAN' as const,
    lastDoneAt: '2026-10-01T15:00:00Z',
    firingsLeft: 0,
    status: 'DUE' as const,
    version: 1,
  };

  const assets: Asset[] = [
    {
      id: 'asset-big-skutt',
      kind: 'KILN',
      name: 'Big Skutt',
      kilnId: BIG_SKUTT_ID,
      location: 'Kiln room',
      available: true,
      totalFirings: 48,
      version: 1,
      tasks: [skuttVacuumTask],
    },
    {
      id: 'asset-easy-fire',
      kind: 'KILN',
      name: 'L&L Easy-Fire',
      kilnId: EASY_FIRE_ID,
      location: 'Kiln room',
      available: true,
      totalFirings: 31,
      version: 1,
      tasks: [],
    },
    {
      id: 'asset-test-kiln',
      kind: 'KILN',
      name: 'Test kiln',
      kilnId: TEST_KILN_ID,
      location: 'Glaze lab',
      available: false,
      downReason: 'Element 2 burned out; replacement on order',
      totalFirings: 92,
      version: 1,
      tasks: [],
    },
    {
      id: 'asset-wheel-3',
      kind: 'WHEEL',
      name: 'Wheel 3 (Brent CXC)',
      location: 'Wheel room',
      notes: 'Brent CXC heavy-duty wheel',
      available: true,
      version: 1,
      tasks: [
        {
          id: 'mt-wheel-clean',
          assetId: 'asset-wheel-3',
          assetName: 'Wheel 3 (Brent CXC)',
          title: 'Scrub splash pan and check belt tension',
          checklist: ['Empty and scrub splash pan', 'Check drive belt tension'],
          everyDays: 14,
          lastDoneAt: '2026-11-04T18:00:00Z',
          dueAt: '2026-11-18T18:00:00Z',
          status: 'OK',
          version: 1,
        },
      ],
    },
    {
      id: 'asset-pugger',
      kind: 'PUG_MILL',
      name: 'Peter Pugger VPM-20',
      location: 'Reclaim corner',
      available: true,
      version: 1,
      tasks: [
        {
          id: 'mt-pugger',
          assetId: 'asset-pugger',
          assetName: 'Peter Pugger VPM-20',
          title: 'Clean de-airing chamber and vacuum seal o-ring',
          checklist: ['Wipe vacuum chamber', 'Grease o-ring seal'],
          everyDays: 30,
          lastDoneAt: '2026-10-16T17:00:00Z',
          dueAt: '2026-11-15T17:00:00Z',
          status: 'DUE_SOON',
          version: 1,
        },
      ],
    },
  ];

  const problems: ProblemReport[] = [
    {
      id: 'prob-1',
      assetId: 'asset-wheel-3',
      assetName: 'Wheel 3 (Brent CXC)',
      description: 'Pedal grinds slightly when speeding up past halfway.',
      reportedBy: 'acc-sam',
      reportedByName: 'Sam Rivera',
      reportedAt: '2026-11-11T19:20:00Z',
      open: true,
      version: 0,
    },
  ];

  const storedValues: StoredValue[] = [
    {
      id: 'sv-1',
      kind: 'FIRING_CARD',
      holder: 'acc-priya',
      holderName: 'Priya Shah',
      label: 'Autumn firing card ($100)',
      remaining: '64.00',
    },
    {
      id: 'sv-2',
      kind: 'GIFT_CARD',
      code: 'CLAY-GIFT-2026',
      label: 'Holiday wheel workshop gift card',
      expiresOn: '2027-12-31',
      remaining: '75.00',
    },
  ];

  return {
    me: {
      account: { id: DEMO_OWNER_ID, displayName: 'Mara Lindqvist', email: 'mara@democlay.example' },
      memberships: [{ studio, role: 'OWNER' }],
      platformAdmin: true,
    },
    studio,
    permissions: {
      role: 'OWNER',
      roleName: 'Owner',
      permissions: OWNER_PERMISSIONS,
      duties: ['TECHNICIAN'],
    },
    members,
    duties: [
      { accountId: DEMO_OWNER_ID, duties: ['TECHNICIAN'] },
      { accountId: 'acc-theo', duties: ['TECHNICIAN', 'INSTRUCTOR'] },
    ],
    roles,
    roleCatalogue: {
      areas: [
        {
          area: 'STUDIO_FLOOR',
          label: 'Pieces & kilns',
          permissions: [
            { key: 'today.read', label: 'Read Today handover', description: 'See kilns, shelf counts, and shifts on Today.' },
            { key: 'pieces.move', label: 'Move pieces', description: 'Advance pieces across firing stages.' },
            { key: 'kilns.manage', label: 'Manage kilns', description: 'Load kilns, record firings, and set availability.' },
          ],
        },
        {
          area: 'OPERATIONS',
          label: 'Supplies, invoices & proposals',
          permissions: [
            { key: 'supplies.manage', label: 'Manage supplies', description: 'Track stock and charge counter clay sales.' },
            { key: 'invoices.manage', label: 'Review invoices', description: 'Upload and confirm supplier invoices.' },
            { key: 'proposals.review', label: 'Approve MCP suggestions', description: 'Approve or reject AI assistant proposals.' },
          ],
        },
      ],
      roles,
    },
    accessChanges: [
      {
        id: 'ac-1',
        at: '2026-09-02T17:05:00Z',
        actorAccountId: DEMO_OWNER_ID,
        actorName: 'Mara Lindqvist',
        viaToken: false,
        kind: 'MEMBER_DUTIES',
        target: 'acc-theo',
        targetName: 'Theo Okafor',
        added: ['TECHNICIAN', 'INSTRUCTOR'],
        removed: [],
      },
    ],
    invites: [],
    certificationTypes: [
      { id: 'cert-kiln', name: 'Electric kiln loader (Genesis)', validMonths: 12 },
      { id: 'cert-pug', name: 'Peter Pugger reclaim operator' },
    ],
    certifications: [
      {
        typeId: 'cert-kiln',
        name: 'Electric kiln loader (Genesis)',
        accountId: 'acc-theo',
        accountName: 'Theo Okafor',
        grantedAt: '2026-09-03T18:00:00Z',
        expiresAt: '2027-09-03T18:00:00Z',
        valid: true,
      },
    ],
    billingContact: { accountId: DEMO_OWNER_ID, chooseNeeded: false },
    feeSchedule: {
      version: 1,
      ruleType: 'PER_VOLUME',
      unit: 'CUBIC_INCH',
      rate: '0.04',
      rounding: 'HALF_UNIT',
      minimum: '4.00',
      taxCategory: 'FIRING_SERVICE',
    },
    piecePolicy: { holdDays: 21 },
    taxRates: [{ id: 'tax-1', taxCategory: 'FIRING_SERVICE', rate: '0.0825', effectiveFrom: '2026-01-01' }],
    aiKey: {
      provider: 'ANTHROPIC',
      lastFour: '9f2a',
      status: 'WORKING',
      checkedAt: '2026-11-11T16:00:00Z',
      allowPlatformReaders: true,
      setAt: '2026-10-01T12:00:00Z',
    },
    apiTokens: [
      {
        id: 'tok-cli',
        name: 'Studio floor assistant',
        ownerAccountId: 'acc-theo',
        ownerName: 'Theo Okafor',
        scopes: ['read', 'propose'],
        lastFour: 'c41e',
        createdAt: '2026-10-15T16:00:00Z',
        expiresAt: '2027-01-15T16:00:00Z',
        lastUsedAt: '2026-11-12T16:05:00Z',
      },
    ],
    identities: [],
    kilns,
    firings,
    pieces,
    nextPieceNumber: 111,
    glazes,
    glazeMixes: [
      {
        id: 'mix-1',
        recipeId: 'glaze-floating-blue',
        mixedByAccountId: 'acc-theo',
        mixedByName: 'Theo Okafor',
        mixedAt: '2026-11-01T18:10:00Z',
        dryWeightG: '10000',
        waterG: '7400',
        notes: 'Sieved 80 mesh twice; specific gravity dialed to 1.48.',
        readings: [
          {
            id: 'sg-1',
            specificGravity: '1.48',
            readByAccountId: 'acc-theo',
            readByName: 'Theo Okafor',
            readAt: '2026-11-01T18:25:00Z',
            note: 'Fresh 10 kg studio bucket',
            offTarget: false,
          },
        ],
      },
    ],
    glazecalc: {
      configured: true,
      connected: true,
      baseUrl: 'https://glazecalcapp.com',
      connectedAt: '2026-10-12T18:00:00Z',
      lastSyncedAt: '2026-11-05T14:20:00Z',
      remoteAccountLabel: 'Demo Clay Co. Glaze Lab',
    },
    supplies,
    purchaseRequests,
    invoices: [invoiceDetail],
    compareReadersResult: {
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
    },
    pendingActions: [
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
        proposedBy: DEMO_OWNER_ID,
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
        proposedBy: DEMO_OWNER_ID,
        proposedByName: 'Mara Lindqvist',
        proposedViaTokenId: 'tok-claude',
        proposedViaTokenName: 'Claude Desktop (MCP OAuth 2.1)',
        proposedAt: '2026-11-12T16:18:00Z',
        version: 0,
      },
    ],
    assets,
    maintenanceRecords: [
      {
        id: 'mr-1',
        assetId: 'asset-big-skutt',
        note: 'Replaced lid hinge pin and checked relay harness.',
        cost: '18.50',
        checked: [],
        atFiring: 44,
        doneBy: 'acc-theo',
        doneByName: 'Theo Okafor',
        doneAt: '2026-10-29T16:30:00Z',
        parts: [],
        photos: [],
      },
    ],
    problems,
    resources: [
      { id: 'res-wheels', name: 'Wheel Room (8 wheels)', kind: 'WHEEL_ROOM', capacity: 8, version: 0 },
      { id: 'res-handbuilding', name: 'Glaze & Handbuilding Room', kind: 'GLAZE_ROOM', capacity: 6, version: 0 },
    ],
    bookings: [
      {
        id: 'bk-1',
        resourceId: 'res-wheels',
        resourceName: 'Wheel Room (8 wheels)',
        kind: 'CLASS',
        title: 'Intermediate Throwing — Lidded Jars',
        startsAt: '2026-11-12T22:00:00Z',
        endsAt: '2026-11-13T00:30:00Z',
        accountId: 'acc-theo',
        accountName: 'Theo Okafor',
        mine: false,
      },
    ],
    shifts: [
      {
        id: 'sh-1',
        title: 'Morning kiln & shelf handover',
        duty: 'TECHNICIAN',
        startsAt: '2026-11-12T17:00:00Z',
        endsAt: '2026-11-12T21:00:00Z',
        accountId: 'acc-theo',
        accountName: 'Theo Okafor',
        open: false,
        offered: false,
        minutes: 240,
        version: 1,
      },
      {
        id: 'sh-2',
        title: 'Evening open-studio monitor',
        duty: 'MONITOR',
        startsAt: '2026-11-13T01:00:00Z',
        endsAt: '2026-11-13T04:00:00Z',
        accountId: DEMO_OWNER_ID,
        accountName: 'Mara Lindqvist',
        open: false,
        offered: false,
        minutes: 180,
        version: 1,
      },
    ],
    hours: {
      accountId: DEMO_OWNER_ID,
      accountName: 'Mara Lindqvist',
      totalMinutes: 540,
      entries: [
        {
          id: 'hr-1',
          minutes: 240,
          note: 'Saturday Cone 6 glaze kiln load & wash',
          creditedAt: '2026-11-08T20:00:00Z',
          creditedByName: 'Mara Lindqvist',
        },
        {
          id: 'hr-2',
          minutes: 300,
          note: 'Reclaim pug-mill batch & shelf audit',
          creditedAt: '2026-11-02T19:00:00Z',
          creditedByName: 'Theo Okafor',
        },
      ],
      truncated: false,
      limit: 100,
    },
    balances: [
      { memberId: 'acc-sam', memberName: 'Sam Rivera', owed: '26.80' },
      { memberId: 'acc-jun', memberName: 'Jun Takahashi', owed: '12.40' },
    ],
    storedValues,
    clearing: [{ provider: 'SQUARE', awaitingPayout: '148.00' }],
    payouts: [
      {
        id: 'pay-1',
        provider: 'SQUARE',
        externalId: 'sq_po_91824',
        arrivalOn: '2026-11-09',
        gross: '320.00',
        refunds: '0.00',
        fees: '-9.58',
        adjustments: '0.00',
        net: '310.42',
        currency: 'USD',
      },
    ],
    payees: [
      {
        id: 'payee-ana',
        name: 'Ana Ruiz',
        email: 'ana@ceramics.example',
        files1099: true,
        w9ReceivedOn: '2026-09-05',
        consignorShare: '0.65',
        discountsFrom: 'SHARED',
        consignmentDays: 90,
        archived: false,
        owed: '117.00',
      },
    ],
    consignmentItems: [
      {
        id: 'ci-1',
        payeeId: 'payee-ana',
        payeeName: 'Ana Ruiz',
        description: 'Wood-fired shino chawan',
        retailPrice: '90.00',
        consignorShare: '0.65',
        discountsFrom: 'SHARED',
        quantity: 4,
        sold: 2,
        returned: 0,
        inStock: 2,
        receivedOn: '2026-10-01',
        returnBy: '2026-12-30',
        dueBack: false,
      },
    ],
    consignmentSales: [
      {
        id: 'cs-1',
        itemId: 'ci-1',
        description: 'Wood-fired shino chawan',
        quantity: 2,
        price: '180.00',
        consignorAmount: '117.00',
        tax: '14.85',
        provider: 'SQUARE',
        soldOn: '2026-11-07',
      },
    ],
    necReport: {
      year: 2026,
      threshold: '600.00',
      payees: [
        {
          payeeId: 'payee-ana',
          name: 'Ana Ruiz',
          email: 'ana@ceramics.example',
          w9ReceivedOn: '2026-09-05',
          reportable: '780.00',
          paidThroughNetworks: '0.00',
          meetsThreshold: true,
        },
      ],
    },
    statement: {
      memberId: DEMO_OWNER_ID,
      owed: '0.00',
      storedValues: [],
    },
    notifications: [
      {
        id: 'notif-1',
        kind: 'PIECES_READY',
        title: 'Cone 6 glaze firing #48 unloaded',
        body: '14 pieces from Big Skutt are sorted onto Shelf B2.',
        createdAt: '2026-11-10T18:00:00Z',
      },
    ],
    webhooks: [
      {
        id: 'wh-1',
        url: 'https://hooks.democlay.example/studiomanager',
        description: 'Discord #kiln-unloads channel notifier',
        eventTypes: ['pieces.ready', 'fee.charged'],
        enabled: true,
        consecutiveFailures: 0,
        createdAt: '2026-10-05T15:00:00Z',
      },
    ],
    webhookEventTypes: ['pieces.ready', 'fee.charged', 'member.joined', 'access.changed', 'glaze.mixed', 'ping'],
    webhookDeliveries: [
      {
        id: 'whd-1',
        eventId: 'evt_01JCF8KILN48',
        eventType: 'pieces.ready',
        status: 'DELIVERED',
        attempts: 1,
        createdAt: '2026-11-10T17:45:02Z',
        deliveredAt: '2026-11-10T17:45:03Z',
        attemptLog: [{ attemptedAt: '2026-11-10T17:45:03Z', statusCode: 204, durationMs: 142 }],
      },
    ],
    weeklyActivity: {
      streaming: true,
      weeks: [
        {
          weekStart: '2026-11-09',
          firings: 3,
          piecesFired: 40,
          membersJoined: 2,
          kilns: [
            { kilnId: BIG_SKUTT_ID, kiln: 'Big Skutt', firings: 2 },
            { kilnId: EASY_FIRE_ID, kiln: 'L&L Easy-Fire', firings: 1 },
          ],
          fees: [{ currency: 'USD', amount: '284.40', count: 40 }],
        },
        {
          weekStart: '2026-11-02',
          firings: 2,
          piecesFired: 29,
          membersJoined: 1,
          kilns: [{ kilnId: BIG_SKUTT_ID, kiln: 'Big Skutt', firings: 2 }],
          fees: [{ currency: 'USD', amount: '198.00', count: 29 }],
        },
      ],
    },
    rateLimits: {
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
    },
    adminApiUsage: {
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
          errorsLastHour: 0,
          errorsLastDay: 0,
          activeHoursLastDay: 5,
        },
      ],
    },
    adminReaders: {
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
        {
          reader: 'CLAUDE',
          confirmedInvoices: 12,
          exactMatches: 11,
          fieldsRight: 82,
          fieldsTotal: 84,
          linesRight: 23,
          linesTotal: 24,
          fieldAccuracy: 0.98,
          lineAccuracy: 0.96,
        },
        {
          reader: 'GOOGLE_DOCUMENT_AI',
          confirmedInvoices: 12,
          exactMatches: 11,
          fieldsRight: 81,
          fieldsTotal: 84,
          linesRight: 23,
          linesTotal: 24,
          fieldAccuracy: 0.97,
          lineAccuracy: 0.95,
        },
        {
          reader: 'AZURE_DOCUMENT_INTELLIGENCE',
          confirmedInvoices: 12,
          exactMatches: 9,
          fieldsRight: 76,
          fieldsTotal: 84,
          linesRight: 22,
          linesTotal: 24,
          fieldAccuracy: 0.91,
          lineAccuracy: 0.94,
        },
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
    },
    settingChanges: [
      {
        key: 'rate-limit.boost',
        version: 4,
        newValue: { unlimitedMinutes: 30, easingMinutes: 60 },
        changedById: DEMO_OWNER_ID,
        changedByName: 'Mara Lindqvist',
        changedAt: '2026-11-12T17:00:00Z',
      },
      {
        key: 'invoice-readers',
        version: 3,
        newValue: { demoStudioMonthlyPages: 50 },
        changedById: DEMO_OWNER_ID,
        changedByName: 'Mara Lindqvist',
        changedAt: '2026-11-04T18:22:00Z',
      },
    ],
  };
}

const INITIAL_SEED = buildInitialDemoState();

export function createDemoState(): DemoState {
  return structuredClone(INITIAL_SEED);
}
