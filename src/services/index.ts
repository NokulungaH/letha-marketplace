import { STORAGE_PREFIX } from '@/config/brand';
import { createSeed } from '@/data/seed';
import { LocalStore } from './localStore';
import type { DataStore } from './store';

/** Swap this one line for a hosted backend. See "Moving to a real backend" in the README. */
export const store: DataStore = new LocalStore(window.localStorage, STORAGE_PREFIX, () => createSeed());
