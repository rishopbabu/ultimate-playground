// Python glue for the FastAPI playground (ADR-0001). Kept as plain strings so the worker can run it and CI can test it with real Python.

/** Pyodide has no threads, so FastAPI's thread pool for plain `def` endpoints would crash ("can't start new thread"). Run that work inline. */
export const PY_THREADS_PATCH = `
try:
    import anyio.to_thread
    async def _dl_run_sync(func, *args, abandon_on_cancel=False, cancellable=None, limiter=None):
        return func(*args)
    anyio.to_thread.run_sync = _dl_run_sync
except ImportError:
    pass
`;

/** Call an ASGI app directly (no sockets): build the scope, feed one request body, collect the response. */
export const PY_SHIM = `
import json, asyncio

async def _dl_request(app, method, path, query, body_text, extra_headers=None):
    raw = body_text.encode() if body_text else b""
    headers = [(b"host", b"playground")]
    extra = [(str(k).lower().encode(), str(v).encode()) for k, v in (extra_headers or [])]
    names = {k for k, _ in extra}
    if raw:
        if b"content-type" not in names:
            headers.append((b"content-type", b"application/json"))
        headers.append((b"content-length", str(len(raw)).encode()))
    headers += [(k, v) for k, v in extra if k not in (b"host", b"content-length")]
    scope = {"type": "http", "asgi": {"version": "3.0"}, "http_version": "1.1", "method": method.upper(), "scheme": "http",
             "path": path, "raw_path": path.encode(), "query_string": (query or "").lstrip("?").encode(), "headers": headers,
             "server": ("playground", 80), "client": ("127.0.0.1", 1234), "root_path": ""}
    state = {"sent": False, "status": None, "headers": [], "chunks": []}
    async def receive():
        if not state["sent"]:
            state["sent"] = True
            return {"type": "http.request", "body": raw, "more_body": False}
        await asyncio.sleep(3600)  # a client that never disconnects
    async def send(message):
        if message["type"] == "http.response.start":
            state["status"] = message["status"]
            state["headers"] = [(k.decode(), v.decode()) for k, v in message.get("headers", [])]
        elif message["type"] == "http.response.body":
            state["chunks"].append(message.get("body", b""))
    error = None
    try:
        await asyncio.wait_for(app(scope, receive, send), timeout=10)
    except Exception as exc:
        # An exception in the learner's endpoint: FastAPI has already sent its plain 500 reply and then re-raises. Keep both,
        # so the explorer can show the 500 AND what actually went wrong. (No response at all means a real shim problem.)
        if state["status"] is None:
            raise
        error = type(exc).__name__ + ": " + str(exc)
    return json.dumps({"status": state["status"], "headers": dict(state["headers"]), "body": b"".join(state["chunks"]).decode(), "error": error})

def _dl_routes(app):
    """List the user's own routes (skipping FastAPI's built-in docs routes) with their methods."""
    hidden = {"/openapi.json", "/docs", "/docs/oauth2-redirect", "/redoc"}
    out = []
    for r in getattr(app, "routes", []):
        methods = sorted(getattr(r, "methods", None) or [])
        path = getattr(r, "path", None)
        if path and methods and path not in hidden:
            for m in methods:
                if m not in ("HEAD", "OPTIONS"):
                    out.append({"method": m, "path": path, "name": getattr(r, "name", "")})
    return json.dumps(out)
`;

export const FASTAPI_VERSION = '0.136.1';
export const STARLETTE_VERSION = '1.0.0';
// Pinned so lessons do not change under learners; re-run the ADR-0001 checks when bumping these or Pyodide.
export const PY_INSTALL = `import micropip\nawait micropip.install(['fastapi==${FASTAPI_VERSION}', 'starlette==${STARLETTE_VERSION}'])`;
