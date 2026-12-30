import { createSeed } from '@/data/seed';
import { LocalStore } from '@/services/localStore';
import type { Changes } from '@/services/store';
import type { Database, User } from '@/types';

export const NOW = new Date('2026-06-10T10:00:00Z'); // Wednesday, 12:00 in Durban

export class MemoryStorage {
  data = new Map<string, string>();
  getItem = (key: string) => this.data.get(key) ?? null;
  setItem(key: string, value: string) { this.data.set(key, value); }
  removeItem(key: string) { this.data.delete(key); }
}

/** A marketplace that saves through the real LocalStorage layer. */
export async function openMarket() {
  const storage = new MemoryStorage();
  const store = new LocalStore(storage, 'test', () => createSeed(NOW));
  let db = await store.load();
  return {
    storage, store,
    get db(): Database { return db; },
    user: (email: string): User => db.users.find((u) => u.email === email)!,
    async save(changes: Changes) { await store.apply(changes); db = await store.load(); },
    order: (id: string) => db.orders.find((o) => o.id === id)!,
  };
}
