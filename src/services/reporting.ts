import type { Cents, Order, OrderStatus } from '@/types';
import { isActive } from './orderFlow';

export interface FinancialReport {
  orderCount: number;
  /** Value of products sold. This is mostly the merchants' money, not platform revenue. */
  gmvCents: Cents;
  commissionCents: Cents;
  platformFeeCents: Cents;
  deliveryFeeCents: Cents;
  driverPayoutCents: Cents;
  deliveryMarginCents: Cents;
  merchantPayoutCents: Cents;
  customerPaidCents: Cents;
  /** Commission + customer fees + delivery margin. */
  platformRevenueCents: Cents;
}

export function summarise(orders: Order[]): FinancialReport {
  const sum = (pick: (order: Order) => Cents) => orders.reduce((total, order) => total + pick(order), 0);
  const commissionCents = sum((o) => o.money.commissionCents);
  const platformFeeCents = sum((o) => o.money.platformFeeCents);
  const deliveryMarginCents = sum((o) => o.money.deliveryMarginCents);
  return {
    orderCount: orders.length,
    gmvCents: sum((o) => o.money.subtotalCents),
    commissionCents,
    platformFeeCents,
    deliveryFeeCents: sum((o) => o.money.deliveryFeeCents),
    driverPayoutCents: sum((o) => o.money.driverPayoutCents),
    deliveryMarginCents,
    merchantPayoutCents: sum((o) => o.money.merchantNetCents),
    customerPaidCents: sum((o) => o.money.totalCents),
    platformRevenueCents: commissionCents + platformFeeCents + deliveryMarginCents,
  };
}

export const deliveredOrders = (orders: Order[]): Order[] => orders.filter((o) => o.status === 'delivered');
export const activeOrders = (orders: Order[]): Order[] => orders.filter(isActive);

/** Money counts as earned only once an order is delivered. */
export const earnedReport = (orders: Order[]): FinancialReport => summarise(deliveredOrders(orders));
export const inProgressReport = (orders: Order[]): FinancialReport => summarise(activeOrders(orders));

export function countByStatus(orders: Order[]): Record<OrderStatus, number> {
  const counts: Record<OrderStatus, number> = {
    placed: 0, accepted: 0, preparing: 0, driver_assigned: 0, collected: 0, delivered: 0, rejected: 0, cancelled: 0,
  };
  for (const order of orders) counts[order.status] += 1;
  return counts;
}

/** Delivered product value per Durban calendar day, oldest first, with empty days kept. */
export function dailySales(orders: Order[], days: number, now: Date): { date: string; valueCents: Cents; count: number }[] {
  const dayKey = (ms: number) => new Date(ms + 2 * 3_600_000).toISOString().slice(0, 10);
  const delivered = deliveredOrders(orders);
  return Array.from({ length: days }, (_, i) => {
    const date = dayKey(now.getTime() - (days - 1 - i) * 86_400_000);
    const matching = delivered.filter((o) => dayKey(Date.parse(o.createdAt)) === date);
    return { date, valueCents: matching.reduce((s, o) => s + o.money.subtotalCents, 0), count: matching.length };
  });
}

export function topProducts(orders: Order[], limit = 5): { name: string; quantity: number; valueCents: Cents }[] {
  const totals = new Map<string, { name: string; quantity: number; valueCents: Cents }>();
  for (const item of deliveredOrders(orders).flatMap((o) => o.items)) {
    const entry = totals.get(item.productId) ?? { name: item.name, quantity: 0, valueCents: 0 };
    entry.quantity += item.quantity;
    entry.valueCents += item.quantity * item.unitPriceCents;
    totals.set(item.productId, entry);
  }
  return [...totals.values()].sort((a, b) => b.quantity - a.quantity || b.valueCents - a.valueCents).slice(0, limit);
}
