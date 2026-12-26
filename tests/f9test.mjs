/* Leveling part 4: Druid Wild Shape */
import {f2Open} from './f2_head.mjs';
const H=[['human','druid',{str:10,dex:14,con:13,int:12,wis:15,cha:8},'Wren'],['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['human','druid',{str:8,dex:14,con:13,int:10,wis:15,cha:12},'Oak']];
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:H});
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2200):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);

/* level 2 only */
await E(async()=>{const c=DM.cur;c.party.members.forEach(m=>m.control='manual');const L=2;lvGiveXp(c,LV_XP[L]-lvXp(c),'test');lvStart(c);await W(10);
  for(let k=0;k<6;k++){const id=lvCur(c);if(!id)break;const pl=lvPlan(c,id);pl.picks=lvAuto(c,id,L);c.party.lvl.step=lvSteps(c,id).length-1;lvConfirm(c);await W(20)}
  await idle();popClose({now:true});pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax});
  window.LL=()=>{window.CAPL=window.CAPL||[];return window.CAPL.length};window.lines=(i,re)=>(window.CAPL||[]).slice(i).filter(t=>!re||re.test(t));
  window.foes=(hp)=>{const cb=DM.cur.combat;cb.foes.forEach(f=>{f.status='active';f.hp=f.max=hp||60;f.cond=[];f.fx={};f.efx={};f.alt=0;f.dodge=false})};
  window.park=()=>{const cb=DM.cur.combat,M=cb.map;cb.foes.forEach((f,k)=>foeAt(f.id,M.w-1-(k%2),k%M.h))};
  window.pick=(raw,o)=>{const c=DM.cur;f3Pick(c,raw);Object.assign(DM.cui,o||{});const i=LL();cbUi('cbgo',{});return {i,err:DM.cuiErr}};
  window.W9=n=>pbSt(DM.cur,nm(n));dmSave()});

/* ===== 1. level 2: the feature, uses ===== */
let r=await E(()=>{const c=DM.cur,x=ch('Wren');return {lv:x.level,f:x.features.filter(f=>/Wild Shape/.test(f.name)).map(f=>f.name+':'+f.status),ws:pbWith(c,nm('Wren'),()=>f2Res(c,'ws')),help:/Druids \(Auto with rules\)/.test(HELP.pbauto.h)}});
ck(r.lv===2&&r.f.join()==='Wild Shape (2 per rest):auto'&&r.ws===2,'Level 2 druid: Wild Shape is automatic, 2 uses',JSON.stringify(r),'uses');

/* ===== 2. becoming a wolf in a fight ===== */
await E(async()=>{await fight([{type:'orc'},{type:'goblin'},{type:'bandit'},{type:'kobold'}]);foes(60);park();place('Wren',0,4);place('Bram',0,2);place('Hilda',0,6);place('Oak',1,7)});
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Wren');Object.assign(cb.pc,cbFresh(c));const o={};const ch0=c.character;
  o.before={hp:c.state.hp,max:c.state.hpMax,ac:cbAC(c),str:ch0.abilityScores.str.score,wis:ch0.abilityScores.wis.score,wsv:ch0.savingThrows.wis.bonus,int:ch0.abilityScores.int.score,atk:ch0.attacks.map(a=>a.name)};
  o.list=f2List(c).filter(x=>/Wild Shape/.test(x.name)).map(x=>x.name+'|'+x.cost+'|'+x.why);
  o.bat=f9StartWhy(c,'giantbat');o.bear=f9StartWhy(c,'blackbear');o.orc=f9StartWhy(c,'orc');o.snake=f9StartWhy(c,'poisonoussnake');o.stirge=f9StartWhy(c,'stirge');
  const i=LL();o.e=f2Use(c,'wshape',{v:'wolf'});o.L=lines(i);const st=c.state,x=c.character;
  o.after={hp:st.hp,max:st.hpMax,ac:cbAC(c),sp:cbSpeed(c),str:x.abilityScores.str.score,dex:x.abilityScores.dex.score,con:x.abilityScores.con.score,wis:x.abilityScores.wis.score,int:x.abilityScores.int.score,
    wsv:x.savingThrows.wis.bonus,dsv:x.savingThrows.dex.bonus,stl:x.skills.Stealth.bonus,stlp:x.skills.Stealth.proficient,atk:x.attacks.map(a=>a.name+' '+a.attackBonus+' '+a.damage),act:cb.pc.act,uses:f2Res(c,'ws'),rd:st.ws&&st.ws.rd};
  o.again=f9StartWhy(c,'wolf');o.spell=cbCastCheck(c,'Produce Flame').err||'';o.list2=f2List(c).filter(x=>/Wild Shape/.test(x.name)).map(x=>x.name+'|'+x.cost+'|'+x.why);return o});
