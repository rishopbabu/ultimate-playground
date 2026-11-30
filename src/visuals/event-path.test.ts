// @vitest-environment happy-dom
import { expect, test } from 'vitest';
import { LEVELS, dispatch, type Listeners } from './event-path';

// Compare our model with a real DOM dispatch.
function real(targetIndex: number, l: Listeners) {
  document.body.innerHTML = '<ul id="list"><li><button class="delete">x</button></li></ul>';
  const nodes: Record<string, EventTarget> = { window, document, 'ul#list': document.querySelector('ul')!, li: document.querySelector('li')!, 'button.delete': document.querySelector('button')! };
  const out: string[] = [];
  for (const lv of LEVELS) {
    for (const capture of [true, false]) {
      if (!(capture ? l.capture : l.bubble).includes(lv)) continue;
      nodes[lv].addEventListener('click', (e) => { out.push(`${lv} (${capture ? 'capture' : 'bubble'})`); if (l.stopAt === lv) e.stopPropagation(); }, { capture });
    }
  }
  nodes[LEVELS[targetIndex]].dispatchEvent(new Event('click', { bubbles: true }));
  return out;
}
const model = (t: number, l: Listeners) => dispatch(t, l).flatMap((h) => h.fires);

test.each<[string, number, Listeners]>([
  ['bubble only', 4, { capture: [], bubble: ['ul#list', 'li', 'button.delete'], stopAt: 'none' }],
  ['capture + bubble', 4, { capture: ['document', 'ul#list'], bubble: ['ul#list', 'window'], stopAt: 'none' }],
  ['stop at li', 4, { capture: [], bubble: ['button.delete', 'li', 'ul#list'], stopAt: 'li' }],
  ['stop during capture', 4, { capture: ['ul#list'], bubble: ['li', 'button.delete'], stopAt: 'ul#list' }],
  ['target li', 3, { capture: ['window'], bubble: ['li', 'document'], stopAt: 'none' }],
])('%s', (_, t, l) => expect(model(t, l)).toEqual(real(t, l)));
