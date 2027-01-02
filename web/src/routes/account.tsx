import { deactivateMyAccountMutation, getMeOptions, getMeQueryKey } from '@studiomanager/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';

import { requireSignIn } from '../auth/requireSignIn';
import { ErrorMessage } from '../components/ErrorMessage';

/** A person's own account: who they're signed in as, and switching the account off (ADR 28). */
export const Route = createFileRoute('/account')({
  beforeLoad: requireSignIn,
  pendingComponent: () => <p>Taking you to sign in…</p>,
  component: AccountPage,
});

function AccountPage() {
  const me = useQuery(getMeOptions());

  if (me.isPending) {
    return <p>Loading your account…</p>;
  }
  if (me.isError) {
    return <ErrorMessage error={me.error} />;
  }
  const { account } = me.data;
  return (
    <div className="stack">
      <h1>Your account</h1>
      <dl className="facts">
        <dt>Name</dt>
        <dd>{account.displayName ?? 'Not given'}</dd>
        <dt>Email</dt>
        <dd>{account.email ?? 'Not given'}</dd>
      </dl>
      <p className="badge">Your name and email come from the service you sign in with.</p>
      <p>
        <Link to="/studios">Back to your studios</Link>
      </p>
      <DeactivateAccount />
    </div>
  );
}

function DeactivateAccount() {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const deactivate = useMutation({
    ...deactivateMyAccountMutation(),
    // The root layout reads this, and shows the deactivated screen in place of every page
    onSuccess: (me) => queryClient.setQueryData(getMeQueryKey(), me),
  });

  return (
    <section className="card stack" aria-labelledby="deactivate-title">
      <h2 id="deactivate-title">Deactivate your account</h2>
      <p>This switches your account off until you sign in and switch it back on. While it&apos;s off:</p>
      <ul>
        <li>you can&apos;t use Studio Manager, in any studio;</li>
        <li>your API tokens and any assistant you connected stop working;</li>
        <li>studio notices wait in your inbox and aren&apos;t emailed to you.</li>
      </ul>
      <p>
        Your studios keep you as a member, shown as deactivated, with your role, your pieces and your balance as they
        are. Deactivating doesn&apos;t delete your account or anything in it.
      </p>
      {confirming ? (
        <div className="stack" role="group" aria-label="Confirm deactivating your account">
          <p>
            <strong>Deactivate your account now?</strong>
          </p>
          <div className="row">
            <button
              type="button"
              className="danger"
              disabled={deactivate.isPending}
              onClick={() => deactivate.mutate({})}
            >
              {deactivate.isPending ? 'Deactivating…' : 'Yes, deactivate my account'}
            </button>
            <button type="button" disabled={deactivate.isPending} onClick={() => setConfirming(false)}>
              Keep my account on
            </button>
          </div>
        </div>
      ) : (
        <div>
          <button type="button" onClick={() => setConfirming(true)}>
            Deactivate my account…
          </button>
        </div>
      )}
      {deactivate.isError && <ErrorMessage error={deactivate.error} />}
    </section>
  );
}
