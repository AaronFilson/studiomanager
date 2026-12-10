import { configureApiClient } from '@studiomanager/api-client';
import type { QueryClient } from '@tanstack/react-query';
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { type Auth, AuthContext } from '../auth/auth';
import type { AppRouter } from '../router';
import { resetWakeState } from '../wakeApi';
import {
  DEMO_TODAY_PATH,
  DemoModeContext,
  type DemoModeControls,
  parseDemoQueryParam,
  resolveInitialDemoMode,
  writeStoredDemoFlag,
} from './demoMode';
import type { DemoRuntime } from './demoRuntime';

interface Props {
  router: AppRouter;
  queryClient: QueryClient;
  apiBaseUrl: string;
  /** Real API bearer-token getter when MSAL is configured; omitted on unconfigured local builds. */
  getRealAccessToken?: () => Promise<string | undefined>;
  /** Real sign-in trigger when MSAL is configured (e.g. `instance.loginRedirect`). */
  startRealSignIn?: (returnTo?: string) => Promise<void>;
  /** App tree rendered when demo mode is active (without `MsalAuthProvider` shadowing `AuthContext`). */
  demoChildren: ReactNode;
  /** Tree rendered when demo mode is inactive (`MsalAuthProvider` + `App`, or `AuthNotConfigured`). */
  children: ReactNode;
}

/**
 * Manages the boundary between real Microsoft Entra sessions and the lazy-loaded in-browser
 * Demo Clay Co. sandbox (`?demo=1`). Never bundles `demoRuntime` unless demo mode is entered,
 * and always clears `queryClient` across transitions so demo and real data never mix.
 */
export function DemoModeProvider({
  router,
  queryClient,
  apiBaseUrl,
  getRealAccessToken,
  startRealSignIn,
  demoChildren,
  children,
}: Props) {
  const [isDemo, setIsDemo] = useState<boolean>(() => resolveInitialDemoMode(router.state.location.searchStr));
  const [runtime, setRuntime] = useState<DemoRuntime | null>(null);
  const runtimePromiseRef = useRef<Promise<DemoRuntime> | null>(null);

  const restoreRealApiClient = useCallback(() => {
    configureApiClient({
      baseUrl: apiBaseUrl,
      getAccessToken: getRealAccessToken ?? (() => Promise.resolve(undefined)),
    });
  }, [apiBaseUrl, getRealAccessToken]);

  const exitDemo = useCallback(
    async (triggerSignIn = false) => {
      writeStoredDemoFlag(false);
      await queryClient.cancelQueries();
      setIsDemo(false);
      await router.navigate({ to: '/', replace: true });
      await queryClient.cancelQueries();
      queryClient.clear();
      restoreRealApiClient();
      if (triggerSignIn && startRealSignIn) {
        await startRealSignIn('/studios');
      }
    },
    [queryClient, restoreRealApiClient, router, startRealSignIn],
  );

  const wireDemoClient = useCallback((activeRuntime: DemoRuntime) => {
    configureApiClient({
      baseUrl: window.location.origin,
      getAccessToken: () => Promise.resolve('demo-sandbox-token'),
      fetch: activeRuntime.transport.fetch,
    });
  }, []);

  const loadAndWireRuntime = useCallback(async (): Promise<DemoRuntime> => {
    if (runtime) {
      wireDemoClient(runtime);
      return runtime;
    }
    runtimePromiseRef.current ??= import('./demoRuntime').then((mod) => {
      const created = mod.createDemoRuntime();
      // Configure the API client BEFORE state triggers <App /> mount so the very first query uses demoFetch.
      wireDemoClient(created);
      setRuntime(created);
      return created;
    });
    const loaded = await runtimePromiseRef.current;
    wireDemoClient(loaded);
    return loaded;
  }, [runtime, wireDemoClient]);

  const enterDemo = useCallback(
    async (targetPath = DEMO_TODAY_PATH) => {
      resetWakeState();
      writeStoredDemoFlag(true);
      await queryClient.cancelQueries();
      queryClient.clear();
      const loaded = await loadAndWireRuntime();
      loaded.transport.reset();
      setIsDemo(true);
      await router.navigate({ to: targetPath });
    },
    [loadAndWireRuntime, queryClient, router],
  );

  const resetDemo = useCallback(async () => {
    const loaded = await loadAndWireRuntime();
    loaded.transport.reset();
    await queryClient.invalidateQueries();
  }, [loadAndWireRuntime, queryClient]);

  // Boot-time activation when the user arrived directly via `?demo=1` or reloaded an active sandbox tab.
  useEffect(() => {
    if (!isDemo) return;
    resetWakeState();
    void loadAndWireRuntime();
  }, [isDemo, loadAndWireRuntime]);

  // Watch for in-app navigation to a URL carrying `?demo=1` or `?demo=0`.
  useEffect(() => {
    return router.subscribe('onBeforeLoad', ({ toLocation }) => {
      const flag = parseDemoQueryParam(toLocation.searchStr);
      if (flag === true && !isDemo) {
        void enterDemo(toLocation.pathname === '/' ? DEMO_TODAY_PATH : toLocation.pathname);
      } else if (flag === false && isDemo) {
        void exitDemo(false);
      }
    });
  }, [enterDemo, exitDemo, isDemo, router]);

  const demoAuth = useMemo<Auth | null>(() => {
    if (!isDemo || !runtime) return null;
    return runtime.createAuth(() => exitDemo(false));
  }, [exitDemo, isDemo, runtime]);

  const controls = useMemo<DemoModeControls>(
    () => ({
      isDemo,
      canRealSignIn: Boolean(startRealSignIn ?? getRealAccessToken),
      enterDemo,
      exitDemo,
      resetDemo,
    }),
    [enterDemo, exitDemo, getRealAccessToken, isDemo, resetDemo, startRealSignIn],
  );

  if (isDemo) {
    if (!runtime || !demoAuth) {
      return (
        <DemoModeContext value={controls}>
          <main id="main" className="container">
            <p>Opening Demo Clay Co.…</p>
          </main>
        </DemoModeContext>
      );
    }
    return (
      <DemoModeContext value={controls}>
        <AuthContext value={demoAuth}>{demoChildren}</AuthContext>
      </DemoModeContext>
    );
  }

  return <DemoModeContext value={controls}>{children}</DemoModeContext>;
}
