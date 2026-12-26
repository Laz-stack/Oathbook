#!/bin/bash
# Draws the characters again and packs them into models/cast.json. Needs the pxl pixel-art tool (https://github.com/uilianks/pxl).
cd "$(dirname "$0")"; PXL=${PXL:-$HOME/.claude/skills/pxl-pixel-art/bin/pxl.js}; OUT=$(mktemp -d)
for f in mira goblin; do node "$PXL" build $f.px.js --out "$OUT" --no-preview >/dev/null || exit 1; done
python3 - "$OUT/sprites" <<'P'
import sys, json, base64, pathlib
from PIL import Image
D, C, GEM = pathlib.Path(sys.argv[1]), 96, {(0x1a,0x58,0x78), (0x37,0xb6,0xd6), (0xa4,0xf6,0xff)}
def tip(im, c, r):   # the crystal of the staff: the biggest group of blue pixels in one picture; answer = pixels from the feet
    left = {(x, y) for y in range(C) for x in range(C) if im.getpixel((c*C+x, r*C+y))[3] and im.getpixel((c*C+x, r*C+y))[:3] in GEM}; best = []
    while left:
        todo, got = [left.pop()], []
        while todo:
            x, y = todo.pop(); got.append((x, y))
            for a in (-1, 0, 1):
                for b in (-1, 0, 1):
                    if (x+a, y+b) in left: left.discard((x+a, y+b)); todo.append((x+a, y+b))
        if len(got) > len(best): best = got
    return [round(sum(x for x, _ in best)/len(best) - 47.5, 1), round(89.5 - sum(y for _, y in best)/len(best), 1)] if len(best) > 5 else [0, 40]
out = {}
for n, face in (('mira', 'mira_face'), ('goblin', 'goblin_face'), ('goblin2', 'goblin_face2'), ('goblin3', 'goblin_face3')):
    b = lambda f: base64.b64encode((D/(f+'.png')).read_bytes()).decode(); out[n] = {'png': b(n), 'face': b(face)}
    if n == 'mira': im = Image.open(D/'mira.png').convert('RGBA'); out[n]['tip'] = [[tip(im, c, r) for c in range(20)] for r in range(3)]
pathlib.Path('../models/cast.json').write_text(json.dumps(out)); print('packed', {k: len(v['png']) for k, v in out.items()}, out['mira']['tip'][1][10:16])
P
rm -rf "$OUT"
