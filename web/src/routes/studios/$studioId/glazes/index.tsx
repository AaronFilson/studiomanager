import {
  createGlazeMutation,
  listGlazesOptions,
  type GlazeListFilter,
  type GlazeRecipe,
  useCan,
} from '@studiomanager/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';

import { ErrorMessage } from '../../../../components/ErrorMessage';
import { atmosphereLabel, GlazeForm } from '../../../../components/GlazeForm';
import { GlazeImportWizard } from '../../../../components/GlazeImportWizard';
import { HelpButton } from '../../../../components/HelpCenter';
import { Icon } from '../../../../components/Icons';
import { WorkbenchModal } from '../../../../components/WorkbenchModal';
import { useUiVariant } from '../../../../uiVariant';

export const Route = createFileRoute('/studios/$studioId/glazes/')({
  component: GlazeBookPage,
});

const tabs: { filter: GlazeListFilter; label: string }[] = [
  { filter: 'STUDIO', label: 'Studio glazes' },
  { filter: 'MINE', label: 'My recipes' },
  { filter: 'SHARED', label: 'Shared by members' },
];

function hasOAuthReturn(): boolean {
  const params = new URLSearchParams(window.location.search);
  const hasCode = Boolean(
    (params.get('glazecalc_code') ?? params.get('code')) &&
      (params.get('glazecalc_state') ?? params.get('state')),
  );
  return hasCode || Boolean(params.get('error'));
}

