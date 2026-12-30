import { useMarketplace } from '@/context/MarketplaceContext';
import { ownBusiness } from '@/services/marketplace';

/** MerchantLayout redirects accounts without a shop, so pages inside it always have one. */
export function useMyShop() {
  const { db, user, run } = useMarketplace();
  const business = ownBusiness(db, user)!;
  return {
    db, run, business,
    orders: db.orders.filter((o) => o.businessId === business.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    products: db.products.filter((p) => p.businessId === business.id),
  };
}
