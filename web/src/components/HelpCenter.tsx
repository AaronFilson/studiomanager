import { createContext, type ReactNode, useCallback, useContext, useEffect, useId, useMemo, useState } from 'react';

import { Icon, type IconName } from './Icons';

export type HelpTopicId =
  | 'getting-started.tour'
  | 'getting-started.setup'
  | 'getting-started.shortcuts'
  | 'pieces.intake'
  | 'pieces.stages'
  | 'pieces.holds'
  | 'pieces.slips'
  | 'kilns.loading'
  | 'kilns.logs'
  | 'kilns.care'
  | 'glazes.recipes'
  | 'glazes.chemistry'
  | 'schedule.today'
  | 'schedule.calendar'
  | 'schedule.roster'
  | 'schedule.maintenance'
  | 'operations.supplies'
  | 'operations.pos'
  | 'operations.invoices'
  | 'operations.money'
  | 'operations.consignment'
  | 'admin.members'
  | 'admin.settings'
  | 'admin.integrations';

export interface HelpArticle {
  id: HelpTopicId;
  title: string;
  summary: string;
  steps: string[];
  tips: string[];
  shortcuts?: string[];
}

export interface HelpBranch {
  id: string;
  title: string;
  icon: IconName;
  articles: HelpArticle[];
}

