import { VisualFrame, usePermalink, useTimeline } from './frame';
import { LEVELS, dispatch, type Level, type Listeners } from './event-path';

type S = Listeners & { target: 3 | 4; step: number };
const init: S = { capture: [], bubble: ['ul#list', 'button.delete'], stopAt: 'none', target: 4, step: 0 };
const presets: Record<string, Partial<S>> = {
  'Bubbling (default)': { capture: [], bubble: ['ul#list', 'li', 'button.delete'], stopAt: 'none' },
  'Delegation: one listener on ul': { capture: [], bubble: ['ul#list'], stopAt: 'none' },
  'stopPropagation on li': { capture: [], bubble: ['ul#list', 'li', 'button.delete'], stopAt: 'li' },
  'Capture first': { capture: ['document', 'ul#list'], bubble: ['ul#list', 'button.delete'], stopAt: 'none' },
};

export default function EventPropagation() {
  const [s, set, reset] = usePermalink<S>('events', init);
  const hops = dispatch(s.target, s);
  const step = Math.min(s.step, hops.length - 1);
  const cur = hops[step];
  const fired = hops.slice(0, step + 1).flatMap((h) => h.fires);
  const controls = useTimeline(hops.length, step, (n) => set({ ...s, step: n }));
  const toggle = (kind: 'capture' | 'bubble', lv: Level) =>
    set({ ...s, step: 0, [kind]: s[kind].includes(lv) ? s[kind].filter((x) => x !== lv) : [...s[kind], lv] });
  const caption = `${cur.phase.toUpperCase()} phase at ${cur.level}: ${cur.fires.length ? `runs ${cur.fires.join(', ')}` : 'no listener here'}.${cur.stopped ? ' stopPropagation() — the event goes no further.' : ''}`;

  const box = (i: number): React.ReactNode => {
    const lv = LEVELS[i];
    const active = cur.level === lv;
    return (
      <div className={`rounded-md border-2 p-2 ${active ? (cur.phase === 'capture' ? 'border-warning' : cur.phase === 'target' ? 'border-danger' : 'border-success') : 'border-line'} ${active ? 'bg-surface' : ''}`}>
        <p className="m-0 font-mono text-xs">{lv}{active && <span className="ml-2 font-bold">◀ {cur.phase}</span>}{i === s.target && <span className="ml-2 text-danger">🎯 target</span>}</p>
        {i < LEVELS.length - 1 && <div className="mt-1">{box(i + 1)}</div>}
      </div>
    );
  };
  return (
    <VisualFrame title="Event propagation" caption={caption} onReset={reset}>
      <div className="mb-2 flex flex-wrap gap-1">{Object.entries(presets).map(([n, p]) => <button key={n} type="button" onClick={() => set({ ...s, ...p, step: 0 })} className="rounded-sm border border-line-strong px-2 py-0.5 text-xs">{n}</button>)}</div>
      <div className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
        <div>{box(0)}</div>
        <div className="text-sm">
          <table className="w-full text-left text-xs">
            <thead><tr><th>Element</th><th>capture</th><th>bubble</th></tr></thead>
            <tbody>{LEVELS.map((lv) => (
              <tr key={lv}><td className="font-mono">{lv}</td>
                <td><input type="checkbox" aria-label={`${lv} capture listener`} checked={s.capture.includes(lv)} onChange={() => toggle('capture', lv)} /></td>
                <td><input type="checkbox" aria-label={`${lv} bubble listener`} checked={s.bubble.includes(lv)} onChange={() => toggle('bubble', lv)} /></td></tr>
            ))}</tbody>
          </table>
          <label className="mt-2 block text-xs">stopPropagation() in listener on
            <select value={s.stopAt} onChange={(e) => set({ ...s, step: 0, stopAt: e.target.value as Level | 'none' })} className="ml-1 rounded-sm border border-line-strong bg-surface">
              <option value="none">none</option>{LEVELS.map((lv) => <option key={lv}>{lv}</option>)}
            </select>
          </label>
          <label className="mt-1 block text-xs">click on
            <select value={s.target} onChange={(e) => set({ ...s, step: 0, target: +e.target.value as 3 | 4 })} className="ml-1 rounded-sm border border-line-strong bg-surface">
              <option value={4}>button.delete</option><option value={3}>li (outside the button)</option>
            </select>
          </label>
          <pre className="mt-2 rounded-md border border-line bg-surface p-2 text-xs">{fired.length ? fired.map((f, i) => `${i + 1}. ${f}`).join('\n') : '// listeners that ran'}</pre>
        </div>
      </div>
      {controls}
    </VisualFrame>
  );
}
