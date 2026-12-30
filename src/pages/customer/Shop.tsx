import { useParams } from 'react-router-dom';
import { OpenBadge, ProductCard, goodsOf } from '@/components/ShopParts';
import { Shopfront } from '@/components/Shopfront';
import { addressText } from '@/components/OrderParts';
import { Empty, LinkButton, Notice } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { suburbName } from '@/data/suburbs';
import { useAddToCart } from '@/hooks/useAddToCart';
import { usePageTitle } from '@/hooks/usePageTitle';
import { cartCount } from '@/services/cart';
import { availability, dayNames } from '@/services/hours';
import { deliveryQuote, visibleBusinesses } from '@/services/marketplace';
import { formatKm, formatRand, plural } from '@/utils/format';

export function Shop() {
  const { shopId } = useParams();
  const { db, suburbId, cart } = useMarketplace();
  const { add, dialog } = useAddToCart();
  const shop = visibleBusinesses(db).find((b) => b.id === shopId);
  usePageTitle(shop?.name ?? 'Shop not found');
  if (!shop) {
    return <div className="mx-auto max-w-2xl px-4 py-16"><h1 className="sr-only">Shop not found</h1><Empty title="This shop isn’t available" action={<LinkButton to="/shops">Browse shops</LinkButton>}>It may still be waiting for approval, or it has left the marketplace.</Empty></div>;
  }
  const products = db.products.filter((p) => p.businessId === shop.id);
  const sections = [...new Set(products.map((p) => p.section))];
  const state = availability(shop, db.settings, new Date());
  const quote = deliveryQuote(shop, suburbId, db.settings);
  const inCart = cart.businessId === shop.id ? cartCount(cart) : 0;

  return (
    <>
      <div className="bg-sky-tint">
        <div className="mx-auto grid max-w-7xl items-end gap-6 px-4 pt-6 md:grid-cols-[1fr_24rem]">
          <div className="md:pb-8">
            <p>{db.categories.find((c) => c.id === shop.categoryId)?.name}</p>
            <h1 className="text-4xl md:text-5xl">{shop.name}</h1>
            <p className="mt-2 max-w-xl text-lg">{shop.description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2"><OpenBadge business={shop} /><span>{addressText(shop.address)}</span></div>
          </div>
          <Shopfront name={shop.name} style={shop.style} goods={goodsOf(db.products, shop.id)} className="block w-full max-w-96 justify-self-center" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="space-y-3">
          {quote.ok
            ? <p className="text-lg">Delivery to {suburbName(suburbId)} is <strong>{formatRand(quote.money.deliveryFeeCents)}</strong> (about {formatKm(quote.money.distanceKm)}). Orders are usually ready in {shop.prepMinutes} minutes.</p>
            : <Notice tone="wait">{quote.reason} Choose another suburb at the top of the page to check delivery.</Notice>}
          {!state.canOrder && <Notice tone="bad">{shop.name} can’t take orders right now. You can still look around.</Notice>}
          {state.canOrder && state.tone === 'closed' && <Notice tone="wait">It’s outside this shop’s trading hours. Ordering stays on so you can try the demo at any time.</Notice>}
        </div>
        {products.length === 0 && <div className="mt-8"><Empty title="Nothing on the shelves yet">This shop hasn’t added products.</Empty></div>}
        {sections.map((section) => (
          <section key={section} className="mt-10 border-t-2 border-ink pt-4 lg:grid lg:grid-cols-[13rem_1fr] lg:gap-6">
            <h2 className="mb-4 text-2xl">{section}</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
              {products.filter((p) => p.section === section).map((p) => <ProductCard key={p.id} product={p} onAdd={add} disabled={!state.canOrder} />)}
            </div>
          </section>
        ))}
        <details className="mt-12 border-y border-line">
          <summary className="min-h-11 py-3 font-semibold">Trading hours</summary>
          <dl className="max-w-sm pb-4">{shop.hours.map((day, i) => <div key={dayNames[i]} className="flex justify-between py-1"><dt>{dayNames[i]}</dt><dd>{day.closed ? 'Closed' : `${day.open} to ${day.close}`}</dd></div>)}</dl>
        </details>
      </div>
      {inCart > 0 && <div className="sticky bottom-16 z-20 px-4 md:hidden"><LinkButton to="/cart" className="w-full shadow-lg">View cart, {plural(inCart, 'item')}</LinkButton></div>}
      {dialog}
    </>
  );
}
