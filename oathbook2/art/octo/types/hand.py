# Puts hand-placed pixels on a picture. Every figure is made of small parts, back to front.
from PIL import Image
BASE=dict(k='181818',w='f8f8e0',L='574d45',M='8b8071',N='bbae97',O='e8dfc8',x='48515c',y='838d96',z='b9c0c3',Z='f4f4ea',g='5a421c',h='a17d38',i='ecd084',
 A='241714',B='402a22',C='604236',D='8c6a50',E='c6a681',a='3a1014',b='6c241f',c='a0442f',d='cc7450',t='202226',u='33363b',v='4d5258',V='74797c')
def put(im,C,x,y,text):
    for j,r in enumerate(text.strip('\n').split('\n')):
        for i,c in enumerate(r):
            if c!='.' and 0<=x+i<im.width and 0<=y+j<im.height: im.putpixel((x+i,y+j),(0,0,0,0) if c=='_' else tuple(int(C[c][n:n+2],16) for n in(0,2,4))+(255,))
def build(w,h,colours,parts,right):
    im=Image.new('RGBA',(w,h)); C={**BASE,**colours}
    for x,y,t in parts: put(im,C,x,y,t)
    return im.transpose(Image.FLIP_LEFT_RIGHT) if right else im
