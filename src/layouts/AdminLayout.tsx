import { Bike, ClipboardList, LayoutDashboard, SlidersHorizontal, Store, Users, WalletCards } from 'lucide-react';
import { useMarketplace } from '@/context/MarketplaceContext';
import { PortalShell } from './PortalShell';

export function AdminLayout() {
  const { db, user } = useMarketplace();
  const pending = (list: { status: string }[]) => list.filter((x) => x.status === 'pending').length;
  return (
    <PortalShell area="Administration" title={user?.name ?? ''} links={[
      { to: '/admin', label: 'Overview', icon: LayoutDashboard },
      { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
      { to: '/admin/businesses', label: 'Businesses', icon: Store, count: pending(db.businesses) },
      { to: '/admin/drivers', label: 'Drivers', icon: Bike, count: pending(db.drivers) },
      { to: '/admin/customers', label: 'Customers', icon: Users },
      { to: '/admin/finance', label: 'Finance', icon: WalletCards },
      { to: '/admin/settings', label: 'Settings', icon: SlidersHorizontal },
    ]} />
  );
}
