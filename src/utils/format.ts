import type { Cents } from '@/types';

/** 123456 -> "R1 234.56", the way prices are written in South Africa. */
export function formatRand(cents: Cents): string {
  const sign = cents < 0 ? '-' : '';
  const [rand = '0', rest = '00'] = (Math.abs(cents) / 100).toFixed(2).split('.');
  return `${sign}R${rand.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}.${rest}`;
}

/** Reads "45", "45.5", "45,50" or "R45.50". Returns null when it isn't a price. */
export function parseRand(input: string): Cents | null {
  const cleaned = input.trim().replace(/^R/i, '').replace(/[\s\u00a0]/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}

export const centsToInput = (cents: Cents): string => (cents / 100).toFixed(2);
export const formatPercent = (rate: number): string => `${Number((rate * 100).toFixed(1))}%`;
export const formatKm = (km: number): string => `${km.toFixed(1)} km`;

const timeZone = 'Africa/Johannesburg';
const timeFormat = new Intl.DateTimeFormat('en-ZA', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone });
const dateFormat = new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'short', timeZone });

export const formatTime = (iso: string): string => timeFormat.format(new Date(iso));
export const formatDate = (iso: string): string => dateFormat.format(new Date(iso));
export const formatDateTime = (iso: string): string => `${formatDate(iso)}, ${formatTime(iso)}`;

export const plural = (count: number, one: string, many = `${one}s`): string => `${count} ${count === 1 ? one : many}`;
