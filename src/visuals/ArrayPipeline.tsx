import { VisualFrame, usePermalink } from './frame';

const ITEMS = [
  { name: 'Tea', price: 4, cat: 'drink' }, { name: 'Cake', price: 6, cat: 'food' }, { name: 'Coffee', price: 3, cat: 'drink' },
  { name: 'Soup', price: 8, cat: 'food' }, { name: 'Juice', price: 5, cat: 'drink' },
];
type Item = (typeof ITEMS)[number];
const FILTERS: Record<string, [string, (i: Item) => boolean]> = {
  none: ['(no filter)', () => true],
  drinks: ["i => i.cat === 'drink'", (i) => i.cat === 'drink'],
  cheap: ['i => i.price < 5', (i) => i.price < 5],
  food: ["i => i.cat === 'food'", (i) => i.cat === 'food'],
};
const MAPS: Record<string, [string, (i: Item) => unknown]> = {
  none: ['(no map)', (i) => i],
  price: ['i => i.price', (i) => i.price],
  name: ['i => i.name', (i) => i.name],
  vat: ['i => i.price * 1.2', (i) => +(i.price * 1.2).toFixed(2)],
};
const REDUCES: Record<string, [string, (xs: unknown[]) => unknown]> = {
  none: ['(no reduce)', (xs) => xs],
  sum: ['(sum, x) => sum + x, 0', (xs) => xs.reduce((a: number, x) => a + (typeof x === 'number' ? x : 0), 0)],
  count: ['(n) => n + 1, 0', (xs) => xs.length],
  join: ["(s, x) => s + x + ' ', ''", (xs) => xs.map((x) => (typeof x === 'object' ? (x as Item).name : x)).join(' ')],
};
const show = (x: unknown) => (typeof x === 'object' && x !== null ? (x as Item).name + ' £' + (x as Item).price : JSON.stringify(x));

export default function ArrayPipeline() {
  const [s, set, reset] = usePermalink('pipeline', { f: 'drinks', m: 'price', r: 'sum' });
  const filtered = ITEMS.filter(FILTERS[s.f][1]);
  const mapped = filtered.map(MAPS[s.m][1]);
  const result = REDUCES[s.r][1](mapped);
  const chain = `items${s.f !== 'none' ? `\n  .filter(${FILTERS[s.f][0]})` : ''}${s.m !== 'none' ? `\n  .map(${MAPS[s.m][0]})` : ''}${s.r !== 'none' ? `\n  .reduce(${REDUCES[s.r][0]})` : ''}`;
  const row = (label: string, xs: unknown[], keep?: (x: unknown) => boolean) => (
    <div>
      <p className="m-0 text-xs font-bold text-muted">{label}</p>
      <div className="mt-1 flex min-h-8 flex-wrap gap-1">{xs.length ? xs.map((x, i) => (
        <span key={i} className={`rounded-sm px-2 py-0.5 font-mono text-xs ${keep && !keep(x) ? 'bg-canvas text-muted line-through' : 'bg-brand text-on-brand'}`}>{show(x)}</span>
      )) : <span className="text-xs text-muted">[] (empty)</span>}</div>
    </div>
  );
  const pick = (key: 'f' | 'm' | 'r', label: string, opts: Record<string, [string, unknown]>) => (
    <label className="block">{label}
      <select value={s[key]} onChange={(e) => set({ ...s, [key]: e.target.value })} className="block w-full rounded-sm border border-line-strong bg-surface font-mono text-xs">
        {Object.entries(opts).map(([k, [code]]) => <option key={k} value={k}>{code}</option>)}
      </select>
    </label>
  );
  return (
    <VisualFrame title="map · filter · reduce pipeline" onReset={reset}
      caption={`filter keeps ${filtered.length} of ${ITEMS.length} items, map turns each into ${s.m === 'none' ? 'itself' : 'a new value'}, reduce ${s.r === 'none' ? 'is skipped' : `folds them into one result: ${JSON.stringify(result)}`}. The original array is never changed.`}>
      <div className="grid gap-4 md:grid-cols-[1fr_16rem]">
        <div className="space-y-3">
          {row('items', ITEMS, (x) => FILTERS[s.f][1](x as Item))}
          {row('after .filter', filtered)}
          {row('after .map', mapped)}
          <div><p className="m-0 text-xs font-bold text-muted">after .reduce</p><p className="m-0 mt-1 font-mono text-lg font-bold">{Array.isArray(result) ? '(no reduce: still an array)' : JSON.stringify(result)}</p></div>
        </div>
        <div className="space-y-2 text-sm">
          {pick('f', 'filter', FILTERS)}{pick('m', 'map', MAPS)}{pick('r', 'reduce', REDUCES)}
          <pre className="m-0 rounded-md border border-line bg-surface p-2 text-xs">{chain}</pre>
        </div>
      </div>
    </VisualFrame>
  );
}
