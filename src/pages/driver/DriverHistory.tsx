import { Empty, PageTitle, Stats } from '@/components/ui';
import { suburbName } from '@/data/suburbs';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatDateTime, formatKm, formatPercent, formatRand } from '@/utils/format';
import { useMyDriver } from './useMyDriver';

export function DriverHistory() {
  usePageTitle('Earnings');
  const { db, delivered, earnedCents } = useMyDriver();
  const km = delivered.reduce((sum, o) => sum + o.money.distanceKm, 0);
  return (
    <div className="space-y-6">
      <PageTitle title="Earnings and history">Estimates only. Drivers currently get {formatPercent(db.settings.driverShareRate)} of each delivery fee.</PageTitle>
      <Stats items={[
        { label: 'Estimated earnings', value: formatRand(earnedCents) },
        { label: 'Deliveries', value: String(delivered.length) },
        { label: 'Average per delivery', value: formatRand(delivered.length ? Math.round(earnedCents / delivered.length) : 0) },
        { label: 'Distance', value: formatKm(km), note: 'Shop to customer' },
      ]} />
      {delivered.length === 0 ? <Empty title="No deliveries yet">Finished deliveries and what you earned will show here.</Empty> : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-white">
          {delivered.map((o) => (
            <li key={o.id} className="flex items-center justify-between gap-4 p-4">
              <div><p className="font-semibold">{o.businessName} to {suburbName(o.deliveryAddress.suburbId)}</p><p className="text-soft">{o.number}, {formatDateTime(o.events.at(-1)!.at)}, {formatKm(o.money.distanceKm)}</p></div>
              <p className="font-display text-xl font-bold">{formatRand(o.money.driverPayoutCents)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
