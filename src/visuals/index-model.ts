// A simplified, rule-based model of how SQLite picks an access path for seven queries on the books table with optional indexes.
// It is NOT the real planner: index-model.test.ts checks every case it offers against real SQLite's EXPLAIN QUERY PLAN.
export type IndexSet = 'none' | 'author' | 'year' | 'both';
export const INDEX_SETS: { id: IndexSet; label: string; sql: string[] }[] = [
  { id: 'none', label: 'No extra index', sql: [] },
  { id: 'author', label: 'Index on author', sql: ['CREATE INDEX idx_books_author ON books(author);'] },
  { id: 'year', label: 'Index on year', sql: ['CREATE INDEX idx_books_year ON books(year);'] },
  { id: 'both', label: 'Both indexes', sql: ['CREATE INDEX idx_books_author ON books(author);', 'CREATE INDEX idx_books_year ON books(year);'] },
];
export interface Q { id: string; label: string; sql: string; plan: (idx: IndexSet) => string[]; why: (idx: IndexSet) => string }
const hasAuthor = (i: IndexSet) => i === 'author' || i === 'both';
const hasYear = (i: IndexSet) => i === 'year' || i === 'both';

export const QUERIES: Q[] = [
  { id: 'author-eq', label: "author = 'Jane Austen'", sql: "SELECT * FROM books WHERE author = 'Jane Austen'",
    plan: (i) => [hasAuthor(i) ? 'SEARCH books USING INDEX idx_books_author (author=?)' : 'SCAN books'],
    why: (i) => (hasAuthor(i) ? 'The index on author jumps straight to the matching rows.' : 'No index on author, so every row is read.') },
  { id: 'id-eq', label: 'id = 3', sql: 'SELECT * FROM books WHERE id = 3',
    plan: () => ['SEARCH books USING INTEGER PRIMARY KEY (rowid=?)'],
    why: () => 'The primary key is always indexed: you get this for free.' },
  { id: 'order-year', label: 'ORDER BY year', sql: 'SELECT * FROM books ORDER BY year',
    plan: (i) => (hasYear(i) ? ['SCAN books USING INDEX idx_books_year'] : ['SCAN books', 'USE TEMP B-TREE FOR ORDER BY']),
    why: (i) => (hasYear(i) ? 'The index already keeps rows in year order, so no separate sort is needed.' : 'With no index the database must sort the rows itself (a temporary structure).') },
  { id: 'lower', label: "lower(author) = 'jane austen'", sql: "SELECT * FROM books WHERE lower(author) = 'jane austen'",
    plan: () => ['SCAN books'],
    why: () => 'The index stores author as written, not lower(author), so a function on the column defeats it.' },
  { id: 'like', label: "author LIKE '%Austen'", sql: "SELECT * FROM books WHERE author LIKE '%Austen'",
    plan: () => ['SCAN books'],
    why: () => 'A pattern that starts with % cannot use the sorted index: any author could end in Austen.' },
  { id: 'year-gt', label: 'year > 1900', sql: 'SELECT * FROM books WHERE year > 1900',
    plan: (i) => [hasYear(i) ? 'SEARCH books USING INDEX idx_books_year (year>?)' : 'SCAN books'],
    why: (i) => (hasYear(i) ? 'The year index finds where 1900 is and reads from there.' : 'No index on year, so every row is read.') },
  { id: 'author-year', label: "author = 'Jane Austen' AND year > 1816", sql: "SELECT title FROM books WHERE author = 'Jane Austen' AND year > 1816",
    plan: (i) => [hasAuthor(i) ? 'SEARCH books USING INDEX idx_books_author (author=?)' : hasYear(i) ? 'SEARCH books USING INDEX idx_books_year (year>?)' : 'SCAN books'],
    why: (i) => (hasAuthor(i) ? 'It uses one index (author), then checks year on the few rows found.' : hasYear(i) ? 'Only the year index is available, so it uses that and checks author on the rows found.' : 'No usable index, so every row is read.') },
];
