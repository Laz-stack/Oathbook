/* ===== LAYERED 2D PORTRAITS (look only: no rules, dice or game state) =====
   portraitSVG({race,cls,look}, mode) draws flat SVG layers:
   background → gear behind → body/outfit (class) → back hair → ears/head/face (race) → beard → hair → hat → gear in front.
   mode 'bust' = head and shoulders (sheet, creator), 'head' = close crop for tokens and small avatars.
   Phase 2: all 9 SRD races and all 12 classes are drawn. Race extras (ears, horns, tail, tusks, dragon scales) live in
   o_porrace.js and the ten newer class outfits in o_porclass.js (POR_CLS). Anything not in POR_ART gets a grey placeholder. */
const POR_ART={race:['dwarf','elf','halfling','human','dragonborn','gnome','halfelf','halforc','tiefling'],cls:['barbarian','bard','cleric','druid','fighter','monk','paladin','ranger','rogue','sorcerer','warlock','wizard']};
function lookClean(o){
  o=(o&&typeof o==='object')?o:{};
  const ok=(list,v,d)=>list.some(x=>x[0]===v)?v:d;
  return {skin:ok(LOOK_SKIN,o.skin,LOOK_DEF.skin),hair:ok(LOOK_HAIR,o.hair,LOOK_DEF.hair),hairColor:ok(LOOK_HAIRC,o.hairColor,LOOK_DEF.hairColor),
    beard:ok(LOOK_BEARD,o.beard,LOOK_DEF.beard),accent:ok(LOOK_ACC,o.accent,LOOK_DEF.accent),bg:ok(LOOK_BG,o.bg,LOOK_DEF.bg)};
}
function lookRandom(){ /* uses the app's random number generator (rndInt) */
  const pick=a=>a[rndInt(a.length)];
  const dw=S.race==='dwarf';
  S.look={skin:pick(LOOK_SKIN)[0],hair:pick(LOOK_HAIR)[0],hairColor:pick(LOOK_HAIRC)[0],
    beard:pick(dw?['short','long','long','braided','braided']:['none','none','none','stubble','short','long','braided']),
    accent:pick(LOOK_ACC)[0],bg:pick(LOOK_BG.filter(b=>b[0]!=='none'))[0]};
}
/* ---------- colour helpers ---------- */
function porHex(h){h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.substr(i,2),16))}
function porMix(h,t,f){const a=porHex(h),b=porHex(t);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*f).toString(16).padStart(2,'0')).join('')}
const porDk=(h,f)=>porMix(h,'#000000',f),porLt=(h,f)=>porMix(h,'#ffffff',f);
const porCol=(list,k)=>(list.find(x=>x[0]===k)||list[0])[1];
const n1=v=>Math.round(v*10)/10;
/* ---------- race shapes ---------- */
const POR_GEO={
  human:{cx:50,cy:38,rx:14.5,ry:18,jaw:7,neck:11,shY:70,shL:15,shR:85,eye:6,beard:'none'},
  dwarf:{cx:50,cy:47,rx:18.5,ry:16.5,jaw:13,neck:15,shY:72,shL:4,shR:96,eye:7,beard:'long'},
  elf:{cx:50,cy:38,rx:12.8,ry:18.5,jaw:5.5,neck:9.5,shY:71,shL:19,shR:81,eye:6.2,beard:'none',ear:'long',eyeR:[1.8,2.2]},
  halfelf:{cx:50,cy:38,rx:14,ry:18,jaw:6.5,neck:10.5,shY:70,shL:16,shR:84,eye:6,beard:'none',ear:'mid'},
  halfling:{cx:50,cy:45,rx:15.5,ry:16.5,jaw:8,neck:10,shY:78,shL:20,shR:80,eye:6.6,beard:'none',ear:'small',sc:.86,cheeks:1,eyeR:[2,2.4]},
  gnome:{cx:50,cy:45,rx:16,ry:16,jaw:7.5,neck:10,shY:78,shL:20,shR:80,eye:7,beard:'short',ear:'mid',sc:.86,cheeks:1,nose:'big',eyeR:[2,2.3]},
  dragonborn:{cx:50,cy:37,rx:14.5,ry:18.5,jaw:8,neck:14,shY:70,shL:8,shR:92,eye:6.8,beard:'none',ear:'none',scales:1},
  halforc:{cx:50,cy:38,rx:16,ry:18,jaw:12.5,neck:14,shY:69,shL:6,shR:94,eye:6.8,beard:'none',ear:'small',tint:['#6f9457',.4],tusks:1,brow:1},
  tiefling:{cx:50,cy:38,rx:14,ry:18,jaw:6.5,neck:11,shY:70,shL:15,shR:85,eye:6,beard:'none',ear:'mid',tint:['#a8405e',.3],horns:1,tail:1,eyeCol:'#f2c94c',crop:[30,15,60]}
};
function porHead(g){
  const {cx,cy,rx,ry,jaw}=g,k=ry*4/3;
  return 'M'+n1(cx-rx)+' '+cy+'C'+n1(cx-rx)+' '+n1(cy-k)+' '+n1(cx+rx)+' '+n1(cy-k)+' '+n1(cx+rx)+' '+cy+
    'C'+n1(cx+rx)+' '+n1(cy+ry*.62)+' '+n1(cx+jaw)+' '+n1(cy+ry)+' '+cx+' '+n1(cy+ry)+
    'C'+n1(cx-jaw)+' '+n1(cy+ry)+' '+n1(cx-rx)+' '+n1(cy+ry*.62)+' '+n1(cx-rx)+' '+cy+'Z';
}
function porTorso(g){
  const {cx,shY,shL,shR}=g;
  return 'M'+shL+' 101L'+shL+' '+(shY+12)+'Q'+(shL+2)+' '+shY+' '+(cx-14)+' '+(shY-3)+'L'+(cx+14)+' '+(shY-3)+'Q'+(shR-2)+' '+shY+' '+shR+' '+(shY+12)+'L'+shR+' 101Z';
}
/* ---------- backgrounds ---------- */
function porBg(k){
  switch(k){
    case 'night':return '<rect width="100" height="100" fill="#1a2145"/><circle cx="20" cy="20" r="8" fill="#f1e3b0"/><circle cx="23.5" cy="17.5" r="7" fill="#1a2145"/>'+[[78,14],[88,30],[64,8],[10,44],[90,52],[34,10]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r=".9" fill="#fff" opacity=".8"/>').join('');
    case 'forest':return '<rect width="100" height="100" fill="#1d3527"/><path d="M-4 100 8 40 20 100ZM78 100 92 34 106 100ZM16 100 26 58 36 100Z" fill="#12251a"/><rect y="88" width="100" height="12" fill="#16291d"/>';
    case 'stone':return '<rect width="100" height="100" fill="#34373e"/><path d="M0 20H100M0 44H100M0 68H100M0 92H100M20 0V20M60 0V20M40 20V44M80 20V44M20 44V68M60 44V68M40 68V92M80 68V92" stroke="#292b31" stroke-width="1.6" fill="none"/>';
    case 'ember':return '<rect width="100" height="100" fill="#381b15"/><circle cx="50" cy="44" r="46" fill="#7a2e17" opacity=".45"/><circle cx="50" cy="44" r="30" fill="#c2551f" opacity=".3"/><circle cx="50" cy="44" r="16" fill="#f0a040" opacity=".2"/>';
    case 'mist':return '<rect width="100" height="100" fill="#2c3a47"/><ellipse cx="22" cy="30" rx="30" ry="9" fill="#fff" opacity=".06"/><ellipse cx="78" cy="60" rx="34" ry="10" fill="#fff" opacity=".07"/><ellipse cx="40" cy="86" rx="40" ry="10" fill="#fff" opacity=".06"/>';
  }
  return '';
}
/* ---------- class layers ---------- */
function porGearBack(cls,g,acc,sk){
  const X=POR_CLS[cls];if(X&&X.back)return X.back(g,acc,sk);
  const {cx,shY,shR}=g;
  if(cls==='fighter'){ /* sword hilt over the right shoulder */
    const x=cx+23,y=shY+2;
    return '<path d="M'+x+' '+y+'L'+(x+8)+' '+(y-22)+'" stroke="#5a3a22" stroke-width="3.4" stroke-linecap="round"/>'+
      '<path d="M'+(x-4.5)+' '+(y-8.5)+'L'+(x+9.5)+' '+(y-3.5)+'" stroke="#c4ccd4" stroke-width="2.8" stroke-linecap="round"/>'+
      '<circle cx="'+(x+8.6)+'" cy="'+(y-23.6)+'" r="2.6" fill="#d9b24a"/>';
  }
  if(cls==='wizard'){ /* staff with a glowing crystal */
    const x=shR-10,top=shY-32;
    return '<path d="M'+(x+3)+' 101L'+x+' '+(top+6)+'" stroke="#6b4423" stroke-width="3.2" stroke-linecap="round"/>'+
      '<circle cx="'+x+'" cy="'+top+'" r="8" fill="#7fe3f0" opacity=".22"/>'+
      '<path d="M'+x+' '+(top-6)+'L'+(x+3.6)+' '+top+'L'+x+' '+(top+6)+'L'+(x-3.6)+' '+top+'Z" fill="#8cecf6" stroke="#2c8a98" stroke-width=".8"/>'+
      '<path d="M'+(x-3)+' '+(top+5)+'Q'+x+' '+(top+9)+' '+(x+3)+' '+(top+5)+'" stroke="#6b4423" stroke-width="2" fill="none"/>';
  }
  return '';
}
function porOutfit(cls,g,acc,sk){
  const X=POR_CLS[cls];if(X&&X.out)return X.out(g,acc,sk);
  const {cx,shY,shL,shR}=g,t=porTorso(g),ad=porDk(acc,.35),gold='#d9b24a';
  if(cls==='fighter'){
    let h='<path d="'+t+'" fill="#6c757f"/>';
    for(let y=shY+6;y<100;y+=4.5)h+='<path d="M'+(shL+2)+' '+y+'H'+(shR-2)+'" stroke="#4f5760" stroke-width="1.1" stroke-dasharray="2 1.6"/>';
    h+='<path d="M'+(cx-11)+' '+(shY-3)+'H'+(cx+11)+'L'+(cx+13)+' 101H'+(cx-13)+'Z" fill="'+acc+'" stroke="'+gold+'" stroke-width="1.2"/>';
    h+='<path d="M'+cx+' '+(shY+9)+'l4.5 5.5-4.5 5.5-4.5-5.5z" fill="'+gold+'"/>';
    const pl='M'+(shL-1)+' '+(shY+18)+'C'+(shL-1)+' '+(shY+3)+' '+(cx-26)+' '+(shY-4)+' '+(cx-13)+' '+(shY-2)+'L'+(cx-14)+' '+(shY+7)+'C'+(cx-24)+' '+(shY+6)+' '+(shL+7)+' '+(shY+11)+' '+(shL+6)+' '+(shY+21)+'Z';
    h+='<path d="'+pl+'" fill="#a8b1ba" stroke="#4b535c" stroke-width="1"/><path d="'+pl+'" fill="#a8b1ba" stroke="#4b535c" stroke-width="1" transform="matrix(-1 0 0 1 '+(2*cx)+' 0)"/>';
    h+='<circle cx="'+(cx-22)+'" cy="'+(shY+3)+'" r="1.1" fill="#4b535c"/><circle cx="'+(cx+22)+'" cy="'+(shY+3)+'" r="1.1" fill="#4b535c"/>';
    h+='<path d="M'+(cx-g.neck/2-3)+' '+(shY-3)+'Q'+cx+' '+(shY+3)+' '+(cx+g.neck/2+3)+' '+(shY-3)+'L'+(cx+g.neck/2+1)+' '+(shY-7)+'Q'+cx+' '+(shY-2)+' '+(cx-g.neck/2-1)+' '+(shY-7)+'Z" fill="#8f99a3" stroke="#4b535c" stroke-width=".8"/>';
    return h;
  }
  if(cls==='wizard'){
    let h='<path d="M'+(cx-13)+' '+(shY-1)+'L'+(cx-17)+' '+(shY-15)+'L'+(cx-6)+' '+(shY-4)+'ZM'+(cx+13)+' '+(shY-1)+'L'+(cx+17)+' '+(shY-15)+'L'+(cx+6)+' '+(shY-4)+'Z" fill="'+ad+'"/>';
    h+='<path d="'+t+'" fill="'+acc+'"/>';
    h+='<path d="M'+(shL+8)+' '+(shY+8)+'Q'+(shL+12)+' 86 '+(shL+10)+' 101M'+(shR-8)+' '+(shY+8)+'Q'+(shR-12)+' 86 '+(shR-10)+' 101" stroke="'+ad+'" stroke-width="1.4" fill="none"/>';
    h+='<path d="M'+(cx-10)+' '+(shY-3)+'L'+cx+' '+(shY+17)+'L'+(cx+10)+' '+(shY-3)+'Z" fill="'+ad+'"/>';
    h+='<path d="M'+(cx-10)+' '+(shY-3)+'L'+cx+' '+(shY+17)+'L'+(cx+10)+' '+(shY-3)+'" stroke="'+gold+'" stroke-width="1.3" fill="none"/>';
    h+='<circle cx="'+cx+'" cy="'+(shY+21)+'" r="2.8" fill="'+gold+'"/><circle cx="'+cx+'" cy="'+(shY+21)+'" r="1.3" fill="#8cecf6"/>';
    return h;
  }
  /* grey placeholder outfit: this class is not drawn yet (or none is chosen) */
  return '<path d="'+t+'" fill="#4b5560" stroke="#9aa5af" stroke-width="1.2" stroke-dasharray="3 2"/><text x="'+cx+'" y="'+(shY+19)+'" text-anchor="middle" font-size="15" font-weight="700" fill="#cfd6dc" font-family="sans-serif">?</text>';
}
function porHat(cls,g,acc,sk){
  const X=POR_CLS[cls];if(X&&X.hat)return X.hat(g,acc,sk);
  if(cls!=='wizard')return '';
  const {cx,cy,rx,ry}=g,T=cy-ry,ad=porDk(acc,.35),gold='#d9b24a';
  return '<ellipse cx="'+cx+'" cy="'+n1(T+4)+'" rx="'+n1(rx+10)+'" ry="3.8" fill="'+ad+'"/>'+
    '<path d="M'+n1(cx-rx+1)+' '+n1(T+4)+'C'+n1(cx-rx+4)+' '+n1(T-6)+' '+n1(cx+1)+' '+n1(T-14)+' '+n1(cx+12)+' '+n1(T-19)+'C'+n1(cx+7)+' '+n1(T-10)+' '+n1(cx+rx-2)+' '+n1(T-4)+' '+n1(cx+rx-1)+' '+n1(T+4)+'Z" fill="'+acc+'"/>'+
    '<path d="M'+n1(cx-rx+1.4)+' '+n1(T+1)+'Q'+cx+' '+n1(T+3.6)+' '+n1(cx+rx-1.4)+' '+n1(T+1)+'L'+n1(cx+rx-1.1)+' '+n1(T+4)+'Q'+cx+' '+n1(T+6.6)+' '+n1(cx-rx+1.1)+' '+n1(T+4)+'Z" fill="'+gold+'"/>'+
    '<path d="M'+n1(cx+1)+' '+n1(T-9)+'l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="'+gold+'"/>';
}
/* ---------- hair and beards ---------- */
function porHairBack(style,g,hc){
  const {cx,cy,rx,ry}=g;
  if(style==='long')return '<path d="M'+n1(cx-rx-2)+' '+(cy-4)+'C'+n1(cx-rx-6)+' '+(cy+14)+' '+n1(cx-rx-5)+' '+(cy+27)+' '+n1(cx-rx+1)+' '+(cy+33)+'L'+n1(cx+rx-1)+' '+(cy+33)+'C'+n1(cx+rx+5)+' '+(cy+27)+' '+n1(cx+rx+6)+' '+(cy+14)+' '+n1(cx+rx+2)+' '+(cy-4)+'Z" fill="'+hc+'"/>';
  if(style==='braid'){
    let h='';const x0=cx+rx-1;
    for(let i=0;i<5;i++)h+='<ellipse cx="'+n1(x0+i*.9)+'" cy="'+n1(cy+6+i*5.2)+'" rx="3.4" ry="3.2" fill="'+(i%2?porDk(hc,.12):hc)+'"/>';
    return h+'<rect x="'+n1(x0+2.2)+'" y="'+n1(cy+29)+'" width="4" height="2.4" rx="1" fill="#d9b24a"/>';
  }
  return '';
}
function porHairFront(style,g,hc,hat){
  const {cx,cy,rx,ry}=g,T=cy-ry,hd=porDk(hc,.18);
  if(style==='bald')return hat?'':'<ellipse cx="'+n1(cx-4)+'" cy="'+n1(T+5)+'" rx="4" ry="2" fill="#fff" opacity=".22"/>';
  const cap='M'+n1(cx-rx-1.2)+' '+(cy+2)+'C'+n1(cx-rx-2.6)+' '+n1(T-1)+' '+n1(cx-rx*.5)+' '+n1(T-4.5)+' '+cx+' '+n1(T-4.5)+'C'+n1(cx+rx*.5)+' '+n1(T-4.5)+' '+n1(cx+rx+2.6)+' '+n1(T-1)+' '+n1(cx+rx+1.2)+' '+(cy+2)+
    'L'+n1(cx+rx-1.6)+' '+(cy-3)+'C'+n1(cx+rx-2)+' '+n1(T+7)+' '+n1(cx+4)+' '+n1(T+5)+' '+n1(cx-1)+' '+n1(T+7.5)+'C'+n1(cx-6)+' '+n1(T+9)+' '+n1(cx-rx+2)+' '+n1(T+8)+' '+n1(cx-rx+1.6)+' '+(cy-3)+'Z';
  if(style==='wild'){
    let p='M'+n1(cx-rx-1.5)+' '+(cy+2);const N=9;
    for(let i=0;i<=N;i++){const a=Math.PI-(i/N)*Math.PI,r=(i%2?rx+7:rx+2.5),ry2=(i%2?ry+7:ry+2.5);p+='L'+n1(cx+Math.cos(a)*r)+' '+n1(cy-2-Math.sin(a)*ry2)}
    p+='L'+n1(cx+rx+1.5)+' '+(cy+2)+'L'+n1(cx+rx-1.6)+' '+(cy-3)+'L'+n1(cx+5)+' '+n1(T+6)+'L'+n1(cx+1)+' '+n1(T+9)+'L'+n1(cx-4)+' '+n1(T+6)+'L'+n1(cx-rx+1.6)+' '+(cy-3)+'Z';
    return '<path d="'+p+'" fill="'+hc+'"/>';
  }
  let h='<path d="'+cap+'" fill="'+hc+'"/><path d="M'+n1(cx-5)+' '+n1(T-2)+'Q'+n1(cx+2)+' '+n1(T-3.5)+' '+n1(cx+8)+' '+n1(T)+'" stroke="'+porLt(hc,.25)+'" stroke-width="1" fill="none" opacity=".6"/>';
  if(style==='long')h+='<path d="M'+n1(cx-rx-1.2)+' '+(cy+2)+'C'+n1(cx-rx-2)+' '+(cy+10)+' '+n1(cx-rx-1)+' '+(cy+16)+' '+n1(cx-rx+1.5)+' '+(cy+22)+'L'+n1(cx-rx+1.4)+' '+(cy-2)+'ZM'+n1(cx+rx+1.2)+' '+(cy+2)+'C'+n1(cx+rx+2)+' '+(cy+10)+' '+n1(cx+rx+1)+' '+(cy+16)+' '+n1(cx+rx-1.5)+' '+(cy+22)+'L'+n1(cx+rx-1.4)+' '+(cy-2)+'Z" fill="'+hc+'"/>';
  if(style==='topknot'&&!hat)h+='<circle cx="'+cx+'" cy="'+n1(T-7)+'" r="5.4" fill="'+hc+'"/><rect x="'+n1(cx-3.4)+'" y="'+n1(T-3.6)+'" width="6.8" height="2.2" rx="1" fill="#d9b24a"/>';
  return h;
}
function porBeard(style,g,hc){
  if(style==='none')return '';
  const {cx,cy,rx,ry,jaw}=g,B=cy+ry,len=style==='long'||style==='braided'?(g===POR_GEO.dwarf?24:18):5,w=jaw+(g===POR_GEO.dwarf?4:2);
  const p='M'+n1(cx-rx+.6)+' '+(cy+1)+'C'+n1(cx-rx)+' '+n1(cy+ry*.9)+' '+n1(cx-w)+' '+n1(B+len*.6)+' '+cx+' '+n1(B+len)+
    'C'+n1(cx+w)+' '+n1(B+len*.6)+' '+n1(cx+rx)+' '+n1(cy+ry*.9)+' '+n1(cx+rx-.6)+' '+(cy+1)+
    'L'+n1(cx+rx-3)+' '+(cy+2)+'C'+n1(cx+rx-3)+' '+(cy+9)+' '+(cx+5)+' '+(cy+9.5)+' '+cx+' '+(cy+9.5)+'C'+(cx-5)+' '+(cy+9.5)+' '+n1(cx-rx+3)+' '+(cy+9)+' '+n1(cx-rx+3)+' '+(cy+2)+'Z';
  if(style==='stubble')return '<path d="'+p+'" fill="'+hc+'" opacity=".32"/>';
  const hd=porDk(hc,.2);
  let h='<path d="'+p+'" fill="'+hc+'"/>';
  if(len>6)h+='<path d="M'+(cx-4)+' '+n1(B+2)+'Q'+(cx-3)+' '+n1(B+len*.6)+' '+cx+' '+n1(B+len-2)+'M'+(cx+4)+' '+n1(B+2)+'Q'+(cx+3)+' '+n1(B+len*.6)+' '+cx+' '+n1(B+len-2)+'" stroke="'+hd+'" stroke-width=".9" fill="none"/>';
  if(style==='braided')h+='<rect x="'+(cx-5)+'" y="'+n1(B+len*.45)+'" width="10" height="2.6" rx="1.2" fill="#d9b24a"/><rect x="'+(cx-3.4)+'" y="'+n1(B+len*.72)+'" width="6.8" height="2.4" rx="1.1" fill="#d9b24a"/>';
  h+='<path d="M'+(cx-7)+' '+(cy+11)+'Q'+(cx-3)+' '+(cy+7.6)+' '+cx+' '+(cy+9.3)+'Q'+(cx+3)+' '+(cy+7.6)+' '+(cx+7)+' '+(cy+11)+'Q'+cx+' '+(cy+10)+' '+(cx-7)+' '+(cy+11)+'Z" fill="'+hd+'"/>';
  return h;
}
/* ---------- the whole portrait ---------- */
/* ---------- the whole portrait ---------- */
const POR_CACHE=new Map();
function portraitSVG(p,mode,label){
  p=p||{};mode=mode||'bust';
  const look=lookClean(p.look),dr=(p.race==='dragonborn'&&typeof DRAGON_COL!=='undefined'&&DRAGON_COL[p.dragon])?p.dragon:'',mood=porMoodClean(p.mood),key=JSON.stringify([p.race,p.cls,look,mode,dr,mood]);
  const race=POR_GEO[p.race]?p.race:'human',g=POR_GEO[race];
  let inner=POR_CACHE.get(key);
  if(!inner){
    const cls=POR_ART.cls.includes(p.cls)?p.cls:'',X=POR_CLS[cls]||{};
    let skin=porCol(LOOK_SKIN,look.skin);
    if(g.tint)skin=porMix(skin,g.tint[0],g.tint[1]);
    if(g.scales)skin=DRAGON_COL[dr]||DRAGON_COL.none;
    const sd=porDk(skin,.18),hc=porCol(LOOK_HAIRC,look.hairColor),acc=porCol(LOOK_ACC,look.accent);
    const beard=look.beard==='auto'?g.beard:look.beard,hat=cls==='wizard'||cls==='rogue'||cls==='bard';
    const {cx,cy,rx,ry,eye}=g,dw=race==='dwarf',db=!!g.scales;
    let h=porBg(look.bg);
    if(!POR_ART.race.includes(p.race)){ /* race not drawn yet (or none chosen): a clearly marked grey stand-in */
      h+='<path d="'+porTorso(g)+'" fill="#4b5560" stroke="#9aa5af" stroke-width="1.2" stroke-dasharray="3 2"/><path d="'+porHead(g)+'" fill="#59646f" stroke="#9aa5af" stroke-width="1.2" stroke-dasharray="3 2"/><text x="'+g.cx+'" y="'+(g.cy+9)+'" text-anchor="middle" font-size="26" font-weight="700" fill="#cfd6dc" font-family="sans-serif">?</text>';
    }else{
    let f=porRaceBack(g,skin,sd);
    f+=porGearBack(cls,g,acc,skin);
    f+='<rect x="'+n1(cx-g.neck/2)+'" y="'+(cy+ry-8)+'" width="'+g.neck+'" height="'+(g.shY-(cy+ry)+12)+'" fill="'+sd+'"/>';
    f+=porOutfit(cls,g,acc,skin);
    if(!db)f+=porHairBack(look.hair,g,hc);
    f+=porEars(g,sd,dw);
    f+='<path d="'+porHead(g)+'" fill="'+skin+'"/>';
    f+='<path d="M'+n1(cx-rx+2)+' '+(cy+6)+'C'+n1(cx-rx+3)+' '+n1(cy+ry*.8)+' '+(cx-4)+' '+n1(cy+ry-.5)+' '+cx+' '+n1(cy+ry-.5)+'C'+(cx-6)+' '+n1(cy+ry-2)+' '+n1(cx-rx+4)+' '+(cy+12)+' '+n1(cx-rx+2)+' '+(cy+6)+'Z" fill="'+sd+'" opacity=".55"/>';
    if(mood==='bad'||mood==='down')f+='<path d="'+porHead(g)+'" fill="#dfe6ee" opacity="'+(mood==='down'?'.34':'.22')+'"/>'; /* pale face */
    /* face */
    if(db){
      f+=porDragonFace(g,skin,mood);
      f+=X.face?X.face(g,skin):'';
    }else{
      const ey=cy+1,bc=look.hair==='bald'&&look.beard==='none'?porDk(skin,.45):porDk(hc,.15);
      const thick=dw||g.brow,er=g.eyeR||(dw?[1.9,1.6]:[1.7,2.1]);
      const mb=porMoodBrow(mood,null);
      [-1,1].forEach(s=>{
        const x=cx+s*eye;
        f+=porMoodEye(mood,x,ey,er[0])||('<ellipse cx="'+x+'" cy="'+ey+'" rx="'+er[0]+'" ry="'+er[1]+'" fill="'+(g.eyeCol||'#1b1410')+'"/>'+(g.eyeCol?'<circle cx="'+x+'" cy="'+ey+'" r=".85" fill="#1b1410"/>':'')+'<circle cx="'+n1(x+.55)+'" cy="'+n1(ey-.7)+'" r=".55" fill="#fff"/>');
        f+=porMoodLid(mood,x,ey,er[0],er[1],skin);
        f+='<path d="M'+n1(x-s*2.8)+' '+n1(ey-(mb?mb[0]:(thick?3.6:4.2)))+'L'+n1(x+s*2.8)+' '+n1(ey-(mb?mb[1]:(g.browUp||4.8)))+'" stroke="'+bc+'" stroke-width="'+(thick?2.6:1.6)+'" stroke-linecap="round"/>';
      });
      if(dw)f+='<ellipse cx="'+cx+'" cy="'+(cy+6.5)+'" rx="3.9" ry="3.2" fill="'+porDk(skin,.1)+'"/><ellipse cx="'+(cx-1)+'" cy="'+(cy+5.3)+'" rx="1.4" ry=".9" fill="#fff" opacity=".2"/>';
      else if(g.nose==='big')f+='<ellipse cx="'+cx+'" cy="'+(cy+6.6)+'" rx="4.5" ry="3.7" fill="'+porMix(skin,'#d0605a',.22)+'"/><ellipse cx="'+(cx-1.2)+'" cy="'+(cy+5.3)+'" rx="1.5" ry="1" fill="#fff" opacity=".28"/>';
      else f+='<path d="M'+cx+' '+(cy+1.5)+'L'+(cx-1.7)+' '+(cy+7.4)+'Q'+cx+' '+(cy+8.6)+' '+(cx+1.5)+' '+(cy+7.6)+'" stroke="'+porDk(skin,.3)+'" stroke-width="1" fill="none" stroke-linecap="round"/>';
      f+='<circle cx="'+(cx-eye-1)+'" cy="'+(cy+7)+'" r="'+(g.cheeks?3.2:2.4)+'" fill="#d0605a" opacity="'+(g.cheeks?'.3':'.14')+'"/><circle cx="'+(cx+eye+1)+'" cy="'+(cy+7)+'" r="'+(g.cheeks?3.2:2.4)+'" fill="#d0605a" opacity="'+(g.cheeks?'.3':'.14')+'"/>';
      f+=X.face?X.face(g,skin):'';
      f+=porBeard(beard,g,hc);
      const mcol=beard!=='none'&&beard!=='stubble'?'#2a1a14':'#7a3a30';
      f+=porMoodMouth(mood,cx,cy,mcol)||('<path d="M'+(cx-2.8)+' '+(cy+12)+'Q'+cx+' '+(cy+13.4)+' '+(cx+2.8)+' '+(cy+12)+'" stroke="'+mcol+'" stroke-width="1.2" fill="none" stroke-linecap="round"/>');
      if(g.tusks)f+=porTusks(g);
      f+=porHairFront(look.hair,g,hc,hat);
    }
    if(db)f+=porCrest(g,skin);
    f+=porHat(cls,g,acc,skin);
    f+=porMoodExtra(mood,g,skin);
    if(g.horns)f+=porHorns(g);
    if(cls==='fighter'){ /* round shield in front */
      const sx=g.shL+9;
      f+='<circle cx="'+sx+'" cy="96" r="17" fill="#5d4532" stroke="#a8b1ba" stroke-width="2.6"/><path d="M'+(sx-17)+' 96H'+(sx+17)+'" stroke="'+acc+'" stroke-width="5"/><circle cx="'+sx+'" cy="96" r="4" fill="#c9d1d9" stroke="#4b535c" stroke-width=".8"/>';
    }
    if(X.front)f+=X.front(g,acc,skin);
    /* short folk are drawn smaller so the empty space above their heads shows their stature */
    h+=g.sc?'<g transform="matrix('+g.sc+' 0 0 '+g.sc+' '+n1(cx*(1-g.sc))+' '+n1(100*(1-g.sc))+')">'+f+'</g>':f;
    }
    if(mood==='down')h+='<rect width="100" height="100" fill="#1b2430" opacity=".3"/>'; /* defeated: dimmed */
    inner=h;
    if(POR_CACHE.size>400)POR_CACHE.clear();
    POR_CACHE.set(key,inner);
  }
  const s=g.sc||1,cr=g.crop||[27,9,54],cyT=100+(g.cy-100)*s,ryT=g.ry*s;
  const vb=mode==='head'?n1(g.cx-cr[0])+' '+n1(cyT-ryT-cr[1])+' '+cr[2]+' '+cr[2]:'0 0 100 100';
  const vv=vb.split(' ').map(Number),ph=!porHasArt(p);
  const badge=ph?'<circle cx="'+n1(vv[0]+vv[2]-7)+'" cy="'+n1(vv[1]+7)+'" r="6" fill="#e0a52f" stroke="#2a1d05" stroke-width=".8"/><text x="'+n1(vv[0]+vv[2]-7)+'" y="'+n1(vv[1]+10.6)+'" text-anchor="middle" font-size="9.5" font-weight="700" fill="#2a1d05" font-family="sans-serif">!</text>':'';
  return '<svg class="por'+(ph?' ph':'')+'" viewBox="'+vb+'" role="img" aria-label="'+esc((label||'Character portrait')+(ph?'. '+porNote(p):''))+'" preserveAspectRatio="xMidYMid slice">'+inner+badge+'</svg>';
}
/* ---------- where the portrait data comes from ---------- */
function porFromState(){return {race:S.race,cls:S.cls,look:S.look,dragon:S.dragon,mood:'normal'}}
function porFromChoices(ch){ch=ch||{};return {race:ch.race,cls:ch.cls,look:ch.look,dragon:ch.dragon}}
function porKeyByName(map,name){name=String(name||'').toLowerCase();const k=Object.keys(map).find(k=>map[k].name.toLowerCase()===name);return k||Object.keys(map).find(k=>name.indexOf(map[k].name.toLowerCase().split(' (')[0])===0)||''}
function porFromCampaign(c){
  const ch=c&&c.character||{};
  const it=c&&typeof LIB!=='undefined'?LIB.items.find(x=>x.id===c.charId):null;
  const mood=porMoodFor(c);
  if(ch.portrait&&typeof ch.portrait==='object')return {mood:mood,race:ch.portrait.race,cls:ch.portrait.cls,look:ch.portrait,dragon:ch.portrait.dragon||(it&&it.choices&&it.choices.dragon)||''};
  if(it&&it.choices)return Object.assign(porFromChoices(it.choices),{mood:mood});
  return {race:porKeyByName(RACES,ch.race),cls:porKeyByName(CLASSES,ch.class),look:{},dragon:'',mood:mood};
}
function porHasArt(p){return POR_ART.race.includes(p.race)&&POR_ART.cls.includes(p.cls)}
function porNote(p){ /* empty when the portrait is fully drawn */
  const r=RACES[p.race],k=CLASSES[p.cls];
  if(!p.race||!r)return 'Choose a race to start your portrait. A grey placeholder is shown until then.';
  if(!POR_ART.race.includes(p.race))return 'The '+r.name+' portrait is not drawn yet, so this grey placeholder is shown. Your portrait choices are saved and will be used once it is drawn.';
  if(!p.cls||!k)return 'Choose a class to add an outfit. A grey placeholder outfit is shown until then.';
  if(!POR_ART.cls.includes(p.cls))return 'The '+k.name+' outfit is not drawn yet, so a grey placeholder outfit is shown. Your portrait choices are saved and will be used once it is drawn.';
  return '';
}
function porLabel(p){const r=RACES[p.race],k=CLASSES[p.cls];return 'Portrait: '+[r&&r.name,k&&k.name].filter(Boolean).join(' ')}

/* ---------- the look editor (creator, Details step) ---------- */
function lookEditorHTML(){
  const L=S.look,p=porFromState();
  const sw=(k,list)=>'<div class="swatches" role="group">'+list.map(x=>'<button type="button" class="swatch" data-act="look" data-k="'+k+'" data-v="'+x[0]+'" aria-pressed="'+(L[k]===x[0])+'" style="--c:'+x[1]+'" title="'+esc(x[2])+'" aria-label="'+esc(x[2])+'"></button>').join('')+'</div>';
  const ch=(k,list)=>'<div class="chips">'+list.map(x=>chip('look',x[0],x[1],L[k]===x[0],false,'',' data-k="'+k+'"')).join('')+'</div>';
  const pn=porNote(p),note=pn?'<p class="pornote" role="status"><b>Placeholder.</b> '+esc(pn)+'</p>':'';
  const dn=p.race==='dragonborn'?'<p class="small muted" role="note">Dragonborn have no hair or beard, and the scale colour follows your draconic ancestry'+(S.dragon?' ('+esc(S.dragon)+').':'. Choose it on the Race step. Until then the scales are grey.')+'</p>':'';
  return '<section class="lookbox" aria-label="Portrait"><div class="lookprev">'+portraitSVG(p,'bust',porLabel(p))+'</div><div class="lookopts">'+
    '<div class="rndtop"><h3>Portrait</h3><button type="button" class="btn" data-act="lookrnd">'+ICO_DICE+'<span>Randomize look</span></button></div>'+note+'<div class="porsaverow">'+porSaveBtn()+'</div>'+
    '<div class="field"><span class="lbl">Skin</span>'+sw('skin',LOOK_SKIN)+'</div>'+
    '<div class="field"><span class="lbl">Hair style</span>'+ch('hair',LOOK_HAIR)+'</div>'+
    '<div class="field"><span class="lbl">Hair colour</span>'+sw('hairColor',LOOK_HAIRC)+'</div>'+
    '<div class="field"><span class="lbl">Beard</span>'+ch('beard',LOOK_BEARD)+'</div>'+
    '<div class="field"><span class="lbl">Outfit colour</span>'+sw('accent',LOOK_ACC)+'</div>'+
    '<div class="field"><span class="lbl">Background</span>'+ch('bg',LOOK_BG)+'</div></div></section>';
}
