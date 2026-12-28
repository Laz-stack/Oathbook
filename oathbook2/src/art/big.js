// The big monsters: their pictures were drawn beforehand (art/octo/big) and lie next to the page; they are only loaded when they take part.
import { BIG } from './big_list.js';
import { LIST, POSES } from './big_moments.js';
import { MOMENTS, PLAN } from './figure/moments.js';
const NAMES = Object.keys(POSES), PEOPLE = Object.keys(MOMENTS), canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), FOOT = 10;
export const hasBig = n => !!BIG[n];
export const bigFile = n => 'big/' + n.toLowerCase().replace(/[^a-z]+/g, '_') + '.webp';
// The page on claude.ai holds 512 files at most: build.sh puts those of human size and below together, five in one file big/pack_*.json (as text)
const LITTLE = Object.keys(BIG).filter(n => BIG[n][4] !== undefined), packs = {};
export const packFile = n => { const i = LITTLE.indexOf(n); return i < 0 ? null : 'big/pack_' + String(Math.floor(i / 5)).padStart(2, '0') + '.json'; };
const load = async (n, f) => { const r = await fetch(f); if (!r.ok) throw Error('no picture of ' + n); return r; };
async function pictureOf(n) {
  const p = packFile(n); if (!p) return (await load(n, bigFile(n))).blob();
  const all = await (packs[p] ??= load(n, p).then(r => r.json()).catch(e => { delete packs[p]; throw e; })); return new Blob([Uint8Array.from(atob(all[n]), c => c.charCodeAt(0))], { type: 'image/webp' });
}
export async function bigSheet(n) {
  const [W, cols, F, T, who] = BIG[n], size = who === undefined ? 1.25 : 1, names = who ? PEOPLE : NAMES, im = await createImageBitmap(await pictureOf(n), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = canvasOf(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); im.close?.();
  const at = {}, t = []; (who ? PLAN : LIST).forEach((q, i) => { const j = at[i] = names.indexOf(q); t[i] = [T[j * 2], Math.max(2, -T[j * 2 + 1])]; });
  const f = canvasOf(96, 96), h = f.getContext('2d'), z = F[2]; h.imageSmoothingEnabled = false; h.drawImage(c, W / 2 + F[0] - z / 2, W - FOOT + F[1] - z / 2, z, z, 0, 0, 96, 96);
  return { sheet: { canvas: c, face: f, tip: [t, t, t], cols, rows: c.height / W, views: 1, cell: W, feet: FOOT, at, rich: 1, plain: who === 2 ? 0 : 1, power: '' }, size, faint: 0 };
}
