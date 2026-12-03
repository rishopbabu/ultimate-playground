// React remembers hook state by CALL ORDER, not by name. This simulates the slots to show why hooks must not be called conditionally.
export interface Call { hook: string; initial: string }
export interface Row { slot: number; hook: string; value: string; owner: string; mismatch: boolean }
export interface Render { n: number; showExtra: boolean; rows: Row[]; problem: string }

const ALWAYS: Call[] = [{ hook: "useState('Ana') // name", initial: 'Ana' }];
const EXTRA: Call = { hook: "useState('extra')", initial: 'extra' };
const TAIL: Call = { hook: 'useState(30) // age', initial: '30' };

/** The hooks the component calls on one render. With `conditional`, the middle hook is skipped when showExtra is false. */
export const callsFor = (showExtra: boolean, conditional: boolean): Call[] => (conditional ? [...ALWAYS, ...(showExtra ? [EXTRA] : []), TAIL] : [...ALWAYS, EXTRA, TAIL]);

/** Replay renders. slots[i] keeps the value and the hook that created it. */
export function replay(shows: boolean[], conditional: boolean): Render[] {
  const slots: { value: string; owner: string }[] = [];
  let lastCount = -1;
  return shows.map((showExtra, i) => {
    const calls = callsFor(showExtra, conditional);
    const rows = calls.map((c, slot) => {
      if (!slots[slot]) slots[slot] = { value: c.initial, owner: c.hook };
      const s = slots[slot];
      return { slot, hook: c.hook, value: s.value, owner: s.owner, mismatch: s.owner !== c.hook };
    });
    const problem = lastCount !== -1 && calls.length !== lastCount ? `React throws: rendered ${calls.length < lastCount ? 'fewer' : 'more'} hooks than during the previous render.` : rows.some((r) => r.mismatch) ? 'Some hooks are reading a slot that belongs to a different hook.' : '';
    lastCount = calls.length;
    return { n: i + 1, showExtra, rows, problem };
  });
}
