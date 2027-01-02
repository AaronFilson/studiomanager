import { getMeOptions } from '@studiomanager/api-client';
import { useQuery } from '@tanstack/react-query';
import { createRootRouteWithContext, Link, Outlet } from '@tanstack/react-router';

import { useAuth } from '../auth/auth';
import { CommandPalette, triggerCommandPalette } from '../components/CommandPalette';
import { DeactivatedAccount } from '../components/DeactivatedAccount';
import { useHelpCenter } from '../components/HelpCenter';
import { Icon } from '../components/Icons';
import { DemoBanner } from '../demo/DemoBanner';
import type { RouterContext } from '../router';
import { UiVariantBar, useUiVariant } from '../uiVariant';

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFound,
});

function RootLayout() {
  const auth = useAuth();
  const { isWorkbench } = useUiVariant();
  const { openHelp } = useHelpCenter();
  // Only people with the Platform.Admin app role see the admin page's link
  const me = useQuery({ ...getMeOptions(), enabled: auth.isAuthenticated });
  const deactivatedAt = auth.isAuthenticated ? me.data?.account.deactivatedAt : undefined;
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <DemoBanner />
      <header className="site-header">
        <div className={isWorkbench ? 'wb-container header-row' : 'container header-row'}>
          <Link to="/" className="brand" title="Go to your studio home">
            {isWorkbench && <Icon name="pottery" size={20} />}
            Studio Manager
          </Link>
          <div className="header-controls">
            {isWorkbench && auth.isAuthenticated && (
              <>
                <button
                  type="button"
                  className="wb-cmd-trigger"
                  title="Jump to any page or action (Shortcut: Ctrl+K)"
                  onClick={triggerCommandPalette}
                >
                  <Icon name="search" size={14} />
                  <span>Quick jump…</span>
                  <kbd className="wb-kbd-inline">Ctrl+K</kbd>
                </button>
                <button
                  type="button"
                  className="ab-lab-trigger"
                  title="Open Studio Help Guide & keyboard shortcuts (Shortcut: ?)"
                  onClick={() => openHelp()}
                >
                  <Icon name="bookOpen" size={15} />
                  Help
                </button>
              </>
            )}
            <UiVariantBar />
            {auth.user && (
              <div className="header-user">
                {me.data?.platformAdmin && (
                  <Link to="/admin" className={isWorkbench ? 'wb-header-link' : undefined}>
                    {isWorkbench && <Icon name="shield" size={16} />}
                    Admin
                  </Link>
                )}
                <Link to="/account" className="header-username" title="Your account">
                  {auth.user.name ?? auth.user.username}
                </Link>
                <button type="button" onClick={() => void auth.signOut()}>
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      <CommandPalette />
      <main id="main" className={isWorkbench ? 'wb-container wb-main' : 'container'}>
        {/* A deactivated account is refused everything but itself, so no page would load (ADR 28) */}
        {deactivatedAt ? <DeactivatedAccount deactivatedAt={deactivatedAt} /> : <Outlet />}
      </main>
    </>
  );
}

function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p>
        <Link to="/">Go to the home page</Link>
      </p>
    </>
  );
}
