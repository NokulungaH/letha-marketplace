import { ChartColumn, ClipboardList, LayoutDashboard, Package, Settings } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { AccountBadge, Notice } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { ownBusiness } from '@/services/marketplace';
import { PortalShell } from './PortalShell';

export function MerchantLayout() {
  const { db, user } = useMarketplace();
  const business = ownBusiness(db, user);
  if (!business) return <Navigate to="/sell" replace />;
  const waiting = db.orders.filter((o) => o.businessId === business.id && o.status === 'placed').length;
  const banners = {
    pending: 'Your application is waiting for approval. You can set up products and hours now. Customers will see your shop once an administrator approves it.',
    rejected: `Your application wasn’t approved. ${business.statusReason ?? ''}`,
    suspended: `Your shop is suspended and hidden from customers. ${business.statusReason ?? ''} You can still finish open orders.`,
  };
  return (
    <PortalShell area="Merchant portal" title={business.name} status={<AccountBadge status={business.status} />}
      banner={business.status !== 'approved' && <Notice tone={business.status === 'pending' ? 'wait' : 'bad'}>{banners[business.status]}</Notice>}
      links={[
        { to: '/merchant', label: 'Overview', icon: LayoutDashboard },
        { to: '/merchant/orders', label: 'Orders', icon: ClipboardList, count: waiting },
        { to: '/merchant/products', label: 'Products', icon: Package },
        { to: '/merchant/sales', label: 'Sales', icon: ChartColumn },
        { to: '/merchant/settings', label: 'Shop settings', icon: Settings },
      ]} />
  );
}
