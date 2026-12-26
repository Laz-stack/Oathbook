"""Sculpting toolkit: smooth shapes from distance functions, meshed, painted and rigged in Blender.
Units while sculpting: metres, z up, figures face -Y. Everything is scaled when it is exported."""
import math
import numpy as np
import bpy
from mathutils import Matrix, Quaternion, Vector
from skimage.measure import marching_cubes

LIGHT = .55  # share of triangles kept; the normals stay exact, so it still looks smooth
V = lambda *a: np.array(a, float)
def lin(h):
    h = h.lstrip('#'); c = np.array([int(h[i:i+2], 16)/255 for i in (0, 2, 4)])
    return np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
def smooth(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def rot(rx=0, ry=0, rz=0): return np.array(Matrix.Rotation(rz, 3, 'Z') @ Matrix.Rotation(ry, 3, 'Y') @ Matrix.Rotation(rx, 3, 'X'))

# ---- distance functions: each takes points (n,3) and gives distances (n,)
def ell(c, r, R=None):
    c = V(*c); r = V(*r) if hasattr(r, '__len__') else V(r, r, r)
    def f(p):
        q = p-c
        if R is not None: q = q@R
        k0 = np.linalg.norm(q/r, axis=1); k1 = np.linalg.norm(q/(r*r), axis=1)
        return np.where(k1 < 1e-9, -r.min(), k0*(k0-1)/np.maximum(k1, 1e-9))
    return f
def cone(a, b, ra, rb, flat=None):
    """Rounded cone from a to b. flat=(axis, amount) squashes it along an axis."""
    a = V(*a); b = V(*b); ab = b-a; L2 = ab@ab
    if flat: n = V(*flat[0]); n = n/np.linalg.norm(n); g = 1/flat[1]-1
    def f(p):
        q = p-a
        t = np.clip(q@ab/L2, 0, 1); d = q-t[:, None]*ab
        if flat: d = d+(d@n)[:, None]*n*g
        return np.linalg.norm(d, axis=1)-(ra+(rb-ra)*t)
    return f
def chain(pts, rad, k=.01, flat=None, steps=5):
    """Smooth tube through points."""
    P = np.array(pts, float); r = np.array(rad if hasattr(rad, '__len__') else [rad]*len(P), float); n = len(P)
    Q = []; rr = []
    for i in range(n-1):
        p0, p1, p2, p3 = P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, n-1)]
        for s in range(steps):
            t = s/steps; Q.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3)); rr.append(r[i]+(r[i+1]-r[i])*t)
    Q.append(P[-1]); rr.append(r[-1]); fs = [cone(Q[i], Q[i+1], rr[i], rr[i+1], flat) for i in range(len(Q)-1) if np.linalg.norm(Q[i+1]-Q[i]) > 1e-6]
    Q = np.array(Q); R_ = max(rr); lo, hi = Q.min(0)-R_, Q.max(0)+R_
    def near(p):
        d = fs[0](p)
        for g in fs[1:]: d = np.minimum(d, g(p))
        return d
    def f(p):
        o = np.linalg.norm(np.maximum(np.maximum(lo-p, p-hi), 0), axis=1); m = o < .05
        if m.all(): return near(p)
        d = o+.01
        if m.any(): d[m] = near(p[m])
        return d
    return f
def ribbon(pts, wid, thick, face, steps=5):
    """Flat strand (hair, straps): wid = half widths, thick = share of the width, face = direction its flat side looks at, per point."""
    P = np.array(pts, float); n = len(P); w = np.array(wid, float); F = np.array(face, float); Q = []; rr = []; ff = []
    for i in range(n-1):
        p0, p1, p2, p3 = P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, n-1)]
        for s in range(steps): t = s/steps; Q.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3)); rr.append(w[i]+(w[i+1]-w[i])*t); ff.append(F[i]+(F[i+1]-F[i])*t)
    Q.append(P[-1]); rr.append(w[-1]); Q = np.array(Q); lo, hi = Q.min(0)-max(rr), Q.max(0)+max(rr); fs = [cone(Q[i], Q[i+1], rr[i], rr[i+1], (tuple(ff[i]), thick)) for i in range(len(Q)-1)]
    def f(p):
        o = np.linalg.norm(np.maximum(np.maximum(lo-p, p-hi), 0), axis=1); m = o < .04; d = o+.01
        if m.any():
            q = p[m]; e = fs[0](q)
            for g in fs[1:]: e = np.minimum(e, g(q))
            d[m] = e
        return d
    return f
