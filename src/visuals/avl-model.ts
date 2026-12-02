// AVL tree insertion with rotation events, next to a plain (unbalanced) BST for comparison.
export interface Node { key: number; left: Node | null; right: Node | null; h: number }
const h = (n: Node | null) => (n ? n.h : 0);
const fix = (n: Node) => { n.h = 1 + Math.max(h(n.left), h(n.right)); return n; };
export const balanceOf = (n: Node | null) => (n ? h(n.left) - h(n.right) : 0);

function rotateRight(y: Node): Node { const x = y.left!; y.left = x.right; x.right = y; fix(y); return fix(x); }
function rotateLeft(x: Node): Node { const y = x.right!; x.right = y.left; y.left = x; fix(x); return fix(y); }

export function insert(root: Node | null, key: number, log: string[]): Node {
  if (!root) return { key, left: null, right: null, h: 1 };
  if (key === root.key) return root;
  if (key < root.key) root.left = insert(root.left, key, log); else root.right = insert(root.right, key, log);
  fix(root);
  const b = balanceOf(root);
  if (b > 1 && key < root.left!.key) { log.push(`Left-left at ${root.key}: rotate right.`); return rotateRight(root); }
  if (b < -1 && key > root.right!.key) { log.push(`Right-right at ${root.key}: rotate left.`); return rotateLeft(root); }
  if (b > 1) { log.push(`Left-right at ${root.key}: rotate left at ${root.left!.key}, then right at ${root.key}.`); root.left = rotateLeft(root.left!); return rotateRight(root); }
  if (b < -1) { log.push(`Right-left at ${root.key}: rotate right at ${root.right!.key}, then left at ${root.key}.`); root.right = rotateRight(root.right!); return rotateLeft(root); }
  return root;
}
export function bstInsert(root: Node | null, key: number): Node {
  if (!root) return { key, left: null, right: null, h: 1 };
  if (key < root.key) root.left = bstInsert(root.left, key); else if (key > root.key) root.right = bstInsert(root.right, key);
  return fix(root);
}
export interface Step { avl: Node; bst: Node; note: string; key: number; rotations: number }
export function build(keys: number[]): Step[] {
  let avl: Node | null = null, bst: Node | null = null, rotations = 0;
  return keys.map((k) => {
    const log: string[] = [];
    avl = insert(avl, k, log); bst = bstInsert(bst, k); rotations += log.length;
    return { avl: structuredClone(avl), bst: structuredClone(bst), key: k, rotations, note: `Insert ${k}. ${log.length ? log.join(' ') : 'No rotation needed: every node is still balanced.'}` };
  });
}
export const inorder = (n: Node | null): number[] => (n ? [...inorder(n.left), n.key, ...inorder(n.right)] : []);
export const isBalanced = (n: Node | null): boolean => !n || (Math.abs(balanceOf(n)) <= 1 && isBalanced(n.left) && isBalanced(n.right));
export const height = h;
export function layout(root: Node): { key: number; x: number; y: number; parent?: number }[] {
  const out: { key: number; x: number; y: number; parent?: number }[] = [];
  let rank = 0;
  const go = (n: Node | null, depth: number, parent?: number) => { if (!n) return; go(n.left, depth + 1, n.key); out.push({ key: n.key, x: rank++, y: depth, parent }); go(n.right, depth + 1, n.key); };
  go(root, 0);
  return out;
}
