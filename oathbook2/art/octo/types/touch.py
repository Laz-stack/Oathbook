# the last step by hand: faces, eyes, teeth, metal edges. '.' keeps the pixel, '_' clears it
from PIL import Image
def grid(p,x,y,pal,t):
    for j,l in enumerate(t.strip('\n').split('\n')):
        for i,c in enumerate(l):
            if c=='_': p[x+i,y+j]=(0,0,0,0)
            elif c!='.': p[x+i,y+j]=(*pal[c],255)
def dots(p,c,*q):
    for a in q: p[a]=(*c,255)
def bandit(i):
    p=i.load(); K=dict(k=(22,15,16),D=(58,34,28),d=(104,62,46),s=(158,104,76),S=(204,148,112),H=(238,196,160),b=(40,26,22),B=(74,47,33),m=(70,24,24),W=(226,216,200))
    grid(p,15,23,K,'''
__________
___dSSSd__
__dsSHHSs_
_kdsSHHSSd
_kDssSSSSd
_kDkkkskkk
_kDdskSskD
_kbDsSdSSs
_kbBdsddsS
_kbBBBBBBb
_kkbBBmmb_
_.kbBBBBb_
''')
    dots(p,(120,78,52),(10,72),(11,72),(27,72),(28,72),(26,71)) if 0 else None
    dots(p,(224,228,232),(17,7),(17,8),(17,9),(17,10),(16,5),(16,4),(16,12),(15,14)); dots(p,(168,174,182),(16,6),(16,7),(16,8),(16,9),(15,3),(16,11),(15,13)); dots(p,(98,58,34),(8,17),(8,19),(8,20),(7,23),(7,25),(8,28)); dots(p,(128,82,48),(8,18),(7,22),(7,24))
    for y in range(52,74):                 # warmer, clearer leather below the belt
        for x in range(40):
            r,g,b,a=p[x,y]
            if a and r+g+b>75: p[x,y]=(min(255,int(r*1.28+8)),int(g*1.16+4),int(b*.98),255)
    S=dict(k=(20,12,14),n=(58,18,22),r=(104,30,32),R=(148,48,44),h=(186,78,62),a=(196,150,72),A=(130,92,46),d=(48,32,24),D=(28,20,18),b=(92,62,40),B=(132,92,58))
    grid(p,12,45,S,'''
.nrRR.......
.nrRhRrrRRr.
..nnrRRhhRrn
....nnnrRRn.
......krhRn.
......nrRrk.
.....knRhrn.
.....nrRrnk.
.....nrRn.k.
....knRrk...
....nrRnk...
....nrnk....
....kRk.....
''')
    grid(p,0,65,S,'''
..Ddbd
.DdbdD
.DdbD_
DdbdD_
Ddbbd__
DdBBbd__
DdbBBBbd
DDDDDDDDD
_________
''')
    return i
def goblin(i):
    p=i.load()
    for y in range(9):
        for x in range(17):
            q=p[x,y]
            if q[3] and q[0]>200 and q[2]<200: p[x,y]=(226,228,230,255)
    dots(p,(206,210,214),(4,1),(5,1),(6,1),(7,1),(8,1),(12,4),(13,4),(14,4)); k=(18,16,14); dots(p,k,(38,16),(39,17),(40,17),(41,18),(42,18),(43,18),(39,19)); dots(p,(252,206,60),(39,18),(40,18)); dots(p,(190,120,30),(40,19),)
    dots(p,(176,112,34),(43,19)); dots(p,k,(38,18)); dots(p,(222,222,170),(43,20),(43,21),(42,19)); dots(p,(168,170,104),(44,20),(44,21),(43,22),(44,22),(44,23)); dots(p,(92,96,52),(42,21),(42,22)); dots(p,k,(38,22),(39,23),(43,23),(43,24),(44,24)); dots(p,(96,22,20),(40,23),(41,23),(42,23),(41,24),(40,24)); dots(p,(236,230,200),(40,22),(42,24),(39,24)); dots(p,(120,122,66),(39,25),(40,25),(41,25)); dots(p,(70,74,44),(38,25),(38,26),(39,26))
    dots(p,(176,146,96),*[(x,29) for x in(21,23,25,27,29,31)]); dots(p,(104,78,48),*[(x,29) for x in(22,24,26,28,30)])
    for y in range(30,42):
        for x in range(13,34):
            r,g,b,a=p[x,y]
            if a and r>60 and g<50 : p[x,y]=(int(r*.88),int(g*1.12+4),int(b*1.1+4),255)
    dots(p,(132,58,44),*[(20,y) for y in range(32,38)],*[(25,y) for y in range(32,37)],*[(30,y) for y in range(33,38)],(17,36),(16,37)); dots(p,(58,20,22),*[(22,y) for y in range(33,36)],*[(27,y) for y in range(31,34)])
    dots(p,(142,92,52),(17,45),(16,46),(15,47),(14,48),(38,43),(38,45),(38,47),(39,47),(40,48),(37,42)); dots(p,(176,122,72),(16,45),(39,48),(38,44))
    return i
def wolf(i):
    p=i.load(); K=dict(D=(15,15,18),d=(40,40,44),m=(78,76,76),g=(122,118,112),l=(170,164,154),L=(222,216,202),A=(252,196,64),R=(104,20,28),r=(176,62,62),T=(244,240,226),N=(8,8,10))
    grid(p,46,9,K,'''
....D..D.....___________
....Dd.DD...____________
...DddDDdD_.____________
..DdmdDddmDD____________
..DddmddmmmdDD__________
.DdddmmmmgmmdDD_________
.DddmmmmgggmmdDD________
DddmmmgmDDglgmmdDD______
DdmmmggmDADDllgmmdDD____
DddmmgglgmmgLLLlgmmdDDD_
ddmmggllgmllLLLLLllgmDNN
DdmmgglLlggmlLLLLLLlgmNN
DdmmggllLlgmDTDLlTDTDTD_
ddmmmggllgmDDRTRRDRD_T__
DddmmgmggmmDRrrrRRD_____
DDdmmmgggmdDRrrrRT______
.DddmmmgggmdDTRTgD______
..DDddmmmgggmgggD_______
....DDDDddmmmdDD________
''')
    dots(p,(226,220,208),(40,32),(40,31),(41,30),(40,36),(9,26),(10,24))
    return i
if __name__=='__main__':
    import sys
    for n in('bandit','goblin','wolf'): globals()[n](Image.open(n+'.s.png').convert('RGBA')).save(n+'.f.png')
