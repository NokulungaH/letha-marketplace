import type {
  AccountStatus, Address, Business, Cart, Category, CheckStatus, Database, DemoBankDetails, DemoDocument,
  Driver, Order, OrderStatus, Product, Role, Settings, User, VehicleType, WeekHours,
} from '@/types';
import { DomainError } from '@/utils/errors';
import { newId } from '@/utils/id';
import { viewCart } from './cart';
import { availability, validateHours } from './hours';
import { isActive, nextStep, transition } from './orderFlow';
import { calculateFinancials, estimateDistanceKm, subtotal, validateSettings } from './pricing';
import type { Changes } from './store';
import { findSuburb } from '@/data/suburbs';

/**
 * Every action in the marketplace. Each one takes the current data and the
 * signed-in user, checks the rules and returns the records to save. Nothing in
 * here knows about React or LocalStorage, so it can move to a server unchanged.
 */
export type Actor = User | null;

const mustFind = <T extends { id: string }>(list: T[], id: string, label: string): T => {
  const found = list.find((item) => item.id === id);
  if (!found) throw new DomainError(`That ${label} no longer exists.`);
  return found;
};

function requireRole(actor: Actor, role: Role): User {
  if (actor?.role !== role) throw new DomainError(`Sign in as ${role === 'admin' ? 'an administrator' : `a ${role}`} to do that.`);
  return actor;
}

export const ownBusiness = (db: Database, actor: Actor): Business | null =>
  (actor?.role === 'merchant' && db.businesses.find((b) => b.ownerId === actor.id)) || null;

export const ownDriver = (db: Database, actor: Actor): Driver | null =>
  (actor?.role === 'driver' && db.drivers.find((d) => d.userId === actor.id)) || null;

function requireBusiness(db: Database, actor: Actor): Business {
  requireRole(actor, 'merchant');
  const business = ownBusiness(db, actor);
  if (!business) throw new DomainError('No shop is linked to this account.');
  return business;
}

function requireDriver(db: Database, actor: Actor): Driver {
  requireRole(actor, 'driver');
  const driver = ownDriver(db, actor);
  if (!driver) throw new DomainError('No driver profile is linked to this account.');
  return driver;
}

// ---------------------------------------------------------------- Registration

export interface PersonInput { name: string; email: string; phone: string }

function newUser(db: Database, role: Role, input: PersonInput, now: Date, address?: Address): User {
  const email = input.email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    throw new DomainError('An account with that email already exists. Sign in instead.');
  }
  return {
    id: newId('user'), role, name: input.name.trim(), email, phone: input.phone.trim(), createdAt: now.toISOString(),
    ...(address ? { address } : {}),
  };
}

export function registerCustomer(db: Database, input: PersonInput & { address: Address }, now = new Date()) {
  const user = newUser(db, 'customer', input, now, input.address);
  return { user, changes: { users: [user] } satisfies Changes };
}

export interface BusinessInput extends PersonInput {
  businessName: string;
  categoryId: string;
  address: Address;
  deliverySuburbIds: string[];
  description: string;
  bank: DemoBankDetails;
  documents: DemoDocument[];
}

export const standardHours = (): WeekHours =>
  Array.from({ length: 7 }, (_, day) => ({ closed: day === 0, open: '08:00', close: '17:00' }));

export function registerBusiness(db: Database, input: BusinessInput, now = new Date()) {
  if (input.deliverySuburbIds.length === 0) throw new DomainError('Choose at least one suburb to deliver to.');
  if (!db.categories.some((c) => c.id === input.categoryId && c.active)) throw new DomainError('Choose a category from the list.');
  const user = newUser(db, 'merchant', input, now);
  const business: Business = {
    id: newId('shop'), ownerId: user.id, ownerName: user.name, name: input.businessName.trim(), email: user.email,
    phone: user.phone, categoryId: input.categoryId, address: input.address, deliverySuburbIds: input.deliverySuburbIds,
    description: input.description.trim(), bank: input.bank, documents: input.documents, hours: standardHours(),
    acceptingOrders: true, prepMinutes: 25, status: 'pending',
    style: { wall: '#dbe7ee', awning: '#2f5d7c', parapet: 'step' }, createdAt: now.toISOString(),
  };
  return { user, changes: { users: [user], businesses: [business] } satisfies Changes };
}

export interface DriverInput extends PersonInput {
  suburbId: string;
  vehicleType: VehicleType;
  vehicleRegistration: string;
  licenceStatus: CheckStatus;
  insuranceStatus: CheckStatus;
}

