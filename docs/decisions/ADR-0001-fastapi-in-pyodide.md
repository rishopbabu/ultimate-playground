# ADR-0001: Run FastAPI in the browser with Pyodide

- **Status:** Accepted as a *go with conditions* (spike only; no product code written yet)
- **Date:** 2026-12-03
- **Plan reference:** PLAN §2 and §18 Phase 1 spike "Pyodide + FastAPI ASGI shim"; Phase 5 Backend track

## Question
Can a learner write and run a real FastAPI app, entirely in the browser with no server, so that a Backend track can use the same "see, play, run" model as the rest of DevLadder?

## What was tested
In the desktop app's built-in browser (Chromium-based), against the existing production build:
1. Load Pyodide (the same `v314.0.8` the Python problem runner uses) from the jsDelivr CDN.
2. `micropip.install('fastapi')`.
3. Define an app, then call it **directly through the ASGI interface** (build a `scope`, a `receive` and a `send`) instead of opening a socket.
4. Repeat 2 and 3 inside a **Web Worker**, which is how the product's Python runner runs code.

The app under test used: path and query parameters, a Pydantic v2 request model with constraints, `Depends`, `HTTPException`, a missing route, a `def` endpoint, an `async def` endpoint, and `/openapi.json`.

## Results
| Check | Result |
|---|---|
| Pyodide loads | Yes. Python 3.14.2. About 2.8 s on the main thread (0.8 s in the worker run, browser cache warm). |
| FastAPI installs with `micropip` | Yes. Installed fastapi 0.136.1, starlette 1.0.0, pydantic 2.12.5, pydantic_core 2.41.5, anyio 4.13.0. About 1.3 s after Pyodide on the first run. |
| Path and query parameters, body model, `Depends` | Work. |
| Validation errors | Work and match real FastAPI: `422` with Pydantic v2 `detail` (type, loc, msg, input, ctx). |
| `HTTPException`, unknown route | `418` with the given detail, `404 Not Found`. |
| `async def` endpoint | Works. |
| `/openapi.json` | Generated; all five routes present. |
| Throughput | 9 requests in 83 ms, 54 ms on a warm second pass. |
| Same in a Web Worker | Yes: Pyodide 0.76 s, FastAPI installed by 1.0 s, requests answered by 1.6 s, including a `422` for a bad body. |

## The one blocker, and its workaround
**Plain `def` endpoints fail.** FastAPI runs them through `anyio.to_thread.run_sync` (a thread pool), and Pyodide cannot start threads: `RuntimeError: can't start new thread`. `async def` endpoints are unaffected. `def` endpoints are how FastAPI is normally taught, so this must be handled.

**Workaround (verified):** replace the thread-pool call with a direct call before the learner's code runs:

```python
import anyio.to_thread
async def _run_sync(func, *args, abandon_on_cancel=False, cancellable=None, limiter=None):
    return func(*args)
anyio.to_thread.run_sync = _run_sync
```

With this, every check above passed. The cost is that a blocking `def` endpoint blocks the (single) event loop. That is acceptable for short teaching code, and it is itself a lesson (why `async` matters), but it means the "sync vs async timeline" visual must be a model, not a measurement.

## Decision
**Go**, with these conditions:
1. Ship the workaround above inside the runner, with a unit test that a `def` endpoint returns `200` (so a Pyodide or FastAPI upgrade that changes this is noticed).
2. **Pin versions** (`fastapi`, `pydantic`) in the runner so lessons do not change underneath learners, and re-run this spike's checks whenever Pyodide is upgraded. Pydantic's compiled core comes from the Pyodide distribution; the pure-Python packages come from PyPI.
3. Build an **API Explorer** (a small Swagger-like panel that sends virtual requests to the learner's app) before writing many lessons, because it is the main thing that makes this track visual.
4. Show an honest "this runs in your browser, not a real server" note: no sockets, no real concurrency, no files that persist, no external network calls from the learner's code.

## What this spike did NOT test
- **Cold-start cost.** Timings above had a warm browser cache. A first visit downloads Pyodide (about 10 MB, as today) plus the FastAPI and Pydantic wheels; this was not measured on a slow or cold connection.
- **Offline use and PyPI availability.** `micropip` fetches the pure-Python wheels at run time. If PyPI or the CDN is unreachable, the runner cannot start. Mitigation to evaluate: self-host the pinned wheels next to the site and install from there.
- **Other browsers** (Safari, Firefox) and mobile devices.
- **Heavier features:** SQLAlchemy/SQLModel, background tasks, WebSockets, file uploads, middleware, and long-running requests. A database lesson would likely use Python's built-in `sqlite3` in memory; that was not tried here.
- **Memory use** on low-end devices with Pyodide plus FastAPI loaded.
- **Learner error handling:** what the runner shows for a syntax error, an unhandled exception inside an endpoint (FastAPI returns `500`), or an infinite loop (needs the same timeout-and-terminate used by the existing runner).

## Consequences
- The Backend track (PLAN §9.6) is technically feasible with no backend of our own, matching the project rule that the learner experience is static and in-browser.
- The runner is a new, separate piece (a "FastAPI app" runner alongside the existing function-test runner), with its own timeout, error display and request/response model.
- Content for L2 (routing, Pydantic validation, dependency injection, error handling) can be written and verified against real FastAPI behaviour. SQL and migrations lessons need their own spike.

## Follow-up (done 2026-12-03)
The runner (`src/runners/fastapi.worker.ts`, `fastapi-shim.ts`), the API Explorer (`src/islands/FastApiPlayground.tsx`) and the first lesson now exist, with versions pinned and the threads workaround tested in CI. Checked in the browser: sync and async endpoints, 422 and 404 responses, a crashing endpoint (shown as a 500 plus the real exception), `print()` output, Python syntax errors, a missing `app`, and an infinite loop (the panel gives up after 15 seconds). Still open: cold-start measurement, offline wheels, other browsers.

## Next steps
1. Build the in-browser FastAPI runner (worker, workaround, pinned versions, timeout) and the API Explorer panel.
2. Write one complete lesson end to end ("Your first endpoint") to prove the experience before committing to the whole track.
3. Evaluate self-hosting the wheels for offline use.
