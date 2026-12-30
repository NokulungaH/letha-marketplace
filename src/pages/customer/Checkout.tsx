import { Navigate, useNavigate } from 'react-router-dom';
import { CustomerTotals, ItemList } from '@/components/OrderParts';
import { Button, Notice, PageTitle, Panel, SelectField, TextArea, TextField } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { suburbs } from '@/data/suburbs';
import { useForm } from '@/hooks/useForm';
import { usePageTitle } from '@/hooks/usePageTitle';
import { emptyCart, viewCart } from '@/services/cart';
import { deliveryQuote, placeOrder } from '@/services/marketplace';
import { subtotal } from '@/services/pricing';
import type { Order } from '@/types';
import { formatRand } from '@/utils/format';
import { minLength, phone, validate } from '@/utils/validation';

export function Checkout() {
  usePageTitle('Checkout');
  const { db, cart, user, suburbId, run, updateCart } = useMarketplace();
  const navigate = useNavigate();
  const { business, items } = viewCart(cart, db);
  const form = useForm(
    { street: user?.address?.suburbId === suburbId ? user.address.street : '', suburbId, phone: user?.phone ?? '', instructions: '', payment: 'demo_card' },
    (v) => validate(v, { street: [minLength('a street address', 5)], phone: [phone] }),
  );
  if (form.busy === false && (!business || items.length === 0)) return <Navigate to="/cart" replace />;
  const quote = business && deliveryQuote(business, form.values.suburbId, db.settings, subtotal(items));

  const submit = form.submit(async (v) => {
    const order = await run<Order>((data, actor) => {
      const { order: created, changes } = placeOrder(data, actor, {
        cart, address: { street: v.street, suburbId: v.suburbId }, phone: v.phone, instructions: v.instructions,
        paymentMethod: v.payment as Order['paymentMethod'],
      });
      return { changes, value: created };
    });
    if (order && order !== true) {
      navigate(`/orders/${order.id}`, { replace: true, state: { placed: true } });
      updateCart(() => emptyCart);
    }
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <PageTitle title="Checkout">This is a demonstration. No money moves and nothing gets delivered.</PageTitle>
      <form noValidate onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Panel title="Where should it go?">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Street address" autoComplete="off" hint="A made-up address is fine" {...form.field('street')} />
              <SelectField label="Suburb" {...form.field('suburbId')}>{suburbs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</SelectField>
              <TextField label="Phone number" type="tel" autoComplete="off" {...form.field('phone')} />
              <div className="sm:col-span-2"><TextArea label="Delivery instructions (optional)" maxLength={200} placeholder="Gate code, complex name, or who to ask for" {...form.field('instructions')} /></div>
            </div>
          </Panel>
          <Panel title="How would you pay?">
            <fieldset className="space-y-2">
              <legend className="mb-2 text-soft">Simulated only. We never ask for card or bank details here.</legend>
              {[['demo_card', 'Demo card'], ['demo_eft', 'Demo instant EFT']].map(([value, label]) => (
                <label key={value} className="flex min-h-12 items-center gap-3 rounded-lg border border-ink/25 px-3 font-semibold has-checked:border-brand has-checked:bg-brand-tint">
                  <input type="radio" name="payment" value={value} checked={form.values.payment === value} onChange={form.field('payment').onChange} className="size-5" />{label}
                </label>
              ))}
            </fieldset>
          </Panel>
        </div>
        <Panel title={business?.name}>
          <ItemList items={items} />
          <div className="mt-3 border-t border-line pt-3">
            {quote?.ok ? <CustomerTotals money={quote.money} /> : <Notice tone="bad">{quote?.reason}</Notice>}
          </div>
          <Button type="submit" busy={form.busy} disabled={!quote?.ok} className="mt-4 w-full">Place demo order{quote?.ok ? `, ${formatRand(quote.money.totalCents)}` : ''}</Button>
        </Panel>
      </form>
    </div>
  );
}
