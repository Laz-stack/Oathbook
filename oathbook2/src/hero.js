// A hero: which choices there are to make, and every number that follows from them. No graphics here.
// A hero is plain data (it is saved as it is): choices live in hero.pick, everything else is worked out by sheet().
import { ABIL, SKILLS, LANGUAGES, RARE_LANGUAGES, SPECIES, BACKGROUNDS, FEATS, STYLES, BOONS, WEAPONS, ARMOR, TOOLS, mod, prof } from './data/core.js';
import { CLASSES, MANEUVERS, METAMAGIC, INVOCATIONS, pactSlots, cantrips, metaCount, invocationCount, maneuverCount, featLevels } from './data/classes.js';
import { SPELLS, spellList } from './data/spells.js';

export const ABILS = Object.keys(ABIL), LOOK0 = { body: 'a', skin: 2, hair: 0, hairColor: 2, face: 0, eyes: 0, beard: 0, main: 0, second: 0 };
export const FIXED = [15, 14, 13, 12, 10, 8], POINTS = 27, COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
const ALLFEATS = { ...FEATS, ...BOONS }, up = (a, n) => a.slice(0, n), uniq = a => [...new Set(a)];
export const newId = () => Date.now().toString(36) + crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
export const newHero = () => ({ v: 1, id: newId(), name: '', cls: '', species: '', bg: '', level: 1, xp: 0, base: null, how: '', pick: {}, look: { ...LOOK0 }, story: '', align: '', items: null, equip: {}, gp: 0, hp: null, temp: 0, used: {}, made: Date.now() });

export const subOf = h => CLASSES[h.cls]?.sub[h.pick.sub?.[0]];
const lineOf = h => SPECIES[h.species]?.lines?.[h.pick.line?.[0]];
// every feat the hero has: [name, where it came from]
export function featsOf(h) {
  const out = []; if (h.bg) out.push([BACKGROUNDS[h.bg].feat, 'bg']); if (h.species === 'Human' && h.pick['feat:human']) out.push([h.pick['feat:human'][0], 'human']);
  for (const l of h.cls ? featLevels(h.cls) : []) if (l <= h.level && h.pick['feat:' + l]) out.push([h.pick['feat:' + l][0], '' + l]);
  if (h.pick['feat:inv']) out.push([h.pick['feat:inv'][0], 'inv']); return out.filter(f => f[0]);
}
export function tagsOf(h) {
  const t = {}; for (const [n] of featsOf(h)) Object.assign(t, ALLFEATS[n]?.tag); for (const s of [...(h.pick.style || []), ...(h.pick.style2 || [])]) Object.assign(t, STYLES[s]?.tag);
  for (const [, , g, lv] of (SPECIES[h.species]?.traits || []).map(x => [...x, x[2]?.lv])) if (!lv || lv <= h.level) Object.assign(t, g); return t;
}
export const speedFeat = h => featsOf(h).reduce((s, [n]) => s + (ALLFEATS[n]?.tag.speed || 0), 0);

// ability scores with everything added
export function scores(h) {
  const s = { ...(h.base || { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }) }; const add = (a, n, cap = 20) => { if (a) s[a] = Math.max(s[a], Math.min(cap, s[a] + n)); };
  if (h.pick.boost?.[0]) { if (h.pick.boost.length === 3) h.pick.boost.forEach(a => add(a, 1)); else { add(h.pick.boost[0], 2); add(h.pick.boost[1], 1); } }
  for (const [n, src] of featsOf(h)) { const F = ALLFEATS[n], p = h.pick['ab:' + src]; if (!F?.ab || !p) continue; if (F.two) p.length === 1 || p[0] === p[1] ? add(p[0], 2) : p.forEach(a => add(a, 1)); else add(p[0], 1, F.boon ? 30 : 20); }
  if (h.level >= 20) { if (h.cls === 'Barbarian') { add('str', 4, 25); add('con', 4, 25); } if (h.cls === 'Monk') { add('dex', 4, 25); add('wis', 4, 25); } } return s;
}
// ---- training
export function armorTraining(h) {
  const C = CLASSES[h.cls], a = new Set(C?.armor || []), t = tagsOf(h); if (h.pick.order?.[0] === 'Protector') a.add('heavy'); if (h.pick.order?.[0] === 'Warden') a.add('medium'); if (h.pick.sub?.[0] === 'College of Valor') { a.add('medium'); a.add('shield'); }
  for (const [n] of featsOf(h)) { const g = ALLFEATS[n]?.tag; if (g?.armor) a.add(g.armor); if (g?.shield) a.add('shield'); } void t; return a;
}
export function canWield(h, w) {
  const W = WEAPONS[w], C = CLASSES[h.cls]; if (!W) return true; if (W.cat === 'S' || C?.martial || ['Protector', 'Warden'].includes(h.pick.order?.[0]) || h.pick.sub?.[0] === 'College of Valor' || tagsOf(h).martial) return true;
  if (C?.lightMartial) return W.props.includes('light') && !W.ranged; if (C?.fineMartial) return W.props.includes('light') || W.props.includes('finesse'); return false;
}
// ---- slots
const table = (T, lv) => T?.[lv - 1] || [];
export const caster = h => { const C = CLASSES[h.cls], S = subOf(h); if (C?.cast) return { ab: C.cast, list: h.cls, slots: C.slots, prep: C.prep, can: C.can, pact: C.pact, book: C.book }; if (S?.cast && h.level >= 3) return { ab: S.cast, list: S.list, slots: S.slots, prep: S.prep, can: S.can }; return null; };
export function slotsOf(h) { const c = caster(h), o = {}; if (!c) return o; if (c.pact) { const p = pactSlots(h.level); o[p.l] = p.n; } else table(c.slots, h.level).forEach((n, i) => { o[i + 1] = n; }); return o; }
export const topSlot = h => Math.max(0, ...Object.keys(slotsOf(h)).map(Number));
export const TOP = 9;   // highest spell level the app knows

