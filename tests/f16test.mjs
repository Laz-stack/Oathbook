/* Enemy actions: Rampage, Nimble Escape, Aggressive, Parry, Web, Fire Breath, surprise, Bugbear Surprise Attack */
import {f13Open} from './f13_head.mjs';
const H=[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['elf','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['halfling','rogue',{str:8,dex:15,con:14,int:12,wis:10,cha:13},'Pip']];
const {b,p,errs,URL}=await f13Open(+(process.argv[2]||7),H);
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2400):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
await E(async()=>{await lvTo(3);const c=DM.cur;c.settings.difficulty='hard';
  await fight([{type:'gnoll'},{type:'goblin'},{type:'orc'},{type:'banditcaptain'},{type:'giantspider'},{type:'bugbear'},{type:'hellhound'},{type:'guard'}]);foes(60);park();
  window.only=(ids)=>{DM.cur.combat.foes.forEach(f=>{if(!ids.includes(f.id))f.status='dead'})};
  window.heal=()=>{const c=DM.cur;pbIds(c).forEach(id=>pbWith(c,id,()=>{const s=c.state;s.hp=s.hpMax;s.cond=[];s.death={s:0,f:0,stable:false,dead:false};if(c.combat){delete c.combat.fx.sweb16;delete c.combat.fx.surp16;c.combat.react=false}}))};
  window.G=(cells)=>{const M=DM.cur.combat.map,g='.'.repeat(M.w*M.h).split('');cells.forEach(([x,y,ch])=>g[y*M.w+x]=ch);M.g=g.join('')};
  window.only1=(keep)=>{const c=DM.cur;pbIds(c).forEach(id=>{if(!keep.includes(pbName(c,id)))pbWith(c,id,()=>{c.state.death={s:0,f:3,stable:false,dead:true}})})};
  window.revive=()=>{const c=DM.cur;pbIds(c).forEach(id=>pbWith(c,id,()=>{c.state.death={s:0,f:0,stable:false,dead:false};if(c.state.hp<=0)c.state.hp=5}))};
  window.spots=()=>{place('Bram',0,2);place('Mira',0,0);place('Hilda',0,9);place('Pip',0,6)}});

/* ===== Gnoll Rampage ===== */
let r=await E(async()=>{const c=DM.cur,cb=c.combat;heal();foes(60);only(['e1']);spots();place('Pip',1,6);place('Bram',3,6);foeAt('e1',2,7);pbWith(c,nm('Pip'),()=>{c.state.hp=1});
  const i=LL();Q(15,3, 15,2);foeGo('e1',nm('Pip'),'Spear','hold');await idle();const a={L:lines(i),pos:[fo('e1').x,fo('e1').y],pip:pbSt(c,nm('Pip')).hp};
  heal();foes(60);only(['e1']);foeAt('e1',2,7);const j=LL();Q(15,3);foeGo('e1',nm('Pip'),'Spear','hold');await idle();a.L2=lines(j);
  heal();foes(60);only(['e1']);spots();place('Pip',1,6);foeAt('e1',2,7);place('Bram',11,0);place('Hilda',11,9);place('Mira',11,5);pbWith(c,nm('Pip'),()=>{c.state.hp=1});fo('e1')._rampR=-1;const k=LL();Q(15,3);foeGo('e1',nm('Pip'),'Spear','hold');await idle();a.L3=lines(k);return a});
ck(r.pip===0&&r.L.some(t=>/Gnoll goes on a Rampage \(bonus action\).*bites Bram/.test(t))&&r.L.some(t=>/Gnoll attacks .*Bite: d20 \[15\]/.test(t)),'Gnoll Rampage: it drops Pip with its spear, then (bonus action) bites Bram, who stands next to it',r.L.join(' | '),'rampage');
ck(!r.L2.some(t=>/Rampage/.test(t)),'No Rampage when Pip stays up',r.L2.join(' | '),'rampage');
ck(r.L3.some(t=>/could Rampage, but it cannot reach another standing hero/.test(t))&&!r.L3.some(t=>/Bite/.test(t)),'No Rampage when no other hero is within half its speed (it never bites the fallen hero)',r.L3.join(' | '),'rampage');

/* ===== Goblin Nimble Escape, Orc Aggressive ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;heal();foes(60);only(['e2','e3']);spots();foeAt('e2',1,6);foeAt('e3',11,2);
  const i=LL();Q(15,3);cb.plans.e2={action:'attack',attack:'Scimitar',move:'retreat'};cb.targets.e2=nm('Pip');const was=cb.cur;cb.cur='e2';cb.hero=null;pbFoeTurn(c,fo('e2'));await idle();const a={L:lines(i),prompt:cb.prompt&&cb.prompt.kind,d:mapDist(mapTok(c,nm('Pip')),fo('e2'))};
  const j=LL();const x0=fo('e3').x;foeGo('e3',nm('Bram'),'Greataxe','advance');await idle();a.L2=lines(j);a.moved=(x0-fo('e3').x)*5;return a});
ck(r.L.some(t=>/Goblin uses Nimble Escape \(bonus action\): it disengages/.test(t))&&!r.prompt&&r.d>5,'Goblin Nimble Escape: after its attack it backs away from Pip without an opportunity attack',JSON.stringify(r).slice(0,900),'nimble');
ck(r.L2.some(t=>/Orc is Aggressive \(bonus action\)/.test(t))&&r.moved>30,'Orc Aggressive: 55 ft from Bram, it moves '+r.moved+' ft (more than its 30 ft speed)',r.L2.join(' | '),'aggressive');

/* ===== Bandit captain Parry ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;heal();foes(60);only(['e4']);spots();foeAt('e4',1,2);place('Pip',1,3);
  await toTurn('Bram');Object.assign(cb.pc,cbFresh(c));const w=c.character.attacks[0].name,bon=c.character.attacks[0].attackBonus;const need=15-bon;const i=LL();Q(need,3,3);cbAttack(c,w,'e4','normal','action');const a={L:lines(i),react:fo('e4').react,need};
  const j=LL();cb.pc.act=false;Q(need,3,3);cbAttack(c,w,'e4','normal','action');a.L2=lines(j);await toTurn('Pip');Object.assign(cb.pc,cbFresh(c));const pw=c.character.attacks.find(x=>!/bow/i.test(x.name)).name,pb=c.character.attacks.find(x=>!/bow/i.test(x.name)).attackBonus;
  fo('e4').react=false;Object.assign(cb.pc,cbFresh(c));const k=LL();Q(20,3,3,3);cbAttack(c,pw,'e4','normal','action');a.L3=lines(k);a.r3=fo('e4').react;
  fo('e4').react=false;Object.assign(cb.pc,cbFresh(c));const l=LL();Q(19,3,3);cbAttack(c,pw,'e4','normal','action');a.L4=lines(l);a.r4=fo('e4').react;
  const m=LL();fo('e4').react=true;foeGo('e4',nm('Pip'),'Scimitar','hold');await idle();a.after=fo('e4').react;return a});
ck(r.L.some(t=>/uses Parry \(reaction\): AC 17 → MISS/.test(t))&&r.react,'Parry: Bram’s attack would just hit (AC 15); the captain parries (AC 17) and misses him; its reaction is used',r.L.join(' | '),'parry');
ck(r.L2.some(t=>/→ HIT/.test(t))&&!r.L2.some(t=>/Parry/.test(t)),'Once per round: a second attack before its next turn (Action Surge) hits (no reaction left)',r.L2.join(' | '),'parry');
ck(!r.L3.some(t=>/Parry/.test(t))&&!r.r3&&!r.L4.some(t=>/Parry/.test(t))&&!r.r4,'No Parry against a natural 20, or when +2 AC would not turn the hit into a miss (the reaction is kept)',r.L3.join(' | ')+' || '+r.L4.join(' | '),'parry');
ck(r.after===false,'Its reaction comes back at the start of its turn',String(r.after),'parry');

/* ===== Giant spider Web ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;heal();foes(60);only(['e5']);spots();only1(['Pip','Bram']);place('Bram',0,0);foeAt('e5',6,6);delete fo('e5').rc;
  const i=LL();Q(15);foeGo('e5',nm('Pip'),'Bite','advance');await idle();const a={L:lines(i),cond:pbSt(c,nm('Pip')).cond.slice(),fx:JSON.stringify(pbWith(c,nm('Pip'),()=>c.combat.fx.sweb16)),rc:JSON.stringify(fo('e5').rc)};
  foeAt('e5',6,6);const j=LL();Q(3);foeGo('e5',nm('Pip'),'Web','hold');await idle();a.L2=lines(j);
  foeAt('e5',6,6);only1(['Bram']);const k=LL();Q(6,15);foeGo('e5',nm('Bram'),'Bite','hold');revive();await idle();a.L3=lines(k);a.rc3=JSON.stringify(fo('e5').rc);
  await toTurn('Pip');Object.assign(cb.pc,cbFresh(c));a.list=f2List(c).filter(x=>/^sweb/.test(x.k)).map(x=>x.name);const l=LL();Q(18);a.e=f2Use(c,'swebfree');a.L4=lines(l);a.free=!pbSt(c,nm('Pip')).cond.includes('restrained');return a});
ck(r.L.some(t=>/Giant spider attacks .*Web: d20 \[15\].*HIT\. Pip is caught in sticky webbing: RESTRAINED/.test(t))&&r.cond.includes('restrained')&&/"Web":false/.test(r.rc),'Web: the spider webs Pip 30 ft away (a ranged attack, roll 15): Pip is restrained; the web needs recharging',r.L.join(' | '),'web');
ck(r.L2.some(t=>/recharge \(Web\): d6 \[3\] → not yet/.test(t))&&!r.L2.some(t=>/with Web/.test(t)),'Start of its next turn: recharge d6 [3], not ready, so no web',r.L2.join(' | '),'web');
ck(r.L3.some(t=>/recharge \(Web\): d6 \[6\] → ready again/.test(t))&&r.L3.some(t=>/attacks .*Web/.test(t)),'d6 [6]: ready again, and it webs Bram',r.L3.join(' | '),'web');
ck(r.list.length>=1&&!r.e&&r.free&&r.L4.some(t=>/break free of the spider’s web: .*\[18\].*Free!/.test(t)),'Pip breaks free with a Strength (Athletics) check (18) from Features',r.L4.join(' | ')+' '+JSON.stringify(r.list),'web');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Pip');Object.assign(cb.pc,cbFresh(c));place('Pip',1,1);const L0=f2List(c).filter(x=>/^swebcut/.test(x.k)).map(x=>x.name+'|'+x.why);const i=LL();Q(15,1);const e=f2Use(c,'swebcut:'+nm('Bram'));
  const a={L0,e,L:lines(i),fx:JSON.stringify(pbWith(c,nm('Bram'),()=>c.combat.fx.sweb16||null))};Object.assign(cb.pc,cbFresh(c));Q(15,1);f2Use(c,'swebcut:'+nm('Bram'));a.free=!pbSt(c,nm('Bram')).cond.includes('restrained');
  /* Auto with rules: a webbed hero breaks free */
  pbWith(c,nm('Pip'),()=>{c.state.cond.push('restrained');c.combat.fx.sweb16={dc:12,hp:5}});Object.assign(cb.pc,cbFresh(c));cb.tctl='auto_rules';const j=LL();Q(19);pbAutoRules(c);cb.tctl='manual';a.L2=lines(j,/break free/);return a});
