import { createKilnMutation, type KilnType, listKilnsOptions, listKilnsQueryKey } from '@studiomanager/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { type SubmitEvent, useId, useState } from 'react';

import { ErrorMessage } from '../../../../components/ErrorMessage';
import { HelpButton } from '../../../../components/HelpCenter';
import { Icon } from '../../../../components/Icons';
import { WorkbenchModal } from '../../../../components/WorkbenchModal';
import { useUiVariant } from '../../../../uiVariant';

const kilnTypes: KilnType[] = ['ELECTRIC', 'GAS', 'WOOD', 'RAKU', 'OTHER'];
const kilnTypeLabels: Record<KilnType, string> = {
  ELECTRIC: 'Electric',
  GAS: 'Gas',
  WOOD: 'Wood',
  RAKU: 'Raku',
  OTHER: 'Other',
};

export const Route = createFileRoute('/studios/$studioId/kilns/')({
  component: KilnsPage,
});

function KilnsPage() {
  const { studioId } = Route.useParams();
  const { isWorkbench, recordAction } = useUiVariant();
  const [adding, setAdding] = useState(false);
  const kilns = useQuery(listKilnsOptions({ path: { studioId } }));

  if (!isWorkbench) {
    return (
      <div className="stack">
        <h1>Kilns</h1>
        {kilns.isPending && <p>Loading kilns…</p>}
        {kilns.isError && <ErrorMessage error={kilns.error} />}
        {kilns.isSuccess && kilns.data.length === 0 && <p>No kilns yet. Add your first one below.</p>}
        {kilns.isSuccess && kilns.data.length > 0 && (
          <ul className="studio-list">
            {kilns.data.map((kiln) => (
              <li key={kiln.id}>
                <Link to="/studios/$studioId/kilns/$kilnId" params={{ studioId, kilnId: kiln.id }}>
                  {kiln.name}
                  {kiln.site && ` (${kiln.site})`}
                </Link>
                <span className="badge">
                  {kilnTypeLabels[kiln.kind]} · {kiln.totalFirings} firings
                  {!kiln.available && <span className="warning"> · out of service</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
        <AddKilnForm studioId={studioId} onAdded={() => recordAction('Added kiln')} />
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="wb-page-header">
        <div>
          <div className="wb-inline-icon">
            <h1>Kilns</h1>
            <HelpButton topic="kilns.loading" label="Kilns & firing loads" />
          </div>
          <p className="badge">Load bisque or glaze firings, inspect controller logs, and track firing counts.</p>
        </div>
        <button
          type="button"
          className="primary wb-btn-icon"
          title="Register an electric, gas, wood, or raku kiln in your studio"
          onClick={() => setAdding(true)}
        >
          <Icon name="plus" size={16} />
          Add a kiln
        </button>
      </div>

      {kilns.isPending && <p>Loading kilns…</p>}
      {kilns.isError && <ErrorMessage error={kilns.error} />}
      {kilns.isSuccess && kilns.data.length === 0 && (
        <div className="card wb-empty">
          <Icon name="flame" size={28} />
          <p>No kilns yet. Add your first kiln to start tracking loads and firing logs.</p>
        </div>
      )}
      {kilns.isSuccess && kilns.data.length > 0 && (
        <div className="wb-grid-2">
          {kilns.data.map((kiln) => (
            <Link
              key={kiln.id}
              to="/studios/$studioId/kilns/$kilnId"
              params={{ studioId, kilnId: kiln.id }}
              className="wb-kiln-card card stack"
            >
              <div className="wb-between">
                <span className="wb-inline-icon">
                  <div className="wb-card-icon">
                    <Icon name="flame" size={19} />
                  </div>
                  <span>
                    <strong>{kiln.name}</strong>
                    {kiln.site && <span className="badge"> · {kiln.site}</span>}
                  </span>
                </span>
                <span className={!kiln.available ? 'wb-pill warning' : 'wb-pill'}>
                  <span className={!kiln.available ? 'wb-dot danger' : 'wb-dot active'} />
                  {kiln.available ? 'Available' : 'Out of service'}
                </span>
              </div>
              <div className="wb-between">
                <span className="badge">
                  {kilnTypeLabels[kiln.kind]} · {kiln.totalFirings} firings
                  {kiln.maxPiecesPerMember !== undefined && ` · cap ${String(kiln.maxPiecesPerMember)}/member`}
                </span>
                <span className="wb-link-pill">
                  Open &amp; load
                  <Icon name="arrowRight" size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <WorkbenchModal
        open={adding}
        title="Add a kiln"
        subtitle="Set up servicing intervals like elements and thermocouples on the Maintenance page."
        onClose={() => setAdding(false)}
      >
        <AddKilnForm
          studioId={studioId}
          plain
          onAdded={() => {
            recordAction('Added kiln');
            setAdding(false);
          }}
        />
      </WorkbenchModal>
    </div>
  );
}

function AddKilnForm({
  studioId,
  plain = false,
  onAdded,
}: {
  studioId: string;
  plain?: boolean;
  onAdded?: () => void;
}) {
  const id = useId();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [site, setSite] = useState('');
  const [kind, setKind] = useState<KilnType>('ELECTRIC');
  const [cap, setCap] = useState('');
  const create = useMutation({
    ...createKilnMutation(),
    onSuccess: async () => {
      setName('');
      setSite('');
      setCap('');
      await queryClient.invalidateQueries({ queryKey: listKilnsQueryKey({ path: { studioId } }) });
      onAdded?.();
    },
  });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    create.mutate({
      path: { studioId },
      body: {
        name: name.trim(),
        kind,
        ...(site.trim() ? { site: site.trim() } : {}),
        ...(cap ? { maxPiecesPerMember: Number(cap) } : {}),
      },
    });
  }

  return (
    <form className={plain ? 'stack' : 'card stack'} onSubmit={submit} aria-labelledby={plain ? undefined : `${id}-title`}>
      {!plain && <h2 id={`${id}-title`}>Add a kiln</h2>}
      <div className="row">
        <div className="field">
          <label htmlFor={`${id}-name`}>Name</label>
          <input id={`${id}-name`} required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-kind`}>Type</label>
          <select id={`${id}-kind`} value={kind} onChange={(e) => setKind(e.target.value as KilnType)}>
            {kilnTypes.map((type) => (
              <option key={type} value={type}>
                {kilnTypeLabels[type]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor={`${id}-site`}>Site (optional)</label>
          <input id={`${id}-site`} maxLength={60} value={site} onChange={(e) => setSite(e.target.value)} />
        </div>
      </div>
      <div className="row">
        <div className="field">
          <label htmlFor={`${id}-cap`}>Most pieces per member in one load</label>
          <input id={`${id}-cap`} type="number" min={1} max={500} value={cap} onChange={(e) => setCap(e.target.value)} />
        </div>
      </div>
      {!plain && <p className="badge">Set up its servicing, such as elements and thermocouple, on the Maintenance page.</p>}
      {create.isError && <ErrorMessage error={create.error} />}
      <div>
        <button type="submit" className="primary" disabled={create.isPending}>
          Add kiln
        </button>
      </div>
    </form>
  );
}