// ---- all choices, in the order they are asked. {id, page, label, hint, n, from:[...] , many}
const FAV = { Bard: ['Vicious Mockery', 'Minor Illusion', 'Starry Wisp', 'Healing Word', 'Dissonant Whispers', 'Faerie Fire', "Tasha's Hideous Laughter", 'Thunderwave', 'Shatter', 'Hold Person', 'Invisibility', 'Hypnotic Pattern', 'Mass Healing Word'], Cleric: ['Sacred Flame', 'Guidance', 'Toll the Dead', 'Light', 'Bless', 'Cure Wounds', 'Guiding Bolt', 'Healing Word', 'Shield of Faith', 'Spiritual Weapon', 'Aid', 'Hold Person', 'Spirit Guardians', 'Revivify', 'Mass Healing Word'], Druid: ['Produce Flame', 'Shillelagh', 'Thorn Whip', 'Starry Wisp', 'Entangle', 'Healing Word', 'Faerie Fire', 'Thunderwave', 'Cure Wounds', 'Moonbeam', 'Flaming Sphere', 'Spike Growth', 'Call Lightning', 'Conjure Animals', 'Sleet Storm'], Paladin: ['Bless', 'Cure Wounds', 'Shield of Faith', 'Searing Smite', 'Heroism', 'Aid', 'Magic Weapon', 'Shining Smite', 'Lesser Restoration'], Ranger: ['Cure Wounds', 'Ensnaring Strike', 'Hail of Thorns', 'Goodberry', 'Fog Cloud', 'Pass without Trace', 'Spike Growth', 'Aid', 'Silence'], Sorcerer: ['Fire Bolt', 'Ray of Frost', 'Shocking Grasp', 'Light', 'Mage Hand', 'Chromatic Orb', 'Magic Missile', 'Shield', 'Burning Hands', 'Scorching Ray', 'Misty Step', 'Mirror Image', 'Fireball', 'Lightning Bolt', 'Fly', 'Haste'], Warlock: ['Eldritch Blast', 'Minor Illusion', 'Chill Touch', 'Hex', 'Armor of Agathys', 'Hellish Rebuke', 'Arms of Hadar', 'Misty Step', 'Hold Person', 'Mirror Image', 'Hunger of Hadar', 'Counterspell', 'Fly', 'Fear'], Wizard: ['Fire Bolt', 'Ray of Frost', 'Mage Hand', 'Light', 'Shocking Grasp', 'Magic Missile', 'Mage Armor', 'Shield', 'Sleep', 'Thunderwave', 'Detect Magic', 'Burning Hands', 'Web', 'Misty Step', 'Scorching Ray', 'Mirror Image', 'Fireball', 'Counterspell', 'Haste', 'Fly', 'Lightning Bolt'] };
const prefer = (list, cls) => { const f = FAV[cls] || [], quiet = x => SPELLS[x]?.do.tags.has('story') ? 1 : 0; return [...f.filter(x => list.includes(x)), ...list.filter(x => !f.includes(x)).sort((a, b) => quiet(a) - quiet(b))]; };   // the best ones first, story spells last
const spellNames = (cls, lo, hi) => { const o = []; for (let l = lo; l <= hi; l++) o.push(...spellList(cls, l).map(s => s.name)); return o; };
export function always(h) {   // spells that are ready without choosing them: name -> free uses per long rest (0 = only with a slot)
  const o = {}, put = (n, free = 0) => { if (SPELLS[n]) o[n] = Math.max(o[n] || 0, free); }, C = CLASSES[h.cls], S = subOf(h), lv = h.level, L = lineOf(h), Sp = SPECIES[h.species], m = scores(h);
  for (const n of C?.always || []) put(n); if (h.cls === 'Paladin') { if (lv >= 2) put('Divine Smite', 1); if (lv >= 5) put('Find Steed', 1); } if (h.cls === 'Ranger') put("Hunter's Mark", lv < 5 ? 2 : lv < 9 ? 3 : lv < 13 ? 4 : lv < 17 ? 5 : 6);
  for (const n of Sp?.cantrip || []) put(n); for (const n of L?.cantrip || []) put(n); for (const n of L?.always || []) put(n, prof(lv)); if (L?.l3 && lv >= 3) put(L.l3, 1); if (L?.l5 && lv >= 5) put(L.l5, 1);
  if (S && lv >= 3) { for (const [l, a] of Object.entries(S.spells || {})) if (+l <= lv) a.forEach(n => put(n)); const land = S.land?.[h.pick.land?.[0]]; for (const [l, a] of Object.entries(land || {})) if (+l <= lv) a.forEach(n => put(n)); for (const n of S.canAlways || []) put(n); }
  const sub = h.pick.sub?.[0], w = k => Math.max(1, mod(m[k])); if (lv >= 3) { if (sub === 'Archfey Patron') put('Misty Step', w('cha')); if (sub === 'Circle of the Stars') put('Guiding Bolt', w('wis')); if (sub === 'Warrior of Shadow') { put('Minor Illusion'); put('Darkness'); } if (sub === 'Warrior of the Elements') put('Elementalism'); if (sub === 'Path of the Wild Heart') { put('Beast Sense'); put('Speak with Animals'); } } if (sub === 'Abjurer' && lv >= 10) { put('Counterspell'); put('Dispel Magic'); } if (sub === 'Great Old One Patron' && lv >= 10) put('Hex'); if (sub === 'Fey Wanderer' && lv >= 11) put('Summon Fey', 1);
  for (const [n, src] of featsOf(h)) { const F = ALLFEATS[n]; for (const s of F?.tag.spells || []) put(s, 1); for (const s of F?.tag.cantrips || []) put(s); for (const s of h.pick['fc:' + src] || []) put(s); for (const s of h.pick['fs:' + src] || []) put(s, 1); }
  const inv = h.pick.inv || []; for (const [i, s] of [['Armor of Shadows', 'Mage Armor'], ['Fiendish Vigor', 'False Life'], ['Mask of Many Faces', 'Disguise Self'], ['Misty Visions', 'Silent Image'], ['Otherworldly Leap', 'Jump'], ['Master of Myriad Forms', 'Alter Self'], ['Ascendant Step', 'Levitate'], ['Whispers of the Grave', 'Speak with Dead'], ['Visions of Distant Realms', 'Arcane Eye']]) if (inv.includes(i)) put(s, 99); if (inv.includes('Pact of the Chain')) put('Find Familiar', 99); for (const s of h.pick.tome || []) put(s, SPELLS[s]?.level ? 1 : 0);
  for (const s of h.pick.styleCan || []) put(s); return o;
}
export function skillsOf(h) { const s = new Set(h.bg ? BACKGROUNDS[h.bg].skills : []); for (const k of ['skill', 'skill:species', 'skill:lore', 'skill:bar', 'skill:bm', 'skill:fey', ...Object.keys(h.pick).filter(k => k.startsWith('sk:'))]) for (const x of h.pick[k] || []) if (SKILLS[x]) s.add(x); if (h.pick.sub?.[0] === 'Warrior of Mercy') { s.add('Insight'); s.add('Medicine'); } if (tagsOf(h).allSkills) Object.keys(SKILLS).forEach(x => s.add(x)); return s; }
export function needs(h) {
  const q = [], P = h.pick, ask = (id, page, label, n, from, o = {}) => { if (n > 0 && from.length) q.push({ id, page, label, n: Math.min(n, from.length), from, ...o }); }, C = CLASSES[h.cls], lv = h.level, Sp = SPECIES[h.species], B = BACKGROUNDS[h.bg], S = subOf(h);
  if (Sp) { if (Sp.sizes.length > 1) ask('size', 'species', 'Size', 1, Sp.sizes); if (Sp.lines) ask('line', 'species', Sp.lineName, 1, Object.keys(Sp.lines), { kind: 'line' }); if (Sp.castPick) ask('castab', 'species', 'Ability for these spells', 1, ['int', 'wis', 'cha'], { kind: 'abil' }); }
  if (B) { ask('boost', 'bg', 'Raise abilities: first +2, second +1 (or pick all three for +1 each)', 3, B.ab, { kind: 'abil', min: 2 }); if (Array.isArray(B.tool)) ask('tool', 'bg', 'Tool you know', 1, B.tool); }
  if (C) {
    const have = skillsOf(h), free = (id, list) => list.filter(s => !have.has(s) || (P[id] || []).includes(s)), any = Object.keys(SKILLS);
    ask('skill', 'skills', `${h.cls} skills`, C.n, free('skill', C.skills === 'any' ? any : C.skills), { kind: 'skill' });
    const tr = Sp?.traits.find(t => t[2].skillPick); if (tr) ask('skill:species', 'skills', tr[0], 1, free('skill:species', tr[2].skillPick === 'any' ? any : tr[2].skillPick), { kind: 'skill' });
    if (Sp === SPECIES.Human) ask('feat:human', 'skills', 'Extra origin feat', 1, Object.keys(FEATS).filter(f => FEATS[f].o && (!B || f !== B.feat)), { kind: 'feat' });
    ask('lang', 'skills', 'Languages (you also speak Common)', 2, [...LANGUAGES], { kind: 'word' });
    if (h.cls === 'Rogue') ask('lang2', 'skills', 'One more language', 1, [...LANGUAGES, ...RARE_LANGUAGES].filter(l => !(P.lang || []).includes(l) && l !== "Thieves' Cant"), { kind: 'word' }); if (h.cls === 'Ranger' && lv >= 2) ask('lang2', 'skills', 'Two more languages', 2, [...LANGUAGES, ...RARE_LANGUAGES].filter(l => !(P.lang || []).includes(l)), { kind: 'word' });
    const O = C.pick?.[1]; if (O) ask('order', 'class', O[0], 1, Object.keys(O[1]), { kind: 'why', why: O[1] }); const O7 = C.pick?.[7]; if (O7 && lv >= 7) ask('fury', 'class', O7[0], 1, Object.keys(O7[1]), { kind: 'why', why: O7[1] });
    if (C.style || (lv >= 2 && ['Paladin', 'Ranger'].includes(h.cls))) { const extra = h.cls === 'Paladin' ? ['Blessed Warrior (2 cleric cantrips)'] : h.cls === 'Ranger' ? ['Druidic Warrior (2 druid cantrips)'] : []; ask('style', 'class', 'Fighting style', 1, [...Object.keys(STYLES), ...extra], { kind: 'style' }); if (/cantrips/.test(P.style?.[0] || '')) ask('styleCan', 'spells', 'Cantrips from your fighting style', 2, spellNames(h.cls === 'Paladin' ? 'Cleric' : 'Druid', 0, 0), { kind: 'spell' }); }
    if (P.sub?.[0] === 'Champion' && lv >= 7) ask('style2', 'class', 'Second fighting style', 1, Object.keys(STYLES).filter(s => s !== P.style?.[0]), { kind: 'style' });
    if (lv >= 3) ask('sub', 'class', 'Subclass', 1, Object.keys(C.sub), { kind: 'sub' });
    if (S && lv >= 3) { if (S.land) ask('land', 'class', 'Your land', 1, Object.keys(S.land)); if (S.lines) ask('dragon', 'class', S.lineName, 1, S.lines); if (P.sub[0] === 'Hunter') ask('prey', 'class', "Hunter's Prey", 1, ['Colossus Slayer', 'Horde Breaker']); if (P.sub[0] === 'College of Lore') ask('skill:lore', 'skills', 'College of Lore skills', 3, free('skill:lore', any), { kind: 'skill' }); if (P.sub[0] === 'Battle Master') { ask('man', 'class', 'Maneuvers', maneuverCount(lv), Object.keys(MANEUVERS), { kind: 'why', why: MANEUVERS }); ask('skill:bm', 'skills', 'Student of War', 1, free('skill:bm', C.skills), { kind: 'skill' }); } if (P.sub[0] === 'Fey Wanderer') ask('skill:fey', 'skills', 'Otherworldly Glamour', 1, free('skill:fey', ['Deception', 'Performance', 'Persuasion']), { kind: 'skill' }); }
    if (h.cls === 'Barbarian' && lv >= 3) ask('skill:bar', 'skills', 'Primal Knowledge', 1, free('skill:bar', C.skills), { kind: 'skill' });
    if (C.mastery) ask('mastery', 'class', 'Weapons you master', C.mastery[Math.min(lv, C.mastery.length) - 1], Object.keys(WEAPONS).filter(w => canWield(h, w) && (h.cls !== 'Barbarian' || !WEAPONS[w].ranged)), { kind: 'weapon' });
    if (lv >= 2 && h.cls === 'Sorcerer') ask('meta', 'class', 'Metamagic', metaCount(lv), Object.keys(METAMAGIC), { kind: 'why', why: Object.fromEntries(Object.entries(METAMAGIC).map(([k, v]) => [k, `${v[1]} (${v[0]} point${v[0] > 1 ? 's' : ''})`])) });
    if (h.cls === 'Warlock') { ask('inv', 'class', 'Eldritch Invocations', invocationCount(lv), Object.keys(INVOCATIONS).filter(i => INVOCATIONS[i][0] <= lv && (!INVOCATIONS[i][2] || (P.inv || []).includes(INVOCATIONS[i][2]))), { kind: 'why', why: Object.fromEntries(Object.entries(INVOCATIONS).map(([k, v]) => [k, v[1]])) }); if (P.inv?.includes('Lessons of the First Ones')) ask('feat:inv', 'class', 'Origin feat from your patron', 1, Object.keys(FEATS).filter(f => FEATS[f].o), { kind: 'feat' }); if (P.inv?.includes('Pact of the Tome')) ask('tome', 'spells', 'Pact of the Tome: 3 cantrips and 2 rituals', 5, [...spellNames(null, 0, 0), ...spellNames(null, 1, 1).filter(s => SPELLS[s].ritual)], { kind: 'spell' }); }
    const ex = { Rogue: [[1, 2], [6, 2]], Bard: [[2, 2], [9, 2]], Ranger: [[2, 1], [9, 2]], Wizard: [[2, 1]] }[h.cls] || [], exN = ex.filter(e => e[0] <= lv).reduce((s, e) => s + e[1], 0); if (exN) ask('expert', 'skills', 'Expertise: double your bonus', exN, [...have].filter(s => h.cls !== 'Wizard' || ['Arcana', 'History', 'Investigation', 'Medicine', 'Nature', 'Religion'].includes(s)), { kind: 'skill' });
    for (const l of featLevels(h.cls)) if (l <= lv) ask('feat:' + l, 'class', `Level ${l}: feat`, 1, featChoices(h, l), { kind: 'feat' });
  }
  for (const [n, src] of featsOf(h)) {
    const F = ALLFEATS[n]; if (!F) continue; const page = src === 'human' || src === 'bg' ? 'skills' : 'class';
    if (F.ab) { if (F.two) ask('ab:' + src, page, `${n}: tap one ability for +2, or two for +1 each`, 2, F.ab, { kind: 'abil', min: 1 }); else ask('ab:' + src, page, `${n}: ability +1`, 1, F.ab.filter(a => n !== 'Resilient' || !CLASSES[h.cls]?.saves.includes(a)), { kind: 'abil' }); }
    if (F.mi) { ask('fc:' + src, 'spells', `${n}: cantrips`, 2, prefer(spellNames(F.mi, 0, 0), F.mi), { kind: 'spell' }); ask('fs:' + src, 'spells', `${n}: level 1 spell`, 1, prefer(spellNames(F.mi, 1, 1), F.mi), { kind: 'spell' }); ask('fa:' + src, 'spells', `${n}: ability`, 1, ['int', 'wis', 'cha'], { kind: 'abil' }); }
    if (F.tag.pickSchool) ask('fs:' + src, 'spells', `${n}: level 1 spell`, 1, spellNames(null, 1, 1).filter(s => F.tag.pickSchool.includes(SPELLS[s].school)), { kind: 'spell' });
    if (F.tag.skills3) ask('sk:' + src, 'skills', 'Skilled: three more', 3, [...Object.keys(SKILLS).filter(s => !skillsOf(h).has(s) || (P['sk:' + src] || []).includes(s)), "Thieves' Tools", 'Herbalism Kit', 'Disguise Kit'], { kind: 'skill' });
    if (F.tag.skillExpert) { ask('sk:' + src, 'skills', 'Skill Expert: one more skill', 1, Object.keys(SKILLS).filter(s => !skillsOf(h).has(s) || (P['sk:' + src] || []).includes(s)), { kind: 'skill' }); ask('ex:' + src, 'skills', 'Skill Expert: expertise', 1, [...skillsOf(h)].filter(s => !(P.expert || []).includes(s)), { kind: 'skill' }); }
    if (n === 'Elemental Adept') ask('el:' + src, 'class', 'Elemental Adept: element', 1, ['acid', 'cold', 'fire', 'lightning', 'thunder']); if (F.tag.mastery) ask('ma:' + src, 'class', 'Weapon Master: weapon', 1, Object.keys(WEAPONS).filter(w => canWield(h, w)), { kind: 'weapon' });
  }
  const c = caster(h); if (c) {
    const top = topSlot(h), A = always(h), not = list => list.filter(s => !(s in A)); let nc = c.can ? cantrips(c.can, lv) : 0; if (['Thaumaturge', 'Magician'].includes(P.order?.[0])) nc++; ask('cantrip', 'spells', 'Cantrips: cast as often as you like', nc, prefer(not(spellNames(c.list, 0, 0)), c.list), { kind: 'spell' });
    let pool = spellNames(c.list, 1, Math.min(top, TOP)); if (h.cls === 'Bard' && lv >= 10) pool = uniq([...pool, ...['Cleric', 'Druid', 'Wizard'].flatMap(k => spellNames(k, 1, Math.min(top, TOP)))]);
    if (c.book) { const n = 6 + 2 * (lv - 1) + (S?.school && lv >= 3 ? 2 + Math.max(0, top - 2) : 0); ask('book', 'spells', 'Your spellbook', n, prefer(pool, c.list), { kind: 'spell' }); pool = P.book || []; }
    ask('prep', 'spells', 'Spells ready to cast', table(c.prep.map(x => [x]), lv)[0] || 0, prefer(not(pool), c.list), { kind: 'spell' });
    if (P.sub?.[0] === 'College of Lore' && lv >= 6) ask('lore', 'spells', 'Magical Discoveries', 2, uniq(['Cleric', 'Druid', 'Wizard'].flatMap(k => spellNames(k, 0, Math.min(top, TOP)))).filter(s => !(P.prep || []).includes(s)), { kind: 'spell' });
    if (c.pact) for (const [l, x] of [[11, 6], [13, 7], [15, 8], [17, 9]]) if (lv >= l) ask('arc' + x, 'spells', `Mystic Arcanum: level ${x}`, 1, spellNames('Warlock', x, x), { kind: 'spell' });
    if (h.cls === 'Wizard' && lv >= 18) { ask('master1', 'spells', 'Spell Mastery: level 1', 1, (P.book || []).filter(s => SPELLS[s].level === 1), { kind: 'spell' }); ask('master2', 'spells', 'Spell Mastery: level 2', 1, (P.book || []).filter(s => SPELLS[s].level === 2), { kind: 'spell' }); if (lv >= 20) ask('sign', 'spells', 'Signature Spells', 2, (P.book || []).filter(s => SPELLS[s].level === 3), { kind: 'spell' }); }
  } return q;
}
export function featChoices(h, lv) {
  const s = scores({ ...h, pick: Object.fromEntries(Object.entries(h.pick).filter(([k]) => k !== 'feat:' + lv && k !== 'ab:' + lv)) }), a = armorTraining(h), had = featsOf(h).filter(f => f[1] !== '' + lv).map(f => f[0]), ok = ([n, F]) => { if (F.o) return false; if (!F.rep && had.includes(n)) return false; const p = F.pre; if (!p) return true; if (p === 'spells') return !!caster(h) || Object.keys(always(h)).length > 0; if (typeof p === 'string') return a.has(p); return p[0].some(x => s[x] >= p[1]); };
  const main = Object.entries(FEATS).filter(ok).map(f => f[0]); return lv >= 19 ? [...Object.keys(BOONS), ...main] : main.sort((x, y) => (y === 'Ability Score Improvement') - (x === 'Ability Score Improvement'));
}
export const done = (h, q) => { const n = (h.pick[q.id] || []).filter(x => q.from.includes(x)).length; return n >= (q.min ?? q.n) && n <= q.n; };
export const missing = h => [...(!h.species ? ['species'] : []), ...(!h.cls ? ['class'] : []), ...(!h.bg ? ['bg'] : []), ...(!h.base ? ['abil'] : []), ...needs(h).filter(q => !done(h, q)).map(q => q.id)];
// takes away choices that no longer fit (after changing class, level…)
export function tidy(h) { for (let i = 0; i < 4; i++) { const Q = needs(h), ids = new Set(Q.map(q => q.id)); let ch = false; for (const k of Object.keys(h.pick)) if (!ids.has(k) && !k.startsWith('gear')) { delete h.pick[k]; ch = true; } for (const q of Q) { const p = h.pick[q.id]; if (!p) continue; const ok = p.filter(x => q.from.includes(x)).slice(0, q.n); if (ok.length !== p.length) { h.pick[q.id] = ok; ch = true; } } if (!ch) break; } return h; }

