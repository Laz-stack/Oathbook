/* Enemy spellcasting: Acolyte, Priest, Druid; Counterspell, Shield, Hellish Rebuke, Dispel Magic; save and reopen */
import {f13Open} from './f13_head.mjs';
const {b,p,errs,URL}=await f13Open(+(process.argv[2]||7));
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2600):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
await E(async()=>{await lvTo(5);const c=DM.cur;c.settings.difficulty='hard';set3('Mira',['Counterspell','Fireball','Dispel Magic']);
  await fight([{type:'acolyte'},{type:'bandit'},{type:'bandit'},{type:'priest'},{type:'druid'},{type:'acolyte'},{type:'thug'},{type:'guard'}]);foes(60);park();
  window.only=(ids)=>{DM.cur.combat.foes.forEach(f=>{if(!ids.includes(f.id))f.status='dead'})};
  window.F=n=>DM.cur.combat.foes.find(f=>f.id===n);
  window.reset=()=>{fresh();foes(60);DM.cur.combat.foes.forEach(f=>{delete f.sl17;f.ac=MON[f.key].ac;f.hp=f.max=MON[f.key].hp*4});park()};
  window.spots=()=>{place('Mira',0,0);place('Hilda',0,9);place('Sora',0,5);place('Pip',0,7)};
  window.go=async(fid,hero,attack,move,keep)=>{foeGo(fid,hero,attack||MON[F(fid).key].atk[0].n,move||'hold');await idle();const cb=DM.cur.combat;for(let g=0;g<4&&!keep&&cb.prompt;g++){cbUi('cbno',{});await idle()}}});

/* ===== Acolyte: heal a hurt friend ===== */
let r=await E(async()=>{const c=DM.cur,cb=c.combat;reset();only(['e1','e2']);spots();foeAt('e1',8,4);foeAt('e2',11,4);F('e2').hp=10;F('e2').max=44;
  const i=LL();Q(5);await go('e1','Pip','Club','advance');return {L:lines(i),hp:F('e2').hp,sl:JSON.stringify(F('e1').sl17),d:mapDist(F('e1'),F('e2'))}});
ck(r.L.some(t=>/Acolyte 1 casts Cure Wounds on Bandit 1 .*1st-level slot, 2 left/.test(t))&&r.L.some(t=>/Cure Wounds on Bandit 1: 1d8 \[5\] \+ 2 = 7 → Bandit 1 regains 7 HP \(17\/44\)/.test(t))&&r.d<=5&&r.hp===17,'Acolyte heals a hurt friend: it walks next to the bandit (10/44 HP) and casts Cure Wounds: 1d8 [5] + 2 = 7, slot spent (2 left)',r.L.join(' | '),'heal');

