// Small drawing kit for all figures, drawn live in the browser. A figure is a stack of parts; every part is a drawn
// shape with its own colour steps, and gets a dark line around it when it is laid down. One picture = 96 x 96 pixels.
export const CW = 96, CH = 96, FEET = 90, CX0 = 48, COLS = 23;
const code = k => k.charCodeAt(0);
export const newPart = () => new Uint8Array(CW * CH);
export const put = (b, x, y, k) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < CW && y < CH && k) b[y * CW + x] = code(k); };
export const at = (b, x, y) => x < 0 || y < 0 || x >= CW || y >= CH ? 0 : b[y * CW + x];
export const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), step = (ramp, v) => ramp[lim(Math.floor(v * ramp.length), 0, ramp.length - 1)];
const curve = pts => { const o = [], n = pts.length; for (let i = 0; i < n; i++) { const [p0, p1, p2, p3] = [-1, 0, 1, 2].map(k => pts[(i + k + n) % n]); for (let s = 0; s < 6; s++) { const t = s / 6, f = j => .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3); o.push([f(0), f(1)]); } } return o; };
// closed shape; col = one colour key, or (x, y) => key
export function shape(b, pts, col, soft = true) { const P = soft ? curve(pts) : pts, ys = P.map(p => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) { const X = []; for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], q = y + .5; if ((ay <= q) !== (by <= q)) X.push(ax + (q - ay) / (by - ay) * (bx - ax)); } X.sort((p, q) => p - q); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.ceil(X[i] - .5); x + .5 < X[i + 1]; x++) put(b, x, y, typeof col === 'function' ? col(x, y) : col); } }
// a limb from a to b that gets wider or thinner; brightness across it, light from the upper left
export function limb(b, [ax, ay], [bx, by], r0, r1, ramp, bias = 0) { const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy || 1, R = Math.max(r0, r1) + 1; for (let y = Math.floor(Math.min(ay, by) - R); y < Math.max(ay, by) + R; y++) for (let x = Math.floor(Math.min(ax, bx) - R); x < Math.max(ax, bx) + R; x++) { const t = lim(((x + .5 - ax) * vx + (y + .5 - ay) * vy) / L), r = r0 + (r1 - r0) * t, dx = x + .5 - ax - vx * t, dy = y + .5 - ay - vy * t; if (dx * dx + dy * dy <= r * r) put(b, x, y, step(ramp, .55 - (dx * .7 + dy * .5) / r * .42 + bias)); } }
export function stroke(b, x0, y0, x1, y1, k) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) put(b, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), k); }
export const ball = (b, x, y, r, ramp, bias = 0) => limb(b, [x, y], [x, y], r, r, ramp, bias);

