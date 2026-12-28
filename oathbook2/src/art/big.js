// The big monsters: their pictures were drawn beforehand (art/octo/big) and lie next to the page; one is only loaded when it takes part.
import { BIG } from './big_list.js';
import { LIST, POSES } from './big_moments.js';
import { MOMENTS, PLAN } from './figure/moments.js';
const NAMES = Object.keys(POSES), PEOPLE = Object.keys(MOMENTS), canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), FOOT = 10;
export const hasBig = n => !!BIG[n];
export const bigFile = n => 'big/' + n.toLowerCase().replace(/[^a-z]+/g, '_') + '.webp';
export async function bigSheet(n, entry = BIG[n], file = bigFile(n), size = entry[4] === undefined ? 1.25 : 1) {
  const [W, cols, F, T, who] = entry, names = who ? PEOPLE : NAMES, r = await fetch(file); if (!r.ok) throw Error('no picture of ' + n);
  const im = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = canvasOf(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); im.close?.();
  const at = {}, t = []; (who ? PLAN : LIST).forEach((q, i) => { const j = at[i] = names.indexOf(q); t[i] = [T[j * 2], Math.max(2, -T[j * 2 + 1])]; });
  const f = canvasOf(96, 96), h = f.getContext('2d'), z = F[2]; h.imageSmoothingEnabled = false; h.drawImage(c, W / 2 + F[0] - z / 2, W - FOOT + F[1] - z / 2, z, z, 0, 0, 96, 96);
  return { sheet: { canvas: c, face: f, tip: [t, t, t], cols, rows: c.height / W, views: 1, cell: W, feet: FOOT, at, rich: 1, plain: who === 2 ? 0 : 1, power: '' }, size, faint: 0 };
}
