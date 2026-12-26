/* Spells part 3a: 3rd-level damage and condition spells */
import {f13Open} from './f13_head.mjs';
const {b,p,errs,URL}=await f13Open(+(process.argv[2]||7));
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2400):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
await E(async()=>{await lvTo(5);
  set3('Mira',['Fireball','Lightning Bolt','Vampiric Touch','Fear','Slow','Hypnotic Pattern','Bestow Curse','Haste','Blink','Dispel Magic','Remove Curse']);
  set3('Hilda',['Mass Healing Word','Bestow Curse','Dispel Magic','Protection from Energy','Remove Curse']);set3('Sora',['Haste','Fireball','Hypnotic Pattern','Lightning Bolt']);
  const c=DM.cur;c.settings.difficulty='hard';await fight([{type:'bandit'},{type:'cultist'},{type:'guard'},{type:'wolf'},{type:'orc'},{type:'bandit'}]);foes(60);park();place('Mira',0,2);place('Hilda',0,4);place('Sora',0,6);place('Pip',0,8)});

/* foes not in a test wait in the far corner */
await E(()=>{window.only=(ids)=>{const cb=DM.cur.combat,M=cb.map;cb.foes.forEach(f=>{if(!ids.includes(f.id))f.status='dead'})};
  window.G=(cells)=>{const M=DM.cur.combat.map,g='.'.repeat(M.w*M.h).split('');cells.forEach(([x,y,ch])=>g[y*M.w+x]=ch);M.g=g.join('')}});
const MS=await E(()=>[DM.cur.combat.map.w,DM.cur.combat.map.h]);console.log('map',MS);

/* ===== Fireball ===== */
let r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Sora');fresh();foes(60);only(['e1','e2','e3']);place('Sora',0,6);place('Pip',9,9);place('Mira',0,2);place('Hilda',0,4);foeAt('e1',8,5);foeAt('e2',9,6);foeAt('e3',11,7);G([[10,7,'C']]);
  const dc=cbSpellStats(c,dmSpellInfo('Fireball')).dc;Q(3,3,3,3,3,3,3,3, 1,20,12, 2);const x=pick('Fireball',{area:{pt:{x:9,y:7}}});
  return {dc,err:x.err,L:lines(x.i),hp:['e1','e2','e3'].map(id=>fo(id).hp),pip:pbSt(c,nm('Pip')).hp,pipMax:pbSt(c,nm('Pip')).hpMax,s3:c.state.slots3.used,act:cb.pc.act,up:f3Info('Fireball',4).d,conc:!!cb.conc}});
ck(!r.err&&r.dc===15&&r.s3===1&&r.act&&!r.conc&&r.hp.join()==='36,48,48'&&r.L.some(t=>/You cast Fireball \(3rd-level slot.*8d6 \[3, 3, 3, 3, 3, 3, 3, 3\] = 24 fire/.test(t)&&/Guard Dexterity save: d20 \[12\].*half cover.*SUCCESS/.test(t)),'Fireball (Sora, DC 15): one 8d6 roll for everyone (24); Bandit fails (24), Cultist saves (12), the Guard behind a crate saves only thanks to half cover (+2); a 3rd-level slot, no concentration',JSON.stringify(r.hp)+' '+r.L.join(' | '),'fireball');
ck(r.pip===r.pipMax-24&&r.L.some(t=>/Pip \(friendly fire\): Dexterity save.*\[2\].*FAILURE, 24 fire/.test(t)),'Friendly fire: Pip is inside the 20-ft radius, fails the Dexterity save and takes 24 fire',r.L.join(' | '),'fireball');
ck(r.up==='9d6','Upcasting is ready: a 4th-level Fireball would roll 9d6 (no 4th-level slots exist at level 5 yet)',r.up,'fireball');
r=await E(async()=>{const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));G([[4,6,'#'],[4,5,'#'],[4,7,'#']]);foeAt('e1',8,6);const a={err1:(f3Pick(c,'Fireball'),Object.assign(DM.cui,{area:{pt:{x:40,y:6}}}),cbUi('cbgo',{}),DM.cuiErr)};
  return a});
ck(/150 ft|reaches/.test(r.err1||'')||/Choose|map/.test(r.err1||''),'Fireball cannot go beyond 150 ft',r.err1,'fireball');

