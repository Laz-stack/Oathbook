
AM,TO,MO=flat('eye',(1,.55,.05),2),flat('tooth',(.95,.9,.78),.3),flat('mouth',(.35,.03,.04),.15)
def sph(p,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=p,segments=10,ring_count=6); bpy.context.object.data.materials.append(m)
p,nn,_=onmesh(-.19,-2.08,2.98); sph(p-nn*.03,.07,AM)
hd=W((.95,.2,-.38))
for y in(-2.46,-2.33,-2.2): 
    p,nn,r=onmesh(-.09,y,2.62); cone(p,Vector((0,0,-1)),.17 if y==-2.46 else .1,.035,TO)
