import { VisualFrame, usePermalink } from './frame';
import { COLS } from './select-model';
import { SCENARIOS, START, diff, type Row } from './write-model';

const cell = (v: unknown) => (v === null ? <em className="text-muted">NULL</em> : String(v));

function Table({ rows, label, mark }: { rows: Row[]; label: string; mark?: (r: Row) => string }) {
  return (
    <div className="min-w-0 overflow-auto">
      <table className="w-full border-collapse text-xs">
        <caption className="text-left text-xs font-bold text-muted">{label} ({rows.length} row{rows.length === 1 ? '' : 's'})</caption>
        <thead><tr>{COLS.map((c) => <th key={c} scope="col" className="border border-line bg-surface px-1 py-0.5 text-left font-mono">{c}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id} className={mark?.(r) ?? ''}>{COLS.map((c) => <td key={c} className="border border-line px-1 py-0.5 font-mono">{cell(r[c])}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default function WriteLab() {
  const [s, set, reset] = usePermalink('write-lab', { id: SCENARIOS[0].id });
  const sc = SCENARIOS.find((x) => x.id === s.id) ?? SCENARIOS[0];
  const out = sc.apply(START);
  const d = 'error' in out ? null : diff(START, out.rows);
  const status = 'error' in out ? `Error, nothing changed: ${out.error}` : `${out.changed} row${out.changed === 1 ? '' : 's'} changed`;
  return (
    <VisualFrame title="What does this statement do to the table?" onReset={reset} caption={`${sc.label}: ${status}.`}>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Statements">
        {SCENARIOS.map((x) => <button key={x.id} type="button" onClick={() => set({ id: x.id })} aria-pressed={x.id === sc.id} className={`rounded-md border px-2 py-1 text-sm ${x.id === sc.id ? 'border-ink bg-play text-on-play' : 'border-line-strong'}`}>{x.label}</button>)}
      </div>
      <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{sc.sql}</pre>
      <p className={`m-0 mt-2 text-sm font-bold ${'error' in out ? 'text-danger' : ''}`} role="status">{status}</p>
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        <Table rows={START} label="Before" mark={(r) => (d?.removed.includes(r.id) ? 'bg-surface line-through' : d?.modified.includes(r.id) ? 'bg-surface font-bold' : '')} />
        {'error' in out ? <p role="alert" className="m-0 self-start rounded-md border-2 border-danger p-2 text-sm text-danger">{out.error}<br /><span className="text-xs text-muted">The table is exactly as before.</span></p>
          : <Table rows={out.rows} label="After" mark={(r) => (d?.added.includes(r.id) ? 'bg-surface font-bold' : d?.modified.includes(r.id) ? 'bg-surface font-bold' : '')} />}
      </div>
      <p className="m-0 mt-2 text-xs text-muted">Changed rows are in bold and removed rows are struck through. Each outcome was checked against real SQLite. Here every statement starts from the same 10 books; in a real database the changes would stay.</p>
    </VisualFrame>
  );
}
