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
| `src/spellfx.js`, `glyphs.js` | The few spells that need a solid shape in the 3D world (walls, cages, domes, copies of a person), and small pixel shapes |
| `src/practice.js`, `gallery.js` | The practice fight, and the spell gallery |
| `src/models.js`, `src/model_types.js` | "Model gallery" on the home screen: every figure, place and object by type. A tap shows one large with its movements, and from there in a battle. `src/art/shots/` holds the pictures of places and objects (`art/shots.mjs`, then `art/shots.py`; run them again when a place changes), `big/small.webp` the small pictures of the monsters (`build.sh` makes it) |
| `src/rich/pix*.js`, `src/newspells.js` | The look of every spell, made of pixels while it plays. `pix.js` paints and moves the particles, `pixfx.js` holds the 13 agreed spells, `pixkinds.js` and `pixicons.js` the pieces all others are built from, `pixbook.js` which spell uses what, `pixcast.js` plays them, `pixzones.js` holds what stays on the ground, `pixshow.js` puts it into the 3D battle. Pictures without the game: `node art/octo/types/spells.mjs folder` and `spells.py` (the 13), `node art/octo/types/book.mjs folder "Fly,Web"` and `book.py` (all). "New spell effects" in the model gallery shows the 13 |
| `src/story/` | The story. `tale.js`: everything that is true (people, quests, time, treasure, shops, rests) and the checks on what the Dungeon Master proposes; no screen, no AI. `dm.js`: what the AI is told and how its answer is read. `play.js`: the screens |
| `src/data/magic.js` | Magic items: what they do, prices, treasure |
| `src/weather.js` | Light of the hour, rain, storm, fog, snow, wind |
| `src/maps.js`, `props.js`, `assets.js` | 37 places of 17 kinds (`maps_b.js`, `props_b.js`: the newer ones), the things standing in them, loading |
| `src/looks.js` | Which picture belongs to which creature |
| `art/octo/big/`, `src/art/big*.js` | All 499 monsters: drawn beforehand and packed as pictures in `big/` (in git since 28 December 2026). After redrawing one, run `node art/octo/big/pack.mjs "Name"`, build, and commit its picture too. Test: `node tests/big.test.mjs`. |
| `src/art/figure/`, `src/art/hero_sheet.js` | Heroes and people, drawn by the app itself while it runs: `person.js` (the body), `heads.js` (faces, hair, helmets), `wear.js` (clothes, armour), `arms.js` (weapons), `suits.js` (the 12 armors, one look each, for every class), `dragonkin.js` (the 10 dragonborn: scales, horns, head and tail follow the ancestor), `stands.js` (how everybody stands: no two people share a pose, `tests/data.test.mjs` checks it), `moments.js` (every movement), `sculpt.js` (the drawing tool). `worker.js` does it beside the game so nothing stops. `hero_sheet.js` keeps the pictures. Test: `node tests/look.test.mjs`. `art/octo/*.px.js`, `old/`, `samples/`, `heroes/` are earlier drawings, no longer used |
| `src/art/people.js` | People the heroes meet, described like heroes |
| `src/world.js` | Light, sky, free camera |
| `src/home.js`, `settings.js`, `still.js`, `setup.js` | Home screen with the living place behind it, settings, still pictures for slow devices, setting up a new story |
| `src/story/lang.js` | The language of the story: English or Indonesian, only for what the Dungeon Master writes and what is written to them |
| `src/story/askdm.js` | "Ask the Dungeon Master" as the player, not as a hero: the story waits, and secrets are not sent along |
| `src/story/casting.js` | Finds a spell in what the player typed; `play.js` then checks that the hero knows it and takes the slot |
| `src/story/voice.js` | Finds who speaks on a page of the story: the name stands in front of the speech, everything else is grey |
| `src/typing.js` | Moves the page above the keyboard of a phone while one types. It uses the size the browser tells, or a guess when the keyboard covers the page silently (full screen, claude.ai) |
| `src/online.js`, `src/story/router.js`, `dmcard.js` | Only on the website: backup reminder and "Add to Home Screen"; the Dungeon Master over OpenRouter with the player's own key (kept on the device, never in a backup file) |
| `src/story/guide*.js`, `helper.js`, `epilogue.js`, `party.js`, `pouch.js` | The player's own story guide, AI help for heroes, the ending, friendship and orders, the shared pouch |
| `src/fight/talk.js`, `src/story/mind.js`, `src/saytry.js` | Talking in fights: the rules (what a deed may do, losing heart, fleeing, giving up), the questions to the Dungeon Master, and the screens |
| `src/help.js` | "?" buttons and the How to play pages |
| `src/soundfiles.js`, `page/sound/`, `art/sound/` | The recorded sounds and songs: playing them, the packed files, and how they are made |
| `src/soft.js` | The photo look: soft near and far (at half size), glow, colours |
| `src/pace.js` | Keeps it smooth: at most 30, 60 or 120 pictures a second (Settings, FPS limit; 60 from the start), six steps of sharpness, remembers what this device can do (`pace` in the settings) |
| `src/fps.js` | The small counter of pictures per second, and the saved limit |
| `src/rich/bounce.js` | Light that bounces: a rough block model of the place, light worked out once per map and time of day, and the live glow of spells on top. Needs float textures; without them the older, flat light is used |
| `src/air.js` | The air: dark corners, mist, sunbeams that follow the real shadows, glow around lamps, fire and spells |
| `src/land.js`, `textures.js` | The forest: ground, water, trees, grass, lamps, and the pixel patterns on them |
| `src/sprites.js` | Stands the drawn figures in the 3D world: front or back, shadow, glow, breaking up |
| `src/figures.js`, `effects.js`, `sound.js` | Figures and movements, spell effects, and the sounds the app makes by itself (places, weather, and everything when the recordings are missing) |
| `src/rich/` | The rich look of every fight and story picture: `battle.js` (camera, slow motion, blows), `show.js` (hits and spells), `figure.js`, `poses.js`, `sheets.js` (137 poses for each figure from two sides, kept in the browser), `nature.js` (animals, leaves, smoke), `wind.js`, `water.js`, `scenery.js`, `places.js` (extra things around each place), `kin.js` and `spells.js` (the show of every spell), `bits.js` (particles), `sounds.js`, `rich.js` (picture quality) |
| `src/rich/moments.js` | Boss entrance and fury at half health, how each kind of monster ends, things that burst, wounded and frightened bodies, motes on magic weapons |
| `src/rich/lava.js`, `water.js`, `wind.js`, `scenery.js` | Lava, water, wind, and what is seen around the board |
| `src/shows.js` | Level up, treasure, and the bars that sweep from story to fight |
| `src/app.js`, `ui.js`, `page/app.css` | Home screen, list of heroes, settings; small helpers for all screens |
| `src/hero.js` | The hero brain: which choices there are (`needs`), and every number (`sheet`). No graphics |
| `src/data/` | Facts in our own words: species, backgrounds, feats, gear, classes, spells |
| `src/creator.js`, `sheet.js` | Making a hero step by step (also leveling up), and the hero sheet |
| `src/art/hero.js`, `kit.js`, `weapons.js` | What a hero wears and which colours, from class, species, look and gear |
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
node tests/figures.test.mjs             # shows every monster in the browser
node tests/big.test.mjs                 # every monster has its pictures, none cut off, no two alike
node tests/look.test.mjs               # heroes and people: every class, species, look and weapon (0/3, 1/3, 2/3: only a third)
node tests/spells.test.mjs 0 50         # casts spells 0 to 50 of the 393 and checks their show
node tests/play.test.mjs 412x915 7     # plays a whole fight by tapping; run for all six sizes, seeds 7 and 12
node tests/models.test.mjs 412x915 7       # the model gallery
node tests/pixspells.test.mjs 412x915 7    # the 13 spells in the model gallery
node tests/looks.test.mjs              # the pixel show of all 393 spells without the game: plays, shows something, no two alike
node tests/pace.test.mjs 412x915         # slow devices get a lighter picture; the fps counter
node tests/rich.test.mjs 412x915 7       # the rich look: picture quality, camera, story pictures in every place
node tests/router.test.mjs             # the Dungeon Master on the website, against a stand-in OpenRouter (costs nothing)
node tests/claude.test.mjs             # the choice between the Claude models on claude.ai, against a stand-in Claude (costs nothing)
node tests/own.test.mjs 412x915 7      # own story guide, AI help for heroes, epilogue
node tests/talk.test.mjs               # the rules of talking in fights, many fights without graphics
node tests/adventure.test.mjs 412x915 7  # a whole short adventure, from making the hero to the epilogue (3 to 4 minutes)
node tests/cast.test.mjs 412x915        # typed spells: known, paid, as a ritual, or only talk
node tests/voice.test.mjs               # who speaks, in all the ways a Dungeon Master may write it
node tests/tongue.test.mjs 412x915      # the story in Indonesian: setting, typed spells, who speaks
node tests/askdm.test.mjs 412x915       # asking as the player: no secrets sent, the story stands still
node tests/typing.test.mjs 412x915      # every box you type in stays above a phone keyboard
node tests/review.test.mjs 412x915 7   # shop questions and undo, words under round buttons, button sizes, straight pages, outlines of hidden enemies
node tests/names.test.mjs 412x915       # names over people in a story stay off the title
node tests/say.test.mjs 412x915 7      # say or try, orders, faces and peace by tapping (slow, some minutes; TELL=1 shows where it is)
node tests/help.test.mjs 412x915 7     # How to play, one hero or one story as a file
node tests/sound.test.mjs              # every sound and song can be read and is used
```

Models only need a rebuild after a change in `blender/`: `BPY=<python with bpy, numpy, scikit-image> GT=<gltf-transform> bash blender/build.sh`

After a change in `art/`: `bash art/pack.sh` (needs the pxl tool, https://github.com/uilianks/pxl, in `~/.claude/skills/pxl-pixel-art`, or set `PXL=` to its `bin/pxl.js`).

After a change in `art/sound/` (needs chirp, https://github.com/uilianks/chirp): `node <chirp>/bin/chirp.js build game.cx.js --only <names> --out <folder>`, the same for `music.cx.js` and for `dice_roll,battle_song,calm_song` of `samples.cx.js`, then `python3 art/sound/pack.py <folder>`.

## Good to know

- One figure = one sheet with 137 poses (`PARTS` in `src/rich/poses.js`), always from the side; equal poses share a picture. A figure that looks left is mirrored. Timing is in `MOVES` in `src/rich/figure.js`.
- All colours and strengths of the light for day and night are in the `LOOK` table in `world.js`. The sun is warm, shadows and mist are cool; keep that contrast.
- `Bounce.look()` in `bounce.js` changes the `LOOK` numbers for the bouncing light: one set each for outdoors, rooms and rock caves, with lava and swamp of their own. A spell lights the place through `world.flash`, with the place and strength of its burning dots (`Stage.shine()`).
- `world.mood()` darkens the world and lights the ground for a spell; `world.punch()` is the short freeze and shake of a hit; `fx.impact()` is the star, ring and sparks.
- The bridge, the lake and the far firs are only scenery outside the board. Trees in the first row in front of the bridge are drawn as low bushes; for the rules they still block their square.

- `mockups/pixel-look/` is the first test of the pixel look. The app does not use it. The unfinished smooth models in `blender/` (`sculpt.py`, `elf_wizard.py`) and the 3D figures `elf_wizard.glb` and `goblin.glb` are not used by the app either (the mock-up still uses the two figures).
- claude.ai's page viewer refused `.glb` files in our check (error 415), so `build.sh` packs each model as text in a `.glb.json` file.
- The page holds 512 files at most, so `build.sh` puts the pictures of the small monsters together, five in one `big/pack_*.json` (`art/octo/big/bundle.mjs`). It stops when the build has more than 500 files.
- One square = 5 feet = 1 unit in 3D. Figures face the viewer (-Y in Blender, +Z in three.js).
- The engine changes the state first, then tells the battle screen what happened (`on_...` in `battle.js`), which shows it.
- The Dungeon Master (the `sample` ability of claude.ai) writes the story text, then `@@@`, then one JSON block with wishes. `apply` in `tale.js` checks each wish; anything unknown is dropped. `T.news` holds what the app must tell the DM on the next page; `T.wait` is a roll, harm or fight that waits for the player.
- Simplified on purpose: flying creatures fly over obstacles but stay close enough to be reached; Wild Magic uses a short table of our own; Ready means "strike the first enemy that comes near"; story-only spells and monster traits (the `story` lists) are left to the Dungeon Master.

## What is simplified

Class powers of level 6 to 20 are in `src/fight/powers.js`, big spells in `src/data/spells_b.js` and `src/fight/high.js`. The list `NOTE` at the end of `src/data/classes.js` puts these remarks on the cards in the app:

- Narrative (told by the Dungeon Master): Illusory Reality, the disguises of Infiltration Expertise.
- Simplified: a spell taken with Spell Thief stays until the next long rest; Aspect of the Wilds is chosen once; Cosmic Omen's Woe lowers hits, not saves; Improved Duplicity does not heal at its end; the Beast Master's companion chooses its own moves; Wild Magic has ten surges of our own.
- Not on a card: most powers that come back once per rest cannot be brought back early by paying a spell slot; Revivify outside a fight has no one-minute limit.
- Nobody can be pushed into lava or over the edge of a sky island or ship: those squares count as walls
- Barrels, crates, tables, carts, hay and the like burst when a blast of fire, force, thunder, lightning, acid or heavy blows covers their square; the square is free afterwards. They have no hit points of their own and cannot be attacked one by one

## Credits

This work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode. Facts were shortened and reworded. three.js is MIT licensed. All figures, places, sounds and effects are our own.
