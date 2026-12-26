/* Leveling part 3a: Sorcerer and Wizard features (Font of Magic, Flexible Casting, Metamagic, Draconic Bloodline, Arcane Recovery, Sculpt Spells) */
import {f2Open} from './f2_head.mjs';
const H=[['human','sorcerer',{str:8,dex:14,con:13,int:10,wis:12,cha:15},'Sora'],['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda']];
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:H});
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2200):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);const show=t=>console.log('       · '+(t||[]).map(x=>String(x).slice(0,340)).join('\n       · '));
/* level 1 checks before leveling */
let r=await E(()=>{const c=DM.cur,ch=pbCS(c,nm('Sora')).character;return {anc:ch.dragonAncestor,f:ch.features.map(f=>f.name),hp:ch.hitPointMax,ac:ch.armorClass,con:ch.abilityScores.con.modifier,dex:ch.abilityScores.dex.modifier,
  sp:pbWith(c,nm('Sora'),()=>f7SPMax(c))}});
ck(r.anc&&r.f.includes('Dragon Ancestor: '+r.anc)&&r.hp===6+r.con+1&&r.ac===13+r.dex&&r.sp===0,'Draconic Bloodline at level 1: dragon ancestor chosen ('+r.anc+'), HP 6 + Con + 1 = '+r.hp+', unarmored AC 13 + Dex = '+r.ac+'; no sorcery points yet',JSON.stringify(r),'draconic');
/* the creator: a sorcerer must pick an ancestor */
r=await E(()=>{const was=JSON.stringify(S);S.race=S.race||'human';S.bg=S.bg||'acolyte';ABIL.forEach(a=>{if(S.std[a]==null)S.std[a]=12});S.cls='sorcerer';S.sdragon='';const e1=stepErr(1);S.sdragon='Silver';const e2=stepErr(1);let C;try{C=derive()}catch(e){C={feats:[],err:String(e)}}const f=C.feats.find(x=>/^Dragon Ancestor/.test(x[1]));Object.assign(S,JSON.parse(was));return {e1,e2,f}});
ck(/Choose your dragon ancestor/.test(r.e1)&&!r.e2&&r.f&&/Dragon Ancestor: Silver/.test(r.f[1])&&/cold/.test(r.f[2]),'Character creator: Sorcerer needs a dragon ancestor (Silver → cold damage)',JSON.stringify(r),'draconic');
await E(async()=>{await lv3();
  const set=(n,c0,l1,l2)=>{const sp=ch(n).spellcasting;sp.cantrips=c0;sp.firstLevelSpells=l1.map(x=>({name:x,prepared:true}));sp.secondLevelSpells=l2.map(x=>({name:x,prepared:true}))};
  set('Sora',['Fire Bolt','Ray of Frost','Shocking Grasp','Acid Splash'],['Burning Hands','Magic Missile','Shield','Mage Armor'],['Hold Person','Mirror Image','Scorching Ray','Darkness']);
  set('Mira',['Fire Bolt','Ray of Frost'],['Burning Hands','Thunderwave','Magic Missile','Grease'],['Shatter','Web']);
  const c=DM.cur;pbWith(c,nm('Sora'),()=>{const chh=c.character;Object.keys(F7_COST).forEach(k=>{if(!chh.features.some(f=>f.name==='Metamagic: '+k))chh.features.push({source:'Class',name:'Metamagic: '+k,text:LV_META[k],status:'auto'})})});
  window.LL=()=>{window.CAPL=window.CAPL||[];return window.CAPL.length};window.lines=(i,re)=>(window.CAPL||[]).slice(i).filter(t=>!re||re.test(t));
  window.fresh=()=>{const c=DM.cur,cb=c.combat;pbIds(c).forEach(id=>pbWith(c,id,()=>{const s=c.state;s.hp=s.hpMax;s.cond=[];s.temp=0;s.death={s:0,f:0,stable:false,dead:false};if(s.slots){s.slots.used=0;delete s.slots.flex}if(s.slots2){s.slots2.used=0;delete s.slots2.flex}if(c.combat&&c.combat.conc)cbEndConc(c,'test');const F=dmFeat(c);F.sp=f7SPMax(c)}));
    if(cb){Object.assign(cb.pc,cbFresh(c));cb.react=false;cb.links=[];cb.map.zones=[];cb.map.g='.'.repeat(cb.map.w*cb.map.h)}};
  window.foes=(hp)=>{const cb=DM.cur.combat;cb.foes.forEach(f=>{f.status='active';f.hp=f.max=hp||60;f.cond=[];f.fx={};f.efx={};f.alt=0})};
  window.park=()=>{const cb=DM.cur.combat,M=cb.map;cb.foes.forEach((f,k)=>foeAt(f.id,M.w-1-(k%2),k%M.h))};
  window.pick=(raw,o)=>{const c=DM.cur;f3Pick(c,raw);Object.assign(DM.cui,o||{});const i=LL();cbUi('cbgo',{});return {i,err:DM.cuiErr}};
  window.fo=id=>cbFoe(DM.cur,id);window.SP=()=>pbWith(DM.cur,nm('Sora'),()=>f7SP(DM.cur));
  dmSave()});

