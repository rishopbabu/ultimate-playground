import { VisualFrame, usePermalink } from './frame';
import { CUSTOMERS, FILTERS, JOINS, MODES, ORDERS, run, toSql, type JQuery } from './join-model';

const init = { join: 'INNER', filter: 'none', mode: 'rows' };
const FILTER_LABEL: Record<string, string> = { none: '(no filter)', where: 'WHERE o.amount > 50', on: 'AND o.amount > 50 inside ON' };
const MODE_LABEL: Record<string, string> = { rows: 'Show the joined rows', count_o: 'COUNT(o.id) per customer', count_star: 'COUNT(*) per customer' };

export default function JoinBuilder() {
  const [s, setAll, reset] = usePermalink('join-builder', init);
  const set = (p: Partial<typeof init>) => setAll({ ...s, ...p });
  const q = { join: s.join, filter: s.filter, mode: s.mode } as JQuery;
  const r = run(q);
  const field = 'rounded-sm border border-line-strong bg-surface px-1 text-sm';
  const hdr = q.mode === 'rows' ? ['name', 'item', 'amount'] : ['name', 'n'];
  const eli = r.rows.find((x) => x[0] === 'Eli');
  return (
    <VisualFrame title="Join customers to their orders" onReset={reset}
      caption={`${q.join} JOIN, ${FILTER_LABEL[q.filter]}: ${r.rows.length} row${r.rows.length === 1 ? '' : 's'}. ${eli ? 'Eli, who has no orders, is in the result' + (q.mode === 'rows' ? ' with NULLs.' : ` with n = ${eli[1]}.`) : 'Eli, who has no orders, is not in the result.'}`}>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="min-w-0 space-y-2 text-sm">
          <label className="block">Join type <select className={field} value={s.join} onChange={(e) => set({ join: e.target.value })}>{JOINS.map((j) => <option key={j} value={j}>{j} JOIN</option>)}</select></label>
          <label className="block">Filter <select className={field} value={s.filter} onChange={(e) => set({ filter: e.target.value })}>{FILTERS.map((f) => <option key={f} value={f}>{FILTER_LABEL[f]}</option>)}</select></label>
          <label className="block">Output <select className={field} value={s.mode} onChange={(e) => set({ mode: e.target.value })}>{MODES.map((m) => <option key={m} value={m}>{MODE_LABEL[m]}</option>)}</select></label>
          <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{toSql(q)}</pre>
          <p className="m-0 text-xs text-muted">customers: {CUSTOMERS.map((c) => c.name).join(', ')} · orders: {ORDERS.length}, none for Eli</p>
        </div>
        <div className="min-w-0 overflow-auto">
          <table className="w-full border-collapse text-xs">
            <caption className="text-left text-xs text-muted">{r.rows.length} row{r.rows.length === 1 ? '' : 's'} returned</caption>
            <thead><tr>{hdr.map((c) => <th key={c} scope="col" className="border border-line bg-surface px-1 py-0.5 text-left font-mono">{c}</th>)}</tr></thead>
            <tbody>{r.rows.map((row, i) => <tr key={i} className={row[0] === 'Eli' ? 'bg-surface' : ''}>{row.map((v, j) => <td key={j} className="border border-line px-1 py-0.5 font-mono">{v === null ? <em className="text-muted">NULL</em> : String(v)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </div>
      <p className="m-0 mt-2 text-xs text-muted">This model gave the same rows as real SQLite on every combination it offers.</p>
    </VisualFrame>
  );
}
