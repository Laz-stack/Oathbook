/* Spells part 2e: Calm Emotions, Enthrall, Levitate, Suggestion, Zone of Truth (app-rolled enemy saves) */
import {f2Open} from './f2_head.mjs';
const H=[['halfelf','bard',{str:8,dex:14,con:13,int:10,wis:12,cha:15},'Tam'],['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['halfling','rogue',{str:8,dex:15,con:14,int:12,wis:10,cha:13},'Pip']];
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:H});
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2200):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
await E(async()=>{await lv3();
  const set=(n,l2)=>{const sp=ch(n).spellcasting;sp.secondLevelSpells=l2.map(x=>({name:x,prepared:true}))};
  set('Tam',['Calm Emotions','Enthrall','Suggestion','Zone of Truth']);set('Mira',['Levitate','Suggestion']);set('Hilda',['Calm Emotions','Zone of Truth']);
  window.LL=()=>{window.CAPL=window.CAPL||[];return window.CAPL.length};window.lines=(i,re)=>(window.CAPL||[]).slice(i).filter(t=>!re||re.test(t));
  window.fresh=()=>{const c=DM.cur,cb=c.combat;pbIds(c).forEach(id=>pbWith(c,id,()=>{const s=c.state;s.hp=s.hpMax;s.cond=[];s.temp=0;if(s.slots)s.slots.used=0;if(s.slots2)s.slots2.used=0;if(c.combat&&c.combat.conc)cbEndConc(c,'test')}));
    if(cb){Object.assign(cb.pc,cbFresh(c));cb.react=false;cb.map.zones=[];cb.map.g='.'.repeat(cb.map.w*cb.map.h)}};
  window.foes=(hp)=>{const cb=DM.cur.combat;cb.foes.forEach(f=>{f.status='active';f.hp=f.max=hp||60;f.cond=[];f.fx={};f.efx={};f.alt=0;f.dodge=false})};
  window.park=()=>{const cb=DM.cur.combat,M=cb.map;cb.foes.forEach((f,k)=>foeAt(f.id,M.w-1-(k%2),k%M.h))};
  window.pick=(raw,o)=>{const c=DM.cur;f3Pick(c,raw);Object.assign(DM.cui,o||{});const i=LL();cbUi('cbgo',{});return {i,err:DM.cuiErr}};
  window.fo=id=>cbFoe(DM.cur,id);dmSave()});
await E(async()=>{const c=DM.cur;c.settings.difficulty='hard';await fight([{type:'bandit'},{type:'cultist'},{type:'guard'},{type:'wolf'},{type:'orc'}]);foes(60);park();place('Tam',0,4);place('Mira',0,2);place('Hilda',0,6);place('Pip',1,8)});

/* ===== 1. Calm Emotions ===== */
let r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Tam');fresh();foes(60);park();place('Tam',0,4);foeAt('e1',5,4);foeAt('e2',6,4);foeAt('e3',6,5);foeAt('e4',5,5);
  const dc=cbSpellStats(c,dmSpellInfo('Calm Emotions')).dc;Q(1,2,20);const x=pick('Calm Emotions',{area:{pt:{x:6,y:4}},opt:'calm'});
  return {dc,err:x.err,L:lines(x.i),fx:['e1','e2','e3','e4'].map(id=>!!fo(id).fx.calmed),conc:cb.conc&&cb.conc.spell,slot:c.state.slots2.used}});
