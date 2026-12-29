// An icon on the home screen, the full screen (the website and claude.ai), and a reminder to keep a backup.
import { el, icon, popup, toast } from './ui.js';
import * as Save from './save.js';
import { sw } from './settings.js';

export const onSite = () => !globalThis.claude; let ask = null;
const app = () => matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement || matchMedia('(display-mode: standalone)').matches || navigator.standalone, apple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
export function startSite() {
  const head = (tag, o) => document.head.append(Object.assign(document.createElement(tag), o)); head('meta', { name: 'theme-color', content: '#05070b' }); if (!onSite()) return startClaude();
  head('link', { rel: 'manifest', href: 'app.webmanifest' }); head('link', { rel: 'icon', href: 'icons/icon-192.png' }); head('link', { rel: 'apple-touch-icon', href: 'icons/apple.png' }); head('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }); head('meta', { name: 'mobile-web-app-capable', content: 'yes' }); head('meta', { name: 'apple-mobile-web-app-title', content: 'Oathbook' }); head('meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' });
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; }); addEventListener('appinstalled', () => { ask = null; toast('Oathbook is on your home screen'); });
  addEventListener('click', () => { if (Save.pref('full', false) && !document.fullscreenElement && !app()) full(true); }, true);   // a browser allows the full screen only after a tap
}
const full = async on => { try { if (on) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); else if (document.fullscreenElement) await document.exitFullscreen(); return true; } catch { return false; } };
// on claude.ai the page stands below Claude's header, also when it was put on the home screen. The full screen covers the header.
// After leaving it (swipe back, Esc, or a question from Claude) the header stays until the next tap in the game; taps on the header itself do not count
const NAME = () => matchMedia('(pointer: coarse)').matches ? 'fullTouch' : 'fullDesk';   // the saves are shared by phone and computer, so each kind has its own switch
const startClaude = () => addEventListener('click', () => { if (Save.pref(NAME(), false) && !document.fullscreenElement) full(true); }, true);
const claudeCard = () => document.fullscreenEnabled ? [el('h2', {}, 'This device'), el('div.list', {}, sw('Full screen', 'Hides the Claude header from your first tap. To see it again: swipe back, or press Esc', Save.pref(NAME(), false), async v => { Save.setPref(NAME(), v); if (!await full(v)) toast('This device does not allow the full screen here'); }))] : [];
export async function install() {
  if (ask) { const a = ask; ask = null; a.prompt(); await a.userChoice.catch(() => {}); return; }
  await popup('Put Oathbook on the home screen', apple() ? [el('p', {}, '1. Open this page in Safari.'), el('p', {}, '2. Tap the share button (a square with an arrow).'), el('p', {}, '3. Tap "Add to Home Screen".')] : [el('p', {}, '1. Tap the three dots of your browser, at the top or the bottom right.'), el('p', {}, '2. Tap "Add to Home screen" or "Install app".'), el('p', {}, '3. Open Oathbook with the new icon. It fills the whole screen.')], [['Good', 1, 'main']]);
}
export function siteCards() {
  if (!onSite()) return claudeCard(); const L = []; if (!app()) L.push(el('button.card.hero.press', { onclick: install }, el('img', { src: 'icons/icon-192.png', alt: '', width: 48, height: 48, style: 'border-radius:12px' }), el('div.t', {}, el('b', {}, 'Put it on the home screen'), el('small', {}, 'Opens like an app, with its own icon')), icon('next')));
  if (document.fullscreenEnabled && !app()) L.push(sw('Full screen', 'Hides the bars of the browser', Save.pref('full', false), async v => { Save.setPref('full', v); await full(v); })); return L.length ? [el('h2', {}, 'This device'), el('div.list', {}, L)] : [];
}
// ---- backup: the browser is the only place where the saves are
const DAY = 864e5; export const saved = () => Save.setPref('backupAt', Date.now());
export function backupDue(now = Date.now()) {   // days since the last backup, when it is time for one
  if (Save.where() === 'cloud') return 0; const L = [...Save.all('story').filter(T => T.turns > 4), ...Save.all('hero')]; if (!L.length) return 0; const at = Save.pref('backupAt', 0), since = at || Save.pref('firstAt', 0); if (!since) { Save.setPref('firstAt', now); return 0; } const days = Math.floor((now - since) / DAY), fresh = L.some(x => x.savedAt > at); return fresh && days >= (at ? 7 : 3) ? days : 0;
}
export const keep = () => { try { navigator.storage?.persist?.(); } catch { /* the browser decides alone */ } };   // asks the browser not to throw the saves away
