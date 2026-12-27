// Bram in movement: hand-placed parts (head, chest with arms, cloth, legs) put together for every moment. Sample, not in the game.
// Grids: one letter = one pixel (colours in bram.px.js). 0,0 = left top of the standing figure; row 38 = the soles.
import { readFileSync } from 'fs';
const src = readFileSync(new URL('./bram.px.js', import.meta.url), 'utf8'), PAL = Object.fromEntries([...src.slice(0, src.indexOf('});')).matchAll(/(\w): '(#\w{6})'/g)].map(m => [m[1], parseInt(m[2].slice(1), 16)])), ROWS = src.split('`')[1].trim().split('\n');
export const D = 128, X0 = 55, Y0 = 79, FOOT = 10;   // one picture is D x D; the soles stand FOOT above its lower edge
const G = s => s.replace(/^\n/, '').split('\n');
const HEAD = ROWS.slice(0, 14), withRows = (g, o) => g.map((r, i) => o[i] ?? r);
const FACES = { open: HEAD, shut: withRows(HEAD, { 9: 'bba1k2rqrsrsrk1k...', 10: 'a.k121sqkkrskk....', 11: '...k12rqssssrk....' }), yell: withRows(HEAD, { 12: '....k113llmr3k.....' }), ow: withRows(HEAD, { 9: 'bba1k2rkrsssrkk....', 10: 'a.k121sqkkskkk....', 11: '...k12rqsssssrk....', 12: '....k113rllr3k.....' }) };
const CHEST = {
  // arms hanging: as in the standing picture
  calm: ROWS.slice(14, 27),
  // both hands on the grip, in front
  guard: G(`
....kkktuihutkk....
..kuvvukhiihkuvuk..
.kuxyyvkvyxvkvxyvk.
.kvxyxvkuxyxukxxvk.
.khihhgkuvyxvkghik.
.kktuuttkvxvuktuuk.
..ktuvvutkuvukuvxk.
...kuxxvuBkCDkvyuk.
...kkuvyxCrsBkuvk..
....kkkkuBqrsCDk...
......kBCkkqrsrk...
......kkCDCBkkk....`),
  // the sword laid on the shoulder, the other arm free (two positions)
  carry: G(`
....kkktuihutkk....
..kuvvukhiihkuvuk..
.kuxyyvkvyxvkvxyvk.
.kvxyxvkuxyxukxxvk.
.khihhgkkkyxvkghik.
.ktuuvvkrskxvktuuk.
.ktuvxxCrsqkutkuuk.
..ktuvvBqrkCkkkvxuk
...kkkkkkkhihCkuyxk
......kmnonmkkkuxvk
......kmnonnlkkCDCk
......kmnnonmtkkrsk
......klnnonmutkqrk`),
  carry2: G(`
....kkktuihutkk....
..kuvvukhiihkuvuk..
.kuxyyvkvyxvkvxyvk.
.kvxyxvkuxyxukxxvk.
.khihhgkkkyxvkghik.
.ktuuvvkrskxvktuuk.
.ktuvxxCrsqkutkuvuk
..ktuvvBqrkCkkkkvxuk
...kkkkkkkhihCkkuyxk
......kmnonmkk.kkCDk
......kmnonnlkk.krsk
......kmnnonmtk..kk.
......klnnonmutk....`),
  // hands beside the shoulder, ready to strike
  wind: G(`
.kkk.kktuihutkk....
krsrkuvukhiihkuvuk.
kqrsBxyyvkyxkvxyvvk
.krsCvyxvkkkvxxvuk.
kqrsCBuutuvxxvuukk.
kkqrkkkCuxyxvutkk..
.kkk.ktukuvvutk....
.....ktuvkkkkuk....
......kCDDEDCk.....
......kBChihCBk....`),
  // arms stretched forward, the body leaning after them
  blow: G(`
.....kkktuihutkk....
...kuvvukhiihkuvk...
..kuxyyvkvyxvkvxvk..
..kvxyxvkuxyxkuyxuk.
..khihhgkkuvukkuxvkk
..kktuuvutkkutkkuvBrk
...kktuvxvutkkkkBCrsk
....kkkuvyxvvuBCrsqrk
......kkkuvxxvBqrskk.
......kCDkkkkkkkkkk..
......kBChiCBk......`),
  // hit: the chest pushed back, the arms thrown forward
  hurt: G(`
...kkktuihutkk.....
.kuvvukhiihkuvuk...
kuxyyvkvyxvkvxyvk..
kvxyxvkuxyxuuxxvuk.
khihhgkkvyxvkkuvxuk
kktuuvvkkvxvutkuvyBk
.kktuuxvvkuvutkkBCrk
..kkktuvxxBkkkBCrsqk
.....kkkkBCrsCBqrkk.
......kCDkqrskkkk...
......kBChkkCBk.....`),
};
const CLOTH = { calm: ROWS.slice(23, 31).map(r => r.slice(0, 5).replace(/./g, '.') + r.slice(5, 14)),
  0: G(`
kmnonnmk
kmnonnmk
kmnnonmk
klnnonmk
klnonnmk
.lnonnok
.hnoihk.
..ghgk..`),
  l: G(`
..kmnonnk
..kmnonnk
.kmnnonmk
.kmnnonmk
klnnonmk.
klnonnmk.
khnoihk..
.kghgk...`),
  r: G(`
kmnonnk..
kmnonnmk.
.kmnnonmk
.klnnonmk
..klnonnm
..klnonnok
...khnoihk
....kghgk.`) };
const LEG = {
  straight: G(`
....kttk......
....ktuk......
....ktuk......
....ktuk......
....kuvk......
....kuxvk.....
....kvyvk.....
....kuxuk.....
....ktvuk.....
....kCDCk.....
....kCDCkk....
....kCDDCBk...
....kBCDEDk...
.....kkkkk....`),
  front: G(`
....kttk......
....kttuk.....
.....ktuuk....
.....kktuvk...
......kuvxk...
......kuxyvk..
.......kuxvk..
.......ktuvk..
.......kkCDCk.
........kCDCkk
........kCDDCk
........kBCDEk
.........kkkkk
..............`),
  back: G(`
....kttk......
...kttuk......
...ktuuk......
..kttuk.......
..ktuvk.......
.kuvvk........
.kuxvk........
kkuvuk........
kCtuk.........
kCDCk.........
kDDCBk........
kkCDCBk.......
..kkCDBk......
....kkk.......`),
  pass: G(`
....kttk......
....ktuuk.....
....ktuuvk....
.....ktuxvk...
.....ktuyvk...
....kuvxvk....
....kuxvk.....
...kuvuk......
...kCDCk......
...kCDDCk.....
....kBCDEk....
.....kkkk.....`),
  wideL: G(`
....kttukk
...ktuuk..
..kkuvuk..
..kuxvk...
..kvyvk...
..kuxuk...
.kktvuk...
.kCDCk....
.kCDCkk...
kCDDDCBk..
kBCDEEDk..
.kkkkkk...`),
  wideR: G(`
kkutk.....
..ktuk....
..ktuuk...
...kuvxk..
...kuxyvk.
...kuxvk..
...ktvuk..
...kCDCk..
...kCDDCk.
...kBCDEDk
....kkkkkk`),
  far: G(`
..........kttuk
........kkttuuk
.......kttuukk.
......ktuuvk...
.....kuvxvk....
....kuxyvk.....
...kuxvuk......
..kCvuk........
.kCDCk.........
kCDDCBk........
kBCDEDCk.......
.kkkkkk........`),
  bent: G(`
kttuukk......
kktuuuvkk....
..kktuvxvk...
....ktuxyvk..
.....kuxyvk..
.....kuvxuk..
.....ktuvuk..
.....kCDCk...
.....kCDDkk..
.....kBCDECk.
......kkkkkk.`),
};
const DARK = { t: 'k', u: 't', v: 'u', x: 'v', y: 'x', z: 'x', E: 'D', D: 'C', C: 'B' };   // the leg on the far side lies in shade
function canvas() {
  const d = new Array(D * D).fill(null), set = (x, y, c) => { x += X0; y += Y0; if (x >= 0 && y >= 0 && x < D && y < D) d[y * D + x] = c; }, get = (x, y) => d[(y + Y0) * D + x + X0];
  const put = (g, x, y, map) => g.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && set(x + i, y + j, map?.[c] ?? c)));
  // the greatsword: hand, and the way the blade points (0 = up, 90 = forward)
  const sword = (hx, hy, deg, part = 'all') => {
    const a = deg * Math.PI / 180, s = Math.sin(a), k = Math.cos(a), col = (x, y) => { const X = x - hx, Y = y - hy, u = X * s - Y * k, v = X * k + Y * s;
      if (part !== 'grip' && u >= 4 && u <= 30) { const w = Math.min(1.75, (30.4 - u) * .55); if (Math.abs(v) <= w) return v < -.6 ? (u > 13 && u < 21 ? 'z' : 'y') : v < .5 ? 'x' : 'v'; }
      if (part !== 'blade') { if (u >= 2.4 && u < 4.1 && Math.abs(v) <= 4.2) return Math.abs(v) > 3 ? 'h' : v < 0 ? 'i' : 'h'; if (u >= -5 && u < 2.4 && Math.abs(v) <= .75) return Math.round(u) & 1 ? 'D' : 'C'; if (u < -5 && u >= -7.2 && Math.abs(v) <= 1.1) return v < 0 ? 'i' : 'h'; } return null; };
    const L = []; for (let y = Math.floor(hy - 34); y < hy + 34; y++) for (let x = Math.floor(hx - 34); x < hx + 34; x++) { const c = col(x, y); if (c) L.push([x, y, c]); else if (col(x - 1, y) || col(x + 1, y) || col(x, y - 1) || col(x, y + 1)) L.push([x, y, 'k']); } for (const q of L) set(...q);
  };
  // the light the blade leaves in the air: from angle a to b (b = where the blade is now)
  const arc = (hx, hy, a, b, r0, r1, k = 1) => { for (let y = -40; y <= 40; y++) for (let x = -40; x <= 40; x++) { const r = Math.hypot(x, y), q = Math.atan2(x, -y) * 180 / Math.PI, p = (q - a) / (b - a); if (p < 0 || p > 1) continue; const wide = (r1 - r0) * Math.sin(Math.min(1, p * 1.12) * Math.PI * .56) * p ** .5, inner = r1 - wide; if (r > r1 - .6 || r < inner) continue; if (get(hx + x, hy + y)) continue; const e = (r1 - r) / (wide + .01); set(hx + x, hy + y, e < .34 && p > .3 ? 'w' : e < .7 ? '*' : '+'); } };
  return { d, set, put, sword, arc };
}
const COL = { ...PAL, '*': 0xbfdcf2, '+': 0x7fa6cf };
// o: head [x, y, face], chest [name, x, y], cloth, legs (from the back to the front), sword [x, y, angle, behind?], arc
function figure(o) {
  const c = canvas(), [bx, by] = o.at || [0, 0], S = o.sword;
  if (o.arc?.back) c.arc(...o.arc.v); if (S?.[3] === 'back') c.sword(S[0], S[1], S[2]);
  for (const [n, x, y, dark] of o.legs) c.put(LEG[n], x, y, dark ? DARK : null);
  if (o.fill) c.put(o.fill, ...o.fillAt);
  if (o.cloth) c.put(CLOTH[o.cloth[0]], o.cloth[1] + bx, o.cloth[2] + by);
  if (S && S[3] === 'mid') c.sword(S[0], S[1], S[2]);
  if (S && !S[3]) c.sword(S[0], S[1], S[2]);
  c.put(CHEST[o.chest[0]], o.chest[1] + bx, 14 + o.chest[2] + by); const [hx, hy, f = 'open'] = o.head; c.put(FACES[f], hx + bx, hy + by);
  if (S?.[3] === 'front') c.sword(S[0], S[1], S[2]);
  if (o.arc && !o.arc.back) c.arc(...o.arc.v);
  const u = new Uint32Array(D * D); c.d.forEach((q, i) => { if (q) { const v = COL[q]; if (v == null) throw Error('colour ' + q); const al = q === '+' ? 150 : q === '*' ? 215 : 255; u[i] = (al << 24 | (v & 255) << 16 | (v >> 8 & 255) << 8 | v >> 16) >>> 0; } }); return { px: u, tip: S ? [X0 + S[0] + Math.sin(S[2] * Math.PI / 180) * 26 - D / 2, Y0 + S[1] - Math.cos(S[2] * Math.PI / 180) * 26 - (D - FOOT)] : [10, -20] };
}
const HIP = G(`
kttttttk
kkttttkk
.kkkkkk.`);
const guard = (y, f, s = 45, x = 0) => ({ legs: [['wideR', 10 + 0, 27], ['wideL', -2, 27]], fill: HIP, fillAt: [6, 26], cloth: ['0', 6 + x, 24 + y], chest: ['guard', x, 1 + y], head: [x + 1, 1 + y, f], sword: [12 + x, 23 + y, s] });
// the walk: near leg, far leg, how high the body is, cloth, free arm
const STEP = [['front 6', 'back 3', 1, 'l', 'carry2'], ['straight 6', 'back 4', 1, 'l', 'carry2'], ['straight 4', 'pass 3', 0, '0', 'carry'], ['back 4', 'pass 7', 0, 'r', 'carry'], ['back 2', 'front 7', 1, 'r', 'carry'], ['back 3', 'straight 7', 1, 'r', 'carry'], ['pass 3', 'straight 5', 0, '0', 'carry2'], ['pass 6', 'back 4', 0, 'l', 'carry2']];
const walk = i => { const [n, f, y, cl, arm] = STEP[i], leg = (l, dark) => { const [k, x] = l.split(' '); return [k, +x, 25, dark]; }; return { legs: [leg(f, 1), leg(n)], fill: HIP, fillAt: [6, 24 + y], cloth: [cl, 6, 23 + y], chest: [arm, 0, y], head: [0, y], sword: [8, 20 + y, -38, 'back'] }; };
export const MOVES = {
  // standing outside a fight
  s0: { legs: [], chest: ['calm', 0, 0], head: [0, 0], calm: 0 }, s1: { legs: [], chest: ['calm', 0, 0], head: [0, 0], calm: 1 }, s2: { legs: [], chest: ['calm', 0, 0], head: [0, 0], calm: 2 }, s3: { legs: [], chest: ['calm', 0, 0], head: [0, 0], calm: 3 },
  i0: guard(0), i1: guard(0, 'open', 45), i2: guard(1), i3: guard(1), i4: guard(1, 'shut'), i5: guard(0),
  ...Object.fromEntries(STEP.map((_, i) => ['w' + i, walk(i)])),
  a0: guard(0, 'open', 27, -1),
  a1: { legs: [['wideR', 10, 27], ['wideL', -2, 27]], fill: HIP, fillAt: [6, 26], cloth: ['l', 4, 24], chest: ['wind', -1, 1], head: [0, 1], sword: [1, 17, -28] },
  a2: { legs: [['wideR', 10, 27], ['wideL', -2, 27]], fill: HIP, fillAt: [6, 26], cloth: ['l', 3, 25], chest: ['wind', -2, 2], head: [-1, 2, 'yell'], sword: [0, 18, -58] },
  a3: { legs: [['bent', 13, 28], ['far', -4, 27]], fill: HIP, fillAt: [7, 26], cloth: ['l', 6, 24], chest: ['blow', 2, 1], head: [3, 1, 'yell'], sword: [21, 21, 35], arc: { v: [17, 21, -58, 34, 19, 32] } },
  a4: { legs: [['bent', 13, 28], ['far', -4, 27]], fill: HIP, fillAt: [8, 27], cloth: ['l', 6, 25], chest: ['blow', 3, 3], head: [5, 3, 'yell'], sword: [22, 24, 108], arc: { v: [21, 23, -14, 106, 16, 33] } },
  a5: { legs: [['bent', 13, 28], ['far', -4, 27]], fill: HIP, fillAt: [8, 27], cloth: ['l', 6, 25], chest: ['blow', 3, 3], head: [5, 3], sword: [22, 24, 116], arc: { v: [21, 23, 45, 112, 26, 33] } },
  a6: { legs: [['bent', 12, 28], ['far', -4, 27]], fill: HIP, fillAt: [7, 27], cloth: ['0', 6, 25], chest: ['blow', 2, 2], head: [3, 2], sword: [21, 23, 90] },
  a7: guard(1, 'open', 62),
  h0: { legs: [['wideR', 9, 27], ['wideL', -3, 27]], fill: HIP, fillAt: [5, 26], cloth: ['r', 5, 25], chest: ['hurt', -2, 2], head: [-5, 3, 'ow'], sword: [11, 25, 80] },
  h1: { legs: [['wideR', 10, 27], ['wideL', -2, 27]], fill: HIP, fillAt: [6, 26], cloth: ['0', 5, 25], chest: ['hurt', -1, 2], head: [-3, 2, 'ow'], sword: [12, 25, 70] },
};
export function draw(n) { const o = MOVES[n]; if (o.calm != null) return calm(o.calm); return figure(o); }
// breathing: the upper half sinks one pixel, and now and then the eyes close
function calm(i) { const sink = i === 1 || i === 2 ? 1 : 0, c = canvas(), low = 24; for (let y = 38; y >= low; y--) c.put([ROWS[y]], 0, y); c.put(ROWS.slice(14, low + (sink ? 0 : 0)), 0, 14 + sink); if (!sink) c.put(ROWS.slice(14, low), 0, 14); c.put(FACES[i === 2 ? 'shut' : 'open'], 0, sink); const u = new Uint32Array(D * D); c.d.forEach((q, j) => { if (q) { const v = COL[q]; u[j] = (255 << 24 | (v & 255) << 16 | (v >> 8 & 255) << 8 | v >> 16) >>> 0; } }); return { px: u, tip: [10, -20] }; }
