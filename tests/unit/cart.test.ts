import { describe, expect, it } from 'vitest';
import { createSeed } from '@/data/seed';
import { MAX_QUANTITY, addToCart, cartCount, emptyCart, setQuantity, viewCart } from '@/services/cart';
import { subtotal } from '@/services/pricing';
import { NOW } from './helpers';

const db = createSeed(NOW);
const product = (id: string) => db.products.find((p) => p.id === id)!;
const milk = product('corner-basket-2');
const rice = product('corner-basket-1');

describe('cart', () => {
  it('adds, merges and totals', () => {
    const cart = addToCart(addToCart(addToCart(emptyCart, milk), milk), rice);
    expect(cart).toEqual({ businessId: 'corner-basket', lines: [{ productId: milk.id, quantity: 2 }, { productId: rice.id, quantity: 1 }] });
    expect(cartCount(cart)).toBe(3);
    expect(subtotal(viewCart(cart, db).items)).toBe(3799 * 2 + 4999);
  });
  it('refuses a second shop', () => expect(() => addToCart(addToCart(emptyCart, milk), product('golden-crumb-0'))).toThrow(/one shop/));
  it('refuses sold-out products', () => expect(() => addToCart(emptyCart, product('golden-crumb-4'))).toThrow(/sold out/));
  it('removes a line at zero and frees the cart for another shop', () => {
    const cleared = setQuantity(addToCart(emptyCart, milk), milk.id, 0);
    expect(cleared).toEqual(emptyCart);
    expect(addToCart(cleared, product('golden-crumb-0')).businessId).toBe('golden-crumb');
  });
  it('keeps quantities between 0 and the limit', () => {
    const cart = addToCart(emptyCart, milk);
    expect(setQuantity(cart, milk.id, 999).lines[0]!.quantity).toBe(MAX_QUANTITY);
    expect(setQuantity(cart, milk.id, -5).lines).toHaveLength(0);
  });
  it('uses live prices and counts deleted products', () => {
    const cart = addToCart(addToCart(emptyCart, milk), rice);
    const changed = { ...db, products: db.products.filter((p) => p.id !== rice.id).map((p) => (p.id === milk.id ? { ...p, priceCents: 100 } : p)) };
    const view = viewCart(cart, changed);
    expect(view.missing).toBe(1);
    expect(subtotal(view.items)).toBe(100);
  });
});
