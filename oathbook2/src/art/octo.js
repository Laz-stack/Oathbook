// The small figures (art/octo/*.px.js): whole pictures put together from hand-drawn pieces, always seen from the side, about 46 pixels high.
// This file knows how to colour a piece, lay it down, turn it, and draw the dark line around everything.
import { KEY, PIECES } from './octo_data.js';
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), hexOf = c => '#' + c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
const int = c => { const [r, g, b] = c.map(v => Math.round(Math.min(255, Math.max(0, v)))); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; }, rich = (c, k) => { const m = (c[0] + c[1] + c[2]) / 3; return c.map(v => m + (v - m) * k); };
export const LINE = int([42, 16, 28]);
// one colour -> four tones: the shadows go to dark red and violet, the lights to warm yellow
export function tones(hex, { soft = 0, light = .5 } = {}) { const c = rgb(hex), m = (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255, b = rich(c, 1.12); return [mix(c.map(v => v * .36), [50, 14, 44], .42 - soft * .2), mix(rich(c.map(v => v * (.64 + soft * .08)), 1.25), [130, 36, 40], .13), b, mix(b, [255, 246, 208], light * (1.15 - m * .5))]; }
const PLAIN = Object.fromEntries(Object.entries(KEY).map(([k, v]) => [k, int(rgb(v))]));
// { '5678': '#2c6fb0' or [four colours] } -> what every letter looks like
export function paint(o) { const P = { ...PLAIN }; for (const [ks, v] of Object.entries(o)) { if (!v) continue; const t = typeof v === 'string' ? tones(v) : v; [...ks].forEach((k, i) => { P[k] = int(typeof t[i] === 'string' ? rgb(t[i]) : t[i]); }); } return P; }
// ---- pieces
const read = new Map();
export function piece(n) { let p = read.get(n); if (p) return p; const d = PIECES[n]; if (!d) return null; const [w, h, x, y, s] = d, k = []; for (let i = 0; i < s.length; i++) { if (s[i] === '(') { const e = s.indexOf(')', i), c = +s.slice(i + 1, e); for (let j = 0; j < c; j++) k.push(s[e + 1]); i = e + 1; } else k.push(s[i]); } p = { w, h, x, y, k }; read.set(n, p); return p; }
export const has = n => !!PIECES[n];
// turned by a degrees around its anchor (four times as big with clean slanted edges first, so that it still looks drawn)
export function turned(n, a) { a = ((Math.round(a / 3) * 3) % 360 + 360) % 360; if (!a) return piece(n); const id = n + '@' + a; let r = read.get(id); if (!r) read.set(id, r = turn(piece(n), a)); return r; }
export function turn(p, a, blank = '.') {
  if (a % 90 === 0) { const q = a / 90 % 4, w = q % 2 ? p.h : p.w, h = q % 2 ? p.w : p.h, k = Array(w * h), f = [(x, y) => [x, y], (x, y) => [y, p.h - 1 - x], (x, y) => [p.w - 1 - x, p.h - 1 - y], (x, y) => [p.w - 1 - y, x]][q]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [u, v] = f(x, y); k[y * w + x] = p.k[v * p.w + u]; } const o = [[p.x, p.y], [-(p.y + p.h - 1), p.x], [-(p.x + p.w - 1), -(p.y + p.h - 1)], [p.y, -(p.x + p.w - 1)]][q]; return { w, h, x: o[0], y: o[1], k }; }
  let { w, h, k } = p; for (let z = 0; z < 2; z++) { const g = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? blank : k[y * w + x], o = Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = g(x, y), u = g(x, y - 1), r = g(x + 1, y), l = g(x - 1, y), d = g(x, y + 1), i = y * 4 * w + x * 2; o[i] = l === u && l !== d && u !== r ? u : c; o[i + 1] = u === r && u !== l && r !== d ? r : c; o[i + 2 * w] = l === d && l !== u && d !== r ? d : c; o[i + 2 * w + 1] = d === r && d !== l && r !== u ? r : c; } k = o; w *= 2; h *= 2; }
  const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), X = [], Y = []; for (const [x, y] of [[p.x, p.y], [p.x + p.w, p.y], [p.x, p.y + p.h], [p.x + p.w, p.y + p.h]]) { X.push(x * c - y * s); Y.push(x * s + y * c); } const x0 = Math.floor(Math.min(...X)) - 1, y0 = Math.floor(Math.min(...Y)) - 1, W = Math.ceil(Math.max(...X)) - x0 + 2, H = Math.ceil(Math.max(...Y)) - y0 + 2, out = Array(W * H).fill(blank);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x + x0, v = y + y0, a1 = u * c + v * s - p.x + .5, b1 = -u * s + v * c - p.y + .5, i = Math.floor(a1 * 4), j = Math.floor(b1 * 4); if (i >= 0 && j >= 0 && i < w && j < h) out[y * W + x] = k[j * w + i]; } return { w: W, h: H, x: x0, y: y0, k: out };
}
// ---- a picture that is being put together. ox, oy: where 0,0 lies
export class Pic {
  constructor(w, h, ox, oy) { this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.d = new Uint32Array(w * h); }
  // p: a piece or its name. flip: other way round, edge: a dark seam on what lies under it, lean: rows slide sideways [pixels, at row, from row], wide: [columns more, at column], cut: rows less [how many, from row], only: letters, dark: 0..1
  put(p, x, y, P, { flip, edge = 0, lean, wide, cut, dark = 0, under, below } = {}) {
    if (typeof p === 'string') p = piece(p); if (!p) return this; const { d, w, h } = this, on = [], add = wide?.[0] || 0, at = wide?.[1] || 0; x += this.ox; y += this.oy; const C = new Map(), col = k => { let c = C.get(k); if (c == null) { c = P[k]; if (dark) { const v = [c & 255, c >> 8 & 255, c >> 16 & 255]; c = int(mix(v, [40, 18, 50], dark)); } C.set(k, c); } return c; };
    for (let j = 0; j < p.h; j++) { let r = p.y + j; if (cut) { if (r >= cut[1] && r < cut[1] + cut[0]) continue; if (r >= cut[1] + cut[0]) r -= cut[0]; } const Y = y + r; if (Y < 0 || Y >= h || below != null && r >= below) continue; const s = lean ? Math.round(lean[0] * Math.max(0, Math.min(1.35, (lean[2] - r) / (lean[2] - lean[1])))) : 0;
      for (let i = 0; i < p.w; i++) { const k = p.k[j * p.w + i]; if (k === '.' || k == null) continue; let c = p.x + i; const reps = add > 0 && c === at ? add + 1 : 1; if (add < 0 && c >= at && c < at - add) continue; if (add && c > at) c += add; for (let q = 0; q < reps; q++) { const X = x + (flip ? -c - q : c + q) + s; if (X < 0 || X >= w) continue; const n = Y * w + X; if (under && d[n]) continue; d[n] = typeof k === 'number' ? k : col(k); if (edge) on.push(n); } } }
    if (edge && on.length) { const S = new Set(on); for (const n of on) for (const m of [n + 1, n - 1, n + w, n - w]) if (!S.has(m) && d[m] && d[m] !== LINE) { S.add(m); const c = d[m]; d[m] = int(mix([c & 255, c >> 8 & 255, c >> 16 & 255], [42, 16, 28], edge)); } } return this;
  }
  dot(x, y, c) { x += this.ox; y += this.oy; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); }
  outline(c = LINE) { const { d, w, h } = this, o = d.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!d[i] && (x && d[i - 1] || x < w - 1 && d[i + 1] || y && d[i - w] || y < h - 1 && d[i + w])) o[i] = c; } this.d = o; return this; }
  // the finished picture as a piece (for turning it when somebody falls)
  piece() { let a = this.w, b = this.h, c = 0, e = 0; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.d[y * this.w + x]) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y); } const w = c - a + 1, h = e - b + 1, k = Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) k[y * w + x] = this.d[(y + b) * this.w + x + a] || '.'; return { w, h, x: a - this.ox, y: b - this.oy, k }; }
}
// the lowest row of a piece that has anything in it (rows from its top)
export function lowest(p) { for (let y = p.h - 1; y > 0; y--) for (let x = 0; x < p.w; x++) { const k = p.k[y * p.w + x]; if (k && k !== '.') return y + 1; } return p.h; }
