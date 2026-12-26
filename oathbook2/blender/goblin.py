"""Goblin warrior with scimitar and shield. Run: python goblin.py out.glb [preview-path] [poses]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *
SKIN, LEATHER, CLOTH, IRON, WOOD, BONE = '#7fa045', '#7a4a2c', '#a63d2c', '#a9b0b8', '#94663c', '#efe3c4'
m = Model('goblin'); B = m.bone
B('hips', (0, .02, .46), (0, .02, .54)); B('spine', (0, .02, .54), (0, .02, .66), 'hips'); B('chest', (0, .02, .66), (0, -.01, .84), 'spine'); B('neck', (0, -.01, .84), (0, -.05, .90), 'chest'); B('head', (0, -.05, .90), (0, -.06, 1.18), 'neck')
for s, S in ((1, 'L'), (-1, 'R')):
    B('ear'+S, (s*.15, -.02, 1.02), (s*.38, .08, 1.10), 'head')
    B('arm'+S, (s*.150, .01, .80), (s*.275, .04, .62), 'chest'); B('fore'+S, (s*.275, .04, .62), (s*.340, -.06, .455), 'arm'+S); B('hand'+S, (s*.340, -.06, .455), (s*.37, -.11, .38), 'fore'+S)
    B('thigh'+S, (s*.085, .02, .46), (s*.130, -.05, .27), 'hips'); B('shin'+S, (s*.130, -.05, .27), (s*.120, .03, .07), 'thigh'+S); B('foot'+S, (s*.120, .03, .07), (s*.135, -.13, .03), 'shin'+S)
# ---- body
body = uni(ell((0, .025, .735), (.145, .110, .115)), ell((0, .005, .60), (.128, .118, .115)), ell((0, .025, .49), (.120, .098, .075)), cone((0, .0, .80), (0, -.045, .92), .062, .056), both(ell((.115, .015, .795), (.062, .058, .052))), k=.06)
m.add(body, (-.24, -.16, .38), (.24, .18, .96), .011, lambda v, N: lin(SKIN)*(1+.30*smooth(-.06, -.12, v[:, 1])[:, None]), 'skin', bones=['hips', 'spine', 'chest', 'neck'], keep=.5, tone=(.42, .2))
skn = lambda v, N: lin(SKIN)*(.92+.16*noise(v*28))[:, None]
for s, S in ((1, 'L'), (-1, 'R')):
    sh, el_, wr = V(s*.150, .01, .80), V(s*.275, .04, .62), V(s*.340, -.06, .455); fd = (wr-el_)/np.linalg.norm(wr-el_); gr = wr+fd*.062
    arm = uni(cone(sh, el_, .047, .036), ell(tuple((sh+el_)/2+V(0, -.012, .01)), (.045, .045, .055)), cone(el_, wr, .040, .027), ell(tuple(el_+fd*.05), (.042, .042, .05)), k=.03)
    m.add(arm, np.minimum(sh, wr)-V(.09, .1, .06), np.maximum(sh, wr)+V(.09, .12, .08), .0085, skn, 'skin', bones=['chest', 'arm'+S, 'fore'+S], keep=.5, tone=(.42, .2))
    fw = np.cross(np.cross(fd, V(0, -1, 0)), fd); fw /= np.linalg.norm(fw)
    m.add(grip(gr, fw, fd, wr, s, 1.28), gr-.12, gr+.12, .0062, SKIN, 'skin', bones='hand'+S, keep=.42, tone=(.45, .2))
    Rf = np.array(Vector((0, 0, 1)).rotation_difference(Vector(fd)).to_matrix())
    m.add(uni(*[tor(tuple(wr-fd*t), .034+t*.10, .0085, R=Rf, h=1.5) for t in (.018, .040, .062, .084)]), np.minimum(el_, wr)-.07, np.maximum(el_, wr)+.07, .0065, LEATHER, bones='fore'+S, keep=.4)
    if S == 'R': gR, aR, fR = gr, fw, fd
    else: gL, aL, fL = gr, fw, fd
    hip, kn, an = V(s*.085, .02, .46), V(s*.130, -.05, .27), V(s*.120, .03, .07)
    leg = uni(cone(hip, kn, .066, .044), cone(kn, an, .044, .030), ell(tuple((kn+an)/2+V(0, .022, .02)), (.040, .044, .06)), k=.03)
    m.add(leg, (min(0, s*.24), -.13, .02), (max(0, s*.24), .13, .54), .010, skn, 'skin', bones=['hips', 'thigh'+S, 'shin'+S], keep=.5, tone=(.42, .2))
    ft = uni(ell((s*.122, -.01, .038), (.040, .062, .038)), *[chain([(s*.126+x, -.03, .040), (s*.130+x*1.7, -.085, .040), (s*.132+x*2.1, -.125, .024)], [.024, .021, .016]) for x in (-.022, 0, .022)], k=.014)
    m.add(inter(ft, lambda p: -p[:, 2]), (s*.13-.10, -.17, -.005), (s*.13+.10, .08, .10), .0075, SKIN, 'skin', bones=['shin'+S, 'foot'+S], keep=.45, tone=(.42, .2))
    m.add(uni(*[ell((s*.132+x*2.2, -.142, .022), (.010, .020, .010)) for x in (-.022, 0, .022)]), (s*.13-.08, -.18, 0), (s*.13+.08, -.10, .05), .005, '#3c3326', 'gloss', bones='foot'+S, keep=.5)
    m.add(uni(*[tor((s*.121, .02-.02*i, .085+.022*i), .036+.001*i, .010, h=1.3) for i in range(4)]), (s*.12-.07, -.10, .05), (s*.12+.07, .08, .18), .0075, '#8d7a5c', bones='shin'+S, keep=.4)
# ---- vest, belt, loincloth
vest = sub(shell(turned([(.50, .148), (.58, .150), (.70, .164), (.79, .160), (.85, .105)], (0, .015, 0), sy=.86, folds=lambda t, z: .012*np.sin(t*9)), .010), lambda p: (np.abs(np.arctan2(p[:, 0], -p[:, 1]))-(.24+.5*smooth(.62, .86, p[:, 2])))*np.hypot(p[:, 0], p[:, 1]), .008)
vest = sub(vest, both(cone((.12, .01, .80), (.30, .03, .70), .068, .07)), .006)
m.add(vest, (-.21, -.18, .49), (.21, .19, .87), .0095, lambda v, N: lin(LEATHER)*(.85+.30*noise(v*22))[:, None], bones=['hips', 'spine', 'chest'], keep=.5, tone=(.5, .45))
m.add(uni(*[ell((s*(.052+.018*i), -.128-.004*i, .60+.045*i), (.008, .006, .008)) for i in range(4) for s in (1, -1)]), (-.15, -.17, .57), (.15, -.09, .76), .005, '#d8a24a', 'metal', bones=['spine', 'chest'], keep=.5)
m.add(tor((0, .015, .505), .140, .017, sy=.88, h=1.7), (-.18, -.15, .46), (.18, .17, .55), .009, '#4d2f20', bones='hips', keep=.45)
m.add(uni(ell((0, -.118, .505), (.036, .016, .034)), both(ell((.014, -.128, .512), (.009, .010, .010)))), (-.06, -.16, .45), (.06, -.08, .56), .005, BONE, bones='hips', keep=.6)
cl = lambda p, y0, w: np.maximum(np.maximum(np.abs(p[:, 1]-(y0+(p[:, 2]-.50)*(.28 if y0 < 0 else -.30)+.012*np.sin(p[:, 0]*62)))-.009, np.abs(p[:, 0]+.01*np.sin(p[:, 2]*30))-w*(1.0+.8*(.50-p[:, 2]))), np.maximum(p[:, 2]-.51, .245+.022*np.abs((p[:, 0]*17) % 1*2-1)-p[:, 2]))*.8
m.add(lambda p: np.minimum(cl(p, -.118, .066), cl(p, .125, .075)), (-.14, -.22, .22), (.14, .24, .52), .0085, lambda v, N: lin(CLOTH)*(1-.40*smooth(.42, .24, v[:, 2]))[:, None], bones=lambda v: {'hips': smooth(.28, .50, v[:, 2])*.7+.3, 'thighL': (1-smooth(.28, .50, v[:, 2]))*.35*smooth(-.05, .05, v[:, 0]), 'thighR': (1-smooth(.28, .50, v[:, 2]))*.35*(1-smooth(-.05, .05, v[:, 0]))}, keep=.5)
# shoulder pad of bone and hide, strap
m.add(uni(chain([(.13, -.115, .60), (.02, -.112, .70), (-.09, -.082, .82), (-.125, .0, .86), (-.09, .10, .80), (.03, .135, .68), (.12, .115, .58)], .0145, flat=((0, 1, 0), .8))), (-.2, -.17, .53), (.2, .19, .91), .008, '#4d2f20', bones=['spine', 'chest'], keep=.45)
pad = inter(shell(ell((-.158, .01, .815), (.082, .086, .070)), .010), lambda p: .800-p[:, 2])
m.add(pad, (-.26, -.10, .78), (-.05, .12, .91), .0075, IRON, 'metal', bones=['chest', 'armR'], keep=.5)
m.add(uni(*[cone((-.160+.035*math.cos(a)*1.2, .01+.04*math.sin(a), .865), (-.185+.055*math.cos(a)*1.2, .01+.062*math.sin(a), .925), .013, .002) for a in (.4, 2.2, 4.2)]), (-.29, -.09, .84), (-.08, .11, .94), .005, BONE, bones=['chest', 'armR'], keep=.6)
# ---- head
HC = V(0, -.075, 1.035); H = lambda f: (lambda p: f(p-HC))
sk = uni(ell((0, .035, .035), (.142, .140, .118)), ell((0, -.035, -.045), (.118, .108, .078)), ell((0, -.095, -.085), (.052, .042, .032)), both(ell((.092, -.055, -.012), (.042, .046, .034))), k=.05)
sk = sub(sk, both(ell((.058, -.130, .022), (.040, .034, .027))), .018)
no = uni(chain([(0, -.110, .035), (0, -.170, .010), (0, -.215, -.028), (0, -.222, -.050)], [.016, .021, .024, .013]), both(ell((.021, -.176, -.022), (.017, .020, .014))), k=.018)
br = both(chain([(.010, -.142, .040), (.055, -.150, .058), (.108, -.100, .078)], [.017, .018, .010]))
sm = lambda x: -.066+.030*(x/.09)**2     # the grin
def grin(p): return np.maximum(np.maximum(np.abs(p[:, 2]-sm(p[:, 0]))-.0165*np.sqrt(np.clip(1-(p[:, 0]/.088)**2, 0, 1)), np.abs(p[:, 0])-.088), p[:, 1]+.045)*.7
ea = both(sub(chain([(.125, .010, .000), (.175, .030, .022), (.250, .070, .045), (.335, .120, .070), (.385, .150, .060)], [.030, .046, .042, .022, .007], flat=((.35, -.9, .1), .32)), chain([(.150, .000, .008), (.205, .025, .028), (.290, .070, .052)], [.016, .024, .012]), .008))
nick = lambda p: np.linalg.norm(p-V(.300, .10, .098), axis=1)-.018
he = uni(uni(sk, br, k=.022), no, k=.022); he = sub(he, grin, .007); he = uni(he, sub(ea, nick, .004), k=.018); he = uni(he, cone((0, .045, -.17), (0, .03, -.05), .056, .062), k=.03)
def headc(v, N):
    q = v-HC; ax = np.abs(q[:, 0]); C = np.tile(lin(SKIN), (len(q), 1)); mix = lambda C, c, w: C*(1-w[:, None])+lin(c)*w[:, None]
    C = mix(C, '#b4c65f', .45*np.exp(-(((ax-.0)/.07)**2+((q[:, 2]+.10)/.035)**2))); C = mix(C, '#c26a4a', .55*smooth(-.185, -.225, q[:, 1])); C = mix(C, '#c0704f', .55*smooth(.17, .30, ax)*(N[:, 1] < .2))
    C = mix(C, '#4f5f2a', .50*np.exp(-(((ax-.058)/.05)**2+((q[:, 2]-.02)/.032)**2))*(q[:, 1] < -.06)); C = mix(C, '#3a1418', 1.0*(grin(q) < .0035)*(q[:, 1] < -.03))
    C = mix(C, '#5f7a33', .5*(noise(q*45+9) > .42)*(q[:, 2] > .02)); return C
def headw(v):
    q = v-HC; a = np.abs(q[:, 0]); e = smooth(.135, .20, a)*(q[:, 2] > -.06); nk = 1-smooth(.86, .93, v[:, 2]); return {'neck': nk, 'head': (1-nk)*(1-e), 'earL': (1-nk)*e*(q[:, 0] > 0), 'earR': (1-nk)*e*(q[:, 0] <= 0)}
m.add(H(he), HC-V(.41, .25, .19), HC+V(.41, .20, .17), .0068, headc, 'skin', bones=headw, keep=.9, tone=(.40, .18))
EY = (.056, -.116, .024)
def eyec(v, N):
    q = v-HC; c = np.stack([np.sign(q[:, 0])*EY[0], np.full(len(q), EY[1]), np.full(len(q), EY[2])], 1); d = q-c; d /= np.linalg.norm(d, axis=1)[:, None]; look = np.stack([-np.sign(q[:, 0])*.06, np.full(len(q), -1.), np.full(len(q), -.08)], 1); a = np.arccos(np.clip(np.sum(d*look, 1), -1, 1))
    C = np.tile(lin('#ffd23c'), (len(q), 1)); C = C*(1-.45*smooth(.35, 1.1, a)[:, None]); return np.where((((d[:, 0]+np.sign(q[:, 0])*.06)/.13)**2+((d[:, 2]+.08)/.42)**2 < 1)[:, None], lin('#1a0e06'), C)
m.add(H(both(ell(EY, .0285))), HC+V(-.10, -.16, -.02), HC+V(.10, -.07, .065), .0036, eyec, 'gloss', bones='head', keep=.6, ao=False)
m.add(H(both(ell((.050, -.1435, .032), .0045))), HC+V(-.07, -.16, .01), HC+V(.07, -.13, .05), .002, '#ffffff', 'glow', bones='head', ao=False)
te = []
for i, x in enumerate(np.linspace(-.070, .070, 9)):
    y = -.118+.62*x*x*4; z = sm(x); up = i % 2; L = .024 if i in (1, 7) else .015
    te.append(cone((x, y, z+(.013 if not up else -.014)), (x*1.02, y-.006, z+(.013-L if not up else -.014+L)), .0078, .0022))
m.add(H(uni(*te)), HC+V(-.10, -.16, -.11), HC+V(.10, -.05, 0), .0038, BONE, 'gloss', bones='head', keep=.5, tone=(.3, .2))
# hood of ragged cloth on the neck, topknot
m.add(H(uni(chain([(0, .05, .142), (.004, .085, .200), (.0, .15, .225), (-.01, .205, .185)], [.020, .024, .022, .004]))), HC+V(-.06, 0, .11), HC+V(.06, .24, .27), .0075, '#2d2430', bones='head', keep=.5, tone=(.4, .6))
m.add(H(tor((0, .062, .160), .021, .009, R=rot(-.4), h=1.4)), HC+V(-.05, .01, .12), HC+V(.05, .12, .2), .005, CLOTH, bones='head', keep=.5)
scarf = bump(turned([(.795, .125), (.84, .118), (.875, .088), (.895, .070)], (0, -.012, 0), sy=.92, folds=lambda t, z: .06*np.sin(t*7+z*90)), lambda p: p[:, 0]*0)
m.add(scarf, (-.17, -.16, .79), (.17, .13, .90), .0085, lambda v, N: lin(CLOTH)*.95, bones=['chest', 'neck'], keep=.5)
m.add(tor((.385*.86, .150*.80-.075, 1.035+.040), .018, .0045, R=rot(0, 1.2, 0)), (.28, -.02, 1.02), (.38, .10, 1.13), .004, '#e8b04a', 'metal', bones='earL', keep=.5)
# ---- scimitar
u = aR; sd = np.cross(u, V(1, 0, 0)); sd /= np.linalg.norm(sd); th = np.cross(u, sd)
at = lambda t, a=0: gR+u*t+sd*a
P0 = [(.075, 0, .021), (.17, .010, .024), (.28, .012, .029), (.38, -.008, .034), (.47, -.050, .027), (.545, -.108, .004)]
def blade(p):
    q = p-gR; t = q@u; a = q@sd; w = q@th; T = [x[0] for x in P0]; c = np.interp(t, T, [x[1] for x in P0]); h = np.interp(t, T, [x[2] for x in P0]); e = np.abs(a-c)-h
    return np.maximum(np.maximum(e, np.abs(w)-(.0085-.0060*np.clip((a-c)/h, -.2, 1))), np.maximum(.07-t, t-.545))*.72
lo = np.minimum.reduce([at(-.1), at(.55, -.12), at(.55, .05), at(.2, .06)])-.04; hi = np.maximum.reduce([at(-.1), at(.55, -.12), at(.55, .05), at(.2, .06)])+.04
m.add(blade, lo, hi, .0062, lambda v, N: lin(IRON)*(.70+.65*smooth(.004, .026, (v-gR)@sd-np.interp((v-gR)@u, [x[0] for x in P0], [x[1] for x in P0])))[:, None], 'metal', bones='handR', keep=.55, tone=(.35, .5))
m.add(uni(cone(at(-.085), at(.07), .014, .014), ell(tuple(at(-.095)), .021)), lo, hi, .007, '#4d2f20', bones='handR', keep=.4)
m.add(uni(cone(at(.066, -.052), at(.066, .052), .012, .012), k=.004), lo, hi, .0065, '#d8a24a', 'metal', bones='handR', keep=.5)
# ---- round shield on the left arm, facing out
sc = gL-fL*.045+V(.055, -.030, .02); sn = V(.72, -.69, .10); sn /= np.linalg.norm(sn); Rs = np.array(Vector((0, 0, 1)).rotation_difference(Vector(sn)).to_matrix())
def local(p): return (p-sc)@Rs
def disc(p): q = local(p); r = np.hypot(q[:, 0], q[:, 1]); return np.maximum(np.abs(q[:, 2]-.020+.9*r*r)-.0115+.0035*(np.abs(np.sin(q[:, 0]*52)) < .10), r-.168)
def discc(v, N):
    q = local(v); x, y = q[:, 0], q[:, 1]; r = np.hypot(x, y); C = lin(WOOD)*(.72+.35*np.abs(noise(np.stack([np.floor(x*16.5)*3.3, y*9, x*70], 1)))+.2*(np.floor(x*16.5) % 2))[:, None]
    w = np.maximum(1-smooth(.009, .015, np.abs(r-.112)), (1-smooth(.010, .016, np.abs(x-y)))*(r < .112))[:, None]*.9; return C*(1-w)+lin(CLOTH)*w
m.add(disc, sc-.19, sc+.19, .0085, discc, bones='foreL', keep=.55, tone=(.5, .35))
m.add(lambda p: np.minimum.reduce([tor((0, 0, -.002), .167, .0125, h=1.3)(local(p)), ell((0, 0, .022), (.046, .046, .036))(local(p)), *[ell((.166*math.cos(a), .166*math.sin(a), .010), .011)(local(p)) for a in np.arange(8)*.785]]), sc-.20, sc+.20, .0078, IRON, 'metal', bones='foreL', keep=.45)

SC = .76
if __name__ == '__main__':
    fresh(); m.build(SC); m.mark('blade', 'handR', gR+u*.45); W = tuple(u); wp = lambda x, y, z: ('dir', W, (x, y, z))
    I = dict(spine=(10, 0, 0), chest=(8, 0, 8), head=(-14, 0, -8), armR=('aim', -.62, -.05, -.75), foreR=('aim', -.30, -.92, -.05), handR=wp(.10, -.45, .90), armL=('aim', .70, -.20, -.68), foreL=('aim', -.05, -.98, .10), thighL=(-8, 0, 4), thighR=(6, 0, -4), earL=(0, 0, 0))
    P = lambda **k: {**I, **k}
    m.clip('idle', [(0, I), (.6, P(chest=(10, 0, 4), head=(-15, 3, -2), move=(0, 0, -.014), earL=(0, -8, 0), earR=(0, 4, 0))), (1.2, P(chest=(9, 0, 10), head=(-14, -2, -14), handR=wp(.2, -.55, .82))), (1.8, I)])
    def step(a, b): return P(move=(0, 0, .035 if a == 0 else -.02), hips=(6, 0, b*8), chest=(14, 0, -b*14), head=(-22, 0, b*6), thighL=(-a*40-6, 0, 4), shinL=(max(0, a)*6+max(0, -a)*34, 0, 0), thighR=(a*40-6, 0, -4), shinR=(max(0, -a)*6+max(0, a)*34, 0, 0), earL=(0, 10*abs(a), 0), earR=(0, -10*abs(a), 0), armR=('aim', -.55, .10+a*.45, -.75), foreR=('aim', -.25, -.90, .15), handR=wp(-.05, -.25, .95))
    m.clip('walk', [(0, step(1, 1)), (.14, step(0, 0)), (.28, step(-1, -1)), (.42, step(0, 0)), (.56, step(1, 1))])
    up_ = P(hips=(-6, 0, -14), spine=(-8, 0, -10), chest=(-12, 0, -18), head=(6, 0, 32), armR=('aim', -.60, .30, .72), foreR=('aim', -.25, .30, .92), handR=wp(-.1, .75, .65), armL=('aim', .55, -.60, -.45), move=(0, .03, .05), thighL=(-30, 0, 4), shinL=(28, 0, 0))
    dn = P(hips=(10, 0, 14), spine=(18, 0, 10), chest=(18, 0, 22), head=(-30, 0, -36), armR=('aim', -.02, -.92, -.42), foreR=('aim', .35, -.80, -.50), handR=wp(.45, -.75, -.50), armL=('aim', .85, .25, -.40), foreL=('aim', .65, -.60, .2), move=(0, -.14, -.05), thighL=(-38, 0, 4), shinL=(20, 0, 0), thighR=(24, 0, -4), shinR=(18, 0, 0), earL=(0, -18, 0), earR=(0, 18, 0))
    m.clip('strike', [(0, I), (.30, up_), (.40, up_), (.54, dn), (.78, dn), (1.15, I)])
    m.clip('hurt', [(0, I), (.12, P(hips=(-14, 0, 0), spine=(-10, 0, 0), chest=(-20, 0, 18), head=(-22, 0, 20), armR=('aim', -.85, .1, -.1), foreR=('aim', -.7, -.5, .5), move=(0, .10, -.02), earL=(0, -26, 0), earR=(0, 26, 0))), (.6, I)])
    dw = dict(I, hips=(-88, 0, 0), spine=(-4, 0, 0), chest=(-4, 0, 6), head=(-14, 0, 34), armR=('aim', -.92, .25, -.14), foreR=('aim', -.85, .50, -.08), handR=wp(-.75, .60, .06), armL=('aim', .85, -.35, .10), foreL=('aim', .92, .30, -.02), thighL=(-10, 0, 12), shinL=(28, 0, 0), thighR=(4, 0, -14), shinR=(8, 0, 0), move=(0, .22, -.36))
    m.clip('fall', [(0, I), (.22, P(hips=(-24, 0, 0), chest=(-20, 0, 0), head=(-20, 0, 0), armR=('aim', -.8, -.2, .6), foreR=('aim', -.5, -.2, .8), armL=('aim', .8, -.2, .6), foreL=('aim', .5, -.2, .8), move=(0, .10, .04))), (.50, {**dw, 'hips': (-70, 0, 0), 'move': (0, .20, -.20)}), (.66, dw), (.76, {**dw, 'move': (0, .22, -.335)}), (.88, dw)])
    export(sys.argv[1])
    if len(sys.argv) > 2:
        if len(sys.argv) > 3: poses(m, sys.argv[2], sys.argv[3].split(','), ((-2.2, -3.8, 1.7), (0, 0, .42), 70))
        else: pose(m, 'idle:0'); look(sys.argv[2], [((-1.5, -3.6, 1.2), (0, -.05, .46), 92), ((.25, -1.5, .92), (0, -.07, .74), 92), ((2.0, 3.0, 1.3), (0, 0, .46), 84)], res=(620, 700))
