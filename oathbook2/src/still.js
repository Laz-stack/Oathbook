// The still picture of a place: behind the pages, while a place is being built, and instead of the 3D world on slow devices.
import { $ } from './ui.js';
import { mapOf } from './maps.js';
export const picOf = id => `places/${mapOf(id).id}.webp`;
let now = '';
export function still(id, part = '') {   // part: morning, noon, evening or night
  const box = $('still'), u = picOf(id); box.dataset.part = mapOf(id).light ? '' : part || 'evening'; if (now === u) return; now = u; const i = document.createElement('i'); i.style.backgroundImage = `url(${u})`; box.append(i); setTimeout(() => { while (box.children.length > 1) box.firstChild.remove(); }, 900);
}
