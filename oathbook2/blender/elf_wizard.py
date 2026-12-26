"""Elf Wizard. Run: python elf_wizard.py out.glb [preview-path]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *
SKIN, HAIR, ROBE, INNER, CLOAK, GOLD = '#e9b795', '#efe2bd', '#5b45c4', '#cfc3ee', '#33297f', '#e0a63e'
m = Model('elf_wizard')
# ---- skeleton
B = m.bone
B('hips', (0, 0, .92), (0, 0, 1.02)); B('spine', (0, 0, 1.02), (0, 0, 1.17), 'hips'); B('chest', (0, 0, 1.17), (0, 0, 1.36), 'spine'); B('neck', (0, 0, 1.36), (0, 0, 1.45), 'chest'); B('head', (0, 0, 1.45), (0, 0, 1.72), 'neck')
for s, S in ((1, 'L'), (-1, 'R')):
    B('arm'+S, (s*.165, 0, 1.33), (s*.325, .02, 1.10), 'chest'); B('fore'+S, (s*.325, .02, 1.10), (s*.445, -.05, .90), 'arm'+S); B('hand'+S, (s*.445, -.05, .90), (s*.495, -.08, .82), 'fore'+S)
    B('thigh'+S, (s*.08, 0, .92), (s*.09, -.02, .50), 'hips'); B('shin'+S, (s*.09, -.02, .50), (s*.09, .02, .08), 'thigh'+S); B('foot'+S, (s*.09, .02, .08), (s*.09, -.14, .03), 'shin'+S)
# ---- shapes of the cloth, as radius per height
Zi = [(.055, .262), (.30, .232), (.60, .19), (.86, .152), (1.0, .126), (1.12, .138), (1.25, .150), (1.34, .120), (1.40, .062)]
Zo = [(.075, .305), (.30, .266), (.60, .215), (.86, .168), (.95, .148), (1.0, .137), (1.06, .146), (1.14, .156), (1.25, .163), (1.34, .134), (1.39, .075)]
Zc = [(.10, .400), (.35, .352), (.70, .290), (1.0, .234), (1.22, .208), (1.33, .175), (1.385, .110)]
SY = .82
def prof(P, z): return np.interp(z, [a for a, _ in P], [b for _, b in P])
ang = lambda x, y: np.arctan2(x, -y)
sk = Cloth(m, 'skirt', 'hips', np.arange(8)*math.pi/4, (.93, .66, .38, .10), lambda a, z: (prof(Zo, z)*math.sin(a), -prof(Zo, z)*math.cos(a)*SY, z))
back = lambda x, y: np.arctan2(x, y)      # angle from the back, for cloak and hair
ck = Cloth(m, 'cloak', 'chest', (-1.4, -.7, 0, .7, 1.4), (1.27, .98, .69, .40, .11), lambda a, z: (prof(Zc, z)*math.sin(a), .035+prof(Zc, z)*math.cos(a)*.95, z))
hr = Cloth(m, 'hair', 'head', (-2.3, -1.1, 0, 1.1, 2.3), (1.50, 1.33, 1.16, 1.00), lambda a, z: (.13*math.sin(a), .03+(.13+.10*(math.cos(a) > .3)*(1.5-z)/.5)*math.cos(a), z))
def torso(v):
    x, y, z = v.T; c = smooth(1.10, 1.24, z); h = 1-smooth(.94, 1.08, z); w = smooth(.965, .84, z); W = {'chest': c, 'spine': np.clip(1-c-h, 0, 1), 'hips': h*(1-w)}
    W.update(sk.share(ang(x, y/SY), z, h*w, True)); return W
def cloakw(v): x, y, z = v.T; a = smooth(1.16, 1.32, z); return {'chest': a, **ck.share(back(x, y-.035), z, 1-a)}
def hairw(v): x, y, z = v.T; a = smooth(1.36, 1.50, z); return {'head': a, **hr.share(back(x, y-.02), z, 1-a)}
# ---- robes: pleats that start at the belt and open towards the hem
def pleat(th, z, n, ph): u = th*n+ph+.55*np.sin(z*5+th*2+ph)+.3*np.sin(z*11+th*5); w = np.sin(u); return w-.30*np.cos(2*u+.6)
def fo(th, z): A = .080*(1-smooth(.12, 1.0, z)); B_ = .016*np.exp(-((z-1.0)/.09)**2); return A*(pleat(th, z, 7, .6)+.45*pleat(th, z, 16, 2.1))+B_*np.sin(th*31+3*np.sin(z*30))
def fi(th, z): A = .062*(1-smooth(.1, .97, z)); return A*(pleat(th, z, 12, 0)+.35*np.sin(th*29+z*3))
wrink = lambda p, a=.0055: a*noise(p*V(11, 11, 5)+3)+a*.55*noise(p*V(25, 25, 9)+9)
inner = turned(Zi, sy=SY, folds=fi)
m.add(inner, (-.34, -.31, .05), (.34, .31, 1.42), .0095, lambda v, N: lin(INNER)*(1-.30*smooth(.5, .05, v[:, 2]))[:, None]*.95, 'cloth', bones=torso, keep=.5)
al = lambda z: .20+.62*(1-smooth(.1, 1.0, z))+.35*smooth(1.12, 1.34, z)
def slit(p): return (np.abs(np.arctan2(p[:, 0], -p[:, 1]/SY))-al(p[:, 2]))*np.maximum(np.hypot(p[:, 0], p[:, 1]/SY), .05)*.8
outer = sub(bump(turned(Zo, sy=SY, folds=fo), lambda p: wrink(p)*smooth(.96, 1.08, p[:, 2])), slit, .010)
def robec(v, N):
    z = v[:, 2]; C = lin(ROBE)*(1-.40*smooth(.75, .07, z)+.12*smooth(1.0, 1.3, z))[:, None]; b = (smooth(.150, .158, z)*smooth(.232, .224, z))[:, None]*.55; return C*(1-b)+lin('#8a72ec')*b
m.add(outer, (-.39, -.34, .07), (.39, .34, 1.41), .0085, robec, 'cloth', bones=torso, keep=.5)
def rim(th, z, P=Zo, F=fo, off=.004): r = prof(P, z)*(1+F(th, z))+off; return (r*np.sin(th), -r*np.cos(th)*SY, z)
for s in (1, -1):
    m.tube([rim(s*al(z), z, off=-.001) for z in np.linspace(.085, 1.30, 60)], .0092, GOLD, 'metal', torso, steps=2)
    m.tube([rim(s*(al(z)+.10), z, off=.001) for z in np.linspace(.16, .93, 44)], .0042, '#c9b6ff', 'cloth', torso, sides=6, steps=2)
hem = np.linspace(al(.09), 2*math.pi-al(.09), 150); wrap = lambda t: (t+math.pi) % (2*math.pi)-math.pi
m.tube([rim(wrap(t), .092, off=.001) for t in hem], .0115, GOLD, 'metal', torso, steps=2)
for z_, r_, c_ in ((.150, .0048, GOLD), (.232, .0048, GOLD)): m.tube([rim(wrap(t), z_, off=.0015) for t in hem], r_, c_, 'metal', torso, sides=6, steps=2)
def star(c, n, up, r, sides=4):   # a small raised star lying on a surface
    n = np.array(n, float); n /= np.linalg.norm(n); x = np.cross(up, n); x /= np.linalg.norm(x); y = np.cross(n, x); c = np.array(c, float)
    def f(p): q = p-c; a = np.abs(q@x); b = np.abs(q@y); w = np.abs(q@n); return np.maximum(((np.sqrt(a+1e-9)+np.sqrt(b+1e-9))**2-r)*.45, w-.0035)
    return f
def diamonds(pts): return uni(*[star(c, n, V(0, 0, 1), r) for c, n, r in pts])
dm = [(rim(wrap(t), .191, off=.001), (math.sin(t), -math.cos(t), .15), .022) for t in np.linspace(al(.19)+.16, 2*math.pi-al(.19)-.16, 17)]
m.add(diamonds(dm), (-.41, -.37, .15), (.41, .37, .23), .0036, GOLD, 'metal', bones=torso, keep=.5, ao=False)
# sash and belt
m.add(uni(tor((0, 0, 1.0), .143, .019, sy=SY, h=1.5), bump(tor((0, 0, 1.0), .145, .012, sy=SY, h=2.6), lambda p: .0035*np.sin(p[:, 2]*230+2*np.sin(ang(p[:, 0], p[:, 1])*5)))), (-.2, -.17, .94), (.2, .17, 1.06), .0062, '#6d3b2f', 'leather', bones=torso, keep=.5)
m.add(uni(sub(box((0, -.128, 1.0), (.034, .010, .032), .008), box((0, -.140, 1.0), (.024, .008, .022), .004), .003), tor((0, -.134, 1.0), .013, .0045, R=rot(math.pi/2)), star((0, -.138, 1.0), (0, -1, 0), V(0, 0, 1), .030)), (-.05, -.16, .95), (.05, -.10, 1.05), .0032, GOLD, 'metal', bones='hips', keep=.6)
m.add(uni(*[ribbon([(x, -.130, .985), (x*1.25, -.160, .86), (x*1.5+.01, -.176, .70)], [.017, .018, .024], .35, [(0, 1, 0)]*3) for x in (-.014, .026)]), (-.06, -.21, .66), (.09, -.1, 1.01), .0055, '#6d3b2f', 'leather', bones=torso, keep=.5)
m.add(uni(*[tor((x*1.5+.01, -.175, .708), .021, .0045, sy=.5) for x in (-.014, .026)]), (-.06, -.21, .68), (.09, -.13, .74), .0035, GOLD, 'metal', bones=torso, keep=.5)
# spellbook on the hip, pouch on the other side
Rb = rot(.12, -.05, 1.25); bk = V(.185, -.060, .86)
m.add(sub(box(tuple(bk), (.058, .021, .078), .006, Rb), box(tuple(bk), (.070, .014, .070), .002, Rb), .001), (.08, -.17, .74), (.29, .06, .97), .0042, '#8e2f3c', 'leather', bones='hips', keep=.5)
m.add(bump(box(tuple(bk), (.054, .0145, .072), .002, Rb), lambda p: .0012*np.sin(((p-bk)@Rb)[:, 1]*900)), (.08, -.17, .74), (.29, .06, .97), .0042, '#f4e6c4', bones='hips', keep=.5)
m.add(uni(tor(tuple(bk+Rb@V(0, -.021, 0)), .022, .0040, R=Rb@rot(math.pi/2)), star(bk+Rb@V(0, -.023, 0), Rb@V(0, -1, 0), V(0, 0, 1), .030), *[box(tuple(bk+Rb@V(a*.05, 0, b*.07)), (.012, .024, .012), .004, Rb) for a in (-1, 1) for b in (-1, 1)]), (.08, -.17, .74), (.29, .06, .97), .0038, GOLD, 'metal', bones='hips', keep=.45)
m.add(uni(ell((-.165, -.080, .890), (.042, .036, .048)), ell((-.165, -.088, .925), (.043, .037, .022)), k=.004), (-.23, -.15, .82), (-.1, 0, .97), .0048, '#a8683f', 'leather', bones='hips', keep=.5)
m.add(uni(ell((-.168, -.124, .912), .0075), chain([(-.200, -.098, .902), (-.172, -.124, .900), (-.135, -.114, .902)], .0028)), (-.23, -.15, .88), (-.1, -.06, .94), .0030, GOLD, 'metal', bones='hips', keep=.5)
for a, h in ((-.095, .030), (-.075, .024)): m.add(uni(ell((a, -.128, .955-h), (.0125, .0125, .022)), cone((a, -.127, .955-h), (a, -.125, .985), .0062, .0062)), (a-.03, -.16, .88), (a+.03, -.10, 1.0), .0032, '#58c7a0' if h > .025 else '#e0708a', 'gloss', bones='hips', keep=.6)
# ---- cloak
def fc(th, z): A = .095*(1-smooth(.15, 1.25, z))+.012; return A*(pleat(th, z, 8, .4)+.4*pleat(th, z, 17, 1.3))
def bk_(p): z = p[:, 2]; return (1.72-.30*(1-smooth(.1, 1.2, z))-np.abs(np.arctan2(p[:, 0], -p[:, 1])))*np.maximum(np.hypot(p[:, 0], p[:, 1]), .05)*.8
cl0 = turned(Zc, (0, .035, 0), sy=.95, folds=fc); cl = lambda p: np.maximum(np.maximum(np.abs(cl0(p)+.004)-.0100, bk_(p)), .105-p[:, 2])
def cloakc(v, N):
    q = v-V(0, .035, 0); out = np.sum(N[:, :2]*q[:, :2], axis=1) > 0; g = (1-.38*smooth(.9, .1, v[:, 2]))[:, None]; return np.where(out[:, None], lin(CLOAK)*1.25, lin('#8b6fe0'))*g
m.add(cl, (-.51, -.15, .09), (.51, .51, 1.40), .0080, cloakc, 'cloth', bones=cloakw, keep=.5)
def cp(b, z, off=.0): r = prof(Zc, z)*(1+fc(wrap(math.pi-b), z))+off; return (r*math.sin(b), .035+r*math.cos(b)*.95, z)     # b = angle from the back
edge = lambda z: math.pi-(1.72-.30*(1-smooth(.1, 1.2, z)))
rng = np.random.RandomState(8); pts = []
while len(pts) < 46:
    b, z = rng.uniform(-1.25, 1.25), .20+.85*rng.rand()**1.6
    if abs(b) > edge(z)-.18 or any(math.hypot((b-q[0])*.32, z-q[1]) < .075 for q in pts): continue
    pts.append((b, z, .016+.022*rng.rand()**2))
m.add(diamonds([(cp(b, z, .005), (math.sin(b), math.cos(b), .12), r) for b, z, r in pts]), (-.52, -.1, .12), (.52, .52, 1.12), .0036, '#f0c766', 'metal', bones=cloakw, keep=.55, ao=False)
m.tube([cp(b, .118, .001) for b in np.linspace(-edge(.118), edge(.118), 130)], .0110, GOLD, 'metal', cloakw, steps=2); m.tube([cp(b, .165, .010) for b in np.linspace(-edge(.165)+.03, edge(.165)-.03, 130)], .0042, GOLD, 'metal', cloakw, sides=6, steps=2)
for s in (1, -1): m.tube([cp(s*(edge(z)-.005), z, .0) for z in np.linspace(.118, 1.24, 50)], .0088, GOLD, 'metal', cloakw, steps=2)
# mantle over the shoulders, collar
Zm = [(1.175, .274), (1.26, .245), (1.33, .188), (1.38, .115), (1.41, .078)]
def fm(th, z): return .036*(1-smooth(1.17, 1.38, z))*(pleat(th, z, 9, 1)+.4*np.sin(th*23))
def fslit(p): return (np.abs(np.arctan2(p[:, 0], -p[:, 1]))-(.10+1.6*(1.41-p[:, 2])))*np.maximum(np.hypot(p[:, 0], p[:, 1]), .04)*.7
mant = sub(turned(Zm, sy=.74, folds=fm), fslit, .008); mb = ['chest', 'armL', 'armR']
m.add(mant, (-.32, -.25, 1.165), (.32, .25, 1.42), .0070, lambda v, N: lin(CLOAK)*1.35*(.85+.3*smooth(1.17, 1.4, v[:, 2]))[:, None], 'cloth', bones=mb, keep=.55)
def rm(th, z, o=0): r = prof(Zm, z)*(1+fm(th, z))+o; return (r*np.sin(th), -r*np.cos(th)*.74, z)
a0 = .10+1.6*(1.41-1.183)
for s in (1, -1):
    m.tube([rm(s*t, 1.183) for t in np.linspace(a0, math.pi, 70)], .0095, GOLD, 'metal', mb, steps=2); m.tube([rm(s*t, 1.213, .003) for t in np.linspace(a0-.03, math.pi, 70)], .0040, GOLD, 'metal', mb, sides=6, steps=2); m.tube([rm(s*(.10+1.6*(1.41-z)), z) for z in np.linspace(1.183, 1.385, 18)], .0085, GOLD, 'metal', mb, steps=2)
col = sub(shell(turned([(1.36, .076), (1.41, .080), (1.475, .112)], (0, .012, 0), sy=.95), .006), lambda p: (np.abs(np.arctan2(p[:, 0], -p[:, 1]))-.75)*.08, .008)
m.add(col, (-.15, -.14, 1.35), (.15, .15, 1.485), .0050, lambda v, N: np.where((np.sum(N[:, :2]*v[:, :2], 1) > 0)[:, None], lin(CLOAK)*1.35, lin('#8b6fe0')), 'cloth', bones=['chest', 'neck'], keep=.5)
m.tube([(.109*math.sin(t), .012-.109*math.cos(t)*.95, 1.474) for t in np.linspace(.80, 2*math.pi-.80, 40)], .0055, GOLD, 'metal', ['chest', 'neck'], steps=2)
m.add(ell((0, -.100, 1.365), (.024, .012, .027)), (-.05, -.13, 1.32), (.05, -.07, 1.41), .0034, '#6fd6ff', 'gloss', bones='chest', keep=.7)
m.add(uni(tor((0, -.094, 1.365), .028, .0068, R=rot(math.pi/2), h=1.1), *[ell((.034*math.sin(a), -.094, 1.365+.036*math.cos(a)), .0065) for a in np.arange(6)*math.pi/3]), (-.06, -.13, 1.31), (.06, -.07, 1.42), .0034, GOLD, 'metal', bones='chest', keep=.55)
# ---- head (made around its own centre, then moved)
HC = V(0, -.012, 1.575)
def H(f): return lambda p: f(p-HC)
sock = both(ell((.048, -.128, .008), (.034, .030, .022)))
skull = uni(ell((0, .012, .030), (.112, .128, .128)), ell((0, -.022, -.046), (.079, .095, .092)), ell((0, -.084, -.106), (.026, .028, .025)), both(ell((.062, -.070, -.030), (.032, .034, .026))), k=.045)
skull = sub(skull, sock, .022)
nose = uni(cone((0, -.112, .020), (0, -.140, -.022), .0080, .0098), both(ell((.0085, -.129, -.026), (.0068, .009, .0062))), k=.012)
brow = both(chain([(.018, -.117, .036), (.048, -.120, .046), (.082, -.092, .040)], [.007, .008, .005]))
lips = uni(both(cone((.004, -.1185, -.0592), (.030, -.1035, -.0600), .0058, .0022)), both(cone((0, -.1165, -.0690), (.021, -.1060, -.0655), .0070, .0036)), k=.004)
ear = both(sub(chain([(.098, .014, -.012), (.128, .034, .018), (.170, .062, .052), (.215, .094, .090)], [.020, .026, .017, .0065], flat=((.5, -.85, 0), .50)), chain([(.112, .012, .000), (.140, .030, .024), (.172, .052, .052)], [.010, .012, .005]), .006))
neck = cone((0, .020, -.22), (0, .012, -.08), .054, .050)
face = uni(uni(skull, nose, k=.022), brow, k=.018); face = uni(uni(face, lips, k=.006), ear, k=.010); face = uni(face, neck, k=.03)
def skinc(v, N):
    q = v-HC; ax = np.abs(q[:, 0]); C = np.tile(lin(SKIN), (len(q), 1)); bl = lin('#e07d66')
    def mix(C, c, w): return C*(1-w[:, None])+c*w[:, None]
    g = lambda c, r: np.exp(-(((ax-c[0])/r[0])**2+((q[:, 1]-c[1])/r[1])**2+((q[:, 2]-c[2])/r[2])**2))
    C = mix(C, bl, .50*g((.064, -.09, -.030), (.026, .05, .020))); C = mix(C, bl, .38*g((0, -.150, -.030), (.014, .02, .014))); C = mix(C, bl, .45*smooth(.13, .2, ax))
    C = mix(C, lin('#8c4a5a'), .42*g((.050, -.115, .010), (.036, .05, .021)))
    w_ = np.clip(1-(ax/.0315)**2, 0, 1); zc = -.0632+.0036*(ax/.0315)**2; dz = q[:, 2]-zc; fr = q[:, 1] < -.085; C = mix(C, lin('#bd5a60'), .9*fr*smooth(0, .12, w_)*(1-smooth(.75, 1.05, np.where(dz > 0, dz/.0105, -dz/.0125)/np.sqrt(np.maximum(w_, .02))))); C = mix(C, lin('#64243a'), .95*fr*smooth(0, .1, w_)*np.exp(-(dz/.0014)**2))
    return C
m.add(H(face), HC-V(.23, .175, .23), HC+V(.23, .15, .175), .0036, skinc, 'skin', bones=lambda v: {'head': smooth(1.41, 1.47, v[:, 2]), 'neck': 1-smooth(1.41, 1.47, v[:, 2])}, keep=.8, tone=(.34, .12))
EY = (.0475, -.0985, .0085)
def eyec(v, N):
    q = v-HC; c = np.stack([np.sign(q[:, 0])*EY[0], np.full(len(q), EY[1]), np.full(len(q), EY[2])], 1); d = q-c; d /= np.linalg.norm(d, axis=1)[:, None]; look = np.stack([np.sign(q[:, 0])*.10, np.full(len(q), -1.), np.full(len(q), -.02)], 1); look /= np.linalg.norm(look, axis=1)[:, None]
    a = np.arccos(np.clip(np.sum(d*look, 1), -1, 1)); C = np.tile(lin('#fbf6ee'), (len(q), 1)); ir = lin('#3f7fd6')*(1.2-.9*smooth(-.3, .5, d[:, 2]))[:, None]
    C = np.where((a < .52)[:, None], ir, C); C = np.where((a > .46)[:, None] & (a < .56)[:, None], lin('#1d2a5c'), C); return np.where((a < .25)[:, None], lin('#0d0a1c'), C)
m.add(H(both(ell(EY, .0272))), HC+V(-.08, -.14, -.03), HC+V(.08, -.06, .045), .0032, eyec, 'gloss', bones='head', keep=.6, ao=False)
m.add(H(both(uni(ell((.041, -.1255, .0165), .0042), ell((.054, -.1245, .002), .0022)))), HC+V(-.07, -.14, -.01), HC+V(.07, -.11, .03), .0018, '#ffffff', 'glow', bones='head', ao=False)
lid = inter(both(ell(EY, .0291)), lambda p: (EY[2]+.0128-.10*np.abs(np.abs(p[:, 0])-.052)-p[:, 2])*.9)
m.add(H(lid), HC+V(-.085, -.145, .0), HC+V(.085, -.06, .05), .0026, lambda v, N: np.tile(lin(SKIN)*V(.80, .66, .72), (len(v), 1)), 'skin', bones='head', keep=.7, ao=False)
lash = both(chain([(.0205, -.1185, .013), (.034, -.1280, .0265), (.053, -.1285, .0290), (.071, -.113, .0190), (.080, -.101, .0165)], [.0022, .0046, .0052, .0044, .0016]))
m.add(H(lash), HC+V(-.09, -.145, 0), HC+V(.09, -.09, .04), .0028, '#3b2238', bones='head', keep=.6, ao=False)
m.add(H(both(chain([(.020, -.1255, .0500), (.046, -.1290, .0590), (.078, -.1035, .0490)], [.0034, .0046, .0018]))), HC+V(-.09, -.145, .03), HC+V(.09, -.09, .07), .003, '#b08d55', bones='head', keep=.6, ao=False)
# ---- hair
rs = np.random.RandomState(4); hc = lin(HAIR)
def onhead(az, el_, r=1.0): return V(math.sin(az)*math.cos(el_)*.124*r, .014-math.cos(az)*math.cos(el_)*.139*r, .034+math.sin(el_)*.138*r)
cap = uni(sub(ell((0, .018, .036), (.121, .134, .134)), lambda p: np.maximum(p[:, 1]-(-.045+.5*np.maximum(p[:, 2]-.075, -.02)), p[:, 2]-.118), .02), ell((0, .022, .136), (.070, .085, .044)), k=.02)
m.add(H(cap), HC-V(.15, .14, .12), HC+V(.15, .18, .20), .0070, lambda v, N: np.tile(hc*.50, (len(v), 1)), 'hair', bones=hairw, keep=.4)
def lock(P, w, c=V(0, .02, .03), tone=1., thick=.36, spread=.0):     # one strand: flat, its flat side looks away from the head, darker at the root and below others
    P = [V(*q) for q in P]; n = len(P); j = V(*rs.uniform(-1, 1, 3)); P = [q+j*spread*(i/(n-1)) for i, q in enumerate(P)]; L = np.linspace(0, 1, n)
    face = [(q-c)*V(1, 1, .5 if q[2] < .06 else 1.6) for q in P]; g = tone*rs.uniform(.90, 1.10); z0, z1 = HC[2]+P[-1][2], HC[2]+.17
    m.tube([q+HC for q in P], [x*rs.uniform(.92, 1.08) for x in w], hc*g, 'hair', hairw, sides=9, face=face, thick=thick, steps=4, streak=.13, dark=lambda C: .80+.24*np.clip((z1-C[:, 2])/(z1-z0), 0, 1))
for lay in range(4):       # long hair down the back, four layers
    n = (15, 21, 25, 19)[lay]; q = 1+.030*lay; o = (0, .008, .016, .023)[lay]
    for i in range(n):
        u = (i-(n-1)/2)/((n-1)/2)*.985+rs.uniform(-.03, .03); az = math.pi+u*1.80; w = min(1, abs(u)); dx = math.sin(az); L = (.56, .53, .47, .34)[lay]-.12*w+rs.uniform(-.05, .05); jx = rs.uniform(-.016, .016)
        a = onhead(az+rs.uniform(-.06, .06), 1.28-.06*lay, .98+.02*lay); b = onhead(az, .66, 1.01*q); c = onhead(az, .02, 1.04*q); d = V(dx*(.122+o), .146+o+.052*(1-w), -.20); e_ = V(dx*(.132+o)+jx, .208+o+.052*(1-w), -.25-L*.38); f_ = V(dx*(.112+o)+jx*2, .230+o+.050*(1-w), -.20-L)
        k = (1.0, .78, .62, .58)[lay]; lock([a, b, c, d, e_, f_], [.010*k, .024*k, .027*k, .026*k, .020*k, .0006], tone=(.74, .88, 1.0, 1.06)[lay], spread=.006)
for s in (1, -1):    # parted front, tucked behind and in front of the ears
    for o, w, tn, g in ((-.006, 1.0, .80, 0), (.004, .62, .96, .020), (.007, .62, .98, -.012), (.012, .50, 1.06, .006), (.013, .42, 1.08, .030)):
        k = 1+o*3.2; h = abs(o)*.5
        lock([(s*.004, -.050+g*.6, .171+h), (s*.050*k, -.108*k+g, .130+h), (s*.098*k, -.090*k+g, .060), (s*.119*k, -.040+g, -.02), (s*.118*k, -.050+g, -.12), (s*.112*k, -.085+g*.5, -.23), (s*(.086+o), -.100+g*.3, -.34+rs.uniform(-.04, .04))], [w*x for x in (.008, .021, .023, .020, .018, .014, .0006)], tone=tn)
        lock([(s*.005, -.022+g*.6, .175+h), (s*.066*k, -.075*k+g, .141+h), (s*.112*k, -.045+g, .070), (s*.126*k, .010+g, .0), (s*.128*k, .030+g, -.12), (s*.120*k, .035+g, -.28+rs.uniform(-.03, .03))], [w*x for x in (.009, .023, .025, .022, .018, .0006)], tone=tn)
        lock([(s*.005, .018+g*.6, .178+h), (s*.070*k, .0+g, .151+h), (s*.118*k, .03+g, .07), (s*.130*k, .07+g, -.03), (s*.128*k, .085+g, -.16)], [w*x for x in (.010, .024, .027, .021, .0006)], tone=tn)
        if o > 0: lock([(s*.003, -.064+g*.3, .165+h), (s*.026, -.128-o*.4, .120+o), (s*.060+g*.4, -.139-o*.4, .082+o), (s*.092, -.114-o, .034+g)], [w*x for x in (.007, .017, .016, .0006)], tone=tn)
    for t in range(3): lock([(s*.002, .02+t*.035, .178-t*.004), (s*.040, .01+t*.04, .176-t*.006), (s*.085, .02+t*.04, .142-t*.008), (s*.118, .04+t*.035, .07)], [.008, .018, .020, .004], tone=1.04)
# two thin braids from the temples, tied at the back
br_ = [V(.104, -.076, .080), V(.143, .010, .074), V(.131, .108, .054), V(.060, .184, .024), V(0, .206, -.002)]
for s in (1, -1):
    P = [q*V(s, 1, 1) for q in br_]; T = np.linspace(0, len(P)-1.001, 60); at_ = lambda t: P[int(t)]*(1-t+int(t))+P[int(t)+1]*(t-int(t))
    for k in range(3): m.tube([HC+at_(t)+V(0, 0, 1)*.0085*math.sin(t*9+k*2.094)+at_(t)*V(1, 1, 0)*.045*math.sin(2*(t*9+k*2.094)) for t in T], .0075, hc*1.05, 'hair', 'head', sides=7, steps=2, streak=.12)
m.add(H(uni(tor((0, .213, -.006), .013, .006, R=rot(math.pi/2)), star((0, .223, -.006), (0, 1, 0), V(0, 0, 1), .036))), HC+V(-.04, .18, -.05), HC+V(.04, .25, .04), .0032, GOLD, 'metal', bones='head', keep=.6)
circ = lambda p: np.maximum(tor((0, .010, .092), .1235, .0052, sy=1.10, R=rot(-.16))(p), p[:, 1]-.02)
m.add(H(circ), HC+V(-.15, -.18, .05), HC+V(.15, .04, .14), .0034, GOLD, 'metal', bones='head', keep=.5)
m.add(H(ell((0, -.131, .074), (.010, .007, .015))), HC+V(-.02, -.15, .05), HC+V(.02, -.11, .1), .0022, '#6fd6ff', 'gloss', bones='head', keep=.7)
# ---- arms: wide sleeves, cuffs, hands
for s, S in ((1, 'L'), (-1, 'R')):
    sh, el_, wr, hd = V(s*.165, 0, 1.325), V(s*.325, .02, 1.10), V(s*.445, -.05, .90), V(s*.485, -.073, .838); fd = (wr-el_)/np.linalg.norm(wr-el_); tip = wr-fd*.012
    sl = uni(cone(sh, el_, .066, .062), cone(el_, tip, .064, .108), cone(el_+V(0, .02, -.01), tip+V(0, .05, -.05), .05, .085), k=.03)
    fold = lambda p, a=el_, d=fd, u=(el_-sh)/np.linalg.norm(el_-sh): .0085*np.exp(-(((p-a)@d)/.075)**2)*np.sin((p-a)@d*88+2.2*np.sin(p[:, 1]*38+p[:, 2]*20))+.0062*noise(p*V(13, 13, 7)+s*5)+.0050*smooth(.02, .16, (p-a)@d)*np.sin(np.arctan2((p-a)@V(0, 1, 0), (p-a)@np.cross(d, V(0, 1, 0)))*7+(p-a)@d*9)
    cut = lambda p, t=tip, d=fd: (p-t)@d
    sleeve = lambda p, sl=sl, fold=fold, cut=cut: np.maximum(sl(p)-fold(p), cut(p)); hole = cone(tip-fd*.10, tip+fd*.03, .050, .098); sleeve2 = sub(sleeve, hole, .008)
    bs = ['chest', 'arm'+S, 'fore'+S]; lo = np.minimum(sh, wr)-V(.14, .15, .20); hi = np.maximum(sh, wr)+V(.14, .17, .10)
    m.add(sleeve2, lo, hi, .0068, lambda v, N, t=tip, d=fd: lin(ROBE)*(1.05-.35*smooth(-.12, .0, (v-t)@d))[:, None], 'cloth', bones=['arm'+S, 'fore'+S], keep=.5)
    ring = lambda p, a=sleeve, t=tip, d=fd: np.maximum(np.abs(sleeve_out(p, a))-.007, np.abs((p-t)@d+.009)-.011)
    def sleeve_out(p, a): return a(p-0)
    o2 = lambda p, sl=sl, fold=fold: sl(p)-fold(p)
    m.add(lambda p, o2=o2, t=tip, d=fd: np.maximum(np.abs(o2(p))-.0075, np.abs((p-t)@d+.007)-.012), lo, hi, .0052, GOLD, 'metal', bones='fore'+S, keep=.45)
    m.add(lambda p, o2=o2, t=tip, d=fd: np.maximum(np.abs(o2(p))-.0045, np.abs((p-t)@d+.040)-.004), lo, hi, .0045, '#c9b6ff', bones='fore'+S, keep=.45, ao=False)
    m.add(cone(el_+fd*.06, wr, .040, .031), np.minimum(el_, wr)-.06, np.maximum(el_, wr)+.06, .0058, INNER, 'cloth', bones='fore'+S, keep=.4)
    # hand: right one holds the staff, left one is open
    side = np.cross(fd, V(0, -1, 0)); side /= np.linalg.norm(side); fw = np.cross(side, fd)  # fw: forward, side: across
    if S == 'R':
        gr = hd+fw*.0; ax_ = fw; pr = np.cross(ax_, fd); f4 = []
        for i in range(4):
            c = gr+ax_*(.026-.0175*i); R0 = .0235
            f4.append(chain([c+fd*(-.018)+pr*s*(-1)*.024, c+fd*.016+pr*s*(-1)*.026, c+fd*.030, c+fd*.014+pr*s*.024, c-fd*.008+pr*s*.020], [.0095, .0100, .0098, .0092, .0080], steps=3))
        hand = uni(ell(tuple(gr-fd*.028-pr*s*.012), (.030, .030, .026)), cone(wr-fd*.02, gr-fd*.03, .025, .025), k=.014); hand = uni(hand, uni(*f4), k=.004); hand = uni(hand, chain([gr-fd*.028+ax_*.018+pr*s*.010, gr-fd*.004+ax_*.040+pr*s*.020, gr+fd*.012+ax_*.036+pr*s*.010], [.011, .0105, .008]), k=.008)
        m.staff = (gr, ax_)
    else:
        hand = uni(ell(tuple(hd-fd*.008), (.026, .034, .034), None), cone(wr-fd*.02, hd-fd*.02, .024, .024), k=.014); f4 = []
        for i in range(4):
            c = hd+fw*(.030-.020*i)+fd*.018; L = [.058, .068, .064, .050][i]; f4.append(chain([c, c+fd*L*.5+side*.006, c+fd*L+side*.020*1], [.0098, .0092, .0072], steps=3))
        hand = uni(hand, uni(*f4), k=.007); hand = uni(hand, chain([hd+fw*.024-fd*.018, hd+fw*.052+fd*.006, hd+fw*.060+fd*.032], [.012, .0105, .008]), k=.010)
    m.add(hand, hd-.13, hd+.13, .0036, lambda v, N: lin(SKIN)*np.array([1.02, .97, .95]), 'skin', bones='hand'+S, keep=.55, tone=(.40, .12))
# ---- staff
g, ax_ = m.staff; up = ax_; sd = V(1, 0, 0); q_ = np.cross(up, sd); at = lambda t, a=0, b=0: g+up*t+sd*a+q_*b
wood = [at(-.965), at(-.7, .006), at(-.3, -.004), at(0), at(.35, .006), at(.62, -.004), at(.70)]
prongs = [chain([at(.66), at(.74, .060*math.cos(a), .060*math.sin(a)), at(.84, .070*math.cos(a+.5), .070*math.sin(a+.5)), at(.93, .034*math.cos(a+.9), .034*math.sin(a+.9)), at(.985, .012*math.cos(a+1.2), .012*math.sin(a+1.2))], [.017, .0145, .012, .009, .003]) for a in (0, 2.094, 4.189)]
stf = bump(uni(chain(wood, [.0135, .0155, .0145, .0145, .0155, .018, .022]), *prongs, k=.010), lambda p: .0016*np.sin(p@up*42+4*np.sin(p@sd*60))+.0016*noise(np.stack([(p-g)@up*6, (p-g)@sd*70, (p-g)@q_*70], 1)))
allp = np.array([at(-1.15), at(1.0)]); m.add(stf, allp.min(0)-.1, allp.max(0)+.1, .0056, lambda v, N: lin('#8a5a38')*(.80+.45*noise(np.stack([(v-g)@up*5, (v-g)@sd*60, (v-g)@q_*60], 1)))[:, None], 'wood', bones='handR', keep=.5)
m.add(uni(*[tor(tuple(at(t)), .0165, .0055, R=np.array(Vector((0, 0, 1)).rotation_difference(Vector(up)).to_matrix()), h=1.6) for t in (.095, -.085, .60, .635, -.93)]), allp.min(0)-.05, allp.max(0)+.05, .0050, GOLD, 'metal', bones='handR', keep=.45)
Rg = np.array(Vector((0, 0, 1)).rotation_difference(Vector(up)).to_matrix())
def gem(p): q = (p-at(.835))@Rg; a = np.abs(q); return np.maximum((a[:, 0]*1.0+a[:, 1]*1.0+a[:, 2]*.55-.040)*.62, np.maximum(a[:, 0], a[:, 1])-.031)
m.add(gem, at(.835)-.09, at(.835)+.09, .0036, lambda v, N: lin('#7fdcff')*(.75+.5*np.clip(N[:, 2:3], 0, 1)), 'glow', bones='handR', keep=.6, ao=False)
# ---- boots
for s, S in ((1, 'L'), (-1, 'R')):
    bt = uni(cone((s*.09, .02, .10), (s*.09, .02, .26), .046, .052), ell((s*.092, -.055, .036), (.046, .095, .036)), ell((s*.09, .015, .05), (.044, .052, .05)), chain([(s*.093, -.12, .035), (s*.094, -.165, .046), (s*.094, -.180, .070)], [.026, .014, .005]), k=.025); bt = sub(bt, lambda p: p[:, 2]-.001, 0) if 0 else inter(bt, lambda p: .002-p[:, 2])
    m.add(bt, (s*.09-.07, -.21, -.005), (s*.09+.07, .09, .32), .0062, '#5a3350', 'leather', bones=['shin'+S, 'foot'+S], keep=.5)

SC = .74
if __name__ == '__main__':
    fresh(); ob = m.build(SC); m.mark('staff_tip', 'handR', at(.835)); m.mark('palm', 'handL', V(.515, -.095, .78))
    # ---- movement
    U = ('dir', tuple(m.staff[1])); up = lambda x, y, z: U+((x, y, z),); st0 = {'L': (.035, -.075), 'R': (-.025, .045)}; stand = steps(st0)
    I = dict(armR=('aim', -.55, -.12, -.83), foreR=('aim', -.30, -.86, .02), handR=up(-.05, -.03, 1), armL=('aim', .42, .10, -.90), foreL=('aim', .16, -.62, -.62), handL=(0, 0, 0), hips=(0, 2.5, -4), spine=(0, -2, 2), chest=(-1, -2, 7), neck=(2, 0, -3), head=(1, 1, -5), move=(-.018, .005, -.022))
    P = lambda **k: {**I, **k}
    m.clip('idle', [(0, I), (.9, P(chest=(-4, -2.5, 6), spine=(-1, -2, 1), head=(3, 1, -3), move=(-.020, .004, -.016), armL=('aim', .45, .08, -.89), foreL=('aim', .15, -.64, -.60))), (1.9, P(chest=(0, -1, 8), hips=(0, 1.5, -5), head=(2, 0, -9), move=(-.014, .006, -.026), armR=('aim', -.56, -.10, -.82))), (2.9, P(chest=(-4, -2, 5), head=(0, 2, 4), neck=(1, 0, 2), move=(-.010, .004, -.018), armL=('aim', .41, .06, -.91), foreL=('aim', .20, -.58, -.64))), (4.0, P(chest=(-1, -2, 7), head=(2, 1, 0), move=(-.014, .005, -.024))), (5.0, I)], loop=True, feet=stand)
    # a light run: both feet leave the ground for a moment, shoulders turn against the hips
    TR = .50; path = stride(.56, .17, .42, 30); N_ = 12; run = []
    for i in range(N_+1):
        p = i/N_; a = math.cos(2*math.pi*(p-.05)); b = math.cos(4*math.pi*(p-.21)); c = math.sin(2*math.pi*(p-.05))      # a = 1: left foot in front
        run.append((p*TR, P(move=(.012*c, -.01, -.052-.026*b), hips=(9, 3*c, 11*a), spine=(4, 0, -7*a), chest=(6+2*b, -2*c, -15*a), neck=(-5, 0, 5*a), head=(-9-1.5*b, 0, 6*a), armL=('aim', .34, .22+.52*a, -.80), foreL=('aim', .02, -.62+.40*a, -.30+.10*a), armR=('aim', -.50, -.20-.22*a, -.78), foreR=('aim', -.22, -.90, .12), handR=up(-.06, -.30-.10*a, .95))))
    m.clip('walk', run, loop=True, lag=.7, feet=lambda t, S: (lambda q: ((-.03 if S == 'L' else .03), q[0]-.02, q[1], q[2]))(path(t/TR+.21-.05+(0 if S == 'L' else .5))))
    lift = P(hips=(-3, 0, 12), chest=(-12, 0, 16), spine=(-6, 0, 8), neck=(-3, 0, -8), head=(-6, 0, -16), armR=('aim', -.55, .10, .55), foreR=('aim', -.20, -.35, .92), handR=up(-.10, .10, 1), armL=('aim', .75, -.25, -.45), foreL=('aim', .30, -.70, .50), handL=(-20, 0, 0), move=(-.03, .075, -.03))
    throw = P(hips=(6, 0, -14), chest=(15, 0, -18), spine=(9, 0, -9), neck=(-6, 0, 8), head=(-10, 0, 14), armR=('aim', -.25, -.92, .10), foreR=('aim', .02, -1, .06), handR=up(0, -.75, .65), armL=('aim', .70, .45, -.50), foreL=('aim', .55, .10, -.80), move=(0, -.150, -.085))
    m.clip('throw', [(0, I), (.16, P(chest=(6, 0, 2), spine=(4, 0, 0), head=(6, 0, -4), move=(-.02, .01, -.05), armL=('aim', .40, -.30, -.85))), (.52, lift), (.76, {**lift, 'move': (-.03, .09, -.022), 'chest': (-15, 0, 19)}), (.90, throw), (1.0, {**throw, 'chest': (20, 0, -21), 'move': (0, -.170, -.098)}), (1.34, {**throw, 'move': (0, -.155, -.085)}), (1.9, I)], feet=steps(st0, L=[(.70, .90, .04, -.30, .10), (1.42, 1.74, *st0['L'], .06)]))
    gather = P(hips=(3, 0, 0), chest=(9, 0, 0), spine=(5, 0, 0), neck=(6, 0, 0), head=(12, 0, 0), armL=('aim', .30, -.45, -.80), foreL=('aim', -.55, -.75, .30), armR=('aim', -.45, -.25, -.85), foreR=('aim', .10, -.92, .15), move=(0, .01, -.075))
    ward = P(hips=(-3, 0, 0), chest=(-13, 0, 0), spine=(-6, 0, 0), neck=(-6, 0, 0), head=(-13, 0, 0), armL=('aim', .92, -.10, .28), foreL=('aim', .55, -.15, .85), handL=(-25, 0, 0), armR=('aim', -.90, -.15, .05), foreR=('aim', -.45, -.40, .80), handR=up(-.12, 0, 1), move=(0, -.01, .0))
    m.clip('ward', [(0, I), (.46, gather), (.56, {**gather, 'move': (0, .01, -.085)}), (.98, ward), (1.7, {**ward, 'chest': (-15, 0, 0), 'move': (0, -.01, .004), 'armL': ('aim', .90, -.05, .36)}), (2.4, I)], feet=steps(st0, L=[(.60, .84, .06, -.02, .04), (1.85, 2.15, *st0['L'], .04)]), lag=1.3)
    push = P(hips=(5, 0, 8), chest=(11, 0, 11), spine=(6, 0, 6), neck=(-3, 0, -5), head=(-6, 0, -12), armL=('aim', .22, -.95, .18), foreL=('aim', .02, -1, .16), handL=(-55, 0, 0), armR=('aim', -.7, .15, -.70), foreR=('aim', -.4, -.6, .2), move=(0, -.12, -.075))
    m.clip('push', [(0, I), (.40, P(hips=(-2, 0, -12), chest=(-6, 0, -16), spine=(-3, 0, -6), armL=('aim', .65, .30, -.50), foreL=('aim', .30, -.40, .80), handL=(-20, 0, 0), head=(0, 0, 20), move=(-.02, .06, -.045))), (.58, push), (.70, {**push, 'chest': (14, 0, 14), 'move': (0, -.135, -.082)}), (1.25, {**push, 'chest': (12, 0, 12)}), (1.8, I)], feet=steps(st0, L=[(.38, .57, .05, -.26, .09), (1.32, 1.62, *st0['L'], .05)]))
    wind = P(hips=(-2, 0, -20), chest=(-7, 0, -28), spine=(-2, 0, -14), armR=('aim', -.75, .40, .30), foreR=('aim', -.55, .10, .80), handR=up(-.35, .55, .8), neck=(0, 0, 14), head=(0, 0, 30), armL=('aim', .45, -.50, -.70), foreL=('aim', -.2, -.85, .2), move=(-.03, .06, -.05))
    blow = P(hips=(6, 0, 18), chest=(16, 0, 30), spine=(8, 0, 14), armR=('aim', -.10, -.92, -.05), foreR=('aim', .25, -.95, -.05), handR=up(.35, -1, .15), neck=(-4, 0, -18), head=(-6, 0, -30), armL=('aim', .75, .35, -.50), move=(0, -.155, -.095))
    m.clip('strike', [(0, I), (.27, wind), (.33, {**wind, 'chest': (-9, 0, -31)}), (.46, blow), (.58, {**blow, 'chest': (17, 0, 42), 'armR': ('aim', .10, -.92, -.20), 'foreR': ('aim', .45, -.85, -.1), 'handR': up(.7, -.8, .1), 'move': (.01, -.165, -.10)}), (.82, {**blow, 'chest': (14, 0, 40), 'armR': ('aim', .10, -.92, -.22), 'foreR': ('aim', .45, -.85, -.1), 'handR': up(.7, -.8, .1)}), (1.35, I)], feet=steps(st0, L=[(.28, .45, .05, -.30, .09), (.90, 1.18, *st0['L'], .05)]), lag=.6)
    m.clip('hurt', [(0, I), (.10, P(hips=(-9, 0, 4), spine=(-6, 0, 4), chest=(-18, 0, 16), neck=(10, 0, 0), head=(8, 0, 6), armL=('aim', .85, -.35, -.2), foreL=('aim', .55, -.65, .5), move=(0, .10, -.05))), (.24, P(hips=(-5, 0, 6), chest=(6, 0, 20), spine=(5, 0, 6), head=(12, 0, -10), armL=('aim', .30, -.60, -.70), foreL=('aim', -.60, -.60, .25), move=(-.01, .13, -.085))), (.75, I)], feet=steps(st0, R=[(.03, .20, -.03, .24, .06), (.42, .68, *st0['R'], .04)]))
    down = dict(I, legs=1., hips=(-86, 0, 0), spine=(-2, 0, 2), chest=(-4, 0, 10), neck=(0, 0, 8), head=(-4, 0, 22), armL=('aim', .85, .35, -.12), foreL=('aim', .75, .45, -.20), armR=('aim', -.90, .1, -.15), foreR=('aim', -.80, -.40, -.10), handR=('dir', tuple(m.staff[1]), (-.25, .95, .02)), thighL=(14, 0, 6), shinL=(20, 0, 0), thighR=(-4, 0, -3), footL=(0, 0, 0, 0), move=(0, .30, -.77))
    m.clip('fall', [(0, I), (.16, P(hips=(-10, 0, 6), chest=(-16, 0, 8), spine=(-6, 0, 0), head=(14, 0, 0), armL=('aim', .9, -.2, .3), foreL=('aim', .7, -.4, .6), move=(0, .09, -.05))), (.46, P(hips=(-16, 0, 10), chest=(16, 0, 14), spine=(10, 0, 0), head=(18, 0, -10), armL=('aim', .55, -.55, -.60), foreL=('aim', .10, -.80, -.4), move=(0, .10, -.26))), (.84, {**down, 'hips': (-62, 0, 4), 'legs': .8, 'head': (14, 0, 6), 'move': (0, .27, -.56)}), (1.02, down), (1.13, {**down, 'move': (0, .30, -.752), 'head': (4, 0, 16)}), (1.30, down)], feet=steps(st0, R=[(.05, .22, -.03, .20, .05)]))
    export(sys.argv[1])
    if len(sys.argv) > 2:
        cams = [((-1.8, -4.6, 1.5), (0, 0, .70), 82), ((.35, -1.7, 1.28), (0, -.02, 1.13), 90), ((2.2, 4.2, 1.7), (0, 0, .68), 82)]
        if len(sys.argv) > 3: poses(m, sys.argv[2], sys.argv[3].split(','), ((-3.6, -3.6, 1.6), (0, 0, .62), 62))
        else: pose(m, 'idle:0'); look(sys.argv[2], cams, res=(620, 840))