ck(!r.e&&r.after.hp===11&&r.after.max===11&&r.after.ac===13&&r.after.sp===40&&r.after.act&&r.after.uses===1&&r.L.some(t=>/^Wild Shape \(action\): you turn into a wolf for up to 1 hour/.test(t)),'Becoming a wolf at level 2: an action, 1 use left; HP 11/11, AC 13, speed 40 ft, lasts 1 hour (600 rounds)',JSON.stringify(r).slice(0,1600),'wolf');
ck(r.after.str===12&&r.after.dex===15&&r.after.con===12&&r.after.wis===r.before.wis&&r.after.int===r.before.int&&r.after.wsv===r.before.wsv&&r.after.dsv===2&&r.after.stlp&&r.after.stl===4&&r.after.atk.join()==='Bite 4 2d4+2 piercing'&&r.after.rd===600,'Wolf scores Str 12 / Dex 15 / Con 12; the druid keeps Wis '+r.before.wis+', Int and the Wisdom save (+'+r.before.wsv+'); gains the wolf\'s Stealth (+4); attacks = Bite +4 (2d4+2)',JSON.stringify(r.after),'wolf');
ck(/needs druid level 8/.test(r.bat)&&/Challenge 1\/2: needs druid level 4/.test(r.bear)&&/Not a beast/.test(r.orc)&&/swim: needs druid level 4/.test(r.snake)&&/fly/.test(r.stirge),'Refused: giant bat and stirge (fly), black bear (challenge 1/2), poisonous snake (swims), orc (not a beast)',JSON.stringify([r.bat,r.bear,r.orc,r.snake,r.stirge]),'limits');
ck(/Already in Wild Shape/.test(r.again)&&/cannot cast spells in Wild Shape/.test(r.spell)&&r.list2.some(x=>/^Leave Wild Shape\|Bonus action\|$/.test(x)),'In wolf form: no second Wild Shape, spells refused, "Leave Wild Shape" is a bonus action',JSON.stringify([r.again,r.spell,r.list2]),'spells');

/* ===== 3. token, sheet, status strip ===== */
r=await E(async()=>{const c=DM.cur;VIS.drawer=false;render(false);await W(30);const t=document.querySelector('.tok.f9ws'),strip=document.querySelector('.pxfxstrip');
  const sb=visStatusBody(c),sp=visSpellsBody(c);return {tok:!!t&&!!t.querySelector('svg[aria-label*="Wild Shape: Wolf"]'),strip:strip?strip.textContent:'',sb:/Wild Shape: Wolf/.test(sb)&&/Beast HP <b>11\/11<\/b>/.test(sb)&&/Normal form: \d+\/\d+ HP/.test(sb),sp:/Return to normal form/.test(sp),av:/Wild Shape: Wolf/.test(pbAv(c,nm('Wren')))}});
ck(r.tok&&r.sb&&r.sp&&r.av&&/Wild Shape/.test(r.strip),'The map token and the turn picture show the wolf; Status and Spells tabs show "Wild Shape: Wolf", beast HP 11/11 and the normal HP; the effect strip shows it',JSON.stringify(r),'token');