/* ===== 1. Font of Magic and Flexible Casting (outside a fight) ===== */
r=await E(()=>{const c=DM.cur;return pbWith(c,nm('Sora'),()=>{const st=c.state,F=dmFeat(c),o={};fresh();o.max=f7SPMax(c);o.sp=f7SP(c);o.lv=c.character.level;
  o.full=f7Flex(c,'s1');st.slots.used=0;F.sp=0;o.e1=f7Flex(c,'s1');o.a1=[f7SP(c),st.slots.used];o.e2=f7Flex(c,'s2');o.a2=[f7SP(c),st.slots2.used];
  o.p1=f7Flex(c,'p1');o.a3=[f7SP(c),st.slots.used];F.sp=3;st.slots2.used=0;o.p2=f7Flex(c,'p2');o.a4=[f7SP(c),st.slots2.max,st.slots2.flex];o.poor=f7Flex(c,'p1');return o})});
ck(r.max===3&&r.sp===3&&/at most 3 sorcery points/.test(r.full),'Font of Magic: 3 sorcery points at level 3 (= sorcerer level); converting a slot when already at 3 is refused',JSON.stringify(r),'font');
ck(!r.e1&&r.a1[0]===1&&r.a1[1]===1&&!r.e2&&r.a2[0]===3&&r.a2[1]===1&&!r.p1&&r.a3[0]===1&&r.a3[1]===0,'Flexible Casting costs: a 1st-level slot → 1 point, a 2nd-level slot → 2 points, 2 points → a 1st-level slot back',JSON.stringify(r),'flex');
ck(!r.p2&&r.a4[0]===0&&r.a4[1]===3&&r.a4[2]===1&&/Needs 2 sorcery points/.test(r.poor),'Flexible Casting: 3 points → a 2nd-level slot above the normal two (marked as extra); not enough points is refused',JSON.stringify(r),'flex');
/* long rest: points back, the extra slot gone */
r=await E(()=>{const c=DM.cur;return pbWith(c,nm('Sora'),()=>{const F=dmFeat(c);F.sp=0;c.state.slots.used=2;cbRestFeat(c,'long');return {sp:f7SP(c),s2:[c.state.slots2.max,c.state.slots2.flex||0],s1:c.state.slots.used}})});
ck(r.sp===3&&r.s2[0]===2&&r.s2[1]===0,'Long rest: sorcery points back to 3, and the extra 2nd-level slot made with points is gone (back to 2)',JSON.stringify(r),'rest');
/* the popup outside a fight, from the Spells tab */
r=await E(async()=>{const c=DM.cur;VIS.tab='spl';const html=visSpellsBody(c);pxsAct('popxf7flexopen',{id:nm('Sora')});await W(20);const pop=document.querySelector('#ddpop .f7flexpop');const t=pop?pop.textContent:'';
  const dis=[...pop.querySelectorAll('[data-act=popxf7flex]')].map(b=>b.dataset.v+':'+b.disabled);popClose({now:true});return {row:/Sorcery points/.test(html)&&/Flexible Casting/.test(html),t:t.slice(0,200),dis}});
