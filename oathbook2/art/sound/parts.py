# Cuts the parts we use out of the free recordings (see rec/CREDITS.md) and bends their pitch, like slowing a tape.
# python3 parts.py <folder with the downloads>; writes rec/*.wav, which samples.cx.js layers
import sys, subprocess, pathlib, wave
import numpy as np
SR, IN, OUT = 44100, pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent / 'rec'
def load(f, a=0, b=None):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(IN / f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    return x[int(a * SR):int(b * SR) if b else None].astype(float)
def bend(x, curve, secs):  # curve: (time, speed) points. Speed 0.5 is an octave lower and twice as long
    t = np.arange(int(secs * SR)) / SR; at = np.cumsum(np.interp(t, *zip(*curve))); at = at[at < len(x) - 2]
    k = np.convolve(x, np.ones(1), 'same'); return np.interp(at, np.arange(len(k)), k)
def swell(x, pts): t = np.arange(len(x)) / SR; return x * np.interp(t, *zip(*pts))
def save(n, x, peak=.95):
    f = min(len(x), 400); x = x - x.mean(); x[:f // 4] *= np.linspace(0, 1, f // 4); x[-f:] *= np.linspace(1, 0, f); x = x / np.abs(x).max() * peak
    with wave.open(str(OUT / (n + '.wav')), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
    print(n, round(len(x) / SR, 2), 's')
OUT.mkdir(exist_ok=True)
rex, bear1, bear2 = 't-rex_calls/t-rex_calls.mp3', 'bear/bear_01.flac', 'bear/bear_02.flac'
# the voice of a giant beast: rises, holds, breaks and falls
arc = lambda k, s: [(0, .72 * k), (.35, 1.06 * k), (.6, 1.12 * k), (s * .55, 1.0 * k), (s * .8, .78 * k), (s, .5 * k)]
save('beast', swell(bend(load(rex, 26.6, 35), arc(1.05, 2.8), 2.8), [(0, .35), (.3, 1), (1.5, .95), (2.2, .6), (2.8, 0)]))
save('beast_low', swell(bend(load(rex, 36.5, 45), arc(.62, 3.1), 3.1), [(0, .8), (.5, 1), (1.9, .8), (3.1, 0)]))
save('growl', swell(bend(load(rex, 5.0, 9.4), [(0, 1.25), (1.6, .8)], 1.6), [(0, .2), (.4, 1), (1.6, 0)]))
save('bear_a', swell(bend(load(bear2), [(0, .52), (.4, .74), (1.1, .66), (1.9, .46)], 2.0), [(0, .5), (.35, 1), (1.3, .9), (2.0, 0)]))
save('bear_b', swell(bend(load(bear1), [(0, .40), (.5, .52), (1.4, .44), (2.4, .32)], 2.4), [(0, .6), (.4, 1), (1.6, .8), (2.4, 0)]))
save('bear_c', swell(bend(load(bear2), [(0, .95), (.3, 1.12), (.9, .9), (1.2, .7)], 1.2), [(0, .6), (.2, 1), (.8, .7), (1.2, 0)]))
save('troll', swell(bend(load('troll-roars_0/troll-roars_0.ogg', 1.72, 3.0), [(0, .78), (.3, .82), (1.4, .46), (2, .38)], 2.1), [(0, 1), (1, .8), (2.1, 0)]))
# the blast
B = '25-CC0-bang-sfx/'
save('crack', load(B + 'cannon_01.ogg', 0, 1.2)); save('shot', load(B + 'bang_09.ogg')); save('boom', bend(load(B + 'cannon_02.ogg'), [(0, .8), (.2, .62), (2.4, .5)], 2.6))
save('blast', swell(load('Chunky_Explosion/Chunky_Explosion.mp3', 0, 3.6), [(0, 1), (1, .7), (3.6, 0)])); save('sparks', load(B + 'fw_04.ogg', .15, 2.3))
r = load(B + 'cannon_02.ogg', 0, 1.3)[::-1]; save('suck', swell(bend(r, [(0, 1), (.4, 1.3), (.75, 2)], .75), [(0, 0), (.4, .25), (.7, 1), (.75, 0)]))
