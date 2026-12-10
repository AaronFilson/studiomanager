import { configureApiClient } from '@studiomanager/api-client';
import { createMemoryHistory } from '@tanstack/react-router';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { App } from '../App';
import appSource from '../App.tsx?raw';
import { type Auth, AuthContext } from '../auth/auth';
import { AuthNotConfigured } from '../auth/AuthNotConfigured';
import demoBannerSource from '../demo/DemoBanner.tsx?raw';
import { DEMO_STORAGE_KEY, DEMO_STUDIO_ID } from '../demo/demoMode';
import { DemoModeProvider } from '../demo/DemoModeProvider';
import demoProviderSource from '../demo/DemoModeProvider.tsx?raw';
import mainSource from '../main.tsx?raw';
import { createQueryClient } from '../queryClient';
import { createAppRouter } from '../router';
import landingSource from '../routes/index.tsx?raw';
import { signedOut } from './renderApp';
import { API, server } from './server';

function renderWithDemoProvider(
  initialPath: string,
  options: {
    auth?: Auth;
    configured?: boolean;
    startRealSignIn?: (returnTo?: string) => Promise<void>;
  } = {},
) {
  const { auth = signedOut(), configured = true, startRealSignIn = vi.fn(() => Promise.resolve()) } = options;
  const queryClient = createQueryClient();
  const router = createAppRouter(queryClient, createMemoryHistory({ initialEntries: [initialPath] }));
  const user = userEvent.setup();
  const app = <App router={router} queryClient={queryClient} />;

  if (configured) {
    configureApiClient({ baseUrl: API, getAccessToken: () => auth.getAccessToken() });
  }

  render(
    <DemoModeProvider
      router={router}
      queryClient={queryClient}
      apiBaseUrl={API}
      {...(configured ? { getRealAccessToken: () => auth.getAccessToken(), startRealSignIn } : {})}
      demoChildren={app}
    >
      {configured ? (
        <AuthContext value={auth}>{app}</AuthContext>
      ) : (
        <AuthNotConfigured problems={['VITE_ENTRA_CLIENT_ID is not set']} />
      )}
    </DemoModeProvider>,
  );

  return { auth, queryClient, router, startRealSignIn, user };
}