/* ===== Acolyte: Bless, then a blessed bandit attacks and saves ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;reset();only(['e1','e2','e3']);spots();foeAt('e1',8,4);foeAt('e2',6,4);foeAt('e3',6,6);
  const i=LL();await go('e1','Pip','Club','hold');const a={L:lines(i),b2:!!F('e2').fx.bless17,b3:!!F('e3').fx.bless17,b1:!!F('e1').fx.bless17,conc:JSON.stringify(F('e1').fx.conc17)};
  place('Pip',5,4);const j=LL();Q(3,10,1);await go('e2','Pip','Scimitar','hold');a.L2=lines(j);
  const k=LL();Q(8,2);a.sv=cbFoeSave(c,F('e3'),'wis',12,null).text;a.keys=fxFoeKeys(F('e1'));return a});
ck(r.L.some(t=>/Acolyte 1 casts Bless on Bandit 1, Bandit 2, itself \(1st-level slot, 2 left\); it concentrates on it/.test(t))&&r.b1&&r.b2&&r.b3&&/"sp":"Bless"/.test(r.conc)&&r.keys.includes('conc17'),'Acolyte buffs: two bandits within 30 ft, so it casts Bless on them and itself and concentrates (concentration chip on its Status)',r.L.join(' | ')+' '+r.conc+' '+JSON.stringify(r.keys),'buff');
ck(r.L2.some(t=>/Bandit 1 attacks you with Scimitar: d20 \[10\] \+3 \+ Bless 3 = 16/.test(t))&&/Bandit 2 Wisdom save: d20 \[8\] \+0 \+ Bless 2 = 10 vs DC 12/.test(r.sv),'A blessed bandit adds 1d4 to its attack (10 + 3 + Bless 3) and to its saves',r.L2.join(' | ')+' || '+r.sv,'buff');

/* ===== concentration breaks ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;const i=LL();Q(3);const t=cbFoeDamage(c,F('e1'),12,'fire',{byPc:true});fxSync(c);
  return {t,b:[!!F('e2').fx.bless17,!!F('e3').fx.bless17,!!F('e1').fx.bless17],conc:!!F('e1').fx.conc17,L:lines(i)}});
ck(/Concentration on Bless: Acolyte 1 Constitution save: d20 \[3\] \+0 \+ Bless \d = \d vs DC 10 → FAILURE\. Acolyte 1’s Bless ends \(concentration broken\)/.test(r.t)&&r.b.every(x=>!x)&&!r.conc,'An enemy concentration spell breaks: 12 damage, Constitution save 3 vs DC 10 fails, Bless ends on all three',r.t+' || '+r.L.join(' | '),'conc');

/* ===== Sacred Flame on a hero: the hero's real Dexterity save ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;reset();only(['e1']);spots();foeAt('e1',8,4);const hp=pbSt(c,nm('Sora')).hp,dex=pbCS(c,nm('Sora')).character.savingThrows;
  const i=LL();Q(4,6);await go('e1','Sora','Club','advance');const a={L:lines(i),dhp:hp-pbSt(c,nm('Sora')).hp,dist:mapDist(F('e1'),mapTok(c,nm('Sora')))};
  const j=LL();Q(19);await go('e1','Sora','Club','hold');a.L2=lines(j);return a});
ck(r.L.some(t=>/Acolyte 1 casts Sacred Flame at Sora \(cantrip\)/.test(t))&&r.L.some(t=>/Sacred Flame on Sora: Dexterity save \(cover does not help\): d20 \[4\] [+-]\d+ = \d+ vs DC 12 → FAILURE, 1d8 \[6\] = 6 radiant/.test(t))&&r.dhp===6&&r.dist<=60,'Acolyte damages a hero with a save: Sacred Flame, Sora’s own Dexterity save (4) fails, 6 radiant',r.L.join(' | '),'save');
ck(r.L2.some(t=>/Sacred Flame on Sora: .*\[19\].* → SUCCESS: no damage/.test(t)),'A successful save: no damage',r.L2.join(' | '),'save');

/* ===== Counterspell: Mira (manual) is asked ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;reset();only(['e1','e2','e3']);spots();place('Mira',4,4);foeAt('e1',8,4);foeAt('e2',6,4);foeAt('e3',6,6);
  const s3=pbSt(c,nm('Mira')).slots3.used;const i=LL();await go('e1','Pip','Club','hold',1);const a={kind:cb.prompt&&cb.prompt.kind,hero:cb.prompt&&pbName(c,cb.prompt.hero),txt:cb.prompt?f2PromptText(c,cb.prompt).t:''};
  cbUi('cbyes',{});await idle();a.L=lines(i);a.bless=!!F('e2').fx.bless17;a.used=pbSt(c,nm('Mira')).slots3.used-s3;a.react=f2React(c,nm('Mira'));a.sl=F('e1').sl17[1];return a});
ck(r.kind==='f2cs'&&r.hero==='Mira'&&/Acolyte 1 is casting Bless \(1st level\) on its allies\. Counterspell for Mira/.test(r.txt)&&r.L.some(t=>/Mira casts Counterspell \(reaction, 3rd-level slot, \d left\) on Acolyte 1’s Bless \(1st level\): the spell is 3rd level or lower, so it fails/.test(t))&&!r.bless&&r.used===1&&r.react&&r.sl===2,'Counterspell succeeds: Mira (within 60 ft, Counterspell prepared) is asked, counters the Bless; her 3rd-level slot and reaction are used; the acolyte’s slot is spent anyway',JSON.stringify(r).slice(0,1600),'counter');
r=await E(async()=>{const c=DM.cur,cb=c.combat;cb.hs[nm('Mira')]?cb.hs[nm('Mira')].react=false:cb.react=false;F('e1').sl17[1]=3;const i=LL();await go('e1','Pip','Club','hold',1);const a={kind:cb.prompt&&cb.prompt.kind};cbUi('cbno',{});await idle();a.L=lines(i);a.bless=!!F('e2').fx.bless17;
  /* a spell above 3rd level: the ability check (the app's enemies cast up to 3rd level, so this is checked directly) */
  const X={sp:'Guiding Bolt',lvC:4,tgt:nm('Pip')};pbWith(c,nm('Mira'),()=>{c.state.slots3.used=0});cb.hs[nm('Mira')]?cb.hs[nm('Mira')].react=false:cb.react=false;const j=LL();Q(2);a.ok1=f17Counter(c,F('e1'),nm('Mira'),X);a.L2=lines(j);
  cb.hs[nm('Mira')]?cb.hs[nm('Mira')].react=false:cb.react=false;const k=LL();Q(18);a.ok2=f17Counter(c,F('e1'),nm('Mira'),X);a.L3=lines(k);return a});
