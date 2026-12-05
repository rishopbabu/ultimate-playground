# ADR-0002: Teach SQL with the SQLite that ships inside Pyodide

- **Status:** Accepted as *go* (spike only; no product code written yet)
- **Date:** 2026-12-05
- **Plan reference:** Backend track, SQL basics (see content/STATUS.md)

## Question
Can learners write and run real SQL in the browser without a server and without adding a dependency?

## What was tested
In Chrome, using the existing in-page FastAPI runner (Pyodide v314.0.8, ADR-0001), an app that imported Python's standard `sqlite3` module and kept an in-memory database (`:memory:`).

## Results (all observed, not assumed)
| Check | Result |
|---|---|
| `import sqlite3` and `connect(":memory:")` | Works. No install step. |
| SQLite version | 3.39.0 |
| JSON functions (`json_object`) | Work |
| `CREATE TABLE`, multi-row `INSERT`, `executescript` | Work |
| `JOIN` + `GROUP BY` + `COUNT` + `MIN` + `ORDER BY` | Correct result (Jane Austen 2 books first 1815; Frank Herbert 1 book first 1965) |
| Wrong column name | `OperationalError: no such column: nope`: a clear message to show learners |
| Foreign key violation with `PRAGMA foreign_keys = ON` | `IntegrityError: FOREIGN KEY constraint failed` |

## Decision
Build the SQL lessons on `sqlite3` inside the existing Pyodide worker. It needs no new dependency and no extra download beyond the Python runtime learners already fetch for the Python problems and the FastAPI lessons.

## Conditions and unknowns
- **Not tested:** window functions, `CREATE INDEX` with `EXPLAIN QUERY PLAN` output, transactions and rollback, and how a database behaves across worker restarts. Test each before a lesson claims anything about it.
- **Persistence:** the database lives in memory. A restart or a page reload resets it, so each lesson needs a setup script that rebuilds the sample data.
- **A SQL-only page** would still load Pyodide (about 10 MB). If that is too heavy for a SQL-only audience, a smaller WebAssembly SQLite (for example sql.js) is the alternative, but it would be a new dependency and needs the user's approval.
- **SQLite is not Postgres.** Lessons must say where it differs (typing is loose, fewer data types, some syntax).
- `check_same_thread=False` was used in the spike; whether it is required with the runner's inline thread patch was not checked.
