// Medium creatures in the look of the big monsters: more pixels than the heroes have, rough skins, dark shadows
import { brute } from './brute.js';
import { four } from './four.js';
import { snout } from './beasthead.js';
import { wolf, H, mane, fur, K } from './beasts.js';
import { pup } from './pup.js';
import { D } from './parts.js';
import { hash, noise } from './sculpt.js';
import { R, SKIN, tufts, cloth, ARM, wrapT } from './stuff.js';
import { kit, lift, belt, strap } from './giants.js';
const { abs, floor, hypot, max, PI, sin, cos } = Math, C = s => s.split(' ').map(q => '#' + q);
// old steel: dents, scratches, rust where the water stays. rows = how far apart the plates lie over each other
const worn = (m, sd, rows = 0) => { const g = (x, y) => { const n = noise(x / 7, y / 6, sd), f = rows ? x / rows - floor(x / rows) : .5; if (n > .76 && noise(x / 2.6, y / 2.6, sd + 5) > .42) return [f < .14 ? -.24 : -.04, m.rust]; return (rows ? f < .13 ? -.34 : f < .27 ? .17 : 0 : 0) + (n - .5) * .24 + (noise(x / 2.4, y / 2.4, sd + 2) - .5) * .16 + (abs(noise(x / 9 + y / 14, y / 3, sd + 8) - .5) < .025 ? .2 : 0); }, t = (u, v, r) => g(u, v * r); t.ball = (u, v, w, x, y) => g(x, y); return t; };
// a plate with a raised brass edge
const edge = (m, sd, e = .84) => { const t = worn(m, sd).ball; return (u, v, w, x, y) => { const d = hypot(u, v); return d > e ? [.08, m.brass] : d > e - .13 ? -.32 : t(u, v, w, x, y); }; };
// the helmet, one letter = one pixel: 0 dark, 1 to 6 steel, b g G brass, c w cold light, r rust
const HELM = [
  '.....23gG44.....',
  '...2334gG5543...',
  '..23445gG56654..',
  '.123445gG566654.',
  '.12344556gG5665.',
  '.12344556gG5554.',
  '.1r2344445gG444.',
  'bbbggggggggGggb.',
  '.10000000bgG000.',
  '.100cwwc0bgG0wc0',
  '.110ccc00bgG0cc0',
  '.1233333443gG33.',
  '.12344556654g54.',
  '.1r34505056 5051'.replace(' ', 'G'),
  '..2344555565r54.',
  '...23405056 05..'.replace(' ', 'G'),
  '....233455554...',
  '.....2233443....'];
const HKEY = '0123456bgGcwr', helm = (c, O) => { const { S, m, p } = c, k = 1.36, B = (x, y, z, a, b, d, t, M, q) => S.ball(x * k, y * k, z * k, a * k, b * k, d * k, t * D, M, q), T = (L, M, q) => S.tube(L.map(e => e.map(v => v * k)), M, q), x0 = -7 * k, y0 = -25 * k, out = p.down > .8 || p.shut;
  // nothing inside: a dark neck, then the collar plates
  T([[-6, 9, -2, 8], [2, -3, 0, 9]], m.skin); tufts(S, [[-10 * k, -24 * k, 2, 4], [-3 * k, -29 * k, 2, 4], [4 * k, -29 * k, 2, 3]], 24, 24 * k, 176, 214, 2.7 * k, m.plume, 4, { mess: .5, curl: -.9, sway: c.sway * -.012 });
  B(0, -15, 2, 13.4, 13, 10, -6, m.iron, { tex: (u, v, w, X, Y) => worn(m, 3).ball(u, v, w, X, Y) - .12 }); T([[-10, -3, 4, 4], [-2, 1.6, 10, 4.4], [9, 1.4, 11, 4]], m.iron, { tex: worn(m, 6, 7) });
  S.ball(5 * k, -14 * k, 13 * k, 34, 34, 1, 0, m.px, { tex: (u, v, w, X, Y) => { const a = floor((X - x0) * S.k), b = floor((Y - y0) * S.k), h = HELM[b]?.[a]; if (!h || h === '.') return null; const i = HKEY.indexOf(out && 'cw'.includes(h) ? '0' : O > .3 && h === 'c' ? 'w' : h); return [(i + .5) / 13, m.px]; } });
  T([[-11, -17, 6, 1.4], [-8, -26, 7, 2.2], [1, -29.4, 9, 2.6], [8, -26.6, 14, 1.8]], m.iron, { tex: u => (u % 6 < 1.5 ? -.22 : .12) }); B(-4.6, -13.4, 15, 2.6, 2.6, 2, 0, m.brass, { tex: (u, v) => hypot(u, v) < .4 ? -.3 : .06 }); S.mark(20 * k, -10 * k); };
const layers = (c, x, y, z, k, a, sd) => { const { S, m } = c; for (const i of [3, 2, 1]) S.ball(x - i * 2.2 * k, y + i * 7 * k, z - i * 1.5, (17 - i * 1.7) * k, 8 * k, 10, a - i * .06, m.iron, { tex: (u, v, w, X, Y) => v > .5 ? [.02, m.brass] : v > .3 ? -.3 : worn(m, sd + i).ball(u, v, w, X, Y) }); S.ball(x, y, z, 19 * k, 14 * k, 13, a, m.iron, { tex: edge(m, sd, .86) }); S.ball(x + 1, y - 2, z + 12, 3.2, 3.2, 3, 0, m.brass); };
const steel = C('08090f 151822 262b38 3e4655 5d6874 87929a b9c0bc f0eedc');
// ---- people: a small slim body (about five heads high) and a face drawn pixel by pixel, turned a little to us
const L = (a, b, t) => a + (b - a) * t;
const man = { k: .5, leg: 62, torso: 46, bulk: .64, slim: 1, plain: 1, trunk: [15.5, 14.5, 19, 14.5], lean: 5, stoop: 3, neck: [13, -112], shN: [-11, -102], shF: [22, -101], arm: [23, 21], armR: .54, legR: .52, hips: [-7, 9], stance: 34, foot: 'boot', footK: 1.12, handK: 1.16, headK: 1, skin: () => { const f = (u, v, r) => (noise(u / 7, v * r / 6, 2) - .5) * .16; f.ball = (u, v, w, x, y) => (noise(x / 7, y / 6, 2) - .5) * .16; return f; } };
// the face, one letter = one pixel: s m l h = skin from shade to light, n = nose shade, b = brow, d = lash, w = white, i j = eye dark and light, o = mouth, x = open mouth
const FACE = [
  'smmllllllllllm',
  'smmlllllllllhm',
  'smmlllllllllhm',
  'smlbbbbllhbbbm',
  'mmldddddlhdddm',
  'mmlwwiillhwiin',
  'smlwwjjllhwjjn',
  'smmllllllhllln',
  '.smllllllhhnlm',
  '.smmllllllnnm.',
  '..smmlllllllm.',
  '..ssmmlooolm..',
  '...ssmmllmm...',
  '....sssmms....'];
