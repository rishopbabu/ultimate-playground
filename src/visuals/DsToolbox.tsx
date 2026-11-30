import { VisualFrame, usePermalink } from './frame';

// "I need to… → use this" for Python and JavaScript, with average-case costs.
const TASKS = [
  { need: 'Ordered list, read by position', py: ['list', 'xs = [3, 1, 4]\nxs[1]'], js: ['Array', 'const xs = [3, 1, 4];\nxs[1];'], cost: 'read O(1) · append O(1)* · insert front O(n)' },
  { need: 'Look up a value by key', py: ['dict', "ages = {'ana': 30}\nages['ana']"], js: ['Map', "const ages = new Map([['ana', 30]]);\nages.get('ana');"], cost: 'get / set / delete O(1) avg' },
  { need: 'Have I seen this before?', py: ['set', 'seen = set()\nif x in seen: ...\nseen.add(x)'], js: ['Set', 'const seen = new Set();\nif (seen.has(x)) { … }\nseen.add(x);'], cost: 'add / has / delete O(1) avg' },
  { need: 'Queue: first in, first out', py: ['collections.deque', 'from collections import deque\nq = deque([1, 2])\nq.append(3); q.popleft()'], js: ['Array + head index (or a small Queue class)', 'const q = [1, 2]; let head = 0;\nq.push(3); const x = q[head++];'], cost: 'push / pop both ends O(1) (JS shift() is O(n)!)' },
  { need: 'Stack: last in, first out', py: ['list', 'st = []\nst.append(1); st.pop()'], js: ['Array', 'const st = [];\nst.push(1); st.pop();'], cost: 'push / pop O(1)' },
  { need: 'Always get the smallest next', py: ['heapq', 'import heapq\nh = []\nheapq.heappush(h, 5)\nheapq.heappop(h)'], js: ['hand-rolled binary heap', '// no built-in: write a MinHeap class\n// (push/pop with sift up/down)'], cost: 'push / pop O(log n) · peek O(1)' },
  { need: 'Count occurrences', py: ['collections.Counter', "from collections import Counter\nCounter('banana')['a']  # 3"], js: ['Map', "const c = new Map();\nfor (const ch of 'banana') c.set(ch, (c.get(ch) ?? 0) + 1);"], cost: 'O(n) to build · O(1) lookup' },
  { need: 'Group items by a key', py: ['collections.defaultdict(list)', 'from collections import defaultdict\ng = defaultdict(list)\ng[key].append(item)'], js: ['Map of arrays (or Object.groupBy)', 'const g = Map.groupBy(items, i => i.cat);'], cost: 'O(n)' },
];

export default function DsToolbox() {
  const [s, set, reset] = usePermalink('toolbox', { task: 1, lang: 'py' as 'py' | 'js' });
  const t = TASKS[s.task];
  const [name, code] = t[s.lang];
  return (
    <VisualFrame title="Data-structure toolbox" onReset={reset}
      caption={`To "${t.need.toLowerCase()}" in ${s.lang === 'py' ? 'Python' : 'JavaScript'}, reach for ${name}. Cost: ${t.cost}.`}>
      <div className="grid gap-4 md:grid-cols-[16rem_1fr]">
        <div role="radiogroup" aria-label="What do you need?" className="space-y-1">
          {TASKS.map((x, k) => (
            <button key={k} type="button" role="radio" aria-checked={k === s.task} onClick={() => set({ ...s, task: k })}
              className={`block w-full rounded-sm border px-2 py-1 text-left text-sm ${k === s.task ? 'border-brand bg-surface font-bold' : 'border-line'}`}>{x.need}</button>
          ))}
        </div>
        <div className="space-y-2">
          <div className="flex gap-1">{(['py', 'js'] as const).map((l) => (
            <button key={l} type="button" onClick={() => set({ ...s, lang: l })} className={`rounded-sm border px-3 py-1 text-sm ${s.lang === l ? 'border-brand font-bold' : 'border-line-strong'}`}>{l === 'py' ? 'Python' : 'JavaScript'}</button>
          ))}</div>
          <p className="m-0 text-lg font-bold">{name}</p>
          <pre className="m-0 rounded-md border border-line bg-surface p-3 text-sm">{code}</pre>
          <p className="m-0 rounded-md bg-canvas p-2 font-mono text-sm">{t.cost}</p>
          <p className="m-0 text-xs text-muted">* amortised: usually O(1), occasionally a resize copies everything.</p>
        </div>
      </div>
    </VisualFrame>
  );
}
