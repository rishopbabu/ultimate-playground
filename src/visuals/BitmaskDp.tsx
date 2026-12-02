import { useState } from 'react';
import { VisualFrame, useTimeline } from './frame';
import { CITIES, DIST, FULL, maskCities, solve } from './bitmask-dp-model';

const { table, total, route } = solve();

export default function BitmaskDp() {
  const [step, setStep] = useState(0);
  const last = table.length; // one extra step at the end shows the finished tour
  const controls = useTimeline(last + 2, step, setStep);
  const done = Math.min(step, last);
  const cur = step > 0 && step <= last ? table[step - 1] : null;
  const filled = new Map(table.slice(0, done).map((s) => [`${s.mask}:${s.last}`, s.value]));
  const bin = (m: number) => m.toString(2).padStart(4, '0');
  const caption = step === 0 ? 'Each cell will hold the cheapest way to start at A, visit exactly the cities in the row, and end at the column city.'
    : step <= last ? cur!.note
    : `Close the tour: the best finished state plus the trip home gives ${total}. Route ${route.map((c) => CITIES[c]).join(' → ')}. Brute force would try 4! = 24 orders; the table has just 32 states.`;
  const onRoute = (m: number, l: number) => step > last && (() => { let mask = 0; for (const c of route.slice(1, -1)) { mask |= 1 << (c - 1); if (mask === m && c === l) return true; } return false; })();
  return (
    <VisualFrame title="Bitmask DP: travelling salesman" onReset={() => setStep(0)} caption={caption}>
      <div className="mb-3 overflow-x-auto">
        <table className="border-collapse text-center text-xs" aria-label="Distances between cities">
          <thead><tr><th className="px-2 text-muted">dist</th>{CITIES.map((c) => <th key={c} className="px-2">{c}</th>)}</tr></thead>
          <tbody>{DIST.map((row, i) => <tr key={i}><th className="px-2">{CITIES[i]}</th>{row.map((d, j) => <td key={j} className="px-2 font-mono text-muted">{d}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <div className="overflow-x-auto">
        <table className="border-collapse text-center text-sm" aria-label="DP table of costs by visited set and last city">
          <thead><tr><th className="px-2 text-left text-xs text-muted">visited (mask · cities)</th>{[1, 2, 3, 4].map((c) => <th key={c} className="px-2">ends at {CITIES[c]}</th>)}</tr></thead>
          <tbody>
            {Array.from({ length: FULL }, (_, k) => k + 1).map((mask) => (
              <tr key={mask}>
                <th className="whitespace-nowrap px-2 text-left font-mono text-xs font-normal">{bin(mask)} · {maskCities(mask).map((c) => CITIES[c]).join('')}</th>
                {[1, 2, 3, 4].map((l) => {
                  const inMask = !!(mask & (1 << (l - 1)));
                  const v = filled.get(`${mask}:${l}`);
                  const isCur = cur && cur.mask === mask && cur.last === l;
                  return <td key={l} className={`h-7 w-20 border font-mono ${isCur ? 'border-ink bg-play font-bold text-on-play' : onRoute(mask, l) ? 'border-brand bg-brand text-on-brand' : 'border-line'} ${!inMask ? 'bg-surface text-muted' : ''}`}>{!inMask ? '–' : v ?? ''}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="m-0 mt-1 text-xs text-muted">Mask bit k is on when city k+1 has been visited. “–” means the column city is not in that set. Orange is the cell being filled; blue is the best tour at the end.</p>
      {controls}
    </VisualFrame>
  );
}
