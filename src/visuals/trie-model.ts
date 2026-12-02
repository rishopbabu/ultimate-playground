// A prefix tree built from a word list, plus lookups that report how far a query gets.
export interface TrieNode { ch: string; end: boolean; children: TrieNode[] }

export function build(words: string[]): TrieNode {
  const root: TrieNode = { ch: '', end: false, children: [] };
  for (const w of words) {
    let node = root;
    for (const ch of w) {
      let next = node.children.find((c) => c.ch === ch);
      if (!next) { next = { ch, end: false, children: [] }; node.children.push(next); node.children.sort((a, b) => (a.ch < b.ch ? -1 : 1)); }
      node = next;
    }
    node.end = true;
  }
  return root;
}
export const countNodes = (n: TrieNode): number => n.children.reduce((s, c) => s + countNodes(c), 0) + (n.ch ? 1 : 0);

/** How many letters of `q` can be followed, and whether that is a stored word / a prefix of one. */
export function lookup(root: TrieNode, q: string): { matched: number; isPrefix: boolean; isWord: boolean; path: string } {
  let node = root, matched = 0;
  for (const ch of q) {
    const next = node.children.find((c) => c.ch === ch);
    if (!next) break;
    node = next; matched++;
  }
  const full = matched === q.length;
  return { matched, isPrefix: full, isWord: full && node.end && q.length > 0, path: q.slice(0, matched) };
}
/** Words under a prefix, alphabetical. */
export function withPrefix(root: TrieNode, prefix: string): string[] {
  let node = root;
  for (const ch of prefix) { const n = node.children.find((c) => c.ch === ch); if (!n) return []; node = n; }
  const out: string[] = [];
  const walk = (n: TrieNode, acc: string) => { if (n.end) out.push(acc); n.children.forEach((c) => walk(c, acc + c.ch)); };
  walk(node, prefix);
  return out;
}
