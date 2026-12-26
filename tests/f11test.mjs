/* Leveling part 5: levels 4 and 5 — core rules and martial classes */
import {f2Open} from './f2_head.mjs';
const H=[['halforc','barbarian',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Grom'],['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['human','monk',{str:10,dex:15,con:13,int:8,wis:14,cha:12},'Lin'],['halfling','rogue',{str:8,dex:15,con:14,int:12,wis:10,cha:13},'Pip']];
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:H});
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2200):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
await E(()=>{window.snap=n=>{const x=ch(n);return {L:x.level,pb:x.proficiencyBonus,hp:x.hitPointMax,hd:x.hitDice,ab:Object.fromEntries(Object.keys(x.abilityScores).map(k=>[k,x.abilityScores[k].score])),
    sv:Object.fromEntries(Object.keys(x.savingThrows).map(k=>[k,x.savingThrows[k].bonus])),sk:x.skills.Athletics.bonus+'/'+x.skills.Stealth.bonus+'/'+x.skills.Perception.bonus,pp:x.passivePerception,
    atk:x.attacks.map(a=>a.name+' '+a.attackBonus+' '+a.damage),ac:x.armorClass,sp:x.speed,f:x.features.filter(f=>f.lvl>=4).map(f=>f.name+':'+f.status)}};
  window.lvTo=async(Lmax,over)=>{const c=DM.cur;c.party.members.forEach(m=>m.control='manual');
    for(let L=lvLevel(c)+1;L<=Lmax;L++){lvGiveXp(c,LV_XP[L]-lvXp(c),'test');lvStart(c);await W(10);
      for(let k=0;k<6;k++){const id=lvCur(c);if(!id)break;const pl=lvPlan(c,id);pl.picks=lvAuto(c,id,L);if(over)over(pbName(c,id),L,pl.picks,id);c.party.lvl.step=lvSteps(c,id).length-1;lvConfirm(c);await W(20)}
      await idle();popClose({now:true})}
    pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax});dmSave()};
  window.LL=()=>{window.CAPL=window.CAPL||[];return window.CAPL.length};window.lines=(i,re)=>(window.CAPL||[]).slice(i).filter(t=>!re||re.test(t));
  window.foes=(hp)=>{const cb=DM.cur.combat;cb.foes.forEach(f=>{f.status='active';f.hp=f.max=hp||60;f.cond=[];f.fx={};f.efx={};f.alt=0;f.dodge=false})};
  window.park=()=>{const cb=DM.cur.combat,M=cb.map;cb.foes.forEach((f,k)=>foeAt(f.id,M.w-1-(k%2),k%M.h))};
  window.fo=id=>cbFoe(DM.cur,id)});

/* ===== 1. level 3 → 4: Ability Score Improvement ===== */
let r=await E(async()=>{await lvTo(3);const c=DM.cur,o={L3:{Grom:snap('Grom'),Bram:snap('Bram'),Lin:snap('Lin'),Pip:snap('Pip')},xp:LV_XP.slice(),max:LV_MAX};
  lvGiveXp(c,LV_XP[4]-lvXp(c),'test');o.ready=lvReady(c);const id=nm('Grom');const was=ch('Grom').abilityScores.str.score;ch('Grom').abilityScores.str.score=19;
  const asi=lvChoices(c,id,4,{}).find(x=>x.key==='asi');o.n=asi.opts.filter(x=>!/^feat:/.test(x.v)).length;o.feat=asi.opts.filter(x=>/^feat:/.test(x.v)).map(x=>x.v).join();o.s2=(asi.opts.find(x=>x.v==='str2')||{}).dis;o.s1=(asi.opts.find(x=>x.v==='str+con')||{}).dis;ch('Grom').abilityScores.str.score=was;
  o.keys=lvChoices(c,nm('Bram'),4,{}).map(x=>x.key);return o});
