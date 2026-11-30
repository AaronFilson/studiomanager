import {
  deleteGlazeMutation,
  getGlazeBatchOptions,
  getGlazeOptions,
  getGlazeQueryKey,
  promoteGlazeMutation,
  updateGlazeMutation,
  useCan,
  type GlazeRecipe,
  type WeightUnit,
} from '@studiomanager/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useId, useState } from 'react';

import { ErrorMessage } from '../../../../components/ErrorMessage';
import { GlazeChemistryPanel } from '../../../../components/GlazeChemistryPanel';
import { atmosphereLabel, GlazeForm, unitLabel } from '../../../../components/GlazeForm';
import { GlazeMixLog } from '../../../../components/GlazeMixLog';
import { GlazePhotos } from '../../../../components/GlazePhotos';
import { HelpButton } from '../../../../components/HelpCenter';
import { Icon } from '../../../../components/Icons';
import { SlurrySgHelper } from '../../../../components/SlurrySgHelper';
import { useUiVariant } from '../../../../uiVariant';

export const Route = createFileRoute('/studios/$studioId/glazes/$glazeId')({
  component: GlazePage,
});

type GlazeTab = 'recipe' | 'chemistry' | 'log';

function GlazePage() {
  const { studioId, glazeId } = Route.useParams();
  return <GlazeDetail key={`${studioId}-${glazeId}`} studioId={studioId} glazeId={glazeId} />;
}

