// The home screen: your last story fills the whole screen and is alive. Swipe for the next one; the last picture is the camp, where new stories begin.
import { el, show, icon, popup } from './ui.js';
import * as Save from './save.js';
import * as H from './hero.js';
import * as S from './story/tale.js';
import { face } from './sheet.js';
import { still } from './still.js';
import { guess } from './rich/rich.js';
import { seeded } from './rng.js';

export const partNow = night => night ? 'night' : null;
// may the place move? Slow devices get the still picture; Settings can say otherwise
export const moving = () => { const v = Save.pref('moving', null); return v ?? (globalThis.oathbookTest ? true : guess() !== 'fast'); };
const short = (t, n) => { if (t.length <= n) return t; const s = t.slice(0, n), end = Math.max(s.lastIndexOf('. '), s.lastIndexOf('! ')); return end > 40 ? s.slice(0, end + 1) : s.slice(0, s.lastIndexOf(' ')) + '…'; };
const friends = () => { const r = seeded(5), mine = Save.all('hero').filter(h => h.cls).slice(0, 4); return mine.length ? mine : [['Fighter', 'Human'], ['Wizard', 'Elf'], ['Cleric', 'Dwarf'], ['Rogue', 'Halfling']].map(([cls, species], i) => ({ ...H.quickHero({ cls, species, rnd: r }), id: 'camp' + i })); };

export function homeScreen({ go, app, due = 0, saveFile }) {
  const tales = Save.all('story').slice(0, 7), mine = Save.all('hero').length, n = tales.length + 1; let i = Math.max(0, tales.findIndex(T => T.id === homeScreen.at)), wait = 0, on = true, swipe = null;
  const low = el('div.low'), node = el('section.home', {}, el('header', {}, el('b', {}, 'Oathbook'), el('button', { onclick: go.heroes }, 'Heroes')), low);
  const link = (t, act) => el('button.tile', { onclick: act }, t);
  const more = async () => { const r = await popup('More', end => [el('div.list.one', {}, [tales.length ? ['stories', 'book', 'All stories', `${tales.length} of them, and new ones`] : null, ['gallery', 'spark', 'Spell gallery', 'Watch every spell'], ['models', 'eye', 'Model gallery', 'Every figure, place and object'], ['help', 'help', 'How to play', 'Short pages about everything'], ['settings', 'gear', 'Settings', 'Dungeon Master, text, dice, sound, backup']].filter(Boolean).map(([k, i, t, s]) => el('button.card.hero.press', { onclick: () => end(k) }, icon(i), el('div.t', {}, el('b', {}, t), el('small', {}, s)))))], [['Close', null]]); if (r) go[r](); };
  function draw() {
    const T = tales[i], step = d => { i = (i + d + n) % n; draw(); }; homeScreen.at = T?.id; const last = T?.lines.at(-1)?.replace(/^Day \d+: /, '') || '', where = T ? `Day ${S.day(T)}, ${S.clockWord(T).toLowerCase()}${T.place.name ? `, ${T.place.name}` : ''}.` : '';
    const heroes = T ? T.heroes.filter(h => !h.dead) : [], title = T ? T.name : mine ? 'A new story' : 'Oathbook';
    low.replaceChildren(n > 1 ? el('button.arr', { 'aria-label': 'Story before', onclick: () => step(-1) }, icon('back')) : '', n > 1 ? el('button.arr.r', { 'aria-label': 'Next story', onclick: () => step(1) }, icon('next')) : '', el('h1', {}, title), el('p', {}, T ? T.fight ? `${where} In the middle of a fight!` : T.ended ? `Finished. ${short(last, 90)}` : `${where} ${short(last, 95)}` : mine ? 'Your heroes wait by the fire. Where will they go?' : 'Your own Dungeons & Dragons table. Make a hero, and the story begins.'),
      heroes.length ? el('div.band', {}, heroes.slice(0, 5).map(h => el('i.ring', { style: `--v:${Math.max(0, h.hp / H.sheet(h).max * 100)}%` }, el('img', { src: face(h), alt: h.name })))) : el('div.band'),
      T ? el('button.go', { onclick: () => go.open(T.id) }, 'Continue') : el('button.go.tile.main', { onclick: mine ? go.setup : go.make }, mine ? 'Begin a story' : 'Make a hero'),
      el('div.links', {}, T ? link('New story', go.setup) : null, link('Practice fight', go.practice), link('More', more)), due ? el('button.remind', { onclick: async e => { const b = e.currentTarget; if (await saveFile()) { due = 0; b.remove(); } } }, icon('save'), `No backup for ${due} days. Tap to save one`) : '', n > 1 ? el('div.dots4', {}, Array.from({ length: n }, (_, k) => el('button', { class: k === i ? 'on' : '', 'aria-current': k === i ? 'true' : null, 'aria-label': k < n - 1 ? tales[k].name : 'A new story', onclick: () => { i = k; draw(); } }, el('i')))) : '');
    still(T ? T.place.map : 'forest', T ? S.isNight(T) ? 'night' : S.partOf(T) : app.night ? 'night' : 'evening'); document.body.classList.remove('ready'); clearTimeout(wait); wait = setTimeout(() => live(T), 450);
  }
  async function live(T) {   // after a moment the picture turns into the real place
    if (globalThis.oathbookTest === true || !moving() || !on) return; const m = await import('./main.js'), at = homeScreen.at; if (!on) return; node.live = m; const box = () => low.getBoundingClientRect(), pads = () => innerWidth >= 760 && innerWidth >= innerHeight ? { left: innerWidth * .36, right: 0, top: 40, bottom: 20 } : { left: 0, right: 0, top: 50, bottom: Math.max(0, innerHeight - box().top - 60) };
    await m.scene(T ? { map: T.place.map, flip: T.place.flip, night: S.isNight(T), part: S.partOf(T), weather: T.weather, music: 'home', heroes: S.alive(T).slice(0, 5), people: [], pads } : { map: 'forest', flip: false, camp: true, night: app.night, part: app.night ? '' : 'evening', weather: 'clear', music: 'home', heroes: friends().map(h => ({ ...h, hp: Math.max(1, h.hp || 1), dead: false })), people: [], pads }); if (!on || homeScreen.at !== at) return;
  }
  node.addEventListener('pointerdown', e => { swipe = [e.clientX, e.clientY]; }); node.addEventListener('pointerup', e => { if (!swipe || n < 2) return; const dx = e.clientX - swipe[0], dy = e.clientY - swipe[1]; swipe = null; if (Math.abs(dx) > 60 && Math.abs(dx) > 1.6 * Math.abs(dy)) { i = (i + (dx < 0 ? 1 : -1) + n) % n; draw(); node.dataset.swiped = Date.now(); } });
  // a swipe that ends on a button is not a tap
  node.addEventListener('click', e => { if (Date.now() - (node.dataset.swiped || 0) < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
  node.leave = next => { on = false; clearTimeout(wait); if (next !== 'tale') node.live?.stop(); }; show('home', node); draw(); return node;
}
