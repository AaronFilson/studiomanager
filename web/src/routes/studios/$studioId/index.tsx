import {
  getMeOptions,
  getStatementOptions,
  getStudioOptions,
  listMyMaintenanceTasksOptions,
  listMyNotificationsOptions,
  listMyNotificationsQueryKey,
  listReportableAssetsOptions,
  markNotificationReadMutation,
  reportProblemMutation,
  sendNoticeMutation,
  useCan,
} from '@studiomanager/api-client';
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { type SubmitEvent, useEffect, useId, useState } from 'react';

import { ErrorMessage } from '../../../components/ErrorMessage';
import { HelpButton } from '../../../components/HelpCenter';
import { Icon } from '../../../components/Icons';
import { MaintenanceTaskRow } from '../../../components/MaintenanceTaskRow';
import { ProblemReportForm } from '../../../components/ProblemReportForm';
import { triggerOpenWizard, WIZARD_DONE_EVENT } from '../../../components/StudioSetupWizard';
import { WorkbenchModal } from '../../../components/WorkbenchModal';
import { formatDateTime, formatMoney, roleLabel, unitSystemLabel } from '../../../labels';
import { useUiVariant } from '../../../uiVariant';

export const Route = createFileRoute('/studios/$studioId/')({
  component: StudioHome,
});