ck(r.L0.length===1&&!r.e&&r.L.some(t=>/hacks at the webbing on Bram .*HIT.*webbing has 1 of 5 HP left/.test(t))&&r.free,'An ally next to Bram cuts the webbing (AC 10, 5 HP): 4 damage leaves 1 HP, the next cut frees him',JSON.stringify(r).slice(0,1200),'web');
ck(r.L2.length===1,'Auto with rules: a webbed hero uses the action to break free',JSON.stringify(r.L2),'web');

/* ===== Hell hound ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;heal();foes(60);only(['e7','e2']);spots();only1(['Pip','Bram']);place('Pip',2,6);place('Bram',2,5);foeAt('e7',4,6);foeAt('e2',2,7);delete fo('e7').rc;G([[3,6,'C']]);
  const cov={Pip:f3HCov(c,{x:4,y:6},nm('Pip')).label,Bram:f3HCov(c,{x:4,y:6},nm('Bram')).label};const hp0={Pip:pbSt(c,nm('Pip')).hp,Bram:pbSt(c,nm('Bram')).hp};
  const i=LL();Q(5,5,5,5,5,5, 2,2,2);foeGo('e7',nm('Pip'),'Bite','hold');await idle();const a={cov,L:lines(i),rc:JSON.stringify(fo('e7').rc),gob:fo('e2').hp,hp:{Pip:pbSt(c,nm('Pip')).hp,Bram:pbSt(c,nm('Bram')).hp},hp0};
  heal();only1(['Pip']);const j=LL();Q(2,15,4,3,3);foeGo('e7',nm('Pip'),'Bite','advance');revive();await idle();a.L2=lines(j);G([]);return a});
ck(r.L.some(t=>/Hell hound uses Fire Breath \(recharge 5–6\) in a 15-ft cone.*6d6 \[5, 5, 5, 5, 5, 5\] = 30 fire/.test(t))&&/"breath":false/.test(r.rc),'Hell hound Fire Breath: one 6d6 roll (30) for the cone; then it needs recharging',r.L.join(' | '),'hound');
ck(r.L.some(t=>/Goblin Dexterity save.*\(its own side!\)/.test(t))&&r.gob<60,'Friendly fire: the Goblin in the cone is burned too',r.L.join(' | '),'hound');
ck(Object.values(r.cov).some(x=>/cover/.test(x))?r.L.some(t=>/half cover|three-quarters cover/.test(t)):true,'Cover helps the Dexterity save ('+JSON.stringify(r.cov)+')',r.L.join(' | '),'hound');
ck(r.L2.some(t=>/recharge \(Fire Breath\): d6 \[2\] → not yet/.test(t))&&r.L2.some(t=>/Hell hound attacks .*Bite.*plus 2d6 \[\d, \d\] = \d+ fire/.test(t)),'Next turn: recharge 2 (not ready), so it bites: piercing plus 2d6 fire',r.L2.join(' | '),'hound');
r=await E(()=>{const c=DM.cur;const t=cbFoeDamage(c,fo('e7'),20,'fire',{byPc:true});return {t,hp:fo('e7').hp,type:MON.hellhound.type}});
ck(/immune to fire/.test(r.t)&&r.type==='fiend','Hell hound: immune to fire; a fiend (Magic Circle against fiends now has a target)',JSON.stringify(r),'hound');

/* ===== surprise ===== */
r=await E(async()=>{const c=DM.cur;cbFinish(c,'victory');await idle();popClose({now:true});heal();c.party.members.forEach(m=>m.control='manual');
  /* the enemies ambush: high Stealth rolls, so every hero is surprised */
  Q(10,10,10,10,10,10,10,10, 20,20,20,20);cbBegin(c,{terrain:'open',enemies:[{type:'bugbear'},{type:'goblin'},{type:'goblin'},{type:'bugbear'}],surprise:'enemies'});await idle();popClose({now:true});
  const cb=c.combat;const a={L:CAPL.filter(t=>/Ambush|SURPRISED|notices/.test(t)).slice(-6),surp:cb.surp16,hfx:pbIds(c).map(id=>!!(f3HFx(c,id)||{}).surp16),react:pbIds(c).map(id=>id===cb.mount?cb.react:cb.hs[id].react)};return a});
