// Backtracking recorded as a list of events: choose → explore → save or prune → undo. Shared by the visual and its tests.
export type Kind = 'subsets' | 'permutations' | 'parentheses';
export interface Step { path: string[]; results: string[][]; action: 'start' | 'choose' | 'save' | 'prune' | 'undo'; depth: number; note: string }

export function record(kind: Kind, size: number): Step[] {
  const steps: Step[] = [];
  const results: string[][] = [];
  const path: string[] = [];
  const log = (action: Step['action'], note: string) => steps.push({ path: [...path], results: results.map((r) => [...r]), action, depth: path.length, note });
  const items = Array.from({ length: size }, (_, i) => String(i + 1));
  log('start', 'Start with an empty path.');

  if (kind === 'subsets') {
    const go = (start: number) => {
      results.push([...path]); log('save', `Save [${path.join(', ')}] as a subset.`);
      for (let i = start; i < items.length; i++) {
        path.push(items[i]); log('choose', `Choose ${items[i]}.`);
        go(i + 1);
        path.pop(); log('undo', `Undo ${items[i]}: try the next value.`);
      }
    };
    go(0);
  } else if (kind === 'permutations') {
    const used = new Set<string>();
    const go = () => {
      if (path.length === items.length) { results.push([...path]); log('save', `All ${items.length} placed: save ${path.join('')}.`); return; }
      for (const x of items) {
        if (used.has(x)) { continue; }
        used.add(x); path.push(x); log('choose', `Place ${x} next.`);
        go();
        path.pop(); used.delete(x); log('undo', `Undo ${x}: it becomes available again.`);
      }
    };
    go();
  } else {
    let open = 0, close = 0;
    const go = () => {
      if (path.length === 2 * size) { results.push([path.join('')]); log('save', `Balanced: save ${path.join('')}.`); return; }
      if (open < size) { path.push('('); open++; log('choose', 'Add "(": fewer than n opened.'); go(); path.pop(); open--; log('undo', 'Undo "(".'); }
      else log('prune', 'Cannot add "(": all n already opened.');
      if (close < open) { path.push(')'); close++; log('choose', 'Add ")": there is an unclosed "(".'); go(); path.pop(); close--; log('undo', 'Undo ")".'); }
      else log('prune', `Cannot add ")": nothing to close here, so skip this branch.`);
    };
    go();
  }
  return steps;
}
export const answers = (kind: Kind, size: number) => record(kind, size).at(-1)!.results.map((r) => r.join(kind === 'subsets' ? ',' : ''));
