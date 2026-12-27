// Sound samples for the owner to judge. Made with chirp; nothing here is in the game yet.
// Build: node <chirp>/bin/chirp.js build art/sound/samples.cx.js --out <folder>
const lp = (from, to = from, q = .7) => ({ type: "lp", from, to, q }), bp = (from, to = from, q = 2) => ({ type: "bp", from, to, q })
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i))
const rnd = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5; return x - Math.floor(x) }

// ---- four sounds
sfx("sword_hit", { vol: .5, fx: [filter({ type: "hp", cutoff: 75 }), reverb({ size: .35, damp: .6, mix: .12 })] },
  noise({ color: "white", dur: .11, env: [.07, .03, .3, .04], filter: bp(700, 3600, 1.6), vol: .8 }),
  at(.13,
    noise({ color: "white", dur: .02, env: [.0005, .02, 0, .02], filter: { type: "hp", cutoff: 2600 }, vol: 1.1 }),
    tone({ wave: "sine", freq: 230, to: 80, slide: .12, dur: .14, env: [.001, .09, .2, .06], vol: .7 }),
    noise({ color: "brown", dur: .1, env: [.001, .08, .1, .06], filter: lp(1800, 200), vol: .9 }),
    [2217, 3380, 4790, 6120].map((f, i) => tone({ wave: "fm", freq: f, fm: { ratio: 1.41, index: 1.6, decay: .12 }, dur: .03, env: [.0005, .03, .5, .75 - i * .13], vol: .5 - i * .08, pan: i % 2 ? .25 : -.2 }))))

sfx("fire_spell", { vol: .85, fx: [filter({ type: "hp", cutoff: 60 }), drive({ amount: 1.3 }), reverb({ size: .7, damp: .5, mix: .18 }), limiter({ ceiling: .6 })] },
  noise({ color: "pink", dur: .55, env: [.45, .05, .8, .05], filter: bp(260, 2600, 1.4), vol: .6 }),
  tone({ wave: "saw", freq: 70, to: 240, dur: .55, env: [.4, .05, .7, .04], filter: lp(300, 1600), vol: .16 }),
  at(.58,
    noise({ color: "white", dur: .03, env: [.001, .03, 0, .02], filter: lp(7000), vol: .7 }),
    noise({ color: "brown", dur: .9, env: [.002, .35, .45, .9], filter: lp(4200, 160), vol: 1 }),
    tone({ wave: "sine", freq: 120, to: 30, slide: .5, dur: .6, env: [.002, .3, .4, .4], vol: .9 }),
    noise({ color: "pink", dur: 1.1, env: [.06, .3, .4, .8], filter: bp(1500, 500, .9), vol: .9 })),
  many(26, i => at(.75 + rnd(i) * 1.5, noise({ color: "white", dur: .006, env: [.0005, .008, 0, .012], filter: bp(1500 + rnd(i, 2) * 3800, undefined, 5), vol: 1.3 * (1 - i / 45), pan: rnd(i, 3) * 1.4 - .7 }))))

const throat = (f, to, dur, o) => [-.31, 0, .27].map((d, i) => tone({ wave: "saw", freq: f * 2 ** (d / 12), to: to * 2 ** (d / 12), dur, curve: "exp", vibrato: { rate: 9 + i * 2.3, depth: .3 }, tremolo: { rate: 27 + i * 5, depth: .55 }, pan: (i - 1) * .4, ...o }))
sfx("dragon_roar", { vol: .62, fx: [filter({ type: "hp", cutoff: 85 }), drive({ amount: 1.5 }), reverb({ size: .7, damp: .55, mix: .16 }), limiter({ ceiling: .6 })] },
  throat(62, 128, .5, { env: [.2, .1, .9, .1], filter: bp(420, 1000, 1.2), vol: .9 }),
  at(.45, throat(132, 58, 1.7, { env: [.06, .3, .8, .6], filter: bp(900, 380, 1.1), vol: 1.1 }), throat(66, 34, 1.7, { env: [.06, .3, .8, .6], filter: lp(900, 350), vol: .45 }), throat(264, 120, 1.2, { env: [.08, .3, .5, .5], filter: bp(1900, 900, 2), vol: .7 })),
  noise({ color: "pink", dur: 2, env: [.4, .3, .7, .8], filter: bp(700, 420, .8), tremolo: { rate: 31, depth: .5 }, vol: .32 }),
  at(.4, noise({ color: "brown", dur: 1.6, env: [.05, .4, .6, .8], filter: lp(500, 140), vol: .35 })))

