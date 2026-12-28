# python3 pack.py : puts the sample figures into the game (section "New figures"): src/art/samples/<name>.webp and list.js.
# One sheet per figure, 41 pictures of 128 x 128 (the moments in src/art/big_moments.js), 10 in a row, feet 10 pixels above the lower edge, facing right.
# Bram moves (../heroes, node look.mjs); the others have one standing picture for everything, and the same picture lying down when they fall.
import json, os, pathlib, re, shutil, subprocess, sys, tempfile
from PIL import Image
sys.dont_write_bytecode = True
here = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(here)); out = here / '../../../src/art/samples'; out.mkdir(exist_ok=True); D = 128; FOOT = 10
import bandit, goblin, wolf
N = 'i0 i1 i2 i3 i4 i5 w0 w1 w2 w3 w4 w5 w6 w7 a0 a1 a2 a3 a4 a5 a6 a7 c0 c1 c2 h0 h1 d0 d1 k0 k1 y0 y1 y2 y3 y4 e0 e1 e2 o0 o1'.split()
LIKE = dict(c0='a0', c1='a7', c2='a7', d0='h1', d1='h1', k0='i2', k1='i2', y0='h0', y1='h0', y2='h0', e0='i0', e1='i2', e2='i4', o0='h0', o1='h1')   # moments Bram has no own picture for yet

def cell(im):
    im = im.convert('RGBA'); im = im.crop(im.getbbox()); c = Image.new('RGBA', (D, D)); c.paste(im, ((D - im.width) // 2, D - FOOT - im.height)); return c
def lying(c, legs=0):   # people fall on their back; an animal sinks onto its belly: the lowest rows (its legs) are left out
    if legs: x0, y0, x1, y1 = c.getbbox(); return cell(c.crop((x0, y0, x1, y1 - legs)))
    return cell(c.transpose(Image.ROTATE_90))
def bram():
    t = tempfile.mkdtemp(); subprocess.run(['node', 'look.mjs', t], cwd=here / '../heroes', check=True); l = json.load(open(t + '/list.json')); raw = open(t + '/all.raw', 'rb').read(); n = D * D * 4
    P = {k: Image.frombytes('RGBA', (D, D), raw[i * n:i * n + n]) for i, k in enumerate(l['N'])}; T = dict(l['t'])
    for k, v in LIKE.items(): P[k], T[k] = P[v], T[v]
    P['y3'] = P['y4'] = lying(P['h0']); T['y3'] = T['y4'] = [0, -8]; return P, T
def still(im, tip, legs=0):
    c = cell(im); P = {k: c for k in N}; T = {k: tip for k in N}; P['y3'] = P['y4'] = lying(c, legs); T['y3'] = T['y4'] = [0, -8]; return P, T
# name: pictures, face [middle x, middle y, size] and tip of the weapon or mouth, both counted from the middle of the feet
ALL = dict(bram=(bram(), [0, -28, 28]), bandit=(still(bandit.draw(True), [18, -36]), [-2, -29, 30]), goblin=(still(goblin.draw(True), [-16, -35]), [4, -26, 30]), wolf=(still(wolf.draw(True), [28, -20], 11), [20, -22, 30]))
L = []
for name, ((P, T), face) in ALL.items():
    s = Image.new('RGBA', (D * 10, D * 5)); [s.paste(P[k], (i % 10 * D, i // 10 * D)) for i, k in enumerate(N)]; s.save(out / (name + '.webp'), lossless=True)
    L.append(json.dumps(name) + ':' + json.dumps([D, 10, face, [v for k in N for v in T[k]]], separators=(',', ':')))
# in the look of the big monsters (../big/medium.js): every moment has its own picture. The last number: how big one pixel is in the battle
BIG = {'wyrmling': 'Red Dragon Wyrmling', 'armor': 'Animated Armor'}
t = tempfile.mkdtemp(); subprocess.run(['node', 'pack.mjs', '|'.join(BIG.values())], cwd=here / '../big', check=True, env={**os.environ, 'SMALL': '1', 'PACK_TO': t}); l = open(t + '/list.mjs').read()
for name, n in BIG.items():
    shutil.copy(t + '/' + re.sub('[^a-z]+', '_', n.lower()) + '.webp', out / (name + '.webp')); L.append(json.dumps(name) + ':' + re.search('"' + n + r'":(.*)\]', l).group(1) + ',1]')
(out / 'list.js').write_text('// Made by art/octo/types/pack.py. Do not change by hand. The same form as big_list.js\nexport const SAMPLES = {\n' + ',\n'.join(L) + '\n};\n'); print('packed', *ALL, *BIG)