def box(c, h, r=.01, R=None):
    c = V(*c); h = V(*h)-r
    def f(p):
        q = p-c
        if R is not None: q = q@R
        q = np.abs(q)-h
        return np.linalg.norm(np.maximum(q, 0), axis=1)+np.minimum(q.max(axis=1), 0)-r
    return f
def tor(c, R0, r, sy=1, R=None, h=1):
    c = V(*c)
    def f(p):
        q = p-c
        if R is not None: q = q@R
        x = np.sqrt(q[:, 0]**2+(q[:, 1]/sy)**2)-R0
        return np.sqrt(x*x+(q[:, 2]/h)**2)-r
    return f
def turned(prof, c=(0, 0, 0), sy=1, folds=None, top=None, k=.8, R=None):
    """Turned shape: prof = [(z, radius)...]; folds(theta, z) multiplies the radius."""
    Z = np.array([a for a, _ in prof], float); Rr = np.array([b for _, b in prof], float); c = V(*c)
    def f(p):
        q = p-c
        if R is not None: q = q@R
        x = q[:, 0]; y = q[:, 1]/sy; z = q[:, 2]; rho = np.sqrt(x*x+y*y); th = np.arctan2(x, -y)
        i = np.clip(np.searchsorted(Z, z)-1, 0, len(Z)-2); t = np.clip((z-Z[i])/(Z[i+1]-Z[i]), 0, 1); t = t*t*(3-2*t)*.5+t*.5
        r = Rr[i]+(Rr[i+1]-Rr[i])*t
        if folds: r = r*(1+folds(th, z))
        d = (rho-r)*k
        return np.maximum(d, np.maximum(Z[0]-z, z-Z[-1]))
    return f
# ---- combining
def uni(*fs, k=0):
    def f(p):
        d = fs[0](p)
        for g in fs[1:]:
            e = g(p)
            if k: h = np.maximum(k-np.abs(d-e), 0)/k; d = np.minimum(d, e)-h*h*k*.25
            else: d = np.minimum(d, e)
        return d
    return f
def sub(a, b, k=0):
    def f(p):
        d = a(p); e = -b(p)
        if k: h = np.maximum(k-np.abs(d-e), 0)/k; return np.maximum(d, e)+h*h*k*.25
        return np.maximum(d, e)
    return f
def inter(a, b): return lambda p: np.maximum(a(p), b(p))
def shell(a, t): return lambda p: np.abs(a(p))-t
def bump(a, g): return lambda p: a(p)-g(p)
def mirror(f): return lambda p: f(p*V(-1, 1, 1))
def both(f): return lambda p: f(np.abs(p*V(1, 0, 0))+p*V(0, 1, 1))
_P = np.random.RandomState(3).permutation(256); _P = np.concatenate([_P, _P, _P]); _G = np.random.RandomState(5).randn(256, 3); _G /= np.linalg.norm(_G, axis=1)[:, None]
def noise(p):
    i = np.floor(p).astype(int); f = p-i; u = f*f*f*(f*(f*6-15)+10); i &= 255; o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                g = _G[_P[_P[_P[i[:, 0]+a]+i[:, 1]+b]+i[:, 2]+c]]
                w = (u[:, 0] if a else 1-u[:, 0])*(u[:, 1] if b else 1-u[:, 1])*(u[:, 2] if c else 1-u[:, 2])
                o = o+w*np.sum(g*(f-V(a, b, c)), axis=1)
    return o*1.6

def euler(r): return (Matrix.Rotation(math.radians(r[2]), 3, 'Z') @ Matrix.Rotation(math.radians(r[1]), 3, 'Y') @ Matrix.Rotation(math.radians(r[0]), 3, 'X')).to_quaternion()

