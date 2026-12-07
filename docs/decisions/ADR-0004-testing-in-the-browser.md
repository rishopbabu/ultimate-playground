# ADR-0004: How learners run tests for their FastAPI app in the browser

- **Status:** Accepted (spike done; runner built and tested)
- **Date:** 2026-12-08
- **Plan reference:** Backend track, testing lessons

## Question
Can learners write and run automated tests for their own FastAPI app in the browser, the way real projects do (pytest, `TestClient`)?

## What was tested
In Chrome, in the existing in-browser FastAPI runner (Pyodide v314.0.8), from inside the app code with top-level `await micropip.install(...)`.

## Results (observed)
| Check | Result |
|---|---|
| `httpx` 0.28.1 with `httpx.ASGITransport(app=app)` and `AsyncClient` | Works: `GET /ping` gave `200 {"ok": true}`, an unknown path gave 404 |
| `app.dependency_overrides[...]` with that client | Works: an overridden dependency returned the fake value, and the real value came back after `.clear()` |
| `pytest` 9.0.2 | Installs and imports |
| `fastapi.testclient.TestClient` | **Fails: `RuntimeError: can't start new thread`.** It runs the app in a thread, and Pyodide has none |
| Real pytest running async tests | Not usable: pytest runs tests synchronously, so async tests need a loop it can block on, and the browser's event loop is already running |

## Decision
Build a **small pytest-style runner** (`src/runners/fastapi-tests-shim.ts`, plain Python, tested with real `python3`) that follows pytest's basic rules and awaits tests inside the running loop:
- functions named `test_*`, sync or `async def`; plain `assert` with a rewritten failure message showing the failing line, `left` and `right`
- fixtures by argument name; `@fixture` (like `@pytest.fixture`) for sync, async and generator fixtures with teardown, fresh for every test
- built-in fixtures `app` (its `dependency_overrides` are cleared after every test) and `client` (an `httpx.AsyncClient` talking straight to the app)
- the learner's app runs inside a module called `main`, so tests can `import main` and `from main import app`, as in a real project

The lessons say plainly that this is a teaching runner and that on a real computer learners use pytest and `TestClient`. The async `httpx` client is what the FastAPI documentation recommends for async tests, so the test code transfers.

## Limits
- Added later (2026-12-09): `parametrize` (including stacked decorators, `ids=`, an ids function and `pytest.param`), `pytest.raises` (with `match` and the exception info) and a lookalike `pytest` module, so `import pytest` / `@pytest.mark.parametrize` / `@pytest.fixture` work as in pytest. The test ids are checked against the ids printed by real pytest 9.0.2 (src/runners/pytest-ids-fixtures.json).
- Still not implemented (compared with pytest): `monkeypatch`, `tmp_path`, other markers (`skip`, `xfail`), fixture scopes, assertion rewriting beyond one comparison per assert, test selection, and a real plugin system.
- The assertion rewriter shows `left` and `right` for a single comparison; compound conditions (`a and b`) show only the value of the whole expression.
- The first test run downloads `httpx` in addition to FastAPI (not timed).
