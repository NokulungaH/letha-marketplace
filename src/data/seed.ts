import type { Business, Database, Driver, Order, OrderEvent, OrderStatus, Product, User } from '@/types';
import { progressSteps } from '@/services/orderFlow';
import { calculateFinancials, defaultSettings, estimateDistanceKm, subtotal } from '@/services/pricing';
import { seedCategories } from './categories';
import { shopSeeds } from './catalogue';
import { findSuburb, suburbIds } from './suburbs';

const MINUTE = 60_000;
const DAY = 86_400_000;
const NO_PHONE = '000 000 0000';

type DriverRow = [id: string, name: string, suburbId: string, vehicle: Driver['vehicleType'], reg: string, status: Driver['status'], online: boolean];
const driverRows: DriverRow[] = [
  ['sipho', 'Sipho Mkhize', 'umbilo', 'motorbike', 'ND 000-101', 'approved', true],
  ['ayesha', 'Ayesha Moosa', 'glenwood', 'car', 'ND 000-102', 'approved', true],
  ['johan', 'Johan Pretorius', 'montclair', 'bakkie', 'ND 000-103', 'approved', true],
  ['nomvula', 'Nomvula Shange', 'berea', 'scooter', 'ND 000-104', 'approved', true],
  ['kavir', 'Kavir Reddy', 'glenmore', 'motorbike', 'ND 000-105', 'approved', false],
  ['lerato', 'Lerato Mokoena', 'congella', 'scooter', 'ND 000-106', 'pending', false],
  ['wayne', 'Wayne Jacobs', 'sea-view', 'car', 'ND 000-107', 'suspended', false],
];

const customerRows: [id: string, name: string, email: string, street: string, suburbId: string][] = [
  ['customer', 'Nomsa Dube', 'customer@demo.co.za', '26 Bougainvillea Road', 'umbilo'],
  ['customer-2', 'Michael Fourie', 'michael@example.com', '11 Coral Tree Road', 'glenwood'],
  ['customer-3', 'Zanele Ndlovu', 'zanele@example.com', '4 Lantana Place', 'carrington-heights'],
  ['customer-4', 'Imraan Vawda', 'imraan@example.com', '73 Ridge Garden Road', 'berea'],
  ['customer-5', 'Tarryn Pillay', 'tarryn@example.com', '18 Wattle Street', 'congella'],
];

/** customer, shop, [product position, quantity], status reached, days ago, driver, instructions */
type OrderRow = [string, string, [number, number][], OrderStatus, number, string?, string?];
const orderRows: OrderRow[] = [
  ['customer', 'golden-crumb', [[0, 1], [2, 2]], 'delivered', 6, 'sipho', 'Ring the bell at the side gate.'],
  ['customer-2', 'bunny-bean', [[0, 2], [4, 1]], 'delivered', 5, 'sipho'],
  ['customer-3', 'crate-kin', [[0, 1], [2, 1]], 'delivered', 4, 'ayesha', 'Leave with the neighbour at number 6.'],
  ['customer-4', 'petal-post', [[1, 1]], 'delivered', 3, 'nomvula', 'It’s a surprise. Please don’t phone.'],
  ['customer-5', 'bunny-bean', [[2, 2], [5, 2]], 'delivered', 2, 'ayesha'],
  ['customer', 'bulwer-pharmacy', [[1, 1], [0, 1]], 'delivered', 2, 'nomvula'],
  ['customer-3', 'blok-blade', [[0, 1]], 'delivered', 1, 'sipho', 'Dogs are friendly. Hoot at the gate.'],
  ['customer-2', 'bunny-bean', [[3, 2]], 'rejected', 1],
  ['customer-4', 'paper-kite', [[3, 1]], 'cancelled', 1],
  ['customer-2', 'corner-basket', [[0, 1], [2, 2], [3, 1]], 'collected', 0, 'ayesha'],
  ['customer-5', 'fundi-hardware', [[0, 2], [2, 1]], 'preparing', 0, undefined, 'Office on the first floor. Ask for Tarryn.'],
  ['customer-3', 'bunny-bean', [[1, 1], [4, 2]], 'preparing', 0, undefined, 'Mild, please. Gate code is with the guard.'],
  ['customer', 'bunny-bean', [[0, 1], [5, 1]], 'placed', 0, undefined, 'Extra sambals if there are any.'],
  ['customer-4', 'bunny-bean', [[2, 1], [3, 1]], 'placed', 0],
];

const stepMinutes: Partial<Record<OrderStatus, number>> = {
  placed: 0, accepted: 3, preparing: 6, driver_assigned: 17, collected: 27, delivered: 41,
};

function eventsFor(status: OrderStatus, start: number): OrderEvent[] {
  const event = (s: OrderStatus, minutes: number, by: OrderEvent['by'], note?: string): OrderEvent => ({
    status: s, at: new Date(start + minutes * MINUTE).toISOString(), by, ...(note ? { note } : {}),
  });
  if (status === 'rejected') return [event('placed', 0, 'customer'), event('rejected', 4, 'merchant', 'Out of rotis for today')];
  if (status === 'cancelled') return [event('placed', 0, 'customer'), event('cancelled', 2, 'customer')];
  return progressSteps.slice(0, progressSteps.indexOf(status) + 1).map((s) =>
    event(s, stepMinutes[s] ?? 0, s === 'placed' ? 'customer' : s === 'accepted' || s === 'preparing' ? 'merchant' : 'driver'),
  );
}

