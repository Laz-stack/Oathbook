// A baby dragon, seen a little from the front like the wolf: chest and big head near, back legs further away, one paw lifted, small wings open
import { four } from './four.js';
import { H } from './beasts.js';
import { KIND, mats } from './dragons.js';
import { hideOf, patch, along, D } from './parts.js';
import { at, noise } from './sculpt.js';
const { sin, cos, PI, abs, atan2 } = Math, turn = L => L.map(o => Object.assign(o.slice(), { tx: -o.tx, ty: -o.ty, u: o.u }));
const ridge = (c, L, n, a, b, h, sg) => along(sg < 0 ? turn(L) : L, n, a, b, (o, i, t) => c.S.spike(o.x + o.nx * o.r * .85, o.y + o.ny * o.r * .85, o.z, atan2(o.ny, o.nx) + 36 * D * sg, h * (.6 + .5 * sin(t * PI)) * (i & 1 ? .78 : 1.08), 2.6, c.m.horn, { bend: .35 * sg }));
export const pup = (p, kind) => { const q = KIND[kind];
  const head = H((c, O) => { const { S, m, p } = c, k = 1.44, B = (x, y, z, a, b, d, t, M, o) => S.ball(x * k, y * k, z * k, a * k, b * k, d * k, t * D, M, o), T = (L, M, o) => S.tube(L.map(e => e.map(v => v * k)), M, o), sp = (x, y, z, a, l, r, M, o) => S.spike(x * k, y * k, z * k, a * D, l * k, r * k, M, o), pt = (sd, R, f = 0) => { const g = patch(S, 3.4, sd, R * k); return { tex: (u, v) => g(u, v) * .9 + f }; }, sc = hideOf(S, 9, m.belly, 3.4, 5), j = O * 10, hot = p.roar > .6, blind = p.shut || p.down > .6;
    // horns: the far one behind the skull, the near one over it; the frill of the cheek
    sp(14, -23, 2, -104, 10, 3.2, m.horn, { bend: -.5, tex: u => (u / 3 | 0) & 1 ? .04 : -.18 });
    const F = [0, 1, 2, 3].map(i => { const a = (-196 + i * 19 + (p.roar + p.up * .5) * (i - 1.5) * 8) * D, l = 17 - abs(i - 1.4) * 2.4; return [[-5, -8 + i * 1.2, 6], [-5 + cos(a) * l * .6, -8 + i * 1.2 + sin(a) * l * .6, 7], [-5 + cos(a) * l, -8 + i * 1.2 + sin(a) * l, 5]].map(e => e.map(v => v * k)); }); S.web(F, m.web, { sag: .2, bulge: 2 }); for (const [a, , b] of F) S.tube([[...a, 1.8], [b[0], b[1], b[2] + 2, .6]], m.horn);
    // skull, cheeks, lower jaw, mouth, snout towards us
    B(4, -14, 4, 14, 12, 11, 8, m.skin, pt(4, 12)); B(0, -7, 8, 8.4, 7, 8, 20, m.skin, pt(6, 8, -.06)); B(17, -8, 7, 5.4, 6, 6, 0, m.skin, pt(7, 6, -.1));
    T([[5, -1 + j * .35, 11, 6], [14, 3.4 + j * .8, 18, 5.4], [21, 4.6 + j, 21, 4]], m.skin, { tex: (u, v) => v > .1 ? [(u * S.k / 2.4 | 0) & 1 ? .06 : -.08, m.belly] : -.1 });
    if (O > .1) { T([[8, -2 + j * .3, 16, 4.6], [18, 1 + j * .7, 23, 4]], hot ? m.glow : m.mouth); if (!hot) T([[11, -1 + j * .55, 19, 1.7], [20, 1 + j * .85, 25, 1.6]], m.tongue); }
    T([[5, -10, 11, 8.4], [14, -6, 19, 7.4], [22, -2.6, 25, 6]], m.skin, { tex: (u, v, r) => sc(u, v, r) * .9 + (v < -.4 ? .08 : 0) }); T([[8, -13, 18, 2.4], [15, -9.6, 25, 2.4], [22, -6.6, 29, 1.8]], m.skin, { tex: () => .1 });
    for (const [x, y] of [[20.6, -4.6], [26, -4]]) B(x, y, 31, 1.4, 1.2, 1, 0, m.dark); sp(23.6, -7.6, 28, -70, 3.6, 2, m.horn);
    for (const [x, y, l] of [[8.6, .8, 2], [12, 2.4, 4.6], [15.4, 3.4, 2], [18.4, 3.8, 2], [23.6, 3.8, 3.8]]) sp(x, y, 31, 92, l, 1.15, m.tooth); if (O > .16) for (const [x, l] of [[11, 3], [15, 4.6], [19, 3], [22.6, 4]]) sp(x, 1.6 + j * (.5 + (x - 8) * .03), 27, -88, l, 1.2, m.tooth);
    // two eyes under a hard brow
    for (const [x, y, z, w, t] of [[5.4, -13.6, 19, 4, 16], [19.6, -13, 18, 2.4, -16]]) { B(x, y, z, w + 1.2, 3.9, 2, t, m.dark); if (!blind) { B(x + .4, y, z + 2, w - .2, 2.8, 1.4, t, m.eye); B(x + (x < 9 ? 1.4 : .6), y, z + 4, .7, 2.6, 1, 0, m.dark); } }
    T([[-2.6, -21, 15, 2], [4, -19.4, 21, 2.5], [11.4, -14.4, 24, 2]], m.skin, { tex: () => .14 }); T([[14.6, -14.8, 24, 1.6], [19, -18, 21, 1.8], [22.4, -20, 14, 1.4]], m.skin, { tex: () => .12 });
    sp(-3, -22, 9, -140, 13, 4, m.horn, { bend: .55, tex: u => (u / 3 | 0) & 1 ? .07 : -.14 }); sp(-7, -14, 9, -176, 9, 2.6, m.horn, { bend: .3 }); for (const [x, y, l] of [[5, -25, 3.6]]) sp(x, y, 10, -98, l, 1.8, m.horn); S.mark(18 * k, -8 * k); }, 14);
  return four(p, { mats: S => { const m = mats(S, q); return { ...m, wbone: m.skin }; }, H: 74, k: .56, x: -4, legs: 'rept', skin: (sd = 1) => { const t = noise, g = (u, v, r) => (t(u / 5, v * r / 5, sd) - .5) * .5 + (t(u / 2, v * r / 2, sd + 4) - .5) * .24; g.ball = (u, v, w, x, y) => (t(x / 5, y / 5, sd) - .5) * .5 + (t(x / 2, y / 2, sd + 4) - .5) * .24; return g; },
    farUp: 9, pawAt: [24, -18], apart: 17, stride: 15, muscle: 0, footK: 1.22, headA: 2, lieHead: 20, paw: 20, move: { down: [-2, 40, 3] }, joints: { h: [[-38, -68, 18], [-22, -47, 13.6], [-43, -26, 8.4], [-35, -8, 7.8]], f: [[30, -62, 17], [23, -39, 12], [35, -20, 8.8], [34, -7, 8.2]] },
    body: [[-46, -72, -8, 15], [-28, -77, -4, 19], [-2, -77, 2, 22], [24, -72, 8, 26], [38, -70, 11, 22]], neck: [[33, -82, 9, 19], [43, -94, 14, 16], [50, -103, 19, 15]], tail: [[-46, -72, -10, 14], [-68, -56, -9, 11.6], [-88, -36, -8, 9], [-106, -25, -6, 7], [-122, -30, -4, 5], [-128, -48, -2, 3.4], [-120, -62, 0, 2]], sway: 7, tailGo: [8, -14],
    wings: { bat: 1, at: [-2, -96], tips: [[-50, -154], [-112, -136], [-146, -86], [-128, -28]], open: .47, big: .52, sag: q.sag, root: [-46, 22] },
    bodyTex: c => hideOf(c.S, .42, c.m.belly, 5, 1), neckTex: c => hideOf(c.S, .3, c.m.belly, 4.2, 5), onBody: c => { const { S, m } = c; S.ball(-37, -73, 12, 18, 19, 9, .3, m.skin, { join: 1, tex: patch(S, 4.8, 2, 18) }); S.ball(26, -70, 21, 15, 19, 8, -.3, m.skin, { join: 1, tex: patch(S, 4.8, 4, 18) });
      S.tube([[44, -90, 24, 11], [46, -74, 28, 13], [40, -58, 27, 12], [30, -48, 22, 8]], m.belly, { tex: u => { const f = u * S.k / 3.4 % 1; return f < .24 ? -.3 : f < .5 ? .08 : -.04; } }); ridge(c, c.B, 5, .1, .8, 10, -1); },
    mane: (c, C) => ridge(c, C, 4, .1, .9, 9, -1), tailTip: (c, e, L) => { const { S, m } = c, a = e.a, W = (d, l) => [e.x + cos(a + d) * l, e.y + sin(a + d) * l, 6]; ridge(c, L, 5, .12, .74, 8, 1); S.web([[[e.x, e.y, 6], W(2.2, 11)], [[e.x, e.y, 6], W(0, 17)], [[e.x, e.y, 6], W(-2.2, 11)]], m.horn, { sag: .3, bulge: -2 }); },
    onLeg: (c, { far, fore, P }) => { if (!far) for (let i = 0; i < 2; i++) c.S.spike(P[fore ? 1 : 2][0] - 8, P[fore ? 1 : 2][1] - 3 + i * 6, 25, (192 - i * 12) * D, 7, 2.1, c.m.horn, { bend: -.4 }); }, head }); };
