import { Button, Dialog, TextField } from './ui';
import { useForm } from '@/hooks/useForm';
import { minLength, validate } from '@/utils/validation';

/** Asks why before turning something down, so the other side gets an explanation. */
export function ReasonDialog({ title, text, confirm, onConfirm, onClose }: { title: string; text: string; confirm: string; onConfirm(reason: string): Promise<unknown>; onClose(): void }) {
  const form = useForm({ reason: '' }, (v) => validate(v, { reason: [minLength('a reason', 4)] }));
  return (
    <Dialog title={title} onClose={onClose}>
      <form noValidate className="space-y-4" onSubmit={form.submit(async (v) => { await onConfirm(v.reason.trim()); onClose(); })}>
        <p className="text-soft">{text}</p>
        <TextField label="Reason" maxLength={140} {...form.field('reason')} />
        <div className="flex flex-wrap gap-3"><Button type="submit" variant="danger" busy={form.busy}>{confirm}</Button><Button variant="secondary" onClick={onClose}>Go back</Button></div>
      </form>
    </Dialog>
  );
}
