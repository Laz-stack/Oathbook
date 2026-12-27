import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from rig import *
import numpy as np
P=sys.argv[1]; NF=float(sys.argv[3]) if len(sys.argv)>3 else 8000
f=Fig(P+'/dl/wolf1/x/wolf.blend'); o=f.mesh[0]; me=o.data
bpy.context.view_layer.objects.active=bpy.context.object or o
if bpy.context.mode!='OBJECT': bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active=o; o.select_set(True)
for m in list(o.modifiers):
    if m.type=='MIRROR':
        bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.modifier_apply(modifier=m.name)
sub=o.modifiers.new('sub','SUBSURF'); sub.levels=sub.render_levels=1
bpy.ops.object.modifier_move_to_index(modifier='sub',index=0); bpy.ops.object.modifier_apply(modifier='sub')
for v in me.vertices:
    if -.3<v.co.y<2.0 and v.co.z>1.55: v.co.z+= (3.25-v.co.z)*(.30 if v.co.y>.6 else .16) if v.co.z<3.25 and abs(v.co.x)<.8 else 0
# coat colours by place on the standing body
ca=me.color_attributes.new('coat','FLOAT_COLOR','POINT'); lv=me.attributes.new('len','FLOAT','POINT'); vg=o.vertex_groups.new(name='furlen')
bk,md,lt=np.array([.03,.03,.036]),np.array([.13,.125,.125]),np.array([.62,.58,.52])
for v in me.vertices:
    x,y,z=v.co; N=v.normal
    if y<-1.55 and z>2.2:   # head
        t=np.clip((z-2.95)/.5,0,1); c=lt*(1-t)+bk*1.6*t; c=c if y>-2.42 else bk
        L=.12 if y<-1.75 else .5
    elif z<1.7 and (y<-.2 or y>1.4) : t=np.clip((z-.9)/.9,0,1); c=lt*(1-t)*.8+md*t+lt*.12; L=.22 if y>2.5 else .12
    else:
        t=np.clip((z-1.95)/.95,0,1); c=(lt*.95*(1-t*2)+md*1.6*t*2) if t<.5 else md*1.6*(2-2*t)+bk*(2*t-1); L=.5 if y<-.2 or z>3 else .34
    if y>2.45: L=.55; c=md*1.5 if z>1.9 else bk
    if y<-1.55 and z>2.2 and y>-2.42: c=c*.75
    if x>.12 and z<2.05: c=c*.16
    elif z<1.7: c=c*1.25
    ca.data[v.index].color=(*c,1); vg.add([v.index],float(min(1,L*1.7)),'REPLACE')
