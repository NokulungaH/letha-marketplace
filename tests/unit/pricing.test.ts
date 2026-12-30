import { describe, expect, it } from 'vitest';
import { suburbs } from '@/data/suburbs';
import { calculateFinancials, defaultSettings, deliveryFee, estimateDistanceKm, subtotal, validateSettings } from '@/services/pricing';

describe('delivery fee', () => {
  it.each([
    [0, 2000], [1.9, 2000], [2, 2000], [2.1, 2500], [4, 2500], [4.1, 3200], [6, 3200], [6.1, 4000], [8, 4000],
  ])('%s km costs %s cents', (km, cents) => expect(deliveryFee(km, defaultSettings)).toBe(cents));

  it.each([8.1, 50, -1, NaN, Infinity])('refuses %s km', (km) => expect(deliveryFee(km, defaultSettings)).toBeNull());

  it('follows changed settings, whatever order the tiers are in', () => {
    const settings = { ...defaultSettings, deliveryTiers: [{ upToKm: 10, feeCents: 5000 }, { upToKm: 5, feeCents: 1000 }] };
    expect(deliveryFee(5, settings)).toBe(1000);
    expect(deliveryFee(5.1, settings)).toBe(5000);
  });
});

describe('order money', () => {
  it('splits a R200 order at 3 km', () => {
    expect(calculateFinancials(20000, 3, defaultSettings)).toEqual({
      distanceKm: 3, subtotalCents: 20000, deliveryFeeCents: 2500, platformFeeCents: 400, totalCents: 22900,
      commissionRate: 0.1, commissionCents: 2000, merchantNetCents: 18000, driverPayoutCents: 2000, deliveryMarginCents: 500,
    });
  });

  it('never loses or invents a cent', () => {
    for (let cents = 1; cents < 3000; cents += 7) {
      for (const km of [1, 3, 5, 7]) {
        const m = calculateFinancials(cents, km, { ...defaultSettings, commissionRate: 0.125, driverShareRate: 0.77 });
        expect(m.merchantNetCents + m.driverPayoutCents + m.commissionCents + m.platformFeeCents + m.deliveryMarginCents).toBe(m.totalCents);
        expect(Object.entries(m).filter(([k]) => k.endsWith('Cents')).every(([, v]) => Number.isInteger(v))).toBe(true);
      }
    }
  });

  it('charges commission on products only', () => {
    expect(calculateFinancials(10000, 1, defaultSettings).commissionCents).toBe(calculateFinancials(10000, 7, defaultSettings).commissionCents);
  });

  it('rejects an address that is too far', () => expect(() => calculateFinancials(100, 9, defaultSettings)).toThrow(/too far/));

  it('adds up quantities', () => {
    expect(subtotal([{ unitPriceCents: 3799, quantity: 2 }, { unitPriceCents: 1999, quantity: 3 }])).toBe(13595);
    expect(subtotal([])).toBe(0);
  });
});

describe('distance', () => {
  const byId = (id: string) => suburbs.find((s) => s.id === id)!;
  it('is the same in both directions and never below 1 km', () => {
    for (const a of suburbs) for (const b of suburbs) {
      expect(estimateDistanceKm(a, b)).toBe(estimateDistanceKm(b, a));
      expect(estimateDistanceKm(a, b)).toBeGreaterThanOrEqual(1);
    }
  });
  it('puts Glenwood in range of Umbilo, and Montclair out of range of Musgrave', () => {
    expect(estimateDistanceKm(byId('umbilo'), byId('glenwood'))).toBeLessThan(4);
    expect(estimateDistanceKm(byId('musgrave'), byId('montclair'))).toBeGreaterThan(8);
  });
});

describe('settings check', () => {
  it('accepts the defaults', () => expect(() => validateSettings(defaultSettings)).not.toThrow());
  it.each([
    [{ commissionRate: 0.6 }, /Commission/], [{ commissionRate: NaN }, /Commission/], [{ driverShareRate: 1.1 }, /driver share/],
    [{ platformFeeCents: -1 }, /customer fee/], [{ deliveryTiers: [] }, /at least one/],
    [{ deliveryTiers: [{ upToKm: 4, feeCents: 1 }, { upToKm: 4, feeCents: 2 }] }, /further/],
  ])('refuses %o', (change, message) => expect(() => validateSettings({ ...defaultSettings, ...change })).toThrow(message));
});