const clack = (i, v) => [
  noise({ color: "white", dur: .004, env: [.0004, .006, 0, .012], filter: bp(2600 + rnd(i) * 1800, undefined, 3), vol: .9 * v }),
  tone({ wave: "sine", freq: 900 + rnd(i, 4) * 700, dur: .006, env: [.0005, .012, 0, .02], vol: .35 * v }),
  tone({ wave: "sine", freq: 210 + rnd(i, 5) * 50, to: 130, dur: .02, env: [.0005, .03, 0, .05], vol: .6 * v }),
  noise({ color: "brown", dur: .015, env: [.0005, .03, 0, .04], filter: lp(900), vol: .5 * v })]
sfx("dice_roll", { vol: .8, fx: [reverb({ size: .25, damp: .7, mix: .1 })] },
  many(7, i => at(i * .052 + rnd(i, 7) * .02, clack(i, .28 + rnd(i, 8) * .2))),
  [.46, .64, .665, .84, .98, 1.08, 1.15, 1.2, 1.235].map((t, i) => at(t, clack(i + 20, [1, .8, .5, .62, .46, .34, .24, .17, .1][i]))),
  at(.5, noise({ color: "pink", dur: .55, env: [.05, .2, .3, .2], filter: bp(520, 300, 1.2), vol: .1 })))

// ---- the orchestra
inst("strings", (f, d) => [-.09, .02, .1].map((c, i) => tone({ wave: "saw", freq: f * 2 ** (c / 12), dur: d, env: [.14, .2, .8, .3], filter: lp(Math.min(2600, f * 5)), vibrato: { rate: 5 + i * .4, depth: .1, delay: .2 }, pan: (i - 1) * .6, vol: .05 })))
inst("spicc", (f, d, a) => [-.06, .07].map((c, i) => tone({ wave: "saw", freq: f * 2 ** (c / 12), dur: .07, env: [.004, .06, .35, .07], filter: lp(a ? 3400 : 2100, 700), pan: i ? .5 : -.5, vol: a ? .15 : .095 })))
inst("violin", (f, d) => [tone({ wave: "saw", freq: f, dur: d * .96, env: [.045, .12, .8, .14], filter: { type: "lp", cutoff: 3600, q: .9 }, vibrato: { rate: 5.8, depth: .28, delay: .16 }, vol: .23 }), tone({ wave: "saw", freq: f * 1.004, dur: d * .96, env: [.07, .1, .8, .16], filter: { type: "bp", cutoff: 1500, q: 1.1 }, vibrato: { rate: 5.4, depth: .24, delay: .2 }, vol: .2, pan: .2 }), noise({ color: "white", dur: .03, env: [.01, .03, .1, .03], filter: { type: "bp", cutoff: 3800, q: 1.5 }, vol: .025 })])
inst("horn", (f, d) => [-.05, .05].map((c, i) => tone({ wave: "fm", freq: f * 2 ** (c / 12), fm: { ratio: 1, index: 2.3 }, dur: d * .94, env: [.05, .14, .75, .16], filter: lp(900, 2400), vibrato: { rate: 5, depth: .1, delay: .3 }, pan: i ? .35 : -.35, vol: .19 })))
inst("low", (f, d) => [tone({ wave: "saw", freq: f, dur: d * .9, env: [.008, .1, .75, .08], filter: lp(900, 420), vol: .24 }), tone({ wave: "sine", freq: f * 2, dur: d * .9, env: [.006, .1, .8, .08], vol: .12 })])
inst("harp", (f, d) => [tone({ wave: "triangle", freq: f, dur: .05, env: [.002, .55, .12, 1.1], filter: lp(4200, 900), vol: .2 }), tone({ wave: "sine", freq: f * 2, dur: .03, env: [.001, .16, .05, .3], vol: .06 })])
inst("flute", (f, d) => [tone({ wave: "sine", freq: f, dur: d * .96, env: [.07, .12, .85, .18], vibrato: { rate: 5, depth: .16, delay: .3 }, tremolo: { rate: 5, depth: .1 }, vol: .2 }), tone({ wave: "triangle", freq: f, dur: d * .96, env: [.08, .12, .7, .16], vibrato: { rate: 5, depth: .16, delay: .3 }, vol: .07 }), tone({ wave: "sine", freq: f * 2, dur: d * .9, env: [.09, .2, .4, .14], vol: .025 }), noise({ color: "pink", dur: d * .9, env: [.03, .1, .35, .1], filter: { type: "bp", cutoff: Math.min(6000, f * 2), q: 3 }, vol: .05 })])
inst("timp", (f, d, a) => [tone({ wave: "sine", freq: f * 1.12, to: f, slide: .05, dur: .12, env: [.002, .25, .3, .5], vol: a ? .6 : .36 }), noise({ color: "brown", dur: .03, env: [.001, .05, 0, .06], filter: lp(900), vol: a ? .6 : .35 })])
inst("drum", (f, d, a) => [tone({ wave: "sine", freq: 130, to: 44, slide: .09, dur: .1, env: [.001, .12, .3, .12], vol: a ? .8 : .6 }), noise({ color: "brown", dur: .02, env: [.001, .03, 0, .03], filter: lp(1500), vol: .5 })])
inst("snr", (f, d, a) => [noise({ color: "white", dur: .05, env: [.001, .08, .15, .1], filter: { type: "bp", cutoff: 2300, q: .6 }, vol: a ? .42 : .2 }), tone({ wave: "triangle", freq: 210, to: 160, dur: .04, env: [.001, .05, 0, .05], vol: a ? .3 : .14 })])
inst("cym", (f, d, a) => noise({ color: "white", dur: .05, env: [.002, .7, .12, 1.3], filter: { type: "hp", cutoff: 4300 }, vol: .13 }))
inst("tick", (f, d, a) => noise({ color: "white", dur: .01, env: [.001, .025, 0, .02], filter: { type: "hp", cutoff: 7000 }, vol: a ? .1 : .055 }))

