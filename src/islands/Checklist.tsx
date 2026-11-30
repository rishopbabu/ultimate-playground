import { useEffect, useState } from 'react';
import { useProgress } from '../core/useProgress';

// Self-review checklist; ticks persist locally. All ticked → the project counts as done.
export default function Checklist({ id, items, title }: { id: string; items: string[]; title: string }) {
  const [progress, setProgress] = useProgress(id);
  const [ready, setReady] = useState(false); // disabled until hydrated so early clicks aren't lost
  useEffect(() => setReady(true), []);
  const checks = new Set(progress.checks ?? []);
  const toggle = (i: number) => {
    checks.has(i) ? checks.delete(i) : checks.add(i);
    const list = [...checks].sort((a, b) => a - b);
    setProgress({ checks: list, status: list.length === items.length ? 'done' : 'in-progress' });
  };
  return (
    <fieldset className="rounded-lg border border-line bg-surface p-4">
      <legend className="px-1 font-bold">{title} <span className="font-normal text-muted">({checks.size}/{items.length})</span></legend>
      <ul className="m-0 space-y-1 p-0">
        {items.map((it, i) => (
          <li key={i} className="list-none">
            <label className="flex gap-2"><input type="checkbox" disabled={!ready} checked={checks.has(i)} onChange={() => toggle(i)} className="mt-1" /><span>{it}</span></label>
          </li>
        ))}
      </ul>
      {checks.size === items.length && <p role="status" className="m-0 mt-3 rounded-md bg-success p-2 text-sm font-bold text-on-success">✓ Complete. Nice work! Share it, then try a stretch goal.</p>}
    </fieldset>
  );
}
