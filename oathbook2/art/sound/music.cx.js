// The music of the game, played by the same small orchestra as the samples the owner heard (samples.cx.js).
// One short theme (D E F# A: a step up, then a jump) comes back everywhere: warm at home, dark against a boss, bright after a victory.
// Build and pack: python3 pack.py <chirp folder>
include("samples.cx.js")   // brings its instruments and small helpers (lp, bp, many, rnd, line, rest) along
const all = (...a) => a.join(" | "), hold = (c, n, o = 3) => chord(c, o) + " -".repeat(n - 1)

inst("lute", (f, d) => [tone({ wave: "saw", freq: f, dur: .03, env: [.001, .28, .1, .5], filter: lp(3800, 700), vol: .22 }), tone({ wave: "triangle", freq: f * 2, dur: .02, env: [.001, .12, .05, .2], vol: .08 }), noise({ color: "white", dur: .004, env: [.0005, .008, 0, .01], filter: { type: "bp", cutoff: 3000, q: 2 }, vol: .12 })])
inst("fiddle", (f, d) => [tone({ wave: "saw", freq: f, dur: d * .9, env: [.03, .1, .75, .08], filter: { type: "lp", cutoff: 3000, q: .8 }, vibrato: { rate: 6, depth: .2, delay: .12 }, vol: .17 }), tone({ wave: "saw", freq: f * 1.005, dur: d * .9, env: [.05, .1, .7, .1], filter: { type: "bp", cutoff: 1700, q: 1 }, vol: .13, pan: .25 })])
// a choir that sings "ah": two soft voices through the shape of an open mouth
inst("choir", (f, d) => [-.08, .07, 0].map((c, i) => [[720, 5], [1150, 7]].map(([F, q]) => tone({ wave: "saw", freq: f * 2 ** (c / 12), dur: d * .96, env: [.16, .2, .85, .35], filter: { type: "bp", cutoff: F * (1 + i * .03), q }, vibrato: { rate: 5.2 + i * .3, depth: .16, delay: .25 }, pan: (i - 1) * .7, vol: .3 }))))
inst("trem", (f, d) => [-.07, .08].map((c, i) => tone({ wave: "saw", freq: f * 2 ** (c / 12), dur: d, env: [.5, .3, .8, .6], filter: lp(1500), tremolo: { rate: 13, depth: .55 }, pan: i ? .6 : -.6, vol: .06 })))
inst("drone", (f, d) => [tone({ wave: "saw", freq: f, dur: d, env: [.8, .5, .8, 1.2], filter: lp(260), tremolo: { rate: .4, depth: .3 }, vol: .3 }), tone({ wave: "sine", freq: f, dur: d, env: [.6, .5, .9, 1], vol: .3 })])
inst("bell", (f, d) => tone({ wave: "fm", freq: f, fm: { ratio: 3.5, index: 2.2, decay: .5 }, dur: .05, env: [.002, .9, .1, 1.8], vol: .12 }))
inst("shake", (f, d, a) => noise({ color: "white", dur: .02, env: [.004, .04, 0, .04], filter: { type: "hp", cutoff: 6000 }, vol: a ? .12 : .06 }))

