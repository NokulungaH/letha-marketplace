import { Link, useNavigate } from 'react-router-dom';
import { useMarketplace } from '@/context/MarketplaceContext';
import { demoAccounts, roleHome } from '@/services/auth';

/** Always on screen, so nobody mistakes the demo for a live service. */
export function DemoBar() {
  const { db, user, signInAs, signOut } = useMarketplace();
  const navigate = useNavigate();
  const current = demoAccounts.find((a) => a.email === user?.email)?.role ?? (user ? 'other' : 'guest');

  const change = (value: string) => {
    const account = demoAccounts.find((a) => a.role === value);
    const next = db.users.find((u) => u.email === account?.email);
    if (value === 'guest') signOut();
    else if (next) signInAs(next);
    navigate(account ? roleHome[account.role] : '/');
  };

  return (
    <div className="on-dark bg-ink text-sm text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1">
        <p><strong className="font-semibold text-marigold">Demo.</strong> <span className="max-sm:hidden">Shops, people and payments are fictional. </span><Link to="/about-demo" className="inline-block py-2 underline underline-offset-2">What’s simulated</Link></p>
        <label className="flex shrink-0 items-center gap-2">
          <span className="max-md:sr-only">View as</span>
          <select value={current} onChange={(e) => change(e.target.value)} className="min-h-9 rounded border border-white/40 bg-ink px-2 text-white">
            <option value="guest">Visitor</option>
            {demoAccounts.map((a) => <option key={a.role} value={a.role}>{a.label}</option>)}
            {current === 'other' && <option value="other">{user?.name}</option>}
          </select>
        </label>
      </div>
    </div>
  );
}
