# Oathbook 2

The rebuild of Oathbook with the 2024 rules and real 3D. Its own app, its own page, its own saves. Version 70 (the rest of this repo) stays as it is.

- Plan, decisions and what is done: `PLAN.md`
- Art test page (private): https://claude.ai/artifact/JfBqq3iJ1Ee6Mn8ySphyKc

| Path | What it is |
|---|---|
| `art/` | The figures, drawn as pixel art in code (`mira.px.js`, `goblin.px.js`, shared `kit.js`). `pack.sh` puts them into `models/cast.json` |
| `blender/` | Python scripts that build the 3D pieces of the forest in Blender (and the older 3D figures). `build.sh` builds all |
| `models/` | The figures (`cast.json`), the 3D pieces (`.glb`) and the forest map (`forest.json`) |
| `src/rules.js` | Dice and rules. No graphics, tested on its own |
| `src/world.js` | Light, sky, free camera, and the photo look (blur, glow, colours) |
| `src/air.js` | The air: dark corners, mist, sunbeams that follow the real shadows, glow around lamps, fire and spells |
| `src/land.js`, `textures.js` | The forest: ground, water, trees, grass, lamps, and the pixel patterns on them |
| `src/sprites.js` | Stands the drawn figures in the 3D world: front, side or back, shadow, glow, breaking up |
| `src/figures.js`, `effects.js`, `sound.js` | Figures and movements, spell effects, sound and music |
| `src/app.js`, `ui.js`, `page/app.css` | Home screen, list of heroes, settings; small helpers for all screens |
| `src/hero.js` | The hero brain: which choices there are (`needs`), and every number (`sheet`). No graphics |
| `src/data/` | Facts in our own words: species, backgrounds, feats, gear, classes, spells |
| `src/creator.js`, `sheet.js` | Making a hero step by step (also leveling up), and the hero sheet |
| `src/art/` | Heroes drawn from parts, live in the browser: `kit.js` (drawing), `hero.js` (body, hair, clothes, poses), `weapons.js` |
| `src/dice3d.js`, `rng.js` | The dice film, and the random numbers behind it. The number is always rolled first |
| `src/save.js` | Saving: private claude.ai storage plus a copy in the browser; backup files |
| `src/main.js` | The practice fight; taps, buttons, turns |
| `page/` | `index.html` and `style.css` |
| `vendor/three/` | three.js 0.187.0 (MIT licence), unchanged |
| `tests/` | Rules tests, play tests with real taps, pictures |

## Build and test

```
bash build.sh                          # makes dist/, the folder that goes live
node tests/rules.test.mjs              # the rules
node tests/data.test.mjs               # facts and hero maths, two dice seeds
node tests/hero.test.mjs 412x915 pics 7  # makes a hero by tapping; size, folder for pictures, seed
node tests/play.test.mjs 412x915       # plays the page; run for all six sizes
node tests/shot.mjs /tmp 412x915 start,do:fireball,w:1,do:cast,w:2,shot:boom
```

Models only need a rebuild after a change in `blender/`: `BPY=<python with bpy, numpy, scikit-image> GT=<gltf-transform> bash blender/build.sh`

After a change in `art/`: `bash art/pack.sh` (needs the pxl tool, https://github.com/uilianks/pxl, in `~/.claude/skills/pxl-pixel-art`, or set `PXL=` to its `bin/pxl.js`).

## Good to know

- One figure = one sheet of 20 x 3 pictures, 96 x 96 pixels each. Rows: front, side (facing right, mirrored for left), back. Columns: 0-3 standing, 4-9 walking, 10-12 casting, 13-15 striking, 16 hit, 17-19 falling. Timing is in `MOVES` in `figures.js`.
- All colours and strengths of the light for day and night are in the `LOOK` table in `world.js`. The sun is warm, shadows and mist are cool; keep that contrast.
- `world.mood()` darkens the world and lights the ground for a spell; `world.punch()` is the short freeze and shake of a hit; `fx.impact()` is the star, ring and sparks.
- The bridge, the lake and the far firs are only scenery outside the board. Trees in the first row in front of the bridge are drawn as low bushes; for the rules they still block their square.

- `mockups/pixel-look/` is the first test of the pixel look. The app does not use it. The unfinished smooth models in `blender/` (`sculpt.py`, `elf_wizard.py`) and the 3D figures `elf_wizard.glb` and `goblin.glb` are not used by the app either (the mock-up still uses the two figures).
- claude.ai's page viewer refused `.glb` files in our check (error 415), so `build.sh` packs each model as text in a `.glb.json` file.
- One square = 5 feet = 1 unit in 3D. Figures face the viewer (-Y in Blender, +Z in three.js).
- `rules.js` changes the state first and returns what happened; `main.js` then shows it.
