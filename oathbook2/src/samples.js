// "New figures": the new drawings in a battle of their own, before they come into the game. Heroes and monsters elsewhere keep their old pictures.
// The pictures are made by art/octo/types/pack.py.
import { $, el, icon, show, bar, popup } from './ui.js';
import * as H from './hero.js';
import { MONSTERS } from './data/monsters.js';
import { SAMPLES } from './art/samples/list.js';
import { BIG } from './art/big_list.js';
import { bigFile } from './art/big.js';
import { fresh } from './practice.js';
import { seeded } from './rng.js';

// spots: where they stand when the battle opens, close together so that all can be seen at once
const GROUPS = [{ name: 'Group 1', heroes: [['bram', 'Bram', { cls: 'Fighter', species: 'Human', level: 3 }]], foes: [['bandit', 'Bandit'], ['goblin', 'Goblin Warrior'], ['wolf', 'Wolf']], map: 'forest', spots: [[4, 8], [6, 6], [6, 11], [9, 7]] },
  { name: 'Group 2', heroes: [['bram', 'Bram', { cls: 'Fighter', species: 'Human', level: 8 }]], foes: [['wyrmling', 'Red Dragon Wyrmling'], ['', 'Ogre'], ['armor', 'Animated Armor']], map: 'forest', spots: [[4, 8], [6, 6], [5, 11], [4, 5]] }];
const picture = (id, name) => {   // the first picture of the sheet, cut close to the body. No id: it already looks like that in the game
  const W = (SAMPLES[id] || BIG[name])[0], w = W === 128 ? 72 : 168, h = w / 6 * 5, c = el('canvas.pixel', { width: w, height: h, role: 'img', 'aria-label': name }), im = new Image(); im.onload = () => c.getContext('2d').drawImage(im, (W - w) / 2, W - 10 - h + 3, w, h, 0, 0, w, h); im.src = id ? `src/art/samples/${id}.webp` : bigFile(name); return el('figure', {}, c, el('figcaption', {}, name));
};
export function samplesScreen({ home }) {
  const page = el('section.page.samples', {}, bar('New figures', home), el('div.scroll', {}, el('p.lead', {}, 'New drawings to look at. The rest of the game still uses the old ones.'),
    ...GROUPS.map(g => el('div.card', {}, el('b', {}, g.name), el(g === GROUPS[0] ? 'div.figs' : 'div.figs.three', {}, [...(g === GROUPS[0] ? g.heroes : []), ...g.foes].map(([id, n]) => picture(id, n))), el('button.big.main', { onclick: () => battle(g, { home }) }, icon('sword'), 'See them in a battle'))),
    el('p.note', {}, 'Group 1: only Bram moves so far, the others have one picture. Group 2: all of them move. These battles are not saved.')));
  show('samples', page); return page;
}
const look = g => new Promise(go => { $('who').className = 'who look4'; $('who').replaceChildren(el('div.id', {}, el('b', {}, 'New figures'), el('span', {}, [...g.heroes, ...g.foes].map(f => f[1]).join(', '))), el('p', {}, 'Look around first: pinch to come closer.')); $('acts').className = 'watch one'; $('acts').replaceChildren(el('button.half.main', { onclick: go }, icon('sword'), 'Start the fight')); });
export async function battle(g, { home }) {
  const m = await import('./main.js'), back = () => samplesScreen({ home }), again = () => battle(g, { home });
  const heroes = g.heroes.map(([sample, name, o], i) => { const h = H.quickHero({ ...o, name, rnd: seeded(7 + i) }); h.sample = sample; return fresh(h); }), foes = g.foes.map(([sample, n]) => ({ ...MONSTERS[n], sample }));
  await m.openBattle({ heroes, foes, map: g.map, flip: false, weather: 'clear', freeTime: true, saved: false, onLeave: back, onSetup: E => E.cs.forEach((c, i) => { const [x, y] = g.spots[i]; c.pos = E.nearFree({ x, y }) || c.pos; }),
    onOpen: b => { const run = b.run.bind(b); b.run = async () => { await look(g); if (b.open) return run(); }; },   // nobody moves before the tap
    onEnd: async over => { const r = await popup(over === 'won' ? 'Victory!' : 'Bram has fallen', 'Only a battle to look at. Nothing is lost.', [['Leave', 0], ['Again', 1, 'main']]); if (r) again(); else { m.stop(); back(); } } });
}
