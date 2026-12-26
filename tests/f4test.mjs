/* Leveling part 2c: 2nd-level spells in fights */
import {f2Open} from './f2_head.mjs';
const H=[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['human','druid',{str:10,dex:14,con:13,int:12,wis:15,cha:8},'Wren']];
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:H});
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,1800):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);const show=t=>console.log('       · '+(t||[]).join('\n       · '));
await E(async()=>{await lv3();
  const set=(n,c0,l1,l2)=>{const sp=ch(n).spellcasting;sp.cantrips=c0;sp.firstLevelSpells=l1.map(x=>({name:x,prepared:true}));sp.secondLevelSpells=l2.map(x=>({name:x,prepared:true}))};
  set('Mira',['Fire Bolt','Ray of Frost'],['Magic Missile','Burning Hands'],['Scorching Ray','Acid Arrow','Shatter','Hold Person','Misty Step','Blur','Invisibility','Magic Weapon','Ray of Enfeeblement','Enlarge/Reduce','Blindness/Deafness','Suggestion','Knock']);
  set('Hilda',['Sacred Flame','Guidance'],['Bless','Cure Wounds','Healing Word'],['Aid','Lesser Restoration','Warding Bond','Hold Person','Blindness/Deafness','Enhance Ability','Augury']);
  set('Wren',['Shillelagh','Produce Flame'],['Entangle','Healing Word'],['Barkskin','Flame Blade','Heat Metal','Pass without Trace','Moonbeam','Enhance Ability']);
  ['Mira','Hilda','Wren'].forEach(n=>{const s=st(n);s.slots2=s.slots2||{max:2,used:0};s.slots2.max=12});
  window.fresh=()=>{const c=DM.cur,cb=c.combat;pbIds(c).forEach(id=>pbWith(c,id,()=>{const s=c.state;if(s.slots)s.slots.used=0;if(s.slots2)s.slots2.used=0;if(c.combat.conc)cbEndConc(c,'test')}));Object.assign(cb.pc,cbFresh(c));cb.react=false};
  window.foes=(hp)=>{const cb=DM.cur.combat;cb.foes.forEach(f=>{if(f.status!=='active'){f.status='active'}f.hp=f.max=hp||60;f.cond=[];f.fx={};f.efx={}})};
  window.park=()=>{const cb=DM.cur.combat;cb.foes.forEach((f,k)=>foeAt(f.id,11-(k%2),k))};
  window.G=cells=>{const M=DM.cur.combat.map,g='.'.repeat(M.w*M.h).split('');(cells||[]).forEach(([x,y,ch])=>g[y*M.w+x]=ch);M.g=g.join('')};
  window.fg=(fid,hero,atk)=>{const c=DM.cur,was=c.combat.mount;const r=foeGo(fid,hero,atk,'hold');if(c.combat){c.combat.cur='pc';pbMount(c,was)}return r};
  window.up=(...ns)=>ns.forEach(n=>{const s=st(n);s.hp=s.hpMax;s.cond=[];s.death={s:0,f:0,stable:false,dead:false}});
  window.pick=(raw,o)=>{const c=DM.cur;f3Pick(c,raw);Object.assign(DM.cui,o||{});const i=LL();cbUi('cbgo',{});return {i,err:DM.cuiErr}};
  dmSave()});
await E(async()=>{await fight([{type:'orc'},{type:'goblin'},{type:'guard'},{type:'wolf'},{type:'skeleton'},{type:'bandit'},{type:'giantbat'},{type:'kobold'}]);foes(60);park();
  place('Bram',2,5);place('Mira',2,4);place('Hilda',1,5);place('Wren',1,3)});

/* ===== 1. the Cast popup: 2nd level, story and not-yet spells ===== */
let r=await E(async()=>{await toTurn('Mira');fresh();const c=DM.cur;F3V.flt='all';cbUi('cb',{v:'spell'});const pop=document.querySelector('#ddpop .f3castpop');
  const hs=[...pop.querySelectorAll('h4')].map(h=>h.textContent);const rows=[...pop.querySelectorAll('.f3sp')].map(x=>({t:x.querySelector('b').textContent,dis:x.disabled,meta:(x.querySelector('.f3meta')||{}).textContent,txt:x.lastElementChild.textContent}));
  popClose({now:true});F3V.flt='combat';return {hs,rows}});
let row=n=>r.rows.find(x=>x.t.indexOf(n)===0)||{};
ck(r.hs.includes('2nd level')&&/Action · 2nd-level slot · 120 ft · Spell attack/.test(row('Scorching Ray').meta)&&!row('Scorching Ray').dis&&/Bonus action · 2nd-level slot · 30 ft/.test(row('Misty Step').meta),'Cast popup: a 2nd-level group with cost, range and attack (Scorching Ray, Misty Step)',JSON.stringify(r.rows.slice(-6)),'popup');
ck(!/Not yet/.test(row('Suggestion').txt)&&!/not yet/.test(row('Suggestion').t)&&/story/.test(row('Knock').t),'Cast popup: Suggestion is a real fight spell now (automatic since the save-spells round; dimmed only for range); Knock is a story spell',JSON.stringify([row('Suggestion'),row('Knock')]),'popup');

