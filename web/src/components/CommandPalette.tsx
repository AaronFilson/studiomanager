import { type Piece, useCan } from '@studiomanager/api-client';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { useEffect, useId, useMemo, useRef, useState } from 'react';

import { stageLabel } from '../labels';
import { useUiVariant } from '../uiVariant';
import { type HelpTopicId, useHelpCenter } from './HelpCenter';
import { Icon, type IconName } from './Icons';
import { triggerOpenWizard } from './StudioSetupWizard';

export const COMMAND_PALETTE_OPEN_EVENT = 'sm:open-command-palette';
export const INTAKE_DRAWER_OPEN_EVENT = 'sm:open-intake-drawer';

export function triggerCommandPalette(): void {
  window.dispatchEvent(new CustomEvent(COMMAND_PALETTE_OPEN_EVENT));
}

interface CommandItem {
  id: string;
  label: string;
  hint: string;
  icon: IconName;
  shortcut?: string;
  run: () => void;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return target.isContentEditable;
}

function parseStudioIdFromPath(pathname: string): string | null {
  const match = /^\/studios\/([^/]+)/.exec(pathname);
  return match?.[1] ?? null;
}

function topicForPath(pathname: string): HelpTopicId {
  if (pathname.includes('/today')) return 'schedule.today';
  if (pathname.includes('/pieces')) return 'pieces.stages';
  if (pathname.includes('/kilns')) return 'kilns.loading';
  if (pathname.includes('/glazes')) return 'glazes.recipes';
  if (pathname.includes('/supplies')) return 'operations.supplies';
  if (pathname.includes('/payables') || pathname.includes('/my-consignment')) return 'operations.consignment';
  if (pathname.includes('/money')) return 'operations.money';
  if (pathname.includes('/calendar')) return 'schedule.calendar';
  if (pathname.includes('/roster')) return 'schedule.roster';
  if (pathname.includes('/maintenance')) return 'schedule.maintenance';
  if (pathname.includes('/members')) return 'admin.members';
  if (pathname.includes('/roles') || pathname.includes('/import') || pathname.includes('/webhooks') || pathname.includes('/suggestions')) {
    return 'admin.integrations';
  }
  if (pathname.includes('/settings')) return 'admin.settings';
  return 'getting-started.tour';
}

/**
 * Studio-wide power-user Command Bar (Ctrl+K / Cmd+K) and single-key navigation chords.
 * Completely invisible until invoked, and automatically ignores keystrokes inside form fields.
 */