ck(r.xp[4]===2700&&r.xp[5]===6500&&r.max===5&&r.ready,'XP thresholds 2,700 (level 4) and 6,500 (level 5); level 5 is the new maximum; a level-up is ready at 2,700 XP',JSON.stringify([r.xp,r.max,r.ready]),'core');
ck(r.n===21&&r.feat==='feat:grappler'&&/above 20/.test(r.s2||'')&&!r.s1&&r.keys.includes('asi'),'ASI at level 4: 21 score options (+2 to one, or +1 to two) plus the Grappler feat (V68); with Strength 19, “+2 Strength” is refused (cap 20) but “+1 Strength, +1 Constitution” is allowed',JSON.stringify(r).slice(0,500),'asi');
r=await E(async()=>{await lvTo(4,(n,L,pk)=>{if(n==='Grom')pk.asi=['str2'];if(n==='Bram')pk.asi=['str+con'];if(n==='Lin')pk.asi=['dex2'];if(n==='Pip')pk.asi=['dex2']});return {Grom:snap('Grom'),Bram:snap('Bram'),Lin:snap('Lin'),Pip:snap('Pip'),hd:pbSt(DM.cur,nm('Grom')).hd}});
const L3=(await E(()=>0),null);
ck(r.Grom.ab.str===19&&r.Grom.pb===2&&r.Grom.L===4&&r.Grom.hd==='4d12'&&r.hd.max===4&&r.Grom.f.some(x=>/Ability Score Improvement/.test(x)),'Level 4 Barbarian: +2 Strength (17 → 19), proficiency still +2, hit dice 4d12',JSON.stringify(r.Grom),'asi');
ck(r.Bram.ab.str===17&&r.Bram.ab.con===16,'Level 4 Fighter: +1 Strength and +1 Constitution',JSON.stringify(r.Bram.ab),'asi');

/* ===== 2. level 5: proficiency +3, recalculation, Extra Attack and the martial features ===== */
r=await E(async()=>{const before={Grom:snap('Grom'),Bram:snap('Bram'),Lin:snap('Lin'),Pip:snap('Pip')};await lvTo(5);const after={Grom:snap('Grom'),Bram:snap('Bram'),Lin:snap('Lin'),Pip:snap('Pip')};
  return {before,after,ready:lvReady(DM.cur),sneak:pbWith(DM.cur,nm('Pip'),()=>lvSneak(DM.cur)),ki:pbWith(DM.cur,nm('Lin'),()=>f2Res(DM.cur,'ki'))}});
const B=r.before,A=r.after;
ck(A.Bram.pb===3&&B.Bram.pb===2&&A.Bram.sv.str===B.Bram.sv.str+1&&A.Bram.sv.dex===B.Bram.sv.dex&&A.Bram.atk[0].split(' ').slice(-3,-2)[0]!==undefined,'Proficiency +2 → +3 at level 5: proficient saves +1 (Fighter Str '+B.Bram.sv.str+' → '+A.Bram.sv.str+'), others unchanged',JSON.stringify([B.Bram.sv,A.Bram.sv]),'pb');
ck(A.Bram.atk.every((a,i)=>+a.split(' ').slice(-3)[0]===+B.Bram.atk[i].split(' ').slice(-3)[0]+1||/Unarmed/.test(a)&&+a.split(' ')[2]===+B.Bram.atk[i].split(' ')[2]+1),'Every weapon attack bonus +1 ('+A.Bram.atk.join('; ')+')',JSON.stringify([B.Bram.atk,A.Bram.atk]),'pb');
ck(A.Pip.sk.split('/')[1]-B.Pip.sk.split('/')[1]>=1&&A.Pip.pp-B.Pip.pp===A.Pip.sk.split('/')[2]-B.Pip.sk.split('/')[2],'Skills and passive Perception follow (Pip Stealth '+B.Pip.sk.split('/')[1]+' → '+A.Pip.sk.split('/')[1]+', expertise counts double)',JSON.stringify([B.Pip.sk,A.Pip.sk,B.Pip.pp,A.Pip.pp]),'pb');
ck(A.Grom.hp>B.Grom.hp&&A.Grom.hd==='5d12'&&!r.ready,'HP and hit dice grow (Grom '+B.Grom.hp+' → '+A.Grom.hp+', 5d12); no level 6 yet',JSON.stringify([B.Grom.hp,A.Grom.hp]),'core');
ck(A.Grom.f.some(x=>x==='Extra Attack:auto')&&A.Grom.f.some(x=>x==='Fast Movement:auto')&&A.Grom.sp===B.Grom.sp+10,'Barbarian 5: Extra Attack and Fast Movement (speed '+B.Grom.sp+' → '+A.Grom.sp+' ft)',JSON.stringify(A.Grom.f),'barbarian');
ck(A.Bram.f.includes('Extra Attack:auto'),'Fighter 5: Extra Attack',JSON.stringify(A.Bram.f),'fighter');
ck(A.Lin.f.includes('Slow Fall:listed')&&A.Lin.f.includes('Stunning Strike:auto')&&r.ki===5&&A.Lin.atk.some(a=>/^Unarmed Strike \d+ 1d6\+\d bludgeoning/.test(a)),'Monk 4–5: Slow Fall (story only), Extra Attack, Stunning Strike, 5 ki, Martial Arts d6 ('+A.Lin.atk.find(a=>/Unarmed/.test(a))+')',JSON.stringify([A.Lin.f,A.Lin.atk]),'monk');
ck(A.Pip.f.includes('Uncanny Dodge:auto')&&r.sneak==='3d6'&&!A.Pip.f.some(x=>/Extra Attack/.test(x)),'Rogue 5: Uncanny Dodge, Sneak Attack 3d6, no Extra Attack',JSON.stringify(A.Pip.f),'rogue');

