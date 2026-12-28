# python3 spells.py <folder> [bigger] : puts the pictures of spells.mjs together: a row for every spell, the figures between the two layers
import glob, json, pathlib, sys
from PIL import Image, ImageDraw
if sys.argv[1] == 'stills':   # one picture out of each folder, cut around the action
    import subprocess; O = Image.new('RGB', (168 * len(sys.argv[3:]), 140))
    for i, n in enumerate(sys.argv[3:]): d = f'{sys.argv[2]}/{n}'; subprocess.run([sys.executable, __file__, d, 'plain'], check=True, stdout=subprocess.DEVNULL); J = json.loads(open(d + '/where.json').read()); x = J['C'][0] if n in ('shield', 'thunder') else J['F'][0] - (34 if n in ('ice', 'lightning', 'death', 'travel') else 0); y = J['F'][1] - (108 if n != 'thunder' else 96); O.paste(Image.open(d + '/sheet.png').crop((int(x - 84), int(y), int(x + 84), int(y + 140))), (i * 168, 0))
    O.save(pathlib.Path(__file__).resolve().parent / '../../../src/art/samples/spells.webp', lossless=True); print(O.size); sys.exit()
D = pathlib.Path(sys.argv[1]); J = json.loads((D / 'where.json').read_text()); W, H = J['W'], J['H']; R = pathlib.Path(__file__).resolve().parent / '../../../src/art/samples'; T = (R / 'list.js').read_text()
import re
def fig(n): c = int(re.search(r'"%s":\[(\d+)' % n, T)[1]); return Image.open(R / (n + '.webp')).convert('RGBA').crop((0, 0, c, c)), c
A, a = fig('bram'); B, b = fig('bandit'); B = B.transpose(Image.FLIP_LEFT_RIGHT)
G = Image.new('RGBA', (W, H)); g = ImageDraw.Draw(G)
for y in range(H): k = y / H; g.line((0, y, W, y), fill=(int(20 + 22 * k), int(30 + 34 * k), int(30 + 12 * k), 255))
N = max(len(glob.glob(f'{D}/{n}_*_0.raw')) for n in J['n']); O = Image.new('RGB', (W * N, H * len(J['n'])))
for r, n in enumerate(J['n']):
    for i in range(N):
        try: L = [Image.frombytes('RGBA', (W, H), (D / f'{n}_{i}_{j}.raw').read_bytes()) for j in (0, 1)]
        except FileNotFoundError: continue
        p = G.copy(); p.alpha_composite(L[0]); p.alpha_composite(A, (int(J['C'][0] - a / 2), int(J['C'][1] - a + 10))); p.alpha_composite(B, (int(J['F'][0] - b / 2), int(J['F'][1] - b + 10))); p.alpha_composite(L[1]); len(sys.argv) > 2 or ImageDraw.Draw(p).text((5, 4), n, fill='white'); O.paste(p.convert('RGB'), (i * W, r * H))
O.save(D / 'sheet.png'); print(O.size)
