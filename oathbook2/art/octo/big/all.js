// Every big monster by name: MAKE[name](moment) carves one picture
import { hydra } from './hydra.js';
import { giant } from './giant.js';
import { tarr } from './tarr.js';
import { dragon, KIND, wyvern, dragonTurtle } from './dragons.js';
import { brute } from './brute.js';
import { GIANTS } from './giants.js';
import { FIENDS } from './fiends.js';
import { FOLK } from './folk.js';
import { MADE } from './made.js';
import { four } from './four.js';
import { BEASTS } from './beasts.js';
import { MIXED } from './mixed.js';
import { STRIDERS } from './striders.js';
import { wild } from './wild.js';
import { LONG } from './serpents.js';
import { SWARMY } from './crawlers.js';
import { ODD } from './odd.js';
import { MEDIUM } from './medium.js';
import { STRANGE } from './strange.js';
import { FOLK1, PERSON } from './small_folk.js';
import { LIVELY } from './small_beasts.js';
import { SMALL_ODD } from './small_odd.js';
export const MAKE = { Hydra: hydra, 'Fire Giant': giant, Tarrasque: tarr, Wyvern: wyvern, 'Dragon Turtle': dragonTurtle };
for (const k of Object.keys(KIND)) if (k !== 'Shadow') ['Young', 'Adult', 'Ancient'].forEach((a, i) => { MAKE[`${a} ${k} Dragon`] = p => dragon(p, k, i); });
MAKE['Shadow Dragon'] = p => dragon(p, 'Shadow', 1);
for (const [n, o] of Object.entries({ ...GIANTS, ...FIENDS, ...FOLK, ...MADE })) MAKE[n] = p => brute(p, o);
for (const [n, o] of Object.entries({ ...BEASTS, ...MIXED, ...STRIDERS })) MAKE[n] = p => four(p, o);
for (const [n, o] of Object.entries({ ...LONG, ...SWARMY, ...ODD })) MAKE[n] = p => wild(p, o);
// ---- everybody of human size and below: they are drawn at one pixel to a pixel (LITTLE[name]: 0 the moments of a monster, 1 those of a person, 2 a person who casts spells)
export const LITTLE = {}; for (const n of Object.keys(FOLK1)) { MAKE[n] = FOLK1[n]; LITTLE[n] = PERSON[n]; }
const { Bram, ...AGREED } = MEDIUM; void Bram; for (const [n, f] of Object.entries({ ...AGREED, ...Object.fromEntries(Object.entries(STRANGE).map(([n, o]) => [n, p => wild(p, o)])), ...LIVELY, ...SMALL_ODD })) { MAKE[n] = f; LITTLE[n] = 0; }
// how big the piece around the face is in the small portrait (or [x, y, size] from the feet)
export const FACE = { Hydra: 74, 'Fire Giant': 84, Tarrasque: 92, Wyvern: 56, 'Dragon Turtle': 92, 'Shadow Dragon': 72 };
for (const n of Object.keys(MAKE)) if (/^(Young|Adult|Ancient) .* Dragon$/.test(n)) FACE[n] = { Y: 52, A: 72 }[n[0]] + (n[1] === 'n' ? 14 : 0);
const AT = { 'Elephant': [64, -120, 92], 'Mammoth': [58, -129, 96], 'Triceratops': [46, -76, 88], 'Giant Axe Beak': [83, -164, 86], 'Axe Beak': [62, -116, 66], 'Primeval Owlbear': [53, -133, 84], 'Bulette': [52, -50, 74], 'Purple Worm': [31, -187, 96], 'Killer Whale': [83, -45, 80], 'Giant Shark': [74, -44, 72], 'Archelon': [88, -76, 72], 'Otyugh': [4, -47, 92], 'Haunting Revenant': [30, -90, 110], 'Giant Spider': [20, -25, 76], 'Phase Spider': [20, -25, 76], 'Giant Scorpion': [13, -33, 100], 'Gelatinous Cube': [21, -64, 110], 'Blob of Annihilation': [-13, -76, 150], 'Ochre Jelly': [8, -19, 80], 'Black Pudding': [11, -21, 80], 'Colossus': [49, -216, 88], 'Graveyard Revenant': [69, -143, 78], 'Elemental Cataclysm': [44, -184, 86], 'Gulthias Blight': [29, -166, 84], 'Treant': [39, -166, 80], 'Awakened Tree': [37, -156, 72], 'Tree Blight': [46, -151, 76], 'Balor': [55, -150, 76], 'Goristro': [53, -148, 78], 'Giant Ape': [61, -145, 78], 'Abominable Yeti': [47, -135, 76], 'Empyrean': [39, -177, 80], 'Myconid Sovereign': [18, -108, 84], 'Violet Fungus Necrohulk': [30, -115, 72], 'Marilith': [22, -110, 60], 'Kraken': [6, -80, 90], 'Giant Octopus': [2, -48, 74], 'Roper': [2, -58, 80], 'Swarm of Bats': [11, -33, 110], 'Swarm of Dretches': [11, -29, 90], 'Swarm of Larvae': [11, -29, 90], 'Swarm of Lemures': [11, -29, 90], 'Chuul': [32, -42, 76], 'Tyrannosaurus Rex': [71, -147, 78], 'Remorhaz': [57, -137, 74], 'Behir': [55, -133, 72], 'Giant Crocodile': [71, -48, 70], 'Hippopotamus': [50, -63, 70], 'Fomorian': [49, -135, 76], 'Cyclops Oracle': [35, -163, 74], 'Cyclops Sentry': [21, -166, 74], 'Beholder': [12, -75, 86], 'Death Tyrant': [12, -75, 86], 'Beholder Zombie': [12, -75, 80], 'Gas Spore Fungus': [12, -72, 80], 'Animated Rug of Smothering': [-22, -59, 110], 'Modron Pentadrone': [10, -66, 84], 'Cockatrice Regent': [49, -122, 70], 'Giant Elk': [84, -163, 76], 'Elk': [51, -116, 70], 'Storm Giant': [36, -180, 74], 'Cloud Giant': [31, -178, 76], 'Frost Giant': [37, -166, 72], 'Hill Giant': [40, -155, 70], 'Stone Giant': [38, -184, 70], 'Giant Constrictor Snake': [35, -146, 68], 'Roc': [55, -112, 76], 'Aboleth': [54, -47, 74], 'Giant Boar': [51, -58, 70], 'Cloaker': [16, -100, 66], 'Giant Seahorse': [33, -122, 66] };
Object.assign(FACE, AT);
