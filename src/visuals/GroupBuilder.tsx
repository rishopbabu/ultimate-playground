import { VisualFrame, usePermalink } from './frame';
import { AGGS, HAVINGS, KEYS, run, toSql, type Key } from './group-model';

const init = { key: 'region', agg: 'sum_units', having: 'none' };
const fmt = (v: number | null) => (v === null ? null : Number.isInteger(v) ? String(v) : String(Math.round(v * 10000) / 10000));

export default function GroupBuilder() {
  const [s, setAll, reset] = usePermalink('group-builder', init);
  const set = (p: Partial<typeof init>) => setAll({ ...s, ...p });
  const q = { key: s.key as Key, agg: s.agg, having: s.key === 'none' ? 'none' : s.having };
  const r = run(q);
  const field = 'rounded-sm border border-line-strong bg-surface px-1 text-sm';
  const dropped = r.dropped.length ? ` HAVING removed ${r.dropped.join(', ')}.` : '';
  return (
    <VisualFrame title="Group rows and summarise each group" onReset={reset}
      caption={`${AGGS.find((a) => a.id === s.agg)!.sql} ${q.key === 'none' ? 'over all 12 rows' : 'for each ' + q.key}: ${r.groups.map((g) => `${g.key ?? 'all'} ${fmt(g.value) ?? 'NULL'}`).join(', ') || 'no groups'}.${dropped}`}>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="min-w-0 space-y-2 text-sm">
          <label className="block">GROUP BY <select className={field} value={s.key} onChange={(e) => set({ key: e.target.value })}>{KEYS.map((k) => <option key={k} value={k}>{k === 'none' ? '(no grouping: one group)' : k}</option>)}</select></label>
          <label className="block">Summarise with <select className={field} value={s.agg} onChange={(e) => set({ agg: e.target.value })}>{AGGS.map((a) => <option key={a.id} value={a.id}>{a.sql}</option>)}</select></label>
          <label className="block">HAVING <select className={field} value={q.having} disabled={s.key === 'none'} onChange={(e) => set({ having: e.target.value })}>{HAVINGS.map((h) => <option key={h.id} value={h.id}>{h.sql || '(keep every group)'}</option>)}</select></label>
          <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{toSql(q)}</pre>
        </div>
        <div className="min-w-0 space-y-2 overflow-auto">
          {r.groups.map((g) => (
            <div key={g.key ?? 'all'} className="rounded-sm border-l-4 border-brand bg-surface px-2 py-1 text-sm">
              <span className="font-bold">{g.key ?? 'All rows'}</span> <span className="text-xs text-muted">{g.rows.length} row{g.rows.length === 1 ? '' : 's'} (ids {g.rows.map((x) => x.id).join(', ')})</span>
              <div className="font-mono">value: {fmt(g.value) ?? <em className="text-muted">NULL</em>}</div>
            </div>
          ))}
          {r.dropped.map((d) => <div key={d} className="rounded-sm border-l-4 border-danger bg-surface px-2 py-1 text-sm text-muted"><span className="font-bold">{d}</span> removed by HAVING</div>)}
        </div>
      </div>
      <p className="m-0 mt-2 text-xs text-muted">This model gave the same groups and values as real SQLite on every combination it offers.</p>
    </VisualFrame>
  );
}
