import { transform } from 'sucrase';

// Turns learner JSX into one runnable HTML document for a sandboxed iframe.
// React itself is served from /vendor (built by scripts/vendor); the iframe resolves 'react' etc. through an import map.
// Convention for lesson code: define `function App()` (optionally `export default`). The harness mounts <App /> into #root.

const consoleShim = `<script>
// React reports problems printf-style (console.error('...%s', detail)), so expand %s/%d/%o placeholders before showing them.
const show = (a) => {
  let [first, ...rest] = a;
  if (typeof first === 'string' && /%[sdifoOc]/.test(first)) first = first.replace(/%[sdifoOc]/g, (m) => (m === '%c' ? (rest.shift(), '') : rest.length ? String(rest.shift()) : m));
  return [first, ...rest].map((x) => (typeof x === 'string' ? x : x instanceof Error ? x.message : JSON.stringify(x))).join(' ').trim();
};
for (const k of ['log','warn','error']) { const o = console[k]; console[k] = (...a) => { parent.postMessage({ devladder: k, text: show(a) }, '*'); o(...a); }; }
addEventListener('error', e => parent.postMessage({ devladder: 'error', text: e.message || ('Could not load ' + (e.target && (e.target.src || e.target.href) || 'a resource')) }, '*'), true);
addEventListener('unhandledrejection', e => parent.postMessage({ devladder: 'error', text: String(e.reason) }, '*'));
</` + 'script>';

export function compile(code: string): { js: string } | { error: string } {
  try {
    return { js: transform(code, { transforms: ['jsx'], jsxRuntime: 'automatic', production: true, filePath: 'App.jsx' }).code };
  } catch (e) {
    return { error: String((e as Error).message ?? e).replace(/^.*?App\.jsx:?\s*/, '') };
  }
}

const dataUrl = (js: string) => `data:text/javascript;charset=utf-8,${encodeURIComponent(js)}`;
const b64Url = (js: string) => {
  let bin = '';
  for (const byte of new TextEncoder().encode(js)) bin += String.fromCharCode(byte); // UTF-8 bytes -> binary string for btoa
  return `data:text/javascript;base64,${btoa(bin)}`;
};

// The sandboxed iframe has an opaque origin, so rather than rely on cross-origin module loading it receives React inline:
// the whole bundle is one data: URL in the import map, and tiny shim modules re-export the names that lesson code imports.
export function reactDocument(code: string, css: string, core: string): { html: string } | { error: string } {
  const out = compile(code);
  if ('error' in out) return out;
  const map = {
    imports: {
      'sandbox-core': b64Url(core),
      react: dataUrl("export * from 'sandbox-core'; export { default } from 'sandbox-core';"),
      'react/jsx-runtime': dataUrl("export { jsx, jsxs, Fragment } from 'sandbox-core';"),
      'react-dom/client': dataUrl("export { createRoot, hydrateRoot } from 'sandbox-core';"),
    },
  };
  const harness = `
import { createRoot as __createRoot } from 'react-dom/client';
import { createElement as __h } from 'react';
if (typeof App === 'undefined') console.error('Define a component named App: function App() { ... }');
else __createRoot(document.getElementById('root')).render(__h(App));`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><script type="importmap">${JSON.stringify(map)}</` + `script>${consoleShim}<style>body{font-family:system-ui,sans-serif;margin:12px}${css}</style></head><body><div id="root"></div><script type="module">${out.js}\n${harness}</` + 'script></body></html>';
  return { html };
}

let corePromise: Promise<string> | undefined;
/** The React bundle text, fetched once from our own origin (built by `pnpm vendor`). */
export const loadCore = () => (corePromise ??= fetch('/vendor/react-sandbox.js').then((r) => { if (!r.ok) throw new Error('React bundle missing: run pnpm vendor'); return r.text(); }));
