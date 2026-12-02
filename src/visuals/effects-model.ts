// When does a useEffect run, and when does its cleanup run? A small simulator of React's rules.
export type Deps = 'none' | 'empty' | 'count';
export type Action = 'count' | 'other' | 'unmount' | 'mount';
export interface Entry { kind: 'render' | 'effect' | 'cleanup'; text: string }
export interface Result { entries: Entry[]; effectRuns: number; cleanups: number; mounted: boolean; count: number; other: number; leaked: number }

export const DEPS_LABEL: Record<Deps, string> = { none: 'no array: useEffect(fn)', empty: 'empty array: useEffect(fn, [])', count: 'depends on count: useEffect(fn, [count])' };

/** Plays the actions in order. `strict` mimics React StrictMode in development: on mount the effect runs, is cleaned up, and runs again. */
export function simulate(deps: Deps, actions: Action[], opts: { cleanup: boolean; strict: boolean }): Result {
  const entries: Entry[] = [];
  let count = 0, other = 0, mounted = false, effectRuns = 0, cleanups = 0, active = 0, leaked = 0;
  const run = () => { effectRuns++; active++; entries.push({ kind: 'effect', text: `effect runs (count = ${count})${opts.cleanup ? '' : ' - starts a timer that is never stopped'}` }); };
  const clean = () => { if (!active) return; active--; if (opts.cleanup) { cleanups++; entries.push({ kind: 'cleanup', text: 'cleanup runs (the previous effect is undone)' }); } else leaked++; };
  for (const a of actions) {
    if (a === 'mount' && !mounted) {
      mounted = true; entries.push({ kind: 'render', text: `render #1 (count = ${count}, other = ${other})` }); run();
      if (opts.strict) { clean(); run(); }
    } else if (a === 'unmount' && mounted) { clean(); mounted = false; entries.push({ kind: 'render', text: 'component removed from the page' }); }
    else if ((a === 'count' || a === 'other') && mounted) {
      if (a === 'count') count++; else other++;
      entries.push({ kind: 'render', text: `re-render (count = ${count}, other = ${other})` });
      const changed = deps === 'none' || (deps === 'count' && a === 'count');
      if (changed) { clean(); run(); }
    }
  }
  return { entries, effectRuns, cleanups, mounted, count, other, leaked };
}
