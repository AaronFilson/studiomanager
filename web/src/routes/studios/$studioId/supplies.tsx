import {
  createPurchaseRequestMutation,
  createSupplyMutation,
  decidePurchaseRequestMutation,
  getStudioOptions,
  listMembersOptions,
  listPurchaseRequestsOptions,
  listSuppliesOptions,
  type PurchaseRequest,
  recordStockMovementMutation,
  sellSupplyMutation,
  type SupplyCategory,
  type SupplyItem,
  useCan,
} from '@studiomanager/api-client';
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { type SubmitEvent, useId, useState } from 'react';

import { ErrorMessage } from '../../../components/ErrorMessage';
import { HelpButton, HintTooltip } from '../../../components/HelpCenter';
import { Icon } from '../../../components/Icons';
import { InvoiceInbox } from '../../../components/InvoiceInbox';
import { WorkbenchModal } from '../../../components/WorkbenchModal';
import { formatDate, formatMoney } from '../../../labels';
import { useUiVariant } from '../../../uiVariant';

export const Route = createFileRoute('/studios/$studioId/supplies')({
  component: SuppliesPage,
});

type SuppliesTab = 'inventory' | 'pos' | 'orders';

const categories: SupplyCategory[] = ['CLAY', 'GLAZE', 'GLAZE_MATERIAL', 'TOOL', 'KILN_SUPPLY', 'CLEANING', 'OTHER'];
const categoryLabels: Record<SupplyCategory, string> = {
  CLAY: 'Clay',
  GLAZE: 'Glaze',
  GLAZE_MATERIAL: 'Glaze material',
  TOOL: 'Tool',
  KILN_SUPPLY: 'Kiln supply',
  CLEANING: 'Cleaning',
  OTHER: 'Other',
};

