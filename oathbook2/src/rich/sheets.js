// Draws the big picture sheets of the richer look (137 pictures from three sides, and where every pixel looks) and keeps them for next time.
import { byHand, handSheet } from '../art/hand.js';
import { CW, CH, FEET, relief, normals, toImage, turned } from '../art/kit.js';
import { dress, posed, tipOf, magicOf } from '../art/hero.js';
import { PEOPLE, fake, folkLook } from '../art/people.js';
import { hasBeast, beastSheet } from '../art/beasts2.js';
import '../art/beasts3.js';
import { MONSTERS } from '../data/monsters.js';
import { heroPoses, beastPoses, COUNT, AT, PARTS, FALL, DOWN } from './poses.js';

export const busy = { n: 0 };   // how many figures are being drawn right now
const VERSION = 4, made = new Map(), canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// ---- pictures kept in this browser. If the browser does not allow it, they are simply drawn again
let store; const box = () => store ??= new Promise(ok => { try { const q = indexedDB.open('oathbook2-pictures', 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); setTimeout(() => ok(null), 1500); } catch { ok(null); } });
const ask = (mode, f) => box().then(d => d && new Promise(ok => { try { const q = f(d.transaction('s', mode).objectStore('s')); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); } catch { ok(null); } }));
const blob = c => new Promise(ok => c.toBlob(ok, 'image/png')), read = async b => { const im = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = canvasOf(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); return c; };
async function keep(id, make) {
  if (made.has(id)) { const j = made.get(id); made.delete(id); made.set(id, j); return j; } while (made.size > 17) { const [k, j] = made.entries().next().value; made.delete(k); j.then(r => { r.sheet.map?.dispose(); r.sheet.relMap?.dispose(); }).catch(() => {}); }   // only the last ones stay in memory
  const job = (async () => {
    const old = await ask('readonly', s => s.get(id)); if (old?.v === VERSION) try { const [canvas, rel, face] = await Promise.all([read(old.canvas), read(old.rel), read(old.face)]); return { ...old.more, sheet: { ...old.sheet, canvas, rel, face } }; } catch { /* draw it again */ }
    const r = await make(), { canvas, rel, face, ...sheet } = r.sheet, { sheet: _, ...more } = r; void _; Promise.all([blob(canvas), blob(rel), blob(face)]).then(([a, b, c]) => ask('readwrite', s => s.put({ v: VERSION, canvas: a, rel: b, face: c, sheet, more }, id))).catch(() => {}); return r;
  })(); made.set(id, job); busy.n++; job.catch(() => made.delete(id)).finally(() => busy.n--); return job;
}
const pause = async t0 => { if (performance.now() - t0 > 14) { await new Promise(r => setTimeout(r)); return performance.now(); } return t0; };

