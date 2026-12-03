// A simplified model of React's reconciliation: compare the old and new element trees and decide, per position, to keep, update,
// move, create, remove or replace. Rules: same type (and same key) = reuse the element and its state; different type = start over.
export interface El { type: string; key?: string; text?: string; children?: El[] }
export type OpKind = 'keep' | 'update' | 'move' | 'create' | 'remove' | 'replace';
export interface Op { kind: OpKind; path: string; note: string }

const label = (e: El) => `<${e.type}${e.key ? ` key=${e.key}` : ''}>${e.text ? ` "${e.text}"` : ''}`;

function subtreeOps(e: El, path: string, kind: 'create' | 'remove'): Op[] {
  return [{ kind, path, note: `${kind === 'create' ? 'Create' : 'Remove'} ${label(e)} and its state` }, ...(e.children ?? []).flatMap((c, i) => subtreeOps(c, `${path}/${i}`, kind))];
}

export function diff(a: El | undefined, b: El | undefined, path = '0'): Op[] {
  if (!a && !b) return [];
  if (!a) return subtreeOps(b!, path, 'create');
  if (!b) return subtreeOps(a, path, 'remove');
  if (a.type !== b.type) return [{ kind: 'replace', path, note: `<${a.type}> became <${b.type}>: different type, so React removes the old subtree (and all its state) and builds a new one` }, ...subtreeOps(b, path, 'create').slice(1)];
  const ops: Op[] = [];
  if ((a.text ?? '') !== (b.text ?? '')) ops.push({ kind: 'update', path, note: `Update the text of <${b.type}>: "${a.text ?? ''}" → "${b.text ?? ''}"` });
  else if (!a.children?.length && !b.children?.length) ops.push({ kind: 'keep', path, note: `Keep ${label(b)} (nothing changed)` });
  const ac = a.children ?? [], bc = b.children ?? [];
  const keyed = bc.length > 0 && bc.every((c) => c.key !== undefined) && ac.every((c) => c.key !== undefined);
  if (keyed) {
    const oldIndex = new Map(ac.map((c, i) => [c.key!, i]));
    let lastPlaced = 0; // React walks the new list in order: an item whose old position is BEHIND the last one placed must move
    bc.forEach((c) => {
      const j = oldIndex.get(c.key!);
      const p = `${path}/${c.key}`;
      if (j === undefined) { ops.push(...subtreeOps(c, p, 'create')); return; }
      const inner = diff(ac[j], c, p);
      const moves = j < lastPlaced;
      if (!moves) lastPlaced = j;
      if (moves) ops.push({ kind: 'move', path: p, note: `Move ${label(c)} (it was at position ${j}); it keeps its state` });
      ops.push(...inner.filter((o) => !(moves && o.kind === 'keep')));
    });
    for (const c of ac) if (!bc.some((x) => x.key === c.key)) ops.push(...subtreeOps(c, `${path}/${c.key}`, 'remove'));
  } else {
    for (let i = 0; i < Math.max(ac.length, bc.length); i++) ops.push(...diff(ac[i], bc[i], `${path}/${i}`));
  }
  return ops;
}
/** Number of real DOM changes (everything except keep). */
export const domChanges = (ops: Op[]) => ops.filter((o) => o.kind !== 'keep').length;

const li = (t: string, key?: string): El => ({ type: 'li', text: t, key });
const ul = (...items: El[]): El => ({ type: 'ul', children: items });
export const SCENARIOS: { id: string; title: string; why: string; before: El; after: El }[] = [
  { id: 'text', title: 'Only the text changes', why: 'Same element type: React updates just the text.', before: { type: 'p', text: 'Hello' }, after: { type: 'p', text: 'World' } },
  { id: 'type', title: 'A wrapper changes from <div> to <section>', why: 'A different type at the same position throws the whole subtree away, including state of components inside it.', before: { type: 'div', children: [{ type: 'Counter', text: 'count 3' }] }, after: { type: 'section', children: [{ type: 'Counter', text: 'count 3' }] } },
  { id: 'append', title: 'Add an item at the END (no keys)', why: 'Cheap: the old items line up with the same positions, only one is new.', before: ul(li('a'), li('b')), after: ul(li('a'), li('b'), li('c')) },
  { id: 'prepend', title: 'Add an item at the START (no keys)', why: 'Without keys React compares by position, so every item looks changed.', before: ul(li('b'), li('c')), after: ul(li('a'), li('b'), li('c')) },
  { id: 'prepend-keys', title: 'Add an item at the START (with keys)', why: 'With keys React recognises b and c as the same items, so only one is created.', before: ul(li('b', 'b'), li('c', 'c')), after: ul(li('a', 'a'), li('b', 'b'), li('c', 'c')) },
  { id: 'reorder-keys', title: 'Reverse a list (with keys)', why: 'Keyed items are moved, not rebuilt, so their state survives.', before: ul(li('a', 'a'), li('b', 'b'), li('c', 'c')), after: ul(li('c', 'c'), li('b', 'b'), li('a', 'a')) },
];