/* ===== 2. attack + cover + slot: Scorching Ray split 2/1, a crate gives half cover ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();park();G([[4,4,'C']]);foeAt('e1',6,4);foeAt('e2',5,2);place('Mira',2,4);
  const s2=st('Mira').slots2.used;f3Pick(c,'Scorching Ray');cbUi('cbpick',{k:'tgt',v:'e1'});cbUi('cbpick',{k:'tgt',v:'e2'});render(false);const card=(document.querySelector('.f3card')||{}).textContent;
  Q(15,1,1,14,2,2,13,3,3);const i=LL();cbUi('cbgo',{});G();return {card,lines:logFrom(i),err:DM.cuiErr,used:st('Mira').slots2.used-s2}});
show(r.lines);
ck(/Rays \(3\): tap enemies.*Orc ×2, Goblin ×1/.test(r.card),'Scorching Ray card: two targets split the rays 2 and 1',r.card,'attack');
ck(r.lines.some(t=>/You cast Scorching Ray \(2nd-level slot, \d+ left\): three rays of fire\. ray 1 at Orc: d20 \[15\] \+\d+ = \d+ vs AC 15 \(13 \+ 2 half cover\) → HIT, 2d6 \[1, 1\] = 2 fire.*ray 2 at Goblin:.*ray 3 at Orc:/.test(t))&&r.used===1,'attack: three rays, each its own spell attack and 2d6; the crate gives Orc half cover (+2 AC); one 2nd-level slot spent',r.err,'cover');

/* ===== 3. Acid Arrow: hit now, more acid at the end of its next turn; a miss still deals half ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();park();foeAt('e1',6,4);place('Mira',2,4);Q(18,2,2,2,2);const a=pick('Acid Arrow',{targets:['e1']});const f=cbFoe(c,'e1');const had=!!f.fx.acid4;
  Q(3,3,3);fg('e1','Bram','Greataxe');const l2=logFrom(a.i);
  Object.assign(cb.pc,cbFresh(c));Q(2,4,4,4,4);const b=pick('Acid Arrow',{targets:['e1']});return {had,lines:l2,miss:logFrom(b.i),err:a.err+b.err,left:!!f.fx.acid4}});
show(r.lines.concat(r.miss));
ck(r.had&&r.lines.some(t=>/You cast Acid Arrow .*at Orc: spell attack d20 \[18\].*HIT\. Damage 4d4 \[2, 2, 2, 2\] = 8 acid/.test(t))&&r.lines.some(t=>/Acid Arrow burns Orc at the end of its turn: 2d4 \[3, 3\] = 6 acid/.test(t)),'attack: Acid Arrow hits for 4d4, then 2d4 more at the end of Orc’s next turn',r.err,'attack');
ck(r.miss.some(t=>/MISS\. The splash still burns: 4d4 \[4, 4, 4, 4\] halved = 8 acid/.test(t))&&!r.left,'attack: a missed Acid Arrow still deals half the first damage, and nothing later',r.err,'attack');

/* ===== 4. area save + friendly fire + total cover: Shatter ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();park();G([[6,3,'#'],[7,3,'#'],[8,3,'#']]);foeAt('e1',6,4);foeAt('e2',7,4);foeAt('e3',7,2);place('Bram',6,5);place('Mira',2,4);
  f3Pick(c,'Shatter');DM.cui.area={pt:{x:7,y:4}};const A=f3AreaHits(c,f3Info('Shatter',2),DM.cui.area);render(false);const card=(document.querySelector('.f3card')||{}).textContent;
  const cv=mapCoverAt(cb.map,{x:7,y:4,alt:0},{x:7,y:2,alt:0}).lvl,inCells=A.cells.some(q=>q.x===7&&q.y===2);
  const i=LL();Q(10,4,4,4,5,15,3);cbUi('cbgo',{});G();place('Bram',2,5);return {card,cv,inCells,foes:A.foes.map(f=>f.name),lines:logFrom(i),err:DM.cuiErr}});
show(r.lines);
ck(/Friendly fire: Bram/.test(r.card)&&r.lines.some(t=>/You cast Shatter \(2nd-level slot, \d+ left\): 3d8 \[\d+, \d+, \d+\] = \d+ thunder\. Orc Constitution save: d20 \[\d+\] \+3 = \d+ vs DC \d+ → (SUCCESS|FAILURE)/.test(t)&&/Bram \(friendly fire\): Constitution save \(Shatter\)/.test(t)&&!/cover/.test(t)),'save + friendly fire: Shatter makes Orc, Goblin and Bram (ally, shown before casting) roll Constitution saves; no cover bonus on a Con save',r.err,'save');
ck(r.inCells&&r.cv===3&&!r.foes.includes('Guard')&&!r.lines.some(t=>/Guard/.test(t)),'cover: Guard is inside the sphere but behind full walls (total cover from its centre), so Shatter does not reach it',JSON.stringify(r),'cover');

/* ===== 5. conditions: Hold Person (humanoid only, paralyzed, end-of-turn save, critical hits) and Blindness ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();park();foeAt('e4',5,4);place('Mira',2,4);f3Pick(c,'Hold Person');DM.cui.targets=['e4'];cbUi('cbgo',{});const e1=DM.cuiErr;
  foeAt('e2',5,4);foeAt('e4',10,7);Q(2);const a=pick('Hold Person',{targets:['e2']});const f=cbFoe(c,'e2'),par=f.cond.includes('paralyzed'),badge=fxFoeKeys(f).includes('held');
  /* Bram hits the paralyzed goblin from 5 ft: a critical hit */
  pbMount(c,nm('Bram'));cb.cur='pc';Object.assign(cb.pc,cbFresh(c));place('Bram',4,4);Q(12,3,3,3,3);const j=LL();cbAttack(c,pbWith(c,nm('Bram'),()=>f4Wpn(c,'')),'e2',null,'action');const hit=logFrom(j);
  Q(1);fg('e2','Bram','Scimitar');const t1=logFrom(j);const still=f.cond.includes('paralyzed');
  Q(19);fg('e2','Bram','Scimitar');const t2=logFrom(j);
  return {e1,par,badge,lines:logFrom(a.i),hit,t1,t2,still,after:f.cond.includes('paralyzed'),conc:pbWith(c,nm('Mira'),()=>c.combat.conc&&c.combat.conc.spell)}});
