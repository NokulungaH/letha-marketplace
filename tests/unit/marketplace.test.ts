import { describe, expect, it } from 'vitest';
import { checkSignIn } from '@/services/auth';
import * as m from '@/services/marketplace';
import { earnedReport } from '@/services/reporting';
import type { AccountStatus } from '@/types';
import { NOW, openMarket } from './helpers';

const cart = { businessId: 'bunny-bean', lines: [{ productId: 'bunny-bean-0', quantity: 2 }] };
const checkout: m.CheckoutInput = { cart, address: { street: '1 Test Lane', suburbId: 'glenwood' }, phone: '000 000 0000', instructions: 'Hoot', paymentMethod: 'demo_card' };

async function setup() {
  const market = await openMarket();
  const [customer, merchant, driver, admin] = ['customer', 'merchant', 'driver', 'admin'].map((r) => market.user(`${r}@demo.co.za`)) as [never, never, never, never];
  const place = async () => {
    const { order, changes } = m.placeOrder(market.db, customer, checkout, NOW);
    await market.save(changes);
    return order;
  };
  return { market, customer, merchant, driver, admin, place };
}

describe('full order journey', () => {
  it('runs from checkout to delivery and reaches the finance report', async () => {
    const { market, merchant, driver, place } = await setup();
    const before = earnedReport(market.db.orders);
    const order = await place();
    expect(order.money.subtotalCents).toBe(19600);
    expect(order.number).toBe('L-1015');

    await market.save(m.merchantUpdateOrder(market.db, merchant, order.id, 'accepted'));
    expect(m.openRequests(market.db, m.ownDriver(market.db, driver)!).some((o) => o.id === order.id)).toBe(false);
    await market.save(m.merchantUpdateOrder(market.db, merchant, order.id, 'preparing'));
    expect(m.openRequests(market.db, m.ownDriver(market.db, driver)!).some((o) => o.id === order.id)).toBe(true);
    await market.save(m.acceptDelivery(market.db, driver, order.id));
    await market.save(m.driverUpdateOrder(market.db, driver, order.id, 'collected'));
    expect(earnedReport(market.db.orders)).toEqual(before);
    await market.save(m.driverUpdateOrder(market.db, driver, order.id, 'delivered'));

    const done = market.order(order.id);
    expect(done.events.map((e) => e.status)).toEqual(['placed', 'accepted', 'preparing', 'driver_assigned', 'collected', 'delivered']);
    expect(done.driverName).toBe('Sipho Mkhize');
    const after = earnedReport(market.db.orders);
    expect(after.gmvCents - before.gmvCents).toBe(19600);
    expect(after.commissionCents - before.commissionCents).toBe(1960);
    expect(after.platformFeeCents - before.platformFeeCents).toBe(400);
  });

  it('can be simulated by the customer, but only for their own order', async () => {
    const { market, customer, admin, place } = await setup();
    const order = await place();
    expect(() => m.simulateNextStep(market.db, admin, order.id)).toThrow(/your own/);
    for (let i = 0; i < 5; i++) await market.save(m.simulateNextStep(market.db, customer, order.id));
    expect(market.order(order.id).status).toBe('delivered');
    expect(() => m.simulateNextStep(market.db, customer, order.id)).toThrow(/finished/);
  });
});

