# The monsters

All 499 monsters. Drawn beforehand, packed as pictures, loaded by the game only when the monster takes part (`src/art/big.js`).

- `sculpt.js`: the drawing tool. Bodies are built from tubes, balls, spikes, blades and webs with depth, then lit, shaded in a few colours and outlined. `parts.js`, `stuff.js`, `beasthead.js`, `lower.js`: legs, wings, heads, skins, clothes, weapons.
- `poses.js`: the 41 moments every big monster has, and which moment the game shows when.
- Bodies: `dragons.js`, `hydra.js`, `giant.js`, `tarr.js`; `brute.js` (two legs: `giants.js`, `fiends.js`, `folk.js`, `made.js`); `four.js` (four legs: `beasts.js`, `mixed.js`, `striders.js`); `wild.js` (all others: `serpents.js`, `crawlers.js`, `odd.js`).
- Medium and smaller: `folk` people, casters and human-shaped creatures (`small_folk.js`, drawn with `src/art/figure/person.js`), `small_beasts.js` (animals, birds, swarms; four-legged bodies seen a little from the front in `quarter.js`, spiders and beetles in `bugs.js`), `small_odd.js` (small dragons with a stance for every colour, floating, crawling, empty and melting things), `strange.js` (ghosts, slimes, swarms), `medium.js` and `pup.js` (the agreed examples: bandit, goblin, wolf, baby red dragon, armor).
- `all.js`: every monster by name (`LITTLE` says who is drawn at one pixel to a pixel: 0 moves like a monster, 1 like a person, 2 like a person who casts), and where its face is for the small portrait.

Commands (in this folder):

- `node look.mjs out.png 2 4 "Kraken@i0 a4 y4|Beholder"` shows monsters in some moments (`@all` = every moment).
- `node edges.mjs "Kraken|Beholder"` draws every moment and only reports what is wrong.
- `node pack.mjs all` (or `"Kraken|Beholder"`) makes the pictures in `oathbook2/big/` and the list `src/art/big_list.js`. The pictures are in git (about 50 MB): pack only the ones you redrew, and commit them only when they are finished, because every new version makes the project bigger. Then `node tests/big.test.mjs` checks them.
