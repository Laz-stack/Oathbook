/* Cover for spells: Dex save bonus (+2 / +5), not for other saves; total cover blocks targeting and areas */
import {f2Open} from './f2_head.mjs';
const H=[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['human','druid',{str:10,dex:14,con:13,int:12,wis:15,cha:8},'Wren']];
const {b,p,errs}=await f2Open({seed:+(process.argv[2]||7),heroes:H});
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&!ok?'\n       '+String(extra).slice(0,1600):''));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);const show=t=>console.log('       · '+t.join('\n       · '));
await E(async()=>{await lv3();
  const set=(n,c0,l1)=>{const sp=ch(n).spellcasting;sp.cantrips=c0;sp.firstLevelSpells=l1.map(x=>({name:x,prepared:true}))};
  set('Mira',['Fire Bolt'],['Magic Missile','Burning Hands','Thunderwave']);
  set('Hilda',['Sacred Flame'],['Bless','Healing Word','Cure Wounds']);
  await fight([{type:'orc'},{type:'orc'},{type:'orc'},{type:'orc'}]);DM.cur.combat.foes.forEach(x=>{x.hp=x.max=200});
  window.G=(cells)=>{const M=DM.cur.combat.map,g='.'.repeat(M.w*M.h).split('');cells.forEach(([x,y,ch])=>g[y*M.w+x]=ch);M.g=g.join('')};
  window.fresh=()=>{const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));cb.conc=null;['Mira','Hilda','Bram','Wren'].forEach(n=>{const s=st(n);if(s.slots)s.slots.used=0;if(s.slots2)s.slots2.used=0;s.hp=s.hpMax;s.cond=[]})};
  window.park=()=>{['e1','e2','e3','e4'].forEach((id,k)=>foeAt(id,0,k))}});

/* 1. Burning Hands: half cover (crate) +2, three-quarters (pillar) +5 on Dex saves, for an enemy and for an ally in the cone; total cover (wall) keeps one out */
let r=await E(async()=>{await toTurn('Mira');fresh();park();const c=DM.cur,cb=c.combat;
  place('Mira',4,4);place('Bram',7,3);place('Hilda',1,8);place('Wren',2,8);
  G([[5,4,'C'],[6,3,'P'],[6,5,'#'],[6,6,'#'],[7,6,'#'],[7,5,'#'],[8,6,'#']]);
  foeAt('e1',6,4);foeAt('e2',7,4);foeAt('e3',7,5);
  const M=cb.map,o={x:4,y:4,alt:0},cv=(x,y)=>mapCoverAt(M,o,{x,y,alt:0});
  f3Pick(c,'Burning Hands');DM.cui.area={dir:[1,0]};DM.cui.mm={sculpt:[]};const A=f3AreaHits(c,dmSpellInfo('Burning Hands'),DM.cui.area);
  const i=LL();cbUi('cbgo',{});
  return {cov:{e1:cv(6,4).label,e2:cv(7,4).label,Bram:cv(7,3).label,e3:cv(7,5).label},inArea:{foes:A.foes.map(f=>f.name),heroes:A.heroes.map(id=>pbName(c,id))},cells:A.cells.map(q=>q.x+','+q.y),lines:logFrom(i),err:DM.cuiErr}});
console.log('  cover from the cone origin:',JSON.stringify(r.cov));console.log('  hit by the cone:',JSON.stringify(r.inArea));show(r.lines);
const L=r.lines.join(' | ');
const covOK=(who,lab,b)=>{const m=L.match(new RegExp(who+'[^;|]*?Dexterity save[^;|]*?\\+ '+b+' '+lab+' = (\\d+) vs DC'));return !!m};
ck(r.cov.e1==='half cover'&&covOK('Orc 1','half cover',2),'Burning Hands: Orc 1 behind a crate (half cover) gets +2 on its Dexterity save',L);
ck(r.cov.e2==='half cover'&&covOK('Orc 2','half cover',2),'Burning Hands: Orc 2 (half cover too) also gets +2',L);
ck(r.cov.Bram==='three-quarters cover'&&/Bram \(friendly fire\): Dexterity save \(Burning Hands\)[^;|]*\+ 5 three-quarters cover = \d+ vs DC/.test(L),'Burning Hands: Bram (ally) behind a pillar gets +5 on his Dexterity save (friendly fire)',L);

/* 1b. total cover: a creature inside the cone but walled off from its origin is not reached */
r=await E(async()=>{const c=DM.cur,cb=c.combat;cb.pc.act=false;fresh();park();place('Mira',4,4);place('Bram',7,3);
  G([[6,3,'#'],[6,4,'#'],[6,5,'#']]);foeAt('e3',7,4);foeAt('e1',5,4);
  const M=cb.map,cv=mapCoverAt(M,{x:4,y:4,alt:0},{x:7,y:4,alt:0}).label,cvB=mapCoverAt(M,{x:4,y:4,alt:0},{x:7,y:3,alt:0}).label;
  f3Pick(c,'Burning Hands');DM.cui.area={dir:[1,0]};DM.cui.mm={sculpt:[]};const A=f3AreaHits(c,dmSpellInfo('Burning Hands'),DM.cui.area);
  const inCone=A.cells.some(q=>q.x===7&&q.y===4);const i=LL();cbUi('cbgo',{});
  return {cv,cvB,inCone,foes:A.foes.map(f=>f.name),heroes:A.heroes.map(id=>pbName(c,id)),lines:logFrom(i),err:DM.cuiErr}});
