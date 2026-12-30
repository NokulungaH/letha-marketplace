import type { CollectionName, Database, Settings } from '@/types';

/** Records to save or remove. Produced by the services, applied by a DataStore. */
export type Changes = {
  [K in CollectionName]?: Database[K];
} & {
  settings?: Settings;
  remove?: { collection: CollectionName; id: string }[];
};

/**
 * The only door to saved data. To move to Supabase or another backend, write a
 * second class with these methods and swap it in services/index.ts. Every
 * method is already asynchronous, so screens won't need to change.
 */
export interface DataStore {
  load(): Promise<Database>;
  apply(changes: Changes): Promise<void>;
  /** Calls back when data changes somewhere else, such as another browser tab. */
  subscribe(onChange: () => void): () => void;
  reset(): Promise<void>;
}

export const collectionNames: CollectionName[] = ['users', 'businesses', 'products', 'drivers', 'orders', 'categories'];
