// The practice fight: choose heroes, a place and how hard it should be.
import { $, el, icon, show, bar, popup, toast } from './ui.js';
import { helpBtn } from './help.js';
import * as Save from './save.js';
import * as H from './hero.js';
import { face, line } from './sheet.js';
import { MAPS, PLACES } from './maps.js';
import { MONSTERS, encounter } from './data/monsters.js';
import { hasLook } from './looks.js';

const HOW = [[0, 'Easy'], [1, 'Normal'], [2, 'Hard']], rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
const pick = L => L[Math.floor(rnd() * L.length)];
export const fresh = h => { const c = structuredClone(h); c.used = {}; c.hp = H.sheet(c).max; c.temp = 0; delete c.dead; c.auto = false; return c; };
export const foeNames = (heroes, how, place, r = rnd) => encounter(heroes.map(h => h.level), how, place, r, n => hasLook(n) && MONSTERS[n]);
export async function practiceScreen({ home, app, setNight }) {
  let mine = Save.all('hero'); const set = { who: [], place: '', how: 0, time: '', weather: 'clear', ...Save.pref('practice', {}) }, kind = () => set.place ? MAPS.find(m => m.id === set.place)?.place || '' : set.kind || ''; set.who = set.who.filter(id => mine.some(h => h.id === id)); if (!set.who.length && mine.length) set.who = [mine[0].id]; const old = Save.get('fight', 'practice'), page = el('section.page'), seg = (list, now, f) => { const box = el('div.seg'), fill = () => box.replaceChildren(...list.map(([v, n]) => el('button', { class: v === now ? 'on' : '', 'aria-pressed': String(v === now), onclick: () => { now = v; f(v); fill(); } }, n))); fill(); return box; };
  const start = async () => { if (!set.who.length) return toast('Choose at least one hero'); Save.setPref('practice', { who: set.who, place: set.place, kind: set.kind, how: set.how, time: set.time, weather: set.weather }); const m = MAPS.find(m => m.id === set.place) || pick(MAPS.filter(m => !PLACES[set.kind] || m.place === set.kind)), heroes = mine.filter(h => set.who.includes(h.id)).map(fresh); fight({ heroes, foes: foeNames(heroes, set.how, m.place).map(n => MONSTERS[n]), map: m.id, flip: !m.file && rnd() < .5, night: set.time ? set.time === 'night' : undefined, part: ['morning', 'noon', 'evening'].includes(set.time) ? set.time : undefined, weather: set.weather }, { home, app, setNight }); };
  const pick4 = (L, k) => el('div.chips', {}, L.map(([id, n]) => el('button.chip', { class: set[k] === id ? 'on' : '', 'aria-pressed': String(set[k] === id), onclick: () => { set[k] = id; draw(); } }, n)));
  const draw = () => {
    const card = h => { const on = set.who.includes(h.id); return el('button.card.hero', { class: on ? 'on' : '', 'aria-pressed': String(on), onclick: () => { if (on) set.who = set.who.filter(x => x !== h.id); else if (set.who.length < 4) set.who.push(h.id); else return toast('Four heroes at most'); draw(); } }, el('img', { src: face(h), alt: '', width: 56, height: 56 }), el('div.t', {}, el('b', {}, h.name), el('small', {}, line(h))), el('span.tick', {}, on ? icon('check') : null)); }, y = page.querySelector('.scroll')?.scrollTop || 0;
    page.replaceChildren(bar('Practice fight', home, helpBtn('fight')), el('div.scroll', {}, old ? el('button.card.hero.on', { onclick: () => fight(old, { home, app, setNight }) }, icon('sword'), el('div.t', {}, el('b', {}, 'Go on with your fight'), el('small', {}, `${old.heroes.map(h => h.name).join(', ')}. Round ${old.saved.round || 1}`)), icon('next')) : null, el('p.lead', {}, 'A fight just for fun. Your heroes start rested and nothing that happens here changes them.'),
      el('h2', {}, 'Who fights?'), mine.length ? el('div.list.heroes', {}, mine.map(card)) : el('button.big.main', { onclick: async () => { const { randomName } = await import('./creator.js'); for (const cls of ['Fighter', 'Wizard']) { const h = H.quickHero({ cls, level: 3 }); h.name = randomName(h.species); Save.put('hero', h); } mine = Save.all('hero'); set.who = mine.map(h => h.id); draw(); } }, icon('spark'), 'Make two heroes for me'),
      el('h2', {}, 'Where?'), el('div.chips', {}, [['', 'Surprise me'], ...Object.entries(PLACES)].map(([id, n]) => el('button.chip', { class: kind() === id ? 'on' : '', 'aria-pressed': String(kind() === id), onclick: () => { set.kind = id; set.place = ''; draw(); } }, n))),
      kind() && MAPS.filter(m => m.place === kind()).length > 1 && el('div.chips', { 'aria-label': 'Which one' }, [['', 'Any of these'], ...MAPS.filter(m => m.place === kind()).map(m => [m.id, m.name])].map(([id, n]) => el('button.chip', { class: set.place === id ? 'on' : '', 'aria-pressed': String(set.place === id), onclick: () => { set.kind = kind(); set.place = id; draw(); } }, n))),
      el('h2', {}, 'How hard?'), seg(HOW, set.how, v => { set.how = v; }), el('h2', {}, 'When?'), pick4([['', 'As the app'], ['morning', 'Morning'], ['noon', 'Noon'], ['evening', 'Evening'], ['night', 'Night']], 'time'), el('h2', {}, 'Weather'), pick4([['clear', 'Clear'], ['rain', 'Rain'], ['storm', 'Storm'], ['fog', 'Fog'], ['snow', 'Snow'], ['wind', 'Wind']], 'weather')), el('footer.foot', {}, el('button.big.main', { onclick: start, disabled: !mine.length }, icon('sword'), 'Start the fight'))); page.querySelector('.scroll').scrollTop = y;
  }; draw(); show('practice', page); return page;
}
// f: { heroes, foes, map, flip, saved }
export async function fight(f, { home, app, setNight }) {
  const m = await import('./main.js'), back = () => practiceScreen({ home, app, setNight }), again = foes => fight({ ...f, saved: undefined, heroes: f.heroes.map(fresh), foes: foes || f.foes }, { home, app, setNight });
  await m.openBattle({ ...f, freeTime: true, onLeave: done => { if (done) Save.drop('fight', 'practice'); back(); }, onSave: saved => Save.put('fight', { id: 'practice', heroes: f.heroes, foes: f.foes, map: f.map, flip: f.flip, night: f.night, part: f.part, weather: f.weather, saved }),
    onEnd: async over => { Save.drop('fight', 'practice'); const r = await popup(over === 'won' ? 'Victory!' : 'Your party has fallen', [el('p', {}, over === 'won' ? 'Every enemy is beaten.' : 'It was only practice. Nobody is really hurt.')], [['Leave', 'x'], ['Same fight again', 'same'], ['New enemies', 'new', 'main']]); if (r === 'same') again(); else if (r === 'new') again(foeNames(f.heroes, Save.pref('practice', {}).how || 0, MAPS.find(q => q.id === f.map).place).map(n => MONSTERS[n])); else if (r === 'x') { m.stop(); back(); } } }); void $;
}
