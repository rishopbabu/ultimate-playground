import { expect, test } from 'vitest';
import { IDS, rendered } from './react-render-model';

test('state in Counter re-renders only Counter and its subtree', () => {
  expect(rendered('Counter', false).sort()).toEqual(['Button', 'Counter', 'Display']);
});
test('memo skips children whose props did not change', () => {
  expect(rendered('Counter', true).sort()).toEqual(['Counter', 'Display']);
});
test('state lifted to App re-renders everything without memo', () => {
  expect(rendered('App', false).sort()).toEqual([...IDS].sort());
});
test('state in App with memo still has to re-render the path to the component that uses it', () => {
  expect(rendered('App', true).sort()).toEqual(['App', 'Counter', 'Display']);
});
test('a leaf that owns state re-renders alone, and memo never removes the owner', () => {
  expect(rendered('Button', false)).toEqual(['Button']);
  for (const id of IDS) expect(rendered(id, true)).toContain(id);
});
