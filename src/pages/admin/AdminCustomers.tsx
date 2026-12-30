import { PageTitle } from '@/components/ui';
import { addressText } from '@/components/OrderParts';
import { useMarketplace } from '@/context/MarketplaceContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { deliveredOrders, summarise } from '@/services/reporting';
import { formatDate, formatRand, plural } from '@/utils/format';

export function AdminCustomers() {
  usePageTitle('Customers');
  const { db } = useMarketplace();
  const customers = db.users.filter((u) => u.role === 'customer');
  return (
    <>
      <PageTitle title="Customers">{plural(customers.length, 'registered customer')}. All fictional unless you added them.</PageTitle>
      <ul className="divide-y divide-line rounded-lg border border-line bg-white">
        {customers.map((c) => {
          const orders = db.orders.filter((o) => o.customerId === c.id);
          return (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 p-4">
              <div className="min-w-0"><p className="font-semibold">{c.name}</p><p className="break-words text-soft">{c.email}{c.address && `, ${addressText(c.address)}`}</p></div>
              <p className="sm:text-right">{plural(orders.length, 'order')}, {formatRand(summarise(deliveredOrders(orders)).customerPaidCents)} spent<span className="block text-sm text-soft">Joined {formatDate(c.createdAt)}</span></p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
