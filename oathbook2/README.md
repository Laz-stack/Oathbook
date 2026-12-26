# Oathbook 2

The rebuild of Oathbook with the 2024 rules and real 3D. Its own app, its own page, its own saves. Version 70 (the rest of this repo) stays as it is.

- Plan, decisions and what is done: `PLAN.md`
- Art test page (private): https://claude.ai/artifact/JfBqq3iJ1Ee6Mn8ySphyKc

| Path | What it is |
|---|---|
| `blender/` | Python scripts that build every 3D model in Blender. `sculpt.py` is the toolkit, `build.sh` builds all |
| `models/` | The finished models (`.glb`) and the forest map (`forest.json`) |
| `src/rules.js` | Dice and rules. No graphics, tested on its own |
| `src/world.js` | Light, sky, free camera, and the photo look (blur, glow, colours) |
| `src/land.js`, `textures.js` | The forest: ground, water, trees, grass, lamps, and the pixel patterns on them |
| `src/sprites.js` | Draws the 3D figures live as fine pixel art |
| `src/figures.js`, `effects.js`, `sound.js` | Figures and movements, spell effects, sound and music |
| `src/main.js` | Starts everything; taps, buttons, turns |
| `page/` | `index.html` and `style.css` |
| `vendor/three/` | three.js 0.187.0 (MIT licence), unchanged |
| `tests/` | Rules tests, play tests with real taps, pictures |

## Build and test

```
bash build.sh                          # makes dist/, the folder that goes live
node tests/rules.test.mjs              # the rules
node tests/play.test.mjs 412x915       # plays the page; run for all six sizes
node tests/shot.mjs /tmp 412x915 start,do:fireball,w:1,do:cast,w:2,shot:boom
```

Models only need a rebuild after a change in `blender/`: `BPY=<python with bpy, numpy, scikit-image> GT=<gltf-transform> bash blender/build.sh`

## Good to know

- `mockups/pixel-look/` is the first test of the pixel look. The app does not use it. The unfinished smooth models in `blender/` (`sculpt.py`, `elf_wizard.py`) are paused and not used either.
- claude.ai's page viewer refused `.glb` files in our check (error 415), so `build.sh` packs each model as text in a `.glb.json` file.
- One square = 5 feet = 1 unit in 3D. Figures face the viewer (-Y in Blender, +Z in three.js).
- `rules.js` changes the state first and returns what happened; `main.js` then shows it.
