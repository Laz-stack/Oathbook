# Oathbook

A D&D 5E character creator and AI Dungeon Master for one player and up to three AI or player-controlled teammates. The whole app is one HTML page, published as a private Claude artifact. This repo holds Version 70.

- Live app: https://claude.ai/artifact/8KPHxCLs72SVxHLCNR9G7V
- Known limits, "Not yet" list and roadmap: `TODO.md`

## Two apps in this repo

- **Version 70**: everything outside `oathbook2/`. It is finished and stays as it is. The rules below are written for it.
- **Oathbook 2**: the rebuild with the 2024 rules and real 3D, in `oathbook2/`. Read `oathbook2/PLAN.md` (what the owner decided) and `oathbook2/README.md` (how it works) first.

For Oathbook 2 these rules differ:

- 2024 rules instead of SRD 5.1. Still paraphrase, never quote. Never commit the rulebooks or text from them.
- It has its own page and its own saves. Never publish it over Version 70's page. Old Version 70 heroes do not need to open in it.
- It is made of several files with real modules and three.js. Its own build and tests are in `oathbook2/README.md`.

Everything else (how to work with the owner, dice, fair Dungeon Master, screen sizes, 44 px buttons, never commit) holds for both.

## About the owner and how to work

- The owner is a beginner at app building. Explain simply, avoid jargon, reply in English, keep replies short, and say exactly what to tap or type next.
- Change only what is asked. Don't rewrite working parts.
- Build one stage at a time. Finish with a 2 to 3 line summary, suggest the next step, then wait for feedback.
- If something can't be done, say so plainly and offer the closest alternative. Never simplify a rule silently: mark it "Narrative" or "Not yet" and say why.
- Before publishing, say what changed and how to test it.

## Rules that must always hold

- SRD 5.1 (2014) content only. Paraphrase rules text; never quote it. (Hex and Witch Bolt are not in the SRD; the owner chose to keep them. See `TODO.md`.)
- The app rolls every die with the browser's random number generator. The AI never invents or changes a roll: it asks, the app rolls, the AI narrates.
- The app owns the game state (HP, spell slots, inventory, conditions, positions, quests, XP, treasure). It is sent to the Dungeon Master every turn, and the app checks every change the DM proposes.
- The Dungeon Master is fair, respects the player's choices, offers options and never railroads.
- Everything new must be saved, come back after closing and reopening (also in the middle of a fight), and be told to the DM.
- Old characters and campaigns must keep opening.
- New screens use the calm design, tap targets of at least 44 px, and work at 360x800, 412x915, 915x412, 800x1280, 1280x800 and 1920x1080.

## How the code is organised

Plain HTML, CSS and JavaScript. No framework, no server.

| Path | What it is |
|---|---|
| `src/head.html`, `src/body.html` | Start of the page and the empty page frame |
| `src/css/` | Styles, joined in name order |
| `src/js/` | The code, joined in the order in `src/ORDER.txt` |
| `assets/home-scene.jpg` | Home screen picture (published next to the page) |
| `build.sh` | Joins everything into `oathbook.html` |
| `oathbook.html` | The built page. Never edit it by hand |
| `tests/` | Tests, the fight comparison and its saved baseline |

All files share one global space, and **order matters**. Later files extend earlier ones by wrapping a function:

```js
const before=cbFinish;
cbFinish=function(c,why){ /* extra step */ return before.apply(this,arguments) };
```

To find what a function really does, search all of `src/js/` for `name=function`, not just its first definition. A new feature normally gets its own new file, added to `src/ORDER.txt` just before `e_events.js`, which must stay last.

