// Finds who speaks on a page of the Dungeon Master, so the screen can put the name in front of the speech and keep the rest quieter.
// The words of the story are never changed; only a bare "says Dorn" is left out when the name already stands in front.
const FOLK = 'boy|girl|child|kid|lad|lass|man|woman|elder|youth|stranger|traveller|traveler|farmer|miller|smith|blacksmith|baker|cook|innkeeper|barkeep|bartender|landlord|landlady|merchant|trader|peddler|shopkeeper|guard|guardsman|watchman|soldier|captain|sergeant|knight|lord|lady|king|queen|prince|princess|duke|baron|baroness|mayor|reeve|steward|servant|maid|priest|priestess|monk|nun|acolyte|cleric|druid|witch|wizard|mage|sorcerer|sorceress|warlock|sage|scholar|scribe|healer|herbalist|hermit|hunter|huntress|ranger|scout|ferryman|sailor|fisherman|fisherwoman|shepherd|woodcutter|miner|bard|singer|minstrel|beggar|thief|bandit|robber|pirate|smuggler|cultist|leader|chief|chieftain|prisoner|messenger|mother|father|brother|sister|son|daughter|grandmother|grandfather|widow|widower|wife|husband|uncle|aunt|elf|dwarf|halfling|gnome|orc|goblin|kobold|hobgoblin|bugbear|ogre|troll|giant|dragon|fairy|pixie|dryad|satyr|centaur|devil|demon|imp|ghost|spirit|vampire|hag|lich|sphinx|voice';
const SAYS = 'says|asks|answers|replies|adds|whispers|mutters|murmurs|shouts|calls|cries|growls|hisses|snaps|begs|warns|continues|barks|croaks|rasps|snarls|said|asked|answered|replied|added|whispered|muttered|murmured|shouted|called|cried|growled|hissed|snapped|begged|warned|continued';
// the same in Indonesian: "Anak itu", "Penjaga tua itu", "Seorang wanita"; kata Mara, bisik Mara
const ORANG = 'anak|bocah|gadis|pemuda|pemudi|pria|lelaki|laki-laki|wanita|perempuan|kakek|nenek|ibu|bapak|ayah|paman|bibi|kakak|adik|putra|putri|istri|suami|janda|tetua|orang|petani|penggiling|pandai besi|tukang|juru masak|pemilik|pelayan|pedagang|saudagar|penjual|penjaga|pengawal|prajurit|kapten|ksatria|kesatria|raja|ratu|pangeran|pendeta|biarawan|biarawati|penyihir|dukun|cendekiawan|tabib|pertapa|pemburu|pelaut|nelayan|gembala|penebang|penambang|penyair|penyanyi|pengemis|pencuri|bandit|perampok|penyelundup|pengikut|pemimpin|kepala|tahanan|utusan|elf|kurcaci|dwarf|halfling|gnome|orc|goblin|kobold|hobgoblin|bugbear|ogre|troll|raksasa|naga|peri|iblis|hantu|arwah|roh|vampir|suara|makhluk|sosok', BIG = ORANG.replace(/(^|\|)(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
const KATA = 'kata|ujar|tanya|jawab|sahut|bisik|gumam|seru|teriak|geram|desis|tukas|balas|sambung|lanjut|tambah|pinta|ucap|tutur|bentak|rintih|isak|gerutu';
const PART = 'voice|eyes|eye|face|jaw|gaze|smile|grin|mouth|lips|brow|brows|hand|hands|shoulders|fingers|knuckles|expression|laugh';
const TITLE = /^(the|old|young|lord|lady|captain|sir|brother|sister|father|mother|master|of|and|von|van|de)$/i, esc = s => s.replace(/[^\p{L}\p{N} ]/gu, '\\$&');
// the ways a story may call the people who are there: "Captain Dorn", "Dorn"
function called(names) { const L = new Set(); for (const n of names) { if (!n) continue; L.add(n); for (const w of n.split(/\s+/)) if (w.length > 2 && /^\p{Lu}/u.test(w) && !TITLE.test(w)) L.add(w); } return [...L].sort((a, b) => b.length - a.length).map(esc); }
const memo = { k: '', v: null };
function rules(names) {
  const k = names.join('|'); if (memo.v && memo.k === k) return memo.v; const N = called(names), who = `(?:${N.length ? `(?:(?:Captain|Old|Young|Lord|Lady|Sir|Brother|Sister|Father|Mother|Master) )?(?:${N.join('|')})|` : ''}(?:[Tt]he|[Aa]n?) (?:[\\p{Ll}-]+ ){0,3}?(?:${FOLK})|(?:[Ss]eorang|[Ss]eekor|[Ss]i) (?:${ORANG})|(?:${ORANG}|${BIG})(?: [\\p{Ll}-]+){0,3}? itu)(?![\\p{L}])`;
  memo.k = k; return memo.v = { first: new RegExp(`^(${who})(?!['’]s (?!(?:\\p{Ll}+ )?(?:${PART})\\b))`, 'u'), after: new RegExp(`^,?\\s*(?:(?:${SAYS}|${KATA}) (${who})|(${who}) (?:\\p{Ll}+ly )?(?:${SAYS})\\b)`, 'u'), tag: new RegExp(`^,?\\s*(?:(?:${KATA})nya|(?:${SAYS}|${KATA}) ${who}|(?:${who}|[Hh]e|[Ss]he|[Tt]hey) (?:${SAYS}))\\s*[.,:]?\\s*$`, 'u') };
}
const up = s => s.replace(/^an? /i, 'The ').replace(/^(?:seorang|seekor) /i, '').replace(/^\p{Ll}/u, c => c.toUpperCase()), sentences = s => s.split(/(?<=[.!?…])\s+/).map(x => x.trim()).filter(Boolean);
// the one who does something in the last sentence before the speech; "he" and "she" look one sentence back
function doer(t, R) { for (const s of sentences(t).reverse()) { const m = R.first.exec(s) || R.after.exec(s); if (m) return up(m[1] || m[2]); if (!/^(?:he|she|they|his|her|their|then he|then she|ia|dia|mereka|lalu ia|lalu dia)\b/i.test(s)) return null; } return undefined; }
// one paragraph: pieces of telling and of speech. A few quoted words inside a sentence, like a sign or a nickname, are no speech
function cutUp(p) {
  const L = []; let last = 0; for (const m of p.matchAll(/["“][^"“”]*(?:["”]|$)/g)) { const open = !/["”]$/.test(m[0].slice(1)), before = p.slice(0, m.index), inside = m[0].replace(/["“”]/g, '').trim(); if (!inside || !/(?:^|[.!?…,:;)–—*-])\s*$/.test(before) || !open && !/[.!?…,–—-]\*?$/.test(inside)) continue; if (before.slice(last).trim()) L.push({ t: before.slice(last) }); L.push({ t: m[0], q: true }); last = m.index + m[0].length; }
  if (p.slice(last).trim()) L.push({ t: p.slice(last) }); return L;
}
// gives [{ who, bits: [{ t, q }] }]: a line with a speaker, or a paragraph of telling (who is null)
export function voices(text, names = []) {
  const R = rules(names), out = []; for (const p of String(text).split(/\n+/).map(x => x.trim()).filter(Boolean)) {
    const m = /^\*{0,2}(\p{Lu}[^:"“\n*]{1,38})\*{0,2}:\*{0,2}\s*(["“].*)$/u.exec(p); if (m) { out.push({ who: m[1].trim(), bits: cutUp(m[2]) }); continue; }
    const L = cutUp(p); if (!L.some(x => x.q)) { out.push({ who: null, bits: L }); continue; } let who = null, told = '', cur = null; const tell = b => { if (!cur || cur.who) out.push(cur = { who: null, bits: [] }); cur.bits.push(b); };
    L.forEach((b, i) => {
      if (!b.q) { told += ' ' + b.t; const mute = R.tag.test(b.t.trim()) && (L[i - 1]?.q && cur?.who || L[i + 1]?.q && doer(b.t.trim(), R)); if (!mute) tell(b); return; }
      const next = L[i + 1] && !L[i + 1].q ? L[i + 1].t : '', a = R.after.exec(next), d = told ? doer(told, R) : undefined; if (a) who = up(a[1] || a[2]); else if (d !== undefined) who = d; else if (!told) { const f = R.first.exec(next.trim()); who = f ? up(f[1]) : who; }
      told = ''; if (!who) return tell(b); if (cur?.who === who) cur.bits.push(b); else out.push(cur = { who, bits: [b] });
    });
  } return out;
}
