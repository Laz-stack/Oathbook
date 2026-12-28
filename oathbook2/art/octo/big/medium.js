// Medium creatures in the look of the big monsters: more pixels than the heroes have, rough skins, dark shadows
import { brute } from './brute.js';
import { dragon } from './dragons.js';
import { D } from './parts.js';
import { hash, noise } from './sculpt.js';
import { R, SKIN, tufts, cloth, wrapT, rivets } from './stuff.js';
import { kit } from './giants.js';
const { abs, floor, hypot, PI, sin, cos } = Math, C = s => s.split(' ').map(q => '#' + q);
// old steel: dents, scratches, rust where the water stays. rows = how far apart the plates lie over each other
const worn = (m, sd, rows = 0) => { const g = (x, y) => { const n = noise(x / 7, y / 6, sd), f = rows ? x / rows - floor(x / rows) : .5; if (n > .76 && noise(x / 2.6, y / 2.6, sd + 5) > .42) return [f < .14 ? -.24 : -.04, m.rust]; return (rows ? f < .13 ? -.34 : f < .27 ? .17 : 0 : 0) + (n - .5) * .24 + (noise(x / 2.4, y / 2.4, sd + 2) - .5) * .16 + (abs(noise(x / 9 + y / 14, y / 3, sd + 8) - .5) < .025 ? .2 : 0); }, t = (u, v, r) => g(u, v * r); t.ball = (u, v, w, x, y) => g(x, y); return t; };
// a plate with a raised brass edge
const edge = (m, sd, e = .84) => { const t = worn(m, sd).ball; return (u, v, w, x, y) => { const d = hypot(u, v); return d > e ? [.08, m.brass] : d > e - .13 ? -.32 : t(u, v, w, x, y); }; };
const helm = (c, O) => { const { S, m, p } = c, k = 1.12, B = (x, y, z, a, b, d, t, M, q) => S.ball(x * k, y * k, z * k, a * k, b * k, d * k, t * D, M, q), T = (L, M, q) => S.tube(L.map(e => e.map(v => v * k)), M, q), j = O * 5;
  // nothing inside: a dark neck with cold light, then the collar plates
  T([[-6, 12, -2, 11], [3, -6, 0, 12]], m.skin); B(8, 2, 12, 5, 3, 3, 10, m.cold, { tex: () => -.2 });
  tufts(S, [[-13 * k, -34 * k, 2, 4], [-3 * k, -41 * k, 2, 4], [6 * k, -42 * k, 2, 3]], 26, 34 * k, 172, 214, 3.4 * k, m.plume, 4, { mess: .5, curl: -.9, sway: c.sway * -.012 });
  B(1, -20, 3, 18, 19, 16, -8, m.iron, { tex: worn(m, 3).ball });
  T([[-13, -4, 4, 6], [-4, 2, 12, 6.4], [10, 2, 14, 6]], m.iron, { tex: worn(m, 6, 7) });
  // the face: a dark slit, light behind it, a closed visor with a ridge in front and breathing holes
  B(13, -20, 9, 11, 6, 9, 6, m.dark); if (!(p.down > .8)) { B(12.6, -20.6, 17.4, 3.2, 1.9, 2, 4, m.cold); B(21, -20.2, 13.6, 2.1, 1.8, 2, 4, m.cold); }
  T([[3, -27, 15, 3.4], [13, -26.6, 17.4, 3.8], [23, -25, 10, 2.8]], m.iron, { tex: () => .1 });
  B(11, -8 + j * .6, 9, 13, 10.4, 11, 16, m.iron, { tex: (u, v, w, X, Y) => v < -.82 ? -.2 : .07 + (noise(X / 6, Y / 6, 9) - .5) * .2 }); T([[21.4, -17 + j * .5, 14, 1.7], [26, -9 + j * .8, 12.4, 2.6], [20, 0 + j, 13, 2.4]], m.iron, { join: 1, tex: () => .14 });
  T([[2, -16.4 + j * .3, 18, 1.6], [12, -16.2 + j * .5, 21, 1.8], [22, -16.4 + j * .5, 15, 1.4]], m.brass);
  for (const [x, y] of [[9, -10.6], [13.4, -10.4], [17.8, -10.2], [11, -6], [15.6, -5.8]]) B(x, y + j * .7, 20.6, 1.15, 1.7, 2, 0, m.dark);
  // the comb over the top, the bolt of the visor
  T([[-17, -20, 6, 2.2], [-13, -35, 7, 3.4], [1, -41, 8, 4], [13, -35, 10, 3], [17, -28, 11, 1.8]], m.iron, { tex: u => (u % 7 < 1.6 ? -.22 : .12) });
  B(1, -16, 19, 4.2, 4.2, 3, 0, m.brass, { tex: (u, v) => hypot(u, v) < .4 ? -.3 : .06 }); S.mark(30 * k, -14 * k); };
