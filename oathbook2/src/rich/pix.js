// A small painter for spells: thousands of particles, drawn pixel by pixel in the pixel size of the figures. Knows nothing about 3D or the browser, so art/octo/types/spells.mjs can use it too.
// Two pictures come out: one behind the figures, one in front. Things made of matter (smoke, ice, leaves) are shaded lumps and shapes with a dark edge; light is heat that adds up and gets a colour from dark to white.
const { floor, round, sqrt, abs, min, max, sin, cos, PI, hypot } = Math;
export const pack = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | n & 0xff00 | n >> 16) >>> 0; };
const M = 128, NOISE = (() => { let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647, o = new Float32Array(M * M); for (const [n, a] of [[8, .55], [16, .3], [43, .15]]) { const g = Float32Array.from({ length: n * n }, r), sm = t => t * t * (3 - 2 * t); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const X = x / M * n, Y = y / M * n, a0 = floor(X), b0 = floor(Y), u = sm(X - a0), v = sm(Y - b0), G = (i, j) => g[(j % n) * n + i % n]; o[y * M + x] += a * ((G(a0, b0) * (1 - u) + G(a0 + 1, b0) * u) * (1 - v) + (G(a0, b0 + 1) * (1 - u) + G(a0 + 1, b0 + 1) * u) * v); } } let a = 9, b = 0; for (const v of o) { a = min(a, v); b = max(b, v); } return o.map(v => (v - a) / (b - a)); })();
const noise = (x, y) => NOISE[(floor(y) & 127) * M + (floor(x) & 127)];
// flat little pictures: . empty, 1 dark to 4 light
export const GLYPH = Object.fromEntries(Object.entries({
  flake: '..3..|3.4.3|.444.|44444|.444.|3.4.3|..3..', leaf: '...33|.3432|34432|3421.|.21..', leaf2: '.33..|3443.|24443|.2221', petal: '.33|344|233', feather: '....33|..3443|.34432|34432.|2432..|2.....', skull: '.33333.|3444443|3444443|3144413|3114113|.34143.|.33333.|..3.3..', bubble: '.333.|3...4|3....|3...3|.333.', drop: '.3.|343|343|232', cross: '..3..|..4..|34443|..4..|..3..', rune1: '3.3|343|.4.|343', rune2: '.4.|3.3|4.4|3.3|.4.', rune3: '444|..3|.3.|3..|444', rune4: '4..|43.|4.3|43.|4..', rune5: '4.4|.3.|4.4|.3.|4.4', flower: '.33.33.|3443443|.34443.|.34443.|3443443|.33.33.', pop: '3.3|...|3.3',
  eye: '......33333......|...3344444433...|.33444111144433..|3344441..14444433|.33444111144433..|...3344444433...|......33333......',
  bigskull: '....3333333....|..33444444433..|.3444444444443.|.3444444444443.|344444444444443|344444444444443|341111444111143|341111444111143|341111444111143|344111414111443|.3444411144443.|..34444444443..|...344444443...|...342424243...|...342424243...|....3.3.3.3....' }).map(([k, s]) => [k, s.split('|').map(r => [...r].map(c => c === '.' ? 0 : +c))]));

class Plane {
  constructor(w, h) { const n = w * h; Object.assign(this, { w, h, col: new Uint32Array(n), z: new Float32Array(n), heat: [0, 1, 2].map(() => new Float32Array(n)), out: new Uint8Array(n * 4) }); this.o32 = new Uint32Array(this.out.buffer); this.none(); this.old = [0, 0, w, h]; }
  none() { this.x0 = this.w; this.y0 = this.h; this.x1 = 0; this.y1 = 0; }
  touch(a, b, c, d) { if (a < this.x0) this.x0 = a; if (b < this.y0) this.y0 = b; if (c > this.x1) this.x1 = c; if (d > this.y1) this.y1 = d; }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - .5) * .075);