show(r.lines.concat(r.hit,r.t2.slice(-4)));
ck(/Wolf is not a humanoid: Hold Person only works on humanoids/.test(r.e1),'condition: Hold Person refuses the wolf (not a humanoid) before spending anything',r.e1,'condition');
ck(r.par&&r.badge&&r.lines.some(t=>/You cast Hold Person .*Goblin Wisdom save: d20 \[2\] -1 = 1 vs DC \d+ → FAILURE: paralyzed/.test(t)),'condition: Hold Person paralyzes Goblin (failed Wisdom save; the status shows Hold Person)',JSON.stringify(r.lines),'condition');
ck(r.hit.some(t=>/CRITICAL HIT \(helpless target\)/.test(t)),'condition: Bram’s attack from 5 ft on the paralyzed goblin is a critical hit',r.hit.join(' | '),'condition');
ck(r.still&&r.t1.some(t=>/Goblin is paralyzed and cannot act/.test(t))&&r.t1.some(t=>/End of its turn, Hold Person: Goblin Wisdom save: d20 \[1\]/.test(t))&&!r.after&&r.t2.some(t=>/d20 \[19\].*SUCCESS\. It is no longer paralyzed/.test(t))&&r.t2.some(t=>/Hold Person ends \(it has no target left\)/.test(t))&&!r.conc,'condition: the goblin loses its turn, repeats the Wisdom save at the end of each turn, and breaks free on a success (Mira’s concentration ends: no target left)',r.t2.join(' | '),'concentration');
r=await E(async()=>{await toTurn('Hilda');const c=DM.cur,cb=c.combat;fresh();park();foeAt('e1',2,6);place('Hilda',1,5);Q(3);const a=pick('Blindness/Deafness',{targets:['e1'],opt:'blind'});const f=cbFoe(c,'e1');
  Q(10,6);fg('e1','Hilda','Greataxe');return {lines:logFrom(a.i),bl:f.cond.includes('blinded'),err:a.err}});
show(r.lines);
ck(r.lines.some(t=>/You cast Blindness\/Deafness .*\(Blindness\): Orc Constitution save: d20 \[3\] \+3 = 6 .*FAILURE: blinded/.test(t))&&r.lines.some(t=>/Orc attacks you with Greataxe: d20 with disadvantage \(Orc blinded\)/.test(t))&&r.lines.some(t=>/End of its turn, Blindness: Orc Constitution save/.test(t)),'condition: Blindness blinds Orc (its attack has disadvantage) and it repeats the Constitution save at the end of its turn',r.err,'condition');

