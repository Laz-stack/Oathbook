// Starts the app: home screen, heroes, settings. The fight is loaded only when it is needed.
import { $, el, show, bar, icon, ib, popup, confirm, toast } from './ui.js';
import * as Save from './save.js';
import * as H from './hero.js';
import { creator, MAXLV } from './creator.js';
import { sheetScreen, face, line } from './sheet.js';
import { homeScreen } from './home.js';
import { settingsScreen, applyLook } from './settings.js';
import { film, showRoll } from './dice3d.js';
import { Sound } from './sound.js';
import { levelShow } from './shows.js';
import { show as showFps } from './fps.js';
import { XP } from './data/core.js';
import { CLASSES } from './data/classes.js';
import { seeded } from './rng.js';

export const sound = new Sound(), app = { night: false };
const click = v => v === 'end' ? sound.ready && sound.dice() : sound.ready && sound.knock?.(v); creator.sound = click; sheetScreen.sound = click; showRoll.sound = click;
// light at the campfire: like the clock of this device, always day, or always night. Stories have their own time
export function setNight(n) { app.night = n; document.body.classList.toggle('night', n); sound.night = n; }
const lightNow = () => { const v = Save.pref('light', Save.pref('night', false) ? 'night' : globalThis.oathbookTest ? 'day' : 'clock'), h = new Date().getHours(); setNight(v === 'night' || v === 'clock' && (h < 6 || h >= 20)); }, setLight = v => { Save.setPref('light', v); lightNow(); };
const setSound = on => { sound.set(on); Save.setPref('sound', on); };

