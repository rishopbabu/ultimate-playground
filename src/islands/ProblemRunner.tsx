import { useState } from 'react';
import CodeEditor from '../components/CodeEditor';
import HintLadder from '../components/HintLadder';
import { runners } from '../runners';
import type { RunResult, TestCase, CompareMode } from '../runners/types';
import { useProgress } from '../core/useProgress';

interface Props {
  id: string; revision: number; lang: 'python' | 'javascript'; starter: string;
  entry: string; params: string[]; paramTypes: string[]; returnType: string; tests: TestCase[]; compareMode: CompareMode; hints: string[];
}

export default function ProblemRunner({ id, revision, lang, starter, entry, params, paramTypes, returnType, tests, compareMode, hints }: Props) {
  const key = `devladder.code.${id}.${lang}`;
  const [code, setCode] = useState(() => (typeof localStorage !== 'undefined' && localStorage.getItem(key)) || starter);
  const [resetKey, setResetKey] = useState(0);
  const [status, setStatus] = useState('');
  const [res, setRes] = useState<RunResult | null>(null);
  const [progress, setProgress] = useProgress(id);

  const run = async () => {
    setStatus('running'); setRes(null);
    const r = await runners[lang].run({ code, entry, params, paramTypes, returnType, tests, compareMode }, (s) => setStatus(s === 'loading' ? 'Downloading Python (~10 MB, first run only)…' : ''));
    setRes(r); setStatus('');
    setProgress(r.ok ? { status: 'done', revision, hintsUsed: progress.hintsUsed ?? 0 } : {});
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={run} disabled={!!status} className="rounded-md bg-play px-4 py-2 text-sm font-bold text-on-play disabled:opacity-50">▶ Run tests</button>
        <button type="button" onClick={() => { localStorage.removeItem(key); setCode(starter); setResetKey((k) => k + 1); }} className="rounded-md border border-line-strong px-3 py-2 text-sm">Reset</button>
        <span className="text-sm text-muted" aria-live="polite">{status === 'running' ? 'Running…' : status}</span>
        {progress.status === 'done' && <span className="ml-auto rounded-full bg-success px-3 py-0.5 text-xs font-bold text-on-success">✓ Solved · {progress.hintsUsed ?? 0} hints</span>}
      </div>
      <div className="h-72">
        <CodeEditor value={code} lang={lang} label={`${lang} solution`} resetKey={resetKey} onChange={(v) => { setCode(v); localStorage.setItem(key, v); }} />
      </div>
      {res && (
        <section aria-label="Test results" className="rounded-md border border-line bg-surface p-3 text-sm">
          <p className={`m-0 font-bold ${res.ok ? 'text-success' : 'text-danger'}`}>
            {res.error ? 'Error' : `${res.results.filter((r) => r.pass).length}/${res.results.length} tests passed`}
          </p>
          {res.error && <pre className="mt-2 whitespace-pre-wrap text-danger">{res.error}</pre>}
          <ul className="mt-2 space-y-1 p-0">
            {res.results.map((r, i) => (
              <li key={i} className="list-none font-mono text-xs">
                <span className={r.pass ? 'text-success' : 'text-danger'}>{r.pass ? '✓' : '✗'}</span>{' '}
                {JSON.stringify(r.input)} → expected {JSON.stringify(r.expected)}
                {!r.pass && <>, got {r.error ?? JSON.stringify(r.actual)}</>} <span className="text-muted">({r.ms.toFixed(1)} ms)</span>
              </li>
            ))}
          </ul>
          {res.logs.length > 0 && <pre className="mt-2 border-t border-line pt-2 text-xs">{res.logs.join('\n')}</pre>}
        </section>
      )}
      <h2 className="mt-4 text-xl">Hints</h2>
      <HintLadder hints={hints} onReveal={(n) => setProgress({ hintsUsed: Math.max(n, progress.hintsUsed ?? 0) })} />
    </div>
  );
}
