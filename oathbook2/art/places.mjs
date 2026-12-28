// One still picture of every place, for the home screen, the pages and slow devices: node art/places.mjs [part of all, e.g. 0/3] [only this place]
// Opens the built page (dist/) in a browser, waits until the place is drawn, and saves page/places/<id>.webp
import { open } from '../tests/open.mjs'; import { mkdirSync, writeFileSync } from 'fs'; import path from 'path';
const [part = '0/1', only] = process.argv.slice(2), [k, n] = part.split('/').map(Number), out = path.resolve(import.meta.dirname, '../page/places'); mkdirSync(out, { recursive: true });
const { p, bad, close } = await open('1280x1280'), ids = await p.evaluate(() => import('/src/maps.js').then(m => m.MAPS.map(x => x.id)));
await p.evaluate(() => oathbookApp.Save.setPref('quality', 'beautiful'));
for (const [i, id] of ids.entries()) {
  if (only ? id !== only : i % n !== k) continue; const t0 = Date.now();
  const url = await p.evaluate(async id => { const m = await import('/src/main.js'), { mapOf } = await import('/src/maps.js'); await m.scene({ map: id, flip: false, night: false, part: mapOf(id).light ? '' : 'evening', weather: 'clear', heroes: [], people: [], pads: () => ({ top: 0, bottom: 0 }) }); const W = oathbook.world, M = mapOf(id), at = [M.heroes, M.foes].map(([x, y]) => W.point(x + .5, y + .5)); W.lookAt(at, 1.12); W.view.at.copy(W.view.to); W.view.dist = W.view.distTo; await go(3, .5); const c = document.getElementById('map'), g = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height }); go(.1); g.getContext('2d').drawImage(c, 0, 0); return g.toDataURL('image/webp', .82); }, id);
  writeFileSync(path.join(out, id + '.webp'), Buffer.from(url.split(',')[1], 'base64')); console.log(id, ((Date.now() - t0) / 1000).toFixed(1) + 's', (url.length * .75 / 1024 | 0) + ' KB', bad.splice(0).slice(0, 2).join(' | '));
}
await close(); process.exit();
