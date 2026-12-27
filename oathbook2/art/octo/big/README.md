# Big monsters, the detailed way (not in the game yet)

- `sculpt.js`: the drawing tool. Bodies are built from tubes, balls, spikes and blades with depth, then lit, shaded in a few colours and outlined.
- `poses.js`: the 41 moments every big monster has, and which moment the game shows when.
- `hydra.js`, `giant.js`, `tarr.js`: one file per body.
- `node strip.mjs hydra out.png 1.5 4 "i0 a3 y4"` shows some moments; `all` instead of the names shows every one and warns when something touches the edge.
