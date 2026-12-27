import bpy,math,os,sys
from mathutils import Vector,Matrix,Quaternion
FL=[1]
def W(d): f,s,u=d; return Vector((-s*FL[0],-f,u)).normalized()     # forward, side toward the viewer, up
def mir(p):
    if FL[0]<0:
        from PIL import Image,ImageOps
        i=Image.open(p); i.load(); ImageOps.mirror(i).save(p)
class Fig:
    def __init__(s,path,tex={},hide=()):
        bpy.ops.wm.open_mainfile(filepath=path,load_ui=False,use_scripts=False); s.S=S=bpy.context.scene
        for o in list(bpy.data.objects):
            if o.type in('LIGHT','CAMERA') or o.name in hide: bpy.data.objects.remove(o)
        s.arm=[o for o in bpy.data.objects if o.type=='ARMATURE' and o.name!='metarig'][0]; s.mesh=[o for o in bpy.data.objects if o.type=='MESH']
        s.arm.animation_data_clear(); s.arm.data.pose_position='POSE'
        for b in s.arm.pose.bones:
            b.matrix_basis=Matrix(); 
            for c in list(b.constraints): b.constraints.remove(c)
        for m in bpy.data.materials: s.mat(m,bpy.data.images.get(tex.get(m.name,'')))
        s.up()
    def up(s): bpy.context.view_layer.update()
    def mat(s,m,img=None,col=(.5,.5,.5,1),gain=1,sat=1):
        m.use_nodes=True; n=m.node_tree; n.nodes.clear(); o=n.nodes.new('ShaderNodeOutputMaterial'); p=n.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Roughness'].default_value=.7; p.inputs['Base Color'].default_value=col
        if img: t=n.nodes.new('ShaderNodeTexImage'); t.image=img; h=n.nodes.new('ShaderNodeHueSaturation'); h.name='H'; h.inputs['Value'].default_value=gain; h.inputs['Saturation'].default_value=sat; n.links.new(t.outputs[0],h.inputs['Color']); n.links.new(h.outputs[0],p.inputs['Base Color'])
        n.links.new(p.outputs[0],o.inputs[0]); return m
    def aim(s,b,d,twist=0):
        p=s.arm.pose.bones[b]; M=p.matrix.copy(); q=M.col[1].to_3d().normalized().rotation_difference(W(d)); R=q.to_matrix()@M.to_3x3().normalized()
        if twist: R=Matrix.Rotation(math.radians(twist),3,W(d))@R
        N=R.to_4x4(); N.translation=M.translation; sc=p.scale.copy(); p.matrix=N; p.scale=sc; s.up()
    def turn(s,b,axis,deg):       # turn a bone (and all it carries) around a figure axis
        p=s.arm.pose.bones[b]; M=p.matrix.copy(); N=(Matrix.Rotation(math.radians(deg),3,W(axis))@M.to_3x3()).to_4x4(); N.translation=M.translation; p.matrix=N; s.up()
    def size(s,b,k): s.arm.pose.bones[b].scale=(k,k,k) if not isinstance(k,tuple) else k; s.up()
    def bulk(s,d):                 # d: bone -> (thickness, length); every bone keeps its own size
        for b in s.arm.data.bones: b.inherit_scale='NONE'
        for b,(t,l) in d.items(): s.arm.pose.bones[b].scale=(t,l,t)
        s.up()
    def skirt(s,bone,top,r0,r1,h,cols,n=9,tears=.45,oval=(1,1),tilt=(0,0),seed=1):   # ragged cloth hung on a bone; world position of the bone
        import random; R=random.Random(seed); c=s.arm.matrix_world@s.arm.pose.bones[bone].matrix.translation; N=n*8; V=[];F=[]; rows=6
        hem=[1-tears*R.random()*(i%2) for i in range(n+1)]
        for j in range(rows+1):
            t=j/rows
            for i in range(N):
                a=2*math.pi*i/N; u=i/8; e=hem[int(u)]*(1-u%1)+hem[(int(u)+1)%n]*(u%1); w=1+(.2*math.sin(a*n+seed)+.07*math.sin(a*n*2.3))*(.25+t*.75); r=(r0+(r1-r0)*t**.8)*w
                V.append((c.x+math.sin(a)*r*oval[0]+tilt[0]*t,c.y-math.cos(a)*r*oval[1]+tilt[1]*t,c.z+top-h*t*e))
        for j in range(rows):
            for i in range(N): F.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
        me=bpy.data.meshes.new('skirt'); me.from_pydata(V,[],F); o=bpy.data.objects.new('skirt',me); s.S.collection.objects.link(o); m=bpy.data.materials.new('skirt'); s.mat(m,col=(*cols,1)); me.materials.append(m)
        for p in me.polygons: p.use_smooth=True
        return o
    def shoot(s,out,side,px,h,elev=10,key=3.6,fill=.35,samples=24,center=(0,0,0),k=8,sun=(-.45,.35,-1),rim=0):
        S=s.S; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=samples; S.cycles.use_denoising=False; S.render.threads_mode='FIXED'; S.render.threads=2
        S.render.film_transparent=True; S.render.resolution_x=px*k; S.render.resolution_y=px*k; S.render.resolution_percentage=100; S.view_settings.view_transform='Standard'; S.render.use_compositing=False; S.render.use_sequencer=False
        S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
        w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; g=w.node_tree.nodes['Background']; g.inputs[0].default_value=(.42,.46,.5,1); g.inputs[1].default_value=fill
        a=math.radians(side); e=math.radians(elev); d=Vector((FL[0]*math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),-math.sin(e))); r=d.cross(Vector((0,0,1))).normalized(); u=r.cross(d)
        def lamp(v,en,c,ang=.15):
            l=bpy.data.lights.new('s','SUN'); l.energy=en; l.color=c; l.angle=ang; o=bpy.data.objects.new('s',l); S.collection.objects.link(o); q=r*v[0]*FL[0]+d*v[1]+u*v[2]; o.rotation_euler=q.to_track_quat('-Z','Y').to_euler()
        lamp(sun,key,(1,.94,.82))
        if rim: lamp((.6,-.9,-.5),rim,(.7,.8,1))
        c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=h; c.clip_end=400; o=bpy.data.objects.new('c',c); S.collection.objects.link(o); S.camera=o; o.location=Vector((-center[1],-center[0],center[2]))-d*60; o.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
        S.render.filepath=out; bpy.ops.render.render(write_still=True); mir(out)

        n=bpy.data.materials.new('dep'); n.use_nodes=True; t=n.node_tree; t.nodes.clear(); O=t.nodes.new('ShaderNodeOutputMaterial'); E=t.nodes.new('ShaderNodeEmission'); C=t.nodes.new('ShaderNodeCameraData'); M=t.nodes.new('ShaderNodeMapRange'); M.inputs[1].default_value=60-h*.6; M.inputs[2].default_value=60+h*.6
        t.links.new(C.outputs['View Z Depth'],M.inputs[0]); t.links.new(M.outputs[0],E.inputs[0]); t.links.new(E.outputs[0],O.inputs[0])
        S.view_layers[0].material_override=n; S.cycles.samples=1; S.view_settings.view_transform='Raw'; S.render.image_settings.color_mode='RGB'; S.render.image_settings.color_depth='16'; S.render.film_transparent=False; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=1
        S.render.filepath=out.replace('.png','_z.png'); bpy.ops.render.render(write_still=True); mir(out.replace('.png','_z.png'))
