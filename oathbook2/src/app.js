// Starts the app: home screen, heroes, settings. The fight is loaded only when it is needed.
import { $, el, show, bar, icon, ib, popup, confirm, toast } from './ui.js';
import * as Save from './save.js';
import * as H from './hero.js';
import { creator, MAXLV } from './creator.js';
import { sheetScreen, face, line } from './sheet.js';
import { heroSheet } from './art/hero.js';
import { Backdrop } from './backdrop.js';
import { film, showRoll } from './dice3d.js';
import { Sound } from './sound.js';
import { XP } from './data/core.js';
import { CLASSES } from './data/classes.js';
import { seeded } from './rng.js';

export const sound = new Sound(), app = { night: false }; const drop = new Backdrop($('drop'));
const click = v => v === 'end' ? sound.ready && sound.dice() : sound.ready && sound.knock?.(v); creator.sound = click; sheetScreen.sound = click; showRoll.sound = click;
const camp = async () => { const mine = Save.all('hero').slice(0, 4), r = seeded(5), list = mine.length ? mine : [['Fighter', 'Human'], ['Wizard', 'Elf'], ['Cleric', 'Dwarf'], ['Rogue', 'Halfling']].map(([cls, species]) => H.quickHero({ cls, species, rnd: r })); const out = []; for (const h of list) out.push(await heroSheet(h)); drop.set(app.night, [out[0], out[1], out[2], out[3]]); };
export function setNight(n, keep = true) { app.night = n; document.body.classList.toggle('night', n); sound.night = n; drop.set(n); if (keep) Save.setPref('night', n); }
const setSound = on => { sound.set(on); Save.setPref('sound', on); };