export const HELP_TREE: HelpBranch[] = [
  {
    id: 'getting-started',
    title: 'Getting Started & Tour',
    icon: 'compass',
    articles: [
      {
        id: 'getting-started.tour',
        title: 'How the studio workspace is organized',
        summary:
          'Studio Manager groups your work the same way a real pottery studio does: daily floor work at the top, schedules in the middle, clay & books below, and rare setup settings tucked out of the way.',
        steps: [
          'Use "Studio floor" on the left for everyday pottery work: Today’s handover, Pieces on the shelf, Kilns, and the Glaze book.',
          'Use "Schedule & care" for wheel/room reservations, monitor shifts, and equipment upkeep.',
          'Use "Operations & books" when selling clay at the counter, approving supply orders, reading supplier invoices, or checking member balances.',
          'Open "Studio setup" at the bottom of the sidebar only when inviting members, changing firing fees, or managing permissions.',
        ],
        tips: [
          'Hover over any button or (?) badge to see a plain-English explanation before clicking.',
          'You can switch between Classic A and Workbench B anytime from the top bar without losing your place.',
        ],
        shortcuts: ['? — Open Help for the page you are on', 'Ctrl+K — Jump to any page or action'],
      },
      {
        id: 'getting-started.setup',
        title: 'First-day studio setup checklist',
        summary:
          'New studios only need four quick choices before opening the doors: firing fees, pickup hold days, your kilns, and any house clay you sell.',
        steps: [
          'Open the "Setup & Tour Wizard" from your studio home page or sidebar.',
          'Pick how you charge for firing (by volume, by weight, or a flat fee per piece) and set your pickup hold window (for example, 30 days).',
          'Add each kiln so staff can load bisque and glaze firings and automatically track element wear.',
          'Add your house clay bags with a member price if you sell clay at the front desk, then share an invite link with members.',
        ],
        tips: [
          'Changing firing fees later never alters the price of pieces already dropped off — existing work keeps the fee quoted at drop-off.',
        ],
      },
      {
        id: 'getting-started.shortcuts',
        title: 'Keyboard shortcuts & power-user moves',
        summary:
          'Once you know your way around, you can run the entire front desk without taking your hands off the keyboard.',
        steps: [
          'Press Ctrl+K (or Cmd+K on Mac) from anywhere to open the Quick Command Bar and jump to any screen or action.',
          'Press "/" on Pieces, Supplies, or Glaze book to jump straight into the search box.',
          'Press "N" inside a studio to open the "Drop off a piece" drawer immediately.',
          'Press "G" followed by a letter to jump between studio pages: G T (Today), G P (Pieces), G K (Kilns), G S (Supplies), G G (Glazes), G C (Calendar), G R (Roster), G M (Money), G O (Overview).',
        ],
        tips: [
          'On the Pieces shelf, tick multiple checkboxes to move an entire shelf load to the next stage in one click.',
          'Shortcuts pause automatically whenever your cursor is inside a text field, so normal typing is never interrupted.',
        ],
      },
    ],
  },
  {
    id: 'pieces',
    title: 'Pieces & Shelf Flow',
    icon: 'pottery',
    articles: [
      {
        id: 'pieces.intake',
        title: 'Dropping off greenware & calculating fees',
        summary:
          'Members or staff log new pieces at drop-off so every pot gets a unique number, optional photo, and clear firing fee upfront.',
        steps: [
          'Click "Drop off a piece" (or press N) to slide open the intake form.',
          'Enter a short description (like "Speckled mug") and maker’s mark so staff can identify it on the shelf.',
          'Enter dimensions or weight and click "Work out the fee" to preview the exact charge before saving.',
          'Click "Drop off" — Studio Manager assigns the next piece number (such as #42) right away.',
        ],
        tips: [
          'Open a piece’s detail page right after drop-off to snap a quick phone or webcam photo so glazes and forms never get mixed up.',
        ],
        shortcuts: ['N — Open Drop off a piece drawer', '/ — Search the shelf by #, maker, mark, or clay'],
      },
      {
        id: 'pieces.stages',
        title: 'Moving pieces & batch shelf updates',
        summary:
          'Every piece follows a clear path: Received -> Bisque fired -> Glazed -> Ready for pickup -> Picked up.',
        steps: [
          'For a single pot, click the stage button (such as "Bisque fired ->" or "Ready for pickup ->") right on its shelf card.',
          'For a whole shelf or cart of pots, tick the checkboxes on the left of each piece and use the Batch Action Bar to advance them all together.',
          'When a piece moves to "Ready for pickup", the maker automatically gets an inbox notification in the app.',
        ],
        tips: [
          'Loading pieces into a kiln and unloading that firing also advances their stages automatically — no double entry needed!',
        ],
      },
      {
        id: 'pieces.holds',
        title: 'Pickup holds & unclaimed work',
        summary:
          'Ready shelves fill up fast. Studio Manager tracks how long finished work has been waiting so nothing sits forgotten for months.',
        steps: [
          'When a piece becomes "Ready for pickup", the studio’s hold timer starts (set in Settings -> Pickup).',
          'Pieces past their hold date show a red "past hold" warning badge on the shelf and appear on Today’s Floor.',
          'Staff can mark long-expired work "Unclaimed" or "Disposed of" while keeping a complete timeline of when and why.',
        ],
        tips: [
          'Filter the Pieces page by "Ready for pickup" or "Unclaimed" during monthly shelf clean-outs.',
        ],
      },
      {
        id: 'pieces.slips',
        title: 'Printable firing slips & shelf location notes',
        summary:
          'Connect physical pots on the shelf to their digital piece numbers with printable ware-board slips and shelf-zone notes.',
        steps: [
          'Right after drop-off (or from any piece page), click "Print slip" to open a clean ware-board firing slip showing #Piece, maker, mark, clay, size, and fee.',
          'To print tags for a whole class or ware board at once, tick several pieces on the Pieces shelf and click "Print slips" in the Batch actions bar.',
          'When unloading a kiln to the Ready shelf, enter the physical shelf zone (for example, "Shelf B2") in the optional Note box — it appears right on the piece card on both web and mobile.',
        ],
        tips: [
          'Press Ctrl+K and type a piece number like "#42" to jump straight to that pot from anywhere in the studio.',
        ],
        shortcuts: ['Ctrl+K then #42 — Instant piece lookup'],
      },
    ],
  },
  {
    id: 'kilns',
    title: 'Kilns & Firings',
    icon: 'flame',
    articles: [
      {
        id: 'kilns.loading',
        title: 'Loading a kiln & per-member caps',
        summary:
          'Kiln loads pull straight from waiting greenware (for bisque) or glazed work (for glaze), ordered oldest-first so nobody’s pots skip the line.',
        steps: [
          'Open Kilns, pick a kiln, and choose Bisque or Glaze plus your target cone (or click a quick cone chip like 04 or 6).',
          'Click "Fill from the queue" to auto-select the longest-waiting pieces that fit within your per-member load cap, or tick pieces by hand.',
          'Click "Load pieces", then "Start firing" when the kiln goes on, and "Unload and notify makers" when cool.',
        ],
        tips: [
          'Setting "Most pieces per member in one load" prevents one prolific potter from filling an entire community bisque firing.',
        ],
        shortcuts: ['G K — Jump to Kilns'],
      },
      {
        id: 'kilns.logs',
        title: 'Importing controller firing logs',
        summary:
          'Attach CSV logs from Bartlett Genesis, TAP, or other digital controllers to spot thermocouple drift, slow final ramps, or error codes.',
        steps: [
          'Inside a kiln page, open the "Import Controller Log" tab and select your controller CSV.',
          'Click "Preview log" to inspect peak temperature, duration, and the temperature-vs-setpoint curve before saving.',
          'Attach the curve to an existing firing or save it as a new completed firing.',
        ],
        tips: [
          'Dashed lines on the curve show the programmed setpoint; solid lines show actual thermocouple temperature.',
        ],
      },
      {
        id: 'kilns.care',
        title: 'Out-of-service flags & element tracking',
        summary:
          'Every completed firing increments the kiln’s total firing counter so maintenance tasks trigger right on time.',
        steps: [
          'If a relay sticks or an element breaks, mark the kiln "Out of service" on its Status tab so Today’s Floor alerts staff and blocks new loads.',
          'Link recurring tasks like "Check elements & peep plugs (every 25 firings)" on the Maintenance page.',
        ],
        tips: [
          'Once repaired, click "Back in service" and log the repair cost and replacement parts on Maintenance.',
        ],
      },
    ],
  },
  {
    id: 'glazes',
    title: 'Glaze Book & Chemistry',
    icon: 'droplet',
    articles: [
      {
        id: 'glazes.recipes',
        title: 'Studio bucket glazes vs. member recipes',
        summary:
          'Keep official dipping-bucket recipes, test-tile photos, and member glaze notebooks in one searchable book.',
        steps: [
          '"Studio glazes" lists house glazes available in studio buckets, including food-surface notes and cone/atmosphere.',
          '"My recipes" is each member’s private glaze notebook — recipes stay private unless the maker ticks "Share with studio".',
          'Staff can promote a great member-shared recipe into an official Studio glaze in one click, or import from Glazy / Glazecalc.',
        ],
        tips: [
          'Always check the "Food surface" badge and studio testing rules before using experimental glazes inside mugs or bowls.',
        ],
        shortcuts: ['G G — Jump to Glaze book', '/ — Search glazes by name or cone'],
      },
      {
        id: 'glazes.chemistry',
        title: 'Batch weights, specific gravity & UMF',
        summary:
          'Scale any recipe to an exact bucket batch weight, adjust watery or thick buckets by specific gravity (SG), and check Unity Molecular Formula chemistry.',
        steps: [
          'Open any glaze and enter your desired batch size (e.g., 10000 g for a 5-gallon bucket) to see exact gram/lb weights including additions.',
          'Use the Slurry Specific Gravity helper when a dipping bucket measures too high or too low on your hydrometer.',
          'Log studio bucket mixes and hydrometer readings so glaze techs can see when a bucket last settled or was adjusted.',
        ],
        tips: [
          'UMF (Unity Molecular Formula) normalizes flux oxides to 1.00 so you can compare silica-to-alumina ratios regardless of batch size.',
        ],
      },
    ],
  },
  {
    id: 'schedule',
    title: 'Today, Calendar, Roster & Care',
    icon: 'calendar',
    articles: [
      {
        id: 'schedule.today',
        title: 'Running the studio from Today’s Floor',
        summary:
          'Today’s Floor is designed for shift handovers and front-desk tablets: one glance tells whoever is on duty what needs attention right now.',
        steps: [
          'Check the 4 top counters for bisque backlog, glaze backlog, pieces ready for pickup, and active firings.',
          'Work through "Needs attention" — every alert has a button taking you straight to the kiln, supply item, or shift that needs action.',
          'Leave Today open at the front desk; it refreshes every minute while active and pauses automatically when idle.',
        ],
        tips: ['Encourage studio monitors to check Today at the start of every shift.'],
        shortcuts: ['G T — Jump to Today’s Floor'],
      },
      {
        id: 'schedule.calendar',
        title: 'Booking wheels, rooms & classes',
        summary:
          'Members reserve open wheel or glaze-room spots while staff schedule classes, rentals, maintenance windows, or closures.',
        steps: [
          'Staff first add bookable spaces ("Add bookable space"), such as "Wheel Room (8 places)" or "Spray Booth (1 place)".',
          'Require a certification (like "Spray Booth Orientation") on a space if only signed-off members may reserve it.',
          'If linked equipment is marked out of service on Maintenance, regular member bookings pause automatically until it is back.',
        ],
        tips: ['Use Previous / Today / Next week buttons to look ahead before scheduling workshops.'],
        shortcuts: ['G C — Jump to Calendar'],
      },
      {
        id: 'schedule.roster',
        title: 'Monitor shifts, cover requests & hours',
        summary:
          'Coordinate studio monitors, work-exchange volunteers, and technicians without group-text chaos.',
        steps: [
          'Staff create repeating weekly shifts (for example, "Tuesday Evening Monitor, 180 mins, 10 weeks").',
          'Members click "Take it" on open shifts, or "Ask for cover" when they can’t make a shift they hold.',
          'When another member clicks "Cover it" and staff click "Mark worked", hours are credited to their ledger automatically.',
        ],
        tips: ['Filter the Roster by "Needs cover / Open" to spot gaps in the coming month immediately.'],
        shortcuts: ['G R — Jump to Roster'],
      },
      {
        id: 'schedule.maintenance',
        title: 'Equipment maintenance & problem reports',
        summary:
          'Track wheels, pug mills, clay traps, ventilation filters, and kilns — scheduled by calendar days, firing count, or both.',
        steps: [
          'Anyone in the studio can click "Report a problem" on the studio home page when a wheel pedal sticks or a sink clogs.',
          'On Maintenance, click one-click "Suggested tasks" (manufacturer & safety schedules) to set up care without typing from scratch.',
          'Export a CSV of completed maintenance anytime an insurer, fire marshal, or landlord asks for service records.',
        ],
        tips: ['Tasks can draw replacement parts (like kiln elements or thermocouples) straight from your Supplies inventory.'],
      },
    ],
  },
  {
    id: 'operations',
    title: 'Clay, Invoices & Money',
    icon: 'wallet',
    articles: [
      {
        id: 'operations.supplies',
        title: 'Clay & material inventory',
        summary:
          'Know how many bags of clay, raw glaze materials, and kiln shelves are on hand — and get warned before you run out.',
        steps: [
          'Set "Reorder at" (your low-stock warning line) and "Order this many" when adding a supply item.',
          'Click "Adjust stock" on any item to log bags Received, Used in the studio, or Counted during a shelf check.',
          'When stock drops below your reorder threshold, click "Request more" to queue a purchase request for approval.',
        ],
        tips: ['Add a "Substitute" note on clay or frit items so staff know what to use if a supplier is backordered.'],
        shortcuts: ['G S — Jump to Supplies'],
      },
      {
        id: 'operations.pos',
        title: 'Selling clay or tools to a member',
        summary:
          'The "Sell to member" tab turns Supplies into a fast front-desk register that adds clay or tool charges onto a member’s studio tab.',
        steps: [
          'Open Supplies -> "Sell to member", pick the member, choose the clay or tool, and tap 1, 2, or 5 (or type any quantity).',
          'Check the live total and click "Charge member" — inventory drops and the member’s balance updates in one step.',
        ],
        tips: ['Only items given a "Price to members" appear in the counter register, keeping studio-only raw materials out of the way.'],
      },
      {
        id: 'operations.invoices',
        title: 'Supplier orders & AI invoice reading',
        summary:
          'Upload a PDF or photo of a ceramic supplier invoice to extract line items, check math, flag price jumps, and receive stock automatically.',
        steps: [
          'Open Supplies -> "Orders & invoices" and upload a supplier invoice or credit memo.',
          'Review the extracted lines right beside the original PDF/image — math mismatches, duplicate invoice numbers, or unit-price spikes are highlighted.',
          'Match lines to your supply items and approve to update stock on hand and last-paid unit costs.',
        ],
        tips: ['Configure your studio’s AI reader key in Settings -> API & AI Keys if you want automated OCR extraction.'],
      },
      {
        id: 'operations.money',
        title: 'Balances, firing cards, payouts & exports',
        summary:
          'Behind the simple tabs is a true double-entry ledger, so every firing fee, clay sale, firing card, and Stripe/Square payout balances to the cent.',
        steps: [
          '"Balances & payments": See who owes what (or holds credit) and record cash, cheque, Square, or Stripe payments.',
          '"Prepaid cards": Sell or redeem prepaid firing cards, class packs, or gift cards.',
          '"Payouts": Reconcile processor payouts (gross minus refunds and card fees = bank deposit) so clearing accounts zero out.',
          '"Bookkeeper export": Download a balanced daily journal CSV ready to import into QuickBooks Online or Xero.',
        ],
        tips: ['A negative "owed" number simply means the member has studio credit on their account.'],
        shortcuts: ['G M — Jump to Money'],
      },
      {
        id: 'operations.consignment',
        title: 'Artists, instructors & consignment shelf',
        summary:
          'Track gallery consignment splits, instructor class revenue shares, batch monthly payouts, and US 1099-NEC reporting.',
        steps: [
          '"Payees & statements": Add consigned artists (e.g., 60% artist share) or instructors, view date-range statements, and record individual payouts or class earnings.',
          '"Consignment shelf": Log retail pieces taken in, record sales or returns to the artist, and filter for unsold work past its return date.',
          '"Batch payout": Pay every artist and instructor owed a positive balance in one atomic cheque or bank-transfer run.',
          '"1099-NEC": For US studios, review non-network payouts against the annual threshold, spot missing W-9 dates, and export CSV.',
        ],
        tips: [
          'Members who consign work see their own live shelf stock, sales, and owed balance under "My work for sale".',
        ],
      },
    ],
  },
  {
    id: 'admin',
    title: 'Members, Roles & Settings',
    icon: 'settings',
    articles: [
      {
        id: 'admin.members',
        title: 'Inviting members, duties & certifications',
        summary:
          'Bring members in via bulk email paste or a single-use link, assign duties like Monitor or Technician, and track equipment sign-offs.',
        steps: [
          'Paste a spreadsheet column of emails in "Invite by email" (up to 200 at once) or generate a 1-click invite link.',
          'Tick duties (Monitor, Work exchange, Technician, Instructor) on a member to let them claim matching shifts and maintenance tasks.',
          'Create certifications (like "Kiln Loading Sign-Off") and click "Certify" next to members who have completed training.',
        ],
        tips: ['Studios can have multiple Owners; always keep at least one active Owner designated as the billing contact.'],
      },
      {
        id: 'admin.settings',
        title: 'Firing fee rules, tax, tokens & data export',
        summary:
          'Configure studio-wide policies, personal API / MCP assistant tokens, and full-studio ZIP backups.',
        steps: [
          '"Firing fees & Pickup": Set volume, weight, or flat firing rates, dimension rounding, per-piece minimum, and pickup hold days.',
          '"Sales tax": Set effective-dated tax percentages per category (such as FIRING_SERVICE).',
          '"API & AI Keys": Create scoped personal access tokens for scripts or AI assistants (MCP), and manage invoice-reader keys.',
          '"Data export": Download a complete ZIP of CSV spreadsheets for every table in your studio anytime.',
        ],
        tips: ['Your studio data belongs to you — "Download all data" gives you clean spreadsheets with zero lock-in.'],
      },
      {
        id: 'admin.integrations',
        title: 'Custom roles, CSV import, webhooks & assistant',
        summary:
          'Tailor custom staff roles (like Kiln Tech), import existing spreadsheets, connect Zapier/Make webhooks, and review AI assistant proposals.',
        steps: [
          '"Roles": Adjust built-in Staff/Member permissions or create custom roles with an audited access-change history.',
          '"Import CSV": Dry-run check and import member lists (with opening balances) or consigned gallery stock from Google Sheets or Excel.',
          '"Webhooks": Send signed JSON events (pieces.ready, fee.charged, member.joined, glaze.mixed) to Zapier, Make, or custom scripts.',
          '"Assistant suggestions": Review and approve or reject purchase requests, maintenance tasks, or notices proposed via scoped MCP tokens.',
        ],
        tips: ['CSV imports validate every row first — if even one line has an error, nothing is saved until you fix it.'],
      },
    ],
  },
];

