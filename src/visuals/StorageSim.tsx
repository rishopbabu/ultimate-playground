import { VisualFrame, usePermalink } from './frame';
import { EVENTS, STORES, apply, empty, type Event, type State, type Store } from './storage-sim';

const notes: Record<Store, string> = {
  memory: 'Gone on any reload.',
  session: 'Per tab; survives reloads.',
  local: 'Per site; survives restarts until cleared. ~5 MB, strings only.',
  cookie: 'Sent to the server with EVERY request. Ends when the browser closes.',
  cookie1d: 'Sent with every request; expires after max-age.',
};

export default function StorageSim() {
  const [s, set, reset] = usePermalink<{ state: State; log: string[] }>('storage', { state: empty(), log: [] });
  const save = () => set({ state: { memory: 'dark', session: 'dark', local: 'dark', cookie: 'dark', cookie1d: 'dark' }, log: ['Saved theme = "dark" everywhere'] });
  const run = (e: Event) => set({ state: apply(s.state, e), log: [...s.log, EVENTS[e]].slice(-5) });
  const survivors = (Object.keys(STORES) as Store[]).filter((k) => s.state[k]);
  return (
    <VisualFrame title="Where does data survive?" onReset={reset}
      caption={!s.log.length ? 'Save the value, then reload, open a new tab, or restart the browser and watch which stores keep it.' : `After: ${s.log.join(' → ')}. Still holding the value: ${survivors.map((k) => STORES[k]).join(', ') || 'nothing'}.`}>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={save} className="rounded-md bg-play px-3 py-1 text-sm font-bold text-on-play">Save theme = "dark"</button>
        {(Object.keys(EVENTS) as Event[]).map((e) => <button key={e} type="button" onClick={() => run(e)} className="rounded-md border border-line-strong px-3 py-1 text-sm">{EVENTS[e]}</button>)}
      </div>
      <table className="mt-3 w-full text-left text-sm">
        <thead><tr className="text-xs text-muted"><th>Store</th><th>Value in this tab</th><th>Lifetime</th></tr></thead>
        <tbody>{(Object.keys(STORES) as Store[]).map((k) => (
          <tr key={k} className="border-t border-line">
            <td className="py-1 font-mono">{STORES[k]}</td>
            <td>{s.state[k] ? <span className="rounded-sm bg-success px-2 font-mono text-on-success">"{s.state[k]}"</span> : <span className="rounded-sm bg-canvas px-2 font-mono text-muted">null</span>}</td>
            <td className="text-xs text-muted">{notes[k]}</td>
          </tr>
        ))}</tbody>
      </table>
    </VisualFrame>
  );
}
