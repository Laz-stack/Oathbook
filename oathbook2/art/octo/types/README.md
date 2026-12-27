# Sample monsters, one per type (group 1: bandit, goblin, wolf)

Samples waiting for the owner's review. Not in the game yet.

How they are made: a free 3D body is put in an attack pose (`rig.py` and one file per monster), lit from above,
made into small pixels with few colours (`pix.py`), then finished by hand: faces, eyes, teeth, metal edges (`touch.py`).
`make.sh` does all of it.

What this taught us: start from a correct 3D body, never from imagination; thicker arms and legs and a bigger head than
real life; light from above; legs on the far side almost black; fur as big light and dark areas, not noise; the face by hand.

## Credits (must stay with the pictures if the game is ever shared)

- Bandit: "Animated Defender (AKA Brigand)", original model by Anthony Myers, reworked and animated by Danimal, CC BY 3.0,
  https://opengameart.org/content/animated-defender-aka-brigand (posed, recoloured, made into pixels)
- Goblin: "Goblin animated by motion capture", by Danimal, CC BY 3.0; goblin model by xGhostx7, CC0; knife by Wind astella, CC BY,
  https://opengameart.org/content/goblin-animated-by-motion-capture (posed, recoloured, cloth added, made into pixels)
- Wolf: "Wolf" by Micket, CC0, https://opengameart.org/content/wolf-1 (posed, fur and colours added, made into pixels)
