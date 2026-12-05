// A tiny model of SELECT ... FROM books WHERE ... ORDER BY ... LIMIT ..., checked against real SQLite in select-model.test.ts.
export interface Book { id: number; title: string; author: string; year: number; pages: number; rating: number | null }
export const BOOKS: Book[] = [
  { id: 1, title: 'Dune', author: 'Frank Herbert', year: 1965, pages: 612, rating: 4.3 },
  { id: 2, title: 'Emma', author: 'Jane Austen', year: 1815, pages: 474, rating: 3.9 },
  { id: 3, title: 'Persuasion', author: 'Jane Austen', year: 1817, pages: 249, rating: 4.1 },
  { id: 4, title: 'Neuromancer', author: 'William Gibson', year: 1984, pages: 271, rating: 3.9 },
  { id: 5, title: 'Hyperion', author: 'Dan Simmons', year: 1989, pages: 482, rating: 4.2 },
  { id: 6, title: 'Beloved', author: 'Toni Morrison', year: 1987, pages: 324, rating: null },
  { id: 7, title: 'Frankenstein', author: 'Mary Shelley', year: 1818, pages: 280, rating: 3.8 },
  { id: 8, title: 'The Hobbit', author: 'J.R.R. Tolkien', year: 1937, pages: 310, rating: 4.3 },
  { id: 9, title: 'Kindred', author: 'Octavia Butler', year: 1979, pages: 287, rating: 4.4 },
  { id: 10, title: 'Gilead', author: 'Marilynne Robinson', year: 2004, pages: 247, rating: null },
];
export type Col = keyof Book;
export const COLS: Col[] = ['id', 'title', 'author', 'year', 'pages', 'rating'];

export const WHERES: { id: string; sql: string; test: (b: Book) => boolean }[] = [
  { id: 'none', sql: '', test: () => true },
  { id: 'austen', sql: "author = 'Jane Austen'", test: (b) => b.author === 'Jane Austen' },
  { id: 'old', sql: 'year < 1900', test: (b) => b.year < 1900 },
  { id: 'good', sql: 'rating >= 4', test: (b) => b.rating !== null && b.rating >= 4 },
  { id: 'low', sql: 'rating < 4', test: (b) => b.rating !== null && b.rating < 4 }, // NULL < 4 is unknown, so those rows are NOT kept
  { id: 'null', sql: 'rating IS NULL', test: (b) => b.rating === null },
  { id: 'and', sql: 'pages > 300 AND year > 1950', test: (b) => b.pages > 300 && b.year > 1950 },
];

export interface Query { cols: Col[]; where: string; orderBy: Col | ''; dir: 'ASC' | 'DESC'; limit: number }

export function toSql(q: Query): string {
  const w = WHERES.find((x) => x.id === q.where)!;
  return `SELECT ${q.cols.length === COLS.length ? '*' : q.cols.join(', ') || '*'}\nFROM books` + (w.sql ? `\nWHERE ${w.sql}` : '') + (q.orderBy ? `\nORDER BY ${q.orderBy} ${q.dir}` : '') + (q.limit > 0 ? `\nLIMIT ${q.limit}` : '') + ';';
}

// SQLite sorts NULL as the smallest value (first for ASC, last for DESC). Ties keep their table order.
const cmp = (a: Book[Col], b: Book[Col]) => (a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1);

export function run(q: Query) {
  const w = WHERES.find((x) => x.id === q.where)!;
  const afterWhere = BOOKS.filter(w.test);
  const sorted = q.orderBy ? [...afterWhere].sort((a, b) => (q.dir === 'ASC' ? 1 : -1) * cmp(a[q.orderBy as Col], b[q.orderBy as Col])) : afterWhere;
  const limited = q.limit > 0 ? sorted.slice(0, q.limit) : sorted;
  const cols = q.cols.length ? q.cols : COLS;
  return { stages: { from: BOOKS.length, where: afterWhere.length, limit: limited.length }, ids: limited.map((b) => b.id), columns: cols, rows: limited.map((b) => cols.map((c) => b[c])) };
}
