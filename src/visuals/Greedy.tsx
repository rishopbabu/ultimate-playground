import { VisualFrame, usePermalink } from './frame';
import { ACTIVITIES, greedyCoins, maxActivities, optimalCoins, schedule, type Rule } from './greedy-model';

const RULES: Record<Rule, string> = { 'earliest-finish': 'Earliest finish first', 'earliest-start': 'Earliest start first', shortest: 'Shortest first' };
const SYSTEMS: Record<string, number[]> = { us: [1, 5, 10, 25], odd: [1, 3, 4], gap: [1, 6, 10] };
const parse = (v: string) => v.split(/[ ,]+/).map(Number).filter((n) => Number.isInteger(n) && n > 0 && n <= 99).slice(0, 6);

export default function Greedy() {
  const [s, set, reset] = usePermalink('greedy', { mode: 'coins' as 'coins' | 'schedule', coins: 'odd', amount: 6, rule: 'earliest-finish' as Rule });
  const coins = SYSTEMS[s.coins] ?? parse(s.coins);
  const g = greedyCoins(coins, s.amount), o = optimalCoins(coins, s.amount);
  const chosen = schedule(ACTIVITIES, s.rule), best = maxActivities(ACTIVITIES);
  const chips = (list: number[] | null) => list ? list.map((c, i) => <span key={i} className="mr-1 inline-block rounded-full border border-ink bg-play px-2 font-mono text-sm text-on-play">{c}</span>) : <span className="text-danger">stuck: no exact change</span>;
  const caption = s.mode === 'coins'
    ? `Making ${s.amount} from coins ${coins.join(', ')}: greedy uses ${g ? g.length : 'no valid'} coin${g?.length === 1 ? '' : 's'}, the best possible is ${o ? o.length : 'impossible'}. ${g && o && g.length > o.length ? 'Greedy loses here.' : 'Greedy is optimal here.'}`
    : `${RULES[s.rule]} picks ${chosen.length} activities; the best possible is ${best}. ${chosen.length === best ? 'This rule is optimal.' : 'This rule loses.'}`;
  return (
    <VisualFrame title="Greedy: the locally best choice" onReset={reset} caption={caption}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Example <select value={s.mode} onChange={(e) => set({ ...s, mode: e.target.value as 'coins' | 'schedule' })} className="rounded-sm border border-line-strong bg-surface">
          <option value="coins">Making change</option><option value="schedule">Scheduling activities</option></select></label>
        {s.mode === 'coins' ? (<>
          <label>Coins <select value={s.coins} onChange={(e) => set({ ...s, coins: e.target.value })} className="rounded-sm border border-line-strong bg-surface">
            <option value="us">1, 5, 10, 25</option><option value="odd">1, 3, 4</option><option value="gap">1, 6, 10</option></select></label>
          <label>Amount {s.amount}<input type="range" min={1} max={40} value={s.amount} onChange={(e) => set({ ...s, amount: +e.target.value })} className="ml-2 w-28 align-middle" /></label>
        </>) : (
          <label>Rule <select value={s.rule} onChange={(e) => set({ ...s, rule: e.target.value as Rule })} className="rounded-sm border border-line-strong bg-surface">
            {(Object.keys(RULES) as Rule[]).map((r) => <option key={r} value={r}>{RULES[r]}</option>)}</select></label>
        )}
      </div>
      {s.mode === 'coins' ? (
        <div className="grid gap-2 text-sm md:grid-cols-2">
          <div><p className="m-0 text-xs font-bold text-muted">Greedy (largest coin first): {g ? `${g.length} coins` : '—'}</p><div className="mt-1">{chips(g)}</div></div>
          <div><p className="m-0 text-xs font-bold text-muted">Optimal (dynamic programming): {o ? `${o.length} coins` : '—'}</p><div className="mt-1">{chips(o)}</div></div>
        </div>
      ) : (
        <svg viewBox="0 0 520 220" role="img" aria-label={`Timeline of 8 activities. ${chosen.length} chosen: ${chosen.map((a) => a.name).join(', ')}`} className="h-auto w-full max-w-2xl">
          {Array.from({ length: 13 }, (_, t) => <g key={t}><line x1={30 + t * 40} x2={30 + t * 40} y1={8} y2={200} stroke="var(--line)" /><text x={30 + t * 40} y={214} textAnchor="middle" fontSize="10" fill="var(--text-muted)">{t}</text></g>)}
          {ACTIVITIES.map((a, i) => { const on = chosen.includes(a); return (
            <g key={a.name}>
              <rect x={30 + a.start * 40} y={12 + i * 23} width={(a.end - a.start) * 40} height={18} rx="3" fill={on ? 'var(--highlighter)' : 'var(--bg-surface)'} stroke={on ? 'var(--text-primary)' : 'var(--line-strong)'} strokeWidth={on ? 2 : 1} strokeDasharray={on ? undefined : '4 3'} />
              <text x={36 + a.start * 40} y={25 + i * 23} fontSize="12" fontWeight="700" fill={on ? 'var(--on-highlighter)' : 'var(--text-muted)'}>{a.name}{on ? ' ✓' : ''}</text>
            </g>); })}
        </svg>
      )}
      <p className="m-0 mt-2 text-xs text-muted">{s.mode === 'coins' ? 'Try 1, 3, 4 with amount 6: the biggest coin first is not always best.' : 'Solid = chosen, dashed = skipped because it overlaps. Compare the three rules.'}</p>
    </VisualFrame>
  );
}