export function CommandPalette() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isWorkbench, setVariant } = useUiVariant();
  const { openHelp } = useHelpCenter();
  const studioId = parseStudioIdFromPath(location.pathname);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const chordRef = useRef<{ prefix: string | null; timer: number | null }>({ prefix: null, timer: null });
  const titleId = useId();

  useEffect(() => {
    function onOpenEvent() {
      setQuery('');
      setActiveIndex(0);
      setOpen(true);
    }
    window.addEventListener(COMMAND_PALETTE_OPEN_EVENT, onOpenEvent);
    return () => window.removeEventListener(COMMAND_PALETTE_OPEN_EVENT, onOpenEvent);
  }, []);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    function clearChord() {
      if (chordRef.current.timer !== null) {
        window.clearTimeout(chordRef.current.timer);
      }
      chordRef.current = { prefix: null, timer: null };
    }

    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setQuery('');
        setActiveIndex(0);
        setOpen((prev) => !prev);
        return;
      }

      if (open) {
        if (event.key === 'Escape') {
          event.preventDefault();
          setOpen(false);
        }
        return;
      }

      if (!isWorkbench || event.ctrlKey || event.metaKey || event.altKey || isEditableTarget(event.target)) {
        return;
      }

      // If any modal/dialog is already open, don't fire background page chords
      if (document.querySelector('[role="dialog"]')) {
        return;
      }

      const key = event.key;
      if (key === '?') {
        event.preventDefault();
        openHelp(topicForPath(location.pathname));
        return;
      }

      if (key === '/') {
        const searchInput = document.querySelector<HTMLInputElement>('[data-shortcut-search="true"]');
        if (searchInput) {
          event.preventDefault();
          searchInput.focus();
          searchInput.select();
        }
        return;
      }

      const lower = key.toLowerCase();
      if (chordRef.current.prefix === 'g' && studioId) {
        clearChord();
        const destinations: Record<string, string> = {
          o: '/studios/$studioId',
          t: '/studios/$studioId/today',
          p: '/studios/$studioId/pieces',
          k: '/studios/$studioId/kilns',
          s: '/studios/$studioId/supplies',
          g: '/studios/$studioId/glazes',
          c: '/studios/$studioId/calendar',
          r: '/studios/$studioId/roster',
          m: '/studios/$studioId/money',
        };
        const target = destinations[lower];
        if (target) {
          event.preventDefault();
          void navigate({ to: target as '/studios/$studioId', params: { studioId } });
        }
        return;
      }

      if (lower === 'g' && studioId) {
        clearChord();
        chordRef.current = {
          prefix: 'g',
          timer: window.setTimeout(clearChord, 1200),
        };
        return;
      }

      if (lower === 'n' && studioId) {
        event.preventDefault();
        if (location.pathname === `/studios/${studioId}/pieces`) {
          window.dispatchEvent(new CustomEvent(INTAKE_DRAWER_OPEN_EVENT));
        } else {
          void navigate({ to: '/studios/$studioId/pieces', params: { studioId }, hash: 'intake' });
        }
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearChord();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isWorkbench, location.pathname, navigate, open, openHelp, studioId]);

  if (!open) return null;

  return (
    <div
      className="wb-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="wb-panel wb-cmd-panel">
        <div className="wb-between">
          <strong id={titleId} className="wb-inline-icon">
            <Icon name="bolt" size={17} />
            Quick Command &amp; Jump Bar
          </strong>
          <button type="button" className="wb-icon-btn" aria-label="Close command bar" onClick={() => setOpen(false)}>
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="wb-search-row" style={{ marginTop: '0.75rem' }}>
          <Icon name="search" size={17} className="wb-search-icon" />
          <input
            ref={inputRef}
            aria-label="Type a command or page name"
            placeholder="Jump to pieces, kilns, clay sale, fees, wizard, or help…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
          />
        </div>

        {studioId ? (
          <StudioCommandList
            studioId={studioId}
            query={query}
            activeIndex={activeIndex}
            setActiveIndex={setActiveIndex}
            onDone={() => setOpen(false)}
          />
        ) : (
          <GlobalCommandList
            query={query}
            activeIndex={activeIndex}
            setActiveIndex={setActiveIndex}
            onDone={() => setOpen(false)}
            setVariant={setVariant}
          />
        )}
      </div>
    </div>
  );
}

