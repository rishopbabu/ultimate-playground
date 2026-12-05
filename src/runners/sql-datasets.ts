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