/* ===== Lightning Bolt (Mira, School of Evocation) ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Mira');fresh();foes(60);only(['e1','e2','e4']);place('Mira',0,2);place('Pip',3,2);place('Hilda',0,4);place('Sora',0,6);foeAt('e1',5,2);foeAt('e2',10,2);foeAt('e4',6,4);
  Q(4,4,4,4,4,4,4,4, 2,2);f3Pick(c,'Lightning Bolt');DM.cui.area={dir:[1,0]};const i=LL();cbUi('cbgo',{});
  return {err:DM.cuiErr,L:lines(i),hp:['e1','e2','e4'].map(id=>fo(id).hp),pip:pbSt(c,nm('Pip')).hp,pipMax:pbSt(c,nm('Pip')).hpMax}});
ck(!r.err&&r.hp.join()==='28,28,60'&&r.pip===r.pipMax&&r.L.some(t=>/8d6 \[4, 4, 4, 4, 4, 4, 4, 4\] = 32 lightning/.test(t)&&/Pip \(friendly fire\).*Sculpt Spells/.test(t)),'Lightning Bolt: a 100-ft line, 5 ft wide, from Mira; Bandit and Cultist in the line take 32; the Wolf beside the line is not hit; Pip in the line is protected by Mira’s Sculpt Spells',JSON.stringify(r)+' '+r.L.join(' | '),'lightning');

/* ===== Vampiric Touch ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(60);only(['e1','e2']);place('Mira',0,2);foeAt('e1',1,2);foeAt('e2',6,2);c.state.hp=10;
  const far=(f3Pick(c,'Vampiric Touch'),DM.cui.targets=['e2'],cbUi('cbgo',{}),DM.cuiErr);
  Q(15,4,4,4);const x=pick('Vampiric Touch',{targets:['e1']});const a={far,err:x.err,L:lines(x.i),hp:c.state.hp,e1:fo('e1').hp,conc:cb.conc&&cb.conc.spell,vt:!!cb.fx.vtouch13};
  Object.assign(cb.pc,cbFresh(c));const j=LL();a.list=f2List(c).filter(x=>/^vt13:/.test(x.k)).map(x=>x.name+'|'+x.why);Q(2);a.e2=f2Use(c,'vt13:e1');a.L2=lines(j);a.s3=c.state.slots3.used;return a});
ck(/only by touch|out of reach/.test(r.far||'')&&!r.err&&r.e1===48&&r.hp===16&&r.conc==='Vampiric Touch'&&r.L.some(t=>/melee spell attack d20 \[15\].*3d6 \[4, 4, 4\] = 12 necrotic.*You regain 6 HP/.test(t)),'Vampiric Touch: needs a touch (the Cultist 30 ft away is refused); hit, 3d6 = 12 necrotic, Mira regains 6 HP; concentration',r.far+' '+r.L.join(' | '),'vtouch');
ck(r.list.length===1&&!r.e2&&r.s3===1&&r.L2.some(t=>/Vampiric Touch \(action\).*d20 \[2\].*miss/i.test(t)),'Next turn: Features → Vampiric Touch repeats the attack as an action, no new slot (a miss on 2)',JSON.stringify(r.list)+' '+r.L2.join(' | '),'vtouch');
r=await E(()=>{const c=DM.cur,cb=c.combat;cbEndConc(c,'test');return {vt:!!cb.fx.vtouch13,list:f2List(c).filter(x=>/^vt13:/.test(x.k)).length}});
ck(!r.vt&&r.list===0,'Concentration ends: the Vampiric Touch action is gone',JSON.stringify(r),'vtouch');

/* ===== Fear ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(60);only(['e1','e2']);place('Mira',0,2);place('Pip',3,2);foeAt('e1',2,2);foeAt('e2',4,2);
  Q(1,20,2);f3Pick(c,'Fear');DM.cui.area={dir:[1,0]};const i=LL();cbUi('cbgo',{});
  const a={err:DM.cuiErr,L:lines(i),fx:['e1','e2'].map(id=>!!fo(id).fx.feared13),cond:fo('e1').cond.slice(),pip:pbSt(c,nm('Pip')).cond.slice(),conc:cb.conc&&cb.conc.spell};
  const pos=[fo('e1').x,fo('e1').y];const j=LL();foeGo('e1',nm('Pip'));await idle();a.L2=lines(j);a.moved=mapDist({x:0,y:2,alt:0},{x:fo('e1').x,y:fo('e1').y,alt:0});a.atk=a.L2.some(t=>/Bandit 1 attacks|hits|misses/.test(t));return a});
ck(!r.err&&r.fx.join()==='true,false'&&r.cond.includes('frightened')&&r.conc==='Fear'&&r.L.some(t=>/Wisdom save: d20 \[1\].*frightened/.test(t)),'Fear: a 30-ft cone; Bandit fails (1) and is frightened, Cultist saves (20); concentration',r.L.join(' | '),'fear');
ck(r.pip.includes('frightened')&&r.L.some(t=>/Pip \(friendly fire\).*frightened/.test(t)),'Pip in the cone fails his Wisdom save and is frightened too (heroes are not forced to run)',r.L.join(' | '),'fear');
ck(r.L2.some(t=>/Fear: Bandit 1 is frightened and dashes away/.test(t))&&r.moved>10&&!r.atk,'On its turn the frightened Bandit dashes away from Mira and does not attack',r.moved+' '+r.L2.join(' | '),'fear');
r=await E(async()=>{const c=DM.cur,cb=c.combat;const f=fo('e1');G([[f.x-1,f.y,'#'],[f.x-1,f.y-1,'#'],[f.x-1,f.y+1,'#'],[f.x-1,f.y-2,'#'],[f.x-1,f.y+2,'#']]);f._f13r=-1;Q(20);const i=LL();cbFoeEnd(c,f);G([]);return {L:lines(i),fx:!!f.fx.feared13,c:f.cond.includes('frightened')}});
ck(!r.fx&&!r.c&&r.L.some(t=>/Fear \(it cannot see .*\): .*\[20\].*no longer frightened/.test(t)),'Behind a wall it cannot see Mira: it saves again at the end of its turn (20) and the fear ends',r.L.join(' | '),'fear');
r=await E(()=>{const c=DM.cur,cb=c.combat;fo('e2').fx.feared13={by:f3Me(c),dc:15};cbAddCond(fo('e2'),'frightened');const t=cbEndConc(c,'test');return {t,fx:!!fo('e2').fx.feared13,pip:pbSt(c,nm('Pip')).cond.includes('frightened')}});
ck(!r.fx&&!r.pip,'Concentration ends: the enemy and Pip are no longer frightened',JSON.stringify(r),'fear');

/* ===== Slow ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Mira');fresh();foes(60);only(['e1','e2','e3']);place('Mira',0,2);place('Pip',6,4);foeAt('e1',5,3);foeAt('e2',6,3);foeAt('e3',7,3);
  Q(1,2,20);const x=pick('Slow',{area:{pt:{x:6,y:4}}});return {err:x.err,L:lines(x.i),fx:['e1','e2','e3'].map(id=>!!fo(id).fx.slowed13),pip:JSON.stringify(f3HFx(c,nm('Pip'))),conc:cb.conc&&cb.conc.spell}});
ck(!r.err&&r.fx.join()==='true,true,false'&&r.conc==='Slow'&&r.L.some(t=>/Allies inside are not chosen/.test(t)),'Slow: a 40-ft cube; Bandit (1) and Cultist (2) are slowed, Guard saves (20); Pip inside is not chosen (no friendly fire); concentration',JSON.stringify(r),'slow');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Pip');Object.assign(cb.pc,cbFresh(c));place('Pip',4,3);const ac=fo('e1').ac;const i=LL();Q(10,3);const e=cbAttack(c,c.character.attacks[0].name,'e1','normal','action');
  const a={e,ac,ac2:fo('e1').ac,L:lines(i)};const dc=W9('Mira',c=>cbSpellStats(c,dmSpellInfo('Fireball')).dc);const s=W9('Mira',c=>cbFoeSave(c,fo('e1'),'dex',dc,null));a.save=s.text;a.oa=cbMapFoeCanOA(c,fo('e1'));return a});
ck(r.ac2===r.ac&&r.L.some(t=>/vs AC \d+ \(Slow −2\)/.test(t))&&/Slow −2/.test(r.save)&&r.oa===false,'Slowed: attacks see its AC 2 lower (back to normal afterwards), its Dexterity saves get −2, and it cannot make opportunity attacks',r.save+' | '+r.L.join(' | '),'slow');
r=await E(async()=>{const c=DM.cur,cb=c.combat;place('Pip',1,3);const f=fo('e1');const x0=f.x;cb.plans.e1={action:'attack',attack:MON[f.key].atk[0].n,move:'advance',hit:'',miss:''};const sp=MON[f.key].speed;const i=LL();Q(2,1);foeGo('e1',nm('Pip'),null,'advance');await idle();
  const a={L:lines(i),moved:Math.abs(f.x-x0)*5,sp,sp2:MON[f.key].speed,fx:!!f.fx.slowed13};f._f13r=-1;Q(20);const j=LL();cbFoeEnd(c,f);a.L2=lines(j);a.fx2=!!f.fx.slowed13;return a});
ck(r.moved<=r.sp/2&&r.sp2===r.sp,'A slowed enemy moves at half speed ('+r.moved+' of '+r.sp+' ft)',JSON.stringify(r),'slow');
ck(!r.fx2&&r.L2.some(t=>/End of its turn, Slow: .*\[20\].*no longer slowed/.test(t)),'It saves again at the end of its turn (20): Slow ends for it',r.L2.join(' | '),'slow');

/* ===== Hypnotic Pattern ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Sora');fresh();foes(60);only(['e1','e2','e3']);place('Sora',0,6);place('Pip',6,4);place('Hilda',1,4);foeAt('e1',5,3);foeAt('e2',6,3);foeAt('e3',7,3);fo('e3').cond=['blinded'];
  Q(1,20,3);const x=pick('Hypnotic Pattern',{area:{pt:{x:6,y:4}}});return {err:x.err,L:lines(x.i),fx:['e1','e2','e3'].map(id=>!!fo(id).fx.hpat13),cond:fo('e1').cond.slice(),pip:pbSt(c,nm('Pip')).cond.slice(),pfx:!!f3HFx(c,nm('Pip')).hpatMe13,conc:cb.conc&&cb.conc.spell}});
ck(!r.err&&r.fx.join()==='true,false,false'&&r.cond.includes('charmed')&&r.cond.includes('incapacitated')&&r.L.some(t=>/Guard: blinded, it cannot see the pattern/.test(t))&&r.conc==='Hypnotic Pattern','Hypnotic Pattern: Bandit fails (1): charmed and incapacitated; Cultist saves (20); the blinded Guard cannot see it; concentration',r.L.join(' | '),'hpat');
ck(r.pfx&&r.pip.includes('incapacitated'),'Friendly fire: Pip fails his Wisdom save and is entranced',JSON.stringify(r.pip),'hpat');
r=await E(async()=>{const c=DM.cur,cb=c.combat;const i=LL();const pos=[fo('e1').x,fo('e1').y];foeGo('e1',nm('Pip'));await idle();const a={L:lines(i),still:[fo('e1').x,fo('e1').y].join()===pos.join()};
  await toTurn('Hilda');Object.assign(cb.pc,cbFresh(c));place('Hilda',5,4);a.list=f2List(c).filter(x=>/^shake13/.test(x.k)).map(x=>x.name);a.e=f2Use(c,'shake13:'+nm('Pip'));a.pip=pbSt(c,nm('Pip')).cond.slice();a.pfx=!!f3HFx(c,nm('Pip')).hpatMe13;a.act=cb.pc.act;
  const t=cbFoeDamage(c,fo('e1'),3,'slashing',{byPc:true});a.t=t;a.e1=fo('e1').cond.slice();a.fx=!!fo('e1').fx.hpat13;return a});
ck(r.still&&!r.L.some(t=>/Bandit 1 (attacks|hits)/.test(t)),'The entranced Bandit does nothing on its turn',r.L.join(' | '),'hpat');
ck(r.list.length===1&&!r.e&&r.act&&!r.pfx&&!r.pip.includes('incapacitated'),'Hilda next to Pip uses her action to shake him awake (Features → Shake Pip awake)',JSON.stringify(r),'hpat');
ck(!r.fx&&!r.e1.includes('incapacitated')&&/snaps out of the Hypnotic Pattern/.test(r.t),'Damage wakes the Bandit',r.t,'hpat');
r=await E(async()=>{const c=DM.cur,cb=c.combat;fo('e2').fx.hpat13={by:nm('Sora')};cbAddCond(fo('e2'),'charmed');cbAddCond(fo('e2'),'incapacitated');const t=W9('Sora',c=>cbEndConc(c,'test'));return {fx:!!fo('e2').fx.hpat13,cond:fo('e2').cond.slice()}});
ck(!r.fx&&!r.cond.includes('incapacitated'),'Sora’s concentration ends: the Cultist is free again',JSON.stringify(r),'hpat');

/* ===== Bestow Curse ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Mira');fresh();foes(60);only(['e1','e2','e3','e5']);place('Mira',0,2);foeAt('e1',1,2);foeAt('e2',1,3);foeAt('e3',0,3);foeAt('e5',1,1);
  Q(1);const x=pick('Bestow Curse',{targets:['e1'],opt:'dmg'});const a={err:x.err,L:lines(x.i),fx:fo('e1').fx.curse13,conc:cb.conc&&cb.conc.spell};
  Object.assign(cb.pc,cbFresh(c));const j=LL();Q(15,6, 5);const e=cbAttack(c,c.character.attacks[0].name,'e1','normal','action');a.e=e;a.L2=lines(j);return a});
ck(!r.err&&r.fx&&r.fx.opt==='dmg'&&r.conc==='Bestow Curse'&&r.L.some(t=>/Wisdom save: d20 \[1\].*cursed \(your attacks and spells deal 1d8 more necrotic/.test(t)),'Bestow Curse (touch): Bandit fails its Wisdom save (1): Mira’s attacks and spells deal 1d8 more necrotic to it; concentration',r.L.join(' | '),'curse');
ck(r.L2.some(t=>/Bestow Curse: 1d8 \[5\] = 5 necrotic|Bestow Curse: 1d8.*5.*necrotic/.test(t)),'Mira hits it: the app rolls the extra 1d8 necrotic (5)',r.L2.join(' | '),'curse');
r=await E(async()=>{const c=DM.cur,cb=c.combat;cbEndConc(c,'test');Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;Q(1);pick('Bestow Curse',{targets:['e2'],opt:'dex'});
  const s=cbFoeSave(c,fo('e2'),'dex',15,null);const s2=cbFoeSave(c,fo('e2'),'wis',15,null);cbEndConc(c,'test');Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;
  Q(1);pick('Bestow Curse',{targets:['e3'],opt:'act'});const i=LL();Q(1);foeGo('e3',nm('Mira'));await idle();const L=lines(i);await toTurn('Mira');cbEndConc(c,'test');Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;
  Q(1);pick('Bestow Curse',{targets:['e5'],opt:'atk'});const j=LL();foeGo('e5',nm('Mira'));await idle();const L2=lines(j);
  return {s:s.text,s2:s2.text,L,L2,cu:JSON.stringify(fo('e5').fx),mount:pbName(c,cb.mount)}});
ck(/disadvantage|Bestow Curse/.test(r.s)&&!/Bestow Curse/.test(r.s2),'Curse of Dexterity: the Cultist’s Dexterity saves have disadvantage, its Wisdom saves do not',r.s+' || '+r.s2,'curse');
ck(r.L.some(t=>/Bestow Curse, start of its turn: .*\[1\].*it loses its action/.test(t))&&!r.L.some(t=>/Guard (attacks|hits)/.test(t)),'Curse of the lost action: the Guard fails its Wisdom save at the start of its turn and does nothing',r.L.join(' | '),'curse');
ck(r.L2.some(t=>/disadvantage.*Bestow Curse|Bestow Curse.*disadvantage|\(Bestow Curse\)/.test(t)),'Curse against the caster: the Orc attacks Mira with disadvantage',r.cu+' '+r.mount+' '+r.L2.join(' | '),'curse');

/* ===== Remove Curse and Dispel Magic (Hilda) ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Hilda');fresh();foes(60);only(['e1','e2','e3']);place('Hilda',0,4);foeAt('e1',1,4);foeAt('e2',6,4);foeAt('e3',8,4);
  fo('e1').fx.curse13={by:nm('Mira'),opt:'wis',dc:15};fo('e1').fx.hexed={by:nm('Mira')};const x=pick('Remove Curse',{opt:'foe',targets:['e1']});const a={err:x.err,L:lines(x.i),fx:[!!fo('e1').fx.curse13,!!fo('e1').fx.hexed]};
  Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;fo('e2').fx.slowed13={by:nm('Mira'),dc:15};fo('e2').fx.blind2={by:nm('Mira'),dc:15};cbAddCond(fo('e2'),'blinded');const y=pick('Dispel Magic',{opt:'foe',targets:['e2']});a.err2=y.err;a.L2=lines(y.i);a.fx2=[!!fo('e2').fx.slowed13,!!fo('e2').fx.blind2,fo('e2').cond.includes('blinded')];
  Object.assign(cb.pc,cbFresh(c));W9('Mira',c=>{c.combat.conc={spell:'Haste'}});f3Link(c,nm('Pip'),'haste13',true);W9('Pip',c=>{c.combat.fx.haste13=nm('Mira')});
  /* concentration links live on the caster: mount Mira's link */
  c.state.slots3.used=0;const z=pick('Dispel Magic',{opt:'ally',aids:[nm('Pip')]});a.err3=z.err;a.L3=lines(z.i);a.pip=JSON.stringify(f3HFx(c,nm('Pip')));
  Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;cb.map.zones.push({k:'web',cells:[3*cb.map.w+6,3*cb.map.w+7],by:nm('Mira'),conc:true});W9('Mira',c=>{c.combat.conc={spell:'Web'}});
  const w=pick('Dispel Magic',{opt:'zone',area:{pt:{x:6,y:3}}});a.err4=w.err;a.L4=lines(w.i);a.zones=cb.map.zones.length;a.mc=W9('Mira',c=>c.combat.conc);a.s3=c.state.slots3.used;return a});