| Files | Contents |
|---|---|
| `b1`, `b2`, `b3` | SRD races, classes, spells, backgrounds, looks |
| `c_logic` | Character maths: modifiers, HP, AC, saves, slots |
| `d1`, `d2`, `g_ui`, `h1`, `h2`, `f_ai` | Creator, sheet, randomizer, AI story helper |
| `i_library` | Saved characters: save, open, delete, import, export |
| `j1_dm`, `j2_dm` | The AI Dungeon Master: rolls, state, checks, prompt, turns, saving |
| `k1` to `k5` | Monsters, combat engine, combat prompt, battle map, status effects |
| `l`, `m`, `n`, `p`, `q`, `r`, `s`, `t`, `u` | Look and screens: navigation, popups, home, play, calm design, combat screen |
| `o_*` | Portraits and monster tokens |
| `v_battle`, `w_story` | Battle log; custom story and Story Bible |
| `x_party`, `y_*`, `z_pc*` | Party: setup, party fights, Auto heroes, loot, teammate talk |
| `z_lv*` | Levels and the Level Up screen |
| `z_f2*` to `z_f14zn` | Class features and spells, levels 1 to 5 |
| `z_f15enc` to `z_f18big` | Encounters, enemy actions, enemy spells, Large creatures |
| `z_f19desc` | Spell descriptions |
| `z_f20bak`, `z_f21mem`, `z_f22arc` | Backup and restore, long-story memory, campaigns with an ending |
| `z_f23boss` | Tougher monsters and boss fights |
| `z_f24grap`, `z_f25help`, `z_f26item` | Grapple, shove, Ready; Help; magic items and treasure |

Useful names: `DM.cur` is the open campaign, `.state` the active hero's state, `.combat` the fight. `cbUi` handles fight buttons, `dmApply` checks the DM's changes, `dmPrompt` and `dmCombatPrompt` build what the AI is told, `HELP` holds the "?" texts.

## Build

```
bash build.sh
```

It prints `built`. Commit `oathbook.html` together with the source change.

## Test

First time only: `npm install`, then `npx playwright install chromium` if Chromium is missing.

```
bash tests/run-all.sh quick     # short check while working
bash tests/run-all.sh f26 f27   # only tests whose name contains these words
bash tests/run-all.sh           # everything (about 15 to 40 minutes)
bash tests/fightcmp.sh          # the fight comparison
```

- Each line says PASS or FAIL. Details are in `tests/results/<name>.txt`.
- The tests use a stand-in AI and saved dice. They do not check how the real Dungeon Master writes.
- The **fight comparison** plays the same level 1 fights with the same dice in `tests/baseline/oathbook.html` (Version 70) and in your build. It must say `NO DIFFERENCES`. If a round changes fights on purpose, explain the difference to the owner, then run `bash tests/fightcmp.sh --save`.
- If a test fails once and then passes, run it several times from `tests/build`: `bash ../loop.sh 10 node ../f15test.mjs 7`. Find the cause; don't just rerun.
- At the end of a round, run everything and the fight comparison. Add tests for what you built, with two dice seeds (7 and 12).

## Publish

Publish only when the owner asks for a round to go live.

1. Build and run the full tests.
2. Update the **same** artifact, never a new one: https://claude.ai/artifact/8KPHxCLs72SVxHLCNR9G7V
3. It has two files: `oathbook.html`, served as `index.html`, and `assets/home-scene.jpg`, served as `home-scene.jpg`. Usually only the first one changes.
4. Keep these capabilities (runtime contract 0.2.89): `db` (saves), `downloads` (JSON and backup files), `sample` (the AI Dungeon Master) and `user` (keeps saves per person). Without them saving and the AI stop working.
5. Give it a short label such as `V71 shops`. Keep it private.
6. Read the published page back and compare it with `oathbook.html`. claude.ai adds its own wrapper around the page (one line before, two short lines after).

If this session has no tool that can publish artifacts, say so and give the owner `oathbook.html` to publish from a claude.ai chat.

## Never commit

Passwords, keys, `.env` files, or the owner's characters, campaigns and backup files. Test heroes (Bram, Mira, Hilda, Pip) are made up.
