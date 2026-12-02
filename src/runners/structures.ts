// Linked lists and binary trees travel through tests as JSON arrays (LeetCode-style level order with nulls)
// and are converted to real nodes at the boundary, so problem specs stay language-neutral.

// Plain fields (no constructor parameter properties) so Node's built-in type stripping can load this file.
export class ListNode {
  val: number; next: ListNode | null;
  constructor(val = 0, next: ListNode | null = null) { this.val = val; this.next = next; }
}
export class TreeNode {
  val: number; left: TreeNode | null; right: TreeNode | null;
  constructor(val = 0, left: TreeNode | null = null, right: TreeNode | null = null) { this.val = val; this.left = left; this.right = right; }
}

export function toList(a: number[]): ListNode | null {
  let head: ListNode | null = null;
  for (let i = a.length - 1; i >= 0; i--) head = new ListNode(a[i], head);
  return head;
}
export function fromList(n: ListNode | null): number[] {
  const out: number[] = [];
  for (let seen = 0; n && seen < 1e5; n = n.next, seen++) out.push(n.val); // cap guards against accidental cycles
  return out;
}
export function toTree(a: (number | null)[]): TreeNode | null {
  if (!a.length || a[0] == null) return null;
  const root = new TreeNode(a[0]);
  const q = [root];
  for (let i = 1; i < a.length; ) {
    const node = q.shift()!;
    for (const side of ['left', 'right'] as const) {
      if (i < a.length && a[i] != null) { node[side] = new TreeNode(a[i]!); q.push(node[side]!); }
      i++;
    }
  }
  return root;
}
export function fromTree(root: TreeNode | null): (number | null)[] {
  const out: (number | null)[] = [];
  const q: (TreeNode | null)[] = [root];
  while (q.length) {
    const n = q.shift()!;
    out.push(n ? n.val : null);
    if (n) q.push(n.left, n.right);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}
// A list whose tail may point back at an earlier node. Test input is {values, pos}; pos = index the tail links to, or -1 for no cycle.
export function toCycleList(v: { values: number[]; pos: number }): ListNode | null {
  const head = toList(v.values);
  if (!head || v.pos < 0) return head;
  let target: ListNode = head, tail: ListNode = head;
  for (let i = 0; i < v.values.length - 1; i++) { tail = tail.next!; if (i + 1 === v.pos) target = tail; }
  if (v.pos === 0) target = head;
  tail.next = target;
  return head;
}
const into: Record<string, (v: any) => unknown> = { ListNode: toList, TreeNode: toTree, CycleList: toCycleList };
const out: Record<string, (v: any) => unknown> = { ListNode: fromList, TreeNode: fromTree };
export const convertIn = (v: unknown, type?: string) => (type && into[type] ? into[type](v) : v);
export const convertOut = (v: unknown, type?: string) => (type && out[type] ? out[type](v) : v);

// Class-design problems: one test = a script of method calls. Input {ops, args}: ops[0] is the class name (args[0] = constructor args).
// Output is the list of return values, with null for constructors and methods that return nothing.
export function drive(Ctor: new (...a: any[]) => any, script: { ops: string[]; args: unknown[][] }): unknown[] {
  let inst: any;
  return script.ops.map((op, i) => {
    if (i === 0) { inst = new Ctor(...script.args[0]); return null; }
    const r = inst[op](...script.args[i]);
    return r === undefined ? null : r;
  });
}
/** Wraps the user's entry point so every runner calls class problems and function problems the same way. */
export const bindEntry = (fn: any, paramTypes: string[] = []) => (paramTypes[0] === 'Ops' ? (script: any) => drive(fn, script) : fn);

// Same contract for Python (used by the Pyodide worker and the CI validator).
export const PY_PRELUDE = `
import json
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
def _dl_to_list(a):
    head = None
    for v in reversed(a):
        head = ListNode(v, head)
    return head
def _dl_from_list(n):
    out = []
    while n is not None and len(out) < 100000:
        out.append(n.val)
        n = n.next
    return out
def _dl_to_cycle(v):
    head = _dl_to_list(v['values'])
    if head is None or v['pos'] < 0:
        return head
    nodes, n = [], head
    while n is not None:
        nodes.append(n)
        n = n.next
    nodes[-1].next = nodes[v['pos']]
    return head
def _dl_to_tree(a):
    if not a or a[0] is None:
        return None
    root = TreeNode(a[0]); q = [root]; i = 1
    while i < len(a):
        node = q.pop(0)
        for side in ('left', 'right'):
            if i < len(a) and a[i] is not None:
                child = TreeNode(a[i]); setattr(node, side, child); q.append(child)
            i += 1
    return root
def _dl_from_tree(root):
    out, q = [], [root]
    while q:
        n = q.pop(0)
        out.append(n.val if n else None)
        if n:
            q += [n.left, n.right]
    while out and out[-1] is None:
        out.pop()
    return out
def _dl_drive(C, script):
    inst, out = None, []
    for i, op in enumerate(script['ops']):
        if i == 0:
            inst = C(*script['args'][0]); out.append(None)
        else:
            out.append(getattr(inst, op)(*script['args'][i]))
    return out
def _dl_call(fn, args_json, types_json, ret):
    if json.loads(types_json)[:1] == ['Ops']:
        return json.dumps(_dl_drive(fn, json.loads(args_json)[0]))
    conv = {'ListNode': _dl_to_list, 'TreeNode': _dl_to_tree, 'CycleList': _dl_to_cycle}
    back = {'ListNode': _dl_from_list, 'TreeNode': _dl_from_tree}
    args = [conv.get(t, lambda x: x)(a) for a, t in zip(json.loads(args_json), json.loads(types_json))]
    return json.dumps(back.get(ret, lambda x: x)(fn(*args)))
`;