ck(!r.err&&r.fx.join()==='false,false'&&r.L.some(t=>/Bestow Curse and Hex end/.test(t)),'Remove Curse on an enemy (touch): Bestow Curse and Hex both end',r.L.join(' | '),'remove');
ck(!r.err2&&r.fx2.join()==='false,false,false'&&r.L2.some(t=>/Dispel Magic \(3rd-level slot.*on Cultist: .*Slow end/.test(t)),'Dispel Magic on an enemy: Slow and Blindness end (and the blinded condition)',JSON.stringify(r.fx2)+r.L2.join(' | '),'dispel');
ck(!r.err3&&!/haste13/.test(r.pip)&&r.L3.some(t=>/Haste/.test(t)),'Dispel Magic on an ally: Pip’s Haste ends (and its lethargy follows)',r.pip+' '+r.L3.join(' | '),'dispel');
ck(!r.err4&&r.zones===0&&!r.mc&&r.s3===1,'Dispel Magic on a spell area: the Web is gone and Mira’s concentration on it ends',JSON.stringify([r.err4,r.zones,r.mc,r.s3])+' '+r.L4.join(' | '),'dispel');

/* ===== close and reopen mid-fight ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(60);fo('e1').fx.slowed13={by:nm('Mira'),dc:15};fo('e2').fx.hpat13={by:nm('Sora')};cbAddCond(fo('e2'),'incapacitated');fo('e3').fx.curse13={by:nm('Mira'),opt:'atk',dc:15};fo('e4').fx.feared13={by:nm('Mira'),dc:15};
  W9('Mira',c=>{c.combat.conc={spell:'Slow'};c.state.slots3.used=1});dmSave();return JSON.stringify({f:cb.foes.map(f=>[f.fx,f.cond]),m:W9('Mira',c=>[c.combat.conc,c.state.slots3])})});
const snap=r;
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(200);
r=await E(()=>{const c=DM.cur,cb=c.combat,nm=n=>pbIds(c).find(id=>pbName(c,id)===n);return {s:JSON.stringify({f:cb.foes.map(f=>[f.fx,f.cond]),m:pbWith(c,nm('Mira'),()=>[c.combat.conc,c.state.slots3])}),dm:f13DMText(c)}});
ck(r.s===snap&&/slowed/.test(r.dm)&&/entranced/.test(r.dm)&&/cursed/.test(r.dm)&&/frightened/.test(r.dm),'Close and reopen mid-fight: Slow, Hypnotic Pattern, the curse, Fear, concentration and slots come back; the Dungeon Master is told',r.s===snap?r.dm:snap.slice(0,500)+'\n       '+r.s.slice(0,500),'save');
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
