// Bram, about 40 pixels tall, every pixel placed by hand. Our own drawing: no pixel is taken from another game.
pal({
  k: '#181818', 1: '#2a1a3a', 2: '#472a63', 3: '#69428f', 4: '#9268b4', 5: '#bb97d0',
  a: '#1b2a4a', b: '#30598f', c: '#74a6d0',
  p: '#4e2618', q: '#a3602f', r: '#dba062', s: '#f3cd94', w: '#fbf6e6', e: '#1c3a6c', f: '#4a86c4', W: '#bdb4ae',
  t: '#22262f', u: '#414957', v: '#6a727f', x: '#9aa2a6', y: '#c9cdc6', z: '#f1efe2',
  g: '#573c1e', h: '#9d7631', i: '#dcb65e',
  l: '#2f1318', m: '#5b1c20', n: '#8d2d29', o: '#ba4d3a',
  B: '#2b1b17', C: '#4d3121', D: '#785232', E: '#a67d4c',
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
