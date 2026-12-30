import { useNavigate } from 'react-router-dom';
import { Button, PageTitle, SelectField, TextField } from '@/components/ui';
import { DEMO_PASSWORD } from '@/config/brand';
import { useMarketplace } from '@/context/MarketplaceContext';
import { suburbs } from '@/data/suburbs';
import { useForm } from '@/hooks/useForm';
import { usePageTitle } from '@/hooks/usePageTitle';
import { registerCustomer } from '@/services/marketplace';
import type { User } from '@/types';
import { email, minLength, phone, required, validate } from '@/utils/validation';

export function RegisterCustomer() {
  usePageTitle('Create an account');
  const { run, signInAs, suburbId } = useMarketplace();
  const navigate = useNavigate();
  const form = useForm({ name: '', email: '', phone: '', street: '', suburbId }, (v) =>
    validate(v, { name: [required('your name')], email: [email], phone: [phone], street: [minLength('a street address', 5)] }));
  const submit = form.submit(async (v) => {
    const user = await run<User>((db) => {
      const result = registerCustomer(db, { ...v, address: { street: v.street.trim(), suburbId: v.suburbId } });
      return { changes: result.changes, value: result.user };
    }, 'Demo account created');
    if (user && user !== true) {
      signInAs(user);
      navigate('/');
    }
  });
  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <PageTitle title="Create a customer account">Saved in this browser only. Made-up details work well, and you’ll sign in with {DEMO_PASSWORD}</PageTitle>
      <form noValidate onSubmit={submit} className="space-y-4">
        <TextField label="Full name" autoComplete="off" {...form.field('name')} />
        <TextField label="Email" type="email" autoComplete="off" {...form.field('email')} />
        <TextField label="Phone number" type="tel" autoComplete="off" hint="000 000 0000 works" {...form.field('phone')} />
        <TextField label="Street address" autoComplete="off" {...form.field('street')} />
        <SelectField label="Suburb" {...form.field('suburbId')}>{suburbs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</SelectField>
        <Button type="submit" busy={form.busy}>Create account</Button>
      </form>
    </div>
  );
}
