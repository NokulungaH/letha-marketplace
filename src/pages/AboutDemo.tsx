import { useState } from 'react';
import { Button, Dialog, PageTitle } from '@/components/ui';
import { brand } from '@/config/brand';
import { useMarketplace } from '@/context/MarketplaceContext';
import { useToast } from '@/context/ToastContext';
import { usePageTitle } from '@/hooks/usePageTitle';

const rows: [feature: string, now: string, launch: string][] = [
  ['Accounts and sign-in', 'One shared password. Anyone can open any role.', 'Real accounts, passwords and server-side access rules.'],
  ['Payments', 'No card or bank details are asked for. Orders are marked as paid straight away.', 'A payment gateway, refunds and proof of payment.'],
  ['Shared orders', 'Saved in this browser only. Another phone or computer sees its own copy.', 'A shared database with live updates.'],
  ['Order tracking', 'Moves when you act as the shop or driver, or press the simulate button.', 'Status from real shops and drivers, with GPS.'],
  ['Distances and fees', 'Estimated between suburb centres, plus 30% for roads.', 'Real routes from a mapping service.'],
  ['Licence, insurance and documents', 'Only a file’s name is kept. Nothing is uploaded or checked.', 'Secure uploads and real verification.'],
  ['Payouts and banking', 'Estimates only. Account numbers must be fake.', 'Verified accounts and settlements.'],
  ['Messages', 'None are sent.', 'SMS, WhatsApp and email updates.'],
];

export function AboutDemo() {
  usePageTitle('About this demo');
  const { resetDemo } = useMarketplace();
  const { notify } = useToast();
  const [asking, setAsking] = useState(false);
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
      <PageTitle title="What’s real and what’s simulated">
        {brand.name} is a working concept. Every business, customer, driver and transaction in it is fictional, and everything you do stays in this browser.
      </PageTitle>
      <div className="divide-y divide-line border-y border-line">
        <div className="hidden grid-cols-3 gap-6 py-3 font-semibold md:grid" aria-hidden="true"><span>Feature</span><span>In this demo</span><span>Needed to launch</span></div>
        {rows.map(([feature, now, launch]) => (
          <section key={feature} className="grid gap-x-6 gap-y-2 py-4 md:grid-cols-3">
            <h2 className="text-lg">{feature}</h2>
            <p><strong className="font-semibold md:sr-only">In this demo: </strong>{now}</p>
            <p className="text-soft"><strong className="font-semibold md:sr-only">Needed to launch: </strong>{launch}</p>
          </section>
        ))}
      </div>
      <h2 className="mt-10 text-2xl">See an order from every side</h2>
      <p className="mt-2 max-w-2xl">Open this site in three tabs and choose a different role in each, using “View as” at the top. Place an order as the customer, accept it as the merchant, then deliver it as the driver. The tabs update each other.</p>
      <h2 className="mt-10 text-2xl">Start again</h2>
      <p className="mt-2 max-w-2xl">Resetting brings back the original sample data and clears your orders, accounts and changes.</p>
      <Button variant="danger" className="mt-4" onClick={() => setAsking(true)}>Reset demo data</Button>
      {asking && (
        <Dialog title="Reset all demo data?" onClose={() => setAsking(false)}>
          <p>Orders, accounts, products and prices you changed in this browser will be lost.</p>
          <div className="mt-5 flex gap-3">
            <Button variant="danger" onClick={async () => { await resetDemo(); setAsking(false); notify('Demo data reset'); }}>Reset</Button>
            <Button variant="secondary" onClick={() => setAsking(false)}>Cancel</Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
