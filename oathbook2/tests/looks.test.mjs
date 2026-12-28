// The pixel show of all 393 spells, without the game: each one plays, shows something at the moment it hits, ends, and no two look the same
import { scene } from '../art/octo/types/book.mjs'; import { rowsOf, edge } from '../src/rich/pixbook.js'; import { SPELLS } from '../src/data/spells.js';
let n = 0, bad = 0; const no = t => { if (++bad < 40) console.log('FAIL', t); }, all = Object.values(SPELLS), seen = [], at = [.05, .45];
for (const s of all) { n += 4; try { const { S, X } = scene(s), dt = 1 / 30, pics = []; let dots = 0, i = 0; while (S.t < S.end && S.t < 20) { S.step(dt); S.frame(rowsOf(X), edge(X)); if (i < at.length && S.t >= S.hit + at[i]) { i++; pics.push(...S.p.planes.map(q => q.o32.slice())); } }
  if (!(S.hit > 0)) no(s.name + ' never hits'); if (S.end > 9 || !Number.isFinite(S.end)) no(`${s.name} lasts ${S.end} s`); for (const q of pics) for (const v of q) if (v) dots++; if (dots < 250) no(`${s.name} shows only ${dots} dots`);
  // small picture of where which colour is
  const g = new Float32Array(20 * 14 * 3); pics.forEach(q => q.forEach((v, j) => { if (!v) return; const c = ((j / 300 | 0) / 15 | 0) * 20 + (j % 300 / 15 | 0); g[c * 3] += v & 255; g[c * 3 + 1] += v >> 8 & 255; g[c * 3 + 2] += v >> 16 & 255; })); let l = 0; for (const v of g) l += v * v; l = Math.sqrt(l) || 1; for (let j = 0; j < g.length; j++) g[j] /= l; seen.push([s.name, g]);
} catch (e) { no(s.name + ' ' + e.stack.split('\n').slice(0, 2).join(' ')); } }
const near = []; for (let a = 0; a < seen.length; a++) for (let b = a + 1; b < seen.length; b++) { n++; let d = 0; for (let j = 0; j < seen[a][1].length; j++) d += seen[a][1][j] * seen[b][1][j]; if (d > .97) near.push([d, seen[a][0] + ' = ' + seen[b][0]]); }
near.sort((a, b) => b[0] - a[0]); for (const [d, t] of near) if (d > .985) no('look the same: ' + t + ' ' + d.toFixed(3)); if (process.argv[2]) console.log(near.map(q => q[0].toFixed(3) + ' ' + q[1]).join('\n'));
console.log(bad ? `${bad} problems` : 'PASS looks:', seen.length, 'spells,', n, 'checks'); process.exit(bad ? 1 : 0);
