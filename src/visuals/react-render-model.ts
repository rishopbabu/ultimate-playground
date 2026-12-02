// Which components does React re-render when one piece of state changes? A tiny component tree and the rules, tested.
export type Id = 'App' | 'Header' | 'Counter' | 'Display' | 'Button' | 'Footer';
export const TREE: Record<Id, { parent: Id | null; children: Id[]; readsCount: boolean }> = {
  App: { parent: null, children: ['Header', 'Counter', 'Footer'], readsCount: false },
  Header: { parent: 'App', children: [], readsCount: false },
  Counter: { parent: 'App', children: ['Display', 'Button'], readsCount: true }, // passes the count down to Display
  Display: { parent: 'Counter', children: [], readsCount: true },
  Button: { parent: 'Counter', children: [], readsCount: false },
  Footer: { parent: 'App', children: [], readsCount: false },
};
export const IDS = Object.keys(TREE) as Id[];

/** Components that re-render when the state owned by `owner` changes.
 *  Rule: the owner always re-renders, and so does every child, unless the child is wrapped in memo and its props did not change.
 *  A child's props change only if it uses the changing value (readsCount). A skipped child skips its whole subtree. */
export function rendered(owner: Id, memo: boolean): Id[] {
  const out: Id[] = [owner];
  const go = (id: Id) => {
    for (const c of TREE[id].children) {
      if (memo && !TREE[c].readsCount) continue;
      out.push(c); go(c);
    }
  };
  go(owner);
  return out;
}
