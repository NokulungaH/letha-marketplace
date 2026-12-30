import { Bike, History, IdCard } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { AccountBadge, Notice } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { ownDriver } from '@/services/marketplace';
import { PortalShell } from './PortalShell';

export function DriverLayout() {
  const { db, user } = useMarketplace();
  const driver = ownDriver(db, user);
  if (!driver) return <Navigate to="/drive" replace />;
  const banners = {
    pending: 'Your application is waiting for approval. Delivery requests appear once an administrator approves you.',
    rejected: `Your application wasn’t approved. ${driver.statusReason ?? ''}`,
    suspended: `Your account is suspended. ${driver.statusReason ?? ''}`,
  };
  return (
    <PortalShell area="Driver portal" title={driver.name} status={<AccountBadge status={driver.status} />}
      banner={driver.status !== 'approved' && <Notice tone={driver.status === 'pending' ? 'wait' : 'bad'}>{banners[driver.status]}</Notice>}
      links={[
        { to: '/driver', label: 'Deliveries', icon: Bike },
        { to: '/driver/history', label: 'Earnings', icon: History },
        { to: '/driver/profile', label: 'Profile', icon: IdCard },
      ]} />
  );
}
