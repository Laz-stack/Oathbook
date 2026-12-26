/* Leveling part 5b (a): Bard, Cleric, Druid, Sorcerer features at levels 4 and 5 */
import {f2Open} from './f2_head.mjs';
const H=[['halfelf','bard',{str:8,dex:14,con:13,int:10,wis:12,cha:15},'Tam'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['human','druid',{str:10,dex:14,con:13,int:12,wis:15,cha:8},'Wren'],['human','sorcerer',{str:8,dex:14,con:13,int:10,wis:12,cha:15},'Sora']];
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:H});
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2200):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
await E(()=>{window.lvTo=async(Lmax,over)=>{const c=DM.cur;c.party.members.forEach(m=>m.control='manual');
    for(let L=lvLevel(c)+1;L<=Lmax;L++){lvGiveXp(c,LV_XP[L]-lvXp(c),'test');lvStart(c);await W(10);
      for(let k=0;k<6;k++){const id=lvCur(c);if(!id)break;const pl=lvPlan(c,id);pl.picks=lvAuto(c,id,L);if(over)over(pbName(c,id),L,pl.picks,id);c.party.lvl.step=lvSteps(c,id).length-1;lvConfirm(c);await W(20)}
      await idle();popClose({now:true})}
    pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax});dmSave()};
  window.LL=()=>{window.CAPL=window.CAPL||[];return window.CAPL.length};window.lines=(i,re)=>(window.CAPL||[]).slice(i).filter(t=>!re||re.test(t));
  window.fo=id=>cbFoe(DM.cur,id);window.W9=(n,fn)=>pbWith(DM.cur,nm(n),()=>fn(DM.cur))});

/* ===== levels 3 and 4 ===== */
let r=await E(async()=>{await lvTo(3);const c=DM.cur,o={};o.bi3=W9('Tam',c=>f2BiDie(c));o.sp3=W9('Sora',c=>f7SPMax(c));
  await lvTo(4);o.bi4=W9('Tam',c=>f2BiDie(c));o.sp4=W9('Sora',c=>f7SPMax(c));
  /* Font of Inspiration is not there yet at level 4 */
  W9('Tam',c=>{dmFeat(c).bi=0});dmApply(c,[{op:'short_rest'}]);o.font4=W9('Tam',c=>dmFeat(c).bi);
  o.ws4=W9('Wren',c=>({bear:f9Why(c,'blackbear'),ape:f9Why(c,'ape'),horse:f9Why(c,'warhorse'),goat:f9Why(c,'giantgoat'),snake:f9Why(c,'poisonoussnake'),bat:f9Why(c,'giantbat'),h:f9Hours(c)}));
  o.feat4=ch('Wren').features.filter(f=>f.lvl===4).map(f=>f.name+':'+f.status);return o});
ck(r.bi3===6&&r.bi4===6&&r.sp3===3&&r.sp4===4,'Bardic Inspiration d6 at levels 3–4; sorcery points 3 → 4',JSON.stringify(r),'bard');
ck(r.font4===0,'Level 4 bard: a short rest does not give Bardic Inspiration back yet',String(r.font4),'bard');
ck(!r.ws4.bear&&!r.ws4.ape&&!r.ws4.horse&&!r.ws4.goat&&!r.ws4.snake&&/fly/.test(r.ws4.bat)&&r.ws4.h===2&&r.feat4.includes('Wild Shape improvement:auto'),'Druid 4: black bear, ape, warhorse, giant goat (challenge 1/2) and swimmers are allowed, fliers are not; a shape lasts 2 hours',JSON.stringify(r.ws4),'druid');

/* ===== level 5 ===== */
r=await E(async()=>{await lvTo(5);const c=DM.cur,o={};o.bi5=W9('Tam',c=>f2BiDie(c));o.sp5=W9('Sora',c=>f7SPMax(c));
  o.w3=(ch('Wren').spellcasting.thirdLevelSpells||[]).map(s=>s.name+(s.always?'*':''));o.f5={Tam:ch('Tam').features.filter(f=>f.lvl===5).map(f=>f.name+':'+f.status),Hilda:ch('Hilda').features.filter(f=>f.lvl===5).map(f=>f.name+':'+f.status),Wren:ch('Wren').features.filter(f=>f.lvl===5).map(f=>f.name+':'+f.status+':'+f.text)};
  W9('Tam',c=>{dmFeat(c).bi=0});const rr=dmApply(c,[{op:'short_rest'}]);o.font5=W9('Tam',c=>dmFeat(c).bi);o.max=W9('Tam',c=>lvRes(c.character,5).bi);o.txt=rr.applied.join(' | ');
  o.prep=W9('Hilda',c=>lvPrepN(c.character,5));o.wis=ch('Hilda').abilityScores.wis.modifier;return o});
