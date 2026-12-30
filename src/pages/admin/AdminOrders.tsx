import { useState } from 'react';
import { CustomerTotals, ItemList, MoneyRow, RouteDetails, Timeline } from '@/components/OrderParts';
import { Button, Dialog, Empty, OrderBadge, PageTitle, SelectField } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { cancelOrder } from '@/services/marketplace';
import { canTransition, statusLabels } from '@/services/orderFlow';
import type { OrderStatus } from '@/types';
import { formatDateTime, formatRand } from '@/utils/format';

export function AdminOrders() {
  usePageTitle('All orders');
  const { db, run } = useMarketplace();
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const [openId, setOpenId] = useState<string | null>(null);
  const orders = db.orders.filter((o) => !status || o.status === status).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const open = db.orders.find((o) => o.id === openId);
  return (
    <>
      <PageTitle title="Orders" action={
        <SelectField label="Show" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus | '')}>
          <option value="">Every status</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </SelectField>}>Every order on the marketplace, newest first.</PageTitle>
      {orders.length === 0 ? <Empty title="No orders with this status" /> : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-white">
          {orders.map((o) => (
            <li key={o.id} data-testid={`admin-order-${o.number}`}>
              <button type="button" onClick={() => setOpenId(o.id)} className="grid w-full gap-x-4 gap-y-1 p-4 text-left hover:bg-brand-tint sm:grid-cols-[1.4fr_1.4fr_auto_auto] sm:items-center">
                <span><strong>{o.number}</strong> <span className="block text-sm text-soft">{formatDateTime(o.createdAt)}</span></span>
                <span>{o.businessName}<span className="block text-sm text-soft">for {o.customerName}{o.driverName && `, driver ${o.driverName}`}</span></span>
                <span className="justify-self-start"><OrderBadge status={o.status} /></span>
                <span className="font-semibold tabular-nums sm:w-24 sm:text-right">{formatRand(o.money.totalCents)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && (
        <Dialog title={`Order ${open.number}`} onClose={() => setOpenId(null)}>
          <div className="space-y-5">
            <RouteDetails order={open} />
            <Timeline order={open} />
            <div><ItemList items={open.items} /><CustomerTotals money={open.money} /></div>
            <div><h3 className="text-lg">Where the money goes</h3><dl><MoneyRow label="Shop" cents={open.money.merchantNetCents} /><MoneyRow label="Driver" cents={open.money.driverPayoutCents} /><MoneyRow label="Platform" cents={open.money.commissionCents + open.money.platformFeeCents + open.money.deliveryMarginCents} /></dl></div>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => setOpenId(null)}>Close</Button>
              {canTransition(open.status, 'cancelled', 'admin') && <Button variant="danger" onClick={() => run((d, u) => cancelOrder(d, u, open.id), `${open.number} cancelled`)}>Cancel this order</Button>}
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}
