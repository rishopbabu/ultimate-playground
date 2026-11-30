// PLAN §17.7 — versioned store, forward-only migrations, unknown IDs preserved.
export type Status = 'not-started' | 'in-progress' | 'done' | 'mastered';
// `checks` (ticked checklist item indexes) was added later as an OPTIONAL field: stores written before it still load unchanged.
export interface ItemV1 { status: Status; bestScore?: number; hintsUsed?: number; lastSeen?: string; revision?: number; checks?: number[] }
export interface StoreV1 { v: 1; items: Record<string, ItemV1>; settings: Record<string, unknown> }
export type Store = StoreV1;

export const CURRENT = 1;
const KEY = 'devladder.progress';

// migrations[n] upgrades v(n) -> v(n+1). v0 = legacy flat map { [id]: status }.
const migrations: Record<number, (s: any) => any> = {
  0: (old: Record<string, Status>) => ({
    v: 1,
    items: Object.fromEntries(Object.entries(old ?? {}).map(([id, status]) => [id, { status }])),
    settings: {},
  }),
};

export function migrate(raw: any): Store {
  let s = raw && typeof raw === 'object' && 'v' in raw ? raw : migrations[0](raw);
  while (s.v < CURRENT) s = migrations[s.v](s);
  return s;
}

export function load(storage: Pick<Storage, 'getItem' | 'setItem'> = localStorage): Store {
  const text = storage.getItem(KEY);
  if (!text) return { v: 1, items: {}, settings: {} };
  const raw = JSON.parse(text);
  if (raw?.v !== CURRENT) storage.setItem(`${KEY}.backup.v${raw?.v ?? 0}`, text);
  return migrate(raw);
}

export function save(store: Store, storage: Pick<Storage, 'setItem'> = localStorage) {
  storage.setItem(KEY, JSON.stringify(store));
}
