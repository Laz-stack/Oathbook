// Draws the big picture sheets of the richer look (one picture for every pose; for animals also where every pixel looks) and keeps them for next time.
import { heroSheet } from '../art/octo_hero.js';
import { dress, magicOf } from '../art/hero.js';
import { hasOcto, octoSheet } from '../art/octo_beast.js';
import '../art/octo_strange.js';
import { hasBig, bigSheet } from '../art/big.js';
import { SAMPLES } from '../art/samples/list.js';
import { PEOPLE, fake, folkLook } from '../art/people.js';
import { hasBeast, beastSheet } from '../art/beasts2.js';
import '../art/beasts3.js';
import { MONSTERS } from '../data/monsters.js';
import { beastPoses, AT, DOWN } from './poses.js';

export const busy = { n: 0 };   // how many figures are being drawn right now
const VERSION = 8, made = new Map(), canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// ---- pictures kept in this browser. If the browser does not allow it, they are simply drawn again
let store; const box = () => store ??= new Promise(ok => { try { const q = indexedDB.open('oathbook2-pictures', 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); setTimeout(() => ok(null), 1500); } catch { ok(null); } });
const ask = (mode, f) => box().then(d => d && new Promise(ok => { try { const q = f(d.transaction('s', mode).objectStore('s')); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); } catch { ok(null); } }));
const blob = c => new Promise(ok => c.toBlob(ok, 'image/png')), read = async b => { const im = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = canvasOf(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); return c; };
const room = () => { while (made.size > 17) { const [k, j] = made.entries().next().value; made.delete(k); j.then(r => { r.sheet.map?.dispose(); r.sheet.relMap?.dispose(); }).catch(() => {}); } };   // only the last ones stay in memory
const again = id => { const j = made.get(id); if (j) { made.delete(id); made.set(id, j); } return j; };
// pictures that come with the page need no keeping
const once = (id, make) => { const o = again(id); if (o) return o; room(); const job = make(); made.set(id, job); busy.n++; job.catch(() => made.delete(id)).finally(() => busy.n--); return job; };
async function keep(id, make) {
  const o = again(id); if (o) return o; room();
  const job = (async () => {
    const old = await ask('readonly', s => s.get(id)); if (old?.v === VERSION) try { const [canvas, rel, face] = await Promise.all([read(old.canvas), old.rel && read(old.rel), read(old.face)]); return { ...old.more, sheet: { ...old.sheet, canvas, rel, face } }; } catch { /* draw it again */ }
    const r = await make(), { canvas, rel, face, ...sheet } = r.sheet, { sheet: _, ...more } = r; void _; Promise.all([blob(canvas), rel && blob(rel), blob(face)]).then(([a, b, c]) => ask('readwrite', s => s.put({ v: VERSION, canvas: a, rel: b, face: c, sheet, more }, id))).catch(() => {}); return r;
  })(); made.set(id, job); busy.n++; job.catch(() => made.delete(id)).finally(() => busy.n--); return job;
}

// few: only the pictures that somebody in a story needs (stands, talks, lies down)
const FEW = [...Array(12).keys()].map(i => AT.idle + i).concat([...Array(9).keys()].map(i => AT.aim + i), DOWN);
export async function heroRich(h, tell, few = false) {
  const id = (few ? 'q' : 'o') + JSON.stringify([h.look, h.species, h.cls, h.equip, h.pick?.line, h.pick?.size, h.art, magicOf(h)]); return keep(id, async () => { const r = await heroSheet(h, { few: few ? FEW : undefined, tell }); r.sheet.plain = dress(h).main !== 'Staff' && !CAST.has(h.cls); return r; });
}
const CAST = new Set(['Bard', 'Cleric', 'Druid', 'Paladin', 'Ranger', 'Sorcerer', 'Warlock', 'Wizard', 'Monk']);
const SIZE = { Tiny: .62, Small: .82, Medium: 1, Large: 1.7, Huge: 2.5, Gargantuan: 3.3 };
export const canRich = n => !!(PEOPLE[n] || hasOcto(n) || hasBeast(n));
export async function monsterRich(n, tell) {
  if (hasBig(n)) try { return await once('b' + n, () => bigSheet(n)); } catch { /* the picture did not come: draw the small one */ }
  if (PEOPLE[n]) return heroRich(fake(n), tell);
  if (hasOcto(n)) return keep('n' + n, () => octoSheet(n));
  return keep('m' + n, () => beastSheet(n, false, { frames: beastPoses(), tell }));
}
// a new figure that is shown in its own section only (src/samples.js): a hero or a monster with `sample`
export const sampleOf = c => !c.beast && SAMPLES[(c.h || c.m)?.sample] ? (c.h || c.m).sample : '';
export async function richLook(c, tell) {
  const s = sampleOf(c); if (s) return once('s' + s, () => bigSheet(s, SAMPLES[s], `src/art/samples/${s}.webp`, SAMPLES[s][4] || 1.5));
  if (c.kind === 'hero' && !c.beast) return heroRich(c.h, tell); const m = c.beast ? MONSTERS[c.beast.name || c.beast] || c.beast : c.m, n = m.like || m.name; let r = canRich(n) ? await monsterRich(n, tell) : { ...await monsterRich(m.type === 'undead' ? 'Skeleton' : 'Doppelganger', tell), size: SIZE[m.size] || 1 }; if (m.like && MONSTERS[n] && MONSTERS[n].size !== m.size) r = { ...r, size: r.size * SIZE[m.size] / SIZE[MONSTERS[n].size] }; r.faint ??= 0; return r;
}
// somebody the heroes meet in a story
export async function folkRich(p) { const f = folkLook(p.look, p.folk, p.name); return f && heroRich(f, null, true); }
