import {
  getPieceQueryKey,
  getStudioOptions,
  intakePieceMutation,
  listMembersOptions,
  listPiecesOptions,
  listPiecesQueryKey,
  type LengthUnit,
  movePiece,
  movePieceMutation,
  type Piece,
  type PieceSize,
  type PieceStage,
  quoteFeeMutation,
  type Studio,
  useCan,
  type WeightUnit,
} from '@studiomanager/api-client';
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Link, useLocation } from '@tanstack/react-router';
import { type SubmitEvent, useEffect, useId, useState } from 'react';

import { CappedNote } from '../../../../components/CappedNote';
import { INTAKE_DRAWER_OPEN_EVENT } from '../../../../components/CommandPalette';
import { ErrorMessage } from '../../../../components/ErrorMessage';
import { FiringSlipModal } from '../../../../components/FiringSlipModal';
import { HelpButton, HintTooltip } from '../../../../components/HelpCenter';
import { Icon } from '../../../../components/Icons';
import { WorkbenchModal } from '../../../../components/WorkbenchModal';
import { formatDate, formatMoney, stageLabel } from '../../../../labels';
import { useUiVariant } from '../../../../uiVariant';

const stages: PieceStage[] = ['RECEIVED', 'BISQUE_FIRED', 'GLAZED', 'READY', 'UNCLAIMED', 'PICKED_UP', 'DISPOSED'];

export const Route = createFileRoute('/studios/$studioId/pieces/')({
  component: PiecesPage,
});

function shouldOpenIntake(hash: string, searchStr: string): boolean {
  if (hash === 'intake' || hash === '#intake') return true;
  const params = new URLSearchParams(searchStr.startsWith('?') ? searchStr.slice(1) : searchStr);
  return params.get('intake') === '1';
}

function initialSearchQuery(hash: string, searchStr: string): string {
  const cleanHash = hash.startsWith('#') ? hash.slice(1) : hash;
  if (cleanHash.startsWith('q-')) return decodeURIComponent(cleanHash.slice(2));
  const params = new URLSearchParams(searchStr.startsWith('?') ? searchStr.slice(1) : searchStr);
  return params.get('q') ?? '';
}

