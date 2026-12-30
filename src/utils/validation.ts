import { parseRand } from './format';

export type Errors<T> = Partial<Record<keyof T, string>>;
type Rule = (value: string) => string | undefined;

export const required = (label: string): Rule => (v) => (v.trim() ? undefined : `Enter ${label}`);

export const minLength = (label: string, length: number): Rule => (v) =>
  v.trim().length >= length ? undefined : `Enter ${label} (at least ${length} characters)`;

export const email: Rule = (v) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? undefined : 'Enter an email address, like name@example.com';

/** South African numbers, or the made-up 000 000 0000 form used across this demo. */
export const phone: Rule = (v) => {
  const digits = v.replace(/[\s()-]/g, '');
  return /^(\+27|0)[1-8]\d{8}$/.test(digits) || /^000\d{7}$/.test(digits)
    ? undefined
    : 'Enter a 10-digit phone number. For this demo, 000 000 0000 works';
};

export const price: Rule = (v) => {
  const cents = parseRand(v);
  if (cents === null) return 'Enter a price in rand, like 49.90';
  if (cents <= 0) return 'The price must be more than R0';
  if (cents > 5_000_000) return 'The price must be R50 000 or less';
  return undefined;
};

/** Blocks real account numbers from being typed into a demo. */
export const demoAccountNumber: Rule = (v) =>
  /^0000\d{4,8}$/.test(v.replace(/\s/g, ''))
    ? undefined
    : 'Use a fake number that starts with 0000. Never enter a real account number here';

export const vehicleRegistration: Rule = (v) =>
  /^(?=.*\d)[A-Z0-9 -]{4,12}$/i.test(v.trim()) ? undefined : 'Enter a registration, like ND 000-123';

/** Runs the first failing rule for each field. An empty result means the form is valid. */
export function validate<T extends object>(values: T, rules: Partial<Record<keyof T, Rule[]>>): Errors<T> {
  const errors: Errors<T> = {};
  for (const key of Object.keys(rules) as (keyof T)[]) {
    for (const rule of rules[key] ?? []) {
      const message = rule(String(values[key] ?? ''));
      if (message) {
        errors[key] = message;
        break;
      }
    }
  }
  return errors;
}

export const hasErrors = (errors: object): boolean => Object.values(errors).some(Boolean);
