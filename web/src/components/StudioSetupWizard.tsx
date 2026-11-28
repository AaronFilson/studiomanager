import {
  createInviteMutation,
  createKilnMutation,
  createSupplyMutation,
  type FeeRounding,
  type FeeRuleType,
  type FeeSchedule,
  type FeeUnit,
  getFeeScheduleOptions,
  getFeeScheduleQueryKey,
  getPiecePolicyOptions,
  getPiecePolicyQueryKey,
  type KilnType,
  listKilnsOptions,
  listKilnsQueryKey,
  listSuppliesOptions,
  saveFeeScheduleMutation,
  savePiecePolicyMutation,
  type Studio,
  useCan,
} from '@studiomanager/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { type SubmitEvent, useEffect, useId, useState } from 'react';

import { formatDateTime, formatMoney } from '../labels';
import { useUiVariant } from '../uiVariant';
import { ErrorMessage } from './ErrorMessage';
import { HelpButton, HintTooltip } from './HelpCenter';
import { Icon, type IconName } from './Icons';

interface WizardStepMeta {
  key: string;
  title: string;
  shortTitle: string;
  icon: IconName;
}

const OWNER_STEPS: WizardStepMeta[] = [
  { key: 'tour', title: 'How your pottery studio flows', shortTitle: '1. Studio Flow', icon: 'compass' },
  { key: 'fees', title: 'Firing fees & pickup hold', shortTitle: '2. Fees & Pickup', icon: 'pottery' },
  { key: 'kilns', title: 'Set up your kilns', shortTitle: '3. Kilns', icon: 'flame' },
  { key: 'clay', title: 'House clay & counter sales', shortTitle: '4. Clay & Supplies', icon: 'package' },
  { key: 'launch', title: 'Invite members & shortcuts', shortTitle: '5. Invite & Launch', icon: 'bolt' },
];

const MEMBER_STEPS: WizardStepMeta[] = [
  { key: 'tour', title: 'Welcome to the studio', shortTitle: '1. How It Works', icon: 'compass' },
  { key: 'member-shelf', title: 'Dropping off & tracking your pots', shortTitle: '2. Your Pots', icon: 'pottery' },
  { key: 'member-studio', title: 'Wheels, shifts & glazes', shortTitle: '3. Studio Life', icon: 'droplet' },
];

export const WIZARD_OPEN_EVENT = 'sm:open-wizard';
export const WIZARD_DONE_EVENT = 'sm:wizard-done';

export function triggerOpenWizard(): void {
  window.dispatchEvent(new CustomEvent(WIZARD_OPEN_EVENT));
}