function GlazeBookPage() {
  const { studioId } = Route.useParams();
  const { isWorkbench, recordAction } = useUiVariant();
  const { can } = useCan(studioId);
  const staff = can('glazes.studio.edit');
  const [filter, setFilter] = useState<GlazeListFilter>('STUDIO');
  const [adding, setAdding] = useState(false);
  const [importing, setImporting] = useState(() => hasOAuthReturn());
  const [search, setSearch] = useState('');
  const glazes = useQuery(listGlazesOptions({ path: { studioId }, query: { owner: filter } }));
  const queryClient = useQueryClient();
  const create = useMutation({
    ...createGlazeMutation(),
    onSuccess: () => {
      setAdding(false);
      recordAction('Saved glaze recipe');
      void queryClient.invalidateQueries();
    },
  });
  const canAdd = filter === 'MINE' || (filter === 'STUDIO' && staff);

  if (!isWorkbench) {
    return (
      <div className="stack">
        <h1>Glaze book</h1>
        <p>
          The studio&apos;s bucket glazes, and your own recipes. Your recipes stay private unless you share them with the
          studio.
        </p>
        <div className="row">
          <div className="row" role="tablist" aria-label="Which recipes">
            {tabs.map((tab) => (
              <button
                key={tab.filter}
                type="button"
                role="tab"
                aria-selected={!importing && filter === tab.filter}
                className={!importing && filter === tab.filter ? 'primary' : undefined}
                onClick={() => {
                  setFilter(tab.filter);
                  setAdding(false);
                  setImporting(false);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={importing ? 'primary' : undefined}
            aria-pressed={importing}
            onClick={() => {
              setImporting(!importing);
              setAdding(false);
            }}
          >
            Import / Glazecalc
          </button>
        </div>

        {importing ? (
          <GlazeImportWizard
            key={studioId}
            studioId={studioId}
            onImported={() => {
              setFilter('MINE');
            }}
          />
        ) : (
          <>
            {glazes.isError && <ErrorMessage error={glazes.error} />}
            {glazes.data?.length === 0 && <p>{emptyText(filter)}</p>}
            {glazes.data && glazes.data.length > 0 && <GlazeTable studioId={studioId} glazes={glazes.data} />}
            {canAdd && !adding && (
              <div>
                <button type="button" onClick={() => setAdding(true)}>
                  {filter === 'STUDIO' ? 'Add a studio glaze' : 'Add a recipe'}
                </button>
              </div>
            )}
            {adding && (
              <>
                <h2>{filter === 'STUDIO' ? 'New studio glaze' : 'New recipe'}</h2>
                {create.isError && <ErrorMessage error={create.error} />}
                <GlazeForm
                  canShare={filter === 'MINE'}
                  submitLabel="Save"
                  pending={create.isPending}
                  onSubmit={(body) =>
                    create.mutate({
                      path: { studioId },
                      body: { ...body, ownerKind: filter === 'STUDIO' ? 'STUDIO' : 'MEMBER' },
                    })
                  }
                />
              </>
            )}
          </>
        )}
      </div>
    );
  }

  const queryText = search.trim().toLowerCase();
  const visibleGlazes = (glazes.data ?? []).filter((g) => {
    if (!queryText) return true;
    return `${g.name} ${g.cone ?? ''} ${g.atmosphere ?? ''} ${g.ownerName ?? ''}`.toLowerCase().includes(queryText);
  });

  return (
    <div className="stack">
      <div className="wb-page-header">
        <div>
          <div className="wb-inline-icon">
            <h1>Glaze book</h1>
            <HelpButton topic="glazes.recipes" label="Glaze book & UMF chemistry" />
          </div>
          <p className="badge">Studio bucket glazes, private recipes, UMF chemistry, and Glazecalc sync.</p>
        </div>
        <div className="row">
          <button
            type="button"
            className={importing ? 'primary wb-btn-icon' : 'wb-btn-icon'}
            aria-pressed={importing}
            onClick={() => {
              setImporting(!importing);
              setAdding(false);
            }}
          >
            <Icon name="upload" size={16} />
            Import / Glazecalc
          </button>
          {canAdd && !importing && (
            <button type="button" className="primary wb-btn-icon" onClick={() => setAdding(true)}>
              <Icon name="plus" size={16} />
              {filter === 'STUDIO' ? 'Add a studio glaze' : 'Add a recipe'}
            </button>
          )}
        </div>
      </div>

      <div className="wb-tabs" role="tablist" aria-label="Which recipes">
        {tabs.map((tab) => (
          <button
            key={tab.filter}
            type="button"
            role="tab"
            aria-selected={!importing && filter === tab.filter}
            className={!importing && filter === tab.filter ? 'wb-tab active' : 'wb-tab'}
            onClick={() => {
              setFilter(tab.filter);
              setAdding(false);
              setImporting(false);
            }}
          >
            <Icon name="droplet" size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {importing ? (
        <GlazeImportWizard
          key={studioId}
          studioId={studioId}
          onImported={() => {
            setFilter('MINE');
          }}
        />
      ) : (
        <>
          <div className="wb-toolbar card">
            <div className="wb-search-row">
              <Icon name="search" size={17} className="wb-search-icon" />
              <input
                data-shortcut-search="true"
                aria-label="Search glazes"
                placeholder="Search glaze name, cone, atmosphere, or maker… (Press / to focus)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {glazes.isError && <ErrorMessage error={glazes.error} />}
          {glazes.isSuccess && visibleGlazes.length === 0 && (
            <div className="card wb-empty">
              <Icon name="droplet" size={28} />
              <p>{(glazes.data.length === 0 ? emptyText(filter) : 'No glazes match your search.')}</p>
            </div>
          )}
          {visibleGlazes.length > 0 && (
            <div className="wb-grid-2">
              {visibleGlazes.map((g) => (
                <Link
                  key={g.id}
                  to="/studios/$studioId/glazes/$glazeId"
                  params={{ studioId, glazeId: g.id }}
                  className="wb-kiln-card card stack"
                >
                  <div className="wb-between">
                    <span className="wb-inline-icon">
                      <div className="wb-card-icon">
                        <Icon name="droplet" size={18} />
                      </div>
                      <strong>{g.name}</strong>
                    </span>
                    <Icon name="arrowRight" size={16} className="wb-muted-icon" />
                  </div>
                  <div className="wb-stage-pills">
                    {g.cone && <span className="wb-pill">Cone {g.cone}</span>}
                    {g.atmosphere && <span className="wb-pill">{atmosphereLabel[g.atmosphere]}</span>}
                    {g.foodSurface && (
                      <span className="wb-pill">
                        <Icon name="check" size={13} />
                        Food surface
                      </span>
                    )}
                    <span className="badge">
                      {g.ownerKind === 'STUDIO' ? 'Studio bucket' : (g.ownerName ?? 'Member')}
                      {g.sharedWithStudio ? ' · shared' : ''}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <WorkbenchModal
            open={adding}
            drawer
            title={filter === 'STUDIO' ? 'New studio glaze' : 'New recipe'}
            subtitle="Enter ingredients and firing details."
            onClose={() => setAdding(false)}
          >
            {create.isError && <ErrorMessage error={create.error} />}
            <GlazeForm
              canShare={filter === 'MINE'}
              submitLabel="Save"
              pending={create.isPending}
              onSubmit={(body) =>
                create.mutate({
                  path: { studioId },
                  body: { ...body, ownerKind: filter === 'STUDIO' ? 'STUDIO' : 'MEMBER' },
                })
              }
            />
          </WorkbenchModal>
        </>
      )}
    </div>
  );
}

function GlazeTable({ studioId, glazes }: { studioId: string; glazes: GlazeRecipe[] }) {
  return (
    <table>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Cone</th>
          <th scope="col">Atmosphere</th>
          <th scope="col">Food surface</th>
          <th scope="col">By</th>
        </tr>
      </thead>
      <tbody>
        {glazes.map((g) => (
          <tr key={g.id}>
            <td>
              <Link to="/studios/$studioId/glazes/$glazeId" params={{ studioId, glazeId: g.id }}>
                {g.name}
              </Link>
              {g.sharedWithStudio && <span className="badge"> shared</span>}
            </td>
            <td>{g.cone ?? ''}</td>
            <td>{g.atmosphere ? atmosphereLabel[g.atmosphere] : ''}</td>
            <td>{g.foodSurface ? 'Yes' : ''}</td>
            <td>{g.ownerKind === 'STUDIO' ? 'Studio' : (g.ownerName ?? '')}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function emptyText(filter: GlazeListFilter): string {
  switch (filter) {
    case 'STUDIO':
      return 'The studio has no glazes in the book yet.';
    case 'MINE':
      return 'You have no recipes yet.';
    case 'SHARED':
      return 'No one has shared a recipe yet.';
  }
}
