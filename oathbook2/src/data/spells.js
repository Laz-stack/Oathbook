// Reads the spell lines and gives every spell as an object.
import A from './spells_a.js'; import B from './spells_b.js';
const SCH = { A: 'Abjuration', C: 'Conjuration', D: 'Divination', E: 'Enchantment', V: 'Evocation', I: 'Illusion', N: 'Necromancy', T: 'Transmutation' };
const CL = { B: 'Bard', C: 'Cleric', D: 'Druid', P: 'Paladin', R: 'Ranger', S: 'Sorcerer', K: 'Warlock', W: 'Wizard' };
const TIME = { A: 'Action', B: 'Bonus action', R: 'Reaction' }, LONG = { r: 'round', m: 'minute', h: 'hour', d: 'day' };
const span = t => { const m = /^(\d+)([rmhd])$/.exec(t); return m ? `${m[1]} ${LONG[m[2]]}${m[1] > 1 ? 's' : ''}` : t; };
export const dice = s => { const m = /^(\d+)(?:d(\d+))?(?:\+(\d+))?([a-z]*)$/.exec(s); return m && { n: +m[1], d: +m[2] || 1, plus: +m[3] || 0, type: m[4] }; };   // '3d6fire'
function app(text) {
  const o = { tags: new Set() };
  for (const t of text.split(' ')) {
    const [k, v] = t.split(':'), area = /^(sphere|cone|line|cube|cubeself|em|wall|range)(\d+)$/.exec(t);
    if (area && area[1] === 'range') o.range = +area[2]; else if (area) o.area = { shape: area[1], r: +area[2] };
    else if (v === undefined) o.tags.add(k); else if (['dmg', 'up', 'heal', 'dmg2', 'up2', 'tick', 'later', 'link', 'zdmg', 'zup', 'burn', 'temp'].includes(k)) o[k] = dice(v); else o[k] = /^\d+$/.test(v) ? +v : v;
  } return o;
}
export const SPELLS = {};
export function addSpells(text) {
  for (const l of text.trim().split('\n')) {
    const [name, lv, sch, cl, time, range, parts, dur, w, a, fx] = l.split('|'), c = dur[0] === 'c', t = time.replace('*', ''), d = c ? dur.slice(1) : dur;
    SPELLS[name] = { name, level: +lv, school: SCH[sch], classes: [...cl].map(x => CL[x]), time: TIME[t] || span(t), cast: t, ritual: time.includes('*'), range: { S: 'Self', T: 'Touch', U: 'Unlimited', '1mi': '1 mile' }[range] || range + ' ft', feet: range === 'S' ? 0 : range === 'T' ? 5 : range === 'U' ? 1e6 : range === '1mi' ? 5280 : +range, parts, conc: c, lasts: d === '0' ? 'At once' : d === 'd' ? 'Until dispelled' : span(d), dur: d, w, do: app(a), fx: fx.split('+').map(f => { const [kind, color, shape] = f.split(':'); return { kind, color, shape }; }) };
  }
}
addSpells(A); addSpells(B);
export const spellList = (cls, lv) => Object.values(SPELLS).filter(s => s.level === lv && (!cls || s.classes.includes(cls))).sort((a, b) => a.name.localeCompare(b.name));