export function StudioSetupWizard({
  studio,
  open,
  onClose,
}: {
  studio: Studio;
  open: boolean;
  onClose: () => void;
}) {
  const titleId = useId();
  const { can } = useCan(studio.id);
  const { recordAction } = useUiVariant();
  const canConfigure =
    can('studio.settings.edit') || can('kilns.manage') || can('supplies.manage') || can('members.invite');
  const steps = canConfigure ? OWNER_STEPS : MEMBER_STEPS;
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const safeIndex = Math.min(stepIndex, steps.length - 1);
  const currentStep = steps[safeIndex] ?? steps[0];
  if (!currentStep) return null;

  function markCompletedAndClose() {
    try {
      localStorage.setItem(`sm.wizard.done.${studio.id}`, '1');
    } catch {
      // Ignore storage failures
    }
    window.dispatchEvent(new CustomEvent(WIZARD_DONE_EVENT));
    recordAction('Completed studio wizard');
    onClose();
  }

  return (
    <div
      className="wb-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="wb-panel wb-wizard-panel">
        <div className="wb-panel-header">
          <div className="wb-inline-icon">
            <div className="wb-card-icon">
              <Icon name={currentStep.icon} size={20} />
            </div>
            <div>
              <h2 id={titleId}>{currentStep.title}</h2>
              <p className="badge">
                {studio.name} · Step {safeIndex + 1} of {steps.length}
              </p>
            </div>
          </div>
          <div className="wb-inline-icon">
            <HelpButton topic="getting-started.setup" label="Studio setup wizard" />
            <button type="button" className="wb-icon-btn" aria-label="Close wizard" onClick={onClose}>
              <Icon name="close" size={18} />
            </button>
          </div>
        </div>

        <nav aria-label="Wizard steps" className="wb-wizard-stepper">
          {steps.map((step, idx) => (
            <button
              key={step.key}
              type="button"
              className={
                idx === safeIndex
                  ? 'wb-wizard-step active'
                  : idx < safeIndex
                    ? 'wb-wizard-step done'
                    : 'wb-wizard-step'
              }
              aria-current={idx === safeIndex ? 'step' : undefined}
              onClick={() => setStepIndex(idx)}
            >
              <Icon name={idx < safeIndex ? 'check' : step.icon} size={14} />
              <span>{step.shortTitle}</span>
            </button>
          ))}
        </nav>

        <div className="wb-wizard-body stack">
          {currentStep.key === 'tour' && <TourStep studio={studio} canConfigure={canConfigure} />}
          {currentStep.key === 'fees' && <FeesWizardStep studio={studio} />}
          {currentStep.key === 'kilns' && <KilnsWizardStep studioId={studio.id} />}
          {currentStep.key === 'clay' && <ClayWizardStep studio={studio} />}
          {currentStep.key === 'launch' && <LaunchWizardStep studio={studio} onFinish={markCompletedAndClose} />}
          {currentStep.key === 'member-shelf' && <MemberShelfStep studio={studio} onClose={onClose} />}
          {currentStep.key === 'member-studio' && <MemberStudioStep studio={studio} onFinish={markCompletedAndClose} />}
        </div>

        <div className="wb-wizard-footer wb-between">
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          >
            ← Back
          </button>
          <div className="row">
            {safeIndex < steps.length - 1 ? (
              <button
                type="button"
                className="primary wb-btn-icon"
                onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
              >
                Next step
                <Icon name="arrowRight" size={16} />
              </button>
            ) : (
              <button type="button" className="primary wb-btn-icon" onClick={markCompletedAndClose}>
                <Icon name="check" size={16} />
                Finish &amp; start working
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TourStep({ studio, canConfigure }: { studio: Studio; canConfigure: boolean }) {
  return (
    <div className="stack">
      <p>
        {canConfigure
          ? 'No accounting degree or training manual needed — here is how work moves through your studio from wet clay to pickup, and what the next four steps configure for you.'
          : `Welcome to ${studio.name}! Here is how pieces, kilns, glazes, and studio schedules fit together.`}
      </p>

      <div className="wb-flow-cards">
        <div className="card stack-xs">
          <div className="wb-inline-icon">
            <Icon name="pottery" size={18} />
            <strong>1. Drop-off &amp; Quote</strong>
          </div>
          <p className="badge">
            Potters log greenware in {studio.unitSystem === 'METRIC' ? 'cm / kg' : 'inches / lbs'}. Each piece gets a
            unique shelf number (#42) and its firing fee upfront.
          </p>
        </div>
        <div className="card stack-xs">
          <div className="wb-inline-icon">
            <Icon name="flame" size={18} />
            <strong>2. Bisque &amp; Glaze Firings</strong>
          </div>
          <p className="badge">
            Loading and unloading a kiln automatically updates piece stages, notifies makers on ready work, and counts
            firings toward element maintenance.
          </p>
        </div>
        <div className="card stack-xs">
          <div className="wb-inline-icon">
            <Icon name="shoppingBag" size={18} />
            <strong>3. Clay Sales &amp; Ledger</strong>
          </div>
          <p className="badge">
            Bag sales at the counter and firing fees land on one clear member balance — payable by cash, card, or a
            prepaid firing card.
          </p>
        </div>
      </div>
    </div>
  );
}

function FeesWizardStep({ studio }: { studio: Studio }) {
  const { can } = useCan(studio.id);
  const canEdit = can('studio.settings.edit');
  const fees = useQuery({ ...getFeeScheduleOptions({ path: { studioId: studio.id } }), enabled: canEdit });
  const policy = useQuery({ ...getPiecePolicyOptions({ path: { studioId: studio.id } }), enabled: canEdit });

  if (!canEdit) {
    return <p className="badge">Only someone with studio settings permission can change firing fees and hold days.</p>;
  }
  if (fees.isPending || policy.isPending) {
    return <p className="badge">Loading studio fee settings…</p>;
  }

  return (
    <FeesWizardForm
      studio={studio}
      currentFees={fees.data}
      currentHoldDays={policy.data?.holdDays}
    />
  );
}

function FeesWizardForm({
  studio,
  currentFees,
  currentHoldDays,
}: {
  studio: Studio;
  currentFees?: FeeSchedule;
  currentHoldDays?: number;
}) {
  const id = useId();
  const queryClient = useQueryClient();
  const metric = studio.unitSystem === 'METRIC';
  const hasSaved = currentFees !== undefined && currentFees.version > 0;

  const [ruleType, setRuleType] = useState<FeeRuleType>(hasSaved ? currentFees.ruleType : 'PER_VOLUME');
  const [unit, setUnit] = useState<FeeUnit>(
    (hasSaved ? currentFees.unit : undefined) ?? (metric ? 'LITRE' : 'CUBIC_INCH'),
  );
  const [rate, setRate] = useState(hasSaved ? currentFees.rate : metric ? '2.50' : '0.04');
  const [rounding, setRounding] = useState<FeeRounding>(hasSaved ? currentFees.rounding : 'HALF_UNIT');
  const [minimum, setMinimum] = useState(hasSaved ? currentFees.minimum : '3.00');
  const [holdDays, setHoldDays] = useState(String(currentHoldDays ?? 30));
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const saveFees = useMutation({
    ...saveFeeScheduleMutation(),
    onSuccess: (saved) => queryClient.setQueryData(getFeeScheduleQueryKey({ path: { studioId: studio.id } }), saved),
  });
  const saveHold = useMutation({
    ...savePiecePolicyMutation(),
    onSuccess: (saved) => queryClient.setQueryData(getPiecePolicyQueryKey({ path: { studioId: studio.id } }), saved),
  });

  function applyPreset(kind: 'volume' | 'weight' | 'flat') {
    setSavedMsg(null);
    if (kind === 'volume') {
      setRuleType('PER_VOLUME');
      setUnit(metric ? 'LITRE' : 'CUBIC_INCH');
      setRate(metric ? '2.50' : '0.04');
      setRounding('HALF_UNIT');
      setMinimum('3.00');
    } else if (kind === 'weight') {
      setRuleType('PER_WEIGHT');
      setUnit(metric ? 'KILOGRAM' : 'POUND');
      setRate(metric ? '6.50' : '3.00');
      setRounding('HALF_UNIT');
      setMinimum('4.00');
    } else {
      setRuleType('FLAT');
      setRate('5.00');
      setRounding('NONE');
      setMinimum('5.00');
    }
  }

  // Live mug example calculation so non-accountants immediately see what the rate means in real life
  const sampleMugCost = (() => {
    const numRate = Number(rate || '0');
    const numMin = Number(minimum || '0');
    if (!Number.isFinite(numRate)) return '0.00';
    let raw = numRate;
    if (ruleType === 'PER_VOLUME') {
      // 4x4x5 in = 80 in³, or ~1.3 L
      raw = (metric ? 1.3 : 80) * numRate;
    } else if (ruleType === 'PER_WEIGHT') {
      // 1 lb or 0.45 kg mug
      raw = (metric ? 0.5 : 1) * numRate;
    }
    return Math.max(raw, Number.isFinite(numMin) ? numMin : 0).toFixed(2);
  })();

  async function saveBoth(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedMsg(null);
    try {
      await saveFees.mutateAsync({
        path: { studioId: studio.id },
        body: {
          ruleType,
          rate,
          rounding: ruleType === 'FLAT' ? 'NONE' : rounding,
          minimum,
          ...(ruleType !== 'FLAT' ? { unit } : {}),
        },
      });
      await saveHold.mutateAsync({
        path: { studioId: studio.id },
        body: { holdDays: Number(holdDays) },
      });
      setSavedMsg('Saved firing fee rule and pickup hold window.');
    } catch {
      // Errors render via saveFees.error / saveHold.error below
    }
  }

  return (
    <form className="stack" onSubmit={(e) => void saveBoth(e)}>
      {hasSaved && (
        <p className="wb-banner">
          <Icon name="check" size={16} />
          Current studio fee schedule is active (version {currentFees.version}
          {currentHoldDays !== undefined ? ` · ${String(currentHoldDays)}-day pickup hold` : ''}). You can keep it or
          adjust below.
        </p>
      )}

      <div className="stack-xs">
        <strong>Start from a common pottery studio preset:</strong>
        <div className="wb-stage-pills">
          <button
            type="button"
            className={ruleType === 'PER_VOLUME' ? 'wb-filter-pill active' : 'wb-filter-pill'}
            title="Best when large sculptural or wide platters take up lots of kiln shelf space"
            onClick={() => applyPreset('volume')}
          >
            By volume ({metric ? 'per litre' : 'per cubic inch'})
          </button>
          <button
            type="button"
            className={ruleType === 'PER_WEIGHT' ? 'wb-filter-pill active' : 'wb-filter-pill'}
            title="Fastest with a scale right next to the greenware drop-off shelf"
            onClick={() => applyPreset('weight')}
          >
            By weight ({metric ? 'per kg' : 'per lb'})
          </button>
          <button
            type="button"
            className={ruleType === 'FLAT' ? 'wb-filter-pill active' : 'wb-filter-pill'}
            title="Simplest for classes or small community clubs"
            onClick={() => applyPreset('flat')}
          >
            Flat fee per piece
          </button>
        </div>
      </div>

      <div className="row">
        <div className="field">
          <div className="wb-label-row">
            <label htmlFor={`${id}-rate`}>Rate ({studio.currency})</label>
            <HintTooltip
              term="Firing rate"
              explanation="Multiplied by each pot's volume or weight (or charged once for flat-fee studios)."
            />
          </div>
          <input id={`${id}-rate`} required inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value.trim())} />
        </div>
        <div className="field">
          <div className="wb-label-row">
            <label htmlFor={`${id}-min`}>Minimum per piece ({studio.currency})</label>
            <HintTooltip
              term="Minimum fee"
              explanation="Tiny test tiles or pinch pots still cost at least this amount so kiln shelf space is covered."
            />
          </div>
          <input
            id={`${id}-min`}
            required
            inputMode="decimal"
            value={minimum}
            onChange={(e) => setMinimum(e.target.value.trim())}
          />
        </div>
        <div className="field">
          <div className="wb-label-row">
            <label htmlFor={`${id}-hold`}>Pickup hold (days)</label>
            <HintTooltip
              term="Pickup hold"
              explanation="Days a finished pot waits on the Ready shelf before being flagged overdue for shelf clean-out."
            />
          </div>
          <input
            id={`${id}-hold`}
            type="number"
            min={1}
            max={365}
            required
            value={holdDays}
            onChange={(e) => setHoldDays(e.target.value)}
          />
        </div>
      </div>

      <p className="wb-help-callout">
        <strong>Real-world check:</strong> With these numbers, a typical{' '}
        {metric ? '10×10×13 cm (0.5 kg) mug' : '4×4×5 in (1 lb) mug'} costs{' '}
        <strong>{formatMoney(sampleMugCost, studio.currency)}</strong> to fire.
      </p>

      {(saveFees.error ?? saveHold.error) && <ErrorMessage error={saveFees.error ?? saveHold.error} />}
      {savedMsg && (
        <p className="wb-banner" aria-live="polite">
          <Icon name="check" size={16} />
          {savedMsg}
        </p>
      )}

      <div>
        <button type="submit" className="wb-btn-icon" disabled={saveFees.isPending || saveHold.isPending}>
          <Icon name="check" size={16} />
          Save fees &amp; hold policy
        </button>
      </div>
    </form>
  );
}

function KilnsWizardStep({ studioId }: { studioId: string }) {
  const id = useId();
  const { can } = useCan(studioId);
  const queryClient = useQueryClient();
  const canKilns = can('kilns.manage');
  const kilns = useQuery({ ...listKilnsOptions({ path: { studioId } }), enabled: canKilns });

  const [name, setName] = useState('Kiln 1 (Skutt 1027)');
  const [kind, setKind] = useState<KilnType>('ELECTRIC');
  const [cap, setCap] = useState('8');

  const create = useMutation({
    ...createKilnMutation(),
    onSuccess: async () => {
      setName('');
      await queryClient.invalidateQueries({ queryKey: listKilnsQueryKey({ path: { studioId } }) });
    },
  });

  if (!canKilns) {
    return <p className="badge">Ask an owner or kiln technician to add the studio&apos;s kilns.</p>;
  }

  return (
    <div className="stack">
      <p className="badge">
        Add each kiln in your studio. Every completed load automatically advances piece stages and tracks total firings
        so you know when elements or thermocouples are due.
      </p>

      {kilns.data && kilns.data.length > 0 && (
        <div className="wb-stage-pills" aria-label="Configured kilns">
          {kilns.data.map((k) => (
            <span key={k.id} className="wb-pill">
              <Icon name="check" size={14} />
              {k.name} ({k.kind.toLowerCase()})
            </span>
          ))}
        </div>
      )}

      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim()) return;
          create.mutate({
            path: { studioId },
            body: {
              name: name.trim(),
              kind,
              ...(cap ? { maxPiecesPerMember: Number(cap) } : {}),
            },
          });
        }}
      >
        <div className="row">
          <div className="field">
            <label htmlFor={`${id}-name`}>Kiln name</label>
            <input
              id={`${id}-name`}
              required
              maxLength={60}
              placeholder="e.g. Big Skutt, Cone 10 Gas"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor={`${id}-kind`}>Fuel / kind</label>
            <select id={`${id}-kind`} value={kind} onChange={(e) => setKind(e.target.value as KilnType)}>
              <option value="ELECTRIC">Electric</option>
              <option value="GAS">Gas</option>
              <option value="WOOD">Wood</option>
              <option value="RAKU">Raku</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div className="field">
            <div className="wb-label-row">
              <label htmlFor={`${id}-cap`}>Max pieces / member</label>
              <HintTooltip
                term="Per-member load cap"
                explanation="Optional fairness limit so one potter doesn't take every shelf in a shared firing."
              />
            </div>
            <input id={`${id}-cap`} type="number" min={1} max={500} value={cap} onChange={(e) => setCap(e.target.value)} />
          </div>
        </div>
        {create.isError && <ErrorMessage error={create.error} />}
        <div>
          <button type="submit" className="wb-btn-icon" disabled={create.isPending || !name.trim()}>
            <Icon name="plus" size={16} />
            Add kiln
          </button>
        </div>
      </form>
    </div>
  );
}

