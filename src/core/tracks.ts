import { registerTrack, tracks } from './registry';

// v0.1 tracks (PLAN §18 Phase 2). Others register later as `status: 'preview'`.
export const TRACK_INFO: Record<string, { title: string; blurb: string; levels: Record<string, string> }> = {
  'frontend-web': {
    title: 'Frontend Web', blurb: 'HTML, CSS and JavaScript — 100% real in your browser. The best first track.',
    levels: { L0: 'Absolute Zero', L1: 'Foundations', L2: 'Builder', L3: 'Professional' },
  },
  dsa: {
    title: 'DSA', blurb: 'Big-O, data structures and the interview patterns, in Python and JavaScript.',
    levels: { D0: 'Prerequisites', D1: 'Basics', D2: 'Core', D3: 'Intermediate', D4: 'Advanced', D5: 'Expert' },
  },
  'backend-fastapi': {
    title: 'Backend: FastAPI', blurb: 'Build real Python web APIs that run in your browser: routes, validation, errors, dependencies, password hashing, JWT login, settings and tests.',
    levels: { L2: 'Builder' },
  },
  'ios-swift': {
    title: 'Swift', blurb: 'Learn the Swift programming language from zero to advanced, in plain words: every example is real Swift that was compiled and run, with its output shown.',
    levels: { L0: 'Absolute Zero', L1: 'Foundations', L2: 'Builder', L3: 'Professional', L4: 'Expert' },
  },
  'backend-sql': {
    title: 'Backend: SQL', blurb: 'Ask real questions of real data with SQL, running SQLite in your browser: SELECT, grouping, joins, changing data, indexes, transactions and using SQL safely from Python.',
    levels: { L2: 'Builder' },
  },
  'system-design': {
    title: 'System Design', blurb: 'From "what is a server" to back-of-envelope estimates and building blocks.',
    levels: { S0: 'How the web works', S1: 'Foundations' },
  },
};
for (const [id, t] of Object.entries(TRACK_INFO)) if (!tracks.has(id)) registerTrack({ id, title: t.title, status: 'preview' });
