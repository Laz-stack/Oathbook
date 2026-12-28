// The recorded sounds and songs (page/sound/, made in art/sound/). They load after the first tap. Until then, or when they cannot
// be read, everything still sounds: sound.js and rich/sounds.js make a simpler version by themselves.
const bytes = t => { const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); return b.buffer; };
const get = async n => { const r = await fetch(`sound/${n}.json`); if (!r.ok) throw Error(`${n} ${r.status}`); return r.json(); };
const SIZE = { Tiny: 1.75, Small: 1.45, Medium: 1.15, Large: 1, Huge: .84, Gargantuan: .7 }, STEPS = [0, .35, 1, 1.5];
const VOICE = { dragon: 'dragon', beast: 'beast', giant: 'giant', undead: 'undead', fiend: 'fiend', fey: 'spirit', celestial: 'holy', aberration: 'weird', construct: 'stone', elemental: 'stone', ooze: 'slime', plant: 'wood', humanoid: 'people', monstrosity: 'monster' };
const SONG = { home: 'home', calm: 'calm', town: 'village', danger: 'danger', battle: 'battle', boss: 'boss', wrath: 'boss', victory: 'victory' };
export const voiceOf = m => /swarm/i.test(m.type + m.name) ? 'swarm' : VOICE[(m.type || '').split(' ')[0].toLowerCase()] || 'monster';

export const FILES = {
  // two volume knobs: steps 0 to 3, 2 is normal
  volume(kind, step) { (this.vols ||= { music: 2, fx: 2 })[kind] = step; const g = kind === 'music' ? this.tunes : this.out; if (g) g.gain.setTargetAtTime(STEPS[step] ?? 1, this.t, .05); },
  // ---- short sounds
  async openFiles() { if (this.bank || globalThis.oathbookTest && !globalThis.oathbookSound) return; this.bank = {}; try { const [b] = await Promise.all([get('sounds'), this.song(this.score || 'calm')]); this.bank = b; for (const n of ['dice_roll', 'swing.blade', 'swing.heavy', 'swing.light', 'hit.slash', 'hit.pierce', 'hit.blunt', 'miss', 'armor', 'page']) await this.buffer(n); } catch (e) { console.info('Recorded sounds are not here, the app makes its own', e.message); } },
  async decode(t) { const b = await this.ctx.decodeAudioData(bytes(t)), d = b.getChannelData(0); let i = 0; while (i < 4000 && Math.abs(d[i]) < .002) i++; b.skip = i < 4000 ? Math.max(0, i - 40) / b.sampleRate : 0; return b; },
  buffer(n) { const k = (this.kept ||= new Map()); let p = k.get(n); if (p) { k.delete(n); k.set(n, p); return p; } p = this.decode(this.bank[n]).then(b => (p.now = b)); p.catch(() => { delete this.bank[n]; }); k.set(n, p); if (k.size > 34) k.delete(k.keys().next().value); return p; },
  // plays a recorded sound; false means: make it yourself
  rec(n, { rate = 1, vol = 1, vary = .05, at = 0, pan = 0 } = {}) {
    const c = this.ctx; if (!c || !this.bank?.[n]) return false; const from = this.t; rate *= 1 + (Math.random() * 2 - 1) * vary;
    const go = b => { const late = this.t - from; if (late > .3) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; let o = s.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; o = o.connect(p); } o.connect(this.out); s.start(Math.max(this.t, from + at), b.skip); (this.played ||= []).push(n); if (this.played.length > 60) this.played.shift(); };
    const p = this.buffer(n); if (p.now) go(p.now); else p.then(go).catch(() => {}); return true;
  },
  voice(m, o = {}) { return this.rec('voice.' + voiceOf(m), { rate: SIZE[m.size] || 1, vary: .06, ...o }); },
  cry(m, big) { return this.rec(big ? 'hurt.big' : 'hurt.small', { rate: (SIZE[m.size] || 1) ** .8, vary: .12, vol: .8 }); },
  // ---- songs: one plays, the next one fades in over it. Every song goes on without a gap
  async song(k) {
    const n = SONG[k], c = this.ctx; if (!c || !n || this.noSongs || globalThis.oathbookTest && !globalThis.oathbookSound) return; const rate = k === 'wrath' ? 1.06 : 1; if (this.now4?.n === n) { this.now4.s.playbackRate.setTargetAtTime(rate, this.t, .5); this.want4 = n; return; } this.want4 = n;
    let b = this.songs?.[n]; try { if (!b) { const f = await get(n); b = await c.decodeAudioData(bytes(f.mp3)); b.from = f.pre; b.till = f.pre + f.len; this.songs = { ...Object.fromEntries(Object.entries(this.songs || {}).slice(-1)), [n]: b }; } } catch (e) { this.noSongs = true; console.info('Songs are not here, the app plays its own tune', e.message); this.quietSong(); return; }
    if (this.want4 !== n || this.now4?.n === n) return; this.quietSong(this.now4 ? 1.4 : .5); const s = c.createBufferSource(), g = c.createGain(), t = Math.max(this.t, (this.rest || 0) - .4); s.buffer = b; s.loop = true; s.loopStart = b.from; s.loopEnd = b.till; s.playbackRate.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (['battle', 'boss'].includes(n) ? .25 : 1.6)); s.connect(g).connect(this.tunes); s.start(t, b.from); this.now4 = { n, s, g };
  },
  quietSong(len = .6) { const x = this.now4; if (!x) return; this.now4 = null; const t = this.t; x.g.gain.cancelScheduledValues(t); x.g.gain.setValueAtTime(x.g.gain.value, t); x.g.gain.linearRampToValueAtTime(0, t + len); x.s.stop(t + len + .1); },
  hush(len) { const x = this.now4; this.rest = this.t + len; if (!x) return; const t = this.t, g = x.g.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + .35); g.setValueAtTime(0, t + len); g.linearRampToValueAtTime(1, t + len + 1.8); },
};