export function home() {
  const heroes = Save.all('hero'), tile = (i, t, s, act, cls = '') => el('button.tile', { onclick: act, class: cls }, icon(i), el('span', {}, el('b', {}, t), el('small', {}, s))); const tales = Save.all('story');
  const node = el('section.home', {}, el('div.logo', {}, el('h1', {}, 'Oathbook'), el('p', {}, 'Your own Dungeons & Dragons table')), el('nav.menu', {}, heroes.length ? tile('book', tales.length ? 'Your stories' : 'Begin a story', tales.length ? `Go on with ${tales[0].name}` : 'With your own Dungeon Master', stories, 'main') : null, heroes.length ? tile('people', 'Heroes', `${heroes.length} saved`, heroesScreen) : tile('plus', 'Make a hero', 'Start here', () => make(), 'main'), tile('sword', 'Practice fight', 'Try your heroes in any place', () => practice()), tile('star', 'Upgraded battle (test)', 'See the new, richer look', () => trial()), tile('spark', 'Spell gallery', 'Watch every spell', gallery), tile('gear', 'Settings', 'Dice, sound, night, backup', settings))); node.leave = () => { drop.stop(); $('drop').hidden = true; }; show('home', node); $('drop').hidden = false; drop.low = node.querySelector('.menu').getBoundingClientRect().top / innerHeight; drop.set(app.night); drop.start(); camp(); return node;
}
const levelUp = h => { const gain = { gain: 0 }, a = H.sheet(h).max, n = { ...structuredClone(h), level: h.level + 1 }; gain.gain = H.sheet(n).max - a; creator(n, { level: gain, onBack: () => open(h), onDone: x => { Save.put('hero', x); open(x); toast(`${x.name} is now level ${x.level}`); if (sound.ready) sound.fanfare('level'); } }); }; levelUp.can = h => h.level < MAXLV && h.xp >= XP[h.level + 1]; levelUp.run = levelUp;
function make() { creator(null, { onBack: () => Save.all('hero').length ? heroesScreen() : home(), onDone: h => { Save.put('hero', h); open(h); toast(`${h.name} is ready`); } }); }
function open(h) { sheetScreen(h, { onBack: heroesScreen, onChange: x => Save.put('hero', x), onLevel: levelUp, onEdit: x => { const c = creator(structuredClone(x), { onBack: () => open(x), onDone: () => {} }); c.go('looks'); edit(c, x); }, onCopy: x => { const n = { ...structuredClone(x), id: H.newId(), name: (x.name + ' copy').slice(0, 40), made: Date.now() }; Save.put('hero', n); open(n); toast('Copied'); }, onDelete: x => { Save.drop('hero', x.id); heroesScreen(); toast(`${x.name} is gone`); } }); }
function edit(c, old) {   // only looks, name and story can change on a finished hero
  const done = () => { const h = c.h; if (!h.name.trim()) return toast('Give your hero a name'); const n = { ...old, look: h.look, name: h.name.trim().slice(0, 40), story: h.story, align: h.align }; Save.put('hero', n); open(n); toast('Saved'); }; const page = document.querySelector('.creator'); page.classList.add('edit'); page.querySelector('.topbar .ib').onclick = () => c.step === 'end' ? c.go('looks') : open(old); c.next.onclick = () => c.step === 'looks' ? (c.go('end'), c.next.textContent = 'Save') : done();
}
export function heroesScreen() {
  const L = Save.all('hero'); show('heroes', el('section.page', {}, bar('Heroes', home), el('div.scroll', {}, el('div.list.heroes', {}, L.map(h => el('button.card.hero', { onclick: () => open(h) }, el('img', { src: face(h), alt: '', width: 72, height: 72 }), el('div.t', {}, el('b', {}, h.name), el('small', {}, `${line(h)}${h.pick.sub ? ', ' + h.pick.sub[0] : ''}`), el('small', {}, `${h.hp} of ${H.sheet(h).max} hit points`)), icon('next')))), L.length ? null : el('p.lead', {}, 'No heroes yet.')), el('footer.foot', {}, el('button.big', { onclick: quick }, icon('spark'), 'Surprise me'), el('button.big.main', { onclick: make }, icon('plus'), 'New hero'))));
}
async function quick() { const lv = await popup('A complete hero in one tap', 'Which level?', [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 17, 20].map(l => [String(l), l, l === 1 ? 'main' : ''])); if (!lv) return; const { randomName } = await import('./creator.js'), h = H.quickHero({ level: lv }); h.name = randomName(h.species); Save.put('hero', h); open(h); }
export function settings() {
  const sw = (t, s, on, set) => { const b = el('button.card.flat.press', { role: 'switch', 'aria-checked': String(on), onclick: () => { on = !on; b.setAttribute('aria-checked', String(on)); set(on); } }, el('div.t', {}, el('b', {}, t), el('small', {}, s)), el('i.switch')); return b; }, seg = (t, s, list, now, set) => { const box = el('div.seg'), fill = () => box.replaceChildren(...list.map(([v, n]) => el('button', { class: v === now ? 'on' : '', 'aria-pressed': String(v === now), onclick: () => { now = v; set(v); fill(); } }, n))); fill(); return el('div.card', {}, el('b', {}, t), el('p', {}, s), box); };
  show('settings', el('section.page', {}, bar('Settings', home), el('div.scroll', {}, el('div.list', {}, seg('Dice film', 'How the 3D dice are shown for important rolls. You can always tap to hurry.', [['slow', 'Cinematic'], ['quick', 'Quick'], ['off', 'Off']], Save.pref('film', 'slow'), setFilm), sw('Night colours', 'Easier on the eyes in the evening', app.night, n => setNight(n)), sw('Sound and music', 'Dice, spells and a quiet tune', sound.on, setSound), el('div.card', {}, el('b', {}, 'Backup'), el('p', {}, Save.where() === 'cloud' ? 'Heroes and stories are saved in your private claude.ai storage, so they are the same on your phone, tablet and computer. A backup file is an extra copy.' : 'Heroes and stories are saved in this browser only. Keep a backup file to be safe.'), el('div.row.wrap', {}, el('button.big', { onclick: saveFile }, icon('save'), 'Save backup file'), el('button.big', { onclick: loadFile }, icon('load'), 'Open backup file'))), el('div.card', {}, el('b', {}, 'Rules'), el('p', {}, 'Made for the 2024 rules, told in our own words. The app rolls every die.'), el('p.note', {}, 'This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at dndbeyond.com/srd, licensed under CC-BY-4.0 (creativecommons.org/licenses/by/4.0/legalcode). Shortened and reworded. three.js: MIT licence.'))))));
}
function setFilm(v) { film.on = v !== 'off'; film.speed = v === 'quick' ? 2.3 : 1; if (Save.pref('film', 'slow') !== v) Save.setPref('film', v); }
async function saveFile() { try { const d = await globalThis.claude?.use('downloads'), data = Save.backup(), filename = `oathbook2-backup-${new Date().toISOString().slice(0, 10)}.json`; if (d) await d.save({ filename, data }); else { const a = el('a', { href: URL.createObjectURL(new Blob([data], { type: 'application/json' })), download: filename }); a.click(); } toast('Backup saved'); } catch { toast('The backup was not saved'); } }
function loadFile() { const f = el('input', { type: 'file', accept: '.json,application/json' }); f.onchange = async () => { try { const text = await f.files[0].text(); if (!await confirm('Open this backup?', 'Heroes and stories in the file are added. Ones you already have are replaced by the version in the file.', 'Open')) return; toast(`${Save.restore(text)} saved things opened`); } catch (e) { toast(e.message?.startsWith('This is') ? e.message : 'This file could not be read'); } }; f.click(); }
export async function stories() { const m = await import('./story/play.js'); return Save.all('story').length ? m.storiesScreen({ home }) : m.setup({ home }); }
export async function practice() { const m = await import('./practice.js'); return m.practiceScreen({ home, app, setNight }); }
export async function gallery() { const m = await import('./gallery.js'); return m.galleryScreen({ home }); }
const trial = async () => (await import('./rich/trial.js')).trial({ home, app, setNight });
const testFight = async (f = {}) => { const m = await import('./practice.js'), { MONSTERS } = await import('./data/monsters.js'); return m.fight({ map: 'forest', ...f, heroes: (f.heroes || [{ cls: 'Wizard', species: 'Elf', level: 5, name: 'Mira', rnd: seeded(5) }]).map(o => o.id ? o : H.quickHero(o)), foes: (f.foes || ['Goblin Warrior', 'Goblin Minion', 'Goblin Boss']).map(n => MONSTERS[n] || n) }, { home, app, setNight }); };

(async () => {
  await Save.start().catch(() => {}); setFilm(Save.pref('film', 'slow')); sound.on = Save.pref('sound', true); setNight(Save.pref('night', false), false); addEventListener('pointerdown', () => { if (!sound.ready) sound.start(); }, { capture: true });
  Save.onSave(s => { document.body.dataset.save = s; if (s === 'problem') toast('Saving did not work. Your data is still open here; try a backup in Settings.', 6); }); home(); $('boot').remove(); document.body.classList.remove('booting');
})().catch(e => { console.error(e); $('boot').textContent = 'The app could not start: ' + e.message; });
Object.assign(globalThis, { oathbookApp: { app, home, heroesScreen, stories, settings, open, make, Save, H, sound, practice, gallery, testFight, trial, levelUp, setNight } }); void CLASSES; void ib;