const KEY = 'smlhnbdwijox', px = (skin, eye, brow, dark) => ({ r: [...C(skin), ...C(brow), ...C(dark), '#f6f2ea', ...C(eye), '#8e4438', '#2a0c10'], glow: .0001, exact: 1 });
const face2 = (c, O, o = {}) => { const { S, m, p } = c, k = o.k || 1.42, B = (x, y, z, a, b, d, t, M, q) => S.ball(x * k, y * k, z * k, a * k, b * k, d * k, t * D, M, q), T = (P, M, q) => S.tube(P.map(e => e.map(v => v * k)), M, q), q = { B, T, k, j: O * 1.6 }, shut = p.shut || p.down > .6, F = o.map || FACE, x0 = -4 * k, y0 = -23.5 * k;
  T([[-7, 11, -4, 5.2], [1, -3, -1, 5.4]], m.neck, { tex: () => -.1 }); o.behind?.(c, q); B(1, -17, 0, 14.4, 14.6, 9, 0, m.neck);
  S.ball(6 * k, -14 * k, 13 * k, 30, 30, 1, 0, m.px, { tex: (u, v, w, X, Y) => { const a = floor((X - x0) * S.k), b = floor((Y - y0) * S.k); let h = F[b]?.[a]; if (!h || h === '.') return null; if (shut && 'wij'.includes(h)) h = b === 6 ? 'd' : 'l'; if (shut && h === 'd' && b === 4) h = 'm'; if (O > .2 && (h === 'o' || b === 12 && a > 6 && a < 10)) h = 'x'; return [(KEY.indexOf(h) + .5) / 12, m.px]; } });
  o.more?.(c, q, O); S.mark(18 * k, -8 * k); };
// strands over the skull, from the parting down and back; one spike each, so they never lie in rows
const mop = (c, q, M, o = {}) => { const { S } = c, k = q.k, sd = o.sd || 5; q.B(-1.4, -19, 0, 14.6, 14, 13, -6, M, { tex: (u, v) => (noise(u * 6, v * 3, 3) - .5) * .5 - .06 });
  tufts(S, [[6 * k, -31 * k, 8, 3], [-7 * k, -31 * k, 8, 4], [-14 * k, -21 * k, 8, 4], [-11 * k, -8 * k, 8, 4]], o.n || 22, (o.len || 10) * k, -128, 128 - 360, 2.7 * k, M, sd, { mess: .6, sway: c.sway * -.008, streak: .4 });
  tufts(S, [[-10 * k, -25 * k, 16 * k, 3], [-1 * k, -29 * k, 17 * k, 3], [8 * k, -29.4 * k, 17 * k, 3], [13 * k, -26 * k, 15 * k, 2]], o.f || 15, (o.fl || 8.6) * k, 128, 48, 2.5 * k, M, sd + 3, { mess: .5, streak: .46 }); q.T([[-6.6, -25, 14.6, 3], [-7.4, -16, 15, 2.8], [-5.6, -8, 14, 1.2]], M, { tex: () => .04 }); };
