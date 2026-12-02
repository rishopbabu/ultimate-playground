// Why keys matter: React ties each piece of component state (like text typed into an input) to the item's key.
// Rows are rendered position by position; the state found at a row is whatever state belongs to that row's key.
export type KeyMode = 'index' | 'id';
export type Op = 'removeFirst' | 'reverse' | 'addTop' | 'moveLastUp';
export interface Row { item: string; owner: string; mismatch: boolean }

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const initialItems = () => ['A', 'B', 'C'];

/** Replay operations; returns the rows after the last one. State is created the first time a key is seen and dropped when its key disappears. */
export function simulate(ops: Op[], mode: KeyMode): { rows: Row[]; items: string[] } {
  let items = initialItems();
  let next = 3;
  const state = new Map<string, string>(); // key -> the item the state was created for
  const render = () => {
    const keys = items.map((it, i) => (mode === 'id' ? it : String(i)));
    for (const k of [...state.keys()]) if (!keys.includes(k)) state.delete(k); // key gone: React unmounts it and its state
    return items.map((it, i) => { if (!state.has(keys[i])) state.set(keys[i], it); const owner = state.get(keys[i])!; return { item: it, owner, mismatch: owner !== it }; });
  };
  let rows = render();
  for (const op of ops) {
    if (op === 'removeFirst') items = items.slice(1);
    else if (op === 'reverse') items = [...items].reverse();
    else if (op === 'addTop') items = [LETTERS[next++ % 26], ...items];
    else if (items.length > 1) { const last = items[items.length - 1]; items = [...items.slice(0, -2), last, items[items.length - 2]]; }
    rows = render();
  }
  return { rows, items };
}
