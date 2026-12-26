/* Spells part 3b (a): Spirit Guardians and Call Lightning */
import {f13Open} from './f13_head.mjs';
const H=[['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['human','druid',{str:10,dex:14,con:13,int:12,wis:15,cha:8},'Wren'],['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['halfling','rogue',{str:8,dex:15,con:14,int:12,wis:10,cha:13},'Pip']];
const {b,p,errs,URL}=await f13Open(+(process.argv[2]||7),H);
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2400):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
await E(async()=>{await lvTo(5);set3('Hilda',['Spirit Guardians']);set3('Wren',['Call Lightning','Sleet Storm','Plant Growth','Wind Wall','Daylight']);set3('Mira',['Stinking Cloud','Sleet Storm']);
  const c=DM.cur;c.settings.difficulty='hard';await fight([{type:'bandit'},{type:'cultist'},{type:'guard'},{type:'orc'}]);foes(60);park();place('Hilda',0,2);place('Wren',0,4);place('Mira',0,6);place('Pip',0,8);
  window.only=(ids)=>{DM.cur.combat.foes.forEach(f=>{if(!ids.includes(f.id))f.status='dead'})};
  window.G=(cells)=>{const M=DM.cur.combat.map,g='.'.repeat(M.w*M.h).split('');cells.forEach(([x,y,ch])=>g[y*M.w+x]=ch);M.g=g.join('')}});

/* ===== Spirit Guardians ===== */
let r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Hilda');fresh();foes(60);only(['e1','e2','e3']);place('Hilda',2,4);place('Pip',3,4);foeAt('e1',9,4);foeAt('e2',4,4);foeAt('e3',8,8);
  const x=pick('Spirit Guardians',{});const z=f6Zs(c,'sg')[0];const M=cb.map;
  return {err:x.err,L:lines(x.i),cells:z&&z.cells.length,dt:z&&z.dt,conc:cb.conc&&cb.conc.spell,hp:['e1','e2'].map(id=>fo(id).hp),pip:pbSt(c,nm('Pip')).hp===pbSt(c,nm('Pip')).hpMax,in2:z&&z.cells.includes(4*M.w+4),up:f3Info('Spirit Guardians',4).d}});
ck(!r.err&&r.cells===42&&r.dt==='radiant'&&r.conc==='Spirit Guardians'&&r.hp.join()==='60,60'&&r.in2&&r.L.some(t=>/Already inside \(hit when their turns start\): Cultist/.test(t)),'Spirit Guardians: a 15-ft aura around Hilda (42 squares: the map edge cuts it); radiant (she is not evil); the Cultist already inside is not hit at once; concentration',JSON.stringify(r),'sg');
ck(r.up==='4d8','Upcasting is ready: a 4th-level slot would deal 4d8',r.up,'sg');
r=await E(async()=>{const c=DM.cur,cb=c.combat;const i=LL();Q(1,3,3,3);foeGo('e2',nm('Pip'),null,'hold');await idle();const a={L:lines(i),hp:fo('e2').hp,pip:pbSt(c,nm('Pip')).hp};
  /* it starts again later in the same round: no second hit */
  const j=LL();cbFoeTurn(c,fo('e2'));await idle();a.L2=lines(j,/Spirit Guardians/);return a});
ck(r.L.some(t=>/Spirit Guardians: Cultist starts its turn among the spirits: Wisdom save: d20 \[1\].*3d8 \[3, 3, 3\] = 9 radiant/.test(t))&&r.hp===51&&!r.L2.length,'The Cultist starts its turn in the aura: Wisdom save 1, 3d8 = 9 radiant; only once per round',r.L.join(' | '),'sg');
r=await E(async()=>{const c=DM.cur,cb=c.combat;const f=fo('e1'),x0=f.x;cb.plans.e1={action:'attack',attack:MON[f.key].atk[0].n,move:'advance',hit:'',miss:''};const i=LL();Q(20,2,2,2, 2,1);foeGo('e1',nm('Hilda'),null,'advance');await idle();
  return {L:lines(i),hp:f.hp,x:f.x,moved:(x0-f.x)*5,sp:MON[f.key].speed}});
ck(r.L.some(t=>/Spirit Guardians: Bandit enters the spirits: Wisdom save: d20 \[20\].*SUCCESS, 3d8 \[2, 2, 2\] halved = 3 radiant/.test(t))&&r.hp===57,'The Bandit walks into the aura: the app stops it at the edge, rolls the save (20, success) and half damage (3)',r.L.join(' | '),'sg');
ck(r.moved<r.sp,'Inside the aura its speed is halved: it moved '+r.moved+' ft (speed '+r.sp+' ft)',JSON.stringify(r),'sg');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Hilda');Object.assign(cb.pc,cbFresh(c));const M=cb.map,z=f6Zs(c,'sg')[0],before=z.cells.includes(8*M.w+8);
  const e=cbMapPcMove(c,5,6);const a={e,before,after:f6Zs(c,'sg')[0].cells.includes(8*M.w+8),hp:fo('e3').hp};const i=LL();Q(1,4,4,4);foeGo('e3',nm('Pip'),null,'hold');await idle();a.L=lines(i,/Spirit/);a.hp2=fo('e3').hp;return a});