// few: only the pictures that somebody in a story needs (stands, talks, lies down)
const FEW = [...Array(12).keys()].map(i => AT.idle + i).concat([...Array(9).keys()].map(i => AT.aim + i), DOWN);
export async function heroRich(h, tell, few = false) {
  const id = (few ? 'f' : 'h') + JSON.stringify([h.look, h.species, h.cls, h.equip, h.pick?.line, h.pick?.size, h.art, magicOf(h)]); return keep(id, async () => {
    const o = dress(h), up = o.short || 0, list = heroPoses(o), magic = o.main === 'Staff' || CAST.has(h.cls), skip = new Set(magic ? [] : ['raise', 'pray', 'slam'].flatMap(k => Array.from({ length: PARTS.find(q => q[0] === k)[1] }, (_, i) => AT[k] + i))), N = few ? FEW.length : COUNT, cols = few ? N : 42, rows = Math.ceil(N / cols), c = canvasOf(CW * cols, CH * rows * 3), g = c.getContext('2d'), rel = canvasOf(c.width, c.height), g2 = rel.getContext('2d'), tip = [[], [], []]; let t0 = performance.now(), face;
    for (let r = 0; r < 3; r++) { let hurt; for (let j = 0; j < N; j++) { const i = few ? FEW[j] : j, P = list[i]; if (skip.has(i)) { tip[r][i] = [0, 34]; continue; } relief.on = true; let f; if (P.fall != null) { hurt ??= posed(o, r, list[AT.hurtF + 1]); const [a, dx, dy] = FALL[P.fall]; f = turned(hurt, r === 1 ? -a : a, r === 1 ? -dx : dx, dy); } else f = posed(o, r, P); relief.on = false; const x = (j % cols) * CW, y = (r * rows + Math.floor(j / cols)) * CH; g.putImageData(toImage(f, o.pal), x, y); g2.putImageData(normals(f), x, y); tip[r][i] = P.fall != null ? [0, 20] : tipOf(o, r, i, P);
      if (!r && !i) { face = canvasOf(34, 34); face.getContext('2d').putImageData(toImage(f, o.pal, 34, 34, 31, 23 + up), 0, 0); } const t1 = await pause(t0); if (t1 !== t0) { t0 = t1; tell?.((r * N + j) / N / 3); } } }
    return { sheet: { canvas: c, rel, face, tip, cols, rows, cell: CW, feet: CH - FEET, rich: 1, plain: !magic, power: o.power || '', ...(few ? { at: Object.fromEntries(FEW.map((i, j) => [i, j])) } : {}) }, size: 1 };
  });
}
const CAST = new Set(['Bard', 'Cleric', 'Druid', 'Paladin', 'Ranger', 'Sorcerer', 'Warlock', 'Wizard', 'Monk']);
// goblins had hand-drawn pictures; here they are drawn from parts like everybody else, so that they can move as richly
const L = (body, skin, hair, hairColor, main, second = 0, face = 0) => ({ body, skin, hair, hairColor, main, beard: 0, face, second, eyes: 4 }), gob = (skin, o = {}, colours = {}) => ({ colours: { skin, eye: [[200, 150, 30], [255, 226, 90]], ...colours }, o: { ears: 'elf', W: .92, tusks: 1, ...o } });
const GOBLIN = { 'Goblin Hexer': [{ species: 'Halfling', cls: 'Warlock', pick: {}, look: L('b', 0, 1, 0, 7), equip: {}, art: gob('#7a9a4a', { hood: 'up', main: 'Staff' }, { main: '#4a2c6a', second: '#a8d050' }) }, .98], 'Goblin Warrior': [{ species: 'Halfling', cls: 'Rogue', pick: {}, look: L('a', 0, 7, 0, 9, 7), equip: { main: 'Scimitar', shield: 'Shield', bow: 'Shortbow', armor: 'Leather Armor' }, art: gob('#7f9c3a', { hood: null, cape: null }) }, .98], 'Goblin Minion': [{ species: 'Halfling', cls: 'Barbarian', pick: {}, look: L('a', 0, 4, 7, 6), equip: { main: 'Dagger' }, art: gob('#94a63e', { shoulder: null }) }, .92], 'Goblin Boss': [{ species: 'Dwarf', cls: 'Fighter', pick: {}, look: L('a', 0, 2, 0, 7), equip: { main: 'Scimitar', shield: 'Shield', armor: 'Chain Shirt' }, art: gob('#6d8c34', { cape: 'short', W: 1.05 }) }, 1.04] };
const SIZE = { Tiny: .62, Small: .82, Medium: 1, Large: 1.7, Huge: 2.5, Gargantuan: 3.3 };
export const canRich = n => !!(byHand(n) || GOBLIN[n] || PEOPLE[n] || hasBeast(n));
export async function monsterRich(n, tell) {
  if (byHand(n)) return keep('d2' + n, () => handSheet(n, { frames: beastPoses(), tell }));
  if (GOBLIN[n]) { const [h, size] = GOBLIN[n]; return { ...await heroRich(h, tell), size }; } if (PEOPLE[n]) return { ...await heroRich(fake(n), tell), size: n.includes('Bugbear') ? 1.12 : 1 };
  return keep('m' + n, () => beastSheet(n, false, { frames: beastPoses(), tell }));
}
export async function richLook(c, tell) {
  if (c.kind === 'hero' && !c.beast) return heroRich(c.h, tell); const m = c.beast ? MONSTERS[c.beast.name || c.beast] || c.beast : c.m, n = m.like || m.name; let r = canRich(n) ? await monsterRich(n, tell) : { ...await monsterRich(m.type === 'undead' ? 'Skeleton' : 'Doppelganger', tell), size: SIZE[m.size] || 1 }; if (m.like && MONSTERS[n] && MONSTERS[n].size !== m.size) r = { ...r, size: r.size * SIZE[m.size] / SIZE[MONSTERS[n].size] }; r.faint ??= 0; return r;
}
// somebody the heroes meet in a story
export async function folkRich(p) { const f = folkLook(p.look, p.folk, p.name); return f && { ...await heroRich(f, null, true), size: p.look === 'Commoner' && /halfling|gnome/i.test(p.folk || '') ? .84 : 1 }; }