function StudioCommandList({
  studioId,
  query,
  activeIndex,
  setActiveIndex,
  onDone,
}: {
  studioId: string;
  query: string;
  activeIndex: number;
  setActiveIndex: (idx: number) => void;
  onDone: () => void;
}) {
  const navigate = useNavigate();
  const pathname = useLocation().pathname;
  const queryClient = useQueryClient();
  const { can } = useCan(studioId);
  const { openHelp } = useHelpCenter();
  const { isWorkbench, setVariant } = useUiVariant();

  const cachedPieces = useMemo<Piece[]>(() => {
    const entries = queryClient.getQueriesData<{ items?: Piece[] }>({
      queryKey: [{ _id: 'listPieces', path: { studioId } }],
    });
    const byId = new Map<string, Piece>();
    for (const [, data] of entries) {
      for (const piece of data?.items ?? []) {
        byId.set(piece.id, piece);
      }
    }
    return [...byId.values()];
  }, [queryClient, studioId]);

  const commands = useMemo<CommandItem[]>(() => {
    const go = (to: string, hash?: string) => {
      onDone();
      void navigate({ to: to as '/studios/$studioId', params: { studioId }, ...(hash ? { hash } : {}) });
    };

    const list: CommandItem[] = [];
    const trimmed = query.trim();
    const numMatch = /^#?(\d+)$/.exec(trimmed);

    for (const piece of cachedPieces.slice(0, 50)) {
      const latestNote = piece.timeline.at(-1)?.note;
      list.push({
        id: `piece-${piece.id}`,
        label: `Piece #${String(piece.number)}: ${piece.description ?? piece.makerMark ?? 'Untitled piece'}`,
        hint: [piece.makerName, stageLabel(piece.stage), latestNote].filter(Boolean).join(' · '),
        icon: 'pottery',
        shortcut: `#${String(piece.number)}`,
        run: () => {
          onDone();
          void navigate({
            to: '/studios/$studioId/pieces/$pieceId',
            params: { studioId, pieceId: piece.id },
          });
        },
      });
    }

    if (numMatch?.[1] && !cachedPieces.some((p) => String(p.number) === numMatch[1])) {
      const num = numMatch[1];
      list.push({
        id: `find-piece-${num}`,
        label: `Find piece #${num} on the shelf`,
        hint: `Open Pieces shelf filtered to #${num}`,
        icon: 'search',
        shortcut: `#${num}`,
        run: () => go('/studios/$studioId/pieces', `q-${num}`),
      });
    }

    list.push(
      {
        id: 'drop-off',
        label: 'Drop off a piece',
        hint: 'Log new greenware and calculate firing fee',
        icon: 'plus',
        shortcut: 'N',
        run: () => {
          onDone();
          if (pathname === `/studios/${studioId}/pieces`) {
            window.dispatchEvent(new CustomEvent(INTAKE_DRAWER_OPEN_EVENT));
          } else {
            void navigate({ to: '/studios/$studioId/pieces', params: { studioId }, hash: 'intake' });
          }
        },
      },
      {
        id: 'overview',
        label: 'Studio overview',
        hint: 'Notifications, quick actions & balance',
        icon: 'home',
        shortcut: 'G O',
        run: () => go('/studios/$studioId'),
      },
    );

    if (can('today.read')) {
      list.push({
        id: 'today',
        label: "Today's Floor",
        hint: 'Live handover, kiln bays & items needing attention',
        icon: 'sun',
        shortcut: 'G T',
        run: () => go('/studios/$studioId/today'),
      });
    }

    list.push({
      id: 'pieces',
      label: can('pieces.move') ? 'Pieces shelf' : 'My pieces',
      hint: 'Search pieces, filter stages, or batch-advance pots',
      icon: 'pottery',
      shortcut: 'G P',
      run: () => go('/studios/$studioId/pieces'),
    });

    if (can('kilns.manage')) {
      list.push({
        id: 'kilns',
        label: 'Kilns & firing loads',
        hint: 'Load bisque/glaze queues or import controller curves',
        icon: 'flame',
        shortcut: 'G K',
        run: () => go('/studios/$studioId/kilns'),
      });
    }

    list.push(
      {
        id: 'glazes',
        label: 'Glaze book & UMF chemistry',
        hint: 'Studio bucket glazes, private recipes & batch weights',
        icon: 'droplet',
        shortcut: 'G G',
        run: () => go('/studios/$studioId/glazes'),
      },
      {
        id: 'calendar',
        label: 'Calendar & wheel bookings',
        hint: 'Reserve studio spaces, wheels, or classes',
        icon: 'calendar',
        shortcut: 'G C',
        run: () => go('/studios/$studioId/calendar'),
      },
      {
        id: 'roster',
        label: 'Monitor & volunteer roster',
        hint: 'Take open shifts, ask for cover, or log hours',
        icon: 'clock',
        shortcut: 'G R',
        run: () => go('/studios/$studioId/roster'),
      },
    );

    if (can('supplies.manage')) {
      list.push({
        id: 'supplies',
        label: 'Clay, supplies & counter sales',
        hint: 'Inventory, sell clay to members, and review invoices',
        icon: 'package',
        shortcut: 'G S',
        run: () => go('/studios/$studioId/supplies'),
      });
    }

    if (can('maintenance.manage')) {
      list.push({
        id: 'maintenance',
        label: 'Equipment maintenance',
        hint: 'Kiln element intervals, clay traps & problem reports',
        icon: 'wrench',
        run: () => go('/studios/$studioId/maintenance'),
      });
    }

    if (can('money.read')) {
      list.push({
        id: 'money',
        label: 'Money, firing cards & exports',
        hint: 'Member balances, payments, payouts & QuickBooks/Xero CSV',
        icon: 'wallet',
        shortcut: 'G M',
        run: () => go('/studios/$studioId/money'),
      });
    }

    if (can('members.read')) {
      list.push({
        id: 'members',
        label: 'Members, invites & certifications',
        hint: 'Bulk email invites, duties & equipment sign-offs',
        icon: 'users',
        run: () => go('/studios/$studioId/members'),
      });
    }

    if (can('studio.settings.edit')) {
      list.push({
        id: 'settings',
        label: 'Settings, firing fees & data export',
        hint: 'Fee rules, pickup hold days, tax, API tokens & ZIP backup',
        icon: 'settings',
        run: () => go('/studios/$studioId/settings'),
      });
    }

    list.push(
      {
        id: 'wizard',
        label: 'Open Setup & Feature Tour Wizard',
        hint: 'Step-by-step studio configuration & walkthrough',
        icon: 'compass',
        run: () => {
          onDone();
          triggerOpenWizard();
        },
      },
      {
        id: 'help',
        label: 'Open Studio Help Guide',
        hint: 'Browse the full help tree & shortcuts',
        icon: 'bookOpen',
        shortcut: '?',
        run: () => {
          onDone();
          openHelp(topicForPath(pathname));
        },
      },
      {
        id: 'switch-ui',
        label: isWorkbench ? 'Switch to Classic A layout' : 'Switch to Workbench B layout',
        hint: 'Flip UI variant for side-by-side A/B comparison',
        icon: 'sliders',
        run: () => {
          setVariant(isWorkbench ? 'a' : 'b');
          onDone();
        },
      },
    );

    return list;
  }, [cachedPieces, can, isWorkbench, navigate, onDone, openHelp, pathname, query, setVariant, studioId]);

  return (
    <CommandListView
      items={commands}
      query={query}
      activeIndex={activeIndex}
      setActiveIndex={setActiveIndex}
    />
  );
}

