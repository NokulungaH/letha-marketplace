import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useMarketplace } from '@/context/MarketplaceContext';
import { demoAccounts, roleHome } from '@/services/auth';
import type { Role } from '@/types';
import { Empty, LinkButton } from './ui';

/** Hides screens from the wrong role. The services check roles too, but only a server can truly enforce this. */
export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useMarketplace();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname, role }} />;
  if (user.role !== role) {
    const label = (r: Role) => demoAccounts.find((a) => a.role === r)!.label.toLowerCase();
    return (
      <main className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="sr-only">No access</h1>
        <Empty title={`This area is for ${label(role)} accounts`} action={<LinkButton to={roleHome[user.role]}>Go to my home page</LinkButton>}>
          You’re signed in with {label(user.role)} access.
        </Empty>
      </main>
    );
  }
  return children;
}
