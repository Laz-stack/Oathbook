// The test battle: the same fight in the new, richer look and in today's look, so they can be compared.
import { $, el, icon, popup } from '../ui.js';
import * as Save from '../save.js';
import * as H from '../hero.js';
import { MONSTERS } from '../data/monsters.js';
import { fresh } from '../practice.js';
import { seeded } from '../rng.js';
import { SPELLS } from '../data/spells.js';

// four made-up heroes that can do everything the test shows
const TEAM = [{ cls: 'Fighter', species: 'Human', level: 5, name: 'Hilda' }, { cls: 'Wizard', species: 'Elf', level: 5, name: 'Mira', magic: ['Ray of Frost', 'Magic Missile', 'Web', 'Fireball', 'Lightning Bolt'] }, { cls: 'Cleric', species: 'Dwarf', level: 5, name: 'Bram', magic: ['Cure Wounds', 'Guiding Bolt'] }, { cls: 'Warlock', species: 'Tiefling', level: 5, name: 'Pip', magic: ['Eldritch Blast'] }];
const FOES = ['Bandit Captain', 'Skeleton', 'Skeleton', 'Wolf', 'Ogre'];
export function team() { return TEAM.map((t, i) => { const h = H.quickHero({ ...t, rnd: seeded(5 + i * 4) }); for (const n of t.magic || []) { const cantrip = !SPELLS[n].level, put = k => { const L = h.pick[k]; if (!L || L.includes(n)) return; const i = L.findLastIndex(x => !t.magic.includes(x)); if (i >= 0) L[i] = n; }; if (cantrip) put('cantrip'); else { put('book'); put('prep'); } } H.tidy(h); return h; }); }
export async function trial({ home, app, setNight }) {
  const old = Save.get('fight', 'trial'); let go = old; if (old) { const r = await popup('Upgraded battle (test)', 'You have a test fight open. Do you want to go on with it?', [['New fight', 'new'], ['Go on', 'on', 'main']]); if (r == null) return; if (r === 'new') go = null; }
  open(go || { heroes: team(), foes: FOES.map(n => MONSTERS[n]), map: 'forest', part: 'morning', weather: 'clear' }, go?.look !== 'today', { home, app, setNight });
}
async function open(f, rich, S) {
  const m = await import('../main.js'); let saved = f.saved; const again = (r = rich, x = {}) => { m.stop(); open({ ...f, saved, ...x }, r, S); }, keep = () => Save.put('fight', { id: 'trial', look: rich ? 'new' : 'today', heroes: f.heroes, foes: f.foes, map: f.map, part: f.part, night: f.night, weather: f.weather, saved });
  const off = () => $('trial')?.remove(); off(); let b = null; const bar = el('nav', { id: 'trial', 'aria-label': 'Test battle' }, el('div.seg', {}, [[true, 'Upgraded'], [false, 'Today']].map(([v, n]) => el('button', { class: v === rich ? 'on' : '', 'aria-pressed': String(v === rich), onclick: () => { if (v !== rich) again(v); } }, n))), el('button.pill', { onclick: () => time() }, icon('sun'), el('span', {}, 'Light')), rich ? el('button.pill.main', { onclick: () => b?.showMe() }, icon('spark'), el('span', {}, 'Show me')) : null);
  const time = async () => { const now = f.night ? 'night' : f.part, r = await popup('Light', end => el('div.list.two', {}, [['morning', 'Morning'], ['noon', 'Noon'], ['evening', 'Evening'], ['night', 'Night']].map(([v, n]) => el('button.card.press', { class: v === now ? 'on' : '', onclick: () => end(v) }, el('div.t', {}, el('b', {}, n)))))); if (r && r !== now) { f.night = r === 'night'; f.part = r === 'night' ? undefined : r; again(); } };
  await m.openBattle({ ...f, saved, rich, swift: true, freeTime: true, again: () => again(), onOpen: x => { b = x; document.body.append(bar); }, onSave: s => { saved = s; keep(); }, onLeave: done => { off(); if (done) Save.drop('fight', 'trial'); S.home(); },
    onEnd: async over => { Save.drop('fight', 'trial'); const r = await popup(over === 'won' ? 'Victory!' : 'Your party has fallen', 'It was only a test fight. Nobody is really hurt.', [['Leave', 'x'], ['Fight again', 'same', 'main']]); if (r === 'same') again(rich, { saved: undefined, heroes: f.heroes.map(fresh) }); else if (r === 'x') { off(); m.stop(); S.home(); } } });
}
