import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { vehicleLabels } from '@/components/AccountParts';
import { Button, Notice, PageTitle, Panel, SelectField, TextField } from '@/components/ui';
import { DEMO_PASSWORD, brand } from '@/config/brand';
import { useMarketplace } from '@/context/MarketplaceContext';
import { suburbs } from '@/data/suburbs';
import { useForm } from '@/hooks/useForm';
import { usePageTitle } from '@/hooks/usePageTitle';
import { registerDriver } from '@/services/marketplace';
import type { User, VehicleType } from '@/types';
import { email, phone, required, validate, vehicleRegistration } from '@/utils/validation';

export function RegisterDriver() {
  usePageTitle('Drive with us');
  const { run, signInAs } = useMarketplace();
  const navigate = useNavigate();
  const [licence, setLicence] = useState(false);
  const [insurance, setInsurance] = useState(false);
  const form = useForm({ name: '', email: '', phone: '', suburbId: 'umbilo', vehicleType: 'motorbike' as VehicleType, vehicleRegistration: '' }, (v) =>
    validate(v, { name: [required('your full name')], email: [email], phone: [phone], vehicleRegistration: [vehicleRegistration] }));
  const submit = form.submit(async (v) => {
    const user = await run<User>((db) => {
      const result = registerDriver(db, { ...v, licenceStatus: licence ? 'submitted' : 'not_submitted', insuranceStatus: insurance ? 'submitted' : 'not_submitted' });
      return { changes: result.changes, value: result.user };
    }, 'Application sent for approval');
    if (user && user !== true) {
      signInAs(user);
      navigate('/driver');
    }
  });
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:py-12">
      <PageTitle title={`Deliver with ${brand.name}`}>Use your own vehicle, go online when it suits you, and see the pay before you accept. An administrator approves every driver.</PageTitle>
      <form noValidate onSubmit={submit} className="space-y-6">
        <Panel title="About you">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Full name" autoComplete="off" {...form.field('name')} />
            <TextField label="Email" type="email" autoComplete="off" hint={`You’ll sign in with this and ${DEMO_PASSWORD}`} {...form.field('email')} />
            <TextField label="Phone number" type="tel" autoComplete="off" hint="000 000 0000 works" {...form.field('phone')} />
            <SelectField label="Home suburb" {...form.field('suburbId')}>{suburbs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</SelectField>
          </div>
        </Panel>
        <Panel title="Your vehicle">
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField label="Vehicle type" {...form.field('vehicleType')}>{Object.entries(vehicleLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</SelectField>
            <TextField label="Vehicle registration" autoComplete="off" placeholder="ND 000-123" {...form.field('vehicleRegistration')} />
          </div>
        </Panel>
        <Panel title="Checks (simulated)">
          <Notice tone="wait">Tick these to pretend you’ve sent the documents. Nothing is uploaded, and nobody checks a real licence.</Notice>
          <label className="mt-2 flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5" checked={licence} onChange={(e) => setLicence(e.target.checked)} />Submit a demo driver’s licence</label>
          <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5" checked={insurance} onChange={(e) => setInsurance(e.target.checked)} />Submit demo vehicle insurance</label>
        </Panel>
        <Button type="submit" busy={form.busy}>Send application</Button>
      </form>
    </div>
  );
}