/* ===== 6. healing and cleanup: Aid (revives a fallen ally, +5 max HP), Lesser Restoration, Aid ends after 8 hours ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();park();place('Hilda',1,5);place('Bram',2,5);place('Wren',1,4);place('Mira',3,4);
  const b=st('Bram');b.hp=0;if(!b.cond.includes('unconscious'))b.cond.push('unconscious');b.death={s:0,f:1,stable:false,dead:false};const m0=['Bram','Wren','Hilda'].map(n=>st(n).hpMax);
  const a=pick('Aid',{aids:[nm('Bram'),nm('Wren'),nm('Hilda')]});const m1=['Bram','Wren','Hilda'].map(n=>st(n).hpMax);
  Object.assign(cb.pc,cbFresh(c));st('Wren').cond.push('poisoned');const L=pick('Lesser Restoration',{aids:[nm('Wren')]});
  return {lines:logFrom(a.i),m0,m1,bhp:b.hp,bcond:b.cond.slice(),wc:st('Wren').cond.slice(),err:a.err+L.err,rl:logFrom(L.i)}});
show(r.lines.concat(r.rl));
ck(r.m1.every((v,k)=>v===r.m0[k]+5)&&r.bhp===5&&!r.bcond.includes('unconscious')&&r.lines.some(t=>/You cast Aid .*on Bram, Wren, you: \+5 hit points and maximum hit points for 8 hours\. Bram 0 → 5\/\d+ HP \(back on their feet\)/.test(t)),'healing: Aid gives three heroes +5 max HP and +5 HP; Bram (at 0 HP) gets back up with 5 HP',r.err,'healing');
ck(!r.wc.includes('poisoned')&&r.rl.some(t=>/You cast Lesser Restoration \(2nd-level slot, \d+ left\) on Wren: poisoned ends/.test(t)),'healing: Lesser Restoration ends Wren’s poisoned condition',r.rl.join(' | '),'healing');

/* ===== 7. buffs ===== */
/* Barkskin (AC at least 16) + concentration */
r=await E(async()=>{await toTurn('Wren');const c=DM.cur,cb=c.combat;fresh();park();place('Wren',1,3);place('Mira',2,3);const ac0=pbWith(c,nm('Mira'),()=>cbAC(c));const a=pick('Barkskin',{aids:[nm('Mira')]});
  const ac1=pbWith(c,nm('Mira'),()=>cbAC(c)),conc=cb.conc&&cb.conc.spell;
  /* Flame Blade (bonus action) replaces it: one concentration at a time */
  Object.assign(cb.pc,cbFresh(c));const f=pick('Flame Blade');const ac2=pbWith(c,nm('Mira'),()=>cbAC(c));
  return {ac0,ac1,ac2,conc,lines:logFrom(a.i),err:a.err+f.err}});
show(r.lines);
ck(r.ac0<16&&r.ac1===16&&r.conc==='Barkskin','buff: Barkskin raises Mira’s AC from '+r.ac0+' to 16 (Wren concentrates)',r.err,'buff');
ck(r.ac2===r.ac0&&r.lines.some(t=>/Barkskin ends \(you started concentrating on Flame Blade\)/.test(t)),'concentration: casting Flame Blade ends Barkskin on Mira (AC back to '+r.ac0+')',r.lines.join(' | '),'concentration');
/* Flame Blade strike (Features, action) */
r=await E(async()=>{const c=DM.cur,cb=c.combat;cb.pc.act=false;park();foeAt('e1',2,3);place('Wren',1,3);const L=f2List(c).find(x=>x.k==='fblade:e1');Q(16,3,3,3);const i=LL();pxsAct('popxf2go',{k:'fblade:e1'});return {L:L&&L.name,lines:logFrom(i)}});
show(r.lines);
ck(r.L==='Flame Blade: strike Orc'&&r.lines.some(t=>/Flame Blade \(action\) at Orc: melee spell attack d20 (\[16\]|with advantage[^\[]*\[16, \d+\] keeps 16) \+\d+ = \d+ vs AC 13 → HIT\. Damage 3d6 \[\d, \d, \d\] = \d+ fire/.test(t)),'buff: Flame Blade’s action strike (Features): melee spell attack, 3d6 fire',JSON.stringify(r),'attack');
/* Heat Metal: a guard's chain shirt (always disadvantage), then a goblin's scimitar (dropped on a failed save); burn again next turn */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();park();place('Wren',1,3);foeAt('e3',2,3);Q(4,4);const a=pick('Heat Metal',{targets:['e3']});const g=cbFoe(c,'e3');const dis=!!g.fx.heatDis;
  Q(10,3);fg('e3','Wren','Spear');const ga=logFrom(a.i).slice(-3);
  const again=f2List(c).find(x=>x.k==='heat');
  cbUi('cb',{v:'end'});await idle();await toTurn('Wren');const L2=f2List(c).find(x=>x.k==='heat');Q(5,5);const j=LL();pxsAct('popxf2go',{k:'heat'});
  fresh();foeAt('e2',4,4);Q(1,1,2);const b=pick('Heat Metal',{targets:['e2']});const go=cbFoe(c,'e2');Q(12,3);fg('e2','Wren','Scimitar');
  return {dis,lines:logFrom(a.i).slice(0,1),ga,again:again&&again.why,L2:L2&&L2.why,burn:logFrom(j),gob:logFrom(b.i),drop:go.fx.dropped,err:a.err+b.err}});
