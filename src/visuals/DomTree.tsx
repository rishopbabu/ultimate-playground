import { createElement, useEffect, useState, type ReactNode } from 'react';
import { VisualFrame, usePermalink } from './frame';

// HTML text → DOM tree ↔ rendered page, linked by hover/focus.
// SECURITY: the HTML can come from a shared link, so we never use innerHTML. We rebuild an allow-listed
// subset with React: no scripts, no event handlers, no URLs; only class/id/type/placeholder attributes survive.
const ALLOWED = new Set(['header', 'nav', 'main', 'article', 'section', 'aside', 'footer', 'div', 'span', 'h1', 'h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'code', 'button', 'label', 'input', 'form', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'figure', 'figcaption', 'br', 'hr', 'blockquote', 'small']);
const VOID = new Set(['input', 'br', 'hr', 'img']);
const SAFE_INPUT_TYPES = new Set(['text', 'checkbox', 'radio', 'email', 'number', 'search']);

interface N { path: string; tag: string; text?: string; attrs: Record<string, string>; children: N[] }

function toTree(el: Element, path: string): N {
  const children: N[] = [];
  el.childNodes.forEach((c, i) => {
    if (c.nodeType === 3 && c.textContent!.trim()) children.push({ path: `${path}.${i}`, tag: '#text', text: c.textContent!.trim(), attrs: {}, children: [] });
    if (c.nodeType === 1) children.push(toTree(c as Element, `${path}.${i}`));
  });
  const attrs: Record<string, string> = {};
  for (const a of ['class', 'id', 'placeholder', 'alt']) { const v = el.getAttribute(a); if (v) attrs[a] = v.slice(0, 80); }
  const t = el.getAttribute('type');
  if (el.tagName === 'INPUT' && t && SAFE_INPUT_TYPES.has(t)) attrs.type = t;
  return { path, tag: el.tagName.toLowerCase(), attrs, children };
}

const sample = `<header>\n  <h1>My Blog</h1>\n  <nav><a>Home</a> <a>About</a></nav>\n</header>\n<main>\n  <article>\n    <h2>Hello DOM</h2>\n    <p>The browser turns <strong>text</strong> into a tree.</p>\n  </article>\n</main>`;

export default function DomTree() {
  const [s, set, reset] = usePermalink('dom-tree', { html: sample });
  const [tree, setTree] = useState<N | null>(null);
  const [hot, setHot] = useState<string | null>(null);
  useEffect(() => { setTree(toTree(new DOMParser().parseFromString(s.html.slice(0, 4000), 'text/html').body, 'b')); }, [s.html]);

  const ring = (p: string) => (hot === p ? { outline: '2px solid var(--highlighter)', outlineOffset: 2, background: 'var(--bg-canvas)' } : undefined);
  const render = (n: N): ReactNode => {
    if (n.tag === '#text') return n.text + ' ';
    const kids = n.children.map(render);
    const events = { onMouseOver: (e: { stopPropagation(): void }) => { e.stopPropagation(); setHot(n.path); }, style: ring(n.path) };
    if (['script', 'style', 'template', 'iframe', 'object', 'noscript'].includes(n.tag)) return null; // shown in the tree, never rendered
    if (!ALLOWED.has(n.tag)) return <span key={n.path} {...events}>{kids}</span>;
    if (n.tag === 'img') return <span key={n.path} {...events} className="inline-block border border-dashed border-line-strong px-2 text-xs">[img {n.attrs.alt ?? ''}]</span>;
    const props: Record<string, unknown> = { key: n.path, ...events, className: n.attrs.class, id: n.attrs.id, placeholder: n.attrs.placeholder, type: n.attrs.type };
    if (n.tag === 'a') props.href = undefined;
    if (n.tag === 'button') props.type = 'button';
    return createElement(n.tag, props, VOID.has(n.tag) ? undefined : kids);
  };
  const row = (n: N, depth: number): ReactNode => (
    <li key={n.path} className="list-none">
      <button type="button" onMouseOver={() => setHot(n.path)} onFocus={() => setHot(n.path)}
        className={`w-full rounded-sm px-1 text-left font-mono text-xs ${hot === n.path ? 'bg-play text-on-play' : ''}`} style={{ paddingLeft: depth * 14 + 4 }}>
        {n.tag === '#text' ? <span className="text-muted">"{n.text!.slice(0, 30)}"</span>
          : <>&lt;{n.tag}{n.attrs.class && <span className="text-muted"> .{n.attrs.class}</span>}{n.attrs.id && <span className="text-muted"> #{n.attrs.id}</span>}&gt;</>}
      </button>
      {n.children.length > 0 && <ul className="m-0 p-0">{n.children.map((c) => row(c, depth + 1))}</ul>}
    </li>
  );
  const count = (n: N): number => (n.tag === '#text' ? 0 : 1) + n.children.reduce((a, c) => a + count(c), 0);
  return (
    <VisualFrame title="DOM tree ↔ page" onReset={reset}
      caption={tree ? `${count(tree) - 1} element nodes. Hover a node in the tree or an element on the page to see the link between them.` : 'Parsing…'}>
      <div className="grid gap-3 lg:grid-cols-3">
        <label className="text-xs font-bold text-muted">HTML
          <textarea value={s.html} onChange={(e) => set({ html: e.target.value })} spellCheck={false} rows={12}
            className="mt-1 block w-full rounded-md border border-line-strong bg-surface p-2 font-mono text-xs text-ink" />
        </label>
        <div className="text-xs font-bold text-muted">DOM tree
          <ul className="mt-1 max-h-72 overflow-auto rounded-md border border-line bg-surface p-1" onMouseLeave={() => setHot(null)}>{tree && row(tree, 0)}</ul>
        </div>
        <div className="text-xs font-bold text-muted">Rendered page
          <div className="dom-preview mt-1 max-h-72 overflow-auto rounded-md border border-line bg-surface p-3 text-sm font-normal text-ink" onMouseLeave={() => setHot(null)}>{tree && tree.children.map(render)}</div>
        </div>
      </div>
    </VisualFrame>
  );
}
