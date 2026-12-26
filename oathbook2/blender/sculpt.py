"""Sculpting toolkit: smooth shapes from distance functions, meshed, painted and rigged in Blender.
Units while sculpting: metres, z up, figures face -Y. Everything is scaled when it is exported."""
import math
import numpy as np
import bpy
from mathutils import Matrix, Quaternion, Vector
from skimage.measure import marching_cubes

LIGHT = .36  # share of triangles kept; the normals stay exact, so it still looks smooth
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
    def f(p):
        d = fs[0](p)
        for g in fs[1:]: d = np.minimum(d, g(p))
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
    def bone(s, name, a, b, parent=None): s.bones.append((name, V(*a), V(*b), parent))
    def all(s, p, skip=None):
        d = np.full(len(p), 9.)
        for q in s.parts:
            if not q['ao']: continue
            m = np.all((p > q['lo']-.25) & (p < q['hi']+.25), axis=1)
            if m.any(): d[m] = np.minimum(d[m], q['f'](p[m]))
        return d
    def mesh_part(s, q):
        n = np.maximum(np.ceil((q['hi']-q['lo'])/q['step']).astype(int)+1, 3); ax = [q['lo'][i]+np.arange(n[i])*q['step'] for i in range(3)]
        G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); d = np.concatenate([q['f'](G[i:i+400000]) for i in range(0, len(G), 400000)]).reshape(n)
        d = np.pad(d, 1, constant_values=q['step']*2)
        v, fc, _, _ = marching_cubes(d.astype(np.float32), 0); v = (v-1)*q['step']+q['lo']
        me = bpy.data.meshes.new('p'); me.from_pydata(v.tolist(), [], fc.tolist()); ob = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(ob)
        if q['keep']*LIGHT < 1:
            m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = q['keep']*LIGHT; dg = bpy.context.evaluated_depsgraph_get(); m2 = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); ob.modifiers.clear(); ob.data = m2; me = m2
        me.validate(); return ob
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
        for q in s.parts: o = s.mesh_part(q); s.paint(o, q, M); obs.append(o)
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
    def clip(s, name, keys, loop=False):
        """keys = [(seconds, {bone: (rx, ry, rz) degrees in figure axes, 'move': (x,y,z)})]"""
        ar = s.arm; act = bpy.data.actions.new(name); ar.animation_data_create(); ar.animation_data.action = act; FPS = 30; bones = {b[0] for b in s.bones}
        for pb in ar.pose.bones: pb.rotation_mode = 'QUATERNION'
        last = {}; info = {n: (x, y, p) for n, x, y, p in s.bones}
        def quat(v, T):  # local turn of a bone; T = total turn of its parent
            if v[0] == 'abs': return T.inverted() @ euler(v[1:])
            if v[0] == 'dir': return T.inverted() @ Vector(v[1]).rotation_difference(Vector(v[2]))
            return euler(v)
        for t, k in keys:
            tot = {None: Quaternion()}
            for b, (x, y, par) in info.items():
                v = k.get(b, (0, 0, 0))
                if v[0] == 'aim': v = ('dir', tuple(y-x), tuple(v[1:4]))
                Q = quat(v, tot[par]); tot[b] = tot[par] @ Q
                if b not in bones: continue
                pb = ar.pose.bones[b]; A = pb.bone.matrix_local.to_quaternion(); q = A.inverted() @ Q @ A
                if b in last and last[b].dot(q) < 0: q.negate()
                last[b] = q; pb.rotation_quaternion = q; pb.keyframe_insert('rotation_quaternion', frame=t*FPS)
            pb = ar.pose.bones['hips']; mv = Vector(k.get('move', (0, 0, 0)))*s.scale; pb.location = pb.bone.matrix_local.to_3x3().inverted() @ mv; pb.keyframe_insert('location', frame=t*FPS)
        tr = ar.animation_data.nla_tracks.new(); tr.name = name; st = tr.strips.new(name, 0, act); tr.mute = True; ar.animation_data.action = None
        for pb in ar.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)

def materials():
    out = {}
    for n, rough, metal, em in (('paint', .72, 0, 0), ('skin', .55, 0, 0), ('metal', .34, .75, 0), ('gloss', .18, 0, 0), ('glow', .3, 0, 1.0)):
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
