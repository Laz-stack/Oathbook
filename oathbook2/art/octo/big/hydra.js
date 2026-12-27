import { Sculpt, scales, plates, curve, at, rnd, hash, cells } from './sculpt.js';
const { sin, cos, PI, max, min, abs, floor } = Math, D = PI / 180;
// a serpent head: x,y,z at the back of the skull; a = where it looks; k = size; o = how far the jaws are open
export function head(S, x, y, z, a, k, o, m, sd = 1) { const ca = cos(a), sa = sin(a), P = (u, v, w = 0) => [x + (u * ca - v * sa) * k, y + (u * sa + v * ca) * k, z + w * k], T = (L, mt, op) => S.tube(L.map(([u, v, w, r]) => [...P(u, v, w), r * k]), mt, op), sp = (u, v, w, an, l, r, mt, op) => S.spike(...P(u, v, w), a + an, l * k, r * k, mt, op), sc = scales(3.8, .9, sd), R = rnd(sd);
  // lower jaw
  const jo = o, J = (u, v) => [u * cos(jo) - v * sin(jo), u * sin(jo) + v * cos(jo) + 3];
  T([[...J(-2, 1), -2, 5], [...J(8, 1), -2, 4.2], [...J(18, -.5), -2, 3], [...J(24, -2.5), -2, 1.8]], m.skin, { tex: (u, v, r) => v > .3 ? [plates(3)(u) - .05, m.belly] : sc(u, v, r) });
  if (o > .15) { T([[4, 3.5, -1, 4.5], [...J(10, -2), -1, 3], [...J(17, -3), -1, 1.6]], m.mouth); T([[6, 5, 1, 1.6], [...J(14, -4.5), 1, 1.4], [...J(24, -5), 1, 1.1], [...J(30, -8), 1, .7]], m.tongue); for (const s of [-1.4, 1.4]) T([[...J(29, -7.5), 1, .6], [...J(33, -8 + s), 1, .5]], m.tongue, { join: 1 }); }
  for (let i = 0; i < 6; i++) { const [u, v] = J(9 + i * 2.7, -3 - (i === 5 ? 1 : 0)); sp(u, v, 1, jo - 95 * D + .2, i === 4 ? 5.5 : 2.6 + (i & 1), i === 4 ? 1.3 : .9, m.bone); }
  // skull, snout, brow
  T([[-6, 0, 0, 5.5], [2, -2, 0, 7], [9, -2.5, 1, 6], [17, -1, 1, 4.4], [25, 0, 1, 3.6], [29, .8, 1, 2.6]], m.skin, { tex: sc });
  T([[0, -6, 3, 2.6], [6, -7, 4.5, 2.7], [12, -4.8, 4.5, 1.6]], m.skin, { tex: () => .12 }); T([[23, -3.4, 3, 1.5], [27, -2.4, 3, 1.6]], m.skin); S.ball(...P(27.5, -1.8, 5), 1 * k, .8 * k, 1, a, m.dark);
  T([[2, 2.5, 4, 2.6], [10, 2.6, 4.5, 1.8], [20, 3, 4, 1.4], [28, 3, 3, 1.2]], m.skin, { tex: u => (floor(u / 2.4) & 1 ? .12 : -.1) });
  S.ball(...P(8.5, -2.4, 6.5), 3 * k, 2 * k, 2, a + .25, m.dark); S.ball(...P(9, -2.4, 7.5), 2.1 * k, 1.35 * k, 2, a + .25, m.eye); S.ball(...P(9.6, -2.4, 9.8), .6 * k, 1.5 * k, 1, a, m.dark);
  for (let i = 0; i < 7; i++) sp(9 + i * 3, 3.4, 4.4, (92 - i * 2) * D, i === 5 ? 6.5 : i === 1 ? 4.4 : 2.4 + (i & 1) * 1.2, i === 5 ? 1.5 : 1.05, m.bone);
  // red fins behind the cheeks
  for (let i = 0; i < 6; i++) sp(-1, 1 + i * .5, 3.5 - i * .3, (-168 + i * -13 + 6) * D, 15 - abs(i - 2.5) * 1.6, 2.6, m.fin, { bend: .25, tex: u => (u > 9 ? .22 : 0) + (floor(u / 2) & 1 ? .05 : -.05) });
  // horns and crest
  sp(-1, -6, 5, (-158 + R() * 14) * D, 17, 2.5, m.horn, { bend: .55, tex: u => floor(u / 2) & 1 ? .08 : -.12 }); sp(-1, -5, -3, (-140 + R() * 14) * D, 13, 2.2, m.horn, { bend: .5, tex: u => floor(u / 2) & 1 ? .02 : -.16 }); sp(-2, 1, 5, (172 + R() * 10) * D, 10, 1.9, m.horn, { bend: -.4 }); sp(-1, 5, 4, (150 + R() * 14) * D, 7, 1.5, m.horn, { bend: -.3 }); sp(26, -4, 2, -75 * D, 4, 1.3, m.horn); }
