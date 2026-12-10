import {
  createDemoTokenMutation,
  endRateLimitBoostMutation,
  getAdminApiUsageOptions,
  getRateLimitsOptions,
  getRateLimitsQueryKey,
  listAdminStudiosOptions,
  listSettingChangesOptions,
  listSettingChangesQueryKey,
  resetDemoStudioMutation,
  resetNormalRateLimitsMutation,
  scheduleRateLimitBoostMutation,
  setNormalRateLimitsMutation,
  type ApiCallChannel,
  type ChannelRateLimits,
  type DemoToken,
  type RateLimitBoost,
  type RateLimitOverview,
  type RateLimitValues,
  type SettingChange,
} from '@studiomanager/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useId, useState } from 'react';

import { requireSignIn } from '../auth/requireSignIn';
import { ErrorMessage } from '../components/ErrorMessage';
import { Icon } from '../components/Icons';
import { InvoiceReadersAdmin } from '../components/InvoiceReadersAdmin';
import { useUiVariant } from '../uiVariant';

/** Running the service: live rate limits, boosts, and the history of every change (ADR 24). */
export const Route = createFileRoute('/admin')({
  beforeLoad: requireSignIn,
  pendingComponent: () => <p>Taking you to sign in…</p>,
  component: AdminPage,
});

type AdminTab = 'limits' | 'usage' | 'demo' | 'readers' | 'history';

/** The API decides who may do what here; the page shows what it answers, refusals included. */
function AdminPage() {
  const { isWorkbench } = useUiVariant();
  const [tab, setTab] = useState<AdminTab>('limits');

  if (!isWorkbench) {
    return (
      <div className="stack">
        <h1>Admin</h1>
        <Limits />
        <ApiUsage />
        <DemoStudio />
        <InvoiceReadersAdmin />
        <History />
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="wb-page-header">
        <div>
          <h1>Admin</h1>
          <p className="badge">Service-wide rate limits, demo boosts, MCP/token telemetry, invoice readers, and setting history.</p>
        </div>
      </div>

      <div className="wb-tabs" role="tablist" aria-label="Platform admin sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'limits'}
          className={tab === 'limits' ? 'wb-tab active' : 'wb-tab'}
          onClick={() => setTab('limits')}
        >
          <Icon name="sliders" size={16} />
          Limits &amp; boosts
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'usage'}
          className={tab === 'usage' ? 'wb-tab active' : 'wb-tab'}
          onClick={() => setTab('usage')}
        >
          <Icon name="activity" size={16} />
          API &amp; MCP usage
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'demo'}
          className={tab === 'demo' ? 'wb-tab active' : 'wb-tab'}
          onClick={() => setTab('demo')}
        >
          <Icon name="pottery" size={16} />
          Demo studio
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'readers'}
          className={tab === 'readers' ? 'wb-tab active' : 'wb-tab'}
          onClick={() => setTab('readers')}
        >
          <Icon name="receipt" size={16} />
          Invoice readers
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'history'}
          className={tab === 'history' ? 'wb-tab active' : 'wb-tab'}
          onClick={() => setTab('history')}
        >
          <Icon name="clock" size={16} />
          History
        </button>
      </div>

      {tab === 'limits' && <Limits />}
      {tab === 'usage' && <ApiUsage />}
      {tab === 'demo' && <DemoStudio />}
      {tab === 'readers' && <InvoiceReadersAdmin />}
      {tab === 'history' && <History />}
    </div>
  );
}

function channelLabel(channel: ApiCallChannel): string {
  return channel === 'MCP' ? 'MCP' : 'API token';
}

