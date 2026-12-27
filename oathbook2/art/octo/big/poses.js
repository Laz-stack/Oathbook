// The moments of a big monster: one name for every picture, and what the body does in it.
// ph: step of the walk (0..1), br: breath (-1..1), hit: blow (0 wind up .. 1 lands), roar, hurt, down: how far it has fallen
const TAU = Math.PI * 2, F = {}, set = (k, L) => L.forEach((p, i) => F[k + i] = p);
set('i', [0, 1, 2, 3, 4, 5].map(i => ({ br: Math.sin(i / 6 * TAU), t: i / 6 })));
set('w', [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ ph: i / 8, t: i / 8 })));
set('a', [{ up: .45, t: .1 }, { up: .9, t: .2 }, { up: 1.1, t: .3 }, { up: .5, go: .55, t: .4 }, { go: 1, t: .5 }, { go: 1.12, t: .6 }, { go: .7, rec: 1, t: .7 }, { go: .3, rec: 1, t: .85 }]);
set('c', [{ roar: .35, t: .1 }, { roar: .8, t: .3 }, { roar: 1.1, t: .6 }]);
set('h', [{ hurt: 1, t: .2 }, { hurt: .55, t: .4 }]); set('d', [{ hurt: .3, duck: .5, t: .3 }, { hurt: .5, duck: 1, t: .6 }]); set('k', [{ duck: .6, t: 0 }, { duck: .9, t: .2 }]);
set('y', [{ hurt: .9, down: .15, t: .3 }, { hurt: .4, down: .4, t: .5 }, { down: .7, t: .6, shut: 1 }, { down: .92, t: .7, shut: 1 }, { down: 1, t: .7, shut: 1 }]);
set('e', [{ duck: .35, br: -.8, t: 0 }, { duck: .45, br: 0, t: .33 }, { duck: .4, br: .8, t: .66 }]); set('o', [{ hurt: .3, duck: .55, t: 0 }, { hurt: .36, duck: .55, t: .5 }]);
export const POSES = F;
export const LIST = 'i0 i0 i1 i1 i2 i2 i3 i3 i4 i4 i5 i5 w0 w1 w1 w2 w3 w3 w4 w5 w5 w6 w7 w7 w0 w1 w2 w3 w4 w5 w6 w7 w0 w1 w7 i0 i0 c0 c0 c1 c1 c2 c2 c2 c1 c0 c0 c1 c1 c2 c2 c2 c1 c0 c0 c1 c1 c2 c2 c2 c1 c0 a0 a1 a2 a3 a4 a5 a6 a7 a0 a1 a1 a2 a3 a4 a4 a5 a5 a6 a7 c0 c0 c1 c1 c2 c2 c2 c1 i0 h0 h0 h1 h1 h0 h0 h1 h1 d0 d1 d1 d0 i0 k0 k1 k1 k0 h0 y0 y1 y2 y3 y3 y4 y4 e0 e0 e1 e1 e2 e2 e1 e1 o0 o1 o0 o1 o0 o1 c0 c1 c1 c2 c2 c1 c1 c0'.split(' ');
// feet of a walker: [forward, up] for a leg that is `o` of a step behind
export const step = (p, o, far = 20, high = 12) => { if (p.ph === undefined) return [0, 0]; const a = (p.ph + o) % 1; return a < .5 ? [far * (1 - 4 * a), 0] : [far * (-1 + 4 * (a - .5)), -high * Math.sin((a - .5) * TAU)]; };
export const all = p => ({ br: 0, up: 0, go: 0, roar: 0, hurt: 0, duck: 0, down: 0, t: 0, ...p });
