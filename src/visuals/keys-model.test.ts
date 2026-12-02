import { expect, test } from 'vitest';
import { simulate } from './keys-model';

test('with stable ids, state always follows its item', () => {
  for (const ops of [['removeFirst'], ['reverse'], ['addTop'], ['addTop', 'reverse', 'removeFirst'], ['moveLastUp']] as const) {
    expect(simulate([...ops], 'id').rows.every((r) => !r.mismatch)).toBe(true);
  }
});
test('with index keys, reversing the list leaves state behind in place', () => {
  const { rows } = simulate(['reverse'], 'index');
  expect(rows.map((r) => r.item)).toEqual(['C', 'B', 'A']);
  expect(rows.map((r) => r.owner)).toEqual(['A', 'B', 'C']); // the state stayed at each position
  expect(rows.filter((r) => r.mismatch)).toHaveLength(2);    // B is in the middle either way
});
test('with index keys, removing the first item shifts every item away from its state', () => {
  const { rows } = simulate(['removeFirst'], 'index');
  expect(rows.map((r) => r.item)).toEqual(['B', 'C']);
  expect(rows.map((r) => r.owner)).toEqual(['A', 'B']); // B now holds A's state and C holds B's
});
test('with id keys, removing an item removes exactly its state', () => {
  const { rows } = simulate(['removeFirst'], 'id');
  expect(rows).toEqual([{ item: 'B', owner: 'B', mismatch: false }, { item: 'C', owner: 'C', mismatch: false }]);
});
test('adding at the top: index keys give the new item the old first item\'s state', () => {
  const { rows } = simulate(['addTop'], 'index');
  expect(rows[0].item).toBe('D'); expect(rows[0].owner).toBe('A');
  expect(rows.at(-1)!.owner).toBe('C'); // the extra position gets fresh state created for the last item
});
