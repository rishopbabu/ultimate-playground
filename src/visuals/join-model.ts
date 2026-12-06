// A tiny model of customers JOIN orders (INNER or LEFT), with the filter in ON or in WHERE, optionally grouped. Checked against real SQLite in join-model.test.ts.
export const CUSTOMERS = [
  { id: 1, name: 'Ana', city: 'Lisbon' }, { id: 2, name: 'Ben', city: 'Oslo' }, { id: 3, name: 'Chloe', city: 'Lisbon' }, { id: 4, name: 'Dev', city: 'Pune' }, { id: 5, name: 'Eli', city: 'Oslo' },
];
export const ORDERS = [
  { id: 1, customer_id: 1, item: 'Lamp', amount: 40 }, { id: 2, customer_id: 1, item: 'Desk', amount: 120 }, { id: 3, customer_id: 2, item: 'Chair', amount: 85 },
  { id: 4, customer_id: 3, item: 'Lamp', amount: 40 }, { id: 5, customer_id: 3, item: 'Rug', amount: 60 }, { id: 6, customer_id: 3, item: 'Shelf', amount: 75 }, { id: 7, customer_id: 4, item: 'Desk', amount: 120 },
];
export type Order = (typeof ORDERS)[number];
export const JOINS = ['INNER', 'LEFT'] as const;
export const FILTERS = ['none', 'where', 'on'] as const; // where: WHERE o.amount > 50   on: ... ON ... AND o.amount > 50
export const MODES = ['rows', 'count_o', 'count_star'] as const;
export interface JQuery { join: (typeof JOINS)[number]; filter: (typeof FILTERS)[number]; mode: (typeof MODES)[number] }

export function toSql(q: JQuery): string {
  const select = q.mode === 'rows' ? 'c.name, o.item, o.amount' : q.mode === 'count_o' ? 'c.name, COUNT(o.id) AS n' : 'c.name, COUNT(*) AS n';
  return `SELECT ${select}\nFROM customers c\n${q.join} JOIN orders o ON o.customer_id = c.id${q.filter === 'on' ? ' AND o.amount > 50' : ''}` + (q.filter === 'where' ? '\nWHERE o.amount > 50' : '') + (q.mode === 'rows' ? '\nORDER BY c.id, o.id;' : '\nGROUP BY c.id\nORDER BY c.id;');
}

export interface JRow { cid: number; name: string; order: Order | null }
export function run(q: JQuery) {
  const joined: JRow[] = [];
  for (const c of CUSTOMERS) {
    const m = ORDERS.filter((o) => o.customer_id === c.id && (q.filter !== 'on' || o.amount > 50));
    if (m.length) m.forEach((o) => joined.push({ cid: c.id, name: c.name, order: o }));
    else if (q.join === 'LEFT') joined.push({ cid: c.id, name: c.name, order: null });
  }
  const kept = q.filter === 'where' ? joined.filter((r) => r.order !== null && r.order.amount > 50) : joined; // NULL > 50 is unknown, so unmatched rows are dropped
  if (q.mode === 'rows') return { joined, kept, rows: kept.map((r) => [r.name, r.order?.item ?? null, r.order?.amount ?? null]) };
  const groups = [...new Set(kept.map((r) => r.cid))].sort((a, b) => a - b);
  const rows = groups.map((id) => { const g = kept.filter((r) => r.cid === id); return [g[0].name, q.mode === 'count_o' ? g.filter((r) => r.order).length : g.length]; });
  return { joined, kept, rows };
}