function SuppliesPage() {
  const { studioId } = Route.useParams();
  const { isWorkbench, recordAction } = useUiVariant();
  const { data: studio } = useSuspenseQuery(getStudioOptions({ path: { studioId } }));
  const { can } = useCan(studioId);
  const staff = can('supplies.manage');
  const canInvoices = can('invoices.manage');
  const items = useQuery(listSuppliesOptions({ path: { studioId } }));
  const requests = useQuery({ ...listPurchaseRequestsOptions({ path: { studioId } }), enabled: isWorkbench && staff });

  const [tab, setTab] = useState<SuppliesTab>('inventory');
  const [categoryFilter, setCategoryFilter] = useState<SupplyCategory | ''>('');
  const [search, setSearch] = useState('');
  const [addingItem, setAddingItem] = useState(false);
  const [adjustingId, setAdjustingId] = useState<string | null>(null);

  if (!isWorkbench) {
    return (
      <div className="stack">
        <h1>Clay and supplies</h1>
        {items.isError && <ErrorMessage error={items.error} />}
        {items.isSuccess && items.data.length === 0 && <p>Nothing is stocked yet.</p>}
        <ul className="studio-list">
          {items.data?.map((item) => (
            <ItemRow key={item.id} studioId={studioId} item={item} staff={staff} currency={studio.currency} />
          ))}
        </ul>
        {staff && <Requests studioId={studioId} canApprove={can('supplies.purchase.approve')} />}
        {canInvoices && <InvoiceInbox key={studioId} studioId={studioId} canCompare={can('studio.ai_key.manage')} />}
        {staff && <AddItemForm studioId={studioId} currency={studio.currency} />}
      </div>
    );
  }

  const allItems = items.data ?? [];
  const sellableItems = allItems.filter((item) => item.salePrice !== undefined);
  const openRequestsCount = (requests.data ?? []).filter(
    (r) => r.status === 'REQUESTED' || r.status === 'APPROVED' || r.status === 'ORDERED',
  ).length;
  const queryText = search.trim().toLowerCase();
  const visibleItems = allItems.filter((item) => {
    if (categoryFilter && item.category !== categoryFilter) return false;
    if (!queryText) return true;
    return `${item.name} ${categoryLabels[item.category]} ${item.supplier ?? ''}`.toLowerCase().includes(queryText);
  });

  return (
    <div className="stack">
      <div className="wb-page-header">
        <div>
          <div className="wb-inline-icon">
            <h1>Clay and supplies</h1>
            <HelpButton topic="operations.supplies" label="Clay, supplies & counter sales" />
          </div>
          <p className="badge">Manage stock levels, charge member clay sales at the counter, and review supplier invoices.</p>
        </div>
        {staff && (
          <button
            type="button"
            className="primary wb-btn-icon"
            title="Add a clay body, glaze material, kiln supply, or tool to studio inventory"
            onClick={() => setAddingItem(true)}
          >
            <Icon name="plus" size={16} />
            Add an item
          </button>
        )}
      </div>

      <div className="wb-tabs" role="tablist" aria-label="Supplies workflow">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'inventory'}
          className={tab === 'inventory' ? 'wb-tab active' : 'wb-tab'}
          title="Check bags on hand, low-stock alerts, and adjust stock counts"
          onClick={() => setTab('inventory')}
        >
          <Icon name="package" size={16} />
          Inventory ({allItems.length})
        </button>
        {staff && (
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'pos'}
            className={tab === 'pos' ? 'wb-tab active' : 'wb-tab'}
            title="Front-desk register: charge bags of clay or toolkits onto a member's balance"
            onClick={() => setTab('pos')}
          >
            <Icon name="shoppingBag" size={16} />
            Sell to member
          </button>
        )}
        {(staff || canInvoices) && (
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'orders'}
            className={tab === 'orders' ? 'wb-tab active' : 'wb-tab'}
            title="Approve reorder requests and scan supplier PDF/photo invoices"
            onClick={() => setTab('orders')}
          >
            <Icon name="receipt" size={16} />
            Orders &amp; invoices
            {openRequestsCount > 0 && <span className="wb-count-badge">{openRequestsCount}</span>}
          </button>
        )}
      </div>

      {tab === 'inventory' && (
        <div className="stack">
          <div className="wb-toolbar card stack">
            <div className="wb-stage-pills" role="group" aria-label="Filter by kind">
              <button
                type="button"
                className={categoryFilter === '' ? 'wb-filter-pill active' : 'wb-filter-pill'}
                aria-pressed={categoryFilter === ''}
                onClick={() => setCategoryFilter('')}
              >
                All kinds
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={categoryFilter === c ? 'wb-filter-pill active' : 'wb-filter-pill'}
                  aria-pressed={categoryFilter === c}
                  onClick={() => setCategoryFilter(c)}
                >
                  {categoryLabels[c]}
                </button>
              ))}
            </div>
            <div className="wb-search-row">
              <Icon name="search" size={17} className="wb-search-icon" />
              <input
                data-shortcut-search="true"
                aria-label="Search supplies"
                placeholder="Search clay, glaze materials, tools, or supplier… (Press / to focus)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {items.isError && <ErrorMessage error={items.error} />}
          {items.isSuccess && visibleItems.length === 0 && (
            <div className="card wb-empty">
              <Icon name="package" size={28} />
              <p>{allItems.length === 0 ? 'Nothing is stocked yet.' : 'No items match that filter.'}</p>
            </div>
          )}

          <div className="stack">
            {visibleItems.map((item) => (
              <WorkbenchSupplyCard
                key={item.id}
                studioId={studioId}
                item={item}
                staff={staff}
                currency={studio.currency}
                expanded={adjustingId === item.id}
                onToggleAdjust={() => setAdjustingId((prev) => (prev === item.id ? null : item.id))}
                onAdjusted={() => recordAction('Updated supply stock')}
              />
            ))}
          </div>
        </div>
      )}

      {tab === 'pos' && staff && (
        <CounterSaleCard
          studioId={studioId}
          currency={studio.currency}
          items={sellableItems}
          onSold={() => recordAction('Sold supply to member')}
        />
      )}

      {tab === 'orders' && (
        <div className="stack">
          {staff && <Requests studioId={studioId} canApprove={can('supplies.purchase.approve')} showEmpty />}
          {canInvoices && <InvoiceInbox key={studioId} studioId={studioId} canCompare={can('studio.ai_key.manage')} />}
        </div>
      )}

      {staff && (
        <WorkbenchModal
          open={addingItem}
          title="Add an item"
          subtitle="Track par levels, suppliers, and optional member counter pricing."
          onClose={() => setAddingItem(false)}
        >
          <AddItemForm
            studioId={studioId}
            currency={studio.currency}
            plain
            onAdded={() => {
              recordAction('Added supply item');
              setAddingItem(false);
            }}
          />
        </WorkbenchModal>
      )}
    </div>
  );
}

