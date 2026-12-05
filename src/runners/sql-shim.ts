// SQL in the browser (ADR-0002): Python's built-in sqlite3 inside Pyodide. Every run builds a FRESH in-memory database from a setup script,
// so a learner can never break the sample data. Pure Python, so it is tested with real python3 in sql-shim.test.ts.
export const ROW_LIMIT = 100;
export const PY_SQL = `
import sqlite3, json

def _dl_sql(setup, sql, limit=${ROW_LIMIT}):
    con = sqlite3.connect(":memory:")
    con.execute("PRAGMA foreign_keys = ON")
    con.executescript(setup)
    out = {"results": [], "error": None}
    stmts, buf = [], ""
    for ch in sql:
        buf += ch
        if ch == ";" and sqlite3.complete_statement(buf):
            stmts.append(buf.strip())
            buf = ""
    rest = "\\n".join(l for l in buf.splitlines() if l.strip() and not l.strip().startswith("--")).strip()
    if rest:
        stmts.append(buf.strip())
    for s in stmts:
        try:
            cur = con.execute(s)
        except sqlite3.Error as e:
            out["error"] = {"sql": s, "message": str(e), "type": type(e).__name__}
            break
        if cur.description:
            rows = cur.fetchmany(limit + 1)
            out["results"].append({"sql": s, "columns": [d[0] for d in cur.description], "rows": [list(r) for r in rows[:limit]], "truncated": len(rows) > limit})
        else:
            out["results"].append({"sql": s, "columns": [], "rows": [], "rowcount": cur.rowcount, "truncated": False})
    con.close()
    return json.dumps(out, default=str)
`;
