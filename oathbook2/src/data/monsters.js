// The monster list the game uses: the bestiary, a few small changes, and how strong a fight should be.
import { BESTIARY as FIRST } from './bestiary.js';
import { MORE } from './bestiary_b.js';

// The 169 newer monsters wait until they have their own figures. The tests can use them: MORE=1 node tests/foes.test.mjs
export const BESTIARY = [...FIRST, ...(globalThis.process?.env?.MORE ? MORE : [])];

export const MONSTERS = {}; for (const m of BESTIARY) MONSTERS[m.name] = m;
// special actions whose numbers the list above does not hold. (Will-o'-Wisps do not finish off the fallen, and swallowing is told as being held fast: simplified)
const BLIND = { cond: 'Restrained', cond2: 'Blinded', left: 3 }, more = (n, act, o) => { const m = MONSTERS[n], a = [...(m?.acts || []), ...(m?.legend?.list || [])].find(a => a.name === act); if (a) Object.assign(a, o); };
more('Glabrezu', 'Pummel', { range: 5, held: 1, dmg: '3d6+5', type: 'bludgeoning', half: 1 }); more('Kraken', 'Swallow', { range: 5, held: 1, dmg: '3d8+10', type: 'piercing', on: BLIND }); more('Half-Dragon', "Dragon's Breath", { dmg: '8d6', type: 'fire', half: 1 }); more('Quasit', 'Scare', { on: { cond: 'Frightened', end: 1, left: 10 } }); more('Rust Monster', 'Antennae', { range: 5, on: { cond: 'Cracked', left: 20 } }); more('Shambling Mound', 'Engulf', { dmg: '3d6', type: 'lightning', on: BLIND });
for (const a of ['Gold Dragon Wyrmling', 'Young Gold Dragon', 'Adult Gold Dragon', 'Ancient Gold Dragon']) more(a, 'Weakening Breath', { on: { cond: 'Weak', end: 1, left: 10 } });
for (const n of ['Sphinx of Lore', 'Sphinx of Valor']) more(n, 'Weight of Years', { on: { cond: 'Exhausted', v: 1 } }); more('Vampire Spawn', 'Bite', { held: 1, dmg: '1d4+3', type: 'piercing', also: [{ dmg: '3d6', type: 'necrotic' }], on: { maxhp: 1, drain: 1 } });