export function home() {
  lightNow(); return homeScreen({ app, go: { heroes: heroesScreen, open: async id => (await import('./story/play.js')).openStory(id, { home }), stories, setup: async () => (await import('./story/play.js')).setup({ home }), make: () => make(), practice, gallery, models, settings }, due: backupDue(), saveFile });
}
const levelUp = h => { const gain = { gain: 0 }, a = H.sheet(h).max, n = { ...structuredClone(h), level: h.level + 1 }; gain.gain = H.sheet(n).max - a; creator(n, { level: gain, onBack: () => open(h), onDone: x => { Save.put('hero', x); open(x); if (sound.ready) sound.fanfare('level'); levelShow(x).then(() => toast(`${x.name} is now level ${x.level}`)); } }); }; levelUp.can = h => h.level < MAXLV && h.xp >= XP[h.level + 1]; levelUp.run = levelUp;
function make() { creator(null, { onBack: () => Save.all('hero').length ? heroesScreen() : home(), onDone: h => { Save.put('hero', h); open(h); toast(`${h.name} is ready`); } }); }
function open(h) { sheetScreen(h, { onBack: heroesScreen, others: Save.all('hero'), onOther: open, onChange: x => Save.put('hero', x), onLevel: levelUp, onEdit: x => { const c = creator(structuredClone(x), { onBack: () => open(x), onDone: () => {} }); c.go('looks'); edit(c, x); }, onCopy: x => { const n = { ...structuredClone(x), id: H.newId(), name: (x.name + ' copy').slice(0, 40), made: Date.now() }; Save.put('hero', n); open(n); toast('Copied'); }, onDelete: x => { Save.drop('hero', x.id); heroesScreen(); toast(`${x.name} is gone`); } }); }
function edit(c, old) {   // only looks, name and story can change on a finished hero
  const done = () => { const h = c.h; if (!h.name.trim()) return toast('Give your hero a name'); const n = { ...old, look: h.look, name: h.name.trim().slice(0, 40), story: h.story, align: h.align }; Save.put('hero', n); open(n); toast('Saved'); }; const page = document.querySelector('.creator'); page.classList.add('edit'); page.querySelector('.topbar .ib').onclick = () => c.step === 'end' ? c.go('looks') : open(old); c.next.onclick = () => c.step === 'looks' ? (c.go('end'), c.next.textContent = 'Save') : done();
}
export function heroesScreen() {
  const L = Save.all('hero'); show('heroes', el('section.page', {}, bar('Heroes', home), el('div.scroll', {}, el('div.list.heroes', {}, L.map(h => el('button.card.hero', { onclick: () => open(h) }, el('img', { src: face(h), alt: '', width: 72, height: 72 }), el('div.t', {}, el('b', {}, h.name), el('small', {}, `${line(h)}${h.pick.sub ? ', ' + h.pick.sub[0] : ''}`), el('small', {}, `${h.hp} of ${H.sheet(h).max} hit points`)), icon('next')))), L.length ? null : el('p.lead', {}, 'No heroes yet.')), el('footer.foot', {}, el('button.big', { onclick: quick }, icon('spark'), 'Surprise me'), el('button.big.main', { onclick: make }, icon('plus'), 'New hero'))));
}
async function quick() { const lv = await popup('A complete hero in one tap', 'Which level?', [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 17, 20].map(l => [String(l), l, l === 1 ? 'main' : ''])); if (!lv) return; const { randomName } = await import('./creator.js'), h = H.quickHero({ level: lv }); h.name = randomName(h.species); Save.put('hero', h); open(h); }
import { dmCards } from './story/dmcard.js';
import { startSite, siteCards, saved, backupDue, keep } from './online.js';
export const settings = back => settingsScreen({ home: typeof back === 'function' ? back : home, extra2: siteCards(), extra: dmCards(() => { const y = document.querySelector('.page .scroll')?.scrollTop; settings(back); document.querySelector('.page .scroll').scrollTop = y || 0; }), app, setLight, sound, setSound, setFilm, saveFile, loadFile });
function setFilm(v) { film.on = v !== 'off'; film.speed = v === 'quick' ? 2.3 : 1; if (Save.pref('film', 'slow') !== v) Save.setPref('film', v); }
async function saveFile() { try { const d = await globalThis.claude?.use('downloads'), data = Save.backup(), filename = `oathbook2-backup-${new Date().toISOString().slice(0, 10)}.json`; if (d) await d.save({ filename, data }); else { const a = el('a', { href: URL.createObjectURL(new Blob([data], { type: 'application/json' })), download: filename }); a.click(); } saved(); toast('Backup saved'); return true; } catch { toast('The backup was not saved'); } }
function loadFile() { const f = el('input', { type: 'file', accept: '.json,application/json' }); f.onchange = async () => { try { const text = await f.files[0].text(); if (!await confirm('Open this backup?', 'Heroes and stories in the file are added. Ones you already have are replaced by the version in the file.', 'Open')) return; toast(`${Save.restore(text)} saved things opened`); } catch (e) { toast(e.message?.startsWith('This is') ? e.message : 'This file could not be read'); } }; f.click(); }
export async function stories() { const m = await import('./story/play.js'); return Save.all('story').length ? m.storiesScreen({ home }) : m.setup({ home }); }
export async function practice() { const m = await import('./practice.js'); return m.practiceScreen({ home, app, setNight }); }
export async function gallery() { const m = await import('./gallery.js'); return m.galleryScreen({ home }); }
export async function models() { const m = await import('./models.js'); return m.modelsScreen({ home }); }
const testFight = async (f = {}) => { const m = await import('./practice.js'), { MONSTERS } = await import('./data/monsters.js'); return m.fight({ map: 'forest', ...f, heroes: (f.heroes || [{ cls: 'Wizard', species: 'Elf', level: 5, name: 'Mira', rnd: seeded(5) }]).map(o => o.id ? o : H.quickHero(o)), foes: (f.foes || ['Goblin Warrior', 'Goblin Minion', 'Goblin Boss']).map(n => MONSTERS[n] || n) }, { home, app, setNight }); };

(async () => {
  await Save.start().catch(() => {}); setFilm(Save.pref('film', 'slow')); sound.on = Save.pref('sound', true);  lightNow(); applyLook(); startSite(); keep(); addEventListener('pointerdown', () => { if (!sound.ready) sound.start(); }, { capture: true });
  Save.onSave(s => { document.body.dataset.save = s; if (s === 'problem') toast('Saving did not work. Your data is still open here; try a backup in Settings.', 6); }); home(); $('boot').remove(); document.body.classList.remove('booting'); showFps();
})().catch(e => { console.error(e); $('boot').textContent = 'The app could not start: ' + e.message; });
Object.assign(globalThis, { oathbookApp: { app, home, heroesScreen, stories, settings, open, make, Save, H, sound, practice, gallery, models, testFight, levelUp, setNight } }); void CLASSES; void ib;