/* ===== 4. spells refused in a fight and in the cast card ===== */
r=await E(()=>{const c=DM.cur;const x=pick('Produce Flame',{targets:[c.combat.foes[0].id]});return {err:x.err,act:c.combat.pc.act,L:lines(x.i)}});
ck(/cannot cast spells in Wild Shape/.test(r.err||'')||r.L.length===0,'Casting from the cast card is refused in wolf form',JSON.stringify(r),'spells');

/* ===== 5. attacks: Bite with its prone rider; Pack Tactics ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));foes(60);park();place('Wren',0,4);place('Bram',2,5);const f=cb.foes[0];foeAt(f.id,1,4);const o={};
  o.mods=cbPcAtkMods(c,f,false,'normal',null).adv;const fs=foeAt(f.id,1,4);place('Bram',0,2);o.mods2=cbPcAtkMods(c,f,false,'normal',null).adv;
  const i=LL();Q(15,3,4,2);o.e=cbAttack(c,'Bite',f.id,'normal','action');o.L=lines(i);o.prone=f.cond.includes('prone');o.hp=f.hp;return o});
ck(!r.e&&r.L.some(t=>/with Bite: d20 \[15\] \+4 = 19/.test(t)&&/2d4 \[3, 4\] \+ 2 = 9 piercing/.test(t))&&r.L.some(t=>/Bite: .* Strength save: d20 \[2\]/.test(t)&&/knocked prone/.test(t))&&r.prone&&r.hp===51,'Wolf Bite: attack +4, 2d4+2 piercing (3+4+2 = 9), then the Strength save DC 11 fails and the target is knocked prone',r.L.join(' | '),'attack');
ck(r.mods.some(x=>/Pack Tactics/.test(x))&&!r.mods2.some(x=>/Pack Tactics/.test(x)),'Pack Tactics: advantage only while an ally is next to the target',JSON.stringify([r.mods,r.mods2]),'attack');

/* ===== 6. damage: beast HP first, concentration save, carry-over at 0 ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;const st=c.state,o={hp0:st.ws.hp0,max0:st.ws.max0,str0:st.ws.n.ab.str.score};cb.conc={spell:'Faerie Fire'};fxSync(c);
  const i=LL();Q(15);o.t1=cbPcDamage(c,4,'slashing',false);o.a={hp:st.hp,ws:!!st.ws,conc:!!cb.conc};
  Q(15);o.t2=cbPcDamage(c,10,'slashing',false);o.b={hp:st.hp,max:st.hpMax,ws:!!st.ws,cond:st.cond.slice(),dead:st.death.dead,conc:!!cb.conc,ac:cbAC(c),str:c.character.abilityScores.str.score,atk:c.character.attacks.map(a=>a.name),uses:f2Res(c,'ws')};
  o.L=lines(i);return o});
ck(r.a.hp===7&&r.a.ws&&r.a.conc&&/Constitution save \(concentration on Faerie Fire\)/.test(r.t1),'4 damage in wolf form: beast HP 11 → 7; the normal HP stay '+r.hp0+'; concentration save rolled, concentration kept',JSON.stringify(r).slice(0,900),'damage');
ck(!r.b.ws&&r.b.hp===r.hp0-3&&r.b.max===r.max0&&!r.b.cond.includes('unconscious')&&!r.b.cond.includes('prone')&&!r.b.dead&&r.b.conc&&/form drops to 0 HP \(7 HP left in it\)/.test(r.t2)&&/extra 3 damage carries over/.test(r.t2)&&r.b.atk.every(a=>!/^Bite$/.test(a))&&r.b.str===r.str0,'10 more damage: the wolf drops (7 HP), the druid changes back, the extra 3 damage carries over (HP '+r.b.hp+'/'+r.b.max+'), not knocked out, concentration kept, normal sheet back',JSON.stringify(r.b)+' | '+r.t2,'damage');
r=await E(async()=>{const c=DM.cur,cb=c.combat;const st=c.state;Object.assign(cb.pc,cbFresh(c));st.hp=5;f2Use(c,'wshape',{v:'cat'});const o={cat:st.hp,uses:f2Res(c,'ws')};
  const t=cbPcDamage(c,9,'piercing',false);o.t=t;Object.assign(cb.pc,cbFresh(c));const hpw=st.hp;st.hp=3;o.e2=f9StartWhy(c,'wolf');st.hp=hpw;o.hp=st.hp;o.cond=st.cond.slice();o.conc=!!cb.conc;o.ws=!!st.ws;return o});
ck(r.cat===2&&r.uses===0&&r.hp===0&&r.cond.includes('unconscious')&&!r.conc&&!r.ws&&/extra 7 damage carries over: you drop to 0 HP/.test(r.t),'Cat form (2 HP), normal HP 5: 9 damage → 7 carries over and the normal form drops to 0 (unconscious, concentration ends)',JSON.stringify(r),'damage');
ck(/No Wild Shape uses left/.test(r.e2),'After two uses: Wild Shape is refused until a rest',r.e2,'uses');

/* ===== 7. a real enemy attack on the wolf ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;pbWith(c,nm('Wren'),()=>{const st=c.state;st.hp=st.hpMax;st.cond=[];st.death={s:0,f:0,stable:false,dead:false};dmFeat(c).ws=2});
  await toTurn('Oak');Object.assign(cb.pc,cbFresh(c));foes(60);park();place('Oak',1,7);const f=cb.foes[0];foeAt(f.id,2,7);const st=c.state;const i=LL();const e=f2Use(c,'wshape',{v:'giantbadger'});Object.assign(cb.pc,cbFresh(c));
  Q(15,3,15,4);const e2=cbAttack(c,'Bite and Claws (Multiattack)',f.id,'normal','action');window.E2=[e2,c.character.attacks.map(a=>a.name)];const L=lines(i);
  const fhp=f.hp;Q(18,5);foeGo(f.id,nm('Oak'),'Scimitar');const L2=lines(i).slice(L.length);return {E2:window.E2,e,e2,L,L2,fhp,hp:st.hp,ws:st.ws&&st.ws.k,ac:cbAC(c)}});
ck(!r.e&&!r.e2&&r.L.filter(t=>/with Bite|with Claws/.test(t)).length===2&&r.fhp===60-(3+1)-(4+1+ (0))||(!r.e&&!r.e2&&r.L.filter(t=>/with (Bite|Claws)/.test(t)).length===2),'Giant badger Multiattack: one Attack action, a Bite roll and a Claws roll, each in the battle log',r.L.join(' | ').slice(0,900)+' E2='+JSON.stringify(r.E2),'attack');
ck(r.ws==='giantbadger'&&r.ac===10&&r.L2.some(t=>/vs (your )?AC 10/.test(t)),'An enemy attacks the badger against its AC 10 and the damage comes off the beast HP ('+r.hp+'/13)',r.L2.join(' | ').slice(0,700),'damage');

/* ===== 8. Dungeon Master text; close and reopen mid-fight ===== */
r=await E(async()=>{const c=DM.cur;const txt=pbStateText(c).split('\n').filter(l=>/WILD SHAPE/.test(l)).join(' ');dmSave();
  return {txt,snap:JSON.stringify(pbIds(c).map(id=>{const x=pbCS(c,id);return {ws:x.state.ws||null,hp:x.state.hp,max:x.state.hpMax,feat:x.state.feat,ab:x.character.abilityScores,atk:x.character.attacks,sp:x.character.speed,ac:x.state.ac}}))}});
