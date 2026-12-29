// Keeps the box you type in above the keyboard of a phone or tablet. In the full screen, and inside claude.ai, the keyboard
// covers the page without telling it. Then its height is guessed from the size of the whole screen, a little more than it needs.
const root = document.documentElement, V = globalThis.visualViewport, KINDS = /^(text|password|search|email|url|tel|number)$/;
const field = e => e && (e.tagName === 'TEXTAREA' || e.tagName === 'INPUT' && KINDS.test(e.type)) && !e.readOnly && !e.disabled;
let on = null, touch = matchMedia('(pointer: coarse)').matches, high = innerHeight, wide = innerWidth, seen = false, small = false, off = 0, pages = null, was = 0, up = 0;   // high, wide: the page without a keyboard
// measured on a phone: 39% of the screen, with the row of numbers and the bar below. When that bar stands under the page, it covers less of the page
export function guess(w, h, tall = screen.height, notch = parseFloat(getComputedStyle(root).getPropertyValue('--safe-t')) || 0) {
  if (h < w || w >= 600) return Math.round(Math.min(h * (h >= w ? .45 : .62), 420)); const below = tall - h; return Math.round(Math.min(Math.max(tall, h) * .395 - (notch && below > 0 && below < 60 ? below : 0), h * .5));
}
// how much of the page the keyboard covers: told by the browser, 0 when the page itself became smaller, or guessed. -1: the keyboard was closed (the back button of a phone), but the box still waits
function covered() {
  up = 0;   // some browsers push the whole page up instead: that much of it is then above the screen
  if (innerWidth !== wide) { wide = innerWidth; high = innerHeight; seen = small = false; } if (innerHeight > high) { if (innerHeight - high > 110) small = true; high = innerHeight; }
  if (V && Math.abs(V.scale - 1) < .05) { const k = innerHeight - V.height; if (k > 110) { seen = true; up = Math.round(Math.min(k, V.offsetTop)); return Math.round(k) - up; } }
  if (high - innerHeight > 110) { small = true; return 0; } return seen || small ? -1 : guess(innerWidth, innerHeight);
}
function lift() {
  if (!on) return; const k = covered(); if (k < 0) return down(); const first = !document.body.classList.contains('typing');
  if (first) { pages = document.querySelector('.pages'); was = pages ? pages.scrollTop : 0; }
  document.body.classList.add('typing'); root.style.setProperty('--kb', k + 'px'); root.style.setProperty('--ku', up + 'px'); if (pages && pages.isConnected && !pages.contains(on)) pages.scrollTop = pages.scrollHeight; on.scrollIntoView({ block: 'nearest' });
}
function drop() { on = null; clearInterval(off); off = 0; down(); }
function down() { if (!document.body.classList.contains('typing')) return; document.body.classList.remove('typing'); for (const x of ['--kb', '--ku']) root.style.removeProperty(x); if (pages?.isConnected) pages.scrollTop = was; pages = null; }
// it waits until the tap is over: a pop-up that moves away under the finger would take the tap as one beside it, and close
function start(e) { if (!touch || !field(e)) return; if (!on) seen = small = false; on = e; setTimeout(lift, 40); if (!off) off = setInterval(() => { if (!field(document.activeElement)) drop(); }, 500); }
export function watchTyping() {
  addEventListener('pointerdown', e => { touch = e.pointerType === 'touch' || e.pointerType === 'pen'; }, true);
  document.addEventListener('focusin', e => start(e.target));
  // the page waits a moment before it goes back down: otherwise the button under the finger would move away before the tap counts
  document.addEventListener('focusout', () => setTimeout(() => { if (!field(document.activeElement)) drop(); }, 280));
  document.addEventListener('keydown', e => { if (touch && e.key === 'Enter' && on === e.target && on.tagName === 'INPUT') setTimeout(() => on?.blur(), 0); });   // "Done" on the keyboard
  const change = () => { if (on) lift(); else { wide = innerWidth; high = innerHeight; } }; addEventListener('resize', change); V?.addEventListener('resize', change); V?.addEventListener('scroll', change);
}