ck(!r.err&&r.fx.join()==='true,true,false,false'&&r.conc==='Calm Emotions'&&r.slot===1&&r.L.some(t=>/Bandit Charisma save: d20 \[1\] .* vs DC \d+ → FAILURE: indifferent/.test(t)&&/Guard Charisma save: d20 \[20\].*SUCCESS/.test(t)&&/Wolf: not a humanoid, no effect/.test(t)),'Calm Emotions (indifferent): the app rolls each humanoid’s Charisma save (Bandit 1, Cultist 2 fail; Guard 20 succeeds); the wolf is not a humanoid; concentration starts',r.L.join(' | '),'calm');
r=await E(async()=>{const c=DM.cur,cb=c.combat;const i=LL();foeGo('e1',nm('Tam'));await idle();const L1=lines(i);const a={L1,hp:c.state.hp};
  await toTurn('Pip');Object.assign(cb.pc,cbFresh(c));place('Pip',4,4);const j=LL();Q(2);cbAttack(c,c.character.attacks[0].name,'e1','normal','action');a.L2=lines(j);a.fx=['e1','e2'].map(id=>!!fo(id).fx.calmed);
  a.t3=cbFoeDamage(c,fo('e3'),4,'piercing',{byPc:true});a.fx2=['e1','e2'].map(id=>!!fo(id).fx.calmed);a.L3=lines(j);return a});
ck(r.L1.some(t=>/Calm Emotions: Bandit is indifferent and does not attack/.test(t))&&!r.L1.some(t=>/Bandit attacks/.test(t)),'An indifferent enemy holds on its turn (no attack)',r.L1.join(' | '),'calm');
ck(r.fx.join()==='false,true'&&r.L2.some(t=>/Calm Emotions ends for Bandit/.test(t))&&r.fx2.join()==='false,false'&&/Calm Emotions ends for Cultist/.test(r.t3),'Attacking it wakes the Bandit; harming the Guard wakes the Cultist too (it sees a friend harmed)',r.L2.join(' | ')+' || '+r.t3,'calm');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Hilda');fresh();foes(60);park();place('Hilda',0,6);foeAt('e1',4,6);foeAt('e2',5,6);place('Pip',3,5);pbWith(c,nm('Pip'),()=>{c.state.cond=['frightened','charmed']});
  Q(1);const x=pick('Calm Emotions',{area:{pt:{x:4,y:6}},opt:'free'});const a={err:x.err,L:lines(x.i),pip:pbSt(c,nm('Pip')).cond.slice(),calm:['e1','e2'].map(id=>!!fo(id).fx.calmed)};
  Object.assign(cb.pc,cbFresh(c));if(cb.conc)cbEndConc(c,'test');c.state.slots2.used=0;Q(20,20);const y=pick('Calm Emotions',{area:{pt:{x:4,y:6}},opt:'calm'});a.L2=lines(y.i);a.conc=!!cb.conc;return a});
ck(!r.err&&r.pip.length===0&&r.calm.join()==='false,false'&&r.L.some(t=>/Pip: no longer frightened or charmed/.test(t)),'Calm Emotions (free allies): Pip is no longer frightened or charmed; enemies are not touched',r.L.join(' | '),'calm');
ck(!r.conc&&r.L2.some(t=>/SUCCESS.*SUCCESS/.test(t)&&/no enemy was calmed/.test(t)),'Both enemies save: concentration ends at once (no enemy was calmed)',r.L2.join(' | '),'calm');
r=await E(async()=>{const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));c.state.slots2.used=0;Q(1,1);pick('Calm Emotions',{area:{pt:{x:4,y:6}},opt:'calm'});const a={before:['e1','e2'].map(id=>!!fo(id).fx.calmed)};const i=LL();cbEndConc(c,'test: concentration broken');a.after=['e1','e2'].map(id=>!!fo(id).fx.calmed);return a});
ck(r.before.join()==='true,true'&&r.after.join()==='false,false','Concentration ends: both enemies stop being indifferent',JSON.stringify(r),'calm');

