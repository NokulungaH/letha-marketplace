/** Bars with the exact value beside each one, so it reads as a chart and a table at once. */
export function BarList({ rows, empty = 'Nothing to show yet.' }: { rows: { label: string; value: number; text: string }[]; empty?: string }) {
  const max = Math.max(...rows.map((r) => r.value), 0);
  if (!rows.length) return <p className="text-soft">{empty}</p>;
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.label} title={`${row.label}: ${row.text}`}>
          <div className="flex justify-between gap-3 text-[0.95rem]"><span>{row.label}</span><span className="font-semibold tabular-nums">{row.text}</span></div>
          <div className="mt-1 h-2.5 border-l border-ink/40"><div className="h-full rounded-r bg-brand" style={{ width: max ? `${(row.value / max) * 100}%` : 0 }} /></div>
        </li>
      ))}
    </ul>
  );
}
