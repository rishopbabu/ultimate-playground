// How @pytest.mark.parametrize turns one test function into many named cases. The ids come from pytest's naming rules;
// param-model.test.ts checks them against the ids printed by real pytest 9.0.2 (src/runners/pytest-ids-fixtures.json).
export type Kind = 'int' | 'float' | 'bool' | 'none' | 'str' | 'bytes' | 'class' | 'func' | 'list' | 'dict' | 'tuple';
export interface Val { py: string; kind: Kind; text: string } // text: what str(value) is for simple values, the name for classes and functions
export interface Scenario { id: string; label: string; decorators: string[]; test: string; params: { names: string[]; cases: Val[][]; explicitIds?: (string | null)[]; idFunc?: boolean }[] }

const v = (py: string, kind: Kind, text = py): Val => ({ py, kind, text });

export const SCENARIOS: Scenario[] = [
  { id: 'single', label: 'One argument, many kinds of values', decorators: ['@pytest.mark.parametrize("x", [1, "two", None, 2.5, True, [1], {"k": 1}, b"by", "", "has space", "ünï", Foo, fn1, (1, 2), -3, 1e3])'], test: 'def test_single(x):',
    params: [{ names: ['x'], cases: [v('1', 'int'), v('"two"', 'str', 'two'), v('None', 'none'), v('2.5', 'float'), v('True', 'bool'), v('[1]', 'list'), v('{"k": 1}', 'dict'), v('b"by"', 'bytes', 'by'), v('""', 'str', ''), v('"has space"', 'str', 'has space'), v('"ünï"', 'str', 'ünï'), v('Foo', 'class', 'Foo'), v('fn1', 'func', 'fn1'), v('(1, 2)', 'tuple'), v('-3', 'int'), v('1e3', 'float', '1000.0')].map((c) => [c]) }] },
  { id: 'multi', label: 'Two arguments per case', decorators: ['@pytest.mark.parametrize("a, b", [(1, 2), ("x", None), ([1], 5)])'], test: 'def test_multi(a, b):',
    params: [{ names: ['a', 'b'], cases: [[v('1', 'int'), v('2', 'int')], [v('"x"', 'str', 'x'), v('None', 'none')], [v('[1]', 'list'), v('5', 'int')]] }] },
  { id: 'stacked', label: 'Two decorators: every combination', decorators: ['@pytest.mark.parametrize("x", [1, 2])', '@pytest.mark.parametrize("y", ["a", "b"])'], test: 'def test_stacked(x, y):',
    params: [{ names: ['y'], cases: [[v('"a"', 'str', 'a')], [v('"b"', 'str', 'b')]] }, { names: ['x'], cases: [[v('1', 'int')], [v('2', 'int')]] }] },
  { id: 'ids', label: 'Your own names with ids=', decorators: ['@pytest.mark.parametrize("v", [1, 2, 3], ids=["one", "two", "three"])'], test: 'def test_ids(v):',
    params: [{ names: ['v'], cases: [[v('1', 'int')], [v('2', 'int')], [v('3', 'int')]], explicitIds: ['one', 'two', 'three'] }] },
  { id: 'param', label: 'One case with a special name', decorators: ['@pytest.mark.parametrize("v", [1, 2, pytest.param(3, id="special")])'], test: 'def test_param(v):',
    params: [{ names: ['v'], cases: [[v('1', 'int')], [v('2', 'int')], [v('3', 'int')]], explicitIds: [null, null, 'special'] }] },
  { id: 'idfunc', label: 'Names from a function', decorators: ['@pytest.mark.parametrize("v", [1, 2], ids=lambda v: "n" + str(v))'], test: 'def test_idfunc(v):',
    params: [{ names: ['v'], cases: [[v('1', 'int')], [v('2', 'int')]], idFunc: true }] },
];

const ESC: Record<string, string> = { '\\': '\\\\', '\n': '\\n', '\r': '\\r', '\t': '\\t' };
/** Python's unicode_escape for text: backslash, control characters and everything outside printable ASCII are written as escapes. */
export function asciiEscape(s: string): string {
  let out = '';
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    if (ESC[ch]) out += ESC[ch];
    else if (c >= 0x20 && c < 0x7f) out += ch;
    else if (c <= 0xff) out += '\\x' + c.toString(16).padStart(2, '0');
    else if (c <= 0xffff) out += '\\u' + c.toString(16).padStart(4, '0');
    else out += '\\U' + c.toString(16).padStart(8, '0');
  }
  return out;
}

export function ruleFor(val: Val): string {
  switch (val.kind) {
    case 'int': case 'float': case 'bool': case 'none': return 'a number, True/False or None: its text is used';
    case 'str': return val.text === '' ? 'an empty string: the name is empty too' : /[^\x20-\x7e]/.test(val.text) ? 'a string: used as is, but non-ASCII characters are escaped' : 'a string: used as is';
    case 'bytes': return 'bytes: shown as ASCII text';
    case 'class': case 'func': return 'a class or function: its name is used';
    default: return 'a list, dict or tuple: pytest cannot name it, so it uses the argument name plus the case number';
  }
}
export function idFor(val: Val, argName: string, caseIndex: number): string {
  switch (val.kind) {
    case 'int': case 'float': case 'bool': case 'none': case 'class': case 'func': case 'bytes': return val.text;
    case 'str': return asciiEscape(val.text);
    default: return argName + caseIndex;
  }
}

/** The names of the generated tests, in order: pytest's rules, including the product of stacked decorators. */
export function expand(s: Scenario): { id: string; why: string[] }[] {
  const groups = s.params.map((p) => p.cases.map((row, i) => {
    const forced = p.explicitIds?.[i] ?? null;
    if (forced !== null) return { label: forced, why: ['you gave this case the name "' + forced + '"'] };
    if (p.idFunc) return { label: row.map((x) => 'n' + x.text).join('-'), why: ['the ids function built the name from the value'] };
    return { label: row.map((x, k) => idFor(x, p.names[k], i)).join('-'), why: row.map((x) => ruleFor(x)) };
  }));
  let combos: { label: string; why: string[] }[] = [{ label: '', why: [] }];
  for (const g of groups) combos = combos.flatMap((c) => g.map((x) => ({ label: c.label ? c.label + '-' + x.label : x.label, why: [...c.why, ...x.why] })));
  const fn = s.test.replace('def ', '').replace(/\(.*$/, '');
  return combos.map((c) => ({ id: fn + '[' + c.label + ']', why: c.why }));
}