// ---- "choose for me"
const WEAPON_FAV = { Barbarian: ['Greataxe', 'Handaxe', 'Warhammer', 'Javelin'], Fighter: ['Greatsword', 'Flail', 'Javelin', 'Longbow', 'Longsword', 'Shortsword'], Paladin: ['Longsword', 'Javelin'], Ranger: ['Longbow', 'Shortsword', 'Scimitar'], Rogue: ['Dagger', 'Shortsword', 'Shortbow'] };
const GOOD = { sub: null, 'feat:human': ['Tough', 'Alert', 'Lucky'], line: ['Wood Elf', 'High Elf', 'Red', 'Gold', 'Stone', 'Infernal', 'Forest Gnome'], style: { Fighter: ['Great Weapon Fighting', 'Defense'], Paladin: ['Defense', 'Dueling'], Ranger: ['Archery'] }, inv: ['Pact of the Tome', 'Agonizing Blast', 'Armor of Shadows', 'Repelling Blast', 'Eldritch Mind', "Devil's Sight"], meta: ['Quickened Spell', 'Empowered Spell', 'Twinned Spell', 'Heightened Spell'], man: ['Trip Attack', 'Precision Attack', 'Menacing Attack', 'Riposte', 'Pushing Attack'], order: ['Protector', 'Magician'] };
export function autofill(h, rnd = Math.random, only) {
  const mix = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }, key = CLASSES[h.cls]?.cast || CLASSES[h.cls]?.key[0];
  if (!h.base && h.cls && (!only || only === 'abil')) { h.base = { ...CLASSES[h.cls].array }; h.how = 'fixed'; }
  for (let i = 0, guard = 0; i < 9 && guard++ < 400; i++) {
    const open = needs(h).filter(q => (!only || q.page === only) && !done(h, q)); if (!open.length) break; const q = open[0], p = (h.pick[q.id] || []).filter(x => q.from.includes(x)), left = q.from.filter(x => !p.includes(x)); let list;
    const base = q.id.split(':')[0], good = [GOOD[q.id], GOOD[base], GOOD[base]?.[h.cls]].find(Array.isArray);
    if (q.kind === 'abil') { const s = scores(h), order = [key, CLASSES[h.cls]?.key[1], 'con', 'dex', 'wis', 'cha', 'int', 'str'].filter(a => left.includes(a)); list = q.id.startsWith('ab') && q.n === 2 ? [order.find(a => s[a] < 20)] : order; h.pick[q.id] = uniq([...p, ...list]).slice(0, q.min || q.n); i--; if (!h.pick[q.id].length) break; continue; }
    if (q.kind === 'weapon') list = [...(WEAPON_FAV[h.cls] || []).filter(w => left.includes(w)), ...left]; else if (q.kind === 'spell') list = q.from.filter(x => left.includes(x)); else if (q.kind === 'feat' && q.id !== 'feat:human' && q.id !== 'feat:inv') list = [+q.id.split(':')[1] >= 19 ? 'Boon of Fortitude' : 'Ability Score Improvement']; else list = good ? [...good.filter(x => left.includes(x)), ...mix(left)] : mix(left);
    h.pick[q.id] = uniq([...p, ...list]).slice(0, q.n); i--;
  } return h;
}