describe('checkout rules', () => {
  it.each([
    ['an empty cart', { cart: { businessId: null, lines: [] } }, /empty/],
    ['no street', { address: { street: ' ', suburbId: 'umbilo' } }, /address/],
    ['an unknown suburb', { address: { street: '1 Test Lane', suburbId: 'mars' } }, /suburb/],
    ['a deleted product', { cart: { businessId: 'bunny-bean', lines: [...cart.lines, { productId: 'gone', quantity: 1 }] } }, /no longer sold/],
    ['a sold-out product', { cart: { businessId: 'golden-crumb', lines: [{ productId: 'golden-crumb-4', quantity: 1 }] } }, /sold out/],
    ['a suspended shop', { cart: { businessId: 'rossburgh-mart', lines: [{ productId: 'rossburgh-mart-0', quantity: 1 }] } }, /can’t take orders/],
    ['an address out of range', { cart: { businessId: 'petal-post', lines: [{ productId: 'petal-post-0', quantity: 1 }] }, address: { street: '1 Test Lane', suburbId: 'montclair' } }, /too far/],
  ])('refuses %s', async (_name, change, message) => {
    const { market, customer } = await setup();
    expect(() => m.placeOrder(market.db, customer, { ...checkout, ...change }, NOW)).toThrow(message);
  });

  it('respects the shop switch, delivery suburbs and enforced hours', async () => {
    const { market, customer, merchant, admin } = await setup();
    await market.save(m.updateBusiness(market.db, merchant, { deliverySuburbIds: ['umbilo'] }));
    expect(() => m.placeOrder(market.db, customer, checkout, NOW)).toThrow(/doesn’t deliver to Glenwood/);
    await market.save(m.updateBusiness(market.db, merchant, { deliverySuburbIds: ['glenwood'], acceptingOrders: false }));
    expect(() => m.placeOrder(market.db, customer, checkout, NOW)).toThrow(/can’t take orders/);
    await market.save(m.updateBusiness(market.db, merchant, { acceptingOrders: true }));
    const night = new Date('2026-06-10T22:00:00Z');
    expect(() => m.placeOrder(market.db, customer, checkout, night)).not.toThrow();
    await market.save(m.updateSettings(admin, { ...market.db.settings, enforceOpeningHours: true }));
    expect(() => m.placeOrder(market.db, customer, checkout, night)).toThrow(/can’t take orders/);
    expect(() => m.placeOrder(market.db, customer, checkout, NOW)).not.toThrow();
  });

  it('keeps the old price on an order after pricing changes', async () => {
    const { market, admin, place } = await setup();
    const order = await place();
    await market.save(m.updateSettings(admin, { ...market.db.settings, commissionRate: 0.2, platformFeeCents: 900 }));
    expect(market.order(order.id).money).toEqual(order.money);
    expect((await place()).money).toMatchObject({ commissionCents: 3920, platformFeeCents: 900 });
  });
});

describe('who may do what', () => {
  it('refuses the wrong role for every protected action', async () => {
    const { market, customer, merchant, driver, admin, place } = await setup();
    const { id } = await place();
    const { db } = market;
    const category = { name: 'X', blurb: '', icon: 'basket', active: true };
    const tries: [string, () => unknown][] = [
      ['merchant places order', () => m.placeOrder(db, merchant, checkout, NOW)],
      ['visitor places order', () => m.placeOrder(db, null, checkout, NOW)],
      ['customer accepts order', () => m.merchantUpdateOrder(db, customer, id, 'accepted')],
      ['merchant accepts delivery', () => m.acceptDelivery(db, merchant, id)],
      ['customer edits product', () => m.deleteProduct(db, customer, 'bunny-bean-0')],
      ['merchant deletes a rival’s product', () => m.deleteProduct(db, merchant, 'golden-crumb-0')],
      ['merchant touches a rival’s order', () => m.merchantUpdateOrder(db, merchant, 'order-1011', 'cancelled')],
      ['driver cancels', () => m.cancelOrder(db, driver, id)],
      ['merchant approves shop', () => m.reviewBusiness(db, merchant, 'seaview-braai', 'approved')],
      ['driver approves driver', () => m.reviewDriver(db, driver, 'lerato', 'approved')],
      ['driver verifies licence', () => m.setDriverCheck(db, driver, 'lerato', 'licenceStatus', 'verified')],
      ['customer changes pricing', () => m.updateSettings(customer, db.settings)],
      ['merchant adds category', () => m.saveCategory(db, merchant, category)],
      ['driver finishes someone else’s delivery', () => m.driverUpdateOrder(db, driver, 'order-1010', 'delivered')],
    ];
    for (const [name, attempt] of tries) expect(attempt, name).toThrow();
    expect(() => m.saveCategory(db, admin, category)).not.toThrow();
  });

  it('checks the demo password', async () => {
    const { market } = await setup();
    expect(checkSignIn(market.db, ' Admin@Demo.co.za ', 'Demo123!').role).toBe('admin');
    expect(() => checkSignIn(market.db, 'admin@demo.co.za', 'demo123!')).toThrow();
    expect(() => checkSignIn(market.db, 'nobody@demo.co.za', 'Demo123!')).toThrow();
  });
});

