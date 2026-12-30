import type { Business, DayHours, Settings, WeekHours } from '@/types';
import { DomainError } from '@/utils/errors';

export const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Durban is UTC+2 all year, so shop hours don't depend on the visitor's own clock. */
function localParts(now: Date): { day: number; time: string } {
  const local = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  return { day: local.getUTCDay(), time: local.toISOString().slice(11, 16) };
}

export function isWithinHours(hours: WeekHours, now: Date): boolean {
  const { day, time } = localParts(now);
  const today = hours[day];
  return Boolean(today && !today.closed && time >= today.open && time < today.close);
}

export interface Availability {
  canOrder: boolean;
  label: string;
  tone: 'open' | 'closed';
}

export function availability(business: Business, settings: Settings, now: Date): Availability {
  if (business.status !== 'approved') return { canOrder: false, label: 'Not available', tone: 'closed' };
  if (!business.acceptingOrders) return { canOrder: false, label: 'Not taking orders', tone: 'closed' };
  const { day, time } = localParts(now);
  const today = business.hours[day];
  if (isWithinHours(business.hours, now)) return { canOrder: true, label: `Open until ${today!.close}`, tone: 'open' };
  const label = today && !today.closed && time < today.open ? `Opens at ${today.open}` : 'Closed now';
  return { canOrder: !settings.enforceOpeningHours, label, tone: 'closed' };
}

export function validateHours(hours: WeekHours): void {
  hours.forEach((day: DayHours, i) => {
    if (!day.closed && !(day.open && day.close && day.open < day.close)) {
      throw new DomainError(`${dayNames[i]}: closing time must be later than opening time.`);
    }
  });
}
