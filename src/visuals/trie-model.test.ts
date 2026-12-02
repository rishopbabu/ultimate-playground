import { expect, test } from 'vitest';
import { build, countNodes, lookup, withPrefix } from './trie-model';

const words = ['car', 'card', 'care', 'cat', 'dog'];
test('shared prefixes share nodes', () => {
  const t = build(words);
  expect(countNodes(t)).toBe(9); // c a r d e t + d o g
  expect(words.join('').length).toBe(17);
});
test('lookup tells words from prefixes', () => {
  const t = build(words);
  expect(lookup(t, 'car')).toMatchObject({ isWord: true, isPrefix: true, matched: 3 });
  expect(lookup(t, 'ca')).toMatchObject({ isWord: false, isPrefix: true });
  expect(lookup(t, 'cow')).toMatchObject({ isPrefix: false, matched: 1, path: 'c' });
  expect(lookup(t, '')).toMatchObject({ isWord: false, isPrefix: true });
});
test('withPrefix lists completions alphabetically', () => {
  const t = build(words);
  expect(withPrefix(t, 'car')).toEqual(['car', 'card', 'care']);
  expect(withPrefix(t, 'x')).toEqual([]);
});
