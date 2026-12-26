// The rules of the fight: dice, squares, spells. No graphics here, so it can be tested on its own.
// One square = 5 feet. A position is {x, y}: column and row, row 0 at the back.

// ---- dice: always the browser's random number generator
export const dice = { source: null };   // tests can put their own list of dice here
export function roll(sides) {
  if (dice.source) return dice.source(sides);
  const box = new Uint32Array(1), limit = Math.floor(2 ** 32 / sides) * sides;
  do crypto.getRandomValues(box); while (box[0] >= limit);
  return box[0] % sides + 1;
}
export const rollMany = (n, sides) => Array.from({ length: n }, () => roll(sides));
const sum = a => a.reduce((s, v) => s + v, 0);
// edge: 1 = advantage, -1 = disadvantage, 0 = normal
export function d20(bonus, edge = 0) {
  const rolls = edge ? [roll(20), roll(20)] : [roll(20)];
  const die = edge > 0 ? Math.max(...rolls) : edge < 0 ? Math.min(...rolls) : rolls[0];
  return { rolls, die, bonus, edge, total: die + bonus };
}

// ---- the map
export class Board {
  constructor(data) {
    this.w = data.w; this.d = data.d; this.top = data.top; this.fine = data.fine; this.res = 4;   // res = height points per square
    this.level = data.plan.map(r => [...r].map(c => c === 'w' ? 0 : +c));
    this.water = data.plan.map(r => [...r].map(c => c === 'w'));
    this.solid = data.plan.map(r => [...r].map(() => false));
    for (const [kind, x, y, , , blocks] of data.things) if (blocks) {
      if (kind === 'arch') { this.block(x - 1, y); this.block(x + 1, y); }   // you can walk through the arch
      else this.block(x, y);
      if (kind === 'campfire') this.fire = { x: Math.floor(x), y: Math.floor(y) };
    }
  }
  block(x, y) { x = Math.floor(x); y = Math.floor(y); if (this.inside(x, y)) this.solid[y][x] = true; }
  inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.d; }
  free(x, y) { return this.inside(x, y) && !this.solid[y][x]; }
  // exact ground height anywhere, in squares (x and y may be fractions)
  height(x, y) {
    const F = this.fine, r = this.res, a = Math.min(Math.max(x * r, 0), F[0].length - 1.001), b = Math.min(Math.max(y * r, 0), F.length - 1.001);
    const i = a | 0, j = b | 0, u = a - i, v = b - j;
    return (F[j][i] * (1 - u) + F[j][i + 1] * u) * (1 - v) + (F[j + 1][i] * (1 - u) + F[j + 1][i + 1] * u) * v;
  }
}
export const key = p => p.x + ',' + p.y;
export const same = (a, b) => a.x === b.x && a.y === b.y;
export const apart = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

// ---- the fight
export const HERO = { name: 'Mira', title: 'Elf Wizard, level 6', max: 38, dex: 2, con: 2, str: -1, dc: 15, speed: 6, slots: { 1: 4, 2: 3, 3: 3 }, staff: 2 };
export const GOBLIN = { name: 'Goblin', max: 10, ac: 15, dex: 2, str: -1, speed: 6, hit: 4 };
export const SPELLS = {
  fireball: { name: 'Fireball', level: 3, range: 30, radius: 4 },
  web: { name: 'Web', level: 2, range: 12, size: 4 },
  armor: { name: 'Mage Armor', level: 1 },
};

export class Fight {
  constructor(board, heroAt = { x: 5, y: 8 }, goblinsAt = [{ x: 9, y: 6 }, { x: 11, y: 5 }, { x: 10, y: 4 }]) {
    this.board = board; this.round = 1;
    this.hero = { id: 'hero', hero: true, name: HERO.name, pos: { ...heroAt }, hp: HERO.max, max: HERO.max, move: HERO.speed, action: true, slots: { ...HERO.slots }, armor: false, focus: false, held: false };
    this.goblins = goblinsAt.map((p, i) => ({ id: 'goblin' + (i + 1), name: 'Goblin ' + (i + 1), pos: { ...p }, hp: GOBLIN.max, max: GOBLIN.max, move: GOBLIN.speed, held: false }));
    this.webs = new Map();   // square -> 'web' or 'burning'
  }
  get heroAC() { return (this.hero.armor ? 13 : 10) + HERO.dex; }
  get alive() { return this.goblins.filter(g => g.hp > 0); }
  get over() { return this.hero.hp <= 0 ? 'lost' : this.alive.length ? '' : 'won'; }
  at(p) { return [this.hero, ...this.goblins].find(c => c.hp > 0 && same(c.pos, p)); }