function WorkbenchSupplyCard({
  studioId,
  item,
  staff,
  currency,
  expanded,
  onToggleAdjust,
  onAdjusted,
}: {
  studioId: string;
  item: SupplyItem;
  staff: boolean;
  currency: string;
  expanded: boolean;
  onToggleAdjust: () => void;
  onAdjusted: () => void;
}) {
  const id = useId();
  const queryClient = useQueryClient();
  const onSuccess = async () => {
    await queryClient.invalidateQueries();
    onAdjusted();
  };
  const move = useMutation({ ...recordStockMovementMutation(), onSuccess });
  const request = useMutation({ ...createPurchaseRequestMutation(), onSuccess });
  const [quantity, setQuantity] = useState('1');
  const error = move.error ?? request.error;

  return (
    <div className="card stack">
      <div className="wb-between">
        <div className="stack-xs">
          <div className="wb-inline-icon">
            <strong>{item.name}</strong>
            <span className="wb-pill">{categoryLabels[item.category]}</span>
            {item.low && (
              <span className="wb-pill warning">
                <Icon name="alert" size={13} />
                low{item.needsOrdering ? ', not on order' : `, ${item.onOrder} on order`}
              </span>
            )}
          </div>
          <div className="badge">
            <strong>{item.onHand}</strong> × {item.unit}
            {item.salePrice && ` · ${formatMoney(item.salePrice, currency)} each`}
            {item.lastPurchaseUnitPrice &&
              ` · last paid ${formatMoney(item.lastPurchaseUnitPrice, currency)}/${item.unit}${item.lastPurchasedAt ? ` on ${formatDate(item.lastPurchasedAt)}` : ''}`}
          </div>
          {item.low && item.substitute && <div className="badge">Substitute: {item.substitute}</div>}
        </div>

        {staff && (
          <div className="row">
            {item.needsOrdering && (
              <button
                type="button"
                disabled={request.isPending}
                onClick={() => request.mutate({ path: { studioId }, body: { itemId: item.id } })}
              >
                Request more
              </button>
            )}
            <button type="button" aria-expanded={expanded} onClick={onToggleAdjust}>
              {expanded ? 'Done' : 'Adjust stock'}
            </button>
          </div>
        )}
      </div>

      {staff && expanded && (
        <div className="wb-adjust-bar row">
          <div className="field">
            <label htmlFor={`${id}-qty`}>Quantity ({item.unit})</label>
            <input id={`${id}-qty`} inputMode="decimal" value={quantity} onChange={(e) => setQuantity(e.target.value.trim())} />
          </div>
          <button
            type="button"
            disabled={move.isPending}
            onClick={() => move.mutate({ path: { studioId, itemId: item.id }, body: { kind: 'RECEIVED', quantity } })}
          >
            Received
          </button>
          <button
            type="button"
            disabled={move.isPending}
            onClick={() => move.mutate({ path: { studioId, itemId: item.id }, body: { kind: 'USED', quantity } })}
          >
            Used
          </button>
          <button
            type="button"
            disabled={move.isPending}
            onClick={() => move.mutate({ path: { studioId, itemId: item.id }, body: { kind: 'COUNTED', quantity } })}
          >
            Counted
          </button>
        </div>
      )}
      {error && <ErrorMessage error={error} />}
    </div>
  );
}