ck(r.row&&/sorcery points 3\/3/.test(r.t)&&r.dis.includes('s1:true')&&r.dis.includes('p1:false'),'The Spells tab shows sorcery points and opens the Flexible Casting popup (slot → points is off at 3/3)',JSON.stringify(r),'flex');

/* ===== 2. a fight: Flexible Casting is a bonus action ===== */
await E(async()=>{await fight([{type:'orc'},{type:'goblin'},{type:'bandit'},{type:'kobold'}]);foes(60);park();place('Sora',0,4);place('Mira',0,2);place('Bram',1,6);place('Hilda',0,6)});
r=await E(async()=>{await toTurn('Sora');fresh();const c=DM.cur,cb=c.combat;const st=c.state;st.slots.used=1;dmFeat(c).sp=0;const i=LL();const e1=f2Use(c,'flex',{v:'s1'});const e2=f2Use(c,'flex',{v:'s1'});return {e1,e2,L:lines(i),bonus:cb.pc.bonus,sp:f7SP(c),list:f2List(c).filter(x=>/Flexible|Metamagic/.test(x.name)).map(x=>x.name+' | '+x.uses+' | '+x.why)}});
show(r.L);
ck(!r.e1&&/Bonus action already used/.test(r.e2)&&r.bonus&&/^Flexible Casting \(bonus action\)/.test(r.L[0]||'')&&r.list.length===2,'In a fight Flexible Casting uses the bonus action (a second conversion that turn is refused); the Features list shows it and the Metamagic options',JSON.stringify(r),'flex');

/* ===== 3. the Metamagic section shows only what fits ===== */
r=await E(async()=>{const c=DM.cur;fresh();const o={};for(const n of ['Fire Bolt','Burning Hands','Mirror Image','Hold Person','Shocking Grasp','Magic Missile','Mage Armor']){f3Pick(c,n);if(n==='Burning Hands')DM.cui.area={dir:[1,0]};o[n]=f7Opts(c,n,DM.cui).map(x=>x.k.replace(' Spell','')+x.cost)}
  f3Pick(c,'Fire Bolt');DM.cui.targets=['e1'];render(false);const chips=[...document.querySelectorAll('.f3card [data-act=popxf7mm]')].map(b=>b.textContent);DM.cui={};render(false);return {o,chips}});
console.log('       · '+Object.entries(r.o).map(([k,v])=>k+': '+v.join(' ')).join('\n       · '));
ck(r.o['Fire Bolt'].join()==='Distant1,Empowered1,Quickened2,Twinned1'&&r.o['Burning Hands'].join()==='Careful1,Empowered1,Heightened3,Quickened2'&&r.o['Mirror Image'].join()==='Extended1,Quickened2'&&r.o['Hold Person'].join()==='Distant1,Extended1,Heightened3,Quickened2,Twinned2'&&r.o['Magic Missile'].join()==='Distant1,Empowered1,Quickened2'&&r.o['Mage Armor'].join().includes('Twinned1')&&r.chips.length===4,'The card lists only the options that fit, with the cost (Twinned = spell level, 1 for a cantrip); no Twinned for Magic Missile; Subtle only inside Silence',JSON.stringify(r),'metamagic');

