import { useEffect, useRef, useState } from 'react';
import { VisualFrame, usePermalink } from './frame';
import { specificity } from './specificity-score';

// Fixed sample page (our own markup, not user HTML). The learner's selector runs through the real
// browser engine (querySelectorAll), scoped to this sample, and matches get outlined.
const presets = ['li', '.card', '#main p', 'nav a', 'li:first-child', 'li:nth-child(2n)', '.card > h3', 'a[href^="https"]', 'article p + p', 'p:not(.lead)', ':is(h2, h3)'];

export default function SelectorTester() {
  const [s, set, reset] = usePermalink('selector', { sel: '.card' });
  const root = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState<{ count: number; error?: string }>({ count: 0 });
  useEffect(() => {
    const host = root.current!;
    host.querySelectorAll('[data-hit]').forEach((el) => el.removeAttribute('data-hit'));
    try {
      if (s.sel.trim()) document.createDocumentFragment().querySelector(s.sel); // throws on invalid syntax (:is() would silently forgive it)
      const hits = s.sel.trim() ? host.querySelectorAll(s.sel) : [];
      hits.forEach((el) => el.setAttribute('data-hit', ''));
      setResult({ count: hits.length });
    } catch {
      setResult({ count: 0, error: 'Not a valid selector yet' });
    }
  }, [s.sel]);
  const spec = result.error ? null : specificity(s.sel);
  return (
    <VisualFrame title="Selector tester" onReset={reset}
      caption={result.error ? `“${s.sel}” isn't valid CSS yet — keep typing.` : `${s.sel} matches ${result.count} element${result.count === 1 ? '' : 's'} (outlined).${spec ? ` Specificity ${spec.join('-')}.` : ''}`}>
      <div className="grid gap-4 md:grid-cols-[1fr_16rem]">
        <div ref={root} className="selector-sample space-y-2 rounded-md border border-line bg-surface p-3 text-sm">
          <nav className="flex gap-3"><a href="#home">Home</a><a href="https://example.com">Docs</a><a href="#about">About</a></nav>
          <h2>Shop</h2>
          <main id="main" className="space-y-2">
            <p className="lead">Fresh picks for today.</p>
            <p>Free delivery over £30.</p>
            <ul className="space-y-1"><li>Apples</li><li>Bread</li><li>Cheese</li><li>Dates</li></ul>
            <article className="card rounded-sm border border-line p-2"><h3>Sale</h3><p>20% off tea.</p><p>Ends Sunday.</p></article>
            <article className="card rounded-sm border border-line p-2"><h3>New</h3><p>Oat milk.</p></article>
          </main>
        </div>
        <div className="space-y-2 text-sm">
          <label className="block font-bold">CSS selector
            <input value={s.sel} onChange={(e) => set({ sel: e.target.value })} spellCheck={false} className="mt-1 block w-full rounded-sm border border-line-strong bg-surface px-2 py-1 font-mono" />
          </label>
          <p className="m-0 font-mono">{result.error ? <span className="text-danger">{result.error}</span> : `${result.count} match${result.count === 1 ? '' : 'es'}`}</p>
          <div className="flex flex-wrap gap-1">{presets.map((p) => <button key={p} type="button" onClick={() => set({ sel: p })} className="rounded-sm border border-line-strong px-2 py-0.5 font-mono text-xs">{p}</button>)}</div>
        </div>
      </div>
    </VisualFrame>
  );
}
