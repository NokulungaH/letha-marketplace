import { useMarketplace } from '@/context/MarketplaceContext';
import { ownDriver } from '@/services/marketplace';

/** DriverLayout redirects accounts without a driver profile, so pages inside it always have one. */
export function useMyDriver() {
  const { db, user, run } = useMarketplace();
  const driver = ownDriver(db, user)!;
  const delivered = db.orders
    .filter((o) => o.driverId === driver.id && o.status === 'delivered')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return { db, run, driver, delivered, earnedCents: delivered.reduce((sum, o) => sum + o.money.driverPayoutCents, 0) };
}