class Model:
    """A list of parts. Each part: a shape, a paint (colour or function), a material and the bones that move it."""
    def __init__(s, name): s.name = name; s.parts = []; s.bones = []
    def add(s, f, lo, hi, step, col, mat='paint', bones=None, keep=1, ao=True, tone=(.42, .30)): s.parts.append(dict(f=f, lo=V(*lo), hi=V(*hi), step=step, col=col, mat=mat, bones=bones, keep=keep, ao=ao, tone=tone))
    def raw(s, v, f, N, C, mat='leaf', bones=None): s.parts.append(dict(raw=(np.array(v, float), f, np.array(N, float), np.array(C, float)), mat=mat, bones=bones, ao=False))
    def tube(s, pts, rad, col, mat='paint', bones=None, sides=8, face=None, thick=1, steps=3, streak=0, dark=None):
        """Perfectly smooth tube or flat strand along points. face = direction the flat side looks at, per point; dark(points) = shade 0..1."""
        P = np.array(pts, float); n = len(P); r = np.array(rad if hasattr(rad, '__len__') else [rad]*n, float); F = None if face is None else np.array(face, float); C = []; R = []; G = []
        for i in range(n-1):
            p0, p1, p2, p3 = P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, n-1)]
            for k in range(steps): t = k/steps; C.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3)); R.append(r[i]+(r[i+1]-r[i])*(t*t*(3-2*t))); G.append(None if F is None else F[i]+(F[i+1]-F[i])*t)
        C.append(P[-1]); R.append(r[-1]); G.append(None if F is None else F[-1]); C = np.array(C); m = len(C); T = np.gradient(C, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1), 1e-9)[:, None]; up = V(0, 0, 1) if abs(T[0][2]) < .9 else V(1, 0, 0)
        v = []; N = []; K = []; base = lin(col) if isinstance(col, str) else V(*col); rn = np.random.RandomState(len(s.parts)*7+3); st = 1+streak*(rn.rand(sides)-.5)*2; sh = np.ones(m) if dark is None else dark(C)
        for i in range(m):
            f = G[i] if F is not None else up; b = np.cross(T[i], f); b /= max(np.linalg.norm(b), 1e-9); f = np.cross(b, T[i]); up = f
            for j in range(sides): a = 2*math.pi*j/sides; c_, s_ = math.cos(a), math.sin(a); v.append(C[i]+b*R[i]*c_+f*R[i]*thick*s_); q = b*c_*thick+f*s_; q /= np.linalg.norm(q); N.append(q); K.append(base*st[j]*sh[i]*(.84+.22*(q[2]*.5+.5)))
        fc = [(i*sides+j, i*sides+(j+1) % sides, (i+1)*sides+(j+1) % sides, (i+1)*sides+j) for i in range(m-1) for j in range(sides)]
        fc = [tuple(reversed(q)) for q in fc]; k = len(v)
        for e, i, o in ((0, 0, -1), (m-1, (m-1)*sides, 1)): v.append(C[e]); N.append(T[e]*o); K.append(base*sh[e]); fc += [(len(v)-1, i+(j+1) % sides, i+j) if o > 0 else (len(v)-1, i+j, i+(j+1) % sides) for j in range(sides)]
        s.raw(v, fc, N, K, mat, bones)
    def bone(s, name, a, b, parent=None): s.bones.append((name, V(*a), V(*b), parent))
    def all(s, p, skip=None):
        d = np.full(len(p), 9.)
        for q in s.parts:
            if not q['ao']: continue
            m = np.all((p > q['lo']-.25) & (p < q['hi']+.25), axis=1)
            if m.any(): d[m] = np.minimum(d[m], q['f'](p[m]))
        return d
    def mesh_part(s, q):
        # a coarse look first; only the space near the surface is measured finely
        h = q['step']; K = 4; m = np.maximum(np.ceil((q['hi']-q['lo'])/(h*K)).astype(int), 1); n = m*K+1; ax = [q['lo'][i]+np.arange(n[i])*h for i in range(3)]
        ev = lambda P: np.concatenate([q['f'](P[i:i+300000]) for i in range(0, len(P), 300000)]) if len(P) else np.zeros(0)
        c = ev(np.stack(np.meshgrid(*[a[::K] for a in ax], indexing='ij'), -1).reshape(-1, 3)).reshape(m+1); near = np.abs(c) < h*K*2.6
        cell = np.zeros(m, bool); lowc = np.full(m, 9.)
        for a in (0, 1):
            for b in (0, 1):
                for e in (0, 1): sl = (slice(a, m[0]+a), slice(b, m[1]+b), slice(e, m[2]+e)); cell |= near[sl]; g = c[sl]; lowc = np.where(np.abs(g) < np.abs(lowc), g, lowc)
        up = lambda A: np.pad(A.repeat(K, 0).repeat(K, 1).repeat(K, 2), ((0, 1),)*3, mode='edge'); d = up(np.sign(lowc)*np.maximum(np.abs(lowc), h*2)); mk = up(cell).copy()
        for a in range(3): sh = np.roll(mk, 1, a); sh[tuple(slice(0, 1) if i == a else slice(None) for i in range(3))] = False; mk |= sh
        ix = np.nonzero(mk); d[ix] = ev(np.stack([ax[i][ix[i]] for i in range(3)], -1))
        d = np.pad(d, 1, constant_values=q['step']*2)
        v, fc, _, _ = marching_cubes(d.astype(np.float32), 0); v = (v-1)*q['step']+q['lo']
        me = bpy.data.meshes.new('p'); me.from_pydata(v.tolist(), [], fc.tolist()); ob = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(ob)
        if q['keep']*LIGHT < 1:
            m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = q['keep']*LIGHT; dg = bpy.context.evaluated_depsgraph_get(); m2 = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); ob.modifiers.clear(); ob.data = m2; me = m2
        me.validate(); return ob
    def raw_part(s, q, mats):
        v, f, N, C = q['raw']; me = bpy.data.meshes.new('p'); me.from_pydata(v.tolist(), [], f); ob = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(ob); ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        ca.data.foreach_set('color', np.concatenate([np.clip(C, 0, 1), np.ones((len(v), 1))], 1).ravel().astype(np.float32)); me.shade_smooth(); me.normals_split_custom_set_from_vertices((N/np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]).tolist()); me.materials.append(mats[q['mat']])
        if q['bones']: s.weigh(ob, q['bones'], v)
        return ob
    def paint(s, ob, q, mats):
        me = ob.data; n = len(me.vertices); v = np.empty(n*3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); e = q['step']*.6; f = q['f']
        N = np.stack([f(v+V(*(e*(i == a) for i in range(3))))-f(v-V(*(e*(i == a) for i in range(3)))) for a in range(3)], -1); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
        c = q['col']; C = c(v, N) if callable(c) else np.tile(lin(c), (n, 1))
        if q['ao']:
            occ = 0
            for h, w in ((.012, .9), (.03, .8), (.07, .6), (.15, .45)): occ = occ+w*np.clip((h-s.all(v+N*h))/h, 0, 1)
            occ = np.clip(occ/2.1, 0, 1); a, b = q['tone']
            hh = max(q['step']*2.2, .008); cur = np.clip(sum(f(v+V(*(g*hh*(i == ax) for i in range(3)))) for ax in range(3) for g in (1, -1))/hh/6*2.2, -1, 1)
            up = N[:, 2]*.5+.5
            C = C*(1-a*1.55*occ[:, None])*(.80+.26*up[:, None]); hi = np.clip(cur, 0, 1)[:, None]*b; C = C+(np.minimum(C*1.9+.05, 1)-C)*hi; C = C*(1-.35*np.clip(-cur, 0, 1)[:, None])
        C = np.clip(C, 0, 1); ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.concatenate([C, np.ones((n, 1))], 1).ravel().astype(np.float32))
        me.shade_smooth(); me.normals_split_custom_set_from_vertices(N.tolist()); me.materials.append(mats[q['mat']])
        if q['bones']: s.weigh(ob, q['bones'], v)
    def weigh(s, ob, b, v):
        if isinstance(b, str): W = {b: np.ones(len(v))}
        elif callable(b): W = b(v)
        else:
            D = []
            for name in b:
                _, a, e, _ = next(x for x in s.bones if x[0] == name); ab = e-a; t = np.clip((v-a)@ab/(ab@ab), 0, 1); D.append(np.linalg.norm(v-a-t[:, None]*ab, axis=1))
            D = np.array(D); w = 1/np.maximum(D, .004)**5; w /= w.sum(0); W = dict(zip(b, w))
        tot = sum(W.values())
        for k, w in W.items():
            g = ob.vertex_groups.new(name=k); w = w/np.maximum(tot, 1e-9)
            q = np.round(w*50).astype(int)
            for z in np.unique(q):
                if z > 0: g.add(np.nonzero(q == z)[0].tolist(), z/50, 'REPLACE')
    def build(s, scale):
        M = materials(); obs = []
        for q in s.parts:
            if 'raw' in q: obs.append(s.raw_part(q, M)); continue
            o = s.mesh_part(q); s.paint(o, q, M); obs.append(o)
        bpy.ops.object.select_all(action='DESELECT')
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]
        if len(obs) > 1: bpy.ops.object.join()
        ob = bpy.context.active_object; ob.name = s.name; ob.data.transform(Matrix.Scale(scale, 4)); s.ob = ob; s.scale = scale; s.arm = None
        if s.bones:
            ad = bpy.data.armatures.new(s.name+'_rig'); ar = bpy.data.objects.new(s.name+'_rig', ad); bpy.context.collection.objects.link(ar); bpy.context.view_layer.objects.active = ar; bpy.ops.object.mode_set(mode='EDIT')
            for n, a, b, par in s.bones:
                e = ad.edit_bones.new(n); e.head = Vector(a*scale); e.tail = Vector(b*scale)
                if par: e.parent = ad.edit_bones[par]
            bpy.ops.object.mode_set(mode='OBJECT'); ob.parent = ar; m = ob.modifiers.new('a', 'ARMATURE'); m.object = ar; s.arm = ar
        ob.data.calc_loop_triangles(); print('MODEL', s.name, 'triangles', len(ob.data.loop_triangles)); return ob
    def mark(s, name, bone, at):
        """A named point that follows a bone, so the app knows where the staff tip or the hand is."""
        e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e); e.parent = s.arm; e.parent_type = 'BONE'; e.parent_bone = bone; bpy.context.view_layer.update(); e.matrix_world = Matrix.Translation(Vector(at)*s.scale)
    LAG = dict(chest=.02, neck=.03, head=.05, armL=.03, armR=.02, foreL=.055, foreR=.035, handL=.085, handR=.05)   # seconds
    def clip(s, name, keys, loop=False, feet=None, lag=1, legs='ik'):
        """keys = [(seconds, {bone: (rx, ry, rz) degrees in figure axes, 'move': (x,y,z), 'footL': (dx, dy, dz, toe degrees)})]
        Between the keys everything follows smooth curves. Feet stay planted unless a key moves them; feet(t) can give their path."""
        ar = s.arm; act = bpy.data.actions.new(name); ar.animation_data_create(); ar.animation_data.action = act; FPS = 30; info = {n: (x, y, p) for n, x, y, p in s.bones if n not in s.soft}
        for pb in ar.pose.bones: pb.rotation_mode = 'QUATERNION'
        def quat(v, T):  # local turn of a bone; T = total turn of its parent
            if v[0] == 'abs': return T.inverted() @ euler(v[1:])
            if v[0] == 'dir': return T.inverted() @ Vector(v[1]).rotation_difference(Vector(v[2]))
            return euler(v)
        K = {b: [] for b in info}; mv = []; ft = {'L': [], 'R': []}; fk = []; T_ = np.array([t for t, _ in keys], float); dur = T_[-1]
        for t, k in keys:
            tot = {None: Quaternion()}
            for b, (x, y, par) in info.items():
                v = k.get(b, (0, 0, 0))
                if v[0] == 'aim': v = ('dir', tuple(y-x), tuple(v[1:4]))
                Q = quat(v, tot[par]); tot[b] = tot[par] @ Q
                if K[b] and K[b][-1].dot(Q) < 0: Q.negate()
                K[b].append(Q.copy())
            mv.append(k.get('move', (0, 0, 0))); fk.append(k.get('legs', 0.)); [ft[S].append(k.get('foot'+S, (0, 0, 0, 0))) for S in 'LR']
        curve = lambda A: _curve(T_, np.array([list(a) if hasattr(a, '__len__') else [a] for a in A], float), loop)
        cu = {b: curve(K[b]) for b in info}; cm = curve(mv); cf = {S: curve(ft[S]) for S in 'LR'}; ck = curve(fk); last = {}; pos = {b: Vector(x) for b, (x, _, _) in info.items()}; n = int(round(dur*FPS))
        for fr in range(n+1):
            t = min(fr/FPS, dur) if fr < n else dur; tot = {None: Quaternion()}; where = {}; m_ = Vector(cm(t)); loc = {}
            for b, (x, y, par) in info.items():
                l = s.LAG.get(b, 0)*lag; tt = (t-l) % dur if loop else max(0, t-l*min(1, (dur-t)/max(l*3, 1e-6), t/max(l*2, 1e-6))); q = Quaternion(cu[b](tt)); q.normalize()
                where[b] = (where[par]+tot[par] @ (pos[b]-pos[par])) if par else pos[b]+m_
                if b[:5] == 'thigh' and legs == 'ik':
                    S = b[5:]; f4 = feet(t, S) if feet else cf[S](t); w = 1-float(ck(t)[0])
                    if w > .001: s.leg(S, info, pos, where[b], tot[par], f4, w, loc, q, cu, tt)
                if b in loc: q = loc[b]
                tot[b] = tot[par] @ q; pb = ar.pose.bones[b]; A = pb.bone.matrix_local.to_quaternion(); g = A.inverted() @ q @ A
                if b in last and last[b].dot(g) < 0: g.negate()
                last[b] = g; pb.rotation_quaternion = g; pb.keyframe_insert('rotation_quaternion', frame=fr)
            pb = ar.pose.bones['hips']; pb.location = pb.bone.matrix_local.to_3x3().inverted() @ (m_*s.scale); pb.keyframe_insert('location', frame=fr)
        tr = ar.animation_data.nla_tracks.new(); tr.name = name; st = tr.strips.new(name, 0, act); tr.mute = True; ar.animation_data.action = None
        for pb in ar.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    soft = ()   # bones that the app moves itself: cloth, hair, ears
    def leg(s, S, info, pos, hip, T, f4, w, loc, q0, cu, tt):
        """Bends hip and knee so that the foot is exactly where it should be."""
        th, sh, fo = 'thigh'+S, 'shin'+S, 'foot'+S; kn, an = pos[sh], pos[fo]; a = (kn-pos[th]).length; b = (an-kn).length; aim = an+Vector(f4[:3]); d = aim-hip; L = min(d.length, (a+b)*.999); d.normalize()
        side = 1 if S == 'L' else -1; pole = T @ Vector((side*.22, -1, 0)); pole = (pole-d*pole.dot(d)).normalized(); c = max(-1, min(1, (a*a+L*L-b*b)/(2*a*L))); knee = hip+d*a*c+pole*a*math.sqrt(1-c*c)
        q1 = T.inverted() @ (kn-pos[th]).rotation_difference(knee-hip); k1 = Quaternion(cu[th](tt)).normalized(); loc[th] = k1.slerp(q1, w); T1 = T @ loc[th]; q2 = T1.inverted() @ (an-kn).rotation_difference(hip+d*L-knee); loc[sh] = Quaternion(cu[sh](tt)).normalized().slerp(q2, w)
        T2 = T1 @ loc[sh]; loc[fo] = Quaternion(cu[fo](tt)).normalized().slerp(T2.inverted() @ euler((f4[3], 0, 0)), w)

