# Ground rules for every model and spell

**Confirmed by the owner on 28 December 2026.** Read this before drawing any figure or spell, and compare every new drawing with the approved examples below. Rules marked **NEW** had no sample when they were confirmed.

![The nine approved figures, two screen dots for every pixel](art/octo/types/approved/figures.png)

![The thirteen approved spells, one for every type](art/octo/types/approved/spells.jpg)

The drawings themselves: `art/octo/big/` (monsters; the agreed ones are in `medium.js`, `pup.js` and `strange.js`) and `src/art/figure/` (heroes and people). The spells: `src/rich/pixfx.js` (the 13 agreed ones) and `pixbook.js` (all others).

## 1. The goal

- It must look like it belongs in Octopath Traveler: rich pixel art figures in a lit 3D world.
- Octopath gives the **look** only. Never copy its characters, poses or pictures.
- Monsters follow the 2024 D&D creature, but are never copied from the pictures in the books.

## 2. Rules for every figure

1. **Anatomy first.** The skeleton and proportions must be right before any detail. A wolf looks like a real wolf.
2. **One pixel size.** A standing man is 88 pixels high. Everything else is measured against him. Nothing is stretched or shrunk to fit.
3. **Colours are dark and dusty.** The face and chest are the brightest places. No candy colours, no pale figures.
4. **Shading is rich.** Light comes from the upper left. Dark turns to light in many small steps, like on the Goblin. Shadows lean cold, light leans warm.
5. **Surfaces are rough.** Fur, cloth, leather, metal, bone and skin each look different. Nothing smooth or plastic.
6. **No thick black lines.** Edges are a darker shade of the colour next to them.
7. **Never flat.** You see the figure a little from the front, with a near side and a far side. Never a pure side view.
8. **Every figure has its own pose.** It stands ready for battle, with weight on its feet and bent knees. No copied poses.
9. **Weapons are held the way a real person would hold them.** The figure always shows the armor that is worn and the weapon that is held ([all looks](art/octo/types/gear-and-dragonborn.png)). A weapon does not hide a hero's face while standing.
10. **Moves:** stand, walk, run, attack, magic, hurt, defend, fall. The body keeps its size and proportions in all of them. While standing, it breathes. **NEW:** anyone who casts spells gets a real casting pose.
11. **Everyone wears clothes or is covered** by fur, scales, armor or shadow.

## 3. Rules for each type of figure

| Type | Sample | Size | Rules |
|---|---|---|---|
| **Heroes** | Bram | Man 88 px. **NEW:** dwarf 70, halfling and gnome 60, goliath 100 | About 4.5 heads tall, slim body. A small pixel face with clear eyes, no big doll eyes. The hair, colours, clothes and weapon the player chose always stay. Each class is known by its outline. |
| **Human enemies and townspeople** | Bandit | 88 px | Same body as heroes. The job shows in clothes and weapon. **NEW:** townspeople stand relaxed and carry no weapon. |
| **Human-shaped creatures** | Goblin | 77 px for a goblin, others by their D&D size | Built like a person, with one or two things clearly different: big head, long ears, horns, bare bones. The body still has to work. |
| **Animals and beasts** | Wolf | By their real size | The real, normal animal. Right neck, legs and head. Fur lies in tufts. Magical beasts start from the nearest real animal. |
| **Swarms** | Rats | One full square | About 10 whole animals, each clearly drawn, some in front and some behind. Never one lump. |
| **Small dragons** | Red wyrmling | About 100 px high with wings | A young body: larger head, short neck, strong legs. Every colour has its own horns and head shape. The wing skin shows its bones. |
| **Ghosts and spirits** | Ghost | About 97 px, floating | A real dead person, not a sheet. One cold colour, torn rags, fading out toward the bottom. The face can be read. |
| **Living things and plants** | Animated Armor | 90 px, others by D&D size | Made of the real material, with dents and wear. Empty inside if it is empty. **NEW:** plants are roots, bark and leaves, with a face only if the creature has one. |
| **Slimes and blobs** | Gray Ooze | Low and wide, about 55 px high | Heavy and wet, with many folds and small shines. Swallowed things show inside. No cartoon drop with eyes. |
| **Big monsters** | The 209 already done | By D&D size | They stay as they are. New ones follow the same look. |
| **Places and objects** | The current places | Fits the figures | They stay as they are. |