show(r.lines.concat(r.ga,r.burn,r.gob));
ck(r.lines.some(t=>/You cast Heat Metal .* on Guard’s chain shirt: 2d8 \[4, 4\] = 8 fire.*It cannot take off its chain shirt in time: disadvantage on attack rolls/.test(t))&&r.ga.some(t=>/Guard attacks you with Spear: d20 with disadvantage \(Heat Metal\)/.test(t)),'save/condition: Heat Metal on the guard’s chain shirt: 2d8 fire, and armor cannot be dropped, so its attack has disadvantage',r.err,'condition');
ck(r.again==='Only on your later turns'&&!r.L2&&r.burn.some(t=>/Heat Metal \(bonus action\): Guard’s chain shirt burns again: 2d8 \[5, 5\] = 10 fire/.test(t)),'concentration: Heat Metal burns again as a bonus action on Wren’s next turn (not on the turn it was cast)',JSON.stringify([r.again,r.L2]),'concentration');
ck(r.drop==='Scimitar'&&r.gob.some(t=>/Goblin Constitution save: d20 \[2\] \+0 = 2 .*FAILURE: it drops the Scimitar/.test(t))&&r.gob.some(t=>/Goblin attacks you with (Shortbow|Unarmed strike)/.test(t)||/uses its (Shortbow|Unarmed strike)/.test(t)),'condition: the goblin fails its save and drops its red-hot Scimitar; it fights with something else',r.gob.join(' | '),'condition');
/* Blur and Invisibility on Mira: enemy attacks with disadvantage; invisibility ends when she attacks */
r=await E(async()=>{await toTurn('Mira');const c=DM.cur,cb=c.combat;fresh();park();place('Mira',2,4);foeAt('e1',3,4);const heal=()=>{const s=st('Mira');s.hp=s.hpMax;s.cond=[];s.death={s:0,f:0,stable:false,dead:false};s.temp=50};heal();const a=pick('Blur');Q(10,10);fg('e1','Mira','Greataxe');const blur=logFrom(a.i);
  heal();Object.assign(cb.pc,cbFresh(c));const b=pick('Invisibility',{aids:[nm('Mira')]});Q(10,12);fg('e1','Mira','Greataxe');const inv=logFrom(b.i);
  Object.assign(cb.pc,cbFresh(c));foeAt('e1',5,4);Q(9,4);const j=LL();f3Pick(c,'Fire Bolt');DM.cui.targets=['e1'];cbUi('cbgo',{});const fb=logFrom(j);
  /* the bat senses Mira with blindsight: no disadvantage */
  heal();fresh();const b2=pick('Blur');foeAt('e7',3,4);foeAt('e1',11,0);Q(10);fg('e7','Mira','Bite');const bat=logFrom(b2.i);
  return {blur,inv,fb,bat,still:!!cb.fx.invis4,mods:window.MODS}});
show(r.blur.concat(r.inv,r.fb,r.bat.slice(-2)));await E(()=>{const s=st('Mira');s.temp=0});
ck(r.blur.some(t=>/Orc attacks you with Greataxe: d20 with disadvantage \(Blur\)/.test(t)),'buff: Blur gives the orc’s attack disadvantage',r.blur.join(' | '),'buff');
ck(r.inv.some(t=>/Orc attacks you with Greataxe: d20 with disadvantage \(you are invisible\)/.test(t))&&r.fb.some(t=>/Fire Bolt .*d20 with advantage \(you are invisible\)/.test(t))&&r.fb.some(t=>/Invisibility ends \(you attacked\)/.test(t))&&!r.still,'buff: Invisibility: attacks against Mira have disadvantage; her Fire Bolt has advantage and ends it',r.fb.join(' | ')+r.mods,'buff');
ck(r.bat.some(t=>/Giant bat attacks you with Bite: d20 \[10\]/.test(t)),'buff: the giant bat senses Mira with blindsight, so Blur gives it no disadvantage',r.bat.join(' | '),'buff');
/* Magic Weapon (+1) on Bram, Enlarge (+1d4), Ray of Enfeeblement and Reduce on the orc */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(60);park();up('Bram','Mira','Hilda','Wren');place('Mira',2,4);place('Bram',3,4);const WN=pbWith(c,nm('Bram'),()=>f4Wpn(c,''));const w0=pbWith(c,nm('Bram'),()=>cbWeapon(c,WN));const a=pick('Magic Weapon',{aids:[nm('Bram')],wpn:WN});const w1=pbWith(c,nm('Bram'),()=>cbWeapon(c,WN));
  Object.assign(cb.pc,cbFresh(c));const e=pick('Enlarge/Reduce',{aids:[nm('Bram')],opt:'enlarge'});
  cbUi('cb',{v:'end'});await idle();await toTurn('Bram');place('Bram',3,4);foeAt('e1',4,4);Q(15,5,5,2);const j=LL();cbAttack(c,WN,'e1',null,'action');const at=logFrom(j);
  cbUi('cb',{v:'end'});await idle();await toTurn('Mira');fresh();foeAt('e1',4,4);place('Mira',2,4);up('Bram');Q(17);const r1=pick('Ray of Enfeeblement',{targets:['e1']});Q(15,10);fg('e1','Bram','Greataxe');const ray=logFrom(r1.i);
  up('Bram');Object.assign(cb.pc,cbFresh(c));Q(2,15,10,3);const r2=pick('Enlarge/Reduce',{targets:['e1'],opt:'reduce'});cbFoe(c,'e1').fx.enfeebled=null;delete cbFoe(c,'e1').fx.enfeebled;fg('e1','Bram','Greataxe');const red=logFrom(r2.i);
  return {WN,w0:w0.bonus+' '+w0.dice,w1:w1.bonus+' '+w1.dice,at,ray,red,err:a.err+e.err+r1.err+r2.err}});
