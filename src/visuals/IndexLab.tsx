import { VisualFrame, usePermalink } from './frame';
import { INDEX_SETS, QUERIES, type IndexSet } from './index-model';

export default function IndexLab() {
  const [s, setAll, reset] = usePermalink('index-lab', { q: QUERIES[0].id, idx: 'none' });
  const set = (p: Partial<typeof s>) => setAll({ ...s, ...p });
  const q = QUERIES.find((x) => x.id === s.q) ?? QUERIES[0];
  const iset = INDEX_SETS.find((x) => x.id === s.idx) ?? INDEX_SETS[0];
  const plan = q.plan(iset.id as IndexSet);
  const scans = plan[0].startsWith('SCAN') && !plan[0].includes('USING INDEX');
  const field = 'rounded-sm border border-line-strong bg-surface px-1 text-sm';
  return (
    <VisualFrame title="Does the database use an index?" onReset={reset}
      caption={`${q.label} with ${iset.label.toLowerCase()}: ${plan.join('; ')}. ${q.why(iset.id as IndexSet)}`}>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="min-w-0 space-y-2 text-sm">
          <label className="block">Query: <select className={field} value={s.q} onChange={(e) => set({ q: e.target.value })}>{QUERIES.map((x) => <option key={x.id} value={x.id}>WHERE/ORDER: {x.label}</option>)}</select></label>
          <label className="block">Indexes: <select className={field} value={s.idx} onChange={(e) => set({ idx: e.target.value })}>{INDEX_SETS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
          <p className="m-0 text-xs font-bold text-muted">You run</p>
          <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{[...iset.sql, 'EXPLAIN QUERY PLAN ' + q.sql + ';'].join('\n')}</pre>
        </div>
        <div className="min-w-0 space-y-2">
          <p className="m-0 text-xs font-bold text-muted">The plan SQLite prints</p>
          <ul className="m-0 list-none space-y-1 p-0 font-mono text-sm" aria-label="Query plan">{plan.map((p) => <li key={p} className={`rounded-sm border-l-4 bg-surface px-2 py-1 ${p.startsWith('SEARCH') || p.includes('USING INDEX') ? 'border-brand' : 'border-danger'}`}>{p}</li>)}</ul>
          <p className="m-0 text-sm" role="status"><span className="font-bold">{scans ? 'Reads every row (a full scan).' : plan[0].startsWith('SEARCH') ? 'Jumps to the matching rows using an index.' : 'Reads rows in index order.'}</span> {q.why(iset.id as IndexSet)}</p>
        </div>
      </div>
      <p className="m-0 mt-2 text-xs text-muted">A simplified model of SQLite's choices. Its plan text equals real SQLite's output for every query and index combination offered here. The sample table is tiny, so you would not feel a speed difference: the plan shows what would happen on a big table.</p>
    </VisualFrame>
  );
}
