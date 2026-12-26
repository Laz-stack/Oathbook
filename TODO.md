# Oathbook: known limits, "Not yet" and roadmap

State of Version 70. "Narrative" means the text is shown and the Dungeon Master describes it, but the app doesn't apply it.

## Suggested next step

Some monsters should resist non-magical weapons. The app already knows which weapons are magic (V70), but nothing uses it yet.

## Roadmap ideas

1. Monsters that resist non-magical weapons
2. Shops, then crafting
3. Level 6 and higher (4th-level spells start at level 7)
4. Hide action, light and darkness, falling damage for heroes
5. Huge creatures (3 by 3 squares)
6. Familiars and summoned creatures as tokens
7. Last: a version for the 2024 rules

## Not yet

**Fights**
- Grapple: one creature at a time; the app assumes a free hand.
- Ready: "enters your reach" and "comes within range" are checked when the enemy's move ends. A readied move never goes where it would provoke an attack. Divine Smite and Bardic Inspiration on a readied attack are decided automatically.
- Enemies don't grapple, shove or Ready. Auto with rules never uses Ready or Pin.
- Hide action for heroes, falling damage for heroes, light levels, counting ammunition.
- Flying heroes: heroes have no height on the map.
- Only the Acolyte, Priest and Druid cast spells as enemies.
- Monsters at 0 HP die at once, also the troll.
- The wyvern's 10 ft reach works for its attacks but not for its opportunity attacks. The ettin's two heads and the gladiator's Brave are not used.
- Skipped monsters: those that need walls to walk through, possession, petrifying, splitting, swallowing, or Huge size.

**Magic items**
- Boots of Speed and Potion of Speed are left out.
- Potion of Heroism lasts for the rest of the fight; outside a fight it is Narrative.
- Wand of Magic Missiles: one charge, all darts at one target.
- Items are not merged into Wild Shape. Gear can't be changed in a fight.
- Bag of Holding is Narrative (the app doesn't track weight).

**Spells and features**
- Fly, Gaseous Form, Glyph of Warding, Animate Dead, Conjure Animals.
- Book of Ancient Secrets and Voice of the Chain Master.
- Slow doesn't limit monsters with Multiattack to one attack. Fear on a hero doesn't force them to run.
- Haste's extra action offers an attack, Dash or Disengage only.
- Revivify costs 300 gp instead of a diamond.
- Narrative: Slow Fall, Druidic, Divine Health, Favored Enemy, Natural Explorer, Primeval Awareness, several warlock invocations, climbing, burrowing and keen senses.

**World and story**
- Encumbrance, travel pace, reputation.
- Promises are remembered only when the Dungeon Master reports them.
- During a fight the Dungeon Master doesn't get the long-story memory or the custom story.
- Story progress in campaigns with an ending relies on the Dungeon Master reporting "main" or "side".

**Screens**
- Two controls next to the hero pictures in the combat bar are smaller than 44 px.
- On a phone held sideways, the creator's top bar takes about a quarter of the height.

## Tests: what to know

These failed now and then in the past. Each time the test was the cause, not the app, and each was fixed: `t_smoke14` (XP check), `t_smoke15`, `t_smoke16`, `smoke17` (back button), `sttest` (reopen), `f15test` (Worg and giant spider). `f21bak` failed once in a full run and then passed alone; the cause was never found.

When the project moved to this repo, the old workspace was gone:
- The source is an exact copy of the published page, cut back into files.
- Most tests were recovered from the chat history.
- **Written again:** `f25grap` (grapple, shove, Ready) and `lvold` (opening an old campaign). `lvold` now imitates an old save, because the real Version 38 page is lost.
- **Updated by hand** where a lost edit had left an old expectation: `smoke17`, `smoke18`, `smoke20`, `smoke24`, `t_smoke15`, `t_smoke16`, `pytest`, `pctest`, `f2testB`, `f4test`, `f4sweep`, `f6zone`, `f7test`, `f7solo`, `f13c`, `f15test`, `f23arc`, `f20shots`.
- **Not recovered:** the separate layout checks of older rounds. `f20shots` checks the main screens at all six sizes.
- `fightcmp` compares with Version 70. The older comparison pages (Versions 35 and 62) are lost.

Not covered by tests: the real AI's writing, real phones and tablets, and the on-screen keyboard.

## Before sharing the app with other people

- Add the SRD 5.1 attribution text (Creative Commons Attribution 4.0).
- Replace or remove Hex and Witch Bolt: they are not in the SRD.
- Check the encounter budget table: it follows a rulebook-style table.
