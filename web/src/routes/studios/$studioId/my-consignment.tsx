import { getMyConsignmentOptions, getStudioOptions } from '@studiomanager/api-client';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { ErrorMessage } from '../../../components/ErrorMessage';
import { HelpButton } from '../../../components/HelpCenter';
import { formatDate, formatMoney } from '../../../labels';
import { useUiVariant } from '../../../uiVariant';

export const Route = createFileRoute('/studios/$studioId/my-consignment')({
  component: MyConsignmentPage,
});

/** An artist's own view of the work the studio sells for them: what's on the shelf, what sold, what they're owed. */
function MyConsignmentPage() {
  const { studioId } = Route.useParams();
  const { isWorkbench } = useUiVariant();
  const { data: studio } = useSuspenseQuery(getStudioOptions({ path: { studioId } }));
  const mine = useQuery({ ...getMyConsignmentOptions({ path: { studioId } }), retry: false });
  const money = (amount: string) => formatMoney(amount, studio.currency);
  const day = (date: string) => formatDate(`${date}T12:00:00`);

  const onShelfCount = mine.data?.items.reduce((sum, item) => sum + item.inStock, 0) ?? 0;
  const soldCount = mine.data?.items.reduce((sum, item) => sum + item.sold, 0) ?? 0;

  return (
    <div className="stack">
      {isWorkbench ? (
        <div className="wb-page-header">
          <div>
            <div className="wb-inline-icon">
              <h1>My work for sale</h1>
              <HelpButton topic="operations.consignment" label="Consignment shelf & artist payouts" />
            </div>
            <p className="badge">Live view of your consigned gallery pieces, sales, and studio balance owed to you.</p>
          </div>
        </div>
      ) : (
        <h1>My work for sale</h1>
      )}
      {mine.isPending && <p>Loading…</p>}
      {mine.isError && <ErrorMessage error={mine.error} />}
      {mine.data && (
        <>
          {isWorkbench ? (
            <div className="wb-kpi-grid" aria-label="What you're owed">
              <div className="card wb-kpi-card">
                <span className="badge">Owed to you</span>
                <strong className="wb-kpi-value">{money(mine.data.owed)}</strong>
              </div>
              <div className="card wb-kpi-card">
                <span className="badge">On the shelf</span>
                <strong className="wb-kpi-value">{onShelfCount}</strong>
              </div>
              <div className="card wb-kpi-card">
                <span className="badge">Pieces sold</span>
                <strong className="wb-kpi-value">{soldCount}</strong>
              </div>
            </div>
          ) : (
            <section className="card stack" aria-label="What you're owed">
              <p>
                The studio owes you <strong>{money(mine.data.owed)}</strong>.
              </p>
            </section>
          )}
          <section className="card stack" aria-label="Your work">
            <h2>Your work</h2>
            {mine.data.items.length === 0 && <p>Nothing taken in yet.</p>}
            <ul className="studio-list">
              {mine.data.items.map((item) => (
                <li key={item.id}>
                  <span>
                    {item.description} · {money(item.retailPrice)}
                    {item.dueBack && <span className="badge warning"> · ready to collect</span>}
                  </span>
                  <span>
                    {item.inStock} on the shelf · {item.sold} sold
                    {item.returned > 0 && ` · ${String(item.returned)} returned`}
                    {item.returnBy && item.inStock > 0 && !item.dueBack && ` · until ${day(item.returnBy)}`}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section className="card stack" aria-label="Sales">
            <h2>Sales</h2>
            {mine.data.sales.length === 0 && <p>No sales yet.</p>}
            <ol className="timeline">
              {mine.data.sales.map((sale) => (
                <li key={sale.id}>
                  {day(sale.soldOn)} · {sale.quantity} × {sale.description} · {money(sale.consignorAmount)} to you
                  {sale.refundedOn && <span className="badge"> · refunded</span>}
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </div>
  );
}
