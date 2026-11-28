import {
  assignShiftMutation,
  createShiftsMutation,
  type Duty,
  getHoursOptions,
  getMeOptions,
  listMembersOptions,
  listShiftsOptions,
  markShiftWorkedMutation,
  offerShiftMutation,
  type Shift,
  useCan,
} from '@studiomanager/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { type SubmitEvent, useId, useMemo, useState } from 'react';

import { CappedNote } from '../../../components/CappedNote';
import { ErrorMessage } from '../../../components/ErrorMessage';
import { HelpButton } from '../../../components/HelpCenter';
import { Icon } from '../../../components/Icons';
import { WorkbenchModal } from '../../../components/WorkbenchModal';
import { dutyLabel, formatDate, formatTime } from '../../../labels';
import { useUiVariant } from '../../../uiVariant';

export const Route = createFileRoute('/studios/$studioId/roster')({
  component: RosterPage,
});

const duties: Duty[] = ['MONITOR', 'WORK_EXCHANGE', 'TECHNICIAN', 'VOLUNTEER_OFFICER', 'INSTRUCTOR'];

function hours(minutes: number): string {
  const sign = minutes < 0 ? '−' : '';
  const abs = Math.abs(minutes);
  return `${sign}${String(Math.floor(abs / 60))} h ${String(abs % 60).padStart(2, '0')} min`;
}

type ShiftFilter = 'all' | 'open' | 'mine';

function RosterPage() {
  const { studioId } = Route.useParams();
  const { isWorkbench } = useUiVariant();
  const { can } = useCan(studioId);
  const me = useQuery(getMeOptions());
  const staff = can('schedule.manage');
  const [filter, setFilter] = useState<ShiftFilter>('all');
  const [addingShift, setAddingShift] = useState(false);
  const { from, to, now } = useMemo(() => {
    const opened = new Date();
    const start = new Date(opened);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 28);
    return { from: start.toISOString(), to: end.toISOString(), now: opened.getTime() };
  }, []);
  const shifts = useQuery(listShiftsOptions({ path: { studioId }, query: { from, to } }));
  const myId = me.data?.account.id;

  if (!isWorkbench) {
    return (
      <div className="stack">
        <h1>Roster</h1>
        {myId && <MyHours studioId={studioId} accountId={myId} />}
        {shifts.isError && <ErrorMessage error={shifts.error} />}
        {shifts.isSuccess && shifts.data.items.length === 0 && <p>No shifts in the next four weeks.</p>}
        <CappedNote list={shifts.data} order="first" noun="shifts" findTheRest="The rest of the four weeks isn't listed." />
        <ul className="studio-list">
          {shifts.data?.items.map((shift) => (
            <ShiftRow key={shift.id} studioId={studioId} shift={shift} staff={staff} myId={myId} now={now} />
          ))}
        </ul>
        {staff && <ShiftForm studioId={studioId} />}
      </div>
    );
  }

  const allShifts = shifts.data?.items ?? [];
  const filteredShifts = allShifts.filter((s) => {
    if (filter === 'open') return s.open || s.offered;
    if (filter === 'mine') return myId !== undefined && s.accountId === myId;
    return true;
  });

  return (
    <div className="stack">
      <div className="wb-page-header">
        <div>
          <div className="wb-inline-icon">
            <h1>Roster</h1>
            <HelpButton topic="schedule.roster" label="Monitor shifts, cover & hours" />
          </div>
          <p className="badge">Next 4 weeks of monitor, work-exchange, and technician shifts.</p>
        </div>
        {staff && (
          <button
            type="button"
            className="primary wb-btn-icon"
            title="Schedule a repeating weekly shift for monitors or volunteers"
            onClick={() => setAddingShift(true)}
          >
            <Icon name="plus" size={16} />
            Add weekly shift
          </button>
        )}
      </div>

      {myId && <MyHours studioId={studioId} accountId={myId} />}

      <div className="wb-toolbar card wb-stage-pills" role="group" aria-label="Filter shifts">
        <button
          type="button"
          className={filter === 'all' ? 'wb-filter-pill active' : 'wb-filter-pill'}
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
        >
          All shifts ({allShifts.length})
        </button>
        <button
          type="button"
          className={filter === 'open' ? 'wb-filter-pill active' : 'wb-filter-pill'}
          aria-pressed={filter === 'open'}
          title="Shifts nobody has claimed yet or where someone asked for cover"
          onClick={() => setFilter('open')}
        >
          Open or needs cover ({allShifts.filter((s) => s.open || s.offered).length})
        </button>
        <button
          type="button"
          className={filter === 'mine' ? 'wb-filter-pill active' : 'wb-filter-pill'}
          aria-pressed={filter === 'mine'}
          onClick={() => setFilter('mine')}
        >
          My shifts
        </button>
      </div>

      {shifts.isError && <ErrorMessage error={shifts.error} />}
      <CappedNote list={shifts.data} order="first" noun="shifts" findTheRest="The rest of the four weeks isn't listed." />
      {shifts.isSuccess && filteredShifts.length === 0 ? (
        <div className="card wb-empty">
          <Icon name="clock" size={28} />
          <p>{allShifts.length === 0 ? 'No shifts in the next four weeks.' : 'No shifts match this filter.'}</p>
        </div>
      ) : (
        <div className="card">
          <ul className="studio-list">
            {filteredShifts.map((shift) => (
              <ShiftRow key={shift.id} studioId={studioId} shift={shift} staff={staff} myId={myId} now={now} />
            ))}
          </ul>
        </div>
      )}

      {staff && (
        <WorkbenchModal
          open={addingShift}
          title="Add a weekly shift"
          subtitle="Creates repeating weekly slots that qualified members can claim."
          onClose={() => setAddingShift(false)}
        >
          <ShiftForm studioId={studioId} onAdded={() => setAddingShift(false)} />
        </WorkbenchModal>
      )}
    </div>
  );
}

