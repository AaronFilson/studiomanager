import { getMeOptions, type Membership } from '@studiomanager/api-client';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';

import { CreateStudioForm } from '../../components/CreateStudioForm';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Icon } from '../../components/Icons';
import { WorkbenchModal } from '../../components/WorkbenchModal';
import { roleLabel } from '../../labels';
import { useUiVariant } from '../../uiVariant';

export const Route = createFileRoute('/studios/')({
  component: StudiosPage,
});

function StudiosPage() {
  const { isWorkbench } = useUiVariant();
  const [creating, setCreating] = useState(false);
  const me = useQuery(getMeOptions());

  if (!isWorkbench) {
    return (
      <div className="stack">
        <h1>Your studios</h1>
        <Memberships />
        <CreateStudioForm />
      </div>
    );
  }

  const hasStudios = (me.data?.memberships.length ?? 0) > 0;

  return (
    <div className="stack">
      <div className="wb-page-header">
        <div>
          <h1>Your studios</h1>
          <p className="badge">Choose a studio workspace or open a new studio.</p>
        </div>
        {hasStudios && (
          <button type="button" className="primary wb-btn-icon" onClick={() => setCreating(true)}>
            <Icon name="plus" size={16} />
            Create a studio
          </button>
        )}
      </div>

      {me.isPending && <p>Loading your studios…</p>}
      {me.isError && <ErrorMessage error={me.error} />}
      {me.isSuccess && me.data.memberships.length === 0 && (
        <>
          <p>You&apos;re not in any studios yet. Create one below, or ask your studio for an invite.</p>
          <CreateStudioForm />
        </>
      )}
      {me.isSuccess && me.data.memberships.length > 0 && (
        <div className="wb-grid-2">
          {me.data.memberships.map((membership: Membership) => (
            <Link
              key={membership.studio.id}
              to="/studios/$studioId"
              params={{ studioId: membership.studio.id }}
              className="wb-studio-card card"
            >
              <div className="wb-card-icon">
                <Icon name="pottery" size={22} />
              </div>
              <div className="wb-studio-card-body">
                <strong>{membership.studio.name}</strong>
                <span className="wb-pill">{roleLabel(membership.role)}</span>
              </div>
              <Icon name="arrowRight" size={18} className="wb-muted-icon" />
            </Link>
          ))}
        </div>
      )}

      <WorkbenchModal
        open={creating}
        title="Create a studio"
        subtitle="Set up units, time zone, and currency for a new space."
        onClose={() => setCreating(false)}
      >
        <CreateStudioForm />
      </WorkbenchModal>
    </div>
  );
}

function Memberships() {
  const me = useQuery(getMeOptions());

  if (me.isPending) {
    return <p>Loading your studios…</p>;
  }
  if (me.isError) {
    return <ErrorMessage error={me.error} />;
  }
  if (me.data.memberships.length === 0) {
    return <p>You&apos;re not in any studios yet. Create one below, or ask your studio for an invite.</p>;
  }
  return (
    <ul className="studio-list">
      {me.data.memberships.map((membership: Membership) => (
        <li key={membership.studio.id}>
          <Link to="/studios/$studioId" params={{ studioId: membership.studio.id }}>
            {membership.studio.name}
          </Link>
          <span className="badge">{roleLabel(membership.role)}</span>
        </li>
      ))}
    </ul>
  );
}