const line = s => s.trim().split(/\s+/).map(w => { if (w === "|") return w; const [n, k] = w.split(":"); return [n === "r" ? "." : n, ...Array(+k - 1).fill(n === "r" ? "." : "-")].join(" ") }).join(" ")
const rest = (bars, n = 16) => Array(bars).fill(Array(n).fill(".").join(" ")).join(" | ")

// ---- battle: D minor, fast. 4 bars alone, 8 bars violin, 8 bars horns, 8 bars together
{
  const A = ["Dm", "Bb", "C", "Dm", "Gm", "Bb", "A", "A7"], B = ["F", "C", "Dm", "Bb", "Gm", "Dm", "Bb", "A"], I = ["Dm", "Dm", "Bb", "A"], all = [...I, ...A, ...B, ...A]
  const R = { Dm: ["D", "A", "F"], Bb: ["Bb", "F", "D"], C: ["C", "G", "E"], Gm: ["G", "D", "Bb"], A: ["A", "E", "C#"], A7: ["A", "E", "G"], F: ["F", "C", "A"] }, up = (n, o) => n + (n[0] === "A" || n[0] === "B" ? o : o + 1)
  const saw = c => { const [r, f, t] = R[c].map(n => up(n, 3)); return `${r}! ${r} ${f} ${r} ${t}! ${r} ${f} ${r} ${r}! ${r} ${f} ${r} ${t}! ${f} ${t} ${f}` }
  const bas = c => { const r = up(R[c][0], 1), f = up(R[c][1], 2); return `${r}! - ${r} . ${r} - ${r} . ${r}! - ${r} . ${f} - ${r} .` }
  const mel = line("D5:6 E5:2 F5:4 A5:4 | G5:6 F5:2 D5:8 | E5:6 F5:2 G5:4 C5:4 | F5:3 E5:3 D5:8 r:2 | Bb5:6 A5:2 G5:4 D5:4 | F5:6 G5:2 A5:4 Bb5:4 | A5:8 C#6:4 E6:4 | C#6:3 A5:3 G5:2 E5:4 C#5:4")
  const big = line("A4:4 C5:4 F5:8 | E5:6 D5:2 C5:8 | D5:4 F5:4 A5:8 | G5:6 F5:2 D5:8 | G5:4 Bb5:4 D6:8 | C6:4 A5:4 F5:8 | G5:4 A5:4 Bb5:4 D6:4 | C#6:10 r:2 A5:2 C#6:2")
  const under = line("F4:8 A4:8 | F4:8 Bb4:8 | G4:8 E4:8 | A4:14 r:2 | D5:8 Bb4:8 | D5:8 F5:8 | E5:16 | E5:6 r:2 C#5:8")
  const hold = all.map(c => chord(c, 3) + " -".repeat(14) + " .").join(" | ")
  song("battle_song", { bpm: 150, vol: .9, fx: [filter({ type: "hp", cutoff: 55 }), reverb({ size: .6, damp: .45, mix: .16 }), limiter({ ceiling: .8 })] },
    track("spicc", all.map(saw).join(" | ")), track("low", all.map(bas).join(" | ")), track("strings", hold, { vol: .9 }),
    track("violin", [rest(4), mel, rest(8), mel].join(" | ")), track("horn", [rest(12), big, under].join(" | ")), track("violin", [rest(12), under, rest(8)].join(" | "), { vol: .55 }),
    track("timp", ["D2! . . . . . D2 . D2! . . . D2 D2 D2 D2", "D2! . . . . . D2 . D2! . . . . . . .", "Bb1! . . . . . Bb1 . Bb1! . . . . . . .", "A1! . A1 . A1! . A1 . A1! A1 A1 A1 A1! A1 A1 A1", ...[...A, ...B, ...A].map((c, i) => `${up(R[c][0], c === "C" || c === "Dm" || c === "F" || c === "Gm" ? 1 : 1)}! . . . . . . . . . . . ${i % 4 === 3 ? "A1 A1 A1! A1" : ". . . ."}`)].join(" | "), { vol: .8 }),
    track("drum", [rest(4), Array(24).fill("x . . . . . x . x . x . . . . .").join(" | ")].join(" | ")),
    track("snr", [rest(4), Array(6).fill(Array(3).fill(". . . . X . . x . . . . X . . .").join(" | ") + " | . . . . X . . x . . X . X x X x").join(" | ")].join(" | ")),
    track("tick", [rest(4), Array(24).fill("X . x . X . x . X . x . X . x x").join(" | ")].join(" | ")),
    track("cym", [...Array(28)].map((_, i) => (i % 8 === 4 || i === 0 ? "x" : ".") + " .".repeat(15)).join(" | ")))
}

