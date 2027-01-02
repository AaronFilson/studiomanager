import { getMeQueryKey, reactivateMyAccountMutation } from '@studiomanager/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '../auth/auth';
import { formatDate } from '../labels';
import { ErrorMessage } from './ErrorMessage';

/**
 * What a signed-in person sees, on every page, while their account is deactivated (ADR 28). The
 * API refuses them everything else, so this offers the two things that still work: switching the
 * account back on, and signing out.
 */
export function DeactivatedAccount({ deactivatedAt }: { deactivatedAt: string }) {
  const auth = useAuth();
  const queryClient = useQueryClient();
  const reactivate = useMutation({
    ...reactivateMyAccountMutation(),
    onSuccess: async (me) => {
      queryClient.setQueryData(getMeQueryKey(), me);
      // Whatever was asked for while the account was off was refused; ask again
      await queryClient.invalidateQueries();
    },
  });

  return (
    <section className="stack" aria-labelledby="deactivated-title">
      <h1 id="deactivated-title">Your account is deactivated</h1>
      <p>
        You switched it off on {formatDate(deactivatedAt)}. Your studios still have you as a member, with the role you
        had, and nothing of yours was removed.
      </p>
      <p>While it&apos;s off you can&apos;t use Studio Manager, and studio notices aren&apos;t emailed to you.</p>
      <div className="row">
        <button
          type="button"
          className="primary"
          disabled={reactivate.isPending}
          onClick={() => reactivate.mutate({})}
        >
          {reactivate.isPending ? 'Reactivating…' : 'Reactivate my account'}
        </button>
        <button type="button" onClick={() => void auth.signOut()}>
          Sign out
        </button>
      </div>
      {reactivate.isError && <ErrorMessage error={reactivate.error} />}
    </section>
  );
}