show(r.at.concat(r.ray,r.red));
ck(r.w1===(parseInt(r.w0)+1)+' '+r.w0.split(' ')[1].replace(/\+(\d+)$/,(m,n)=>'+'+(+n+1)),'buff: Magic Weapon: Bram’s '+r.WN+' goes from '+r.w0+' to '+r.w1,r.err,'buff');
ck(r.at.some(t=>/You attack Orc with \w+: d20 \[15\]/.test(t))&&r.at.some(t=>/Enlarge: 1d4 \[\d\] = \d more damage/.test(t)),'buff: Enlarge adds 1d4 to Bram’s weapon hit',JSON.stringify(r),'buff');
ck(r.ray.some(t=>/Ray of Enfeeblement .*at Orc: spell attack d20 \[17\].*HIT\. Its weapon attacks that use Strength deal half damage/.test(t))&&r.ray.some(t=>/Damage 1d12 \[10\] \+ 3 = 13, halved by Ray of Enfeeblement = 6 slashing/.test(t)),'attack/condition: Ray of Enfeeblement hits; the orc’s Greataxe (Strength) damage is halved: 13 → 6',r.ray.join(' | '),'condition');
ck(r.red.some(t=>/\(Reduce\) on Orc: Orc Constitution save: d20 \[2\].*FAILURE: it shrinks/.test(t))&&r.red.some(t=>/Damage 1d12 \[10\] \+ 3 − Reduce 1d4 \[3\] \(at least 1\) = 10 slashing/.test(t)),'save/condition: Reduce (failed Constitution save): the orc’s weapon damage drops by 1d4',r.red.join(' | '),'condition');
/* Enhance Ability (Bear's Endurance) and Warding Bond */
r=await E(async()=>{await toTurn('Hilda');const c=DM.cur,cb=c.combat;fresh();park();up('Bram','Hilda');place('Hilda',1,5);place('Bram',2,5);pbWith(c,nm('Bram'),()=>{c.state.temp=0});Q(4,5);const a=pick('Enhance Ability',{aids:[nm('Bram')],opt:'con'});
  const tmp=st('Bram').temp;Object.assign(cb.pc,cbFresh(c));const w=pick('Warding Bond',{aids:[nm('Bram')]});const acB=pbWith(c,nm('Bram'),()=>cbAC(c));
  pbWith(c,nm('Bram'),()=>{c.state.temp=0});const hb=st('Bram').hp,hh=st('Hilda').hp;const dm=pbWith(c,nm('Bram'),()=>cbPcDamage(c,10,'slashing',false));
  return {lines:logFrom(a.i),tmp,acB,dm,hb,hb2:st('Bram').hp,hh,hh2:st('Hilda').hp,err:a.err+w.err}});
show(r.lines.concat([r.dm]));
ck(r.tmp===9&&r.lines.some(t=>/Enhance Ability .*on Bram: Bear’s Endurance: advantage on Constitution checks.*Bram: 2d6 \[4, 5\] = 9 temporary HP/.test(t)),'buff: Enhance Ability (Bear’s Endurance) on Bram: advantage on Constitution checks and 2d6 temporary HP',r.err,'buff');
ck(r.hb-r.hb2===5&&r.hh-r.hh2===5&&/Warding Bond: resistance, halved to 5.*Warding Bond: Hilda takes the same 5 slashing/.test(r.dm),'buff: Warding Bond halves Bram’s 10 damage to 5, and Hilda takes the same 5',r.dm,'buff');

/* ===== 8. bonus action rule + Misty Step (teleport on the map, no opportunity attack) ===== */
r=await E(async()=>{await toTurn('Mira');const c=DM.cur,cb=c.combat;fresh();park();place('Mira',2,4);foeAt('e1',3,4);G([[5,1,'#']]);
  f3Pick(c,'Misty Step');DM.cui.pt={x:5,y:1};render(false);const bad=(document.querySelector('.f3card .warn')||{}).textContent;
  DM.cui.pt={x:7,y:4};render(false);const ok=!document.querySelector('.f3card [data-act=cbgo]').disabled;const i=LL();cbUi('cbgo',{});const pos=mapTok(c,'pc');
  const w1=f3Why(c,'Scorching Ray'),w2=f3Why(c,'Fire Bolt');G();return {bad,ok,pos,lines:logFrom(i),w1,w2,err:DM.cuiErr}});
