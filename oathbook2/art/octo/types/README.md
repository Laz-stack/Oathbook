# Sample figures

Shown only in the game's section "New figures" (`python3 pack.py` puts them there).

28 December: the owner compared both ways and asked for the look of the big monsters (the ogre and the young red dragon) for all of them. The drawings are now in `../big/medium.js`; every figure has all its movements. The hand-placed drawings below (`bandit.py`, `goblin.py`, `wolf.py`) are the look before, kept in case the owner wants one back.

Rules of the look:
- One tool for everybody (`../big/`), one battle pixel for all medium figures, about 88 pixels for a standing man.
- People: slim small bodies, about four and a half heads high with the hair, leaning into a fighting stance (the owner found the first, bigger bodies too heavy).
- Rough skins: worn steel with scratches and rust, patched leather, coarse cloth, fur in strands. Deep shadow instead of a black line around every part.
- Faces of people are drawn pixel by pixel (`FACE` in `medium.js`), turned a little to us: hard brow, two eyes with white and colour, light on the nose. Nothing may cross the face when standing.
- Animals stay normal animals, but never flat from the side: seen a little from the front, chest and head near, back legs further away, one paw lifted, head turned to us.
- Small dragons (`../big/pup.js`) like the animals: chest with belly plates and a big head near, two eyes, short horns, small wings, one paw lifted.
- Man-shaped creatures use the slim body of the people; a helmet is drawn pixel by pixel like a face (`HELM`).
- Empty armor: plates over darkness, cold light behind the visor.
- Ghosts (`../big/strange.js`): a real dead person, not a sheet: thin hands that reach out, wind in the hair, hollow pixel face with cold eyes, one cold colour, dark blue lines instead of black. No legs: the clothes tear into long rags.
- Slimes: many melting folds that run down to the ground, a crest that bends over its prey, drops, and things it has eaten. Never one smooth dome.
- Swarms: about ten whole animals with normal anatomy, light and dark mixed, near ones bigger, one or two sitting up, tails and ears easy to see. Too many or too dark looks like stones.
- Spell effects (`fire.mjs`, shown by `src/rich/drawn.js`): drawn picture by picture from shaded lumps, white heart to dark smoke, in the pixel size of the figures. Light, sparks and small flames come from the old effect.
- Checked large, in all moments and in the battle before it is shown.

# The look before

Rules so far:
- Take only the LOOK from the Octopath reference: how the pixels are shaded and coloured. Never its poses, characters or pixels. Every figure gets its own pose that fits who it is.
- The body comes first. Never invent an animal's body from memory: build it on a real side view that is free to use (CC0 or public domain) and take the coat from real photos. People and human-shaped creatures use the bandit's body: real shoulders, elbows, thighs, knees.
- A normal animal stays a normal animal: slim neck, right leg length, closed mouth, no added monster parts.
- Pixels are placed by hand in small parts, back to front (`hand.py`). No painting tool.
- People: slim body about 18 to 20 pixels wide and 39 high, head about 14 high. A goblin is a bit shorter with a big head.
- The face is brightest: almost white where the light hits, brows as short dark dashes, eyes two pixels high.
- Hair and fur in short light and dark strands, never one smooth area and never regular stripes.
- Clothes with four or five small items (shoulder plate, sash, buckle, cuffs, wraps).
- Colours dark and a bit dusty, big steps between light and dark, brightest on face and chest.
- Checked next to the reference and in the fight before it is shown.

`draw()` faces left, `draw(True)` faces right, which is how the game keeps its pictures.

Wolf body: a CC0 drawing from freesvg.org (ID 203150). Wolf coat: looked at public domain photos by the US National Park Service.

Dragon body: a CC0 side view of a Komodo dragon from freesvg.org, with a young animal's big head and short neck. Armor: a real field armor of the Metropolitan Museum (CC0, object 35936). Ogre: proportions of heavy wrestlers in old free drawings.
- Big human-shaped creatures: about 57 pixels high, same pixel size as everybody else, never blown up.
- Empty things show darkness in the gaps. Scales in small groups, never a checkerboard. No dark line where a leg joins the body.

The rules agreed for every type of figure and spell: `../../../GROUND-RULES.md`. Where the two differ, that file counts.
