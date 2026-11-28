import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { Icon } from './components/Icons';
import type { AppRouter } from './router';

export type UiVariant = 'a' | 'b';

export interface VariantBucketStats {
  views: number;
  actions: number;
  lastAction: string | null;
}

export interface AbStats {
  a: VariantBucketStats;
  b: VariantBucketStats;
  switches: number;
}

interface UiVariantContextValue {
  variant: UiVariant;
  isWorkbench: boolean;
  stats: AbStats;
  setVariant: (next: UiVariant) => void;
  recordAction: (label: string) => void;
  resetStats: () => void;
}

export const UI_VARIANT_STORAGE_KEY = 'sm.ui.variant';
export const UI_STATS_STORAGE_KEY = 'sm.ui.ab_stats';

const emptyStats = (): AbStats => ({
  a: { views: 0, actions: 0, lastAction: null },
  b: { views: 0, actions: 0, lastAction: null },
  switches: 0,
});

function readBucket(raw: unknown): VariantBucketStats {
  if (typeof raw !== 'object' || raw === null) {
    return { views: 0, actions: 0, lastAction: null };
  }
  const rec = raw as Record<string, unknown>;
  return {
    views: typeof rec.views === 'number' && Number.isFinite(rec.views) ? rec.views : 0,
    actions: typeof rec.actions === 'number' && Number.isFinite(rec.actions) ? rec.actions : 0,
    lastAction: typeof rec.lastAction === 'string' ? rec.lastAction : null,
  };
}

function readStoredStats(): AbStats {
  try {
    const raw = localStorage.getItem(UI_STATS_STORAGE_KEY);
    if (!raw) return emptyStats();
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed !== 'object' || parsed === null) return emptyStats();
    const rec = parsed as Record<string, unknown>;
    return {
      a: readBucket(rec.a),
      b: readBucket(rec.b),
      switches: typeof rec.switches === 'number' && Number.isFinite(rec.switches) ? rec.switches : 0,
    };
  } catch {
    return emptyStats();
  }
}

