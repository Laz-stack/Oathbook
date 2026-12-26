/* Spells part 3b (b): Stinking Cloud, Sleet Storm, Plant Growth, Daylight, Magic Circle, Wind Wall; save, DM, Auto */
import {f13Open} from './f13_head.mjs';
const H=[['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['human','druid',{str:10,dex:14,con:13,int:12,wis:15,cha:8},'Wren'],['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['halfling','rogue',{str:8,dex:15,con:14,int:12,wis:10,cha:13},'Pip']];
const {b,p,errs,URL}=await f13Open(+(process.argv[2]||7),H);
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2400):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
await E(async()=>{await lvTo(5);set3('Hilda',['Spirit Guardians','Magic Circle']);set3('Wren',['Call Lightning','Sleet Storm','Plant Growth','Wind Wall','Daylight']);set3('Mira',['Stinking Cloud','Sleet Storm']);
  const sp=ch('Mira').spellcasting;if(!sp.secondLevelSpells.some(s=>s.name==='Darkness'))sp.secondLevelSpells.push({name:'Darkness',prepared:true});
  {const o=fxPcTurnStart;fxPcTurnStart=function(c){if(window.QS&&c.combat&&pbName(c,c.combat.mount)===window.QS.n){F2.q=window.QS.q;window.QS=null}return o.apply(this,arguments)}}
  window.only=(ids)=>{DM.cur.combat.foes.forEach(f=>{if(!ids.includes(f.id))f.status='dead'})};
  window.G=(cells)=>{const M=DM.cur.combat.map,g='.'.repeat(M.w*M.h).split('');cells.forEach(([x,y,ch])=>g[y*M.w+x]=ch);M.g=g.join('')};
  /* Magic Circle before the fight (Hilda, against undead) */
  const c=DM.cur;window.mc0={e:f14CircleCast(c,nm('Hilda'),'undead'),s3:pbSt(c,nm('Hilda')).slots3.used,m:JSON.stringify(pbSt(c,nm('Hilda')).mcircle)};
  c.settings.difficulty='hard';await fight([{type:'bandit'},{type:'cultist'},{type:'skeleton'},{type:'stirge'},{type:'guard'}]);foes(60);park();place('Hilda',0,2);place('Wren',0,4);place('Mira',0,6);place('Pip',0,8)});

/* ===== Magic Circle ===== */
let r=await E(async()=>{const c=DM.cur,cb=c.combat,z=f6Zs(c,'circle')[0];const a={mc0:window.mc0,z:z?{t:z.t,n:z.cells.length,by:pbName(c,z.by)}:null};
  await toTurn('Hilda');a.inFight=(f3Pick(c,'Magic Circle'),cbUi('cbgo',{}),DM.cuiErr);popClose({now:true});return a});
ck(!r.mc0.e&&r.mc0.s3===1&&/"t":"undead"/.test(r.mc0.m)&&r.z&&r.z.t==='undead'&&r.z.by==='Hilda'&&/1 minute to cast/.test(r.inFight||''),'Magic Circle: cast before the fight (1 minute, a 3rd-level slot); when the fight starts it surrounds Hilda; casting it in a fight is refused',JSON.stringify(r),'circle');
r=await E(async()=>{const c=DM.cur,cb=c.combat,M=cb.map;foes(60);only(['e3','e5']);const z=f6Zs(c,'circle')[0];const P=mapTok(c,nm('Hilda'));
  /* move the circle under Hilda where she stands now */
  z.cells=f14AuraCells(c,P,10);foeAt('e3',P.x+5,P.y);foeAt('e5',P.x+5,P.y+1);const dead=['Wren','Mira','Pip'];dead.forEach(n=>pbWith(c,nm(n),()=>{c.state.death={s:0,f:3,stable:false,dead:true}}));
  const i=LL();cb.plans.e3={action:'attack',attack:'Shortsword',move:'advance'};foeGo('e3',nm('Hilda'),'Shortsword','advance');await idle();const a={L:lines(i),in:z.cells.includes(f6Key(M,fo('e3'))),d:mapDist(P,fo('e3'))};
  const j=LL();Q(15,15);foeGo('e3',nm('Hilda'),'Shortbow','hold');await idle();a.L2=lines(j);
  const k=LL();foeGo('e5',nm('Hilda'),null,'advance');await idle();a.L3=lines(k);a.g=mapDist(P,fo('e5'));dead.forEach(n=>pbWith(c,nm(n),()=>{c.state.death={s:0,f:0,stable:false,dead:false};c.state.hp=c.state.hpMax}));return a});