/* ===== 4. Twinned Spell ===== */
r=await E(async()=>{const c=DM.cur;fresh();foes(60);foeAt('e1',4,4);foeAt('e2',5,5);const i=LL();Q(15,5,16,6);const x=pick('Fire Bolt',{targets:['e1'],mm:{k:'Twinned Spell',twin:'e2'}});return {x,L:lines(i),sp:SP(),hp:[fo('e1').hp,fo('e2').hp]}});
show(r.L);
ck(!r.x.err&&r.L.filter(t=>/Fire Bolt/.test(t)&&/d20 \[/.test(t)).length===2&&r.sp===2&&r.hp[0]<60&&r.hp[1]<60&&r.L.some(t=>/^Metamagic: Twinned Spell \(a second target\) · 1 sorcery point, 2\/3 left/.test(t)),'Twinned Fire Bolt (cantrip, 1 point): two separate attack rolls, both hit, 1 point spent',JSON.stringify(r),'twinned');
r=await E(async()=>{const c=DM.cur;fresh();foes(60);const hm=c.combat.foes.filter(f=>MON[f.key].type==='humanoid');foeAt(hm[0].id,4,4);foeAt(hm[1].id,5,5);const i=LL();Q(1,1);const x=pick('Hold Person',{targets:[hm[0].id],mm:{k:'Twinned Spell',twin:hm[1].id}});
  return {x,L:lines(i),sp:SP(),held:[!!hm[0].fx.held,!!hm[1].fx.held],conc:c.combat.conc&&c.combat.conc.spell,s2:c.state.slots2.used,act:c.combat.pc.act}});
show(r.L);
ck(!r.x.err&&r.held[0]&&r.held[1]&&r.conc==='Hold Person'&&r.sp===1&&r.s2===1,'Twinned Hold Person (2nd level, 2 points): both humanoids paralyzed under one concentration, one slot used',JSON.stringify(r),'twinned');
r=await E(async()=>{const c=DM.cur,cb=c.combat;const i=LL();cbEndConc(c,'test');return {held:cb.foes.filter(f=>f.fx.held).length}});
ck(r.held===0,'Twinned Hold Person: when concentration ends, both targets are free',JSON.stringify(r),'twinned');
r=await E(async()=>{const c=DM.cur;fresh();foes(60);dmFeat(c).sp=1;foeAt('e1',4,4);foeAt('e2',5,5);const a=pick('Hold Person',{targets:['e1'],mm:{k:'Twinned Spell',twin:'e2'}}).err;dmFeat(c).sp=3;foeAt('e2',4,4);foeAt('e1',3,4);
  const b2=pick('Shocking Grasp',{targets:['e1'],mm:{k:'Twinned Spell',twin:'e3'}}).err;return {a,b2,sp:SP(),s:c.state.slots2.used}});
ck(/Needs 2 sorcery points; you have 1/.test(r.a)&&/not in range/.test(r.b2)&&r.sp===3&&r.s===0,'Twinned refused without enough points, or when the second target is out of range (nothing is spent)',JSON.stringify(r),'twinned');

/* ===== 5. Empowered Spell on Burning Hands (rerolls low dice), Heightened Spell ===== */
r=await E(async()=>{const c=DM.cur;fresh();foes(60);park();foeAt('e1',1,4);foeAt('e2',2,4);const i=LL();Q(1,2,6,5,4,10,10);const x=pick('Burning Hands',{area:{dir:[1,0]},mm:{emp:true}});return {x,L:lines(i),sp:SP(),cha:pbWith(c,nm('Sora'),()=>f7Cha(c))}});
show(r.L);
ck(!r.x.err&&/3d6 \[1→5, 2→4, 6\]/.test(r.L.join(' '))&&/Empowered Spell: 2 rerolled/.test(r.L.join(' '))&&r.sp===2&&r.cha>=2,'Empowered Burning Hands: the 1 and the 2 are rerolled (up to Charisma modifier '+r.cha+' dice), the 6 is kept; 1 point',JSON.stringify(r),'empowered');
r=await E(async()=>{const c=DM.cur;fresh();foes(60);park();foeAt('e1',1,4);foeAt('e2',2,4);const i=LL();Q(5,5,5,18,3,18);const x=pick('Burning Hands',{area:{dir:[1,0]},mm:{k:'Heightened Spell',height:'e1'}});return {x,L:lines(i),sp:SP()}});
show(r.L);
ck(!r.x.err&&/Orc Dexterity save: d20 with disadvantage \(Heightened Spell\) \[18, 3\]/.test(r.L.join(' '))&&r.sp===0,'Heightened Burning Hands (3 points): the Orc rolls its save with disadvantage (18 and 3, keeps 3)',JSON.stringify(r),'heightened');
r=await E(async()=>{const c=DM.cur;fresh();foes(60);park();foeAt('e1',2,4);place('Bram',1,4);const i=LL();Q(1,1,1,1,1);const x=pick('Burning Hands',{area:{dir:[1,0]},mm:{k:'Careful Spell',careful:[nm('Bram')]}});return {x,L:lines(i)}});
show(r.L);
ck(!r.x.err&&/Bram \(friendly fire\): Dexterity save \(Burning Hands\): automatic success \(Careful Spell\), 1 fire/.test(r.L.join(' ')),'Careful Burning Hands: Bram in the cone succeeds automatically (still half damage)',JSON.stringify(r),'careful');

/* ===== 6. Distant, Quickened, Extended, Subtle, the one-option rule ===== */
r=await E(async()=>{const c=DM.cur;fresh();foes(60);park();foeAt('e1',4,4);const a=pick('Shocking Grasp',{targets:['e1']}).err;Object.assign(c.combat.pc,cbFresh(c));const i=LL();const b2=pick('Shocking Grasp',{targets:['e1'],mm:{k:'Distant Spell'}});return {a,b2,L:lines(i)}});
ck(/reaches only by touch/.test(r.a)&&!r.b2.err&&/Distant Spell/.test(r.L.join(' ')),'Distant Spell: Shocking Grasp (touch) at an enemy 20 ft away is refused, and works with Distant (30 ft)',JSON.stringify(r),'distant');
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(60);foeAt('e1',4,4);pick('Fire Bolt',{targets:['e1']});const why=f3Why(c,'Ray of Frost');f3Pick(c,'Ray of Frost');const pre=DM.cui.mm.k;DM.cui.targets=['e1'];const i=LL();cbUi('cbgo',{});const err=DM.cuiErr;
  const after=[cb.pc.act,cb.pc.bonus,cb.pc.bonusSpell];const lvl=f3Why(c,'Burning Hands');return {why,pre,err,L:lines(i),after,lvl,sp:SP()}});
