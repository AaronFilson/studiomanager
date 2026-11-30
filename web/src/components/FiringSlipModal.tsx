import type { Piece, PieceSize } from '@studiomanager/api-client';

import { formatDate, formatMoney, lengthUnitLabel, stageLabel, weightUnitLabel } from '../labels';
import { Icon } from './Icons';
import { WorkbenchModal } from './WorkbenchModal';

function compactSize(size: PieceSize): string {
  const parts: string[] = [];
  if (size.dimensions) {
    const { length, width, height, unit } = size.dimensions;
    parts.push(`${length} × ${width} × ${height} ${lengthUnitLabel(unit)}`);
  }
  if (size.weight) {
    parts.push(`${size.weight.value} ${weightUnitLabel(size.weight.unit)}`);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Unmeasured';
}

/**
 * Printable ware-board firing slips & shelf tags for 1 or more pieces.
 * Uses clean black-on-white `@media print` styling so potters or kiln techs can print, cut along
 * dashed lines, and tuck slips into greenware or bisque ware boards.
 */
export function FiringSlipModal({
  open,
  studioName,
  pieces,
  onClose,
}: {
  open: boolean;
  studioName: string;
  pieces: Piece[];
  onClose: () => void;
}) {
  if (!open || pieces.length === 0) return null;

  const heading =
    pieces.length === 1
      ? `Firing slip for piece #${String(pieces[0]?.number ?? '')}`
      : `Firing slips (${String(pieces.length)} pieces)`;

  return (
    <WorkbenchModal
      open={open}
      wide
      title={heading}
      subtitle="Print and tuck inside greenware or place beside pots on the ware board."
      onClose={onClose}
    >
      <div className="wb-between wb-no-print">
        <span className="badge">
          Prints cleanly in black &amp; white without navigation bars. Cut along dashed lines for multiple slips.
        </span>
        <div className="row">
          <button
            type="button"
            className="primary wb-btn-icon"
            onClick={() => {
              window.print();
            }}
          >
            <Icon name="printer" size={16} />
            Print now
          </button>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      <div className="wb-print-slips" aria-label="Printable firing slips">
        {pieces.map((piece) => {
          const latestNote = piece.timeline.at(-1)?.note;
          return (
            <article key={piece.id} className="wb-firing-slip">
              <div className="wb-slip-header">
                <span className="wb-slip-number">#{piece.number}</span>
                <div className="wb-slip-studio">
                  <strong>{studioName}</strong>
                  <span>{stageLabel(piece.stage)}</span>
                </div>
              </div>
              <div className="wb-slip-title">{piece.description ?? 'Untitled piece'}</div>
              <dl className="wb-slip-grid">
                <div>
                  <dt>Maker</dt>
                  <dd>{piece.makerName ?? 'Studio member'}</dd>
                </div>
                <div>
                  <dt>Mark</dt>
                  <dd>{piece.makerMark ?? '—'}</dd>
                </div>
                <div>
                  <dt>Clay</dt>
                  <dd>{piece.clayBody ?? '—'}</dd>
                </div>
                <div>
                  <dt>Size</dt>
                  <dd>{compactSize(piece.size)}</dd>
                </div>
                <div>
                  <dt>Fee</dt>
                  <dd>{formatMoney(piece.fee.amount.amount, piece.fee.amount.currency)}</dd>
                </div>
                <div>
                  <dt>Dropped off</dt>
                  <dd>{formatDate(piece.receivedAt)}</dd>
                </div>
              </dl>
              {latestNote && <div className="wb-slip-note">Shelf / firing note: {latestNote}</div>}
              <div className="wb-slip-writein">Glaze / cone notes: ________________________________</div>
            </article>
          );
        })}
      </div>
    </WorkbenchModal>
  );
}
