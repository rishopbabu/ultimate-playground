// DOM event dispatch: capture (window → parent), target, bubble (parent → window).
export const LEVELS = ['window', 'document', 'ul#list', 'li', 'button.delete'] as const;
export type Level = (typeof LEVELS)[number];
export interface Listeners { capture: Level[]; bubble: Level[]; stopAt: Level | 'none' }
export interface Hop { level: Level; phase: 'capture' | 'target' | 'bubble'; fires: string[]; stopped: boolean }

export function dispatch(targetIndex: number, l: Listeners): Hop[] {
  const hops: Hop[] = [];
  const path: [Level, Hop['phase']][] = [
    ...LEVELS.slice(0, targetIndex).map((lv) => [lv, 'capture'] as [Level, Hop['phase']]),
    [LEVELS[targetIndex], 'target'],
    ...LEVELS.slice(0, targetIndex).reverse().map((lv) => [lv, 'bubble'] as [Level, Hop['phase']]),
  ];
  for (const [level, phase] of path) {
    const fires: string[] = [];
    // At the target, listeners of both kinds run (capture ones first).
    if ((phase === 'capture' || phase === 'target') && l.capture.includes(level)) fires.push(`${level} (capture)`);
    if ((phase === 'bubble' || phase === 'target') && l.bubble.includes(level)) fires.push(`${level} (bubble)`);
    const stopped = fires.length > 0 && l.stopAt === level;
    hops.push({ level, phase, fires, stopped });
    if (stopped) break;
  }
  return hops;
}