ck(r.bi5===8&&r.f5.Tam.includes('Font of Inspiration:auto'),'Bard 5: Bardic Inspiration die d8, Font of Inspiration automatic',JSON.stringify(r.f5.Tam),'bard');
ck(r.font5===r.max&&r.max>0&&/Font of Inspiration/.test(r.txt),'Font of Inspiration: a short rest gives back all '+r.max+' uses',r.txt.slice(0,500),'bard');
ck(r.f5.Hilda.includes('Destroy Undead (CR 1/2):auto')&&r.f5.Hilda.some(x=>/Life Domain spells \(5th level\):auto/.test(x))&&r.prep===r.wis+5,'Cleric 5: Destroy Undead automatic; Life domain 3rd-level spells always prepared (since the 3rd-level spells round); prepares Wisdom + 5 = '+r.prep+' spells',JSON.stringify(r.f5.Hilda),'cleric');
ck(r.f5.Wren.some(x=>/^Circle Spells \(5th level\):auto:/.test(x))&&r.w3.includes('Call Lightning*')&&r.w3.includes('Plant Growth*'),'Druid 5 (forest): circle spells Call Lightning and Plant Growth always prepared (both still "not yet" in fights)',JSON.stringify(r.f5.Wren),'druid');
ck(r.sp5===5,'Sorcerer 5: 5 sorcery points',String(r.sp5),'sorcerer');

/* ===== Flexible Casting with 3rd-level slots ===== */
r=await E(()=>{const c=DM.cur;return W9('Sora',c=>{const st=c.state,F=dmFeat(c),o={};st.slots.used=0;st.slots2.used=0;st.slots3.used=0;F.sp=4;o.need=f7FlexWhy(c,'p3');F.sp=5;o.p3=f7Flex(c,'p3');o.a=[F.sp,st.slots3.max,st.slots3.flex];
  F.sp=0;o.s3=f7Flex(c,'s3');o.b=[F.sp,st.slots3.used];o.html=/5 points → 3rd-level slot/.test(f7FlexHTML(c,'_'))&&/3rd-level slot → 3 points/.test(f7FlexHTML(c,'_'));cbRestFeat(c,'long');o.after=[st.slots3.max,st.slots3.flex||0,st.slots3.used];return o})});
ck(/Needs 5 sorcery points/.test(r.need)&&!r.p3&&r.a[0]===0&&r.a[1]===3&&r.a[2]===1,'Flexible Casting: a 3rd-level slot costs 5 points (4 is refused); the extra slot is made (3 slots)',JSON.stringify(r),'sorcerer');
ck(!r.s3&&r.b[0]===3&&r.html&&r.after[0]===2&&r.after[1]===0&&r.after[2]===0,'A 3rd-level slot gives 3 points; after a long rest the made slot is gone (back to 2)',JSON.stringify(r),'sorcerer');

/* ===== fights: Destroy Undead, the ape ===== */
await E(async()=>{const c=DM.cur;c.settings.difficulty='hard';await fight([{type:'skeleton'},{type:'zombie'},{type:'orc'},{type:'bandit'}]);const cb=c.combat;cb.foes.forEach(f=>{f.hp=f.max=30});place('Tam',0,2);place('Hilda',0,4);place('Wren',0,6);place('Sora',0,8)});
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Hilda');Object.assign(cb.pc,cbFresh(c));foeAt('e1',3,4);foeAt('e2',3,5);foeAt('e3',9,9);foeAt('e4',9,8);dmFeat(c).cd=1;const i=LL();Q(1,20);const e=f2Use(c,'turn');return {e,L:lines(i),s:[fo('e1').status,fo('e2').status],t:[!!fo('e1').fx.turned,!!fo('e2').fx.turned]}});
ck(!r.e&&r.s[0]==='dead'&&r.s[1]==='active'&&!r.t[1]&&r.L.some(t=>/Destroy Undead: Skeleton \(challenge 1\/4\) is destroyed/.test(t)),'Destroy Undead: the Skeleton fails its save (1) and is destroyed; the Zombie saves (20) and is not turned',r.L.join(' | '),'cleric');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Wren');Object.assign(cb.pc,cbFresh(c));foeAt('e3',1,6);const e=f2Use(c,'wshape',{v:'ape'});Object.assign(cb.pc,cbFresh(c));const i=LL();Q(15,4,15,3);
  const e2=cbAttack(c,'Two fists (Multiattack)','e3','normal','action');return {e,e2,L:lines(i),ws:c.state.ws,hp:c.state.hp,atk:c.character.attacks.map(a=>a.name)}});
ck(!r.e&&!r.e2&&r.ws&&r.ws.k==='ape'&&r.ws.rd===1200&&r.hp===19&&r.L.filter(t=>/with Fist: d20/.test(t)).length===2,'Druid 5 turns into an ape (19 HP, 2 hours = 1,200 rounds); Multiattack: two fist rolls',r.L.join(' | ')+' '+JSON.stringify(r.atk),'druid');

/* ===== close and reopen mid-fight ===== */
r=await E(async()=>{const c=DM.cur;W9('Sora',c=>{const st=c.state,F=dmFeat(c);F.sp=5;st.slots3.used=0;f7Flex(c,'p3')});dmSave();
  return JSON.stringify(pbIds(c).map(id=>{const x=pbCS(c,id);return {ws:x.state.ws||null,s3:x.state.slots3||null,f:x.state.feat,L:x.character.level}}))});
const snap=r;
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(200);
r=await E(()=>{const c=DM.cur;return JSON.stringify(pbIds(c).map(id=>{const x=pbCS(c,id);return {ws:x.state.ws||null,s3:x.state.slots3||null,f:x.state.feat,L:x.character.level}}))});
ck(r===snap&&/"k":"ape"/.test(snap)&&/"flex":1/.test(snap)&&/"dead"|"L":5/.test(snap),'Close and reopen mid-fight: the ape form, the made 3rd-level slot, sorcery points and uses come back',r===snap?'':snap.slice(0,600)+'\n       '+r.slice(0,600),'save');
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
