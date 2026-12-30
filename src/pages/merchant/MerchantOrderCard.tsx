import { useState } from 'react';
import { ItemList, placedAt } from '@/components/OrderParts';
import { ReasonDialog } from '@/components/ReasonDialog';
import { Button, OrderBadge } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { merchantUpdateOrder } from '@/services/marketplace';
import type { Order, OrderStatus } from '@/types';
import { formatRand } from '@/utils/format';

const waitingText: Partial<Record<OrderStatus, string>> = {
  preparing: 'Drivers can see this order. Waiting for one to accept.',
  driver_assigned: 'is on the way to collect.',
  collected: 'has the order and is on the way to the customer.',
};

export function MerchantOrderCard({ order }: { order: Order }) {
  const { run } = useMarketplace();
  const [rejecting, setRejecting] = useState(false);
  const move = (to: OrderStatus, note?: string) => run((db, user) => merchantUpdateOrder(db, user, order.id, to, note), `${order.number} updated`);
  const waiting = waitingText[order.status];
  const reason = order.events.at(-1)?.note;
  return (
    <article className="rounded-lg border border-line bg-white p-4" data-testid={`order-${order.number}`}>
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg">{order.customerName}</h3><OrderBadge status={order.status} /></div>
      <p className="text-soft">{placedAt(order)}</p>
      <ItemList items={order.items} />
      <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 border-t border-line pt-3">
        <div className="flex gap-2"><dt className="text-soft">Items</dt><dd className="font-semibold">{formatRand(order.money.subtotalCents)}</dd></div>
        <div className="flex gap-2"><dt className="text-soft">You receive after commission</dt><dd className="font-semibold">{formatRand(order.money.merchantNetCents)}</dd></div>
      </dl>
      {order.status === 'placed' && <div className="mt-4 flex gap-3"><Button onClick={() => move('accepted')}>Accept order</Button><Button variant="danger" onClick={() => setRejecting(true)}>Decline</Button></div>}
      {order.status === 'accepted' && <Button className="mt-4" onClick={() => move('preparing')}>Start preparing</Button>}
      {waiting && <p className="mt-3">{order.driverName && `${order.driverName} `}{waiting}</p>}
      {order.status === 'rejected' && reason && <p className="mt-3">Reason given: {reason}</p>}
      {rejecting && <ReasonDialog title={`Decline ${order.number}?`} text="The customer will see your reason." confirm="Decline order" onConfirm={(note) => move('rejected', note)} onClose={() => setRejecting(false)} />}
    </article>
  );
}
