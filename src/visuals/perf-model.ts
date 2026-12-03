// An unrelated piece of state (a theme toggle) changes in App, which also contains a heavy list. How much work does one click cause?
export type Strategy = 'none' | 'memo-inline' | 'memo-callback' | 'colocate';
export const LABEL: Record<Strategy, string> = {
  none: 'No optimisation',
  'memo-inline': 'memo(List), but onSelect is a new function every render',
  'memo-callback': 'memo(List) + useCallback for onSelect',
  colocate: 'Move the theme state into its own ThemeToggle component',
};
export const EXPLAIN: Record<Strategy, string> = {
  none: 'App re-renders, so List re-renders, so every item re-renders.',
  'memo-inline': 'memo compares props. onSelect is a brand-new function each render, so the props always differ and memo never skips anything.',
  'memo-callback': 'useCallback keeps onSelect the same between renders, so memo sees equal props and skips List entirely.',
  colocate: 'The state lives in a small component. Only ThemeToggle re-renders, so List never even gets asked: no memo needed.',
};

export interface Cost { components: number; listRenders: number; itemRenders: number }
/** Work caused by one click on the theme toggle. */
export function click(strategy: Strategy, items: number): Cost {
  switch (strategy) {
    case 'none': return { components: 2 + items, listRenders: 1, itemRenders: items };           // App + List + items
    case 'memo-inline': return { components: 2 + items, listRenders: 1, itemRenders: items };    // memo defeated by unstable props
    case 'memo-callback': return { components: 1, listRenders: 0, itemRenders: 0 };              // only App re-renders
    case 'colocate': return { components: 1, listRenders: 0, itemRenders: 0 };                   // only ThemeToggle re-renders
  }
}
/** How many times an expensive calculation (for example sorting) runs over `renders` renders. */
export const calcRuns = (renders: number, memoised: boolean) => (memoised ? Math.min(1, renders) : renders);
/** Cost units of sorting n items once (n log2 n comparisons). */
export const sortUnits = (n: number) => Math.round(n * Math.log2(Math.max(2, n)));
