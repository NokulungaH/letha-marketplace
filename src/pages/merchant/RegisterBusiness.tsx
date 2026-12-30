import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SuburbPicker } from '@/components/SuburbPicker';
import { Button, Notice, PageTitle, Panel, SelectField, TextArea, TextField } from '@/components/ui';
import { DEMO_PASSWORD, brand } from '@/config/brand';
import { useMarketplace } from '@/context/MarketplaceContext';
import { suburbs } from '@/data/suburbs';
import { useForm } from '@/hooks/useForm';
import { usePageTitle } from '@/hooks/usePageTitle';
import { registerBusiness } from '@/services/marketplace';
import type { DemoDocument, User } from '@/types';
import { formatPercent } from '@/utils/format';
import { demoAccountNumber, email, minLength, phone, required, validate } from '@/utils/validation';

const documentKinds = ['Owner ID', 'Proof of address', 'Business registration'];

export function RegisterBusiness() {
  usePageTitle('Sell with us');
  const { db, run, signInAs } = useMarketplace();
  const navigate = useNavigate();
  const [areas, setAreas] = useState<string[]>(['umbilo']);
  const [documents, setDocuments] = useState<DemoDocument[]>([]);
  const form = useForm(
    { businessName: '', name: '', email: '', phone: '', categoryId: '', street: '', suburbId: 'umbilo', description: '', bank: 'Demo Bank', accountHolder: '', accountNumber: '' },
    (v) => ({
      ...validate(v, {
        businessName: [required('the business name')], name: [required('the owner’s name')], email: [email], phone: [phone], categoryId: [required('a category')],
        street: [minLength('a street address', 5)], description: [minLength('a description', 20)], accountHolder: [required('the account holder')], accountNumber: [demoAccountNumber],
      }),
      ...(areas.length ? {} : { suburbId: 'Choose at least one delivery suburb below' }),
    }),
  );
  const submit = form.submit(async (v) => {
    const user = await run<User>((data) => {
      const result = registerBusiness(data, {
        businessName: v.businessName, name: v.name, email: v.email, phone: v.phone, categoryId: v.categoryId, address: { street: v.street.trim(), suburbId: v.suburbId },
        deliverySuburbIds: areas, description: v.description, bank: { bank: v.bank, accountHolder: v.accountHolder.trim(), accountNumber: v.accountNumber.trim() }, documents,
      });
      return { changes: result.changes, value: result.user };
    }, 'Application sent for approval');
    if (user && user !== true) {
      signInAs(user);
      navigate('/merchant');
    }
  });
  const setDocument = (kind: string, fileName?: string) => setDocuments((list) => [...list.filter((d) => d.kind !== kind), ...(fileName ? [{ kind, fileName }] : [])]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:py-12">
      <PageTitle title={`Sell on ${brand.name}`}>For corner shops, high-street stores and kitchen-table businesses. Commission is {formatPercent(db.settings.commissionRate)} of product sales. An administrator approves every shop before customers can see it.</PageTitle>
      <form noValidate onSubmit={submit} className="space-y-6">
        <Panel title="Your business">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Business name" maxLength={40} {...form.field('businessName')} />
            <SelectField label="Category" {...form.field('categoryId')}><option value="">Choose one</option>{db.categories.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</SelectField>
            <div className="sm:col-span-2"><TextArea label="Description" maxLength={200} hint="What you sell and what makes it worth ordering" {...form.field('description')} /></div>
            <TextField label="Street address" autoComplete="off" {...form.field('street')} />
            <SelectField label="Suburb" {...form.field('suburbId')}>{suburbs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</SelectField>
            <div className="sm:col-span-2"><SuburbPicker value={areas} onChange={setAreas} error={areas.length ? undefined : 'Choose at least one suburb'} /></div>
          </div>
        </Panel>
        <Panel title="Owner">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Owner name" autoComplete="off" {...form.field('name')} />
            <TextField label="Email" type="email" autoComplete="off" hint={`You’ll sign in with this and ${DEMO_PASSWORD}`} {...form.field('email')} />
            <TextField label="Phone number" type="tel" autoComplete="off" hint="000 000 0000 works" {...form.field('phone')} />
          </div>
        </Panel>
        <Panel title="Banking details (fake only)">
          <Notice tone="wait">Don’t enter a real account. The number must start with 0000 so nobody’s details end up in a demo.</Notice>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <SelectField label="Bank" {...form.field('bank')}><option>Demo Bank</option><option>Sample Savings Bank</option></SelectField>
            <TextField label="Account holder" autoComplete="off" {...form.field('accountHolder')} />
            <TextField label="Account number" inputMode="numeric" autoComplete="off" placeholder="0000 1234" {...form.field('accountNumber')} />
          </div>
        </Panel>
        <Panel title="Documents (demonstration)">
          <p className="mb-3 text-soft">Optional. Files are never uploaded or read. Only the file name is saved, in this browser.</p>
          <div className="grid gap-4 sm:grid-cols-3">
            {documentKinds.map((kind) => (
              <label key={kind} className="block text-sm font-semibold">{kind}
                <input type="file" onChange={(e) => setDocument(kind, e.target.files?.[0]?.name)} className="mt-1 block w-full text-sm font-normal file:mr-2 file:min-h-11 file:rounded-lg file:border file:border-ink/25 file:bg-white file:px-3" />
              </label>
            ))}
          </div>
        </Panel>
        <Button type="submit" busy={form.busy}>Send application</Button>
      </form>
    </div>
  );
}
