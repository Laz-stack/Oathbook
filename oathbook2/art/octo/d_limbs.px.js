// ---- arms and legs. One brush draws a rounded limb with the light from the upper left; every pose gets its own picture
const RAMP = { m: '5678', s: 'sSuU', c: 'abcd', p: 'pqtT', x: 'xyzW', j: 'jJlL', f: 'fFhH' }, hyp = Math.hypot;
// from a to b, thick r0 to r1; tones: which colours; dim: darker (far side); how(t, side, tone) may give another letter
const limb = (c, a, b, r0, r1, ramp, dim = 0, how) => { const X = b[0] - a[0], Y = b[1] - a[1], L = hyp(X, Y) || 1, ux = X / L, uy = Y / L, up = (-uy * -.6 + ux * -.8) >= 0 ? 1 : -1, m = Math.max(r0, r1) + 1; for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++) for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) { const px = x - a[0], py = y - a[1], t = Math.max(0, Math.min(L, px * ux + py * uy)), r = r0 + (r1 - r0) * t / L, qx = px - ux * t, qy = py - uy * t, d = hyp(qx, qy); if (d > r) continue; const lit = (qx * -.6 + qy * -.8) / r - dim, k = lit > .42 ? 3 : lit > -.25 ? 2 : lit > -.72 ? 1 : 0, g = how?.(t, (px * -uy + py * ux) * up / r, k, L); if (g === '') continue; c.px(x, y, g || ramp[k]); } };
// where the elbow or knee lies
const bend = (a, b, l1, l2, s) => { const X = b[0] - a[0], Y = b[1] - a[1], D = Math.max(.5, Math.min(l1 + l2 - .05, hyp(X, Y))), k = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), L = hyp(X, Y) || 1; return [a[0] + X / L * k - Y / L * h * s, a[1] + Y / L * k + X / L * h * s]; };
const ringed = (r, col, w = 1) => (t, q, k, L) => t > L - w - .5 ? col[Math.min(col.length - 1, Math.max(0, k - 1))] : undefined;
const SLEEVE = {
  cloth: (c, s, e, h, d) => { limb(c, s, e, 3, 2.6, RAMP.m, d); limb(c, e, h, 2.5, 2.2, RAMP.m, d); limb(c, mid(e, h, .45), h, 2.5, 2.2, RAMP.p, d); },
  armor: (c, s, e, h, d) => { limb(c, s, e, 3, 2.7, RAMP.m, d); limb(c, mid(s, e, .75), e, 3, 3, 'gGGY', d); limb(c, e, h, 2.9, 2.5, RAMP.x, d); },
  mail: (c, s, e, h, d) => { limb(c, s, e, 3.1, 2.8, 'xyzW', d, chain); limb(c, e, h, 2.7, 2.3, 'xyzW', d, chain); limb(c, mid(e, h, .35), h, 2.6, 2.3, RAMP.p, d); },
  plate: (c, s, e, h, d) => { limb(c, s, e, 3.1, 2.7, RAMP.x, d); limb(c, mid(s, e, .8), e, 3.1, 3.1, 'gGGY', d); limb(c, e, h, 2.9, 2.6, RAMP.x, d); },
  robe: (c, s, e, h, d) => { limb(c, s, e, 3, 3, RAMP.m, d); const o = out(e, h, 1); limb(c, e, o, 3, 4.6, RAMP.m, d, (t, q, k, L) => t >= L ? '' : t > L - 1.6 ? 'gGGY'[k] : 0); },
  torn: (c, s, e, h, d) => { limb(c, s, e, 3, 3, RAMP.m, d); limb(c, e, h, 3, 4.2, RAMP.m, d, (t, q, k, L) => t >= L - (Math.round(q * 4) % 2 ? 0 : 2) ? '' : 0); },
  coat: (c, s, e, h, d) => { limb(c, s, e, 3, 2.7, RAMP.m, d); limb(c, e, h, 2.6, 2.5, RAMP.m, d); limb(c, mid(e, h, .5), h, 2.9, 3, 'sSuU', d, (t, q, k) => t < 1 ? 'gGGY'[k] : 0); },
  bare: (c, s, e, h, d) => { limb(c, s, e, 3.1, 2.7, RAMP.c, d); limb(c, e, h, 2.7, 2.1, RAMP.c, d); limb(c, mid(e, h, .5), mid(e, h, .9), 2.5, 2.4, RAMP.p, d); },
  skin: (c, s, e, h, d) => { limb(c, s, e, 2.8, 2.3, RAMP.c, d); limb(c, e, h, 2.3, 1.9, RAMP.c, d); },
  bone: (c, s, e, h, d) => { limb(c, s, e, 1.5, 1.2, 'BNOO', d); limb(c, e, h, 1.3, 1.1, 'BNOO', d); limb(c, e, e, 1.8, 1.8, 'BNOO', d); },
  gi: (c, s, e, h, d) => { limb(c, s, e, 2.8, 2.4, RAMP.c, d); limb(c, s, mid(s, e, .7), 3.2, 3.4, RAMP.s, d); limb(c, e, h, 2.4, 2.1, RAMP.c, d); limb(c, mid(e, h, .3), h, 2.4, 2.2, 'sSuU', d, (t, q, k) => Math.round(t) % 2 ? 'sSuU'[Math.max(0, k - 1)] : 0); },
}, mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], out = (a, b, n) => { const L = hyp(b[0] - a[0], b[1] - a[1]) || 1; return [b[0] + (b[0] - a[0]) / L * n, b[1] + (b[1] - a[1]) / L * n]; }, chain = (t, q, k) => 'xyzW'[Math.max(0, Math.min(3, k + (Math.round(t) + Math.round(q * 3) & 1 ? -1 : 0)))];
{ const seen = new Set(); for (const n of NAMES) for (const [far, v, b] of [[1, P[n].M, P[n].b?.[0]], [0, P[n].N, P[n].b?.[1]]]) { const id = (far ? 'M' : 'N') + v.join('_') + (b ? 'b' : ''); if (seen.has(id)) continue; seen.add(id); for (const s in SLEEVE) sprite('ar_' + s + '_' + id, { w: 48, h: 48 }, c => { const S = [24, 24], h = [24 + v[0], 24 + v[1]], e = bend(S, h, 6.5, 7, (v[0] >= 0 ? 1 : -1) * (b ? -1 : 1) * (far && v[1] < -6 ? -1 : 1)); SLEEVE[s](c, S, e, h, far ? .12 : 0); }); } }
sprite('ha_skin', `
.dc.
cddc
bccb
.ba.`); sprite('ha_metal', `
.WW.
zWWz
yzzy
.xy.`); sprite('ha_dark', `
.tT.
qtTt
qttq
.pq.`);
// ---- legs, both in one picture
const BOOT = { x: ['xyzW', `
.yzWz..
xyzzWzz
xyyzzzz
xxxxxxx`], p: ['pqtT', `
.qtTt..
pqttTTt
pqqtttt
ppppppp`], f: ['fFhH', `
.FhHh..
fFhHhHh
fFFhhFh
fffffff`], s: ['pqtT', `
.......
.qttt..
pqtttt.
ppppppp`] };
for (const k in BOOT) sprite('_bo_' + k, BOOT[k][1]);
const LEG = {
  boot: (c, a, k, f, d, F) => { limb(c, a, k, 3.2, 2.7, RAMP.j, d); limb(c, k, f, 2.7, 2.4, RAMP.p, d); limb(c, k, mid(k, f, .25), 3.1, 3, RAMP.p, d - .2); F('p'); },
  metal: (c, a, k, f, d, F) => { limb(c, a, k, 3.2, 2.8, RAMP.j, d); limb(c, k, f, 2.9, 2.5, RAMP.x, d); limb(c, k, mid(k, f, .1), 3, 3, RAMP.x, d - .25); F('x'); },
  fur: (c, a, k, f, d, F) => { limb(c, a, k, 3.2, 2.7, RAMP.c, d); limb(c, k, f, 2.6, 2.4, RAMP.c, d); limb(c, mid(k, f, .45), f, 3, 3, RAMP.f, d); F('f'); },
  wide: (c, a, k, f, d, F) => { limb(c, a, k, 3.6, 3.8, RAMP.s, d); limb(c, k, mid(k, f, .75), 3.8, 3.4, RAMP.s, d); limb(c, mid(k, f, .72), mid(k, f, .8), 3, 3, RAMP.p, d); F('s'); },
  goat: (c, a, k, f, d, F) => { limb(c, a, k, 3.8, 2.9, RAMP.f, d); limb(c, k, [f[0] - 2, f[1] - 4], 2.7, 1.9, RAMP.f, d); limb(c, [f[0] - 2, f[1] - 4], f, 1.8, 1.6, RAMP.f, d); limb(c, [f[0], f[1] + .8], [f[0] + 2.4, f[1] + 1.2], 1.6, 1.4, 'BBNN', d); },
  skin: (c, a, k, f, d, F) => { limb(c, a, k, 3, 2.4, RAMP.c, d); limb(c, k, f, 2.3, 1.9, RAMP.c, d); limb(c, [f[0], f[1] + .8], [f[0] + 3.5, f[1] + 1.2], 1.5, 1.2, RAMP.c, d); },
  bone: (c, a, k, f, d, F) => { limb(c, a, k, 1.5, 1.2, 'BNOO', d); limb(c, k, k, 2, 2, 'BNOO', d); limb(c, k, f, 1.3, 1.2, 'BNOO', d); limb(c, [f[0], f[1] + 1], [f[0] + 4, f[1] + 1.4], 1.2, .9, 'BNOO', d); } };
for (const n in LEGS) for (const k in LEG) sprite('le_' + k + '_' + n, { w: 64, h: 44 }, c => { const [nx, nu, fx, fu, dy] = LEGS[n], ox = 10, oy = -20, hip = 37 + dy + oy, one = (hx, x, up, far) => { const a = [hx + ox, hip], f = [x + ox, 46 - up + oy], K = n === 'kn' && !far ? [hx + ox + 1, 46 + oy] : bend(a, f, Math.max(5.6, hyp(f[0] - a[0], f[1] - a[1]) * .46), Math.max(6.2, hyp(f[0] - a[0], f[1] - a[1]) * .56), -1), d = far ? .18 : 0; LEG[k](c, a, K, f, d, m => { if (n === 'kn' && !far) { limb(c, [f[0] - 1, f[1]], [f[0] - 2, f[1] + 2], 2, 1.6, BOOT[m][0], d); return; } const back = up > 3; if (back) limb(c, f, [f[0] + (up > 6 ? -1 : 2), f[1] + 3], 2.2, 1.7, BOOT[m][0], d); else c.stamp('_bo_' + m, Math.round(f[0]) - 3, Math.round(f[1]) - 0); }); }; one(25, fx, fu, 1); one(18, nx, nu, 0); });
