import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';
import { PY_TESTS, PY_TEST_BUILTINS } from './fastapi-tests-shim';

// Real Python runs the runner against test code. `client` is a fake here (the real one is httpx talking to the FastAPI app in the browser).
const run = (testSource: string, extra = '') => {
  const script = `${PY_TESTS}
class FakeResp:
    def __init__(self, status, body): self.status_code = status; self._b = body
    def json(self): return self._b
class FakeClient:
    async def get(self, path):
        return FakeResp(200, {"ok": True}) if path == "/ping" else FakeResp(404, {"detail": "Not Found"})
async def _client():
    yield FakeClient()
BUILTINS = {"client": _client}
${extra}
import sys
src = sys.stdin.read()
ns = dl_namespace()
exec(dl_compile_tests(src), ns)
print(asyncio.run(dl_run_tests(ns, BUILTINS)))
`;
  const r = spawnSync('python3', ['-I', '-c', script], { input: testSource, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout) as { tests: { name: string; outcome: string; message: string }[]; passed: number; failed: number; errors: number };
};
const by = (r: ReturnType<typeof run>, n: string) => r.tests.find((t) => t.name === n)!;

test('passing sync and async tests are collected in definition order', () => {
  const r = run(`
async def test_ping(client):
    r = await client.get("/ping")
    assert r.status_code == 200
    assert r.json() == {"ok": True}

def test_plain():
    assert 1 + 1 == 2

def helper():
    raise RuntimeError("not a test")
`);
  expect(r.tests.map((t) => t.name)).toEqual(['test_ping', 'test_plain']);
  expect([r.passed, r.failed, r.errors]).toEqual([2, 0, 0]);
});
test('a failed comparison reports both sides and the failing line', () => {
  const r = run(`
async def test_missing(client):
    r = await client.get("/nope")
    assert r.status_code == 200
`);
  const t = by(r, 'test_missing');
  expect(t.outcome).toBe('failed');
  expect(t.message).toContain('line 4');
  expect(t.message).toContain('assert r.status_code == 200');
  expect(t.message.match(/assert r\.status_code == 200/g)).toHaveLength(1);
  expect(t.message).toContain('left:  404');
  expect(t.message).toContain('right: 200');
});
test('a failed plain assert reports the value, and a custom message is shown', () => {
  const r = run(`
def test_truth():
    ok = []
    assert ok, "the list should not be empty"
`);
  const t = by(r, 'test_truth');
  expect(t.outcome).toBe('failed');
  expect(t.message).toContain('value: []');
  expect(t.message).toContain('message: the list should not be empty');
});
test('other comparison operators work: in, not in, is, <', () => {
  const r = run(`
def test_in():
    assert "a" in "cat"
    assert 3 not in [1, 2]
    assert None is None
    assert 1 < 2

def test_bad_in():
    assert "z" in "cat"
`);
  expect(by(r, 'test_in').outcome).toBe('passed');
  expect(by(r, 'test_bad_in').message).toContain("left:  'z'");
});
test('an exception that is not an assertion is an error with its line', () => {
  const r = run(`
def test_boom():
    x = {}
    return x["missing"]
`);
  const t = by(r, 'test_boom');
  expect(t.outcome).toBe('error');
  expect(t.message).toContain("KeyError: 'missing'");
  expect(t.message).toContain('line 4');
});
test('fixtures: sync, async and generator with teardown in reverse order, resolved by argument name and shared inside one test', () => {
  const r = run(`
LOG = []

@fixture
def base():
    LOG.append("base")
    return 10

@fixture()
async def doubled(base):
    LOG.append("doubled")
    return base * 2

@fixture
def resource(doubled):
    LOG.append("open")
    yield doubled
    LOG.append("close")

def test_uses_all(resource, base):
    assert resource == 20
    assert base == 10

def test_teardown_ran():
    assert LOG == ["base", "doubled", "open", "close", "base", "doubled", "open", "close"][:4] or LOG[:4] == ["base", "doubled", "open", "close"]
`);
  expect(by(r, 'test_uses_all').outcome).toBe('passed');
  expect(by(r, 'test_teardown_ran').outcome).toBe('passed');
});
test('each test gets fresh fixtures (nothing leaks between tests)', () => {
  const r = run(`
@fixture
def bucket():
    return []

def test_one(bucket):
    bucket.append(1)
    assert bucket == [1]

def test_two(bucket):
    assert bucket == []
`);
  expect([r.passed, r.failed, r.errors]).toEqual([2, 0, 0]);
});
test('an unknown fixture is an error that names the available ones', () => {
  const r = run(`
def test_x(nothing):
    assert True
`);
  const t = by(r, 'test_x');
  expect(t.outcome).toBe('error');
  expect(t.message).toContain("fixture 'nothing' not found");
  expect(t.message).toContain('client');
});
test('one failing test does not stop the others', () => {
  const r = run(`
def test_a():
    assert 1 == 2

def test_b():
    assert 2 == 2
`);
  expect([r.passed, r.failed]).toEqual([1, 1]);
});

test('the built-in app and client fixtures: overrides are cleared after each test and the client is closed (httpx stubbed)', () => {
  const script = `${PY_TESTS}
${PY_TEST_BUILTINS}
import sys, types
EVENTS = []
class FakeApp:
    def __init__(self): self.dependency_overrides = {}
class ASGITransport:
    def __init__(self, app): self.app = app
class AsyncClient:
    def __init__(self, transport, base_url): self.app = transport.app; self.base_url = base_url
    async def __aenter__(self): EVENTS.append("open"); return self
    async def __aexit__(self, *a): EVENTS.append("close")
fake = types.ModuleType("httpx"); fake.AsyncClient = AsyncClient; fake.ASGITransport = ASGITransport
sys.modules["httpx"] = fake
the_app = FakeApp()
ns = dl_namespace()
exec(dl_compile_tests(sys.stdin.read()), ns)
ns["the_app"] = the_app
res = json.loads(asyncio.run(dl_run_tests(ns, dl_builtins(the_app))))
print(json.dumps({"res": res, "events": EVENTS, "leftover": the_app.dependency_overrides}))
`;
  const src = `
async def test_one(client):
    assert client.base_url == "http://test"
    client.app.dependency_overrides["x"] = 1
    assert len(client.app.dependency_overrides) == 1

async def test_two(client, app):
    assert app.dependency_overrides == {}
`;
  const r = spawnSync('python3', ['-I', '-c', script], { input: src, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  const out = JSON.parse(r.stdout);
  expect([out.res.passed, out.res.failed, out.res.errors]).toEqual([2, 0, 0]);
  expect(out.events).toEqual(['open', 'close', 'open', 'close']);
  expect(out.leftover).toEqual({});
});
test('a learner fixture with the same name replaces the built-in', () => {
  const r = run(`
@fixture
async def client():
    return "mine"

def test_replaced(client):
    assert client == "mine"
`);
  expect(by(r, 'test_replaced').outcome).toBe('passed');
});

// ---- parametrize, pytest.raises and `import pytest` ------------------------------------------------------------------
import ids from './pytest-ids-fixtures.json';

const names = (src: string) => run(src).tests.map((t) => t.name);
test('test names equal the ids printed by REAL pytest 9.0.2 for every kind of parameter value', () => {
  expect(names(ids.source_code)).toEqual(ids.ids);
});
test('parametrized cases run one by one and a failure names the case that failed', () => {
  const r = run(`
import pytest

@pytest.mark.parametrize("a, b", [(1, 2), (2, 5), (3, 4)])
def test_next(a, b):
    assert b == a + 1
`);
  expect(r.tests.map((t) => `${t.name}:${t.outcome}`)).toEqual(['test_next[1-2]:passed', 'test_next[2-5]:failed', 'test_next[3-4]:passed']);
  expect(r.tests[1].message).toContain('left:  5');
});
test('a parameter overrides a fixture of the same name, and fixtures still resolve next to parameters', () => {
  const r = run(`
@fixture
def tag():
    return "fixture"

import pytest

@pytest.mark.parametrize("n", [1, 2])
def test_mix(n, tag):
    assert tag == "fixture"
    assert n in (1, 2)

@pytest.mark.parametrize("tag", ["param"])
def test_override(tag):
    assert tag == "param"
`);
  expect([r.passed, r.failed, r.errors]).toEqual([3, 0, 0]);
});
test('async parametrized tests work', () => {
  const r = run(`
import pytest

@pytest.mark.parametrize("path, status", [("/ping", 200), ("/nope", 404)])
async def test_status(client, path, status):
    r = await client.get(path)
    assert r.status_code == status
`);
  expect([r.passed, r.failed, r.errors]).toEqual([2, 0, 0]);
});
test('pytest.raises: passes on the right exception, reports DID NOT RAISE, checks match, and lets other exceptions through as errors', () => {
  const r = run(`
import pytest

def test_ok():
    with pytest.raises(ValueError):
        raise ValueError("bad")

def test_info():
    with pytest.raises(KeyError) as info:
        {}["x"]
    assert info.value.args == ("x",)

def test_not_raised():
    with pytest.raises(ValueError):
        pass

def test_wrong_type():
    with pytest.raises(ValueError):
        raise KeyError("k")

def test_match_ok():
    with pytest.raises(ValueError, match="bad .* value"):
        raise ValueError("a bad big value")

def test_match_fails():
    with pytest.raises(ValueError, match="good"):
        raise ValueError("bad")
`);
  const o = (n: string) => r.tests.find((t) => t.name === n)!;
  expect(['test_ok', 'test_info', 'test_match_ok'].map((n) => o(n).outcome)).toEqual(['passed', 'passed', 'passed']);
  expect(o('test_not_raised').outcome).toBe('failed');
  expect(o('test_not_raised').message).toContain('DID NOT RAISE');
  expect(o('test_wrong_type').outcome).toBe('error');
  expect(o('test_wrong_type').message).toContain('KeyError');
  expect(o('test_match_fails').outcome).toBe('failed');
  expect(o('test_match_fails').message).toContain("Regex: 'good'");
});
test('a parametrize call with the wrong number of values stops the module with a message that says so', () => {
  expect(() => run(`
import pytest

@pytest.mark.parametrize("a, b", [(1, 2, 3)])
def test_bad(a, b):
    pass
`)).toThrow(/parametrize: 2 name\(s\) but 3 value\(s\) in case 0/);
});
