// The pictures of heroes and people for the whole game, in the look of GROUND-RULES.md. figure/person.js carves them; workers do that beside the game (without workers it happens here, in small steps).
import { magicOf } from './hero.js';
import { PLAN } from './figure/moments.js';
import { draw } from './figure/drawing.js';
import { AT } from '../rich/poses.js';
const FOOT = 10, canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), rest = () => new Promise(r => setTimeout(r));
export const idOf = h => JSON.stringify([h.look, h.species, h.cls, h.equip, h.pick?.line, h.pick?.size, h.art, h.name && h.folk ? h.name : 0, magicOf(h)]);
const plain = h => JSON.parse(JSON.stringify({ look: h.look, species: h.species, cls: h.cls, equip: h.equip, pick: { line: h.pick?.line, size: h.pick?.size }, art: h.art, folk: h.folk, name: h.folk ? h.name : '', items: h.items, k: h.k }));

// ---- the helpers: each draws one picture at a time and takes the next from the line
let crew = null, line = [], count = 0;
function hire() { if (crew) return; crew = []; try { const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 2)); for (let i = 0; i < n; i++) { const w = new Worker(new URL('./figure/worker.js', import.meta.url), { type: 'module' }), c = { w, job: null, on: false }; crew.push(c);
  w.onmessage = e => { if (e.data.ready) { c.on = true; return next(); } const j = c.job; c.job = null; if (j) e.data.wrong ? j.no(Error(e.data.wrong)) : j.ok(e.data); next(); }; w.onerror = e => { e.preventDefault?.(); crew = crew.filter(q => q !== c); w.terminate(); if (c.job) line.unshift(c.job); if (!crew.length) alone(); }; } } catch { crew = []; } if (!crew.length) alone(); else setTimeout(() => { if (crew.length && !crew.some(c => c.on)) { crew.forEach(c => c.w.terminate()); crew = []; alone(); } }, 6000); }
const next = () => { for (const c of crew) if (c.on && !c.job && line.length) { c.job = line.shift(); c.w.postMessage({ id: c.job.id, h: c.job.h, q: c.job.q }); } };
let busy = false; async function alone() { if (busy) return; busy = true; while (line.length) { const j = line.shift(); try { j.ok(draw(j.h, j.q)); } catch (e) { j.no(e); } await rest(); } busy = false; }
// soon: somebody is waiting for this one on the screen
const ask = (h, q, soon) => new Promise((ok, no) => { hire(); line[soon ? 'unshift' : 'push']({ id: ++count, h, q, ok, no }); crew.length ? next() : alone(); });

// ---- all pictures of a hero for the battle. few: only these moments
export async function heroSheet(h, { few } = {}) {
  const H = plain(h), want = few ? few.map(i => PLAN[i]) : PLAN, names = [...new Set(want)], P = await Promise.all(names.map(q => ask(H, q))); let half = 20, top = 40;
  for (const { d, w } of P) for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (d[y * w + x]) { half = Math.max(half, Math.abs(x - w / 2) + 2); top = Math.max(top, w - FOOT - y); }
  const R = P[0].w, W = Math.min(R, 2 * Math.ceil(Math.max(half * 2, top + FOOT + 2) / 2)), cols = Math.min(10, names.length), rows = Math.ceil(names.length / cols), c = canvasOf(W * cols, W * rows), g = c.getContext('2d'), at = {}, t = [];
  P.forEach(({ d, w }, i) => g.putImageData(new ImageData(new Uint8ClampedArray(d.buffer, d.byteOffset, d.byteLength), w, w), i % cols * W - (w - W) / 2, Math.floor(i / cols) * W - (w - W), (w - W) / 2, w - W, W, W));
  PLAN.forEach((q, j) => { const k = Math.max(0, names.indexOf(q)); at[j] = k; t[j] = [Math.round(P[k].tip[0]), Math.max(2, -Math.round(P[k].tip[1]))]; });
  return { sheet: { canvas: c, face: portrait(P[0], 96), tip: [t, t, t], cols, rows, views: 1, cell: W, feet: FOOT, at, rich: 1, power: '' }, size: 1 };
}
const imageOf = p => { const c = canvasOf(p.w, p.w); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(p.d.buffer, p.d.byteOffset, p.d.byteLength), p.w, p.w), 0, 0); return c; };
const TINT = [null, ['#c0302000', '#c0302050'], ['#c0201000', '#d02010b0'], ['#10142480', '#080a14c0'], ['#ffd96000', '#ffd96090']];
const portrait = (p, size, mood) => { const c = canvasOf(size, size), g = c.getContext('2d'), z = 40; g.imageSmoothingEnabled = false; g.drawImage(imageOf(p), p.w / 2 + p.face[0] - z / 2, p.w - FOOT + p.face[1] - z / 2 - 1, z, z, 0, 0, size, size); if (mood) { const G = g.createRadialGradient(size / 2, size / 2, size * .3, size / 2, size / 2, size * .62); G.addColorStop(0, TINT[mood][0]); G.addColorStop(1, TINT[mood][1]); g.fillStyle = G; g.fillRect(0, 0, size, size); } return c; };

// ---- single pictures: for the hero list, the creator, the home screen and the level show. k: how many times bigger, x, y: where the feet stand
const kept = new Map(), shelf = h => { const id = idOf(h); let s = kept.get(id); if (!s) { kept.set(id, s = { h: plain(h), pic: {} }); if (kept.size > 40) kept.delete(kept.keys().next().value); } return s; };
export const moment = pose => { const [n, i = 0] = pose.split('+'); return PLAN[AT[n] + +i]; };
const got = (s, q) => s.pic[q] ??= (() => { const p = draw(s.h, q); return { ...p, c: imageOf(p) }; })();
const place = (p, { k = 1, w, h: H, x = w / 2, y = H }) => { const c = canvasOf(w, H), g = c.getContext('2d'); g.imageSmoothingEnabled = k < 1; g.imageSmoothingQuality = 'high'; g.drawImage(p.c, x - p.w / 2 * k, y - (p.w - FOOT) * k, p.w * k, p.w * k); return c; };
export const heroPic = (h, pose, o) => place(got(shelf(h), moment(pose)), o);
export const heroFace = (h, size, mood) => portrait(got(shelf(h), mood ? 'm' + mood : 'i0'), size, mood);
// how a hero looks now: 0 calm, 1 below half, 2 below a quarter, 3 down, 4 has won
export const moodOf = (hp, max, won) => hp <= 0 ? 3 : hp * 4 < max ? 2 : hp * 2 < max ? 1 : won ? 4 : 0;
export async function moodPic(h, mood, size) { const s = shelf(h), q = mood ? 'm' + mood : 'i0'; if (!s.pic[q]) { const p = await ask(s.h, q, true); s.pic[q] ??= { ...p, c: imageOf(p) }; } return portrait(s.pic[q], size, mood); }
// the same without making anybody wait; resolves when all are there
export async function heroPics(h, poses, o) { const s = shelf(h); return Promise.all(poses.map(async pose => { const q = moment(pose); if (!s.pic[q]) { const p = await ask(s.h, q, true); s.pic[q] ??= { ...p, c: imageOf(p) }; } return place(s.pic[q], o); })); }
