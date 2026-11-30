import { useCallback, useEffect, useState } from 'react';
import { load, save, type ItemV1 } from './progress';

// Reads/writes one content item's progress. Merges so fields from other islands aren't clobbered.
export function useProgress(id: string) {
  const [item, setItem] = useState<ItemV1>({ status: 'not-started' });
  useEffect(() => setItem(load().items[id] ?? { status: 'not-started' }), [id]);
  const update = useCallback((patch: Partial<ItemV1>) => {
    const store = load();
    const next: ItemV1 = { ...(store.items[id] ?? { status: 'in-progress' }), ...patch, lastSeen: new Date().toISOString() };
    store.items[id] = next;
    save(store);
    setItem(next);
  }, [id]);
  return [item, update] as const;
}
