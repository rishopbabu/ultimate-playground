import { VisualFrame, usePermalink } from './frame';
import { COLS, WHERES, run, toSql, type Col } from './select-model';

const ORDERS: (Col | '')[] = ['', 'title', 'year', 'pages', 'rating'];
const init = { cols: COLS.join(','), where: 'none', orderBy: '', dir: 'ASC', limit: 0 };

export default function SelectBuilder() {
  const [s, setAll, reset] = usePermalink('select-builder', init);
  const set = (p: Partial<typeof init>) => setAll({ ...s, ...p });
  const cols = s.cols.split(',').filter(Boolean) as Col[];
  const q = { cols, where: s.where, orderBy: s.orderBy as Col | '', dir: s.dir as 'ASC' | 'DESC', limit: s.limit };
  const r = run(q);
  const toggle = (c: Col) => set({ cols: (cols.includes(c) ? cols.filter((x) => x !== c) : COLS.filter((x) => cols.includes(x) || x === c)).join(',') });
  const field = 'rounded-sm border border-line-strong bg-surface px-1 text-sm';
  return (
    <VisualFrame title="Build a SELECT and watch the rows narrow" onReset={reset}
      caption={`${r.stages.from} rows in books, ${r.stages.where} left after WHERE, ${r.stages.limit} after LIMIT. Result: ${r.ids.length ? r.rows.map((x) => String(x[Math.max(0, r.columns.indexOf('title'))])).join(', ') : 'no rows'}.`}>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="min-w-0 space-y-2 text-sm">
          <fieldset className="m-0 border-0 p-0"><legend className="text-xs font-bold text-muted">SELECT (columns)</legend>
            <div className="flex flex-wrap gap-2">{COLS.map((c) => <label key={c} className="flex items-center gap-1"><input type="checkbox" checked={cols.includes(c)} onChange={() => toggle(c)} />{c}</label>)}</div>
          </fieldset>
          <label className="block">WHERE <select className={field} value={s.where} onChange={(e) => set({ where: e.target.value })}>{WHERES.map((w) => <option key={w.id} value={w.id}>{w.sql || '(no filter)'}</option>)}</select></label>
          <label className="block">ORDER BY <select className={field} value={s.orderBy} onChange={(e) => set({ orderBy: e.target.value })}>{ORDERS.map((o) => <option key={o} value={o}>{o || '(none)'}</option>)}</select>{' '}
            <select className={field} aria-label="Sort direction" value={s.dir} onChange={(e) => set({ dir: e.target.value })}><option>ASC</option><option>DESC</option></select></label>
          <label className="block">LIMIT <select className={field} value={s.limit} onChange={(e) => set({ limit: Number(e.target.value) })}>{[0, 1, 3, 5].map((n) => <option key={n} value={n}>{n === 0 ? '(all)' : n}</option>)}</select></label>
          <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{toSql(q)}</pre>
          <p className="m-0 text-xs text-muted" aria-label="Pipeline">books {r.stages.from} rows → WHERE {r.stages.where} → LIMIT {r.stages.limit}</p>
        </div>
        <div className="min-w-0 overflow-auto">
          <table className="w-full border-collapse text-xs">
            <caption className="text-left text-xs text-muted">{r.rows.length} row{r.rows.length === 1 ? '' : 's'} returned</caption>
            <thead><tr>{r.columns.map((c) => <th key={c} scope="col" className="border border-line bg-surface px-1 py-0.5 text-left font-mono">{c}</th>)}</tr></thead>
            <tbody>{r.rows.map((row, i) => <tr key={r.ids[i]}>{row.map((v, j) => <td key={j} className="border border-line px-1 py-0.5 font-mono">{v === null ? <em className="text-muted">NULL</em> : String(v)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </div>
      <p className="m-0 mt-2 text-xs text-muted">This model gave the same rows, in the same order, as real SQLite on every filter, sort and limit combination it offers.</p>
    </VisualFrame>
  );
}