function GlobalCommandList({
  query,
  activeIndex,
  setActiveIndex,
  onDone,
  setVariant,
}: {
  query: string;
  activeIndex: number;
  setActiveIndex: (idx: number) => void;
  onDone: () => void;
  setVariant: (v: 'a' | 'b') => void;
}) {
  const navigate = useNavigate();
  const { openHelp } = useHelpCenter();
  const { isWorkbench } = useUiVariant();

  const items: CommandItem[] = [
    {
      id: 'studios',
      label: 'All your studios',
      hint: 'Choose or create a studio workspace',
      icon: 'grid',
      run: () => {
        onDone();
        void navigate({ to: '/studios' });
      },
    },
    {
      id: 'help',
      label: 'Open Studio Help Guide',
      hint: 'Plain-English walkthroughs & shortcut reference',
      icon: 'bookOpen',
      shortcut: '?',
      run: () => {
        onDone();
        openHelp('getting-started.tour');
      },
    },
    {
      id: 'switch-ui',
      label: isWorkbench ? 'Switch to Classic A layout' : 'Switch to Workbench B layout',
      hint: 'Toggle A/B interface variant',
      icon: 'sliders',
      run: () => {
        setVariant(isWorkbench ? 'a' : 'b');
        onDone();
      },
    },
  ];

  return (
    <CommandListView
      items={items}
      query={query}
      activeIndex={activeIndex}
      setActiveIndex={setActiveIndex}
    />
  );
}

function CommandListView({
  items,
  query,
  activeIndex,
  setActiveIndex,
}: {
  items: CommandItem[];
  query: string;
  activeIndex: number;
  setActiveIndex: (idx: number) => void;
}) {
  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () => items.filter((item) => !q || `${item.label} ${item.hint} ${item.shortcut ?? ''}`.toLowerCase().includes(q)),
    [items, q],
  );
  const clamped = Math.min(activeIndex, Math.max(0, filtered.length - 1));

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (filtered.length === 0) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((clamped + 1) % filtered.length);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((clamped - 1 + filtered.length) % filtered.length);
      } else if (event.key === 'Enter' && !(event.target instanceof HTMLButtonElement)) {
        const chosen = filtered[clamped];
        if (chosen) {
          event.preventDefault();
          chosen.run();
        }
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [clamped, filtered, setActiveIndex]);

  if (filtered.length === 0) {
    return <p className="badge" style={{ marginTop: '0.75rem' }}>No matching actions for &ldquo;{query}&rdquo;.</p>;
  }

  return (
    <ul role="listbox" aria-label="Commands" className="wb-cmd-list">
      {filtered.map((item, idx) => (
        <li key={item.id} role="option" aria-selected={idx === clamped}>
          <button
            type="button"
            className={idx === clamped ? 'wb-cmd-item active' : 'wb-cmd-item'}
            onMouseEnter={() => setActiveIndex(idx)}
            onClick={item.run}
          >
            <div className="wb-inline-icon">
              <div className="wb-card-icon wb-card-icon-sm">
                <Icon name={item.icon} size={16} />
              </div>
              <div className="wb-cmd-text">
                <strong>{item.label}</strong>
                <span className="badge">{item.hint}</span>
              </div>
            </div>
            {item.shortcut && <kbd className="wb-kbd-pill">{item.shortcut}</kbd>}
          </button>
        </li>
      ))}
    </ul>
  );
}
