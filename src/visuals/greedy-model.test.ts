import { expect, test } from 'vitest';
import { ACTIVITIES, greedyCoins, maxActivities, optimalCoins, schedule } from './greedy-model';

test('greedy change is optimal for normal coins but not for every system', () => {
  expect(greedyCoins([1, 5, 10, 25], 63)).toHaveLength(6);
  expect(optimalCoins([1, 5, 10, 25], 63)).toHaveLength(6);
  expect(greedyCoins([1, 3, 4], 6)).toHaveLength(3); // 4 + 1 + 1
  expect(optimalCoins([1, 3, 4], 6)).toEqual([3, 3]);
  expect(greedyCoins([2, 5], 3)).toBeNull();
  expect(optimalCoins([2, 5], 3)).toBeNull();
});
test('earliest-finish scheduling is optimal; other rules can lose', () => {
  const best = maxActivities(ACTIVITIES);
  expect(schedule(ACTIVITIES, 'earliest-finish')).toHaveLength(best);
  expect(schedule(ACTIVITIES, 'earliest-start').length).toBeLessThan(best);
});
test('scheduled activities never overlap', () => {
  for (const r of ['earliest-finish', 'earliest-start', 'shortest'] as const) {
    const s = schedule(ACTIVITIES, r);
    s.forEach((a, i) => { if (i) expect(a.start).toBeGreaterThanOrEqual(s[i - 1].end); });
  }
});
