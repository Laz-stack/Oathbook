// Which picture belongs to which creature on the map.
import { hasBig } from './art/big.js';
import { wrapSheet, portrait } from './sprites.js';
import { richLook } from './rich/sheets.js';

export const hasLook = hasBig;
const faces = new Map();
// {sheet, size}: the pictures and how big they are drawn
export async function lookOf(c, files, tell) { const r = await richLook(c, tell); wrapSheet(r.sheet); return r; }
export function faceOf(look, bg) { const k = look.sheet; if (!faces.has(k)) faces.set(k, portrait(k, bg)); return faces.get(k); }
