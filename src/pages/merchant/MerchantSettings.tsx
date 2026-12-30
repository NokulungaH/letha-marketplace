import { useState } from 'react';
import { addressText } from '@/components/OrderParts';
import { SuburbPicker } from '@/components/SuburbPicker';
import { Button, PageTitle, Panel, Switch, TextArea, TextField } from '@/components/ui';
import { useForm } from '@/hooks/useForm';
import { usePageTitle } from '@/hooks/usePageTitle';
import { dayNames } from '@/services/hours';
import { updateBusiness } from '@/services/marketplace';
import type { DayHours } from '@/types';
import { minLength, phone, validate } from '@/utils/validation';
import { useMyShop } from './useMyShop';

export function MerchantSettings() {
  usePageTitle('Shop settings');
  const { business, run } = useMyShop();
  const [hours, setHours] = useState(business.hours);
  const [areas, setAreas] = useState(business.deliverySuburbIds);
  const form = useForm({ description: business.description, phone: business.phone, prepMinutes: String(business.prepMinutes) }, (v) => ({
    ...validate(v, { description: [minLength('a description', 10)], phone: [phone] }),
    ...(/^\d+$/.test(v.prepMinutes) && Number(v.prepMinutes) >= 5 && Number(v.prepMinutes) <= 240 ? {} : { prepMinutes: 'Enter 5 to 240 minutes' }),
  }));
  const setDay = (index: number, change: Partial<DayHours>) => setHours((week) => week.map((d, i) => (i === index ? { ...d, ...change } : d)));
  const time = 'min-h-11 rounded-lg border border-ink/30 bg-white px-2 disabled:opacity-40';
  return (
    <>
      <PageTitle title="Shop settings">{business.name}, {addressText(business.address)}</PageTitle>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Panel title="Opening hours">
          <div className="mb-3 flex items-center justify-between gap-3 border-b border-line pb-3"><span>Take orders. Switch off when you’re too busy.</span><Switch label="Take orders" checked={business.acceptingOrders} onChange={(on) => run((d, u) => updateBusiness(d, u, { acceptingOrders: on }), on ? 'You’re taking orders' : 'Orders are paused')} /></div>
          <ul className="space-y-2">
            {hours.map((day, i) => (
              <li key={dayNames[i]} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <label className="flex min-h-11 w-32 items-center gap-2 font-semibold"><input type="checkbox" className="size-5" checked={!day.closed} onChange={(e) => setDay(i, { closed: !e.target.checked })} />{dayNames[i]}</label>
                <input type="time" aria-label={`${dayNames[i]} opens`} value={day.open} disabled={day.closed} onChange={(e) => setDay(i, { open: e.target.value })} className={time} />
                <span>to</span>
                <input type="time" aria-label={`${dayNames[i]} closes`} value={day.close} disabled={day.closed} onChange={(e) => setDay(i, { close: e.target.value })} className={time} />
              </li>
            ))}
          </ul>
          <Button className="mt-4" onClick={() => run((d, u) => updateBusiness(d, u, { hours }), 'Opening hours saved')}>Save hours</Button>
        </Panel>
        <Panel title="Shop details">
          <form noValidate className="space-y-4" onSubmit={form.submit((v) => run((d, u) => updateBusiness(d, u, { description: v.description.trim(), phone: v.phone.trim(), prepMinutes: Number(v.prepMinutes), deliverySuburbIds: areas }), 'Shop details saved'))}>
            <TextArea label="Description" maxLength={200} {...form.field('description')} />
            <div className="grid gap-4 sm:grid-cols-2"><TextField label="Phone number" type="tel" {...form.field('phone')} /><TextField label="Usual preparation time (minutes)" inputMode="numeric" {...form.field('prepMinutes')} /></div>
            <SuburbPicker value={areas} onChange={setAreas} error={areas.length ? undefined : 'Choose at least one suburb'} />
            <Button type="submit" busy={form.busy}>Save details</Button>
          </form>
        </Panel>
      </div>
    </>
  );
}