show(r.L);
ck(!r.why&&r.pre==='Quickened Spell'&&!r.err&&r.after[1]&&r.sp===1&&/Quickened Spell \(cast as a bonus action\)/.test(r.L.join(' ')),'Quickened Spell: after Fire Bolt with the action, Ray of Frost is still offered, preset to Quickened, and cast as the bonus action (2 points)',JSON.stringify(r),'quickened');
r=await E(async()=>{const c=DM.cur;fresh();foes(60);park();foeAt('e1',3,3);const x=pick('Mirror Image',{mm:{k:'Extended Spell'}});fxSync(c);const R=fxRecs(c.state).mirror;return {x,left:R&&R.left,max:R&&R.max,sp:SP()}});
ck(!r.x.err&&r.left===20&&r.sp===2,'Extended Mirror Image: 20 rounds instead of 10 (1 point)',JSON.stringify(r),'extended');
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(60);park();foeAt('e1',4,4);cb.map.zones.push({id:'zs',k:'silence',cells:[3*cb.map.w+0,4*cb.map.w+0,5*cb.map.w+0],by:nm('Hilda'),conc:false,dc:13});
  const a=pick('Fire Bolt',{targets:['e1'],mm:{}}).err;const why=f3Why(c,'Fire Bolt');f3Pick(c,'Fire Bolt');const pre=DM.cui.mm.k;DM.cui.targets=['e1'];cbUi('cbgo',{});const b2=DM.cuiErr;cb.map.zones=[];return {a,why,pre,b2,sp:SP()}});
ck(/inside Silence/.test(r.a)&&!r.why&&r.pre==='Subtle Spell'&&!r.b2&&r.sp===2,'Subtle Spell: inside Silence, Fire Bolt is refused without it and works with it (1 point)',JSON.stringify(r),'subtle');
r=await E(async()=>{const c=DM.cur;fresh();foes(60);foeAt('e1',4,4);foeAt('e2',5,5);const a=pick('Fire Bolt',{targets:['e1'],mm:{k:'Twinned Spell',twin:'e2',emp:true}});const ok=a.err;const L=lines(a.i);return {ok,L,sp:SP()}});
ck(!r.ok&&r.sp===1&&r.L.some(t=>/Metamagic: Twinned Spell .* \+ Empowered Spell/.test(t)),'Empowered can be added to another option (Twinned + Empowered Fire Bolt, 2 points); only one other option per spell (the card lets you pick one)',JSON.stringify(r),'metamagic');

