import { Minus, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CustomerTotals, MoneyRow } from '@/components/OrderParts';
import { ProductImageView } from '@/components/ProductArt';
import { SuburbSelect } from '@/components/ShopParts';
import { Button, Empty, LinkButton, Notice, PageTitle, Panel } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { MAX_QUANTITY, emptyCart, setQuantity, viewCart } from '@/services/cart';
import { deliveryQuote } from '@/services/marketplace';
import { subtotal } from '@/services/pricing';
import { formatRand } from '@/utils/format';

export function CartPage() {
  usePageTitle('Cart');
  const { db, cart, updateCart, suburbId } = useMarketplace();
  const { business, items, missing } = viewCart(cart, db);
  if (!business || items.length === 0) {
    return <div className="mx-auto max-w-3xl px-4 py-8"><PageTitle title="Your cart" /><Empty title="Your cart is empty" action={<LinkButton to="/shops">Browse shops</LinkButton>}>Each order comes from one shop, so one driver can bring it all at once.</Empty></div>;
  }
  const total = subtotal(items);
  const quote = deliveryQuote(business, suburbId, db.settings, total);
  const change = (id: string, quantity: number) => updateCart((c) => setQuantity(c, id, quantity));
  const blocked = !quote.ok || missing > 0 || items.some((i) => !i.available);
  const square = 'grid size-11 place-items-center rounded-lg border border-ink/25 hover:border-ink disabled:opacity-40';

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <PageTitle title="Your cart">From <Link to={`/shop/${business.id}`} className="font-semibold text-brand underline">{business.name}</Link>. Each order comes from one shop, so finish this one before starting another.</PageTitle>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <div>
          <ul className="divide-y divide-line border-y border-line">
            {items.map((item) => (
              <li key={item.productId} className="grid grid-cols-[4rem_1fr_auto] items-center gap-x-4 gap-y-2 py-4">
                <ProductImageView image={item.image} name={item.name} className="size-16 rounded-lg" />
                <div><p className="font-semibold">{item.name}</p><p className="text-soft">{formatRand(item.unitPriceCents)} each</p>{!item.available && <p className="font-semibold text-danger">Sold out. Remove it to continue.</p>}</div>
                <p className="font-bold tabular-nums">{formatRand(item.unitPriceCents * item.quantity)}</p>
                <div className="col-span-2 col-start-2 flex items-center gap-2">
                  <button type="button" className={square} aria-label={`One less ${item.name}`} onClick={() => change(item.productId, item.quantity - 1)}><Minus className="size-4" /></button>
                  <span className="w-8 text-center font-semibold" aria-label={`Quantity of ${item.name}`} role="status">{item.quantity}</span>
                  <button type="button" className={square} aria-label={`One more ${item.name}`} disabled={item.quantity >= MAX_QUANTITY} onClick={() => change(item.productId, item.quantity + 1)}><Plus className="size-4" /></button>
                  <button type="button" className="ml-auto inline-flex min-h-11 items-center gap-2 px-2 font-semibold text-danger hover:underline" onClick={() => change(item.productId, 0)} aria-label={`Remove ${item.name}`}><Trash2 className="size-4" />Remove</button>
                </div>
              </li>
            ))}
          </ul>
          {missing > 0 && <div className="mt-4"><Notice tone="bad">Something you added is no longer sold. <button type="button" className="font-bold underline" onClick={() => updateCart((c) => ({ ...c, lines: c.lines.filter((l) => items.some((i) => i.productId === l.productId)) }))}>Remove it from my cart</button></Notice></div>}
          <Button variant="quiet" className="mt-3" onClick={() => updateCart(() => emptyCart)}>Empty cart</Button>
        </div>
        <Panel title="Estimated cost">
          <div className="mb-3 flex items-center justify-between gap-2"><span>Deliver to</span><SuburbSelect className="min-h-11 rounded-lg border border-ink/30 bg-white px-2 font-semibold" /></div>
          {quote.ok ? <CustomerTotals money={quote.money} /> : <><dl><MoneyRow label="Subtotal" cents={total} /></dl><Notice tone="bad">{quote.reason} Choose another suburb or shop.</Notice></>}
          {blocked ? <Button className="mt-4 w-full" disabled>Go to checkout</Button> : <LinkButton to="/checkout" className="mt-4 w-full">Go to checkout</LinkButton>}
        </Panel>
      </div>
    </div>
  );
}