console.log('  Orc 3 square in the cone:',r.inCone,'| Orc 3:',r.cv,'| Bram:',r.cvB,'| reached:',JSON.stringify(r.foes.concat(r.heroes)));show(r.lines);
ck(r.inCone&&r.cv==='total cover'&&!r.foes.includes('Orc 3')&&!r.lines.some(t=>/Orc 3/.test(t))&&r.foes.includes('Orc 1'),'Burning Hands: Orc 3 is inside the cone but behind a full wall (total cover), so the fire does not reach it; Orc 1 in the open is hit',JSON.stringify(r));
ck(r.cvB!=='total cover'||!r.heroes.includes('Bram'),'Burning Hands: an ally with total cover is not reached either',JSON.stringify(r));

/* 2. Thunderwave (Constitution save): cover gives no bonus */
r=await E(async()=>{const c=DM.cur,cb=c.combat;cb.pc.act=false;fresh();park();place('Mira',4,4);place('Bram',1,8);
  G([[5,3,'C'],[5,4,'C'],[5,5,'C']]);foeAt('e1',6,4);
  const cv=mapCoverAt(cb.map,{x:4,y:4,alt:0},{x:6,y:4,alt:0}).label;
  f3Pick(c,'Thunderwave');DM.cui.area={dir:[1,0]};DM.cui.mm={sculpt:[]};const i=LL();cbUi('cbgo',{});return {cv,lines:logFrom(i),err:DM.cuiErr}});
show(r.lines);
ck(r.lines.some(t=>/Orc 1 Constitution save: [^;]*= \d+ vs DC/.test(t))&&!r.lines.some(t=>/Constitution save[^;]*cover/.test(t)),'Thunderwave: Orc 1 has '+r.cv+' but gets no bonus, because the save is Constitution, not Dexterity',r.lines.join(' | ')+' '+r.err);

/* 3. Magic Missile: total cover blocks targeting; half cover does not stop it */
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();await toTurn('Mira');fresh();park();const c=DM.cur,cb=c.combat;place('Mira',2,4);
  G([[5,2,'#'],[5,3,'#'],[5,4,'#'],[5,5,'#'],[5,6,'#'],[3,8,'C']]);foeAt('e1',7,4);foeAt('e2',4,8);place('Bram',9,8);place('Hilda',1,1);place('Wren',0,8);
  const cv1=mapCover(c,'pc','e1').label,cv2=mapCover(c,'pc','e2').label;
  f3Pick(c,'Magic Missile');const i=LL();DM.cuiErr='';cbUi('cbpick',{k:'tgt',v:'e1'});cbUi('cbgo',{});const e1=DM.cuiErr,l1=logFrom(i),act1=cb.pc.act;
  f3Pick(c,'Magic Missile');const j=LL();DM.cuiErr='';cbUi('cbpick',{k:'tgt',v:'e2'});cbUi('cbgo',{});return {cv1,cv2,e1,l1,act1,l2:logFrom(j),e2:DM.cuiErr}});
console.log('  Orc 1:',r.cv1,'| Orc 2:',r.cv2);show([r.e1||'(no message)'].concat(r.l2));
ck(r.cv1==='total cover'&&/total cover/.test(r.e1)&&!r.l1.some(t=>/You cast Magic Missile/.test(t))&&!r.act1,'Magic Missile: Orc 1 behind a full wall cannot be targeted, and nothing is spent',r.e1+' '+r.l1.join(' | '));
ck(r.cv2==='half cover'&&r.l2.some(t=>/You cast Magic Missile/.test(t)&&/Orc 2/.test(t)),'Magic Missile: Orc 2 behind a crate (half cover) is still hit (cover only blocks it when total)',r.e2+' '+r.l2.join(' | '));

/* 4. Ally spells: total cover blocks Bless and Healing Word on a hero behind a wall */
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();await toTurn('Hilda');fresh();park();const c=DM.cur,cb=c.combat;place('Hilda',2,4);place('Bram',7,4);place('Mira',3,4);place('Wren',2,5);
  G([[5,2,'#'],[5,3,'#'],[5,4,'#'],[5,5,'#'],[5,6,'#']]);st('Bram').hp=5;
  const cv=mapCoverAt(cb.map,mapTok(c,'pc'),mapTok(c,nm('Bram'))).label;
  f3Pick(c,'Bless');DM.cui.aids=[nm('Bram')];DM.cuiErr='';const i=LL();cbUi('cbgo',{});const eb=DM.cuiErr,lb=logFrom(i);
  const hw=pbHealAlly(c,'Healing Word',nm('Bram'));
  return {cv,eb,lb,hw,act:cb.pc.act,bonus:cb.pc.bonus,slots:st('Hilda').slots.used}});
show([r.eb,r.hw]);
ck(r.cv==='total cover'&&/total cover/.test(r.eb)&&!r.lb.some(t=>/You cast Bless/.test(t))&&/total cover/.test(r.hw)&&!r.act&&!r.bonus&&r.slots===0,'Bless and Healing Word: Bram behind a full wall cannot be targeted, and no slot or action is spent',JSON.stringify(r));

ck(!errs.length,'no page errors',errs.join('\n'));
console.log(bad?'FAILS '+bad:'ALL OK');await b.close();process.exit(bad?1:0);
