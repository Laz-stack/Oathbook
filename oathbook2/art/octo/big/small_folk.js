// Everybody of human size and below who is drawn by src/art/figure/person.js: people and human-shaped creatures. FOLK1[name] = drawing, PERSON[name] = 1, or 2 for somebody who casts spells
globalThis.document ??= { createElement: () => ({ getContext: () => ({}) }) };
const { figure } = await import('../../../src/art/figure/person.js'), { beastHero, OWN } = await import('../../../src/art/figure/cast.js'), { dress } = await import('../../../src/art/hero.js'), { fake, PEOPLE } = await import('../../../src/art/people.js'), { BEASTS } = await import('../old/octo_beast.js');
for (const f of ['fiends', 'folk', 'strange', 'things', 'wild']) await import(`../old/octo_${f}.js`);
const { MONSTERS } = await import('../../../src/data/monsters.js'), CAST = new Set(['Bard', 'Cleric', 'Druid', 'Sorcerer', 'Warlock', 'Wizard']), slow = (h, f = null) => q => (f ??= figure(h, dress))(q);
export const FOLK1 = {}, PERSON = {}, BIGGER = new Set(['Large', 'Huge', 'Gargantuan']);
for (const n of Object.keys(MONSTERS)) { if (BIGGER.has(MONSTERS[n].size)) continue; const h = PEOPLE[n] ? fake(n) : BEASTS[n]?.look ? beastHero(BEASTS[n]) : null; if (!h) continue; h.name = n; FOLK1[n] = slow(h); PERSON[n] = CAST.has(h.cls) || dress(h).main === 'Staff' ? 2 : 1; }
for (const n of Object.keys(OWN)) { FOLK1[n] = OWN[n]; PERSON[n] = 1; }
