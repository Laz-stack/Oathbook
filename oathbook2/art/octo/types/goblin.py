import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from rig import *
FL[0]=-1; HT=float(sys.argv[4]); P=sys.argv[1]; TW=float(sys.argv[3]) if len(sys.argv)>3 else 0
f=Fig(P+'/dl/gob/x/Goblin.blend',{'Goblin-body':'goblin-texture.png','Goblin-Knife':'Goblin-Knife-texture.png'})
o=f.mesh[0]; me=o.data; G=o.vertex_groups; nm={i.index:i.name for i in G}
for q in('Head','Neck1'):
    if q not in G: G.new(name=q)
ears={'L':[],'R':[]}
for v in me.vertices:
    g=[(nm.get(x.group,''),x.weight) for x in v.groups]
    if v.co.z>(3.95 if v.co.y>-.05 else 3.72) and (abs(v.co.x)<.42 or v.co.z>4.15) and not any(n.startswith(('LeftA','RightA','LeftF','RightF','LeftH','RightH')) and w>.3 for n,w in g):
        t=1 if v.co.y<-.05 else min(1,(v.co.z-3.95)/.2)
        for n,w in g: G[n].remove([v.index])
        G['Head'].add([v.index],t,'REPLACE'); G['Neck1'].add([v.index],1-t,'REPLACE')
        for q in'LR':
            if any(n=='ear.'+q and w>.05 for n,w in g): ears[q].append((v,max(w for n,w in g if n=='ear.'+q)))
for q,E in ears.items():
    b=min(E,key=lambda e:abs(e[0].co.x))[0].co.copy(); sg=1 if q=='L' else -1; M=Matrix.Rotation(math.radians(34*sg),3,'Y')
    for v,w in E: d=M@((v.co-b)*1.35); v.co=v.co.lerp(b+d,min(1,w*1.5))
f.bulk({'Head':(1.55,1.45),'Neck1':(1.35,1.1),'Spine1':(1.15,1),'LeftArm':(1.2,.9),'RightArm':(1.25,.9),'LeftForeArm':(1.35,1),'RightForeArm':(1.4,1),'LeftHand':(1.5,1.3),'RightHand':(1.6,1.45),'LeftUpLeg':(1.1,.85),'RightUpLeg':(1.1,.85),'LeftLeg':(1.2,.85),'RightLeg':(1.2,.85),'LeftFoot':(1.5,1.5),'RightFoot':(1.5,1.5)})
f.mat(bpy.data.materials['Goblin-Knife'],bpy.data.images['Goblin-Knife-texture.png'],gain=.55,sat=.8)
f.mat(bpy.data.materials['Goblin-body'],bpy.data.images['goblin-texture.png'],gain=2.5,sat=1.75)
f.aim('LowerBack',(.9,0,.9)); f.turn('LowerBack',(0,0,1),18); f.aim('Spine',(1,0,.7)); f.aim('Neck',(1,.1,.3)); f.aim('Neck1',(1,0,.75)); f.aim('Head',(.22,-.02,1),HT)
f.aim('RightUpLeg',(.95,-.35,-.55)); f.aim('RightLeg',(-.2,-.05,-1)); f.aim('RightFoot',(1,-.1,-.3)); f.aim('RightToeBase',(1,0,0))
f.aim('LeftUpLeg',(-.05,.6,-.75)); f.aim('LeftLeg',(-.75,.1,-.75)); f.aim('LeftFoot',(.8,.45,-.45)); f.aim('LeftToeBase',(1,.4,0))
f.aim('LeftArm',(-.9,.5,-.1)); f.aim('LeftForeArm',(-.35,.35,.95)); f.aim('LeftHand',(.25,.1,1),TW)
f.aim('RightArm',(.75,-.3,-.85)); f.aim('RightForeArm',(1,0,.02)); f.aim('RightHand',(1,0,.45))
f.skirt('Hips',-.12,.52,.9,1.05,(.42,.07,.04),n=9,oval=(1,.9),tilt=(0,.1))
f.shoot(P+'/goblin_hi.png',38,96,float(sys.argv[2]),center=(0,0,2.4),key=4.2)
