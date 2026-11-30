import { useEffect, useState } from 'react';
import { load } from '../core/progress';

// Counts done items for a track from local progress. Server render shows 0 (static poster).
export default function TrackProgress({ ids, track }: { ids: string[]; track: string }) {
  const [done, setDone] = useState(0);
  useEffect(() => { const items = load().items; setDone(ids.filter((id) => ['done', 'mastered'].includes(items[id]?.status)).length); }, [ids]);
  const rungs = Math.min(ids.length, 10);
  const filled = ids.length ? Math.round((done / ids.length) * rungs) : 0;
  return (
    <span data-track={track} className="inline-flex items-center gap-2">
      <span role="progressbar" aria-label="Track progress" aria-valuemin={0} aria-valuemax={ids.length} aria-valuenow={done}
        className="inline-flex flex-col-reverse gap-0.5 border-x-2 border-line-strong px-0.5 py-0.5">
        {Array.from({ length: rungs }, (_, i) => <span key={i} className={`block h-1 w-6 rounded-sm ${i < filled ? 'bg-track' : 'bg-line'}`} />)}
      </span>
      <span className="text-sm text-muted">{done}/{ids.length} done</span>
    </span>
  );
}
