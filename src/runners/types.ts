// PLAN §2.2 runner contract. Same tests + same UI for every language.
export type CompareMode = 'exact' | 'unordered' | 'unordered-deep';
export interface TestCase { input: Record<string, unknown>; expected: unknown }
export interface TestResult { pass: boolean; input: Record<string, unknown>; expected: unknown; actual?: unknown; error?: string; ms: number }
export interface RunInput { code: string; entry: string; params: string[]; tests: TestCase[]; compareMode?: CompareMode; timeoutMs?: number; paramTypes?: string[]; returnType?: string }
export interface RunResult { ok: boolean; logs: string[]; results: TestResult[]; error?: string }
export interface Runner { id: string; languages: string[]; run(input: RunInput, onStatus?: (s: string) => void): Promise<RunResult>; available(): Promise<boolean> }
