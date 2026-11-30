import {
  getPieceOptions,
  getPieceQueryKey,
  getStudioOptions,
  listPiecesQueryKey,
  movePieceMutation,
  type PieceSize,
  useCan,
} from '@studiomanager/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useId, useState } from 'react';

import { ErrorMessage } from '../../../../components/ErrorMessage';
import { FiringSlipModal } from '../../../../components/FiringSlipModal';
import { HelpButton, HintTooltip } from '../../../../components/HelpCenter';
import { Icon } from '../../../../components/Icons';
import { PiecePhotos } from '../../../../components/PiecePhotos';
import {
  formatDate,
  formatDateTime,
  formatMoney,
  lengthUnitLabel,
  stageLabel,
  weightUnitLabel,
} from '../../../../labels';
import { useUiVariant } from '../../../../uiVariant';

const PIPELINE_STEPS = ['RECEIVED', 'BISQUE_FIRED', 'GLAZED', 'READY', 'PICKED_UP'] as const;

export const Route = createFileRoute('/studios/$studioId/pieces/$pieceId')({
  component: PiecePage,
});

function PiecePage() {
  const { studioId, pieceId } = Route.useParams();
  const { isWorkbench, recordAction } = useUiVariant();
  const { can } = useCan(studioId);
  const studio = useQuery(getStudioOptions({ path: { studioId } }));
  const piece = useQuery(getPieceOptions({ path: { studioId, pieceId } }));
  const queryClient = useQueryClient();
  const noteId = useId();
  const [note, setNote] = useState('');
  const [slipOpen, setSlipOpen] = useState(false);
  const move = useMutation({
    ...movePieceMutation(),
    onSuccess: async (moved) => {
      setNote('');
      recordAction('Moved piece stage');
      queryClient.setQueryData(getPieceQueryKey({ path: { studioId, pieceId } }), moved);
      await queryClient.invalidateQueries({ queryKey: listPiecesQueryKey({ path: { studioId } }) });
    },
  });

  if (piece.isPending) {
    return <p>Loading piece…</p>;
  }
  if (piece.isError) {
    return <ErrorMessage error={piece.error} />;
  }
  const p = piece.data;

  if (!isWorkbench) {
    return (
      <article className="stack">
        <p>
          <Link to="/studios/$studioId/pieces" params={{ studioId }}>
            ← All pieces
          </Link>
        </p>
        <h1>
          Piece {p.number}
          {p.description ? `: ${p.description}` : ''}
        </h1>
        <dl className="facts">
          <dt>Maker</dt>
          <dd>{p.makerName ?? 'Unnamed member'}</dd>
          <dt>Stage</dt>
          <dd>
            {stageLabel(p.stage)}
            {p.overdue && <span className="badge warning"> past its hold</span>}
          </dd>
          {p.holdUntil && (
            <>
              <dt>Held until</dt>
              <dd>{formatDate(p.holdUntil)}</dd>
            </>
          )}
          {p.makerMark && (
            <>
              <dt>Maker&apos;s mark</dt>
              <dd>{p.makerMark}</dd>
            </>
          )}
          {p.clayBody && (
            <>
              <dt>Clay body</dt>
              <dd>{p.clayBody}</dd>
            </>
          )}
          <dt>Size</dt>
          <dd>{sizeText(p.size)}</dd>
          <dt>Fee</dt>
          <dd>
            {formatMoney(p.fee.amount.amount, p.fee.amount.currency)} <span className="badge">({p.fee.breakdown})</span>
          </dd>
        </dl>

        <PiecePhotos studioId={studioId} piece={p} />

        {can('pieces.move') && p.nextStages.length > 0 && (
          <section className="card stack" aria-labelledby={`${noteId}-title`}>
            <h2 id={`${noteId}-title`}>Move this piece</h2>
            <div className="field">
              <label htmlFor={noteId}>Note (optional)</label>
              <input id={noteId} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
            </div>
            {move.isError && <ErrorMessage error={move.error} />}
            <div className="row">
              {p.nextStages.map((stage) => (
                <button
                  key={stage}
                  type="button"
                  disabled={move.isPending}
                  onClick={() =>
                    move.mutate({
                      path: { studioId, pieceId },
                      body: { to: stage, expectedVersion: p.version, ...(note.trim() ? { note: note.trim() } : {}) },
                    })
                  }
                >
                  {stageLabel(stage)}
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="stack" aria-label="Timeline">
          <h2>Timeline</h2>
          <ol className="timeline">
            {p.timeline.map((event, index) => (
              <li key={index}>
                <strong>{stageLabel(event.to)}</strong> · {formatDateTime(event.occurredAt)}
                {event.actorName && ` · ${event.actorName}`}
                {event.viaToken && ` via ${event.viaToken}`}
                {event.actorKind === 'SYSTEM' && <span className="badge">automatic</span>}
                {event.note && <div className="badge">{event.note}</div>}
              </li>
            ))}
          </ol>
        </section>
      </article>
    );
  }

  const stepIdx = PIPELINE_STEPS.indexOf(p.stage as (typeof PIPELINE_STEPS)[number]);
  const latestNote = p.timeline.at(-1)?.note;

  return (
    <article className="stack">
      <div className="wb-between">
        <Link to="/studios/$studioId/pieces" params={{ studioId }} className="wb-switch-link">
          ← Back to pieces shelf
        </Link>
        <HelpButton topic="pieces.slips" label="Firing slips, shelf notes & stages" />
      </div>

      <div className="wb-page-header">
        <div>
          <h1>
            Piece {p.number}
            {p.description ? `: ${p.description}` : ''}
          </h1>
          <p className="badge">
            Maker: <strong>{p.makerName ?? 'Unnamed member'}</strong>
            {p.makerMark ? ` · Mark: ${p.makerMark}` : ''}
            {p.clayBody ? ` · Clay: ${p.clayBody}` : ''}
            {latestNote ? ` · Shelf / note: ${latestNote}` : ''}
          </p>
        </div>
        <div className="row">
          <button
            type="button"
            className="wb-btn-icon"
            title="Open printable ware-board slip for this piece"
            onClick={() => setSlipOpen(true)}
          >
            <Icon name="printer" size={16} />
            Print slip
          </button>
          <span className={p.overdue ? 'wb-pill warning' : 'wb-pill'}>
            {stageLabel(p.stage)}
            {p.overdue && ' · past its hold'}
          </span>
        </div>
      </div>

      <ol className="wb-stepper card" aria-label="Firing pipeline progress">
        {PIPELINE_STEPS.map((step, idx) => {
          const done = stepIdx >= 0 && idx < stepIdx;
          const current = step === p.stage;
          return (
            <li
              key={step}
              className={current ? 'wb-step current' : done ? 'wb-step done' : 'wb-step'}
              title={`Stage ${String(idx + 1)}: ${stageLabel(step)}`}
            >
              <span className="wb-step-dot">{done ? <Icon name="check" size={13} /> : idx + 1}</span>
              <span>{stageLabel(step)}</span>
            </li>
          );
        })}
      </ol>

      <div className="wb-grid-3">
        <div className="card stack-xs">
          <span className="badge">Measured size</span>
          <strong>{sizeText(p.size)}</strong>
        </div>
        <div className="card stack-xs">
          <span className="badge">
            Firing fee{' '}
            <HintTooltip term="Fee breakdown" explanation={p.fee.breakdown} />
          </span>
          <strong>{formatMoney(p.fee.amount.amount, p.fee.amount.currency)}</strong>
          <span className="badge">{p.fee.breakdown}</span>
        </div>
        <div className="card stack-xs">
          <span className="badge">Pickup hold</span>
          <strong>{p.holdUntil ? `Until ${formatDate(p.holdUntil)}` : 'Starts when Ready'}</strong>
          {p.overdue && <span className="warning badge">Past hold window</span>}
        </div>
      </div>

      {can('pieces.move') && p.nextStages.length > 0 && (
        <section className="card stack" aria-labelledby={`${noteId}-title`}>
          <div className="wb-between">
            <h2 id={`${noteId}-title`}>Move this piece</h2>
            <span className="badge">Makers are notified automatically when work becomes Ready for pickup.</span>
          </div>
          <div className="field">
            <label htmlFor={noteId}>Note (optional, e.g. shelf location or cone)</label>
            <input id={noteId} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
          </div>
          {move.isError && <ErrorMessage error={move.error} />}
          <div className="row">
            {p.nextStages.map((stage, idx) => (
              <button
                key={stage}
                type="button"
                className={idx === 0 ? 'primary wb-btn-icon' : 'wb-btn-icon'}
                disabled={move.isPending}
                onClick={() =>
                  move.mutate({
                    path: { studioId, pieceId },
                    body: { to: stage, expectedVersion: p.version, ...(note.trim() ? { note: note.trim() } : {}) },
                  })
                }
              >
                {stageLabel(stage)}
                <Icon name="arrowRight" size={14} />
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="card stack">
        <PiecePhotos studioId={studioId} piece={p} />
      </div>

      <section className="card stack" aria-label="Timeline">
        <h2>Timeline</h2>
        <ol className="timeline">
          {p.timeline.map((event, index) => (
            <li key={index}>
              <strong>{stageLabel(event.to)}</strong> · {formatDateTime(event.occurredAt)}
              {event.actorName && ` · ${event.actorName}`}
              {event.viaToken && ` via ${event.viaToken}`}
              {event.actorKind === 'SYSTEM' && <span className="badge">automatic</span>}
              {event.note && <div className="badge">{event.note}</div>}
            </li>
          ))}
        </ol>
      </section>

      <FiringSlipModal
        open={slipOpen}
        studioName={studio.data?.name ?? 'Studio'}
        pieces={[p]}
        onClose={() => setSlipOpen(false)}
      />
    </article>
  );
}

function sizeText(size: PieceSize): string {
  const parts: string[] = [];
  if (size.dimensions) {
    const { length, width, height, unit } = size.dimensions;
    parts.push(`${length} × ${width} × ${height} ${lengthUnitLabel(unit)}`);
  }
  if (size.weight) {
    parts.push(`${size.weight.value} ${weightUnitLabel(size.weight.unit)}`);
  }
  return parts.length > 0 ? parts.join(', ') : 'Not measured';
}
