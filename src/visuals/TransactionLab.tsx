import { VisualFrame, usePermalink } from './frame';
import { SCENARIOS, simulate, type Balances } from './transaction-model';

const Box = ({ title, b, note }: { title: string; b: Balances | null; note?: string }) => (
  <div className="min-w-0 rounded-md border border-line bg-surface p-2 text-sm">
    <p className="m-0 text-xs font-bold text-muted">{title}</p>
    {b ? <><p className="m-0 font-mono">Ana {b.Ana} · Ben {b.Ben}</p><p className={`m-0 text-xs ${b.Ana + b.Ben === 120 ? 'text-muted' : 'font-bold text-danger'}`}>total {b.Ana + b.Ben}{b.Ana + b.Ben === 120 ? '' : ' (money is missing!)'}</p></> : <p className="m-0 text-muted">the app is down</p>}
    {note && <p className="m-0 text-xs text-muted">{note}</p>}
  </div>
);

export default function TransactionLab() {
  const [s, setAll, reset] = usePermalink('transaction-lab', { id: SCENARIOS[0].id, step: 0 });
  const sc = SCENARIOS.find((x) => x.id === s.id) ?? SCENARIOS[0];
  const views = simulate(sc);
  const step = Math.min(s.step, views.length - 1);
  const v = views[step];
  const pick = (id: string) => setAll({ id, step: 0 });
  return (
    <VisualFrame title="What does everyone see, step by step?" onReset={reset}
      caption={`${sc.label}, step ${step} of ${views.length - 1} (${v.label}). You see ${v.you ? `Ana ${v.you.Ana}, Ben ${v.you.Ben}` : 'nothing: the app is down'}; other connections see Ana ${v.others.Ana}, Ben ${v.others.Ben}. ${sc.note}`}>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Scenarios">
        {SCENARIOS.map((x) => <button key={x.id} type="button" onClick={() => pick(x.id)} aria-pressed={x.id === sc.id} className={`rounded-md border px-2 py-1 text-sm ${x.id === sc.id ? 'border-ink bg-play text-on-play' : 'border-line-strong'}`}>{x.label}</button>)}
      </div>
      <ol className="m-0 list-none space-y-1 p-0 text-xs" aria-label="Steps">
        {views.map((vw, i) => <li key={i} className={`rounded-sm border-l-4 px-2 py-0.5 font-mono ${i === step ? 'border-brand bg-surface font-bold' : i < step ? 'border-line-strong text-muted' : 'border-line text-muted'}`}>{i}. {vw.label}</li>)}
      </ol>
      <div className="mt-2 flex gap-2">
        <button type="button" className="rounded-md border border-line-strong px-3 py-1 text-sm" disabled={step === 0} onClick={() => setAll({ id: sc.id, step: step - 1 })}>← Back</button>
        <button type="button" className="rounded-md border-2 border-ink bg-play px-3 py-1 text-sm font-bold text-on-play" disabled={step === views.length - 1} onClick={() => setAll({ id: sc.id, step: step + 1 })}>Next step →</button>
      </div>
      <div className="mt-2 grid gap-2 md:grid-cols-2">
        <Box title="What you see (your connection)" b={v.you} />
        <Box title="What other connections see (the saved data)" b={v.others} />
      </div>
      <p className="m-0 mt-2 text-sm">{sc.note}</p>
      <p className="m-0 mt-1 text-xs text-muted">Every step was checked against real SQLite: one connection making the changes and a second, separate one reading, with the crash simulated by closing the first without committing.</p>
    </VisualFrame>
  );
}
