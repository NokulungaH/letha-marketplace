import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMarketplace } from '@/context/MarketplaceContext';
import { availability } from '@/services/hours';
import { deliveryQuote } from '@/services/marketplace';
import type { Business, Product } from '@/types';
import { formatRand } from '@/utils/format';
import { suburbName, suburbs } from '@/data/suburbs';
import { ProductImageView } from './ProductArt';
import { Shopfront } from './Shopfront';
import { Badge } from './ui';

export const goodsOf = (products: Product[], businessId: string): string[] =>
  products.filter((p) => p.businessId === businessId).map((p) => p.image.art).filter((art, i, all) => all.indexOf(art) === i).slice(0, 3);

export function OpenBadge({ business }: { business: Business }) {
  const { db } = useMarketplace();
  const state = availability(business, db.settings, new Date());
  return <Badge tone={state.tone === 'open' ? 'good' : 'neutral'}>{state.label}</Badge>;
}

export function ShopCard({ business, matches = [] }: { business: Business; matches?: Product[] }) {
  const { db, suburbId } = useMarketplace();
  const quote = deliveryQuote(business, suburbId, db.settings);
  return (
    <article className="group relative">
      <div className="overflow-hidden rounded-lg bg-sky-tint px-3 pt-4 transition-colors group-hover:bg-[#cfe3f3]">
        <Shopfront name={business.name} style={business.style} goods={goodsOf(db.products, business.id)} className="block w-full" />
      </div>
      <div className="mt-2 flex items-start justify-between gap-2">
        <h3 className="text-lg leading-snug"><Link to={`/shop/${business.id}`} className="after:absolute after:inset-0">{business.name}</Link></h3>
        <OpenBadge business={business} />
      </div>
      <p className="text-soft">
        {suburbName(business.address.suburbId)}, {quote.ok ? <>{formatRand(quote.money.deliveryFeeCents)} delivery, ready in {business.prepMinutes} min</> : <>doesn’t reach {suburbName(suburbId)}</>}
      </p>
      {matches.length > 0 && <p className="mt-1 text-sm"><strong className="font-semibold">Sells:</strong> {matches.slice(0, 3).map((p) => p.name).join(', ')}</p>}
    </article>
  );
}

export function ProductCard({ product, onAdd, shopName, disabled }: { product: Product; onAdd(p: Product): void; shopName?: string; disabled?: boolean }) {
  return (
    <article className="flex flex-col">
      <ProductImageView image={product.image} name={product.name} className={`aspect-square w-full rounded-lg ${product.available ? '' : 'grayscale'}`} />
      <h3 className="mt-2 font-sans text-base font-semibold leading-snug tracking-normal">{product.name}</h3>
      {shopName ? <Link to={`/shop/${product.businessId}`} className="py-1 text-sm text-soft underline underline-offset-2 hover:text-brand">{shopName}</Link> : <p className="text-sm text-soft">{product.description}</p>}
      <div className="mt-auto flex items-center justify-between gap-2 pt-2">
        <span className="font-display text-lg font-bold">{formatRand(product.priceCents)}</span>
        {product.available
          ? <button type="button" disabled={disabled} onClick={() => onAdd(product)} aria-label={`Add ${product.name} to cart`} className="grid size-11 place-items-center rounded-lg bg-brand text-white hover:bg-brand-dark disabled:opacity-40"><Plus className="size-5" /></button>
          : <Badge>Sold out</Badge>}
      </div>
    </article>
  );
}

export function SuburbSelect({ className = '' }: { className?: string }) {
  const { suburbId, setSuburbId } = useMarketplace();
  return (
    <select aria-label="Deliver to suburb" value={suburbId} onChange={(e) => setSuburbId(e.target.value)} className={className}>
      {suburbs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
    </select>
  );
}
