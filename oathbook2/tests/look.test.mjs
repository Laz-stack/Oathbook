// The people drawn by the app itself: heroes of every class and species, townspeople, every weapon, hair, beard, face, body and cape.
// Every moment is there, stands on the ground, is not cut off, keeps few colours, and nobody looks like somebody else.
import { draw } from '../src/art/figure/drawing.js';
import { MOMENTS } from '../src/art/figure/moments.js';
import { HAIRS, BEARDS, FACES, BODIES, CAPES, CLOTH, HAIR_COL } from '../src/art/hero.js';
import { WEAPONS, ARMOR } from '../src/data/core.js';
import { CLASSES } from '../src/data/classes.js';
import { SPECIES } from '../src/data/core.js';
import { quickHero, LOOK0 } from '../src/hero.js';
import { folkLook } from '../src/art/people.js';
import { seeded } from '../src/rng.js';
let n = 0, bad = 0; const no = t => { if (++bad < 40) console.log('FAIL', t); }, FOOT = 10, ALL = Object.keys(MOMENTS), SOME = ['w2', 'a4', 'y4'];
const see = (h, q, name) => {
  const { d, w, tip, face } = draw(h, q); let l = w, r = 0, t = w, b = 0, c = 0, hash = 7; const cols = new Set(); for (let i = 0; i < d.length; i++) { hash = Math.imul(hash ^ d[i], 16777619); if (!d[i]) continue; const x = i % w, y = i / w | 0; c++; cols.add(d[i]); if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; } n += 5;
  if (c < 900) no(`${name} ${q}: nearly empty`); if (l < 1 || r > w - 2 || t < 1) no(`${name} ${q}: cut off`); if (cols.size > 260) no(`${name} ${q}: ${cols.size} colours`); if (![...tip, ...face].every(Number.isFinite)) no(`${name} ${q}: hand or face is missing`); if (!/^[cdayehrob]/.test(q) && Math.abs(b - (w - FOOT)) > 6) no(`${name} ${q}: feet at ${b - (w - FOOT)}`); return { hash, high: w - FOOT - t, face, d };
};
// node tests/look.test.mjs 0/3: only this third (to run the parts side by side)
const [part, of] = (process.argv[2] || '0/1').split('/').map(Number); let turn = 0; const mine = () => turn++ % of === part;
const C = Object.keys(CLASSES), S = Object.keys(SPECIES);
// one hero of every class with all moments, and every class with every species in some
C.forEach((cls, i) => S.forEach((species, j) => { if (!mine()) return; const h = quickHero({ cls, species, rnd: seeded(i * 20 + j), level: 5 }), full = (i + j) % 10 === 0; for (const q of full ? ALL : ['i0', SOME[(i + j) % 3]]) see(h, q, species + ' ' + cls); }));
// sizes: dwarf, halfling and gnome are shorter than a human, a goliath is taller
if (part === 0) { const high = species => { const h = quickHero({ cls: 'Monk', species, rnd: seeded(3) }); h.look = { ...LOOK0 }; h.pick = { ...h.pick, size: ['Medium'] }; h.equip = {}; return -draw(h, 'i0').face[1]; }, H = high('Human'); n += 4; for (const [s, a, b] of [['Dwarf', .7, .92], ['Halfling', .6, .8], ['Gnome', .55, .8], ['Goliath', 1.05, 1.25]]) if (!(high(s) / H > a && high(s) / H < b)) no(`${s} is ${(high(s) / H).toFixed(2)} of a human`); }
// every look is its own: hair, beard, face, body, cape, colours, weapon
const base = quickHero({ cls: 'Fighter', species: 'Human', rnd: seeded(1), level: 5 }); base.pick = { ...base.pick, size: ['Medium'] }; base.equip = { main: 'Longsword' };
for (const [k, list] of [['hair', HAIRS.map((_, i) => i)], ['beard', BEARDS.map((_, i) => i)], ['face', FACES.map((_, i) => i)], ['body', BODIES.map(b => b[0])], ['cape', CAPES.map((_, i) => i)], ['main', CLOTH.map((_, i) => i)], ['hairColor', HAIR_COL.map((_, i) => i)]]) { if (!mine()) continue; const seen = new Map(); for (const v of list) { const x = see({ ...base, look: { ...LOOK0, [k]: v } }, 'i0', `${k} ${v}`).hash; n++; if (seen.has(x) && !(k === 'cape' && [0, 1].includes(v))) no(`${k} ${v} looks like ${k} ${seen.get(x)}`); seen.set(x, v); } }
for (const w of Object.keys(WEAPONS)) if (mine()) for (const q of ['i0', 'a4', 'b1']) { const plain = see({ ...base, look: { ...LOOK0 }, equip: {} }, q, 'no weapon').hash, x = see({ ...base, look: { ...LOOK0 }, equip: WEAPONS[w].ranged || /bow|Sling|Dart/i.test(w) ? { bow: w } : { main: w } }, q, w).hash; n++; if (x === plain && q !== 'b1' && !/bow|Sling|Dart|Musket|Pistol|Blowgun/i.test(w)) no(`${w} cannot be seen in ${q}`); }
// every armor on every class, every weapon and every dragon ancestor has a picture of its own, and a caster holds what is in the hand
const own = (list, make, q, what) => { const seen = new Map(); for (const v of list) { const x = see(make(v), q, `${what} ${v}`).hash; n++; if (seen.has(x)) no(`${what}: ${v} looks like ${seen.get(x)}`); seen.set(x, v); } }, SUIT = ['', ...Object.keys(ARMOR).filter(a => ARMOR[a].t !== 'shield')], LINE = Object.keys(SPECIES.Dragonborn.lines || {}), dressed = (cls, o) => ({ ...base, cls, look: { ...LOOK0 }, ...o });
if (SUIT.length !== 13 || LINE.length !== 10) no(`${SUIT.length - 1} armors and ${LINE.length} ancestors`);
C.forEach((cls, i) => { if (!mine()) return; own(SUIT, a => dressed(cls, { equip: { main: 'Mace', armor: a || undefined } }), ['i0', 'w2', 'a4'][i % 3], cls + ' armor'); own(Object.keys(WEAPONS), w => dressed(cls, { equip: WEAPONS[w].ranged ? { bow: w } : { main: w } }), 'i0', cls + ' weapon'); own(LINE, l => dressed(cls, { species: 'Dragonborn', pick: { size: ['Medium'], line: [l] }, equip: { main: 'Mace' } }), 'i0', cls + ' ancestor'); });
// townspeople: every one drawn, and they are not twins
const who = new Map(); ['Human man', 'Human woman', 'old man', 'old woman', 'Dwarf man', 'Elf woman', 'Halfling woman', 'Gnome man', 'Orc man', 'Tiefling woman'].forEach((f, i) => ['Commoner', 'Noble'].forEach(look => { if (!mine()) return; const h = folkLook(look, f, 'Test ' + i); if (!h) return no(`${look} ${f}: nobody`); const x = see(h, 'i0', `${look} ${f}`).hash; n++; if (who.has(x)) no(`${look} ${f} is a twin of ${who.get(x)}`); who.set(x, look + ' ' + f); }));
console.log(bad ? `${bad} problems` : 'PASS look:', n, 'checks'); process.exit(bad ? 1 : 0);
