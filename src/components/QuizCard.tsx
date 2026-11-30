import { useEffect, useState } from 'react';

// PLAN §13.2 shape. Every option explains itself once answered.
export interface Option { id: string; text: string; correct?: boolean; why?: string }
export interface Question { id: string; prompt: string; options: Option[]; explanation: string }

export default function QuizCard({ q, onAnswer }: { q: Question; onAnswer?: (correct: boolean) => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const answered = picked !== null;
  const [ready, setReady] = useState(false); // disabled until hydrated, so pre-hydration clicks aren't silently lost
  useEffect(() => setReady(true), []);
  return (
    <fieldset className="rounded-lg border border-line bg-surface p-5">
      <legend className="px-1 font-bold">{q.prompt}</legend>
      <div className="mt-2 space-y-2">
        {q.options.map((o) => {
          const state = !answered ? 'border-line' : o.correct ? 'border-success border-2' : o.id === picked ? 'border-danger border-2' : 'border-line opacity-70';
          return (
            <label key={o.id} className={`block cursor-pointer rounded-md border p-3 ${state}`}>
              <input type="radio" name={q.id} className="mr-2" disabled={!ready || answered} onChange={() => { setPicked(o.id); onAnswer?.(!!o.correct); }} />
              {o.text}
              {answered && <span className="ml-2 text-xs font-bold">{o.correct ? '✓ Correct' : o.id === picked ? '✗ Your answer' : ''}</span>}
              {answered && o.why && <span className="mt-1 block text-sm text-muted">{o.why}</span>}
            </label>
          );
        })}
      </div>
      {answered && (
        <div role="status" className="mt-3">
          <p className="m-0 text-sm">{q.explanation}</p>
          <button type="button" className="mt-2 text-sm text-brand underline" onClick={() => setPicked(null)}>Try again</button>
        </div>
      )}
    </fieldset>
  );
}