## 4. Rules for every spell

1. **Real pixels.** The same pixel size as the figures. Few colours, no blurry blobs.
2. **Many particles.** About 1,300 to 3,200 in one spell. **NEW:** the smallest spells (cantrips) use fewer, the greatest ones more.
3. **Four steps:** power gathers at the hand or staff, it travels, it hits, and something stays for a moment.
4. **Room.** Particles go behind and in front of the figures. The spell lights up the ground and figures near it.
5. **The scene gets darker** during the spell, so the magic glows. White is only for the hottest spot and the short flash.
6. **You always see who was hit**, except during that short flash.
7. **It starts at the hand or the tip of the staff**, at the moment the caster moves.
8. **Same type, same family.** Spells of one type share colours and particles, but every spell keeps its own shape. No two look the same.
9. **Shape follows the rules.** A cone looks like a cone, a line like a line. A circle covers the squares it really hits.
10. **Helpful and harmful feel different.** Help is soft and slow and hurts nobody. Harm is quick and hard, and the target reacts.
11. **It runs smoothly.** Weaker devices get fewer particles, but the same shape and colours.

## 5. Rules for each type of spell

| Type | Sample | Colours | Particles | What stays |
|---|---|---|---|---|
| **Fire** | Fireball | White, yellow, orange, dark smoke | Flames, sparks, embers | Small fires and smoke |
| **Ice and water** | Cone of Cold | Deep blue to white | Crystals, snowflakes, cold mist. **NEW:** water spells use waves and drops | Crystals that break |
| **Lightning** | Lightning Bolt | Violet-blue and white | Torn lines, jumping sparks | Small sparks on the body |
| **Thunder and wind** | Thunderwave | Pale grey-blue, dust brown | Rings, dust, stones, leaves | Settling dust |
| **Poison and acid** | Cloudkill | Dark to bright green | Rolling clouds, bubbles, drops, small skulls. **NEW:** acid splashes and drips instead of making a cloud | A low cloud |
| **Holy light** | Guiding Bolt | Gold and white | Straight rays from above, halo, feathers, gold dust | Falling feathers |
| **Death and shadow** | Vampiric Touch | Black-violet, with blood red | Smoke arms, skull, ash | Falling ash |
| **Pure magic** | Magic Missile | Violet and pink | Darts, stars, clean shapes, splinters | Glittering splinters |
| **Mind** | Synaptic Static | Pink and violet | Rings around the head, an eye, strange signs | Signs around the head |
| **Nature** | Entangle | Leaf green, a little gold | Vines, leaves, flowers, earth | Vines that let go |
| **Healing** | Cure Wounds | Soft green and gold | Rising light, petals, small crosses | Flowers and glitter |
| **Protection** | Shield | Clear blue | A dome of tiles that flashes where it is hit | Glitter as it opens |
| **Moving and calling** | Misty Step | Silver and pale violet | Mist, stars, a trail to the new place. **NEW:** a called creature steps out of the mist | Thin mist |

**NEW:** a spell with two kinds of harm uses the type of its main harm and borrows some particles from the other. A spell that fits none of these uses the nearest type, and I tell you which.

## 6. Checks before you see anything

1. Is the anatomy right, also while moving?
2. Is it the right size next to a man of 88 pixels?
3. Does it look like the approved sample of its type when both stand side by side?
4. Is it free of flat side views, thick black lines and smooth plastic surfaces?
5. Is the pose sensible and the weapon held well?
6. Has it been looked at in a real battle, on a phone and on a large screen?

If one answer is no, I fix it before showing it.

## 7. Order of work

1. Heroes.
2. The small monsters, one type at a time.
3. The other spells, one type at a time.
4. Later: sounds and music.

The owner asked for all of 1 to 3 in one go, without stopping to ask between the types.
