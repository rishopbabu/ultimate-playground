// 8-bit bitwise operations with a plain-English explanation of each result.
export type Op = 'and' | 'or' | 'xor' | 'not' | 'shl' | 'shr';
export const WIDTH = 8;
const MASK = (1 << WIDTH) - 1;
export const bits = (n: number) => (n & MASK).toString(2).padStart(WIDTH, '0').split('').map(Number);
export const popcount = (n: number) => bits(n).reduce((a, b) => a + b, 0);
export const isPowerOfTwo = (n: number) => n > 0 && (n & (n - 1)) === 0;

export function apply(op: Op, a: number, b: number): { result: number; why: string } {
  switch (op) {
    case 'and': return { result: a & b & MASK, why: 'AND keeps a 1 only where both numbers have a 1.' };
    case 'or': return { result: (a | b) & MASK, why: 'OR keeps a 1 where either number has a 1.' };
    case 'xor': return { result: (a ^ b) & MASK, why: 'XOR keeps a 1 where the numbers differ. Same bits cancel to 0.' };
    case 'not': return { result: ~a & MASK, why: 'NOT flips every bit of a.' };
    case 'shl': return { result: (a << (b % WIDTH)) & MASK, why: `Shift left by ${b % WIDTH}: every bit moves up, which doubles the value each step (bits pushed past the top are lost).` };
    case 'shr': return { result: a >> (b % WIDTH), why: `Shift right by ${b % WIDTH}: every bit moves down, which halves the value each step (rounded down).` };
  }
}
/** a & (a - 1) clears the lowest set bit; repeating it counts the set bits. */
export function clearLowest(a: number) { return a & (a - 1) & MASK; }
