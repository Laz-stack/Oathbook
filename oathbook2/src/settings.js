// All settings in one place, and the small switches that other menus use too.
import { el, show, bar, icon, confirm, toast } from './ui.js';
import * as Save from './save.js';
import { LEVELS, guess } from './rich/rich.js';
import { fpsOn, setFps, limit, setLimit } from './fps.js';
import { moving } from './home.js';
import { helpBtn } from './help.js';

export const sw = (t, s, on, set) => { const b = el('button.card.flat.press', { role: 'switch', 'aria-checked': String(!!on), onclick: () => { on = !on; b.setAttribute('aria-checked', String(on)); set(on); } }, el('div.t', {}, el('b', {}, t), s ? el('small', {}, s) : null), el('i.switch')); return b; };
export const seg = (t, s, list, now, set) => { const box = el('div.seg'), fill = () => box.replaceChildren(...list.map(([v, n]) => el('button', { class: v === now ? 'on' : '', 'aria-pressed': String(v === now), onclick: () => { now = v; set(v); fill(); } }, n))); fill(); return el('div.card', {}, el('b', {}, t), s ? el('small', {}, s) : null, box); };
// the switches that change how the whole app looks
export function applyLook() {
  const z = Save.pref('textsize', 1), b = document.body; document.documentElement.style.setProperty('--story', ['16px', '18px', '21px', '24px'][z]); document.documentElement.style.setProperty('--zoom', [1, 1, 1.1, 1.2][z]); b.classList.toggle('plain', Save.pref('plain', false)); b.classList.toggle('calm', Save.pref('calm', false));
}
export const textCard = done => seg('Size of the text', '', [[0, 'Small'], [1, 'Normal'], [2, 'Large'], [3, 'Huge']], Save.pref('textsize', 1), v => { Save.setPref('textsize', v); applyLook(); done?.(); });

export function settingsScreen({ home, app, setLight, sound, setSound, setVol, setFilm, saveFile, loadFile, extra = [], extra2 = [] }) {
  const set = k => v => Save.setPref(k, v), group = (name, ...cards) => [el('h2', {}, name), el('div.list', {}, cards)];
  show('settings', el('section.page', {}, bar('Settings', home, helpBtn('save')), el('div.scroll', {},
    ...extra,
    ...group('Reading', textCard(), sw('Plain letters', 'The simple letters of your device, easier to read', Save.pref('plain', false), v => { Save.setPref('plain', v); applyLook(); })),
    ...group('Picture', seg('Picture quality', 'Beautiful is for strong devices. Fast saves battery.', Object.entries(LEVELS).map(([v, l]) => [v, l.name]), Save.pref('quality', '') || guess(), set('quality')), seg('Light at the campfire', 'Stories always have their own time of day.', [['clock', 'Like my clock'], ['day', 'Day'], ['night', 'Night']], Save.pref('light', 'clock'), setLight), sw('Living places', 'The place behind a story moves. Off: a still picture, for slow devices.', moving(), set('moving')), sw('Animations', 'Words and buttons that glide in', !Save.pref('calm', false), v => { Save.setPref('calm', !v); applyLook(); }), seg('FPS limit', 'The most pictures per second. 120 needs a fast screen and uses more battery. 30 keeps the device cool.', [[30, '30'], [60, '60'], [120, '120']], limit(), setLimit), sw('Show fps', 'Pictures per second, in a small corner', fpsOn(), setFps)),
    ...group('Dice', seg('Dice in stories', 'The big 3D dice for important rolls. You can always tap to hurry.', [['slow', 'Slow'], ['quick', 'Quick'], ['off', 'Off']], Save.pref('film', 'slow'), setFilm), seg('Dice in fights', 'When the dice fall on the big screen.', [['mine', 'My rolls'], ['big', 'Big moments'], ['off', 'Never']], Save.pref('fightdice', 'mine'), set('fightdice'))),
    ...group('Fights', sw('Camera follows the action', 'It moves closer for hits and magic, then goes back', Save.pref('cammove', true), set('cammove')), sw('Camera shakes', 'At big hits', Save.pref('camshake', true), set('camshake')), sw('Ask before ending a turn', 'Only when you still have an action', Save.pref('endask', true), set('endask'))),
    ...group('Sound', sw('Sound and music', 'Everything on or off', sound.on, setSound), ...[['music', 'Music', 'A song for every kind of place, and for fights'], ['fx', 'Sounds', 'Dice, weapons, spells, monsters and places']].map(([k, a, b]) => seg(a, b, [['off', 'Off'], ['soft', 'Soft'], ['normal', 'Normal'], ['loud', 'Loud']], Save.pref('vol' + k, 'normal'), v => setVol(k, v)))),
    ...group('Your saves', el('div.card', {}, el('b', {}, 'Backup'), el('p', {}, Save.where() === 'cloud' ? 'Heroes and stories are saved in your private claude.ai storage, so they are the same on your phone, tablet and computer. A backup file is an extra copy.' : 'Heroes and stories are saved in this browser only. Clearing the browser deletes them, so keep a backup file.'), el('div.row.wrap', {}, el('button.big', { onclick: saveFile }, icon('save'), 'Save backup file'), el('button.big', { onclick: loadFile }, icon('load'), 'Open a file')))),
    ...extra2, el('h2', {}, 'About'), el('p', {}, 'Made for the 2024 rules, told in our own words. The app rolls every die.'), el('p.note', {}, 'This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at dndbeyond.com/srd, licensed under CC-BY-4.0 (creativecommons.org/licenses/by/4.0/legalcode). Shortened and reworded. three.js: MIT licence. Letters: Figtree and Young Serif, SIL Open Font License.'))));
  void toast; void confirm;
}