function ShiftRow({
  studioId,
  shift,
  staff,
  myId,
  now,
}: {
  studioId: string;
  shift: Shift;
  staff: boolean;
  myId?: string;
  /** When the page opened, in milliseconds */
  now: number;
}) {
  const queryClient = useQueryClient();
  const members = useQuery({ ...listMembersOptions({ path: { studioId } }), enabled: staff });
  const onSuccess = () => queryClient.invalidateQueries();
  const assign = useMutation({ ...assignShiftMutation(), onSuccess });
  const worked = useMutation({ ...markShiftWorkedMutation(), onSuccess });
  const offer = useMutation({ ...offerShiftMutation(), onSuccess });
  const error = assign.error ?? worked.error ?? offer.error;
  const mine = myId !== undefined && shift.accountId === myId;
  const upcoming = !shift.workedAt && new Date(shift.endsAt).getTime() > now;

  return (
    <li>
      <div>
        <strong>{shift.title}</strong> · {formatDate(shift.startsAt)} {formatTime(shift.startsAt)}–{formatTime(shift.endsAt)}
        {shift.duty && <span className="badge"> · {dutyLabel(shift.duty)}</span>}
        <div>
          {shift.accountName ?? (shift.open ? <span className="warning">Open</span> : 'Taken')}
          {shift.offered && <span className="warning"> · needs cover</span>}
          {shift.workedAt && <span className="badge"> · worked, hours credited</span>}
        </div>
        {error && <ErrorMessage error={error} />}
      </div>
      <div className="row">
        {shift.open && myId && (
          <button
            type="button"
            onClick={() => assign.mutate({ path: { studioId, shiftId: shift.id }, body: { accountId: myId, expectedVersion: shift.version } })}
          >
            Take it
          </button>
        )}
        {shift.offered && !mine && myId && upcoming && (
          <button
            type="button"
            onClick={() => assign.mutate({ path: { studioId, shiftId: shift.id }, body: { accountId: myId, expectedVersion: shift.version } })}
          >
            Cover it
          </button>
        )}
        {mine && upcoming && (
          <button
            type="button"
            onClick={() =>
              offer.mutate({ path: { studioId, shiftId: shift.id }, body: { offered: !shift.offered, expectedVersion: shift.version } })
            }
          >
            {shift.offered ? 'I can do it after all' : 'Ask for cover'}
          </button>
        )}
        {staff && !shift.workedAt && (
          <select
            aria-label={`Assign ${shift.title}`}
            value={shift.accountId ?? ''}
            onChange={(e) =>
              assign.mutate({
                path: { studioId, shiftId: shift.id },
                body: { expectedVersion: shift.version, ...(e.target.value ? { accountId: e.target.value } : {}) },
              })
            }
          >
            <option value="">Nobody</option>
            {members.data?.map((m) => (
              <option key={m.accountId} value={m.accountId}>
                {m.displayName ?? m.accountId}
              </option>
            ))}
          </select>
        )}
        {staff && shift.accountId && !shift.workedAt && (
          <button
            type="button"
            onClick={() => worked.mutate({ path: { studioId, shiftId: shift.id }, body: { expectedVersion: shift.version } })}
          >
            Mark worked
          </button>
        )}
      </div>
    </li>
  );
}

