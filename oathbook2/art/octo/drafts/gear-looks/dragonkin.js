// Dragonborn: every dragon ancestor has its own scales, horns, face and tail, like the small dragons of the game
import { D } from './parts.js';
import { hideOf, patch } from './parts.js';
const { sin, cos, abs } = Math, C = s => s.split(' ').map(q => '#' + q);
const pale = C('1e1716 473a30 7d6a50 b49e74 e0cc98 fbf2d2'), dusk = C('0e0a0e 241c22 40343a 665658 94827a c8b8a0');
// skin from dark to light, belly, skin of the frill, horns, eyes; long: snout, wide: cheeks and jaw
export const LINES = {
  Red: { skin: C('12050a 2a0810 4a0c14 741418 9c2220 c03a2a de6a44 f8b488'), belly: C('1e0e0a 48200f 7c3c18 b06428 dc9644 f8cc80'), web: C('1a060c 380c14 5e1618 8a281c b84826 dc7a3c'), horn: dusk, eye: C('e08a10 ffe050 fffde0'), wide: 1.1, long: 1, frill: 1, tail: 'spade' },
  Gold: { skin: C('140c08 30200c 5a3e10 8c6618 b88a28 dab444 f6da7c fff6c8'), belly: C('241810 54381a 8c6428 c0963e e8c668 fdeea8'), web: C('200a0a 4a1414 7a2418 a84020 d0702c f0a850'), horn: pale, eye: C('c04a10 ffb040 fffbe0'), wide: .96, long: 1.1, frill: 0, tail: 'fin' },
  Black: { skin: C('07070b 0f1016 191b23 272a34 3a3e49 565b62 82877e c4c2a6'), belly: C('12110f 2a2a20 4a4a32 72704a a09a68 d0c890'), web: C('0a080e 17131f 2a2236 43344c 654c62 8c6e78'), horn: pale, eye: C('4a9a18 a8f03a f0ffb0'), wide: .86, long: 1.12, frill: 0, tail: 'barbs' },
};
const ring = u => (u / 3 | 0) & 1 ? .07 : -.14;
// horns: [x, y, z, angle, length, thick, bend]; the far one first
const HORNS = {
  Red: [[12, -23, 1, -118, 24, 3.4, -.5], [-3, -22, 10, -146, 31, 4.6, .5], [-8, -13, 11, -178, 13, 3, -.4], [-7, -5, 11, 164, 9, 2.4, -.4]],
  Gold: [[10, -24, 1, -140, 22, 2.8, -.3], [-3, -22, 10, -160, 32, 3.8, -.45], [-7, -14, 11, 178, 19, 2.8, -.4]],
  Black: [[13, -21, 0, -120, 24, 3.4, 1.9], [-6, -17, 11, -150, 36, 4.4, 2.1]],
};
export const kinHead = line => (c, O) => {
  const q = LINES[line], { S, m, p } = c, k = 1.2, w = q.wide, l = q.long, B = (x, y, z, a, b, d, t, M, o) => S.ball(x * k, y * k, z * k, a * k, b * k, d * k, t * D, M, o), T = (L, M, o) => S.tube(L.map(e => e.map(v => v * k)), M, o), sp = (x, y, z, a, n, r, M, o) => S.spike(x * k, y * k, z * k, a * D, n * k, r * k, M, o), pt = (sd, R, f = 0) => { const g = patch(S, 3.4, sd, R * k); return { tex: (u, v) => g(u, v) * .8 + f }; }, sc = hideOf(S, 9, m.belly, 3.4, 5), j = O * 9, blind = p.shut || p.down > .6, X = x => 5 + (x - 5) * l;
  // neck with belly plates in front
  T([[-13, 15, -3, 11], [-5, 4, 0, 9.6], [0, -5, 1, 9.4]], m.skin, { tex: hideOf(S, 9, m.belly, 4, 3) }); T([[-1, 13, 7, 6.4], [5, 4, 9, 5.6], [6, -3, 9, 4.6]], m.belly, { tex: u => { const f = u * S.k / 2.6 % 1; return f < .32 ? -.28 : .05; } });
  const [far, ...near] = HORNS[line]; sp(...far.slice(0, 6), m.hornM, { bend: far[6], tex: ring });
  if (q.frill) { const F = [0, 1, 2, 3].map(i => { const a = (-196 + i * 21) * D, n = 15 - abs(i - 1.4) * 2; return [[-4, -8 + i * 1.6, 6], [-4 + cos(a) * n * .6, -8 + i * 1.6 + sin(a) * n * .6, 7], [-4 + cos(a) * n, -8 + i * 1.6 + sin(a) * n, 5]].map(e => e.map(v => v * k)); }); S.web(F, m.web, { sag: .2, bulge: 2 }); for (const [a, , b] of F) S.tube([[...a, 1.7], [b[0], b[1], b[2] + 2, .6]], m.hornM); }
  if (line === 'Gold') for (const [y, a, n] of [[-9, -186, 19], [-3, -206, 16]]) S.blade(-3 * k, y * k, (-3 + cos(a * D) * n) * k, (y + sin(a * D) * n) * k, 9 * k, t => 4.6 * k * (t < .3 ? .5 + t * 1.6 : 1 - (t - .3) * 1.3) + .3, m.web, { tex: (u, v) => abs(v) < 1 ? .22 : (u / 3 | 0) & 1 ? .04 : -.08 });
  // skull, cheek, jaw, mouth and the snout, turned a little to us
  B(4, -14, 4, 13.4 * (w * .4 + .6), 11.6, 11, 8, m.skin, pt(4, 12)); if (line === 'Black') { B(0, -7, 8, 6.6, 5.6, 6, 20, m.skin, pt(6, 8, -.2)); } else B(0, -7, 8, 8.2 * w, 7 * w, 8, 20, m.skin, pt(6, 8, -.06)); B(17, -8, 7, 5.2 * w, 5.8, 6, 0, m.skin, pt(7, 6, -.1));
  T([[5, -1 + j * .35, 11, 5.8 * w], [X(14), 3 + j * .8, 18, 5 * w], [X(21), 3.8 + j, 21, 3.6 * w]], m.skin, { tex: (u, v) => v > .1 ? [(u * S.k / 2.4 | 0) & 1 ? .06 : -.08, m.belly] : -.1 });
  if (O > .1) { T([[8, -2 + j * .3, 16, 4.4], [X(18), 1 + j * .7, 23, 3.8]], m.mouth); T([[11, -1 + j * .55, 19, 1.6], [X(20), 1 + j * .85, 25, 1.5]], m.tongue); }
  T([[5, -10, 11, 8 * w], [X(14), -6.4, 19, 6.9 * w], [X(22), -3, 25, 5.6 * w]], m.skin, { tex: (u, v, r) => sc(u, v, r) * .8 + (v < -.4 ? .1 : 0) }); T([[8, -13, 18, 2.2], [X(15), -10, 25, 2.2], [X(22), -7, 29, 1.7]], m.skin, { tex: () => .12 });
  for (const [x, y] of [[21, -5], [26, -4.4]]) B(X(x), y, 31, 1.4, 1.2, 1, 0, m.dark); if (line === 'Red') sp(X(23.6), -7.6, 28, -76, 5.4, 2.1, m.hornM);
  for (const [x, y, n] of [[9, 1, 2], [12.4, 2.2, 4.4], [16, 3, 2], [22.6, 3.2, 3.8]]) sp(X(x), y, 31, 92, n, 1.15, m.tooth); if (O > .16) for (const [x, n] of [[11, 3], [15, 4.4], [21, 4]]) sp(X(x), 1.6 + j * (.5 + (x - 8) * .03), 27, -88, n, 1.2, m.tooth);
  for (const [x, y, z, a, t] of [[5.4, -13.4, 19, 3.8, 16], [18.6, -12.8, 18, 2.3, -16]]) { B(x, y, z, a + 1.2, 3.6, 2, t, m.dark); if (!blind) { B(x + .4, y, z + 2, a - .2, 2.6, 1.4, t, m.eye); B(x + (x < 9 ? 1.4 : .6), y, z + 4, .7, 2.4, 1, 0, m.dark); } }
  T([[-2.6, -20.4, 15, 2], [4, -18.8, 21, 2.5], [11.4, -14.2, 24, 2]], m.skin, { tex: () => .16 }); T([[14.2, -14.6, 24, 1.6], [18.4, -17.6, 21, 1.8], [21.6, -19.4, 14, 1.4]], m.skin, { tex: () => .14 });
  for (const h of near) sp(...h.slice(0, 6), m.hornM, { bend: h[6], tex: ring });
  if (line === 'Red') { for (const [x, y, n] of [[6, 5, 5], [11, 7, 6], [16, 8, 5]]) sp(X(x), y + j * .8, 19, 104, n, 1.9, m.hornM, { bend: .3 }); for (const [x, y, n] of [[3, -25, 6], [9, -23.6, 5]]) sp(x, y, 11, -112, n, 2, m.hornM); }
  if (line === 'Gold') { const s = c.wave(1, 2) + c.sway * -.2; for (const [x, z, n] of [[23, 30, 1]]) S.tube([[X(x) * k, -1 * k, z * k, 1.5], [(X(x) + 5 * n) * k, 7 * k, z * k, 1.3], [(X(x) + 1 * n) * k + s, 16 * n * k, z * k, 1.1], [(X(x) - 5 * n) * k + s * 1.6, 23 * n * k, z * k, .6]], m.belly, { tex: () => .14 }); sp(8, 6, 14, 122, 11, 3, m.belly, { bend: .4 }); S.web([[[-3, -24, 7], [-6, -33, 7]], [[-10, -20, 6], [-19, -28, 6]], [[-14, -8, 4], [-25, -12, 4]], [[-15, 6, 2], [-25, 5, 2]]].map(L => L.map(P => P.map(v => v * k))), m.web, { sag: .24, bulge: 1, tex: (s, t) => (abs(t - .5) > .4 ? .16 : -.04) - s * .1 }); }
  if (line === 'Black') { T([[-2, -9, 15, 1.2], [4, -5.6, 18, 1.3], [10, -5, 21, 1.1]], m.skin, { tex: () => .2 }); for (const [x, y, n] of [[-7, -10, 7], [-9, -4, 6], [-11, 3, 6]]) sp(x, y, 11, 176, n, 1.9, m.hornM, { bend: -.3 }); sp(X(20), 7 + j, 22, 112, 5, 1.6, m.hornM, { bend: .3 }); }
  S.mark(20 * k, -5 * k);
};
export const kinTail = line => c => { const { S, m } = c, w = i => c.wave(i, 2.4) + c.sway * .3, P = [[-8, -c.LL - 2, -8, 9.4], [-24, -c.LL + 14, -10, 8.2], [-42, -c.LL + 26 + w(1), -10, 6.4], [-60, -c.LL + 24 + w(2), -8, 4.4], [-74, -c.LL + 12 + w(3), -6, 2]], [x, y] = P[4], t = LINES[line].tail;
  S.tube(P, m.skin, { tex: hideOf(S, .35, m.belly, 4, 2) }); for (let i = 0; i < (t === 'fin' ? 0 : 6); i++) { const f = .5 + i * .62, a = P[f | 0], b = P[Math.min(4, (f | 0) + 1)], g = f % 1; S.spike(a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g - (a[3] + (b[3] - a[3]) * g) * .8, -6, (-128 - i * 6) * D, 8 - i * .7, 2.3, m.hornM, { bend: -.4 }); }
  if (t === 'spade') S.blade(x + 5, y + 4, x - 13, y - 17, -4, u => 7.6 * (u < .35 ? u * 2.7 : 1.5 - u * 1.42), m.hornM, { tex: (u, v) => abs(v) < 1 ? .2 : -.04 }); if (t === 'barbs') for (const [a, n] of [[-128, 17], [-92, 11], [-170, 11]]) S.spike(x, y, -4, a * D, n, 2.4, m.hornM, { bend: .3 });
  if (t === 'fin') S.web([[[-40, -c.LL + 20 + w(1), -9], [-44, -c.LL + 10 + w(1), -9]], [[-58, -c.LL + 20 + w(2), -7], [-61, -c.LL + 5 + w(2), -7]], [[x + 4, y + 4, -5], [x - 3, y - 13, -5]], [[x, y, -5], [x - 9, y - 21, -5]]], m.web, { sag: .2, bulge: 1, tex: (s, u) => (abs(u - .5) > .38 ? .18 : -.02) }); };
