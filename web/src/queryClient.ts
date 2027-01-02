import { getMeQueryKey, hasProblemCode, isApiError } from '@studiomanager/api-client';
import { QueryClient } from '@tanstack/react-query';

export function createQueryClient(): QueryClient {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Retrying a 4xx can't succeed; retry network errors and 5xx a couple of times.
        retry: (failureCount, error) => !(isApiError(error) && error.status < 500) && failureCount < 2,
      },
    },
  });
  // Someone else changed what this page shows. Its error says to reload and try again, so
  // fetch the current version now, and the next try uses it.
  queryClient.getMutationCache().subscribe((event) => {
    if (event.type === 'updated' && event.action.type === 'error' && hasProblemCode(event.action.error, 'stale-version')) {
      void queryClient.invalidateQueries();
    }
  });
  // The account was deactivated somewhere else, in another tab or on their phone (ADR 28). Read it
  // again, and the root layout shows the deactivated screen in place of a page full of refusals.
  const rereadAccountWhenDeactivated = (error: unknown) => {
    if (hasProblemCode(error, 'account-deactivated')) {
      void queryClient.invalidateQueries({ queryKey: getMeQueryKey() });
    }
  };
  queryClient.getQueryCache().subscribe((event) => {
    if (event.type === 'updated' && event.action.type === 'error') {
      rereadAccountWhenDeactivated(event.action.error);
    }
  });
  queryClient.getMutationCache().subscribe((event) => {
    if (event.type === 'updated' && event.action.type === 'error') {
      rereadAccountWhenDeactivated(event.action.error);
    }
  });
  return queryClient;
}
