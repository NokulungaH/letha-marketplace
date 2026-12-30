import { LogOut, type LucideIcon } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '@/components/Brand';
import { DemoBar } from '@/components/DemoBar';
import { useMarketplace } from '@/context/MarketplaceContext';

export interface PortalLink { to: string; label: string; icon: LucideIcon; count?: number }

/** Frame shared by the merchant, driver and administrator layouts. */
export function PortalShell({ area, title, links, status, banner }: { area: string; title: string; links: PortalLink[]; status?: ReactNode; banner?: ReactNode }) {
  const { signOut } = useMarketplace();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const nav = useRef<HTMLElement>(null);
  // On phones the menu scrolls sideways, so bring the current page's tab into view.
  useEffect(() => {
    nav.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [pathname]);
  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      <DemoBar />
      <div className="lg:grid lg:min-h-[calc(100dvh-2.75rem)] lg:grid-cols-[15rem_1fr]">
        <div className="sticky top-0 z-30 border-b border-line bg-white lg:static lg:border-b-0 lg:border-r">
          <div className="lg:sticky lg:top-0 lg:p-4">
            <div className="flex items-center gap-3 px-4 py-2 lg:flex-col lg:items-start lg:px-3">
              <Logo />
              <div className="min-w-0 max-lg:ml-auto max-lg:text-right">
                <p className="text-sm text-soft">{area}</p>
                <p className="truncate font-semibold">{title}</p>
              </div>
              {status && <div className="max-lg:hidden">{status}</div>}
            </div>
            <nav ref={nav} aria-label={area} className="no-scrollbar flex gap-1 overflow-x-auto p-1 px-3 lg:mt-4 lg:flex-col lg:px-1">
              {links.map(({ to, label, icon: Icon, count }) => (
                <NavLink key={to} to={to} end={to.split('/').length === 2} className={({ isActive }) =>
                  `flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 font-semibold ${isActive ? 'bg-brand text-white' : 'hover:bg-brand-tint'}`}>
                  <Icon className="size-5" aria-hidden="true" />{label}
                  {Boolean(count) && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-marigold px-1.5 text-sm text-ink lg:ml-auto">{count}</span>}
                </NavLink>
              ))}
              <button type="button" onClick={() => { signOut(); navigate('/login'); }} className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 font-semibold hover:bg-brand-tint"><LogOut className="size-5" aria-hidden="true" />Sign out</button>
            </nav>
          </div>
        </div>
        <main id="main" className="min-w-0 px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto max-w-6xl">{banner && <div className="mb-6">{banner}</div>}<Outlet /></div>
        </main>
      </div>
    </div>
  );
}
