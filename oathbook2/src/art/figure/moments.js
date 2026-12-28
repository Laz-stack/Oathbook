// The moments of people: the ones every monster has (../big_moments.js) and more for running, magic and shooting.
// act: the arms follow a table of their own (acts in person.js); ln: lean, fw: step forward, say: how far the mouth is open
import { POSES } from '../big_moments.js';
const F = { ...POSES }, set = (k, L) => L.forEach((p, i) => F[k + i] = p);
set('r', [0, 1, 2, 3, 4, 5].map(i => ({ ph: i / 6, t: i / 6, run: 1 })));
set('x', [{ act: 'x0', ln: -5, fw: -3, t: .2 }, { act: 'x1', ln: 9, fw: 6, say: .7, t: .4 }, { act: 'x2', ln: 7, fw: 5, say: .4, t: .6 }]);
set('u', [{ act: 'u0', duck: .15, t: .1 }, { act: 'u1', ln: -4, say: .5, t: .35 }, { act: 'u2', ln: -5, say: .7, t: .6 }]);
set('p', [{ act: 'p0', duck: .1, shut: 1, t: .1 }, { act: 'p1', ln: 5, duck: .2, shut: 1, t: .3 }, { act: 'p2', ln: -4, say: .5, t: .6 }]);
set('s', [{ act: 's0', ln: -7, say: .3, t: .2 }, { act: 's1', ln: 16, duck: .75, fw: 5, say: .8, t: .5 }, { act: 's2', ln: 10, duck: .5, fw: 3, t: .7 }]);
set('b', [{ act: 'b0', t: .1 }, { act: 'b1', ln: -3, t: .3 }, { act: 'b2', ln: -2, t: .4 }, { act: 'b3', t: .6 }]);
// faces only (fine, hurt, badly hurt, out cold, after a victory). Not in MOMENTS: monsters have no pictures of them
export const FACES = Object.fromEntries([{}, { mood: 1 }, { mood: 2 }, { mood: 3, shut: 1 }, { mood: 4 }].map((m, i) => ['m' + i, { ...POSES.i0, ...m }]));
export const MOMENTS = F;
// which picture is shown when, in the order of PARTS in rich/poses.js
export const PLAN = 'i0 i0 i1 i1 i2 i2 i3 i3 i4 i4 i5 i5 w0 w1 w1 w2 w3 w3 w4 w5 w5 w6 w7 w7 r0 r1 r2 r2 r3 r4 r5 r5 w0 w1 w7 i0 i0 x0 x0 x0 x0 x1 x1 x1 x2 x2 u0 u0 u1 u1 u2 u2 u1 i0 p0 p0 p1 p1 p1 p2 p2 i0 u0 s0 s0 s1 s1 s1 s2 i0 a0 a1 a1 a2 a3 a4 a4 a5 a5 a6 a7 b0 b0 b1 b1 b1 b2 b2 b3 i0 h0 h0 h1 h1 h0 h0 h1 h1 d0 d1 d1 d0 i0 k0 k1 k1 k0 h0 y0 y1 y2 y3 y3 y4 y4 e0 e0 e1 e1 e2 e2 e1 e1 o0 o1 o0 o1 o0 o1 c0 c1 c1 c2 c2 c1 c1 c0'.split(' ');
