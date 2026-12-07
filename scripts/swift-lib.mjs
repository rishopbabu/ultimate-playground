// Shared logic for recording and verifying the Swift snippets (ADR-0005). Pure helpers are exported for tests.
import { execFile } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';

export const SNIPPET_DIR = 'src/swift';
export const SILENT_TRAP = 'The program stopped immediately (it "trapped") and printed no message.';

/** Options live in an optional sidecar file <name>.expect (words: compile-error | trap | allow-warnings), so the snippet is exactly the code the reader sees. */
export function parseOptions(text = '') {
  const words = text.split(/\s+/).filter(Boolean);
  const expect = words.includes('compile-error') ? 'compile-error' : words.includes('trap') ? 'trap' : 'output';
  return { expect, allowWarnings: words.includes('allow-warnings') };
}

/** Compiler messages mention the temporary file: show a plain file name, and drop the blank trailing lines of the code listing. */
export function normalizeDiagnostics(stderr, tmpDir) {
  return stderr
    .split(tmpDir + '/').join('')
    .replace(/\n\s*\n+/g, '\n')
    .trimEnd()
    .replace(/(\n\s*\d+ \|[ \t]*)+(?=\nmain\.swift:|$)/g, '');
}

export function trapMessage(stderr) {
  const m = stderr.match(/Fatal error: ([^\n]*)/);
  return m ? m[1].trim() : null;
}

const run = (cmd, args, opts) => new Promise((resolve) => execFile(cmd, args, { timeout: 120000, maxBuffer: 4_000_000, ...opts }, (err, stdout, stderr) => resolve({ code: err ? (typeof err.code === 'number' ? err.code : 1) : 0, signal: err?.signal ?? null, stdout, stderr, timedOut: !!err?.killed && !err?.signal })));

export async function swiftVersion() {
  const r = await run('swiftc', ['--version']);
  const m = r.stdout.match(/Swift version (\d+\.\d+(?:\.\d+)?)/);
  return r.code === 0 && m ? m[1] : null;
}

/** Compile and run one snippet. Returns { ok, out, problem }. `out` is what gets recorded; `problem` explains a failure. */
export async function runSnippet(file) {
  const text = readFileSync(file, 'utf8');
  const sn = parseOptions(existsSync(expectFile(file)) ? readFileSync(expectFile(file), 'utf8') : '');
  const dir = mkdtempSync(join(tmpdir(), 'swiftsnip-'));
  try {
    writeFileSync(join(dir, 'main.swift'), text);
    const c = await run('swiftc', ['main.swift', '-o', 'prog'], { cwd: dir });
    if (sn.expect === 'compile-error') {
      if (c.code === 0) return { ok: false, problem: 'expected a compile error but it compiled' };
      return { ok: true, out: normalizeDiagnostics(c.stderr, dir) };
    }
    if (c.code !== 0) return { ok: false, problem: 'does not compile:\n' + normalizeDiagnostics(c.stderr, dir) };
    if (!sn.allowWarnings && /warning:/.test(c.stderr)) return { ok: false, problem: 'compiles with warnings:\n' + normalizeDiagnostics(c.stderr, dir) };
    const r = await run('./prog', [], { cwd: dir, timeout: 10000 });
    if (sn.expect === 'trap') {
      const msg = trapMessage(r.stderr);
      if (r.code !== 0 && msg) return { ok: true, out: 'Fatal error: ' + msg };
      // Some traps (such as integer overflow) end the program with a bare signal and no text: exit code 133 (SIGTRAP) or 132 (SIGILL).
      if (r.code === 133 || r.code === 132 || r.signal === 'SIGTRAP' || r.signal === 'SIGILL') return { ok: true, out: SILENT_TRAP };
      return { ok: false, problem: 'expected a runtime trap but the program exited with code ' + r.code };
    }
    if (r.code !== 0) return { ok: false, problem: `exited with code ${r.code}:\n${r.stderr.trim()}` };
    return { ok: true, out: r.stdout.replace(/\s+$/, '') };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

export function listSnippets(dir = SNIPPET_DIR) {
  const out = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.swift')) out.push(p); } };
  if (existsSync(dir)) walk(dir);
  return out.sort();
}
export const idOf = (file) => relative(SNIPPET_DIR, file).replace(/\.swift$/, '');
export const outFile = (file) => file.replace(/\.swift$/, '.out');
export const expectFile = (file) => file.replace(/\.swift$/, '.expect');
export const hashOf = (text, version) => createHash('sha256').update(version + '\n' + text).digest('hex');

/** Run `fn` over items with at most `n` at a time. */
export async function pool(items, n, fn) {
  const results = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; results[k] = await fn(items[k]); } }));
  return results;
}
