import type { Order, OrderEvent, OrderStatus } from '@/types';
import { DomainError } from '@/utils/errors';

type Actor = OrderEvent['by'];

/** The whole order workflow: which status can follow which, and who may do it. */
const transitions: Record<OrderStatus, Partial<Record<OrderStatus, Actor[]>>> = {
  placed: { accepted: ['merchant'], rejected: ['merchant'], cancelled: ['customer', 'admin'] },
  accepted: { preparing: ['merchant'], cancelled: ['admin'] },
  preparing: { driver_assigned: ['driver'], cancelled: ['admin'] },
  driver_assigned: { collected: ['driver'], preparing: ['admin'], cancelled: ['admin'] },
  collected: { delivered: ['driver'] },
  delivered: {},
  rejected: {},
  cancelled: {},
};

export const statusLabels: Record<OrderStatus, string> = {
  placed: 'Order placed',
  accepted: 'Accepted by shop',
  preparing: 'Being prepared',
  driver_assigned: 'Driver on the way to shop',
  collected: 'Out for delivery',
  delivered: 'Delivered',
  rejected: 'Declined by shop',
  cancelled: 'Cancelled',
};

/** The happy path, in the order customers see it. */
export const progressSteps: OrderStatus[] = ['placed', 'accepted', 'preparing', 'driver_assigned', 'collected', 'delivered'];

export function canTransition(from: OrderStatus, to: OrderStatus, by: Actor): boolean {
  const allowed = transitions[from][to];
  if (!allowed) return false;
  // The tracking page's demo button may only walk the happy path, one step at a time.
  if (by === 'simulation') return progressSteps.indexOf(to) === progressSteps.indexOf(from) + 1;
  return allowed.includes(by);
}

export function transition(order: Order, to: OrderStatus, by: Actor, at: string, note?: string): Order {
  if (!canTransition(order.status, to, by)) {
    throw new DomainError(
      `This order is now “${statusLabels[order.status]}”, so it can’t be changed to “${statusLabels[to]}”.`,
    );
  }
  return { ...order, status: to, events: [...order.events, { status: to, at, by, ...(note ? { note } : {}) }] };
}

export const isFinal = (status: OrderStatus): boolean => Object.keys(transitions[status]).length === 0;
export const isActive = (order: Order): boolean => !isFinal(order.status);

export function nextStep(status: OrderStatus): OrderStatus | null {
  const index = progressSteps.indexOf(status);
  return index < 0 ? null : (progressSteps[index + 1] ?? null);
}
