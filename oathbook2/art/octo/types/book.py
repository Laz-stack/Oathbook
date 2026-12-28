# python3 book.py <folder> [spells in a row] : puts the pictures of book.mjs together, with two figures between the two layers
import json, pathlib, re, sys
from PIL import Image, ImageDraw
D = pathlib.Path(sys.argv[1]); J = json.loads((D / 'where.json').read_text()); W, H, N = J['W'], J['H'], J['N']; per = int(sys.argv[2]) if len(sys.argv) > 2 else 2; R = pathlib.Path(__file__).resolve().parent / '../../..'
names = re.findall(r'^"(.+?)":\[(\d+),', (R / 'src/art/big_list.js').read_text(), re.M); S = Image.open(R / 'big/small.webp').convert('RGBA')
def fig(n):
    i = [x[0] for x in names].index(n); p = S.crop((i % 15 * 160, i // 15 * 132, i % 15 * 160 + 160, i // 15 * 132 + 132)); return p.crop(p.getbbox())
A, B = fig('Mage'), fig('Bandit'); B = B.transpose(Image.FLIP_LEFT_RIGHT); G = Image.new('RGBA', (W, H)); g = ImageDraw.Draw(G)
for y in range(H): k = y / H; g.line((0, y, W, y), fill=(int(24 + 26 * k), int(36 + 38 * k), int(34 + 16 * k), 255))
rows = -(-len(J['n']) // per); O = Image.new('RGB', (W * N * per, H * rows))
for r, n in enumerate(J['n']):
    for i in range(N):
        try: L = [Image.frombytes('RGBA', (W, H), (D / f'{r}_{i}_{j}.raw').read_bytes()) for j in (0, 1)]
        except FileNotFoundError: continue
        p = G.copy(); p.alpha_composite(L[0]); [p.alpha_composite(q, (int(J[w][0] - q.width / 2), int(J[w][1] - q.height + 4))) for q, w in ((A, 'C'), (B, 'F'))]; p.alpha_composite(L[1]); i or ImageDraw.Draw(p).text((5, 4), n[0], fill='white'); O.paste(p.convert('RGB'), ((r % per * N + i) * W, r // per * H))
O.save(D / 'sheet.png'); print(O.size)