/* ===== 2. Enthrall ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Tam');fresh();foes(60);park();place('Tam',0,4);foeAt('e1',4,4);foeAt('e2',5,4);foeAt('e5',6,4);
  const dc=cbSpellStats(c,dmSpellInfo('Enthrall')).dc;Q(2,3,18,19);const x=pick('Enthrall',{targets:['e1','e2']});const a={dc,err:x.err,L:lines(x.i),fx:['e1','e2'].map(id=>!!fo(id).fx.enthr),conc:cb.conc};
  fo('e5').fx.deaf2={by:'x',dc:10};Object.assign(cb.pc,cbFresh(c));const y=pick('Enthrall',{targets:['e5']});a.deaf=y.err;delete fo('e5').fx.deaf2;return a});
ck(!r.err&&r.fx.join()==='true,false'&&!r.conc&&r.L.some(t=>/Bandit Wisdom save: d20 with advantage \(it is fighting you\) \[2, 3\].*FAILURE: enthralled/.test(t)&&/Cultist Wisdom save: d20 with advantage \(it is fighting you\) \[18, 19\].*SUCCESS/.test(t)),'Enthrall: Wisdom saves with advantage (they are fighting you): Bandit [2,3] fails, Cultist [18,19] saves; not concentration',r.L.join(' | '),'enthrall');
ck(/cannot hear you/.test(r.deaf||''),'An enemy that cannot hear (deafened) cannot be targeted',r.deaf,'enthrall');
r=await E(async()=>{const c=DM.cur,cb=c.combat;['e2','e3','e4','e5'].forEach(id=>{fo(id).status='dead'});await toTurn('Pip');Object.assign(cb.pc,cbFresh(c));place('Pip',1,8);cb.map.g='.'.repeat(cb.map.w*cb.map.h);
  for(let x=0;x<cb.map.w;x++){cb.map.g=cb.map.g.substring(0,7*cb.map.w+x)+'#'+cb.map.g.substring(7*cb.map.w+x+1)}
  const i=LL();Q(4);const e=f2Hide(c,false);const L=lines(i);['e2','e3','e4','e5'].forEach(id=>{fo(id).status='active'});cb.map.g='.'.repeat(cb.map.w*cb.map.h);return {e,L,pp:F2_PP.bandit}});
ck(r.L.some(t=>/passive Perception among the enemies: 5, Bandit/.test(t))&&r.pp===10,'Pip hides from the enthralled Bandit: its passive Perception counts as 10 − 5 = 5 (back to 10 afterwards)',r.e+' '+r.L.join(' | '),'enthrall');
r=await E(async()=>{const c=DM.cur,cb=c.combat;fo('e1').fx.enthr.r=1;fo('e1')._f10r=-1;const i=LL();cbFoeEnd(c,fo('e1'));return {L:lines(i),fx:!!fo('e1').fx.enthr}});
ck(!r.fx&&r.L.some(t=>/Enthrall ends for Bandit \(1 minute has passed\)/.test(t)),'Enthrall ends after 1 minute (10 of the enemy’s turns)',r.L.join(' | '),'enthrall');

/* ===== 3. Levitate ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Mira');fresh();foes(60);park();place('Mira',0,2);place('Pip',4,3);foeAt('e3',5,3);
  Q(1);const x=pick('Levitate',{targets:['e3']});const a={err:x.err,L:lines(x.i),alt:fo('e3').alt,fx:!!fo('e3').fx.levit,conc:cb.conc&&cb.conc.spell};
  const i=LL();const pos=[fo('e3').x,fo('e3').y];cb.plans.e3={action:'attack',attack:'Spear',move:'advance'};cb.targets.e3=nm('Pip');foeGo('e3',nm('Pip'),'Spear','advance');await idle();a.L2=lines(i);a.pos=[fo('e3').x,fo('e3').y].join()===pos.join();a.alt2=fo('e3').alt;return a});
ck(!r.err&&r.fx&&r.alt===20&&r.conc==='Levitate'&&r.L.some(t=>/Guard Constitution save: d20 \[1\].*FAILURE.*rises 20 ft/.test(t)),'Levitate: the Guard fails its Constitution save (app roll 1) and rises 20 ft; concentration',r.L.join(' | '),'levitate');
ck(r.pos&&r.alt2===20&&r.L2.some(t=>/Levitate: Guard hangs 20 ft in the air and cannot move/.test(t))&&!r.L2.some(t=>/Guard attacks/.test(t)),'On its turn the floating Guard cannot move, and its spear cannot reach Pip on the ground',r.L2.join(' | '),'levitate');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Mira');const t=cbEndConc(c,'test: concentration broken');return {t,alt:fo('e3').alt,fx:!!fo('e3').fx.levit}});
ck(r.alt===0&&!r.fx&&/floats gently down/.test(r.t),'Concentration ends: the Guard floats gently down (no falling damage)',r.t,'levitate');
r=await E(async()=>{const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));c.state.slots.used=0;c.state.slots2.used=0;Q(20);const x=pick('Levitate',{targets:['e3']});return {L:lines(x.i),conc:!!cb.conc,alt:fo('e3').alt}});
ck(!r.conc&&r.alt===0&&r.L.some(t=>/SUCCESS: it stays on the ground.*the target resisted/.test(t)),'Levitate saved (20): it stays down and concentration ends',r.L.join(' | '),'levitate');

/* ===== 4. Suggestion ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));c.state.slots.used=0;c.state.slots2.used=0;foeAt('e3',4,2);foeAt('e4',3,2);
  const a={};a.noTxt=pick('Suggestion',{targets:['e3'],sug:''}).err;Object.assign(cb.pc,cbFresh(c));a.wolf=pick('Suggestion',{targets:['e4'],sug:'Go away'}).err;Object.assign(cb.pc,cbFresh(c));
  Q(1);const x=pick('Suggestion',{targets:['e3'],sug:'Put down your spear and walk home to your family'});a.err=x.err;a.L=lines(x.i);a.fx=fo('e3').fx.sugg;a.conc=cb.conc&&cb.conc.spell;a.dm=pbStateText(c).split('\n').filter(l=>/SAVE SPELLS/.test(l)).join(' ');
  const i=LL();a.dmg=cbFoeDamage(c,fo('e3'),3,'fire',{byPc:true});a.fx2=!!fo('e3').fx.sugg;return a});
ck(/Type your suggestion/.test(r.noTxt||'')&&/cannot understand you/.test(r.wolf||''),'Suggestion is refused without words, and on the wolf (a beast cannot understand)',JSON.stringify([r.noTxt,r.wolf]),'suggestion');
ck(!r.err&&r.fx&&/Put down your spear/.test(r.fx.text)&&r.conc==='Suggestion'&&r.L.some(t=>/Guard Wisdom save: d20 \[1\].*FAILURE: it will follow the suggestion/.test(t))&&/Guard follows the suggestion of Mira: “Put down your spear/.test(r.dm),'Suggestion: the app rolls the Guard’s Wisdom save (1, fails); the Dungeon Master is told the words and plays it out (Narrative)',JSON.stringify(r).slice(0,1500),'suggestion');
ck(!r.fx2&&/Suggestion on Guard ends: it was harmed/.test(r.dmg),'Harming the Guard ends the Suggestion',r.dmg,'suggestion');
r=await E(async()=>{const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));if(cb.conc)cbEndConc(c,'t');c.state.slots.used=0;c.state.slots2.used=0;Q(20);const x=pick('Suggestion',{targets:['e3'],sug:'Leave'});return {L:lines(x.i),conc:!!cb.conc}});
ck(!r.conc&&r.L.some(t=>/SUCCESS: it ignores you/.test(t)),'Suggestion saved: no effect, concentration ends',r.L.join(' | '),'suggestion');

/* ===== 5. Zone of Truth ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Hilda');fresh();foes(60);park();place('Hilda',0,6);foeAt('e1',4,6);foeAt('e2',5,6);place('Pip',3,6);
  cb.conc={spell:'Bless'};Q(1,20,2);const x=pick('Zone of Truth',{area:{pt:{x:4,y:6}}});const z=f6Zs(c,'truth')[0];const a={err:x.err,L:lines(x.i),conc:cb.conc&&cb.conc.spell,z:z&&{left:z.left,res:z.res,n:z.cells.length}};
  render(false);await W(20);a.ov=document.querySelectorAll('.f6zv-truth').length;
  const i=LL();Q(15);foeGo('e1',nm('Hilda'),'Scimitar','hold');await idle();a.L2=lines(i);a.res=JSON.stringify(f6Zs(c,'truth')[0].res);return a});
ck(!r.err&&r.z&&r.z.left===100&&r.conc==='Bless'&&r.L.some(t=>/Bandit Charisma save: d20 \[1\].*cannot lie/.test(t)&&/Cultist Charisma save: d20 \[20\].*SUCCESS/.test(t)&&/Pip: Charisma save/.test(t))&&r.ov>0,'Zone of Truth: a 15-ft zone on the map; the app rolls Charisma saves (Bandit fails, Cultist saves, Pip too); not concentration (Bless kept)',r.L.join(' | ')+' ov='+r.ov,'truth');
ck(r.L2.some(t=>/Zone of Truth, start of its turn: Bandit Charisma save: d20 \[15\].*SUCCESS/.test(t))&&/"e1":"ok"/.test(r.res),'An enemy that starts its turn in the zone saves again (Bandit now succeeds)',r.L2.join(' | '),'truth');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Pip');const i=LL();return {L:lines(i)}});
r=await E(async()=>{const c=DM.cur;return CAPL.filter(t=>/Zone of Truth, start of your turn/.test(t))});
ck(r.length>=1,'A hero who starts the turn in the zone saves again',r.join(' | '),'truth');

/* ===== 6. Dungeon Master text; close and reopen mid-fight ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Tam');Object.assign(cb.pc,cbFresh(c));c.state.slots2.used=0;foeAt('e1',4,6);foeAt('e2',5,6);foeAt('e5',4,4);place('Tam',0,4);
  Q(1,1);pick('Calm Emotions',{area:{pt:{x:4,y:6}},opt:'calm'});fo('e5').fx.enthr={by:nm('Tam'),r:7};
  await toTurn('Mira');Object.assign(cb.pc,cbFresh(c));c.state.slots2.used=0;foeAt('e3',3,2);Q(1);pick('Levitate',{targets:['e3']});
  const txt=pbStateText(c).split('\n').filter(l=>/SAVE SPELLS/.test(l)).join(' ');dmSave();
  return {txt,snap:JSON.stringify({fx:cb.foes.map(f=>[f.fx.calmed||0,f.fx.levit||0,f.fx.enthr||0,f.alt||0]),z:cb.map.zones.filter(z=>z.k==='truth').map(z=>[z.left,z.res,z.cells.length]),conc:Object.keys(cb.hs).map(id=>(id===cb.mount?cb.conc:cb.hs[id].conc)||null)})}});
ck(/Bandit is indifferent/.test(r.txt)&&/Guard is levitating 20 ft up/.test(r.txt)&&/Orc is enthralled by Tam/.test(r.txt)&&/Zone of Truth of Hilda/.test(r.txt),'The Dungeon Master is told: indifferent, levitating, enthralled, the Zone of Truth and who cannot lie',r.txt,'dm');
const snap=r.snap;
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(200);
r=await E(()=>{const c=DM.cur,cb=c.combat;return JSON.stringify({fx:cb.foes.map(f=>[f.fx.calmed||0,f.fx.levit||0,f.fx.enthr||0,f.alt||0]),z:cb.map.zones.filter(z=>z.k==='truth').map(z=>[z.left,z.res,z.cells.length]),conc:Object.keys(cb.hs).map(id=>(id===cb.mount?cb.conc:cb.hs[id].conc)||null)})});
ck(r===snap&&/"Calm Emotions"/.test(snap)&&/"Levitate"/.test(snap)&&/20\]/.test(snap),'Close and reopen mid-fight: indifferent and floating enemies, Enthrall turns left, the Zone of Truth and both concentrations come back',r===snap?'':snap.slice(0,700)+'\n       '+r.slice(0,700),'save');

/* ===== 7. Auto with rules / Auto with AI ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat,nmx=n=>pbIds(c).find(i=>pbName(c,i)===n);window.CAPL=[];{const _dl=dmLog;dmLog=function(r,t){window.CAPL.push(String(t));return _dl.apply(this,arguments)}}
  const go=async n=>{const id=nmx(n),W0=ms=>new Promise(r=>setTimeout(r,ms));for(let g=0;g<80;g++){if(cb.prompt){cbUi('cbno',{});await W0(20);continue}if(cb.cur==='pc'&&cb.mount===id&&!cb.pc.ask)break;if(cb.cur==='pc'){if(cb.pc.ask)pxsAct('popxf2ans',{v:'no'});if(cb.dsave){pxsAct('popxpbds',{});await W0(20);continue}cbUi('cb',{v:'end'});await W0(20);continue}if(cb.autoHold){pbAutoGo(c,false);await W0(20);continue}pbRun(c);await W0(30)}};
  const all=()=>cb.foes.forEach(f=>{f.status='active';f.hp=f.max=60;f.cond=[];f.fx={};f.efx={};f.alt=0});
  await go('Tam');if(cb.conc)cbEndConc(c,'t');all();pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax});cb.map.zones=[];Object.assign(cb.pc,cbFresh(c));c.state.slots.used=0;c.state.slots2.used=0;cb.map.pc={x:0,y:4};
  const pos=[[5,4],[6,4],[6,5],[12,0],[12,9]];cb.foes.forEach((f,k)=>{f.x=pos[k][0];f.y=pos[k][1]});F2.q=[1,1,1];cb.tctl='auto_rules';let i=CAPL.length;pbAutoRules(c);const L1=CAPL.slice(i);const calm=cb.foes.filter(f=>f.fx.calmed).length;cb.tctl='manual';
  await go('Mira');if(cb.conc)cbEndConc(c,'t');Object.assign(cb.pc,cbFresh(c));c.state.slots.used=0;c.state.slots2.used=0;cb.map.pc={x:0,y:2};cb.foes.forEach(f=>{f.hp=10});const g=cb.foes.find(f=>f.key==='guard');g.x=3;g.y=2;g.hp=30;F2.q=[1];cb.tctl='auto_rules';i=CAPL.length;pbAutoRules(c);const L2=CAPL.slice(i);cb.tctl='manual';
  await go('Tam');if(cb.conc)cbEndConc(c,'t');Object.assign(cb.pc,cbFresh(c));c.state.slots2.used=0;const opts=pbOptions(c).map(o=>o.label).filter(l=>/Calm Emotions|Levitate|Enthrall|Zone of Truth|Suggestion/.test(l));
  return {L1,calm,L2,lev:!!g.fx.levit,opts}});
ck(r.calm>=2&&r.L1.some(t=>/^You cast Calm Emotions/.test(t)),'Auto with rules: three humanoids clustered → Tam casts Calm Emotions (the app rolls their saves)',r.L1.join(' | ').slice(0,700),'auto');
ck(r.lev&&r.L2.some(t=>/^You cast Levitate .*on Guard/.test(t)),'Auto with rules: Mira casts Levitate on the toughest melee-only enemy (the Guard, 30 HP)',r.L2.join(' | ').slice(0,700),'auto');
ck(r.opts.some(l=>/Calm Emotions/.test(l))&&r.opts.some(l=>/Enthrall/.test(l))&&r.opts.some(l=>/Zone of Truth/.test(l))&&!r.opts.some(l=>/Suggestion/.test(l)),'Auto with AI: Calm Emotions, Enthrall and Zone of Truth are offered; Suggestion is not (it needs your words)',JSON.stringify(r.opts),'auto');

/* ===== 8. statuses ===== */
r=await E(()=>['Calm Emotions','Enthrall','Levitate','Suggestion','Zone of Truth'].map(n=>n+':'+F3_SP[n].st+':'+(F4_NOTYET[n]||'')));
ck(r.every(x=>/:auto:$/.test(x)),'All five spells are now automatic in fights (no "not yet" reason left)',JSON.stringify(r),'status');

console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
