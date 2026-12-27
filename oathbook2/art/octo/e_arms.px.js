// ---- weapons, all pointing straight up. The fist sits at 24,60
const A = (n, ...it) => sprite(n, { w: 48, h: 80 }, ...it), G0 = (s, x, y) => grid(24 + x, 60 + y, s);
const bl = (len, w = 'zWy', y = -4) => (c => { for (let i = 0; i < w.length; i++) c.rect(24 + i - (w.length >> 1), 60 + y - len, 1, len, w[i]); });
const tip = (len, s, x, y = -4) => G0(s, x, y - len);
const hilt = (g, x) => G0(g, x, -4), grip = G0('q\nt\nq\nt\nq\nY\nG', 0, -2);
A('wp_sword', bl(24, 'zWy'), tip(26, 'W\nW', 0), hilt('G.....G\nGYGGGYG\n.gGYGg.', -3), grip);
A('wp_short', bl(15, 'zWy'), tip(17, 'W\nW', 0), hilt('GYGYG\n.gGg.', -2), G0('q\nt\nq\nG', 0, -2));
A('wp_dagger', bl(8, 'zWy'), tip(10, 'W\nW', 0), hilt('GYYYG', -2), G0('q\nt\nq\nG', 0, -3));
A('wp_rapier', bl(26, 'Wz'), tip(28, 'W\nW', -1), G0(`
.GYYG.
GY..YG
.GYYG.`, -2, -4), grip);
A('wp_great', bl(31, 'yzWzy', -5), tip(34, '..W..\n.zWy.\n.zWy.', -2, -5), G0('G.......G\nGYGGGGGYG\n.GgGYGgG.\n...gGg...', -4, -6), G0('q\nt\nq\nt\nq\nt\nq\nt\nY\nG', 0, -2));
A('wp_scimitar', G0(`
......zWW
.....zWWy
....zWWWy
....zWWy.
...zWWWy.
...zWWWy.
...zWWy..
..zWWWy..
..zWWWy..
..zWWy...
..zWWy...
..zWWy...
..zWWy...
..zWWy...
.zWWWy...
.zWWy....
.zWWy....
.zWWy....
GGYGGG...
g.gG.....`, -3, -23), G0('q\nt\nq\nt\nG', 0, -3));
A('wp_sickle', G0(`
....zWWWz...
..zWWWzzWWz.
.zWWy....yWz
.zWy.......z
.zWy........
.zWWy.......
..yWWz......
....yWG.....
.....gYg....`, -6, -14), G0('q\nt\nq\nt\nq\nt\nq\nG', 0, -5));
const pole = (top, bot = 14, a = 'T', b = 'q') => (c => { c.rect(24, 60 - top, 1, top + bot, a); c.rect(25, 60 - top, 1, top + bot, b); });
A('wp_spear', pole(26, 16), G0(`
..W..
.zWy.
.zWy.
zWWWy
zWWWy
zWWWy
.zWy.
..G..
.gYg.
.rRr.
.r.R.`, -2, -37));
A('wp_pike', pole(33, 16), G0(`
.W.
.W.
zWy
zWy
zWy
zWy
.W.
gYg
gGg`, -1, -41));
A('wp_lance', pole(10, 12), G0(`
..W..
..W..
.zWy.
.zWy.
.zWy.
.RWR.
.zRy.
zWWRy
RWWzy
zRWzy
zWRzy
zWWRy
RWWzy
zRWzR
zWRRy
zWWzy
zWWzy
GGYGG
gGGGg
.ggg.`, -2, -30), G0('G\nG', 0, 11));
A('wp_trident', pole(26, 16), G0(`
W...W...W
zy..W..zy
zy.zWy.zy
zy.zWy.zy
zWyzWyzWy
.yWWWWWy.
...gYg...
...gGg...`, -4, -33));
A('wp_glaive', pole(24, 18), G0(`
...zW.
..zWWy
..zWWy
.zWWWy
.zWWWy
.zWWy.
.zWWy.
.zWWy.
.zWWWy
..zWWy
...gYg
...gGg
...rRr
...r.R`, -3, -37));
A('wp_halberd', pole(26, 18), G0(`
.....W....
.....W....
....zWy...
....zWy...
.zz.zWy...
zWWz.G.zz.
zWWWzYzWWz
zWWWWGWy..
zWWWyYz...
zWWy.G....
.zz..G....`, -5, -36));
A('wp_axe', pole(17, 8), G0(`
...zz..G...
..zWWz.T...
.zWWWWzYz..
zWWWWWzYzWz
zWWWWWyYyWy
zWWWWyyYyy.
.yWWy..T...
..yy...T...`, -7, -20));
A('wp_hatchet', pole(12, 6), G0(`
..zz.G
.zWWzY
zWWWzY
zWWWyY
.yWy.G
..y..T`, -5, -14));
A('wp_gaxe', pole(28, 12), G0(`
...zz.....zz...
..zWWz.G.zWWz..
.zWWWWzYzWWWWz.
zWWWWWzYzWWWWWz
zWWWWWyGyWWWWWy
zWWWWWyYyWWWWWy
.yWWWy.G.yWWWy.
..yyy..Y..yyy..`, -7, -32));
A('wp_mace', pole(14, 7), G0(`
..xzWy..
.zyzWyz.
xzyzWyzx
zWyzWyWy
xzyzWyzx
.zyzWyz.
..gGYg..`, -3, -21));
A('wp_star', pole(14, 7), G0(`
....W....
.W.zWz.W.
..zWWzy..
.zWWzzyy.
WzWzzzyyW
.zzzzyyx.
..zyyyx..
.W.yxy.W.
....W....`, -4, -22));
A('wp_flail', pole(12, 7), G0(`
.....gG........
....G..zGz.....
...gG.....zz...
...........y...
..........zWz.W
........W.zWzy.
.........zWWzyx
.........zzzyyx
........W.yyyx.
...........x..W`, -3, -15));
A('wp_hammer', pole(18, 8), G0(`
.zzzzzzz...
zWWWWWzzzG.
zWWWWWzzyYz
yzzzzzzyyGy
xyyyyyyyxG.
.xxxxxxx...`, -6, -21));
A('wp_maul', pole(26, 12), G0(`
.zzzzzzzzzzz.
zWWWGzzzGzzyy
zWWWGWzzGzzyy
zWWzGzzzGyyyx
yzzzGzYzGyyyx
yyyyGyGyGyyxx
.xxxgxxxgxxx.`, -6, -32));
A('wp_mallet', pole(11, 6), G0(`
.zzzzz.
zWWWzyy
zWWzzyx
.yyyxx.`, -3, -14));
A('wp_pick', pole(18, 8), G0(`
.....gG....
.zWWWYYzzz.
zWy..GG..yz
W....gG...y`, -5, -21));
A('wp_club', G0(`
..tTt..
.tTTtq.
qtTTTtq
qtTtTtq
qttTttq
qtTTttp
.tTttq.
.qtTtq.
.qttqp.
..tTq..
..tTq..
..tTq..
..ttq..
..tTq..
..tTq..
..ttq..
..tTq..
..qqp..`, -3, -14));
A('wp_pole', pole(30, 16), G0('GY\ngG', 0, -31), G0('GY\ngG', 0, 14));
A('wp_whip', G0(`
.........qtTTq....
.......qtq...qtq..
......qt.......tq.
......qt........tq
.......tq.......tq
........tTq....qt.
..........qtttTq..
......tTt.........
...tTt............
..Tt..............
.tq...............
.t................
.q................
gYg...............`, -1, -16), G0('q\nt\nq\nt\nG', 0, -2));
A('wp_bow', G0(`
tq......
.tT.....
..tTq...
...tTq..
....tTq.
.....tTq
.....tTq
......TT
.....qtq
.....GYG
.....GYG
.....qtq
......TT
.....tTq
.....tTq
....tTq.
...tTq..
..tTq...
.tT.....
tq......`, -6, -10));
A('wp_longbow', G0(`
Yq......
.tq.....
.tTq....
..tTq...
...tTq..
...tTq..
....tTq.
....tTq.
.....tTq
.....tTq
......tT
.....qtq
.....GYG
.....GYG
.....qtq
......tT
.....tTq
.....tTq
....tTq.
....tTq.
...tTq..
...tTq..
..tTq...
.tTq....
.tq.....
Yq......`, -6, -13));
A('wp_xbow', G0(`
.......gYg......
zz.....tTq....zz
.yzz...tTq..zzy.
...yzzztTqzzy...
.....yyGYGy.....
.......tTq......
.......tTq......
.......tTq......
.......gGg......
.......tTq......
.......tTq......
......qtTq......
......qtTTq.....
......qqtTq.....`, -8, -9));
A('wp_sling', G0(`
..qttq..
.qyzzyq.
.tyzyyt.
.tqyyqt.
.t....t.
.t....t.
..t..t..
..t..t..
...tt...
...tt...`, -3, -11));
A('wp_gun', G0(`
.yW.
.yW.
.yz.
.yW.
.yW.
.yz.
GYYG
.yW.
.yz.
.yW.
.yW.
GYYG
qtTq
qtTq
qtTq
qyWG
qtTY
qtTq
.qtTq
.qtTTq
..qtTTq
..qtTTq
...qqqq`, -1, -17));
A('wp_pistol', G0(`
.yW.
.yW.
.yz.
.yW.
GYYG
qyWG
qtTY
.qtTq
..qtT
...qq`, -1, -7));
A('wp_arrow', G0(`
.W.
zWy
zWy
.T.
.t.
.T.
.t.
.T.
.t.
.T.
.t.
.T.
RtR
RTR
R.R`, -1, -14));
const staff = (g, x, y) => [pole(26, 16), G0('GY\ngG', 0, -18), G0('GY\ngG', 0, 14), G0(g, x, y)];
A('st_crystal', ...staff(`
....n....
...ViV...
...iiV...
..ViiVv..
G.ViiVv.G
Gg.VVv.gG
.Gg.v.gG.
..GGYGG..
...gGg...`, -4, -36));
A('st_sun', ...staff(`
.....Y.....
.Y...G...Y.
..G.GYG.G..
...GYnYG...
..GYninYG..
YGYnininYGY
..GYninYG..
...GYnYG...
..G.GYG.G..
.Y..gGg..Y.
....gGg....`, -5, -38));
A('st_leaf', ...staff(`
...qtt....
..qt..tT..
.qt.V..tT.
.qtViV..t.
.qtViVv.t.
..qtVv.qt.
67.qtq.t..
.678tTq.78
..667tT77.
....qtT...`, -4, -37));
A('st_skull', ...staff(`
..NNOOO..
.NOOOOOO.
.NOOOOOO.
.NVVOVVO.
.NViOViO.
.BNOkOO..
..BOkOk..
..gGYGg..
.g.gGg.g.`, -4, -36));
// ---- shields on the near arm. The hand is at 24,24
const Sh = (n, s, x, y) => sprite(n, { w: 48, h: 48 }, grid(24 + x, 24 + y, s));
Sh('sh_round', `
.....yzzzy.....
...yzzWWWzzy...
..yzG66777Gzy..
.yzG5667787Gzy.
.zG566677788Gz.
yzG566GGG788Gzy
zWG66GYYYG87GWz
zWG66GYnYG77GWz
zzG56GYYYG77Gzy
yzG556GGG677Gzx
.zG555666777Gz.
.yzG5556677Gzy.
..yzG55566Gzy..
...xyzzzzzyx...
.....xxyxx.....`, -7, -7);
Sh('sh_kite', `
.GGGGGGGGGG.
GzzWWzWWWWzG
Gz66677787zG
Gz6667G887zG
Gz566GYG87zG
Gz56GYnYG7zG
Gz566GYG77zG
Gz5666G777zG
Gz5566G777zG
gz5566G777zg
.gz556G77zg.
.gz556G77zg.
..gz5567zg..
...gz57zg...
....gzzg....
.....gg.....`, -6, -7);
