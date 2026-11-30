// What survives where: a teaching model of browser storage lifetimes.
export type Store = 'memory' | 'session' | 'local' | 'cookie' | 'cookie1d';
export type Event = 'reload' | 'newTab' | 'restart' | 'wait2d';
export const STORES: Record<Store, string> = {
  memory: 'JS variable', session: 'sessionStorage', local: 'localStorage', cookie: 'Session cookie', cookie1d: 'Cookie (max-age 1 day)',
};
export const EVENTS: Record<Event, string> = { reload: 'Reload the page', newTab: 'Open site in a new tab', restart: 'Close & reopen the browser', wait2d: 'Wait 2 days' };

// Each store has a value as seen from the CURRENT tab.
export type State = Record<Store, string | null>;
export const empty = (): State => ({ memory: null, session: null, local: null, cookie: null, cookie1d: null });

export function apply(s: State, e: Event): State {
  switch (e) {
    case 'reload': return { ...s, memory: null }; // page memory is wiped; everything else survives
    case 'newTab': return { ...s, memory: null, session: null }; // sessionStorage is per tab
    case 'restart': return { ...s, memory: null, session: null, cookie: null }; // session cookies end with the browser session
    case 'wait2d': return { ...s, cookie1d: null }; // expired (assuming the tab stayed open)
  }
}
