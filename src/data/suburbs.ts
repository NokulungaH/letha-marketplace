import type { Suburb } from '@/types';

/** Delivery zones. Positions are approximate suburb centres, good enough for demo distances. */
export const suburbs: Suburb[] = [
  { id: 'umbilo', name: 'Umbilo', lat: -29.885, lng: 30.984 },
  { id: 'glenwood', name: 'Glenwood', lat: -29.871, lng: 30.99 },
  { id: 'glenmore', name: 'Glenmore', lat: -29.876, lng: 30.976 },
  { id: 'carrington-heights', name: 'Carrington Heights', lat: -29.884, lng: 30.968 },
  { id: 'congella', name: 'Congella', lat: -29.879, lng: 31.0 },
  { id: 'bulwer', name: 'Bulwer', lat: -29.866, lng: 30.998 },
  { id: 'manor-gardens', name: 'Manor Gardens', lat: -29.866, lng: 30.965 },
  { id: 'berea', name: 'Berea', lat: -29.851, lng: 30.997 },
  { id: 'musgrave', name: 'Musgrave', lat: -29.847, lng: 31.002 },
  { id: 'rossburgh', name: 'Rossburgh', lat: -29.905, lng: 30.975 },
  { id: 'sea-view', name: 'Sea View', lat: -29.911, lng: 30.959 },
  { id: 'montclair', name: 'Montclair', lat: -29.925, lng: 30.962 },
];

export const suburbIds = suburbs.map((s) => s.id);
export const findSuburb = (id: string): Suburb | undefined => suburbs.find((s) => s.id === id);
export const suburbName = (id: string): string => findSuburb(id)?.name ?? 'Unknown suburb';