export function registerDriver(db: Database, input: DriverInput, now = new Date()) {
  const user = newUser(db, 'driver', input, now);
  const claim = (status: CheckStatus): CheckStatus => (status === 'not_submitted' ? 'not_submitted' : 'submitted');
  const driver: Driver = {
    id: newId('driver'), userId: user.id, name: user.name, phone: user.phone, email: user.email, suburbId: input.suburbId,
    vehicleType: input.vehicleType, vehicleRegistration: input.vehicleRegistration.trim().toUpperCase(),
    licenceStatus: claim(input.licenceStatus), insuranceStatus: claim(input.insuranceStatus),
    available: false, status: 'pending', createdAt: now.toISOString(),
  };
  return { user, changes: { users: [user], drivers: [driver] } satisfies Changes };
}

// ---------------------------------------------------------------- Orders

/** Distance from a shop to a suburb, or the reason it can't deliver there. */
export function deliveryQuote(business: Business, suburbId: string, settings: Settings, subtotalCents = 0) {
  const from = findSuburb(business.address.suburbId);
  const to = findSuburb(suburbId);
  if (!from || !to) return { ok: false as const, reason: 'Choose a delivery suburb.' };
  if (!business.deliverySuburbIds.includes(suburbId)) {
    return { ok: false as const, reason: `${business.name} doesn’t deliver to ${to.name}.` };
  }
  try {
    return { ok: true as const, money: calculateFinancials(subtotalCents, estimateDistanceKm(from, to), settings) };
  } catch {
    return { ok: false as const, reason: `${to.name} is too far from ${business.name}.` };
  }
}

export interface CheckoutInput {
  cart: Cart;
  address: Address;
  phone: string;
  instructions: string;
  paymentMethod: Order['paymentMethod'];
}

export function placeOrder(db: Database, actor: Actor, input: CheckoutInput, now = new Date()) {
  const customer = requireRole(actor, 'customer');
  const { business, items, missing } = viewCart(input.cart, db);
  if (!business || items.length === 0) throw new DomainError('Your cart is empty.');
  if (missing > 0) throw new DomainError('Something in your cart is no longer sold. Review your cart first.');
  const soldOut = items.find((item) => !item.available);
  if (soldOut) throw new DomainError(`${soldOut.name} has sold out. Remove it to continue.`);
  const open = availability(business, db.settings, now);
  if (!open.canOrder) throw new DomainError(`${business.name} can’t take orders right now (${open.label.toLowerCase()}).`);
  if (!input.address.street.trim()) throw new DomainError('Enter a delivery address.');
  const quote = deliveryQuote(business, input.address.suburbId, db.settings, subtotal(items));
  if (!quote.ok) throw new DomainError(quote.reason);

  const at = now.toISOString();
  const highest = Math.max(1000, ...db.orders.map((o) => Number(o.number.replace(/\D/g, '')) || 0));
  const order: Order = {
    id: newId('order'), number: `L-${highest + 1}`, customerId: customer.id, customerName: customer.name,
    customerPhone: input.phone.trim(), businessId: business.id, businessName: business.name,
    collectionAddress: business.address, deliveryAddress: { ...input.address, street: input.address.street.trim() },
    instructions: input.instructions.trim(), items: items.map(({ available: _available, ...item }) => item),
    money: quote.money, paymentMethod: input.paymentMethod, status: 'placed', declinedByDriverIds: [],
    events: [{ status: 'placed', at, by: 'customer' }], createdAt: at,
  };
  return { order, changes: { orders: [order] } satisfies Changes };
}

export function cancelOrder(db: Database, actor: Actor, orderId: string, now = new Date()): Changes {
  const order = mustFind(db.orders, orderId, 'order');
  if (actor?.role !== 'admin' && !(actor?.role === 'customer' && order.customerId === actor.id)) {
    throw new DomainError('You can only cancel your own orders.');
  }
  return { orders: [transition(order, 'cancelled', actor.role, now.toISOString())] };
}

export function merchantUpdateOrder(
  db: Database, actor: Actor, orderId: string, to: OrderStatus, note?: string, now = new Date(),
): Changes {
  const business = requireBusiness(db, actor);
  const order = mustFind(db.orders, orderId, 'order');
  if (order.businessId !== business.id) throw new DomainError('That order belongs to another shop.');
  return { orders: [transition(order, to, 'merchant', now.toISOString(), note)] };
}

/** Requests this driver may take: being prepared, no driver yet, not already declined. */
export const openRequests = (db: Database, driver: Driver): Order[] =>
  db.orders.filter((o) => o.status === 'preparing' && !o.driverId && !o.declinedByDriverIds.includes(driver.id));

