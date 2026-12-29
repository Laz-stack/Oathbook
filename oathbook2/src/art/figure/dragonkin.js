// Dragonborn: every dragon ancestor has its own scales, horns, face and tail, like the small dragons of the game
import { D, hideOf, patch } from './parts.js';
import { hex, rgb, mix } from './colour.js';
const { sin, cos, abs, max } = Math, C = s => s.split(' ').map(q => '#' + q);
const pale = C('1e1716 473a30 7d6a50 b49e74 e0cc98 fbf2d2'), dusk = C('0e0a0e 241c22 40343a 665658 94827a c8b8a0'), sand = C('1c110e 40281e 6e4830 a07048 cfa068 f0d49c'), frost = C('1a2438 3e567a 7098b8 a8cee0 dcf4f6 ffffff');
// skin from dark to light, belly, skin of the frill, horns, eyes; long: snout, wide: cheeks and jaw
export const LINES = {
  Red: { skin: C('12050a 2a0810 4a0c14 741418 9c2220 c03a2a de6a44 f8b488'), belly: C('1e0e0a 48200f 7c3c18 b06428 dc9644 f8cc80'), web: C('1a060c 380c14 5e1618 8a281c b84826 dc7a3c'), horn: dusk, eye: C('e08a10 ffe050 fffde0'), wide: 1.1, long: 1, tail: 'spade' },
  Gold: { skin: C('140c08 30200c 5a3e10 8c6618 b88a28 dab444 f6da7c fff6c8'), belly: C('241810 54381a 8c6428 c0963e e8c668 fdeea8'), web: C('200a0a 4a1414 7a2418 a84020 d0702c f0a850'), horn: pale, eye: C('c04a10 ffb040 fffbe0'), wide: .96, long: 1.1, tail: 'fin' },
  Black: { skin: C('07070b 0f1016 191b23 272a34 3a3e49 565b62 82877e c4c2a6'), belly: C('12110f 2a2a20 4a4a32 72704a a09a68 d0c890'), web: C('0a080e 17131f 2a2236 43344c 654c62 8c6e78'), horn: pale, eye: C('4a9a18 a8f03a f0ffb0'), wide: .86, long: 1.12, tail: 'barbs' },
  Blue: { skin: C('070a18 0d1630 152950 204478 33689e 5a95bf 98c6d8 dcf2ee'), belly: C('1a1412 3c2e28 695440 9a8060 c9b083 eedcb0'), web: C('0c0a1c 1b1738 33285a 503c78 785a94 a886ac'), horn: dusk, eye: C('b87a10 ffd040 fffbd0'), wide: 1.12, long: .96, tail: 'barbs' },
  Green: { skin: C('070d0c 0e1c16 173020 264b2a 3f6c34 649044 9cb65c dcdf98'), belly: C('16140c 343018 5c5424 8a7e38 bbac58 e6d88c'), web: C('1a100a 3a2210 684018 9a6424 c88e38 ecc068'), horn: pale, eye: C('c04010 ff9a30 fff0a0'), wide: .82, long: 1.2, tail: 'leaf' },
  White: { skin: C('101626 22304a 3e5474 66829e 96b0c2 c0d4da e2eeea ffffff'), belly: C('1c2230 3e4a5c 6e7c8c a0acb4 ccd4d4 f2f6f0'), web: C('141a30 2a3656 4a5e84 7690b0 a6bcce d6e4e6'), horn: frost, eye: C('1a78c8 6ad0ff f0ffff'), wide: 1.14, long: .84, tail: 'ice' },
  Brass: { skin: C('120d0a 2a1d10 4c3416 76521f a5782e cea04a ecca7c fff2c0'), belly: C('20140e 4a2e18 7e5426 b0803c dcb060 f8dc98'), web: C('14100a 2c2c1a 46502c 66784a 90a272 c0cca0'), horn: pale, eye: C('2a7a48 70e090 f0ffe0'), wide: 1, long: .94, tail: 'none' },
  Bronze: { skin: C('0c0a0a 1e1610 382818 543e22 76592e 9c7c42 c8a868 f0deaa'), belly: C('181210 3c2a1a 6a4c28 9a763e c8a45e eed496'), web: C('08120f 122a24 204a3e 366e5a 5c967a 96c0a0'), horn: dusk, eye: C('187a68 40e0b8 e8fff0'), wide: 1.02, long: 1.04, tail: 'fin' },
  Copper: { skin: C('110a0a 2a1512 4e261a 7a3e24 aa5e32 d08648 ecb476 ffe4b8'), belly: C('1c100e 44241a 784228 ac6a40 d89a64 f6cc98'), web: C('0c1210 1c2c26 30503f 4e7a5c 7ca480 b2cca6'), horn: sand, eye: C('1a8a8a 50e4e0 eaffff'), wide: 1.12, long: .9, tail: 'club' },
  Silver: { skin: C('0e1018 1e2430 36404e 58646f 828e96 aeb8ba d8dedb ffffff'), belly: C('181c26 363e4c 626c78 949ea4 c6cccc f2f4ee'), web: C('12102a 28244e 463e7a 6a62a4 968ec4 c8c2e2'), horn: dusk, eye: C('4a5ad8 a0b4ff ffffff'), wide: .92, long: 1.02, tail: 'fork' },
};
// which dragon somebody comes from. Townspeople never chose one: their name decides
export const kinOf = h => LINES[h.pick?.line?.[0]] ? h.pick.line[0] : h.folk ? Object.keys(LINES)[[...(h.name || '')].reduce((a, c) => a * 7 + c.charCodeAt(0) & 1023, 3) % 10] : 'Red';
// eight shades of the same ancestor for the looks page: [mixed with, how much]. The third, where every new hero starts, is the pure colour
const SHADE = [['#d8d0c0', .13], ['#000000', .2], null, ['#6a6470', .24], ['#c86a30', .13], ['#3a5a9a', .14], ['#8a3a5a', .14], ['#4a6a3a', .15]], blend = (c, i) => { const q = SHADE[i % 8]; return q ? mix(c, q[0], q[1]) : rgb(c); };
export const shades = line => SHADE.map((_, i) => hex(blend((LINES[line] || LINES.Red).skin[4], i)));
export const rampOf = (line, i) => LINES[line].skin.map((c, n) => n < 2 ? c : hex(blend(c, i)));
const ring = u => (u / 3 | 0) & 1 ? .07 : -.14;
// horns: [x, y, z, angle, length, thick, bend]; the far one first
const HORNS = {
  Red: [[12, -23, 1, -118, 24, 3.4, -.5], [-3, -22, 10, -146, 31, 4.6, .5], [-8, -13, 11, -178, 13, 3, -.4], [-7, -5, 11, 164, 9, 2.4, -.4]],
  Gold: [[10, -24, 1, -140, 22, 2.8, -.3], [-3, -22, 10, -160, 32, 3.8, -.45], [-7, -14, 11, 178, 19, 2.8, -.4]],
  Black: [[13, -21, 0, -120, 24, 3.4, 1.9], [-6, -17, 11, -150, 36, 4.4, 2.1]],
  Blue: [[-3, -20, 10, -158, 15, 3, -.4], [-7, -13, 11, 180, 11, 2.6, -.3]],
  Green: [[-5, -17, 10, -166, 17, 2.8, .5]],
  White: [[-5, -21, 9, -160, 11, 3, -.2], [-9, -15, 11, -176, 11, 3, -.2], [-10, -8, 11, 170, 10, 2.8, -.2], [-9, -1, 11, 154, 9, 2.5, -.2]],
  Brass: [],
  Bronze: [[9, -24, 1, -142, 22, 3.4, .5], [-4, -21, 10, -160, 28, 4, .55], [-8, -14, 11, -176, 21, 3.2, .4], [-9, -7, 11, 168, 14, 2.6, .3]],
  Copper: [[9, -23, 1, -160, 22, 5, -.3], [-4, -19, 11, -170, 27, 5.8, -.3]],
  Silver: [[9, -24, 1, -118, 22, 3.2, -.7], [-4, -21, 10, -132, 29, 4, -.75]],
};
export const kinHead = line => (c, O) => {
  const q = LINES[line], { S, m, p } = c, k = 1.2, w = q.wide, l = q.long, B = (x, y, z, a, b, d, t, M, o) => S.ball(x * k, y * k, z * k, a * k, b * k, d * k, t * D, M, o), T = (L, M, o) => S.tube(L.map(e => e.map(v => v * k)), M, o), sp = (x, y, z, a, n, r, M, o) => S.spike(x * k, y * k, z * k, a * D, n * k, r * k, M, o), pt = (sd, R, f = 0) => { const g = patch(S, 3.4, sd, R * k); return { tex: (u, v) => g(u, v) * .8 + f }; }, sc = hideOf(S, 9, m.belly, 3.4, 5), j = O * 9, blind = p.shut || p.down > .6, X = x => 5 + (x - 5) * l;
  // neck with belly plates in front
  T([[-13, 15, -3, 11], [-5, 4, 0, 9.6], [0, -5, 1, 9.4]], m.skin, { tex: hideOf(S, 9, m.belly, 4, 3) }); T([[-1, 13, 7, 6.4], [5, 4, 9, 5.6], [6, -3, 9, 4.6]], m.belly, { tex: u => { const f = u * S.k / 2.6 % 1; return f < .32 ? -.28 : .05; } });
  const near = HORNS[line].filter(h => h[2] > 4); for (const h of HORNS[line]) if (h[2] < 5) sp(...h.slice(0, 6), m.hornM, { bend: h[6], tex: ring });
  const fan = (P, k2 = 1, z = 6, tex) => S.web(P.map(L => L.map(([x, y]) => [x * k * k2, y * k * k2, z * k])), m.web, { sag: .24, bulge: 1.4, tex: tex || ((s, t) => (abs(t - .5) > .4 ? .16 : -.04) - s * .1) }), ribs = (P, M, r = 1.5) => { for (const [[a, b], [e, f]] of P) T([[a, b, 8, r], [e, f, 7, .5]], M); };
  if (line === 'Blue') { const P = [[[-3, -14], [-14, -31]], [[-5, -11], [-25, -25]], [[-6, -7], [-28, -12]], [[-5, -3], [-22, 1]]]; fan(P); ribs(P, m.skin, 1.8); }
  if (line === 'Bronze') { const P = [[[-3, -6], [-21, -9]], [[-3, -3], [-22, 0]], [[-2, 0], [-18, 8]], [[0, 2], [-11, 13]]]; fan(P); ribs(P, m.hornM, 1.4); }
  if (line === 'Green') { const P = [[[11, -22], [15, -30]], [[5, -25], [4, -40]], [[-2, -25], [-9, -41]], [[-8, -20], [-21, -34]], [[-11, -13], [-25, -20]], [[-12, -3], [-23, -5]]]; fan(P); ribs(P, m.skin, 1.5); }
  if (line === 'White') { const P = [[[9, -23], [8, -30]], [[2, -25], [-4, -35]], [[-5, -22], [-15, -32]], [[-10, -15], [-20, -21]]]; fan(P); }
  if (line === 'Silver') { const P = [[[-5, -12], [-17, -17]], [[-7, -7], [-23, -7]], [[-7, -2], [-23, 4]], [[-6, 4], [-19, 14]]]; fan(P); ribs(P, m.skin, 1.3); }
  if (line === 'Brass') { for (const [x, y, a, n, w2] of [[8, -20, -112, 21, 5], [-1, -21, -138, 25, 6.4], [-6, -14, -168, 25, 6.6], [-5, -6, 166, 20, 5.4]]) S.blade(x * k, y * k, (x + cos(a * D) * n) * k, (y + sin(a * D) * n) * k, 5 * k, t => w2 * k * (t < .5 ? .7 + t * .7 : 1.05 * Math.sqrt(max(0, 1 - ((t - .5) / .5) ** 2))) + .3, m.skin, { tex: (u, v, W, e) => e < 1.2 ? .22 : abs(v) < .8 ? -.2 : (u / 4 | 0) & 1 ? .02 : -.08 }); }
  if (line === 'Red') { const F = [0, 1, 2, 3].map(i => { const a = (-196 + i * 21) * D, n = 15 - abs(i - 1.4) * 2; return [[-4, -8 + i * 1.6, 6], [-4 + cos(a) * n * .6, -8 + i * 1.6 + sin(a) * n * .6, 7], [-4 + cos(a) * n, -8 + i * 1.6 + sin(a) * n, 5]].map(e => e.map(v => v * k)); }); S.web(F, m.web, { sag: .2, bulge: 2 }); for (const [a, , b] of F) S.tube([[...a, 1.7], [b[0], b[1], b[2] + 2, .6]], m.hornM); }
  if (line === 'Gold') for (const [y, a, n] of [[-9, -186, 19], [-3, -206, 16]]) S.blade(-3 * k, y * k, (-3 + cos(a * D) * n) * k, (y + sin(a * D) * n) * k, 9 * k, t => 4.6 * k * (t < .3 ? .5 + t * 1.6 : 1 - (t - .3) * 1.3) + .3, m.web, { tex: (u, v) => abs(v) < 1 ? .22 : (u / 3 | 0) & 1 ? .04 : -.08 });
  // skull, cheek, jaw, mouth and the snout, turned a little to us
  B(4, -14, 4, 13.4 * (w * .4 + .6), 11.6, 11, 8, m.skin, pt(4, 12)); if (line === 'Black') { B(0, -7, 8, 6.6, 5.6, 6, 20, m.skin, pt(6, 8, -.2)); } else B(0, -7, 8, 8.2 * w, 7 * w, 8, 20, m.skin, pt(6, 8, -.06)); B(17, -8, 7, 5.2 * w, 5.8, 6, 0, m.skin, pt(7, 6, -.1));
  T([[5, -1 + j * .35, 11, 5.8 * w], [X(14), 3 + j * .8, 18, 5 * w], [X(21), 3.8 + j, 21, 3.6 * w]], m.skin, { tex: (u, v) => v > .1 ? [(u * S.k / 2.4 | 0) & 1 ? .06 : -.08, m.belly] : -.1 });
  if (O > .1) { T([[8, -2 + j * .3, 16, 4.4], [X(18), 1 + j * .7, 23, 3.8]], m.mouth); T([[11, -1 + j * .55, 19, 1.6], [X(20), 1 + j * .85, 25, 1.5]], m.tongue); }
  T([[5, -10, 11, 8 * w], [X(14), -6.4, 19, 6.9 * w], [X(22), -3, 25, 5.6 * w]], m.skin, { tex: (u, v, r) => sc(u, v, r) * .8 + (v < -.4 ? .1 : 0) }); T([[8, -13, 18, 2.2], [X(15), -10, 25, 2.2], [X(22), -7, 29, 1.7]], m.skin, { tex: () => .12 });
  for (const [x, y] of [[21, -5], [26, -4.4]]) B(X(x), y, 31, 1.4, 1.2, 1, 0, m.dark); if (line === 'Red') sp(X(23.6), -7.6, 28, -76, 5.4, 2.1, m.hornM); if (line === 'Blue') { sp(X(21), -7.4, 28, -88, 17, 4.2, m.hornM, { bend: .5, tex: ring }); sp(X(14.6), -11, 26, -96, 6, 2.2, m.hornM, { bend: .3 }); } if (line === 'Bronze') T([[X(23), -7, 28, 3], [X(28), -3.6, 29, 3], [X(29.4), 2, 28, 1.6]], m.hornM, { tex: () => .06 });
  for (const [x, y, n] of [[9, 1, 2], [12.4, 2.2, 4.4], [16, 3, 2], [22.6, 3.2, 3.8]]) sp(X(x), y, 31, 92, n, 1.15, m.tooth); if (O > .16) for (const [x, n] of [[11, 3], [15, 4.4], [21, 4]]) sp(X(x), 1.6 + j * (.5 + (x - 8) * .03), 27, -88, n, 1.2, m.tooth);
  for (const [x, y, z, a, t] of [[5.4, -13.4, 19, 3.8, 16], [18.6, -12.8, 18, 2.3, -16]]) { B(x, y, z, a + 1.2, 3.6, 2, t, m.dark); if (!blind) { B(x + .4, y, z + 2, a - .2, 2.6, 1.4, t, m.eye); B(x + (x < 9 ? 1.4 : .6), y, z + 4, .7, 2.4, 1, 0, m.dark); } }
  T([[-2.6, -20.4, 15, 2], [4, -18.8, 21, 2.5], [11.4, -14.2, 24, 2]], m.skin, { tex: () => .16 }); T([[14.2, -14.6, 24, 1.6], [18.4, -17.6, 21, 1.8], [21.6, -19.4, 14, 1.4]], m.skin, { tex: () => .14 });
  for (const h of near) sp(...h.slice(0, 6), m.hornM, { bend: h[6], tex: ring });
  if (line === 'Red') { for (const [x, y, n] of [[6, 5, 5], [11, 7, 6], [16, 8, 5]]) sp(X(x), y + j * .8, 19, 104, n, 1.9, m.hornM, { bend: .3 }); for (const [x, y, n] of [[3, -25, 6], [9, -23.6, 5]]) sp(x, y, 11, -112, n, 2, m.hornM); }
  if (line === 'Gold') { const s = c.wave(1, 2) + c.sway * -.2; for (const [x, z, n] of [[23, 30, 1]]) S.tube([[X(x) * k, -1 * k, z * k, 1.5], [(X(x) + 5 * n) * k, 7 * k, z * k, 1.3], [(X(x) + 1 * n) * k + s, 16 * n * k, z * k, 1.1], [(X(x) - 5 * n) * k + s * 1.6, 23 * n * k, z * k, .6]], m.belly, { tex: () => .14 }); sp(8, 6, 14, 122, 11, 3, m.belly, { bend: .4 }); S.web([[[-3, -24, 7], [-6, -33, 7]], [[-10, -20, 6], [-19, -28, 6]], [[-14, -8, 4], [-25, -12, 4]], [[-15, 6, 2], [-25, 5, 2]]].map(L => L.map(P => P.map(v => v * k))), m.web, { sag: .24, bulge: 1, tex: (s, t) => (abs(t - .5) > .4 ? .16 : -.04) - s * .1 }); }
  if (line === 'White') { for (const [x, y, n] of [[5, 6, 7], [9, 8, 8], [13.6, 8.6, 6]]) sp(X(x), y + j * .8, 18, 100, n, 1.8, m.hornM); }
  if (line === 'Green') { for (const [x, n] of [[11, 7], [6, 6]]) sp(X(x), 6 + j * .8, 18, 112, n, 1.7, m.hornM, { bend: .4 }); }
  if (line === 'Brass') { S.blade(X(12) * k, (5 + j * .8) * k, X(7) * k, (17 + j * .8) * k, 19 * k, t => 4 * k * (1 - t * .8), m.skin, { tex: (u, v) => abs(v) < .8 ? .2 : -.1 }); }
  if (line === 'Copper') { T([[-4, -21.6, 16, 3.2], [4, -20.4, 22, 3.8], [12.4, -14.8, 25, 2.8]], m.skin, { tex: (u, v) => v > .3 ? -.2 : .12 }); for (const [x, y, n] of [[2, 5, 7], [7, 7, 7], [12, 8, 6]]) sp(X(x), y + j * .8, 18, 108, n, 2.2, m.hornM, { bend: .4 }); for (const [x, y, a] of [[-6, -9, -186], [-7, -3, -200], [-5, 3, -218]]) S.blade(x * k, y * k, (x + cos(a * D) * 12) * k, (y + sin(a * D) * 12) * k, 11 * k, t => 3.8 * k * (1 - t * .75), m.web, { tex: (u, v) => abs(v) < .8 ? .2 : -.04 }); }
  if (line === 'Silver') { for (const [x, y, n] of [[8, 6, 12], [11.6, 7, 9]]) sp(X(x), y + j * .8, 18, 112, n, 1.9, m.hornM, { bend: .5 }); T([[X(9), -13.4, 25, 1.3], [X(15), -11, 28, 1.4], [X(21), -8, 30, 1.1]], m.web, { tex: () => .1 }); }
  if (line === 'Black') { T([[-2, -9, 15, 1.2], [4, -5.6, 18, 1.3], [10, -5, 21, 1.1]], m.skin, { tex: () => .2 }); for (const [x, y, n] of [[-7, -10, 7], [-9, -4, 6], [-11, 3, 6]]) sp(x, y, 11, 176, n, 1.9, m.hornM, { bend: -.3 }); sp(X(20), 7 + j, 22, 112, 5, 1.6, m.hornM, { bend: .3 }); }
  S.mark(20 * k, -5 * k);
};
export const kinTail = line => c => { const { S, m } = c, w = i => c.wave(i, 2.4) + c.sway * .3, P = [[-8, -c.LL - 2, -8, 9.4], [-24, -c.LL + 14, -10, 8.2], [-42, -c.LL + 26 + w(1), -10, 6.4], [-60, -c.LL + 24 + w(2), -8, 4.4], [-74, -c.LL + 12 + w(3), -6, 2]], [x, y] = P[4], t = LINES[line].tail;
  S.tube(P, m.skin, { tex: hideOf(S, .35, m.belly, 4, 2) }); for (let i = 0; i < (['fin', 'none', 'leaf'].includes(t) ? 0 : 6); i++) { const f = .5 + i * .62, a = P[f | 0], b = P[Math.min(4, (f | 0) + 1)], g = f % 1; S.spike(a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g - (a[3] + (b[3] - a[3]) * g) * .8, -6, (-128 - i * 6) * D, 8 - i * .7, 2.3, m.hornM, { bend: -.4 }); }
  if (t === 'spade') S.blade(x + 5, y + 4, x - 13, y - 17, -4, u => 7.6 * (u < .35 ? u * 2.7 : 1.5 - u * 1.42), m.hornM, { tex: (u, v) => abs(v) < 1 ? .2 : -.04 }); if (t === 'barbs') for (const [a, n] of [[-128, 17], [-92, 11], [-170, 11]]) S.spike(x, y, -4, a * D, n, 2.4, m.hornM, { bend: .3 });
  if (t === 'ice') for (const [a, n] of [[-150, 12], [-122, 17], [-96, 13], [-70, 8]]) S.spike(x, y + 1, -4, a * D, n, 2.6, m.hornM); if (t === 'club') { S.ball(x - 2, y - 2, -4, 7, 6.4, 6, .6, m.hornM, { tex: u => (u * 3 + 9 | 0) & 1 ? .08 : -.14 }); for (const a of [-170, -118, -66]) S.spike(x - 2, y - 2, -3, a * D, 12, 2.4, m.hornM); }
  if (t === 'leaf') S.blade(x + 6, y + 6, x - 14, y - 20, -4, u => 7 * Math.sin(Math.PI * Math.min(1, .12 + u * .88)) + .4, m.web, { tex: (u, v) => abs(v) < 1 ? .24 : (u / 3 | 0) & 1 ? .02 : -.1 }); if (t === 'fork') for (const a of [-160, -92]) S.blade(x + 2, y + 2, x + cos(a * D) * 19, y + sin(a * D) * 19, -4, u => 3.8 * (1 - u * .8), m.web, { tex: (u, v) => abs(v) < .8 ? .2 : -.04 });
  if (t === 'fin') S.web([[[-40, -c.LL + 20 + w(1), -9], [-44, -c.LL + 10 + w(1), -9]], [[-58, -c.LL + 20 + w(2), -7], [-61, -c.LL + 5 + w(2), -7]], [[x + 4, y + 4, -5], [x - 3, y - 13, -5]], [[x, y, -5], [x - 9, y - 21, -5]]], m.web, { sag: .2, bulge: 1, tex: (s, u) => (abs(u - .5) > .38 ? .18 : -.02) }); };
