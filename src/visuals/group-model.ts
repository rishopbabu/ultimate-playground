// A tiny model of SELECT key, AGG FROM sales [GROUP BY key] [HAVING ...] ORDER BY key, checked against real SQLite in group-model.test.ts.
export interface Sale { id: number; region: string; product: string; units: number; unit_price: number; discount: number | null }
export const SALES: Sale[] = [
  { id: 1, region: 'North', product: 'Widget', units: 10, unit_price: 2.5, discount: null },
  { id: 2, region: 'North', product: 'Gadget', units: 4, unit_price: 12, discount: 0.1 },
  { id: 3, region: 'North', product: 'Widget', units: 6, unit_price: 2.5, discount: null },
  { id: 4, region: 'South', product: 'Widget', units: 20, unit_price: 2.4, discount: 0.05 },
  { id: 5, region: 'South', product: 'Gizmo', units: 3, unit_price: 30, discount: null },
  { id: 6, region: 'South', product: 'Gadget', units: 7, unit_price: 11.5, discount: null },
  { id: 7, region: 'East', product: 'Gizmo', units: 2, unit_price: 29, discount: 0.2 },
  { id: 8, region: 'East', product: 'Widget', units: 15, unit_price: 2.5, discount: null },
  { id: 9, region: 'East', product: 'Gadget', units: 5, unit_price: 12, discount: null },
  { id: 10, region: 'East', product: 'Gizmo', units: 1, unit_price: 31, discount: 0.1 },
  { id: 11, region: 'West', product: 'Widget', units: 8, unit_price: 2.6, discount: null },
  { id: 12, region: 'West', product: 'Gadget', units: 2, unit_price: 12.5, discount: 0.15 },
];
export const KEYS = ['none', 'region', 'product'] as const;
export type Key = (typeof KEYS)[number];

type Agg = { id: string; sql: string; f: (rows: Sale[]) => number | null };
const nums = (xs: (number | null)[]) => xs.filter((x): x is number => x !== null);
export const AGGS: Agg[] = [
  { id: 'count', sql: 'COUNT(*)', f: (r) => r.length },
  { id: 'count_disc', sql: 'COUNT(discount)', f: (r) => nums(r.map((x) => x.discount)).length },
  { id: 'sum_units', sql: 'SUM(units)', f: (r) => r.reduce((a, x) => a + x.units, 0) },
  { id: 'avg_price', sql: 'AVG(unit_price)', f: (r) => r.reduce((a, x) => a + x.unit_price, 0) / r.length },
  { id: 'avg_disc', sql: 'AVG(discount)', f: (r) => { const n = nums(r.map((x) => x.discount)); return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null; } },
  { id: 'max_units', sql: 'MAX(units)', f: (r) => Math.max(...r.map((x) => x.units)) },
  { id: 'revenue', sql: 'SUM(units * unit_price)', f: (r) => r.reduce((a, x) => a + x.units * x.unit_price, 0) },
];
export const HAVINGS = [
  { id: 'none', sql: '', ok: (_: Sale[]) => true },
  { id: 'count3', sql: 'COUNT(*) >= 3', ok: (r: Sale[]) => r.length >= 3 },
  { id: 'units20', sql: 'SUM(units) > 20', ok: (r: Sale[]) => r.reduce((a, x) => a + x.units, 0) > 20 },
];
export interface GQuery { key: Key; agg: string; having: string }

export function toSql(q: GQuery): string {
  const a = AGGS.find((x) => x.id === q.agg)!; const h = HAVINGS.find((x) => x.id === q.having)!;
  return `SELECT ${q.key === 'none' ? '' : q.key + ', '}${a.sql} AS value\nFROM sales` + (q.key === 'none' ? '' : `\nGROUP BY ${q.key}`) + (q.key !== 'none' && h.sql ? `\nHAVING ${h.sql}` : '') + (q.key === 'none' ? '' : `\nORDER BY ${q.key}`) + ';';
}

export function run(q: GQuery) {
  const a = AGGS.find((x) => x.id === q.agg)!; const h = HAVINGS.find((x) => x.id === q.having)!;
  if (q.key === 'none') return { groups: [{ key: null as string | null, rows: SALES, value: a.f(SALES) }], dropped: [] as string[] };
  const keys = [...new Set(SALES.map((s) => s[q.key as 'region' | 'product']))].sort();
  const all = keys.map((k) => { const rows = SALES.filter((s) => s[q.key as 'region' | 'product'] === k); return { key: k as string | null, rows, value: a.f(rows) }; });
  return { groups: all.filter((g) => h.ok(g.rows)), dropped: all.filter((g) => !h.ok(g.rows)).map((g) => g.key as string) };
}