function ClayWizardStep({ studio }: { studio: Studio }) {
  const id = useId();
  const { can } = useCan(studio.id);
  const queryClient = useQueryClient();
  const canSupplies = can('supplies.manage');
  const metric = studio.unitSystem === 'METRIC';
  const supplies = useQuery({ ...listSuppliesOptions({ path: { studioId: studio.id } }), enabled: canSupplies });

  const [name, setName] = useState('B-Mix Cone 5');
  const [unit, setUnit] = useState(metric ? '10 kg bag' : '25 lb bag');
  const [price, setPrice] = useState('24.00');
  const [par, setPar] = useState('10');

  const create = useMutation({
    ...createSupplyMutation(),
    onSuccess: async () => {
      setName('');
      await queryClient.invalidateQueries();
    },
  });

  if (!canSupplies) {
    return <p className="badge">Staff manage stocked clay bags and counter prices on the Supplies page.</p>;
  }

  return (
    <div className="stack">
      <p className="badge">
        Stock the clay bodies or beginner toolkits you sell to members. Setting a member price makes them selectable in
        the 2-click counter register under Supplies &rarr; Sell to member.
      </p>

      <div className="wb-stage-pills">
        <span className="badge">Quick templates:</span>
        <button
          type="button"
          className="wb-filter-pill"
          onClick={() => {
            setName('B-Mix Cone 5');
            setUnit(metric ? '10 kg bag' : '25 lb bag');
            setPrice('24.00');
          }}
        >
          B-Mix Cone 5
        </button>
        <button
          type="button"
          className="wb-filter-pill"
          onClick={() => {
            setName('Speckled Buff');
            setUnit(metric ? '10 kg bag' : '25 lb bag');
            setPrice('26.00');
          }}
        >
          Speckled Buff
        </button>
        <button
          type="button"
          className="wb-filter-pill"
          onClick={() => {
            setName('Beginner Pottery Tool Kit');
            setUnit('kit');
            setPrice('18.00');
          }}
        >
          Beginner Tool Kit
        </button>
      </div>

      {supplies.data && supplies.data.length > 0 && (
        <div className="wb-stage-pills" aria-label="Stocked supplies">
          {supplies.data.map((item) => (
            <span key={item.id} className="wb-pill">
              <Icon name="check" size={14} />
              {item.name}
            </span>
          ))}
        </div>
      )}

      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim() || !unit.trim()) return;
          create.mutate({
            path: { studioId: studio.id },
            body: {
              name: name.trim(),
              category: name.toLowerCase().includes('kit') ? 'TOOL' : 'CLAY',
              unit: unit.trim(),
              ...(par ? { parLevel: par } : {}),
              ...(price ? { salePrice: price } : {}),
            },
          });
        }}
      >
        <div className="row">
          <div className="field">
            <label htmlFor={`${id}-name`}>Item name</label>
            <input id={`${id}-name`} required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor={`${id}-unit`}>Bag / unit size</label>
            <input id={`${id}-unit`} required maxLength={30} value={unit} onChange={(e) => setUnit(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor={`${id}-price`}>Price to members ({studio.currency})</label>
            <input id={`${id}-price`} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value.trim())} />
          </div>
          <div className="field">
            <div className="wb-label-row">
              <label htmlFor={`${id}-par`}>Warn below</label>
              <HintTooltip
                term="Reorder threshold"
                explanation="Today's Floor warns you when bags on hand drop to or below this number."
              />
            </div>
            <input id={`${id}-par`} inputMode="decimal" value={par} onChange={(e) => setPar(e.target.value.trim())} />
          </div>
        </div>
        {create.isError && <ErrorMessage error={create.error} />}
        <div>
          <button type="submit" className="wb-btn-icon" disabled={create.isPending || !name.trim()}>
            <Icon name="plus" size={16} />
            Add stocked item
          </button>
        </div>
      </form>
    </div>
  );
}

