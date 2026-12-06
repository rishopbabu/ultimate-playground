// Sample data for the SQL lessons. Original data (not copied from any book or course).
export const LIBRARY_SETUP = `CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  year INTEGER NOT NULL,
  pages INTEGER NOT NULL,
  rating REAL
);
INSERT INTO books (id, title, author, year, pages, rating) VALUES
  (1, 'Dune', 'Frank Herbert', 1965, 612, 4.3),
  (2, 'Emma', 'Jane Austen', 1815, 474, 3.9),
  (3, 'Persuasion', 'Jane Austen', 1817, 249, 4.1),
  (4, 'Neuromancer', 'William Gibson', 1984, 271, 3.9),
  (5, 'Hyperion', 'Dan Simmons', 1989, 482, 4.2),
  (6, 'Beloved', 'Toni Morrison', 1987, 324, NULL),
  (7, 'Frankenstein', 'Mary Shelley', 1818, 280, 3.8),
  (8, 'The Hobbit', 'J.R.R. Tolkien', 1937, 310, 4.3),
  (9, 'Kindred', 'Octavia Butler', 1979, 287, 4.4),
  (10, 'Gilead', 'Marilynne Robinson', 2004, 247, NULL);`;

export const SALES_SETUP = `CREATE TABLE sales (
  id INTEGER PRIMARY KEY,
  region TEXT NOT NULL,
  product TEXT NOT NULL,
  units INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  discount REAL
);
INSERT INTO sales (id, region, product, units, unit_price, discount) VALUES
  (1, 'North', 'Widget', 10, 2.50, NULL),
  (2, 'North', 'Gadget', 4, 12.00, 0.10),
  (3, 'North', 'Widget', 6, 2.50, NULL),
  (4, 'South', 'Widget', 20, 2.40, 0.05),
  (5, 'South', 'Gizmo', 3, 30.00, NULL),
  (6, 'South', 'Gadget', 7, 11.50, NULL),
  (7, 'East', 'Gizmo', 2, 29.00, 0.20),
  (8, 'East', 'Widget', 15, 2.50, NULL),
  (9, 'East', 'Gadget', 5, 12.00, NULL),
  (10, 'East', 'Gizmo', 1, 31.00, 0.10),
  (11, 'West', 'Widget', 8, 2.60, NULL),
  (12, 'West', 'Gadget', 2, 12.50, 0.15);`;

export const SHOP_SETUP = `CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL
);
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  item TEXT NOT NULL,
  amount INTEGER NOT NULL
);
INSERT INTO customers (id, name, city) VALUES
  (1, 'Ana', 'Lisbon'),
  (2, 'Ben', 'Oslo'),
  (3, 'Chloe', 'Lisbon'),
  (4, 'Dev', 'Pune'),
  (5, 'Eli', 'Oslo');
INSERT INTO orders (id, customer_id, item, amount) VALUES
  (1, 1, 'Lamp', 40),
  (2, 1, 'Desk', 120),
  (3, 2, 'Chair', 85),
  (4, 3, 'Lamp', 40),
  (5, 3, 'Rug', 60),
  (6, 3, 'Shelf', 75),
  (7, 4, 'Desk', 120);`;

export const BANK_SETUP = `CREATE TABLE accounts (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  balance INTEGER NOT NULL CHECK (balance >= 0)
);
INSERT INTO accounts (id, name, balance) VALUES
  (1, 'Ana', 100),
  (2, 'Ben', 20);`;

export const MEMBERS_SETUP = `CREATE TABLE members (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  is_admin INTEGER NOT NULL DEFAULT 0
);
INSERT INTO members (id, name, email, is_admin) VALUES
  (1, 'Ana', 'ana@example.com', 0),
  (2, 'Ben', 'ben@example.com', 0),
  (3, 'Chloe', 'chloe@example.com', 1),
  (4, 'O''Brien', 'obrien@example.com', 0);`;

export const REPORTS_SETUP = `CREATE TABLE authors (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  country TEXT NOT NULL
);
CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author_id INTEGER NOT NULL REFERENCES authors(id),
  year INTEGER NOT NULL,
  pages INTEGER NOT NULL
);
CREATE TABLE members (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  joined TEXT NOT NULL
);
CREATE TABLE loans (
  id INTEGER PRIMARY KEY,
  book_id INTEGER NOT NULL REFERENCES books(id),
  member_id INTEGER NOT NULL REFERENCES members(id),
  loaned_on TEXT NOT NULL,
  returned_on TEXT
);
INSERT INTO authors (id, name, country) VALUES
  (1, 'Frank Herbert', 'US'), (2, 'Jane Austen', 'UK'), (3, 'Octavia Butler', 'US'),
  (4, 'Ursula Le Guin', 'US'), (5, 'Stanislaw Lem', 'PL');
INSERT INTO books (id, title, author_id, year, pages) VALUES
  (1, 'Dune', 1, 1965, 612), (2, 'Emma', 2, 1815, 474), (3, 'Persuasion', 2, 1817, 249),
  (4, 'Kindred', 3, 1979, 287), (5, 'Parable of the Sower', 3, 1993, 345), (6, 'Dawn', 3, 1987, 345),
  (7, 'The Dispossessed', 4, 1974, 387), (8, 'The Left Hand of Darkness', 4, 1969, 304);
INSERT INTO members (id, name, joined) VALUES
  (1, 'Ana', '2025-11-02'), (2, 'Ben', '2025-12-14'), (3, 'Chloe', '2026-01-03'),
  (4, 'Dev', '2026-01-20'), (5, 'Eli', '2026-02-11'), (6, 'Fay', '2026-03-01');
INSERT INTO loans (id, book_id, member_id, loaned_on, returned_on) VALUES
  (1, 1, 1, '2026-01-05', '2026-01-20'),
  (2, 2, 1, '2026-01-07', '2026-01-25'),
  (3, 1, 2, '2026-02-01', '2026-02-10'),
  (4, 4, 2, '2026-02-03', NULL),
  (5, 5, 3, '2026-02-05', '2026-02-18'),
  (6, 1, 3, '2026-03-01', NULL),
  (7, 7, 3, '2026-03-02', '2026-03-15'),
  (8, 4, 4, '2026-03-04', '2026-03-30'),
  (9, 5, 4, '2026-03-10', NULL),
  (10, 4, 1, '2026-03-12', '2026-03-28'),
  (11, 8, 1, '2026-04-01', NULL),
  (12, 2, 3, '2026-04-02', '2026-04-20');`;