ck(!r.in&&r.d>5&&!r.L.some(t=>/Skeleton attacks/.test(t)&&/Shortsword/.test(t)),'The Skeleton (undead) cannot walk into the circle: it stops outside and cannot reach Hilda with its sword',JSON.stringify(r).slice(0,1200),'circle');
ck(r.L2.some(t=>/Skeleton attacks .*Shortbow: d20 with disadvantage \(Magic Circle\)/.test(t)),'Its shortbow attack on Hilda inside the circle has disadvantage (Magic Circle)',r.L2.join(' | '),'circle');
ck(r.g<=5,'A Guard (not undead) walks into the circle normally',JSON.stringify(r.g)+' '+r.L3.join(' | '),'circle');

/* ===== Stinking Cloud ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;cb.map.zones=[];await toTurn('Mira');fresh();foes(60);only(['e1','e3']);place('Mira',0,6);place('Pip',6,5);place('Hilda',0,0);foeAt('e1',6,4);foeAt('e3',7,4);
  const x=pick('Stinking Cloud',{area:{pt:{x:6,y:4}}});const a={err:x.err,L:lines(x.i),conc:cb.conc&&cb.conc.spell,fog:f3InFog(c,{x:6,y:4})};
  const i=LL();Q(1);foeGo('e1',nm('Pip'));await idle();a.L2=lines(i);const j=LL();foeGo('e3',nm('Pip'),'Shortsword','hold');await idle();a.L3=lines(j);return a});
ck(!r.err&&r.conc==='Stinking Cloud'&&r.fog&&r.L.some(t=>/Careful: .*Pip.*inside too/.test(t)),'Stinking Cloud: a 20-ft cloud nobody can see in (heavily obscured); Pip and Hilda are inside too (friendly fire); concentration',JSON.stringify(r).slice(0,1200),'stink');
ck(r.L2.some(t=>/Stinking Cloud: Bandit starts its turn in the cloud: Constitution save: d20 \[1\].*retching/.test(t))&&!r.L2.some(t=>/Bandit attacks/.test(t)),'The Bandit starts its turn inside: Constitution save 1, it spends its action retching (no attack)',r.L2.join(' | '),'stink');
ck(r.L3.some(t=>/Skeleton starts its turn in the cloud, but poison does not affect it/.test(t)),'The Skeleton is immune to poison: not affected',r.L3.join(' | '),'stink');
r=await E(async()=>{const c=DM.cur,cb=c.combat;only(['e3']);const i=LL();window.QS={n:'Pip',q:[2]};await toTurn('Pip');const a={L:lines(i,/Stinking/),act:cb.pc.act,mv:cbMoveLeft(c),atk:(place('Pip',6,4),cbAttack(c,c.character.attacks[0].name,'e3','normal','action'))};
  place('Pip',0,9);place('Hilda',6,3);window.QS={n:'Hilda',q:[2,15]};const j=LL();cbUi('cb',{v:'end'});await idle();await toTurn('Hilda');a.L2=lines(j,/Stinking/);a.hact=cb.pc.act;return a});
ck(r.L.some(t=>/Stinking Cloud: Pip starts the turn in the cloud: Constitution save.*\[2\].*No action this turn/.test(t))&&r.act&&r.mv>0&&/already used your action/i.test(r.atk),'Pip starts his turn in the cloud and fails (2): no action this turn, but he can still move',JSON.stringify(r),'stink');
ck(r.L2.some(t=>/Constitution save \(Stinking Cloud\): d20 with advantage \[2, 15\]/.test(t))&&!r.hact,'Hilda (a dwarf) saves with advantage (Dwarven Resilience against poison) and keeps her action',r.L2.join(' | '),'stink');
r=await E(async()=>{const c=DM.cur,cb=c.combat;W9('Mira',c=>cbEndConc(c,'test'));return f6Zs(c,'stink').length});
ck(r===0,'Mira’s concentration ends: the cloud is gone',String(r),'stink');

/* ===== Sleet Storm ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Wren');fresh();foes(60);only(['e1','e5']);place('Wren',0,4);place('Hilda',8,1);place('Pip',0,9);place('Mira',0,0);foeAt('e1',9,4);foeAt('e5',10,5);
  const x=pick('Sleet Storm',{area:{pt:{x:11,y:5}}});const M=cb.map,z=f6Zs(c,'sleet')[0];const a={err:x.err,L:lines(x.i),n:z&&z.cells.length,diff:mapAt(M,9,5),fog:f3InFog(c,{x:9,y:4})};
  const i=LL();Q(1);foeGo('e1',nm('Hilda'),null,'hold');await idle();a.L2=lines(i);a.prone=fo('e1').cond.includes('prone');
  /* a hero concentrating inside: Hilda with Spirit Guardians */
  W9('Hilda',c=>{c.combat.conc={spell:'Spirit Guardians'}});const j=LL();window.QS={n:'Hilda',q:[20,1]};cbUi('cb',{v:'end'});await idle();await toTurn('Hilda');a.L3=lines(j,/Sleet/);a.hc=cb.conc;
  return a});
