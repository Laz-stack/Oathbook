import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from rig import *
P=sys.argv[1]; TW=float(sys.argv[3]) if len(sys.argv)>3 else 0
f=Fig(P+'/dl/brig/x/Defender.blend',{'Defender':'Done3.png','Defender_Weapon':'DoneWeps.png'},('Plane','Plane.002'))
m=f.mesh[0]; wi=[i for i,x in enumerate(m.material_slots) if x.material.name=='Defender_Weapon'][0]
f.mat(bpy.data.materials['Defender'],bpy.data.images['Done3.png'],gain=1.7,sat=1.35); f.mat(bpy.data.materials['Defender_Weapon'],bpy.data.images['DoneWeps.png'],gain=2.2,sat=1.1)
vs={v for p in m.data.polygons if p.material_index==wi for v in p.vertices}; import numpy as np
A=np.array([m.data.vertices[i].co for i in vs]); c=A.mean(0); ax=np.linalg.svd(A-c,full_matrices=False)[2][0]; hand=np.array(f.arm.data.bones['RightHand'].tail_local); t0=(hand-c)@ax; T=(A-c)@ax; print('axe',ax,T.min(),t0,T.max())
sg=1 if T.max()-t0>t0-T.min() else -1; head=(sg*(T-t0)).max()-.62
for i in vs:
    v=m.data.vertices[i]; t=((np.array(v.co)-c)@ax-t0)*sg; k=t*.42 if t<head else head*.42+(t-head)*.7
    v.co=[a+b*(k-t)*sg for a,b in zip(v.co,ax)]
f.bulk({'Head':(1.5,1.5),'Neck1':(1.2,1),'Spine1':(1.12,1),'Spine':(1.1,1),'LeftArm':(1.35,.95),'RightArm':(1.35,.95),'LeftForeArm':(1.4,.95),'RightForeArm':(1.4,.95),'LeftHand':(1.6,1.4),'RightHand':(1.4,1.3),'RightFingerBase':(1.4,1.3),'LeftUpLeg':(1.25,.95),'RightUpLeg':(1.25,.95),'LeftLeg':(1.3,.9),'RightLeg':(1.3,.9),'LeftFoot':(1.35,1.25),'RightFoot':(1.35,1.25)})
f.aim('LowerBack',(.25,0,1)); f.turn('LowerBack',(0,0,1),-25); f.aim('Neck',(.3,0,1)); f.aim('Head',(.12,0,1),-10); 
# far leg forward and bent, near leg pushed back
f.aim('LeftUpLeg',(.75,-.25,-.75)); f.aim('LeftLeg',(-.05,-.05,-1)); f.aim('LeftFoot',(1,-.1,-.35)); f.aim('LeftToeBase',(1,0,0))
f.aim('RightUpLeg',(-.35,.25,-.9)); f.aim('RightLeg',(-.75,.1,-.75)); f.aim('RightFoot',(1,.25,-.22)); f.aim('RightToeBase',(1,.2,.05))
# near arm raised behind with the weapon, far arm out in front
f.aim('RightArm',(-.75,.55,.15)); f.aim('RightForeArm',(-.1,.2,1)); f.aim('RightHand',(1.1,.1,1),TW); f.aim('RightFingerBase',(1,-.3,.2)); f.aim('RightHandIndex1',(.3,-1,-.4)); f.aim('RThumb',(.8,-.6,.3))
f.aim('LeftArm',(.8,-.3,-.45)); f.aim('LeftForeArm',(.95,0,.25)); f.aim('LeftHand',(1,0,.1))
f.shoot(P+'/bandit_hi.png',38,96,float(sys.argv[2]),center=(0,0,1.25))
