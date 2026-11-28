import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';

import { useAuth } from './auth/auth';
import { HelpCenterProvider } from './components/HelpCenter';
import { ServerWaking } from './components/ServerWaking';
import type { AppRouter } from './router';
import { UiVariantProvider } from './uiVariant';

interface Props {
  router: AppRouter;
  queryClient: QueryClient;
}

export function App({ router, queryClient }: Props) {
  const auth = useAuth();
  return (
    <QueryClientProvider client={queryClient}>
      <UiVariantProvider router={router}>
        <HelpCenterProvider>
          <ServerWaking />
          <RouterProvider router={router} context={{ auth }} />
        </HelpCenterProvider>
      </UiVariantProvider>
    </QueryClientProvider>
  );
}