def _curve(T, Y, loop):
    """Smooth curve through the keys that never swings past them (monotone cubic)."""
    n = len(T); h = np.diff(T)[:, None]; dl = np.diff(Y, axis=0)/h; M = np.zeros_like(Y)
    def mid(a, b, ha, hb): w1, w2 = 2*hb+ha, hb+2*ha; return np.where(a*b > 0, (w1+w2)/(w1/np.where(a == 0, 1, a)+w2/np.where(b == 0, 1, b)+1e-30), 0)
    for i in range(1, n-1): M[i] = mid(dl[i-1], dl[i], h[i-1], h[i])
    if loop: M[0] = M[-1] = mid(dl[-1], dl[0], h[-1], h[0])
    def f(t):
        i = int(np.clip(np.searchsorted(T, t, 'right')-1, 0, n-2)); g = T[i+1]-T[i]; u = (t-T[i])/g; return (2*u**3-3*u*u+1)*Y[i]+(u**3-2*u*u+u)*g*M[i]+(3*u*u-2*u**3)*Y[i+1]+(u**3-u*u)*g*M[i+1]
    return f
def stride(L, lift, share=.6, roll=24):
    """Foot path of a walk: L = length on the ground, share = part of the time the foot stands. Returns path(phase) = (dy, dz, toe degrees)."""
    def f(p):
        p %= 1
        if p < share: u = p/share; return (-L/2+L*u, .030*max(0, (u-.62)/.38)**1.6, -roll*.55*max(0, 1-u/.16)+roll*1.25*max(0, (u-.62)/.38)**1.4)
        u = (p-share)/(1-share); e = u*u*(3-2*u); return (L/2-L*e, .030*(1-u)+lift*math.sin(math.pi*u**.85)**1.2, roll*1.25*(1-u)**1.5-roll*.55*u**3)
    return f