show(r.lines);
ck(/That square is blocked/.test(r.bad)&&r.ok&&r.pos.x===7&&r.pos.y===4&&r.lines.some(t=>/You cast Misty Step \(2nd-level slot, \d+ left\): you vanish in silver mist and reappear 25 ft away \(H5\)/.test(t))&&!r.lines.some(t=>/Opportunity attack \(/.test(t)),'Misty Step: a wall square is refused; Mira teleports 25 ft away from the orc next to her with no opportunity attack',JSON.stringify(r),'bonus');
ck(/After a bonus-action spell, your action can only cast a cantrip/.test(r.w1)&&!r.w2,'bonus action rule: after Misty Step, Scorching Ray is dimmed and Fire Bolt (a cantrip) is allowed',r.w1,'bonus');

/* ===== 9. Pass without Trace: +10 on Stealth for heroes within 30 ft ===== */
r=await E(async()=>{await toTurn('Wren');const c=DM.cur,cb=c.combat;fresh();park();place('Wren',1,3);place('Bram',2,5);const a=pick('Pass without Trace');
  const near=pbWith(c,nm('Bram'),()=>{F2.q=[10];const q=dmDoRoll(c,{kind:'check',ab:'dex',skill:'Stealth',dc:15});return dmRollText(q)});
  place('Bram',10,7);const far=pbWith(c,nm('Bram'),()=>{F2.q=[10];const q=dmDoRoll(c,{kind:'check',ab:'dex',skill:'Stealth',dc:15});return dmRollText(q)});place('Bram',2,5);
  return {near,far,lines:logFrom(a.i)}});
console.log('       · '+r.near+'\n       · '+r.far);
ck(/\+ Pass without Trace 10 = \d+/.test(r.near)&&!/Pass without Trace/.test(r.far),'buff: Pass without Trace adds +10 to Bram’s Stealth within 30 ft of Wren, not beyond',r.near+' / '+r.far,'buff');

/* ===== 10. upcasting: no 3rd-level slots exist yet (level 3 is the maximum); the numbers are ready ===== */
r=await E(()=>{const c=DM.cur;const sr=f3Info('Scorching Ray',3),aa=f3Info('Acid Arrow',3),aid=f3Info('Aid',3),hp=f3Info('Hold Person',3),fb4=f3Info('Flame Blade',4);
  f3Pick(c,'Scorching Ray');render(false);const lv=document.querySelectorAll('.f3card .f3lv .chip').length;DM.cui={};
  return {sr:sr.rays,aa:aa.d+'/'+aa.later,aid:aid.hp,hp:hp.n,fb:fb4.d,lv,levels:f3Levels(c,dmSpellInfo('Scorching Ray')),l1:f3Levels(c,dmSpellInfo('Magic Missile'))}});
ck(r.sr===4&&r.aa==='5d4/3d4'&&r.aid===10&&r.hp===2&&r.fb==='4d6'&&r.lv===0&&r.levels.join()==='2'&&r.l1.join()==='1,2','upcasting: a 2nd-level spell only offers a 2nd-level slot (no 3rd-level slots at level 3); the higher-slot numbers are ready (Scorching Ray 4 rays, Acid Arrow 5d4/3d4, Aid +10, Hold Person 2 targets, Flame Blade 4d6 at 4th); 1st-level spells still offer 1st or 2nd',JSON.stringify(r),'upcast');

/* ===== 11. Auto with AI options and Auto with rules ===== */
r=await E(async()=>{await toTurn('Mira');const c=DM.cur,cb=c.combat;fresh();foes(40);park();place('Mira',2,4);foeAt('e2',5,4);foeAt('e6',6,4);c.party.members.forEach(m=>{if(pbName(c,m.id)==='Mira')m.control='auto_ai'});return pbOptions(c).map(o=>o.label)});
ck(r.some(x=>/cast Scorching Ray/i.test(x))&&r.some(x=>/Cast Hold Person on/.test(x))&&r.some(x=>/Misty Step to/.test(x)),'Auto with AI: 2nd-level spells (Scorching Ray, Hold Person, Misty Step …) are in the list of choices',JSON.stringify(r),'auto');
r=await E(async()=>{const c=DM.cur;c.combat.foes.forEach(f=>{f.hp=0;f.status='dead'});cbFinish(c,'victory');await idle();c.postCombat=null;pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax;s.cond=[];s.death={s:0,f:0,stable:false,dead:false};if(s.slots)s.slots.used=s.slots.max;if(s.slots2)s.slots2.used=0});
  window.CAPL=[];cbBegin(c,{terrain:'open',enemies:[{type:'bandit'},{type:'bandit'},{type:'orc'}]});await idle();const cb=c.combat;cb.map.g='.'.repeat(cb.map.w*cb.map.h);cb.foes.forEach(f=>{f.hp=f.max=30});
  place('Mira',2,4);place('Bram',1,7);place('Hilda',1,5);place('Wren',0,2);foeAt('e1',6,4);foeAt('e2',7,6);foeAt('e3',8,3);
  c.party.members.forEach(m=>m.control='auto_rules');if(cb.cur==='pc'){cb.tctl='auto_rules';pbAutoGo(c,false);await idle()}else pbRun(c);
  for(let g=0;g<24&&c.combat;g++){if(c.combat.autoHold)pbAutoGo(c,false);else if(c.combat.cur!=='pc')pbRun(c);await idle();await W(5);if(c.combat&&c.combat.round>=2)break}
  const L=window.CAPL||[];window.CAPL=null;return {lines:L.filter(t=>/You cast/.test(t))}});