// ---- calm: G major, slow. Harp and flute, the strings come in later
{
  const all = ["G", "D", "Em", "C", "G", "D", "C", "D", "Em", "Bm", "C", "G", "Am", "D", "C", "G"], H = { G: "G2 D3 G3 B3 D4 B3 G3 D3", D: "F#2 D3 A3 D4 F#4 D4 A3 D3", Em: "E2 B2 G3 B3 E4 B3 G3 B2", C: "C3 G3 C4 E4 G4 E4 C4 G3", Bm: "B2 F#3 B3 D4 F#4 D4 B3 F#3", Am: "A2 E3 A3 C4 E4 C4 A3 E3" }
  const mel = line("B4:2 D5:2 G5:3 F#5:1 | F#5:2 E5:1 D5:5 | B4:2 E5:2 G5:3 A5:1 | B5:3 A5:1 G5:4 | D5:2 G5:2 B5:3 A5:1 | F#5:3 A5:1 D5:4 | E5:2 G5:2 D5:3 C5:1 | A4:6 r:2 | G5:3 F#5:1 E5:2 B4:2 | D5:4 F#5:4 | G5:3 A5:1 B5:2 C6:2 | B5:6 A5:1 G5:1 | A5:3 G5:1 E5:2 C5:2 | F#5:4 D5:2 E5:1 F#5:1 | G5:3 E5:1 D5:2 C5:2 | B4:6 r:2")
  const cel = line("E4:8 | D4:8 | E4:4 G4:4 | D4:8 | C4:4 E4:4 | D4:4 F#4:4 | E4:8 | D4:8")
  song("calm_song", { bpm: 74, steps: 2, vol: 1.15, fx: [reverb({ size: .8, damp: .5, mix: .28 }), limiter({ ceiling: .7 })] },
    track("harp", all.map(c => H[c]).join(" | ")), track("flute", mel),
    track("strings", [rest(4, 8), ...all.slice(4).map(c => chord(c, 3) + " -".repeat(7))].join(" | "), { vol: .55 }),
    track("violin", [rest(8, 8), cel].join(" | "), { vol: .22 }))
}
