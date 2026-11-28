import { getTodayOptions } from '@studiomanager/api-client';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';

import { ErrorMessage } from '../../../components/ErrorMessage';
import { HelpButton } from '../../../components/HelpCenter';
import { Icon, type IconName } from '../../../components/Icons';
import { dueText, formatDate, formatTime } from '../../../labels';
import { useUiVariant } from '../../../uiVariant';
import { useIdle } from '../../../useIdle';

/** How often the page refreshes while someone is using it. */
const POLL_EVERY_MS = 60_000;
/** How long without a tap, click or key before it stops refreshing. */
const STOP_POLLING_AFTER_MS = 5 * 60_000;

export const Route = createFileRoute('/studios/$studioId/today')({
  component: TodayPage,
});

function count(n: number, one: string, many: string): string {
  return `${String(n)} ${n === 1 ? one : many}`;
}

interface AttentionItem {
  key: string;
  icon: IconName;
  text: string;
  to: string;
  params: Record<string, string>;
  actionLabel: string;
}

/** The handover view: everything whoever is covering the studio needs, on one page. */
function TodayPage() {
  const { studioId } = Route.useParams();
  const { isWorkbench } = useUiVariant();
  // A front-desk tablet left on this page would otherwise poll all day and keep the API awake
  const idle = useIdle(STOP_POLLING_AFTER_MS);
  const today = useQuery({ ...getTodayOptions({ path: { studioId } }), refetchInterval: idle ? false : POLL_EVERY_MS });

  if (today.isPending) {
    return <p>Loading today…</p>;
  }
  if (today.isError) {
    return <ErrorMessage error={today.error} />;
  }
  const t = today.data;

  const attentionItems: AttentionItem[] = [
    ...t.outOfService.map((k) => ({
      key: `kiln-${k.id}`,
      icon: 'flame' as const,
      text: `${k.name} is out of service: ${k.downReason ?? ''}`,
      to: '/studios/$studioId/kilns/$kilnId',
      params: { studioId, kilnId: k.id },
      actionLabel: 'Inspect kiln',
    })),
    ...t.maintenanceDue.map((task) => ({
      key: `maint-${task.id}`,
      icon: 'wrench' as const,
      text: `${task.assetName}: ${task.title} ${dueText(task)}`,
      to: '/studios/$studioId/maintenance',
      params: { studioId },
      actionLabel: 'Maintenance',
    })),
    ...(t.pastHold > 0
      ? [
          {
            key: 'past-hold',
            icon: 'pottery' as const,
            text: `${count(t.pastHold, 'ready piece is', 'ready pieces are')} past their hold`,
            to: '/studios/$studioId/pieces',
            params: { studioId },
            actionLabel: 'Review shelf',
          },
        ]
      : []),
    ...(t.unclaimed > 0
      ? [
          {
            key: 'unclaimed',
            icon: 'pottery' as const,
            text: `${count(t.unclaimed, 'piece is', 'pieces are')} unclaimed`,
            to: '/studios/$studioId/pieces',
            params: { studioId },
            actionLabel: 'Review shelf',
          },
        ]
      : []),
    ...t.lowStock.map((item) => ({
      key: `low-${item.id}`,
      icon: 'package' as const,
      text: `${item.name} is low (${item.onHand} left) and not on order`,
      to: '/studios/$studioId/supplies',
      params: { studioId },
      actionLabel: 'Supplies',
    })),
    ...(t.openPurchaseRequests > 0
      ? [
          {
            key: 'open-pr',
            icon: 'receipt' as const,
            text: `${count(t.openPurchaseRequests, 'purchase request is', 'purchase requests are')} open`,
            to: '/studios/$studioId/supplies',
            params: { studioId },
            actionLabel: 'Orders',
          },
        ]
      : []),
    ...(t.uncoveredShifts.length > 0
      ? [
          {
            key: 'shifts',
            icon: 'clock' as const,
            text: `${count(t.uncoveredShifts.length, 'shift', 'shifts')} in the next week ${t.uncoveredShifts.length === 1 ? 'needs' : 'need'} cover`,
            to: '/studios/$studioId/roster',
            params: { studioId },
            actionLabel: 'Roster',
          },
        ]
      : []),
    ...t.openProblems.map((p) => ({
      key: `prob-${p.id}`,
      icon: 'alert' as const,
      text: `Reported by ${p.reportedByName ?? 'a member'}: ${p.assetName ?? 'something else'}: ${p.description}`,
      to: '/studios/$studioId/maintenance',
      params: { studioId },
      actionLabel: 'Triage',
    })),
  ];

  if (!isWorkbench) {
    return (
      <div className="stack">
        <h1>Today, {formatDate(`${t.date}T12:00:00`)}</h1>
        {idle && <p className="badge">Paused while nobody&apos;s using this page. Tap or move the mouse to pick it up again.</p>}

        {attentionItems.length > 0 && (
          <section className="card stack" aria-label="Needs attention">
            <h2>Needs attention</h2>
            <ul>
              {attentionItems.map((item) => (
                <li key={item.key}>{item.text}</li>
              ))}
            </ul>
          </section>
        )}

        <section className="card stack" aria-label="Kilns">
          <h2>Kilns</h2>
          <ul className="studio-list">
            {t.kilns.map((kiln) => {
              const firing = t.openFirings.find((f) => f.kilnId === kiln.id);
              return (
                <li key={kiln.id}>
                  <Link to="/studios/$studioId/kilns/$kilnId" params={{ studioId, kilnId: kiln.id }}>
                    {kiln.name}
                  </Link>
                  <span className="badge">
                    {!kiln.available
                      ? 'out of service'
                      : firing
                        ? `${firing.status === 'FIRING' ? 'firing' : 'loading'} ${firing.kind.toLowerCase()}, ${count(firing.pieceCount, 'piece', 'pieces')}`
                        : 'empty'}
                  </span>
                </li>
              );
            })}
          </ul>
          <p>
            Waiting: {t.waitingForBisque} for bisque, {t.waitingForGlaze} for glaze. Ready for pickup: {t.readyForPickup}.
          </p>
        </section>

        <section className="card stack" aria-label="On today">
          <h2>On today</h2>
          {t.shifts.length === 0 && t.bookings.length === 0 && <p>Nothing on the calendar or roster today.</p>}
          <ul>
            {t.shifts.map((shift) => (
              <li key={shift.id}>
                {formatTime(shift.startsAt)}–{formatTime(shift.endsAt)} {shift.title}:{' '}
                {shift.accountName ?? <strong className="warning">nobody yet</strong>}
              </li>
            ))}
            {t.bookings.map((booking) => (
              <li key={booking.id}>
                {formatTime(booking.startsAt)}–{formatTime(booking.endsAt)} {booking.resourceName}: {booking.title}
                {booking.accountName && ` (${booking.accountName})`}
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="wb-page-header">
        <div>
          <div className="wb-inline-icon">
            <h1>Today, {formatDate(`${t.date}T12:00:00`)}</h1>
            <HelpButton topic="schedule.today" label="Today's floor" />
          </div>
          <p className="badge">Live studio floor handover — kilns, shelf backlog, and today&apos;s coverage.</p>
        </div>
        {idle && <span className="wb-pill">Paused while idle</span>}
      </div>

      <div className="wb-kpi-grid">
        <Link
          to="/studios/$studioId/pieces"
          params={{ studioId }}
          className="wb-kpi-card card"
          title="Greenware dropped off and waiting to be loaded into a bisque firing"
        >
          <div className="wb-between">
            <span className="badge">Waiting bisque</span>
            <Icon name="pottery" size={18} />
          </div>
          <strong className="wb-kpi-value">{t.waitingForBisque}</strong>
        </Link>
        <Link
          to="/studios/$studioId/pieces"
          params={{ studioId }}
          className="wb-kpi-card card"
          title="Glazed pots waiting to be loaded into a glaze firing"
        >
          <div className="wb-between">
            <span className="badge">Waiting glaze</span>
            <Icon name="droplet" size={18} />
          </div>
          <strong className="wb-kpi-value">{t.waitingForGlaze}</strong>
        </Link>
        <Link
          to="/studios/$studioId/pieces"
          params={{ studioId }}
          className="wb-kpi-card card"
          title="Finished pots sitting on the Ready shelf waiting for makers to collect them"
        >
          <div className="wb-between">
            <span className="badge">Ready for pickup</span>
            <Icon name="check" size={18} />
          </div>
          <strong className="wb-kpi-value">{t.readyForPickup}</strong>
        </Link>
        <Link
          to="/studios/$studioId/kilns"
          params={{ studioId }}
          className="wb-kpi-card card"
          title="Kilns currently being loaded or actively firing"
        >
          <div className="wb-between">
            <span className="badge">Open firings</span>
            <Icon name="flame" size={18} />
          </div>
          <strong className="wb-kpi-value">{t.openFirings.length}</strong>
        </Link>
      </div>

      {attentionItems.length > 0 && (
        <section className="card stack wb-attention-card" aria-label="Needs attention">
          <div className="wb-section-title">
            <Icon name="alert" size={19} />
            <h2>Needs attention ({attentionItems.length})</h2>
          </div>
          <ul className="studio-list">
            {attentionItems.map((item) => (
              <li key={item.key}>
                <span className="wb-inline-icon">
                  <Icon name={item.icon} size={16} />
                  <span>{item.text}</span>
                </span>
                <Link to={item.to as '/studios/$studioId'} params={item.params as { studioId: string }} className="wb-link-pill">
                  {item.actionLabel}
                  <Icon name="arrowRight" size={14} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="wb-grid-2">
        <section className="card stack" aria-label="Kilns">
          <div className="wb-section-title">
            <Icon name="flame" size={19} />
            <h2>Kilns</h2>
          </div>
          <ul className="studio-list">
            {t.kilns.map((kiln) => {
              const firing = t.openFirings.find((f) => f.kilnId === kiln.id);
              const statusText = !kiln.available
                ? 'out of service'
                : firing
                  ? `${firing.status === 'FIRING' ? 'firing' : 'loading'} ${firing.kind.toLowerCase()}, ${count(firing.pieceCount, 'piece', 'pieces')}`
                  : 'empty';
              return (
                <li key={kiln.id}>
                  <Link to="/studios/$studioId/kilns/$kilnId" params={{ studioId, kilnId: kiln.id }} className="wb-inline-icon">
                    <span className={!kiln.available ? 'wb-dot danger' : firing ? 'wb-dot active' : 'wb-dot'} />
                    {kiln.name}
                  </Link>
                  <span className={!kiln.available ? 'wb-pill warning' : 'wb-pill'}>{statusText}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card stack" aria-label="On today">
          <div className="wb-section-title">
            <Icon name="calendar" size={19} />
            <h2>On today</h2>
          </div>
          {t.shifts.length === 0 && t.bookings.length === 0 && <p className="badge">Nothing on the calendar or roster today.</p>}
          <ul className="studio-list">
            {t.shifts.map((shift) => (
              <li key={shift.id}>
                <span className="wb-inline-icon">
                  <Icon name="clock" size={16} />
                  <span>
                    {formatTime(shift.startsAt)}–{formatTime(shift.endsAt)} <strong>{shift.title}</strong>
                  </span>
                </span>
                <span>{shift.accountName ?? <strong className="warning">nobody yet</strong>}</span>
              </li>
            ))}
            {t.bookings.map((booking) => (
              <li key={booking.id}>
                <span className="wb-inline-icon">
                  <Icon name="calendar" size={16} />
                  <span>
                    {formatTime(booking.startsAt)}–{formatTime(booking.endsAt)} {booking.resourceName}: {booking.title}
                  </span>
                </span>
                {booking.accountName && <span className="badge">{booking.accountName}</span>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