const layers = (c, x, y, z, k, a, sd) => { const { S, m } = c; for (const i of [3, 2, 1]) S.ball(x - i * 2.2 * k, y + i * 7 * k, z - i * 1.5, (17 - i * 1.7) * k, 8 * k, 10, a - i * .06, m.iron, { tex: (u, v, w, X, Y) => v > .5 ? [.02, m.brass] : v > .3 ? -.3 : worn(m, sd + i).ball(u, v, w, X, Y) }); S.ball(x, y, z, 19 * k, 14 * k, 13, a, m.iron, { tex: edge(m, sd, .86) }); S.ball(x + 1, y - 2, z + 12, 3.2, 3.2, 3, 0, m.brass); };
const steel = C('08090f 151822 262b38 3e4655 5d6874 87929a b9c0bc f0eedc');
export const MEDIUM = {
  // a suit of old field armor with nobody in it (body and plates after a real armor of 1550-1600)
  'Animated Armor': p => brute(p, { k: .44, x: -2, leg: 84, torso: 62, bulk: .9, slim: 1, plain: 1, trunk: [20, 18, 26, 21], lean: 7, stoop: 6, neck: [22, -150], shN: [-19, -138], shF: [34, -137], arm: [30, 27], armR: .82, legR: .7, hips: [-9, 13], stance: 48, foot: 'boot', footK: 1.12, handK: 1.36, rest: [132, 62, 62], restF: [58, -30, -36], blow: 'slam', headK: 1.1, skin: () => { const f = () => -.05; f.ball = f; return f; },
    mats: kit(C('050409 0b0a13 141420 20202e'), { iron: { r: steel, spec: .32, amb: .06, open: .5 }, hand: { r: steel, spec: .2 }, foot: { r: steel, spec: .2 }, brass: C('1c0f0c 412414 6e4420 9c6e34 c8a058 f0d898'), rust: C('140a0a 2e1812 552c1a 7e4628 a4683c c89660'), cold: { r: C('1a5a9a 3ab0f0 a8f0ff ffffff'), glow: .55 }, plume: C('16060c 38101a 661a20 952c28 c04e38 e08858'), leather: R.leather, cloth: C('14060c 30101a 561a20 7e2a28 a84a38 cc7c58') }),
    onTorso: c => { const { S, m, LL, TT } = c, t = worn(m, 2);
      S.tube([[-3, -LL + 1, 6, 17], [2, -LL - TT * .28, 8, 17.5]], m.iron, { tex: worn(m, 12, 6.5) });
      S.tube([[1, -LL - TT * .3, 8, 20], [9, -LL - TT * .62, 11, 27.5], [13, -LL - TT * .9, 7, 21]], m.iron, { tex: (u, v, r) => abs(v - .2) < .05 ? .26 : v > .2 && v < .34 ? -.1 : t(u, v, r) });
      S.tube([[-17, -LL - TT * .3, 14, 2.6], [4, -LL - TT * .22, 29, 2.8], [21, -LL - TT * .32, 20, 2.4]], m.brass, { tex: u => u % 6 < 1.5 ? -.26 : 0 });
      S.tube([[-6, -LL - TT * .98, 20, 2.2], [15, -LL - TT * .86, 31, 2.4], [31, -LL - TT * .97, 15, 2]], m.brass);
      S.tube([[-11, -LL - TT * .9, 27, 2.5], [6, -LL - TT * .56, 36, 2.7], [22, -LL - TT * .3, 27, 2.4]], m.leather, { tex: u => u % 9 < 1.4 ? -.2 : .04 }); S.ball(7, -LL - TT * .54, 40, 4, 3.6, 2, .8, m.brass, { tex: (u, v) => hypot(u, v) < .5 ? -.4 : .1 });
      S.tube([[23, -LL - TT * .74, 30, .9], [27, -LL - TT * .62, 30, 1.4], [24, -LL - TT * .5, 31, .8]], m.dark); },   // a blow that went through
    waist: c => { const { S, m, LL } = c; cloth(S, -14, 20, -LL + 1, 34, 7, m.cloth, { sway: c.sway * 1.2, wave: i => c.wave(i, 2), n: 7, torn: .5, round: 6 });
      for (const [x, z, a] of [[-15, 20, .12], [15, 22, -.16]]) for (const i of [2, 1, 0]) S.ball(x + a * -26 * i, -LL + 6 + i * 7.4, z - i * .6, 13.4 - i, 7.4, 6, a * -1, m.iron, { tex: (u, v, w, X, Y) => v > .52 ? [.04, m.brass] : v > .3 ? -.3 : worn(m, 20 + i + x).ball(u, v, w, X, Y) });
      S.tube([[-20, -LL - 2, 14, 3.4], [3, -LL + 2, 28, 3.6], [22, -LL - 3, 17, 3.2]], m.leather, { tex: wrapT(7) }); S.ball(4, -LL + 2, 31, 5, 4.6, 3, 0, m.brass, { tex: (u, v) => hypot(u, v) < .5 ? -.36 : .08 }); },
    sleeve: (c, q) => { const { S, m } = c, L = (a, b, t) => a + (b - a) * t, f = q.far;
      S.tube([[L(q.x, q.ex, .3), L(q.y, q.ey, .3), q.z + 3, q.r[1] * 1.12], [L(q.x, q.ex, .82), L(q.y, q.ey, .82), q.z + 5, q.r[2] * 1.12]], m.iron, { tex: worn(m, 30 + f) });
      S.tube([[L(q.ex, q.hx, .22), L(q.ey, q.hy, .22), q.z + 8, q.r[3] * 1.12], [L(q.ex, q.hx, .72), L(q.ey, q.hy, .72), q.z + 11, q.r[4] * 1.22]], m.iron, { tex: worn(m, 33 + f) });
      S.tube([[L(q.ex, q.hx, .66), L(q.ey, q.hy, .66), q.z + 13, q.r[4] * 1.2], [q.hx, q.hy, q.z + 14, q.r[4] * 1.62]].reverse(), m.iron, { tex: u => u < 2.6 ? [.06, m.brass] : u < 4.6 ? -.3 : .02 });
      const a = (q.U + q.F) / 2 + PI / 2; S.ball(q.ex, q.ey, q.z + 14, 9.6, 8.4, 7, q.F, m.iron, { tex: edge(m, 36 + f, .78) }); if (!f) S.spike(q.ex + cos(a) * 6, q.ey + sin(a) * 6, q.z + 14, a, 9, 3, m.iron);
      if (f) layers(c, q.x + 1, q.y + 1, q.z + 14, .82, .3, 44); },
    legging: (c, q) => { const { S, m } = c, L = (a, b, t) => a + (b - a) * t;
      S.tube([[L(q.hx, q.kx, .34), L(q.hy, q.ky, .34), q.z + 2, q.r[1] * 1.12], [L(q.hx, q.kx, .84), L(q.hy, q.ky, .84), q.z + 4, q.r[2] * 1.22]], m.iron, { tex: worn(m, 50 + q.far, 11) });
      S.tube([[L(q.kx, q.fx, .24), L(q.ky, q.fy, .24), q.z + 4, q.r[3] * 1.16], [L(q.kx, q.fx, .55), L(q.ky, q.fy, .55), q.z + 4, q.r[3] * 1.2], [q.fx, q.fy - 1, q.z + 3, q.r[4] * 1.2]], m.iron, { tex: (u, v, r) => abs(v + .1) < .07 ? .22 : worn(m, 54 + q.far)(u, v, r) });
      S.tube([[q.fx - 9, q.fy - 1, q.z + 8, 2.2], [q.fx + 1, q.fy + 1, q.z + 15, 2.4], [q.fx + 10, q.fy - 1, q.z + 8, 2.2]], m.brass);
      for (let i = 0; i < 4; i++) S.tube([[q.fx + i * 6.4 - 3, q.fy + 1 + i * 2, q.z + 1, 6], [q.fx + i * 6.6 - 1, q.fy + 0 + i * 2.2, q.z + 9 - i, 7.4 - i * .8]], m.iron, { tex: (u, v) => v > .3 ? -.26 : .08 });
      S.ball(q.kx + 2, q.ky, q.z + 12, 10.6, 9.6, 8, 0, m.iron, { tex: edge(m, 57 + q.far, .78) }); S.spike(q.kx + 9, q.ky - 1, q.z + 14, -6 * D, 8, 3.2, m.iron); },
    shoulder: c => layers(c, -20, -c.LL - c.TT + 6, 34, 1.06, -.28, 40), head: helm }),
  'Red Dragon Wyrmling': p => dragon(p, 'Red', 3),
};
