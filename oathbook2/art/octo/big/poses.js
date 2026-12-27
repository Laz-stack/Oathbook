export * from '../../../src/art/big_moments.js';
const TAU = Math.PI * 2;
// feet of a walker: [forward, up] for a leg that is `o` of a step behind
export const step = (p, o, far = 20, high = 12) => { if (p.ph === undefined) return [0, 0]; const a = (p.ph + o) % 1; return a < .5 ? [far * (1 - 4 * a), 0] : [far * (-1 + 4 * (a - .5)), -high * Math.sin((a - .5) * TAU)]; };
export const all = p => ({ br: 0, up: 0, go: 0, roar: 0, hurt: 0, duck: 0, down: 0, t: 0, ...p });
