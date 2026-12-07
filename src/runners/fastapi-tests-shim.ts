// A small pytest-style test runner for the in-browser FastAPI playground (ADR-0004).
// Why not real pytest: pytest runs tests synchronously, FastAPI's TestClient needs threads, and neither exists in the browser.
// This runner follows pytest's basic rules (test_ functions, plain assert, fixtures by argument name) and awaits async tests inside the running event loop.
// It is plain Python in a string so CI can test it with real python3 (fastapi-tests-shim.test.ts).
export const PY_TESTS = `
import ast, asyncio, inspect, itertools, linecache, operator, re, sys, time, traceback, types, json

_DL_OPS = {ast.Eq: ("==", operator.eq), ast.NotEq: ("!=", operator.ne), ast.Lt: ("<", operator.lt), ast.LtE: ("<=", operator.le),
           ast.Gt: (">", operator.gt), ast.GtE: (">=", operator.ge), ast.In: ("in", lambda a, b: a in b), ast.NotIn: ("not in", lambda a, b: a not in b),
           ast.Is: ("is", operator.is_), ast.IsNot: ("is not", operator.is_not)}

_DL_OPNAMES = {k.__name__: k for k in _DL_OPS}

def _dl_cmp(left, opname, right, src, msg=None):  # the rewriter passes the operator's class name
    if not _DL_OPS[_DL_OPNAMES[opname]][1](left, right):
        extra = ("\\n  message: " + str(msg())) if msg else ""
        raise AssertionError("assert " + src + "\\n  left:  " + repr(left) + "\\n  right: " + repr(right) + extra)

def _dl_truth(value, src, msg=None):
    if not value:
        extra = ("\\n  message: " + str(msg())) if msg else ""
        raise AssertionError("assert " + src + "\\n  value: " + repr(value) + extra)

class _DLRewrite(ast.NodeTransformer):
    """Turn  assert a == b  into a call that reports both sides when it fails (a tiny version of pytest's assertion rewriting)."""
    def visit_Assert(self, node):
        self.generic_visit(node)
        src = ast.unparse(node.test)
        msg = [ast.Lambda(args=ast.arguments(posonlyargs=[], args=[], kwonlyargs=[], kw_defaults=[], defaults=[]), body=node.msg)] if node.msg else []
        t = node.test
        if isinstance(t, ast.Compare) and len(t.ops) == 1 and type(t.ops[0]) in _DL_OPS:
            call = ast.Call(func=ast.Name(id="_dl_cmp", ctx=ast.Load()), args=[t.left, ast.Constant(type(t.ops[0]).__name__), t.comparators[0], ast.Constant(src)] + msg, keywords=[])
        else:
            call = ast.Call(func=ast.Name(id="_dl_truth", ctx=ast.Load()), args=[t, ast.Constant(src)] + msg, keywords=[])
        return ast.copy_location(ast.Expr(value=call), node)

def fixture(fn=None, **_kwargs):
    """Mark a function as a fixture: tests (and other fixtures) ask for it by argument name. Same idea as @pytest.fixture."""
    def mark(f):
        f._dl_fixture = True
        return f
    return mark(fn) if callable(fn) else mark

def _dl_idval(value, argname, idx):
    """How pytest names a parameter in a test id: strings, numbers, booleans and None as they are; classes and functions by name; anything else argname + position."""
    if isinstance(value, str):
        return value.encode("unicode_escape").decode("ascii")  # pytest escapes non-ASCII and control characters
    if isinstance(value, (int, float, complex, bool)) or value is None:
        return str(value)
    if isinstance(value, bytes):
        return value.decode("ascii", "backslashreplace")
    if (inspect.isclass(value) or inspect.isfunction(value)) and getattr(value, "__name__", None):
        return value.__name__
    return argname + str(idx)

class _DLParam:
    def __init__(self, values, id=None):
        self.values = tuple(values)
        self.id = id

def param(*values, id=None):
    """pytest.param(1, 2, id="small"): one set of arguments with its own name."""
    return _DLParam(values, id)

def parametrize(argnames, argvalues, ids=None):
    """Run one test function once for every set of values: @pytest.mark.parametrize("a, b", [(1, 2), (3, 4)])."""
    names = [n.strip() for n in argnames.split(",")] if isinstance(argnames, str) else list(argnames)
    names = [n for n in names if n]
    rows = []
    for i, v in enumerate(argvalues):
        if isinstance(v, _DLParam):
            vals, forced = list(v.values), v.id
        else:
            vals, forced = ([v] if len(names) == 1 else list(v)), None
        if len(vals) != len(names):
            raise ValueError("parametrize: " + str(len(names)) + " name(s) but " + str(len(vals)) + " value(s) in case " + str(i))
        if forced is None and ids is not None and not callable(ids):
            forced = ids[i]
        if forced is not None:
            label = forced
        elif callable(ids):  # an ids function is asked about every value; None means "use the default name"
            label = "-".join((ids(x) if ids(x) is not None else _dl_idval(x, n, i)) for n, x in zip(names, vals))
        else:
            label = "-".join(_dl_idval(x, n, i) for n, x in zip(names, vals))
        rows.append((dict(zip(names, vals)), label))
    def mark(fn):
        fn._dl_params = getattr(fn, "_dl_params", []) + [rows]  # decorators apply bottom-up: the one nearest the function comes first
        return fn
    return mark

def _dl_expand(name, fn):
    """One test function becomes one test per parameter combination, named like pytest names them: test_name[id1-id2]."""
    groups = getattr(fn, "_dl_params", None)
    if not groups:
        return [(name, fn, {})]
    out = []
    for combo in itertools.product(*groups):
        args, labels = {}, []
        for values, label in combo:
            args.update(values); labels.append(label)
        out.append((name + "[" + "-".join(labels) + "]", fn, args))
    return out

class _DLExcInfo:
    value = None
    type = None

class _DLRaises:
    def __init__(self, exc, match=None):
        self.exc, self.match, self.info = exc, match, _DLExcInfo()
    def __enter__(self):
        return self.info
    def __exit__(self, et, ev, tb):
        if et is None:
            raise AssertionError("DID NOT RAISE " + repr(self.exc))
        if not issubclass(et, self.exc):
            return False  # a different exception: let it show as the test's error
        if self.match is not None and not re.search(self.match, str(ev)):
            raise AssertionError("Regex pattern did not match.\\n  Regex: " + repr(self.match) + "\\n  Input: " + repr(str(ev)))
        self.info.value, self.info.type = ev, et
        return True

def raises(exc, match=None):
    """with pytest.raises(ValueError): ...  passes only if that exception is raised inside the block."""
    return _DLRaises(exc, match)

_dl_pytest = types.ModuleType("pytest")
_dl_pytest.fixture = fixture
_dl_pytest.raises = raises
_dl_pytest.param = param
_dl_pytest.mark = types.SimpleNamespace(parametrize=parametrize)

def dl_namespace():
    """The globals a learner's test module starts with: the rewritten asserts call back into these helpers, and fixture is available like pytest.fixture."""
    sys.modules["pytest"] = _dl_pytest  # 'import pytest' gives this lookalike (fixture, mark.parametrize, raises, param)
    return {"fixture": fixture, "_dl_cmp": _dl_cmp, "_dl_truth": _dl_truth}

def dl_compile_tests(source, filename="test_app.py"):
    linecache.cache[filename] = (len(source), None, source.splitlines(True), filename)  # so tracebacks can show the failing line
    tree = ast.parse(source, filename)
    tree = ast.fix_missing_locations(_DLRewrite().visit(tree))
    return compile(tree, filename, "exec")

async def _dl_resolve(name, fixtures, cache, teardowns, chain=()):
    if name in cache:
        return cache[name]
    if name in chain:
        raise RuntimeError("fixtures depend on each other in a circle: " + " -> ".join(chain + (name,)))
    if name in fixtures:
        fn = fixtures[name]
        args = {p: await _dl_resolve(p, fixtures, cache, teardowns, chain + (name,)) for p in inspect.signature(fn).parameters}
        if inspect.isasyncgenfunction(fn):
            gen = fn(**args); value = await gen.__anext__(); teardowns.append(("async", gen))
        elif inspect.isgeneratorfunction(fn):
            gen = fn(**args); value = next(gen); teardowns.append(("sync", gen))
        elif inspect.iscoroutinefunction(fn):
            value = await fn(**args)
        else:
            value = fn(**args)
    else:
        raise LookupError("fixture '" + name + "' not found. Define it with @fixture, or use one of: " + ", ".join(sorted(fixtures)))
    cache[name] = value
    return value

async def _dl_teardown(teardowns):
    for kind, gen in reversed(teardowns):
        try:
            if kind == "async":
                await gen.__anext__()
            else:
                next(gen)
        except (StopIteration, StopAsyncIteration):
            pass

def _dl_where(exc, filename, with_source=True):
    for fs in reversed(traceback.extract_tb(exc.__traceback__)):
        if fs.filename == filename:
            return "line " + str(fs.lineno) + (": " + (fs.line or "").strip() if with_source else "")
    return ""

async def dl_run_tests(ns, builtin_fixtures, filename="test_app.py", per_test_timeout=10):
    """Run every test_ function in ns. Returns a JSON string: {tests: [{name, outcome, message, ms}], passed, failed, errors, seconds}."""
    fixtures = dict(builtin_fixtures)
    fixtures.update({k: v for k, v in ns.items() if callable(v) and getattr(v, "_dl_fixture", False)})  # a learner fixture may replace a built-in
    tests = [case for k, v in ns.items() if k.startswith("test_") and callable(v) and not getattr(v, "_dl_fixture", False) for case in _dl_expand(k, v)]
    out = []; t_all = time.perf_counter()
    for name, fn, params in tests:
        cache, teardowns = {}, []
        t0 = time.perf_counter(); outcome = "passed"; message = ""
        try:
            args = {p: params[p] if p in params else await _dl_resolve(p, fixtures, cache, teardowns) for p in inspect.signature(fn).parameters}
            if inspect.iscoroutinefunction(fn):
                await asyncio.wait_for(fn(**args), timeout=per_test_timeout)
            else:
                fn(**args)
        except AssertionError as e:
            outcome = "failed"; message = str(e) or "assert failed"
            w = _dl_where(e, filename, with_source=False)  # the message already repeats the assert text
            if w:
                message = w + "\\n" + message
        except asyncio.TimeoutError:
            outcome = "error"; message = "The test took longer than " + str(per_test_timeout) + " seconds."
        except Exception as e:
            outcome = "error"; message = type(e).__name__ + ": " + str(e)
            w = _dl_where(e, filename)
            if w:
                message = w + "\\n" + message
        finally:
            try:
                await _dl_teardown(teardowns)
            except Exception as e:
                if outcome == "passed":
                    outcome = "error"; message = "In fixture teardown: " + type(e).__name__ + ": " + str(e)
        out.append({"name": name, "outcome": outcome, "message": message, "ms": round((time.perf_counter() - t0) * 1000)})
    return json.dumps({"tests": out, "passed": sum(o["outcome"] == "passed" for o in out), "failed": sum(o["outcome"] == "failed" for o in out),
                       "errors": sum(o["outcome"] == "error" for o in out), "seconds": round(time.perf_counter() - t_all, 2)})
`;

/** The built-in fixtures: \`app\` (your app, with dependency overrides cleared after every test) and \`client\` (an httpx client talking to it). Needs httpx. */
export const PY_TEST_BUILTINS = `
def dl_builtins(app_obj):
    import httpx
    def app():
        yield app_obj
        app_obj.dependency_overrides.clear()
    async def client(app):
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as c:
            yield c
    return {"app": app, "client": client}
`;
