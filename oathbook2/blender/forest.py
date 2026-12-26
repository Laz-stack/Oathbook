"""Forest map and its pieces. Run: python forest.py out.glb map.json [preview-path]
The ground is made from the height plan below. One square = 1 unit = 5 feet; height 1 = 5 feet."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sculpt
from sculpt import *
# ---- the plan: heights per square (row 0 = back of the map)
PLAN = ["2222221000000000", "2222211000000000", "1111111000000000", "1111100000000000", "1111000000000000", "1100000000000000", "0000000000000000",
        "0000000000000w00", "00000000000www00", "0000000000www000", "000000000www0000", "00000000www00011", "0000000www000111", "000000www0000111"]
PATH = [(16, 5.2), (12.5, 5.0), (9.5, 6.4), (6.5, 7.2), (4.2, 9.5), (2.8, 14)]
W, D = 16, 14
Hh = np.array([[0 if c == 'w' else int(c) for c in r] for r in PLAN], float); Wt = np.array([[c == 'w' for c in r] for r in PLAN], float)
def grid(A, x, y):      # soft-edged squares: flat in the middle, steep at the borders
    x = np.clip(x-.5, 0, W-1); y = np.clip(y-.5, 0, D-1); i = np.minimum(x.astype(int), W-2); j = np.minimum(y.astype(int), D-2); sx = smooth(.30, .70, x-i); sy = smooth(.30, .70, y-j)
    return (A[j, i]*(1-sx)+A[j, i+1]*sx)*(1-sy)+(A[j+1, i]*(1-sx)+A[j+1, i+1]*sx)*sy
def height(x, y):
    p = np.stack([x*1.1, y*1.1, x*0], 1); wx = x+.16*noise(p+7); wy = y+.16*noise(p+19); h = grid(Hh, wx, wy); w = grid(Wt, wx, wy)
    fl = .035*noise(np.stack([x*.7, y*.7, x*0+3], 1))+.012*noise(np.stack([x*3, y*3, x*0], 1)); return h+fl-.42*smooth(.15, .8, w)
def pathd(x, y):
    P = np.array(PATH, float); q = np.stack([x, y], 1); d = np.full(len(x), 99.)
    for a, b in zip(P[:-1], P[1:]): t = np.clip((q-a)@(b-a)/((b-a)@(b-a)), 0, 1); d = np.minimum(d, np.linalg.norm(q-a-t[:, None]*(b-a), axis=1))
    return d
def ground():
    st = .085; nx = int(W/st)+1; ny = int(D/st)+1; gx, gy = np.meshgrid(np.linspace(0, W, nx), np.linspace(0, D, ny)); x = gx.ravel(); y = gy.ravel(); z = height(x, y); e = .03
    N = np.stack([(height(x-e, y)-height(x+e, y))/(2*e), (height(x, y-e)-height(x, y+e))/(2*e), np.ones(len(x))], 1); N /= np.linalg.norm(N, axis=1)[:, None]
    p3 = np.stack([x, y, z], 1); n1 = noise(p3*.9); n2 = noise(p3*3.7+5); n3 = noise(p3*11); steep = smooth(.80, .55, N[:, 2]); wet = grid(Wt, x, y); pd = pathd(x, y)+.22*n2
    C = lin('#5f8f3f')*(1+.20*n1+.10*n3)[:, None]; w = smooth(.05, .55, n1)[:, None]*.6; C = C*(1-w)+lin('#86a948')*w; w = smooth(.25, .6, noise(p3*1.7+31))[:, None]*.55; C = C*(1-w)+lin('#3f7340')*w
    w = (smooth(.62, .28, pd)*(1-steep))[:, None]; C = C*(1-w)+lin('#a98458')*(1+.16*n3+.12*n2)[:, None]*w
    ro = lin('#8a8578')*(1+.25*noise(np.stack([x*2, y*2, z*9], 1))+.12*n3)[:, None]*(.72+.28*smooth(-.1, .9, z % 1.0001))[:, None]; C = C*(1-steep[:, None])+ro*steep[:, None]
    w = smooth(.10, .42, wet)[:, None]; C = C*(1-w)+lin('#9a8c6a')*(1+.25*n3)[:, None]*w; w = smooth(.45, .95, wet)[:, None]*.6; C = C*(1-w)+lin('#4a5a4c')*w
    low = height(x+.35, y)+height(x-.35, y)+height(x, y+.35)+height(x, y-.35); occ = np.clip((low/4-z)*1.5, 0, .55); C = C*(1-occ[:, None])
    v = p3.tolist(); f = []; I = lambda i, j: j*nx+i
    for j in range(ny-1):
        for i in range(nx-1): f.append((I(i, j), I(i+1, j), I(i+1, j+1), I(i, j+1)))
    # sides: earth and stone, like the edge of a game board
    ring = [I(i, 0) for i in range(nx)]+[I(nx-1, j) for j in range(1, ny)]+[I(i, ny-1) for i in range(nx-2, -1, -1)]+[I(0, j) for j in range(ny-2, 0, -1)]
    nr = []; levels = (0, .10, .32, .62, 1.0); cx, cy = W/2, D/2; rows = []; Nl = N.tolist(); Cl = C.tolist(); L = len(ring)
    for k, t in enumerate(levels):
        rows.append(len(v))
        for r in ring:
            a = np.array(v[r]); q = V(a[0], a[1], a[2]*(1-t)-1.05*t); out = V(np.sign(a[0]-cx)*(a[0] < .001 or a[0] > W-.001), np.sign(a[1]-cy)*(a[1] < .001 or a[1] > D-.001), 0); out /= np.linalg.norm(out)
            b = .05*float(noise(q[None]*2.3)[0]) if t else 0; v.append((q+out*b).tolist()); Nl.append((out+V(0, 0, -.12)).tolist()); g = 1+.3*float(noise(V(q[0]*1.5, q[1]*1.5, q[2]*7)[None])[0]); c = [lin('#6d8a3d'), lin('#7a5637'), lin('#6b4a31'), lin('#5c4433'), lin('#4a3a30')][k]*g; Cl.append(c.tolist())
    for a, b in zip(rows[:-1], rows[1:]):
        for i in range(L): j = (i+1) % L; f.append((a+j, a+i, b+i, b+j))
    f = [tuple(reversed(q)) if k < (nx-1)*(ny-1) else q for k, q in enumerate(f)]
    # Blender: y points away from the viewer, so the back row (0) gets the largest y
    flip = lambda A: [(a[0]-W/2, D/2-a[1], a[2]) for a in A]; me = bpy.data.meshes.new('ground'); me.from_pydata(flip(v), [], f); ob = bpy.data.objects.new('ground', me); bpy.context.collection.objects.link(ob); me.validate()
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.concatenate([np.clip(np.array(Cl), 0, 1), np.ones((len(v), 1))], 1).ravel().astype(np.float32)); me.shade_smooth(); me.normals_split_custom_set_from_vertices([Vector((n[0], -n[1], n[2])).normalized() for n in Nl]); me.materials.append(materials()['paint']); print('MODEL ground triangles', len(f)*2)

rs = np.random.RandomState(11)
def worley(p):
    i = np.floor(p).astype(int); best = np.full(len(p), 9.)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                q = i+V(a, b, c).astype(int); h = _h(q); best = np.minimum(best, np.sum((q+h-p)**2, axis=1))
    return np.sqrt(best)
def _h(q): P = sculpt._P; g = P[P[P[q[:, 0] & 255]+(q[:, 1] & 255)]+(q[:, 2] & 255)]; return np.stack([g/256, P[g]/256, P[g+7]/256], 1)
def leafy(f, s, a): return lambda p: f(p)+a*(worley(p*s)-.55)+a*.5*(worley(p*s*2.1+3)-.5)
def leafcol(lo, hi, z0, z1): return lambda v, N: (lin(lo)+(lin(hi)-lin(lo))*np.clip(.15+.55*smooth(z0, z1, v[:, 2])+.35*N[:, 2]+.25*noise(v*3), 0, 1)[:, None])
BARK = lambda v, N: lin('#7b5b42')*(.8+.35*noise(v*V(16, 16, 3)))[:, None]+lin('#56783a')*np.clip(.5*smooth(.4, 0, v[:, 2])*(N[:, 1] > -.2), 0, 1)[:, None]*.6
bark = lambda f, a=.012: lambda p: f(p)+a*np.sin(np.arctan2(p[:, 0], p[:, 1])*9+p[:, 2]*5+3*noise(p*2))*.6
def one(name, parts, sc=1):
    m = Model(name)
    for p in parts: m.add(*p[0], **p[1])
    m.build(sc)
def part(f, lo, hi, step, col, mat='paint', **k): return ((f, lo, hi, step, col, mat), k)
def oak(name, seed, h, R, lo, hi):
    r = np.random.RandomState(seed); lean = V(r.uniform(-.15, .15), r.uniform(-.15, .15), 0); top = V(0, 0, h*.62)+lean
    roots = [chain([V(0, 0, .22), V(math.cos(a)*.2, math.sin(a)*.2, .07), V(math.cos(a)*.44, math.sin(a)*.44, -.05)], [.12, .07, .03]) for a in np.arange(5)*1.257+r.uniform(0, 1)]; br = []; bl = [ell(tuple(top+V(0, 0, h*.24)), (R*.72, R*.72, R*.52))]
    for i, a in enumerate(np.arange(5)*1.257+r.uniform(0, 1)):
        e = top+V(math.cos(a)*R*.62, math.sin(a)*R*.62, r.uniform(-.05, .28)*h*.5); br.append(chain([top-V(0, 0, h*.16), (top+e)/2+V(0, 0, -.04), e], [.085, .055, .03])); bl.append(ell(tuple(e+V(0, 0, .12)), (R*r.uniform(.44, .56),)*2+(R*r.uniform(.34, .42),)))
    tr = bark(uni(chain([V(0, 0, -.05), V(0, 0, h*.25)+lean*.6, top], [.19, .135, .105]), *roots, *br, k=.07)); B_ = R*1.35
    one(name, [part(tr, (-R, -R, -.06), (R, R, h), .032, BARK, keep=.5), part(leafy(uni(*bl, k=.12), 3.6/R*.95, .16), (-B_, -B_, h*.42), (B_, B_, h*1.25), .058, leafcol(lo, hi, h*.5, h*1.05), keep=.85, tone=(.55, .22))])
def pine(name, seed, h, R):
    r = np.random.RandomState(seed); L = []; n = 5
    for i in range(n):
        t = i/(n-1); z0 = h*(.20+.62*t); rr = R*(1-.74*t); hh = h*(.36-.13*t); ph = r.uniform(0, 6)
        L.append(lambda p, z0=z0, rr=rr, hh=hh, ph=ph: (lambda rho, th, u: np.maximum((rho-rr*np.clip(1-u, 0, 1)**.85*(1+.12*np.sin(th*8+ph)+.06*np.sin(th*17+ph*2)))*.62, (z0-p[:, 2]-.16*np.minimum(rho/rr, 1)**2*rr-.05*np.sin(th*8+ph)*rho/rr)*.8))(np.hypot(p[:, 0], p[:, 1]), np.arctan2(p[:, 1], p[:, 0]), (p[:, 2]-z0)/hh))
    one(name, [part(bark(chain([V(0, 0, -.05), V(0, 0, h*.5), V(0, 0, h*.95)], [.115, .08, .02])), (-.2, -.2, -.05), (.2, .2, h), .03, BARK, keep=.5), part(leafy(uni(*L, k=.03), 7, .045), (-R*1.25, -R*1.25, h*.05), (R*1.25, R*1.25, h*1.1), .05, leafcol('#1f4a3a', '#5d9457', h*.1, h), keep=.8, tone=(.6, .25))])
def dead(name):
    f = uni(chain([(0, 0, -.05), (.05, .02, .7), (-.08, 0, 1.3), (.06, .05, 1.8)], [.17, .12, .09, .02]), chain([(0, 0, .8), (.3, .1, 1.1), (.62, .05, 1.5), (.6, .1, 1.85)], [.08, .055, .035, .008]), chain([(-.05, 0, 1.1), (-.35, -.1, 1.35), (-.5, -.05, 1.75)], [.065, .04, .008]), chain([(.33, .1, 1.13), (.5, .3, 1.2), (.75, .35, 1.42)], [.04, .025, .006]), *[chain([V(0, 0, .2), V(math.cos(a)*.2, math.sin(a)*.2, .06), V(math.cos(a)*.42, math.sin(a)*.42, -.05)], [.1, .06, .025]) for a in (0, 1.4, 2.9, 4.4)], k=.05)
    one(name, [part(bark(f), (-.7, -.5, -.05), (.9, .6, 1.9), .026, lambda v, N: BARK(v, N)*.9, keep=.6)])
def rock(name, seed, s, k=5):
    r = np.random.RandomState(seed); pl = [r.randn(3) for _ in range(16)]; pl = [p/np.linalg.norm(p) for p in pl]; d_ = [r.uniform(.60, .95) for _ in pl]; b = V(*s)
    def f(p): q = p/b; return uf(q)*b.min()
    def uf(q):
        d = np.linalg.norm(q, axis=1)-1
        for n, o in zip(pl, d_): e = q@n-o; h_ = np.maximum(.10-np.abs(d-e), 0)/.10; d = np.maximum(d, e)+h_*h_*.025
        return d+.035*noise(q*4)
    def col(v, N): g = np.clip(smooth(.55, .9, N[:, 2]+.30*noise(v*5)), 0, 1)[:, None]*.85; return lin('#8f8c84')*(1+.22*noise(v*V(4, 4, 10))+.1*noise(v*22))[:, None]*(1-g)+lin('#64893f')*g
    one(name, [part(f, -b*1.02, b*1.02, float(b.max())/26, col, keep=.7, tone=(.5, .5))])
def small():
    tuft = [chain([(math.cos(a)*r0, math.sin(a)*r0, -.02), (math.cos(a)*(r0+.03), math.sin(a)*(r0+.03), h*.6), (math.cos(a+.3)*(r0+.11), math.sin(a+.3)*(r0+.11), h)], [.016, .013, .002], flat=((math.sin(a), -math.cos(a), 0), 1), steps=2) for a, r0, h in [(i*.9, .02+.05*rs.rand(), .13+.14*rs.rand()) for i in range(9)]]
    one('grass', [part(uni(*tuft), (-.22, -.22, -.02), (.22, .22, .3), .0115, lambda v, N: lin('#3f7038')+(lin('#a5c65a')-lin('#3f7038'))*smooth(0, .24, v[:, 2])[:, None], keep=.42, ao=False)])
    fern = []
    for i in range(8):
        a = i*.785+.1; d = V(math.cos(a), math.sin(a), 0); n = V(-d[1], d[0], 0); P_ = [d*.03, d*.20+V(0, 0, .20), d*.40+V(0, 0, .22), d*.56+V(0, 0, .10)]; fern.append(chain(P_, [.018, .016, .014, .008], steps=3))
        for t in (.16, .24, .32, .40, .48): z = np.interp(t, [.03, .2, .4, .56], [0, .2, .225, .10]); L = .13*(1-abs(t-.26)*2.0); fern += [cone(d*t+V(0, 0, z), d*(t+.05)+n*g*L+V(0, 0, z-.02), .026, .010) for g in (1, -1)]
    one('fern', [part(uni(*fern), (-.62, -.62, -.02), (.62, .62, .27), .0150, lambda v, N: lin('#2f6b45')+(lin('#7fb65a')-lin('#2f6b45'))*np.clip(np.hypot(v[:, 0], v[:, 1])*1.8, 0, 1)[:, None], keep=.62)])
    st = []; cp = []; sp = []
    for x, y, h, r in ((0, 0, .24, .13), (.17, .06, .15, .085), (-.12, .10, .11, .065), (.06, -.13, .08, .05)): st.append(cone((x, y, -.02), (x*1.05, y*1.05, h), .030*r/.1, .022*r/.1)); cp.append(inter(ell((x*1.05, y*1.05, h-.01), (r, r, r*.85)), (lambda h: lambda p: h-.012-p[:, 2])(h))); sp += [ell((x*1.05+math.cos(a)*r*.62, y*1.05+math.sin(a)*r*.62, h+r*.60), r*.16) for a in np.arange(4)*1.6+h*9]+[ell((x*1.05, y*1.05, h+r*.83), r*.17)]
    one('mushrooms', [part(uni(*st), (-.25, -.25, -.02), (.3, .25, .3), .012, '#efe3cb', keep=.5), part(uni(*cp), (-.25, -.25, 0), (.3, .25, .42), .011, '#d8503c', keep=.5), part(uni(*sp), (-.25, -.25, 0), (.3, .25, .42), .009, '#fff3dc', keep=.5)])
    one('bush', [part(leafy(uni(*[ell((x, y, z), r) for x, y, z, r in ((0, 0, .22, .34), (.28, .08, .18, .26), (-.26, .06, .17, .25), (.05, -.24, .15, .23), (.02, .24, .2, .24))], k=.08), 7, .10), (-.62, -.62, -.03), (.65, .62, .66), .034, leafcol('#2e5f3b', '#8fb653', 0, .55), keep=.8, tone=(.55, .22)), part(uni(*[ell((math.cos(a)*r, math.sin(a)*r, z), .034) for a, r, z in ((.3, .44, .3), (1.5, .36, .42), (2.6, .42, .28), (3.9, .34, .36), (5.1, .36, .32), (.9, .2, .53))]), (-.55, -.55, .1), (.6, .55, .62), .014, '#d2465a', 'gloss', keep=.5)])
    one('flowers', [part(uni(*[cone((x, y, -.02), (x*1.2, y*1.2, h), .008, .006) for x, y, h in F]), (-.25, -.25, -.02), (.25, .25, .3), .009, '#4d8040', keep=.4, ao=False), part(uni(*[ell((x*1.2+math.cos(a)*.026, y*1.2+math.sin(a)*.026, h), (.020, .020, .011)) for x, y, h in F for a in np.arange(5)*1.257]), (-.25, -.25, 0), (.25, .25, .3), .0085, lambda v, N: np.where((v[:, 0:1] > .02), lin('#cdb6ff'), lin('#fff2f8')), keep=.45, ao=False), part(uni(*[ell((x*1.2, y*1.2, h+.008), .013) for x, y, h in F]), (-.25, -.25, 0), (.25, .25, .3), .007, '#ffc94a', keep=.5, ao=False)])
F = [(.02, 0, .22), (.12, .05, .16), (-.10, .07, .18), (.05, -.12, .13), (-.09, -.08, .11)]
def props():
    lg = bark(uni(sub(cone((-1.0, 0, .24), (1.0, .05, .22), .25, .21), uni(cone((-1.3, 0, .24), (-.8, 0, .24), .17, .15), cone((1.3, .05, .22), (.85, .05, .22), .14, .12)), .03), chain([(.3, .1, .4), (.42, .22, .62), (.38, .3, .78)], [.07, .05, .02]), k=.04)); mos = lambda v, N: BARK(v, N)*.95*(1-(g := np.clip(smooth(.80, 1.15, N[:, 2]+.55*noise(v*4)), 0, 1)[:, None]*.75))+lin('#5f8f3f')*g
    one('log', [part(lg, (-1.25, -.3, -.02), (1.25, .4, .85), .03, mos, keep=.6), part(uni(*[inter(ell((x, -.20, z), (.10, .10, .035)), lambda p: -.17-p[:, 1]) for x, z in ((-.5, .30), (-.38, .20), (.55, .28))]), (-.7, -.35, .1), (.8, -.1, .4), .014, '#e3b16a', keep=.5)])
    stone = lambda v, N: lin('#a5a08f')*(1+.18*noise(v*6)+.1*noise(v*20))[:, None]*(1-(g := np.clip(smooth(.72, 1.0, N[:, 2]*.55+.5*noise(v*3+4)+.35*smooth(.5, 0, v[:, 2])), 0, 1)[:, None]*.8))+lin('#5f8840')*g; rough = lambda f, a=.022: lambda p: f(p)+a*noise(p*4)+a*.4*noise(p*11)
    blocks = [box((.0, 0, .11), (.36, .36, .13), .04), turned([(.2, .27), (.3, .24), (.34, .22)]), turned([(.32, .215), (1.0, .20), (1.62, .19)], folds=lambda t, z: -.045*np.abs(np.sin(t*5)))]; brk = lambda p: p[:, 2]-(1.42+.35*p[:, 0]+.25*p[:, 1]+.12*noise(p*7))
    one('pillar', [part(rough(lambda p: np.maximum(uni(*blocks)(p), brk(p))), (-.42, -.42, -.03), (.42, .42, 1.7), .025, stone, keep=.6, tone=(.5, .5))])
    arch = [box((s*.78, 0, .11), (.27, .30, .14), .04) for s in (1, -1)]+[box((s*.78+.02*math.sin(i*3+s), .012*math.cos(i*2), .36+.27*i), (.20, .225, .128), .035, rot(0, 0, .05*math.sin(i*5+s))) for s in (1, -1) for i in range(5)]+[box((.80*math.cos(a), 0, 1.66+.80*math.sin(a)), (.20, .235, .150), .035, rot(0, -a, 0)) for a in np.linspace(.16, math.pi-.16, 9)[[0, 1, 2, 3, 4, 5, 6, 7, 8]] if not 1.95 < a < 2.45]
    one('arch', [part(rough(uni(*arch), .016), (-1.15, -.36, -.03), (1.15, .36, 2.72), .032, stone, keep=.65, tone=(.55, .5)), part(leafy(uni(*[chain([(x, -.24, z), (x+.05, -.25, z*.6), (x-.04, -.26, z*.25)], [.05, .04, .03]) for x, z in ((.74, 1.7), (.9, 1.2), (-.8, .9))]), 14, .045), (-1.1, -.42, .1), (1.15, -.1, 1.9), .024, leafcol('#2f5f35', '#86b04d', 0, 1.8), keep=.6)])
    def rune(p): q = np.stack([p[:, 0], p[:, 2]-.78], 1); d = np.abs(np.hypot(q[:, 0], q[:, 1])-.13)-.016; d = np.minimum(d, np.maximum(np.abs(q[:, 0])-.016, np.abs(q[:, 1])-.24)); return np.minimum(d, np.maximum(np.abs(np.abs(q[:, 0])+q[:, 1]*.9-.02)-.014, np.abs(q[:, 1]+.09)-.09))
    st = lambda p: uni(lambda p: np.maximum(box((0, 0, .6), (.30, .15, .72), .10)(p), (p[:, 2]-1.16-.35*p[:, 0])*.9), k=0)(p)+.03*noise(p*3); front = lambda p: np.maximum(rune(p), p[:, 1]+.05)
    one('runestone', [part(sub(st, lambda p: np.maximum(front(p), -(st(p)+.022)), .008), (-.40, -.26, -.03), (.40, .26, 1.4), .0165, lambda v, N: lin('#7f8794')*(1+.2*noise(v*5))[:, None]*(1-(g := np.clip(smooth(.6, .95, N[:, 2]+.3*noise(v*6)), 0, 1)[:, None]*.8))+lin('#5f8840')*g, keep=.6, tone=(.5, .5)), part(lambda p: np.maximum(front(p), np.abs(st(p)+.017)-.007), (-.35, -.26, .45), (.35, 0, 1.12), .0125, '#7fe6ff', 'glow', keep=.6, ao=False)])
    one('campfire', [part(uni(*[ell((math.cos(a)*.34, math.sin(a)*.34, .055), (.085+.02*math.sin(a*3), .075, .075), rot(0, 0, a*2)) for a in np.arange(10)*.628]), (-.48, -.48, -.03), (.48, .48, .16), .014, lambda v, N: lin('#8f8b84')*(1-.6*smooth(.36, .26, np.hypot(v[:, 0], v[:, 1])))[:, None], keep=.5), part(uni(*[cone((math.cos(a)*.25, math.sin(a)*.25, .03), (-math.cos(a)*.03, -math.sin(a)*.03, .30), .042, .034) for a in np.arange(5)*1.257]), (-.33, -.33, -.03), (.33, .33, .37), .012, lambda v, N: lin('#5a3b28')*(.35+.65*smooth(.28, .05, v[:, 2]))[:, None], keep=.5)])
    one('stump', [part(bark(uni(sub(turned([(-.05, .30), (.12, .25), (.36, .235), (.38, .22)]), lambda p: 9+p[:, 0]*0), *[chain([V(0, 0, .14), V(math.cos(a)*.26, math.sin(a)*.26, .06), V(math.cos(a)*.46, math.sin(a)*.46, -.04)], [.10, .07, .03]) for a in (.3, 1.7, 3.0, 4.6)], k=.06)), (-.5, -.5, -.04), (.5, .5, .42), .02, lambda v, N: np.where((N[:, 2] > .85)[:, None] & (v[:, 2:3] > .34), lin('#d8b27c')*(.85+.15*np.sin(np.hypot(v[:, 0], v[:, 1])*95))[:, None], BARK(v, N)), keep=.6)])
    one('banner', [part(uni(cone((0, 0, -.05), (0, 0, 1.75), .034, .026), cone((-.30, 0, 1.58), (.30, 0, 1.58), .022, .022)), (-.36, -.1, -.05), (.36, .1, 1.8), .013, '#6a4a32', keep=.4), part(lambda p: np.maximum(np.maximum(np.abs(p[:, 1]+.03+.035*np.sin(p[:, 2]*6+p[:, 0]*5))-.012, np.abs(p[:, 0])-.25), np.maximum(p[:, 2]-1.59, .72+.16*np.abs((p[:, 0]*6) % 1*2-1)-p[:, 2]))*.8, (-.28, -.12, .68), (.28, .08, 1.62), .013, lambda v, N: np.where((np.abs(np.hypot(v[:, 0], v[:, 2]-1.22)-.135)[:, None] < .022) | ((np.abs(v[:, 0])/.05+np.abs(v[:, 2]-1.22)/.11)[:, None] < 1), lin('#f0e4c8'), lin('#a63d2c')), keep=.5), part(uni(ell((0, 0, 1.80), (.085, .10, .10)), both(cone((.05, 0, 1.86), (.17, 0, 2.02), .03, .004)), ell((0, -.05, 1.74), (.05, .06, .05)), k=.02), (-.2, -.15, 1.65), (.2, .13, 2.05), .012, '#efe3c4', keep=.5)])

# ---- where everything stands: piece, x, y (squares from the back left corner), turn, size. "b" = blocks the square
T = [('oak1', .9, .8, 0, 1.05, 1), ('pine1', 2.6, .5, 1, 1.1, 1), ('pine2', 4.4, .7, 2, 1, 1), ('oak2', 8.6, .7, .5, 1.0, 1), ('pine1', 10.5, .6, 3, 1.15, 1), ('oak1', 12.6, 1.0, 2, 1.0, 1), ('pine2', 14.5, .6, 1, 1.1, 1), ('pine1', 15.4, 2.5, 4, .95, 1), ('oak2', 15.2, 9.4, 1.2, .95, 1), ('pine2', .5, 4.4, .3, .95, 1), ('oak2', .8, 7.4, 2.2, .9, 1), ('pine1', .6, 10.5, 1.4, 1.0, 1), ('dead', 13.5, 3.5, .6, .95, 1), ('oak1', 1.0, 13.2, .7, .85, 1), ('pine2', 15.5, 13.4, 2.0, .9, 1), ('pine1', 11.5, 13.3, .4, .85, 1),
     ('arch', 6.5, 3.5, .25, 1.0, 1), ('pillar', 8.5, 4.5, .4, 1.0, 1), ('pillar', 4.5, 5.5, 1.3, .72, 1), ('runestone', 2.5, 3.5, .2, 1.0, 1), ('campfire', 10.5, 5.5, 0, 1.0, 1), ('log', 11.5, 7.0, .35, .72, 1), ('stump', 8.5, 8.5, 0, .85, 1), ('banner', 12.5, 4.5, -.35, .85, 1), ('rock1', 5.5, 10.5, .3, 1, 1), ('rock2', 13.5, 6.5, 1, .8, 1), ('rock3', 3.5, 7.5, 2, .8, 1), ('rock2', 6.9, 2.4, 2, .7, 1), ('rock1', 13.7, 10.7, 2.5, .8, 1), ('rock3', 7.4, 1.0, .9, .9, 1), ('rock3', 9.3, 11.2, .4, .5, 0), ('rock2', 12.9, 8.9, 3, .42, 0), ('rock3', 7.6, 12.0, 1, .45, 0), ('rock2', 1.8, 5.3, 2, .6, 0), ('rock3', 5.2, 3.35, 1, .55, 0),
     ('bush', 9.5, 2.5, 0, .9, 1), ('bush', 15.4, 7.3, 1, .9, 1), ('bush', 3.4, 11.5, 2, .8, 1), ('bush', .5, 6.0, 1, .7, 0), ('bush', 11.6, .3, 1, .9, 0), ('mushrooms', 9.2, 1.4, 0, 1, 0), ('mushrooms', 5.9, 11.1, 1, .9, 0), ('mushrooms', 14.3, 9.9, 2, 1, 0), ('mushrooms', 1.6, 7.9, .5, 1.1, 0)]
def scatter():
    r = np.random.RandomState(21); out = []; n = 0
    for k, cnt in (('grass', 210), ('fern', 26), ('flowers', 34)):
        i = 0
        while i < cnt and n < 9000:
            n += 1; x, y = r.uniform(.15, W-.15), r.uniform(.15, D-.15); a = (np.array([x]), np.array([y])); h = height(*a)[0]; sl = abs(height(a[0]+.2, a[1])-height(a[0]-.2, a[1]))[0]+abs(height(a[0], a[1]+.2)-height(a[0], a[1]-.2))[0]
            if sl > .16 or grid(Wt, *a)[0] > .1 or pathd(*a)[0] < .62 or any(math.hypot(x-t[1], y-t[2]) < .42*t[4] for t in T) or (k == 'fern' and min(x, y, W-x, D-y) > 3.2 and r.rand() > .2): continue
            out.append((k, round(x, 2), round(y, 2), round(r.uniform(0, 6.28), 2), round(r.uniform(.7, 1.25)*(.62 if k == 'fern' else 1), 2), 0)); i += 1
    return out
JOBS = [ground, lambda: oak('oak1', 2, 2.5, 1.0, '#2c5a35', '#8db94e'), lambda: oak('oak2', 9, 2.2, .95, '#3a6433', '#b0bf4c'), lambda: pine('pine1', 1, 3.0, .85), lambda: pine('pine2', 5, 2.4, .72), lambda: dead('dead'), lambda: rock('rock1', 3, (.52, .40, .42)), lambda: rock('rock2', 8, (.42, .46, .30)), lambda: rock('rock3', 14, (.34, .30, .46)), small, props]
if __name__ == '__main__':
    fresh(); W8 = [int(i) for i in os.environ['PART'].split(',')] if 'PART' in os.environ else range(len(JOBS))
    for i in W8: JOBS[i]()
    export(sys.argv[1])
    if len(sys.argv) > 2:
        al = [list(t) for t in T]+[list(t) for t in scatter()]; hs = height(np.array([t[1] for t in al], float), np.array([t[2] for t in al], float)); th = height(np.tile(np.arange(W)+.5, D), np.repeat(np.arange(D)+.5, W)).reshape(D, W)
        fx, fy = np.meshgrid(np.linspace(0, W, W*4+1), np.linspace(0, D, D*4+1)); fine = height(fx.ravel(), fy.ravel()).reshape(D*4+1, W*4+1)
        json.dump(dict(w=W, d=D, plan=PLAN, top=[[round(float(a), 3) for a in r] for r in th], fine=[[round(float(a), 3) for a in r] for r in fine], things=[t[:5]+[t[5], round(float(h), 3)] for t, h in zip(al, hs)]), open(sys.argv[2], 'w'), separators=(',', ':')); print('things', len(al))
    if len(sys.argv) > 3:
        obs = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name != 'ground']; k = 0
        for o in obs: o.location = ((k % 5)*2.6-5.2, -(k//5)*2.6, 0); k += 1
        look(sys.argv[3], [((0, -13, 9), (0, -2.4, .4), 48)], res=(1500, 1050), samples=16)