ck(r.kind==='f2cs'&&r.L.some(t=>/Mira lets Acolyte 1’s Bless happen/.test(t))&&r.bless,'The player says no: the Bless goes off',r.L.join(' | '),'counter');
ck(!r.ok1&&r.L2.some(t=>/it is above 3rd level, so an ability check: Intelligence check: d20 \[2\] \+ \d+ = \d+ vs DC 14 → FAILURE\. The spell still goes off/.test(t))&&r.ok2&&r.L3.some(t=>/\[18\].*The spell fails/.test(t)),'Counterspell fails against a 4th-level spell when the Intelligence check (2 + mod) misses DC 14; an 18 succeeds',r.L2.join(' | ')+' || '+r.L3.join(' | '),'counter');

/* ===== Shield against Guiding Bolt; the glow ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;reset();only(['e4','e2']);spots();place('Mira',2,2);foeAt('e4',8,2);foeAt('e2',3,2);cb.hs[nm('Mira')]?cb.hs[nm('Mira')].react=false:cb.react=false;
  const ac=pbWith(c,nm('Mira'),()=>cbAC(c));const need=ac-5+1;const i=LL();Q(need);await go('e4','Mira','Mace','hold',1);const a={k1:cb.prompt&&cb.prompt.kind,ac,need};if(a.k1==='f2cs'){cbUi('cbno',{});await idle()}
  a.k2=cb.prompt&&cb.prompt.kind;cbUi('cbyes',{});await idle();a.L=lines(i);a.glow=!!pbWith(c,nm('Mira'),()=>c.combat.fx.gbMe17);
  /* a second Guiding Bolt that hits: the glow gives the next attack advantage */
  cb.hs[nm('Mira')]?cb.hs[nm('Mira')].react=false:cb.react=false;pbWith(c,nm('Mira'),()=>{c.state.slots.used=c.state.slots.max;c.state.slots2&&(c.state.slots2.used=c.state.slots2.max);c.state.slots3.used=c.state.slots3.max});
  const j=LL();Q(19,3,3,3,3);await go('e4','Mira','Mace','hold');a.L2=lines(j);a.glow2=!!pbWith(c,nm('Mira'),()=>c.combat.fx.gbMe17);const k=LL();Q(4,9,2);await go('e2','Mira','Scimitar','hold');a.L3=lines(k);a.glow3=!!pbWith(c,nm('Mira'),()=>c.combat.fx.gbMe17);return a});
ck(r.k1==='f2cs'&&r.k2==='shield'&&r.L.some(t=>/Priest casts Guiding Bolt at Mira \(1st-level slot, 3 left\)/.test(t))&&r.L.some(t=>/You cast Shield|casts Shield/.test(t))&&r.L.some(t=>/now misses/.test(t))&&!r.glow,'Shield against an enemy spell: the Priest’s Guiding Bolt (a spell attack) would hit Mira; she casts Shield and it misses',r.L.join(' | ')+JSON.stringify(r).slice(0,300),'shield');
ck(r.L2.some(t=>/Priest attacks you with Guiding Bolt: d20 \[19\].*HIT.*4d6 \[3, 3, 3, 3\] = 12 radiant/.test(t))&&r.glow2&&r.L3.some(t=>/Bandit 1 attacks you with Scimitar: d20 with advantage \(Guiding Bolt glow\) \[4, 9\]/.test(t))&&!r.glow3,'Guiding Bolt hits (4d6 radiant): the next attack against Mira has advantage, then the glow is gone',r.L2.join(' | ')+' || '+r.L3.join(' | '),'shield');

