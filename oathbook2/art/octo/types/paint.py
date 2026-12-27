# Painting by hand with shapes: everything is placed by coordinates (in final pixels), painted 8 times finer, then every pixel takes the colour that covers most of it.
import math, numpy as np
from PIL import Image, ImageDraw
S = 8
def spline(p, closed=True, n=10):
    p = [tuple(map(float, q)) for q in p]; N = len(p); o = []
    for i in range(N if closed else N - 1):
        g = (lambda j: p[j % N]) if closed else (lambda j: p[max(0, min(N - 1, j))])
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for k in range(n):
            t = k / n; o.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in range(len(b))))
    if not closed: o.append(p[-1])
    return o
def pts(s): return [tuple(float(v) for v in q.split(',')) for q in s.split()] if isinstance(s, str) else s
class Art:
    def __init__(s, w, h, pal): s.w, s.h, s.keys = w, h, list(pal); s.pal = pal; s.a = np.zeros((h * S, w * S), np.uint8); s.px = []; s.last = None
    def _put(s, m, c, clip):
        if clip is not None: m = m & clip
        s.a[m] = 0 if c == '_' else s.keys.index(c) + 1; s.last = m; return m
    def mask(s): return Image.new('1', (s.w * S, s.h * S))
    def shape(s, p, c, clip=None, soft=True):
        q = pts(p); q = spline(q) if soft else q; im = s.mask(); ImageDraw.Draw(im).polygon([(x * S, y * S) for x, y in q], fill=1); return s._put(np.array(im), c, clip)
    def zig(s, p, c, clip=None): return s.shape(p, c, clip, False)
    def limb(s, p, c, clip=None, k=1, dx=0, dy=0):  # points x,y,radius
        im = s.mask(); d = ImageDraw.Draw(im)
        for x, y, r in spline(pts(p), False, 16): r = max(.05, r * k); x += dx; y += dy; d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=1)
        return s._put(np.array(im), c, clip)
    def tufts(s, L, c, clip=None):  # x,y,angle,length,width ; angle in degrees, 0 = right, 90 = down
        for q in L.split():
            x, y, a, l, w = map(float, q.split(',')); a = math.radians(a); e = (x + math.cos(a) * l, y + math.sin(a) * l); nx, ny = -math.sin(a) * w / 2, math.cos(a) * w / 2
            s.shape([(x + nx, y + ny), (x - nx, y - ny), e], c, clip, False)
    def dots(s, L, c): s.px += [(int(a), int(b), c) for a, b in (q.split(',') for q in L.split())]
    def image(s):
        n = len(s.keys) + 1; b = s.a.reshape(s.h, S, s.w, S).transpose(0, 2, 1, 3).reshape(s.h, s.w, S * S); cnt = np.stack([(b == i).sum(2) for i in range(n)], 2)
        on = cnt[:, :, 0] < S * S * .5; best = cnt[:, :, 1:].argmax(2) + 1; o = Image.new('RGBA', (s.w, s.h)); rgb = [None] + [tuple(int(s.pal[k][i:i + 2], 16) for i in (1, 3, 5)) + (255,) for k in s.keys]
        for y in range(s.h):
            for x in range(s.w):
                if on[y, x]: o.putpixel((x, y), rgb[best[y, x]])
        for x, y, c in s.px: o.putpixel((x, y), (0, 0, 0, 0) if c == '_' else rgb[s.keys.index(c) + 1])
        return o
