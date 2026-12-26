"""Elf Wizard. Run: python elf_wizard.py out.glb [preview-path]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *
SKIN, HAIR, ROBE, INNER, CLOAK, GOLD = '#e9b795', '#efe2bd', '#5b45c4', '#cfc3ee', '#33297f', '#e0a63e'
m = Model('elf_wizard')
# ---- skeleton
B = m.bone
B('hips', (0, 0, .92), (0, 0, 1.02)); B('spine', (0, 0, 1.02), (0, 0, 1.17), 'hips'); B('chest', (0, 0, 1.17), (0, 0, 1.36), 'spine'); B('neck', (0, 0, 1.36), (0, 0, 1.45), 'chest'); B('head', (0, 0, 1.45), (0, 0, 1.72), 'neck')
B('hair1', (0, .10, 1.50), (0, .15, 1.30), 'head'); B('hair2', (0, .15, 1.30), (0, .17, 1.05), 'hair1')
for s, S in ((1, 'L'), (-1, 'R')):
    B('arm'+S, (s*.165, 0, 1.33), (s*.325, .02, 1.10), 'chest'); B('fore'+S, (s*.325, .02, 1.10), (s*.445, -.05, .90), 'arm'+S); B('hand'+S, (s*.445, -.05, .90), (s*.495, -.08, .82), 'fore'+S)
    B('thigh'+S, (s*.08, 0, .92), (s*.09, -.01, .50), 'hips'); B('shin'+S, (s*.09, -.01, .50), (s*.09, .02, .08), 'thigh'+S); B('foot'+S, (s*.09, .02, .08), (s*.09, -.14, .03), 'shin'+S)
B('cloak1', (0, .14, 1.25), (0, .24, .75), 'chest'); B('cloak2', (0, .24, .75), (0, .30, .12), 'cloak1')
def torso(v):
    x, y, z = v.T; c = smooth(1.10, 1.24, z); h = 1-smooth(.94, 1.08, z); leg = (1-smooth(.30, .92, z))*.8; sd = smooth(-.10, .10, x); sh = (1-smooth(.22, .52, z))*.55
    W = {'chest': c, 'spine': np.clip(1-c-h, 0, 1), 'hips': h*(1-leg)}
    for S, w in (('L', sd), ('R', 1-sd)): W['thigh'+S] = h*leg*w*(1-sh); W['shin'+S] = h*leg*w*sh
    return W
def cloakw(v): z = v[:, 2]; a = smooth(1.05, 1.32, z); b = (1-smooth(.45, .95, z)); return {'chest': a, 'cloak1': (1-a)*(1-b), 'cloak2': (1-a)*b}
def hairw(v): z = v[:, 2]; a = smooth(1.36, 1.50, z); b = 1-smooth(1.12, 1.36, z); return {'head': a, 'hair1': (1-a)*(1-b), 'hair2': (1-a)*b}
# ---- robes
Zi = [(.055, .262), (.30, .232), (.60, .19), (.86, .152), (1.0, .128), (1.12, .138), (1.25, .150), (1.34, .120), (1.40, .062)]
Zo = [(.075, .300), (.30, .262), (.60, .212), (.86, .168), (1.0, .139), (1.12, .150), (1.25, .163), (1.34, .134), (1.39, .075)]
def prof(P, z): return np.interp(z, [a for a, _ in P], [b for _, b in P])
def fo(th, z): A = .085*(1-smooth(.15, 1.0, z)); return A*(np.sin(th*8+.6)+.55*np.sin(th*15+z*3)+.3*np.sin(th*3+1.2))
def fi(th, z): A = .07*(1-smooth(.1, .95, z)); return A*np.sin(th*13+z*2)
SY = .82
inner = turned(Zi, sy=SY, folds=fi)
m.add(inner, (-.33, -.3, .05), (.33, .3, 1.42), .013, lambda v, N: lin(INNER)*(1-.25*smooth(.5, .05, v[:, 2]))[:, None]*.95+0, bones=torso, keep=.45)
al = lambda z: .20+.62*(1-smooth(.1, 1.0, z))+.35*smooth(1.12, 1.34, z)
def slit(p): return (np.abs(np.arctan2(p[:, 0], -p[:, 1]/SY))-al(p[:, 2]))*np.maximum(np.hypot(p[:, 0], p[:, 1]/SY), .05)*.8
outer = sub(turned(Zo, sy=SY, folds=fo), slit, .012)
m.add(outer, (-.38, -.33, .07), (.38, .33, 1.41), .012, lambda v, N: lin(ROBE)*(1-.38*smooth(.7, .07, v[:, 2])+.12*smooth(1.0, 1.3, v[:, 2]))[:, None], bones=torso, keep=.45)
def rim(th, z, P=Zo, F=fo, off=.004): r = prof(P, z)*(1+F(th, z))+off; return (r*np.sin(th), -r*np.cos(th)*SY, z)
for s in (1, -1): m.add(chain([rim(s*al(z), z, off=-.002) for z in np.linspace(.085, 1.30, 26)], .0105, steps=2), (-.36, -.34, .06), (.36, .05, 1.33), .0075, GOLD, 'metal', bones=torso, keep=.4)
hem = [t for t in np.linspace(al(.09), 2*math.pi-al(.09), 90)]
m.add(chain([rim((t+math.pi) % (2*math.pi)-math.pi, .092, off=.001) for t in hem], .013, flat=((0, 0, 1), 1.0), steps=1), (-.4, -.36, .06), (.4, .36, .13), .0085, GOLD, 'metal', bones=torso, keep=.35)
# embroidery band above the hem
m.add(chain([rim((t+math.pi) % (2*math.pi)-math.pi, .155, off=0) for t in hem], .006, steps=1), (-.4, -.36, .13), (.4, .36, .18), .006, '#a18cf0', bones=torso, keep=.3)
# sash and belt
m.add(uni(tor((0, 0, 1.0), .143, .020, sy=SY, h=1.5), bump(tor((0, 0, 1.0), .145, .012, sy=SY, h=2.6), lambda p: .003*np.sin(p[:, 2]*260))), (-.2, -.17, .94), (.2, .17, 1.06), .009, '#6d3b2f', bones=torso, keep=.5)
m.add(uni(box((0, -.128, 1.0), (.032, .010, .030), .008), tor((0, -.138, 1.0), .017, .005, R=rot(math.pi/2))), (-.05, -.16, .95), (.05, -.10, 1.05), .005, GOLD, 'metal', bones='hips', keep=.5)
m.add(uni(*[chain([(x, -.128, .985), (x*1.25, -.158, .86), (x*1.5+.01, -.168, .72)], [.014, .016, .021], flat=((0, 1, 0), .45)) for x in (-.012, .024)]), (-.06, -.2, .68), (.08, -.1, 1.01), .008, '#6d3b2f', bones=torso, keep=.5)
# spellbook on the hip, pouch on the other side
Rb = rot(.12, -.05, 1.25)
m.add(uni(box((.185, -.055, .86), (.058, .020, .078), .006, Rb)), (.08, -.17, .74), (.29, .06, .97), .006, '#8e2f3c', bones='hips', keep=.5)
m.add(box((.187, -.054, .86), (.060, .014, .072), .003, Rb), (.08, -.17, .74), (.29, .06, .97), .006, '#f4e6c4', bones='hips', keep=.5)
m.add(uni(tor((.203, -.061, .86), .020, .0045, R=rot(0, 0, 1.25)@rot(math.pi/2)), *[box(tuple(V(.185, -.055, .86)+Rb@V(a*.05, 0, b*.07)), (.012, .023, .012), .004, Rb) for a in (-1, 1) for b in (-1, 1)]), (.08, -.17, .74), (.29, .06, .97), .005, GOLD, 'metal', bones='hips', keep=.4)
m.add(uni(ell((-.165, -.075, .895), (.040, .034, .046)), ell((-.165, -.083, .925), (.041, .035, .022)), k=.004), (-.23, -.14, .82), (-.1, 0, .97), .007, '#a8683f', bones='hips', keep=.5)
# ---- cloak
Zc = [(.10, .395), (.35, .350), (.70, .288), (1.0, .232), (1.22, .208), (1.33, .175), (1.385, .110)]
def fc(th, z): A = .10*(1-smooth(.2, 1.25, z))+.012; return A*(np.sin(th*9+.4)+.5*np.sin(th*17-z*2))
def back(p): z = p[:, 2]; return (1.72-.30*(1-smooth(.1, 1.2, z))-np.abs(np.arctan2(p[:, 0], -p[:, 1])))*np.maximum(np.hypot(p[:, 0], p[:, 1]), .05)*.8
cl = lambda p: np.maximum(np.maximum(np.abs(turned(Zc, (0, .035, 0), sy=.95, folds=fc)(p*V(1, 1, 1)+0)+.004)-.0125, back(p)), .105-p[:, 2])
def cloakc(v, N):
    q = v-V(0, .035, 0); out = np.sum(N[:, :2]*q[:, :2], axis=1) > 0; g = (1-.35*smooth(.9, .1, v[:, 2]))[:, None]
    return np.where(out[:, None], lin(CLOAK)*1.25, lin('#8b6fe0'))*g
m.add(cl, (-.50, -.15, .09), (.50, .50, 1.40), .011, cloakc, bones=cloakw, keep=.45)
# mantle over the shoulders, collar
Zm = [(1.175, .272), (1.26, .243), (1.33, .188), (1.38, .115), (1.41, .078)]
def fm(th, z): return .035*(1-smooth(1.17, 1.36, z))*(np.sin(th*10+1)+.4*np.sin(th*21))
def fslit(p): return (np.abs(np.arctan2(p[:, 0], -p[:, 1]))-(.10+1.6*(1.41-p[:, 2])))*np.maximum(np.hypot(p[:, 0], p[:, 1]), .04)*.7
mant = sub(turned(Zm, sy=.74, folds=fm), fslit, .01)
m.add(mant, (-.31, -.24, 1.165), (.31, .24, 1.42), .010, lambda v, N: lin(CLOAK)*1.35*(.85+.3*smooth(1.17, 1.4, v[:, 2]))[:, None], bones=['chest', 'armL', 'armR'], keep=.5)
def rm(th, z): r = prof(Zm, z)*(1+fm(th, z)); return (r*np.sin(th), -r*np.cos(th)*.74, z)
a0 = .10+1.6*(1.41-1.183)
m.add(uni(*[chain([rm(s*t, 1.183) for t in np.linspace(a0, 1.72, 28)], .0105, steps=1) for s in (1, -1)], *[chain([rm(s*(.10+1.6*(1.41-z)), z) for z in np.linspace(1.183, 1.385, 8)], .009, steps=2) for s in (1, -1)]), (-.32, -.25, 1.165), (.32, .25, 1.42), .0075, GOLD, 'metal', bones=['chest', 'armL', 'armR'], keep=.4)
col = sub(shell(turned([(1.36, .076), (1.41, .080), (1.475, .112)], (0, .012, 0), sy=.95), .007), lambda p: (np.abs(np.arctan2(p[:, 0], -p[:, 1]))-.75)*.08, .008)
m.add(col, (-.15, -.14, 1.35), (.15, .15, 1.485), .007, lambda v, N: np.where((np.sum(N[:, :2]*v[:, :2], 1) > 0)[:, None], lin(CLOAK)*1.35, lin('#8b6fe0')), bones=['chest', 'neck'], keep=.5)
m.add(uni(ell((0, -.098, 1.365), (.026, .012, .028))), (-.05, -.13, 1.32), (.05, -.07, 1.41), .005, '#6fd6ff', 'gloss', bones='chest', keep=.6)
m.add(tor((0, -.093, 1.365), .027, .007, R=rot(math.pi/2)), (-.05, -.13, 1.32), (.05, -.07, 1.41), .005, GOLD, 'metal', bones='chest', keep=.5)
# ---- head (made around its own centre, then moved)
HC = V(0, -.012, 1.575)
def H(f): return lambda p: f(p-HC)
sock = both(ell((.048, -.128, .008), (.034, .030, .022)))
skull = uni(ell((0, .012, .030), (.112, .128, .128)), ell((0, -.022, -.046), (.079, .095, .092)), ell((0, -.084, -.106), (.026, .028, .025)), both(ell((.062, -.070, -.030), (.032, .034, .026))), k=.045)
skull = sub(skull, sock, .022)
nose = uni(cone((0, -.112, .020), (0, -.140, -.022), .0080, .0098), both(ell((.0085, -.129, -.026), (.0068, .009, .0062))), k=.012)
brow = both(chain([(.018, -.117, .036), (.048, -.120, .046), (.082, -.092, .040)], [.007, .008, .005]))
lips = uni(both(cone((0, -.1200, -.0590), (.024, -.1090, -.0565), .0066, .0030)), both(cone((0, -.1180, -.0690), (.018, -.1090, -.0655), .0078, .0040)), k=.004)
ear = both(sub(chain([(.098, .014, -.012), (.128, .034, .018), (.170, .062, .052), (.215, .094, .090)], [.020, .026, .017, .0065], flat=((.5, -.85, 0), .50)), chain([(.112, .012, .000), (.140, .030, .024), (.172, .052, .052)], [.010, .012, .005]), .006))
neck = cone((0, .020, -.22), (0, .012, -.08), .054, .050)
face = uni(uni(skull, nose, k=.022), brow, k=.018); face = uni(uni(face, lips, k=.006), ear, k=.010); face = uni(face, neck, k=.03)
def skinc(v, N):
    q = v-HC; ax = np.abs(q[:, 0]); C = np.tile(lin(SKIN), (len(q), 1)); bl = lin('#e07d66')
    def mix(C, c, w): return C*(1-w[:, None])+c*w[:, None]
    g = lambda c, r: np.exp(-(((ax-c[0])/r[0])**2+((q[:, 1]-c[1])/r[1])**2+((q[:, 2]-c[2])/r[2])**2))
    C = mix(C, bl, .50*g((.064, -.09, -.030), (.026, .05, .020))); C = mix(C, bl, .38*g((0, -.150, -.030), (.014, .02, .014))); C = mix(C, bl, .45*smooth(.13, .2, ax))
    C = mix(C, lin('#8c4a5a'), .42*g((.050, -.115, .010), (.036, .05, .021)))
    w_ = np.clip(1-(ax/.0265)**2, 0, 1); zc = -.0632+.0050*(ax/.0265)**2; dz = q[:, 2]-zc; fr = q[:, 1] < -.085; C = mix(C, lin('#bd5a60'), .9*fr*smooth(0, .12, w_)*(1-smooth(.75, 1.05, np.where(dz > 0, dz/.0105, -dz/.0125)/np.sqrt(np.maximum(w_, .02))))); C = mix(C, lin('#64243a'), .95*fr*smooth(0, .1, w_)*np.exp(-(dz/.0014)**2))
    return C
m.add(H(face), HC-V(.23, .175, .23), HC+V(.23, .15, .175), .0050, skinc, 'skin', bones=lambda v: {'head': smooth(1.41, 1.47, v[:, 2]), 'neck': 1-smooth(1.41, 1.47, v[:, 2])}, keep=1, tone=(.34, .12))
EY = (.0475, -.0985, .0085)
def eyec(v, N):
    q = v-HC; c = np.stack([np.sign(q[:, 0])*EY[0], np.full(len(q), EY[1]), np.full(len(q), EY[2])], 1); d = q-c; d /= np.linalg.norm(d, axis=1)[:, None]; look = np.stack([np.sign(q[:, 0])*.10, np.full(len(q), -1.), np.full(len(q), -.02)], 1); look /= np.linalg.norm(look, axis=1)[:, None]
    a = np.arccos(np.clip(np.sum(d*look, 1), -1, 1)); C = np.tile(lin('#fbf6ee'), (len(q), 1)); ir = lin('#3f7fd6')*(1.2-.9*smooth(-.3, .5, d[:, 2]))[:, None]
    C = np.where((a < .52)[:, None], ir, C); C = np.where((a > .46)[:, None] & (a < .56)[:, None], lin('#1d2a5c'), C); return np.where((a < .25)[:, None], lin('#0d0a1c'), C)
m.add(H(both(ell(EY, .0272))), HC+V(-.08, -.14, -.03), HC+V(.08, -.06, .045), .0032, eyec, 'gloss', bones='head', keep=.6, ao=False)
m.add(H(both(uni(ell((.041, -.1255, .0165), .0042), ell((.054, -.1245, .002), .0022)))), HC+V(-.07, -.14, -.01), HC+V(.07, -.11, .03), .0018, '#ffffff', 'glow', bones='head', ao=False)
lash = both(chain([(.0205, -.1185, .013), (.034, -.1280, .0265), (.053, -.1285, .0290), (.071, -.113, .0190), (.080, -.101, .0165)], [.0022, .0046, .0052, .0044, .0016]))
m.add(H(lash), HC+V(-.09, -.145, 0), HC+V(.09, -.09, .04), .0028, '#3b2238', bones='head', keep=.6, ao=False)
m.add(H(both(chain([(.020, -.1255, .0500), (.046, -.1290, .0590), (.078, -.1035, .0490)], [.0034, .0046, .0018]))), HC+V(-.09, -.145, .03), HC+V(.09, -.09, .07), .003, '#b08d55', bones='head', keep=.6, ao=False)
# ---- hair
st = []; rs = np.random.RandomState(4)
def onhead(az, el_, r=1.0): return V(math.sin(az)*math.cos(el_)*.124*r, .014-math.cos(az)*math.cos(el_)*.139*r, .034+math.sin(el_)*.138*r)
cap = sub(ell((0, .018, .036), (.121, .134, .134)), lambda p: np.maximum(p[:, 1]-(-.045+.5*np.maximum(p[:, 2]-.075, -.02)), p[:, 2]-.118), .02)
for i in range(17):   # long hair down the back
    az = math.pi+(i-8)*.215; w = abs(i-8)/8; dx = math.sin(az); L = .50-.10*w+rs.uniform(-.03, .03)
    a = onhead(az, 1.15); b = onhead(az, .55, 1.03); c = onhead(az, -.05, 1.06); d = V(dx*.125, .150+.050*(1-w), -.21); e = V(dx*.135+rs.uniform(-.01, .01), .215+.055*(1-w), -.26-L*.42); f = V(dx*.095, .235+.055*(1-w), -.20-L)
    st.append(chain([a, b, c, d, e, f], [.016, .027, .030, .031, .026, .004]))
for s in (1, -1):    # parted front, tucked behind and in front of the ears
    st.append(chain([(s*.006, -.045, .172), (s*.050, -.108, .128), (s*.098, -.090, .060), (s*.119, -.040, -.02), (s*.118, -.050, -.12), (s*.112, -.085, -.23), (s*.088, -.100, -.33)], [.014, .023, .024, .021, .020, .017, .003]))
    st.append(chain([(s*.008, -.020, .176), (s*.066, -.075, .140), (s*.112, -.045, .070), (s*.126, .010, .0), (s*.128, .030, -.12), (s*.120, .035, -.26)], [.015, .025, .026, .024, .022, .004]))
    st.append(chain([(s*.004, -.062, .166), (s*.026, -.128, .118), (s*.064, -.137, .080), (s*.086, -.118, .040)], [.010, .015, .013, .003]))
    st.append(chain([(s*.006, .02, .178), (s*.07, .0, .150), (s*.118, .03, .07), (s*.128, .07, -.03)], [.016, .026, .028, .022]))
hair = uni(cap, ell((0, .022, .140), (.075, .085, .045)), *st, k=.010); hair = bump(hair, lambda p: .0022*np.sin(np.arctan2(p[:, 0], -p[:, 1])*46+p[:, 2]*22))
m.add(H(hair), HC-V(.18, .18, .78), HC+V(.18, .34, .21), .0085, lambda v, N: lin(HAIR)*(.78+.30*smooth(1.1, 1.7, v[:, 2]))[:, None], bones=hairw, keep=.42, tone=(.55, .30))
circ = lambda p: np.maximum(tor((0, .010, .092), .1235, .0052, sy=1.10, R=rot(-.16))(p), p[:, 1]-.02)
m.add(H(circ), HC+V(-.15, -.18, .05), HC+V(.15, .04, .14), .0045, GOLD, 'metal', bones='head', keep=.5)
m.add(H(ell((0, -.131, .074), (.010, .007, .015))), HC+V(-.02, -.15, .05), HC+V(.02, -.11, .1), .003, '#6fd6ff', 'gloss', bones='head', keep=.7)
# ---- arms: wide sleeves, cuffs, hands
for s, S in ((1, 'L'), (-1, 'R')):
    sh, el_, wr, hd = V(s*.165, 0, 1.325), V(s*.325, .02, 1.10), V(s*.445, -.05, .90), V(s*.485, -.073, .838); fd = (wr-el_)/np.linalg.norm(wr-el_); tip = wr-fd*.012
    sl = uni(cone(sh, el_, .066, .062), cone(el_, tip, .064, .108), cone(el_+V(0, .02, -.01), tip+V(0, .05, -.05), .05, .085), k=.03)
    fold = lambda p, a=el_, d=fd: .0055*np.sin((p-a)@d*70+3*np.sin(p[:, 0]*30))*smooth(-.18, .02, (p-a)@d)
    cut = lambda p, t=tip, d=fd: (p-t)@d
    sleeve = lambda p, sl=sl, fold=fold, cut=cut: np.maximum(sl(p)-fold(p), cut(p)); hole = cone(tip-fd*.10, tip+fd*.03, .050, .098); sleeve2 = sub(sleeve, hole, .008)
    bs = ['chest', 'arm'+S, 'fore'+S]; lo = np.minimum(sh, wr)-V(.14, .15, .20); hi = np.maximum(sh, wr)+V(.14, .17, .10)
    m.add(sleeve2, lo, hi, .0098, lambda v, N, t=tip, d=fd: lin(ROBE)*(1.05-.35*smooth(-.12, .0, (v-t)@d))[:, None], bones=['arm'+S, 'fore'+S], keep=.45)
    ring = lambda p, a=sleeve, t=tip, d=fd: np.maximum(np.abs(sleeve_out(p, a))-.007, np.abs((p-t)@d+.009)-.011)
    def sleeve_out(p, a): return a(p-0)
    o2 = lambda p, sl=sl, fold=fold: sl(p)-fold(p)
    m.add(lambda p, o2=o2, t=tip, d=fd: np.maximum(np.abs(o2(p))-.0075, np.abs((p-t)@d+.007)-.012), lo, hi, .0075, GOLD, 'metal', bones='fore'+S, keep=.4)
    m.add(cone(el_+fd*.06, wr, .040, .031), np.minimum(el_, wr)-.06, np.maximum(el_, wr)+.06, .008, INNER, bones='fore'+S, keep=.4)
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
    m.add(hand, hd-.13, hd+.13, .0055, lambda v, N: lin(SKIN)*np.array([1.02, .97, .95]), 'skin', bones='hand'+S, keep=.42, tone=(.40, .12))
# ---- staff
g, ax_ = m.staff; up = ax_; sd = V(1, 0, 0); q_ = np.cross(up, sd); at = lambda t, a=0, b=0: g+up*t+sd*a+q_*b
wood = [at(-.965), at(-.7, .006), at(-.3, -.004), at(0), at(.35, .006), at(.62, -.004), at(.70)]
prongs = [chain([at(.66), at(.74, .060*math.cos(a), .060*math.sin(a)), at(.84, .070*math.cos(a+.5), .070*math.sin(a+.5)), at(.93, .034*math.cos(a+.9), .034*math.sin(a+.9)), at(.985, .012*math.cos(a+1.2), .012*math.sin(a+1.2))], [.017, .0145, .012, .009, .003]) for a in (0, 2.094, 4.189)]
stf = bump(uni(chain(wood, [.0135, .0155, .0145, .0145, .0155, .018, .022]), *prongs, k=.010), lambda p: .0016*np.sin(p@up*42+4*np.sin(p@sd*60)))
allp = np.array([at(-1.15), at(1.0)]); m.add(stf, allp.min(0)-.1, allp.max(0)+.1, .0085, '#8a5a38', bones='handR', keep=.45)
m.add(uni(*[tor(tuple(at(t)), .0165, .0055, R=np.array(Vector((0, 0, 1)).rotation_difference(Vector(up)).to_matrix()), h=1.6) for t in (.095, -.085, .60, .635, -.93)]), allp.min(0)-.05, allp.max(0)+.05, .0075, GOLD, 'metal', bones='handR', keep=.4)
Rg = np.array(Vector((0, 0, 1)).rotation_difference(Vector(up)).to_matrix())
def gem(p): q = (p-at(.835))@Rg; a = np.abs(q); return np.maximum((a[:, 0]*1.0+a[:, 1]*1.0+a[:, 2]*.55-.040)*.62, np.maximum(a[:, 0], a[:, 1])-.031)
m.add(gem, at(.835)-.09, at(.835)+.09, .006, lambda v, N: lin('#7fdcff')*(.75+.5*np.clip(N[:, 2:3], 0, 1)), 'glow', bones='handR', keep=.6, ao=False)
# ---- boots
for s, S in ((1, 'L'), (-1, 'R')):
    bt = uni(cone((s*.09, .02, .10), (s*.09, .02, .26), .046, .052), ell((s*.092, -.055, .036), (.046, .095, .036)), ell((s*.09, .015, .05), (.044, .052, .05)), chain([(s*.093, -.12, .035), (s*.094, -.165, .046), (s*.094, -.180, .070)], [.026, .014, .005]), k=.025); bt = sub(bt, lambda p: p[:, 2]-.001, 0) if 0 else inter(bt, lambda p: .002-p[:, 2])
    m.add(bt, (s*.09-.07, -.21, -.005), (s*.09+.07, .09, .32), .0095, '#5a3350', bones=['shin'+S, 'foot'+S], keep=.45)

SC = .74
if __name__ == '__main__':
    fresh(); ob = m.build(SC); m.mark('staff_tip', 'handR', at(.835)); m.mark('palm', 'handL', V(.515, -.095, .78))
    # ---- movement
    U = ('dir', tuple(m.staff[1])); up = lambda x, y, z: U+((x, y, z),)
    I = dict(armR=('aim', -.55, -.12, -.83), foreR=('aim', -.30, -.86, .02), handR=up(-.05, -.03, 1), armL=('aim', .42, .10, -.90), foreL=('aim', .16, -.62, -.62), handL=(0, 0, 0), chest=(0, 0, 6), head=(2, 0, -8), thighL=(4, 0, 0), thighR=(-3, 0, 0))
    P = lambda **k: {**I, **k}
    m.clip('idle', [(0, I), (1.5, P(chest=(-2, 0, 6), head=(4, 1, -6), move=(0, 0, .006), cloak1=(2, 0, 0), cloak2=(3, 0, 0), hair1=(2, 0, 0), armL=('aim', .46, .08, -.89))), (3, I)])
    def step(a, b): return P(move=(0, 0, .018 if a == 0 else -.012), hips=(3, 0, b*5), chest=(5, 0, -b*9), head=(-4, 0, b*5), thighL=(-a*26, 0, 0), shinL=(max(0, a)*8+max(0, -a)*18, 0, 0), thighR=(a*26, 0, 0), shinR=(max(0, -a)*8+max(0, a)*18, 0, 0), cloak1=(10, 0, b*2), cloak2=(12, 0, b*5), hair1=(8, 0, 0), hair2=(6, 0, b*4), armL=('aim', .30, .10+a*.45, -.88), foreL=('aim', .10, -.45+a*.3, -.80), armR=('aim', -.5, -.25-a*.2, -.8), handR=up(-.05, -.12-a*.12, 1))
    m.clip('walk', [(0, step(1, 1)), (.22, step(0, 0)), (.44, step(-1, -1)), (.66, step(0, 0)), (.88, step(1, 1))])
    lift = P(chest=(-10, 0, 14), spine=(-5, 0, 6), head=(-10, 0, -14), armR=('aim', -.55, .10, .55), foreR=('aim', -.20, -.35, .92), handR=up(-.10, .10, 1), armL=('aim', .75, -.25, -.45), foreL=('aim', .30, -.70, .50), cloak1=(17, 0, 0), cloak2=(8, 0, 0), hair1=(14, 0, 0), move=(0, .02, .02))
    throw = P(chest=(14, 0, -16), spine=(8, 0, -8), head=(-8, 0, 12), armR=('aim', -.25, -.92, .10), foreR=('aim', .02, -1, .06), handR=up(0, -.75, .65), armL=('aim', .70, .35, -.60), foreL=('aim', .45, -.20, -.85), thighL=(-22, 0, 0), thighR=(16, 0, 0), shinR=(12, 0, 0), cloak1=(20, 0, 0), cloak2=(26, 0, 0), hair1=(-14, 0, 0), hair2=(-10, 0, 0), move=(0, -.09, -.03))
    m.clip('throw', [(0, I), (.45, lift), (.75, {**lift, 'move': (0, .03, .03)}), (.92, throw), (1.30, throw), (1.8, I)])
    gather = P(chest=(6, 0, 0), head=(12, 0, 0), armL=('aim', .30, -.45, -.80), foreL=('aim', -.55, -.75, .30), armR=('aim', -.45, -.25, -.85), foreR=('aim', .10, -.92, .15))
    ward = P(chest=(-12, 0, 0), head=(-16, 0, 0), armL=('aim', .92, -.10, .28), foreL=('aim', .55, -.15, .85), armR=('aim', -.90, -.15, .05), foreR=('aim', -.45, -.40, .80), handR=up(-.12, 0, 1), cloak1=(22, 0, 0), cloak2=(18, 0, 0), hair1=(20, 0, 0), move=(0, 0, .03))
    m.clip('ward', [(0, I), (.5, gather), (.95, ward), (1.7, {**ward, 'move': (0, 0, .045)}), (2.3, I)])
    push = P(chest=(10, 0, 10), spine=(5, 0, 5), head=(-4, 0, -10), armL=('aim', .22, -.95, .18), foreL=('aim', .02, -1, .16), armR=('aim', -.7, .15, -.70), foreR=('aim', -.4, -.6, .2), thighR=(-18, 0, 0), thighL=(12, 0, 0), cloak1=(14, 0, 0), cloak2=(18, 0, 0), move=(0, -.06, -.02))
    m.clip('push', [(0, I), (.42, P(chest=(-4, 0, -14), armL=('aim', .65, .25, -.55), foreL=('aim', .30, -.45, .75), head=(0, 0, 8))), (.62, push), (1.2, {**push, 'chest': (12, 0, 12)}), (1.7, I)])
    m.clip('strike', [(0, I), (.30, P(chest=(-6, 0, -28), spine=(0, 0, -14), armR=('aim', -.75, .40, .30), foreR=('aim', -.55, .10, .80), handR=up(-.35, .55, .8), head=(0, 0, 24))), (.46, P(chest=(16, 0, 34), spine=(8, 0, 16), armR=('aim', -.10, -.92, -.05), foreR=('aim', .25, -.95, -.05), handR=up(.35, -1, .15), head=(-8, 0, -30), move=(0, -.10, -.03), thighL=(-24, 0, 0), thighR=(16, 0, 0), cloak1=(18, 0, -10), cloak2=(20, 0, -14))), (.75, P(chest=(12, 0, 38), armR=('aim', .10, -.92, -.20), foreR=('aim', .45, -.85, -.1), handR=up(.7, -.8, .1), head=(-6, 0, -30), move=(0, -.09, -.03))), (1.2, I)])
    m.clip('hurt', [(0, I), (.12, P(hips=(-10, 0, 0), chest=(-20, 0, 16), head=(-18, 0, 10), armL=('aim', .85, -.35, -.2), foreL=('aim', .55, -.65, .5), move=(0, .10, -.02), cloak1=(34, 0, 0), cloak2=(12, 0, 0), hair1=(30, 0, 0))), (.6, I)])
    down = dict(I, hips=(-86, 0, 0), chest=(-4, 0, 10), head=(-6, 0, 24), armL=('aim', .85, .35, -.12), foreL=('aim', .75, .45, -.20), armR=('aim', -.90, .1, -.15), foreR=('aim', -.80, -.40, -.10), handR=('dir', tuple(m.staff[1]), (-.25, .95, .02)), thighL=(10, 0, 0), shinL=(14, 0, 0), thighR=(-4, 0, 0), cloak1=(6, 0, 0), cloak2=(4, 0, 0), hair1=(8, 0, 0), hair2=(4, 0, 0), move=(0, .30, -.77))
    m.clip('fall', [(0, I), (.25, P(hips=(-14, 0, 0), chest=(-18, 0, 0), head=(-24, 0, 0), armL=('aim', .9, -.2, .3), foreL=('aim', .7, -.4, .6), move=(0, .10, -.04))), (.62, {**down, 'hips': (-60, 0, 0), 'move': (0, .26, -.42)}), (.85, down), (.98, {**down, 'move': (0, .30, -.755)}), (1.12, down)])
    export(sys.argv[1])
    if len(sys.argv) > 2:
        cams = [((-1.8, -4.6, 1.5), (0, 0, .70), 82), ((.35, -1.7, 1.28), (0, -.02, 1.13), 90), ((2.2, 4.2, 1.7), (0, 0, .68), 82)]
        if len(sys.argv) > 3: poses(m, sys.argv[2], sys.argv[3].split(','), ((-2.6, -4.6, 2.0), (0, 0, .62), 62))
        else: pose(m, 'idle:0'); look(sys.argv[2], cams, res=(620, 840))