/** Builds the sample marketplace. Dates count back from `now`, so the demo always looks recent. */
export function createSeed(now = new Date()): Database {
  const joined = new Date(now.getTime() - 45 * DAY).toISOString();
  const recent = new Date(now.getTime() - DAY).toISOString();

  const users: User[] = customerRows.map(([id, name, email, street, suburbId]) => ({
    id, role: 'customer', name, email, phone: NO_PHONE, address: { street, suburbId }, createdAt: joined,
  }));
  users.push({ id: 'admin', role: 'admin', name: 'Marketplace Admin', email: 'admin@demo.co.za', phone: NO_PHONE, createdAt: joined });

  const businesses: Business[] = [];
  const products: Product[] = [];
  for (const { products: rows, hours: [open, close, sunday], ...shop } of shopSeeds) {
    const email = shop.id === 'bunny-bean' ? 'merchant@demo.co.za' : `${shop.id}@example.com`;
    const ownerId = `owner-${shop.id}`;
    const createdAt = shop.status === 'pending' ? recent : joined;
    users.push({ id: ownerId, role: 'merchant', name: shop.ownerName, email, phone: NO_PHONE, createdAt });
    businesses.push({
      id: shop.id, ownerId, ownerName: shop.ownerName, name: shop.name, email, phone: NO_PHONE, categoryId: shop.categoryId,
      address: { street: shop.street, suburbId: shop.suburbId }, deliverySuburbIds: [...suburbIds], description: shop.description,
      bank: { bank: 'Demo Bank', accountHolder: shop.ownerName, accountNumber: '0000 0000' },
      documents: [{ kind: 'Owner ID', fileName: 'sample-id.pdf' }, { kind: 'Proof of address', fileName: 'sample-address.pdf' }],
      hours: Array.from({ length: 7 }, (_, day) => ({ closed: day === 0 && sunday === 'closed', open, close })),
      acceptingOrders: true, prepMinutes: shop.prepMinutes, status: shop.status, style: shop.style, createdAt,
      ...(shop.statusReason ? { statusReason: shop.statusReason } : {}),
    });
    rows.forEach(([name, description, section, rand, art, tint, soldOut], i) => products.push({
      id: `${shop.id}-${i}`, businessId: shop.id, name, description, section,
      priceCents: Math.round(rand * 100), available: !soldOut, image: { art, tint },
    }));
  }

  const drivers: Driver[] = driverRows.map(([id, name, suburbId, vehicleType, vehicleRegistration, status, available]) => {
    const email = id === 'sipho' ? 'driver@demo.co.za' : `${id}@example.com`;
    const createdAt = status === 'pending' ? recent : joined;
    users.push({ id: `user-${id}`, role: 'driver', name, email, phone: NO_PHONE, createdAt });
    const check = status === 'pending' ? 'submitted' : 'verified';
    return {
      id, userId: `user-${id}`, name, phone: NO_PHONE, email, suburbId, vehicleType, vehicleRegistration,
      licenceStatus: check, insuranceStatus: id === 'wayne' ? 'not_submitted' : check, available, status, createdAt,
      ...(status === 'suspended' ? { statusReason: 'Vehicle insurance has lapsed.' } : {}),
    };
  });

  const orders: Order[] = orderRows.map(([customerId, businessId, picks, status, daysAgo, driverId, instructions = ''], i) => {
    const customer = users.find((u) => u.id === customerId)!;
    const shop = businesses.find((b) => b.id === businessId)!;
    const items = picks.map(([position, quantity]) => {
      const product = products.find((p) => p.id === `${businessId}-${position}`)!;
      return { productId: product.id, name: product.name, unitPriceCents: product.priceCents, quantity, image: product.image };
    });
    // Today's orders started just long enough ago to reach their status; older ones are spread through past days.
    const start = daysAgo ? now.getTime() - daysAgo * DAY - i * 7 * MINUTE : now.getTime() - ((stepMinutes[status] ?? 0) + 2 + (orderRows.length - i) * 2) * MINUTE;
    const address = customer.address!;
    const distance = estimateDistanceKm(findSuburb(shop.address.suburbId)!, findSuburb(address.suburbId)!);
    const driver = drivers.find((d) => d.id === driverId);
    return {
      id: `order-${1001 + i}`, number: `L-${1001 + i}`, customerId, customerName: customer.name, customerPhone: NO_PHONE,
      businessId, businessName: shop.name, collectionAddress: shop.address, deliveryAddress: address, instructions, items,
      money: calculateFinancials(subtotal(items), distance, defaultSettings), paymentMethod: i % 3 ? 'demo_card' : 'demo_eft',
      status, declinedByDriverIds: [], events: eventsFor(status, start), createdAt: new Date(start).toISOString(),
      ...(driver ? { driverId: driver.id, driverName: driver.name } : {}),
    };
  });

  return { users, businesses, products, drivers, orders, categories: structuredClone(seedCategories), settings: structuredClone(defaultSettings) };
}
