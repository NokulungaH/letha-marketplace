import { Link } from 'react-router-dom';
import { BarList } from '@/components/BarList';
import { PageTitle, Panel, Stats } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { statusLabels } from '@/services/orderFlow';
import { countByStatus, dailySales, deliveredOrders, earnedReport } from '@/services/reporting';
import type { OrderStatus } from '@/types';
import { formatDate, formatRand } from '@/utils/format';

export function AdminOverview() {
  usePageTitle('Administration');
  const { db } = useMarketplace();
  const report = earnedReport(db.orders);
  const counts = countByStatus(db.orders);
  const approved = (list: { status: string }[]) => list.filter((x) => x.status === 'approved').length;
  const pendingShops = db.businesses.filter((b) => b.status === 'pending');
  const pendingDrivers = db.drivers.filter((d) => d.status === 'pending');
  const byCategory = db.categories.map((c) => {
    const ids = new Set(db.businesses.filter((b) => b.categoryId === c.id).map((b) => b.id));
    const value = deliveredOrders(db.orders).filter((o) => ids.has(o.businessId)).reduce((s, o) => s + o.money.subtotalCents, 0);
    return { label: c.name, value, text: formatRand(value) };
  }).sort((a, b) => b.value - a.value);
  return (
    <div className="space-y-6">
      <PageTitle title="Marketplace overview" />
      <Stats items={[
        { label: 'Customers', value: String(db.users.filter((u) => u.role === 'customer').length) },
        { label: 'Businesses', value: String(db.businesses.length), note: `${approved(db.businesses)} approved` },
        { label: 'Drivers', value: String(db.drivers.length), note: `${approved(db.drivers)} approved` },
        { label: 'Orders', value: String(db.orders.length), note: `${report.orderCount} delivered` },
        { label: 'Product sales', value: formatRand(report.gmvCents), note: 'Gross value, mostly owed to shops' },
        { label: 'Platform revenue', value: formatRand(report.platformRevenueCents), note: 'Commission, service fees and delivery margin' },
        { label: 'Commission', value: formatRand(report.commissionCents) },
        { label: 'Delivery fees', value: formatRand(report.deliveryFeeCents), note: `${formatRand(report.driverPayoutCents)} goes to drivers` },
      ]} />
      {(pendingShops.length > 0 || pendingDrivers.length > 0) && (
        <Panel title="Waiting for your decision">
          <ul className="divide-y divide-line">
            {[...pendingShops.map((b) => ({ id: b.id, name: b.name, kind: 'Business', to: '/admin/businesses' })), ...pendingDrivers.map((d) => ({ id: d.id, name: d.name, kind: 'Driver', to: '/admin/drivers' }))].map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-2"><span><strong>{item.name}</strong> <span className="text-soft">{item.kind}</span></span><Link to={item.to} aria-label={`Review ${item.name}`} className="py-2 font-semibold text-brand underline">Review</Link></li>
            ))}
          </ul>
        </Panel>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Panel title="Product sales, last 7 days"><BarList rows={dailySales(db.orders, 7, new Date()).map((d) => ({ label: formatDate(d.date), value: d.valueCents, text: formatRand(d.valueCents) }))} /></Panel>
        <Panel title="Sales by category"><BarList rows={byCategory} /></Panel>
        <Panel title="Orders by status"><BarList rows={(Object.keys(counts) as OrderStatus[]).map((s) => ({ label: statusLabels[s], value: counts[s], text: String(counts[s]) }))} /></Panel>
      </div>
    </div>
  );
}
