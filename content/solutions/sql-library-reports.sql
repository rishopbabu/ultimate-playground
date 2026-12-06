-- Q1
SELECT b.title, a.name AS author
FROM books b
JOIN authors a ON a.id = b.author_id
ORDER BY b.title;

-- Q2
SELECT title, year, pages
FROM books
WHERE year > 1980 AND pages > 300
ORDER BY title;

-- Q3
SELECT a.name, COUNT(b.id) AS books
FROM authors a
LEFT JOIN books b ON b.author_id = a.id
GROUP BY a.id
ORDER BY a.id;

-- Q4
SELECT b.title, m.name AS borrower, l.loaned_on
FROM loans l
JOIN books b ON b.id = l.book_id
JOIN members m ON m.id = l.member_id
WHERE l.returned_on IS NULL
ORDER BY l.loaned_on;

-- Q5
SELECT m.name
FROM members m
LEFT JOIN loans l ON l.member_id = m.id
WHERE l.id IS NULL
ORDER BY m.name;

-- Q6
SELECT b.title, COUNT(*) AS times_borrowed
FROM loans l
JOIN books b ON b.id = l.book_id
GROUP BY b.id
ORDER BY times_borrowed DESC, b.title
LIMIT 3;

-- Q7
SELECT m.name, COUNT(*) AS loans, SUM(l.returned_on IS NULL) AS still_out
FROM members m
JOIN loans l ON l.member_id = m.id
GROUP BY m.id
HAVING COUNT(*) >= 2
ORDER BY loans DESC, m.name;

-- Q8
BEGIN;
INSERT INTO members (name, joined) VALUES ('Gus', '2026-04-09');
INSERT INTO loans (book_id, member_id, loaned_on)
VALUES (2, (SELECT id FROM members WHERE name = 'Gus'), '2026-04-10');
SELECT m.name, COUNT(*) AS loans FROM members m JOIN loans l ON l.member_id = m.id WHERE m.name = 'Gus' GROUP BY m.id;
ROLLBACK;
SELECT COUNT(*) AS gus_after_rollback FROM members WHERE name = 'Gus';

-- Q9
CREATE INDEX idx_loans_member ON loans(member_id);
EXPLAIN QUERY PLAN SELECT * FROM loans WHERE member_id = 1;