/* ===== 7. Sculpt Spells (evocation wizard) ===== */
r=await E(async()=>{const c=DM.cur;await toTurn('Mira');fresh();foes(60);park();place('Mira',0,4);place('Bram',1,4);place('Hilda',2,4);foeAt('e1',3,4);
  f3Pick(c,'Burning Hands');DM.cui.area={dir:[1,0]};render(false);const chips=[...document.querySelectorAll('.f3card [data-act=popxf7sc]')].map(b=>b.textContent+':'+b.getAttribute('aria-pressed'));
  const i=LL();Q(1,1,1,2,2);cbUi('cbgo',{});const L=lines(i);const hp=[pbSt(c,nm('Bram')).hp,pbSt(c,nm('Bram')).hpMax,pbSt(c,nm('Hilda')).hp,pbSt(c,nm('Hilda')).hpMax];
  f3Pick(c,'Grease');DM.cui.area={pt:{x:1,y:4}};render(false);const g=!!document.querySelector('.f3card [data-act=popxf7sc]');DM.cui={};render(false);return {chips,L,hp,g}});
show(r.L);
ck(r.chips.length===2&&r.chips.every(x=>/true$/.test(x))&&/Bram \(friendly fire\): Dexterity save \(Burning Hands\): automatic success \(Sculpt Spells\), 1 fire \(Sculpt Spells: no damage\)/.test(r.L.join(' '))&&r.hp[0]===r.hp[1]&&r.hp[2]===r.hp[3],'Sculpt Spells: Burning Hands (1st level → protect 2): Bram and Hilda are picked first, succeed and take no damage; the Orc is burned',JSON.stringify(r),'sculpt');
ck(!r.g,'Sculpt Spells: not offered for Grease (not an evocation spell)',JSON.stringify(r.g),'sculpt');
r=await E(async()=>{const c=DM.cur;fresh();foes(60);park();place('Mira',0,4);place('Bram',1,4);place('Hilda',1,5);foeAt('e1',2,4);const i=LL();const x=pick('Thunderwave',{area:{dir:[1,0]},mm:{sculpt:[nm('Bram')]}});const L=lines(i);
  return {x,L,b:[pbSt(c,nm('Bram')).hp,pbSt(c,nm('Bram')).hpMax],pos:c.combat.hs[nm('Bram')].pos}});
show(r.L);
ck(!r.x.err&&/Bram \(friendly fire\): Constitution save \(Thunderwave\): automatic success \(Sculpt Spells\)/.test(r.L.join(' '))&&r.b[0]===r.b[1]&&r.pos.x===1&&/Hilda \(friendly fire\): Constitution save/.test(r.L.join(' '))&&!/Hilda[^;]*Sculpt/.test(r.L.join(' ')),'Sculpt Spells with a choice: only Bram is protected (not pushed, no damage); Hilda makes her own save',JSON.stringify(r),'sculpt');

/* ===== 8. Arcane Recovery after a short rest ===== */
r=await E(async()=>{const c=DM.cur;c.combat.foes.forEach(f=>{f.hp=0;f.status='dead'});cbFinish(c,'victory');await W(60);c.postCombat=null;popClose({now:true});
  pbWith(c,nm('Mira'),()=>{c.state.slots.used=2;c.state.slots2.used=2;dmFeat(c).arcane=true});
  pbWith(c,nm('Sora'),()=>{dmFeat(c).sp=0});c.state.rest=false;const ev=cbShortRest(c);await idle();render(false);await W(50);if(!document.querySelector('#ddpop .f7arcpop')){popClose({now:true});await W(30)}render(false);await W(60);
  const pop=document.querySelector('#ddpop .f7arcpop');const t=pop?pop.textContent:'';const pk=JSON.stringify(F7.arcPick);
  pxsAct('popxf7arc',{k:'1',v:'1'});const over=JSON.stringify(F7.arcPick);
  const go=f7ArcApply(c,nm('Mira'),{1:1,2:1});pxsAct('popxf7arcgo',{});await W(20);
  const s=pbWith(c,nm('Mira'),()=>[c.state.slots.used,c.state.slots2.used,dmFeat(c).arcane]);const sora=pbWith(c,nm('Sora'),()=>f7SP(c));
  const again=pbWith(c,nm('Mira'),()=>{c.state.arcOpen=true;return f7ArcWhy(c)});return {t:t.slice(0,240),pk,over,go,s,sora,again}});
