# Big monsters, the detailed way

Every Large, Huge and Gargantuan monster (208). Drawn beforehand, packed as pictures, loaded by the game only when the monster takes part (`src/art/big.js`).

- `sculpt.js`: the drawing tool. Bodies are built from tubes, balls, spikes, blades and webs with depth, then lit, shaded in a few colours and outlined. `parts.js`, `stuff.js`, `beasthead.js`, `lower.js`: legs, wings, heads, skins, clothes, weapons.
- `poses.js`: the 41 moments every big monster has, and which moment the game shows when.
- Bodies: `dragons.js`, `hydra.js`, `giant.js`, `tarr.js`; `brute.js` (two legs: `giants.js`, `fiends.js`, `folk.js`, `made.js`); `four.js` (four legs: `beasts.js`, `mixed.js`, `striders.js`); `wild.js` (all others: `serpents.js`, `crawlers.js`, `odd.js`).
- `strange.js`: ghost, gray ooze and swarm of rats, also only in "New figures" so far.
- `medium.js`: Bram, bandit, goblin, wolf, baby red dragon and animated armor in the same look, so far only in the section "New figures" (`SMALL=1 node look.mjs ...` shows them, `python3 ../types/pack.py` packs them).
- `all.js`: every monster by name, and where its face is for the small portrait.

Commands (in this folder):

- `node look.mjs out.png 2 4 "Kraken@i0 a4 y4|Beholder"` shows monsters in some moments (`@all` = every moment).
- `node edges.mjs "Kraken|Beholder"` draws every moment and only reports what is wrong.
- `node pack.mjs all` (or `"Kraken|Beholder"`) makes the pictures in `oathbook2/big/` and the list `src/art/big_list.js`. The pictures are not in git (about 30 MB): run this once after a fresh copy, it takes about 5 minutes. Then `node tests/big.test.mjs` checks them.