const ALL_ARTICLES: HelpArticle[] = HELP_TREE.flatMap((branch) => branch.articles);

interface HelpContextValue {
  isOpen: boolean;
  activeTopic: HelpTopicId;
  openHelp: (topic?: HelpTopicId) => void;
  closeHelp: () => void;
}

const HelpContext = createContext<HelpContextValue>({
  isOpen: false,
  activeTopic: 'getting-started.tour',
  openHelp: () => undefined,
  closeHelp: () => undefined,
});

export function HelpCenterProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTopic, setActiveTopic] = useState<HelpTopicId>('getting-started.tour');

  const openHelp = useCallback((topic?: HelpTopicId) => {
    if (topic) {
      setActiveTopic(topic);
    }
    setIsOpen(true);
  }, []);

  const closeHelp = useCallback(() => {
    setIsOpen(false);
  }, []);

  const value = useMemo<HelpContextValue>(
    () => ({ isOpen, activeTopic, openHelp, closeHelp }),
    [isOpen, activeTopic, openHelp, closeHelp],
  );

  return (
    <HelpContext value={value}>
      {children}
      <HelpDrawer open={isOpen} activeTopic={activeTopic} onSelectTopic={setActiveTopic} onClose={closeHelp} />
    </HelpContext>
  );
}

