import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';
import { PY_SHIM, PY_THREADS_PATCH, PY_INSTALL } from './fastapi-shim';

// Runs the shim with REAL Python against a tiny hand-written ASGI app (FastAPI itself is only available in the browser runtime).
const run = (body: string) => {
  const script = `${PY_THREADS_PATCH}\n${PY_SHIM}\n` + `
async def app(scope, receive, send):
    msg = await receive()
    data = msg.get("body", b"").decode()
    if scope["path"] == "/crash":
        await send({"type": "http.response.start", "status": 500, "headers": [(b"content-type", b"text/plain")]})
        await send({"type": "http.response.body", "body": b"Internal Server Error"})
        raise ZeroDivisionError("division by zero")
    if scope["path"] == "/headers":
        out = json.dumps({k.decode(): v.decode() for k, v in scope["headers"]})
        await send({"type": "http.response.start", "status": 200, "headers": [(b"content-type", b"application/json")]})
        await send({"type": "http.response.body", "body": out.encode()})
        return
    if scope["path"] == "/boom":
        await send({"type": "http.response.start", "status": 418, "headers": [(b"content-type", b"application/json")]})
        await send({"type": "http.response.body", "body": b'{"detail":"teapot"}'})
        return
    out = json.dumps({"method": scope["method"], "path": scope["path"], "query": scope["query_string"].decode(), "body": data})
    await send({"type": "http.response.start", "status": 200, "headers": [(b"content-type", b"application/json")]})
    await send({"type": "http.response.body", "body": out.encode()})

class R:
    def __init__(self, path, methods): self.path = path; self.methods = methods; self.name = "n"
class A:
    routes = [R("/a", {"GET", "HEAD"}), R("/docs", {"GET"}), R("/openapi.json", {"GET"}), R("/b", {"POST"})]

async def main():
${body}
asyncio.run(main())
`;
  const r = spawnSync('python3', ['-I', '-c', script], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stdout.trim();
};

test('the shim sends method, path, query and body to an ASGI app and returns the response', () => {
  const out = JSON.parse(run(`    print(await _dl_request(app, "post", "/items", "?a=1&b=2", '{"x": 1}'))`));
  expect(out.status).toBe(200);
  expect(JSON.parse(out.body)).toEqual({ method: 'POST', path: '/items', query: 'a=1&b=2', body: '{"x": 1}' });
  expect(out.headers['content-type']).toBe('application/json');
});
test('a non-200 response is returned as is', () => {
  const out = JSON.parse(run(`    print(await _dl_request(app, "GET", "/boom", "", None))`));
  expect(out.status).toBe(418);
  expect(JSON.parse(out.body)).toEqual({ detail: 'teapot' });
});
test('an exception after the 500 was sent is returned as a message next to the 500', () => {
  const out = JSON.parse(run(`    print(await _dl_request(app, "GET", "/crash", "", None))`));
  expect(out.status).toBe(500);
  expect(out.body).toBe('Internal Server Error');
  expect(out.error).toBe('ZeroDivisionError: division by zero');
});
test('a normal response has no error', () => {
  expect(JSON.parse(run(`    print(await _dl_request(app, "GET", "/x", "", None))`)).error).toBeNull();
});
test('routes list the learner routes only: no docs routes, no HEAD', () => {
  const out = JSON.parse(run(`    print(_dl_routes(A))`));
  expect(out).toEqual([{ method: 'GET', path: '/a', name: 'n' }, { method: 'POST', path: '/b', name: 'n' }]);
});
test('the threads patch is harmless when anyio is not installed', () => {
  expect(run(`    print("ok")`)).toBe('ok');
});
test('versions are pinned in the install command', () => {
  expect(PY_INSTALL).toMatch(/fastapi==\d+\.\d+\.\d+/);
  expect(PY_INSTALL).toMatch(/starlette==\d+\.\d+\.\d+/);
});

test('extra headers reach the app, lower-cased, next to the default host header', () => {
  const out = JSON.parse(run(`    print(await _dl_request(app, "GET", "/headers", "", None, [["Authorization", "Bearer abc"], ["X-Token", "t"]]))`));
  expect(JSON.parse(out.body)).toEqual({ host: 'playground', authorization: 'Bearer abc', 'x-token': 't' });
});
test('a custom content-type replaces the default JSON one, and content-length cannot be forged', () => {
  const out = JSON.parse(run(`    print(await _dl_request(app, "POST", "/headers", "", "a=1", [["Content-Type", "text/plain"], ["Content-Length", "999"]]))`));
  const h = JSON.parse(out.body);
  expect(h['content-type']).toBe('text/plain');
  expect(h['content-length']).toBe('3');
});
test('without extra headers a JSON body still gets the JSON content-type', () => {
  const out = JSON.parse(run(`    print(await _dl_request(app, "POST", "/headers", "", '{"a": 1}'))`));
  expect(JSON.parse(out.body)['content-type']).toBe('application/json');
});