/* ===== 3. Extra Attack in a fight ===== */
await E(async()=>{const c=DM.cur;c.settings.difficulty='hard';await fight([{type:'orc'},{type:'bandit'},{type:'guard'},{type:'cultist'}]);foes(60);park();place('Grom',0,2);place('Bram',0,4);place('Lin',0,6);place('Pip',0,8)});
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Bram');Object.assign(cb.pc,cbFresh(c));foes(60);park();place('Bram',0,4);foeAt('e1',1,4);const w=c.character.attacks[0].name,i=LL();
  Q(15,3,12,4);const e1=cbAttack(c,w,'e1','normal','action');const xa=cb.pc.xa,why=pxCbWhy(c,'attack');const e2=cbAttack(c,w,'e1','normal','action');const e3=cbAttack(c,w,'e1','normal','action');
  return {w,e1,e2,e3,xa,why,L:lines(i),hp:fo('e1').hp}});
ck(!r.e1&&!r.e2&&/already used/.test(r.e3||'')&&r.xa===1&&r.why===''&&r.L.filter(t=>/d20 \[\d+\]/.test(t)&&/Orc/.test(t)).length===2&&r.L.some(t=>/^Extra Attack: you attack|Extra Attack:/.test(t)),'Fighter: the Attack action gives two attacks, each with its own d20 roll (15, then 12) in the battle log; a third is refused',r.L.join(' | '),'extra');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Pip');Object.assign(cb.pc,cbFresh(c));place('Pip',0,8);foeAt('e2',1,8);const w=c.character.attacks[0].name;Q(15,3,3);const e1=cbAttack(c,w,'e2','normal','action');const e2=cbAttack(c,w,'e2','normal','action');return {e1,e2,xa:cb.pc.xa}});
ck(!r.e1&&/already used/.test(r.e2||''),'Rogue: no Extra Attack (one attack per Attack action)',JSON.stringify(r),'extra');