/* ===== Hellish Rebuke: not in this party (no warlock); checked by f17solo ===== */

/* ===== Dispel Magic on an enemy buff: the Druid's Barkskin ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;reset();only(['e5']);spots();place('Pip',7,4);foeAt('e5',8,4);const i=LL();await go('e5','Pip','Quarterstaff','hold');if(cb.prompt&&cb.prompt.kind==='f2cs'){cbUi('cbno',{});await idle()}
  const a={L:lines(i),ac:F('e5').ac,conc:JSON.stringify(F('e5').fx.conc17)};
  await toTurn('Mira');Object.assign(cb.pc,cbFresh(c));place('Mira',2,4);const j=LL();const e=pick('Dispel Magic',{targets:['e5'],opt:'foe'});await idle();a.e=e.err;a.L2=lines(j);a.ac2=F('e5').ac;a.conc2=!!F('e5').fx.conc17;return a});
ck(r.L.some(t=>/Druid casts Barkskin on itself \(2nd-level slot, 2 left\); it concentrates/.test(t))&&r.ac===16&&/Barkskin/.test(r.conc),'Druid buffs itself: Pip is next to it, so Barkskin (AC 11 → 16, concentration)',r.L.join(' | '),'dispel');
ck(r.L2.some(t=>/Dispel Magic.* on Druid: Barkskin/.test(t))&&r.ac2===11&&!r.conc2,'Dispel Magic on an enemy buff: Mira ends the Druid’s Barkskin (AC back to 11) and its concentration',r.L2.join(' | ')+' '+r.e,'dispel');

/* ===== Priest: Spirit Guardians on the heroes ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;reset();only(['e4']);spots();place('Hilda',6,2);foeAt('e4',8,2);const i=LL();await go('e4','Hilda','Mace','hold');
  const a={L:lines(i),z:JSON.stringify(f6Zs(c,'esg17').map(z=>[z.by,z.cells.length,z.dc])),conc:JSON.stringify(F('e4').fx.conc17),sl:JSON.stringify(F('e4').sl17)};
  const h0=W9('Hilda',c=>c.state.hp);window.HPS=[];await toTurn('Hilda');a.hps=pbIds(c).map(id=>pbName(c,id)+':'+pbSt(c,id).hp+'/'+W9(pbName(c,id),c=>c.state.hp));a.L2=lines(i).filter(t=>/Spirit Guardians of Priest/.test(t));a.dh=W9('Hilda',c=>c.state.hpMax-c.state.hp);
  a.cost=[mapStepCost(cb.map,7,3,false,'pc'),mapStepCost(cb.map,1,8,false,'pc'),mapStepCost(cb.map,7,3,false,'e4')];
  await toTurn('Sora');Object.assign(cb.pc,cbFresh(c));place('Sora',3,2);const j=LL();Q(2,4,4,4);const e=cbMapPcMove(c,5,2);await idle();a.e=e;a.L3=lines(j);return a});
ck(r.L.some(t=>/Priest casts Spirit Guardians \(3rd-level slot, 1 left\); it concentrates on it/.test(t))&&/"e4",\d+,13/.test(r.z)&&/Spirit Guardians/.test(r.conc),'Priest: Hilda is within 15 ft, so Spirit Guardians (3rd-level slot): an aura zone around the priest, concentration',r.L.join(' | ')+' '+r.z,'priest');
ck(r.L2.length===1&&/Hilda starts their turn there: Wisdom save .* vs DC 13 → (SUCCESS|FAILURE), 3d8/.test(r.L2[0])&&r.dh>0,'A hero who starts a turn in the enemy aura makes a Wisdom save (DC 13) and takes radiant damage',r.L2.join(' | ')+' dh '+r.dh+' '+JSON.stringify(r.hps),'priest');
ck(r.cost.join()==='10,5,5','Heroes move at half speed in the enemy aura (10 ft per square); the priest’s allies do not',r.cost.join(),'priest');
ck(!r.e&&r.L3.some(t=>/Spirit Guardians of Priest: Sora enters the spirits there: Wisdom save .*\[2\].* → FAILURE, 3d8 \[4, 4, 4\] = 12 radiant/.test(t)),'A hero who walks into the aura: Wisdom save 2 fails, 3d8 = 12 radiant',r.L3.join(' | ')+' '+r.e,'priest');

/* ===== Priest: Lesser Restoration and Dispel Magic on its allies ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;reset();only(['e4','e2','e3']);spots();foeAt('e4',8,2);foeAt('e2',10,2);foeAt('e3',8,8);cbAddCond(F('e2'),'paralyzed');
  const i=LL();await go('e4','Pip','Mace','hold');const a={L:lines(i),c2:F('e2').cond.slice()};
  F('e3').fx.hpat13={by:nm('Sora'),dc:15};cbAddCond(F('e3'),'charmed');cbAddCond(F('e3'),'incapacitated');const j=LL();await go('e4','Pip','Mace','hold');a.L2=lines(j);a.f3=JSON.stringify(F('e3').fx)+F('e3').cond.join();return a});
ck(r.L.some(t=>/Priest casts Lesser Restoration on Bandit 1 \(2nd-level slot, 2 left\)/.test(t))&&r.L.some(t=>/Lesser Restoration on Bandit 1: Paralyzed ends/.test(t))&&!r.c2.includes('paralyzed'),'Priest heals an ally’s condition: Bandit 1 is paralyzed, so Lesser Restoration ends it',r.L.join(' | '),'priest');
ck(r.L2.some(t=>/Priest casts Dispel Magic on Bandit 2 \(3rd-level slot, 1 left\)/.test(t))&&r.L2.some(t=>/Dispel Magic on Bandit 2: Hypnotic Pattern ends/.test(t))&&!/hpat13|incapacitated/.test(r.f3),'Priest ends a hero spell on an ally: Dispel Magic frees Bandit 2 from Sora’s Hypnotic Pattern',r.L2.join(' | ')+' '+r.f3,'priest');

/* ===== Druid: Entangle, Thunderwave, Shillelagh, Produce Flame ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;reset();only(['e5']);spots();place('Mira',0,0);place('Hilda',4,5);place('Sora',4,6);place('Pip',0,9);foeAt('e5',10,5);
  const i=LL();Q(2,3);await go('e5','Hilda','Quarterstaff','hold');const a={L:lines(i),h:pbSt(c,nm('Hilda')).cond.slice(),s:pbSt(c,nm('Sora')).cond.slice(),fx:JSON.stringify(pbWith(c,nm('Hilda'),()=>[c.combat.fx.entangledMe,c.combat.fx.entBy17])),z:f6Zs(c,'entangle').map(z=>z.by).join()};
  a.feat=pbWith(c,nm('Hilda'),()=>{const cb2=c.combat;return !!cb2.fx.entangledMe&&c.state.cond.includes('restrained')});
  /* Thunderwave: Pip steps next to it (the druid is concentrating, so no Barkskin) */
  place('Pip',9,5);const j=LL();Q(4,4,3);const x0=mapTok(c,nm('Pip')).x;await go('e5','Pip','Quarterstaff','hold');a.L2=lines(j);a.push=(x0-mapTok(c,nm('Pip')).x)*5;
  /* the concentration breaks: Hilda and Sora are free */
  const k=LL();Q(1);a.t=cbFoeDamage(c,F('e5'),14,'fire',{byPc:true});a.free=[pbSt(c,nm('Hilda')).cond.includes('restrained'),pbSt(c,nm('Sora')).cond.includes('restrained')];a.z2=f6Zs(c,'entangle').length;
  /* Shillelagh: no 1st-level slot left, Pip next to it */
  F('e5').sl17[1]=0;place('Pip',9,5);F('e5').fx.conc17={sp:'Barkskin',lv:2};const l=LL();Q(12,5);await go('e5','Pip','Quarterstaff','hold');a.L3=lines(l);
  /* Produce Flame: nobody next to it */
  delete F('e5').fx.conc17;place('Pip',6,5);place('Hilda',0,2);place('Sora',0,4);const m=LL();Q(15,6);await go('e5','Pip','Quarterstaff','hold');a.L4=lines(m);return a});
