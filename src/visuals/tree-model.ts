// One sample binary search tree and its four classic traversals, recorded as visit order.
export interface TNode { val: number; left?: TNode; right?: TNode }
export type Order = 'preorder' | 'inorder' | 'postorder' | 'level';

export function insert(root: TNode | undefined, val: number): TNode {
  if (!root) return { val };
  if (val < root.val) root.left = insert(root.left, val); else root.right = insert(root.right, val);
  return root;
}
export const build = (vals: number[]) => vals.reduce<TNode | undefined>((r, v) => insert(r, v), undefined)!;
export const SAMPLE = [8, 3, 10, 1, 6, 14, 4, 7, 13];
export const tree = () => build(SAMPLE);

export function visitOrder(root: TNode, order: Order): number[] {
  const out: number[] = [];
  if (order === 'level') {
    const q = [root];
    for (let i = 0; i < q.length; i++) { out.push(q[i].val); if (q[i].left) q.push(q[i].left!); if (q[i].right) q.push(q[i].right!); }
    return out;
  }
  const go = (n?: TNode) => {
    if (!n) return;
    if (order === 'preorder') out.push(n.val);
    go(n.left);
    if (order === 'inorder') out.push(n.val);
    go(n.right);
    if (order === 'postorder') out.push(n.val);
  };
  go(root);
  return out;
}
/** Values compared on the way to `target`, and whether it was found. */
export function searchPath(root: TNode, target: number): { path: number[]; found: boolean } {
  const path: number[] = [];
  for (let n: TNode | undefined = root; n; n = target < n.val ? n.left : n.right) { path.push(n.val); if (n.val === target) return { path, found: true }; }
  return { path, found: false };
}
export const height = (n?: TNode): number => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);

/** Layout: x by in-order rank, y by depth. */
export function layout(root: TNode): { val: number; x: number; y: number; parent?: number }[] {
  const out: { val: number; x: number; y: number; parent?: number }[] = [];
  let rank = 0;
  const go = (n: TNode | undefined, depth: number, parent?: number) => {
    if (!n) return;
    go(n.left, depth + 1, n.val);
    out.push({ val: n.val, x: rank++, y: depth, parent });
    go(n.right, depth + 1, n.val);
  };
  go(root, 0);
  return out;
}
