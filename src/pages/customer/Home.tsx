import { Link } from 'react-router-dom';
import { Art } from '@/components/ProductArt';
import { ProductCard, ShopCard, goodsOf } from '@/components/ShopParts';
import { Shopfront } from '@/components/Shopfront';
import { LinkButton } from '@/components/ui';
import { brand } from '@/config/brand';
import { useMarketplace } from '@/context/MarketplaceContext';
import { suburbName } from '@/data/suburbs';
import { useAddToCart } from '@/hooks/useAddToCart';
import { usePageTitle } from '@/hooks/usePageTitle';
import { deliveryQuote, visibleBusinesses } from '@/services/marketplace';
import type { Product } from '@/types';
import { formatPercent } from '@/utils/format';

export function Home() {
  usePageTitle();
  const { db, suburbId } = useMarketplace();
  const { add, dialog } = useAddToCart();
  const shops = visibleBusinesses(db);
  // One shop from each category first, so the street shows the full mix.
  const street = [...shops].sort((a, b) => rank(a.id) - rank(b.id));
  function rank(id: string) {
    const shop = shops.find((s) => s.id === id)!;
    return shops.filter((s) => s.categoryId === shop.categoryId).indexOf(shop) * 100 + shops.indexOf(shop);
  }
  const near = shops
    .map((shop) => ({ shop, quote: deliveryQuote(shop, suburbId, db.settings) }))
    .flatMap(({ shop, quote }) => (quote.ok ? [{ shop, km: quote.money.distanceKm }] : []))
    .sort((a, b) => a.km - b.km)
    .slice(0, 6);
  // One item per shop, so no single shop fills the row.
  const picks = street.map((shop) => db.products.find((p) => p.businessId === shop.id && p.available)).filter((p): p is Product => Boolean(p)).slice(0, 6);

  return (
    <>
      <section className="overflow-hidden bg-sky-tint">
        <div className="mx-auto max-w-7xl px-4 pt-8 md:pt-12">
          <h1 className="max-w-3xl text-4xl leading-[1.05] sm:text-5xl md:text-6xl">{brand.tagline}</h1>
          <p className="mt-3 max-w-xl text-lg">Lunch, groceries, a braai pack, plasters or a bunch of flowers. Pick a shop and a local driver brings it.</p>
        </div>
        <ul aria-label="Shops on the street" className="no-scrollbar mt-6 flex items-end gap-1 overflow-x-auto px-4 pt-2 md:mt-10 md:px-[max(1rem,calc((100vw-80rem)/2+1rem))]">
          {street.map((shop) => (
            <li key={shop.id} className="w-64 shrink-0 md:w-80">
              <Link to={`/shop/${shop.id}`} aria-label={`Visit ${shop.name}`} className="block transition-transform hover:-translate-y-1 focus-visible:outline-offset-[-3px]">
                <Shopfront name={shop.name} style={shop.style} goods={goodsOf(db.products, shop.id)} className="block w-full" />
              </Link>
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="h-5 border-t-4 border-marigold bg-ink" />
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 pt-10">
        <section>
          <h2 className="text-3xl">What do you need?</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 lg:grid-cols-4">
            {db.categories.filter((c) => c.active).map((category) => (
              <li key={category.id}>
                <Link to={`/shops?category=${category.id}`} className="group flex h-full flex-col gap-2 border-t-2 border-ink py-4 sm:flex-row sm:items-center sm:gap-4">
                  <Art name={category.icon} className="size-14 shrink-0 transition-transform group-hover:-rotate-6" />
                  <span><span className="block font-display text-lg font-bold leading-tight group-hover:underline">{category.name}</span><span className="mt-1 block text-sm text-soft">{category.blurb}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2"><h2 className="text-3xl">Closest to {suburbName(suburbId)}</h2><Link to="/shops" className="py-2 font-semibold text-brand underline">See all shops</Link></div>
          <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{near.map(({ shop }) => <ShopCard key={shop.id} business={shop} />)}</div>
        </section>

        <section>
          <h2 className="mb-4 text-3xl">One thing from each</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            {picks.map((p) => <ProductCard key={p.id} product={p} onAdd={add} shopName={shops.find((s) => s.id === p.businessId)?.name} />)}
          </div>
        </section>

        <section className="grid gap-px overflow-hidden rounded-lg md:grid-cols-2">
          <div className="on-dark bg-brand p-6 text-white md:p-10">
            <h2 className="text-3xl">Run a shop, or sell from home?</h2>
            <p className="mt-2 max-w-md">List your products and take orders from the suburbs around you. Commission is {formatPercent(db.settings.commissionRate)} of what you sell.</p>
            <LinkButton to="/sell" variant="secondary" className="mt-5 border-white">Apply to sell</LinkButton>
          </div>
          <div className="bg-marigold p-6 md:p-10">
            <h2 className="text-3xl">Have a bike, car or bakkie?</h2>
            <p className="mt-2 max-w-md">Choose the deliveries you want and see what each one pays before you accept.</p>
            <LinkButton to="/drive" variant="secondary" className="mt-5 border-white">Apply to drive</LinkButton>
          </div>
        </section>
      </div>
      {dialog}
    </>
  );
}
