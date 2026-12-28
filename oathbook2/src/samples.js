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
import { SPELLS } from './data/spells.js';
import { DrawnFire } from './rich/drawn.js';
import { wait } from './world.js';

// spots: where they stand when the battle opens, close together so that all can be seen at once
const GROUPS = [{ name: 'Group 1', heroes: [['bram', 'Bram', { cls: 'Fighter', species: 'Human', level: 3 }]], foes: [['bandit', 'Bandit'], ['goblin', 'Goblin Warrior'], ['wolf', 'Wolf']], map: 'forest', spots: [[3, 9], [6, 6], [6, 11], [8, 7]] },
  { name: 'Group 2', heroes: [['bram', 'Bram', { cls: 'Fighter', species: 'Human', level: 8 }]], foes: [['wyrmling', 'Red Dragon Wyrmling'], ['', 'Ogre'], ['armor', 'Animated Armor']], map: 'forest', spots: [[3, 10], [7, 6], [6, 11], [4, 5]] },
  { name: 'Group 3', heroes: [['bram', 'Bram', { cls: 'Fighter', species: 'Human', level: 3 }]], foes: [['ghost', 'Ghost'], ['ooze', 'Gray Ooze'], ['rats', 'Swarm of Rats']], map: 'graves', spots: [[4, 10], [9, 6], [5, 5], [8, 10]], fire: [8, 7.6] }];
const picture = (id, name) => {   // the first picture of the sheet, cut close to the body. No id: it already looks like that in the game
  const W = (SAMPLES[id] || BIG[name])[0], w = 168, h = w / 6 * 5, c = el('canvas.pixel', { width: w, height: h, role: 'img', 'aria-label': name }), im = new Image(); im.onload = () => c.getContext('2d').drawImage(im, (W - w) / 2, W - 10 - h + 3, w, h, 0, 0, w, h); im.src = id ? `src/art/samples/${id}.webp` : bigFile(name); return el('figure', {}, c, el('figcaption', {}, name));
};
export function samplesScreen({ home }) {
  const page = el('section.page.samples', {}, bar('New figures', home), el('div.scroll', {}, el('p.lead', {}, 'New drawings to look at. The rest of the game still uses the old ones.'),
    ...GROUPS.map(g => el('div.card', {}, el('b', {}, g.name), el(g === GROUPS[0] ? 'div.figs' : 'div.figs.three', {}, [...(g === GROUPS[0] ? g.heroes : []), ...g.foes].map(([id, n]) => picture(id, n))), el('button.big.main', { onclick: () => battle(g, { home }) }, icon('sword'), 'See them in a battle'))),
    el('p.note', {}, 'All of them move. These battles are not saved.')));
  show('samples', page); return page;
}
const look = (g, b) => g.spell ? import('./newspells.js').then(m => m.player(b, g.spell, $)).then(() => new Promise(() => {})) : new Promise(go => { const start = () => el('button.half.main', { onclick: go }, icon('sword'), 'Start the fight'), again = () => { $('acts').className = 'watch one' + (g.fire ? ' two' : ''); $('acts').replaceChildren(...(g.fire ? [el('button.half', { onclick: async () => { $('acts').replaceChildren(); await fireball(g, b); if (b.open) again(); } }, icon('spark'), 'See the Fireball')] : []), start()); }; $('who').className = 'who look4'; $('who').replaceChildren(el('div.id', {}, el('b', {}, g.title || 'New figures'), el('span', {}, [...g.heroes, ...g.foes].map(f => f[1]).join(', '))), el('p', {}, 'Look around first: pinch to come closer.')); again(); });
// only to look at: Bram throws one into the middle, and nobody is hurt
async function fireball(g, b) { try { b.fine.drawn ??= await DrawnFire.load(b.world); await b.magic(b.fig(b.engine.cs[0]), SPELLS.Fireball, { targets: [], at: b.world.point(...g.fire), r: 4 }); await wait(1.6); } catch (e) { console.error(e); } }
// g: a group from the list above, or one figure from the model gallery (back = where Leave goes)
export async function battle(g, { home, back = () => samplesScreen({ home }) }) {
  const m = await import('./main.js'), again = () => battle(g, { home, back });
  const heroes = g.heroes.map(([sample, name, o, ready], i) => { const h = ready ? structuredClone(ready) : H.quickHero({ ...o, name, rnd: seeded(7 + i) }); h.sample = sample; return fresh(h); }), foes = g.foes.map(([sample, n]) => ({ ...MONSTERS[n], sample }));
  await m.openBattle({ heroes, foes, map: g.map, flip: false, weather: 'clear', freeTime: true, saved: false, onLeave: back, onSetup: E => g.spots && E.cs.forEach((c, i) => { const [x, y] = g.spots[i]; c.pos = E.nearFree({ x, y }) || c.pos; }),
    onOpen: b => { const run = b.run.bind(b); b.run = async () => { await look(g, b); if (b.open) return run(); }; },   // nobody moves before the tap
    onEnd: async over => { const r = await popup(over === 'won' ? 'Victory!' : `${g.heroes[0][1]} has fallen`, 'Only a battle to look at. Nothing is lost.', [['Leave', 0], ['Again', 1, 'main']]); if (r) again(); else { m.stop(); back(); } } });
}
