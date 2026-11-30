import { expect, test } from 'vitest';
import { apply, empty } from './storage-sim';

test('lifetimes', () => {
  const full = { memory: 'x', session: 'x', local: 'x', cookie: 'x', cookie1d: 'x' };
  expect(apply(full, 'reload')).toEqual({ ...full, memory: null });
  expect(apply(full, 'newTab')).toEqual({ ...full, memory: null, session: null });
  expect(apply(full, 'restart')).toEqual({ memory: null, session: null, local: 'x', cookie: null, cookie1d: 'x' });
  expect(apply(full, 'wait2d').cookie1d).toBeNull();
  expect(apply(empty(), 'reload')).toEqual(empty());
});
