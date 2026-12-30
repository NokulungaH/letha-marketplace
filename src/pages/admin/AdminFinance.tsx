import { useState } from 'react';
import { MoneyRow } from '@/components/OrderParts';
import { Notice, PageTitle, Panel, Tabs } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { activeOrders, deliveredOrders, summarise } from '@/services/reporting';
import { formatDateTime, formatRand, plural } from '@/utils/format';

export function AdminFinance() {
  usePageTitle('Finance');
  const { db } = useMarketplace();
  const [scope, setScope] = useState<'earned' | 'open'>('earned');
  const orders = (scope === 'earned' ? deliveredOrders : activeOrders)(db.orders).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const r = summarise(orders);
  return (
    <div className="space-y-6">
      <PageTitle title="Finance">Estimates from demo orders. No money has moved.</PageTitle>
      <Tabs label="Which orders to count" value={scope} onChange={setScope} options={[{ value: 'earned', label: 'Delivered' }, { value: 'open', label: 'Still in progress' }]} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="Platform revenue">
          <p className="font-display text-5xl font-bold" data-testid="platform-revenue">{formatRand(r.platformRevenueCents)}</p>
          <p className="mt-1 text-soft">{scope === 'earned' ? 'Kept' : 'Would be kept'} by the platform from {plural(r.orderCount, 'order')}, before running costs.</p>
          <dl className="mt-4"><MoneyRow label="Merchant commission" cents={r.commissionCents} /><MoneyRow label="Customer service fees" cents={r.platformFeeCents} /><MoneyRow label="Delivery margin" cents={r.deliveryMarginCents} /><MoneyRow label="Platform revenue" cents={r.platformRevenueCents} strong /></dl>
        </Panel>
        <Panel title="Where customers’ money goes">
          <p className="font-display text-5xl font-bold" data-testid="customer-paid">{formatRand(r.customerPaidCents)}</p>
          <p className="mt-1 text-soft">Paid by customers. Most of it belongs to shops and drivers.</p>
          <dl className="mt-4"><MoneyRow label="To shops" cents={r.merchantPayoutCents} /><MoneyRow label="To drivers (estimated)" cents={r.driverPayoutCents} /><MoneyRow label="To the platform" cents={r.platformRevenueCents} /><MoneyRow label="Total" cents={r.customerPaidCents} strong /></dl>
        </Panel>
        <Panel title="Gross value">
          <dl><MoneyRow label="Gross merchandise value (products)" cents={r.gmvCents} /><MoneyRow label="Delivery fees charged" cents={r.deliveryFeeCents} /><MoneyRow label="Estimated driver payouts" cents={r.driverPayoutCents} minus /><MoneyRow label="Delivery margin" cents={r.deliveryMarginCents} strong /></dl>
        </Panel>
        <Notice><strong>Gross value isn’t income.</strong> Gross merchandise value is everything shops sold. The platform only earns commission on it, plus the service fee and its share of delivery. Card fees, refunds, VAT and wages aren’t included.</Notice>
      </div>
      <Panel title="Transactions">
        <div tabIndex={0} role="region" aria-label="Transactions table" className="overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left">
            <thead className="border-b-2 border-ink text-sm"><tr>{['Order', 'Products', 'Commission', 'Service fee', 'Delivery', 'Driver', 'Platform'].map((h, i) => <th key={h} scope="col" className={`py-2 pr-4 last:pr-0 ${i ? 'text-right' : ''}`}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line tabular-nums">
              {orders.map((o) => {
                const m = o.money;
                return <tr key={o.id}><th scope="row" className="py-2 pr-4 font-semibold">{o.number}<span className="block text-sm font-normal text-soft">{formatDateTime(o.createdAt)}</span></th>{[m.subtotalCents, m.commissionCents, m.platformFeeCents, m.deliveryFeeCents, m.driverPayoutCents, m.commissionCents + m.platformFeeCents + m.deliveryMarginCents].map((cents, i) => <td key={i} className="py-2 pr-4 text-right last:pr-0 last:font-semibold">{formatRand(cents)}</td>)}</tr>;
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