def steps(base, L=(), R=()):
    """Feet that stand still and take real steps. base = {'L': (dx, dy)}, L/R = [(start, end, dx, dy, lift)]."""
    def f(t, S):
        x, y = base.get(S, (0, 0)); z = p = 0
        for a, b, nx, ny, up in (L if S == 'L' else R):
            if t >= b: x, y = nx, ny
            elif t > a: u = (t-a)/(b-a); e = u*u*(3-2*u); x, y = x+(nx-x)*e, y+(ny-y)*e; z = up*math.sin(math.pi*u); p = 26*math.sin(math.pi*u)*(1-u)-14*u*math.sin(math.pi*u); break
        return (x, y, z, p)
    return f
class Cloth:
    """Columns of bones for hanging cloth or hair. The app swings them; here they only get their places and their share of the surface.
    at(angle, z) gives a point of the cloth. angles are measured from the front."""
    def __init__(s, m, name, parent, angles, zs, at, top=None):
        s.n = name; s.a = np.array(angles, float); s.z = np.array(zs, float); s.par = parent; s.top = top; soft = []
        for c, a in enumerate(angles):
            for r in range(len(zs)-1): b = f'{name}{c}_{r}'; m.bone(b, at(a, zs[r]), at(a, zs[r+1]), parent if r == 0 else f'{name}{c}_{r-1}'); soft.append(b)
        m.soft = tuple(m.soft)+tuple(soft)
    def share(s, th, z, w=1., loop=False):
        """Weights for points at angle th and height z; w = how much of the point belongs to the cloth."""
        a, Z = s.a, s.z; C = np.zeros((len(a), len(th))); n = len(a)
        if loop:
            g = 2*math.pi/n; u = ((th-a[0])/g) % n; i = u.astype(int) % n; f = smooth(0, 1, u-np.floor(u)); np.add.at(C, (i, np.arange(len(th))), 1-f); np.add.at(C, ((i+1) % n, np.arange(len(th))), f)
        else:
            i = np.clip(np.searchsorted(a, th)-1, 0, n-2); f = smooth(0, 1, np.clip((th-a[i])/(a[i+1]-a[i]), 0, 1)); np.add.at(C, (i, np.arange(len(th))), 1-f); np.add.at(C, (i+1, np.arange(len(th))), f)
        R = []; m = len(Z)-1
        for r in range(m): hi = smooth(Z[r]+.05, Z[r]-.05, z) if r else np.ones(len(z)); lo = smooth(Z[r+1]+.05, Z[r+1]-.05, z) if r < m-1 else 0; R.append(np.clip(hi-lo, 0, 1))
        return {f'{s.n}{c}_{r}': C[c]*R[r]*w for c in range(n) for r in range(m)}

