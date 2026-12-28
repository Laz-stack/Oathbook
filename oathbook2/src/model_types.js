// Which type every figure belongs to. The types are the ones agreed with the owner: every type has its own rules of drawing (art/octo/types/README.md).
import { MONSTERS } from './data/monsters.js';
import { BIG } from './art/big_list.js';
export const TYPES = [
  { id: 'heroes', name: 'Heroes', about: 'The 12 classes and 10 species' },
  { id: 'people', name: 'Human enemies and townspeople', about: 'Bandits, guards, mages, villagers' },
  { id: 'shaped', name: 'Human-shaped creatures', about: 'Goblins, skeletons, devils, vampires' },
  { id: 'animals', name: 'Animals and beasts', about: 'Wolves, bats, basilisks' },
  { id: 'swarms', name: 'Swarms', about: 'Rats, ravens, insects' },
  { id: 'dragons', name: 'Small dragons', about: 'Baby dragons, faerie dragons' },
  { id: 'ghosts', name: 'Ghosts and spirits', about: 'Ghosts, shadows, wraiths' },
  { id: 'things', name: 'Living things and plants', about: 'Armor, scarecrows, mushrooms' },
  { id: 'slimes', name: 'Slimes and blobs', about: 'Oozes and crawling flesh' },
  { id: 'big', name: 'Big monsters', about: 'Ogres, dragons, krakens' },
  { id: 'places', name: 'Places and objects', about: 'Every battle place and what stands in it' },
  { id: 'spells', name: 'Spell effects', about: 'Opens the spell gallery' }];
const RULE = [['swarms', /^Swarm/], ['dragons', /Wyrmling|^Pseudodragon|Faerie Dragon|Juvenile/], ['ghosts', /^(Ghost|Shadow|Specter|Will-o|Wraith|Poltergeist|Demilich|Flameskull|Manes Vapor)/], ['things', /^(Animated|Homunculus|Helmed|Modron|Scarecrow|Flesh Golem|Mimic|Galeb|Troll Limb|Crawling Claw)|Shrub|Fungus|Blight|Myconid/], ['slimes', /Ooze|Gibbering|Lemure|Larva|Tadpole/],
  ['animals', /^(Darkmantle|Grick|Flumph|Grell|Intellect|Spectator|Xorn|Salamander Fire|Basilisk|Cockatrice|Death Dog|Flying Snake|Rust Monster|Stirge|Bulette Pup|Peryton|Piercer|Hell Hound|Blink Dog|Couatl|Sphinx)/]];
export const typeOf = n => BIG[n] ? 'big' : (RULE.find(([, r]) => r.test(n)) || [MONSTERS[n].type === 'beast' ? 'animals' : MONSTERS[n].type === 'humanoid' ? 'people' : 'shaped'])[0];
export const monstersOf = id => Object.keys(MONSTERS).filter(n => typeOf(n) === id).sort((a, b) => a.localeCompare(b));
// the big ones are many, so they are shown by the kind of creature
export const KIN = { dragon: 'Dragons', giant: 'Giants', beast: 'Beasts', monstrosity: 'Monstrosities', aberration: 'Aberrations', fiend: 'Devils and demons', undead: 'Undead', construct: 'Golems and machines', elemental: 'Elementals', celestial: 'Celestials', fey: 'Fey', plant: 'Plants', ooze: 'Slimes', humanoid: 'People' };
// new drawings that are waiting for the owner's yes: name -> id in src/art/samples
export const NEW = { Bandit: 'bandit', 'Goblin Warrior': 'goblin', Wolf: 'wolf', 'Red Dragon Wyrmling': 'wyrmling', 'Animated Armor': 'armor', Ghost: 'ghost', 'Gray Ooze': 'ooze', 'Swarm of Rats': 'rats' };
// one of each kind of object, and the place where it can be seen best: [kind, map, thing]
const BEST = { barrel: 'ship', bush: 'cross', cart: 'canyon', dead: 'canyon', log: 'clearing', runestone: 'circle', stump: 'clearing', crate: 'ship', fern: 'clearing', tomb: 'kings', statue: 'castle', throne: 'frostkeep', mushrooms: 'clearing' };
export function objects(MAPS) { const got = new Map(); for (const m of MAPS) for (const t of m.things || []) if (!got.has(t[0]) || BEST[t[0]] === m.id && got.get(t[0])[1] !== m) got.set(t[0], [t[0], m, t]); return [...got.values()]; }