export const activeDelivery = (db: Database, driver: Driver): Order | undefined =>
  db.orders.find((o) => o.driverId === driver.id && isActive(o));

export function acceptDelivery(db: Database, actor: Actor, orderId: string, now = new Date()): Changes {
  const driver = requireDriver(db, actor);
  if (driver.status !== 'approved') throw new DomainError('Your driver account isn’t approved for deliveries.');
  if (!driver.available) throw new DomainError('Go online before accepting a delivery.');
  if (activeDelivery(db, driver)) throw new DomainError('Finish your current delivery before accepting another.');
  const order = mustFind(db.orders, orderId, 'order');
  if (order.driverId) throw new DomainError('Another driver has already taken this delivery.');
  const updated = transition(order, 'driver_assigned', 'driver', now.toISOString());
  return { orders: [{ ...updated, driverId: driver.id, driverName: driver.name }] };
}

export function declineDelivery(db: Database, actor: Actor, orderId: string): Changes {
  const driver = requireDriver(db, actor);
  const order = mustFind(db.orders, orderId, 'order');
  return { orders: [{ ...order, declinedByDriverIds: [...new Set([...order.declinedByDriverIds, driver.id])] }] };
}

export function driverUpdateOrder(
  db: Database, actor: Actor, orderId: string, to: 'collected' | 'delivered', now = new Date(),
): Changes {
  const driver = requireDriver(db, actor);
  const order = mustFind(db.orders, orderId, 'order');
  if (order.driverId !== driver.id) throw new DomainError('That delivery belongs to another driver.');
  return { orders: [transition(order, to, 'driver', now.toISOString())] };
}

/** Lets a customer watch an order move without switching roles. Clearly labelled as a demo control. */
export function simulateNextStep(db: Database, actor: Actor, orderId: string, now = new Date()): Changes {
  const order = mustFind(db.orders, orderId, 'order');
  if (actor?.role !== 'customer' || order.customerId !== actor.id) throw new DomainError('You can only simulate your own orders.');
  const to = nextStep(order.status);
  if (!to) throw new DomainError('This order has already finished.');
  const updated = transition(order, to, 'simulation', now.toISOString());
  if (to !== 'driver_assigned') return { orders: [updated] };
  const driver = db.drivers.find((d) => d.status === 'approved' && d.available && !activeDelivery(db, d));
  if (!driver) throw new DomainError('Every demo driver is busy or offline. Sign in as a driver to finish a delivery first.');
  return { orders: [{ ...updated, driverId: driver.id, driverName: driver.name }] };
}

// ---------------------------------------------------------------- Merchant tools

export type ProductInput = Omit<Product, 'id' | 'businessId'>;

export function saveProduct(db: Database, actor: Actor, input: ProductInput, productId?: string): Changes {
  const business = requireBusiness(db, actor);
  if (!input.name.trim()) throw new DomainError('Enter a product name.');
  if (!Number.isInteger(input.priceCents) || input.priceCents <= 0) throw new DomainError('The price must be more than R0.');
  if (productId && mustFind(db.products, productId, 'product').businessId !== business.id) {
    throw new DomainError('That product belongs to another shop.');
  }
  return { products: [{ ...input, name: input.name.trim(), id: productId ?? newId('product'), businessId: business.id }] };
}

export function deleteProduct(db: Database, actor: Actor, productId: string): Changes {
  const business = requireBusiness(db, actor);
  if (mustFind(db.products, productId, 'product').businessId !== business.id) {
    throw new DomainError('That product belongs to another shop.');
  }
  return { remove: [{ collection: 'products', id: productId }] };
}

export type BusinessSettingsInput = Partial<
  Pick<Business, 'hours' | 'acceptingOrders' | 'prepMinutes' | 'description' | 'phone' | 'deliverySuburbIds'>
>;

export function updateBusiness(db: Database, actor: Actor, input: BusinessSettingsInput): Changes {
  const business = requireBusiness(db, actor);
  if (input.hours) validateHours(input.hours);
  if (input.deliverySuburbIds?.length === 0) throw new DomainError('Choose at least one suburb to deliver to.');
  if (input.prepMinutes !== undefined && !(input.prepMinutes >= 5 && input.prepMinutes <= 240)) {
    throw new DomainError('Preparation time must be between 5 and 240 minutes.');
  }
  return { businesses: [{ ...business, ...input }] };
}

// ---------------------------------------------------------------- Driver tools

export function setDriverAvailable(db: Database, actor: Actor, available: boolean): Changes {
  const driver = requireDriver(db, actor);
  if (available && driver.status !== 'approved') throw new DomainError('You can go online once your account is approved.');
  return { drivers: [{ ...driver, available }] };
}

