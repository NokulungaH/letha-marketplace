import { Bike, ChevronRight, ShieldCheck, ShoppingBag, Store } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, Notice, PageTitle, TextField } from '@/components/ui';
import { DEMO_PASSWORD, brand } from '@/config/brand';
import { useMarketplace } from '@/context/MarketplaceContext';
import { useToast } from '@/context/ToastContext';
import { useForm } from '@/hooks/useForm';
import { usePageTitle } from '@/hooks/usePageTitle';
import { demoAccounts, roleHome } from '@/services/auth';
import type { Role } from '@/types';
import { errorMessage } from '@/utils/errors';
import { email, required, validate } from '@/utils/validation';

const icons = { customer: ShoppingBag, merchant: Store, driver: Bike, admin: ShieldCheck };

export function Login() {
  usePageTitle('Sign in');
  const { signIn } = useMarketplace();
  const { notify } = useToast();
  const navigate = useNavigate();
  const state = useLocation().state as { from?: string; role?: Role } | null;
  const form = useForm({ email: '', password: '' }, (v) => validate(v, { email: [email], password: [required('the password')] }));

  const enter = async (address: string, password: string) => {
    try {
      const user = await signIn(address, password);
      navigate(state?.from && state.role === user.role ? state.from : roleHome[user.role], { replace: true });
    } catch (error) {
      notify(errorMessage(error), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
      <PageTitle title="Sign in">Pick a demo account to jump straight in, or type its details.</PageTitle>
      <div className="grid gap-8 md:grid-cols-[1.2fr_1fr]">
        <ul className="divide-y divide-line self-start rounded-lg border border-line bg-white">
          {demoAccounts.map((account) => {
            const Icon = icons[account.role];
            return (
              <li key={account.role}>
                <button type="button" onClick={() => enter(account.email, DEMO_PASSWORD)} className="flex w-full items-center gap-4 p-4 text-left hover:bg-brand-tint">
                  <Icon className="size-7 shrink-0 text-brand" aria-hidden="true" />
                  <span className="min-w-0 flex-1"><span className="block font-display text-lg font-bold">{account.label}</span><span className="block text-soft">{account.about}</span><span className="block text-sm">{account.email}</span></span>
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
        <form noValidate onSubmit={form.submit((v) => enter(v.email, v.password))} className="space-y-4">
          <TextField label="Email" type="email" autoComplete="off" {...form.field('email')} />
          <TextField label="Password" type="password" autoComplete="off" hint={`Every demo account uses ${DEMO_PASSWORD}`} {...form.field('password')} />
          <Button type="submit" busy={form.busy} className="w-full">Sign in</Button>
          <Notice tone="wait">This is a demo sign-in with a shared password. It doesn’t protect anything, so don’t use your own passwords here.</Notice>
          <p className="text-soft">New here? <Link className="py-2 font-semibold text-brand underline" to="/register">Create a customer account</Link>, <Link className="py-2 font-semibold text-brand underline" to="/sell">sell on {brand.name}</Link> or <Link className="py-2 font-semibold text-brand underline" to="/drive">deliver</Link>.</p>
        </form>
      </div>
    </div>
  );
}