ck(/combined level of up to 2/.test(r.t)&&r.pk==='{"1":0,"2":1,"3":0}'&&r.over==='{"1":0,"2":1,"3":0}'&&/allows 2/.test(r.go)&&r.s[0]===2&&r.s[1]===1&&r.s[2]===false&&r.sora===0,'Arcane Recovery: after a short rest a popup opens (level 3 → up to 2 slot levels), suggests one 2nd-level slot, refuses 3 levels, recovers it; sorcery points do not come back on a short rest',JSON.stringify(r),'arcane');
ck(/Already used today/.test(r.again),'Arcane Recovery: only once per day',JSON.stringify(r),'arcane');
r=await E(async()=>{const c=DM.cur;pbWith(c,nm('Mira'),()=>cbRestFeat(c,'long'));pbWith(c,nm('Sora'),()=>cbRestFeat(c,'long'));return {a:pbWith(c,nm('Mira'),()=>dmFeat(c).arcane),sp:SP()}});
ck(r.a===true&&r.sp===3,'Long rest: Arcane Recovery ready again; sorcery points back to 3',JSON.stringify(r),'rest');
r=await E(async()=>{const c=DM.cur;c.party.members.forEach(m=>{if(m.name==='Mira'||pbName(c,m.id)==='Mira')m.control='auto_rules'});const mem=c.party.members.find(m=>pbName(c,m.id||'')==='Mira')||c.party.members.find(m=>m.control==='auto_rules');
  pbWith(c,nm('Mira'),()=>{c.state.slots.used=2;c.state.slots2.used=1});c.state.rest=false;const n=c.log.length;cbShortRest(c);await idle();const L=c.log.slice(n).map(e=>e.text).join(' | ');
  const s=pbWith(c,nm('Mira'),()=>[c.state.slots.used,c.state.slots2.used,dmFeat(c).arcane]);c.party.members.forEach(m=>m.control='manual');popClose({now:true});return {L,s,ctl:pbCtrl(c,nm('Mira'))}});
ck(/Arcane Recovery: one 2nd-level slot regained/.test(r.L)&&r.s[1]===0&&r.s[2]===false,'Arcane Recovery for an Auto wizard: applied at once (2nd-level slot first)',JSON.stringify(r),'arcane');

/* ===== 9. Auto with rules: Twinned on a cantrip; Flexible Casting when out of slots; Sculpt lets an evocation area through ===== */
r=await E(async()=>{const c=DM.cur;pbIds(c).forEach(id=>pbWith(c,id,()=>cbRestFeat(c,'long')));await fight([{type:'orc'},{type:'goblin'}]);foes(30);const cb=c.combat;
  await toTurn('Sora');fresh();place('Sora',0,4);foeAt('e1',4,4);foeAt('e2',6,6);cb.tctl='auto_rules';window.CAPL=[];const U={spell:'Fire Bolt',lv:0,targets:['e1']};const mm=f7AutoMM(c,'Fire Bolt',U);
  pbExec(c,{steps:[{t:'f3',raw:'Fire Bolt',lv:0,tids:['e1']}]});const L1=window.CAPL.slice();
  Object.assign(cb.pc,cbFresh(c));c.state.slots.used=c.state.slots.max;c.state.slots2.used=c.state.slots2.max;dmFeat(c).sp=3;window.CAPL=[];pbAutoRules(c);const L2=window.CAPL.filter(t=>/Flexible/.test(t));cb.tctl='manual';
  await toTurn('Mira');fresh();place('Mira',0,4);place('Bram',1,4);foeAt('e1',2,4);foeAt('e2',3,4);pbWith(c,nm('Mira'),()=>{c.state.slots.used=0});const b=f3BestArea(c,'Burning Hands',1);
  return {mm,L1:L1.filter(t=>/Fire Bolt|Metamagic/.test(t)),L2,b:b&&{n:b.n,h:b.heroes,s:b.sculpted}}});
