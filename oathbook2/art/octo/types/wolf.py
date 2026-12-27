# A sample for the ground rules of each type of figure. Our own drawing: no pixel is taken from another game. draw() gives the picture.
# Stalking, about to leap: high shoulders, low head, deep chest, tucked belly; strong thigh, then a thin lower leg with a clear heel joint.
from form import Form
def draw(raw=False):
    A = Form(76, 54, dict(dk='0d0d0f 161618 202023 2c2c30 3b3b3f 4f4d4d', lt='171618 2a2828 423e3c 625b53 877c6e b0a48f d8cdb6', mouth='1a080c 3c1119 6d2029 a8423f', nose='08080a 2a2a2e 5b5b60', eye='7a4310 f0b02e', tooth='b9ae94 f8f3e4'), 8, 6)
    # far legs: nearly black, one drives forward, one stands under the belly
    A.tone(.5, .06)
    A.limb('20,22,5.4 26,28,4.2 25,31.6,2.9 22,35.8,2.1 23.6,40.6,1.7 25.4,43.4,1.8 28,44.4,1.3', 'dk')
    A.limb('43,22,5.4 48,27.4,4.2 52,31.4,3 56,36,2.3 60,40.6,1.9 63,43,1.8 65,43.8,1.3', 'dk'); A.fold('50,28,.8 57,35.4,.6 62,41.4,.5', .2)
    A.tone()
    # tail, full of hair, thrown up behind
    T = A.limb('15,17.4,2.3 9.6,17.4,3.1 4,15.6,3.6 -.6,11.6,3 -3,7,1.2', 'lt', 0); A.tufts('4,16,160,8,3.4 0,12.4,190,5.4,2.6 8,18,165,6,2.4 -1,9.6,215,4.4,2.2', 'lt', -.06)
    A.tint('dk', '16,14 9,13.4 3,11 0,7 -3,2 -7,5 -4,12 1,14.6 6,16.4 12,17.4'); A.tint('dk', None, '1,14,165,8,3 5,15.6,160,6,1.6 -1.6,9,200,5,3')
    A.hair('14,14 4,10 -2,4 -6,12 4,21 14,21', 192, 6, 1, 2.4, .11)
    # trunk: deep chest, tucked belly
    B = A.limb('14.6,19,5.8 22,18.8,5.6 30,19,6.8 38,19,8.4 42.6,19.4,7.8', 'lt', 0); A.shape('28,13.4 33,10 38,7.6 42,8 46,12 47,20 44.4,27.6 39,29.4 31,26', 'lt', 6, 0)
    # neck: clearly slimmer than the chest, running down to a low head
    A.limb('41,16.6,6.4 46.6,18,4.5 51,20.4,3.8 54,22,3.8', 'lt', .08); body = A.m > 0
    A.tint('dk', '6,4 28,2 42,2 60,12 60,19 53,20.4 48,19 43.6,19.6 38,17 33,19 27,17 21,18 15,15.4 9,18', clip=body)
    A.tint('dk', None, '22,16.6,140,6,2.6 27,16.6,128,6,2.4 32,18,135,6,2.6 36,17,125,6,2.4 42,18.8,120,6,2.8 47,18.4,125,5.6,2.4 51,19.4,130,5,2.2 17,15,130,5,2', body)
    A.fold('46,21,1 50,23,.9 53,25,.8', .16, body)
    # broken edge: mane, belly, throat
    A.tufts('32,12.4,190,4,2.2 35,10.4,202,5,2.6 38.6,8.6,206,4.6,2.6 42,8.6,214,4,2.6 45.6,10.8,218,4,2.4 49,13.6,218,3.6,2.2 52,16.4,214,3,2', 'dk', .0); A.tufts('45.6,24,112,4.6,2.4 49,23,100,2.8,2', 'lt', -.02); A.tufts('36,27,165,5,1.8 31,25,170,5,1.8 25,24,172,5,1.4', 'lt', -.14)
    A.hair('18,13 40,8 50,14 47,18 30,18 18,17', 165, 6, 1.1, 2.8, .10, body, 3); A.hair('19,18 34,18 34,25 20,24', 158, 5.6, 1.2, 2.8, .10, body, 5); A.hair('42,19 54,22 52,27 44,29 40,24', 128, 5.6, 1.2, 2.6, .12, body, 7)
    A.fold('25.6,25,1.8 25,19,1.4 23.6,15,.8', -.2, body); A.fold('34,25,1.4 34.6,20,1.2 34,14,.8', -.12, body); A.fold('29,24.6,1.2 35,27.4,1.2 41,28.6,1', .12, body); A.fold('27,21,2 31,23,2', .12, body)
    # near hind leg: big thigh, knee, thin shank back to the heel, straight foot
    H = A.limb('15.4,18.4,6 17,22.6,5.8 19,27,4.3 17,30,3.8 12.4,32.8,3.2 8.8,35,2.8 7.6,38.4,2.4 7.8,41.8,2.2 9.4,43.4,2.2 12,44.2,1.7', 'lt', .2)
    A.tint('dk', '8,12 20,10 23,15.4 18,17.4 13.6,20 11.6,27 6,23', clip=H); A.tint('dk', None, '13.6,18,110,7,2.4 17.4,15.6,100,5,2.4', H); A.hair('11,16 22,16 23,27 13,30', 112, 6, 1.2, 2.8, .11, H, 9)
    A.fold('19,17,1.2 21,21,1.4 21,26,1', .08, H); A.fold('12,21,1.3 13.6,27,1.1 12,31,.8', -.2, H); A.fold('17,32.4,.7 10,36.4,.6 9.2,42,.5', -.2, H); A.fold('14.4,30,.6 8.6,33.6,.6 6.8,38,.5 7,41,.4', .1, H)
    A.fold('9.8,43.4,.3 9.6,45.6,.3|11.4,43.6,.3 11.4,45.6,.3', -.4, H)
    # near fore leg: shoulder blade, elbow back under the ribs, strong forearm, thin wrist, wide paw
    F = A.limb('38.4,14,4.8 41.6,19.6,5.3 40.2,25,4.4 38.8,28.6,3.8 39.4,32.4,3.2 40.2,36.6,2.7 41,40,2.3 42,42.6,2.4 45,44,1.9', 'lt', .2)
    A.tint('dk', '32,5 44,5 45.6,14 41.4,17 36.4,21 33,17', clip=F); A.tint('dk', None, '40.4,15.6,100,5,2.4 43.6,13.6,90,6,2.2 37,18.6,95,5,2', F); A.hair('36,12 47,13 46,28 37,28', 108, 6, 1.2, 2.8, .11, F, 11)
    A.fold('44,17,1.2 44.4,21.6,1.2 41.8,26.6,1', .08, F); A.fold('36.6,18,1.1 37,23,1 36,28,.8', -.2, F); A.fold('42,29,.7 41.8,33,.6 42.2,39,.4', -.18, F); A.fold('38,29.4,.7 38.8,34,.6 39.8,39,.5', .08, F); A.tufts('37,28,140,4,2 37.4,31,130,2.6,1.4', 'lt', -.12); A.fold('43,43,.3 42.8,45.6,.3|44.8,43.4,.3 44.8,45.6,.3', -.4, F)
    # head: skull, ears laid back, muzzle, lips pulled up
    A.zig('53,19 49.6,13.4 55.6,16', 'dk', 1, .2); A.shape('49.6,20 52.8,16.6 57,17 60,19.8 60,25 56.8,28 52,27.6 49.8,24.4', 'lt', 3.4, .25)
    A.limb('54.4,27,2.4 58,29.6,1.8 61.6,31.6,1.2', 'lt', .2); A.zig('57,24 65,25.8 62.4,31 58,29', 'mouth', 1, .1)
    A.limb('57,21.4,3.4 61,23.2,2.7 65,25,1.9', 'lt', .5); A.zig('54.6,18.6 52.6,11.6 58,16.6', 'dk', 1.2, .3)
    A.tint('dk', '48,13 58,14.6 63,19.6 67.4,23.4 62,22.2 57.6,20.4 53.4,20.4 50.4,23 47,21'); A.tufts('52.8,24,150,5,2.6 53.4,26,140,5,2.4 54.6,28.4,150,4.6,2', 'lt', .02)
    if not raw: head(A)
    return A.image(.92)
def head(A):  # by hand, pixel by pixel
    K = dict(zip('kKdDe', [('dk', i) for i in range(5)])); K.update(zip('abcfghi', [('lt', i) for i in range(7)])); K.update(zip('mrRP', [('mouth', i) for i in range(4)])); K.update(n=('nose', 0), N=('nose', 2), y=('eye', 1), o=('eye', 0), t=('tooth', 0), T=('tooth', 1))
    A.grid(58, 22, K, '''
........kk........
........kd........
........dDk.......
..KKdDDDekk_______
.KKddkkkDDekkk____
.KdcfkykkcDDekkkk_
Kdbcfhgkcgcdddeekk
KcdfghgcgghgfddkNn
.dcfghfcfkghhhgfnn
.bfcghgfkfkfgggfk_
.cgbfhfmmTkmkmTkk_
.bfgcgfmrmmmmmT___
__dfbgfmRrmmmmt___
__abfcfmPRRrTm____
k__abfgfmPRrTk____
Kkk_aabcffggfb____
kKKkk_aaabbca_____
..KKkk____________
''')
