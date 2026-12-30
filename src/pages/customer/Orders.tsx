import { Link } from 'react-router-dom';
import { Empty, LinkButton, OrderBadge, PageTitle } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { isActive } from '@/services/orderFlow';
import type { Order } from '@/types';
import { formatDateTime, formatRand } from '@/utils/format';

function OrderRows({ orders }: { orders: Order[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {orders.map((o) => (
        <li key={o.id} className="relative py-4 hover:bg-brand-tint/50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link to={`/orders/${o.id}`} className="font-display text-lg font-bold after:absolute after:inset-0">{o.businessName}</Link>
            <OrderBadge status={o.status} />
          </div>
          <p>{o.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}</p>
          <p className="text-soft">{o.number}, {formatDateTime(o.createdAt)}, {formatRand(o.money.totalCents)}</p>
        </li>
      ))}
    </ul>
  );
}

export function Orders() {
  usePageTitle('Your orders');
  const { db, user } = useMarketplace();
  const mine = db.orders.filter((o) => o.customerId === user?.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const active = mine.filter(isActive);
  const past = mine.filter((o) => !isActive(o));
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
      <PageTitle title="Your orders" />
      {mine.length === 0 && <Empty title="No orders yet" action={<LinkButton to="/shops">Browse shops</LinkButton>}>Orders you place will show here with their progress.</Empty>}
      {active.length > 0 && <section><h2 className="mb-2 text-2xl">On the go</h2><OrderRows orders={active} /></section>}
      {past.length > 0 && <section><h2 className="mb-2 text-2xl">Past orders</h2><OrderRows orders={past} /></section>}
    </div>
  );
}
