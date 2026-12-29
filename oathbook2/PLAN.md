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
- [x] 2. Dungeon Master over OpenRouter, with Settings for key, model, a test button and the cost so far
- [ ] 3. The same short story by four cheap models (played on 29 December 2026); the owner picks
- [x] 4. Saves: clear backup button and reminder
- [x] 5. Icon, "Add to Home Screen", full screen
- [x] 6. Online since 28 December 2026: https://laz-stack.github.io/Oathbook/ (every update of `main` needs the owner's click)
- [ ] 7. Then sounds and music, the small missing rules, online saving, the phone app

## The full build plan (accepted by the owner on 28 December 2026)

The owner chose look 1, "Alive" (`mockups/website2/`, `alive.*`), and wants every feature of Oathbook 1 back. Stages 1 to 7 are built without waiting; stage 8 waits for the owner. No OpenRouter credit is used for tests: a stand-in Dungeon Master plays its part (owner, 28 December 2026). Order counts.

**1. The Alive look**
- [x] Base: fonts, colours, buttons, pop-ups, screen changes
- [x] Home: the last story fills the screen and moves; swipe to change stories
- [x] Story: live 3D place behind the text, choices with hero faces, dice on top
- [x] Fight: round buttons at the thumb, turn order on top
- [x] Heroes: list, sheet, creator, level up
- [x] All other screens: new story, journal, shop, rest, treasure, practice fight, galleries
- [x] Settings in one place, plus text size, plain font, animations on/off
- [x] Light follows the story's time of day, text always on a dark shade
- [x] Slower devices get a still picture

**2. Dungeon Master on the website**
- [x] OpenRouter with the key typed in Settings on each device
- [x] Menu of models, test button, cost so far
- [x] Clear messages for a wrong key or empty credit
- [x] Four cheap models played the same short story (29 December 2026, 9 pages and 2 fight deeds each; second round for three of them after repairs). Good pages with all data: Claude Haiku 5.5 9 of 9 (about 12 cents for 100 pages, 5 seconds a page), DeepSeek V4.1 Flash 8, then 9 of 9 (10 cents, 3 seconds), GLM 5.3 Flash 9, then 8 of 9 (8 cents, 3 to 4 seconds; once invented a whole fight), MiMo V2.6 Flash 4, then 8 of 9 (5 cents, 4 seconds). None gave away gold or a sword the player only claimed to have. Repaired: answers with a list instead of JSON, two marks instead of three, ids with brackets, invented results are thrown away. The DeepSeek above is the version of 10 September. The newer 1214 (8 of 8 pages, about 5 cents for 100 pages, 2 seconds) writes well but never asked for a roll in the story; after a clearer rule and a reminder from the app it asked 8 times in 23 pages, at every sneaking, searching and tracking, but in one of the two new stories it spoke for the heroes on 8 of 12 pages; with a still clearer instruction, in a fourth story of 12 pages, it never did, asked for 5 rolls and once left out the data; 1017 (8 of 9) wrote a note to itself into a page and is not in the menu. A real fight, a long story and the other four models are not tested
- [ ] The owner picks the first model. Until then it is Claude Haiku 5.5
- [x] claude.ai keeps using Claude. Since 29 December 2026 the owner chooses which one in Settings: Sonnet (first), Opus, Haiku or automatic. Small jobs always use the quickest

**3. Online**
- [x] Backup button and reminder
- [x] Icon, "Add to Home Screen", full screen

**4. Story**
- [x] Your own story: long text becomes a guide you can edit
- [x] AI help for heroes: name, looks, personality, ideals, bonds, flaws, backstory
- [x] Epilogue
- [x] Level up by story moments as a choice next to XP

**5. Party**
- [x] How the party met, by the AI or the player
- [x] Five friendship levels that change during play
- [x] Typed orders
- [x] Quick commands for each hero, group check button
- [x] Shared pouch, sharing loot
- [x] Teammates played by the AI, on/off

**6. Talking in fights**
- [x] Type any action; the app checks and rolls
- [x] Enemies flee or surrender; a fight can end by talking
- [x] The DM describes each round, on/off
- [x] Faces: hurt, badly hurt, down, victory

**7. Help, files, sound**
- [x] "?" buttons and How to play pages
- [x] One hero or one story as a file
- [x] New sounds (chosen: one huge blast, mixed dragon roar)
- [x] Music: home, village, travel, danger, fight, boss, victory
- [x] Spell Thief, Psionic Sorcery

**8. Finish (with the owner)**
- [ ] Online saving; one long test story and repairs; phone app, then private
