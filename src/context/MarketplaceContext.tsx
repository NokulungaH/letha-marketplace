import { type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { STORAGE_PREFIX } from '@/config/brand';
import { store } from '@/services';
import { checkSignIn, session } from '@/services/auth';
import { emptyCart } from '@/services/cart';
import type { Changes } from '@/services/store';
import type { Cart, Database, User } from '@/types';
import { errorMessage } from '@/utils/errors';
import { suburbs } from '@/data/suburbs';
import { useToast } from './ToastContext';

/** An action reads fresh data and returns what to save, optionally with a value for the screen. */
type Action<T> = (db: Database, user: User | null) => Changes | { changes: Changes; value: T };

interface Marketplace {
  db: Database;
  user: User | null;
  cart: Cart;
  suburbId: string;
  setSuburbId(id: string): void;
  updateCart(update: (cart: Cart) => Cart): boolean;
  /** Runs an action, saves it and refreshes the screen. Shows any problem as a message and returns null. */
  run<T = true>(action: Action<T>, success?: string): Promise<T | true | null>;
  signIn(email: string, password: string): Promise<User>;
  signInAs(user: User): void;
  signOut(): void;
  resetDemo(): Promise<void>;
}

const MarketplaceContext = createContext<Marketplace | null>(null);

const suburbKey = `${STORAGE_PREFIX}:suburb`;
const cartKey = (userId: string | null) => `${STORAGE_PREFIX}:cart:${userId ?? 'guest'}`;

function readCart(userId: string | null): Cart {
  try {
    const cart = JSON.parse(localStorage.getItem(cartKey(userId)) ?? 'null') as Cart | null;
    return cart && Array.isArray(cart.lines) ? cart : emptyCart;
  } catch {
    return emptyCart;
  }
}

const writeCart = (userId: string | null, cart: Cart) => localStorage.setItem(cartKey(userId), JSON.stringify(cart));

function readSuburb(): string {
  const saved = localStorage.getItem(suburbKey);
  return suburbs.some((s) => s.id === saved) ? saved! : 'umbilo';
}

export function MarketplaceProvider({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const [db, setDb] = useState<Database | null>(null);
  const [userId, setUserId] = useState(session.read);
  const [cart, setCart] = useState<Cart>(() => readCart(session.read()));
  const [suburbId, setSuburb] = useState(readSuburb);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const { notify } = useToast();

  useEffect(() => {
    const refresh = () => void store.load().then(setDb).catch((e) => notify(errorMessage(e), 'error'));
    refresh();
    return store.subscribe(refresh);
  }, [notify]);

  const user = useMemo(() => db?.users.find((u) => u.id === userId) ?? null, [db, userId]);

  const run = useCallback(
    <T,>(action: Action<T>, success?: string): Promise<T | true | null> => {
      const task = async () => {
        try {
          const fresh = await store.load();
          const actor = fresh.users.find((u) => u.id === session.read()) ?? null;
          const result = action(fresh, actor);
          const wrapped = 'changes' in result;
          await store.apply(wrapped ? result.changes : result);
          setDb(await store.load());
          if (success) notify(success);
          return wrapped ? result.value : (true as const);
        } catch (error) {
          notify(errorMessage(error), 'error');
          setDb(await store.load());
          return null;
        }
      };
      // One at a time, so a double click can't act twice on the same old data.
      const next = queue.current.then(task, task);
      queue.current = next;
      return next;
    },
    [notify],
  );

  const updateCart = useCallback(
    (update: (cart: Cart) => Cart) => {
      try {
        const next = update(readCart(session.read()));
        writeCart(session.read(), next);
        setCart(next);
        return true;
      } catch (error) {
        notify(errorMessage(error), 'error');
        return false;
      }
    },
    [notify],
  );

  const signInAs = useCallback((next: User) => {
    const guest = readCart(null);
    // Keep what a visitor picked before signing in.
    if (next.role === 'customer' && session.read() === null && guest.lines.length) {
      writeCart(next.id, guest);
      writeCart(null, emptyCart);
    }
    session.write(next.id);
    setUserId(next.id);
    setCart(readCart(next.id));
    if (next.address) setSuburb(next.address.suburbId);
  }, []);

  const value = useMemo<Marketplace | null>(
    () =>
      db && {
        db, user, cart, suburbId, updateCart, run, signInAs,
        setSuburbId(id) {
          localStorage.setItem(suburbKey, id);
          setSuburb(id);
        },
        async signIn(email, password) {
          const found = checkSignIn(await store.load(), email, password);
          signInAs(found);
          return found;
        },
        signOut() {
          session.clear();
          setUserId(null);
          setCart(readCart(null));
        },
        async resetDemo() {
          Object.keys(localStorage).filter((k) => k.startsWith(`${STORAGE_PREFIX}:cart:`)).forEach((k) => localStorage.removeItem(k));
          await store.reset();
          const fresh = await store.load();
          setDb(fresh);
          setCart(emptyCart);
          if (!fresh.users.some((u) => u.id === session.read())) {
            session.clear();
            setUserId(null);
          }
        },
      },
    [db, user, cart, suburbId, updateCart, run, signInAs],
  );

  if (!value) return fallback;
  return <MarketplaceContext value={value}>{children}</MarketplaceContext>;
}

export function useMarketplace(): Marketplace {
  const value = useContext(MarketplaceContext);
  if (!value) throw new Error('useMarketplace must be used inside MarketplaceProvider');
  return value;
}
