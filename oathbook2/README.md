# Oathbook 2

The rebuild of Oathbook with the 2024 rules and real 3D. Its own app, its own page, its own saves. Version 70 (the rest of this repo) stays as it is.

- Plan, decisions and what is done: `PLAN.md`
- How every figure and spell must look: `GROUND-RULES.md`
- Art test page (private): https://claude.ai/artifact/JfBqq3iJ1Ee6Mn8ySphyKc

| Path | What it is |
|---|---|
| `art/` | The figures, drawn as pixel art in code (`mira.px.js`, `goblin.px.js`, shared `kit.js`). `pack.sh` puts them into `models/cast.json` |
| `blender/` | Python scripts that build the 3D pieces of the forest in Blender (and the older 3D figures). `build.sh` builds all |
| `models/` | The figures (`cast.json`), the 3D pieces (`.glb`) and the forest map (`forest.json`) |
| `src/rules.js` | The board: squares, heights, straight lines |
| `src/fight/` | The fight engine, no graphics: `core.js` (turns, hits, damage, conditions, cover, light), `acts.js` (what heroes can do), `spells.js` (what spells do), `foes.js` (what monsters do), `ai.js` (how computer-played creatures think), `board.js` (the map for the rules) |
| `src/battle.js` | The battle screen: shows what the engine says, asks the player, draws marks and buttons |
| `src/spellfx.js`, `glyphs.js` | The look of every spell, and the small pixel shapes used in it |
| `src/practice.js`, `gallery.js` | The practice fight, and the spell gallery |
| `src/models.js`, `src/model_types.js` | "Model gallery" on the home screen: every figure, place and object by type. A tap shows one large with its movements, and from there in a battle. `src/art/shots/` holds the pictures of places and objects (`art/shots.mjs`, then `art/shots.py`; run them again when a place changes), `big/small.webp` the small pictures of the big monsters (`build.sh` makes it) |
| `src/samples.js`, `src/art/samples/` | "New figures in a battle" in the model gallery: new drawings in a battle of their own, nothing is saved. The rest of the game keeps the old pictures. Made by `python3 art/octo/types/pack.py` |
| `src/newspells.js`, `src/rich/pix.js`, `pixfx.js`, `pixshow.js` | "New spell effects" in the model gallery: one spell for every type of magic, made of pixels while it plays. `pix.js` paints and moves the particles, `pixfx.js` holds the 13 spells, `pixshow.js` puts them into the 3D battle. The other spells keep their old effects. Pictures of moments without the game: `node art/octo/types/spells.mjs folder`, then `python3 art/octo/types/spells.py folder` |
| `src/story/` | The story. `tale.js`: everything that is true (people, quests, time, treasure, shops, rests) and the checks on what the Dungeon Master proposes; no screen, no AI. `dm.js`: what the AI is told and how its answer is read. `play.js`: the screens |
| `src/data/magic.js` | Magic items: what they do, prices, treasure |
| `src/weather.js` | Light of the hour, rain, storm, fog, snow, wind |
| `src/maps.js`, `props.js`, `assets.js` | 37 places of 17 kinds (`maps_b.js`, `props_b.js`: the newer ones), the things standing in them, loading |
| `src/looks.js` | Which picture belongs to which creature |
| `art/octo/big/`, `src/art/big*.js` | The 209 big monsters: drawn beforehand and packed as pictures in `big/` (not in git). After a fresh copy run `node art/octo/big/pack.mjs all` once (about 5 minutes), then build. Test: `node tests/big.test.mjs`. |
| `art/octo/`, `src/art/octo*.js` | The small figures in the look of Octopath: about 46 pixels high, big head, always from the side, every pose one whole picture. The pieces (heads, chests, arms for every pose, weapons, animals, giants, dragons) are drawn with the pxl tool in `art/octo/*.px.js`; `bash art/octo/pack.sh` packs them into `octo_data.js`. `octo_moves.js`: all poses. `octo.js`: colours, puts pieces together, dark outline. `octo_hero.js`: heroes and people. `octo_beast.js`: animals, slimes, giants, dragons, `octo_fiends.js`, `octo_wild.js`, `octo_folk.js`, `octo_things.js`, `octo_strange.js`: the other monsters; each file brings in the one before, so only the last one is named elsewhere |
| `src/art/people.js` | Enemies with a human shape, made from hero parts |
| `src/art/forge.js`, `bodies.js`, `beasts.js`, `beasts2.js`, `beasts3.js` | The creatures that are not redrawn yet: a small 3D sculptor that paints pixel pictures, the body plans, and the bestiary |
| `src/world.js` | Light, sky, free camera |
| `src/soft.js` | The photo look: soft near and far (at half size), glow, colours |
| `src/pace.js` | Keeps it smooth: about 60 pictures a second, six steps of sharpness, remembers what this device can do (`pace` in the settings) |
| `src/fps.js` | The small counter of pictures per second |
| `src/air.js` | The air: dark corners, mist, sunbeams that follow the real shadows, glow around lamps, fire and spells |
| `src/land.js`, `textures.js` | The forest: ground, water, trees, grass, lamps, and the pixel patterns on them |
| `src/sprites.js` | Stands the drawn figures in the 3D world: front or back, shadow, glow, breaking up |
| `src/figures.js`, `effects.js`, `sound.js` | Figures and movements, spell effects, sound and music |
| `src/rich/` | The rich look of every fight and story picture: `battle.js` (camera, slow motion, blows), `show.js` (hits and spells), `figure.js`, `poses.js`, `sheets.js` (137 poses for each figure from two sides, kept in the browser), `nature.js` (animals, leaves, smoke), `wind.js`, `water.js`, `scenery.js`, `places.js` (extra things around each place), `kin.js` and `spells.js` (the show of every spell), `bits.js` (particles), `sounds.js`, `rich.js` (picture quality) |
| `src/rich/moments.js` | Boss entrance and fury at half health, how each kind of monster ends, things that burst, wounded and frightened bodies, motes on magic weapons |
| `src/rich/lava.js`, `water.js`, `wind.js`, `scenery.js` | Lava, water, wind, and what is seen around the board |
| `src/shows.js` | Level up, treasure, and the bars that sweep from story to fight |
| `src/app.js`, `ui.js`, `page/app.css` | Home screen, list of heroes, settings; small helpers for all screens |
| `src/hero.js` | The hero brain: which choices there are (`needs`), and every number (`sheet`). No graphics |
| `src/data/` | Facts in our own words: species, backgrounds, feats, gear, classes, spells |
| `src/creator.js`, `sheet.js` | Making a hero step by step (also leveling up), and the hero sheet |
| `src/art/` | Heroes drawn from parts, live in the browser: `kit.js` (drawing), `hero.js` (body, hair, clothes, poses), `weapons.js` |
| `src/dice3d.js`, `rng.js` | The dice film, and the random numbers behind it. The number is always rolled first |
| `src/save.js` | Saving: private claude.ai storage plus a copy in the browser; backup files |
| `src/main.js` | The stage: opens a map and a fight, camera, taps, fight menu |
| `page/` | `index.html` and `style.css` |
| `vendor/three/` | three.js 0.187.0 (MIT licence), unchanged |
| `tests/` | Rules tests, play tests with real taps, pictures |

