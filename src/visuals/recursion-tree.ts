// Builds the call tree for fib/factorial, in the order calls happen (DFS), with optional memoization.
export interface Call { id: number; parent: number | null; label: string; depth: number; result: number; cached: boolean; order: number }

export function callTree(fn: 'fib' | 'fact', n: number, memo: boolean): Call[] {
  const calls: Call[] = [];
  const cache = new Map<number, number>();
  const visit = (k: number, parent: number | null, depth: number): number => {
    const call: Call = { id: calls.length, parent, label: `${fn}(${k})`, depth, result: 0, cached: false, order: calls.length };
    calls.push(call);
    if (memo && cache.has(k)) { call.cached = true; return (call.result = cache.get(k)!); }
    const r = fn === 'fact'
      ? (k <= 1 ? 1 : k * visit(k - 1, call.id, depth + 1))
      : (k < 2 ? k : visit(k - 1, call.id, depth + 1) + visit(k - 2, call.id, depth + 1));
    if (memo) cache.set(k, r);
    return (call.result = r);
  };
  visit(n, null, 0);
  return calls;
}
