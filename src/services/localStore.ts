import type { Database } from '@/types';
import { DomainError } from '@/utils/errors';
import { type Changes, type DataStore, collectionNames } from './store';

type KeyValue = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Keeps the whole demo database in this browser, one key per collection. */
export class LocalStore implements DataStore {
  constructor(
    private readonly storage: KeyValue,
    private readonly prefix: string,
    private readonly seed: () => Database,
  ) {}

  private key(name: string): string {
    return `${this.prefix}:${name}`;
  }

  private write(name: string, value: unknown): void {
    try {
      this.storage.setItem(this.key(name), JSON.stringify(value));
    } catch {
      throw new DomainError('This browser’s storage is full or blocked, so the change wasn’t saved.');
    }
  }

  async load(): Promise<Database> {
    const names = [...collectionNames, 'settings'] as const;
    try {
      const entries = names.map((name) => {
        const value: unknown = JSON.parse(this.storage.getItem(this.key(name)) ?? 'null');
        const valid = name === 'settings' ? value !== null && typeof value === 'object' : Array.isArray(value);
        if (!valid) throw new Error(`Missing or damaged: ${name}`);
        return [name, value];
      });
      return Object.fromEntries(entries) as Database;
    } catch {
      // First visit, or saved data that can't be read: start from the sample data.
      const fresh = this.seed();
      for (const name of names) this.write(name, fresh[name]);
      return fresh;
    }
  }

  async apply(changes: Changes): Promise<void> {
    const db = await this.load();
    for (const name of collectionNames) {
      const incoming = changes[name] as { id: string }[] | undefined;
      const removed = new Set(changes.remove?.filter((r) => r.collection === name).map((r) => r.id));
      if (!incoming?.length && !removed.size) continue;
      const records = new Map((db[name] as { id: string }[]).map((record) => [record.id, record]));
      for (const record of incoming ?? []) records.set(record.id, record);
      for (const id of removed) records.delete(id);
      this.write(name, [...records.values()]);
    }
    if (changes.settings) this.write('settings', changes.settings);
  }

  subscribe(onChange: () => void): () => void {
    const listener = (event: StorageEvent) => {
      if (event.key === null || event.key.startsWith(`${this.prefix}:`)) onChange();
    };
    window.addEventListener('storage', listener);
    return () => window.removeEventListener('storage', listener);
  }

  async reset(): Promise<void> {
    for (const name of [...collectionNames, 'settings']) this.storage.removeItem(this.key(name));
    await this.load();
  }
}
