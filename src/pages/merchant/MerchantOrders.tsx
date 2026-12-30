import { useState } from 'react';
import { Empty, PageTitle, Tabs } from '@/components/ui';
import { usePageTitle } from '@/hooks/usePageTitle';
import type { Order } from '@/types';
import { MerchantOrderCard } from './MerchantOrderCard';
import { useMyShop } from './useMyShop';

const groups = {
  new: { label: 'New', has: (o: Order) => o.status === 'placed' },
  active: { label: 'In progress', has: (o: Order) => ['accepted', 'preparing', 'driver_assigned', 'collected'].includes(o.status) },
  completed: { label: 'Completed', has: (o: Order) => o.status === 'delivered' },
  closed: { label: 'Declined or cancelled', has: (o: Order) => o.status === 'rejected' || o.status === 'cancelled' },
};
type Group = keyof typeof groups;

export function MerchantOrders() {
  usePageTitle('Merchant orders');
  const { orders } = useMyShop();
  const [group, setGroup] = useState<Group>('new');
  const shown = orders.filter(groups[group].has);
  return (
    <>
      <PageTitle title="Orders" />
      <Tabs label="Filter orders" value={group} onChange={setGroup} options={(Object.keys(groups) as Group[]).map((value) => ({ value, label: groups[value].label, count: orders.filter(groups[value].has).length }))} />
      {shown.length ? <div className="grid items-start gap-4 xl:grid-cols-2">{shown.map((o) => <MerchantOrderCard key={o.id} order={o} />)}</div> : <Empty title="No orders here">Orders move between these lists as you update them.</Empty>}
    </>
  );
}