// ---- gear
const parse = s => { const m = /^(.*?)(?: x(\d+))?$/.exec(s); return { n: m[1], q: +m[2] || 1 }; };
export function startGear(h) {   // puts the chosen gear in the backpack and picks what to wear and hold
  const C = CLASSES[h.cls], B = BACKGROUNDS[h.bg], g = C.gear[+(h.pick['gear:class']?.[0] ?? 0)], items = {}; let gp = 0; const put = s => { const i = parse(s); items[i.n] = (items[i.n] || 0) + i.q; };
  g.items.forEach(put); gp += g.gp; if (h.pick['gear:bg']?.[0] === 1) gp += 50; else { B.gear.forEach(x => put(['Musical Instrument', 'Gaming Set', "Artisan's Tools"].includes(x) && h.pick.tool ? h.pick.tool[0] : x)); gp += B.gp; }
  const extra = { 2: 0, 3: 0, 4: 0 }; void extra; h.items = Object.entries(items).map(([n, q]) => ({ n, q })); h.gp = gp + (h.level >= 5 ? 500 : 0); if (h.level >= 2) h.items.push({ n: 'Potion of Healing', q: h.level >= 5 ? 3 : 1 }); wear(h); return h;
}
export function wear(h) {
  const own = n => h.items.find(i => i.n === n && i.q > 0), a = armorTraining(h), s = scores(h), e = h.equip = {}; const suits = h.items.filter(i => ARMOR[i.n] && ARMOR[i.n].t !== 'shield' && a.has(ARMOR[i.n].t)), val = n => ARMOR[n].ac + (h.items.find(i => i.n === n)?.plus || 0) + Math.min(ARMOR[n].dex, mod(s.dex)) - (ARMOR[n].str && s.str < ARMOR[n].str ? 1 : 0);
  const best = suits.sort((x, y) => val(y.n) - val(x.n))[0]; const bare = bareAC(h, s); if (best && val(best.n) > bare) e.armor = best.n; const W = h.items.filter(i => WEAPONS[i.n] && canWield(h, i.n)), score = w => { const g = WEAPONS[w], [n, d] = g.dmg.split('d'), m = ab(h, w, s); return (+n || 1) * ((+d || 1) + 1) / 2 + mod(s[m]) * 1.6 + (g.props.includes('two') && !g.ranged ? 1 : 0); };
  const melee = W.filter(i => !WEAPONS[i.n].ranged).sort((x, y) => score(y.n) - score(x.n)); if (melee[0]) e.main = melee[0].n; const far = W.filter(i => WEAPONS[i.n].ranged).sort((x, y) => score(y.n) - score(x.n))[0]; if (far) e.bow = far.n;
  const two = e.main && WEAPONS[e.main].props.includes('two'); if (own('Shield') && a.has('shield') && !two && h.cls !== 'Monk') e.shield = 'Shield'; else if (e.main && WEAPONS[e.main].props.includes('light')) { const o = melee.find(i => WEAPONS[i.n].props.includes('light') && (i.n !== e.main || i.q > 1)); if (o) e.off = o.n; } return h;
}
function ab(h, w, s) { const g = WEAPONS[w]; if (h.cls === 'Monk' && monkWeapon(w)) return s.dex >= s.str ? 'dex' : 'str'; if (h.pick.inv?.includes('Pact of the Blade') && w === h.equip?.main && s.cha > Math.max(s.str, g.props.includes('finesse') ? s.dex : 0)) return 'cha'; if (g.props.includes('finesse')) return s.dex > s.str ? 'dex' : 'str'; return g.ranged ? 'dex' : 'str'; }
const monkWeapon = w => !WEAPONS[w].ranged && (WEAPONS[w].cat === 'S' || WEAPONS[w].props.includes('light'));
function bareAC(h, s) { const d = mod(s.dex); let a = 10 + d; if (h.cls === 'Barbarian') a = Math.max(a, 10 + d + mod(s.con)); if (h.cls === 'Monk') a = Math.max(a, 10 + d + mod(s.wis)); const sub = h.level >= 3 && h.pick.sub?.[0]; if (sub === 'College of Dance' || sub === 'Draconic Sorcery') a = Math.max(a, 10 + d + mod(s.cha)); return a; }

