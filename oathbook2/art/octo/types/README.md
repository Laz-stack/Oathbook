# Sample figures

In the game only in the section "New figures" (`python3 pack.py` puts them there). The bandit's look is approved by the owner; the goblin was put back to its earlier drawing (blade behind him) at the owner's wish; the owner is fine with all four of group 1 (28 December). Group 2 (dragon wyrmling, ogre, animated armor) waits for review.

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
