// The still picture of a place: behind the pages, while a place is being built, and instead of the 3D world on slow devices.
import { $ } from './ui.js';
import { mapOf } from './maps.js';
export const picOf = id => `places/${mapOf(id).id}.webp`;
let now = '', soft = '';
export function still(id, part = '') {   // part: morning, noon, evening or night
  const box = $('still'), u = picOf(id), p = mapOf(id).light ? '' : part || 'evening'; box.dataset.part = p; if (soft !== u + p) { soft = u + p; blur(box, u, p); }
  if (now === u) return; now = u; const i = document.createElement('i'); i.style.backgroundImage = `url(${u})`; box.append(i); setTimeout(() => { for (const x of [...box.querySelectorAll('i')].slice(0, -1)) x.remove(); }, 900);
}
// The picture behind the menus: small, out of focus and with the light of the day already in it. It is made once.
// A blur made by CSS would be worked out again for every picture on the screen, and that made scrolling slow.
const LIGHT = { night: 'brightness(.5) saturate(.75) hue-rotate(12deg)', morning: 'brightness(1.12) saturate(.9)', noon: 'brightness(1.22)' };
async function blur(box, u, p) {
  const me = u + p, img = new Image(); img.src = u; try { await img.decode(); } catch { return; } if (soft !== me) return;
  const c = document.createElement('canvas'), n = c.width = c.height = 320, g = c.getContext('2d'); if (!g) return; g.imageSmoothingQuality = 'high'; const f = 'filter' in g;
  if (f) { g.filter = `blur(3px) ${LIGHT[p] || ''}`; g.drawImage(img, -8, -8, n + 16, n + 16); }
  else { const s = document.createElement('canvas'); s.width = s.height = 40; const t = s.getContext('2d'); t.imageSmoothingQuality = 'high'; t.drawImage(img, 0, 0, 40, 40); g.drawImage(s, 0, 0, n, n); if (p === 'night') { g.fillStyle = '#0008'; g.fillRect(0, 0, n, n); } }
  box.querySelector('canvas')?.remove(); box.prepend(c);
}
