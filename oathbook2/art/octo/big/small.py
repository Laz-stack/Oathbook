# python3 small.py : the first picture of every big monster, small, all in one file (big/small.webp) for the model gallery. build.sh runs it when a monster was redrawn
import pathlib, re
from PIL import Image
R = pathlib.Path(__file__).resolve().parent / '../../..'; T = (R / 'src/art/big_list.js').read_text(); L = re.findall(r'^"(.+?)":\[(\d+),', T, re.M); W, H = 160, 132; O = Image.new('RGBA', (15 * W, -(-len(L) // 15) * H))
for i, (n, w) in enumerate(L):
    w = int(w); c = Image.open(R / 'big' / (re.sub('[^a-z]+', '_', n.lower()) + '.webp')).convert('RGBA').crop((0, 0, w, w)); c = c.crop(c.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); k = min(1, W / c.width, H / c.height); s = c.convert('RGBa').resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS).convert('RGBA'); O.paste(s, (i % 15 * W + (W - s.width) // 2, (i // 15 + 1) * H - s.height))
O.save(R / 'big/small.webp', quality=86, method=5); print('small pictures', len(L), (R / 'big/small.webp').stat().st_size // 1024, 'KB')
