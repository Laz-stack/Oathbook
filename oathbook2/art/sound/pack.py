# Packs the finished sounds and songs into page/sound/: a few text files with mp3 inside (pages on claude.ai may refuse sound files).
# First: node <chirp>/bin/chirp.js build game.cx.js --only <all names> --out <folder>, the same for music.cx.js. Then: python3 pack.py <folder>
import base64, json, pathlib, re, subprocess, sys, wave
import numpy as np
here = pathlib.Path(__file__).parent; src = pathlib.Path(sys.argv[1]); out = here / '../../page/sound'; out.mkdir(exist_ok=True)
RATE = 44100
def read(f):
    with wave.open(str(f)) as w: return np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, w.getnchannels()).astype(float) / 32768
def loud(x, win):   # the loudest moment, as heard over `win` seconds
    m = (x ** 2).mean(1); k = max(1, int(win * RATE)); c = np.cumsum(np.concatenate([[0], m])); return np.sqrt(max((c[k:] - c[:-k]) / k)) if len(m) > k else np.sqrt(m.mean())
def mp3(x, kbps):
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
    return base64.b64encode(subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(RATE), '-ac', str(x.shape[1]), '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-f', 'mp3', '-'], input=pcm, capture_output=True, check=True).stdout).decode()
# how loud each kind should be (dB, loudest 80 ms): blows and blasts loud, the gathering before them clearly softer
LEVEL = [('.gather', -21), ('omen', -14), ('.hit', -9.5), ('hit.crit', -8), ('hit.', -12), ('voice', -10), ('hurt', -15), ('swing', -22), ('miss', -25), ('bow', -16), ('armor', -14), ('block', -13), ('break', -12), ('crumble', -20), ('coins', -22), ('page', -28), ('drop', -15), ('runaway', -22), ('dice_roll', -17), ('win', -13), ('lose', -14), ('level', -14), ('quest', -16)]
names = [n for f in ('game.cx.js', 'music.cx.js') for n in re.findall(r'^sfx\("([^"]+)', (here / f).read_text(), re.M)] + ['dice_roll']; bank = {}
for n in names:
    x = read(src / 'sfx' / f'{n}.wav'); want = next((l for k, l in LEVEL if k == n), None) or next((l for k, l in LEVEL if k in n), -14)
    if n.startswith('hit.'): want = -8 if n == 'hit.crit' else -12
    g = min(10 ** (want / 20) / loud(x, .08), .97 / np.abs(x).max()); x = x * g
    env = np.abs(x).max(1); last = np.nonzero(env > .003)[0]; end = min(len(x), (last[-1] if len(last) else 0) + 2000); x = x[:end]; f = min(1500, end); x[-f:] *= np.linspace(1, 0, f)[:, None]
    bank[n] = mp3(x, 80)
(out / 'sounds.json').write_text(json.dumps(bank)); print('sounds', len(bank), len(json.dumps(bank)) // 1024, 'KB')
SONGS = {'home': -21, 'calm_song': -21, 'village': -21, 'danger': -21, 'battle_song': -17.5, 'boss': -17, 'victory': -20}
for n, want in SONGS.items():
    x = read(src / 'music' / f'{n}.wav'); rms = np.sqrt((x ** 2).mean()); x = x * min(10 ** (want / 20) / rms, .97 / np.abs(x).max()); p = int(.2 * RATE)
    # a little of the end goes before the start and of the start after the end: the loop stays exact whatever the mp3 adds
    t = json.dumps({'len': len(x) / RATE, 'pre': .2, 'mp3': mp3(np.concatenate([x[-p:], x, x[:p]]), 112)}); (out / f"{n.replace('_song', '')}.json").write_text(t); print(n, round(len(x) / RATE, 1), 's', len(t) // 1024, 'KB')