mt=bpy.data.materials.new('fur'); mt.use_nodes=True; n=mt.node_tree; p=n.nodes['Principled BSDF']; a=n.nodes.new('ShaderNodeVertexColor'); a.layer_name='coat'; n.links.new(a.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.6
me.materials.clear(); me.materials.append(mt)
# pose: head low and forward, back arched, front reaching, rear pushing
A=f.arm.pose.bones
def aim(*q): f.aim(*q)
f.bulk({'BackLeg1_R':(1.45,1),'BackLeg1_L':(1.3,1),'BackLeg2_R':(1.4,.92),'BackLeg2_L':(1.2,.95),'BackLeg3_R':(1.3,1),'BackLeg3_L':(1.3,1),'FrontShoulder_R':(1.35,1),'FrontShoulder_L':(1.2,1),'FrontLeg1_R':(1.35,.92),'FrontLeg1_L':(1.3,1),'FrontLeg2_R':(1.3,.95),'FrontLeg2_L':(1.3,1),'FrontLeg3_R':(1.35,1),'FrontLeg3_L':(1.3,1),'FrontToe_R':(1.3,1.2),'FrontToe_L':(1.3,1.2),'BackToe_R':(1.3,1.2),'BackToe_L':(1.3,1.2),'Neck1':(1.1,1),'Neck2':(1.15,1),'Neck3':(1.2,1),'Tail2':(1.4,1.1),'Tail3':(1.6,1.1),'Tail4':(1.4,1.1)})
aim('Bone',(1,0,-.03)); aim('Bone.005',(1,0,-.2)); aim('Bone.001',(1,0,-.25)); aim('Neck1',(1,0,-.05)); aim('Neck2',(1,.05,.0)); aim('Neck3',(1,.1,.1)); 
aim('Head',(.95,.2,-.38)); aim('Jaw1',(.12,.05,-1)); aim('Jaw2',(.62,.12,-.85))
for b in('Head','Jaw1','Jaw2'): A[b].scale=(1.25,1.2,1.25)
near,far='R','L'
aim('FrontShoulder_'+near,(.55,.12,-1)); aim('FrontLeg1_'+near,(-1,0,-.8)); aim('FrontLeg2_'+near,(.12,0,-1)); aim('FrontLeg3_'+near,(.35,0,-1)); aim('FrontToe_'+near,(1,0,-.1))
aim('FrontShoulder_'+far,(1,-.1,-.55)); aim('FrontLeg1_'+far,(.4,0,-1)); aim('FrontLeg2_'+far,(1,0,-.75)); aim('FrontLeg3_'+far,(.7,0,-.6)); aim('FrontToe_'+far,(1,0,-.15))
aim('BackLeg1_'+near,(.1,.12,-1)); aim('BackLeg2_'+near,(-1,0,-.38)); aim('BackLeg3_'+near,(-.1,0,-1)); aim('BackToe_'+near,(1,0,-.1))
aim('BackLeg1_'+far,(.9,-.1,-.7)); aim('BackLeg2_'+far,(-.45,0,-1)); aim('BackLeg3_'+far,(.35,0,-1)); aim('BackToe_'+far,(1,0,-.1))
hp=A['Bone'].matrix.translation; 
for b,d in(('Tail1',(-1,0,.1)),('Tail2',(-1,0,.55)),('Tail3',(-1,0,.7)),('Tail4',(-1,0,.5))): aim(b,d)
f.up()
import random; R=random.Random(4); dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg); m2=e.to_mesh(); m2.calc_loop_triangles()
rest=[v.co.copy() for v in me.vertices]; V=[];F=[];C=[];NN=[]; col=[Vector(d.color[:3]) for d in ca.data]; ln=[v.groups and next((g.weight for g in v.groups if g.group==vg.index),0) or 0 for v in me.vertices]
tr=list(m2.loop_triangles); ar=[t.area for t in tr]; mw=o.matrix_world
for t in R.choices(tr,ar,k=int(NF)):
    r1,r2=sorted((R.random(),R.random())); w=(r1,r2-r1,1-r2); i=t.vertices; p=sum((m2.vertices[i[k]].co*w[k] for k in range(3)),Vector()); nn=sum((m2.vertices[i[k]].normal*w[k] for k in range(3)),Vector()).normalized(); q=sum((rest[i[k]]*w[k] for k in range(3)),Vector()); L=sum(ln[i[k]]*w[k] for k in range(3))
    if L<.24 :
        if R.random()<.7: continue
        L*=.6
    L*=R.uniform(.5,1.05)*.42; g=Vector((0,1,-.55)) if q.z>1.7 or q.y>2.45 else Vector((0,.25,-1))
    if q.y>2.45: g=Vector((0,1,.55))
    g=(g+Vector((R.uniform(-.3,.3),R.uniform(-.3,.3),R.uniform(-.3,.3)))); g=(g-nn*g.dot(nn)).normalized()
    lift=.9 if q.z>3.0 and -1.4<q.y<.6 else .3; sd=nn.cross(g).normalized()*(.03+.03*R.random()); b0=len(V); c=sum((col[i[k]]*w[k] for k in range(3)),Vector())*R.choice((.85,.95,1,1,1.05,1.15))
    P1=p+g*L*.5+nn*L*lift*.7; P2=p+g*L+nn*L*lift*.8+Vector((0,0,-.12*L)); V+=[p-sd,p+sd,P1-sd*.8,P1+sd*.8,P2]; F+=[(b0+2,b0+3,b0+1,b0),(b0+4,b0+3,b0+2)]; C+=[c*.45,c*.45,c,c,c*1.25]; NN+=[(nn+g*.25).normalized()]*5
fm=bpy.data.meshes.new('fur'); fm.from_pydata([mw@v for v in V],[],F); fa=fm.color_attributes.new('coat','FLOAT_COLOR','POINT')
for k,c in enumerate(C): fa.data[k].color=(*c,1)
fm.materials.append(mt); fm.polygons.foreach_set('use_smooth',[True]*len(fm.polygons)); fm.normals_split_custom_set_from_vertices(NN); fo=bpy.data.objects.new('fur',fm); f.S.collection.objects.link(fo)
def onmesh(rx,ry,rz):      # place on the standing body -> the same place on the posed one
    k=min(range(len(rest)),key=lambda i:(rest[i]-Vector((rx,ry,rz))).length); return mw@m2.vertices[k].co, m2.vertices[k].normal.copy(), rest[k]
def cone(p,d,h,r,m):
    d=d.normalized(); a=d.orthogonal().normalized(); b=d.cross(a); vv=[p+a*r*math.cos(t)+b*r*math.sin(t) for t in(0,1.57,3.14,4.71)]+[p+d*h]; q=bpy.data.meshes.new('c'); q.from_pydata(vv,[],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)]); q.materials.append(m); x=bpy.data.objects.new('c',q); f.S.collection.objects.link(x)
def flat(name,c,em=0):
    m=bpy.data.materials.new(name); f.mat(m,col=(*c,1)); p=m.node_tree.nodes['Principled BSDF'] if 'Principled BSDF' in m.node_tree.nodes else [x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0]; p.inputs['Emission Color'].default_value=(*c,1); p.inputs['Emission Strength'].default_value=em; return m
EXTRA(locals()) if False else None
exec(open(os.path.dirname(os.path.abspath(__file__))+'/wolfx.py').read())
f.shoot(P+'/wolf_hi.png',22,96,float(sys.argv[2]),center=(0,0,2.1),elev=8,sun=(-.5,.75,-1),key=4.6,fill=.22)
