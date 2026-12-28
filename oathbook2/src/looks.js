// Which picture belongs to which creature on the map.
import { hasBig } from './art/big.js';
import { wrapSheet, portrait } from './sprites.js';
import { moodPic } from './art/hero_sheet.js';
import { richLook } from './rich/sheets.js';

export const hasLook = hasBig;
const faces = new Map();
// {sheet, size}: the pictures and how big they are drawn
export async function lookOf(c, files, tell) { const r = await richLook(c, tell); wrapSheet(r.sheet); return r; }
// a hero's face with the marks of the fight. gives an address for <img>
export async function moodFace(h, mood, bg) { const face = await moodPic(h, mood, 96); return portrait({ face }, bg); }
export function faceOf(look, bg) { const k = look.sheet; if (!faces.has(k)) faces.set(k, portrait(k, bg)); return faces.get(k); }
