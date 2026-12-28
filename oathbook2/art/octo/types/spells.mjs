// node spells.mjs <folder> [names] [seconds,...] : pictures of the pixel spells without the game, on a plain ground with two figures' places kept free. Then python3 spells.py <folder>
import { writeFileSync } from 'fs'; import { Pix, Stage } from '../../../src/rich/pix.js'; import { FX, inkOf } from '../../../src/rich/pixfx.js';
const [, , out, names = '', times = ''] = process.argv, W = 420, H = 270, P = .5, Y = .35, D = 17, U = 42, sp = Math.sin(P), cp = Math.cos(P), sy = Math.sin(Y), cy = Math.cos(Y);
const see = (x, y, z, o) => { const a = x * cy - z * sy, b = x * sy + z * cy, d = D - (b * cp + y * sp), k = D / d * U; o[0] = W / 2 + a * k; o[1] = H * .66 - (y * cp - b * sp) * k; o[2] = d; return o; }, C = { x: -2.5, y: 0, z: .5 }, F = { x: 2.1, y: 0, z: -.4 }, l = Math.hypot(F.x - C.x, F.z - C.z), dir = { x: (F.x - C.x) / l, z: (F.z - C.z) / l }, stats = {};
for (const n of names ? names.split(',') : Object.keys(FX)) {
  const f = FX[n], p = new Pix(W, H), S = new Stage(p, { see, floor: () => 0, C, F, A: { x: C.x + dir.x * .45, y: .95, z: C.z + dir.z * .45 }, B: { x: F.x, y: .95, z: F.z }, dir, sd: { x: -dir.z, z: dir.x }, len: l }); f.play(S); const at = times ? times.split(',').map(Number) : [.6, S.hit - .15, S.hit + .06, S.hit + .3, S.hit + .75, S.hit + 1.5]; let i = 0, most = 0, ms = 0, fr = 0; const dt = 1 / 30;
  while (S.t < S.end && i < at.length) { S.step(dt); const t0 = performance.now(); S.frame(f.rows, inkOf(f)); ms += performance.now() - t0; fr++; most = Math.max(most, S.L.length); while (i < at.length && S.t >= at[i]) { p.planes.forEach((q, j) => writeFileSync(`${out}/${n}_${i}_${j}.raw`, q.out)); i++; } }
  stats[n] = { most, ms: +(ms / fr).toFixed(1) };
}
const o = [0, 0, 0]; writeFileSync(out + '/where.json', JSON.stringify({ W, H, C: see(C.x, 0, C.z, o).slice(0, 2), F: see(F.x, 0, F.z, o).slice(0, 2), n: Object.keys(stats) })); console.log(JSON.stringify(stats));