function CounterSaleCard({
  studioId,
  currency,
  items,
  onSold,
}: {
  studioId: string;
  currency: string;
  items: SupplyItem[];
  onSold: () => void;
}) {
  const id = useId();
  const queryClient = useQueryClient();
  const members = useQuery(listMembersOptions({ path: { studioId } }));
  const [selectedItemId, setSelectedItemId] = useState(() => items[0]?.id ?? '');
  const [buyer, setBuyer] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [receiptMessage, setReceiptMessage] = useState<string | null>(null);

  const effectiveItemId = items.some((i) => i.id === selectedItemId) ? selectedItemId : (items[0]?.id ?? '');
  const selectedItem = items.find((i) => i.id === effectiveItemId);
  const unitPrice = Number(selectedItem?.salePrice ?? '0');
  const qtyNum = Number(quantity || '0');
  const lineTotal = Number.isFinite(unitPrice * qtyNum) ? (unitPrice * qtyNum).toFixed(2) : '0.00';

  const sell = useMutation({
    ...sellSupplyMutation(),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      onSold();
      setReceiptMessage(
        selectedItem ? `Charged ${quantity} × ${selectedItem.name} (${formatMoney(lineTotal, currency)}).` : 'Sale recorded.',
      );
      setQuantity('1');
    },
  });

  if (items.length === 0) {
    return (
      <div className="card wb-empty">
        <Icon name="shoppingBag" size={28} />
        <p>No stocked items have a member sale price yet. Add a price when creating an item to sell it here.</p>
      </div>
    );
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!effectiveItemId || !buyer) return;
    sell.mutate({ path: { studioId, itemId: effectiveItemId }, body: { memberId: buyer, quantity } });
  }

  return (
    <form className="card stack" onSubmit={submit} aria-label="Counter sale">
      <div className="wb-between">
        <div className="wb-section-title">
          <Icon name="shoppingBag" size={19} />
          <h2>Sell clay or tools to a member</h2>
        </div>
        <HelpButton topic="operations.pos" label="Counter clay & tool sales" />
      </div>
      <p className="badge">
        Charges go straight onto the member&apos;s studio balance and deduct from stocked inventory automatically.
      </p>

      {receiptMessage && (
        <p className="wb-banner" aria-live="polite">
          <Icon name="check" size={16} />
          {receiptMessage}
        </p>
      )}

      <div className="row">
        <div className="field">
          <label htmlFor={`${id}-member`}>Member</label>
          <select id={`${id}-member`} required value={buyer} onChange={(e) => setBuyer(e.target.value)}>
            <option value="">Choose member…</option>
            {members.data?.map((m) => (
              <option key={m.accountId} value={m.accountId}>
                {m.displayName ?? m.accountId}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor={`${id}-item`}>Item</label>
          <select id={`${id}-item`} value={effectiveItemId} onChange={(e) => setSelectedItemId(e.target.value)}>
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} — {formatMoney(item.salePrice ?? '0', currency)} / {item.unit} ({item.onHand} left)
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor={`${id}-qty`}>Quantity</label>
          <div className="wb-inline-icon">
            <input id={`${id}-qty`} required inputMode="decimal" value={quantity} onChange={(e) => setQuantity(e.target.value.trim())} />
            {(['1', '2', '5'] as const).map((preset) => (
              <button
                key={preset}
                type="button"
                className={quantity === preset ? 'wb-filter-pill active' : 'wb-filter-pill'}
                title={`Set quantity to ${preset}`}
                onClick={() => setQuantity(preset)}
              >
                &times;{preset}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="wb-between">
        <span>
          Total: <strong>{formatMoney(lineTotal, currency)}</strong>
        </span>
        <button type="submit" className="primary wb-btn-icon" disabled={!buyer || sell.isPending}>
          Charge member
          <Icon name="arrowRight" size={16} />
        </button>
      </div>
      {sell.isError && <ErrorMessage error={sell.error} />}
    </form>
  );
}

function ItemRow({ studioId, item, staff, currency }: { studioId: string; item: SupplyItem; staff: boolean; currency: string }) {
  const id = useId();
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries();
  const move = useMutation({ ...recordStockMovementMutation(), onSuccess });
  const request = useMutation({ ...createPurchaseRequestMutation(), onSuccess });
  const sell = useMutation({ ...sellSupplyMutation(), onSuccess });
  const members = useQuery({ ...listMembersOptions({ path: { studioId } }), enabled: staff && item.salePrice !== undefined });
  const [quantity, setQuantity] = useState('1');
  const [buyer, setBuyer] = useState('');
  const error = move.error ?? request.error ?? sell.error;

  return (
    <li>
      <div className="stack">
        <div>
          <strong>{item.name}</strong> <span className="badge">{categoryLabels[item.category]}</span>
          <div>
            {item.onHand} × {item.unit}
            {item.low && <strong className="warning"> · low{item.needsOrdering ? ', not on order' : `, ${item.onOrder} on order`}</strong>}
            {item.salePrice && <span className="badge"> · {formatMoney(item.salePrice, currency)} each</span>}
            {item.lastPurchaseUnitPrice && (
              <span className="badge">
                {' '}
                · last paid {formatMoney(item.lastPurchaseUnitPrice, currency)}/{item.unit}
                {item.lastPurchasedAt && ` on ${formatDate(item.lastPurchasedAt)}`}
              </span>
            )}
          </div>
          {item.low && item.substitute && <div className="badge">{item.substitute}</div>}
        </div>
        {staff && (
          <div className="row">
            <div className="field">
              <label htmlFor={`${id}-qty`}>Quantity</label>
              <input id={`${id}-qty`} inputMode="decimal" value={quantity} onChange={(e) => setQuantity(e.target.value.trim())} />
            </div>
            <button
              type="button"
              disabled={move.isPending}
              onClick={() => move.mutate({ path: { studioId, itemId: item.id }, body: { kind: 'RECEIVED', quantity } })}
            >
              Received
            </button>
            <button
              type="button"
              disabled={move.isPending}
              onClick={() => move.mutate({ path: { studioId, itemId: item.id }, body: { kind: 'USED', quantity } })}
            >
              Used
            </button>
            <button
              type="button"
              disabled={move.isPending}
              onClick={() => move.mutate({ path: { studioId, itemId: item.id }, body: { kind: 'COUNTED', quantity } })}
            >
              Counted
            </button>
            {item.needsOrdering && (
              <button
                type="button"
                disabled={request.isPending}
                onClick={() => request.mutate({ path: { studioId }, body: { itemId: item.id } })}
              >
                Request more
              </button>
            )}
            {item.salePrice && (
              <>
                <select aria-label={`Sell ${item.name} to`} value={buyer} onChange={(e) => setBuyer(e.target.value)}>
                  <option value="">Sell to…</option>
                  {members.data?.map((m) => (
                    <option key={m.accountId} value={m.accountId}>
                      {m.displayName ?? m.accountId}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!buyer || sell.isPending}
                  onClick={() => sell.mutate({ path: { studioId, itemId: item.id }, body: { memberId: buyer, quantity } })}
                >
                  Sell
                </button>
              </>
            )}
          </div>
        )}
        {error && <ErrorMessage error={error} />}
      </div>
    </li>
  );
}

function Requests({
  studioId,
  canApprove,
  showEmpty = false,
}: {
  studioId: string;
  canApprove: boolean;
  showEmpty?: boolean;
}) {
  const queryClient = useQueryClient();
  const requests = useQuery(listPurchaseRequestsOptions({ path: { studioId } }));
  const decide = useMutation({ ...decidePurchaseRequestMutation(), onSuccess: () => queryClient.invalidateQueries() });
  if (requests.isError) {
    return (
      <section className="card stack" aria-label="Purchase requests">
        <h2>Purchase requests</h2>
        <ErrorMessage error={requests.error} />
      </section>
    );
  }
  if (!requests.isSuccess || requests.data.length === 0) {
    if (!showEmpty) return null;
    return (
      <section className="card stack" aria-label="Purchase requests">
        <h2>Purchase requests</h2>
        <p className="badge">No purchase requests right now.</p>
      </section>
    );
  }
  const act = (r: PurchaseRequest, to: 'APPROVED' | 'REJECTED' | 'ORDERED' | 'RECEIVED') =>
    decide.mutate({ path: { studioId, requestId: r.id }, body: { to, expectedVersion: r.version } });

  return (
    <section className="card stack" aria-label="Purchase requests">
      <h2>Purchase requests</h2>
      <ul className="studio-list">
        {requests.data.map((r) => (
          <li key={r.id}>
            <span>
              {r.quantity} × {r.itemName} · {r.status.toLowerCase()}
              {r.requestedByName && (
                <span className="badge">
                  {' '}
                  · asked by {r.requestedByName}
                  {r.requestedViaToken && ` via ${r.requestedViaToken}`}
                </span>
              )}
              {r.decidedByName && (
                <span className="badge">
                  {' '}
                  · decided by {r.decidedByName}
                  {r.decidedViaToken && ` via ${r.decidedViaToken}`}
                </span>
              )}
            </span>
            <span className="row">
              {r.status === 'REQUESTED' && canApprove && (
                <>
                  <button type="button" disabled={decide.isPending} onClick={() => act(r, 'APPROVED')}>
                    Approve
                  </button>
                  <button type="button" disabled={decide.isPending} onClick={() => act(r, 'REJECTED')}>
                    Reject
                  </button>
                </>
              )}
              {r.status === 'APPROVED' && (
                <button type="button" disabled={decide.isPending} onClick={() => act(r, 'ORDERED')}>
                  Ordered
                </button>
              )}
              {(r.status === 'APPROVED' || r.status === 'ORDERED') && (
                <button type="button" disabled={decide.isPending} onClick={() => act(r, 'RECEIVED')}>
                  Received
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>
      {decide.isError && <ErrorMessage error={decide.error} />}
    </section>
  );
}

function AddItemForm({
  studioId,
  currency,
  plain = false,
  onAdded,
}: {
  studioId: string;
  currency: string;
  plain?: boolean;
  onAdded?: () => void;
}) {
  const id = useId();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SupplyCategory>('CLAY');
  const [unit, setUnit] = useState('');
  const [supplier, setSupplier] = useState('');
  const [par, setPar] = useState('');
  const [reorder, setReorder] = useState('');
  const [price, setPrice] = useState('');
  const create = useMutation({
    ...createSupplyMutation(),
    onSuccess: async () => {
      setName('');
      setUnit('');
      setSupplier('');
      setPar('');
      setReorder('');
      setPrice('');
      await queryClient.invalidateQueries();
      onAdded?.();
    },
  });

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    create.mutate({
      path: { studioId },
      body: {
        name: name.trim(),
        category,
        unit: unit.trim(),
        ...(supplier.trim() ? { supplier: supplier.trim() } : {}),
        ...(par ? { parLevel: par } : {}),
        ...(reorder ? { reorderQuantity: reorder } : {}),
        ...(price ? { salePrice: price } : {}),
      },
    });
  }

  return (
    <form className={plain ? 'stack' : 'card stack'} onSubmit={submit} aria-labelledby={plain ? undefined : `${id}-title`}>
      {!plain && <h2 id={`${id}-title`}>Add an item</h2>}
      <div className="row">
        <div className="field">
          <label htmlFor={`${id}-name`}>Name</label>
          <input id={`${id}-name`} required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-category`}>Kind</label>
          <select id={`${id}-category`} value={category} onChange={(e) => setCategory(e.target.value as SupplyCategory)}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {categoryLabels[c]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor={`${id}-unit`}>Unit</label>
          <input id={`${id}-unit`} required maxLength={30} placeholder="25 lb bag" value={unit} onChange={(e) => setUnit(e.target.value)} />
        </div>
      </div>
      <div className="row">
        <div className="field">
          <label htmlFor={`${id}-supplier`}>Supplier</label>
          <input id={`${id}-supplier`} maxLength={80} value={supplier} onChange={(e) => setSupplier(e.target.value)} />
        </div>
        <div className="field">
          <div className="wb-label-row">
            <label htmlFor={`${id}-par`}>Reorder at</label>
            {plain && (
              <HintTooltip
                term="Reorder threshold"
                explanation="Today's Floor flags this item low when stock on hand drops to or below this count."
              />
            )}
          </div>
          <input id={`${id}-par`} inputMode="decimal" value={par} onChange={(e) => setPar(e.target.value.trim())} />
        </div>
        <div className="field">
          <div className="wb-label-row">
            <label htmlFor={`${id}-reorder`}>Order this many</label>
            {plain && (
              <HintTooltip
                term="Default reorder quantity"
                explanation="How many units 'Request more' asks to buy when stock runs low."
              />
            )}
          </div>
          <input id={`${id}-reorder`} inputMode="decimal" value={reorder} onChange={(e) => setReorder(e.target.value.trim())} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-price`}>Price to members ({currency})</label>
          <input id={`${id}-price`} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value.trim())} />
        </div>
      </div>
      {create.isError && <ErrorMessage error={create.error} />}
      <div>
        <button type="submit" className="primary" disabled={create.isPending}>
          Add item
        </button>
      </div>
    </form>
  );
}