function ApiUsage() {
  const id = useId();
  const usage = useQuery(getAdminApiUsageOptions());
  return (
    <section className="card stack" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>API &amp; MCP usage</h2>
      <p>Calls and rate-limit refusals over the last hour and last 24 hours, by studio and by personal token.</p>
      {usage.isPending && <p>Loading usage…</p>}
      {usage.isError && <ErrorMessage error={usage.error} />}
      {usage.data && usage.data.studios.length === 0 && usage.data.tokens.length === 0 && (
        <p>No MCP or API token calls in the last 24 hours.</p>
      )}
      {usage.data && usage.data.studios.length > 0 && (
        <table>
          <caption>By studio and channel</caption>
          <thead>
            <tr>
              <th scope="col">Studio</th>
              <th scope="col">Channel</th>
              <th scope="col">Calls (1h / 24h)</th>
              <th scope="col">Refusals (1h / 24h)</th>
              <th scope="col">Errors (1h / 24h)</th>
            </tr>
          </thead>
          <tbody>
            {usage.data.studios.map((row) => (
              <tr key={`${row.studioId}-${row.channel}`}>
                <td>{row.studioName}</td>
                <td>{channelLabel(row.channel)}</td>
                <td>
                  {row.callsLastHour} / {row.callsLastDay}
                </td>
                <td>
                  {row.refusalsLastHour} / {row.refusalsLastDay}
                </td>
                <td>
                  {row.errorsLastHour} / {row.errorsLastDay}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {usage.data && usage.data.tokens.length > 0 && (
        <table>
          <caption>By personal API token</caption>
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col">Studio</th>
              <th scope="col">Calls (1h / 24h)</th>
              <th scope="col">Refusals (1h / 24h)</th>
              <th scope="col">Active hours (24h)</th>
            </tr>
          </thead>
          <tbody>
            {usage.data.tokens.map((row) => (
              <tr key={row.tokenId}>
                <td>{row.tokenName}</td>
                <td>{row.studioName}</td>
                <td>
                  {row.callsLastHour} / {row.callsLastDay}
                </td>
                <td>
                  {row.refusalsLastHour} / {row.refusalsLastDay}
                </td>
                <td>{row.activeHoursLastDay}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function useRefreshAdmin() {
  const queryClient = useQueryClient();
  return (overview: RateLimitOverview) => {
    queryClient.setQueryData(getRateLimitsQueryKey(), overview);
    void queryClient.invalidateQueries({ queryKey: listSettingChangesQueryKey() });
  };
}

function Limits() {
  const id = useId();
  const limits = useQuery(getRateLimitsOptions());
  return (
    <section className="card stack" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Limits</h2>
      {limits.isPending && <p>Loading the limits…</p>}
      {limits.isError && <ErrorMessage error={limits.error} />}
      {limits.data && (
        <>
          <p role="status">{describeLimits(limits.data)}</p>
          <NormalLimits key={JSON.stringify(limits.data.normal)} overview={limits.data} />
          <Boost overview={limits.data} />
        </>
      )}
    </section>
  );
}

const channels: { key: keyof ChannelRateLimits; label: string }[] = [
  { key: 'mcp', label: 'MCP tool calls' },
  { key: 'token', label: 'API token calls' },
];

const fields: { key: keyof RateLimitValues; label: string }[] = [
  { key: 'burst', label: 'Burst' },
  { key: 'refillTokens', label: 'Refill (calls)' },
  { key: 'refillPeriodSeconds', label: 'Refill every (seconds)' },
  { key: 'dailyCap', label: 'Daily cap' },
];

function NormalLimits({ overview }: { overview: RateLimitOverview }) {
  const id = useId();
  const refresh = useRefreshAdmin();
  const [values, setValues] = useState<ChannelRateLimits>(overview.normal);
  const save = useMutation({
    ...setNormalRateLimitsMutation(),
    onSuccess: (after) => {
      setValues(after.normal);
      refresh(after);
    },
  });
  const reset = useMutation({
    ...resetNormalRateLimitsMutation(),
    onSuccess: (after) => {
      setValues(after.normal);
      refresh(after);
    },
  });

  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate({ body: values });
      }}
    >
      <h3>Normal limits</h3>
      <p>{overview.override ? 'Changed here, overriding the configured defaults.' : 'The configured defaults.'}</p>
      <table>
        <caption>Limits per person, per studio</caption>
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">Channel</span>
            </th>
            {fields.map((field) => (
              <th key={field.key} scope="col">
                {field.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {channels.map((channel) => (
            <tr key={channel.key}>
              <th scope="row">{channel.label}</th>
              {fields.map((field) => (
                <td key={field.key}>
                  <input
                    type="number"
                    min={1}
                    required
                    aria-label={`${channel.label}: ${field.label}`}
                    id={`${id}-${channel.key}-${field.key}`}
                    value={values[channel.key][field.key]}
                    onChange={(e) =>
                      setValues({
                        ...values,
                        [channel.key]: { ...values[channel.key], [field.key]: Number(e.target.value) },
                      })
                    }
                  />
                  <div className="badge">default {overview.defaults[channel.key][field.key]}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {save.isError && <ErrorMessage error={save.error} />}
      {reset.isError && <ErrorMessage error={reset.error} />}
      <div>
        <button type="submit" className="primary" disabled={save.isPending}>
          Save limits
        </button>{' '}
        {overview.override && (
          <button type="button" disabled={reset.isPending} onClick={() => reset.mutate({})}>
            Back to defaults
          </button>
        )}
      </div>
    </form>
  );
}

const presets = [
  { label: 'Demo: 30 minutes unlimited, then ease down over an hour', unlimited: 30, easing: 60 },
  { label: '15 minutes unlimited, no easing', unlimited: 15, easing: 0 },
];

function Boost({ overview }: { overview: RateLimitOverview }) {
  const id = useId();
  const refresh = useRefreshAdmin();
  const [unlimited, setUnlimited] = useState('30');
  const [easing, setEasing] = useState('60');
  const [startsAt, setStartsAt] = useState('');
  const [startsAtError, setStartsAtError] = useState<string>();
  const [studioId, setStudioId] = useState('');
  const studios = useQuery(listAdminStudiosOptions());
  const schedule = useMutation({ ...scheduleRateLimitBoostMutation(), onSuccess: refresh });
  const end = useMutation({ ...endRateLimitBoostMutation(), onSuccess: refresh });

  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        let startsAtIso: string | undefined;
        if (startsAt) {
          const parsed = new Date(startsAt);
          if (Number.isNaN(parsed.getTime())) {
            setStartsAtError('Enter a valid start date and time.');
            return;
          }
          startsAtIso = parsed.toISOString();
        }
        setStartsAtError(undefined);
        schedule.mutate({
          body: {
            unlimitedMinutes: Number(unlimited),
            easingMinutes: Number(easing),
            startsAt: startsAtIso,
            studioId: studioId || undefined,
          },
        });
      }}
    >
      <h3>Boost</h3>
      <p>
        Lifts the limits for a while: none at first, then 8×, 4× and 2× the normal limits, then normal. A boost lasts at
        most 4 hours, so it always ends on its own.
      </p>
      {overview.boost && (
        <div>
          <button type="button" className="danger" disabled={end.isPending} onClick={() => end.mutate({})}>
            End now
          </button>
        </div>
      )}
      {end.isError && <ErrorMessage error={end.error} />}
      <div>
        {presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => {
              setUnlimited(String(preset.unlimited));
              setEasing(String(preset.easing));
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <div className="field">
        <label htmlFor={`${id}-unlimited`}>Unlimited for (minutes)</label>
        <input
          id={`${id}-unlimited`}
          type="number"
          min={0}
          max={240}
          required
          value={unlimited}
          onChange={(e) => setUnlimited(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor={`${id}-easing`}>Then ease down over (minutes)</label>
        <input
          id={`${id}-easing`}
          type="number"
          min={0}
          max={240}
          required
          value={easing}
          onChange={(e) => setEasing(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor={`${id}-starts`}>Starts (leave empty for now)</label>
        <input
          id={`${id}-starts`}
          type="datetime-local"
          value={startsAt}
          onChange={(e) => {
            setStartsAt(e.target.value);
            setStartsAtError(undefined);
          }}
        />
      </div>
      {startsAtError && (
        <p role="alert" className="error">
          {startsAtError}
        </p>
      )}
      <div className="field">
        <label htmlFor={`${id}-studio`}>Which studios</label>
        <select id={`${id}-studio`} value={studioId} onChange={(e) => setStudioId(e.target.value)}>
          <option value="">Every studio</option>
          {studios.data?.map((studio) => (
            <option key={studio.id} value={studio.id}>
              {studio.name}
            </option>
          ))}
        </select>
      </div>
      {studios.isError && <ErrorMessage error={studios.error} />}
      {schedule.isError && <ErrorMessage error={schedule.error} />}
      <div>
        <button type="submit" className="primary" disabled={schedule.isPending}>
          {startsAt ? 'Schedule boost' : 'Start boost'}
        </button>
      </div>
    </form>
  );
}

/** Re-seeding Demo Clay Co., and a token for an assistant during a demo: it reads and proposes. */
function DemoStudio() {
  const id = useId();
  const queryClient = useQueryClient();
  const [token, setToken] = useState<DemoToken | null>(null);
  const reset = useMutation({
    ...resetDemoStudioMutation(),
    onSuccess: () => {
      // The old studio and its tokens are gone; studio lists everywhere need reading again
      setToken(null);
      void queryClient.invalidateQueries();
    },
  });
  const makeToken = useMutation({ ...createDemoTokenMutation(), onSuccess: setToken });

  return (
    <section className="card stack" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Demo studio</h2>
      <p>
        Demo Clay Co. has kilns, pieces at every stage, firings, glazes, maintenance, supplies and a ledger. Resetting
        deletes it and seeds it again, and makes you one of its owners. No other studio is touched.
      </p>
      <div>
        <button
          type="button"
          className="danger"
          disabled={reset.isPending}
          onClick={() => {
            if (window.confirm('Delete Demo Clay Co. and seed it again?')) {
              reset.mutate({});
            }
          }}
        >
          {reset.isPending ? 'Resetting…' : 'Reset the demo studio'}
        </button>{' '}
        <button type="button" disabled={makeToken.isPending} onClick={() => makeToken.mutate({})}>
          Make a demo token
        </button>
      </div>
      {reset.isSuccess && <p role="status">{reset.data.name} is fresh.</p>}
      {reset.isError && <ErrorMessage error={reset.error} />}
      {makeToken.isError && <ErrorMessage error={makeToken.error} />}
      {token && (
        <div className="stack" role="status">
          <p>
            A token for {token.studioName} that reads and proposes (people approve), valid until {new Date(token.expiresAt).toLocaleString()}. Copy it
            now: it won’t be shown again.
          </p>
          <code aria-label="Demo token">{token.secret}</code>
        </div>
      )}
    </section>
  );
}

function History() {
  const id = useId();
  const changes = useQuery(listSettingChangesOptions());
  return (
    <section className="card stack" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>History</h2>
      {changes.isPending && <p>Loading the history…</p>}
      {changes.isError && <ErrorMessage error={changes.error} />}
      {changes.data && changes.data.length === 0 && <p>Nothing has been changed yet.</p>}
      {changes.data && changes.data.length > 0 && (
        <table>
          <caption>Every change, newest first</caption>
          <thead>
            <tr>
              <th scope="col">When</th>
              <th scope="col">Setting</th>
              <th scope="col">Change</th>
              <th scope="col">By</th>
            </tr>
          </thead>
          <tbody>
            {changes.data.map((change) => (
              <tr key={`${change.key}-${String(change.version)}`}>
                <td>{new Date(change.changedAt).toLocaleString()}</td>
                <td>{settingLabel(change.key)}</td>
                <td>{changeText(change)}</td>
                <td>{change.changedByName ?? change.changedById}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function settingLabel(key: string): string {
  switch (key) {
    case 'rate-limit.normal':
      return 'Normal limits';
    case 'rate-limit.boost':
      return 'Boost';
    case 'invoice-readers':
      return 'Invoice readers';
    default:
      return key;
  }
}

function changeText(change: SettingChange): string {
  const before = change.oldValue ? JSON.stringify(change.oldValue) : 'default';
  const after = change.newValue ? JSON.stringify(change.newValue) : 'default';
  return `${before} → ${after}`;
}

function clock(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function minutesBetween(fromIso: string, toIso: string): number {
  return Math.ceil((new Date(toIso).getTime() - new Date(fromIso).getTime()) / 60_000);
}

/** What applies right now, in words: "Unlimited for 23 more minutes, then easing to normal by 15:40". */
function describeLimits(overview: RateLimitOverview): string {
  const boost: RateLimitBoost | undefined = overview.boost;
  if (!boost) {
    return 'Normal limits apply.';
  }
  const where = boost.studioId ? `in ${boost.studioName ?? 'one studio'}` : 'in every studio';
  const now = new Date(overview.now).getTime();
  if (now < new Date(boost.startsAt).getTime()) {
    return `Normal limits apply. A boost ${where} starts at ${new Date(boost.startsAt).toLocaleString()}.`;
  }
  const step = boost.steps.find(
    (candidate) => now >= new Date(candidate.startsAt).getTime() && now < new Date(candidate.endsAt).getTime(),
  );
  if (!step) {
    return 'Normal limits apply.';
  }
  const back = boost.easingMinutes > 0 ? `easing to normal by ${clock(boost.endsAt)}` : `normal at ${clock(boost.endsAt)}`;
  switch (step.kind) {
    case 'UNLIMITED':
      return `Unlimited ${where} for ${String(minutesBetween(overview.now, step.endsAt))} more minutes, then ${back}.`;
    case 'EASING':
      return `Easing ${where}: ${String(step.multiplier ?? 1)}× the normal limits, back to normal by ${clock(boost.endsAt)}.`;
  }
}
