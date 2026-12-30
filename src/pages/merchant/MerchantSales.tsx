import { BarList } from '@/components/BarList';
import { MoneyRow } from '@/components/OrderParts';
import { PageTitle, Panel } from '@/components/ui';
import { usePageTitle } from '@/hooks/usePageTitle';
import { dailySales, earnedReport, inProgressReport, topProducts } from '@/services/reporting';
import { formatDate, formatPercent, formatRand, plural } from '@/utils/format';
import { useMyShop } from './useMyShop';

export function MerchantSales() {
  usePageTitle('Sales');
  const { db, orders } = useMyShop();
  const earned = earnedReport(orders);
  const coming = inProgressReport(orders);
  return (
    <>
      <PageTitle title="Sales">Counted from {plural(earned.orderCount, 'delivered order')}. These are estimates, not payouts.</PageTitle>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="What you’ve earned">
          <dl><MoneyRow label="Product sales" cents={earned.gmvCents} /><MoneyRow label="Estimated commission" cents={earned.commissionCents} minus /><MoneyRow label="You receive" cents={earned.merchantPayoutCents} strong /></dl>
          <p className="mt-3 text-soft">Commission is {formatPercent(db.settings.commissionRate)} for new orders. Each order keeps the rate it was placed with. Delivery and service fees are paid by the customer and don’t come off your sales.</p>
        </Panel>
        <Panel title="Still in progress"><dl><MoneyRow label={`Product sales in ${plural(coming.orderCount, 'open order')}`} cents={coming.gmvCents} /><MoneyRow label="Estimated commission" cents={coming.commissionCents} minus /><MoneyRow label="Expected" cents={coming.merchantPayoutCents} strong /></dl></Panel>
        <Panel title="Product sales, last 7 days"><BarList rows={dailySales(orders, 7, new Date()).map((d) => ({ label: formatDate(d.date), value: d.valueCents, text: formatRand(d.valueCents) }))} /></Panel>
        <Panel title="Best sellers"><BarList empty="Your best sellers will show after your first delivery." rows={topProducts(orders).map((p) => ({ label: p.name, value: p.quantity, text: `${p.quantity} sold` }))} /></Panel>
      </div>
    </>
  );
}