function PiecesPage() {
  const { studioId } = Route.useParams();
  const location = useLocation();
  const { isWorkbench, recordAction } = useUiVariant();
  const { data: studio } = useSuspenseQuery(getStudioOptions({ path: { studioId } }));
  const [stage, setStage] = useState<PieceStage | ''>('');
  const [search, setSearch] = useState(() => initialSearchQuery(location.hash, location.searchStr));
  const [intakeOpen, setIntakeOpen] = useState(() => shouldOpenIntake(location.hash, location.searchStr));
  const [justAddedPiece, setJustAddedPiece] = useState<Piece | null>(null);
  const [slipPieces, setSlipPieces] = useState<Piece[]>([]);
  const pieces = useQuery(listPiecesOptions({ path: { studioId }, query: stage ? { stage } : undefined }));
  const { can } = useCan(studioId);
  // Whoever moves pieces through the studio sees everyone's, with the maker
  const staff = can('pieces.move');

  useEffect(() => {
    function onOpenIntake() {
      setIntakeOpen(true);
    }
    window.addEventListener(INTAKE_DRAWER_OPEN_EVENT, onOpenIntake);
    return () => window.removeEventListener(INTAKE_DRAWER_OPEN_EVENT, onOpenIntake);
  }, []);

  if (!isWorkbench) {
    return (
      <div className="stack">
        <h1>{staff ? 'Pieces' : 'My pieces'}</h1>
        <IntakeForm studio={studio} onAdded={() => recordAction('Dropped off piece')} />
        <div className="field">
          <label htmlFor="stage-filter">Show</label>
          <select id="stage-filter" value={stage} onChange={(e) => setStage(e.target.value as PieceStage | '')}>
            <option value="">Every stage</option>
            {stages.map((s) => (
              <option key={s} value={s}>
                {stageLabel(s)}
              </option>
            ))}
          </select>
        </div>
        {pieces.isPending && <p>Loading pieces…</p>}
        {pieces.isError && <ErrorMessage error={pieces.error} />}
        <CappedNote list={pieces.data} noun="pieces" findTheRest="Filter by stage to find older ones." />
        {pieces.isSuccess && <PieceTable pieces={pieces.data.items} studioId={studioId} showMaker={staff} />}
      </div>
    );
  }

  const normalizedQuery = search.trim().replace(/^#/, '').toLowerCase();
  const filteredPieces = (pieces.data?.items ?? []).filter((piece) => {
    if (!normalizedQuery) return true;
    const latestNote = piece.timeline.at(-1)?.note ?? '';
    const haystack = [
      String(piece.number),
      piece.makerName ?? '',
      piece.description ?? '',
      piece.makerMark ?? '',
      piece.clayBody ?? '',
      latestNote,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  return (
    <div className="stack">
      <div className="wb-page-header">
        <div>
          <div className="wb-inline-icon">
            <h1>{staff ? 'Pieces' : 'My pieces'}</h1>
            <HelpButton topic="pieces.stages" label="Pieces & shelf stages" />
          </div>
          <p className="badge">
            {staff
              ? 'Browse the shelf, filter by firing stage, print ware-board slips, or batch-advance pots in one click.'
              : 'Follow your work from greenware drop-off through bisque and glaze firing to pickup.'}
          </p>
        </div>
        <button
          type="button"
          className="primary wb-btn-icon"
          title="Log new greenware & calculate firing fee (Shortcut: N)"
          onClick={() => setIntakeOpen(true)}
        >
          <Icon name="plus" size={16} />
          Drop off a piece
          <kbd className="wb-kbd-on-primary">N</kbd>
        </button>
      </div>

      {justAddedPiece !== null && (
        <div className="wb-banner wb-between" role="status" aria-live="polite">
          <span className="wb-inline-icon">
            <Icon name="check" size={16} />
            Piece {justAddedPiece.number} is in.
          </span>
          <button
            type="button"
            className="wb-btn-icon"
            onClick={() => setSlipPieces([justAddedPiece])}
          >
            <Icon name="printer" size={15} />
            Print slip for #{justAddedPiece.number}
          </button>
        </div>
      )}

      <div className="wb-toolbar card stack">
        <div className="wb-between">
          <div className="wb-stage-pills" role="group" aria-label="Filter by stage">
            <button
              type="button"
              className={stage === '' ? 'wb-filter-pill active' : 'wb-filter-pill'}
              aria-pressed={stage === ''}
              title="Show pieces in every stage"
              onClick={() => setStage('')}
            >
              Every stage
            </button>
            {stages.map((s) => (
              <button
                key={s}
                type="button"
                className={stage === s ? 'wb-filter-pill active' : 'wb-filter-pill'}
                aria-pressed={stage === s}
                title={`Show only pieces currently marked "${stageLabel(s)}"`}
                onClick={() => setStage(s)}
              >
                {stageLabel(s)}
              </button>
            ))}
          </div>
          <HelpButton topic="pieces.holds" label="Pickup holds & stages" />
        </div>

        <div className="wb-search-row">
          <Icon name="search" size={17} className="wb-search-icon" />
          <input
            data-shortcut-search="true"
            aria-label="Search pieces"
            placeholder="Search #, maker, description, mark, or clay… (Press / to focus)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {pieces.isPending && <p>Loading pieces…</p>}
      {pieces.isError && <ErrorMessage error={pieces.error} />}
      <CappedNote list={pieces.data} noun="pieces" findTheRest="Filter by stage to find older ones." />
      {pieces.isSuccess && (
        <WorkbenchPieceShelf
          pieces={filteredPieces}
          studioId={studioId}
          staff={staff}
          onMoved={() => recordAction('Advanced piece stage')}
          onPrintSlips={(targets) => setSlipPieces(targets)}
        />
      )}

      <WorkbenchModal
        open={intakeOpen}
        drawer
        title="Drop off a piece"
        subtitle="Enter dimensions or weight to preview the studio firing fee before saving."
        onClose={() => setIntakeOpen(false)}
      >
        <div className="wb-between">
          <span className="badge">Tip: Measure widest length &times; width &times; height, or weigh on the shelf scale.</span>
          <HelpButton topic="pieces.intake" label="Dropping off greenware" />
        </div>
        <IntakeForm
          studio={studio}
          plain
          onAdded={(created) => {
            recordAction('Dropped off piece');
            setJustAddedPiece(created);
            setIntakeOpen(false);
          }}
        />
      </WorkbenchModal>

      <FiringSlipModal
        open={slipPieces.length > 0}
        studioName={studio.name}
        pieces={slipPieces}
        onClose={() => setSlipPieces([])}
      />
    </div>
  );
}

function WorkbenchPieceShelf({
  pieces,
  studioId,
  staff,
  onMoved,
  onPrintSlips,
}: {
  pieces: Piece[];
  studioId: string;
  staff: boolean;
  onMoved: () => void;
  onPrintSlips: (targets: Piece[]) => void;
}) {
  const queryClient = useQueryClient();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const move = useMutation({
    ...movePieceMutation(),
    onSuccess: async (moved) => {
      queryClient.setQueryData(getPieceQueryKey({ path: { studioId, pieceId: moved.id } }), moved);
      await queryClient.invalidateQueries({ queryKey: listPiecesQueryKey({ path: { studioId } }) });
      onMoved();
    },
  });

  const batchMove = useMutation({
    mutationFn: async ({ targets, to }: { targets: Piece[]; to: PieceStage }) => {
      for (const p of targets) {
        const { data } = await movePiece({
          path: { studioId, pieceId: p.id },
          body: { to, expectedVersion: p.version },
          throwOnError: true,
        });
        queryClient.setQueryData(getPieceQueryKey({ path: { studioId, pieceId: data.id } }), data);
      }
    },
    onSuccess: async () => {
      setSelectedIds(new Set());
      await queryClient.invalidateQueries({ queryKey: listPiecesQueryKey({ path: { studioId } }) });
      onMoved();
    },
  });

  if (pieces.length === 0) {
    return (
      <div className="card wb-empty">
        <Icon name="pottery" size={28} />
        <p>No pieces match this view yet.</p>
      </div>
    );
  }

  const visibleIdSet = new Set(pieces.map((p) => p.id));
  const selectedPieces = pieces.filter((p) => selectedIds.has(p.id));
  const allVisibleSelected = pieces.length > 0 && selectedPieces.length === pieces.length;

  // Stages every selected piece is allowed to move to right now
  const firstSelected = selectedPieces[0];
  const commonNextStages: PieceStage[] = firstSelected
    ? firstSelected.nextStages.filter((candidate) =>
      selectedPieces.every((p) => p.nextStages.includes(candidate)),
    )
    : [];

  function toggleSelect(pieceId: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(pieceId)) next.delete(pieceId);
      else next.add(pieceId);
      return next;
    });
  }

  function toggleSelectAllVisible() {
    if (allVisibleSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(visibleIdSet);
    }
  }

  return (
    <div className="stack">
      {move.isError && <ErrorMessage error={move.error} />}
      {batchMove.isError && <ErrorMessage error={batchMove.error} />}

      {staff && (
        <div className="wb-between">
          <div className="wb-label-row">
            <label className="choice badge" title="Select all visible pieces to move an entire shelf load at once">
              <input type="checkbox" checked={allVisibleSelected} onChange={toggleSelectAllVisible} />
              Select all {pieces.length} shown
            </label>
            <HintTooltip
              term="Batch shelf move"
              explanation="Tick several pots from the same shelf or cart, then advance all of them to Bisque fired, Ready for pickup, or Picked up in one click."
            />
          </div>
          {selectedPieces.length > 0 && (
            <button type="button" className="link" onClick={() => setSelectedIds(new Set())}>
              Clear selection ({selectedPieces.length})
            </button>
          )}
        </div>
      )}

      {staff && selectedPieces.length > 0 && (
        <div className="wb-batch-bar card wb-between" role="region" aria-label="Batch actions">
          <strong>
            {selectedPieces.length} {selectedPieces.length === 1 ? 'piece' : 'pieces'} selected
          </strong>
          <div className="row">
            <button
              type="button"
              className="wb-btn-icon"
              title="Open printable ware-board slips for the selected pieces"
              onClick={() => onPrintSlips(selectedPieces)}
            >
              <Icon name="printer" size={15} />
              Print {selectedPieces.length} {selectedPieces.length === 1 ? 'slip' : 'slips'}
            </button>
            {commonNextStages.length > 0 ? (
              commonNextStages.map((nextStage) => (
                <button
                  key={nextStage}
                  type="button"
                  className="primary wb-btn-icon"
                  disabled={batchMove.isPending}
                  onClick={() => batchMove.mutate({ targets: selectedPieces, to: nextStage })}
                >
                  Move {selectedPieces.length} to {stageLabel(nextStage)}
                  <Icon name="arrowRight" size={14} />
                </button>
              ))
            ) : (
              <span className="badge">Selected pieces are in different stages — filter by one stage to batch-move.</span>
            )}
          </div>
        </div>
      )}

      <div className="wb-shelf-list">
        {pieces.map((piece) => {
          const primaryNext = piece.nextStages[0];
          const stageNote = piece.timeline.at(-1)?.note;
          return (
            <div key={piece.id} className="wb-piece-row card">
              <div className="wb-piece-main">
                {staff && (
                  <input
                    type="checkbox"
                    aria-label={`Select piece ${String(piece.number)}`}
                    checked={selectedIds.has(piece.id)}
                    onChange={() => toggleSelect(piece.id)}
                  />
                )}
                {piece.photos[0] ? (
                  <img className="thumb wb-thumb" src={piece.photos[0].thumbnailUrl} alt="" width={52} height={52} loading="lazy" />
                ) : (
                  <div className="wb-thumb-placeholder">
                    <Icon name="pottery" size={20} />
                  </div>
                )}
                <div className="wb-piece-info">
                  <div className="wb-piece-title-line">
                    <Link
                      to="/studios/$studioId/pieces/$pieceId"
                      params={{ studioId, pieceId: piece.id }}
                      className="wb-piece-num"
                      title="Open piece photos, full details & stage timeline"
                    >
                      #{piece.number}
                    </Link>
                    <strong>{piece.description ?? piece.makerMark ?? 'Untitled piece'}</strong>
                    {stageNote && (
                      <span className="wb-pill" title={`Shelf / stage note: ${stageNote}`}>
                        {stageNote}
                      </span>
                    )}
                  </div>
                  <div className="wb-piece-sub">
                    {staff && <span>{piece.makerName ?? 'Unnamed member'}</span>}
                    {piece.clayBody && <span>· {piece.clayBody}</span>}
                    <span title={piece.fee.breakdown}>
                      · {formatMoney(piece.fee.amount.amount, piece.fee.amount.currency)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="wb-piece-actions">
                <span
                  className={piece.overdue ? 'wb-pill warning' : 'wb-pill'}
                  title={
                    piece.overdue
                      ? 'This piece has been on the Ready shelf longer than the studio hold period'
                      : `Current stage: ${stageLabel(piece.stage)}`
                  }
                >
                  {stageLabel(piece.stage)}
                  {piece.overdue && ' · past hold'}
                  {piece.stage === 'READY' && piece.holdUntil && !piece.overdue && ` · until ${formatDate(piece.holdUntil)}`}
                </span>
                {staff && primaryNext && (
                  <button
                    type="button"
                    className="wb-advance-btn"
                    title={`Advance piece #${String(piece.number)} from ${stageLabel(piece.stage)} to ${stageLabel(primaryNext)}`}
                    disabled={move.isPending || batchMove.isPending}
                    onClick={() =>
                      move.mutate({
                        path: { studioId, pieceId: piece.id },
                        body: { to: primaryNext, expectedVersion: piece.version },
                      })
                    }
                  >
                    {stageLabel(primaryNext)}
                    <Icon name="arrowRight" size={14} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PieceTable({ pieces, studioId, showMaker }: { pieces: Piece[]; studioId: string; showMaker: boolean }) {
  if (pieces.length === 0) {
    return <p>No pieces yet.</p>;
  }
  return (
    <table className="table">
      <thead>
        <tr>
          <th scope="col">#</th>
          {showMaker && <th scope="col">Maker</th>}
          <th scope="col">Piece</th>
          <th scope="col">Stage</th>
          <th scope="col">Fee</th>
        </tr>
      </thead>
      <tbody>
        {pieces.map((piece) => (
          <tr key={piece.id}>
            <td>
              <Link to="/studios/$studioId/pieces/$pieceId" params={{ studioId, pieceId: piece.id }}>
                {piece.number}
              </Link>
            </td>
            {showMaker && <td>{piece.makerName ?? 'Unnamed member'}</td>}
            <td>
              <div className="piece-cell">
                {piece.photos[0] && (
                  // Decorative: the description next to it says which piece it is
                  <img className="thumb" src={piece.photos[0].thumbnailUrl} alt="" width={48} height={48} loading="lazy" />
                )}
                {piece.description ?? piece.makerMark ?? '—'}
              </div>
            </td>
            <td>
              {stageLabel(piece.stage)}
              {piece.overdue && <span className="badge warning"> past hold</span>}
              {piece.stage === 'READY' && piece.holdUntil && !piece.overdue && (
                <span className="badge"> until {formatDate(piece.holdUntil)}</span>
              )}
            </td>
            <td>{formatMoney(piece.fee.amount.amount, piece.fee.amount.currency)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function IntakeForm({
  studio,
  plain = false,
  onAdded,
}: {
  studio: Studio;
  plain?: boolean;
  onAdded?: (created: Piece) => void;
}) {
  const id = useId();
  const queryClient = useQueryClient();
  const { can } = useCan(studio.id);
  const staff = can('pieces.intake_for_others');
  const metric = studio.unitSystem === 'METRIC';
  const lengthUnit: LengthUnit = metric ? 'CENTIMETRE' : 'INCH';
  const weightUnit: WeightUnit = metric ? 'KILOGRAM' : 'POUND';
  const members = useQuery({ ...listMembersOptions({ path: { studioId: studio.id } }), enabled: staff });

  const [maker, setMaker] = useState('');
  const [description, setDescription] = useState('');
  const [makerMark, setMakerMark] = useState('');
  const [clayBody, setClayBody] = useState('');
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');

  const size: PieceSize = {
    ...(length && width && height ? { dimensions: { length, width, height, unit: lengthUnit } } : {}),
    ...(weight ? { weight: { value: weight, unit: weightUnit } } : {}),
  };
  const quote = useMutation(quoteFeeMutation());
  const intake = useMutation({
    ...intakePieceMutation(),
    onSuccess: async (created) => {
      setDescription('');
      setMakerMark('');
      setLength('');
      setWidth('');
      setHeight('');
      setWeight('');
      quote.reset();
      await queryClient.invalidateQueries({ queryKey: listPiecesQueryKey({ path: { studioId: studio.id } }) });
      onAdded?.(created);
    },
  });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    intake.mutate({
      path: { studioId: studio.id },
      body: {
        ...(maker ? { makerAccountId: maker } : {}),
        ...(description.trim() ? { description: description.trim() } : {}),
        ...(makerMark.trim() ? { makerMark: makerMark.trim() } : {}),
        ...(clayBody.trim() ? { clayBody: clayBody.trim() } : {}),
        size,
      },
    });
  }

  const unit = metric ? 'cm' : 'in';
  return (
    <form className={plain ? 'stack' : 'card stack'} onSubmit={submit} aria-labelledby={plain ? undefined : `${id}-title`}>
      {!plain && <h2 id={`${id}-title`}>Drop off a piece</h2>}
      {staff && (
        <div className="field">
          <label htmlFor={`${id}-maker`}>Maker</label>
          <select id={`${id}-maker`} value={maker} onChange={(e) => setMaker(e.target.value)}>
            <option value="">Me</option>
            {members.data?.map((member) => (
              <option key={member.accountId} value={member.accountId}>
                {member.displayName ?? member.accountId}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="field">
        <label htmlFor={`${id}-description`}>Description</label>
        <input id={`${id}-description`} value={description} maxLength={200} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="row">
        <div className="field">
          <label htmlFor={`${id}-mark`}>Maker&apos;s mark</label>
          <input id={`${id}-mark`} value={makerMark} maxLength={80} onChange={(e) => setMakerMark(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-clay`}>Clay body</label>
          <input id={`${id}-clay`} value={clayBody} maxLength={80} onChange={(e) => setClayBody(e.target.value)} />
        </div>
      </div>
      <fieldset className="field">
        <legend>Size ({unit})</legend>
        <div className="row">
          <NumberInput label={`Length (${unit})`} value={length} onChange={setLength} />
          <NumberInput label={`Width (${unit})`} value={width} onChange={setWidth} />
          <NumberInput label={`Height (${unit})`} value={height} onChange={setHeight} />
          <NumberInput label={`Weight (${metric ? 'kg' : 'lb'})`} value={weight} onChange={setWeight} />
        </div>
      </fieldset>
      {quote.isSuccess && (
        <p aria-live="polite">
          Fee: <strong>{formatMoney(quote.data.amount.amount, quote.data.amount.currency)}</strong>{' '}
          <span className="badge">({quote.data.breakdown})</span>
        </p>
      )}
      {quote.isError && <ErrorMessage error={quote.error} />}
      {intake.isError && <ErrorMessage error={intake.error} />}
      {intake.isSuccess && <p aria-live="polite">Piece {intake.data.number} is in.</p>}
      <div className="row">
        <button type="button" onClick={() => quote.mutate({ path: { studioId: studio.id }, body: size })}>
          Work out the fee
        </button>
        <button type="submit" className="primary" disabled={intake.isPending}>
          {intake.isPending ? 'Saving…' : 'Drop off'}
        </button>
      </div>
    </form>
  );
}

function NumberInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        inputMode="decimal"
        pattern="\d{1,9}(\.\d{1,4})?"
        value={value}
        onChange={(e) => onChange(e.target.value.trim())}
      />
    </div>
  );
}
