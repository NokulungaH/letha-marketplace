import { Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Art } from '@/components/ProductArt';
import { Button, PageTitle, Panel, Switch, TextField } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { useToast } from '@/context/ToastContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { deleteCategory, saveCategory, updateSettings } from '@/services/marketplace';
import type { Category, Settings } from '@/types';
import { DomainError, errorMessage } from '@/utils/errors';
import { centsToInput, parseRand } from '@/utils/format';

const toForm = (s: Settings) => ({
  tiers: s.deliveryTiers.map((t) => ({ km: String(t.upToKm), fee: centsToInput(t.feeCents) })),
  commission: String(Number((s.commissionRate * 100).toFixed(2))), platformFee: centsToInput(s.platformFeeCents), driverShare: String(Number((s.driverShareRate * 100).toFixed(2))),
});

function readNumber(text: string, label: string): number {
  const cleaned = text.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(cleaned)) throw new DomainError(`${label}: enter a number.`);
  return Number(cleaned);
}
function readPrice(text: string, label: string): number {
  const cents = parseRand(text);
  if (cents === null) throw new DomainError(`${label}: enter an amount in rand, like 25.00.`);
  return cents;
}

function PricingForm() {
  const { db, run } = useMarketplace();
  const { notify } = useToast();
  const [form, setForm] = useState(() => toForm(db.settings));
  const setTier = (index: number, change: Partial<{ km: string; fee: string }>) => setForm((f) => ({ ...f, tiers: f.tiers.map((t, i) => (i === index ? { ...t, ...change } : t)) }));
  const save = (event: FormEvent) => {
    event.preventDefault();
    try {
      const next: Omit<Settings, 'enforceOpeningHours'> = {
        deliveryTiers: form.tiers.map((t, i) => ({ upToKm: readNumber(t.km, `Distance ${i + 1}`), feeCents: readPrice(t.fee, `Fee ${i + 1}`) })),
        commissionRate: readNumber(form.commission, 'Commission') / 100, platformFeeCents: readPrice(form.platformFee, 'Service fee'), driverShareRate: readNumber(form.driverShare, 'Driver share') / 100,
      };
      void run((d, u) => updateSettings(u, { ...d.settings, ...next }), 'Pricing saved for new orders');
    } catch (error) {
      notify(errorMessage(error), 'error');
    }
  };
  return (
    <form noValidate onSubmit={save} className="space-y-5">
      <fieldset>
        <legend className="font-semibold">Delivery fee by distance</legend>
        <ul className="mt-2 space-y-3">
          {form.tiers.map((tier, i) => (
            <li key={i} className="grid grid-cols-[1fr_1fr_2.75rem] items-end gap-3">
              <TextField label="Up to (km)" aria-label={`Distance ${i + 1}, up to km`} inputMode="decimal" value={tier.km} onChange={(e) => setTier(i, { km: e.target.value })} />
              <TextField label="Fee (R)" aria-label={`Fee ${i + 1} in rand`} inputMode="decimal" value={tier.fee} onChange={(e) => setTier(i, { fee: e.target.value })} />
              <button type="button" aria-label={`Remove distance ${i + 1}`} onClick={() => setForm((f) => ({ ...f, tiers: f.tiers.filter((_, n) => n !== i) }))} className="grid size-11 place-items-center rounded-lg text-danger hover:bg-danger-tint"><Trash2 className="size-5" /></button>
            </li>
          ))}
        </ul>
        <Button variant="quiet" className="mt-2" onClick={() => setForm((f) => ({ ...f, tiers: [...f.tiers, { km: '', fee: '' }] }))}>Add a distance</Button>
        <p className="text-soft">Addresses beyond the last distance can’t order.</p>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label="Commission (%)" inputMode="decimal" value={form.commission} onChange={(e) => setForm((f) => ({ ...f, commission: e.target.value }))} />
        <TextField label="Service fee (R)" inputMode="decimal" value={form.platformFee} onChange={(e) => setForm((f) => ({ ...f, platformFee: e.target.value }))} />
        <TextField label="Driver share (%)" inputMode="decimal" value={form.driverShare} onChange={(e) => setForm((f) => ({ ...f, driverShare: e.target.value }))} />
      </div>
      <p className="text-soft">The driver share is the part of each delivery fee paid to the driver. Orders already placed keep their old prices.</p>
      <Button type="submit">Save pricing</Button>
    </form>
  );
}

function CategoryRow({ category }: { category: Category }) {
  const { db, run } = useMarketplace();
  const [name, setName] = useState(category.name);
  const count = db.businesses.filter((b) => b.categoryId === category.id).length;
  const { id, ...rest } = category;
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <Art name={category.icon} className="size-10" />
      <input aria-label={`Name of ${category.name}`} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className="min-h-11 min-w-0 flex-1 basis-44 rounded-lg border border-ink/30 bg-white px-3" />
      {name !== category.name && <Button variant="secondary" onClick={() => run((d, u) => saveCategory(d, u, { ...rest, name }, id), 'Category renamed')}>Save</Button>}
      <span className="text-sm text-soft">{count} {count === 1 ? 'business' : 'businesses'}</span>
      <Switch label={`Show ${category.name}`} checked={category.active} onChange={(active) => run((d, u) => saveCategory(d, u, { ...rest, active }, id), active ? 'Category is visible' : 'Category and its shops are hidden')} />
      {count === 0 && <button type="button" aria-label={`Delete ${category.name}`} onClick={() => run((d, u) => deleteCategory(d, u, id), 'Category deleted')} className="grid size-11 place-items-center rounded-lg text-danger hover:bg-danger-tint"><Trash2 className="size-5" /></button>}
    </li>
  );
}

export function AdminSettings() {
  usePageTitle('Pricing and categories');
  const { db, run } = useMarketplace();
  const [name, setName] = useState('');
  return (
    <>
      <PageTitle title="Pricing and categories" />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Panel title="Pricing"><PricingForm /></Panel>
        <div className="space-y-6">
          <Panel title="Categories">
            <ul className="divide-y divide-line">{db.categories.map((c) => <CategoryRow key={c.id} category={c} />)}</ul>
            <form noValidate className="mt-4 flex items-end gap-3 border-t border-line pt-4" onSubmit={async (e) => { e.preventDefault(); if (await run((d, u) => saveCategory(d, u, { name, blurb: 'New on the marketplace', icon: 'basket', active: true }), 'Category added')) setName(''); }}>
              <div className="flex-1"><TextField label="New category" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} /></div>
              <Button type="submit">Add</Button>
            </form>
          </Panel>
          <Panel title="Opening hours">
            <div className="flex items-center justify-between gap-4"><p>Block orders outside each shop’s hours. Off by default, so the demo works at any time.</p><Switch label="Block orders outside opening hours" checked={db.settings.enforceOpeningHours} onChange={(on) => run((d, u) => updateSettings(u, { ...d.settings, enforceOpeningHours: on }), on ? 'Opening hours are enforced' : 'Ordering is always on')} /></div>
          </Panel>
        </div>
      </div>
    </>
  );
}
