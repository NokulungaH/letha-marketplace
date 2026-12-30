import { useState } from 'react';
import { CheckBadge, Facts, vehicleLabels } from '@/components/AccountParts';
import { addressText } from '@/components/OrderParts';
import { ReasonDialog } from '@/components/ReasonDialog';
import { AccountBadge, Button, Empty, PageTitle, Tabs, accountLabels } from '@/components/ui';
import { useMarketplace } from '@/context/MarketplaceContext';
import { suburbName } from '@/data/suburbs';
import { usePageTitle } from '@/hooks/usePageTitle';
import { canReview, reviewBusiness, reviewDriver, setDriverCheck } from '@/services/marketplace';
import type { AccountStatus, Business, Driver } from '@/types';
import { formatDate } from '@/utils/format';

const statuses: AccountStatus[] = ['pending', 'approved', 'rejected', 'suspended'];
const emptyText: Record<AccountStatus, string> = {
  pending: 'Nothing is waiting for a decision.', approved: 'No accounts are approved.', rejected: 'No applications have been rejected.', suspended: 'No accounts are suspended.',
};

/** One screen for both account types, because the review steps are the same. */
export function AdminAccounts({ kind }: { kind: 'businesses' | 'drivers' }) {
  const isShop = kind === 'businesses';
  usePageTitle(isShop ? 'Businesses' : 'Drivers');
  const { db, run } = useMarketplace();
  const list: (Business | Driver)[] = db[kind];
  const [status, setStatus] = useState<AccountStatus>('pending');
  const [asking, setAsking] = useState<{ id: string; name: string; to: 'rejected' | 'suspended' } | null>(null);
  const review = (id: string, name: string, to: AccountStatus, reason?: string) =>
    run((d, u) => (isShop ? reviewBusiness : reviewDriver)(d, u, id, to, reason), `${name}: ${accountLabels[to].toLowerCase()}`);
  const shown = list.filter((a) => a.status === status);

  return (
    <>
      <PageTitle title={isShop ? 'Businesses' : 'Drivers'}>{isShop ? 'Only approved businesses are visible to customers.' : 'Only approved drivers can go online. All checks are simulated.'}</PageTitle>
      <Tabs label="Filter by account status" value={status} onChange={setStatus} options={statuses.map((s) => ({ value: s, label: accountLabels[s], count: list.filter((a) => a.status === s).length }))} />
      {shown.length === 0 && <Empty title={`No ${status} ${kind}`}>{emptyText[status]}</Empty>}
      <ul className="space-y-4">
        {shown.map((account) => (
          <li key={account.id} data-testid={`account-${account.id}`} className="rounded-lg border border-line bg-white p-4 md:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl">{account.name}</h2><AccountBadge status={account.status} /></div>
            {'ownerId' in account ? (
              <Facts rows={[
                ['Owner', account.ownerName], ['Category', db.categories.find((c) => c.id === account.categoryId)?.name ?? 'None'], ['Address', addressText(account.address)], ['Contact', `${account.email}, ${account.phone}`],
                ['Delivers to', account.deliverySuburbIds.length === 12 ? 'All suburbs' : account.deliverySuburbIds.map(suburbName).join(', ')], ['Demo documents', account.documents.map((d) => d.kind).join(', ') || 'None'],
                ['About', account.description], ['Applied', formatDate(account.createdAt)],
              ]} />
            ) : (
              <Facts rows={[
                ['Vehicle', `${vehicleLabels[account.vehicleType]}, ${account.vehicleRegistration}`], ['Home suburb', suburbName(account.suburbId)], ['Contact', `${account.email}, ${account.phone}`], ['Online', account.available ? 'Yes' : 'No'],
                ...([['Driver’s licence', 'licenceStatus'], ['Vehicle insurance', 'insuranceStatus']] as const).map(([label, key]): [string, React.ReactNode] => [label,
                  <span className="flex flex-wrap items-center gap-2"><CheckBadge status={account[key]} />{account[key] === 'submitted' && <button type="button" aria-label={`Mark ${label.toLowerCase()} as verified for ${account.name}`} onClick={() => run((d, u) => setDriverCheck(d, u, account.id, key, 'verified'), `${label} marked as verified`)} className="min-h-11 font-semibold text-brand underline">Mark as verified</button>}</span>]),
              ]} />
            )}
            {account.statusReason && <p className="mt-3 border-l-4 border-marigold pl-3"><strong>Reason:</strong> {account.statusReason}</p>}
            <div className="mt-4 flex flex-wrap gap-3">
              {canReview(account.status, 'approved') && <Button aria-label={`Approve ${account.name}`} onClick={() => review(account.id, account.name, 'approved')}>{account.status === 'suspended' ? 'Lift suspension' : 'Approve'}</Button>}
              {(['rejected', 'suspended'] as const).filter((to) => canReview(account.status, to)).map((to) => <Button key={to} variant="danger" aria-label={`${to === 'rejected' ? 'Reject' : 'Suspend'} ${account.name}`} onClick={() => setAsking({ id: account.id, name: account.name, to })}>{to === 'rejected' ? 'Reject' : 'Suspend'}</Button>)}
            </div>
          </li>
        ))}
      </ul>
      {asking && <ReasonDialog title={`${asking.to === 'rejected' ? 'Reject' : 'Suspend'} ${asking.name}?`} confirm={asking.to === 'rejected' ? 'Reject application' : 'Suspend account'}
        text={asking.to === 'rejected' ? 'They’ll see your reason. You can still approve them later.' : isShop ? 'The shop disappears from the marketplace, but it can finish open orders.' : 'The driver goes offline. An order they haven’t collected goes to other drivers.'}
        onConfirm={(reason) => review(asking.id, asking.name, asking.to, reason)} onClose={() => setAsking(null)} />}
    </>
  );
}
