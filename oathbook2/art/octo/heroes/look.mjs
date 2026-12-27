// node look.mjs out-folder : every moment as raw pixels + a list
import { writeFileSync, mkdirSync } from 'fs'; import { MOVES, draw, D } from './moves.js';
const out = process.argv[2]; mkdirSync(out, { recursive: true }); const N = Object.keys(MOVES), t = {}; const b = Buffer.concat(N.map(n => { const r = draw(n); t[n] = r.tip.map(Math.round); return Buffer.from(r.px.buffer); })); writeFileSync(out + '/all.raw', b); writeFileSync(out + '/list.json', JSON.stringify({ N, D, t }));
