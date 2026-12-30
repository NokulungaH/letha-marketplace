import { ItemList, RouteDetails } from '@/components/OrderParts';
import { Button, Empty, OrderBadge, PageTitle, Panel, Stats, Switch } from '@/components/ui';
import { usePageTitle } from '@/hooks/usePageTitle';
import { acceptDelivery, activeDelivery, declineDelivery, driverUpdateOrder, openRequests, setDriverAvailable } from '@/services/marketplace';
import { formatKm, formatRand } from '@/utils/format';
import { useMyDriver } from './useMyDriver';

export function DriverDeliveries() {
  usePageTitle('Deliveries');
  const { db, run, driver, delivered, earnedCents } = useMyDriver();
  const current = activeDelivery(db, driver);
  const requests = driver.status === 'approved' && driver.available ? openRequests(db, driver) : [];
  return (
    <div className="space-y-6">
      <PageTitle title="Deliveries" action={
        <div className="flex items-center gap-3 rounded-lg border border-line bg-white px-4 py-1">
          <strong>{driver.available ? 'You’re online' : 'You’re offline'}</strong>
          <Switch label="Available for deliveries" checked={driver.available} disabled={driver.status !== 'approved'} onChange={(on) => run((d, u) => setDriverAvailable(d, u, on), on ? 'You’re online' : 'You’re offline')} />
        </div>} />

      {current && (
        <Panel title="Current delivery" action={<OrderBadge status={current.status} />} className="border-2 border-brand!">
          <div className="grid gap-6 md:grid-cols-2">
            <RouteDetails order={current} />
            <div>
              <p className="text-soft">Order {current.number}. You earn</p>
              <p className="font-display text-4xl font-bold">{formatRand(current.money.driverPayoutCents)}</p>
              <ItemList items={current.items} />
              {current.status === 'driver_assigned'
                ? <Button className="mt-3 w-full" onClick={() => run((d, u) => driverUpdateOrder(d, u, current.id, 'collected'), 'Marked as collected')}>I’ve collected it</Button>
                : <Button className="mt-3 w-full" onClick={() => run((d, u) => driverUpdateOrder(d, u, current.id, 'delivered'), 'Delivered. Nice work.')}>I’ve delivered it</Button>}
            </div>
          </div>
        </Panel>
      )}

      <section>
        <h2 className="mb-3 text-2xl">Delivery requests</h2>
        {!driver.available ? <Empty title="You’re offline">{driver.status === 'approved' ? 'Switch yourself online to see delivery requests.' : 'You can go online once your account is approved.'}</Empty>
          : requests.length === 0 ? <Empty title="No requests right now">A request appears when a shop starts preparing an order.</Empty>
          : <div className="grid items-start gap-4 lg:grid-cols-2">
              {requests.map((order) => (
                <article key={order.id} data-testid={`request-${order.number}`} className="rounded-lg border border-line bg-white p-4">
                  <div className="mb-3 flex items-end justify-between border-b border-line pb-3"><h3 className="text-3xl">{formatRand(order.money.driverPayoutCents)}<span className="sr-only"> for order {order.number}</span></h3><p className="text-soft">about {formatKm(order.money.distanceKm)}</p></div>
                  <RouteDetails order={order} />
                  <div className="mt-4 flex gap-3"><Button disabled={Boolean(current)} onClick={() => run((d, u) => acceptDelivery(d, u, order.id), 'Delivery accepted')}>Accept</Button><Button variant="secondary" onClick={() => run((d, u) => declineDelivery(d, u, order.id), 'Request declined')}>Decline</Button></div>
                  {current && <p className="mt-2 text-sm text-soft">Finish your current delivery to accept this one.</p>}
                </article>
              ))}
            </div>}
      </section>
      <Stats items={[
        { label: 'Deliveries completed', value: String(delivered.length) },
        { label: 'Estimated earnings', value: formatRand(earnedCents), note: 'Before fuel and other costs' },
      ]} />
    </div>
  );
}
