import { createContext, use } from 'react';

export const DEMO_STORAGE_KEY = 'sm.demo';
export const DEMO_STUDIO_ID = '5d1c0000-0000-4000-8000-000000000001';
export const BIG_SKUTT_ID = '5d1c0000-0000-4000-8000-000000000101';
export const DEMO_TODAY_PATH = `/studios/${DEMO_STUDIO_ID}/today`;

export interface DemoModeControls {
  isDemo: boolean;
  /** True when Microsoft Entra sign-in is configured in this build (`VITE_ENTRA_*`). */
  canRealSignIn: boolean;
  /** Activates the lazy-loaded Demo Clay Co. sandbox and navigates to `targetPath` (defaults to Today). */
  enterDemo: (targetPath?: string) => Promise<void>;
  /** Leaves the sandbox, clears demo query state, and optionally starts real OAuth sign-in. */
  exitDemo: (startRealSignIn?: boolean) => Promise<void>;
  /** Restores Demo Clay Co. to its initial seed state in this browser tab. */
  resetDemo: () => Promise<void>;
}

const defaultControls: DemoModeControls = {
  isDemo: false,
  canRealSignIn: false,
  enterDemo: () => Promise.resolve(),
  exitDemo: () => Promise.resolve(),
  resetDemo: () => Promise.resolve(),
};

export const DemoModeContext = createContext<DemoModeControls>(defaultControls);

export function useDemoMode(): DemoModeControls {
  return use(DemoModeContext);
}

export function writeStoredDemoFlag(active: boolean): void {
  try {
    if (active) {
      sessionStorage.setItem(DEMO_STORAGE_KEY, '1');
    } else {
      sessionStorage.removeItem(DEMO_STORAGE_KEY);
    }
  } catch {
    // Ignore privacy-mode or disabled storage errors
  }
}

export function readStoredDemoFlag(): boolean {
  try {
    return sessionStorage.getItem(DEMO_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function parseDemoQueryParam(searchStr: string): boolean | null {
  const params = new URLSearchParams(searchStr.startsWith('?') ? searchStr.slice(1) : searchStr);
  const raw = params.get('demo')?.trim().toLowerCase();
  if (raw === '1' || raw === 'true') return true;
  if (raw === '0' || raw === 'false' || raw === 'off') return false;
  return null;
}

export function resolveInitialDemoMode(searchStr = window.location.search): boolean {
  const fromQuery = parseDemoQueryParam(searchStr);
  if (fromQuery !== null) {
    writeStoredDemoFlag(fromQuery);
    return fromQuery;
  }
  return readStoredDemoFlag();
}

export function isDemoBannerHidden(searchStr = window.location.search): boolean {
  const params = new URLSearchParams(searchStr.startsWith('?') ? searchStr.slice(1) : searchStr);
  return params.get('demo_banner') === '0';
}
