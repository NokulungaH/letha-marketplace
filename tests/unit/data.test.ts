import { describe, expect, it } from 'vitest';
import { createSeed } from '@/data/seed';
import { availability } from '@/services/hours';
import { visibleBusinesses } from '@/services/marketplace';
import { dailySales, summarise } from '@/services/reporting';
import { formatRand, parseRand } from '@/utils/format';
import { demoAccountNumber, email, phone, price, vehicleRegistration } from '@/utils/validation';
import { NOW, openMarket } from './helpers';

const db = createSeed(NOW);

describe('sample data', () => {
  it('meets the promised amounts', () => {
    expect(visibleBusinesses(db).length).toBeGreaterThanOrEqual(12);
    expect(new Set(visibleBusinesses(db).map((b) => b.categoryId)).size).toBe(8);
    expect(db.products.length).toBeGreaterThanOrEqual(40);
    expect(db.drivers.length).toBeGreaterThanOrEqual(5);
    expect(db.orders.length).toBeGreaterThanOrEqual(10);
  });
  it('has unique ids and emails, and orders that link to real records', () => {
    for (const list of [db.users, db.businesses, db.products, db.drivers, db.orders]) expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
    expect(new Set(db.users.map((u) => u.email)).size).toBe(db.users.length);
    for (const o of db.orders) {
      expect(db.users.some((u) => u.id === o.customerId)).toBe(true);
      expect(o.events.at(-1)!.status).toBe(o.status);
      expect(o.events.every((e) => Date.parse(e.at) <= NOW.getTime())).toBe(true);
    }
  });
});

describe('saved data', () => {
  it('survives a reload', async () => {
    const market = await openMarket();
    await market.save({ settings: { ...market.db.settings, commissionRate: 0.15 }, remove: [{ collection: 'products', id: 'bunny-bean-0' }] });
    const again = await market.store.load();
    expect(again.settings.commissionRate).toBe(0.15);
    expect(again.products.some((p) => p.id === 'bunny-bean-0')).toBe(false);
  });
  it('recovers from damaged data', async () => {
    const market = await openMarket();
    market.storage.setItem('test:orders', '{broken');
    expect((await market.store.load()).orders).toHaveLength(db.orders.length);
  });
  it('explains when storage is full', async () => {
    const market = await openMarket();
    market.storage.setItem = () => { throw new Error('QuotaExceededError'); };
    await expect(market.save({ settings: market.db.settings })).rejects.toThrow(/full or blocked/);
  });
  it('resets to the sample', async () => {
    const market = await openMarket();
    await market.save({ remove: [{ collection: 'orders', id: 'order-1001' }] });
    await market.store.reset();
    expect((await market.store.load()).orders).toHaveLength(db.orders.length);
  });
});

describe('reports', () => {
  it('keeps gross value apart from platform revenue', () => {
    const r = summarise(db.orders);
    expect(r.platformRevenueCents).toBe(r.commissionCents + r.platformFeeCents + r.deliveryMarginCents);
    expect(r.merchantPayoutCents + r.driverPayoutCents + r.platformRevenueCents).toBe(r.customerPaidCents);
    expect(r.deliveryFeeCents).toBe(r.driverPayoutCents + r.deliveryMarginCents);
  });
  it('handles no orders', () => expect(summarise([])).toMatchObject({ orderCount: 0, gmvCents: 0, platformRevenueCents: 0 }));
  it('groups sales by Durban day', () => {
    const base = db.orders.find((o) => o.status === 'delivered')!;
    const late = { ...base, createdAt: '2026-06-09T22:30:00.000Z' }; // 00:30 on the 10th in Durban
    const days = dailySales([late], 2, NOW);
    expect(days.map((d) => d.count)).toEqual([0, 1]);
  });
});

describe('opening hours', () => {
  const shop = db.businesses.find((b) => b.id === 'fundi-hardware')!; // 08:00 to 17:00, closed Sunday
  const at = (iso: string) => availability(shop, { ...db.settings, enforceOpeningHours: true }, new Date(iso));
  it.each([
    ['2026-06-10T05:59:00Z', false, 'Opens at 08:00'], ['2026-06-10T06:00:00Z', true, 'Open until 17:00'],
    ['2026-06-10T14:59:00Z', true, 'Open until 17:00'], ['2026-06-10T15:00:00Z', false, 'Closed now'], ['2026-06-14T10:00:00Z', false, 'Closed now'],
  ])('%s', (iso, canOrder, label) => expect(at(iso)).toMatchObject({ canOrder, label }));
});

describe('form rules', () => {
  const ok = (rule: (v: string) => string | undefined, values: string[]) => values.forEach((v) => expect(rule(v), v).toBeUndefined());
  const bad = (rule: (v: string) => string | undefined, values: string[]) => values.forEach((v) => expect(rule(v), v).toBeTruthy());
  it('email', () => { ok(email, ['a@b.co', 'x.y+z@demo.co.za']); bad(email, ['', 'a@b', 'a b@c.co', '@c.co']); });
  it('phone', () => { ok(phone, ['000 000 0000', '031 555 0101', '+27 82 555 0101']); bad(phone, ['', '12345', '082 555 010', '0825550101x', '+44 7700 900123']); });
  it('price', () => { ok(price, ['49.90', 'R 45', '45,5']); bad(price, ['', '0', '-5', '1.234', 'abc', '99999999']); });
  it('account number must be fake', () => { ok(demoAccountNumber, ['0000 1234', '000012345678']); bad(demoAccountNumber, ['62001234567', '', '0000']); });
  it('vehicle registration', () => { ok(vehicleRegistration, ['ND 000-123', 'nd000123']); bad(vehicleRegistration, ['', 'ABC', 'ND#123']); });
  it('rand amounts', () => {
    expect(formatRand(123456789)).toBe('R1\u00a0234\u00a0567.89');
    expect(formatRand(5)).toBe('R0.05');
    expect([parseRand('19.99'), parseRand('R1 000'), parseRand('1e3')]).toEqual([1999, 100000, null]);
  });
});