  // cost of one step, in squares of movement. Webs and shallow water are Difficult Terrain (double).
  // Climbing up 5 feet costs 10 extra feet. Dropping down 5 feet costs nothing extra; more than 5 feet is not allowed here.
  step(a, b, who) {
    const B = this.board; if (!B.free(b.x, b.y)) return Infinity;
    const up = B.level[b.y][b.x] - B.level[a.y][a.x]; if (Math.abs(up) > 1) return Infinity;
    const other = this.at(b); if (other && other !== who && !!other.hero !== !!who.hero) return Infinity;
    if (other && other !== who && !who.webbed && this.webs.has(key(b))) return Infinity;   // nobody walks through a friend in a web: getting caught there would put two figures on one square
    const hard = B.water[b.y][b.x] || this.webs.has(key(b)) || (other && other !== who);
    return (hard ? 2 : 1) + (up > 0 ? 2 * up : 0);
  }
  // every square that can be reached: Map(square -> {cost, from, x, y})
  reach(who, budget, fear = 0) {
    const seen = new Map([[key(who.pos), { ...who.pos, cost: 0, real: 0, from: null }]]), open = [seen.get(key(who.pos))];
    while (open.length) {
      open.sort((a, b) => a.cost - b.cost); const c = open.shift(); if (c.done) continue; c.done = true;
      for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) {
        if (!dx && !dy) continue; const n = { x: c.x + dx, y: c.y + dy }, s = this.step(c, n, who); if (s === Infinity) continue;
        const cost = c.cost + s + (fear && this.webs.has(key(n)) ? fear : 0), real = c.real + s, old = seen.get(key(n));
        if (cost <= budget && (!old || cost < old.cost)) { const node = { ...n, cost, real, from: c }; seen.set(key(n), node); open.push(node); }
      }
    }
    return seen;
  }
  canStop(p, who) { const o = this.at(p); return !o || o === who; }
  static path(node) { const out = []; for (let n = node; n; n = n.from) out.unshift({ x: n.x, y: n.y, cost: n.real }); return out; }

  // ---- damage and saving throws
  save(who, bonus, dc, held = who.held) { const r = d20(bonus, held ? -1 : 0); return { ...r, dc, ok: r.total >= dc }; }
  hurt(who, amount) {
    who.hp = Math.max(0, who.hp - amount); const out = { amount, down: who.hp === 0 };
    if (who.hero && this.hero.focus && amount > 0) {   // concentration on Web
      if (out.down) out.lostFocus = true;
      else { const dc = Math.min(30, Math.max(10, Math.floor(amount / 2))); out.focus = this.save(who, HERO.con, dc, false); out.lostFocus = !out.focus.ok; }
      if (out.lostFocus) this.dropWeb();
    }
    if (out.down) who.held = false;
    return out;
  }
  dropWeb() { this.hero.focus = false; this.webs.clear(); for (const c of [this.hero, ...this.goblins]) c.held = false; }
  spend(spell) { const L = SPELLS[spell].level; if (!this.hero.action || this.hero.slots[L] < 1) return false; this.hero.slots[L]--; this.hero.action = false; return true; }

  // ---- spells. A spell point is a corner between squares, so it can be a whole number of squares from the edge.
  far(point) { const h = this.hero.pos; return Math.max(Math.abs(point.x - h.x - .5), Math.abs(point.y - h.y - .5)); }
  inRange(spell, point) { return this.far(point) <= SPELLS[spell].range + .5; }
  blast(point) {   // squares inside the 20-foot radius (the middle of the square must be inside)
    const out = [], B = this.board, h0 = B.height(point.x, point.y), R = SPELLS.fireball.radius;
    for (let y = 0; y < B.d; y++) for (let x = 0; x < B.w; x++) { const dx = x + .5 - point.x, dy = y + .5 - point.y, dz = B.top[y][x] - h0; if (Math.hypot(dx, dy, dz) <= R) out.push({ x, y }); }
    return out;
  }
  webArea(point) { const out = [], n = SPELLS.web.size / 2; for (let y = point.y - n; y < point.y + n; y++) for (let x = point.x - n; x < point.x + n; x++) if (this.board.inside(x, y)) out.push({ x, y }); return out; }
  fireball(point) {
    if (!this.inRange('fireball', point) || !this.spend('fireball')) return null;
    const rolls = rollMany(8, 6), total = sum(rolls), area = new Set(this.blast(point).map(key)), hits = [];
    for (const c of [this.hero, ...this.goblins]) if (c.hp > 0 && area.has(key(c.pos))) {
      const save = this.save(c, c.hero ? HERO.dex : GOBLIN.dex, HERO.dc); hits.push({ who: c, save, ...this.hurt(c, save.ok ? Math.floor(total / 2) : total) });
    }
    const lit = []; for (const k of this.webs.keys()) if (area.has(k)) { this.webs.set(k, 'burning'); lit.push(k); }
    return { rolls, total, hits, lit };
  }
  mageArmor() { if (!this.spend('armor')) return null; this.hero.armor = true; return { ac: this.heroAC }; }
  web(point) {
    if (!this.inRange('web', point) || !this.spend('web')) return null;
    this.dropWeb(); this.hero.focus = true; const area = this.webArea(point); for (const p of area) this.webs.set(key(p), 'web');
    const f = this.board.fire, lit = f && this.webs.has(key(f)) ? [key(f)] : []; for (const k of lit) this.webs.set(k, 'burning');   // a campfire burns the web around it
    return { area, lit };     // creatures make their saving throw when they start their turn there or walk in
  }
  staff(goblin) {
    if (!this.hero.action || apart(this.hero.pos, goblin.pos) > 1) return null; this.hero.action = false;
    return this.strike(HERO.staff, GOBLIN.ac, [6], -1, goblin, this.hero.held, goblin.held);
  }
  strike(bonus, ac, sides, plus, target, attackerHeld, targetHeld, extra) {
    const edge = (targetHeld ? 1 : 0) - (attackerHeld ? 1 : 0), r = d20(bonus, edge), crit = r.die === 20, hit = crit || (r.die !== 1 && r.total >= ac), out = { ...r, ac, hit, crit, target };
    if (hit) { const n = crit ? 2 : 1; out.dice = sides.flatMap(s => rollMany(n, s)); if (extra && edge > 0) out.dice.push(...rollMany(n, extra)); Object.assign(out, this.hurt(target, Math.max(0, sum(out.dice) + plus))); }
    return out;
  }
  // walking into a web: first time on a turn, Dexterity save or Restrained
  enterWeb(who) { const save = this.save(who, who.hero ? HERO.dex : GOBLIN.dex, HERO.dc); who.webbed = true; if (!save.ok) { who.held = true; who.move = 0; } return save; }
  breakFree(who) { const r = d20(who.hero ? HERO.str : GOBLIN.str), ok = r.total >= HERO.dc; if (ok) who.held = false; return { ...r, dc: HERO.dc, ok }; }
  moveHero(node) { return this.walk(this.hero, Fight.path(node)); }
  walk(who, path) {   // walks square by square and stops if a web catches the walker
    const steps = [path[0]]; let used = 0;
    for (let i = 1; i < path.length; i++) {
      const c = this.step(path[i - 1], path[i], who); used += c; who.move -= c; who.pos = { x: path[i].x, y: path[i].y }; steps.push(path[i]);
      if (this.webs.get(key(who.pos)) && !who.webbed) { const save = this.enterWeb(who); if (!save.ok) return { steps, used, save }; steps.save = save; }
    }
    return { steps, used, save: steps.save };
  }

  // ---- turns
  startTurn(who) {
    who.move = who.hero ? HERO.speed : GOBLIN.speed; who.webbed = false; const out = {}, web = this.webs.get(key(who.pos));
    if (who.hero) { who.action = true; }
    if (web === 'burning') { const d = rollMany(2, 4); out.fire = { dice: d, ...this.hurt(who, sum(d)) }; if (who.hp <= 0) return out; }
    if (web && this.webs.get(key(who.pos)) && !who.held) out.save = this.enterWeb(who);
    if (web) who.webbed = true;   // already inside: moving on in the same web is not entering it again
    if (who.held) who.move = 0;
    return out;
  }
  // burning webs are gone at the start of the hero's next turn (one round)
  newRound() { this.round++; const gone = []; for (const [k, v] of this.webs) if (v === 'burning') { this.webs.delete(k); gone.push(k); }
    for (const c of [this.hero, ...this.goblins]) if (c.held && !this.webs.has(key(c.pos))) c.held = false; if (!this.webs.size) this.hero.focus = false; return gone; }
  // what one goblin does: a list of things that happened, in order
  *goblinTurn(g) {
    const start = this.startTurn(g); if (start.fire) yield { type: 'fire', ...start.fire }; if (g.hp <= 0) return; if (start.save) yield { type: 'web', save: start.save };
    let acted = false;
    if (g.held) { const r = this.breakFree(g); acted = true; if (r.ok) g.move = GOBLIN.speed; yield { type: 'free', ...r }; if (!r.ok) return; }
    if (apart(g.pos, this.hero.pos) > 1 || !this.canHit(g)) {
      const all = this.reach(g, 999, 8), near = [...all.values()].filter(n => apart(n, this.hero.pos) === 1 && Math.abs(this.board.level[n.y][n.x] - this.board.level[this.hero.pos.y][this.hero.pos.x]) < 2 && this.canStop(n, g)).sort((a, b) => a.cost - b.cost)[0];
      if (near) {
        const path = Fight.path(near); let n = path.length - 1; while (n > 0 && (path[n].cost > g.move || !this.canStop(path[n], g))) n--;
        if (n > 0) yield { type: 'walk', ...this.walk(g, path.slice(0, n + 1)) };
      }
    }
    if (!acted && apart(g.pos, this.hero.pos) <= 1 && this.canHit(g)) yield { type: 'strike', ...this.strike(GOBLIN.hit, this.heroAC, [6], 2, this.hero, g.held, this.hero.held, 4) };
  }
  canHit(g) { const L = this.board.level; return Math.abs(L[g.pos.y][g.pos.x] - L[this.hero.pos.y][this.hero.pos.x]) < 2; }
}