describe('Interactive Demo Clay Co. sandbox (ADR 27)', () => {
  it('renders Explore Demo Clay Co. on the landing page in both Classic A and Workbench B', async () => {
    const { user } = renderWithDemoProvider('/?ui=a');

    expect(await screen.findByRole('button', { name: /Explore Demo Clay Co\./i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Workbench B/i }));
    expect(document.documentElement.dataset.ui).toBe('b');
    expect(screen.getByRole('button', { name: /Explore Demo Clay Co\./i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('enters Today without calling MSAL or network, supports mutations + Reset demo, and flushes query cache on exit', async () => {
    const networkRequests: string[] = [];
    server.events.on('request:start', ({ request }) => {
      networkRequests.push(request.url);
    });

    const { auth, queryClient, router, startRealSignIn, user } = renderWithDemoProvider('/');

    await user.click(await screen.findByRole('button', { name: /Explore Demo Clay Co\./i }));

    // Lands directly on Today at Demo Clay Co. with the sandbox banner and zero MSAL / network traffic
    expect(await screen.findByRole('heading', { name: /^Today,/ })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(`/studios/${DEMO_STUDIO_ID}/today`);
    expect(sessionStorage.getItem(DEMO_STORAGE_KEY)).toBe('1');
    expect(auth.signIn).not.toHaveBeenCalled();
    expect(networkRequests).toEqual([]);

    const banner = screen.getByRole('region', { name: 'Interactive demo sandbox' });
    expect(within(banner).getByText(/Changes stay in this browser tab/i)).toBeInTheDocument();

    // Switch to Workbench B, jump to Assistant suggestions, and approve the Gerstley borate reorder proposal
    await user.click(screen.getByRole('button', { name: /Workbench B/i }));
    expect(document.documentElement.dataset.ui).toBe('b');

    await user.click(screen.getByRole('link', { name: /Assistant suggestions/i }));
    expect(await screen.findByRole('heading', { name: 'Assistant suggestions' })).toBeInTheDocument();
    expect(await screen.findByText(/Request 25 × Gerstley borate/)).toBeInTheDocument();
    expect(screen.getByText('3 waiting')).toBeInTheDocument();

    const [firstApprove] = screen.getAllByRole('button', { name: 'Approve' });
    await user.click(firstApprove as HTMLElement);

    await waitFor(() => {
      expect(screen.queryByText(/Request 25 × Gerstley borate/)).not.toBeInTheDocument();
    });
    expect(screen.getByText('2 waiting')).toBeInTheDocument();

    // Reset demo restores initial seed state in-place
    await user.click(within(banner).getByRole('button', { name: 'Reset demo' }));
    expect(await screen.findByText(/Request 25 × Gerstley borate/)).toBeInTheDocument();
    expect(screen.getByText('3 waiting')).toBeInTheDocument();

    // Sign in to a real studio clears sessionStorage, flushes TanStack Query cache, and triggers real OAuth sign-in
    expect(queryClient.getQueryCache().getAll().length).toBeGreaterThan(0);
    await user.click(within(banner).getByRole('button', { name: 'Sign in to a real studio' }));

    await waitFor(() => {
      expect(sessionStorage.getItem(DEMO_STORAGE_KEY)).toBeNull();
    });
    expect(router.state.location.pathname).toBe('/');
    expect(queryClient.getQueryCache().getAll().length).toBe(0);
    expect(startRealSignIn).toHaveBeenCalledWith('/studios');
    expect(networkRequests).toEqual([]);
  });

  it('supports direct deep-linking to /?demo=1&ui=b and unconfigured local checkouts', async () => {
    const { router, user } = renderWithDemoProvider('/?demo=1&ui=b', { configured: false });

    expect(await screen.findByRole('heading', { name: /^Today,/ })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(`/studios/${DEMO_STUDIO_ID}/today`);
    expect(document.documentElement.dataset.ui).toBe('b');
    expect(screen.getByText('Waiting bisque')).toBeInTheDocument();

    // Navigate to Supplies -> Orders & invoices -> open Riverbend Clay Supply -> Compare readers
    const sidebarNav = screen.getByRole('navigation', { name: 'Demo Clay Co.' });
    await user.click(within(sidebarNav).getByRole('link', { name: /^Supplies/i }));
    await user.click(await screen.findByRole('tab', { name: /Orders & invoices/i }));
    await user.click(await screen.findByRole('button', { name: 'Open' }));
    const compareBtn = await screen.findByRole('button', { name: 'Compare readers' });
    await user.click(compareBtn);
    expect(await screen.findByText('What each reader read')).toBeInTheDocument();
    expect(screen.getByText(/check pallet freight/i)).toBeInTheDocument();

    // Exiting demo on an unconfigured build returns cleanly to AuthNotConfigured with an Explore CTA
    const banner = screen.getByRole('region', { name: 'Interactive demo sandbox' });
    await user.click(within(banner).getByRole('button', { name: 'Exit demo' }));
    expect(await screen.findByRole('heading', { name: 'Sign-in is not configured' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Explore Demo Clay Co\./i })).toBeInTheDocument();
  });

  it('keeps demoTransport and seed fixtures strictly behind dynamic import() for lazy code-splitting', () => {
    for (const source of [mainSource, appSource, demoProviderSource, demoBannerSource, landingSource]) {
      expect(source).not.toMatch(/^\s*import\s+(?!type\b).*from\s+['"][^'"]*demo(Runtime|Transport|Seed)['"]/m);
    }
    expect(demoProviderSource).toContain("import('./demoRuntime')");
  });
});
