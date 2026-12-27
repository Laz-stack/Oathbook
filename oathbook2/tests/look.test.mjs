// Every monster has a figure. The small figures: every pose of every hero, person and animal can be put together from the pieces, stands on the ground and has a sensible size. The others: the body can be built and has no broken numbers.

import { MONSTERS } from '../src/data/monsters.js';
import { hasBeast, beastSheet } from '../src/art/beasts2.js';
import '../src/art/beasts3.js';
import { BEASTS, drawBeast, hasOcto, movesOf, rigOf } from '../src/art/octo_beast.js';
import '../src/art/octo_strange.js';
import { heroRig, listOf, draw, W, FOOT } from '../src/art/octo_hero.js';
import { piece, Pic } from '../src/art/octo.js';
import { PEOPLE, fake } from '../src/art/people.js';
import { quickHero } from '../src/hero.js';
import { seeded } from '../src/rng.js';
import { PARTS } from '../src/rich/poses.js';
const LEN = { Tiny: [.15, 2.2], Small: [.4, 2.6], Medium: [.5, 3.6], Large: [.9, 6.4], Huge: [1.8, 8.5], Gargantuan: [2.5, 10] }; let n = 0, bad = 0; const no = t => { if (++bad < 40) console.log('FAIL', t); }, total = PARTS.reduce((a, [, c]) => a + c, 0);
// a piece that does not exist would simply be missing in the picture: count them
const lost = new Set(), put = Pic.prototype.put; Pic.prototype.put = function (p, ...a) { if (p == null || typeof p === 'string' && !piece(p)) lost.add(String(p)); if (!Number.isInteger(a[0]) || !Number.isInteger(a[1])) lost.add((typeof p === 'string' ? p : 'a piece') + ' at half a pixel'); return put.call(this, p, ...a); };
const box = (d, w, h) => { let l = w, r = 0, t = h, b = 0, c = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[y * w + x]) { c++; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); } return { w: r - l + 1, h: b - t + 1, b, c }; };
const person = (h, name) => { const R = heroRig(h), L = listOf(R); n += 2; if (L.length !== total) no(`${name}: ${L.length} pictures instead of ${total}`); for (const q of new Set(L)) { const G = draw(R, q), B = box(G.d, W, W); n += 2; if (B.c < 300 || B.h > 125) no(`${name} ${q}: ${B.w} x ${B.h}`); if (q !== 'c1' && q !== 'd1' && Math.abs(B.b - (W - FOOT)) > 6) no(`${name} ${q}: feet at ${B.b - (W - FOOT)}`); } };
for (const p of Object.keys(PEOPLE)) { person(fake(p), p); if (!MONSTERS[p]) no(p + ' is no monster'); }
const CLS = ['Barbarian', 'Bard', 'Cleric', 'Druid', 'Fighter', 'Monk', 'Paladin', 'Ranger', 'Rogue', 'Sorcerer', 'Warlock', 'Wizard'], SP = ['Aasimar', 'Dragonborn', 'Dwarf', 'Elf', 'Gnome', 'Goliath', 'Halfling', 'Human', 'Orc', 'Tiefling']; CLS.forEach((cls, i) => SP.forEach((species, j) => { if ((i + j) % 3 === 0) person(quickHero({ cls, species, rnd: seeded(i * 20 + j), level: 5 }), species + ' ' + cls); }));
// node tests/look.test.mjs 0/3: only this third of the monsters (to run the parts side by side)
const [part, of] = (process.argv[2] || '0/1').split('/').map(Number);
for (const [name, B] of Object.entries(BEASTS).filter((_, i) => i % of === part)) { n++; if (!MONSTERS[name]) { no(name + ' is no monster'); continue; } const [a, b] = LEN[MONSTERS[name].size]; for (const q of new Set(movesOf(rigOf(name)))) { const { pic, tip } = drawBeast(name, q, 320, 10), X = box(pic.d, 320, 320), big = Math.max(X.w, X.h) * 1.25 / 42; n += 2; if (X.c < 60 || !tip.every(Number.isFinite)) no(`${name} ${q}: empty`); if (q === 'i0' && !(big > a && big < b)) no(`${name}: ${big.toFixed(2)} squares`); if (X.b > 318) no(`${name} ${q}: cut off at the ground`); if (X.h > 308 || X.w > 317) no(`${name} ${q}: too big for the picture, ${X.w} x ${X.h}`); if (!/^[cdr]/.test(q) && !['floating', 'bat', 'many', 'blade'].includes(B.plan.name) && X.b < (['bird', 'swim'].includes(B.plan.name) ? 286 : 300)) no(`${name} ${q}: ${310 - X.b} above the ground`); } }
if (lost.size) no('missing pieces: ' + [...lost].slice(0, 12).join(', '));
for (const [name, m] of Object.entries(MONSTERS)) { if (PEOPLE[name] || hasOcto(name)) { n++; continue; } if (!hasBeast(name)) { no(name + ': no figure'); continue; }
  const r = await beastSheet(name, true), [a, b] = LEN[m.size], big = Math.max(r.bx * 2, r.top); n += 3; if (!(big > a && big < b)) no(`${name} (${m.size}): size ${big.toFixed(2)}`); const low = Math.min(...r.pens[0].L.flatMap(q => (q.p ? [q.p] : q.P).map(p => p[1]))); if (low < -.3) no(`${name}: ${low.toFixed(2)} below the ground`); if (r.pens.some(p => !p.L.length || p.L.some(q => [...(q.p || []), ...(q.P || []).flat(), ...[q.r].flat()].some(v => v !== undefined && !Number.isFinite(v))))) no(name + ': broken numbers'); if (!r.pens[0].head) no(name + ': no head for the portrait'); }
console.log(bad ? `${bad} problems` : 'PASS look:', n, 'checks'); process.exit(bad ? 1 : 0);
