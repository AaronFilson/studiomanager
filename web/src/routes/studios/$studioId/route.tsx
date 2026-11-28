import { getMyConsignmentOptions, getStudioOptions, isApiError, useCan } from '@studiomanager/api-client';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link, Outlet, useLocation } from '@tanstack/react-router';
import { useEffect, useState } from 'react';

import { ErrorMessage } from '../../../components/ErrorMessage';
import { Icon, type IconName } from '../../../components/Icons';
import { StudioSetupWizard, WIZARD_OPEN_EVENT } from '../../../components/StudioSetupWizard';
import { roleLabel } from '../../../labels';
import { useUiVariant } from '../../../uiVariant';

/** The frame around every page of one studio: its name, the studio's sections, and access checks. */
export const Route = createFileRoute('/studios/$studioId')({
  component: StudioLayout,
});

const ADMIN_SEGMENTS = new Set(['/members', '/import', '/settings', '/roles', '/webhooks', '/activity']);

function StudioLayout() {
  const { studioId } = Route.useParams();
  const { isWorkbench } = useUiVariant();
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(() => location.hash === 'wizard' || location.hash === '#wizard');

  useEffect(() => {
    function onOpenWizard() {
      setWizardOpen(true);
    }
    window.addEventListener(WIZARD_OPEN_EVENT, onOpenWizard);
    return () => window.removeEventListener(WIZARD_OPEN_EVENT, onOpenWizard);
  }, []);
  const studio = useQuery(getStudioOptions({ path: { studioId } }));
  // Loaded here, before any page of the studio renders, so every page's can() has its answer
  const permissions = useCan(studioId);
  const { can } = permissions;
  // Members who sell work here see their own consignment; a 404 just means they don't.
  // Whoever reads the studio's money sees consignment there instead.
  const consignment = useQuery({
    ...getMyConsignmentOptions({ path: { studioId } }),
    enabled: studio.isSuccess && !permissions.isPending && !can('money.read'),
    retry: false,
  });

  if (studio.isPending || (studio.isSuccess && permissions.isPending)) {
    return <p>Loading studio…</p>;
  }
  if (studio.isError) {
    if (isApiError(studio.error) && studio.error.status === 403) {
      return <NoAccess />;
    }
    return <ErrorMessage error={studio.error} />;
  }
  if (permissions.isError) {
    return <ErrorMessage error={permissions.error} />;
  }

  if (!isWorkbench) {
    return (
      <div className="stack">
        <nav aria-label={studio.data.name} className="studio-nav">
          <Link to="/studios/$studioId" params={{ studioId }} activeOptions={{ exact: true }}>
            {studio.data.name}
          </Link>
          {can('today.read') && (
            <Link to="/studios/$studioId/today" params={{ studioId }}>
              Today
            </Link>
          )}
          <Link to="/studios/$studioId/pieces" params={{ studioId }}>
            {can('pieces.move') ? 'Pieces' : 'My pieces'}
          </Link>
          <Link to="/studios/$studioId/calendar" params={{ studioId }}>
            Calendar
          </Link>
          <Link to="/studios/$studioId/roster" params={{ studioId }}>
            Roster
          </Link>
          <Link to="/studios/$studioId/glazes" params={{ studioId }}>
            Glaze book
          </Link>
          {can('kilns.manage') && (
            <Link to="/studios/$studioId/kilns" params={{ studioId }}>
              Kilns
            </Link>
          )}
          {can('maintenance.manage') && (
            <Link to="/studios/$studioId/maintenance" params={{ studioId }}>
              Maintenance
            </Link>
          )}
          {can('supplies.manage') && (
            <Link to="/studios/$studioId/supplies" params={{ studioId }}>
              Supplies
            </Link>
          )}
          {can('proposals.review') && (
            <Link to="/studios/$studioId/suggestions" params={{ studioId }}>
              Assistant suggestions
            </Link>
          )}
          {can('money.read') && (
            <Link to="/studios/$studioId/money" params={{ studioId }}>
              Money
            </Link>
          )}
          {can('money.payables.manage') && (
            <Link to="/studios/$studioId/payables" params={{ studioId }}>
              Artists and instructors
            </Link>
          )}
          {can('members.read') && (
            <Link to="/studios/$studioId/members" params={{ studioId }}>
              Members
            </Link>
          )}
          {can('imports.run') && (
            <Link to="/studios/$studioId/import" params={{ studioId }}>
              Import
            </Link>
          )}
          {can('studio.settings.edit') && (
            <Link to="/studios/$studioId/settings" params={{ studioId }}>
              Settings
            </Link>
          )}
          {can('studio.roles.manage') && (
            <Link to="/studios/$studioId/roles" params={{ studioId }}>
              Roles
            </Link>
          )}
          {can('webhooks.manage') && (
            <Link to="/studios/$studioId/webhooks" params={{ studioId }}>
              Webhooks
            </Link>
          )}
          {can('activity.read') && (
            <Link to="/studios/$studioId/activity" params={{ studioId }}>
              Activity
            </Link>
          )}
          {!can('money.read') && consignment.isSuccess && (
            <Link to="/studios/$studioId/my-consignment" params={{ studioId }}>
              My work for sale
            </Link>
          )}
        </nav>
        <Outlet />
      </div>
    );
  }

  const hasOperations =
    can('supplies.manage') ||
    can('proposals.review') ||
    can('money.read') ||
    can('money.payables.manage') ||
    (!can('money.read') && consignment.isSuccess);
  const hasAdmin =
    can('members.read') ||
    can('studio.roles.manage') ||
    can('imports.run') ||
    can('webhooks.manage') ||
    can('activity.read') ||
    can('studio.settings.edit');
  const suffix = location.pathname.slice(`/studios/${studioId}`.length);
  const onAdminRoute = Array.from(ADMIN_SEGMENTS).some((seg) => suffix.startsWith(seg));
  const closeMobile = () => setMobileNavOpen(false);

  return (
    <div className="wb-shell">
      <div className="wb-mobile-bar">
        <button
          type="button"
          className="wb-btn-icon"
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen((open) => !open)}
        >
          <Icon name="menu" size={18} />
          {studio.data.name}
        </button>
        <Link
          to="/studios/$studioId/pieces"
          params={{ studioId }}
          hash="intake"
          className="wb-quick-drop"
        >
          <Icon name="plus" size={16} />
          Drop off
        </Link>
      </div>

      <aside className={mobileNavOpen ? 'wb-sidebar open' : 'wb-sidebar'}>
        <div className="wb-studio-card-head">
          <div>
            <strong className="wb-studio-title">{studio.data.name}</strong>
            <div className="wb-studio-meta">
              <span className="wb-pill" title={`Signed into ${studio.data.name} as ${roleLabel(studio.data.myRole)}`}>
                {roleLabel(studio.data.myRole)}
              </span>
              <Link to="/studios" className="wb-switch-link" title="Switch to another studio" onClick={closeMobile}>
                <Icon name="grid" size={13} />
                All studios
              </Link>
            </div>
          </div>
          <button
            type="button"
            className="wb-wizard-launch-btn"
            title="Walk through features and configure firing fees, kilns, clay & invites"
            onClick={() => {
              closeMobile();
              setWizardOpen(true);
            }}
          >
            <Icon name="compass" size={15} />
            Setup &amp; Feature Tour
          </button>
        </div>

        <nav aria-label={studio.data.name} className="wb-nav">
          <div className="wb-nav-section">
            <span className="wb-nav-heading">Studio floor</span>
            <SidebarLink
              to="/studios/$studioId"
              studioId={studioId}
              icon="home"
              exact
              hint="Notifications, quick actions & account balance (Shortcut: G then O)"
              shortcut="G O"
              onClick={closeMobile}
            >
              {studio.data.name}
            </SidebarLink>
            {can('today.read') && (
              <SidebarLink
                to="/studios/$studioId/today"
                studioId={studioId}
                icon="sun"
                hint="Front-desk handover: kilns, overdue work & today's schedule (Shortcut: G then T)"
                shortcut="G T"
                onClick={closeMobile}
              >
                Today
              </SidebarLink>
            )}
            <SidebarLink
              to="/studios/$studioId/pieces"
              studioId={studioId}
              icon="pottery"
              hint="Drop off greenware, search the shelf & advance firing stages (Shortcut: G then P)"
              shortcut="G P"
              onClick={closeMobile}
            >
              {can('pieces.move') ? 'Pieces' : 'My pieces'}
            </SidebarLink>
            {can('kilns.manage') && (
              <SidebarLink
                to="/studios/$studioId/kilns"
                studioId={studioId}
                icon="flame"
                hint="Load bisque/glaze kilns, start firings & import controller logs (Shortcut: G then K)"
                shortcut="G K"
                onClick={closeMobile}
              >
                Kilns
              </SidebarLink>
            )}
            <SidebarLink
              to="/studios/$studioId/glazes"
              studioId={studioId}
              icon="droplet"
              hint="Studio bucket glazes, member recipes, batch weights & UMF chemistry (Shortcut: G then G)"
              shortcut="G G"
              onClick={closeMobile}
            >
              Glaze book
            </SidebarLink>
          </div>

          <div className="wb-nav-section">
            <span className="wb-nav-heading">Schedule &amp; care</span>
            <SidebarLink
              to="/studios/$studioId/calendar"
              studioId={studioId}
              icon="calendar"
              hint="Reserve wheels, rooms, classes & studio equipment (Shortcut: G then C)"
              shortcut="G C"
              onClick={closeMobile}
            >
              Calendar
            </SidebarLink>
            <SidebarLink
              to="/studios/$studioId/roster"
              studioId={studioId}
              icon="clock"
              hint="Monitor & work-exchange shifts, cover requests & logged hours (Shortcut: G then R)"
              shortcut="G R"
              onClick={closeMobile}
            >
              Roster
            </SidebarLink>
            {can('maintenance.manage') && (
              <SidebarLink
                to="/studios/$studioId/maintenance"
                studioId={studioId}
                icon="wrench"
                hint="Kiln element intervals, clay traps, repairs & member problem reports"
                onClick={closeMobile}
              >
                Maintenance
              </SidebarLink>
            )}
          </div>

          {hasOperations && (
            <div className="wb-nav-section">
              <span className="wb-nav-heading">Operations &amp; books</span>
              {can('supplies.manage') && (
                <SidebarLink
                  to="/studios/$studioId/supplies"
                  studioId={studioId}
                  icon="package"
                  hint="Clay & material stock, member counter sales & supplier invoices (Shortcut: G then S)"
                  shortcut="G S"
                  onClick={closeMobile}
                >
                  Supplies
                </SidebarLink>
              )}
              {can('proposals.review') && (
                <SidebarLink
                  to="/studios/$studioId/suggestions"
                  studioId={studioId}
                  icon="sparkles"
                  hint="Review and approve actions proposed by AI assistants (MCP)"
                  onClick={closeMobile}
                >
                  Assistant suggestions
                </SidebarLink>
              )}
              {can('money.read') && (
                <SidebarLink
                  to="/studios/$studioId/money"
                  studioId={studioId}
                  icon="wallet"
                  hint="Member balances, payments, firing cards, payouts & bookkeeper CSV (Shortcut: G then M)"
                  shortcut="G M"
                  onClick={closeMobile}
                >
                  Money
                </SidebarLink>
              )}
              {can('money.payables.manage') && (
                <SidebarLink
                  to="/studios/$studioId/payables"
                  studioId={studioId}
                  icon="award"
                  hint="Artist consignment sales & instructor revenue splits"
                  onClick={closeMobile}
                >
                  Artists and instructors
                </SidebarLink>
              )}
              {!can('money.read') && consignment.isSuccess && (
                <SidebarLink
                  to="/studios/$studioId/my-consignment"
                  studioId={studioId}
                  icon="shoppingBag"
                  hint="Track your gallery/consignment pieces and payouts"
                  onClick={closeMobile}
                >
                  My work for sale
                </SidebarLink>
              )}
            </div>
          )}

          {hasAdmin && (
            <details className="wb-nav-details" open={onAdminRoute || undefined}>
              <summary
                className="wb-nav-summary"
                title="Expand studio administration: members, roles, imports, webhooks, activity & settings"
              >
                <span>Studio setup</span>
                <Icon name="chevronRight" size={15} className="wb-chevron" />
              </summary>
              <div className="wb-nav-section">
                {can('members.read') && (
                  <SidebarLink
                    to="/studios/$studioId/members"
                    studioId={studioId}
                    icon="users"
                    hint="Invite members, assign duties & grant equipment certifications"
                    onClick={closeMobile}
                  >
                    Members
                  </SidebarLink>
                )}
                {can('studio.roles.manage') && (
                  <SidebarLink
                    to="/studios/$studioId/roles"
                    studioId={studioId}
                    icon="shield"
                    hint="Customize staff and volunteer role permissions"
                    onClick={closeMobile}
                  >
                    Roles
                  </SidebarLink>
                )}
                {can('imports.run') && (
                  <SidebarLink
                    to="/studios/$studioId/import"
                    studioId={studioId}
                    icon="upload"
                    hint="Import members, pieces, or supplies from spreadsheets (CSV)"
                    onClick={closeMobile}
                  >
                    Import
                  </SidebarLink>
                )}
                {can('webhooks.manage') && (
                  <SidebarLink
                    to="/studios/$studioId/webhooks"
                    studioId={studioId}
                    icon="webhook"
                    hint="Send signed event notifications to external tools"
                    onClick={closeMobile}
                  >
                    Webhooks
                  </SidebarLink>
                )}
                {can('activity.read') && (
                  <SidebarLink
                    to="/studios/$studioId/activity"
                    studioId={studioId}
                    icon="activity"
                    hint="Audit trail of studio changes and API token actions"
                    onClick={closeMobile}
                  >
                    Activity
                  </SidebarLink>
                )}
                {can('studio.settings.edit') && (
                  <SidebarLink
                    to="/studios/$studioId/settings"
                    studioId={studioId}
                    icon="settings"
                    hint="Firing fee rules, pickup hold days, sales tax, API tokens & full data export"
                    onClick={closeMobile}
                  >
                    Settings
                  </SidebarLink>
                )}
              </div>
            </details>
          )}
        </nav>
      </aside>

      <div className="wb-content">
        <Outlet />
      </div>

      <StudioSetupWizard studio={studio.data} open={wizardOpen} onClose={() => setWizardOpen(false)} />
    </div>
  );
}

function SidebarLink({
  to,
  studioId,
  icon,
  exact = false,
  hint,
  shortcut,
  onClick,
  children,
}: {
  to: string;
  studioId: string;
  icon: IconName;
  exact?: boolean;
  hint?: string;
  shortcut?: string;
  onClick: () => void;
  children: string;
}) {
  return (
    <Link
      to={to as '/studios/$studioId'}
      params={{ studioId }}
      activeOptions={exact ? { exact: true } : undefined}
      className="wb-nav-link"
      title={hint}
      onClick={onClick}
    >
      <span className="wb-inline-icon">
        <Icon name={icon} size={18} />
        <span>{children}</span>
      </span>
      {shortcut && <kbd className="wb-nav-kbd">{shortcut}</kbd>}
    </Link>
  );
}

function NoAccess() {
  return (
    <div className="stack">
      <h1>No access</h1>
      <p role="alert" className="error">
        You don&apos;t have access to this studio. If you should, ask the studio&apos;s owner to invite you.
      </p>
      <p>
        <Link to="/studios">Back to your studios</Link>
      </p>
    </div>
  );
}