export function useHelpCenter(): HelpContextValue {
  return useContext(HelpContext);
}

/**
 * Contextual (?) button placed next to major features and headers.
 * Shows a descriptive tooltip on hover/focus and opens the Help Guide tree directly to that topic.
 */
export function HelpButton({
  topic,
  label,
  summary,
}: {
  topic: HelpTopicId;
  label: string;
  summary?: string;
}) {
  const { openHelp } = useHelpCenter();
  const article = ALL_ARTICLES.find((a) => a.id === topic);
  const tooltip = summary ?? article?.summary ?? `Learn how ${label} works`;

  return (
    <button
      type="button"
      className="wb-help-btn"
      aria-label={`Help: ${label}`}
      title={`${label} — ${tooltip} (Click for full guide)`}
      onClick={() => openHelp(topic)}
    >
      ?
    </button>
  );
}

/**
 * Inline hover + keyboard-focusable explanation badge for non-obvious terms
 * (e.g. Par level, Specific gravity, Hold days, Clearing account).
 */
export function HintTooltip({ term, explanation }: { term: string; explanation: string }) {
  const tipId = useId();
  return (
    <span className="wb-hint-wrap">
      <span
        tabIndex={0}
        role="img"
        className="wb-hint-trigger"
        aria-label={`What is ${term}?`}
        aria-describedby={tipId}
        title={explanation}
      >
        <Icon name="help" size={14} />
      </span>
      <span id={tipId} role="tooltip" className="wb-hint-bubble">
        <strong>{term}:</strong> {explanation}
      </span>
    </span>
  );
}

