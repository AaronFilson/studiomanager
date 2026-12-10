import { useState } from 'react';

import { Icon } from '../components/Icons';
import { isDemoBannerHidden, useDemoMode } from './demoMode';

/**
 * Slim top bar shown across every page while the in-browser Demo Clay Co. sandbox is active.
 * Hidden only when `?demo_banner=0` is set by `capture-screenshots.mjs`.
 */
export function DemoBanner() {
  const { isDemo, canRealSignIn, resetDemo, exitDemo } = useDemoMode();
  const [justReset, setJustReset] = useState(false);

  if (!isDemo || isDemoBannerHidden()) {
    return null;
  }

  async function handleReset() {
    await resetDemo();
    setJustReset(true);
    window.setTimeout(() => {
      setJustReset(false);
    }, 2500);
  }

  return (
    <section className="demo-banner" aria-label="Interactive demo sandbox">
      <div className="demo-banner-inner">
        <p className="demo-banner-copy">
          <span className="demo-banner-badge">
            <Icon name="sparkles" size={14} />
            Interactive Sandbox
          </span>
          <span>
            Exploring <strong>Demo Clay Co.</strong> — try Classic A vs. Workbench B, batch shelf moves, reader
            comparison, and MCP proposals. Changes stay in this browser tab.
          </span>
          {justReset && (
            <span className="demo-banner-status" role="status">
              Demo reset to initial seed.
            </span>
          )}
        </p>
        <div className="demo-banner-actions">
          <button type="button" className="demo-banner-btn" onClick={() => void handleReset()}>
            Reset demo
          </button>
          {canRealSignIn ? (
            <button type="button" className="demo-banner-btn primary" onClick={() => void exitDemo(true)}>
              Sign in to a real studio
            </button>
          ) : (
            <button type="button" className="demo-banner-btn" onClick={() => void exitDemo(false)}>
              Exit demo
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
