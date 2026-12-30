import { CheckBadge, Facts, vehicleLabels } from '@/components/AccountParts';
import { AccountBadge, Notice, PageTitle, Panel } from '@/components/ui';
import { suburbName } from '@/data/suburbs';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useMyDriver } from './useMyDriver';

export function DriverProfile() {
  usePageTitle('Driver profile');
  const { driver } = useMyDriver();
  return (
    <div className="space-y-6">
      <PageTitle title="Your profile" />
      <Panel title="Details" action={<AccountBadge status={driver.status} />}>
        <Facts rows={[['Name', driver.name], ['Email', driver.email], ['Phone', driver.phone], ['Home suburb', suburbName(driver.suburbId)], ['Vehicle', vehicleLabels[driver.vehicleType]], ['Registration', driver.vehicleRegistration]]} />
      </Panel>
      <Panel title="Checks (simulated)">
        <Facts rows={[['Driver’s licence', <CheckBadge status={driver.licenceStatus} />], ['Vehicle insurance', <CheckBadge status={driver.insuranceStatus} />]]} />
        <div className="mt-4"><Notice tone="wait">No licence or insurance was really checked. An administrator changes these labels by hand in this demo.</Notice></div>
      </Panel>
    </div>
  );
}