def materials():
    out = {}
    for n, rough, metal, em in (('paint', .72, 0, 0), ('skin', .55, 0, 0), ('metal', .34, .75, 0), ('gloss', .18, 0, 0), ('glow', .3, 0, 1.0), ('cloth', .82, 0, 0), ('leather', .56, 0, 0), ('hair', .48, 0, 0), ('wood', .74, 0, 0), ('stone', .86, 0, 0), ('bark', .88, 0, 0), ('leaf', .62, 0, 0)):
        m = bpy.data.materials.get(n) or bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
        if not any(x.type == 'VERTEX_COLOR' for x in nt.nodes):
            c = nt.nodes.new('ShaderNodeVertexColor'); c.layer_name = 'Col'; nt.links.new(c.outputs[0], b.inputs['Base Color'])
            if em: b.inputs['Emission Color'].default_value = (.25, .75, 1, 1); b.inputs['Emission Strength'].default_value = em
        b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; out[n] = m
    return out
def fresh(): bpy.ops.wm.read_factory_settings(use_empty=True)
def export(path):
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_yup=True, export_apply=False, export_vertex_color='MATERIAL', export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True, export_optimize_animation_size=True, export_skins=True, export_tangents=False)
def look(path, cams, res=(700, 900), samples=24, night=False):
    """Test picture. cams = [(eye, target, lens)...], saved next to each other as path_0.png, path_1.png."""
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .68, .85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    for r, e, c in (((.8, .3, -.6), 3.2, (1, .92, .8)), ((1.1, 0, 2.4), 1.2, (.7, .75, 1))):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = c; l.angle = .1; o = bpy.data.objects.new('s', l); o.rotation_euler = r; s.collection.objects.link(o)
    s.render.engine = 'CYCLES'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 3; s.render.resolution_x, s.render.resolution_y = res; s.view_settings.view_transform = 'Standard'; s.view_settings.exposure = -.15
    for i, (e, t, L) in enumerate(cams):
        c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); o.location = e; c.lens = L; o.rotation_euler = (Vector(t)-Vector(e)).to_track_quat('-Z', 'Y').to_euler(); s.camera = o; s.render.filepath = f'{path}_{i}.png'; bpy.ops.render.render(write_still=True)

