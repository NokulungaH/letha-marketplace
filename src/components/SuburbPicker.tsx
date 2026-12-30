import { suburbs } from '@/data/suburbs';

export function SuburbPicker({ value, onChange, error }: { value: string[]; onChange(ids: string[]): void; error?: string }) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-semibold">Suburbs you deliver to</legend>
      <div className="grid grid-cols-2 sm:grid-cols-3">
        {suburbs.map((s) => (
          <label key={s.id} className="flex min-h-11 items-center gap-2">
            <input type="checkbox" className="size-5" checked={value.includes(s.id)} aria-invalid={Boolean(error)}
              onChange={(e) => onChange(e.target.checked ? [...value, s.id] : value.filter((id) => id !== s.id))} />{s.name}
          </label>
        ))}
      </div>
      {error && <p className="mt-1 text-sm font-medium text-danger">{error}</p>}
    </fieldset>
  );
}