ck(r.L.some(t=>/Druid casts Entangle \(1st-level slot, 3 left\); it concentrates on it/.test(t))&&r.L.some(t=>/Entangle: vines fill a 20-ft square .*Hilda: Strength save.*FAILURE: restrained; Sora: Strength save.*FAILURE: restrained/.test(t))&&r.h.includes('restrained')&&r.s.includes('restrained')&&r.z==='e5'&&r.feat,'Druid controls: Entangle on the square holding Hilda and Sora; both fail their Strength saves and are restrained (Break free in Features)',r.L.join(' | ')+' '+r.fx,'druid');
ck(r.L2.some(t=>/Druid casts Thunderwave \(1st-level slot, 2 left\)/.test(t))&&r.L2.some(t=>/Thunderwave: a 15-ft cube .*Pip: Constitution save.*\[3\].*FAILURE, \d+ thunder.*pushed 10 ft/.test(t))&&r.push===10,'Druid damages: Pip next to it → Thunderwave, Constitution save 3 fails, thunder damage and pushed 10 ft',r.L2.join(' | '),'druid');
ck(/Concentration on Entangle: Druid Constitution save: d20 \[1\].*FAILURE\. Druid’s Entangle ends \(concentration broken\); Entangle fades from the map/.test(r.t)&&r.free.every(x=>!x)&&r.z2===0,'The druid takes 14 damage: Constitution save 1 fails, Entangle ends, the vines vanish, Hilda and Sora are free',r.t,'conc');
ck(r.L3.some(t=>/Druid casts Shillelagh as a bonus action \(cantrip\)/.test(t))&&r.L3.some(t=>/Druid attacks you with Quarterstaff \(Shillelagh\): d20 \[12\] \+4/.test(t)),'Druid next to Pip with no 1st-level slot: Shillelagh (bonus action), then its staff hits with +4 for 1d8 + 2',r.L3.join(' | '),'druid');
ck(r.L4.some(t=>/Druid casts Produce Flame at Pip \(cantrip\)/.test(t))&&r.L4.some(t=>/Druid attacks you with Produce Flame: d20 \[15\] \+4/.test(t)),'Nobody next to it: Produce Flame (a ranged spell attack, +4) at Pip',r.L4.join(' | '),'druid');

