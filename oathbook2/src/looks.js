// Which picture belongs to which creature on the map.
import { heroSheet } from './art/hero.js';
import { PEOPLE, personSheet } from './art/people.js';
import { wrapSheet, portrait } from './sprites.js';
import { MONSTERS } from './data/monsters.js';
import { hasBeast, beastSheet } from './art/beasts2.js';
import { rich } from './rich/rich.js';
import { richLook } from './rich/sheets.js';

const GOB = { 'Goblin Warrior': ['goblin', .90], 'Goblin Minion': ['goblin2', .84], 'Goblin Boss': ['goblin3', 1.0] };
const SIZE = { Tiny: .62, Small: .82, Medium: 1, Large: 1.7, Huge: 2.5, Gargantuan: 3.3 };
export const makers = [{ has: hasBeast, make: beastSheet }];   // other painters (beasts, dragons ...): name, monster -> { sheet, size } or null
export const hasLook = n => !!(GOB[n] || PEOPLE[n] || makers.some(m => m.has(n)));
const made = new Map(), faces = new Map();
// {sheet, size}: the pictures and how big they are drawn. files = the hand-drawn ones
export async function lookOf(c, files, tell) {
  if (rich.on) { const r = await richLook(c, tell); wrapSheet(r.sheet); return r; }
  if (c.kind === 'hero' && !c.beast) return { sheet: wrapSheet(await heroSheet(c.h)), size: 1 };
  const m = c.beast ? MONSTERS[c.beast.name || c.beast] || c.beast : c.m, n = m.like || m.name; if (GOB[n]) return { sheet: files[GOB[n][0]], size: GOB[n][1] }; const id = n + (m.look || '') + (m.like ? m.size : ''); if (made.has(id)) return made.get(id); let r = null;
  if (PEOPLE[n]) r = { sheet: wrapSheet(await personSheet(n)), size: n.includes('Bugbear') ? 1.12 : 1 }; else for (const k of makers) if (k.has(n) || k.any) { r = await k.make(n); if (r) { wrapSheet(r.sheet); if (m.like && MONSTERS[n] && MONSTERS[n].size !== m.size) r = { ...r, size: r.size * SIZE[m.size] / SIZE[MONSTERS[n].size] }; break; } }
  r ??= { sheet: wrapSheet(await personSheet(m.type === 'undead' ? 'Skeleton' : 'Doppelganger')), size: SIZE[m.size] || 1 }; r.faint ??= 0; made.set(id, r); return r;
}
export function faceOf(look, bg) { const k = look.sheet; if (!faces.has(k)) faces.set(k, portrait(k, bg)); return faces.get(k); }
