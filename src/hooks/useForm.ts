import { type FormEvent, useState } from 'react';
import { type Errors, hasErrors } from '@/utils/validation';

/** Text form state: shows errors after the first attempt to submit, then keeps them up to date. */
export function useForm<T extends object>(initial: T, check: (values: T) => Errors<T>) {
  const [values, setValues] = useState(initial);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const errors: Errors<T> = tried ? check(values) : {};

  const set = <K extends keyof T>(key: K, value: T[K]) => setValues((v) => ({ ...v, [key]: value }));
  const field = (key: keyof T) => ({
    value: String(values[key] ?? ''),
    error: errors[key],
    onChange: (e: { target: { value: string } }) => set(key, e.target.value as T[typeof key]),
  });
  const submit = (action: (values: T) => unknown) => async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setTried(true);
    if (hasErrors(check(values))) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setBusy(true);
    try {
      await action(values);
    } finally {
      setBusy(false);
    }
  };
  return { values, set, field, errors, submit, busy };
}
