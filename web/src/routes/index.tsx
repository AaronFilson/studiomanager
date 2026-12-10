import { createFileRoute, redirect } from '@tanstack/react-router';

import { useAuth } from '../auth/auth';
import { Icon } from '../components/Icons';
import { DEMO_STUDIO_ID, parseDemoQueryParam, readStoredDemoFlag, useDemoMode } from '../demo/demoMode';
import { useUiVariant } from '../uiVariant';

export const Route = createFileRoute('/')({
  beforeLoad: ({ context, location }) => {
    if (context.auth.isAuthenticated) {
      const inDemo = parseDemoQueryParam(location.searchStr) === true || readStoredDemoFlag();
      if (inDemo) {
        throw redirect({ to: '/studios/$studioId/today', params: { studioId: DEMO_STUDIO_ID } });
      }
      throw redirect({ to: '/studios' });
    }
  },
  component: Landing,
});

function Landing() {
  const auth = useAuth();
  const demo = useDemoMode();
  const { isWorkbench } = useUiVariant();

  if (!isWorkbench) {
    return (
      <section className="landing stack">
        <h1>The studio manager that knows what a kiln is.</h1>
        <p>
          Track every piece from greenware to pickup, charge firing fees that cover your real costs, and tell members
          the moment their work comes out of the kiln. Free for studios.
        </p>
        <div className="row">
          <button type="button" className="primary" onClick={() => void demo.enterDemo()}>
            Explore Demo Clay Co.
          </button>
          <button type="button" onClick={() => void auth.signIn('/studios')}>
            Sign in
          </button>
        </div>
        <p className="badge">No account needed to try the interactive Demo Clay Co. sandbox.</p>
      </section>
    );
  }

  return (
    <section className="wb-landing stack">
      <div className="wb-hero card stack">
        <span className="wb-pill">
          <Icon name="pottery" size={16} />
          Built for community pottery studios
        </span>
        <h1>The studio manager that knows what a kiln is.</h1>
        <p className="wb-lead">
          Follow work from greenware to pickup, log firings and glaze chemistry, sell clay at the counter, and keep
          clean books without spreadsheet busywork.
        </p>
        <div className="row">
          <button type="button" className="primary wb-btn-icon" onClick={() => void demo.enterDemo()}>
            <Icon name="sparkles" size={16} />
            Explore Demo Clay Co.
            <Icon name="arrowRight" size={16} />
          </button>
          <button type="button" className="wb-btn-icon" onClick={() => void auth.signIn('/studios')}>
            Sign in
          </button>
        </div>
        <p className="badge">
          Instant interactive sandbox — test Classic A vs. Workbench B, batch shelf moves, reader comparison, and MCP
          proposals with no sign-up.
        </p>
      </div>

      <div className="wb-grid-3">
        <div className="card stack">
          <div className="wb-card-icon">
            <Icon name="pottery" size={22} />
          </div>
          <h2>Shelf to Pickup</h2>
          <p className="badge">
            Size- or weight-based firing fees, photo thumbnails, one-click stage moves, and automatic pickup notices.
          </p>
        </div>
        <div className="card stack">
          <div className="wb-card-icon">
            <Icon name="flame" size={22} />
          </div>
          <h2>Kilns &amp; Glaze Book</h2>
          <p className="badge">
            Controller firing curves, element-wear maintenance reminders, UMF glaze chemistry, and Glazecalc sync.
          </p>
        </div>
        <div className="card stack">
          <div className="wb-card-icon">
            <Icon name="wallet" size={22} />
          </div>
          <h2>Counter POS &amp; Books</h2>
          <p className="badge">
            Member clay sales, prepaid firing cards, AI supplier invoice reading, and balanced QuickBooks/Xero exports.
          </p>
        </div>
      </div>
    </section>
  );
}
