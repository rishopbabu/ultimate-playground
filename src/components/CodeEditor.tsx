import { useEffect, useRef } from 'react';
import { EditorView, basicSetup } from 'codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';

// sql has no highlighting yet: a SQL language package would be a new dependency (see ADR-0002)
const langs = { javascript, python, html, css, jsx: () => javascript({ jsx: true }), sql: () => [] };
export type Lang = keyof typeof langs;

const theme = EditorView.theme({
  '&': { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: '14px', height: '100%' },
  '.cm-content': { fontFamily: 'var(--font-mono)', caretColor: 'var(--text-primary)' },
  '.cm-gutters': { backgroundColor: 'var(--bg-canvas)', color: 'var(--text-muted)', borderRight: '1px solid var(--line-default)' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'transparent' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': { backgroundColor: 'var(--line-default)' },
  '.cm-scroller': { lineHeight: '1.6' },
});

// Uncontrolled: `value` seeds the doc; change `resetKey` to replace it.
export default function CodeEditor({ value, lang, onChange, label, resetKey }: { value: string; lang: Lang; onChange: (v: string) => void; label: string; resetKey?: unknown }) {
  const host = useRef<HTMLDivElement>(null);
  const cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => {
    const view = new EditorView({
      doc: value,
      parent: host.current!,
      extensions: [basicSetup, langs[lang](), theme, EditorView.contentAttributes.of({ 'aria-label': label }),
        EditorView.updateListener.of((u) => u.docChanged && cb.current(u.state.doc.toString()))],
    });
    return () => view.destroy();
  }, [lang, resetKey]);
  return <div ref={host} className="h-full min-h-48 overflow-auto rounded-md border border-line" />;
}