function GlazeDetail({ studioId, glazeId }: { studioId: string; glazeId: string }) {
  const path = { studioId, glazeId };
  const { isWorkbench } = useUiVariant();
  const { can } = useCan(studioId);
  const staff = can('glazes.studio.edit');
  const glaze = useQuery(getGlazeOptions({ path }));
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<GlazeTab>('recipe');

  const update = useMutation({
    ...updateGlazeMutation(),
    onSuccess: (saved, variables) => {
      queryClient.setQueryData(getGlazeQueryKey({ path: variables.path }), saved);
      // A changed recipe makes a different batch
      void queryClient.invalidateQueries();
      setEditing(false);
    },
  });

  const remove = useMutation({
    ...deleteGlazeMutation(),
    onSuccess: () => {
      void queryClient.invalidateQueries();
      void navigate({ to: '/studios/$studioId/glazes', params: { studioId } });
    },
  });

  const promote = useMutation({
    ...promoteGlazeMutation(),
    onSuccess: (promoted) => {
      void queryClient.invalidateQueries();
      void navigate({
        to: '/studios/$studioId/glazes/$glazeId',
        params: { studioId, glazeId: promoted.id },
      });
    },
  });

  if (glaze.isError) {
    return <ErrorMessage error={glaze.error} />;
  }
  if (!glaze.data) {
    return <p>Loading recipe…</p>;
  }
  const g = glaze.data;
  const canPromote = staff && g.ownerKind === 'MEMBER' && g.sharedWithStudio;

  if (!isWorkbench) {
    return (
      <div className="stack">
        <p>
          <Link to="/studios/$studioId/glazes" params={{ studioId }}>
            Glaze book
          </Link>
        </p>
        <h1>{g.name}</h1>
        <p>{describe(g)}</p>
        {g.foodSurface && (
          <p className="badge">Meant for food surfaces. Follow the studio&apos;s own food-safety rules.</p>
        )}
        {editing ? (
          <>
            {update.isError && <ErrorMessage error={update.error} />}
            <GlazeForm
              key={`${g.id}-${String(g.version)}`}
              initial={g}
              canShare={g.ownerKind === 'MEMBER'}
              submitLabel="Save changes"
              pending={update.isPending}
              onSubmit={(body) => update.mutate({ path, body: { ...body, version: g.version } })}
            />
            <div>
              <button type="button" onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          </>
        ) : (
          <>
            <RecipeTable glaze={g} />
            <div className="row" style={{ alignItems: 'stretch' }}>
              <div style={{ flex: '1 1 18rem' }}>
                <BatchPanel key={`batch-${g.id}`} studioId={studioId} glazeId={glazeId} />
              </div>
              <div style={{ flex: '1 1 18rem' }}>
                <SlurrySgHelper
                  key={`${g.id}-${g.targetSpecificGravity ?? ''}`}
                  targetSpecificGravity={g.targetSpecificGravity}
                />
              </div>
            </div>
            <GlazeChemistryPanel key={`${g.id}-${g.cone ?? ''}`} studioId={studioId} glaze={g} />
            <GlazePhotos key={`photos-${g.id}`} studioId={studioId} glaze={g} />
            {g.ownerKind === 'STUDIO' && (
              <GlazeMixLog key={`mixes-${g.id}`} studioId={studioId} glaze={g} canEdit={staff} />
            )}
            {g.notes && <p className="notes">{g.notes}</p>}
            {remove.isError && <ErrorMessage error={remove.error} />}
            {promote.isError && <ErrorMessage error={promote.error} />}
            {(g.canEdit || canPromote) && (
              <div className="row">
                {g.canEdit && (
                  <>
                    <button type="button" onClick={() => setEditing(true)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="danger"
                      disabled={remove.isPending}
                      onClick={() => {
                        if (window.confirm(`Delete "${g.name}"? This cannot be undone.`)) {
                          remove.mutate({ path });
                        }
                      }}
                    >
                      {remove.isPending ? 'Deleting…' : 'Delete'}
                    </button>
                  </>
                )}
                {canPromote && (
                  <button
                    type="button"
                    className="primary"
                    disabled={promote.isPending}
                    onClick={() => promote.mutate({ path })}
                  >
                    {promote.isPending ? 'Promoting…' : 'Promote to studio glaze'}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  const photoCount = g.photos?.length ?? 0;

  return (
    <div className="stack">
      <div className="wb-between">
        <Link to="/studios/$studioId/glazes" params={{ studioId }} className="wb-switch-link">
          ← Glaze book
        </Link>
        <HelpButton topic="glazes.chemistry" label="Glaze scaling, specific gravity & UMF chemistry" />
      </div>

      <div className="wb-page-header">
        <div>
          <h1>{g.name}</h1>
          <div className="wb-inline-icon" style={{ flexWrap: 'wrap', marginTop: '0.25rem' }}>
            <span className="wb-pill">
              {g.ownerKind === 'STUDIO'
                ? 'Studio glaze'
                : `${g.ownerName ?? 'A member'}'s recipe${g.sharedWithStudio ? ' · shared' : ''}`}
            </span>
            {g.cone && <span className="wb-pill">Cone {g.cone}</span>}
            {g.atmosphere && <span className="wb-pill">{atmosphereLabel[g.atmosphere]}</span>}
            {g.targetSpecificGravity && <span className="wb-pill">Target SG {g.targetSpecificGravity}</span>}
            {g.foodSurface && (
              <span className="wb-pill" title="Follow the studio's own food-safety testing rules">
                Food surface
              </span>
            )}
          </div>
        </div>
        {!editing && (g.canEdit || canPromote) && (
          <div className="row">
            {g.canEdit && (
              <>
                <button type="button" onClick={() => setEditing(true)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="danger"
                  disabled={remove.isPending}
                  onClick={() => {
                    if (window.confirm(`Delete "${g.name}"? This cannot be undone.`)) {
                      remove.mutate({ path });
                    }
                  }}
                >
                  {remove.isPending ? 'Deleting…' : 'Delete'}
                </button>
              </>
            )}
            {canPromote && (
              <button
                type="button"
                className="primary"
                disabled={promote.isPending}
                onClick={() => promote.mutate({ path })}
              >
                {promote.isPending ? 'Promoting…' : 'Promote to studio glaze'}
              </button>
            )}
          </div>
        )}
      </div>

      {remove.isError && <ErrorMessage error={remove.error} />}
      {promote.isError && <ErrorMessage error={promote.error} />}

      {editing ? (
        <div className="card stack">
          {update.isError && <ErrorMessage error={update.error} />}
          <GlazeForm
            key={`${g.id}-${String(g.version)}`}
            initial={g}
            canShare={g.ownerKind === 'MEMBER'}
            submitLabel="Save changes"
            pending={update.isPending}
            onSubmit={(body) => update.mutate({ path, body: { ...body, version: g.version } })}
          />
          <div>
            <button type="button" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="wb-tabs" role="tablist" aria-label="Glaze sections">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'recipe'}
              className={tab === 'recipe' ? 'wb-tab active' : 'wb-tab'}
              onClick={() => setTab('recipe')}
            >
              <Icon name="droplet" size={16} />
              Recipe &amp; batch scale
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'chemistry'}
              className={tab === 'chemistry' ? 'wb-tab active' : 'wb-tab'}
              onClick={() => setTab('chemistry')}
            >
              <Icon name="sparkles" size={16} />
              Chemistry &amp; UMF
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'log'}
              className={tab === 'log' ? 'wb-tab active' : 'wb-tab'}
              onClick={() => setTab('log')}
            >
              <Icon name="bookOpen" size={16} />
              Test tiles{photoCount > 0 ? ` (${String(photoCount)})` : ''}
              {g.ownerKind === 'STUDIO' ? ' & mix log' : ''}
            </button>
          </div>

          {tab === 'recipe' && (
            <div className="stack">
              <div className="card stack">
                <RecipeTable glaze={g} />
                {g.notes && <p className="notes">{g.notes}</p>}
              </div>
              <div className="row" style={{ alignItems: 'stretch' }}>
                <div style={{ flex: '1 1 18rem' }}>
                  <BatchPanel key={`batch-${g.id}`} studioId={studioId} glazeId={glazeId} quickPresets />
                </div>
                <div style={{ flex: '1 1 18rem' }}>
                  <SlurrySgHelper
                    key={`${g.id}-${g.targetSpecificGravity ?? ''}`}
                    targetSpecificGravity={g.targetSpecificGravity}
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'chemistry' && (
            <GlazeChemistryPanel key={`${g.id}-${g.cone ?? ''}`} studioId={studioId} glaze={g} />
          )}

          {tab === 'log' && (
            <div className="stack">
              <GlazePhotos key={`photos-${g.id}`} studioId={studioId} glaze={g} />
              {g.ownerKind === 'STUDIO' && (
                <GlazeMixLog key={`mixes-${g.id}`} studioId={studioId} glaze={g} canEdit={staff} />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function RecipeTable({ glaze }: { glaze: GlazeRecipe }) {
  return (
    <table>
      <caption>Recipe</caption>
      <thead>
        <tr>
          <th scope="col">Material</th>
          <th scope="col">Amount</th>
        </tr>
      </thead>
      <tbody>
        {glaze.lines.map((line, i) => (
          <tr key={i}>
            <td>
              {line.kind === 'ADDITION' && '+ '}
              {line.material}
            </td>
            <td>
              {line.amount} {unitLabel[line.unit]}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const weightUnits: { unit: WeightUnit; label: string }[] = [
  { unit: 'GRAM', label: 'g' },
  { unit: 'KILOGRAM', label: 'kg' },
  { unit: 'POUND', label: 'lb' },
  { unit: 'OUNCE', label: 'oz' },
];

/** Weigh out a batch: the server scales the recipe, so web and phone agree to the gram. */
function BatchPanel({
  studioId,
  glazeId,
  quickPresets = false,
}: {
  studioId: string;
  glazeId: string;
  quickPresets?: boolean;
}) {
  const id = useId();
  const [size, setSize] = useState('');
  const [unit, setUnit] = useState<WeightUnit>('KILOGRAM');
  const valid = /^\d{1,9}(\.\d{1,4})?$/.test(size) && Number(size) > 0;
  const batch = useQuery({
    ...getGlazeBatchOptions({ path: { studioId, glazeId }, query: { size, unit } }),
    enabled: valid,
  });
  const label = weightUnits.find((u) => u.unit === unit)?.label ?? '';

  return (
    <section className="card stack" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Mix a batch</h2>
      {quickPresets && (
        <div className="wb-stage-pills" role="group" aria-label="Quick batch sizes">
          {[
            { label: '100 g test', size: '100', unit: 'GRAM' as const },
            { label: '1 kg', size: '1', unit: 'KILOGRAM' as const },
            { label: '5 kg', size: '5', unit: 'KILOGRAM' as const },
            { label: '10 kg bucket', size: '10', unit: 'KILOGRAM' as const },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={size === preset.size && unit === preset.unit ? 'wb-filter-pill active' : 'wb-filter-pill'}
              title={`Scale dry base to ${preset.label}`}
              onClick={() => {
                setSize(preset.size);
                setUnit(preset.unit);
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}
      <div className="row">
        <div className="field">
          <label htmlFor={`${id}-size`}>Dry batch size</label>
          <input
            id={`${id}-size`}
            inputMode="decimal"
            placeholder="10"
            value={size}
            onChange={(e) => setSize(e.target.value.trim())}
          />
        </div>
        <div className="field">
          <label htmlFor={`${id}-unit`}>Unit</label>
          <select id={`${id}-unit`} value={unit} onChange={(e) => setUnit(e.target.value as WeightUnit)}>
            {weightUnits.map((u) => (
              <option key={u.unit} value={u.unit}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      {batch.isError && <ErrorMessage error={batch.error} />}
      {valid && batch.data && (
        <table>
          <caption>Weigh out</caption>
          <tbody>
            {batch.data.lines.map((line, i) => (
              <tr key={i}>
                <td>
                  {line.kind === 'ADDITION' && '+ '}
                  {line.material}
                </td>
                <td>
                  {line.weight} {label}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              <td>
                {batch.data.total} {label}
              </td>
            </tr>
          </tfoot>
        </table>
      )}
    </section>
  );
}

function describe(g: GlazeRecipe): string {
  const parts = [
    g.ownerKind === 'STUDIO'
      ? 'Studio glaze'
      : `${g.ownerName ?? 'A member'}'s recipe${g.sharedWithStudio ? ', shared' : ''}`,
    g.cone ? `cone ${g.cone}` : undefined,
    g.atmosphere ? atmosphereLabel[g.atmosphere].toLowerCase() : undefined,
    g.targetSpecificGravity ? `target SG ${g.targetSpecificGravity}` : undefined,
  ];
  return parts.filter(Boolean).join(' · ');
}