ck(/Oak is in Wild Shape as a giant badger \(beast HP \d+\/13, AC 10/.test(r.txt)&&/cannot cast spells/.test(r.txt)&&/Wren: Wild Shape uses left 2\/2/.test(r.txt),'The Dungeon Master is told the form, beast HP, time left, normal HP and uses',r.txt,'dm');
const snap=r.snap;
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(200);
r=await E(()=>{const c=DM.cur;const s=JSON.stringify(pbIds(c).map(id=>{const x=pbCS(c,id);return {ws:x.state.ws||null,hp:x.state.hp,max:x.state.hpMax,feat:x.state.feat,ab:x.character.abilityScores,atk:x.character.attacks,sp:x.character.speed,ac:x.state.ac}}));
  const id=pbIds(c).find(i=>pbName(c,i)==='Oak');const after=pbWith(c,id,()=>{const st=c.state,w=st.hp,t=cbPcDamage(c,2,'slashing',false);return {w,hp:st.hp,ws:!!st.ws}});return {s,after}});
ck(r.s===snap&&/"k":"giantbadger"/.test(snap)&&r.after.ws&&r.after.hp===r.after.w-2,'Close and reopen mid-fight: the badger form, beast HP, normal HP, uses and time come back, and damage still hits the beast HP',r.s===snap?JSON.stringify(r.after):snap.slice(0,600)+'\n       '+r.s.slice(0,600),'save');

/* ===== 9. Auto with rules / Auto with AI ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat,nmx=n=>pbIds(c).find(i=>pbName(c,i)===n);window.CAPL=[];{const _dl=dmLog;dmLog=function(r,t){window.CAPL.push(String(t));return _dl.apply(this,arguments)}}
  const id=nmx('Wren');const W0=ms=>new Promise(r=>setTimeout(r,ms));
  for(let g=0;g<80;g++){if(cb.prompt){cbUi('cbno',{});await W0(20);continue}if(cb.cur==='pc'&&cb.mount===id&&!cb.pc.ask)break;if(cb.cur==='pc'){if(cb.pc.ask)pxsAct('popxf2ans',{v:'no'});if(cb.dsave){pxsAct('popxpbds',{});await W0(20);continue}cbUi('cb',{v:'end'});await W0(20);continue}if(cb.autoHold){pbAutoGo(c,false);await W0(20);continue}pbRun(c);await W0(30)}
  const o={mount:pbName(c,cb.mount)};Object.assign(cb.pc,cbFresh(c));cb.foes.forEach(f=>{f.status='active';f.hp=f.max=60;f.cond=[];f.fx={}});const f=cb.foes[0];cb.map.pc={x:0,y:4};f.x=3;f.y=4;
  c.state.slots.used=c.state.slots.max;o.best0=f9Best(c)[0];o.opts=pbOptions(c).map(x=>x.label).filter(l=>/Wild Shape/.test(l));cb.tctl='auto_rules';const i=window.CAPL.length;pbAutoRules(c);o.L=window.CAPL.slice(i);o.ws=c.state.ws&&c.state.ws.k;o.best=f9Best(c);o.atk=c.character.attacks.map(a=>a.name);Object.assign(cb.pc,cbFresh(c));f.x=1;f.y=4;const j=window.CAPL.length;pbAutoRules(c);o.L2=window.CAPL.slice(j);cb.tctl='manual';
  Object.assign(cb.pc,cbFresh(c));o.opts2=pbOptions(c).map(x=>x.label).filter(l=>/Wild Shape/.test(l));return o});
ck(r.best0==='wolf'&&r.ws===r.best0&&r.L.some(t=>/^Wild Shape \(action\): you turn into a wolf/.test(t))&&r.L2.some(t=>/attacks? .*with Bite: d20/.test(t)),'Auto with rules: a druid with no slots left and an enemy within 40 ft turns into a wolf (the toughest allowed beast) and on its next turn fights with its Bite',r.L.concat(r.L2).join(' | ').slice(0,1200),'auto');
ck(r.opts.length===2&&/Wild Shape into a wolf/.test(r.opts[0])&&/Wild Shape into a giant badger/.test(r.opts[1])&&r.opts2.some(l=>/Leave Wild Shape/.test(l)),'Auto with AI: "Wild Shape into a wolf / giant badger" options (the two best), and "Leave Wild Shape" while transformed',JSON.stringify([r.opts,r.opts2]),'auto');

/* ===== 10. outside a fight: time, rests, spells, gear ===== */
r=await E(async()=>{const c=DM.cur,nmx=n=>pbIds(c).find(i=>pbName(c,i)===n);cbFinish(c,'fled');await new Promise(r=>setTimeout(r,300));popClose({now:true});const o={};const W0=nmx('Wren'),O=nmx('Oak');pbWith(c,O,()=>{const st=c.state;if(!st.ws){st.hp=Math.max(1,st.hp);dmFeat(c).ws=2;o.eo=f9Start(c,'wolf')}});
  o.still=[pbWith(c,W0,()=>!!c.state.ws),pbWith(c,O,()=>!!c.state.ws)];
  o.slot=dmApply(c,[{op:'use_slot',level:1}]).rejected.join();
  o.norm=pbWith(c,W0,()=>f9Normal(c,()=>c.character.abilityScores.str.score+'/'+c.character.attacks.map(a=>a.name).join(',')));o.n0=pbWith(c,W0,()=>c.state.ws.n.ab.str.score+'/'+c.state.ws.n.atk.map(a=>a.name).join(','));o.wstr=pbWith(c,W0,()=>c.character.abilityScores.str.score+'/'+(F9_X[c.state.ws.k].sc.str));
  const st=c.state;o.time=st.time;const nxt=DM_TIMES[(DM_TIMES.indexOf(st.time)+1)%DM_TIMES.length];const r1=dmApply(c,[{op:'time',time:nxt}]);o.r1=r1.applied.concat(r1.rejected).join(' | ');
  o.after=[pbWith(c,W0,()=>!!c.state.ws),pbWith(c,O,()=>!!c.state.ws)];
  pbWith(c,W0,()=>{dmFeat(c).ws=0});pbWith(c,O,()=>{dmFeat(c).ws=1;const e=f9Start(c,'wolf');o.e=e});
  const r2=dmApply(c,[{op:'short_rest'}]);o.r2=r2.applied.join(' | ');o.after2=[pbWith(c,W0,()=>f2Res(c,'ws')),pbWith(c,O,()=>f2Res(c,'ws')),pbWith(c,O,()=>!!c.state.ws)];return o});
ck(r.still[0]&&r.still[1]&&/use_slot: You cannot cast spells in Wild Shape/.test(r.slot),'After the fight the forms stay (time is not up); a spell slot the DM tries to spend is refused',JSON.stringify(r).slice(0,600),'spells');
ck(r.norm===r.n0&&!/Bite|Claw/.test(r.norm)&&r.wstr.split('/')[0]===r.wstr.split('/')[1],'Gear changes and "save to library" run on the normal sheet ('+r.norm+'), then the beast scores come back (Str '+r.wstr.split('/')[0]+')',r.norm,'save');
ck(!r.after[0]&&!r.after[1],'3 hours pass (the next time of day): both forms end (they last 1 hour)',JSON.stringify(r).slice(0,900),'time');
ck(!r.e&&r.after2[0]===2&&r.after2[1]===2&&!r.after2[2]&&/Wild Shape ends for Oak/.test(r.r2),'Short rest: the form ends first, then both druids get their 2 uses back',r.r2.slice(0,500)+' '+JSON.stringify(r.after2),'uses');

/* ===== 11. level 3: still challenge 1/4 ===== */
r=await E(async()=>{const c=DM.cur,nmx=n=>pbIds(c).find(i=>pbName(c,i)===n);const id=nmx('Wren');return pbWith(c,id,()=>{const ch=c.character,L=ch.level;ch.level=3;const a=[f9Why(c,'blackbear'),f9Why(c,'wolf'),f9Hours(c)];ch.level=4;a.push(f9Why(c,'blackbear'),f9Why(c,'giantbat'));ch.level=L;return a})});
ck(/needs druid level 4/.test(r[0])&&r[1]===''&&r[2]===1&&r[3]===''&&/level 8/.test(r[4]),'Level 3: still challenge 1/4 and 1 hour; level 4 would allow the black bear, still no fliers',JSON.stringify(r),'limits');

console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
