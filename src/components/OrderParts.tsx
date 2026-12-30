import { Check, MapPin, MessageSquareText, Store } from 'lucide-react';
import { suburbName } from '@/data/suburbs';
import { progressSteps, statusLabels } from '@/services/orderFlow';
import type { Address, Order, OrderFinancials, OrderItem } from '@/types';
import { formatDateTime, formatKm, formatRand, formatTime } from '@/utils/format';
import { ProductImageView } from './ProductArt';

export const addressText = (a: Address): string => `${a.street}, ${suburbName(a.suburbId)}`;

export function ItemList({ items }: { items: OrderItem[] }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li key={item.productId} className="flex items-center gap-3 py-2">
          <ProductImageView image={item.image} name={item.name} className="size-11 rounded" />
          <span className="min-w-0 flex-1"><strong className="font-semibold">{item.quantity} ×</strong> {item.name}</span>
          <span className="tabular-nums">{formatRand(item.unitPriceCents * item.quantity)}</span>
        </li>
      ))}
    </ul>
  );
}

export function MoneyRow({ label, cents, strong, minus }: { label: string; cents: number; strong?: boolean; minus?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 py-1 ${strong ? 'mt-1 border-t border-line pt-3 text-lg font-bold' : ''}`}>
      <dt>{label}</dt><dd className="tabular-nums">{minus && cents > 0 ? '−' : ''}{formatRand(cents)}</dd>
    </div>
  );
}

export function CustomerTotals({ money }: { money: OrderFinancials }) {
  return (
    <dl>
      <MoneyRow label="Subtotal" cents={money.subtotalCents} />
      <MoneyRow label={`Delivery (about ${formatKm(money.distanceKm)})`} cents={money.deliveryFeeCents} />
      <MoneyRow label="Service fee" cents={money.platformFeeCents} />
      <MoneyRow label="Total" cents={money.totalCents} strong />
    </dl>
  );
}

/** Where the order is now, with the time each step happened. */
export function Timeline({ order }: { order: Order }) {
  const stopped = order.status === 'rejected' || order.status === 'cancelled';
  // A step can happen twice, for example when a delivery is handed to a new driver.
  const timeOf = (status: Order['status']) => order.events.findLast((e) => e.status === status);
  const reached = progressSteps.indexOf(order.status);
  const steps = stopped ? order.events.map((e) => e.status) : progressSteps;
  return (
    <ol data-testid="timeline">
      {steps.map((status, i) => {
        const done = stopped || i <= reached;
        const event = done ? timeOf(status) : undefined;
        const last = i === steps.length - 1;
        return (
          <li key={status} aria-current={status === order.status ? 'step' : undefined} className="relative flex gap-4 pb-6 last:pb-0">
            {!last && <span aria-hidden="true" className={`absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-0.5 ${stopped || i < reached ? 'bg-brand' : 'bg-line'}`} />}
            <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full ${done ? 'bg-brand text-white' : 'border-2 border-line bg-white'}`}>{done && <Check className="size-4" />}</span>
            <div className={done ? '' : 'text-soft'}>
              <p className={status === order.status ? 'font-bold' : 'font-medium'}>{statusLabels[status]}</p>
              {event && <p className="text-sm text-soft">{formatDateTime(event.at)}{event.by === 'simulation' && ' (simulated)'}</p>}
              {event?.note && <p className="text-sm">{event.note}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function RouteDetails({ order }: { order: Order }) {
  const rows = [
    { icon: Store, label: 'Collect from', text: `${order.businessName}, ${addressText(order.collectionAddress)}` },
    { icon: MapPin, label: 'Deliver to', text: `${order.customerName}, ${addressText(order.deliveryAddress)}` },
    ...(order.instructions ? [{ icon: MessageSquareText, label: 'Instructions', text: order.instructions }] : []),
  ];
  return (
    <dl className="space-y-3">
      {rows.map(({ icon: Icon, label, text }) => (
        <div key={label} className="grid grid-cols-[1.25rem_1fr] gap-x-3">
          <dt className="contents text-sm text-soft"><Icon aria-hidden="true" className="mt-0.5 size-5 text-brand" /><span>{label}</span></dt>
          <dd className="col-start-2 font-medium">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

export const placedAt = (order: Order): string => `${order.number}, placed ${formatDateTime(order.createdAt)}`;
export const placedTime = (order: Order): string => formatTime(order.createdAt);
