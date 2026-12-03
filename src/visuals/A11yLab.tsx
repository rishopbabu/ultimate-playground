import { VisualFrame, usePermalink } from './frame';
import { VARIANTS, announce, checks, passes, type Group } from './a11y-model';

const TITLES: Record<Group, string> = { click: 'Something you click', field: 'A text field', image: 'An image' };

export default function A11yLab() {
  const [s, set, reset] = usePermalink('a11y-lab', { group: 'click' as Group, pick: '' });
  const list = VARIANTS.filter((v) => v.group === s.group);
  const cur = list.find((v) => v.id === s.pick) ?? list[0];
  const cs = checks(cur);
  return (
    <VisualFrame title="What do the keyboard and a screen reader get?" onReset={reset}
      caption={`${TITLES[s.group]}: ${cur.code.replace(/\s+/g, ' ')}. A screen reader announces: ${announce(cur)}. ${passes(cur) ? 'All checks pass.' : `${cs.filter((c) => !c.ok).length} check${cs.filter((c) => !c.ok).length === 1 ? '' : 's'} fail. ${cur.fix ?? ''}`}`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Element <select value={s.group} onChange={(e) => set({ group: e.target.value as Group, pick: '' })} className="rounded-sm border border-line-strong bg-surface">
          {(Object.keys(TITLES) as Group[]).map((g) => <option key={g} value={g}>{TITLES[g]}</option>)}</select></label>
      </div>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Ways to write it">
        {list.map((v) => <button key={v.id} type="button" onClick={() => set({ ...s, pick: v.id })} aria-pressed={cur.id === v.id} className={`rounded-md border px-2 py-1 text-left font-mono text-xs ${cur.id === v.id ? 'border-ink bg-play text-on-play' : passes(v) ? 'border-brand' : 'border-danger'}`}>{passes(v) ? '✔ ' : '✘ '}{v.code.split('\n')[0]}</button>)}
      </div>
      <pre className="m-0 overflow-auto rounded-md border border-line bg-surface p-2 text-xs">{cur.code}</pre>
      <p className="m-0 mt-2 text-sm"><strong>Screen reader says:</strong> <span className="font-mono">{announce(cur)}</span></p>
      <ul className="m-0 mt-1 list-none space-y-1 p-0 text-sm" aria-label="Checks">
        {cs.map((c) => <li key={c.label} className={c.ok ? 'text-brand' : 'font-bold text-danger'}>{c.ok ? '✔' : '✘'} {c.label}</li>)}
      </ul>
      {cur.fix && <p className="m-0 mt-2 rounded-md border border-line p-2 text-sm"><strong>Fix:</strong> {cur.fix}</p>}
      <p className="m-0 mt-2 text-xs text-muted">Pick each way of writing it and compare. The first button in each list that is marked ✔ is the one to prefer.</p>
    </VisualFrame>
  );
}
