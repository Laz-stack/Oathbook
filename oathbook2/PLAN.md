# Oathbook 2: the plan

Approved by the owner on 2026-12-26.

## Decisions

- **Rules:** 2024 rules only (2024 Player's Handbook, Dungeon Master's Guide, Monster Manual). Full content for the owner's personal use. Mechanics in our own words, never copied text. The books and their text never go into this project. The app stays private.
- **New app:** separate page and saves. Version 70 stays untouched; its heroes are not converted.
- **Built from zero**, reusing what works: the Dungeon Master instructions, saving and backup, story memory, campaign endings.
- **Content:** levels 1 to 20; 12 classes, 48 subclasses, 10 species, 16 backgrounds, 75 feats, nearly 400 spells; about 500 monsters, starting with the 330 free ones (SRD 5.2.1). Monsters are designed from descriptions, never copied from the book's pictures.
- **Look of the world (changed by the owner on 2026-12-26):** detailed, fine pixel art in a real 3D world with soft light, blur near and far, and glow (in the spirit of Octopath Traveler). This replaces the smooth painted miniatures. **Changed again the same day:** figures are now drawn by hand as pixel art (`art/`, with the pxl tool the owner chose), from the front, the side and the back, because the live-drawn 3D dolls looked mushy. Land and ruins stay 3D. The reference for light and battle animation is the owner's Octopath Traveler II video: dark blurry leaves around a warm pool of sun, a teal misty background; in battle wind-up, strike, a short freeze, coloured ground light, a dark background, a ring and sparks, big slanted numbers.
- **Camera:** free. The player slides, turns, tilts and zooms. It starts at a low fight angle like Octopath Traveler; one button switches to a view from above. The app never turns or tilts a camera the player has set.
- **Battle map:** real 3D, up to about 30 x 30 squares, real height that matters for the rules. Built by the app from Blender pieces to match the story, with day, night and weather.
- **Figures:** walk, attack, cast, get hit, fall. Heroes show species, body, face, hair, skin, colours, armor and weapon.
- **Spells:** every spell has its own effect. Lasting ones stay visible. Plus a spell gallery. Open-ended spells use the slot and play the effect, the Dungeon Master decides ("Narrative").
- **Outside fights:** story text with a 3D picture of the place and the party in it.
- **Sound:** effects, background and music, with an off switch.
- **Look:** Daylight, turning to Moonlit colours at night and in dark caves.
- **Devices:** POCO F7 phone, tablet, computer. English. Up to 3 teammates, played by a person or AI.
- The app rolls every die. The AI never changes a roll.

## Order

1. **Art test** (built; now with hand-drawn figures and the Octopath-style light and battle animation, waiting for the owner's feedback)
2. Levels 1 to 5: hero creator; fights on the 3D map; Dungeon Master, story and saving; teammates; rest of the spells and monsters for these levels; sound and music
3. Levels 6 to 10
4. Levels 11 to 20, then the remaining monsters

The owner approved the whole list at once ("do all of that, don't stop"), so work goes on from part to part. See `BUILD-LIST.md`.

## State

All four stages are built (levels 1 to 20, 499 monsters, every spell with its own effect), and so is the richer look of `UPGRADE-LIST.md`. What is simplified, told by the Dungeon Master or not there yet: see README, "What is simplified".

## The website (decided by the owner on 28 December 2026)

The game gets its home on GitHub Pages. The claude.ai page stays for testing and for playing with Claude as Dungeon Master. It is one game: it notices where it runs.

- The project stays public while we build. When the game is finished, the owner makes it private and an app is made from it. The owner knows that names and content outside the free rules could bring a request to take the site down.
- On the website the Dungeon Master is an AI from OpenRouter with the owner's own key. The key is typed in Settings on each device, stays there, and never goes into the code, the build or a GitHub environment (everything in the build can be read by everybody).
- Cheap models first (MiMo and others), with a menu to switch.
- Saves: in the browser with the backup file now, online saving later. The website shows only Oathbook 2.

Steps:
- [x] 1. Prepare the project: all finished pictures in the project, robot script `.github/workflows/oathbook2-website.yml`
- [ ] 2. Dungeon Master over OpenRouter, with Settings for key, model, a test button and the cost so far
- [ ] 3. The same short story by four cheap models; the owner picks
- [ ] 4. Saves: clear backup button and reminder
- [ ] 5. Icon, "Add to Home Screen", full screen
- [ ] 6. Go online: owner switches on Pages (Settings > Pages > Source: GitHub Actions) and says yes to bringing the work into `main`
- [ ] 7. Then sounds and music, the small missing rules, online saving, the phone app