export class Pix {
  constructor(w, h) { this.size(w, h); this.light = [null, null, null]; }
  size(w, h) { if (this.w === w && this.h === h) return; this.w = w; this.h = h; this.planes = [new Plane(w, h), new Plane(w, h)]; }   // 0 behind, 1 in front
  // ---- light. l = which of the three colour rows
  glow(p, l, x, y, r, h) { const P = this.planes[p], { w } = P, a = max(0, floor(x - r)), b = max(0, floor(y - r)), c = min(w - 1, floor(x + r)), d = min(P.h - 1, floor(y + r)), q = 1 / (r * r), H = P.heat[l]; if (a > c || b > d) return; P.touch(a, b, c, d); for (let Y = b; Y <= d; Y++) { const v = (Y + .5 - y) ** 2 * q; if (v >= 1) continue; for (let X = a, i = Y * w + a; X <= c; X++, i++) { const k = 1 - v - (X + .5 - x) ** 2 * q; if (k > 0) H[i] += h * k * k; } } }
  dot(p, l, x, y, s, h) { const P = this.planes[p], a = max(0, round(x - s / 2)), b = max(0, round(y - s / 2)), c = min(P.w, round(x - s / 2) + s), d = min(P.h, round(y - s / 2) + s), H = P.heat[l]; if (a >= c || b >= d) return; P.touch(a, b, c - 1, d - 1); for (let Y = b; Y < d; Y++) for (let X = a; X < c; X++) H[Y * P.w + X] += h; }
  // from the head (x, y) to the tail: gets weaker
  line(p, l, x, y, X, Y, h, h1 = 0, s = 1) { const n = max(1, min(600, round(max(abs(X - x), abs(Y - y))))); for (let i = 0; i <= n; i++) { const k = i / n; this.dot(p, l, x + (X - x) * k, y + (Y - y) * k, s, h + (h1 - h) * k); } }
  star(p, l, x, y, n, h) { this.dot(p, l, x, y, 1, h); for (let i = 1; i <= n; i++) { const k = h * (1 - i / (n + 1)); this.dot(p, l, x + i, y, 1, k); this.dot(p, l, x - i, y, 1, k); this.dot(p, l, x, y + i, 1, k); this.dot(p, l, x, y - i, 1, k); } }
  // ---- matter
  put(P, X, Y, z, c) { if (X < 0 || Y < 0 || X >= P.w || Y >= P.h) return; const i = Y * P.w + X; if (P.col[i] && P.z[i] > z) return; P.col[i] = c; P.z[i] = z; P.touch(X, Y, X, Y); }
  // a rough ball: lit from the upper left; hot = burns or shines from inside; eat = holes grow in it until it is gone. z: bigger is nearer
  lump(p, R, x, y, z, r, { hot = 0, sd = 0, eat = 0, lo = .06, hi = .44, squash = .92 } = {}) {
    const P = this.planes[p], ry = r * squash, a = max(0, floor(x - r)), b = max(0, floor(y - ry)), c = min(P.w - 1, floor(x + r)), d = min(P.h - 1, floor(y + ry)), C = R.c, N = C.length; if (a > c || b > d || r < .6) return; P.touch(a, b, c, d); const ox = sd * 37.7 - x * 1.25, oy = sd * 91.3 - y * 1.25;
    for (let Y = b; Y <= d; Y++) { const v = (Y + .5 - y) / ry; for (let X = a, i = Y * P.w + a; X <= c; X++, i++) { const u = (X + .5 - x) / r, q = u * u + v * v; if (q >= 1) continue; const n = NOISE[(floor(Y * 1.25 + oy + 9e3) & 127) * M + (floor(X * 1.25 + ox + 9e3) & 127)], f = NOISE[(floor(Y * 4 + oy * 3 + 9e3) & 127) * M + (floor(X * 4 + ox * 3 + 9e3) & 127)]; if (q > .22 + n * .95 + (f - .5) * .3 || eat && n * .72 + f * .28 < eat) continue;
      const w = sqrt(1 - q), Z = z + w * r; if (P.col[i] && P.z[i] > Z) continue; let k = lo + max(0, .36 - u * .3 - v * .46 + (n - .5) * .85 + (f - .5) * .42) * (hi - lo) * 1.2; if (hot) k = max(k, hot + (n - .5) * .55 + (f - .5) * .14 - (1 - w) * .42 + v * .15); const j = floor(k * N); P.col[i] = C[j < 0 ? 0 : j >= N ? N - 1 : j]; P.z[i] = Z; } }
  }
  disc(p, R, x, y, z, r, k) { const P = this.planes[p], C = R.c; for (let Y = floor(y - r); Y <= y + r; Y++) for (let X = floor(x - r); X <= x + r; X++) { const u = (X + .5 - x) / r, v = (Y + .5 - y) / r; if (u * u + v * v > 1.1) continue; const j = floor((k - u * .24 - v * .34 + (noise(X * 3, Y * 3) - .5) * .16) * C.length); this.put(P, X, Y, z + r * (1 - abs(u)), C[max(0, min(C.length - 1, j))]); } }
  tri(p, R, z, k, x0, y0, x1, y1, x2, y2) { const P = this.planes[p], C = R.c, A = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (abs(A) < .5) return; for (let Y = floor(min(y0, y1, y2)); Y <= max(y0, y1, y2); Y++) for (let X = floor(min(x0, x1, x2)); X <= max(x0, x1, x2); X++) { const x = X + .5, y = Y + .5, a = ((x1 - x) * (y2 - y) - (x2 - x) * (y1 - y)) / A, b = ((x2 - x) * (y0 - y) - (x0 - x) * (y2 - y)) / A; if (a < -.02 || b < -.02 || a + b > 1.02) continue; this.put(P, X, Y, z, C[max(0, min(C.length - 1, floor((k + a * .14 + (noise(X * 2.3, Y * 1.1) - .5) * .16) * C.length)))]); } }
  // a small flat picture; flip and turn in quarter steps, dim = darker, thin = only every second pixel
  glyph(p, R, name, x, y, z, { turn = 0, dim = 0, thin = 0, big = 1 } = {}) { const G = GLYPH[name], h = G.length, w = G[0].length, P = this.planes[p], C = R.c, N = C.length; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = G[j][i]; if (!v) continue; const [a, b] = turn & 1 ? [h - 1 - j, i] : [i, j], X = round(x - (turn & 1 ? h : w) * big / 2) + (turn & 2 ? (turn & 1 ? h : w) - 1 - a : a) * big, Y = round(y - (turn & 1 ? w : h) * big / 2) + (turn & 4 ? (turn & 1 ? w : h) - 1 - b : b) * big; for (let q = 0; q < big * big; q++) { const xx = X + q % big, yy = Y + floor(q / big); if (thin && noise(xx * 7.3, yy * 5.9) < thin) continue; this.put(P, xx, yy, z, C[max(0, min(N - 1, floor((v / 4 - .06 - dim) * N)))]); } } }
  // ---- all together. rows: colours of the three kinds of light, ink: the dark edge of matter
  paint(rows, ink = 0) {
    for (const P of this.planes) { const { w, h, col, out, o32: O } = P, [a0, b0, c0, d0] = P.old; for (let Y = b0; Y < d0; Y++) O.fill(0, Y * w + a0, Y * w + c0); const a = max(0, P.x0 - 1), b = max(0, P.y0 - 1), c = min(w, P.x1 + 2), d = min(h, P.y1 + 2); P.old = [a, b, max(a, c), max(b, d)]; P.any = c > a && d > b; if (!P.any) { P.none(); continue; }
      for (let Y = b; Y < d; Y++) for (let X = a, i = Y * w + a; X < c; X++, i++) { let q = col[i]; if (!q && ink && (X > 0 && col[i - 1] || X < w - 1 && col[i + 1] || Y > 0 && col[i - w] || Y < h - 1 && col[i + w])) q = ink; O[i] = q; }
      for (let l = 0; l < 3; l++) { const C = rows[l], H = P.heat[l]; if (!C) continue; const N = C.length; for (let Y = b; Y < d; Y++) for (let X = a, i = Y * w + a; X < c; X++, i++) { let v = H[i]; if (v < .05) { H[i] = 0; continue; } H[i] = 0; v += BAYER[(Y & 3) * 4 + (X & 3)]; if (v < .09) continue; const j = floor(v * N), q = C[j >= N ? N - 1 : j], o = O[i]; if (j >= 2 && !(o >>> 24 && j < 3)) { O[i] = q; continue; } const A = j < 1 ? 92 : j < 2 ? 165 : 225, B = o >>> 24; if (!B) { O[i] = (q & 0xffffff | A << 24) >>> 0; continue; } const k = A / 255, m = (s) => ((o >> s & 255) * (1 - k) + (q >> s & 255) * k) | 0; O[i] = (max(A, B) << 24 | m(16) << 16 | m(8) << 8 | m(0)) >>> 0; } }
      for (let Y = b; Y < d; Y++) col.fill(0, Y * w + a, Y * w + c); void out; P.none(); }
  }
}