ck(r.surp&&r.surp.side==='enemies'&&r.surp.ids.length===4&&r.hfx.every(Boolean)&&r.react.every(Boolean)&&r.L.some(t=>/Ambush! The enemies’ Stealth: Bugbear 1 d20 \[20\] \+6 = 26/.test(t)),'The enemies ambush: the app rolls their Stealth (20 + 6 = 26 for a bugbear) against each hero’s passive Perception: all 4 heroes are surprised, with no reactions',JSON.stringify(r).slice(0,1200),'surprise');
r=await E(async()=>{const c=DM.cur,cb=c.combat;const f=cb.foes.find(x=>x.key==='bugbear');cb.foes.forEach(o=>{o.hp=o.max=60});
  const tgt=pbIds(c)[0];place(pbName(c,tgt),f.x-1,f.y);const i=LL();cb.round=1;Q(15,4,4,3,3);foeGo(f.id,tgt,'Morningstar','hold');await idle();const a={L:lines(i)};
  cb.round=2;const j=LL();Q(15,4,4);foeGo(f.id,tgt,'Morningstar','hold');await idle();a.L2=lines(j);cb.round=1;
  /* a surprised hero's first turn */
  const id=pbIds(c).find(x=>(f3HFx(c,x)||{}).surp16);const k=LL();await toTurn(pbName(c,id));a.n=pbName(c,id);a.L3=lines(k,/surprised/);a.pc=[cb.pc.act,cb.pc.bonus,cbMoveLeft(c)];cbUi('cb',{v:'end'});await idle();a.after=!!(f3HFx(c,id)||{}).surp16;
  pbIds(c).forEach(h=>{const s=pbSt(c,h);s.hp=s.hpMax});return a});
