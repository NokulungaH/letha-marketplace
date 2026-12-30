import { House, LogIn, LogOut, MapPin, ReceiptText, Search, ShoppingBag, Store } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import { Logo } from '@/components/Brand';
import { DemoBar } from '@/components/DemoBar';
import { SuburbSelect } from '@/components/ShopParts';
import { brand } from '@/config/brand';
import { useMarketplace } from '@/context/MarketplaceContext';
import { roleHome } from '@/services/auth';
import { cartCount } from '@/services/cart';

function SearchBox() {
  const [params] = useSearchParams();
  const query = params.get('q') ?? '';
  const [text, setText] = useState(query);
  const navigate = useNavigate();
  useEffect(() => setText(query), [query]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/shops${text.trim() ? `?q=${encodeURIComponent(text.trim())}` : ''}`);
  };
  return (
    <form role="search" onSubmit={submit} className="relative w-full">
      <input type="search" aria-label="Search shops and products" value={text} onChange={(e) => setText(e.target.value)} placeholder="Try “bread” or “candles”"
        className="min-h-11 w-full rounded-lg border border-ink/30 bg-white pl-3 pr-12 text-base placeholder:text-soft" />
      <button aria-label="Search" className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-brand"><Search className="size-5" /></button>
    </form>
  );
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center gap-2 rounded-lg px-3 font-semibold hover:bg-brand-tint ${isActive ? 'text-brand' : ''}`;
const tabClass = ({ isActive }: { isActive: boolean }) =>
  `relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${isActive ? 'text-brand' : 'text-soft'}`;

export function CustomerLayout() {
  const { user, cart, signOut } = useMarketplace();
  const navigate = useNavigate();
  const count = cartCount(cart);
  const cartLabel = `Cart, ${count} ${count === 1 ? 'item' : 'items'}`;
  return (
    <div className="flex min-h-dvh flex-col max-md:pb-14">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      <DemoBar />
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 md:flex-nowrap">
          <Logo />
          <label className="ml-auto flex items-center gap-1 md:ml-2">
            <MapPin className="size-5 text-brand" aria-hidden="true" />
            <SuburbSelect className="min-h-11 max-w-44 rounded-lg bg-white pr-1 font-semibold" />
          </label>
          <div className="order-last w-full md:order-none md:flex-1"><SearchBox /></div>
          <nav aria-label="Main" className="flex items-center max-md:hidden">
            <NavLink to="/shops" className={linkClass}>Shops</NavLink>
            {user?.role === 'customer' && <NavLink to="/orders" className={linkClass}>Orders</NavLink>}
            {user && user.role !== 'customer' && <Link to={roleHome[user.role]} className={linkClass({ isActive: false })}>Dashboard</Link>}
            {user ? <button type="button" onClick={() => { signOut(); navigate('/'); }} className={linkClass({ isActive: false })}>Sign out</button>
              : <NavLink to="/login" className={linkClass}>Sign in</NavLink>}
            <Link to="/cart" aria-label={cartLabel} className="ml-2 inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand px-4 font-semibold text-white hover:bg-brand-dark">
              <ShoppingBag className="size-5" />{count}
            </Link>
          </nav>
        </div>
      </header>
      <main id="main" className="flex-1"><Outlet /></main>
      <footer className="mt-16 border-t border-line bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 md:grid-cols-[2fr_1fr_1fr]">
          <div><Logo /><p className="mt-1 max-w-sm text-soft">A working demo of a delivery marketplace for {brand.area}. No real orders, payments or deliveries.</p></div>
          <nav aria-label="Join" className="flex flex-col items-start"><Link className="py-2 hover:underline" to="/sell">Sell on {brand.name}</Link><Link className="py-2 hover:underline" to="/drive">Deliver with {brand.name}</Link></nav>
          <nav aria-label="Help" className="flex flex-col items-start"><Link className="py-2 hover:underline" to="/about-demo">About this demo</Link>{user && <button type="button" onClick={() => { signOut(); navigate('/'); }} className="inline-flex items-center gap-2 py-2 hover:underline"><LogOut className="size-4" />Sign out</button>}</nav>
        </div>
      </footer>
      <nav aria-label="Main, mobile" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white md:hidden">
        <NavLink to="/" end className={tabClass}><House className="size-5" />Home</NavLink>
        <NavLink to="/shops" className={tabClass}><Store className="size-5" />Shops</NavLink>
        <NavLink to="/cart" aria-label={cartLabel} className={tabClass}><ShoppingBag className="size-5" />Cart{count > 0 && <span className="absolute left-1/2 top-1 ml-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-white">{count}</span>}</NavLink>
        {!user ? <NavLink to="/login" className={tabClass}><LogIn className="size-5" />Sign in</NavLink>
          : <NavLink to={user.role === 'customer' ? '/orders' : roleHome[user.role]} className={tabClass}><ReceiptText className="size-5" />{user.role === 'customer' ? 'Orders' : 'Dashboard'}</NavLink>}
      </nav>
    </div>
  );
}
