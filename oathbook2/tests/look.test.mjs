// Every monster has a figure: the body can be built in all 23 poses, has a sensible size and no broken numbers.
import { readFileSync } from 'node:fs';
import { MONSTERS } from '../src/data/monsters.js';
import { hasBeast, beastSheet } from '../src/art/beasts2.js';
import '../src/art/beasts3.js';
const people = readFileSync(new URL('../src/art/people.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/looks.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/rich/sheets.js', import.meta.url), 'utf8'), LEN = { Tiny: [.15, 2.2], Small: [.4, 2.6], Medium: [.5, 3.6], Large: [.9, 6.4], Huge: [1.8, 8.5], Gargantuan: [2.5, 10] }; let n = 0, bad = 0; const no = t => { bad++; console.log('FAIL', t); };
for (const [name, m] of Object.entries(MONSTERS)) { if (!hasBeast(name)) { n++; if (!people.includes(name)) no(name + ': no figure'); continue; }
  const r = await beastSheet(name, true), [a, b] = LEN[m.size], big = Math.max(r.bx * 2, r.top); n += 3; if (!(big > a && big < b)) no(`${name} (${m.size}): size ${big.toFixed(2)}`); const low = Math.min(...r.pens[0].L.flatMap(q => (q.p ? [q.p] : q.P).map(p => p[1]))); if (low < -.3) no(`${name}: ${low.toFixed(2)} below the ground`); if (r.pens.some(p => !p.L.length || p.L.some(q => [...(q.p || []), ...(q.P || []).flat(), ...[q.r].flat()].some(v => v !== undefined && !Number.isFinite(v))))) no(name + ': broken numbers'); if (!r.pens[0].head) no(name + ': no head for the portrait'); }
console.log(bad ? `${bad} problems` : 'PASS look:', n, 'checks'); process.exit(bad ? 1 : 0);
