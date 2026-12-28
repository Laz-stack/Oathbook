// A battle only to look at: one figure of the model gallery or one of the new spells. Nothing is saved.
import { $, el, icon, popup } from './ui.js';
import * as H from './hero.js';
import { MONSTERS } from './data/monsters.js';
import { fresh } from './practice.js';
import { seeded } from './rng.js';

// before the fight: nobody moves until the tap
const look = (g, b) => g.spell ? import('./newspells.js').then(m => m.player(b, g.spell, $)).then(() => new Promise(() => {})) : new Promise(go => { $('who').className = 'who look4'; $('who').replaceChildren(el('div.id', {}, el('b', {}, g.title), el('span', {}, [...g.heroes.map(h => h[0]), ...g.foes].join(', '))), el('p', {}, 'Look around first: pinch to come closer.')); $('acts').className = 'watch one'; $('acts').replaceChildren(el('button.half.main', { onclick: go }, icon('sword'), 'Start the fight')); });
// g: { title, heroes: [[name, what to make, or a ready hero]], foes: [name], map, spots, spell }. back = where Leave goes
export async function battle(g, { back }) {
  const m = await import('./main.js'), again = () => battle(g, { back });
  const heroes = g.heroes.map(([name, o, ready], i) => { const h = ready ? structuredClone(ready) : H.quickHero({ ...o, name, rnd: seeded(7 + i) }); return fresh(h); }), foes = g.foes.map(n => MONSTERS[n]);
  await m.openBattle({ heroes, foes, map: g.map, flip: false, weather: 'clear', freeTime: true, saved: false, onLeave: back, onSetup: E => g.spots && E.cs.forEach((c, i) => { const [x, y] = g.spots[i]; c.pos = E.nearFree({ x, y }) || c.pos; }),
    onOpen: b => { const run = b.run.bind(b); b.run = async () => { await look(g, b); if (b.open) return run(); }; },   // nobody moves before the tap
    onEnd: async over => { const r = await popup(over === 'won' ? 'Victory!' : `${g.heroes[0][0]} has fallen`, 'Only a battle to look at. Nothing is lost.', [['Leave', 0], ['Again', 1, 'main']]); if (r) again(); else { m.stop(); back(); } } });
}