show(r.lines);
ck(r.lines.some(t=>/You cast Hold Person/.test(t))&&r.lines.some(t=>/You cast (Scorching Ray|Acid Arrow|Shatter)/.test(t)),'Auto with rules: with 1st-level slots used up, Hilda casts Hold Person on the toughest humanoid and Mira a 2nd-level damage spell',JSON.stringify(r.lines),'auto');

/* ===== 12. close and reopen mid-fight: Hold Person, Aid, Warding Bond and slots come back ===== */
r=await E(async()=>{const c=DM.cur;c.party.members.forEach(m=>m.control='manual');if(!c.combat){cbBegin(c,{terrain:'open',enemies:[{type:'bandit'},{type:'orc'}]});await idle()}
  await toTurn('Hilda');const cb=c.combat;cb.map.g='.'.repeat(cb.map.w*cb.map.h);fresh();cb.foes.forEach(f=>{f.hp=f.max=40;f.cond=[];f.fx={}});place('Hilda',1,5);place('Bram',2,5);const bd=cb.foes.find(f=>f.key==='bandit'&&cbActive(f));foeAt(bd.id,4,5);
  Q(1);pick('Hold Person',{targets:[bd.id]});Object.assign(cb.pc,cbFresh(c));pick('Warding Bond',{aids:[nm('Bram')]});dmSave();
  return JSON.stringify({fx:cb.foes.map(f=>[f.fx,f.cond]),hs:Object.keys(cb.hs).map(id=>id===cb.mount?cb.fx:cb.hs[id].fx),conc:Object.keys(cb.hs).map(id=>(id===cb.mount?cb.conc:cb.hs[id].conc)||null),aid:pbIds(c).map(id=>[pbSt(c,id).aid||0,pbSt(c,id).hpMax]),s2:pbIds(c).map(id=>pbSt(c,id).slots2)})});
const snap=r;
await p.waitForTimeout(300);await p.evaluate(()=>DM.chain.then(()=>1));{const __ls=await p.evaluate(()=>JSON.stringify(Object.assign({},localStorage)));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k]);console.log('STORAGE RESTORED')}}catch(e){}},__ls)}await p.goto(URL+'?keep=1');await p.waitForTimeout(400);
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return true},null,{timeout:20000,polling:300});await p.waitForTimeout(300);
r=await E(()=>{const c=DM.cur,cb=c.combat;return JSON.stringify({fx:cb.foes.map(f=>[f.fx,f.cond]),hs:Object.keys(cb.hs).map(id=>id===cb.mount?cb.fx:cb.hs[id].fx),conc:Object.keys(cb.hs).map(id=>(id===cb.mount?cb.conc:cb.hs[id].conc)||null),aid:pbIds(c).map(id=>[pbSt(c,id).aid||0,pbSt(c,id).hpMax]),s2:pbIds(c).map(id=>pbSt(c,id).slots2)})});
ck(r===snap&&/"held"/.test(snap)&&/"wbond"/.test(snap),'close and reopen mid-fight: Hold Person (paralyzed), Warding Bond, Aid, concentration and 2nd-level slots are restored',r===snap?'':snap+'\n       '+r,'save');
/* Aid ends after a long rest (8 hours) */
r=await E(async()=>{const c=DM.cur;c.combat.foes.forEach(f=>{f.hp=0;f.status='dead'});cbFinish(c,'victory');await W(50);c.postCombat=null;const before=pbIds(c).map(id=>[pbSt(c,id).aid||0,pbSt(c,id).hpMax]);fxPass(c,480,'a long rest');return {before,after:pbIds(c).map(id=>[pbSt(c,id).aid||0,pbSt(c,id).hpMax])}});
ck(r.before.some(x=>x[0]===5)&&r.after.every((x,k)=>x[0]===0&&x[1]===r.before[k][1]-r.before[k][0]),'healing: Aid ends after 8 hours for every hero (maximum HP back to normal)',JSON.stringify(r),'healing');
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs));
await b.close();process.exit(bad?1:0);
