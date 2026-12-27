// The small counter of pictures per second (fps), on every screen. It can be switched off in Settings and in the fight menu.
import * as Save from './save.js';
import { el } from './ui.js';
import { pace } from './pace.js';
let box = null, turn = 0;
export const fpsOn = () => Save.pref('fps', true);
export function setFps(on) { if (on !== fpsOn()) Save.setPref('fps', on); show(on); }
// the number itself: in 3D it counts the pictures that were drawn, elsewhere how often the screen moves
export const text = (n, drawn, ms) => Math.round((drawn > 1 ? drawn : n) * 1000 / ms) + ' fps';
export function show(on = fpsOn()) {
  const me = ++turn; box?.remove(); box = null; if (!on) return; box = el('div.fps', { 'aria-hidden': 'true' }); document.body.append(box); let n = 0, t0 = 0, d0 = pace.drawn, was = '';
  const f = t => { if (me !== turn) return; requestAnimationFrame(f); if (!t0) t0 = t; else n++; if (t - t0 < 500) return; const s = text(n, pace.drawn - d0, t - t0); if (s !== was) { was = s; box.textContent = s; box.classList.toggle('low', parseInt(s) < 40); } n = 0; t0 = t; d0 = pace.drawn; }; requestAnimationFrame(f);
}