function LaunchWizardStep({ studio, onFinish }: { studio: Studio; onFinish: () => void }) {
  const { can } = useCan(studio.id);
  const invite = useMutation(createInviteMutation());
  const link = invite.data ? `${window.location.origin}/invites/${invite.data.code}` : null;

  return (
    <div className="stack">
      {can('members.invite') && (
        <div className="card stack-xs">
          <strong>Bring in your members or staff</strong>
          <p className="badge">
            Generate a single-use invite link right here, or paste a whole spreadsheet of member emails on the{' '}
            <Link to="/studios/$studioId/members" params={{ studioId: studio.id }} onClick={onFinish}>
              Members page
            </Link>
            .
          </p>
          {invite.isError && <ErrorMessage error={invite.error} />}
          {link && invite.data ? (
            <div className="stack-xs" aria-live="polite">
              <input readOnly value={link} aria-label="Generated invite link" onFocus={(e) => e.target.select()} />
              <span className="badge">Valid until {formatDateTime(invite.data.expiresAt)}</span>
            </div>
          ) : (
            <div>
              <button
                type="button"
                className="wb-btn-icon"
                disabled={invite.isPending}
                onClick={() => invite.mutate({ path: { studioId: studio.id }, body: { role: 'MEMBER' } })}
              >
                <Icon name="users" size={16} />
                Create a member invite link
              </button>
            </div>
          )}
        </div>
      )}

      <div className="card stack-xs">
        <div className="wb-inline-icon">
          <Icon name="bolt" size={18} />
          <strong>Power-user shortcuts (when you&apos;re ready for speed)</strong>
        </div>
        <div className="wb-shortcut-grid">
          <div>
            <kbd>Ctrl+K</kbd> <span>Open Quick Command Bar</span>
          </div>
          <div>
            <kbd>N</kbd> <span>Drop off a piece</span>
          </div>
          <div>
            <kbd>/</kbd> <span>Search current list</span>
          </div>
          <div>
            <kbd>?</kbd> <span>Contextual Help Guide</span>
          </div>
          <div>
            <kbd>G</kbd> then <kbd>T</kbd> <span>Today&apos;s Floor</span>
          </div>
          <div>
            <kbd>G</kbd> then <kbd>P</kbd> <span>Pieces shelf</span>
          </div>
          <div>
            <kbd>G</kbd> then <kbd>K</kbd> <span>Kilns</span>
          </div>
          <div>
            <kbd>G</kbd> then <kbd>S</kbd> <span>Clay &amp; supplies</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function MemberShelfStep({ studio, onClose }: { studio: Studio; onClose: () => void }) {
  return (
    <div className="stack">
      <p>
        Whenever you finish a piece of greenware, log it under <strong>My pieces</strong> before placing it on the
        damp/bisque shelf so the kiln team knows whose work it is.
      </p>
      <ul className="wb-help-steps">
        <li>Click &ldquo;Drop off a piece&rdquo; (or press N), add a short description and your maker&apos;s mark.</li>
        <li>Measure length &times; width &times; height or weight to see the exact firing fee before submitting.</li>
        <li>Open your piece afterward to attach a quick reference photo.</li>
      </ul>
      <div>
        <Link
          to="/studios/$studioId/pieces"
          params={{ studioId: studio.id }}
          hash="intake"
          className="wb-link-pill"
          onClick={onClose}
        >
          Go to Drop off a piece
          <Icon name="arrowRight" size={14} />
        </Link>
      </div>
    </div>
  );
}

function MemberStudioStep({ studio, onFinish }: { studio: Studio; onFinish: () => void }) {
  return (
    <div className="stack">
      <div className="wb-grid-2">
        <div className="card stack-xs">
          <strong>Calendar &amp; Roster</strong>
          <p className="badge">
            Reserve wheel time under Calendar, and claim open monitor or work-exchange shifts under Roster.
          </p>
        </div>
        <div className="card stack-xs">
          <strong>Glaze Book</strong>
          <p className="badge">
            Browse studio dipping buckets, food-safety notes, and keep your own private glaze recipes &amp; test tiles.
          </p>
        </div>
      </div>
      <p className="badge">
        Spot a wobbly wheel or clogged clay trap? Use <strong>Report a problem</strong> on the{' '}
        <Link to="/studios/$studioId" params={{ studioId: studio.id }} onClick={onFinish}>
          studio home page
        </Link>{' '}
        to alert technicians right away.
      </p>
    </div>
  );
}
