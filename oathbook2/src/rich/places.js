// What makes every place rich: small things to look at around and between the squares. Nothing here blocks a square.
import * as THREE from 'three';
import { Q } from './rich.js';

// things outside the board: [name, x, y, turn, size]. x and y in squares; the board is 16 x 14
const AROUND = {
  road: [['wheat', -3, 3.4, 0, 1.2], ['milestone', 2.6, 6.9, .2, 1], ['ruin', 17.8, 1.6, .4, 1.3], ['column', 19, 2.8, 0, .8], ['column', 17.4, 3.2, 0, .55], ['scarecrow', -3.2, 13.2, .5, 1.2], ['cart', 18.4, 8.4, .9, 1], ['hay', 17.6, 9.8, 0, 1.2], ['flagpole', 17.6, 5.0, 0, 1], ['grave', 4.4, -2.4, .2, .9], ['grave', 5.4, -2.6, -.1, .8], ['ruin', 8.4, 16.6, .1, 1.2]],
  village: [['flowerbox', 2.0, 3.35, 0, 1], ['flowerbox', 10.1, 3.35, 0, 1], ['woodpile', 5.6, 1.4, .1, 1.1], ['woodpile', 9.2, 1.0, 1.5, 1], ['flagpole', 8.5, 4.6, 0, 1.1], ['scarecrow', -2.4, 11.6, .4, 1.3], ['house', -4.6, 4.2, 1.57, 1.05], ['house', 7.2, -4.4, 0, 1.1], ['house', 19.6, 3.4, -1.57, 1], ['house', 2.2, 18.0, 3.14, 1], ['stall', 17.6, 6.9, -1.2, 1], ['cart', 17.6, 10.4, .4, 1], ['well', -2.4, 8.0, 0, 1], ['fence', -2.0, 9.9, 0, 1], ['fence', -3.0, 9.9, 0, 1], ['fence', -4.0, 9.9, 0, 1]],
  swamp: [['rowboat', 1.6, 7.2, .7, 1], ['planks', 5.0, 2.6, .2, 1.1], ['planks', 11.0, 12.4, 1.3, 1], ['grave', 16.8, 3.4, .3, 1], ['grave', 17.7, 3.0, -.2, .9], ['grave', 17.2, 4.6, .1, .8], ['statue', 18.6, 2.6, -.8, .9], ['skeletonbig', -3.0, 10.4, .9, .9], ['ruin', -2.8, 1.0, .5, 1.2], ['candles', 13.2, 3.3, 0, 1.2], ['candles', 14.0, 3.2, 1, 1]],
  snow: [['iceshard', 5.4, 9.2, 0, .8], ['iceshard', 13.0, 7.4, 1, .7], ['iceshard', -1.8, 8.8, 1, 1.3], ['iceshard', 17.8, 7.2, 2, 1.4], ['iceshard', 18.6, 8.0, 0, 1], ['snowman', -1.4, 11.6, .5, 1.1], ['woodpile', 10.6, 2.5, .3, .9], ['crate', 7.1, 1.6, .4, .9], ['skeletonbig', 18.6, 11.8, -2.2, 1], ['ruin', -2.6, 4.6, .3, 1.4], ['column', -3.6, 6, 0, .8], ['statue', 17.8, 4.2, -.9, 1.2], ['flagpole', 10.3, 1.5, 0, .9]],
  desert: [['obelisk', 6.6, 1.2, .1, 1], ['obelisk', 13.3, 1.2, -.1, 1], ['sphinx', 18.6, 5.6, -1.57, 1.3], ['obelisk', -2.6, 5.0, .2, 1.4], ['skeletonbig', -3.2, 11.4, .8, 1.2], ['urn', 7.3, 5.6, 0, 1.1], ['urn', 11.5, 6.6, 1, 1], ['jug', 10.5, 3.6, 0, 1], ['column', 17.4, 9.6, 0, .9, 'sbrick'], ['column', 18.8, 10.6, 0, .6, 'sbrick'], ['ruin', 4.4, -2.6, .1, 1.7, 'sbrick'], ['ruin', 10.6, 16.4, 0, 1.5, 'sbrick'], ['tent', 18.8, 1.6, -.6, 1.1]],
  cave: [['shroom', 5.4, 2.4, 0, .8], ['shroom', 13.4, 4.4, 1, .9], ['shroom', 1.4, 7.3, 2, .7], ['shroom', 11.8, 12.2, 0, .9], ['candles', 12.4, 4.7, 0, 1], ['skeletonbig', 9.6, 2.0, 1.4, .55], ['crate', 12.3, 1.7, .3, .8], ['rug', 11.5, 3.2, .3, .5]],
  crypt: [['candles', 6.6, 2.4, 0, 1.2], ['candles', 9.4, 2.4, 1, 1.2], ['candles', 5.5, 6.3, 2, 1], ['candles', 10.5, 8.7, 2, 1], ['candles', 2.3, 5.4, 0, 1], ['urn', 1.4, 2.4, 0, 1], ['urn', 14.6, 2.4, 1, 1], ['urn', 9.6, 11.5, 1, .9], ['urn', 6.4, 11.4, 1, .8], ['rug', 8, 8.6, 0, .8], ['flagpole', 5.4, 1.5, 0, .62], ['flagpole', 10.6, 1.5, 0, .62]],
  dungeon: [['rack', 12.9, 1.25, 0, 1], ['shelf', 9.6, 1.2, 0, .9], ['candles', 10.6, 1.4, 0, .9], ['urn', 5.4, 1.4, 0, .9], ['rug', 11.5, 4.4, 1.57, .85], ['rack', 2.6, 12.6, 3.14, .9], ['hay', 4.5, 10.4, .4, .8], ['bones', 1.6, 10.4, 0, 1], ['bones', 14.3, 10.6, 1, 1], ['candles', 5.4, 3.5, 0, .8], ['chest', 1.5, 4.4, 1.57, .9]],
};
// hangs on walls: [name, how high, how often, size]
const WALL = { crypt: [['cobweb', 1.45, .3, .9], ['vines', 1.55, .16, 1]], dungeon: [['chains', .05, .12, 1], ['cobweb', 1.2, .16, .8]], cave: [['vines', 1.7, .2, 1]], hall: [['cobweb', 1.45, .08, .8]] };

export function places(L, R, noise) {
  const { w, d } = L.board, k = Q().grass, plan = L.data.plan, wall = (x, y) => plan[y]?.[x] === '#', wet = (x, y) => L.look(L.wet, x, y), flip = L.data.flipped;
  if (!L.data.bare) for (const [n, x, y, r, s, o] of AROUND[L.theme] || []) { const X = flip ? w - x : x; if (wet(X, y) > .3 && !/boat|planks|shard/.test(n)) continue; L.made([n, X, y, flip ? -r : r, s, 0, o]); }
  for (const [n, h, often, s] of WALL[L.theme] || []) for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) if (wall(x, y)) for (const [a, b, r] of [[0, 1, 0], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]]) { if (wall(x + a, y + b) || !plan[y + b]?.[x + a] || R() > often) continue; L.made([n, x + .5 + a * .54, y + .5 + b * .54, r, s, null, null, h]); }
  if (L.theme === 'snow') for (const t of L.data.things) if (/rock|log/.test(t[0])) for (let i = 0; i < 5; i++) { const a = R() * 6.3, p = L.pos(t[1] + Math.cos(a) * .4, t[2] + Math.sin(a) * .4); L.card('snowgrass', p[0], p[1] + .12, p[2], .28, 0, 1, 0); }
  void noise; void k; void THREE;
}
