// Every monster has a hand-drawn figure: all its pieces exist, every joint hangs on something, no broken numbers, a sensible size.
globalThis.document = { createElement: () => ({ getContext: () => ({}) }) };
const { MONSTERS } = await import('../src/data/monsters.js'), { handRig, byHand } = await import('../src/art/hand.js'), { TALL } = await import('../src/art/hand_size.js'), { PARTS } = await import('../src/art/hand_data.js'), { beastPoses } = await import('../src/rich/poses.js');
const LEN = { Tiny: [.15, 2.2], Small: [.4, 2.6], Medium: [.5, 3.6], Large: [.7, 6.4], Huge: [1.2, 8.5], Gargantuan: [1.6, 10] }, P = beastPoses(), few = P.filter((_, i) => i % 9 === 0); let n = 0, bad = 0; const no = t => { bad++; console.log('FAIL', t); }, num = v => Number.isFinite(v);
for (const [name, m] of Object.entries(MONSTERS)) {
  n += 5; if (!byHand(name)) { no(name + ': not drawn by hand'); continue; } const { want, rig } = handRig(name), size = TALL[name]; for (const w of Object.values(want)) if (!PARTS[w.pic]) no(`${name}: no piece ${w.pic}`);
  if (size != null) { const [a, b] = LEN[m.size]; if (!(size >= a && size <= b)) no(`${name} (${m.size}): size ${size}`); }
  const pins = new Map([...rig.front, ...rig.back].filter(q => q[5]).map(q => [q[3], q[4]])); for (const L of [rig.front, rig.back]) { if (!L.length) no(name + ': nothing to draw'); for (const q of L) { if (!want[q[0]]) no(`${name}: piece not asked for ${q[0]}`); if (![q[1], q[2], ...(q[5] || [])].every(num)) no(`${name}: broken number at ${q[0]}`); } }
  for (const a of pins.keys()) { let j = a, k = 0; while (pins.has(j) && k++ < 20) j = pins.get(j); if (k > 19) no(`${name}: joint ${a} hangs on itself`); }
  for (const p of few) for (const [j, v] of Object.entries(rig.move(p))) if (!Object.values(v || {}).every(num)) no(`${name}: joint ${j} moves by a broken number`);
}
console.log(bad ? `${bad} problems` : 'PASS look:', n, 'checks'); process.exit(bad ? 1 : 0);