## Build and test

```
bash build.sh                          # makes dist/, the folder that goes live
node tests/fight.test.mjs              # 384 whole fights without graphics
node tests/data.test.mjs               # facts and hero maths, two dice seeds
node tests/hero.test.mjs 412x915 pics 7  # makes a hero by tapping; size, folder for pictures, seed
node tests/foes.test.mjs                # every monster in real fights
node tests/powers.test.mjs              # every class power of levels 6 to 20
node tests/high.test.mjs 412x915 Wizard,Fighter 7  # heroes grow to level 20 by tapping
node tests/magic.test.mjs 7            # every magic item
node tests/story.test.mjs 7            # story rules with good, odd and broken answers
node tests/tale.test.mjs 412x915 7     # plays a story by tapping, with a stand-in Dungeon Master; all six sizes
node tests/figures.test.mjs             # paints every monster in the browser
node tests/look.test.mjs               # every monster has a figure, in every pose (0/3, 1/3, 2/3: only a third)
node tests/spells.test.mjs 0 50         # casts spells 0 to 50 of the 393 and checks their show
node tests/play.test.mjs 412x915 7     # plays a whole fight by tapping; run for all six sizes, seeds 7 and 12
node tests/samples.test.mjs 412x915 7      # the section New figures
node tests/models.test.mjs 412x915 7       # the model gallery
node tests/pixspells.test.mjs 412x915 7    # the new spell effects
node tests/pace.test.mjs 412x915         # slow devices get a lighter picture; the fps counter
node tests/rich.test.mjs 412x915 7       # the rich look: picture quality, camera, story pictures in every place
```