// ---- the particles, in the 3D space of the battle
let sd = 1; const rr = () => (sd = sd * 16807 % 2147483647) / 2147483647;
export class Stage {
  // env: see(x, y, z, o) fills o = [px, py, depth]; floor(x, z) = height of the ground; A hand and B middle of the target, both { x, y, z }
  constructor(pix, env, seed = 7) { this.p = pix; Object.assign(this, env); sd = seed; this.r = rr; this.t = 0; this.L = []; this.jobs = []; this.o = [0, 0, 0]; this.zA = this.zB = 0; this.end = 3; this.k = 1.6; }
  R(a, b) { return a + rr() * (b - a); }
  at(t, f) { this.jobs.push({ t, f }); } on(a, b, rate, f) { this.jobs.push({ a, b, rate, f, n: 0 }); } draw(a, b, f) { this.jobs.push({ a, b, d: f }); }
  // which picture: behind or in front of the nearest figure
  side(x, z, d) { let a = (x - this.C.x) ** 2 + (z - this.C.z) ** 2, Z = this.zA; const b = (x - this.B.x) ** 2 + (z - this.B.z) ** 2; if (b < a) { a = b; Z = this.zB; } if (this.more) for (const q of this.more) { const c = (x - q.F.x) ** 2 + (z - q.F.z) ** 2; if (c < a) { a = c; Z = q.zD; } } return d > Z ? 0 : 1; }
  add(q) { if (this.L.length < 5000) this.L.push(Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, life: 1, kind: 'dot', l: 0, s: 1, s1: null, h: 1, g: 0, d: 0, wob: 0, sd: rr() * 100 }, q)); return q; }
  // n thrown from one spot in all directions; up: 0 flat, 1 half ball
  burst(n, c, v0, v1, q, up = 1) { const o0 = typeof q === 'function' ? q(0, 0) : q; if (!o0.kind || o0.kind === 'streak' || o0.kind === 'star') n = round(n * this.k); for (let i = 0; i < n; i++) { const a = rr() * 2 * PI, e = up * rr(), f = sqrt(max(0, 1 - e * e)), v = this.R(v0, v1), o = typeof q === 'function' ? q(i, a) : q; this.add({ x: c.x, y: c.y, z: c.z, vx: cos(a) * f * v, vy: e * v, vz: sin(a) * f * v, ...o }); } }
  step(dt) {
    this.t += dt; const t = this.t; for (const j of this.jobs) { if (j.f && j.t != null) { if (!j.done && t >= j.t) { j.done = true; j.f(); } } else if (j.f && t >= j.a && t - dt < j.b) { j.n += dt * j.rate * this.k; const n = floor(j.n); j.n -= n; for (let i = 0; i < n; i++) j.f(min(1, max(0, (t - dt * (i + rr()) / n - j.a) / (j.b - j.a)))); } }
    const L = this.L; let m = 0; for (let i = 0; i < L.length; i++) { const q = L[i]; q.t += dt; if (q.t < 0) { L[m++] = q; continue; } if (q.t >= q.life) { q.last?.(q); continue; } if (q.d) { const k = Math.exp(-q.d * dt); q.vx *= k; q.vy *= k; q.vz *= k; } q.vy -= q.g * dt; if (q.wob) { const w = q.wob * dt, s = q.sd; q.vx += sin(t * 5.1 + s) * w; q.vz += cos(t * 4.3 + s * 1.7) * w; q.vy += sin(t * 3.7 + s * 2.3) * w * .6; }
      if (q.to) { const T = q.to, k = min(1, dt * q.pull * (.4 + 2.2 * q.t / q.life)); q.vx += (T.x - q.x) * k * 6; q.vy += (T.y - q.y) * k * 6; q.vz += (T.z - q.z) * k * 6; const e = Math.exp(-dt * 3.4); q.vx *= e; q.vy *= e; q.vz *= e; } if (q.turn) { const c = q.mid, x = q.x - c.x, z = q.z - c.z, a = q.turn * dt, C = cos(a), S = sin(a); q.x = c.x + x * C - z * S; q.z = c.z + x * S + z * C; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.g > 0 || q.low) { const f = this.floor(q.x, q.z) + .02; if (q.y < f) { q.y = f; if (q.stay) { q.vx = q.vz = q.vy = 0; } else { q.vy = abs(q.vy) * (q.bounce ?? .35); q.vx *= .6; q.vz *= .6; } } } L[m++] = q; } L.length = m;
  }
  xy(x, y, z) { const o = this.see(x, y, z, this.o); return o; }
  frame(rows, ink) {
    const p = this.p, t = this.t; this.sum = [0, 0, 0, 0]; this.zA = this.see(this.C.x, this.C.y + .95, this.C.z, this.o)[2]; this.zB = this.see(this.B.x, this.B.y, this.B.z, this.o)[2]; if (this.more) for (const q of this.more) q.zD = this.see(q.B.x, q.B.y, q.B.z, this.o)[2];
    for (const j of this.jobs) if (j.d && t >= j.a && t <= j.b) j.d((t - j.a) / (j.b - j.a), t - j.a);
    for (const q of this.L) { if (q.t < 0) continue; const k = q.t / q.life, [x, y, d] = this.see(q.x, q.y, q.z, this.o), P = q.p ?? this.side(q.x, q.z, d), s = q.s1 == null ? q.s : q.s + (q.s1 - q.s) * (q.fast ? 1 - (1 - k) ** 3 : k), h = q.h * (q.even ? 1 : k < .08 ? k / .08 : 1 - (k - .08) ** 2 * .9), Z = -d * 42;
      switch (q.kind) {
        case 'dot': p.dot(P, q.l, x, y, max(1, round(s)), h * (q.tw ? .55 + .45 * sin(t * q.tw + q.sd) : 1)); break; case 'glow': p.glow(P, q.l, x, y, max(1, s), h); break; case 'star': p.star(P, q.l, x, y, max(0, round(s * abs(sin(q.sd + t * (q.tw || 7))))), h); break;
        case 'streak': { const T = q.tail || .05, o = this.see(q.x - q.vx * T, q.y - q.vy * T, q.z - q.vz * T, this.o); p.line(P, q.l, x, y, o[0], o[1], h, 0, max(1, round(s))); break; }
        case 'lump': p.lump(P, q.R, x, y, Z, s, { hot: q.hot == null ? 0 : q.hot - q.cool * k, sd: q.sd, eat: k > (q.gone ?? .55) ? (k - (q.gone ?? .55)) / (1 - (q.gone ?? .55)) * 1.02 : 0, lo: q.lo, hi: q.hi, squash: q.squash }); break;
        case 'shard': { const a = q.sd + t * (q.spin || 0), c = cos(a) * s, n = sin(a) * s, e = q.slim || .38; p.tri(P, q.R, Z, (q.k ?? .55) + .3 * sin(a * 2 + q.sd), x + c, y + n, x - c * .8 - n * e, y - n * .8 + c * e, x - c * .5 + n * e, y - n * .5 - c * e); break; }
        case 'glyph': p.glyph(P, q.R, q.gl, x, y, Z, { turn: q.spin ? floor(q.sd + t * q.spin) & 7 : floor(q.sd) & (q.still ? 0 : 7), dim: k > .7 ? (k - .7) * .8 : 0, thin: k > .75 ? (k - .75) * 3.6 : 0, big: q.big || 1 }); break;
      } } p.paint(rows, ink);
  }
  // ---- helpers for the drawn parts
  // where the burning, shining dots are right now, and how much light they give together
  shine() {
    const s = this.sum; for (const q of this.L) { if (q.t < 0) continue; const k = q.t / q.life, r = q.s1 == null ? q.s : q.s + (q.s1 - q.s) * k, w = q.kind === 'lump' ? q.hot == null ? 0 : max(0, q.hot - q.cool * k - .15) * r * r * .8 : q.kind === 'dot' || q.kind === 'streak' || q.kind === 'star' ? q.h * r * r * (1 - k) * 1.5 : 0; if (w > 0) this.shed(q.x, q.y, q.z, w); }
    const w = s[3]; return w > 1 ? { x: s[0] / w, y: s[1] / w, z: s[2] / w, w } : null;
  }
  shed(x, y, z, w) { const s = this.sum; s[0] += x * w; s[1] += y * w; s[2] += z * w; s[3] += w; }
  gl(l, x, y, z, r, h, P) { this.sum && this.shed(x, y, z, r * r * h * .35); const [a, b, d] = this.see(x, y, z, this.o); this.p.glow(P ?? this.side(x, z, d), l, a, b, r, h); }
  dt(l, x, y, z, s, h, P) { const [a, b, d] = this.see(x, y, z, this.o); this.p.dot(P ?? this.side(x, z, d), l, a, b, s, h); }
  // a ring on the ground (or in the air: y), with pieces missing when gap > 0
  ring(l, c, r, h, { y, s = 1, gap = 0, turn = 0, tilt = 0 } = {}) { const n = max(12, round(r * 42 * 6.6 / max(1, s))); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + turn; if (gap && sin(a * 9 + turn * 5) * .5 + .5 < gap) continue; const x = c.x + cos(a) * r, z = c.z + sin(a) * r; this.dt(l, x, (y ?? this.floor(x, z) + .04) + sin(a) * tilt, z, s, h); } }
  // a torn line of lightning between two points (3D)
  bolt(l, a, b, h, { jag = .2, s = 1, forks = 0, glow = 0, n = 0 } = {}) { const len = hypot(b.x - a.x, b.y - a.y, b.z - a.z), N = n || max(3, round(len / .16)), T = []; let ox = 0, oy = 0, oz = 0; for (let i = 0; i <= N; i++) { const k = i / N, e = min(1, k * 5, (1 - k) * 5) * jag; ox = ox * .62 + this.R(-e, e); oy = oy * .62 + this.R(-e, e); oz = oz * .62 + this.R(-e, e); T.push({ x: a.x + (b.x - a.x) * k + ox, y: a.y + (b.y - a.y) * k + oy, z: a.z + (b.z - a.z) * k + oz }); } let q = null; T.forEach((v, i) => { const [x, y, d] = this.see(v.x, v.y, v.z, this.o), P = this.side(v.x, v.z, d); if (q) this.p.line(P, l, x, y, q[0], q[1], h, h, s); if (glow) this.p.glow(P, l, x, y, glow, h * .22); q = [x, y]; if (forks && i && rr() < forks) this.bolt(l, v, { x: v.x + this.R(-.7, .7), y: v.y + this.R(-.6, .5), z: v.z + this.R(-.7, .7) }, h * .62, { jag: jag * .7, s: 1, forks: forks * .25, glow: glow * .5 }); }); return T; }
}
