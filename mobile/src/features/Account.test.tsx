import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { renderWithQueries, stubApi } from '../test/api';
import { AccountSettings, DeactivatedAccount } from './Account';

const SWITCHED_OFF = '2026-12-22T18:00:00Z';
const me = { account: { id: 'a1', displayName: 'Pat Potter', email: 'pat@example.com' }, memberships: [] };
const meSwitchedOff = { ...me, account: { ...me.account, deactivatedAt: SWITCHED_OFF } };

describe('AccountSettings (ADR 28)', () => {
  it('shows who is signed in', async () => {
    stubApi({ 'GET /api/v1/me': me });

    await renderWithQueries(<AccountSettings onDeactivated={jest.fn()} />);

    expect(await screen.findByText('Pat Potter')).toBeOnTheScreen();
    expect(screen.getByText('pat@example.com')).toBeOnTheScreen();
  });

  it('deactivates only after a second, explicit yes', async () => {
    const calls = stubApi({ 'GET /api/v1/me': me, 'POST /api/v1/me/deactivate': meSwitchedOff });
    const onDeactivated = jest.fn();
    await renderWithQueries(<AccountSettings onDeactivated={onDeactivated} />);

    await fireEvent.press(await screen.findByRole('button', { name: 'Deactivate my account…' }));
    expect(calls.filter((call) => call.method === 'POST')).toHaveLength(0);
    await fireEvent.press(screen.getByRole('button', { name: 'Yes, deactivate my account' }));

    await waitFor(() => expect(onDeactivated).toHaveBeenCalledTimes(1));
    expect(calls.filter((call) => call.path === '/api/v1/me/deactivate')).toHaveLength(1);
  });

  it('leaves the account on when they change their mind', async () => {
    const calls = stubApi({ 'GET /api/v1/me': me, 'POST /api/v1/me/deactivate': meSwitchedOff });
    const onDeactivated = jest.fn();
    await renderWithQueries(<AccountSettings onDeactivated={onDeactivated} />);

    await fireEvent.press(await screen.findByRole('button', { name: 'Deactivate my account…' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Keep my account on' }));

    expect(screen.getByRole('button', { name: 'Deactivate my account…' })).toBeOnTheScreen();
    expect(calls.filter((call) => call.method === 'POST')).toHaveLength(0);
    expect(onDeactivated).not.toHaveBeenCalled();
  });

  it("says why a studio's only owner can't, and keeps the choice on screen", async () => {
    stubApi({
      'GET /api/v1/me': me,
      'POST /api/v1/me/deactivate': () =>
        Response.json(
          {
            type: '/problems/conflict',
            title: 'Conflict',
            status: 409,
            detail: "You're the only owner of Clay Works. Make someone else an owner first, then deactivate.",
            code: 'conflict',
          },
          { status: 409, headers: { 'Content-Type': 'application/problem+json' } },
        ),
    });
    const onDeactivated = jest.fn();
    await renderWithQueries(<AccountSettings onDeactivated={onDeactivated} />);

    await fireEvent.press(await screen.findByRole('button', { name: 'Deactivate my account…' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Yes, deactivate my account' }));

    expect(await screen.findByText(/only owner of Clay Works/)).toBeOnTheScreen();
    expect(onDeactivated).not.toHaveBeenCalled();
    // Still there to press again once they've made someone else an owner
    expect(screen.getByRole('button', { name: 'Yes, deactivate my account' })).toBeEnabled();
  });
});

describe('DeactivatedAccount (ADR 28)', () => {
  it('says the account is off and switches it back on', async () => {
    const calls = stubApi({ 'POST /api/v1/me/reactivate': me });
    await renderWithQueries(<DeactivatedAccount deactivatedAt={SWITCHED_OFF} onSignOut={jest.fn()} />);

    expect(screen.getByRole('header', { name: 'Your account is deactivated' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Reactivate my account' }));

    await waitFor(() => expect(calls.filter((call) => call.path === '/api/v1/me/reactivate')).toHaveLength(1));
  });

  it('offers to sign out instead', async () => {
    const calls = stubApi({});
    const onSignOut = jest.fn();
    await renderWithQueries(<DeactivatedAccount deactivatedAt={SWITCHED_OFF} onSignOut={onSignOut} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Sign out' }));

    expect(onSignOut).toHaveBeenCalledTimes(1);
    expect(calls).toHaveLength(0);
  });
});