show(r.L1.concat(r.L2));
ck(r.mm&&r.mm.k==='Twinned Spell'&&r.L1.some(t=>/^Metamagic: Twinned Spell/.test(t)),'Auto with rules: the sorcerer twins Fire Bolt when a second enemy is in range',JSON.stringify(r),'auto');
ck(r.L2.some(t=>/^Flexible Casting \(bonus action\): 3 sorcery points become a 2nd-level slot/.test(t)),'Auto with rules: with no slot left, 3 points become a 2nd-level slot (bonus action)',JSON.stringify(r),'auto');
ck(r.b&&r.b.n===2&&r.b.h===0&&r.b.s===1,'Auto with rules: for an evocation wizard, Bram in the Burning Hands cone counts as protected, so the spot is allowed',JSON.stringify(r),'auto');
r=await E(async()=>{const c=DM.cur;await toTurn('Sora');Object.assign(c.combat.pc,cbFresh(c));dmFeat(c).sp=1;c.state.slots.used=0;const a=pbOptions(c).map(o=>o.label).filter(l=>/Flexible/.test(l));return a});
ck(r.length>=1,'Auto with AI: Flexible Casting is in the choices',JSON.stringify(r),'auto');

/* ===== 10. the Dungeon Master, close and reopen mid-fight ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Sora');fresh();foes(60);const hm=cb.foes.filter(f=>MON[f.key].type==='humanoid');foeAt(hm[0].id,4,4);foeAt(hm[1]?hm[1].id:'e2',5,5);
  Q(1,1);pick('Hold Person',{targets:[hm[0].id],mm:{k:'Twinned Spell',twin:hm[1].id}});dmFeat(c).sp=1;c.state.slots2.max=3;c.state.slots2.flex=1;pbWith(c,nm('Mira'),()=>{dmFeat(c).arcane=false});
  const txt=pbStateText(c).split('\n').filter(l=>/SORCERER AND WIZARD/.test(l)).join(' ');dmSave();
  return {txt,snap:JSON.stringify({f:pbIds(c).map(id=>pbSt(c,id).feat),s2:pbIds(c).map(id=>pbSt(c,id).slots2),fx:cb.foes.map(f=>f.fx),conc:Object.keys(cb.hs).map(id=>(id===cb.mount?cb.conc:cb.hs[id].conc)||null)})}});
ck(/Sora: 1\/3 sorcery points, Metamagic Careful Spell/.test(r.txt)&&/Mira: Arcane Recovery used today, Sculpt Spells/.test(r.txt)&&/dragon ancestor/.test(r.txt),'The Dungeon Master is told sorcery points, Metamagic, Arcane Recovery, Sculpt Spells and the ancestor',r.txt,'dm');
const snap=r.snap;
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(200);
r=await E(()=>{const c=DM.cur,cb=c.combat;return JSON.stringify({f:pbIds(c).map(id=>pbSt(c,id).feat),s2:pbIds(c).map(id=>pbSt(c,id).slots2),fx:cb.foes.map(f=>f.fx),conc:Object.keys(cb.hs).map(id=>(id===cb.mount?cb.conc:cb.hs[id].conc)||null)})});
ck(r===snap&&/"held"/.test(snap)&&/"flex":1/.test(snap)&&/"sp":1/.test(snap),'Close and reopen mid-fight: sorcery points, the extra slot, Arcane Recovery used, and the twinned Hold Person (both targets) come back',r===snap?'':snap.slice(0,700)+'\n       '+r.slice(0,700),'save');

/* ===== 11. level-up: a sorcerer without an ancestor gets the choice; Metamagic picks at level 3 ===== */
r=await E(()=>{const c=DM.cur;return pbWith(c,c.party.members.map(m=>m.id).find(id=>pbName(c,id)==='Sora'),()=>{const ch=c.character,was=ch.dragonAncestor;delete ch.dragonAncestor;const id=pbIds(c).find(x=>pbName(c,x)==='Sora');const L=lvChoices(c,id,3,{}).map(x=>x.key+':'+x.n+':'+x.opts.length);ch.dragonAncestor=was;return L})});
ck(r.includes('anc:1:10')&&r.includes('meta:2:8'),'Level-up: a sorcerer without an ancestor chooses one (10 dragons); at level 3 two of the 8 Metamagic options',JSON.stringify(r),'levelup');
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