function MyHours({ studioId, accountId }: { studioId: string; accountId: string }) {
  const ledger = useQuery(getHoursOptions({ path: { studioId, accountId } }));
  if (!ledger.isSuccess || ledger.data.entries.length === 0) {
    return null;
  }
  return (
    <section className="card stack" aria-label="My hours">
      <h2>My hours: {hours(ledger.data.totalMinutes)}</h2>
      <ol className="timeline">
        {ledger.data.entries.slice(0, 10).map((entry) => (
          <li key={entry.id}>
            {hours(entry.minutes)} · {entry.note ?? 'Shift'} · {formatDate(entry.creditedAt)}
          </li>
        ))}
      </ol>
    </section>
  );
}

function ShiftForm({ studioId, onAdded }: { studioId: string; onAdded?: () => void }) {
  const id = useId();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('Open studio monitor');
  const [duty, setDuty] = useState<Duty | ''>('MONITOR');
  const [start, setStart] = useState('');
  const [minutes, setMinutes] = useState('180');
  const [weeks, setWeeks] = useState('10');
  const create = useMutation({
    ...createShiftsMutation(),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      onAdded?.();
    },
  });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    create.mutate({
      path: { studioId },
      body: {
        title: title.trim(),
        firstStartsAt: new Date(start).toISOString(),
        minutes: Number(minutes),
        weeks: Number(weeks),
        ...(duty ? { duty } : {}),
      },
    });
  }

  return (
    <form className="card stack" onSubmit={submit} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Add a weekly shift</h2>
      <div className="row">
        <div className="field">
          <label htmlFor={`${id}-name`}>Title</label>
          <input id={`${id}-name`} required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-duty`}>For</label>
          <select id={`${id}-duty`} value={duty} onChange={(e) => setDuty(e.target.value as Duty | '')}>
            <option value="">Anyone</option>
            {duties.map((d) => (
              <option key={d} value={d}>
                {dutyLabel(d)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="row">
        <div className="field">
          <label htmlFor={`${id}-start`}>First one starts</label>
          <input id={`${id}-start`} type="datetime-local" required value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-minutes`}>Minutes</label>
          <input id={`${id}-minutes`} type="number" min={15} max={1440} value={minutes} onChange={(e) => setMinutes(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-weeks`}>Weeks</label>
          <input id={`${id}-weeks`} type="number" min={1} max={26} value={weeks} onChange={(e) => setWeeks(e.target.value)} />
        </div>
      </div>
      {create.isError && <ErrorMessage error={create.error} />}
      {create.isSuccess && <p aria-live="polite">Added {create.data.length} shifts.</p>}
      <div>
        <button type="submit" className="primary" disabled={create.isPending}>
          Add shifts
        </button>
      </div>
    </form>
  );
}