def grip(gr, ax, fd, wr, s, k=1.0):
    """Closed hand around a handle. gr = middle of the handle, ax = its direction, fd = direction of the forearm."""
    pr = np.cross(ax, fd); f4 = []
    for i in range(4):
        c = gr+ax*k*(.026-.0175*i); f4.append(chain([c-fd*k*.018-pr*s*k*.024, c+fd*k*.016-pr*s*k*.026, c+fd*k*.030, c+fd*k*.014+pr*s*k*.024, c-fd*k*.008+pr*s*k*.020], [k*.0098, k*.0102, k*.0100, k*.0094, k*.0082], steps=3))
    h = uni(ell(tuple(gr-fd*k*.028-pr*s*k*.012), (k*.030, k*.030, k*.026)), cone(wr-fd*k*.02, gr-fd*k*.03, k*.025, k*.025), k=k*.014); h = uni(h, uni(*f4), k=k*.004)
    return uni(h, chain([gr-fd*k*.028+ax*k*.018+pr*s*k*.010, gr-fd*k*.004+ax*k*.040+pr*s*k*.020, gr+fd*k*.012+ax*k*.036+pr*s*k*.010], [k*.011, k*.0105, k*.008]), k=k*.008)

def pose(m, which):
    """Shows one moment of a movement, e.g. 'throw:20'."""
    n, fr = which.split(':')
    for t in m.arm.animation_data.nla_tracks: t.is_solo = False; t.mute = t.name != n
    bpy.context.scene.frame_set(int(fr))
def poses(m, path, which, cam, res=(420, 460)):
    look(path, [cam], res, 10)
    for i, w in enumerate(which): pose(m, w); bpy.context.scene.render.filepath = f'{path}_{i}.png'; bpy.ops.render.render(write_still=True)
