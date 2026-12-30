import { Loader2 } from 'lucide-react';
import { type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes, useEffect, useId, useRef } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import type { AccountStatus, OrderStatus } from '@/types';
import { statusLabels } from '@/services/orderFlow';

type Variant = 'primary' | 'secondary' | 'quiet' | 'danger';
const variants: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'border border-ink/25 bg-white text-ink hover:border-ink',
  quiet: 'text-brand hover:bg-brand-tint',
  danger: 'border border-danger/40 bg-white text-danger hover:bg-danger-tint',
};
const buttonClass = (variant: Variant, className = '') =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-[0.95rem] font-semibold transition-colors disabled:opacity-50 ${variants[variant]} ${className}`;

export function Button({ variant = 'primary', busy, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; busy?: boolean }) {
  return (
    <button type="button" {...rest} disabled={rest.disabled || busy} className={buttonClass(variant, className)}>
      {busy && <Loader2 className="size-4 animate-spin" />}{children}
    </button>
  );
}

export function LinkButton({ variant = 'primary', className, ...rest }: LinkProps & { variant?: Variant; className?: string }) {
  return <Link {...rest} className={buttonClass(variant, className)} />;
}

const control = 'min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-base placeholder:text-soft/80';
interface FieldProps { label: string; error?: string; hint?: string }

function Field({ label, error, hint, id, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      {children}
      {hint && !error && <p id={`${id}-note`} className="mt-1 text-sm text-soft">{hint}</p>}
      {error && <p id={`${id}-note`} className="mt-1 text-sm font-medium text-danger">{error}</p>}
    </div>
  );
}
const describe = (id: string, { error, hint }: FieldProps) => ({
  id, 'aria-invalid': Boolean(error), 'aria-describedby': error || hint ? `${id}-note` : undefined,
  className: `${control} ${error ? 'border-danger' : 'border-ink/30'}`,
});

export function TextField({ label, error, hint, ...rest }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return <Field {...{ label, error, hint, id }}><input {...rest} {...describe(id, { label, error, hint })} /></Field>;
}
export function TextArea({ label, error, hint, ...rest }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return <Field {...{ label, error, hint, id }}><textarea rows={3} {...rest} {...describe(id, { label, error, hint })} /></Field>;
}
export function SelectField({ label, error, hint, children, ...rest }: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return <Field {...{ label, error, hint, id }}><select {...rest} {...describe(id, { label, error, hint })}>{children}</select></Field>;
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange(next: boolean): void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
      className="inline-flex min-h-11 items-center disabled:opacity-50">
      <span className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${checked ? 'bg-leaf' : 'bg-soft/70'}`}>
        <span className={`size-5 rounded-full bg-white transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </span>
    </button>
  );
}

type Tone = 'neutral' | 'good' | 'wait' | 'bad' | 'info';
const tones: Record<Tone, string> = {
  neutral: 'bg-line text-ink', good: 'bg-leaf-tint text-leaf', wait: 'bg-amber-tint text-amber-ink',
  bad: 'bg-danger-tint text-danger', info: 'bg-sky-tint text-sky-ink',
};
export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded px-2 py-0.5 text-sm font-semibold ${tones[tone]}`}>{children}</span>;
}
const orderTones: Record<OrderStatus, Tone> = {
  placed: 'wait', accepted: 'info', preparing: 'info', driver_assigned: 'info', collected: 'info', delivered: 'good', rejected: 'bad', cancelled: 'neutral',
};
export const OrderBadge = ({ status }: { status: OrderStatus }) => <Badge tone={orderTones[status]}>{statusLabels[status]}</Badge>;
const accountTones: Record<AccountStatus, Tone> = { pending: 'wait', approved: 'good', rejected: 'bad', suspended: 'neutral' };
export const accountLabels: Record<AccountStatus, string> = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected', suspended: 'Suspended' };
export const AccountBadge = ({ status }: { status: AccountStatus }) => <Badge tone={accountTones[status]}>{accountLabels[status]}</Badge>;

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="border-y border-dashed border-ink/20 px-4 py-12 text-center">
      <p className="font-display text-xl font-bold">{title}</p>
      {children && <p className="mx-auto mt-1 max-w-md text-soft">{children}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function Notice({ tone = 'info', children }: { tone?: Tone; children: ReactNode }) {
  return <div className={`rounded-lg px-4 py-3 text-sm ${tones[tone]}`}>{children}</div>;
}

export function PageTitle({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-3xl md:text-4xl">{title}</h1>{children && <p className="mt-1 max-w-2xl text-soft">{children}</p>}</div>
      {action}
    </div>
  );
}

export function Panel({ title, action, children, className = '' }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-lg border border-line bg-white p-4 md:p-5 ${className}`}>
      {title && <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl">{title}</h2>{action}</div>}
      {children}
    </section>
  );
}

/** Headline figures in one ruled strip. */
export function Stats({ items }: { items: { label: string; value: string; note?: string }[] }) {
  return (
    <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line ${items.length > 2 ? "lg:grid-cols-4" : ""}`}>
      {items.map((item) => (
        <div key={item.label} className="flex flex-col bg-white p-4">
          <dt className="text-sm text-soft">{item.label}</dt>
          <dd className="font-display text-2xl font-bold md:text-3xl">{item.value}</dd>
          {item.note && <dd className="mt-1 text-sm text-soft">{item.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function Tabs<T extends string>({ value, onChange, options, label }: { value: T; onChange(v: NoInfer<T>): void; options: { value: NoInfer<T>; label: string; count?: number }[]; label: string }) {
  return (
    <div role="group" aria-label={label} className="no-scrollbar mb-4 flex gap-2 overflow-x-auto p-1">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
          className={`min-h-11 shrink-0 rounded-lg px-4 text-[0.95rem] font-semibold ${o.value === value ? 'bg-ink text-white' : 'border border-line bg-white hover:border-ink'}`}>
          {o.label}{o.count !== undefined && <span className="ml-2 opacity-80">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

/** Built on the browser's own dialog, which handles focus and the Escape key. */
export function Dialog({ title, onClose, children }: { title: string; onClose(): void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onClose(); }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl bg-white p-5 text-ink shadow-xl backdrop:bg-ink/60 md:p-6">
      <h2 id={titleId} className="mb-3 text-2xl">{title}</h2>
      {children}
    </dialog>
  );
}

export function Loading() {
  return <div role="status" className="grid min-h-dvh place-items-center"><span className="flex items-center gap-3 text-soft"><Loader2 className="size-5 animate-spin" />Opening the shops…</span></div>;
}
