// What does each data-changing statement do to the books table? Eight fixed statements whose effects are checked against real SQLite in write-model.test.ts.
import { BOOKS, type Book } from './select-model';
export type Row = Book;
export interface Scenario { id: string; label: string; sql: string; apply: (rows: Row[]) => { rows: Row[]; changed: number } | { error: string } }

export const SCENARIOS: Scenario[] = [
  { id: 'insert', label: 'INSERT a book', sql: "INSERT INTO books (title, author, year, pages)\nVALUES ('Piranesi', 'Susanna Clarke', 2020, 272);",
    apply: (rows) => ({ rows: [...rows, { id: Math.max(...rows.map((r) => r.id)) + 1, title: 'Piranesi', author: 'Susanna Clarke', year: 2020, pages: 272, rating: null }], changed: 1 }) },
  { id: 'update-one', label: 'UPDATE one book', sql: 'UPDATE books\nSET rating = 5.0\nWHERE id = 6;',
    apply: (rows) => ({ rows: rows.map((r) => (r.id === 6 ? { ...r, rating: 5 } : r)), changed: rows.filter((r) => r.id === 6).length }) },
  { id: 'update-some', label: 'UPDATE several books', sql: "UPDATE books\nSET pages = pages + 10\nWHERE author = 'Jane Austen';",
    apply: (rows) => ({ rows: rows.map((r) => (r.author === 'Jane Austen' ? { ...r, pages: r.pages + 10 } : r)), changed: rows.filter((r) => r.author === 'Jane Austen').length }) },
  { id: 'update-all', label: 'UPDATE with no WHERE', sql: 'UPDATE books\nSET rating = 5.0;',
    apply: (rows) => ({ rows: rows.map((r) => ({ ...r, rating: 5 })), changed: rows.length }) },
  { id: 'delete-some', label: 'DELETE the unrated', sql: 'DELETE FROM books\nWHERE rating IS NULL;',
    apply: (rows) => ({ rows: rows.filter((r) => r.rating !== null), changed: rows.filter((r) => r.rating === null).length }) },
  { id: 'delete-all', label: 'DELETE with no WHERE', sql: 'DELETE FROM books;',
    apply: (rows) => ({ rows: [], changed: rows.length }) },
  { id: 'missing-title', label: 'INSERT without a title', sql: "INSERT INTO books (author, year, pages)\nVALUES ('Anon', 2000, 100);",
    apply: () => ({ error: 'NOT NULL constraint failed: books.title' }) },
  { id: 'duplicate-id', label: 'INSERT a duplicate id', sql: "INSERT INTO books (id, title, author, year, pages)\nVALUES (1, 'Dune again', 'Frank Herbert', 1965, 612);",
    apply: () => ({ error: 'UNIQUE constraint failed: books.id' }) },
];

export const START: Row[] = BOOKS;
export function diff(before: Row[], after: Row[]) {
  const b = new Map(before.map((r) => [r.id, r])); const a = new Map(after.map((r) => [r.id, r]));
  return { added: after.filter((r) => !b.has(r.id)).map((r) => r.id), removed: before.filter((r) => !a.has(r.id)).map((r) => r.id), modified: after.filter((r) => b.has(r.id) && JSON.stringify(b.get(r.id)) !== JSON.stringify(r)).map((r) => r.id) };
}
