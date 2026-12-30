import { Link } from 'react-router-dom';
import { BarList } from '@/components/BarList';
import { Empty, PageTitle, Panel, Stats, Switch } from '@/components/ui';
import { usePageTitle } from '@/hooks/usePageTitle';
import { availability } from '@/services/hours';
import { updateBusiness } from '@/services/marketplace';
import { activeOrders, dailySales, earnedReport } from '@/services/reporting';
import { formatDate, formatPercent, formatRand } from '@/utils/format';
import { MerchantOrderCard } from './MerchantOrderCard';
import { useMyShop } from './useMyShop';

export function MerchantOverview() {
  usePageTitle('Merchant overview');
  const { db, business, orders, products, run } = useMyShop();
  const report = earnedReport(orders);
  const active = activeOrders(orders);
  const waiting = active.filter((o) => o.status === 'placed');
  return (
    <div className="space-y-6">
      <PageTitle title="Overview" action={
        <div className="flex items-center gap-3 rounded-lg border border-line bg-white px-4 py-1">
          <span><strong>{business.acceptingOrders ? 'Taking orders' : 'Orders paused'}</strong> <span className="text-soft">({availability(business, db.settings, new Date()).label})</span></span>
          <Switch label="Take orders" checked={business.acceptingOrders} onChange={(on) => run((d, u) => updateBusiness(d, u, { acceptingOrders: on }), on ? 'You’re taking orders' : 'Orders are paused')} />
        </div>} />
      <Stats items={[
        { label: 'Waiting for you', value: String(waiting.length), note: `${active.length} active in total` },
        { label: 'Orders delivered', value: String(report.orderCount) },
        { label: 'Product sales', value: formatRand(report.gmvCents), note: 'Delivered orders' },
        { label: 'You receive', value: formatRand(report.merchantPayoutCents), note: `After ${formatRand(report.commissionCents)} commission` },
      ]} />
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]">
        <section>
          <div className="mb-3 flex items-end justify-between"><h2 className="text-2xl">New orders</h2><Link to="/merchant/orders" className="py-2 font-semibold text-brand underline">All orders</Link></div>
          <div className="space-y-4">{waiting.length ? waiting.map((o) => <MerchantOrderCard key={o.id} order={o} />) : <Empty title="No new orders">They’ll show here as soon as customers place them.</Empty>}</div>
        </section>
        <div className="space-y-6">
          <Panel title="Last 7 days"><BarList rows={dailySales(orders, 7, new Date()).map((d) => ({ label: formatDate(d.date), value: d.valueCents, text: formatRand(d.valueCents) }))} /></Panel>
          <Panel title="Your shelf"><p>{products.length} products, {products.filter((p) => !p.available).length} sold out.</p><p className="mt-1 text-soft">Commission is currently {formatPercent(db.settings.commissionRate)} of product sales.</p></Panel>
        </div>
      </div>
    </div>
  );
}
