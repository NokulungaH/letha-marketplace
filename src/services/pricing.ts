import type { Cents, OrderFinancials, Settings, Suburb } from '@/types';
import { DomainError } from '@/utils/errors';

export const defaultSettings: Settings = {
  deliveryTiers: [
    { upToKm: 2, feeCents: 2000 },
    { upToKm: 4, feeCents: 2500 },
    { upToKm: 6, feeCents: 3200 },
    { upToKm: 8, feeCents: 4000 },
  ],
  commissionRate: 0.1,
  platformFeeCents: 400,
  driverShareRate: 0.8,
  enforceOpeningHours: false,
};

/** Roads are longer than a straight line. A mapping service would replace this estimate. */
const ROAD_FACTOR = 1.3;
const SAME_SUBURB_KM = 1;

/** Estimated road distance between two suburb centres, to one decimal place. */
export function estimateDistanceKm(from: Suburb, to: Suburb): number {
  if (from.id === to.id) return SAME_SUBURB_KM;
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(to.lat - from.lat);
  const dLng = rad(to.lng - from.lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(from.lat)) * Math.cos(rad(to.lat)) * Math.sin(dLng / 2) ** 2;
  const straight = 2 * 6371 * Math.asin(Math.sqrt(a));
  return Math.max(SAME_SUBURB_KM, Math.round(straight * ROAD_FACTOR * 10) / 10);
}

/** A distance exactly on a boundary gets the lower price. Null means too far to deliver. */
export function deliveryFee(distanceKm: number, settings: Settings): Cents | null {
  if (!Number.isFinite(distanceKm) || distanceKm < 0) return null;
  const tiers = [...settings.deliveryTiers].sort((a, b) => a.upToKm - b.upToKm);
  return tiers.find((tier) => distanceKm <= tier.upToKm)?.feeCents ?? null;
}

export function subtotal(items: { unitPriceCents: Cents; quantity: number }[]): Cents {
  return items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0);
}

/** Every amount on an order. Commission is charged on products only, never on delivery. */
export function calculateFinancials(subtotalCents: Cents, distanceKm: number, settings: Settings): OrderFinancials {
  const deliveryFeeCents = deliveryFee(distanceKm, settings);
  if (deliveryFeeCents === null) throw new DomainError('That address is too far away for this shop to deliver to.');
  const commissionCents = Math.round(subtotalCents * settings.commissionRate);
  const driverPayoutCents = Math.round(deliveryFeeCents * settings.driverShareRate);
  return {
    distanceKm,
    subtotalCents,
    deliveryFeeCents,
    platformFeeCents: settings.platformFeeCents,
    totalCents: subtotalCents + deliveryFeeCents + settings.platformFeeCents,
    commissionRate: settings.commissionRate,
    commissionCents,
    merchantNetCents: subtotalCents - commissionCents,
    driverPayoutCents,
    deliveryMarginCents: deliveryFeeCents - driverPayoutCents,
  };
}

export function validateSettings(settings: Settings): void {
  const { deliveryTiers: tiers, commissionRate, platformFeeCents, driverShareRate } = settings;
  if (tiers.length === 0) throw new DomainError('Keep at least one delivery distance.');
  tiers.forEach((tier, i) => {
    if (!(tier.upToKm > (tiers[i - 1]?.upToKm ?? 0))) {
      throw new DomainError('Each delivery distance must be further than the one before it.');
    }
    if (!Number.isInteger(tier.feeCents) || tier.feeCents < 0) throw new DomainError('Delivery fees can’t be below R0.');
  });
  if (!(commissionRate >= 0 && commissionRate <= 0.5)) throw new DomainError('Commission must be between 0% and 50%.');
  if (!(driverShareRate >= 0 && driverShareRate <= 1)) throw new DomainError('The driver share must be between 0% and 100%.');
  if (!Number.isInteger(platformFeeCents) || platformFeeCents < 0) throw new DomainError('The customer fee can’t be below R0.');
}
