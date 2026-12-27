// Every big monster by name: MAKE[name](moment) carves one picture
import { hydra } from './hydra.js';
import { giant } from './giant.js';
import { tarr } from './tarr.js';
import { dragon, KIND, wyvern, dragonTurtle } from './dragons.js';
export const MAKE = { Hydra: hydra, 'Fire Giant': giant, Tarrasque: tarr, Wyvern: wyvern, 'Dragon Turtle': dragonTurtle };
for (const k of Object.keys(KIND)) if (k !== 'Shadow') ['Young', 'Adult', 'Ancient'].forEach((a, i) => { MAKE[`${a} ${k} Dragon`] = p => dragon(p, k, i); });
MAKE['Shadow Dragon'] = p => dragon(p, 'Shadow', 1);
// how big the piece around the face is in the small portrait (or [x, y, size] from the feet)
export const FACE = { Hydra: 74, 'Fire Giant': 84, Tarrasque: 92, Wyvern: 56, 'Dragon Turtle': 92, 'Shadow Dragon': 72 };
for (const n of Object.keys(MAKE)) if (/^(Young|Adult|Ancient) .* Dragon$/.test(n)) FACE[n] = { Y: 52, A: 72 }[n[0]] + (n[1] === 'n' ? 14 : 0);
