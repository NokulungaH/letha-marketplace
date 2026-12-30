import { useState } from 'react';
import { Button, Dialog } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { useToast } from '@/context/ToastContext';
import { addToCart, emptyCart } from '@/services/cart';
import type { Product } from '@/types';

/** Adds products, and asks first when the cart already belongs to another shop. */
export function useAddToCart() {
  const { cart, db, updateCart } = useMarketplace();
  const { notify } = useToast();
  const [waiting, setWaiting] = useState<Product | null>(null);
  const shopName = (id: string | null) => db.businesses.find((b) => b.id === id)?.name ?? 'another shop';

  const add = (product: Product) => {
    if (cart.lines.length && cart.businessId !== product.businessId) return setWaiting(product);
    if (updateCart((c) => addToCart(c, product))) notify(`${product.name} added to your cart`);
  };

  const dialog = waiting && (
    <Dialog title="Start a new cart?" onClose={() => setWaiting(null)}>
      <p className="text-soft">
        Each order comes from one shop, so one driver can collect it. Your cart has items from {shopName(cart.businessId)}.
        Adding this will clear them.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button onClick={() => {
          if (updateCart(() => addToCart(emptyCart, waiting))) notify(`New cart started at ${shopName(waiting.businessId)}`);
          setWaiting(null);
        }}>Clear and add</Button>
        <Button variant="secondary" onClick={() => setWaiting(null)}>Keep my cart</Button>
      </div>
    </Dialog>
  );
  return { add, dialog };
}
