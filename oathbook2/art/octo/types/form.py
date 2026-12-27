# Painting with form: every part of the body is round and gets its light from above and a little from the front.
# Coordinates are final pixels, painted 8 times finer. Folds and hair change the LIGHT, not the colour, so the shades always follow the body.
# Each material is a row of colours from dark to light (the dark ones cooler, the light ones warmer), as on the goblin.
import math, numpy as np
from PIL import Image, ImageDraw
from paint import spline, pts, S
LIGHT = np.array([.30, -.62, .72]); LIGHT = LIGHT / np.linalg.norm(LIGHT)
def blur(a, r):  # soft edge, r in small pixels
    r = max(1, int(r)); k = np.ones(2 * r + 1) / (2 * r + 1); p = np.pad(a, ((r, r), (r, r)), 'edge')
    for _ in range(2): p = np.apply_along_axis(np.convolve, 0, p, k, 'same'); p = np.apply_along_axis(np.convolve, 1, p, k, 'same')
    return p[r:-r, r:-r]
class Form:
    def __init__(s, w, h, ramps, ox=0, oy=0, z=1.):  # z = size of the whole figure
        s.z = z
        s.w, s.h, s.r, s.names = w, h, {k: [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) for c in v.split()] for k, v in ramps.items()}, list(ramps)
        s.m = np.zeros((h * S, w * S), np.uint8); s.v = np.zeros((h * S, w * S)); s.ox, s.oy = ox, oy; s.px = []; s.Y, s.X = np.mgrid[0:h * S, 0:w * S]; s.last = None; s.k = 1.; s.b = 0.
    def tone(s, k=1., b=0.): s.k, s.b = k, b   # far parts: less light
    def _P(s, p): return [(q[0] * s.z + s.ox, q[1] * s.z + s.oy, *[r * s.z for r in q[2:]]) for q in pts(p)]
    def _put(s, m, v, mat, ao, clip):
        if clip is not None: m = m & clip
        if ao:   # the part under this one gets a dark edge, mostly below
            f = m.astype(float); d = blur(f, 5); e = np.clip(np.roll(d, 5, 0) * 1.7, 0, 1); s.v -= np.where(m, 0, e) * ao
        s.v[m] = (v * s.k + s.b)[m]; s.m[m] = s.names.index(mat) + 1; s.last = m; return m
    def limb(s, p, mat, ao=.35, clip=None, flat=1.):
        P = spline(s._P(p), False, 14); z = np.full(s.v.shape, -1.); v = np.zeros(s.v.shape)
        for x, y, r in P:
            r = max(.1, r) * S; x *= S; y *= S; x0, x1, y0, y1 = int(max(0, x - r)), int(min(s.w * S, x + r + 2)), int(max(0, y - r)), int(min(s.h * S, y + r + 2))
            if x1 <= x0 or y1 <= y0: continue
            X, Y = s.X[y0:y1, x0:x1], s.Y[y0:y1, x0:x1]; dx, dy = (X - x) / r, (Y - y) / r; q = 1 - dx * dx - dy * dy; h = np.sqrt(np.clip(q, 0, 1)); Z = np.where(q > 0, h * r, -1); t = Z > z[y0:y1, x0:x1]
            L = (dx * LIGHT[0] + dy * LIGHT[1]) * flat + h * LIGHT[2] + (1 - flat) * .3; v[y0:y1, x0:x1][t] = L[t]; z[y0:y1, x0:x1][t] = Z[t]
        return s._put(z > 0, np.clip(v * .82 + .18, 0, 1), mat, ao, clip)
    def _mask(s, P): im = Image.new('1', (s.w * S, s.h * S)); ImageDraw.Draw(im).polygon([(x * S, y * S) for x, y in P], fill=1); return np.array(im)
    def shape(s, p, mat, puff=3, ao=.35, clip=None, soft=True, b=0.):
        P = s._P(p); m = s._mask(spline(P) if soft else P); f = m.astype(float); h = sum(blur(f, puff * S * q) for q in (.25, .5, 1.)) / 3; h = np.sqrt(np.clip((h - .3) / .7, 0, 1)) * puff * S
        gy, gx = np.gradient(blur(h, 2)); n = 1 / np.sqrt(gx * gx + gy * gy + 1); L = (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) * n
        return s._put(m, np.clip(L * .82 + .18 + b, 0, 1), mat, ao, clip)
    def zig(s, p, mat, puff=2, ao=.35, clip=None, b=0.): return s.shape(p, mat, puff, ao, clip, False, b)
    def fold(s, L, d, clip=None):  # each: x,y x,y .. ,w  -> "x,y,w x,y,w | x,y,w ..." a soft stroke that adds or takes light
        clip = s.last if clip is None else clip
        for q in L.split('|'):
            a = np.zeros(s.v.shape); P = spline(s._P(q.strip()), False, 14)
            for x, y, w in P:
                w = max(.12, w) * S; x *= S; y *= S; x0, x1, y0, y1 = int(max(0, x - w)), int(min(s.w * S, x + w + 2)), int(max(0, y - w)), int(min(s.h * S, y + w + 2))
                if x1 <= x0 or y1 <= y0: continue
                D = np.hypot(s.X[y0:y1, x0:x1] - x, s.Y[y0:y1, x0:x1] - y) / w; a[y0:y1, x0:x1] = np.maximum(a[y0:y1, x0:x1], np.clip(1.5 - 1.5 * D, 0, 1))
            s.v += np.where(clip, a * d, 0)
    def tufts(s, L, mat=None, d=0., clip=None, ao=0.):  # x,y,angle,length,width: hair and torn ends. mat None = only light
        for q in L.split():
            x, y, a, l, w = map(float, q.split(',')); x = x * s.z + s.ox; y = y * s.z + s.oy; l *= s.z; w *= s.z; a = math.radians(a); e = (x + math.cos(a) * l, y + math.sin(a) * l); nx, ny = -math.sin(a) * w / 2, math.cos(a) * w / 2
            m = s._mask([(x + nx, y + ny), (x - nx, y - ny), e])
            if clip is not None: m = m & clip
            if mat is None: s.v[m] += d
            else:
                on = m & (s.m > 0); base = s.v[on].mean() if on.any() else .4; s.v[m] = base + d; s.m[m] = s.names.index(mat) + 1
    def tint(s, mat, p=None, tufts=None, clip=None, soft=True):  # another colour, same light: markings in the fur
        m = np.zeros(s.m.shape, bool)
        if p: P = s._P(p); m |= s._mask(spline(P) if soft else P)
        for q in (tufts or '').split():
            x, y, a, l, w = map(float, q.split(',')); a = math.radians(a); nx, ny = -math.sin(a) * w / 2, math.cos(a) * w / 2; m |= s._mask([(X * s.z + s.ox, Y * s.z + s.oy) for X, Y in ((x + nx, y + ny), (x - nx, y - ny), (x + math.cos(a) * l, y + math.sin(a) * l))])
        s.m[m & (s.m > 0) & (True if clip is None else clip)] = s.names.index(mat) + 1
    def hair(s, p, a, l, w, step, d, clip=None, seed=1):  # locks of hair lying in one direction: a light lock, then its shadow
        P = s._P(p); area = s._mask(spline(P)); R = np.random.default_rng(seed); x0, y0 = min(q[0] for q in P), min(q[1] for q in P); x1, y1 = max(q[0] for q in P), max(q[1] for q in P); y = y0; k = 0
        while y < y1:
            x = x0 + (k % 2) * step
            while x < x1:
                X, Y = x + R.uniform(-.3, .3) * step, y + R.uniform(-.25, .25) * step; i, j = int(Y * S), int(X * S)
                if 0 <= i < s.h * S and 0 <= j < s.w * S and area[i, j]:
                    A, z, L = a + R.uniform(-9, 9), s.z, l * R.uniform(.8, 1.2); u, v = (X - s.ox) / z, (Y - s.oy) / z; e = math.radians(A + 90)
                    s.tufts(f'{u},{v},{A},{L},{w}', None, d, clip); s.tufts(f'{u + math.cos(e) * w * .9},{v + math.sin(e) * w * .9},{A},{L},{w}', None, -d, clip)
                x += step * 2
            y += step * .62; k += 1
    def dots(s, L, mat, i): s.px += [(int(a), int(b), mat, i) for a, b in (q.split(',') for q in L.split())]  # single final pixels, not moved or resized
    def grid(s, x, y, key, t):  # final pixels by hand: key = letter -> (material, shade); '.' keeps, '_' clears
        for j, l in enumerate(t.strip('\n').split('\n')):
            for i, c in enumerate(l):
                if c != '.' and key.get(c, 0) is None: continue   # None = leave it to the dark line
                if c != '.': s.px.append((x + i, y + j, *(('_', 0) if c == '_' else key[c])))
    def image(s, gain=1., gamma=1.7, crisp=.6, line=None):  # gamma: most of the figure stays dark, light is rare. crisp: every pixel differs a little more from its neighbours
        R = lambda a: a.reshape(s.h, S, s.w, S).transpose(0, 2, 1, 3).reshape(s.h, s.w, S * S); M, V = R(s.m), R(s.v); n = len(s.names); o = Image.new('RGBA', (s.w, s.h))
        cnt = np.stack([(M == i).sum(2) for i in range(n + 1)], 2); on = cnt[:, :, 0] < S * S * .5; best = cnt[:, :, 1:].argmax(2) + 1; hit = M == best[:, :, None]
        v = np.where(on, (V * hit).sum(2) / np.maximum(hit.sum(2), 1), 0); f = np.pad(on.astype(float), 1); p = np.pad(v, 1) * f; N = sum(np.roll(p, d, (0, 1)) for d in ((0, 1), (0, -1), (1, 0), (-1, 0))); C = sum(np.roll(f, d, (0, 1)) for d in ((0, 1), (0, -1), (1, 0), (-1, 0)))
        v = v + crisp * (v - np.where(C > 0, N / np.maximum(C, 1), p)[1:-1, 1:-1]); v = np.clip(v * gain, 0, 1) ** gamma
        for y, x in zip(*np.nonzero(on)): r = s.r[s.names[best[y, x] - 1]]; o.putpixel((int(x), int(y)), r[int(min(v[y, x] * len(r), len(r) - 1))] + (255,))
        for x, y, m, i in s.px: o.putpixel((x, y), (0, 0, 0, 0) if m == '_' else s.r[m][i] + (255,))
        if line:   # one dark line all around, one pixel, the same for every figure
            a = np.pad(np.array(o)[:, :, 3] > 0, 1); e = (np.roll(a, 1, 0) | np.roll(a, -1, 0) | np.roll(a, 1, 1) | np.roll(a, -1, 1)) & ~a
            for y, x in zip(*np.nonzero(e[1:-1, 1:-1])): o.putpixel((int(x), int(y)), tuple(int(line[i:i + 2], 16) for i in (0, 2, 4)) + (255,))
        return o