// ---- everything on the sheet
export const martialDie = lv => lv < 5 ? 6 : lv < 11 ? 8 : lv < 17 ? 10 : 12;
export function sheet(h) {
  const s = scores(h), m = Object.fromEntries(ABILS.map(a => [a, mod(s[a])])), pb = prof(h.level), C = CLASSES[h.cls], Sp = SPECIES[h.species], L = lineOf(h), t = tagsOf(h), lv = h.level, sub = lv >= 3 ? h.pick.sub?.[0] : null, S = lv >= 3 ? subOf(h) : null, e = h.equip || {}, item = n => (h.items || []).find(i => i.n === n);
  const o = { s, m, pb, tags: t, sub, warn: [] };
  // hit points
  const per = C ? C.hd / 2 + 1 : 5, tough = featsOf(h).some(f => f[0] === 'Tough') ? 2 : 0; o.max = (C?.hd || 8) + m.con + (lv - 1) * (per + m.con) + lv * tough + (h.species === 'Dwarf' ? lv : 0) + (sub === 'Draconic Sorcery' ? lv : 0) + (t.hpFlat || 0) + (h.maxUp || 0); o.max = Math.max(lv, o.max); o.hd = C?.hd;
  // armor
  const A = e.armor && ARMOR[e.armor], train = armorTraining(h), acw = []; let ac; if (A) { ac = A.ac + (item(e.armor)?.plus || 0) + Math.min(A.t === 'medium' && t.mam ? 3 : A.dex, m.dex); acw.push(e.armor); if (t.defense) { ac++; acw.push('Defense'); } if (!train.has(A.t)) o.warn.push(`No training with ${e.armor}`); } else { ac = bareAC(h, s); acw.push('no armor'); }
  if (e.shield && train.has('shield')) { if (!A && (h.cls === 'Monk' || sub === 'College of Dance')) ac = Math.max(10 + m.dex + 2, ac); else ac += 2 + (item(e.shield)?.plus || 0); acw.push('shield'); } ac += h.acUp || 0; o.ac = ac; o.acFrom = acw.join(' and '); o.noisy = !!A?.loud; o.heavy = A?.t === 'heavy'; o.armored = !!A;
  // speed, senses
  let sp = L?.speed || Sp?.speed || 30; sp += speedFeat(h); if (h.cls === 'Barbarian' && lv >= 5 && !o.heavy) sp += 10; if (h.cls === 'Monk' && lv >= 2 && !A && !e.shield) sp += lv < 6 ? 10 : lv < 10 ? 15 : lv < 14 ? 20 : lv < 18 ? 25 : 30; if (h.cls === 'Ranger' && lv >= 6 && !o.heavy) sp += 10; if (A?.str && s.str < A.str) { sp -= 10; o.warn.push(`${e.armor} is too heavy: 10 ft slower`); } o.speed = sp; o.dark = Math.max(L?.dark || Sp?.dark || 0, sub === 'Gloom Stalker' || sub === 'Warrior of Shadow' ? (L?.dark || Sp?.dark || 0) + 60 : 0); o.size = h.pick.size?.[0] || Sp?.sizes[0] || 'Medium';
  o.init = m.dex + (t.alert ? pb : 0) + (sub === 'Gloom Stalker' ? m.wis : 0); o.initAdv = (h.cls === 'Barbarian' && lv >= 7) || sub === 'Champion' || sub === 'Assassin';
  // saves and skills
  const sv = new Set(C?.saves); for (const [n, src] of featsOf(h)) if (n === 'Resilient' && h.pick['ab:' + src]) sv.add(h.pick['ab:' + src][0]); if (h.cls === 'Monk' && lv >= 14) ABILS.forEach(a => sv.add(a)); if (h.cls === 'Rogue' && lv >= 15) { sv.add('wis'); sv.add('cha'); } if (sub === 'Gloom Stalker' && lv >= 7) sv.add('wis');
  const aura = h.cls === 'Paladin' && lv >= 6 ? Math.max(1, m.cha) : 0; o.saves = Object.fromEntries(ABILS.map(a => [a, { mod: m[a] + (sv.has(a) ? pb : 0) + aura + (h.saveUp || 0), prof: sv.has(a) }]));
  const know = skillsOf(h), exp = new Set([...(h.pick.expert || []), ...Object.keys(h.pick).filter(k => k.startsWith('ex:')).flatMap(k => h.pick[k])]), jack = h.cls === 'Bard' && lv >= 2 ? Math.floor(pb / 2) : 0; o.skills = Object.fromEntries(Object.entries(SKILLS).map(([k, a]) => { let v = m[a] + (know.has(k) ? pb * (exp.has(k) ? 2 : 1) : jack); if (h.pick.order?.[0] === 'Thaumaturge' && ['Arcana', 'Religion'].includes(k)) v += Math.max(1, m.wis); if (h.pick.order?.[0] === 'Magician' && ['Arcana', 'Nature'].includes(k)) v += Math.max(1, m.wis); if (sub === 'Fey Wanderer' && a === 'cha') v += Math.max(1, m.wis); return [k, { mod: v, ab: a, prof: know.has(k), expert: exp.has(k) }]; })); o.passive = 10 + o.skills.Perception.mod;
  o.res = new Set([...(t.res || []), ...(Sp?.traits.flatMap(x => x[2].res || []) || [])]); if (Sp?.traits.some(x => x[2].resLine) && L?.dmg) o.res.add(L.dmg); if (sub === 'Draconic Sorcery' && lv >= 6 && h.pick.dragon) o.res.add(h.pick.dragon[0]);
  o.advSave = new Set(Sp?.traits.flatMap(x => x[2].advSave || []) || []); o.advAbil = new Set([...(t.advAbil || []), ...(h.cls === 'Barbarian' && lv >= 2 ? ['dex'] : [])]);
  // magic
  const c = caster(h); o.cast = c && { ab: c.ab, dc: 8 + pb + m[c.ab], atk: pb + m[c.ab], list: c.list, pact: !!c.pact }; o.slots = slotsOf(h); o.free = always(h); if (!o.cast && Object.keys(o.free).length) { const a = h.pick.castab?.[0] || Object.keys(h.pick).filter(k => k.startsWith('fa:')).map(k => h.pick[k][0])[0] || ['int', 'wis', 'cha'].sort((x, y) => m[y] - m[x])[0]; o.cast = { ab: a, dc: 8 + pb + m[a], atk: pb + m[a], list: null }; }
  o.spells = uniq([...(h.pick.cantrip || []), ...Object.keys(o.free), ...(h.pick.prep || []), ...(h.pick.lore || []), ...['arc6', 'arc7', 'arc8', 'arc9', 'sign'].flatMap(k => h.pick[k] || [])]).filter(n => SPELLS[n]).sort((a, b) => SPELLS[a].level - SPELLS[b].level || a.localeCompare(b));
  // attacks
  const mast = new Set([...(h.pick.mastery || []), ...Object.keys(h.pick).filter(k => k.startsWith('ma:')).flatMap(k => h.pick[k])]); o.attacks = [];
  const one = (w, off) => { const g = WEAPONS[w], a = ab(h, w, s), it = item(w), plus = it?.plus || 0, two = g.props.includes('versatile') && !e.shield && !e.off; let dmg = two ? g.v : g.dmg; if (h.cls === 'Monk' && monkWeapon(w) && !A && !e.shield && martialDie(lv) > +(dmg.split('d')[1] || 1)) dmg = '1d' + martialDie(lv); let b = m[a] + plus; if (off && !t.twf && b > 0) b = plus; if (t.dueling && !g.ranged && !g.props.includes('two') && !two && !e.off) b += 2; const trained = canWield(h, w); return { name: w, ab: a, hit: m[a] + (trained ? pb : 0) + plus + (t.archery && g.ranged ? 2 : 0), dmg, bonus: b, type: g.type, ranged: !!g.ranged, thrown: g.props.includes('thrown'), range: g.range, reach: g.props.includes('reach') ? 2 : 1, props: g.props, mastery: mast.has(w) ? g.mastery : null, two, off: !!off, magic: it?.magic || plus > 0, extra: it?.extra }; };
  for (const i of h.items || []) if (WEAPONS[i.n] && i.q > 0) o.attacks.push(one(i.n)); const rank = a => a.name === e.main ? 0 : a.name === e.bow ? 1 : 2; o.attacks.sort((a, b) => rank(a) - rank(b)); if (e.off) o.offhand = one(e.off, true);
  const mk = h.cls === 'Monk', ub = mk && s.dex > s.str ? 'dex' : 'str'; o.fist = { name: 'Unarmed Strike', ab: ub, hit: m[ub] + pb, dmg: mk ? '1d' + martialDie(lv) : t.unarmed ? (e.main || e.shield ? '1d6' : '1d8') : t.brawler ? '1d4' : '1', bonus: m[ub], type: 'bludgeoning', reach: 1, props: [], ranged: false, fist: true }; o.attacks.push(o.fist); if (sub === 'Soulknife') { const a = s.dex > s.str ? 'dex' : 'str'; o.attacks.unshift({ name: 'Psychic Blade', ab: a, hit: m[a] + pb, dmg: '1d6', bonus: m[a], type: 'psychic', reach: 1, thrown: true, range: [60, 120], props: ['finesse'], mastery: 'Vex', psychic: true }); o.offhand = { ...o.attacks[0], dmg: '1d4', bonus: t.twf ? m[a] : 0, off: true }; }
  o.swings = h.cls === 'Fighter' ? (lv >= 20 ? 4 : lv >= 11 ? 3 : lv >= 5 ? 2 : 1) : ['Barbarian', 'Monk', 'Paladin', 'Ranger'].includes(h.cls) && lv >= 5 ? 2 : (sub === 'College of Valor' && lv >= 6) || (h.pick.inv?.includes('Thirsting Blade')) ? (h.pick.inv?.includes('Devouring Blade') ? 3 : 2) : 1;
  o.crit = sub === 'Champion' ? (lv >= 15 ? 18 : 19) : 20; o.res2 = resources(h, m, pb, lv, sub, t);
  // features to read
  o.features = [...(Sp?.traits.filter(x => !x[2].lv || x[2].lv <= lv).map(x => ({ name: x[0], w: x[1], from: h.species })) || []), ...(L?.note ? [{ name: h.pick.line[0], w: L.note, from: h.species }] : []), ...(C?.f.filter(f => f[0] <= lv && !/Subclass|Ability Score|Epic Boon/.test(f[1])).map(f => ({ name: f[1], w: f[2], from: `${h.cls} ${f[0]}` })) || []), ...(S?.f.filter(f => f[0] <= lv).map(f => ({ name: f[1], w: f[2], from: `${sub}` })) || []), ...featsOf(h).map(([n]) => ({ name: n, w: ALLFEATS[n]?.w, from: 'Feat' })), ...(h.pick.style || []).filter(x => STYLES[x]).map(n => ({ name: n, w: STYLES[n].w, from: 'Fighting style' }))];
  for (const [k, T, src] of [['man', MANEUVERS, 'Maneuver'], ['meta', METAMAGIC, 'Metamagic'], ['inv', INVOCATIONS, 'Invocation']]) for (const n of h.pick[k] || []) o.features.push({ name: n, w: Array.isArray(T[n]) ? T[n][1] : T[n], from: src }); for (const k of ['order', 'fury']) if (h.pick[k]) o.features.push({ name: h.pick[k][0], w: C.pick[k === 'order' ? 1 : 7][1][h.pick[k][0]], from: h.cls });
  o.langs = uniq(['Common', ...(C?.langs || []), ...(h.pick.lang || []), ...(h.pick.lang2 || [])]); o.tools = uniq([...(h.bg ? [Array.isArray(BACKGROUNDS[h.bg].tool) ? h.pick.tool?.[0] : BACKGROUNDS[h.bg].tool] : []), ...(C?.tools ? [C.tools] : []), ...Object.keys(h.pick).filter(k => k.startsWith('sk:')).flatMap(k => h.pick[k].filter(x => !SKILLS[x]))].filter(Boolean)); o.armorTraining = [...train];
  return o;
}
// things that run out: back = 'short', 'long', or 'one' (one on a short rest, all on a long rest)
function resources(h, m, pb, lv, sub, t) {
  const r = [], put = (id, name, max, back = 'long') => { if (max > 0) r.push({ id, name, max, back }); }, C = h.cls, c1 = Math.max(1, m.cha), w1 = Math.max(1, m.wis);
  if (C === 'Barbarian') { put('rage', 'Rage', lv < 3 ? 2 : lv < 6 ? 3 : lv < 12 ? 4 : lv < 17 ? 5 : 6, 'one'); if (sub === 'Path of the Zealot') put('zealot', 'Warrior of the Gods (d12)', lv < 6 ? 4 : lv < 12 ? 5 : lv < 17 ? 6 : 7); }
  if (C === 'Bard') put('insp', 'Bardic Inspiration', c1, lv >= 5 ? 'short' : 'long'); if (C === 'Cleric' && lv >= 2) put('channel', 'Channel Divinity', lv < 6 ? 2 : lv < 18 ? 3 : 4, 'one'); if (C === 'Paladin') { put('hands', 'Lay on Hands (points)', lv * 5); if (lv >= 3) put('channel', 'Channel Divinity', lv < 11 ? 2 : 3, 'one'); }
  if (C === 'Druid' && lv >= 2) put('shape', 'Wild Shape', lv < 6 ? 2 : lv < 17 ? 3 : 4, 'one'); if (C === 'Fighter') { put('wind', 'Second Wind', lv < 4 ? 2 : lv < 10 ? 3 : 4, 'one'); if (lv >= 2) put('surge', 'Action Surge', lv >= 17 ? 2 : 1, 'short'); if (lv >= 9) put('indom', 'Indomitable', lv < 13 ? 1 : lv < 17 ? 2 : 3); if (sub === 'Battle Master') put('sup', `Superiority dice (d${lv < 10 ? 8 : lv < 18 ? 10 : 12})`, lv < 7 ? 4 : lv < 15 ? 5 : 6, 'short'); if (sub === 'Psi Warrior') put('psi', 'Psionic dice', lv < 5 ? 4 : lv < 9 ? 6 : lv < 13 ? 8 : lv < 17 ? 10 : 12, 'one'); }
  if (C === 'Monk' && lv >= 2) { put('focus', 'Focus points', lv, 'short'); put('metab', 'Uncanny Metabolism', 1); if (sub === 'Warrior of the Open Hand' && lv >= 6) put('whole', 'Wholeness of Body', w1); } if (C === 'Rogue' && sub === 'Soulknife') put('psi', 'Psionic dice', lv < 5 ? 4 : lv < 9 ? 6 : lv < 13 ? 8 : lv < 17 ? 10 : 12, 'one'); if (C === 'Rogue' && lv >= 20) put('stroke', 'Stroke of Luck', 1, 'short');
  if (C === 'Sorcerer') { put('innate', 'Innate Sorcery', 2); if (lv >= 2) put('sorc', 'Sorcery points', lv); if (sub === 'Clockwork Sorcery') put('balance', 'Restore Balance', c1); if (sub === 'Wild Magic Sorcery') put('tides', 'Tides of Chaos', 1); } if (C === 'Warlock') { if (lv >= 2) put('cunning', 'Magical Cunning', 1); if (sub === 'Celestial Patron') put('healight', 'Healing Light (d6)', 1 + lv); if (sub === 'Fiend Patron' && lv >= 6) put('ownluck', "Dark One's Own Luck", c1); } if (C === 'Wizard') { put('recover', 'Arcane Recovery', 1); if (sub === 'Diviner') put('portent', 'Portent dice', lv >= 14 ? 3 : 2); }
  if (sub === 'War Domain') put('warpriest', 'War Priest', w1, 'short'); if (sub === 'Light Domain') put('flare', 'Warding Flare', w1, lv >= 6 ? 'short' : 'long'); if (sub === 'Gloom Stalker') put('dread', 'Dreadful Strike', w1); if (sub === 'Circle of the Stars' && lv >= 6) put('omen', 'Cosmic Omen', w1); if (sub === 'Circle of the Moon' && lv >= 10) put('moonstep', 'Moonlight Step', w1);
  if (C === 'Ranger' && lv >= 10) put('tireless', 'Tireless', w1); if (C === 'Ranger' && lv >= 14) put('veil', "Nature's Veil", w1); if (t.luck) put('luck', 'Luck points', pb);
  const S = h.species; if (S === 'Aasimar') { put('healingHands', 'Healing Hands', 1); if (lv >= 3) put('revelation', 'Celestial Revelation', 1); } if (S === 'Dragonborn') { put('breath', 'Breath Weapon', pb); if (lv >= 5) put('wings', 'Draconic Flight', 1); } if (S === 'Dwarf') put('stone', 'Stonecunning', pb); if (S === 'Goliath') { put('giant', 'Giant Ancestry', pb); if (lv >= 5) put('largeForm', 'Large Form', 1); } if (S === 'Orc') { put('adrenaline', 'Adrenaline Rush', pb, 'short'); put('relentless', 'Relentless Endurance', 1); } return r;
}
// a complete hero in one go, for "surprise me", for teammates and for tests
export function quickHero({ cls, species, bg, level = 1, name, rnd = Math.random } = {}) {
  const any = a => a[Math.floor(rnd() * a.length)], h = newHero(); h.cls = cls || any(Object.keys(CLASSES)); h.species = species || any(Object.keys(SPECIES)); const key = CLASSES[h.cls].key[0]; h.bg = bg || any(Object.keys(BACKGROUNDS).filter(b => BACKGROUNDS[b].ab.includes(key))); h.level = level; autofill(h, rnd); tidy(h); autofill(h, rnd); startGear(h); h.hp = sheet(h).max; h.name = name || 'Hero'; h.xp = 0;
  const n = k => Math.floor(rnd() * k); h.look = { body: any(['a', 'b']), skin: n(8), hair: n(8), hairColor: n(10), face: n(4), eyes: n(6), beard: n(4), main: n(10), second: n(10) }; return h;
}
export { TOOLS };
