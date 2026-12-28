// The spell gallery: every spell with its facts, and a stage where it can be watched.
import { $, el, icon, show, bar } from './ui.js';
import { helpBtn } from './help.js';
import { SPELLS } from './data/spells.js';
import { MONSTERS } from './data/monsters.js';
import * as H from './hero.js';
import { seeded } from './rng.js';

const all = Object.values(SPELLS).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name)), TIME = { A: 'Action', B: 'Bonus action', R: 'Reaction' };
const state = { level: 0, cls: '', find: '', at: 0, y: 0 };
export const facts = s => [s.level ? `Level ${s.level}` : 'Cantrip', s.school, TIME[s.cast] || s.cast, s.conc ? 'Concentration' : null, s.ritual ? 'Ritual' : null].filter(Boolean).join(', ');
const picked = () => all.filter(s => (state.find ? s.name.toLowerCase().includes(state.find) || s.w.toLowerCase().includes(state.find) : s.level === state.level) && (!state.cls || s.classes.includes(state.cls)));
export function galleryScreen({ home }) {
  const levels = [...new Set(all.map(s => s.level))], list = el('div.list'), chips = el('div.chips'), scroll = el('div.scroll', {}, el('input', { type: 'text', placeholder: 'Find a spell', 'aria-label': 'Find a spell', value: state.find, oninput: e => { state.find = e.target.value.trim().toLowerCase(); fill(); } }), chips, el('p.note', {}, 'Tap a spell to watch it.'), list);
  const fill = () => { chips.hidden = !!state.find; chips.replaceChildren(...levels.map(l => el('button.chip', { class: l === state.level ? 'on' : '', 'aria-pressed': String(l === state.level), onclick: () => { state.level = l; fill(); } }, l ? `Level ${l}` : 'Cantrips'))); const L = picked(); list.replaceChildren(...L.map((s, i) => el('button.card.spellcard', { onclick: () => { state.at = i; state.y = scroll.scrollTop; watch(L, i, { home }); } }, el('i.gem', { style: `--c:${s.fx[0]?.color || '#bcd'}` }), el('div.t', {}, el('b', {}, s.name), el('small', {}, facts(s)), el('small', {}, s.w)))), ...(L.length ? [] : [el('p.lead', {}, 'No spell with that name.')])); };
  fill(); const page = el('section.page.gallery', {}, bar(`Spells (${all.length})`, home, helpBtn('magic')), scroll); show('gallery', page); scroll.scrollTop = state.y; return page;
}
export async function watch(L, i, { home }) {
  const m = await import('./main.js'), r = seeded(9), foe = n => ({ ...MONSTERS[n], ac: 5, hp: 400, attacks: [] }), hero = (cls, species, name) => { const h = H.quickHero({ cls, species, level: 5, rnd: r }); h.name = name; Object.assign(h.look, name === 'Mira' ? { body: 'b', hair: 3, hairColor: 6, beard: 0, main: 3 } : { body: 'a', hair: 2, hairColor: 3, beard: 3, main: 1 }); return h; }; let run = 0, B = null;
  const play = async () => { const n = ++run; fill(); try { await B.demo(L[i].name); } catch (e) { if (n === run) console.error(e); } }, step = d => { i = (i + d + L.length) % L.length; play(); };
  const fill = () => { const s = L[i]; $('who').className = 'who spellwho'; $('who').replaceChildren(el('i.gem', { style: `--c:${s.fx[0]?.color}` }), el('div.id', {}, el('b', {}, s.name), el('span', {}, facts(s))), el('p', {}, s.w)); $('acts').className = 'watch'; $('acts').replaceChildren(el('button.half', { onclick: () => step(-1), 'aria-label': 'Spell before' }, icon('back')), el('button.half.main', { onclick: play }, 'Cast again'), el('button.half', { onclick: () => step(1), 'aria-label': 'Next spell' }, icon('next'))); };
  await m.openBattle({ map: 'road', demo: true, saved: false, heroes: [hero('Wizard', 'Elf', 'Mira'), hero('Cleric', 'Dwarf', 'Hilda')], foes: [foe('Hobgoblin Warrior'), foe('Bandit'), foe('Goblin Boss')], onLeave: () => galleryScreen({ home }), onReady: b => { B = b; play(); } }); if (!B) fill();
}
