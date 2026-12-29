// Finds a spell in what the player typed: "I cast detect magic to see if ...", "Hilda casts Bless on us", also with a small slip of the pen.
import { SPELLS } from '../data/spells.js';
const flat = s => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''), NAMES = Object.keys(SPELLS).flatMap(n => (n.includes('/') ? [...n.split('/'), n] : [n]).map(k => ({ n, k: flat(k), words: k.split(/\s+/).length })));
// how many letters differ, up to "most"
function apart(a, b, most) { if (Math.abs(a.length - b.length) > most) return most + 1; let row = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const next = [i]; for (let k = 1; k <= b.length; k++) next[k] = Math.min(row[k] + 1, next[k - 1] + 1, row[k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1)); row = next; } return row[b.length]; }
const NOT = /\b(?:don['’]?t|do not|never|not|can['’]?t|cannot|won['’]?t|if|who|whether|did|does|has|have|had|could|should|would|stop|stops|without|before|already|can (?:i|you|he|she|they|we)|you|he|she|they|someone|somebody)\s+(?:\S+\s+){0,2}$/i;
export function typedSpell(text) {
  const t = String(text).replace(/["“][^"”]*(?:["”]|$)/g, m => ' '.repeat(m.length)); for (const v of t.matchAll(/\b(cast|casts|casting|use|uses|using)\b/gi)) {
    const before = t.slice(0, v.index).split(/[.!?;\n]/).at(-1); if (NOT.test(before)) continue; const plain = /^cast/i.test(v[1]), words = t.slice(v.index + v[0].length).split(/[.!?;\n]/)[0].trim().split(/\s+/).slice(0, 9).map(flat).filter(Boolean); let best = null;
    for (let i = 0; i < Math.min(words.length, plain ? 5 : 3); i++) for (let l = 1; l <= 5 && i + l <= words.length; l++) { const w = words.slice(i, i + l).join(''); for (const q of NAMES) { if (!plain && q.words < 2 && words[i + l] !== 'spell') continue; const most = q.k.length > 10 ? 2 : q.k.length > 6 ? 1 : 0, d = apart(w, q.k, most); if (d > most) continue; const score = q.k.length - d * 4 - i * .5; if (!best || score > best.score) best = { n: q.n, score }; } }
    if (best) return { n: best.n, who: before.trim(), ritual: /\britual/i.test(t) };
  } return null;
}