function StudioHome() {
  const { studioId } = Route.useParams();
  // The layout has already loaded the studio, so this reads the cache
  const { data: studio } = useSuspenseQuery(getStudioOptions({ path: { studioId } }));
  const { can } = useCan(studioId);
  const { isWorkbench, recordAction } = useUiVariant();
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [problemOpen, setProblemOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [wizardDismissed, setWizardDismissed] = useState(() => {
    try {
      return localStorage.getItem(`sm.wizard.done.${studioId}`) === '1';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    function onWizardDone() {
      setWizardDismissed(true);
    }
    window.addEventListener(WIZARD_DONE_EVENT, onWizardDone);
    return () => window.removeEventListener(WIZARD_DONE_EVENT, onWizardDone);
  }, []);
  const countryName = new Intl.DisplayNames(undefined, { type: 'region' }).of(studio.country) ?? studio.country;

  if (!isWorkbench) {
    return (
      <article className="stack">
        <h1>Hello, {studio.name}</h1>
        <Inbox studioId={studioId} />
        <MyTasks studioId={studioId} />
        <ProblemReportForm studioId={studioId} />
        <MyBalance studioId={studioId} currency={studio.currency} />
        {can('notices.send') && <NoticeForm studioId={studioId} onSent={() => recordAction('Sent member notice')} />}
        <dl className="facts">
          <dt>Your role</dt>
          <dd>{roleLabel(studio.myRole)}</dd>
          <dt>Members</dt>
          <dd>{studio.memberCount}</dd>
          <dt>Units</dt>
          <dd>{unitSystemLabel(studio.unitSystem)}</dd>
          <dt>Time zone</dt>
          <dd>{studio.timeZone}</dd>
          <dt>Country</dt>
          <dd>{countryName}</dd>
          <dt>Currency</dt>
          <dd>{studio.currency}</dd>
        </dl>
        <p>
          <Link to="/studios">All your studios</Link>
        </p>
      </article>
    );
  }

  return (
    <article className="stack">
      <div className="wb-page-header">
        <div>
          <div className="wb-inline-icon">
            <h1>Hello, {studio.name}</h1>
            <HelpButton topic="getting-started.tour" label="Studio overview" />
          </div>
          <p className="badge">
            {roleLabel(studio.myRole)} · {String(studio.memberCount)} members · {studio.currency} ·{' '}
            {studio.unitSystem === 'METRIC' ? 'Metric' : 'US customary'} · {studio.timeZone} ({countryName})
          </p>
        </div>
        <button
          type="button"
          className="wb-btn-icon"
          title="Walk through how the studio works and configure fees, kilns, clay & invites"
          onClick={triggerOpenWizard}
        >
          <Icon name="compass" size={16} />
          Setup &amp; Tour Wizard
        </button>
      </div>

      {!wizardDismissed && (
        <section className="card wb-onboarding-card wb-between" aria-label="Studio setup guide">
          <div className="wb-inline-icon">
            <div className="wb-card-icon">
              <Icon name="compass" size={20} />
            </div>
            <div>
              <strong>New to Studio Manager?</strong>
              <p className="badge">
                Take the 2-minute interactive walkthrough to configure firing fees, kilns, house clay, and member
                invites — with plain-English examples at every step.
              </p>
            </div>
          </div>
          <div className="row">
            <button type="button" className="primary wb-btn-icon" onClick={triggerOpenWizard}>
              Start wizard
              <Icon name="arrowRight" size={15} />
            </button>
            <button
              type="button"
              title="Hide this card (you can reopen the wizard anytime from the sidebar)"
              onClick={() => {
                try {
                  localStorage.setItem(`sm.wizard.done.${studioId}`, '1');
                } catch {
                  // Ignore
                }
                setWizardDismissed(true);
              }}
            >
              Dismiss
            </button>
          </div>
        </section>
      )}

      {statusMessage && (
        <p className="wb-banner" aria-live="polite">
          <Icon name="check" size={16} />
          {statusMessage}
        </p>
      )}

      <section aria-label="Quick actions" className="wb-quick-grid">
        <Link
          to="/studios/$studioId/pieces"
          params={{ studioId }}
          hash="intake"
          className="wb-action-tile card"
          title="Log new greenware, preview firing fee & assign a shelf number (Shortcut: N)"
        >
          <div className="wb-card-icon">
            <Icon name="pottery" size={20} />
          </div>
          <div>
            <strong>Drop off a piece</strong>
            <span className="badge">Log greenware &amp; calculate firing fee</span>
          </div>
        </Link>

        {can('today.read') && (
          <Link
            to="/studios/$studioId/today"
            params={{ studioId }}
            className="wb-action-tile card"
            title="See kiln bays, bisque/glaze queues, overdue pieces & today's coverage (Shortcut: G then T)"
          >
            <div className="wb-card-icon">
              <Icon name="sun" size={20} />
            </div>
            <div>
              <strong>Today&apos;s floor</strong>
              <span className="badge">Kilns, due tasks &amp; shift handover</span>
            </div>
          </Link>
        )}

        <Link
          to="/studios/$studioId/glazes"
          params={{ studioId }}
          className="wb-action-tile card"
          title="Check studio bucket glazes, food-safety notes, batch weights & UMF chemistry (Shortcut: G then G)"
        >
          <div className="wb-card-icon">
            <Icon name="droplet" size={20} />
          </div>
          <div>
            <strong>Glaze book</strong>
            <span className="badge">Studio buckets, recipes &amp; UMF</span>
          </div>
        </Link>

        <button
          type="button"
          className="wb-action-tile card wb-tile-btn"
          title="Let staff & technicians know if a wheel, kiln, sink, or tool needs repair"
          onClick={() => setProblemOpen(true)}
        >
          <div className="wb-card-icon">
            <Icon name="wrench" size={20} />
          </div>
          <div>
            <strong>Report a problem</strong>
            <span className="badge">Flag a kiln, wheel, or facility issue</span>
          </div>
        </button>

        {can('notices.send') && (
          <button
            type="button"
            className="wb-action-tile card wb-tile-btn"
            title="Send an announcement to every member's studio inbox"
            onClick={() => setNoticeOpen(true)}
          >
            <div className="wb-card-icon">
              <Icon name="megaphone" size={20} />
            </div>
            <div>
              <strong>Tell every member</strong>
              <span className="badge">Post an announcement to the studio</span>
            </div>
          </button>
        )}
      </section>

      <Inbox studioId={studioId} />
      <MyTasks studioId={studioId} />
      <MyBalance studioId={studioId} currency={studio.currency} />

      <WorkbenchModal
        open={problemOpen}
        title="Report a problem"
        subtitle="Staff and technicians will be notified right away."
        onClose={() => setProblemOpen(false)}
      >
        <ProblemModalForm
          studioId={studioId}
          onReported={() => {
            recordAction('Reported equipment problem');
            setProblemOpen(false);
            setStatusMessage('Thanks, the staff have been told.');
          }}
        />
      </WorkbenchModal>

      {can('notices.send') && (
        <WorkbenchModal
          open={noticeOpen}
          title="Tell every member"
          subtitle="Send an announcement to everyone in the studio."
          onClose={() => setNoticeOpen(false)}
        >
          <NoticeForm
            studioId={studioId}
            plain
            onSent={(sent) => {
              recordAction('Sent member notice');
              setNoticeOpen(false);
              setStatusMessage(`Sent to ${String(sent)} members.`);
            }}
          />
        </WorkbenchModal>
      )}
    </article>
  );
}

function ProblemModalForm({ studioId, onReported }: { studioId: string; onReported: () => void }) {
  const id = useId();
  const queryClient = useQueryClient();
  const [assetId, setAssetId] = useState('');
  const [description, setDescription] = useState('');
  const assets = useQuery(listReportableAssetsOptions({ path: { studioId } }));
  const report = useMutation({
    ...reportProblemMutation(),
    onSuccess: async () => {
      setAssetId('');
      setDescription('');
      await queryClient.invalidateQueries();
      onReported();
    },
  });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    report.mutate({ path: { studioId }, body: { description: description.trim(), ...(assetId ? { assetId } : {}) } });
  }

  return (
    <form className="stack" onSubmit={submit}>
      <div className="field">
        <label htmlFor={`${id}-asset`}>With</label>
        <select id={`${id}-asset`} value={assetId} onChange={(e) => setAssetId(e.target.value)}>
          <option value="">Something else</option>
          {assets.data?.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
              {!a.available && ' (already out of service)'}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${id}-description`}>What&apos;s wrong</label>
        <textarea
          id={`${id}-description`}
          required
          rows={3}
          maxLength={1000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      {report.isError && <ErrorMessage error={report.error} />}
      <div className="row">
        <button type="submit" className="primary" disabled={report.isPending || !description.trim()}>
          Send report
        </button>
      </div>
    </form>
  );
}

function Inbox({ studioId }: { studioId: string }) {
  const queryClient = useQueryClient();
  const notifications = useQuery(listMyNotificationsOptions({ path: { studioId } }));
  const markRead = useMutation({
    ...markNotificationReadMutation(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listMyNotificationsQueryKey({ path: { studioId } }) }),
  });

  if (notifications.isError) {
    return <ErrorMessage error={notifications.error} />;
  }
  // The inbox is the newest 100; only unread ones show here, so older ones past the cap don't matter
  const unread = notifications.data?.items.filter((n) => !n.readAt) ?? [];
  if (unread.length === 0) {
    return null;
  }
  return (
    <section className="card stack" aria-label="Notifications">
      <h2>For you</h2>
      <ul className="studio-list">
        {unread.map((n) => (
          <li key={n.id}>
            <div>
              <strong>{n.title}</strong>
              <div className="pre">{n.body}</div>
              <div className="badge">{formatDateTime(n.createdAt)}</div>
            </div>
            <button type="button" onClick={() => markRead.mutate({ path: { studioId, notificationId: n.id } })}>
              Got it
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Maintenance assigned to this person, by name or through a duty such as monitor. */
function MyTasks({ studioId }: { studioId: string }) {
  const tasks = useQuery(listMyMaintenanceTasksOptions({ path: { studioId } }));
  if (tasks.isError) {
    return <ErrorMessage error={tasks.error} />;
  }
  if (!tasks.data?.length) {
    return null;
  }
  return (
    <section className="card stack" aria-label="Your maintenance tasks">
      <h2>Your maintenance tasks</h2>
      <ul className="studio-list">
        {tasks.data.map((task) => (
          <MaintenanceTaskRow key={task.id} studioId={studioId} task={task} showAsset />
        ))}
      </ul>
    </section>
  );
}

function MyBalance({ studioId, currency }: { studioId: string; currency: string }) {
  const me = useQuery(getMeOptions());
  const accountId = me.data?.account.id;
  const statement = useQuery({
    ...getStatementOptions({ path: { studioId, accountId: accountId ?? '' } }),
    enabled: accountId !== undefined,
  });
  if (!statement.isSuccess) {
    return null;
  }
  const owed = Number(statement.data.owed);
  const prepaid = statement.data.storedValues.filter((sv) => Number(sv.remaining) > 0);
  if (owed === 0 && prepaid.length === 0) {
    return null;
  }
  return (
    <section className="card stack" aria-label="Your account">
      <h2>Your account</h2>
      {owed > 0 && <p>You owe {formatMoney(statement.data.owed, currency)}.</p>}
      {owed < 0 && <p>You have {formatMoney(String(-owed), currency)} in credit.</p>}
      {prepaid.map((sv) => (
        <p key={sv.id}>
          {sv.label ?? sv.kind.replace('_', ' ').toLowerCase()}: {formatMoney(sv.remaining, currency)} left
        </p>
      ))}
    </section>
  );
}

function NoticeForm({
  studioId,
  plain = false,
  onSent,
}: {
  studioId: string;
  plain?: boolean;
  onSent?: (sent: number) => void;
}) {
  const id = useId();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const send = useMutation({
    ...sendNoticeMutation(),
    onSuccess: (data) => {
      setTitle('');
      setBody('');
      onSent?.(data.sent);
    },
  });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    send.mutate({ path: { studioId }, body: { title: title.trim(), body: body.trim() } });
  }

  return (
    <form className={plain ? 'stack' : 'card stack'} onSubmit={submit} aria-labelledby={plain ? undefined : `${id}-title`}>
      {!plain && <h2 id={`${id}-title`}>Tell every member</h2>}
      <div className="field">
        <label htmlFor={`${id}-subject`}>Title</label>
        <input id={`${id}-subject`} required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor={`${id}-body`}>Message</label>
        <textarea id={`${id}-body`} rows={3} maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} />
      </div>
      {send.isError && <ErrorMessage error={send.error} />}
      {send.isSuccess && <p aria-live="polite">Sent to {send.data.sent} members.</p>}
      <div>
        <button type="submit" className="primary" disabled={send.isPending}>
          Send notice
        </button>
      </div>
    </form>
  );
}
