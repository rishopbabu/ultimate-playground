import { VisualFrame, usePermalink } from './frame';
import { SCENARIOS, diff, domChanges, type El, type OpKind } from './reconcile-model';

const COLOR: Record<OpKind, string> = { keep: 'border-line text-muted', update: 'border-brand text-brand', move: 'border-brand text-brand', create: 'border-ink text-ink', remove: 'border-danger text-danger', replace: 'border-danger text-danger' };
const BADGE: Record<OpKind, string> = { keep: 'keep', update: 'update', move: 'move', create: 'create', remove: 'remove', replace: 'replace' };

function Tree({ el, depth = 0 }: { el: El; depth?: number }) {
  return (
    <ul className="m-0 list-none p-0" style={{ paddingLeft: depth ? 14 : 0 }}>
      <li className="font-mono text-xs"><span className="rounded-sm border border-line-strong bg-surface px-1">&lt;{el.type}{el.key ? ` key=${el.key}` : ''}&gt;</span>{el.text ? ` ${el.text}` : ''}
        {el.children?.map((c, i) => <Tree key={i} el={c} depth={depth + 1} />)}</li>
    </ul>
  );
}

export default function Reconcile() {
  const [s, set, reset] = usePermalink('reconcile', { id: 'prepend' });
  const sc = SCENARIOS.find((x) => x.id === s.id) ?? SCENARIOS[0];
  const ops = diff(sc.before, sc.after);
  const changes = domChanges(ops);
  return (
    <VisualFrame title="How React decides what to change" onReset={reset}
      caption={`${sc.title}: ${changes} real change${changes === 1 ? '' : 's'}. ${sc.why}`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Scenario <select value={sc.id} onChange={(e) => set({ id: e.target.value })} className="rounded-sm border border-line-strong bg-surface">
          {SCENARIOS.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div><p className="m-0 text-xs font-bold text-muted">Before (last render)</p><Tree el={sc.before} /></div>
        <div><p className="m-0 text-xs font-bold text-muted">After (this render)</p><Tree el={sc.after} /></div>
      </div>
      <p className="m-0 mt-3 text-sm"><strong>What React does ({changes} DOM change{changes === 1 ? '' : 's'}):</strong></p>
      <ol className="m-0 mt-1 list-none space-y-1 p-0" aria-label="Operations React performs">
        {ops.map((o, i) => <li key={i} className={`flex gap-2 rounded-sm border-l-4 bg-surface px-2 py-1 text-sm ${COLOR[o.kind]}`}><span className="w-16 shrink-0 text-xs font-bold uppercase">{BADGE[o.kind]}</span><span className="text-ink">{o.note}</span></li>)}
      </ol>
      <p className="m-0 mt-2 text-xs text-muted">Rule of thumb: the same element type (and key) in the same place is updated in place and keeps its state; a different type is thrown away and rebuilt.</p>
    </VisualFrame>
  );
}