/* ===== an area spell and the enemy's own ally ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;reset();only(['e5','e2']);spots();place('Pip',9,5);foeAt('e5',10,5);foeAt('e2',9,4);
  F('e5').fx.conc17={sp:'Entangle',lv:1};const ch=f17Choose(c,F('e5'));delete F('e5').fx.conc17;const h0=F('e2').hp;const i=LL();Q(4,4,9,2);const t=f17Apply(c,F('e5'),{sp:'Thunderwave',dir:[-1,0],lvC:1},{text:''});return {ch:JSON.stringify(ch),L:lines(i),dh:h0-F('e2').hp}});
ck(!/Thunderwave/.test(r.ch)&&r.L.some(t=>/Bandit 1 Constitution save: d20 \[2\].*FAILURE, 8 thunder \(its own side!\)/.test(t))&&r.dh===8,'Friendly fire: with its ally in the cube the druid does not choose Thunderwave ('+r.ch+'); forced anyway, the bandit saves (2, fails) and takes the thunder too',r.L.join(' | '),'ally');

/* ===== Dispel Magic on an enemy area: the druid's vines ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;reset();only(['e5']);spots();place('Hilda',4,5);place('Sora',4,6);foeAt('e5',10,5);Q(2,3);await go('e5','Hilda','Quarterstaff','hold');
  const a={z:f6Zs(c,'entangle').length,h:pbSt(c,nm('Hilda')).cond.includes('restrained')};await toTurn('Mira');Object.assign(cb.pc,cbFresh(c));place('Mira',1,5);const z=f6Zs(c,'entangle')[0],k=z.cells[0],pt={x:k%cb.map.w,y:(k/cb.map.w)|0};
  const j=LL();const e=pick('Dispel Magic',{opt:'zone',area:{pt}});await idle();a.e=e.err;a.L=lines(j);a.z2=f6Zs(c,'entangle').length;a.conc=!!F('e5').fx.conc17;a.free=[pbSt(c,nm('Hilda')).cond.includes('restrained'),pbSt(c,nm('Sora')).cond.includes('restrained')];a.mc=!!cb.conc;return a});
ck(r.z===1&&r.h&&r.L.some(t=>/Dispel Magic.*Entangle ends.*Druid’s Entangle ends \(Dispel Magic ended it\)/.test(t))&&r.z2===0&&!r.conc&&r.free.every(x=>!x),'Dispel Magic on an enemy area: Mira dispels the druid’s Entangle; the vines vanish, its concentration ends, Hilda and Sora are free',JSON.stringify(r).slice(0,1500),'dispel');

/* ===== close and reopen mid-fight: a Counterspell question is open ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;reset();only(['e1','e2','e3','e4','e5']);spots();place('Hilda',4,5);place('Sora',4,6);foeAt('e5',10,5);foeAt('e4',9,1);foeAt('e1',8,8);foeAt('e2',6,8);foeAt('e3',6,9);place('Mira',3,1);
  Q(2,3);await go('e5','Hilda','Quarterstaff','hold');F('e4').sl17={1:1,2:2,3:2};place('Pip',8,2);await go('e4','Pip','Mace','hold');
  pbWith(c,nm('Mira'),()=>{c.state.slots3.used=0});cb.hs[nm('Mira')]?cb.hs[nm('Mira')].react=false:cb.react=false;await go('e1','Pip','Club','hold',1);dmSave();
  return {k:cb.prompt&&cb.prompt.kind,snap:JSON.stringify({f:cb.foes.map(o=>[o.id,o.sl17||null,o.fx,o.ac,o.cond]),z:f6Zs(c).map(z=>[z.k,z.by,z.cells.length,z.conc]),p:cb.prompt&&[cb.prompt.kind,cb.prompt.sp,cb.prompt.lv,cb.prompt.hero],h:pbIds(c).map(id=>[pbSt(c,id).cond,JSON.stringify(f3HFx(c,id))])})}});
const snap=r.snap;ck(r.k==='f2cs','Set up: druid Entangle, priest Spirit Guardians, and the acolyte’s Bless waiting for Mira’s Counterspell answer',r.snap.slice(0,600));
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(300);
r=await E(async()=>{const c=DM.cur,cb=c.combat;const s=JSON.stringify({f:cb.foes.map(o=>[o.id,o.sl17||null,o.fx,o.ac,o.cond]),z:f6Zs(c).map(z=>[z.k,z.by,z.cells.length,z.conc]),p:cb.prompt&&[cb.prompt.kind,cb.prompt.sp,cb.prompt.lv,cb.prompt.hero],h:pbIds(c).map(id=>[pbSt(c,id).cond,JSON.stringify(f3HFx(c,id))])});
  const ui=!!document.querySelector('.pbreact')&&/Counterspell/.test(document.querySelector('.pbreact').textContent);const dm=pbStateText(c);const n=c.log.length;cbUi('cbyes',{});await new Promise(r=>setTimeout(r,400));
  return {s,ui,dm,L:c.log.slice(n).map(e=>e.text),bless:cb.foes.some(o=>o.fx.bless17)}});
ck(r.s===snap&&r.ui&&/ENEMY SPELLS \(chosen, rolled and tracked by the app/.test(r.dm)&&/concentrating on Entangle/.test(r.dm),'Close and reopen mid-fight: enemy slots, concentration, Bless/Entangle/aura effects and zones come back, the Counterspell question is still on screen, and the Dungeon Master is told',r.s===snap?r.dm.slice(-700):snap.slice(0,500)+'\n       '+r.s.slice(0,500),'save');
ck(r.L.some(t=>/Mira casts Counterspell .* on Acolyte 1’s Bless .*fails/.test(t))&&!r.bless,'After reopening, Mira answers yes: the Bless is countered',r.L.join(' | '),'save');

console.log('errors',JSON.stringify(errs));if(errs.length)bad++;
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
await b.close();console.log(bad?'FAILS '+bad:'ALL OK');process.exit(bad?1:0);
