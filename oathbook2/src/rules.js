// The battle map in squares: heights, water and what blocks. One square = 5 feet. A position is {x, y}: column and row, row 0 at the back.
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