function findBranchId(topicId: HelpTopicId): string {
  for (const branch of HELP_TREE) {
    if (branch.articles.some((a) => a.id === topicId)) {
      return branch.id;
    }
  }
  return 'getting-started';
}

function HelpDrawer({
  open,
  activeTopic,
  onSelectTopic,
  onClose,
}: {
  open: boolean;
  activeTopic: HelpTopicId;
  onSelectTopic: (topic: HelpTopicId) => void;
  onClose: () => void;
}) {
  const titleId = useId();
  const [query, setQuery] = useState('');
  const [expandedBranches, setExpandedBranches] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [open, onClose]);

  if (!open) return null;

  const activeBranchId = findBranchId(activeTopic);
  const normalizedQuery = query.trim().toLowerCase();

  const filteredTree = HELP_TREE.map((branch) => ({
    ...branch,
    articles: branch.articles.filter((article) => {
      if (!normalizedQuery) return true;
      const text = [article.title, article.summary, ...article.steps, ...article.tips].join(' ').toLowerCase();
      return text.includes(normalizedQuery);
    }),
  })).filter((branch) => branch.articles.length > 0);

  const filteredArticles = filteredTree.flatMap((branch) => branch.articles);
  const selectedArticle =
    filteredArticles.find((a) => a.id === activeTopic) ??
    filteredArticles[0] ??
    ALL_ARTICLES.find((a) => a.id === activeTopic) ??
    ALL_ARTICLES[0];

  function isBranchExpanded(branchId: string): boolean {
    if (normalizedQuery) return true;
    if (branchId === activeBranchId) return expandedBranches[branchId] ?? true;
    return expandedBranches[branchId] ?? false;
  }

  function toggleBranch(branchId: string) {
    const current = isBranchExpanded(branchId);
    setExpandedBranches((prev) => ({ ...prev, [branchId]: !current }));
  }

  return (
    <div
      className="wb-backdrop wb-backdrop-drawer wb-backdrop-help"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="wb-panel wb-panel-drawer wb-help-drawer">
        <div className="wb-panel-header">
          <div className="wb-inline-icon">
            <div className="wb-card-icon">
              <Icon name="bookOpen" size={20} />
            </div>
            <div>
              <h2 id={titleId}>Studio Help &amp; Reference Guide</h2>
              <p className="badge">Plain-English guides, studio workflows, and keyboard shortcuts.</p>
            </div>
          </div>
          <button type="button" className="wb-icon-btn" aria-label="Close help guide" onClick={onClose}>
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="wb-search-row">
          <Icon name="search" size={17} className="wb-search-icon" />
          <input
            aria-label="Search help topics"
            placeholder="Search help (e.g. firing fee, bisque, clay sale, hold days, shortcuts)…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="wb-help-layout">
          <nav aria-label="Help topics" className="wb-help-tree">
            <ul role="tree" className="wb-tree-root">
              {filteredTree.map((branch) => {
                const expanded = isBranchExpanded(branch.id);
                return (
                  <li key={branch.id} role="treeitem" aria-expanded={expanded} className="wb-tree-branch">
                    <button
                      type="button"
                      className="wb-tree-branch-btn"
                      onClick={() => toggleBranch(branch.id)}
                    >
                      <span className="wb-inline-icon">
                        <Icon name={branch.icon} size={15} />
                        <span>{branch.title}</span>
                      </span>
                      <Icon
                        name="chevronRight"
                        size={14}
                        className={expanded ? 'wb-chevron rotated' : 'wb-chevron'}
                      />
                    </button>
                    {expanded && (
                      <ul role="group" className="wb-tree-leaves">
                        {branch.articles.map((article) => (
                          <li key={article.id} role="treeitem" aria-selected={article.id === selectedArticle?.id}>
                            <button
                              type="button"
                              className={
                                article.id === selectedArticle?.id ? 'wb-tree-leaf-btn active' : 'wb-tree-leaf-btn'
                              }
                              onClick={() => onSelectTopic(article.id)}
                            >
                              {article.title}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
            {filteredTree.length === 0 && <p className="badge">No help articles matched &ldquo;{query}&rdquo;.</p>}
          </nav>

          {selectedArticle && (
            <article className="wb-help-article card stack" aria-label={selectedArticle.title}>
              <h3>{selectedArticle.title}</h3>
              <p>{selectedArticle.summary}</p>

              <div className="stack-xs">
                <strong>Step-by-step</strong>
                <ol className="wb-help-steps">
                  {selectedArticle.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>

              {selectedArticle.tips.length > 0 && (
                <div className="wb-help-callout stack-xs">
                  <strong>Good to know</strong>
                  <ul>
                    {selectedArticle.tips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedArticle.shortcuts && selectedArticle.shortcuts.length > 0 && (
                <div className="stack-xs">
                  <strong>Power-user shortcuts</strong>
                  <div className="wb-stage-pills">
                    {selectedArticle.shortcuts.map((sc) => (
                      <span key={sc} className="wb-kbd-pill">
                        {sc}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