function writeStoredStats(stats: AbStats): void {
  try {
    localStorage.setItem(UI_STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota or privacy-mode failures
  }
}

function readStoredVariant(): UiVariant | null {
  try {
    const stored = localStorage.getItem(UI_VARIANT_STORAGE_KEY);
    if (stored === 'a' || stored === 'b') return stored;
    return null;
  } catch {
    return null;
  }
}

function writeStoredVariant(variant: UiVariant): void {
  try {
    localStorage.setItem(UI_VARIANT_STORAGE_KEY, variant);
  } catch {
    // Ignore storage failures
  }
}

function parseSearchParam(searchStr: string): UiVariant | 'auto' | null {
  const params = new URLSearchParams(searchStr.startsWith('?') ? searchStr.slice(1) : searchStr);
  const raw = params.get('ui')?.trim().toLowerCase();
  if (raw === 'a' || raw === 'classic') return 'a';
  if (raw === 'b' || raw === 'workbench') return 'b';
  if (raw === 'auto' || raw === 'ab') return 'auto';
  return null;
}

function resolveInitialVariant(routerSearch: string): UiVariant {
  const fromQuery = parseSearchParam(routerSearch || window.location.search);
  const stored = readStoredVariant();
  if (fromQuery === 'a' || fromQuery === 'b') {
    writeStoredVariant(fromQuery);
    return fromQuery;
  }
  if (fromQuery === 'auto') {
    if (stored) return stored;
    const assigned: UiVariant = Math.random() < 0.5 ? 'a' : 'b';
    writeStoredVariant(assigned);
    return assigned;
  }
  return stored ?? 'a';
}

const UiVariantContext = createContext<UiVariantContextValue>({
  variant: 'a',
  isWorkbench: false,
  stats: emptyStats(),
  setVariant: () => undefined,
  recordAction: () => undefined,
  resetStats: () => undefined,
});

export function UiVariantProvider({ router, children }: { router: AppRouter; children: ReactNode }) {
  const [variant, setVariantState] = useState<UiVariant>(() => resolveInitialVariant(router.state.location.searchStr));
  const [stats, setStats] = useState<AbStats>(() => {
    const initialVariant = resolveInitialVariant(router.state.location.searchStr);
    const current = readStoredStats();
    const updated: AbStats = {
      ...current,
      [initialVariant]: { ...current[initialVariant], views: current[initialVariant].views + 1 },
    };
    writeStoredStats(updated);
    return updated;
  });

  const activeVariantRef = useRef<UiVariant>(variant);
  const lastPathRef = useRef<string>(router.state.location.pathname);

  useEffect(() => {
    activeVariantRef.current = variant;
    document.documentElement.dataset.ui = variant;
  }, [variant]);

  useEffect(() => {
    return router.subscribe('onResolved', ({ toLocation }) => {
      const param = parseSearchParam(toLocation.searchStr);
      let effective = activeVariantRef.current;
      if (param === 'a' || param === 'b') {
        effective = param;
        activeVariantRef.current = param;
        writeStoredVariant(param);
        setVariantState(param);
      } else if (param === 'auto' && !readStoredVariant()) {
        const assigned: UiVariant = Math.random() < 0.5 ? 'a' : 'b';
        effective = assigned;
        activeVariantRef.current = assigned;
        writeStoredVariant(assigned);
        setVariantState(assigned);
      }
      if (toLocation.pathname !== lastPathRef.current) {
        lastPathRef.current = toLocation.pathname;
        setStats((prev) => {
          const next: AbStats = {
            ...prev,
            [effective]: { ...prev[effective], views: prev[effective].views + 1 },
          };
          writeStoredStats(next);
          return next;
        });
      }
    });
  }, [router]);

  const setVariant = useCallback((next: UiVariant) => {
    setVariantState((prev) => {
      if (prev === next) return prev;
      writeStoredVariant(next);
      setStats((s) => {
        const updated: AbStats = {
          ...s,
          switches: s.switches + 1,
          [next]: { ...s[next], views: s[next].views + 1 },
        };
        writeStoredStats(updated);
        return updated;
      });
      return next;
    });
  }, []);

  const recordAction = useCallback((label: string) => {
    const current = activeVariantRef.current;
    setStats((prev) => {
      const next: AbStats = {
        ...prev,
        [current]: {
          views: prev[current].views,
          actions: prev[current].actions + 1,
          lastAction: label,
        },
      };
      writeStoredStats(next);
      return next;
    });
  }, []);

  const resetStats = useCallback(() => {
    const fresh = emptyStats();
    writeStoredStats(fresh);
    setStats(fresh);
  }, []);

  const value = useMemo<UiVariantContextValue>(
    () => ({
      variant,
      isWorkbench: variant === 'b',
      stats,
      setVariant,
      recordAction,
      resetStats,
    }),
    [variant, stats, setVariant, recordAction, resetStats],
  );

  return <UiVariantContext value={value}>{children}</UiVariantContext>;
}

export function useUiVariant(): UiVariantContextValue {
  return useContext(UiVariantContext);
}

/** Header switcher + A/B Lab session telemetry popover. */
export function UiVariantBar() {
  const { variant, stats, setVariant, resetStats } = useUiVariant();
  const [labOpen, setLabOpen] = useState(false);
  const [copied, setCopied] = useState<'a' | 'b' | null>(null);

  useEffect(() => {
    if (!labOpen) return undefined;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setLabOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [labOpen]);

  function shareUrl(target: UiVariant): string {
    const url = new URL(window.location.href);
    url.searchParams.set('ui', target);
    return url.toString();
  }

  function copyShareLink(target: UiVariant) {
    const link = shareUrl(target);
    void navigator.clipboard.writeText(link).then(
      () => {
        setCopied(target);
      },
      () => undefined,
    );
  }

  return (
    <div className="ab-switcher-wrap">
      <div className="ab-segmented" role="group" aria-label="UI variant">
        <button
          type="button"
          className={variant === 'a' ? 'ab-seg-btn active' : 'ab-seg-btn'}
          aria-pressed={variant === 'a'}
          onClick={() => setVariant('a')}
        >
          Classic A
        </button>
        <button
          type="button"
          className={variant === 'b' ? 'ab-seg-btn active' : 'ab-seg-btn'}
          aria-pressed={variant === 'b'}
          onClick={() => setVariant('b')}
        >
          <Icon name="sparkles" size={14} />
          Workbench B
        </button>
      </div>
      <button
        type="button"
        className="ab-lab-trigger"
        aria-expanded={labOpen}
        onClick={() => setLabOpen((open) => !open)}
      >
        <Icon name="sliders" size={15} />
        A/B Lab
      </button>

      {labOpen && (
        <section className="ab-lab-popover card stack" aria-label="A/B testing lab">
          <div className="wb-between">
            <strong>UI A/B Testing Lab</strong>
            <button type="button" className="wb-icon-btn" aria-label="Close A/B lab" onClick={() => setLabOpen(false)}>
              <Icon name="close" size={16} />
            </button>
          </div>
          <p className="badge">
            Compare <strong>Classic A</strong> (single-column forms) against <strong>Workbench B</strong> (icon sidebar,
            shelf-first workflows, and slide-over drawers). Append <code>?ui=a</code>, <code>?ui=b</code>, or{' '}
            <code>?ui=auto</code> (50/50 split) to any link.
          </p>
          <table className="table ab-stats-table">
            <thead>
              <tr>
                <th scope="col">Variant</th>
                <th scope="col">Views</th>
                <th scope="col">Completed tasks</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Classic A</td>
                <td>{stats.a.views}</td>
                <td>
                  {stats.a.actions}
                  {stats.a.lastAction && <span className="badge"> ({stats.a.lastAction})</span>}
                </td>
              </tr>
              <tr>
                <td>Workbench B</td>
                <td>{stats.b.views}</td>
                <td>
                  {stats.b.actions}
                  {stats.b.lastAction && <span className="badge"> ({stats.b.lastAction})</span>}
                </td>
              </tr>
            </tbody>
          </table>
          <p className="badge">Variant switches this session: {stats.switches}</p>
          <div className="row">
            <button type="button" onClick={() => copyShareLink('a')}>
              {copied === 'a' ? 'Copied A link' : 'Copy ?ui=a link'}
            </button>
            <button type="button" onClick={() => copyShareLink('b')}>
              {copied === 'b' ? 'Copied B link' : 'Copy ?ui=b link'}
            </button>
            <button type="button" onClick={resetStats}>
              Reset counts
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
