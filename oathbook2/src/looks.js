// Which picture belongs to which creature on the map.
import { PEOPLE } from './art/people.js';
import { hasOcto } from './art/octo_beast.js';
import './art/octo_strange.js';
import { wrapSheet, portrait } from './sprites.js';
import { MONSTERS } from './data/monsters.js';
import { hasBeast, beastSheet } from './art/beasts2.js';
import { rich } from './rich/rich.js';
import { richLook, sampleOf } from './rich/sheets.js';

const GOB = { 'Goblin Warrior': ['goblin', .90], 'Goblin Minion': ['goblin2', .84], 'Goblin Boss': ['goblin3', 1.0] };
const SIZE = { Tiny: .62, Small: .82, Medium: 1, Large: 1.7, Huge: 2.5, Gargantuan: 3.3 };
export const makers = [{ has: hasBeast, make: beastSheet }];   // other painters (beasts, dragons ...): name, monster -> { sheet, size } or null
export const hasLook = n => !!(GOB[n] || PEOPLE[n] || makers.some(m => m.has(n)));
const made = new Map(), faces = new Map();
// {sheet, size}: the pictures and how big they are drawn. files = the hand-drawn ones
export async function lookOf(c, files, tell) {
  if (sampleOf(c)) { const r = await richLook(c); wrapSheet(r.sheet); return r; } const who = c.kind === 'hero' && !c.beast ? '' : (q => q.like || q.name)(c.beast ? MONSTERS[c.beast.name || c.beast] || c.beast : c.m); if (rich.on || !who || PEOPLE[who] || hasOcto(who)) { const r = await richLook(c, tell); wrapSheet(r.sheet); return r; }
  const m = c.beast ? MONSTERS[c.beast.name || c.beast] || c.beast : c.m, n = m.like || m.name; if (GOB[n]) return { sheet: files[GOB[n][0]], size: GOB[n][1] }; const id = n + (m.look || '') + (m.like ? m.size : ''); if (made.has(id)) return made.get(id); let r = null;
  for (const k of makers) if (k.has(n) || k.any) { r = await k.make(n); if (r) { wrapSheet(r.sheet); if (m.like && MONSTERS[n] && MONSTERS[n].size !== m.size) r = { ...r, size: r.size * SIZE[m.size] / SIZE[MONSTERS[n].size] }; break; } }
  if (!r) { r = await richLook(c, tell); wrapSheet(r.sheet); } r.faint ??= 0; made.set(id, r); return r;
}
export function faceOf(look, bg) { const k = look.sheet; if (!faces.has(k)) faces.set(k, portrait(k, bg)); return faces.get(k); }
