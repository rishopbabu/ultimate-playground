import { VisualFrame, usePermalink } from './frame';
import { build, countNodes, lookup, withPrefix, type TrieNode } from './trie-model';

const clean = (v: string) => v.toLowerCase().replace(/[^a-z, ]/g, '');
function Branch({ node, path, depth }: { node: TrieNode; path: string; depth: number }) {
  return (
    <ul className="m-0 list-none p-0" style={{ paddingLeft: depth ? 16 : 0 }}>
      {node.children.map((c) => {
        const here = path.startsWith(c.ch, 0) ? path.slice(1) : null;
        const on = here !== null;
        return (
          <li key={c.ch} className="my-0.5">
            <span className={`inline-block rounded-sm border px-2 font-mono text-sm ${on ? 'border-ink bg-play text-on-play' : 'border-line-strong bg-surface'} ${c.end ? 'font-bold underline decoration-2' : ''}`}>{c.ch}{c.end ? ' ●' : ''}</span>
            <Branch node={c} path={on ? here! : ''} depth={depth + 1} />
          </li>
        );
      })}
    </ul>
  );
}

export default function Trie() {
  const [s, set, reset] = usePermalink('trie', { words: 'car, card, care, cat, dog', q: 'car' });
  const words = [...new Set(s.words.split(/[ ,]+/).filter(Boolean))].slice(0, 12);
  const trie = build(words);
  const r = lookup(trie, s.q);
  const total = words.reduce((n, w) => n + w.length, 0);
  const done = withPrefix(trie, s.q);
  return (
    <VisualFrame title="Trie (prefix tree)" onReset={reset}
      caption={`${words.length} words, ${total} letters stored in ${countNodes(trie)} nodes. "${s.q}" ${r.isWord ? 'is a stored word' : r.isPrefix ? 'is a prefix of stored words' : `stops after "${r.path}"`}${done.length ? `; completions: ${done.join(', ')}` : ''}.`}>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <label>Words <input value={s.words} onChange={(e) => set({ ...s, words: clean(e.target.value) })} className="w-64 max-w-full rounded-sm border border-line-strong bg-surface px-1 font-mono" /></label>
        <label>Search <input value={s.q} onChange={(e) => set({ ...s, q: clean(e.target.value).replace(/[ ,]/g, '') })} className="w-28 rounded-sm border border-line-strong bg-surface px-1 font-mono" /></label>
      </div>
      <div className="flex flex-wrap gap-6">
        <div><p className="m-0 text-xs font-bold text-muted">root</p><Branch node={trie} path={r.path} depth={0} /></div>
        <div className="text-sm">
          <p className="m-0"><strong>Result:</strong> {r.isWord ? '✔ word' : r.isPrefix ? '✔ prefix only' : '✘ not found'}</p>
          <p className="m-0 text-muted">Followed {r.matched} of {s.q.length} letters.</p>
          <p className="m-0 mt-2"><strong>Completions:</strong> {done.length ? done.join(', ') : 'none'}</p>
          <p className="m-0 mt-2 text-xs text-muted">● marks the end of a stored word. Orange = the path your search follows.</p>
        </div>
      </div>
    </VisualFrame>
  );
}
