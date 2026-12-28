// The shared pouch: what the group found and has not given to anybody yet.
import { el, icon, popup, toast } from '../ui.js';
import * as S from './tale.js';
import { face } from '../sheet.js';
import { title, MAGIC, COLORS } from '../data/magic.js';
import { LEVELS } from './party.js';

export const hearts = l => el('span.hearts', { role: 'img', 'aria-label': LEVELS[l] }, [0, 1, 2, 3].map(i => el('i', { class: i < l ? 'on' : '' }, icon('heart'))));
export async function pouch(T, save) {
  for (const i of T.pouch || []) delete i.fresh; save(); const L = S.alive(T);
  await popup('Shared pouch', end => { const box = el('div.list'), give = (i, h, quiet) => { if (S.handOut(T, i, h) && !quiet) toast(`${h.name} takes ${title(i)}`); save(); }, fill = () => box.replaceChildren(...(T.pouch?.length ? [el('p.soft', {}, 'Tap who gets it. Things in the pouch cannot be used in a fight.'), ...T.pouch.map(i => { const best = S.fitting(T, i), rar = MAGIC[i.mg]?.r || ['', 'uncommon', 'rare', 'very rare'][i.plus || 0]; return el('div.card.flat.gets', {}, el('div.t', {}, el('b', {}, title(i) + (i.q > 1 ? ` ×${i.q}` : '')), rar ? el('small', { style: `color:${COLORS[rar]}` }, rar) : null, i.w || MAGIC[i.mg]?.w ? el('small', {}, i.w || MAGIC[i.mg].w) : null), el('div.row', {}, L.map(h => el('button.fc', { class: h === best ? 'best' : '', 'aria-label': `Give to ${h.name}${h === best ? ', a good idea' : ''}`, title: h.name, onclick: () => { give(i, h); fill(); } }, el('img', { src: face(h), alt: '' }))))); }), T.pouch.length > 1 ? el('button.big', { onclick: () => { for (const i of [...T.pouch]) give(i, S.fitting(T, i), true); toast('Everything is shared'); fill(); } }, icon('check'), 'Share it as marked') : null].filter(Boolean) : [el('p.lead', {}, 'The pouch is empty. Found things wait here until you decide who gets them.')])); fill(); void end; return [box]; }, [['Done', null, 'main']]);
}