ck(!r.err&&r.diff==='~'&&r.fog&&r.L.some(t=>/Sleet Storm/.test(t)),'Sleet Storm: a 40-ft-radius area that is difficult terrain and heavily obscured',JSON.stringify(r).slice(0,900),'sleet');
ck(r.L2.some(t=>/Sleet Storm: Bandit starts its turn in the sleet: Dexterity save: d20 \[1\].*falls prone/.test(t))&&r.L2.some(t=>/Bandit stands up \(half its movement\)/.test(t)),'The Bandit starts its turn in the sleet: Dexterity save 1, it falls prone (and spends half its movement to stand up)',r.L2.join(' | '),'sleet');
ck(r.L3.some(t=>/Hilda starts the turn in the sleet: Dexterity save.*\[20\].*SUCCESS/.test(t))&&r.L3.some(t=>/tests Hilda’s concentration: Constitution save.*\[1\].*FAILURE/.test(t))&&!r.hc,'Hilda starts her turn in the sleet: Dexterity save 20 (stays up); her concentration save fails (1), so her spell ends',r.L3.join(' | '),'sleet');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Pip');Object.assign(cb.pc,cbFresh(c));const M=cb.map,z=f6Zs(c,'sleet')[0];place('Pip',0,9);
  let tgt=null;for(let x=1;x<M.w&&!tgt;x++){if(z.cells.includes(9*M.w+x))tgt={x,y:9}}place('Pip',tgt.x-1,9);const i=LL();Q(2);const e=cbMapPcMove(c,Math.min(M.w-1,tgt.x+1),9);const P=mapTok(c,'pc');
  return {e,tgt,L:lines(i,/Sleet/),at:[P.x,P.y],prone:c.state.cond.includes('prone')}});
ck(r.L.some(t=>/Pip walks into the sleet: Dexterity save.*\[2\].*fell prone/.test(t))&&r.prone&&r.at[0]===r.tgt.x,'Pip walks into the sleet: the app stops him at the edge, he fails (2), falls prone and stops there',JSON.stringify(r),'sleet');
r=await E(async()=>{const c=DM.cur;W9('Wren',c=>cbEndConc(c,'test'));pbWith(c,nm('Pip'),()=>{c.state.cond=[]});return f6Zs(c,'sleet').length});
ck(r===0,'Wren’s concentration ends: the sleet is gone',String(r),'sleet');