ck(r.L.some(t=>/Bugbear 1 attacks .*Morningstar.*\+ Surprise Attack \(you were surprised\) 2d6 \[3, 3\] = 6/.test(t))&&!r.L2.some(t=>/Surprise Attack/.test(t)),'Bugbear Surprise Attack: +2d6 on its first-round hit against a surprised hero; not in round 2',r.L.join(' | ')+' || '+r.L2.join(' | '),'surprise');
ck(r.L3.some(t=>new RegExp(r.n+' is surprised: no move, action or bonus action this turn').test(t))&&r.pc.join()==='true,true,0'&&!r.after,'A surprised hero’s first turn: no action, bonus action or movement; then the surprise is over',JSON.stringify(r),'surprise');
r=await E(async()=>{const c=DM.cur;cbFinish(c,'victory');await idle();popClose({now:true});heal();
  /* the heroes ambush: they roll Stealth; the enemies' passive Perception */
  Q(10,10,10,10,10,10, 19,19,19,19,19,19,19,19);cbBegin(c,{terrain:'open',enemies:[{type:'guard'},{type:'hobgoblin'}],surprise:'heroes'});await idle();popClose({now:true});const cb=c.combat;
  const a={L:CAPL.filter(t=>/Ambush by the heroes|SURPRISED|not surprised/.test(t)).slice(-4),fx:cb.foes.map(f=>!!f.fx.surp16),react:cb.foes.map(f=>f.react)};
  const f=cb.foes[0];const i=LL();cb.plans[f.id]={action:'attack',attack:'Spear',move:'advance'};foeGo(f.id,pbIds(c)[0],'Spear','advance');await idle();a.L2=lines(i);a.fx2=!!f.fx.surp16;a.r2=f.react;
  dmSave();a.snap=JSON.stringify({s:cb.surp16,f:cb.foes.map(o=>[o.fx,o.react,o.rc||null])});return a});
ck(r.L.some(t=>/Ambush by the heroes! Stealth:/.test(t))&&r.fx.every(Boolean)&&r.react.every(Boolean),'The heroes ambush: their Stealth beats both enemies’ passive Perception: both enemies are surprised (no reactions)',JSON.stringify(r).slice(0,1000),'surprise');
ck(r.L2.some(t=>/Guard is surprised: it cannot move or act this turn/.test(t))&&!r.L2.some(t=>/Guard (attacks|moves)/.test(t))&&!r.fx2&&r.r2===false,'The surprised Guard loses its first turn; afterwards it can react again',r.L2.join(' | '),'surprise');
const snap=r.snap;
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(200);
r=await E(()=>{const c=DM.cur,cb=c.combat;return {s:JSON.stringify({s:cb.surp16,f:cb.foes.map(o=>[o.fx,o.react,o.rc||null])}),dm:pbStateText(c)}});
ck(r.s===snap&&/ENEMY ACTIONS \(tracked by the app/.test(r.dm),'Close and reopen mid-fight: surprise, reactions used and recharge states come back; the Dungeon Master is told',r.s===snap?r.dm.slice(-500):snap.slice(0,400)+'\n       '+r.s.slice(0,400),'save');
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