const wool = (sd, n = 9) => (u, v) => (noise(u / n + v, v * 2.4, sd) - .5) * .42 + (abs(noise(u / 11, v * 2, sd + 4) - .5) < .04 ? -.16 : 0);
const hide = sd => (u, v) => (noise(u / 5, v * 3, sd) - .5) * .3 + (hash(floor(u / 2.4), floor(v * 6), sd) > .9 ? .16 : 0);
const boots = (c, q, M, t = .3, tex = hide(q.far + 60)) => { c.S.tube([[L(q.kx, q.fx, t), L(q.ky, q.fy, t), q.z + 3, q.r[3] * 1.24], [q.fx, q.fy, q.z + 3, q.r[4] * 1.3]], M, { tex: (u, v) => u < 4.4 ? .14 : u < 6.4 ? -.26 : tex(u, v) }); };
const GOB = { r: C('0a120c 16281a 28441f 40642a 64883a 92ae50 c4d07c ecf0b4'), amb: .04 };
const thin = (c, f) => { const { S } = c; return { ...c, S: { k: S.k, tube: (L, m, o) => S.tube(L.map(([x, y, z, r]) => [x * f, y, z * f, r * f]), m, o), ball: (x, y, z, a, b, d, t, m, o) => S.ball(x * f, y, z * f, a * f, b * f, d * f, t, m, o) } }; };
export const MEDIUM = {
  // a suit of old field armor with nobody in it (body and plates after a real armor of 1550-1600)
  'Animated Armor': p => brute(p, { ...man, x: -4, leg: 65, torso: 49, lean: 7, trunk: [16, 15, 20, 15.5], neck: [14, -117], shN: [-13, -107], shF: [24, -106], arm: [24, 22], armR: .6, legR: .54, hips: [-7, 10], stance: 38, handK: 1.3, rest: [98, -26, -26], restF: [40, -62, -62], blow: 'slam', skin: () => { const f = () => -.05; f.ball = f; return f; },
    mats: kit(C('050409 0b0a13 141420 20202e'), { px: { r: C('0a0a12 1f222e 343a49 525c6c 7a8794 abb6ba e4e8e0 6e4420 b08038 f0d898 38a8ec c8fbff 8a4c2a'), glow: .0001, exact: 1 }, iron: { r: steel, spec: .32, amb: .06, open: .5 }, hand: { r: steel, spec: .2 }, foot: { r: steel, spec: .2 }, brass: C('1c0f0c 412414 6e4420 9c6e34 c8a058 f0d898'), rust: C('140a0a 2e1812 552c1a 7e4628 a4683c c89660'), cold: { r: C('1a5a9a 3ab0f0 a8f0ff ffffff'), glow: .55 }, plume: C('16060c 38101a 661a20 952c28 c04e38 e08858'), leather: R.leather, cloth: C('14060c 30101a 561a20 7e2a28 a84a38 cc7c58') }),
    onTorso: c0 => { const c = thin(c0, .76), { S, m, LL, TT } = c, t = worn(m, 2);
      S.tube([[-3, -LL + 1, 6, 17], [2, -LL - TT * .28, 8, 17.5]], m.iron, { tex: worn(m, 12, 6.5) });
      S.tube([[1, -LL - TT * .3, 8, 20], [9, -LL - TT * .62, 11, 27.5], [13, -LL - TT * .9, 7, 21]], m.iron, { tex: (u, v, r) => abs(v - .2) < .05 ? .26 : v > .2 && v < .34 ? -.1 : t(u, v, r) });
      S.tube([[-17, -LL - TT * .3, 14, 2.6], [4, -LL - TT * .22, 29, 2.8], [21, -LL - TT * .32, 20, 2.4]], m.brass, { tex: u => u % 6 < 1.5 ? -.26 : 0 });
      S.tube([[-6, -LL - TT * .98, 20, 2.2], [15, -LL - TT * .86, 31, 2.4], [31, -LL - TT * .97, 15, 2]], m.brass);
      S.tube([[-11, -LL - TT * .9, 27, 2.5], [6, -LL - TT * .56, 36, 2.7], [22, -LL - TT * .3, 27, 2.4]], m.leather, { tex: u => u % 9 < 1.4 ? -.2 : .04 }); S.ball(7, -LL - TT * .54, 40, 4, 3.6, 2, .8, m.brass, { tex: (u, v) => hypot(u, v) < .5 ? -.4 : .1 });
      S.tube([[23, -LL - TT * .74, 30, .9], [27, -LL - TT * .62, 30, 1.4], [24, -LL - TT * .5, 31, .8]], m.dark); },   // a blow that went through
    waist: c0 => { const c = thin(c0, .78), { S, m, LL } = c; cloth(c0.S, -11, 16, -LL + 1, 26, 6, m.cloth, { sway: c.sway * 1.2, wave: i => c.wave(i, 2), n: 7, torn: .5, round: 6 });
      for (const [x, z, a] of [[-15, 20, .12], [15, 22, -.16]]) for (const i of [2, 1, 0]) S.ball(x + a * -26 * i, -LL + 5 + i * 5.8, z - i * .6, 13.4 - i, 7.4, 6, a * -1, m.iron, { tex: (u, v, w, X, Y) => v > .52 ? [.04, m.brass] : v > .3 ? -.3 : worn(m, 20 + i + x).ball(u, v, w, X, Y) });
      S.tube([[-20, -LL - 2, 14, 3.4], [3, -LL + 2, 28, 3.6], [22, -LL - 3, 17, 3.2]], m.leather, { tex: wrapT(7) }); S.ball(4, -LL + 2, 31, 5, 4.6, 3, 0, m.brass, { tex: (u, v) => hypot(u, v) < .5 ? -.36 : .08 }); },
    sleeve: (c, q) => { const { S, m } = c, L = (a, b, t) => a + (b - a) * t, f = q.far;
      S.tube([[L(q.x, q.ex, .3), L(q.y, q.ey, .3), q.z + 3, q.r[1] * 1.12], [L(q.x, q.ex, .82), L(q.y, q.ey, .82), q.z + 5, q.r[2] * 1.12]], m.iron, { tex: worn(m, 30 + f) });
      S.tube([[L(q.ex, q.hx, .22), L(q.ey, q.hy, .22), q.z + 8, q.r[3] * 1.12], [L(q.ex, q.hx, .72), L(q.ey, q.hy, .72), q.z + 11, q.r[4] * 1.22]], m.iron, { tex: worn(m, 33 + f) });
      S.tube([[L(q.ex, q.hx, .66), L(q.ey, q.hy, .66), q.z + 13, q.r[4] * 1.2], [q.hx, q.hy, q.z + 14, q.r[4] * 1.62]].reverse(), m.iron, { tex: u => u < 2.6 ? [.06, m.brass] : u < 4.6 ? -.3 : .02 });
      const a = (q.U + q.F) / 2 + PI / 2; S.ball(q.ex, q.ey, q.z + 11, 7.2, 6.4, 5, q.F, m.iron, { tex: edge(m, 36 + f, .78) }); if (!f) S.spike(q.ex + cos(a) * 4.6, q.ey + sin(a) * 4.6, q.z + 11, a, 6, 2.4, m.iron);
      if (f) layers(c, q.x + 1, q.y + 1, q.z + 11, .62, .3, 44); },
    legging: (c, q) => { const { S, m } = c, L = (a, b, t) => a + (b - a) * t;
      S.tube([[L(q.hx, q.kx, .34), L(q.hy, q.ky, .34), q.z + 2, q.r[1] * 1.12], [L(q.hx, q.kx, .84), L(q.hy, q.ky, .84), q.z + 4, q.r[2] * 1.22]], m.iron, { tex: worn(m, 50 + q.far, 11) });
      S.tube([[L(q.kx, q.fx, .24), L(q.ky, q.fy, .24), q.z + 4, q.r[3] * 1.16], [L(q.kx, q.fx, .55), L(q.ky, q.fy, .55), q.z + 4, q.r[3] * 1.2], [q.fx, q.fy - 1, q.z + 3, q.r[4] * 1.2]], m.iron, { tex: (u, v, r) => abs(v + .1) < .07 ? .22 : worn(m, 54 + q.far)(u, v, r) });
      S.tube([[q.fx - 7, q.fy - 1, q.z + 6, 1.7], [q.fx + 1, q.fy + 1, q.z + 12, 1.9], [q.fx + 8, q.fy - 1, q.z + 6, 1.7]], m.brass);
      for (let i = 0; i < 4; i++) S.tube([[q.fx + i * 5.2 - 3, q.fy + 1 + i * 2, q.z + 1, 5], [q.fx + i * 5.4 - 1, q.fy + 0 + i * 2.2, q.z + 8 - i, 6.2 - i * .7]], m.iron, { tex: (u, v) => v > .3 ? -.26 : .08 });
      S.ball(q.kx + 2, q.ky, q.z + 9, 8, 7.4, 6, 0, m.iron, { tex: edge(m, 57 + q.far, .78) }); S.spike(q.kx + 7, q.ky - 1, q.z + 11, -6 * D, 5, 2.4, m.iron); },
    shoulder: c => layers(c, -14, -c.LL - c.TT + 5, 24, .8, -.28, 40), head: helm }),
  // Bram: young fighter, violet hair, blue band, half armor over a red coat, sword in both hands
  Bram: p => brute(p, { ...man, x: -6, trunk: [15.5, 14.5, 19.5, 14.5], armR: .58, rest: [96, 4, 322], lieB: 30, restF: [92, 16, 14], blow: 'swing',
    mats: kit(C('1c0e10 42241c 744430 a8704a d8a272 f6d0a0 fff0cc'), { neck: { r: C('2a1412 5a3022 94603e cc9464 f0c494'), amb: .1 }, px: px('9c5c40 cc8a62 f0b98e ffe0b8 c07c58', '1c3a78 5c9ce0', '3a1c50', '1c0c18'), hair: C('0e0818 221236 3e2262 603a90 8c62ba bc98dc'), band: C('0a1024 18305c 2c5490 5a8cc0 a4cce4'), iron: { r: steel, spec: .34, amb: .04 }, rust: C('10141e 222a38 3a4658 566474'), brass: R.brass, gold: R.brass, cloth: C('14060c 30101a 561a20 802a28 aa4a38 d07e5c'), leg: C('0a0a10 191920 2c2c36 464650 68686e 90908e'), hand: C('120a0a 2c1a14 50301e 7a4e2c a47540 cc9e68'), foot: C('120a0a 2c1a14 50301e 7a4e2c a47540'), leather: C('120a0a 2c1a14 50301e 7a4e2c a47540'), blade: { r: C('0e121c 283244 4a586c 76868f a8b4b6 dce2da ffffff'), spec: .4 } }),
    hold: (S, m) => lift(S, S.zz + 8, () => ARM.sword(S, m, 92, 5.8)),
    behindT: c => cloth(c.S, -20, 5, -c.LL - c.TT * .9, 74, -14, c.m.cloth, { in: .6, sway: c.sway * 1.4 - 16, wave: i => c.wave(i, 3), n: 6, torn: .3, round: -4 }),
    onTorso: c => { const { S, m, LL, TT } = c, t = worn(m, 2); S.tube([[-3, -LL + 1, 5, 14.5], [2, -LL - TT * .34, 7, 14]], m.leg, { tex: (u, v) => (floor(u / 2.6) + floor(v * 5)) & 1 ? .08 : -.14 }); S.tube([[1, -LL - TT * .36, 8, 15.5], [5, -LL - TT * .66, 9, 19], [7, -LL - TT * .9, 6, 15.5]], m.iron, { tex: (u, v, r) => u < 3 ? [.02, m.brass] : u < 5 ? -.3 : abs(v - .2) < .05 ? .24 : t(u, v, r) }); S.tube([[-6, -LL - TT * .99, 14, 3.6], [8, -LL - TT * .86, 21, 3.9], [20, -LL - TT * .98, 11, 3.4]], m.cloth, { tex: wool(3) }); strap({ ...c, B: .47 }, m.leather, 2.4); },
    waist: c => { const { S, m, LL } = c; cloth(S, -15, 19, -LL, 27, 9, m.cloth, { sway: c.sway, wave: i => c.wave(i, 2), n: 8, torn: .24, round: 9, hem: [3, m.brass] }); for (const x of [-13, 14]) for (const i of [1, 0]) S.ball(x * .84 + x * .14 * i, -LL + 5 + i * 6.4, 19 - abs(x) * .3, 9 - i, 5.8, 4, x * -.008, m.iron, { tex: (u, v, w, X, Y) => v > .5 ? [.02, m.brass] : v > .28 ? -.3 : worn(m, 20 + i).ball(u, v, w, X, Y) }); belt({ ...c, B: .54 }, m.leather, 0, 2, 3.4); S.ball(4, -LL + 2, 23, 3.8, 3.6, 3, 0, m.brass, { tex: (u, v) => hypot(u, v) < .5 ? -.36 : .08 }); S.ball(-13, -LL + 8, 20, 5, 6, 4, .1, m.leather, { tex: (u, v) => v < -.2 && v > -.4 ? -.3 : .04 }); },
    sleeve: (c, q) => { const { S, m } = c; S.tube([[q.x, q.y, q.z + 1, q.r[0] * 1.04], [q.ex, q.ey, q.z + 5, q.r[2] * 1.2]], m.cloth, { tex: wool(5 + q.far) }); S.tube([[L(q.ex, q.hx, .1), L(q.ey, q.hy, .1), q.z + 7, q.r[2] * 1.18], [L(q.ex, q.hx, .92), L(q.ey, q.hy, .92), q.z + 13, q.r[4] * 1.3]], m.iron, { tex: (u, v, r) => u < 2.4 ? [.04, m.brass] : u < 4.4 ? -.3 : worn(m, 33)(u, v, r) }); S.ball(q.ex, q.ey, q.z + 9, 6.6, 6.2, 5, 0, m.iron, { tex: edge(m, 36, .8) }); if (q.far) layers(c, q.x + 1, q.y + 2, q.z + 9, .52, .3, 44); },
    legging: (c, q) => { const { S, m } = c; boots(c, q, m.leather, .62); S.tube([[L(q.kx, q.fx, .16), L(q.ky, q.fy, .16), q.z + 5, q.r[3] * 1.2], [L(q.kx, q.fx, .74), L(q.ky, q.fy, .74), q.z + 5, q.r[4] * 1.3]], m.iron, { tex: (u, v, r) => abs(v + .1) < .08 ? .22 : worn(m, 54 + q.far)(u, v, r) }); S.ball(q.kx + 2, q.ky, q.z + 9, 7.2, 7, 5, 0, m.iron, { tex: edge(m, 57, .78) }); },
    shoulder: c => layers(c, -13, -c.LL - c.TT + 5, 22, .7, -.28, 40),
    head: (c, O) => face2(c, O, { more: (c2, q) => { mop(c, q, c.m.hair, { fl: 7 }); q.T([[-14, -21, 9, 1.7], [-7, -23.6, 17.6, 1.8], [4, -24.4, 21, 1.8], [13, -23, 17, 1.6]], c.m.band, { tex: (u, v) => v > .3 ? -.2 : .06 }); q.T([[-14, -21, 6, 2], [-22, -17 + c.wave(1, 1.4), 4, 2.1], [-29, -9 + c.wave(2, 2.4), 4, 1.1]], c.m.band); } }) }),
  // a bandit: scarf over the mouth, loose brown hair, patched leather, a curved blade held ready behind the front hand
  Bandit: p => brute(p, { ...man, x: -4, lean: 9, stoop: 5, neck: [16, -109], stance: 38, hand: 'fist', rest: [116, 12, 336], lieB: 40, restF: [30, -56, 296], blow: 'swing',
    mats: kit(C('180c0c 341c16 5a3424 82543a a97a54 c89a70 e0b88c'), { neck: { r: C('241210 522c20 8a583a c08a5c'), amb: .1 }, px: px('8a4e34 b87850 e0a676 fcd2a4 aa6a48', '3a2010 9a6428', '2e1a10', '180c0c'), hair: C('0e0808 24140f 442818 6a4326 94663c c09460'), cloth: C('18060a 3a0e14 681a1c 982c26 c4503a e88e64'), shirt: C('12100e 2a251e 4a4232 706650 9c9070 ccc09c'), leather: C('100808 28170f 4a2c1a 744a28 a2723e cc9e64'), leg: C('0a0a0e 1a1a20 2e2c32 484448 6a6460 908878'), foot: C('100808 28170f 4a2c1a 744a28 a2723e'), wrap: C('1e1814 443a2e 766850 a89a78 d4c8a4 f4ecd0'), iron: R.iron, brass: R.brass, blade: { r: C('0e121c 283244 4a586c 76868f a8b4b6 dce2da ffffff'), spec: .4 } }),
    hold: (S, m) => lift(S, S.zz + 8, () => { S.tube([[-10, 0, 0, 3], [7, 0, 0, 3]], m.leather, { tex: wrapT(3) }); S.tube([[8, -8, 1, 2.6], [9, 8, 1, 2.6]], m.brass); for (let i = 0; i < 34; i++) { const f = i / 33, x = 10 + f * 56, y = -sin(f * 1.9) * 6 + f * f * 13 - f * 7; S.ball(x, y - f * 6, 1, 3, 3.8 + sin(f * PI * .86) * 2.2 - f * f * 3.4, 2.4, -.05 - f * .3, m.blade, { join: i > 0, tex: (u, v) => v > .4 ? .24 : v < -.55 ? -.24 : (hash(i >> 2, 3) - .5) * .14 }); } }),
    holdF: (S, m) => lift(S, 34, () => { S.tube([[-7, 0, 0, 2.6], [5, 0, 0, 2.6]], m.leather, { tex: wrapT(3) }); S.tube([[6, -5, 1, 2], [6, 5, 1, 2]], m.brass); S.blade(7, 0, 32, 0, 1, t => 3.2 * (t < .6 ? 1 : 1 - (t - .6) / .42), m.blade, { tex: (u, v) => abs(v) < 1 ? -.2 : v < 0 ? .2 : 0 }); }),
    onTorso: c => { const { S, m, LL, TT } = c; S.tube([[-3, -LL + 1, 5, 14.5], [2, -LL - TT * .4, 7, 15], [6, -LL - TT * .74, 8, 18.6], [8, -LL - TT * .92, 5, 14.6]], m.leather, { tex: (u, v) => abs(v - .28) < .1 ? [wool(2)(u, v) + .04, m.shirt] : abs(v - .28) < .16 ? -.3 : hide(8)(u, v) + (u % 19 < 1.5 ? -.22 : 0) }); for (let i = 0; i < 4; i++) S.tube([[2 + i * 1.6, -LL - 10 - i * 8, 23, 1], [9 + i * 1.6, -LL - 13 - i * 8, 23, 1]], m.wrap); strap({ ...c, B: .47 }, m.leather, 2.7); },
    waist: c => { const { S, m, LL } = c; cloth(S, -16, 20, -LL, 18, 9, m.leather, { sway: c.sway * .8, n: 8, torn: .42, round: 9 }); belt({ ...c, B: .54 }, m.cloth, 0, 2, 4); cloth(S, -14, -6, -LL + 2, 27, 18, m.cloth, { sway: c.sway * 1.6 - 4, wave: i => c.wave(i, 3), n: 2, torn: .3, round: 2 }); S.ball(5, -LL + 2, 23, 3.8, 3.6, 3, 0, m.brass, { tex: (u, v) => hypot(u, v) < .5 ? -.36 : .08 }); S.ball(14, -LL + 7, 17, 5, 6, 4, -.1, m.leather, { tex: (u, v) => v < -.2 && v > -.42 ? -.32 : .06 }); },
    sleeve: (c, q) => { const { S, m } = c; S.tube([[q.x, q.y, q.z + 1, q.r[0] * 1.06], [q.ex, q.ey, q.z + 5, q.r[2] * 1.3]], m.shirt, { tex: wool(5 + q.far) }); S.tube([[L(q.ex, q.hx, .16), L(q.ey, q.hy, .16), q.z + 7, q.r[2] * 1.12], [L(q.ex, q.hx, .92), L(q.ey, q.hy, .92), q.z + 13, q.r[4] * 1.24]], m.leather, { tex: (u, v) => wrapT(5)(u, v) + hide(4)(u, v) * .5 }); if (q.far) S.ball(q.x, q.y + 2, q.z + 9, 9, 7, 6, .3, m.leather, { tex: (u, v) => v > .5 ? .12 : v > .3 ? -.3 : 0 }); },
    legging: (c, q) => { boots(c, q, c.m.leather, .34); for (const t of [.5, .74]) c.S.tube([[L(q.kx, q.fx, t) - 7, L(q.ky, q.fy, t) - 1, q.z + 6, 1.4], [L(q.kx, q.fx, t) + 1, L(q.ky, q.fy, t) + 1, q.z + 11, 1.6], [L(q.kx, q.fx, t) + 8, L(q.ky, q.fy, t) - 1, q.z + 6, 1.4]], c.m.wrap); c.S.ball(q.kx + 1, q.ky, q.z + 6, 6.6, 6.6, 5, 0, c.m.leg, { tex: (u, v) => abs(u) < .16 || abs(v) < .16 ? .14 : -.06 }); },
    shoulder: c => { for (const i of [2, 1, 0]) c.S.ball(-12 - i * 1.6, -c.LL - c.TT + 5 + i * 5.2, 21 - i, 11.4 - i * 1.1, 6, 8, -.3 - i * .06, c.m.leather, { tex: (u, v) => v > .5 ? .14 : v > .28 ? -.34 : (hash(floor(u * 5), i) > .7 ? .12 : 0) }); for (const x of [-17, -8]) c.S.ball(x, -c.LL - c.TT + 4, 29, 1.5, 1.5, 1.4, 0, c.m.brass); },
    head: (c, O) => face2(c, O, { more: (c2, q) => { q.T([[-8, -7, 9, 4], [1, -5.6 + q.j, 16.4, 4.8], [10, -6.6 + q.j, 16, 4.4], [14.4, -8.4 + q.j, 11, 2.6]], c.m.cloth, { tex: wool(7, 4) }); q.T([[-10, 2, 6, 4.4], [2, 3, 15, 5], [12, 1.6, 10, 3.8]], c.m.cloth, { tex: wool(9, 5) }); q.T([[-10, 0, 4, 3.4], [-20, 3 + c.wave(1, 2), 3, 3.8], [-30, 10 + c.wave(2, 3), 2, 1.6]], c.m.cloth, { tex: wool(4, 6) }); mop(c, q, c.m.hair, { len: 10.6, fl: 10, sd: 9 }); } }) }),
  // a goblin: long nose, one torn ear, blade raised behind him, claw in front
  'Goblin Warrior': p => brute(p, { ...man, k: .47, x: -4, leg: 54, torso: 46, bulk: .74, trunk: [18, 20, 23, 16], lean: 12, stoop: 10, neck: [27, -98], shN: [-9, -93], shF: [27, -90], arm: [27, 26], armR: .6, legR: .56, stance: 46, foot: 'bare', footK: 1.06, handK: 1.24, rest: [138, 238, 292], lieB: 54, restF: [52, -26, -20], hand: 'fist', handF: undefined, blow: 'swing', skin: SKIN.wart,
    mats: kit(GOB, { face: { r: GOB.r, amb: .1 }, eye: { r: C('c87a10 ffd030 fffbc0'), glow: .55 }, claw: C('1a1410 4a3e2c 8a7a58 ccbc90'), nail: C('4a3e2c 8a7a58 ccbc90'), hair: C('0a0808 1c1412 382620 5a4030'), leather: C('100808 28170f 4a2c1a 744a28 a2723e cc9e64'), cloth: C('14080a 34121a 5c1e22 86342c b05a42 d48e68'), fur: R.fur, iron: R.iron, wrap: C('1e1814 443a2e 766850 a89a78 d4c8a4'), brass: R.brass, blade: { r: C('100e10 2c2828 504a44 7c746a aca498 e0dac8 ffffff'), spec: .3 } }),
    hold: (S, m) => lift(S, S.zz + 8, () => { S.tube([[-9, 0, 0, 3], [8, 0, 0, 3]], m.leather, { tex: wrapT(3) }); S.blade(8, 0, 58, -4, 1, (t, s, u) => (s > 0 ? 7 + t * 4 : 3.4) * (t > .8 ? (1 - t) / .2 : 1) - (s > 0 && hash(floor(u / 5), 3) > .62 ? 2.4 : 0), m.blade, { tex: (u, v, w, e) => e < 1.6 && v > 0 ? .28 : noise(u / 6, v / 4, 4) > .66 ? [-.02, m.brass] : (noise(u / 5, v / 3, 8) - .5) * .3 }); }),
    onTorso: c => { const { S, m, LL, TT } = c; S.tube([[-3, -LL + 1, 5, 16.5], [5, -LL - TT * .44, 8, 18.6], [12, -LL - TT * .84, 6, 18]], m.leather, { tex: (u, v) => v > .5 ? null : hide(8)(u, v) + (u % 15 < 1.5 ? -.24 : 0) }); strap({ ...c, B: .56 }, m.leather, 3); tufts(S, [[-15, -LL - TT * .96, 16, 4], [4, -LL - TT * .86, 25, 4], [24, -LL - TT * .98, 14, 4]], 22, 11, 130, 60, 2.6, m.fur, 6, { mess: .6 }); },
    waist: c => { const { S, m, LL } = c; cloth(S, -17, 21, -LL, 24, 10, m.cloth, { sway: c.sway, wave: i => c.wave(i, 2), n: 7, torn: .55, round: 9 }); belt({ ...c, B: .6 }, m.leather, 0, 2, 4); S.ball(3, -LL + 3, 25, 4, 4.2, 3, 0, m.wrap); S.ball(1.8, -LL + 2.6, 28, 1, 1.2, 1, 0, m.dark); S.ball(4.6, -LL + 2.6, 28, 1, 1.2, 1, 0, m.dark); },
    sleeve: (c, q) => { c.S.tube([[L(q.ex, q.hx, .4), L(q.ey, q.hy, .4), q.z + 9, q.r[3] * 1.12], [L(q.ex, q.hx, .96), L(q.ey, q.hy, .96), q.z + 13, q.r[4] * 1.2]], q.far ? c.m.wrap : c.m.leather, { tex: wrapT(4.4) }); }, legging: (c, q) => { c.S.tube([[L(q.kx, q.fx, .4), L(q.ky, q.fy, .4), q.z + 3, q.r[3] * 1.12], [q.fx, q.fy - 3, q.z + 3, q.r[4] * 1.2]], c.m.wrap, { tex: wrapT(4.4) }); },
    shoulder: c => { for (const i of [1, 0]) c.S.ball(-10 - i * 2, -c.LL - c.TT + 7 + i * 6, 24 - i, 12.4 - i, 7.4, 9, -.3, c.m.iron, { tex: (u, v) => v > .3 ? -.24 : (noise(u * 3, v * 3, 5) > .6 ? [0, c.m.leather] : .02) }); c.S.spike(-15, -c.LL - c.TT + 2, 30, -122 * D, 12, 3.2, c.m.claw); },
    head: (c, O) => { const { S, m, p } = c, k = 1.16, sk = m.face, t = SKIN.skin(4), B = (x, y, z, a, b, d, r, M, q) => S.ball(x * k, y * k, z * k, a * k, b * k, d * k, r * D, M, q), T = (P, M, q) => S.tube(P.map(e => e.map(v => v * k)), M, q), j = O * 6;
      const ear = (x, y, x1, y1, z, w, d) => S.blade(x * k, y * k, x1 * k, y1 * k + c.wave(1, 1.2), z * k, (f, s, u) => w * k * (f < .25 ? .6 + f * 1.8 : 1.4 * (1 - f) ** .8) - (z > 0 && s > 0 && abs(f - .5) < .08 ? 3 : 0), sk, { tex: (u, v, W, e) => e > 2.2 ? -.26 + d : .1 + d }); ear(8, -17, 30, -33, -6, 6, -.08);
      T([[-10, 12, -4, 7.4], [0, -3, 0, 7.4]], sk, { tex: () => -.14 }); B(3, -19, 4, 16.4, 13.4, 14, -10, sk, { tex: t.ball }); B(11, -12, 8, 12, 9.4, 11, 10, sk, { join: 1, tex: t.ball }); T([[3, -6 + j * .5, 10, 5], [13, -2.4 + j, 13, 5], [23, -4.6 + j, 10, 3.8]], sk, { join: 1, tex: () => -.04 });
      if (O > .15) B(17, -6 + j * .5, 17, 7.4, 1.6 + j * .5, 5, 4, m.dark); else T([[9, -6.4, 18.6, 1.1], [18, -6.2, 19, 1.2], [26, -7.6, 14, 1]], m.dark); for (let i = 0; i < 4; i++) S.spike((11 + i * 4) * k, (-6.8 + (O > .15 ? 0 : .6)) * k, (19.6 - i) * k, 92 * D, (O > .15 ? 4 : 2.8) * k, 1.1 * k, m.tooth); for (const x of [13, 22]) S.spike(x * k, (-4 + j) * k, 19 * k, -86 * D, 5 * k, 1.4 * k, m.tooth, { bend: -.2 });
      T([[19, -15.6, 16, 2], [25, -12, 18, 3.2], [30, -7.4, 17, 2.9], [30.4, -4.6, 17, 1.5]], sk, { tex: u => (u % 5 < 1.2 ? -.18 : u > 9 ? .06 : -.08) }); B(26, -8, 20, 1.2, 1, 1, 0, m.dark);
      for (const [x, z, w] of [[11.6, 18, 4], [21.6, 15.4, 2.2]]) { B(x, -16.4, z, w + .9, 3.2, 2, 10, m.dark); if (!p.shut && !(p.down > .6)) { B(x + .2, -16, z + 1.8, w * .9, 2.1, 1.4, 10, m.eye); B(x + w * .3, -16, z + 3, .9, 1.9, 1, 0, m.dark); } } T([[4, -22.6, 17, 2.2], [11, -20.8, 19.6, 2.5], [17, -18.4, 19, 2]], sk, { tex: () => -.16 }); T([[19.6, -18.8, 17.4, 1.8], [25, -21.4, 13, 1.6]], sk, { tex: () => -.16 });
      for (const [x, y] of [[4, -10], [7, -7.6]]) B(x, y, 17.4, 1.3, 1.2, 1.2, 0, sk, { tex: () => .22 }); ear(1, -17, -29, -28, 18, 7, 0); T([[-13, -19.6, 20.4, 1.4], [-14.6, -15.6, 21.4, 1.6], [-13, -12.4, 20.4, 1.2]], m.brass); tufts(S, [[-9 * k, -30 * k, 7, 3], [4 * k, -33 * k, 8, 3]], 9, 9 * k, -168, -104, 2 * k, m.hair, 4, { mess: .6 }); S.mark(30 * k, -6 * k); } }),
  // a normal grey wolf that comes towards us at an angle: chest and head near, back legs further away (higher and smaller), one paw lifted, back arched over the shoulders
  Wolf: p => four(p, { ...wolf, H: 80, k: .56, x: -6, farUp: 9, pawAt: [25, -17], legR: .84, headA: 0, apart: 15, muscle: 0, stride: 17, footK: 1.1,
    joints: { h: [[-40, -80, 16], [-30, -58, 11.6], [-49, -40, 6.4], [-42, -22, 5.8]], f: [[30, -70, 17], [27, -42, 10.6], [35, -22, 7.2], [33, -7, 6.8]] },
    body: [[-46, -84, -8, 14], [-27, -87, -4, 15.4], [-2, -85, 2, 18.6], [24, -78, 7, 24], [37, -74, 10, 22]], neck: [[34, -88, 9, 18], [50, -94, 15, 15.4], [64, -95, 20, 13.6]], tail: [[-54, -88, -10, 5.6], [-68, -82, -9, 7.6], [-82, -68, -8, 9], [-93, -54, -8, 7], [-101, -44, -8, 2.4]],
    mats: K('0b0c10 1a1c22 30333b 4a4d55 696b70 8c8c8a b0ada4 d4cfc2', { far: C('0b0c10 17191f 282b32 3d4047 55585e 727374'), fur: C('0b0b0f 1d1e24 383a42 5c5e64 898a8a b8b5ab dcd8ca'), pale: C('1e1c1c 443f3c 746d64 a69d8e d2c9b6 f4eedd'), back: C('08080b 131419 23252c 393c44 585b62 80827f'), pink: C('2a1618 5a3434 8a5a52'), eye: { r: C('b87814 f0c040 fff4b0'), glow: .5 }, nose: C('08080a 1a1a1e 4a4a50') }),
    bodyTex: c => { const f = SKIN.fur(1); return (u, v, r) => { const n = noise(u / 6, v * 3, 5) * .3; return v < -.36 + n ? [f(u, v, r), c.m.back] : v > .46 + n ? [f(u, v, r) - .04, c.m.pale] : f(u, v, r); }; }, neckTex: c => { const f = SKIN.fur(5); return (u, v, r) => { const n = noise(u / 5, v * 3, 8) * .3; return v < -.3 + n ? [f(u, v, r), c.m.back] : v > .3 + n ? [f(u, v, r), c.m.pale] : f(u, v, r); }; },
    tailTip: (c, e, T) => { for (let i = 0; i < 24; i++) { const q = T[Math.min(T.length - 1, floor((.15 + i / 28) * T.length))]; c.S.spike(q[0] + (hash(i, 1) - .5) * q[3], q[1] + (hash(i, 7) - .3) * q[3], q[2] + hash(i, 2) * 6, Math.atan2(q.ty, q.tx) + (hash(i, 3) - .5) * .8, 11 + hash(i, 4) * 6, 2.4, i > 16 ? c.m.back : c.m.fur, { bend: (hash(i, 5) - .5) * .5, tex: () => (hash(i, 6) - .5) * .34 }); } },
    onBody: c => { mane(c, c.B, .1, .98, 20, 9, { r: 2.4, m: c.m.back }); const f = SKIN.fur(1); c.S.ball(-38, -80, 12, 17, 19, 9, 14, c.m.skin, { join: 1, tex: (u, v, w, x, y) => (noise((x + y * .7) / 2.2, (y - x * .5) / 7, 3) - .5) * .7 - .16 - (u < -.4 ? .14 : 0) }); c.S.ball(26, -76, 20, 14, 19, 8, -16, c.m.skin, { join: 1, tex: (u, v, w, x, y) => (noise((x - y * .5) / 2.2, (y + x * .3) / 7, 6) - .5) * .7 - .1 }); fur(c, [[30, -66, 28, 5], [38, -60, 30, 5]], 10, 9, 118, 80, 2.2, c.m.fur, 6); }, mane: (c, C0) => { mane(c, C0, 0, .8, 10, 11, { r: 2.4, m: c.m.back }); const q = (x, y, z, r) => [...c.H(x, y), z, r]; fur(c, [q(44, -74, 30, 5), q(54, -72, 32, 5), q(64, -80, 32, 4)], 18, 11, 118, 72, 2.4, c.m.pale, 4); fur(c, [q(38, -96, 24, 5), q(44, -84, 28, 5), q(48, -74, 30, 5)], 18, 12, 146, 100, 2.4, c.m.fur, 9); },
    // head from the front at an angle: both eyes, both ears, the muzzle comes towards us
    head: H((c, O) => { const { S, m, p } = c, k = 1.02, B = (x, y, z, a, b, d, t, M, q) => S.ball(x * k, y * k, z * k, a * k, b * k, d * k, t * D, M, q), T = (P, M, q) => S.tube(P.map(e => e.map(v => v * k)), M, q), f = SKIN.fur(7, .7), j = O * 9;
      for (const [x, x1, y1, z, w, M] of [[13, 19, -40, 2, 6.2, m.back], [-5, -8, -41, 8, 7, m.skin]]) { S.blade(x * k, -21 * k, x1 * k, y1 * k, z * k, t => w * k * (1 - t) ** .7 + .4, M, { tex: () => .02 }); S.blade((x + 1) * k, -23 * k, (x1 + .6) * k, (y1 + 5) * k, (z + 1.6) * k, t => w * .5 * k * (1 - t) ** .8, m.pink, { tex: () => -.05 }); }
      tufts(S, [[-8 * k, -14 * k, 8 * k, 4], [-6 * k, -4 * k, 10 * k, 4], [2 * k, 2 * k, 12 * k, 4]], 14, 11 * k, 176, 96, 2.6 * k, m.fur, 5, { mess: .5 }); tufts(S, [[20 * k, -12 * k, 4 * k, 3], [20 * k, -4 * k, 6 * k, 3]], 6, 7 * k, 10, 60, 2.2 * k, m.pale, 7);
      B(6, -14, 6, 14.4, 12.4, 12, 8, m.skin, { tex: f.ball }); B(3, -6, 10, 10, 7.6, 8, 24, m.pale, { tex: f.ball }); B(17, -7, 9, 5.4, 6, 6, 0, m.pale, { tex: f.ball }); T([[4, -23, 14, 3.4], [10, -16, 18, 3.6], [15, -10, 21, 3]], m.back, { tex: () => .1 });
      T([[8, -1 + j * .4, 14, 5.4], [16, 3 + j * .8, 20, 4.6], [22, 4 + j, 23, 3.2]], m.pale, { tex: () => -.1 }); if (O > .12) { T([[10, -2 + j * .3, 18, 4], [20, 1 + j * .7, 24, 3]], m.mouth); T([[12, -1 + j * .5, 20, 1.6], [21, 1 + j * .8, 26, 1.6]], m.tongue); }
      T([[8, -9, 14, 7.4], [16, -5, 21, 5.8], [23, -1.4, 26, 4.4]], m.skin, { tex: (u, v) => v > .1 ? [.02, m.pale] : v < -.3 ? [.1, m.back] : .04 }); B(25.4, -2.6, 30, 3.8, 3, 3, 10, m.nose, { tex: (u, v) => u < 0 && v < -.2 ? .5 : 0 });
      if (O > .12) for (const [x, y, l] of [[12, 0, 4], [16, 2, 3], [20, 3, 7], [24, 3, 4]]) { S.spike(x * k, y * k, 30 * k, 92 * D, l * k, 1.3 * k, m.tooth); if (l < 7) S.spike(x * k, (y + j * .9 + 2) * k, 27 * k, -88 * D, 4 * k, 1.1 * k, m.tooth); } else T([[9, -1.6, 22, .8], [17, 1.6, 27, .8], [23, 2.6, 29, .7]], m.dark);
      for (const [x, y, z, w] of [[4.4, -15, 18.6, 3], [17, -14, 16, 2.1]]) { B(x, y, z, w + 1.2, 2.5, 2, x < 9 ? 24 : -18, m.dark); if (!p.shut && !(p.down > .6)) { B(x + .3, y + .1, z + 1.8, w, 1.6, 1.4, x < 9 ? 24 : -18, m.eye); B(x + .9, y + .1, z + 3, .8, 1.4, 1, 0, m.dark); } } T([[-1, -19.6, 18, 1.9], [4, -18.6, 20, 2.2], [9, -15.6, 21, 1.8]], m.fur, { tex: () => .1 }); T([[14, -16, 19, 1.7], [18, -17.8, 17, 1.8], [21, -18.4, 13, 1.4]], m.fur, { tex: () => .1 }); }, 12) }),
  'Red Dragon Wyrmling': p => pup(p, 'Red'),
};