describe('drivers', () => {
  it('take one delivery at a time, and never one already taken', async () => {
    const { market, driver } = await setup();
    await market.save(m.acceptDelivery(market.db, driver, 'order-1011'));
    expect(() => m.acceptDelivery(market.db, driver, 'order-1012')).toThrow(/current delivery/);
    expect(() => m.acceptDelivery(market.db, market.user('nomvula@example.com'), 'order-1011')).toThrow(/already taken/);
  });
  it('must be online and approved', async () => {
    const { market, driver } = await setup();
    await market.save(m.setDriverAvailable(market.db, driver, false));
    expect(() => m.acceptDelivery(market.db, driver, 'order-1011')).toThrow(/online/);
    expect(() => m.setDriverAvailable(market.db, market.user('lerato@example.com'), true)).toThrow(/approved/);
  });
  it('only hide a declined request from themselves', async () => {
    const { market, driver } = await setup();
    await market.save(m.declineDelivery(market.db, driver, 'order-1011'));
    const sees = (id: string) => m.openRequests(market.db, market.db.drivers.find((d) => d.id === id)!).some((o) => o.id === 'order-1011');
    expect([sees('sipho'), sees('nomvula')]).toEqual([false, true]);
  });
  it('hand back an uncollected order when suspended, but not a collected one', async () => {
    const { market, driver, admin } = await setup();
    await market.save(m.acceptDelivery(market.db, driver, 'order-1011'));
    await market.save(m.reviewDriver(market.db, admin, 'sipho', 'suspended', 'Test'));
    expect(market.order('order-1011')).toMatchObject({ status: 'preparing' });
    expect(market.order('order-1011').driverId).toBeUndefined();
    expect(() => m.reviewDriver(market.db, admin, 'ayesha', 'suspended')).toThrow(/Wait until/);
  });
});

describe('accounts', () => {
  const shop: m.BusinessInput = {
    businessName: 'Test Spaza', name: 'T Owner', email: 'spaza@example.com', phone: '000 000 0000', categoryId: 'groceries', address: { street: '1 Test Lane', suburbId: 'umbilo' },
    deliverySuburbIds: ['umbilo'], description: 'A shop made by a test', bank: { bank: 'Demo Bank', accountHolder: 'T', accountNumber: '0000 1234' }, documents: [],
  };
  it('hides a new shop until it is approved, and again when suspended', async () => {
    const { market, admin } = await setup();
    const { user, changes } = m.registerBusiness(market.db, shop, NOW);
    await market.save(changes);
    const id = m.ownBusiness(market.db, user)!.id;
    const visible = () => m.visibleBusinesses(market.db).some((b) => b.id === id);
    expect(visible()).toBe(false);
    await market.save(m.reviewBusiness(market.db, admin, id, 'approved'));
    expect(visible()).toBe(true);
    await market.save(m.reviewBusiness(market.db, admin, id, 'suspended', 'Late'));
    expect(visible()).toBe(false);
    expect(m.ownBusiness(market.db, user)!.statusReason).toBe('Late');
  });
  it('refuses a duplicate email in any letter case', async () => {
    const { market } = await setup();
    expect(() => m.registerBusiness(market.db, { ...shop, email: 'MERCHANT@demo.co.za' })).toThrow(/already exists/);
  });
  it('never lets a new driver start as verified', async () => {
    const { market } = await setup();
    const { changes } = m.registerDriver(market.db, { name: 'D', email: 'd@example.com', phone: '0', suburbId: 'umbilo', vehicleType: 'car', vehicleRegistration: 'nd 1', licenceStatus: 'verified', insuranceStatus: 'not_submitted' });
    expect(changes.drivers[0]).toMatchObject({ status: 'pending', licenceStatus: 'submitted', insuranceStatus: 'not_submitted', vehicleRegistration: 'ND 1' });
  });
  it('allows only sensible review steps', () => {
    const all: AccountStatus[] = ['pending', 'approved', 'rejected', 'suspended'];
    expect(all.flatMap((a) => all.filter((b) => m.canReview(a, b)).map((b) => `${a}>${b}`))).toEqual(
      ['pending>approved', 'pending>rejected', 'approved>suspended', 'rejected>approved', 'suspended>approved']);
  });
});

describe('search and categories', () => {
  it('finds shops by name, category and product', async () => {
    const { market } = await setup();
    const ids = (q: string, c?: string) => m.searchMarketplace(market.db, q, c).map((r) => r.business.id);
    expect(ids('CANDLE')).toContain('khanya-candles');
    expect(ids('milk tart')).toEqual(['golden-crumb']);
    expect(ids('', 'florists')).toEqual(['petal-post']);
    expect(ids('milk', 'florists')).toEqual([]);
    expect(ids('')).toHaveLength(12);
    expect(ids('espetada')).toEqual([]); // the shop selling it is still pending
  });
  it('hides shops in a switched-off category and protects categories in use', async () => {
    const { market, admin } = await setup();
    const { id, ...florists } = market.db.categories.find((c) => c.id === 'florists')!;
    expect(() => m.deleteCategory(market.db, admin, id)).toThrow(/still use/);
    await market.save(m.saveCategory(market.db, admin, { ...florists, active: false }, id));
    expect(m.visibleBusinesses(market.db)).toHaveLength(11);
    expect(() => m.saveCategory(market.db, admin, { ...florists, name: 'groceries' })).toThrow(/already/);
  });
});
