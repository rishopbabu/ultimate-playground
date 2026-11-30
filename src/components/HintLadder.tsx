import { useState } from 'react';

// PLAN §10.7: nudge → insight → pseudocode → solution. onReveal lets progress record hintsUsed.
const levels = ['Nudge', 'Key insight', 'Pseudocode', 'Solution'];
export default function HintLadder({ hints, onReveal }: { hints: string[]; onReveal?: (n: number) => void }) {
  const [shown, setShown] = useState(0);
  return (
    <div className="space-y-2">
      <ol className="space-y-2" aria-live="polite">
        {hints.slice(0, shown).map((h, i) => (
          <li key={i} className="rounded-md border border-line bg-surface p-3">
            <p className="text-xs font-bold text-muted">{levels[i] ?? `Hint ${i + 1}`}</p>
            <p className="m-0">{h}</p>
          </li>
        ))}
      </ol>
      {shown < hints.length && (
        <button type="button" className="rounded-md border border-line-strong px-3 py-1.5 text-sm"
          onClick={() => { setShown(shown + 1); onReveal?.(shown + 1); }}>
          Show {levels[shown]?.toLowerCase() ?? 'next hint'} ({shown + 1}/{hints.length})
        </button>
      )}
    </div>
  );
}