Models only need a rebuild after a change in `blender/`: `BPY=<python with bpy, numpy, scikit-image> GT=<gltf-transform> bash blender/build.sh`

After a change in `art/`: `bash art/pack.sh` (needs the pxl tool, https://github.com/uilianks/pxl, in `~/.claude/skills/pxl-pixel-art`, or set `PXL=` to its `bin/pxl.js`).

## Good to know

- One figure = one sheet with 137 poses (`PARTS` in `src/rich/poses.js`) from the front and from behind; equal poses share a picture. A figure that looks left is mirrored. Timing is in `MOVES` in `src/rich/figure.js`.
- All colours and strengths of the light for day and night are in the `LOOK` table in `world.js`. The sun is warm, shadows and mist are cool; keep that contrast.
- `world.mood()` darkens the world and lights the ground for a spell; `world.punch()` is the short freeze and shake of a hit; `fx.impact()` is the star, ring and sparks.
- The bridge, the lake and the far firs are only scenery outside the board. Trees in the first row in front of the bridge are drawn as low bushes; for the rules they still block their square.

- `mockups/pixel-look/` is the first test of the pixel look. The app does not use it. The unfinished smooth models in `blender/` (`sculpt.py`, `elf_wizard.py`) and the 3D figures `elf_wizard.glb` and `goblin.glb` are not used by the app either (the mock-up still uses the two figures).
- claude.ai's page viewer refused `.glb` files in our check (error 415), so `build.sh` packs each model as text in a `.glb.json` file.
- One square = 5 feet = 1 unit in 3D. Figures face the viewer (-Y in Blender, +Z in three.js).
- The engine changes the state first, then tells the battle screen what happened (`on_...` in `battle.js`), which shows it.
- The Dungeon Master (the `sample` ability of claude.ai) writes the story text, then `@@@`, then one JSON block with wishes. `apply` in `tale.js` checks each wish; anything unknown is dropped. `T.news` holds what the app must tell the DM on the next page; `T.wait` is a roll, harm or fight that waits for the player.
- Simplified on purpose: flying creatures fly over obstacles but stay close enough to be reached; Wild Magic uses a short table of our own; Ready means "strike the first enemy that comes near"; story-only spells and monster traits (the `story` lists) are left to the Dungeon Master.

## What is simplified

Class powers of level 6 to 20 are in `src/fight/powers.js`, big spells in `src/data/spells_b.js` and `src/fight/high.js`. The list `NOTE` at the end of `src/data/classes.js` puts these remarks on the cards in the app:

- Not yet: Spell Thief (taking a spell from an enemy); Psionic Sorcery as a direct cast (turn points into a slot first).
- Narrative (told by the Dungeon Master): Illusory Reality, the disguises of Infiltration Expertise.
- Simplified: Aspect of the Wilds is chosen once; Cosmic Omen's Woe lowers hits, not saves; Improved Duplicity does not heal at its end; the Beast Master's companion chooses its own moves; Wild Magic has ten surges of our own.
- Not on a card: most powers that come back once per rest cannot be brought back early by paying a spell slot; Revivify outside a fight has no one-minute limit.
- Nobody can be pushed into lava or over the edge of a sky island or ship: those squares count as walls
- Barrels, crates, tables, carts, hay and the like burst when a blast of fire, force, thunder, lightning, acid or heavy blows covers their square; the square is free afterwards. They have no hit points of their own and cannot be attacked one by one

## Credits

This work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode. Facts were shortened and reworded. three.js is MIT licensed. All figures, places, sounds and effects are our own.