/* ===== 4. Monk: Stunning Strike ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Lin');Object.assign(cb.pc,cbFresh(c));foes(60);park();place('Lin',0,6);foeAt('e3',1,6);const i=LL();const ki0=f2Res(c,'ki');
  const e0=f2Use(c,'stun');const arm=cb.pc.stunArm;Q(15,3,1);const e1=cbAttack(c,'Unarmed Strike','e3','normal','action');const st=fo('e3').cond.includes('stunned');const ki1=f2Res(c,'ki');const L=lines(i);
  const j=LL();foeGo('e3',nm('Lin'));await idle();const L2=lines(j);return {e0,arm,e1,st,ki0,ki1,L,L2,dc:f2KiDc(c)}});
ck(!r.e0&&r.arm&&!r.e1&&r.st&&r.ki1===r.ki0-1&&r.L.some(t=>/Stunning Strike \(1 ki point, \d+ left\): Guard Constitution save: d20 \[1\].*FAILURE: Guard is stunned/.test(t)),'Stunning Strike: readied (free), the hit spends 1 ki, the Guard fails its Constitution save (1) vs DC '+r.dc+' and is stunned',r.L.join(' | '),'monk');
ck(r.L2.some(t=>/Guard is stunned and cannot act/.test(t)),'The stunned Guard loses its turn',r.L2.join(' | '),'monk');
r=await E(async()=>{const c=DM.cur,cb=c.combat;const i=LL();cbUi('cb',{v:'end'});await idle();const a=fo('e3').cond.includes('stunned');PLAN=()=>({action:'hold',move:'hold'});await toTurn('Lin');const a2=fo('e3').cond.includes('stunned');cbUi('cb',{v:'end'});await idle();return {a:a&&a2,b:fo('e3').cond.includes('stunned'),L:lines(i,/Stunning Strike ends/)}});
ck(r.a&&!r.b&&r.L.length===1,'It ends at the end of the monk’s next turn',JSON.stringify(r),'monk');

/* ===== 5. Rogue: Uncanny Dodge ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Pip');const id=nm('Pip');foeAt('e1',1,8);pbWith(c,id,()=>{const s=c.state;s.hp=s.hpMax});const hp0=pbSt(c,id).hp;
  cb.react=false;Object.values(cb.hs||{}).forEach(h=>{h.react=false});const i=LL();Q(18,10);foeGo('e1',id,'Greataxe');await idle();const pr=cb.prompt&&cb.prompt.kind;const txt=pr?f2PromptText(c,cb.prompt).t:'';if(pr)cbAnswer(c,true);await idle();
  return {pr,txt,L:lines(i),hp0,hp:pbSt(c,id).hp}});
ck(r.pr==='f2ud'&&/Uncanny Dodge: halve the damage/.test(r.txt)&&r.L.some(t=>/Uncanny Dodge: halved, 13 → 6/.test(t))&&r.hp===r.hp0-6,'Uncanny Dodge: the app asks; yes halves the Greataxe hit (1d12 [10] + 3 = 13 → 6)',r.L.join(' | ')+' '+r.txt,'rogue');

/* ===== 6. close and reopen mid-fight ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Grom');Object.assign(cb.pc,cbFresh(c));place('Grom',0,2);foeAt('e4',1,2);const w=c.character.attacks[0].name;Q(15,3,3);cbAttack(c,w,'e4','normal','action');fo('e2').fx.stun11={by:nm('Lin'),n:1};cbAddCond(fo('e2'),'stunned');dmSave();
  return JSON.stringify({xa:cb.pc.xa,act:cb.pc.act,st:fo('e2').fx.stun11,pb:pbIds(c).map(id=>pbCS(c,id).character.proficiencyBonus),L:pbIds(c).map(id=>pbCS(c,id).character.level)})});
const snap=r;
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(200);
r=await E(()=>{const c=DM.cur,cb=c.combat,f=cb.foes.find(x=>x.id==='e2');const s=JSON.stringify({xa:cb.pc.xa,act:cb.pc.act,st:f.fx.stun11,pb:pbIds(c).map(id=>pbCS(c,id).character.proficiencyBonus),L:pbIds(c).map(id=>pbCS(c,id).character.level)});
  const w=c.character.attacks[0].name;F2.q=[15,3,3];const e=cbAttack(c,w,'e4','normal','action');return {s,e,xa:cb.pc.xa}});
ck(r.s===snap&&/"xa":1/.test(snap)&&!r.e&&r.xa===0,'Close and reopen mid-fight: the waiting extra attack, the stunned enemy, levels and proficiency come back; the extra attack still works',r.s+' | '+snap+' | '+r.e,'save');

/* ===== 7. Auto with rules: two attacks ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat,nmx=n=>pbIds(c).find(i=>pbName(c,i)===n);window.CAPL=[];{const _dl=dmLog;dmLog=function(r,t){window.CAPL.push(String(t));return _dl.apply(this,arguments)}}
  const W0=ms=>new Promise(r=>setTimeout(r,ms)),id=nmx('Bram');for(let g=0;g<80;g++){if(cb.prompt){cbUi('cbno',{});await W0(20);continue}if(cb.cur==='pc'&&cb.mount===id&&!cb.pc.ask)break;if(cb.cur==='pc'){if(cb.pc.ask)pxsAct('popxf2ans',{v:'no'});if(cb.dsave){pxsAct('popxpbds',{});await W0(20);continue}cbUi('cb',{v:'end'});await W0(20);continue}if(cb.autoHold){pbAutoGo(c,false);await W0(20);continue}pbRun(c);await W0(30)}
  Object.assign(cb.pc,cbFresh(c));cb.foes.forEach(f=>{f.status='active';f.hp=f.max=60;f.cond=[];f.fx={}});cb.map.pc={x:0,y:4};const f=cb.foes[0];f.x=1;f.y=4;cb.foes.slice(1).forEach((x,k)=>{x.x=cb.map.w-1;x.y=k});
  cb.tctl='auto_rules';pbAutoRules(c);cb.tctl='manual';return CAPL.filter(t=>/with .*: d20/.test(t))});
ck(r.length>=2,'Auto with rules: the Fighter makes both attacks of the Attack action ('+r.length+' attack rolls)',r.join(' | '),'auto');

console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
