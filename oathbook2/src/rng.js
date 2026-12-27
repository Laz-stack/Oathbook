// The app rolls every die here, with the browser's random number generator. Tests can put in their own list or seed.
export const dice = { source: null };
export function rnd() { if (dice.source) return dice.source(); const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; }
export const roll = sides => 1 + Math.floor(rnd() * sides), rollMany = (n, s) => Array.from({ length: n }, () => roll(s)), any = a => a[Math.floor(rnd() * a.length)];
export const seeded = seed => { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