// ---------------------------------------------------------------- Administrator tools

const reviewMoves: Record<AccountStatus, AccountStatus[]> = {
  pending: ['approved', 'rejected'],
  approved: ['suspended'],
  rejected: ['approved'],
  suspended: ['approved'],
};

export const canReview = (from: AccountStatus, to: AccountStatus): boolean => reviewMoves[from].includes(to);

function assertReview(from: AccountStatus, to: AccountStatus): void {
  if (!canReview(from, to)) throw new DomainError(`An account that is ${from} can’t be changed to ${to}.`);
}

const withStatus = <T extends { status: AccountStatus; statusReason?: string }>(record: T, status: AccountStatus, reason?: string): T => {
  const { statusReason: _old, ...rest } = record;
  return { ...rest, status, ...(reason ? { statusReason: reason } : {}) } as T;
};

export function reviewBusiness(db: Database, actor: Actor, id: string, status: AccountStatus, reason?: string): Changes {
  requireRole(actor, 'admin');
  const business = mustFind(db.businesses, id, 'business');
  assertReview(business.status, status);
  return { businesses: [withStatus(business, status, reason)] };
}

export function reviewDriver(
  db: Database, actor: Actor, id: string, status: AccountStatus, reason?: string, now = new Date(),
): Changes {
  requireRole(actor, 'admin');
  const driver = mustFind(db.drivers, id, 'driver');
  assertReview(driver.status, status);
  const updated = withStatus(driver, status, reason);
  if (status === 'approved') return { drivers: [updated] };

  // A suspended driver can't act, so hand an uncollected order back to other drivers.
  const order = activeDelivery(db, driver);
  if (order?.status === 'collected') {
    throw new DomainError(`${driver.name} is carrying order ${order.number}. Wait until it is delivered.`);
  }
  const changes: Changes = { drivers: [{ ...updated, available: false }] };
  if (order) {
    const { driverId: _id, driverName: _name, ...released } = transition(
      order, 'preparing', 'admin', now.toISOString(), 'Looking for another driver',
    );
    changes.orders = [released];
  }
  return changes;
}

export function setDriverCheck(
  db: Database, actor: Actor, id: string, check: 'licenceStatus' | 'insuranceStatus', status: CheckStatus,
): Changes {
  requireRole(actor, 'admin');
  return { drivers: [{ ...mustFind(db.drivers, id, 'driver'), [check]: status }] };
}

export function saveCategory(db: Database, actor: Actor, input: Omit<Category, 'id'>, id?: string): Changes {
  requireRole(actor, 'admin');
  const name = input.name.trim();
  if (!name) throw new DomainError('Enter a category name.');
  if (db.categories.some((c) => c.id !== id && c.name.toLowerCase() === name.toLowerCase())) {
    throw new DomainError('There is already a category with that name.');
  }
  return { categories: [{ ...input, name, id: id ?? newId('category') }] };
}

export function deleteCategory(db: Database, actor: Actor, id: string): Changes {
  requireRole(actor, 'admin');
  const used = db.businesses.filter((b) => b.categoryId === id).length;
  if (used > 0) throw new DomainError('Businesses still use this category. Hide it instead of deleting it.');
  return { remove: [{ collection: 'categories', id }] };
}

export function updateSettings(actor: Actor, settings: Settings): Changes {
  requireRole(actor, 'admin');
  validateSettings(settings);
  return { settings };
}

// ---------------------------------------------------------------- Browsing

/** What the public may see: approved shops in categories that are switched on. */
export function visibleBusinesses(db: Database): Business[] {
  const live = new Set(db.categories.filter((c) => c.active).map((c) => c.id));
  return db.businesses.filter((b) => b.status === 'approved' && live.has(b.categoryId));
}

export interface SearchResult { business: Business; matches: Product[] }

/** Every word must appear in the shop's own details, or in one of its products. */
export function searchMarketplace(db: Database, query: string, categoryId?: string): SearchResult[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = (...text: string[]) => {
    const haystack = text.join(' ').toLowerCase();
    return words.every((word) => haystack.includes(word));
  };
  const results: SearchResult[] = [];
  for (const business of visibleBusinesses(db)) {
    if (categoryId && business.categoryId !== categoryId) continue;
    const category = db.categories.find((c) => c.id === business.categoryId)?.name ?? '';
    const matches = words.length
      ? db.products.filter((p) => p.businessId === business.id && hit(p.name, p.description, p.section))
      : [];
    if (matches.length || hit(business.name, business.description, category)) results.push({ business, matches });
  }
  return results;
}
