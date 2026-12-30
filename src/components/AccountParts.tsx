import { BadgeCheck, CircleDashed, Clock } from 'lucide-react';
import type { CheckStatus, VehicleType } from '@/types';
import { Badge } from './ui';

export const vehicleLabels: Record<VehicleType, string> = { motorbike: 'Motorbike', scooter: 'Scooter', car: 'Car', bakkie: 'Bakkie' };

const checks = {
  not_submitted: { label: 'Not submitted', tone: 'neutral', icon: CircleDashed },
  submitted: { label: 'Waiting for review', tone: 'wait', icon: Clock },
  verified: { label: 'Verified (simulated)', tone: 'good', icon: BadgeCheck },
} as const;

export function CheckBadge({ status }: { status: CheckStatus }) {
  const { label, tone, icon: Icon } = checks[status];
  return <Badge tone={tone}><Icon className="size-4" aria-hidden="true" />{label}</Badge>;
}

export function Facts({ rows }: { rows: [label: string, value: React.ReactNode][] }) {
  return <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">{rows.map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-sm text-soft">{label}</dt><dd className="break-words font-medium">{value}</dd></div>)}</dl>;
}