// ---- home: D major, by the fire. First the flute alone with the harp, then everybody
{
  const C = ["D", "A", "Bm", "F#m", "G", "D", "Em", "A", "Bm", "G", "D", "A", "G", "A", "D", "D"], H = { D: "D3 A3 D4 F#4 A4 F#4 D4 A3", A: "C#3 A3 C#4 E4 A4 E4 C#4 A3", Bm: "B2 F#3 B3 D4 F#4 D4 B3 F#3", "F#m": "F#2 C#3 A3 C#4 F#4 C#4 A3 C#3", G: "G2 D3 G3 B3 D4 B3 G3 D3", Em: "E2 B2 G3 B3 E4 B3 G3 B2" }
  const mel = line("D5:3 E5:1 F#5:2 A5:2 | A5:3 G5:1 E5:4 | D5:3 E5:1 F#5:2 B5:2 | A5:6 r:2 | B5:3 A5:1 G5:2 D5:2 | F#5:3 E5:1 D5:4 | E5:2 F#5:2 G5:2 B4:2 | E5:6 r:2 | F#5:3 G5:1 F#5:2 D5:2 | G5:3 A5:1 B5:4 | A5:2 F#5:2 D5:3 E5:1 | C#5:2 E5:2 A5:4 | B5:3 A5:1 G5:2 E5:2 | E5:2 F#5:2 G5:2 C#5:2 | D5:8 | r:8")
  const low = line("F#4:8 | E4:8 | D4:4 F#4:4 | A4:8 | G4:8 | A4:8 | G4:4 E4:4 | C#4:8 | D4:8 | D4:4 G4:4 | F#4:8 | E4:8 | D4:4 B3:4 | C#4:4 E4:4 | F#4:8 | A4:4 r:4")
  song("home", { bpm: 80, steps: 2, vol: 1.1, fx: [reverb({ size: .8, damp: .5, mix: .28 }), limiter({ ceiling: .72 })] },
    track("harp", all(...C, ...C).split(" | ").map(c => H[c]).join(" | ")), track("flute", all(mel, rest(16, 8))), track("violin", all(rest(16, 8), mel), { vol: .62 }),
    track("strings", [rest(8, 8), ...C.slice(8).map(c => hold(c, 8)), ...C.map(c => hold(c, 8))].join(" | "), { vol: .6 }), track("horn", all(rest(16, 8), low), { vol: .5 }))
}
// ---- village: a dance in three
{
  const A = ["G", "C", "G", "D", "G", "Am", "D", "G"], B = ["Em", "D", "C", "C", "Am", "Em", "D", "G"], L = [...A, ...A, ...B, ...A, ...B, ...A], bass = { G: "G2", C: "C3", D: "D3", Am: "A2", Em: "E2" }
  const a = line("D5:2 G5:2 A5:1 B5:1 | A5:2 G5:2 E5:2 | D5:2 G5:2 B5:2 | A5:4 r:2 | D5:2 G5:2 A5:1 B5:1 | C6:2 B5:2 A5:2 | G5:2 F#5:2 A5:2 | G5:4 r:2"), b = line("B5:3 C6:1 B5:2 | A5:2 F#5:2 D5:2 | G5:3 A5:1 G5:2 | E5:4 r:2 | C5:2 E5:2 G5:2 | B5:2 A5:2 G5:2 | F#5:2 E5:2 F#5:2 | G5:4 r:2")
  const a2 = line("D5:1 E5:1 G5:2 A5:1 B5:1 | A5:1 B5:1 G5:2 E5:2 | D5:1 G5:1 B5:1 A5:1 B5:1 D6:1 | A5:4 r:2 | D5:1 E5:1 G5:2 A5:1 B5:1 | C6:1 D6:1 B5:2 A5:2 | G5:1 A5:1 F#5:2 A5:2 | G5:4 r:2"), no = rest(8, 6)
  song("village", { bpm: 138, steps: 2, vol: 1.1, fx: [reverb({ size: .45, damp: .5, mix: .16 }), limiter({ ceiling: .72 })] },
    track("low", L.map(c => bass[c] + " . . . . .").join(" | "), { vol: .8 }), track("lute", L.map(c => `. . ${chord(c, 3)} . ${chord(c, 3)} .`).join(" | "), { vol: .55 }),
    track("flute", all(a, no, b, no, no, a2)), track("fiddle", all(no, a2, no, a2, b, a), { vol: .9 }), track("harp", all(no, no, no, no, b, no), { vol: .6 }),
    track("shake", all(rest(8, 6), Array(40).fill("X . x . x x").join(" | "))), track("drum", all(rest(8, 6), Array(40).fill("x . . . . .").join(" | ")), { vol: .35 }))
}
// ---- danger: almost nothing, and something is breathing
{
  const P = ["Am", "Am", "Bb", "Am", "F", "Fm", "E", "E", "Am", "Dm", "Bb", "Am", "F", "D#dim", "E", "Am"], D = ["A1", "A1", "A1", "A1", "F1", "F1", "E1", "E1", "A1", "D2", "Bb1", "A1", "F1", "F1", "E1", "A1"]
  const h = line("E5:3 F5:1 E5:4 | r:8 | D5:3 F5:1 D5:4 | r:4 C5:2 B4:2 | A4:3 C5:1 F5:4 | r:8 | G#4:3 B4:1 E5:4 | r:8 | A5:3 B5:1 C6:4 | r:4 A5:2 F5:2 | Bb5:3 A5:1 F5:4 | r:8 | C6:2 A5:2 F5:4 | A5:3 G#5:1 F#5:4 | E5:6 F5:2 | E5:8")
  song("danger", { bpm: 58, steps: 2, vol: 1.1, fx: [reverb({ size: .9, damp: .4, mix: .36 }), limiter({ ceiling: .66 })] },
    track("drone", D.map(n => n + " -".repeat(7)).join(" | ")), track("trem", P.map(c => hold(c, 8)).join(" | ")), track("bell", h, { vol: .8 }), track("harp", all(rest(8, 8), h.split(" | ").slice(0, 8).join(" | ")), { vol: .5, transpose: -12 }),
    track("timp", Array(8).fill("A2! . A2 . . . . . | . . . . . . . .").join(" | "), { vol: .5 }), track("choir", all(rest(8, 8), line("A3:16 | Bb3:8 | A3:8 | C4:16 | B3:16")), { vol: .4 }))
}
// ---- boss: C minor. The theme turned dark, a choir, and drums that do not stop
{
  const A = ["Cm", "Cm", "Ab", "G", "Cm", "Fm", "Db", "G"], B = ["Ab", "Bb", "Cm", "Eb", "Fm", "Db", "G", "G"], L = [...A.slice(0, 4), ...A, ...B, ...A, ...B]
  const R = { Cm: ["C", "Eb", "G"], Ab: ["Ab", "C", "Eb"], G: ["G", "B", "D"], Fm: ["F", "Ab", "C"], Db: ["Db", "F", "Ab"], Bb: ["Bb", "D", "F"], Eb: ["Eb", "G", "Bb"] }, up = (n, o) => n + (/^[AB]/.test(n) ? o - 1 : o)
  const ost = c => { const [r, t, f] = R[c].map(n => up(n, 3)); return `${r}! ${r} ${t} ${r} ${f}! ${r} ${t} ${r} ${r}! ${r} ${f} ${r} ${t}! ${r} ${f} ${t}` }, bas = c => { const r = up(R[c][0], 2); return `${r}! . ${r} ${r} . ${r} ${r} . ${r}! . ${r} ${r} . ${r} ${r} ${r}` }
  const theme = line("C4:6 D4:2 Eb4:4 G4:4 | G4:6 F4:2 D4:8 | C4:6 D4:2 Eb4:4 Ab4:4 | G4:12 r:4 | Eb5:6 D5:2 C5:4 G4:4 | Ab4:6 G4:2 F4:8 | F4:4 Ab4:4 Db5:8 | B4:8 D5:4 G4:4")
  const ch = line("C5:16 | D5:8 F5:8 | Eb5:16 | G5:8 Eb5:8 | F5:8 Ab5:8 | F5:8 Db5:8 | D5:16 | B4:8 D5:8"), un = line("G4:16 | G4:16 | Ab4:16 | G4:16 | G4:16 | Ab4:16 | Ab4:16 | G4:16")
  song("boss", { bpm: 144, vol: .95, fx: [filter({ type: "hp", cutoff: 48 }), reverb({ size: .7, damp: .45, mix: .2 }), limiter({ ceiling: .8 })] },
    track("spicc", L.map(ost).join(" | ")), track("low", L.map(bas).join(" | ")), track("strings", L.map(c => hold(c, 16)).join(" | "), { vol: .8 }), track("horn", all(rest(4, 16), theme, rest(8, 16), theme, rest(8, 16))),
    track("choir", all(rest(4, 16), un, ch, un, ch), { vol: .8 }), track("violin", all(rest(20, 16), theme, ch), { vol: .6, transpose: 12 }),
    track("timp", L.map((c, i) => `${up(R[c][0], 2)}! . . ${up(R[c][0], 2)} . . ${up(R[c][0], 2)}! . . . ${up(R[c][0], 2)} . ${i % 4 === 3 ? "G2! G2 G2! G2!" : "G2! . . ."}`).join(" | "), { vol: .85 }),
    track("drum", all(rest(4, 16), Array(32).fill("X . . x . . X . x . x . X . . x").join(" | "))), track("snr", all(rest(4, 16), Array(8).fill(". . . . X . . . . . . . X . . . | . . . . X . . . . . . . X . . . | . . . . X . . . . . . . X . . . | . . . . X . . x . . X . X x X X").join(" | "))),
    track("cym", L.map((c, i) => (i === 0 || i % 8 === 4 ? "x" : ".") + " .".repeat(15)).join(" | ")))
}
// ---- after a victory: the theme as a bright march that softly goes on
{
  const C = ["D", "G", "D", "A", "Bm", "G", "A", "D"], bass = { D: "D3", G: "G2", A: "A2", Bm: "B2" }
  const mel = line("D5:3 E5:1 F#5:2 A5:2 | B5:3 A5:1 G5:4 | F#5:3 G5:1 A5:2 D6:2 | C#6:3 B5:1 A5:4 | D6:3 C#6:1 B5:2 F#5:2 | G5:2 A5:2 B5:4 | A5:2 G5:2 E5:2 C#5:2 | D5:6 r:2"), soft = line("F#4:8 | G4:8 | A4:8 | E4:8 | F#4:8 | D4:8 | E4:8 | F#4:8")
  song("victory", { bpm: 112, steps: 2, vol: 1.05, fx: [reverb({ size: .7, damp: .5, mix: .22 }), limiter({ ceiling: .72 })] },
    track("low", [...C, ...C].map(c => `${bass[c]} . . ${bass[c]} ${bass[c]} . . .`).join(" | "), { vol: .7 }), track("harp", [...C, ...C].map(c => { const [a, b, d] = chord(c, 4).split("+"); return `${a} ${b} ${d} ${b} ${a} ${b} ${d} ${b}` }).join(" | "), { vol: .7 }),
    track("strings", [...C, ...C].map(c => hold(c, 8)).join(" | "), { vol: .7 }), track("horn", all(soft, mel), { vol: .7, transpose: 0 }), track("flute", all(mel, rest(8, 8))), track("violin", all(rest(8, 8), mel), { vol: .55 }), track("snr", Array(16).fill("x . x x x . x .").join(" | "), { vol: .3 }))
}
// ---- short pieces
const brass = (n, t, d, v = 1) => at(t, n.split("+").map(m => [tone({ wave: "fm", freq: m, fm: { ratio: 1, index: 2.6 }, dur: d * .9, env: [.03, .1, .8, .25], filter: lp(1200, 3000), vibrato: { rate: 5, depth: .1, delay: .25 }, vol: .2 * v }), tone({ wave: "saw", freq: m, dur: d * .9, env: [.06, .1, .7, .3], filter: lp(2200), vol: .07 * v })]))
const hall = [reverb({ size: .75, damp: .5, mix: .24 }), limiter({ ceiling: .8 })], boomp = (t, f, v = .5) => at(t, tone({ wave: "sine", freq: f * 1.12, to: f, slide: .05, dur: .15, env: [.002, .3, .3, .7], vol: v }), noise({ color: "brown", dur: .03, env: [.001, .05, 0, .08], filter: lp(900), vol: v }))
const cymb = (t, v = .14) => at(t, noise({ color: "white", dur: .05, env: [.002, .8, .15, 1.6], filter: { type: "hp", cutoff: 4300 }, vol: v })), ding = (n, t, v = 1) => at(t, tone({ wave: "fm", freq: n, fm: { ratio: 3.5, index: 2, decay: .4 }, dur: .04, env: [.002, .7, .1, 1.4], vol: .14 * v }))
sfx("win", { vol: .95, fx: hall }, brass("D4+F#4+A4", 0, .17), brass("D4+F#4+A4", .2, .1), brass("D4+F#4+A4", .32, .1), brass("D4+F#4+A4", .44, .36), brass("G4+B4+D5", .86, .36), brass("A4+C#5+E5", 1.28, .36), brass("D4+A4+D5+F#5", 1.7, 1.9, 1.15), ["D5", "F#5", "A5", "D6"].map((n, i) => ding(n, 1.75 + i * .09)), boomp(0, 73), boomp(.44, 73), boomp(.86, 98), boomp(1.28, 110), boomp(1.7, 73, .8), cymb(1.7))
sfx("lose", { vol: .95, fx: hall }, brass("D4+F4+A4", 0, .8, .8), brass("C4+E4+G4", .85, .8, .75), brass("Bb3+D4+F4", 1.7, .8, .7), brass("A3+C#4+E4", 2.55, 1.1, .7), brass("D3+A3+D4+F4", 3.7, 2.4, .7), boomp(0, 73), boomp(1.7, 58), boomp(3.7, 73, .7))
sfx("level", { vol: .95, fx: hall }, ["D4", "F#4", "A4", "D5", "E5", "F#5", "A5"].map((n, i) => [ding(n, i * .085, .9), at(i * .085, tone({ wave: "triangle", freq: n, dur: .05, env: [.002, .3, .1, .5], vol: .16 }))]), brass("D4+F#4+A4+D5", .62, 1.5, 1), boomp(.62, 73, .7), cymb(.62), ["D6", "A6", "D7"].map((n, i) => ding(n, .7 + i * .13, .6)))
sfx("quest", { vol: .9, fx: hall }, brass("A3+D4", 0, .22, .8), brass("D4+F#4+A4", .26, .22, .8), brass("G4+B4+D5", .52, .95, .9), ["B5", "D6"].map((n, i) => ding(n, .6 + i * .12, .7)), boomp(.52, 98, .4))
