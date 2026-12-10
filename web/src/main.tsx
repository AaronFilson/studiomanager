import './styles.css';

import { configureApiClient } from '@studiomanager/api-client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';
import { AuthNotConfigured } from './auth/AuthNotConfigured';
import { acquireApiToken, createMsalInstance } from './auth/msal';
import { MsalAuthProvider } from './auth/MsalAuthProvider';
import { readConfig } from './config';
import { resolveInitialDemoMode } from './demo/demoMode';
import { DemoModeProvider } from './demo/DemoModeProvider';
import { createQueryClient } from './queryClient';
import { createAppRouter } from './router';
import { wakeApi } from './wakeApi';

const container = document.getElementById('root');
if (!container) {
  throw new Error('index.html is missing <div id="root">');
}
const root = createRoot(container);
const config = readConfig(import.meta.env, window.location.origin);
const initialDemo = resolveInitialDemoMode(window.location.search);
const queryClient = createQueryClient();
const router = createAppRouter(queryClient);
const app = <App router={router} queryClient={queryClient} />;

if (config.auth) {
  const { scopes } = config.auth;
  const msal = createMsalInstance(config.auth);
  const getRealAccessToken = () => acquireApiToken(msal, scopes);
  const startRealSignIn = (returnTo = '/') =>
    msal.loginRedirect({ scopes, redirectStartPage: new URL(returnTo, window.location.origin).href });

  if (!initialDemo) {
    // Configure the shared client before anything renders, so the first query is authenticated.
    configureApiClient({ baseUrl: config.apiBaseUrl, getAccessToken: getRealAccessToken });
    // Start waking a scaled-to-zero API now, in parallel with sign-in (plan 23); skipped in demo sandbox (ADR 27).
    void wakeApi(config.apiBaseUrl);
  }

  root.render(
    <StrictMode>
      <DemoModeProvider
        router={router}
        queryClient={queryClient}
        apiBaseUrl={config.apiBaseUrl}
        getRealAccessToken={getRealAccessToken}
        startRealSignIn={startRealSignIn}
        demoChildren={app}
      >
        <MsalAuthProvider instance={msal} scopes={scopes}>
          {app}
        </MsalAuthProvider>
      </DemoModeProvider>
    </StrictMode>,
  );
} else {
  root.render(
    <StrictMode>
      <DemoModeProvider router={router} queryClient={queryClient} apiBaseUrl={config.apiBaseUrl} demoChildren={app}>
        <AuthNotConfigured problems={config.problems} />
      </DemoModeProvider>
    </StrictMode>,
  );
}