export function hydra(p = {}) { const S = new Sculpt(300, 240, 136, 228, p.k || .86), br = p.br || 0, m = { skin: S.mat(['#0b0f14', '#13201f', '#1d332c', '#2c4a37', '#446340', '#67804a', '#96a35c', '#cfd08a']), belly: S.mat(['#170f10', '#33201a', '#573a25', '#84603a', '#b08d56', '#d8bd84'], { amb: .02 }), far: S.mat(['#0a0c12', '#101a1d', '#182925', '#23392e', '#334b38', '#4a6040']), bone: S.mat(['#3a2a22', '#7a6248', '#bfa77c', '#efe2b8'], { amb: .22 }), horn: S.mat(['#140d12', '#2c2022', '#503c33', '#846a50', '#c0a67c']), mouth: S.mat(['#1a060c', '#46101a', '#7c1c22', '#b03a30'], { amb: .08 }), tongue: S.mat(['#5c0f1e', '#a82232', '#e8504a'], { amb: .2 }), dark: S.mat(['#0b070b', '#0b070b'], {}), eye: S.mat(['#d86a10', '#ffb020', '#fff0a0'], { glow: .75 }), fin: S.mat(['#2a0a14', '#5c1420', '#97262a', '#cf4a34', '#f08a4a'], { amb: .06 }), moss: S.mat(['#141c10', '#26381a', '#3f5a24', '#66813a'], { amb: .05 }), iron: S.mat(['#15151c', '#33363f', '#666c78', '#aeb6be'], { spec: .4 }), wood: S.mat(['#1c100c', '#46291a', '#7a4c2c', '#a8743f']) };
  const skin = (belly, s = 4.4) => { const sc = scales(s, 1, s | 0), pl = plates(4.5); return (u, v, r) => v > belly ? [pl(u) - (v > belly + .08 ? 0 : .25), m.belly] : sc(u, v, r) + (v < -.6 ? -.1 : 0); }, back = (belly, s) => { const f = skin(belly, s); return (u, v, r) => f(-u, -v, r); };
  // tail
  const tail = S.tube([[-40, -44, -10, 22], [-70, -28, -8, 17], [-98, -14, -4, 12.5], [-122, -16, 0, 9], [-138, -34, 2, 6.5], [-136, -56, 4, 4.4], [-122, -66, 5, 2.6], [-112, -62, 5, 1]], m.skin, { tex: back(.42, 4.4) });
  for (let i = 0; i < 17; i++) { const q = at(tail, .06 + i * .054); S.spike(q.x + q.nx * q.r * .9, q.y + q.ny * q.r * .9, q.z + 2, q.a + 62 * D, 13 - i * .5, 3 - i * .1, m.horn, { bend: -.4 }); }
  // legs
  const leg = (x, z, k, far, st) => { const M = far ? m.far : m.skin, t = skin(9, 5.4); S.tube([[x, st > 0 ? -64 : -52, z, 18 * k], [x + 6 * k, -36, z + 4, 15 * k], [x - 1, -22, z + 4, 10 * k]], M, { tex: t }); S.tube([[x - 1, -23, z + 4, 9.5 * k], [x + 2 + st, -12, z + 5, 7.5 * k], [x + 5 + st, -6, z + 6, 7.5 * k]], M, { tex: t }); if (!far) S.ball(x + 5, -36, z + 16, 9 * k, 6 * k, 5, .9, M, { tex: (u, v) => scales(4.4)(u * 9 + 40, v * .5, 9) }); for (let i = 0; i < 4; i++) { const X = x + 1 + st + i * 5.4 * k - 3, Z = z + 8 + (i === 1 || i === 2 ? 5 : 1); S.tube([[X, -7, Z, 3.6 * k], [X + 4, -4.5, Z + 2, 3.2 * k], [X + 7, -3, Z + 2, 2.6 * k]], M, { tex: (u, v) => floor(u / 2.6) & 1 ? .1 : -.08 }); S.spike(X + 7.5, -3.6, Z + 3, 24 * D, 7.5 * k, 2.1, m.bone, { bend: .9 }); } for (let i = 0; i < 3; i++) S.spike(x - 9 * k, -30 + i * 7, z + 8, (200 - i * 12) * D, 8, 1.8, far ? m.far : m.horn, { bend: -.5 }); };
  leg(-34, -26, .85, 1, -4); leg(30, -28, .85, 1, 8);
  // body
  const B = S.tube([[-46, -44 - br, 0, 23], [-22, -52 - br, 2, 28], [6, -62 - br, 2, 31], [28, -74 - br, 0, 28], [42, -86 - br, 0, 20]], m.skin, { tex: skin(.62, 7) });
  S.ball(-28, -46, 14, 23, 19, 14, .5, m.skin, { tex: (u, v) => scales(6, 1, 2)(u * 23 + 60, v * .7, 23) }); S.ball(27, -62, 14, 20, 23, 15, -.4, m.skin, { tex: (u, v) => scales(6, 1, 4)(u * 20 + 60, v * .7, 20) });
  for (let i = 0; i < 9; i++) { const q = at(B, .02 + i * .105); for (const s of [0, 1]) S.spike(q.x + (s ? -5 : 0), q.y - q.r * (s ? .72 : .95), q.z + (s ? 16 : 0), (-122 + i * 3) * D, s ? 7 : 15 + (i % 3) * 3, s ? 2.2 : 3.4, m.horn, { bend: -.45, tex: u => floor(u / 2.4) & 1 ? .06 : -.12 }); }
  leg(-26, 12, 1, 0, -2); leg(33, 14, 1, 0, 6);
  // old wounds, moss and a broken spear
  const R = rnd(5); for (let i = 0; i < 26; i++) { const q = at(B, R()), s = -.9 + R() * .5; S.tube([[q.x, q.y + q.r * s, q.z + q.r * Math.sqrt(1 - s * s) + 1, 1.6], [q.x + 1, q.y + q.r * s + 4 + R() * 6, q.z + q.r * Math.sqrt(1 - s * s) + 2, .8]], m.moss); }
  S.tube([[-16, -70, 22, 1.4], [-32, -98, 26, 1.4]], m.wood); S.tube([[-36, -96, 27, .9], [-29, -100, 27, .9]], m.wood); for (let i = 0; i < 3; i++) S.tube([[6 + i * 5, -62 + i, 32, 1], [1 + i * 5, -50 + i, 31, .8]], m.mouth);
  // necks: [points, head angle, size, jaws, far]
  const w = p.w || 0, N = [
    [[[24, -84, -22, 14], [-14, -108, -26, 11.5], [-30, -140, -24, 10], [-18, -168 + w, -20, 9], [2, -177 + w, -18, 8.5]], -16 * D, 1.12, .62, 1],
    [[[40, -84, -14, 14], [62, -108, -18, 11.5], [60, -138, -16, 10], [74, -158 - w, -12, 9], [92, -158 - w, -10, 8.5]], 4 * D, 1.08, .3, 1],
    [[[28, -84, 2, 16], [2, -104, 8, 13.5], [0, -128, 12, 11.5], [20, -141 + w, 14, 10], [36, -133 + w, 16, 9.5]], 12 * D, 1.3, .7, 0],
    [[[40, -76, 6, 16], [66, -74, 10, 13.5], [78, -92, 14, 11.5], [94, -106 - w, 16, 10], [108, -99 - w, 18, 9.5]], 16 * D, 1.22, .45, 0],
    [[[40, -60, 12, 16], [62, -46, 18, 13.5], [78, -34, 22, 11.5], [94, -39 + w, 24, 10], [106, -47 + w, 24, 9.5]], -4 * D, 1.32, .82, 0]];
  N.forEach(([P, a, k, o, far], i) => { const C = S.tube(P, m.skin, { tex: far ? (u, v, r) => { const q = skin(.38, 4.5)(u, v, r); return typeof q === 'number' ? q - .1 : [q[0] - .12, q[1]]; } : skin(.34, 4.9) }); for (let j = 0; j < 12; j++) { const q = at(C, .1 + j * .075); S.spike(q.x - q.nx * q.r * .9, q.y - q.ny * q.r * .9, q.z + 1, q.a - 125 * D, 10 - abs(j - 5) * .5, 2.3, m.fin, { bend: -.4, tex: u => u > 6 ? .15 : -.08 }); } const e = C[C.length - 1]; head(S, e[0] + cos(a) * 3, e[1] + sin(a) * 3, e[2] + 3, a, k, o + (p.bite || 0), m, i + 1); });
  return S; }