// how some monsters are drawn when they are close relatives
for (const m of BESTIARY) if (/Dragon|Wyrmling/.test(m.name) && m.type === 'dragon') m.breed = /Black|Blue|Brass|Bronze|Copper|Gold|Green|Red|Silver|White/.exec(m.name)?.[0];
export const BEASTS = BESTIARY.filter(m => m.type === 'beast' && !(m.tags || []).includes('swarm') && m.speed >= 20 && m.attacks?.length).map(m => m.name);
export const crWord = c => ({ .125: '1/8', .25: '1/4', .5: '1/2' })[c] ?? '' + c;
// experience points for one hero: a light, a normal and a hard fight, by level
const BUDGET = [[], [50, 75, 100], [100, 150, 200], [150, 225, 400], [250, 375, 500], [500, 750, 1100], [600, 1000, 1400], [750, 1300, 1700], [1000, 1700, 2100], [1300, 2000, 2600], [1600, 2300, 3100], [1900, 2900, 4100], [2200, 3700, 4700], [2600, 4200, 5400], [2900, 4900, 6200], [3300, 5400, 7800], [3800, 6100, 9800], [4500, 7200, 11700], [5000, 8700, 14200], [5500, 10700, 17200], [6400, 13200, 22000]];
export const budget = (levels, how = 1) => levels.reduce((s, l) => s + BUDGET[Math.min(20, Math.max(1, l))][how], 0);
// groups that belong together, by place. the first is the leader (used once), the others fill up
export const GROUPS = {
  forest: [['Goblin Boss', 'Goblin Warrior', 'Goblin Minion', 'Wolf'], ['Dire Wolf', 'Wolf'], ['Giant Spider', 'Giant Wolf Spider', 'Spider'], ['Bugbear Warrior', 'Goblin Warrior'], ['Owlbear'], ['Brown Bear', 'Black Bear'], ['Ettercap', 'Giant Spider'], ['Satyr', 'Blink Dog'], ['Troll', 'Ogre'], ['Green Hag', 'Awakened Shrub', 'Needle Blight', 'Twig Blight'], ['Hill Giant', 'Ogre', 'Goblin Warrior'], ['Young Green Dragon', 'Kobold Warrior']],
  road: [['Bandit Captain', 'Bandit'], ['Tough Boss', 'Tough', 'Bandit'], ['Hobgoblin Captain', 'Hobgoblin Warrior', 'Worg'], ['Ogre', 'Goblin Warrior'], ['Gnoll Warrior', 'Hyena'], ['Hippogriff'], ['Worg', 'Goblin Warrior'], ['Griffon'], ['Manticore'], ['Wyvern']],
  village: [['Cultist Fanatic', 'Cultist'], ['Tough Boss', 'Tough'], ['Bandit Captain', 'Bandit'], ['Wererat', 'Giant Rat', 'Rat'], ['Zombie', 'Skeleton'], ['Werewolf', 'Wolf'], ['Doppelganger', 'Tough'], ['Spy', 'Bandit'], ['Vampire Spawn', 'Zombie']],
  cave: [['Giant Spider', 'Spider'], ['Kobold Warrior', 'Giant Rat'], ['Ogre', 'Goblin Warrior'], ['Orc', 'Goblin Warrior'], ['Giant Bat', 'Bat', 'Stirge'], ['Ochre Jelly', 'Gray Ooze'], ['Rust Monster'], ['Roper'], ['Basilisk'], ['Hook Horror'], ['Troll'], ['Minotaur of Baphomet'], ['Young Black Dragon', 'Kobold Warrior'], ['Xorn'], ['Bulette']],
  crypt: [['Wight', 'Zombie', 'Skeleton'], ['Skeleton'], ['Ghoul', 'Zombie'], ['Ghast', 'Ghoul'], ['Specter', 'Shadow'], ['Mummy', 'Skeleton'], ['Wraith', 'Specter'], ['Minotaur Skeleton', 'Skeleton'], ['Ghost', 'Shadow'], ['Vampire Spawn', 'Zombie']],
  dungeon: [['Gelatinous Cube'], ['Mimic'], ['Animated Armor', 'Animated Flying Sword'], ['Hobgoblin Captain', 'Hobgoblin Warrior'], ['Cultist Fanatic', 'Cultist'], ['Gargoyle'], ['Imp', 'Dretch'], ['Bugbear Stalker', 'Goblin Warrior'], ['Minotaur of Baphomet'], ['Ettin'], ['Hell Hound', 'Imp']],
  swamp: [['Lizardfolk Geomancer', 'Crocodile'], ['Giant Toad', 'Giant Frog'], ['Will-o\'-Wisp', 'Zombie'], ['Shambling Mound'], ['Green Hag', 'Giant Toad'], ['Crocodile'], ['Hydra'], ['Young Black Dragon']],
  snow: [['Winter Wolf', 'Wolf'], ['Polar Bear'], ['Ice Mephit'], ['Saber-Toothed Tiger'], ['Frost Giant', 'Winter Wolf'], ['Young White Dragon']],
  desert: [['Giant Scorpion', 'Scorpion'], ['Gnoll Warrior', 'Hyena'], ['Dust Mephit'], ['Mummy', 'Skeleton'], ['Lamia', 'Gnoll Warrior'], ['Fire Elemental'], ['Young Blue Dragon'], ['Giant Vulture', 'Vulture']],
};
// the same places for heroes of level 6 and more
const STRONG = {
  forest: [['Treant', 'Awakened Tree', 'Dryad'], ['Stone Giant', 'Hill Giant', 'Ogre'], ['Giant Ape', 'Ape'], ['Chimera', 'Manticore'], ['Adult Green Dragon', 'Young Green Dragon'], ['Tyrannosaurus Rex', 'Allosaurus', 'Triceratops'], ['Ancient Green Dragon', 'Adult Green Dragon'], ['Unicorn', 'Treant'], ['Oni', 'Troll', 'Ogre'], ['Hill Giant'], ['Troll'], ['Rakshasa', 'Weretiger', 'Oni']],
  road: [['Wyvern'], ['Stone Giant', 'Hill Giant'], ['Cloud Giant', 'Griffon', 'Ettin'], ['Archmage', 'Shield Guardian', 'Mage'], ['Assassin', 'Veteran', 'Warrior Veteran', 'Spy'], ['Roc'], ['Adult Red Dragon', 'Young Red Dragon', 'Wyvern'], ['Storm Giant', 'Cloud Giant'], ['Fire Giant', 'Hell Hound', 'Troll'], ['Ancient Bronze Dragon', 'Adult Bronze Dragon'], ['Chimera', 'Manticore']],
  village: [['Vampire', 'Vampire Spawn'], ['Assassin', 'Spy', 'Bandit Captain'], ['Archmage', 'Mage', 'Shield Guardian'], ['Oni', 'Doppelganger'], ['Rakshasa', 'Wereboar', 'Wererat'], ['Werebear', 'Wereboar', 'Werewolf'], ['Clay Golem', 'Flesh Golem'], ['Erinyes', 'Cambion', 'Bearded Devil'], ['Lich', 'Vampire', 'Wraith']],
  cave: [['Behir'], ['Purple Worm'], ['Drider', 'Phase Spider', 'Giant Spider'], ['Aboleth', 'Chuul', 'Cloaker'], ['Cloaker', 'Roper'], ['Adult Black Dragon', 'Young Black Dragon'], ['Fire Giant', 'Hell Hound'], ['Stone Giant', 'Earth Elemental', 'Xorn'], ['Ancient Red Dragon', 'Adult Red Dragon'], ['Earth Elemental', 'Xorn'], ['Kraken', 'Aboleth'], ['Tarrasque']],
  crypt: [['Vampire', 'Vampire Spawn', 'Wraith'], ['Mummy Lord', 'Mummy', 'Wraith'], ['Lich', 'Vampire', 'Wraith'], ['Bone Devil', 'Wraith'], ['Wraith', 'Ghost', 'Wight'], ['Spirit Naga', 'Mummy'], ['Stone Golem', 'Flesh Golem', 'Mummy'], ['Nalfeshnee', 'Hezrou', 'Vrock'], ['Ghost', 'Wraith']],
  dungeon: [['Glabrezu', 'Hezrou', 'Vrock'], ['Marilith', 'Glabrezu', 'Vrock'], ['Balor', 'Marilith', 'Hezrou'], ['Pit Fiend', 'Horned Devil', 'Chain Devil'], ['Ice Devil', 'Bone Devil', 'Barbed Devil'], ['Iron Golem', 'Stone Golem', 'Clay Golem'], ['Stone Golem', 'Shield Guardian'], ['Medusa', 'Gargoyle', 'Basilisk'], ['Guardian Naga', 'Stone Golem'], ['Sphinx of Valor', 'Sphinx of Lore'], ['Chain Devil', 'Bearded Devil', 'Barbed Devil'], ['Erinyes', 'Bone Devil']],
  swamp: [['Hydra'], ['Adult Black Dragon', 'Young Black Dragon', 'Lizardfolk Geomancer'], ['Ancient Black Dragon', 'Adult Black Dragon'], ['Shambling Mound', 'Troll'], ['Spirit Naga', 'Hydra'], ['Night Hag', 'Green Hag', 'Troll'], ['Giant Crocodile', 'Crocodile'], ['Black Pudding', 'Shambling Mound'], ['Dragon Turtle', 'Hydra']],
  snow: [['Frost Giant'], ['Adult White Dragon', 'Young White Dragon', 'Frost Giant'], ['Ancient White Dragon', 'Adult White Dragon'], ['Remorhaz', 'Frost Giant'], ['Ice Devil', 'Bone Devil', 'Winter Wolf'], ['Mammoth', 'Frost Giant'], ['Adult Silver Dragon', 'Young Silver Dragon'], ['Storm Giant', 'Frost Giant']],
  desert: [['Adult Blue Dragon', 'Young Blue Dragon'], ['Efreeti', 'Fire Elemental'], ['Djinni', 'Air Elemental'], ['Mummy Lord', 'Mummy'], ['Adult Brass Dragon', 'Young Brass Dragon'], ['Sphinx of Lore', 'Lamia'], ['Fire Giant', 'Fire Elemental', 'Hell Hound'], ['Ancient Blue Dragon', 'Adult Blue Dragon', 'Efreeti'], ['Purple Worm', 'Bulette'], ['Medusa', 'Lamia', 'Gargoyle']],
};
for (const k in STRONG) GROUPS[k].push(...STRONG[k]);
for (const k in GROUPS) GROUPS[k] = GROUPS[k].map(g => g.filter(n => MONSTERS[n])).filter(g => g.length);
// picks monsters for a fight. levels: of the heroes, how: 0 light, 1 normal, 2 hard
export function encounter(levels, how, place, rnd = Math.random, ok = null) {
  const xp = budget(levels, how), max = Math.max(...levels), all = ok ? (GROUPS[place] || GROUPS.forest).map(g => g.filter(ok)).filter(g => g.length) : GROUPS[place] || GROUPS.forest;
  let list = all.filter(g => MONSTERS[g.at(-1)].xp <= xp * 1.05 && MONSTERS[g[0]].cr >= max / 8 - .1 && MONSTERS[g[0]].cr <= max + 1.5); if (max > 5) { const top = g => { let left = xp * 1.08, s = 0; for (let i = 0; i < levels.length + 3; i++) { const n = (i ? g.length > 1 ? g.slice(1) : g : g).filter(n => MONSTERS[n].xp <= left).sort((a, b) => MONSTERS[b].xp - MONSTERS[a].xp)[0]; if (!n) break; s += MONSTERS[n].xp; left -= MONSTERS[n].xp; } return s / xp; }, good = list.filter(g => top(g) >= .6); if (good.length) list = good; else list = list.sort((a, b) => top(b) - top(a)).slice(0, 3); } const g = list.length ? list[Math.floor(rnd() * list.length)] : ['Goblin Warrior', 'Goblin Minion'], out = []; let left = xp * 1.08; const cap = levels.length + 3;
  if (MONSTERS[g[0]].xp <= left && MONSTERS[g[0]].cr <= max + (levels.length > 2 ? 1 : .5)) { out.push(g[0]); left -= MONSTERS[g[0]].xp; } const rest = g.length > 1 ? g.slice(1) : g; for (let i = 0; out.length < cap && i < 30; i++) { const fit = rest.filter(n => MONSTERS[n].xp <= left); if (!fit.length) break; const n = fit[Math.floor(rnd() * Math.min(2, fit.length))]; out.push(n); left -= MONSTERS[n].xp; } if (!out.length) out.push(g.at(-1)); return out;
}
