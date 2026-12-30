import type { Business, Cart, Database, OrderItem, Product } from '@/types';
import { DomainError } from '@/utils/errors';

export const emptyCart: Cart = { businessId: null, lines: [] };
export const MAX_QUANTITY = 20;

/** One shop per order: a second shop is refused until the cart is cleared. */
export function addToCart(cart: Cart, product: Product, quantity = 1): Cart {
  if (!product.available) throw new DomainError(`${product.name} is sold out right now.`);
  if (cart.lines.length > 0 && cart.businessId !== product.businessId) {
    throw new DomainError('Your cart has items from another shop. Each order comes from one shop.');
  }
  const current = cart.lines.find((line) => line.productId === product.id)?.quantity ?? 0;
  return setQuantity({ ...cart, businessId: product.businessId }, product.id, current + quantity);
}

/** Zero removes the line. Quantities stop at MAX_QUANTITY. */
export function setQuantity(cart: Cart, productId: string, quantity: number): Cart {
  const next = Math.min(MAX_QUANTITY, Math.max(0, Math.floor(quantity)));
  const exists = cart.lines.some((line) => line.productId === productId);
  const lines = exists
    ? cart.lines.map((line) => (line.productId === productId ? { ...line, quantity: next } : line))
    : [...cart.lines, { productId, quantity: next }];
  const kept = lines.filter((line) => line.quantity > 0);
  return { businessId: kept.length ? cart.businessId : null, lines: kept };
}

export const cartCount = (cart: Cart): number => cart.lines.reduce((sum, line) => sum + line.quantity, 0);

export interface CartView {
  business: Business | null;
  items: (OrderItem & { available: boolean })[];
  /** Lines whose product the shop has since deleted. */
  missing: number;
}

/** Joins the cart to live products, so price and stock changes show straight away. */
export function viewCart(cart: Cart, db: Database): CartView {
  const items: CartView['items'] = [];
  for (const line of cart.lines) {
    const product = db.products.find((p) => p.id === line.productId && p.businessId === cart.businessId);
    if (!product) continue;
    items.push({
      productId: product.id,
      name: product.name,
      unitPriceCents: product.priceCents,
      quantity: line.quantity,
      image: product.image,
      available: product.available,
    });
  }
  return {
    business: db.businesses.find((b) => b.id === cart.businessId) ?? null,
    items,
    missing: cart.lines.length - items.length,
  };
}