// ---- colours: every ramp has fixed letters; the darker neighbour is used where one part lies on another
export const RAMPS = { hair: '12345', skin: 'abcd', main: 'ABCDE', second: 'FGHIJ', metal: 'mnop', gold: 'uvwx', wood: 'qrst', gem: 'TUV', bone: 'KLMN', eye: 'yY', glow: 'WXZ', extra: '6789' };
const DEEP = new Uint8Array(128), K = code('k'); for (const r of Object.values(RAMPS)) [...r].forEach((c, i) => { DEEP[code(c)] = i < 1 ? K : code(r[Math.max(0, i - (i > 3 ? 3 : i > 1 ? 2 : 1))]); });
const hsl = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h * 12) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)].map(v => Math.round(v * 255)); };
const toHsl = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let h = M === r ? (g - b) / d % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [((h / 6) + 1) % 1, s, l]; };
const near = (h, to, k) => { let d = to - h; d -= Math.round(d); return (h + d * k + 1) % 1; };
// one colour -> steps from dark to light: shadows turn to violet, lights to warm yellow
export function ramp(hex, n) { const [h, s, l] = toHsl(hex), out = []; for (let i = 0; i < n; i++) { const t = n === 1 ? .5 : i / (n - 1), u = t - .55, L = lim(u < 0 ? l * (1 + u * 1.25) : l + (1 - l) * u * 1.15, .05, .97), H = u < 0 ? near(h, .72, -u * .30) : near(h, .13, u * .30); out.push(hsl(H, lim(Math.min(s * (u < 0 ? 1.05 : 1), s * (1 - Math.abs(2 * l - 1)) * 1.5 / Math.max(.04, 1 - Math.abs(2 * L - 1))), 0, 1), L)); } return out; }
const hexes = l => l.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));
export const METAL = { steel: hexes(['#454a63', '#7f87a6', '#c3cbdd', '#ffffff']), dark: hexes(['#23222e', '#444356', '#77788e', '#b9bccd']), bronze: hexes(['#5b3520', '#9a6233', '#d79a52', '#ffe0a0']) };
export function palette(p = {}) {   // {main:'#hex', …} -> table of 128 colours
  const t = new Uint8Array(128 * 4), base = { hair: '#6b4326', skin: '#e9a983', main: '#4d3fae', second: '#d9cdb8', metal: METAL.steel, gold: hexes(['#67391f', '#b0702a', '#eeb340', '#ffeb9c']), wood: hexes(['#2b1718', '#573122', '#8a5733', '#c08d55']), gem: hexes(['#1a5878', '#37b6d6', '#a4f6ff']), bone: '#cdbb98', eye: hexes(['#2c78c0', '#7cc4f4']), glow: hexes(['#ff9a2a', '#ffd35a', '#fff6c8']), extra: '#7a4b2c', ...p };
  const set = (k, c) => t.set([...c, 255], code(k) * 4); for (const [name, keys] of Object.entries(RAMPS)) { const v = base[name], r = typeof v === 'string' ? ramp(v, keys.length) : v; [...keys].forEach((k, i) => set(k, r[i])); } set('k', [27, 16, 34]); set('_', [255, 255, 255]); set('!', [176, 40, 60]); return t;
}
// lays a part on the figure: black line where it meets the air, a darker shade of itself where it lies on another part
// relief: the richer look also wants to know where every pixel looks, so that light can fall on the real shape. Every part gets round edges.
export const relief = { on: false }; const DI = new Float32Array(CW * CH), HI = new Float32Array(CW * CH);
function round(fig, b) {
  let x0 = CW, x1 = -1, y0 = CH, y1 = -1; for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (b[y * CW + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) return; fig.n ??= new Int8Array(CW * CH * 2); let m = 0; const g = (x, y) => x < x0 || x > x1 || y < y0 || y > y1 ? 0 : DI[y * CW + x];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * CW + x; DI[i] = b[i] ? Math.min(g(x - 1, y) + 1, g(x, y - 1) + 1, g(x - 1, y - 1) + 1.4, g(x + 1, y - 1) + 1.4) : 0; } for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) { const i = y * CW + x; if (b[i]) { DI[i] = Math.min(DI[i], g(x + 1, y) + 1, g(x, y + 1) + 1, g(x + 1, y + 1) + 1.4, g(x - 1, y + 1) + 1.4); if (DI[i] > m) m = DI[i]; } }
  const R = Math.min(9, m + .6), H = (x, y) => { if (x < x0 || x > x1 || y < y0 || y > y1) return 0; return HI[y * CW + x]; }; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * CW + x, q = 1 - Math.min(1, DI[i] / R); HI[i] = b[i] ? R * Math.sqrt(1 - q * q) * .8 : 0; }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * CW + x; if (!b[i]) continue; const a = (H(x - 1, y) - H(x + 1, y)) * .5 + (H(x - 2, y) - H(x + 2, y)) * .12, c = (H(x, y + 1) - H(x, y - 1)) * .5 + (H(x, y + 2) - H(x, y - 2)) * .12, l = Math.hypot(a, c, 1); fig.n[i * 2] = a / l * 127; fig.n[i * 2 + 1] = c / l * 127; }
}
export function normals(fig) { const im = new ImageData(CW, CH), d = im.data, n = fig.n; for (let i = 0; i < CW * CH; i++) { if (!fig[i]) continue; d[i * 4] = 128 + (n ? n[i * 2] : 0); d[i * 4 + 1] = 128 + (n ? n[i * 2 + 1] : 0); d[i * 4 + 2] = 255; d[i * 4 + 3] = 255; } return im; }
export function lay(fig, b, inner = true) { if (relief.on) round(fig, b); for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const i = y * CW + x; if (b[i]) continue; const n = (y > 0 && b[i - CW]) || (y < CH - 1 && b[i + CW]) || (x > 0 && b[i - 1]) || (x < CW - 1 && b[i + 1]); if (n) { if (!fig[i]) fig[i] = K; else if (inner && fig[i] !== K) fig[i] = DEEP[n] || K; } } for (let i = 0; i < b.length; i++) if (b[i]) fig[i] = b[i]; }
export const draw = (fig, fn, inner) => { const b = newPart(); fn(b); lay(fig, b, inner); return b; };
export const stamp = (fig, fn) => { const b = newPart(); fn(b); for (let i = 0; i < b.length; i++) if (b[i]) fig[i] = b[i]; };
export const mirror = fig => { const o = newPart(); for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) o[y * CW + CW - 1 - x] = fig[y * CW + x]; return o; };
// a figure lying down or leaning: turned around its feet, then every pixel snapped to the grid again
export function turned(fig, deg, dx, dy) { const o = newPart(), N = fig.n && (o.n = new Int8Array(CW * CH * 2)), a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), cy = FEET - 6; for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const u = x - CX0 - dx, v = y - cy - dy, k = at(fig, Math.round(CX0 + u * c + v * s), Math.round(cy - u * s + v * c)); if (k) { o[y * CW + x] = k; if (N) { const j = Math.round(cy - u * s + v * c) * CW + Math.round(CX0 + u * c + v * s), a = fig.n[j * 2], b = -fig.n[j * 2 + 1]; N[(y * CW + x) * 2] = a * c - b * s; N[(y * CW + x) * 2 + 1] = -(a * s + b * c); } } } return o; }
export function toImage(fig, pal, w = CW, h = CH, ox = 0, oy = 0) { const im = new ImageData(w, h), d = new Uint32Array(im.data.buffer), P = new Uint32Array(pal.buffer); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = at(fig, x + ox, y + oy); if (k) d[y * w + x] = P[k]; } return im; }