/* ===== Plant Growth ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Wren');fresh();foes(60);only(['e1','e4']);place('Wren',0,4);foeAt('e1',8,4);foeAt('e4',9,6);
  cb.map.kind='cave';const cave=(f3Pick(c,'Plant Growth'),DM.cui.area={pt:{x:6,y:4}},cbUi('cbgo',{}),DM.cuiErr);cb.map.kind='open';
  W9('Wren',c=>{c.combat.conc={spell:'Barkskin'}});const x=pick('Plant Growth',{area:{pt:{x:6,y:4}}});const a={cave,err:x.err,L:lines(x.i),conc:cb.conc&&cb.conc.spell};
  const opts=cbMapPcOptions(c);a.reach=Math.max(...Object.keys(opts).map(k=>mapDist(mapTok(c,'pc'),{x:k%cb.map.w,y:(k/cb.map.w)|0,alt:0})));a.cost=Object.values(opts).map(o=>o.cost).sort((x,y)=>x-y)[0];
  const f=fo('e1'),x0=f.x;foeGo('e1',nm('Wren'),null,'advance');await idle();a.moved=(x0-f.x)*5;const s=fo('e4'),sx=s.x,sy=s.y;foeGo('e4',nm('Wren'),null,'advance');await idle();a.flier=Math.max(Math.abs(sx-s.x),Math.abs(sy-s.y))*5;
  cb.conc=null;return a});
ck(/No plants here/.test(r.cave||'')&&!r.err&&r.conc==='Barkskin','Plant Growth needs plants (refused in a cave); it is not concentration (Wren keeps her other spell)',JSON.stringify(r).slice(0,600),'plant');
ck(r.cost===20&&r.reach===5,'Walking in it costs 20 ft per square: Wren (30 ft) can move only 5 ft',JSON.stringify(r).slice(0,600),'plant');
ck(r.moved<=10&&r.flier>10,'The Bandit crawls through the plants ('+r.moved+' ft); the flying Stirge is not slowed ('+r.flier+' ft)',JSON.stringify(r).slice(0,600),'plant');

/* ===== Daylight against Darkness ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;cb.map.zones=[];await toTurn('Mira');fresh();foes(60);only(['e1']);foeAt('e1',8,4);
  const x=pick('Darkness',{area:{pt:{x:7,y:4}}});const a={e1:x.err,dark:f6Zs(c,'dark').length,mc:cb.conc&&cb.conc.spell};
  await toTurn('Wren');Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;const y=pick('Daylight',{area:{pt:{x:6,y:4}}});a.e2=y.err;a.L=lines(y.i);a.dark2=f6Zs(c,'dark').length;a.mc2=W9('Mira',c=>c.combat.conc);a.wc=cb.conc;
  await toTurn('Mira');Object.assign(cb.pc,cbFresh(c));c.state.slots2.used=0;const z=pick('Darkness',{area:{pt:{x:7,y:4}}});a.e3=z.err;a.L3=lines(z.i);a.dark3=f6Zs(c,'dark').length;a.mc3=cb.conc;return a});
ck(!r.e1&&r.dark===1&&r.mc==='Darkness'&&!r.e2&&r.dark2===0&&!r.mc2&&r.L.some(t=>/Daylight ends the magical Darkness/.test(t)),'Daylight over Mira’s Darkness: the Darkness ends, and so does her concentration on it; Daylight is not concentration',JSON.stringify(r).slice(0,1500),'daylight');
ck(!r.e3&&r.dark3===0&&!r.mc3&&r.L3.some(t=>/Daylight is here: the new Darkness overlaps it and ends at once/.test(t)),'Darkness cast into the Daylight ends at once',r.L3.join(' | '),'daylight');

/* ===== Wind Wall ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;cb.map.zones=[];await toTurn('Wren');fresh();foes(60);only(['e1','e3','e4']);place('Wren',0,4);place('Hilda',2,4);place('Pip',1,6);foeAt('e1',5,4);foeAt('e3',8,4);foeAt('e4',8,7);fo('e4').alt=10;
  cb.map.zones.push({id:'zx',k:'stink',cells:[2*cb.map.w+5,2*cb.map.w+6],by:'nobody',conc:false});
  f3Pick(c,'Wind Wall');DM.cui.opt='ns';DM.cui.area={pt:{x:5,y:4}};const html=f3PanelHTML(c);const i=LL();Q(4,4,4, 1);cbUi('cbgo',{});const z=f6Zs(c,'wwall')[0];
  const a={err:DM.cuiErr,html:/East–west/.test(html)&&/North–south/.test(html),L:lines(i),cells:z&&z.cells.map(k=>(k%cb.map.w)+','+((k/cb.map.w)|0)),hp:fo('e1').hp,gas:f6Zs(c,'stink').length?f6Zs(c,'stink')[0].cells.length:0};
  const j=LL();foeGo('e3',nm('Hilda'),'Shortbow','hold');await idle();a.L2=lines(j);
  const s=fo('e4'),sx=s.x;foeGo('e4',nm('Hilda'),null,'advance');await idle();a.st=s.x;
  await toTurn('Pip');Object.assign(cb.pc,cbFresh(c));place('Pip',1,4);const bow=c.character.attacks.find(x=>/bow/i.test(x.name));a.bow=bow&&bow.name;a.shoot=bow?cbAttack(c,bow.name,'e3','normal','action'):'';return a});
ck(!r.err&&r.html&&r.cells&&r.cells.length===10&&r.cells.every(x=>x.startsWith('5,'))&&r.hp===48&&r.L.some(t=>/Wind Wall .*north–south.*3d8 \[4, 4, 4\] = 12 bludgeoning.*Bandit Strength save: d20 \[1\]/.test(t)),'Wind Wall (north–south, 10 squares): the Bandit in its line fails its Strength save, 3d8 = 12 bludgeoning',JSON.stringify(r).slice(0,1500),'wwall');
ck(r.gas===1,'The wall clears the Stinking Cloud square it crosses',String(r.gas),'wwall');
ck(!r.L2.some(t=>/Skeleton attacks .*Shortbow/.test(t))&&r.L2.some(t=>/Wind Wall would blow its shot aside|cannot attack/.test(t)),'The Skeleton cannot shoot Hilda across the wall (its arrows would miss), so it does not',r.L2.join(' | '),'wwall');
ck(r.st>5,'The tiny Stirge cannot fly across the wall (it stays east of it)',String(r.st),'wwall');
ck(!r.bow||/Wind Wall would blow your shot aside/.test(r.shoot),'Pip cannot shoot across the wall either'+(r.bow?' ('+r.bow+')':' (no bow)'),r.shoot,'wwall');

/* ===== the Dungeon Master; close and reopen mid-fight ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Hilda');Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;W9('Wren',c=>{c.combat.conc={spell:'Wind Wall'}});foes(60);only(['e1','e3']);const x=pick('Spirit Guardians',{});
  cb.map.zones.push({id:'zp',k:'plant',cells:[0,1,2],by:nm('Wren'),conc:false});dmSave();return {err:x.err,z:JSON.stringify(cb.map.zones),dm:f3Summary(c)}});
const snap=r.z;
ck(/Spirit Guardians from Hilda/.test(r.dm)&&/Wind Wall from Wren/.test(r.dm)&&/Plant Growth/.test(r.dm),'The Dungeon Master is told where each area is and what it does',r.dm.slice(0,900),'dm');
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(200);
r=await E(()=>{const c=DM.cur,cb=c.combat;return {z:JSON.stringify(cb.map.zones),html:document.querySelectorAll('.f6zv-sg').length+'/'+document.querySelectorAll('.f6zv-wwall').length}});
ck(r.z===snap&&!/^0|\/0$/.test(r.html),'Close and reopen mid-fight: the aura, the wall and the plants come back and are drawn on the map ('+r.html+' squares)',r.z===snap?'':snap.slice(0,500)+'\n       '+r.z.slice(0,500),'save');
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
