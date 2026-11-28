import {
  type BookingKind,
  cancelBookingMutation,
  createBookingMutation,
  createResourceMutation,
  listAssetsOptions,
  listBookingsOptions,
  listCertificationTypesOptions,
  listResourcesOptions,
  listResourcesQueryKey,
  type ResourceKind,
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
import { formatDate, formatTime } from '../../../labels';
import { useUiVariant } from '../../../uiVariant';

export const Route = createFileRoute('/studios/$studioId/calendar')({
  component: CalendarPage,
});

const staffKinds: BookingKind[] = ['RESERVATION', 'CLASS', 'EVENT', 'RENTAL', 'FIRING', 'MAINTENANCE', 'CLOSURE'];
const kindLabels: Record<BookingKind, string> = {
  RESERVATION: 'Reservation',
  CLASS: 'Class',
  EVENT: 'Event',
  RENTAL: 'Rental',
  FIRING: 'Firing',
  MAINTENANCE: 'Maintenance',
  CLOSURE: 'Closure',
};

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function CalendarPage() {
  const { studioId } = Route.useParams();
  const { isWorkbench } = useUiVariant();
  const { can } = useCan(studioId);
  const staff = can('schedule.manage');
  const [weekOffset, setWeekOffset] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [resourceOpen, setResourceOpen] = useState(false);
  const { from, to } = useMemo(() => {
    const start = startOfDay(new Date());
    start.setDate(start.getDate() + weekOffset * 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return { from: start.toISOString(), to: end.toISOString() };
  }, [weekOffset]);
  const bookings = useQuery(listBookingsOptions({ path: { studioId }, query: { from, to } }));
  const resources = useQuery(listResourcesOptions({ path: { studioId } }));
  const queryClient = useQueryClient();
  const cancel = useMutation({ ...cancelBookingMutation(), onSuccess: () => queryClient.invalidateQueries() });

  if (!isWorkbench) {
    return (
      <div className="stack">
        <h1>Calendar</h1>
        <div className="row">
          <button type="button" onClick={() => setWeekOffset((w) => w - 1)}>
            ← Previous week
          </button>
          <span>
            {formatDate(from)} – {formatDate(new Date(new Date(to).getTime() - 1).toISOString())}
          </span>
          <button type="button" onClick={() => setWeekOffset((w) => w + 1)}>
            Next week →
          </button>
        </div>
        {bookings.isError && <ErrorMessage error={bookings.error} />}
        {bookings.isSuccess && bookings.data.items.length === 0 && <p>Nothing booked this week.</p>}
        <CappedNote list={bookings.data} order="first" noun="bookings" findTheRest="The rest of the week isn't listed." />
        <ul className="studio-list">
          {bookings.data?.items.map((b) => (
            <li key={b.id}>
              <span>
                {formatDate(b.startsAt)} {formatTime(b.startsAt)}–{formatTime(b.endsAt)} · <strong>{b.resourceName}</strong>{' '}
                · {b.title}
                {b.accountName && ` (${b.accountName})`}
              </span>
              {(staff || b.mine) && (
                <button type="button" onClick={() => cancel.mutate({ path: { studioId, bookingId: b.id } })}>
                  Cancel
                </button>
              )}
            </li>
          ))}
        </ul>
        {cancel.isError && <ErrorMessage error={cancel.error} />}
        {resources.isSuccess && resources.data.length > 0 && <BookingForm studioId={studioId} staff={staff} />}
        {staff && <ResourceForm studioId={studioId} />}
      </div>
    );
  }

  const hasResources = (resources.data?.length ?? 0) > 0;

  return (
    <div className="stack">
      <div className="wb-page-header">
        <div>
          <div className="wb-inline-icon">
            <h1>Calendar</h1>
            <HelpButton topic="schedule.calendar" label="Booking wheels, rooms & classes" />
          </div>
          <p className="badge">Reserve open wheel or glaze-room spots, classes, and studio equipment.</p>
        </div>
        <div className="row">
          {staff && (
            <button
              type="button"
              className="wb-btn-icon"
              title="Add a wheel room, kiln, spray booth, or studio space members can reserve"
              onClick={() => setResourceOpen(true)}
            >
              <Icon name="plus" size={16} />
              Add bookable space
            </button>
          )}
          {hasResources && (
            <button
              type="button"
              className="primary wb-btn-icon"
              title="Book a time slot on any available studio resource"
              onClick={() => setBookingOpen(true)}
            >
              <Icon name="calendar" size={16} />
              {staff ? 'Book space' : 'Reserve time'}
            </button>
          )}
        </div>
      </div>

      <div className="wb-toolbar card wb-between">
        <button type="button" onClick={() => setWeekOffset((w) => w - 1)}>
          ← Previous week
        </button>
        <div className="wb-inline-icon">
          <strong>
            {formatDate(from)} – {formatDate(new Date(new Date(to).getTime() - 1).toISOString())}
          </strong>
          {weekOffset !== 0 && (
            <button type="button" className="wb-filter-pill" onClick={() => setWeekOffset(0)}>
              This week
            </button>
          )}
        </div>
        <button type="button" onClick={() => setWeekOffset((w) => w + 1)}>
          Next week →
        </button>
      </div>

      {bookings.isError && <ErrorMessage error={bookings.error} />}
      <CappedNote list={bookings.data} order="first" noun="bookings" findTheRest="The rest of the week isn't listed." />

      {bookings.isSuccess && bookings.data.items.length === 0 ? (
        <div className="card wb-empty">
          <Icon name="calendar" size={28} />
          <p>
            {hasResources
              ? 'Nothing booked this week yet.'
              : staff
                ? 'No bookable spaces yet — click "Add bookable space" above to set up wheels or rooms.'
                : 'Nothing booked this week.'}
          </p>
        </div>
      ) : (
        <div className="stack">
          {bookings.data?.items.map((b) => (
            <div key={b.id} className="card wb-between">
              <div className="stack-xs">
                <div className="wb-inline-icon">
                  <span className="wb-pill">{b.resourceName}</span>
                  <strong>{b.title}</strong>
                  {b.accountName && <span className="badge">({b.accountName})</span>}
                </div>
                <span className="badge">
                  {formatDate(b.startsAt)} · {formatTime(b.startsAt)}–{formatTime(b.endsAt)}
                </span>
              </div>
              {(staff || b.mine) && (
                <button type="button" onClick={() => cancel.mutate({ path: { studioId, bookingId: b.id } })}>
                  Cancel
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {cancel.isError && <ErrorMessage error={cancel.error} />}

      <WorkbenchModal
        open={bookingOpen}
        title={staff ? 'Book studio space' : 'Reserve studio time'}
        subtitle="Select what you want to reserve and your start/end time."
        onClose={() => setBookingOpen(false)}
      >
        <BookingForm studioId={studioId} staff={staff} onBooked={() => setBookingOpen(false)} />
      </WorkbenchModal>

      {staff && (
        <WorkbenchModal
          open={resourceOpen}
          title="Add something bookable"
          subtitle="Link to Maintenance if bookings should pause automatically during repairs."
          onClose={() => setResourceOpen(false)}
        >
          <ResourceForm studioId={studioId} onAdded={() => setResourceOpen(false)} />
        </WorkbenchModal>
      )}
    </div>
  );
}

function BookingForm({
  studioId,
  staff,
  onBooked,
}: {
  studioId: string;
  staff: boolean;
  onBooked?: () => void;
}) {
  const id = useId();
  const queryClient = useQueryClient();
  const resources = useQuery(listResourcesOptions({ path: { studioId } }));
  const [resourceId, setResourceId] = useState('');
  const [kind, setKind] = useState<BookingKind>('RESERVATION');
  const [title, setTitle] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const book = useMutation({
    ...createBookingMutation(),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      onBooked?.();
    },
  });
  const chosen = resourceId || resources.data?.[0]?.id || '';
  const resource = resources.data?.find((r) => r.id === chosen);

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    book.mutate({
      path: { studioId },
      body: {
        resourceId: chosen,
        kind,
        startsAt: new Date(start).toISOString(),
        endsAt: new Date(end).toISOString(),
        ...(title.trim() ? { title: title.trim() } : {}),
      },
    });
  }

  return (
    <form className="card stack" onSubmit={submit} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{staff ? 'Book' : 'Reserve time'}</h2>
      <div className="row">
        <div className="field">
          <label htmlFor={`${id}-resource`}>What</label>
          <select id={`${id}-resource`} value={chosen} onChange={(e) => setResourceId(e.target.value)}>
            {resources.data?.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
                {r.downReason && ' (out of service)'}
              </option>
            ))}
          </select>
        </div>
        {staff && (
          <div className="field">
            <label htmlFor={`${id}-kind`}>Kind</label>
            <select id={`${id}-kind`} value={kind} onChange={(e) => setKind(e.target.value as BookingKind)}>
              {staffKinds.map((k) => (
                <option key={k} value={k}>
                  {kindLabels[k]}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      {resource?.requiredCertificationName && (
        <p className="badge">Needs the “{resource.requiredCertificationName}” certification.</p>
      )}
      {resource?.downReason && (
        <p className="warning">
          {resource.name} is out of service: {resource.downReason}.{' '}
          {staff ? 'Only maintenance or a closure can be booked until it’s back.' : 'It can’t be reserved until it’s back.'}
        </p>
      )}
      <div className="row">
        <div className="field">
          <label htmlFor={`${id}-start`}>From</label>
          <input id={`${id}-start`} type="datetime-local" required value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-end`}>Until</label>
          <input id={`${id}-end`} type="datetime-local" required value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
      </div>
      {staff && (
        <div className="field">
          <label htmlFor={`${id}-name`}>Title (optional)</label>
          <input id={`${id}-name`} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
      )}
      {book.isError && <ErrorMessage error={book.error} />}
      {book.isSuccess && <p aria-live="polite">Booked.</p>}
      <div>
        <button type="submit" className="primary" disabled={book.isPending}>
          Book it
        </button>
      </div>
    </form>
  );
}

const resourceKinds: ResourceKind[] = ['WHEEL_ROOM', 'KILN', 'GLAZE_ROOM', 'STUDIO', 'EQUIPMENT', 'OTHER'];
const resourceKindLabels: Record<ResourceKind, string> = {
  WHEEL_ROOM: 'Wheel room',
  KILN: 'Kiln',
  GLAZE_ROOM: 'Glaze room',
  STUDIO: 'Whole studio',
  EQUIPMENT: 'Equipment',
  OTHER: 'Other',
};

function ResourceForm({ studioId, onAdded }: { studioId: string; onAdded?: () => void }) {
  const id = useId();
  const queryClient = useQueryClient();
  const types = useQuery(listCertificationTypesOptions({ path: { studioId } }));
  const assets = useQuery(listAssetsOptions({ path: { studioId } }));
  const [name, setName] = useState('');
  const [kind, setKind] = useState<ResourceKind>('WHEEL_ROOM');
  const [capacity, setCapacity] = useState('1');
  const [certification, setCertification] = useState('');
  const [assetId, setAssetId] = useState('');
  const create = useMutation({
    ...createResourceMutation(),
    onSuccess: async () => {
      setName('');
      await queryClient.invalidateQueries({ queryKey: listResourcesQueryKey({ path: { studioId } }) });
      onAdded?.();
    },
  });

  return (
    <form
      className="card stack"
      aria-labelledby={`${id}-title`}
      onSubmit={(event) => {
        event.preventDefault();
        create.mutate({
          path: { studioId },
          body: {
            name: name.trim(),
            kind,
            capacity: Number(capacity),
            ...(certification ? { requiredCertification: certification } : {}),
            ...(assetId ? { assetId } : {}),
          },
        });
      }}
    >
      <h2 id={`${id}-title`}>Add something bookable</h2>
      <div className="row">
        <div className="field">
          <label htmlFor={`${id}-name`}>Name</label>
          <input id={`${id}-name`} required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-kind`}>Kind</label>
          <select id={`${id}-kind`} value={kind} onChange={(e) => setKind(e.target.value as ResourceKind)}>
            {resourceKinds.map((k) => (
              <option key={k} value={k}>
                {resourceKindLabels[k]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor={`${id}-capacity`}>Places</label>
          <input id={`${id}-capacity`} type="number" min={1} max={200} value={capacity} onChange={(e) => setCapacity(e.target.value)} />
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${id}-cert`}>Needs certification</label>
        <select id={`${id}-cert`} value={certification} onChange={(e) => setCertification(e.target.value)}>
          <option value="">None</option>
          {types.data?.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${id}-asset`}>On the maintenance list as</label>
        <select id={`${id}-asset`} value={assetId} onChange={(e) => setAssetId(e.target.value)}>
          <option value="">Not on it</option>
          {assets.data?.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <span className="badge">While it’s out of service there, it can’t be booked here, except for its repair.</span>
      </div>
      {create.isError && <ErrorMessage error={create.error} />}
      <div>
        <button type="submit" className="primary" disabled={create.isPending}>
          Add
        </button>
      </div>
    </form>
  );
}