// ---- a whole sheet: 23 pictures (0-3 idle, 4-9 walk, 10-12 cast, 13-15 strike, 16 hurt, 17-19 fall, 20-22 shoot) from front, side and back
const breath = async t0 => { if (performance.now() - t0 > 9) { await new Promise(r => setTimeout(r)); return performance.now(); } return t0; };
export async function sheetOf(cell, pal, faceAt = [31, 23], tipAt) {   // cell(row, column) -> figure
  const c = Object.assign(document.createElement('canvas'), { width: CW * COLS, height: CH * 3 }), g = c.getContext('2d'), tip = [[], [], []]; let t0 = performance.now(), face;
  for (let r = 0; r < 3; r++) { let hurt; for (let i = 0; i < COLS; i++) { let f; if (i > 16 && i < 20) { const [a, dx, dy] = [[24, 0, 0], [58, -4, -4], [86, -12, -7]][i - 17]; f = turned(hurt, r === 1 ? -a : a, r === 1 ? -dx : dx, dy); } else f = cell(r, i); if (i === 16) hurt = f; g.putImageData(toImage(f, pal), i * CW, r * CH); tip[r][i] = tipAt?.(r, i) || [0, 34]; if (!r && !i) face = Object.assign(document.createElement('canvas'), { width: 34, height: 34 }), face.getContext('2d').putImageData(toImage(f, pal, 34, 34, ...faceAt), 0, 0); t0 = await breath(t0); } }
  return { canvas: c, face, tip };
}
