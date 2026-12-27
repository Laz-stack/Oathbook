// Bram, about 40 pixels tall, every pixel placed by hand. Our own drawing: no pixel is taken from another game.
pal({
  k: '#151316', 1: '#1f142b', 2: '#362049', 3: '#503169', 4: '#6e4c8d', 5: '#9474ab',
  a: '#162038', b: '#264b73', c: '#5a88b0',
  p: '#40201a', q: '#85492a', r: '#b9804c', s: '#d9ac78', w: '#efe6d0', e: '#142a48', f: '#3a6ba0', W: '#a39a92',
  t: '#1b1d25', u: '#343a46', v: '#545a66', x: '#7d838a', y: '#a9aeac', z: '#dcdacb',
  g: '#46301a', h: '#7f5c28', i: '#bd964a',
  l: '#1f0c0f', m: '#3d1418', n: '#702520', o: '#97402f',
  B: '#1c1211', C: '#36211a', D: '#573a26', E: '#806040',
});
sprite('bram', { w: 19, h: 39 }, `
......k11.1k.......
....k1233132k......
..k11234342331k....
...1234532343321k..
.k123453243452321..
..1234312453423431.
.123432134313432k..
..1232a2bc2bcb32k..
.a1121ab2r3sr2r1...
bba1k2rqkkrskk1k...
a.k121sqWesssek....
...k12rqwfsswrk....
....k113rssr3k.....
......k234432k.....
....kkktuihutkk....
..kuvvukhiihkuvuk..
.kuxyyvkvyxvkvxyvk.
.kvxyxvkuxyxukxxvk.
.khihhgkuvyxvkghik.
.kktuutktvxvutkutk.
.ktuktuktuvvutktuuk
.kuxvkkCDDEDCkkvxuk
kuxyvtkBChihCBkuyxk
kuvxutkkmnonmkkuxvk
kkqrsqktmnonnmtkrsk
.kkrqkttmnnonmttqrk
..kkkktulnnonmutkk.
....ktuklnonnmktk..
....kttklnonmokuk..
....kuvklhnoihkuk..
...kuxvtkghghkvxk..
...kvyvtkkkkkuyvk..
...kuxutk..ktxvuk..
...ktvutk..ktuxtk..
...kCDCBk..kCDCCk..
...kCDCBk..kCDEDCk.
..kCDEDCk...kkkkkk.
..kBCDCBk..........
...kkkkk...........`);
