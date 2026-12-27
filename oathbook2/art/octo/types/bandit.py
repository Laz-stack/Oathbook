# Bandit, every pixel by hand. Our own drawing: no pixel is taken from another game.
# The look the owner chose: slim 18 pixel body, almost white light on the face, hair in single strands, four or five small items on the clothes.
# He is drawn facing left. draw(True) turns him to the right, which is how the game keeps its pictures.
from PIL import Image
C=dict(k='181818',**{'1':'23160f','2':'35211a','3':'4f3529','4':'704e3c','5':'9b765d','6':'d3b594'},
 p='5a2c14',q='96582a',r='d09448',s='f4cc88',w='f8f8e0',W='b4aeb0',e='2a0f10',f='6d3a18',
 a='3a1014',b='6c241f',c='a0442f',d='cc7450',
 A='241714',B='402a22',C='604236',D='8c6a50',E='c6a681',t='202226',u='33363b',v='4d5258',V='74797c',
 L='574d45',M='8b8071',N='bbae97',O='e8dfc8',x='48515c',y='838d96',z='b9c0c3',Z='f4f4ea',g='5a421c',h='a17d38',i='ecd084')
BODY='''
.......k1221........
.....k1233232221k...
.....132443233231...
..k12334323443221k..
...234532453234321k.
..23453234532433231.
..3454325433243232k.
.k254r344s245324221.
..24rr342rs2342321k.
..23qrs32rsq1343211.
...2ksskkkr2sq2321k.
...kewseWwq2rp321k..
...kswsfwsrq21k2k...
...kbcddcdccbbakk...
...kabcdddcdcbbak...
...kkabcccdcbbaaktk.
..tuvkaabbcbaBCDBAk.
.kuvVukaMNbakBDEEDBk
.kuVvtkNONMAktuvVvuk
.ktutkkMNghAkttuuvtk
.kBCAkuMhgMAkACDCBAk
.kCDBkvhgNMtAkBCDCBk
.kBCBkbcddcbakABCCAk
.khihkaBiihbakkhiihk
kqsrqkbAghBCDkAkrssk
krssrkcbBkBDECkkrsqk
.kqrkkbcbkACDBAkkqk.
..kBAkucdkktuuAkCCBk
..kABkvucbkuvutkBDBk
.kBCAkuvtbkkuvukACCk
.kACBkvVuk..kuvtkBDk
.kABkuvvk....kuvtkAk
..kkkLNMk....kutvkk.
...kMOMLk....kLNMLk.
...kLNMAk....kMONLk.
..kABDBk.....kLMNAk.
.kBCECBk......kBDBAk
.kkkkkkk......kCDECk
..............kkkkkk'''
TAIL='''
........kk..
.....kkkcdk.
.kkkkbcdcbk.
bcdcddcbak..
abbccbbak...
kaabbak.....
..kbcbak....
...kbccbk...
....kabbk...
.....kkk....'''
BLADE={4:(2,'kk'),5:(2,'kZk'),6:(2,'xZk'),7:(2,'xZyk'),8:(2,'xZzk'),9:(3,'xZyk'),10:(3,'xZzk'),11:(4,'xZyk'),12:(4,'xzZyk'),13:(5,'xZzk'),14:(6,'xZyk'),15:(6,'xzZyk'),16:(7,'xZzyk'),17:(8,'xZzk'),18:(9,'xZyk'),19:(9,'xyZyk'),20:(10,'xzZyk'),21:(11,'xyzyk'),22:(10,'khihgk'),23:(12,'kghihk')}
def put(im,x,y,rows):
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c!='.' and 0<=x+i<im.width and 0<=y+j<im.height: im.putpixel((x+i,y+j),tuple(int(C[c][n:n+2],16) for n in(0,2,4))+(255,))
def draw(right=False):
    im=Image.new('RGBA',(48,42)); put(im,29,12,TAIL.strip('\n').split('\n'))
    for y,(x,r) in BLADE.items(): put(im,x,y,[r])
    R=BODY.strip('\n').split('\n'); assert all(len(r)==20 for r in R),[ (i,len(r)) for i,r in enumerate(R) if len(r)!=20]
    put(im,14,1,R); return im.transpose(Image.FLIP_LEFT_RIGHT) if right else im
