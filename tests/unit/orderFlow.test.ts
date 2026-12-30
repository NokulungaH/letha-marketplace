import { describe, expect, it } from 'vitest';
import { createSeed } from '@/data/seed';
import { canTransition, isFinal, progressSteps, statusLabels, transition } from '@/services/orderFlow';
import type { OrderEvent, OrderStatus } from '@/types';
import { NOW } from './helpers';

const all = Object.keys(statusLabels) as OrderStatus[];
const actors: OrderEvent['by'][] = ['customer', 'merchant', 'driver', 'admin', 'simulation'];

/** The complete list of allowed moves. Everything else must be refused. */
const allowed = new Set([
  'placed>accepted:merchant', 'placed>rejected:merchant', 'placed>cancelled:customer', 'placed>cancelled:admin',
  'accepted>preparing:merchant', 'accepted>cancelled:admin', 'preparing>driver_assigned:driver', 'preparing>cancelled:admin',
  'driver_assigned>collected:driver', 'driver_assigned>preparing:admin', 'driver_assigned>cancelled:admin', 'collected>delivered:driver',
  'placed>accepted:simulation', 'accepted>preparing:simulation', 'preparing>driver_assigned:simulation',
  'driver_assigned>collected:simulation', 'collected>delivered:simulation',
]);

describe('order status', () => {
  it('allows exactly the listed moves, across every status, target and role', () => {
    const found = all.flatMap((from) => all.flatMap((to) => actors.filter((by) => canTransition(from, to, by)).map((by) => `${from}>${to}:${by}`)));
    expect(new Set(found)).toEqual(allowed);
  });
  it('has three final statuses', () => expect(all.filter(isFinal)).toEqual(['delivered', 'rejected', 'cancelled']));
  it('adds a timestamped event and leaves the original alone', () => {
    const order = createSeed(NOW).orders.find((o) => o.status === 'placed')!;
    const next = transition(order, 'accepted', 'merchant', NOW.toISOString(), 'On it');
    expect(next.events.at(-1)).toEqual({ status: 'accepted', by: 'merchant', at: NOW.toISOString(), note: 'On it' });
    expect(order.status).toBe('placed');
    expect(next.events).toHaveLength(order.events.length + 1);
  });
  it('explains a refused move', () => {
    const order = createSeed(NOW).orders.find((o) => o.status === 'delivered')!;
    expect(() => transition(order, 'cancelled', 'admin', NOW.toISOString())).toThrow(/Delivered/);
  });
  it('lists six steps for customers', () => expect(progressSteps).toHaveLength(6));
});
