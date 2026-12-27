// The battle map as the rules see it: heights, water, what blocks a square and how much it hides.
import { Board } from '../rules.js';
// how much one thing hides: 1 low (half cover), 2 a trunk or pillar (three quarters), 3 a wall (all)
const HIDE = { oak: 2, pine: 2, dead: 2, birch: 2, willow: 2, palm: 2, pillar: 2, column: 2, table: 1, ruin: 1, hay: 1, grave: 1, sign: 1, arch: 2, runestone: 2, statue: 2, stalagmite: 2, cliff: 3, house: 3, wall: 3, tent: 3, wagon: 2, cart: 1, well: 1, rock: 1, log: 1, stump: 1, bush: 1, barrel: 1, crate: 1, fence: 1, tomb: 1, altar: 1, hay: 1, chest: 1, cactus: 1, crystal: 1, bones: 1, campfire: 0, brazier: 0, lamp: 0, banner: 0, mast: 2, bigshroom: 2, spire: 2, spikes: 2, idol: 2, fairyhouse: 3, furnace: 3, hearth: 3, shelf: 2, hatch: 0, throne: 2, keg: 2 };
const BREAKS = /^(barrel|crate|keg|hay|table|roundtable|stool|cart|wagon|stall|jug|dummy|scarecrow|rack|shelf|bed|fence|counter|sign|hatch|ballista)\d*$/;
export class Field extends Board {
  constructor(data) {
    super(data); this.data = data; this.broken = new Set(); this.name = data.name || ''; this.hide = this.level.map(r => r.map(() => 0)); this.rough = data.rough ? data.rough.map(r => [...r].map(c => c === '~')) : null; const put = (x, y, v) => { x = Math.floor(x); y = Math.floor(y); if (this.inside(x, y)) this.hide[y][x] = Math.max(this.hide[y][x], v); };
    data.plan.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#' || c === 'H') { this.level[y][x] = 0; this.solid[y][x] = true; this.hide[y][x] = 3; } else if (c === 'l' || c === 'v') { this.level[y][x] = 0; this.solid[y][x] = true; } }));   // l and v, lava and deep drops: nobody can stand there, but one can see over them
    for (const [kind, x, y, , , blocks] of data.things || []) { if (!blocks) continue; const v = HIDE[kind.replace(/\d+$/, '')] ?? 1; if (kind === 'arch') { put(x - 1, y, v); put(x + 1, y, v); } else put(x, y, v); }
  }
  // things that a strong blast smashes. Their square becomes free. broken: numbers in the list of things; it is saved with the fight
  smash(squares) { const S = new Set(squares.map(p => p.x + ',' + p.y)), L = []; (this.data.things || []).forEach((t, i) => { if (!this.broken.has(i) && BREAKS.test(t[0]) && S.has(Math.floor(t[1]) + ',' + Math.floor(t[2]))) { this.drop(i); L.push(i); } }); return L; }
  drop(i) { const t = this.data.things[i]; if (!t) return; this.broken.add(i); const x = Math.floor(t[1]), y = Math.floor(t[2]); if (!t[5] || !this.inside(x, y)) return; this.old ??= new Map(); const k = x + ',' + y; if (!this.old.has(k)) this.old.set(k, [x, y, this.hide[y][x]]); if (this.data.things.some((q, j) => q[5] && !this.broken.has(j) && Math.floor(q[1]) === x && Math.floor(q[2]) === y)) return; this.hide[y][x] = 0; this.solid[y][x] = false; }
  mend() { for (const [x, y, h] of this.old?.values() || []) { this.hide[y][x] = h; this.solid[y][x] = true; } this.old = null; this.broken.clear(); }
  lamps() { return (this.data.things || []).filter(t => ['campfire', 'lamp', 'brazier', 'torch', 'crystal', 'hearth', 'furnace', 'bigshroom', 'skystone', 'hotrock', 'idol', 'spire'].includes(t[0].replace(/\d+$/, ''))).map(t => ({ x: Math.floor(t[1]), y: Math.floor(t[2]), r: t[0] === 'campfire' ? 4 : 3 })); }
}
// a plain map without pictures, for tests
export const plain = plan => { const w = plan[0].length, d = plan.length; return new Field({ w, d, plan, top: [], fine: [[0, 0], [0, 0]], things: [] }); };
