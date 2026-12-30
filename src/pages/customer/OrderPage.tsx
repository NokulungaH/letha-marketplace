import { useLocation, useParams } from 'react-router-dom';
import { CustomerTotals, ItemList, RouteDetails, Timeline, placedAt } from '@/components/OrderParts';
import { Button, Empty, LinkButton, Notice, PageTitle, Panel } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { cancelOrder, simulateNextStep } from '@/services/marketplace';
import { isActive, nextStep, statusLabels } from '@/services/orderFlow';
import type { OrderStatus } from '@/types';

const headlines: Record<OrderStatus, string> = {
  placed: 'Waiting for the shop to accept', accepted: 'The shop has your order', preparing: 'Your order is being prepared',
  driver_assigned: 'A driver is heading to the shop', collected: 'Your order is on its way', delivered: 'Delivered. Enjoy!',
  rejected: 'The shop couldn’t take this order', cancelled: 'This order was cancelled',
};

export function OrderPage() {
  const { orderId } = useParams();
  const { db, user, run } = useMarketplace();
  const justPlaced = Boolean((useLocation().state as { placed?: boolean } | null)?.placed);
  const order = db.orders.find((o) => o.id === orderId && o.customerId === user?.id);
  usePageTitle(order ? `Order ${order.number}` : 'Order not found');
  if (!order) return <div className="mx-auto max-w-2xl px-4 py-16"><h1 className="sr-only">Order not found</h1><Empty title="We can’t find that order" action={<LinkButton to="/orders">See your orders</LinkButton>}>It may belong to another demo account.</Empty></div>;
  const next = nextStep(order.status);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {justPlaced && <div className="mb-6" data-testid="confirmation"><Notice tone="good"><strong>Demo order {order.number} is placed.</strong> {order.businessName} has been asked to accept it. No payment was taken.</Notice></div>}
      <PageTitle title={headlines[order.status]}>{placedAt(order)}</PageTitle>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-6">
          <Panel title="Progress">
            <Timeline order={order} />
            {order.driverName && isActive(order) && <p className="mt-4 border-t border-line pt-4">Your driver is <strong>{order.driverName}</strong>. Live maps aren’t part of this demo.</p>}
          </Panel>
          {next && (
            <section className="rounded-lg border-2 border-dashed border-ink/30 p-4">
              <h2 className="text-lg">Demo control</h2>
              <p className="mt-1 text-soft">Skip ahead without switching to the shop or driver. The next step is “{statusLabels[next]}”.</p>
              <Button variant="secondary" className="mt-3" onClick={() => run((data, actor) => simulateNextStep(data, actor, order.id))}>Simulate next step</Button>
            </section>
          )}
          {order.status === 'placed' && <Button variant="danger" onClick={() => run((data, actor) => cancelOrder(data, actor, order.id), 'Order cancelled')}>Cancel order</Button>}
        </div>
        <div className="space-y-6">
          <Panel title="Your items"><ItemList items={order.items} /><div className="mt-3 border-t border-line pt-3"><CustomerTotals money={order.money} /></div><p className="mt-3 text-sm text-soft">{order.paymentMethod === 'demo_card' ? 'Demo card' : 'Demo instant EFT'}. No real payment was made.</p></Panel>
          <Panel title="Delivery"><RouteDetails order={order} /></Panel>
        </div>
      </div>
    </div>
  );
}
