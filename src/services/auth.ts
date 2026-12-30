import { DEMO_PASSWORD, STORAGE_PREFIX } from '@/config/brand';
import type { Database, Role, User } from '@/types';
import { DomainError } from '@/utils/errors';

/**
 * DEMO ONLY. This is not security: every account shares one published password
 * and all data sits in the visitor's own browser. Replace with real
 * authentication, plus access rules on the server, before launch.
 */
export function checkSignIn(db: Database, email: string, password: string): User {
  const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || password !== DEMO_PASSWORD) {
    throw new DomainError('That email and password don’t match a demo account.');
  }
  return user;
}

const sessionKey = `${STORAGE_PREFIX}:session`;

/** Kept per tab, so a shop, a driver and a customer can be open side by side. */
export const session = {
  read: (): string | null => sessionStorage.getItem(sessionKey),
  write: (userId: string): void => sessionStorage.setItem(sessionKey, userId),
  clear: (): void => sessionStorage.removeItem(sessionKey),
};

export const demoAccounts: { role: Role; email: string; label: string; about: string }[] = [
  { role: 'customer', email: 'customer@demo.co.za', label: 'Customer', about: 'Shop, check out and track an order' },
  { role: 'merchant', email: 'merchant@demo.co.za', label: 'Merchant', about: 'Run Bunny & Bean Takeaway' },
  { role: 'driver', email: 'driver@demo.co.za', label: 'Driver', about: 'Accept and complete deliveries' },
  { role: 'admin', email: 'admin@demo.co.za', label: 'Administrator', about: 'Approve accounts, set prices, see reports' },
];

export const roleHome: Record<Role, string> = { customer: '/', merchant: '/merchant', driver: '/driver', admin: '/admin' };