ck(!r.e&&!r.before&&r.after&&r.hp===60&&r.L.some(t=>/Guard starts its turn among the spirits.*12 radiant/.test(t))&&r.hp2===48,'The aura moves with Hilda: after she walks, the Guard is inside (not hurt by her moving), and is hit when its turn starts (12)',JSON.stringify(r),'sg');
r=await E(async()=>{const c=DM.cur,cb=c.combat;const t=cbEndConc(c,'test: concentration broken');return {n:f6Zs(c,'sg').length}});
ck(r.n===0,'Concentration ends: the aura is gone',JSON.stringify(r),'sg');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Hilda');Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;const al=c.character.alignment;c.character.alignment='Neutral Evil';pick('Spirit Guardians',{});const dt=f6Zs(c,'sg')[0].dt;c.character.alignment=al;cbEndConc(c,'test');return dt});
ck(r==='necrotic','An evil caster’s spirits deal necrotic damage',r,'sg');

/* ===== Call Lightning ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Wren');fresh();foes(60);only(['e1','e2','e3']);place('Wren',0,4);place('Hilda',6,5);place('Pip',0,8);foeAt('e1',5,4);foeAt('e2',6,4);foeAt('e3',10,8);G([[5,3,'C'],[7,4,'C']]);
    cb.map.kind='cave';const cave=(f3Pick(c,'Call Lightning'),DM.cui.area={pt:{x:5,y:4}},cbUi('cbgo',{}),DM.cuiErr);cb.map.kind='open';
  Q(5,5,5, 2,19, 3);const x=pick('Call Lightning',{area:{pt:{x:5,y:4}}});const hm=pbSt(c,nm('Hilda'));
  return {cave,err:x.err,L:lines(x.i),hp:['e1','e2','e3'].map(id=>fo(id).hp),h:hm.hpMax-hm.hp,conc:cb.conc&&cb.conc.spell,storm:f6Zs(c,'storm').length,up:f3Info('Call Lightning',4).d}});
ck(/indoors/.test(r.cave||''),'Indoors (a cave map) the storm cloud cannot form: refused',r.cave,'storm');
ck(!r.err&&r.storm===1&&r.conc==='Call Lightning'&&r.hp.join()==='45,53,60'&&r.L.some(t=>/storm cloud gathers.*a bolt strikes F5.*3d10 \[5, 5, 5\] = 15 lightning/.test(t)&&!/cover/.test(t)),'Call Lightning: the cloud forms; a bolt hits everyone within 5 ft of F5: Bandit fails (15), Cultist saves (7); crates give no cover (the bolt falls from above)',JSON.stringify(r.hp)+' '+r.L.join(' | '),'storm');
ck(r.h===15&&r.L.some(t=>/Hilda \(friendly fire\).*\[3\].*15 lightning/.test(t)),'Friendly fire: Hilda next to them fails her save and takes 15',r.L.join(' | '),'storm');
ck(r.up==='4d10','Upcasting is ready: 4d10 with a 4th-level slot',r.up,'storm');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Wren');Object.assign(cb.pc,cbFresh(c));const a={list:f2List(c).filter(x=>x.k==='callbolt').map(x=>x.name+'|'+x.why),s3:c.state.slots3.used};
  a.e0=f2Use(c,'callbolt');a.mode=DM.cui.f14mv;DM.cui.area={pt:{x:10,y:8}};a.html=f3PanelHTML(c);popClose({now:true});DM.cui={};
  const i=LL();Q(4,4,4, 1);a.e=f2Use(c,'callbolt',{pt:{x:10,y:8}});a.L=lines(i);a.hp=fo('e3').hp;a.e2=f2Use(c,'callbolt',{pt:{x:5,y:4}});a.s3b=c.state.slots3.used;
  const z=f6Zs(c,'storm')[0],keep=z.cells;z.cells=keep.filter(k=>k%cb.map.w<6);Object.assign(cb.pc,cbFresh(c));a.under=f2Use(c,'callbolt',{pt:{x:10,y:8}});z.cells=keep;return a});
ck(r.list.length===1&&!r.e0&&r.mode==='bolt'&&/Call the bolt/.test(r.html)&&!r.e&&r.hp===48&&r.L.some(t=>/Call Lightning \(action\): a bolt strikes K9/.test(t))&&/already used your action/.test(r.e2)&&r.s3b===r.s3&&/not under the storm cloud/.test(r.under),'Next turn: Features → Call Lightning opens the bolt card; a bolt on the Guard (12, no new slot); one bolt per action; a square outside the cloud is refused',JSON.stringify(r).slice(0,1500),'storm');
r=await E(async()=>{const c=DM.cur,cb=c.combat;cbEndConc(c,'test');return {n:f6Zs(c,'storm').length,list:f2List(c).filter(x=>x.k==='callbolt').length}});
ck(r.n===0&&r.list===0,'Concentration ends: the cloud and the bolt action are gone',JSON.stringify(r),'storm');
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
