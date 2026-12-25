import type { Me } from '@studiomanager/api-client';
import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aStudio, fakeAuth, renderApp } from './renderApp';
import { API, server } from './server';

const studio = aStudio();
const SWITCHED_OFF = '2026-12-22T18:00:00Z';

function me(account: Partial<Me['account']> = {}): Me {
  return {
    account: { id: 'a1', displayName: 'Pat Potter', email: 'pat@example.com', ...account },
    memberships: [{ studio: { id: studio.id, name: studio.name }, role: 'OWNER' }],
  };
}

const refusedAsDeactivated = () =>
  HttpResponse.json(
    {
      type: '/problems/account-deactivated',
      title: 'Account deactivated',
      status: 403,
      detail: 'This account is deactivated. Reactivate it to carry on.',
      code: 'account-deactivated',
    },
    { status: 403, headers: { 'Content-Type': 'application/problem+json' } },
  );

describe('your account (ADR 28)', () => {
  it('shows who is signed in, from the header link', async () => {
    server.use(http.get(`${API}/api/v1/me`, () => HttpResponse.json(me())));
    const { user } = renderApp('/studios');

    await user.click(await screen.findByRole('link', { name: 'Pat Potter' }));

    expect(await screen.findByRole('heading', { name: 'Your account' })).toBeInTheDocument();
    expect(screen.getByText('pat@example.com')).toBeInTheDocument();
  });

  it('deactivates only after a second, explicit yes, then shows the deactivated screen', async () => {
    let calls = 0;
    server.use(
      http.get(`${API}/api/v1/me`, () => HttpResponse.json(me())),
      http.post(`${API}/api/v1/me/deactivate`, () => {
        calls += 1;
        return HttpResponse.json(me({ deactivatedAt: SWITCHED_OFF }));
      }),
    );
    const { user } = renderApp('/account');

    await user.click(await screen.findByRole('button', { name: 'Deactivate my account…' }));
    expect(calls).toBe(0);
    await user.click(screen.getByRole('button', { name: 'Yes, deactivate my account' }));

    expect(await screen.findByRole('heading', { name: 'Your account is deactivated' })).toBeInTheDocument();
    expect(calls).toBe(1);
    // The page it replaced is gone: nothing but the account itself answers now
    expect(screen.queryByRole('heading', { name: 'Your account' })).not.toBeInTheDocument();
  });

  it('leaves the account on when they change their mind', async () => {
    let calls = 0;
    server.use(
      http.get(`${API}/api/v1/me`, () => HttpResponse.json(me())),
      http.post(`${API}/api/v1/me/deactivate`, () => {
        calls += 1;
        return HttpResponse.json(me({ deactivatedAt: SWITCHED_OFF }));
      }),
    );
    const { user } = renderApp('/account');

    await user.click(await screen.findByRole('button', { name: 'Deactivate my account…' }));
    await user.click(screen.getByRole('button', { name: 'Keep my account on' }));

    expect(screen.getByRole('button', { name: 'Deactivate my account…' })).toBeInTheDocument();
    expect(calls).toBe(0);
  });

  it("says why a studio's only owner can't, and stays on the page", async () => {
    server.use(
      http.get(`${API}/api/v1/me`, () => HttpResponse.json(me())),
      http.post(`${API}/api/v1/me/deactivate`, () =>
        HttpResponse.json(
          {
            type: '/problems/conflict',
            title: 'Conflict',
            status: 409,
            detail: "You're the only owner of Clay Collective. Make someone else an owner first, then deactivate.",
            code: 'conflict',
          },
          { status: 409, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
    );
    const { user } = renderApp('/account');

    await user.click(await screen.findByRole('button', { name: 'Deactivate my account…' }));
    await user.click(screen.getByRole('button', { name: 'Yes, deactivate my account' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('only owner of Clay Collective');
    expect(screen.getByRole('heading', { name: 'Your account' })).toBeInTheDocument();
    // The choice is still there to make again once they've added an owner
    expect(screen.getByRole('button', { name: 'Yes, deactivate my account' })).toBeEnabled();
  });
});

describe('a deactivated account (ADR 28)', () => {
  it('sees the deactivated screen in place of any page, and reactivates back to that page', async () => {
    let deactivated = true;
    server.use(
      http.get(`${API}/api/v1/me`, () => HttpResponse.json(me(deactivated ? { deactivatedAt: SWITCHED_OFF } : {}))),
      http.get(`${API}/api/v1/studios/:studioId`, () =>
        deactivated ? refusedAsDeactivated() : HttpResponse.json(studio),
      ),
      http.post(`${API}/api/v1/me/reactivate`, () => {
        deactivated = false;
        return HttpResponse.json(me());
      }),
    );
    const { user } = renderApp(`/studios/${studio.id}`);

    expect(await screen.findByRole('heading', { name: 'Your account is deactivated' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Hello/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reactivate my account' }));

    expect(await screen.findByRole('heading', { name: 'Hello, Clay Collective' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Your account is deactivated' })).not.toBeInTheDocument();
  });

  it('can sign out instead', async () => {
    server.use(http.get(`${API}/api/v1/me`, () => HttpResponse.json(me({ deactivatedAt: SWITCHED_OFF }))));
    const auth = fakeAuth();
    const { user } = renderApp('/studios', auth);

    // The header has a Sign out of its own; this is the one on the deactivated screen
    const screenShown = await screen.findByRole('region', { name: 'Your account is deactivated' });
    await user.click(within(screenShown).getByRole('button', { name: 'Sign out' }));

    expect(auth.signOut).toHaveBeenCalled();
  });

  it('shows the screen when the account was switched off somewhere else', async () => {
    let deactivated = false;
    let accountReads = 0;
    server.use(
      http.get(`${API}/api/v1/me`, () => {
        accountReads += 1;
        return HttpResponse.json(me(deactivated ? { deactivatedAt: SWITCHED_OFF } : {}));
      }),
      http.get(`${API}/api/v1/studios/:studioId`, () =>
        deactivated ? refusedAsDeactivated() : HttpResponse.json(studio),
      ),
    );
    const { user } = renderApp('/studios');
    const studioLink = await screen.findByRole('link', { name: 'Clay Collective' });
    const readsBefore = accountReads;

    // On their phone, say. This tab still believes the account is on, and has it cached.
    deactivated = true;
    await user.click(studioLink);

    // The refusal makes it read the account again, rather than show a page of "not allowed"
    expect(await screen.findByRole('heading', { name: 'Your account is deactivated' })).toBeInTheDocument();
    await waitFor(() => expect(accountReads).toBeGreaterThan(readsBefore));
  });
});
