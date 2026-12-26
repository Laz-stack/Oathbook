/* Spells part 3c: Mire the Mind, Auto with rules / Auto with AI, the cast list and the Spells tab */
import {f13Open} from './f13_head.mjs';
const H=[['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['human','sorcerer',{str:8,dex:14,con:13,int:10,wis:12,cha:15},'Sora'],['human','warlock',{str:10,dex:14,con:13,int:8,wis:12,cha:15},'Vex']];
const {b,p,errs,URL}=await f13Open(+(process.argv[2]||7),H);
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2400):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
await E(async()=>{ch('Vex').spellcasting.cantrips=['Eldritch Blast','Chill Touch'];await lvTo(5,(n,L,pk)=>{if(n==='Vex'&&L===5)pk.inv5=['Mire the Mind']});
  set3('Mira',['Fireball','Lightning Bolt','Counterspell','Fly','Haste','Blink','Slow','Hypnotic Pattern']);set3('Sora',['Hypnotic Pattern','Fireball']);set3('Hilda',['Mass Healing Word']);
  pbIds(DM.cur).forEach(id=>pbWith(DM.cur,id,()=>{DM.cur.state.gp=400}));
  window.only=(ids)=>{DM.cur.combat.foes.forEach(f=>{if(!ids.includes(f.id))f.status='dead'})}});

/* ===== the Spells tab and the cast list (outside and inside a fight) ===== */
let r=await E(async()=>{const c=DM.cur;const o={};pbWith(c,nm('Mira'),()=>{o.tab=visSpellsBody(c)});pbWith(c,nm('Hilda'),()=>{o.htab=visSpellsBody(c)});pbWith(c,nm('Vex'),()=>{o.vtab=visSpellsBody(c)});return o});
ck(/3rd-level spells/.test(r.tab)&&/Fireball/.test(r.tab)&&/Counterspell.*not yet in fights/.test(r.tab)&&/Revivify.*always prepared/.test(r.htab)&&/popxf13revpick/.test(r.htab)&&/Mire the Mind/.test(r.vtab)&&/Slow/.test(r.vtab),'Spells tab: a 3rd-level section with Cast buttons; Counterspell marked "not yet in fights"; Revivify always prepared (its button opens the fallen-ally chooser); Vex sees Slow and Mire the Mind',r.tab.slice(-1500),'ui');
await E(async()=>{const c=DM.cur;c.settings.difficulty='hard';await fight([{type:'bandit'},{type:'cultist'},{type:'guard'},{type:'orc'}]);foes(60);park();place('Mira',0,2);place('Hilda',0,4);place('Sora',0,6);place('Vex',0,8)});
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Mira');fresh();f3CastPop(c);await W(30);const box=document.querySelector('#ddpop');const t=box?box.innerText:'';const h=box?box.innerHTML:'';popClose({now:true});
  return {t,grp:/3rd level/.test(t),cs:(h.match(/data-s="Counterspell"[^>]*>/)||[''])[0],fly:f3Why(c,'Fly'),cw:f3Why(c,'Counterspell')}});
ck(r.grp&&/disabled/.test(r.cs)&&/height/.test(r.fly)&&/reaction/i.test(r.cw),'In a fight the cast list has a 3rd-level group; Counterspell is greyed out because it is a reaction (the app offers it when an enemy casts), and Fly because heroes have no height on the map',JSON.stringify(r).slice(0,1500),'ui');

/* ===== Mire the Mind ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Vex');fresh();foes(60);only(['e1','e2']);place('Vex',0,8);foeAt('e1',4,8);foeAt('e2',5,8);
  Q(1,1);const x=pick('Slow',{area:{pt:{x:4,y:8}}});const a={err:x.err,L:lines(x.i),slow:!!fo('e1').fx.slowed13,slot:c.state.slots.used,tab:/Mire the Mind.*used/.test(visSpellsBody(c))};
  cbEndConc(c,'test');Object.assign(cb.pc,cbFresh(c));c.state.slots.used=0;const y=pick('Slow',{area:{pt:{x:4,y:8}}});a.again=y.err;
  cbRestFeat(c,'long');Object.assign(cb.pc,cbFresh(c));Q(1,1);const z=pick('Slow',{area:{pt:{x:4,y:8}}});a.after=z.err;return a});
ck(!r.err&&r.slow&&r.slot===1&&r.L.some(t=>/Mire the Mind: Slow is used until your next long rest/.test(t))&&r.tab,'Mire the Mind: Vex casts Slow with a warlock slot (pact slots are 3rd level)',JSON.stringify(r),'warlock');
ck(/Mire the Mind: Slow is used until your next long rest/.test(r.again||'')&&!r.after,'A second Slow is refused until a long rest; after the rest it works again',JSON.stringify(r),'warlock');

/* ===== Auto with rules ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Sora');fresh();foes(60);only(['e1','e2','e3']);place('Sora',0,6);place('Mira',0,2);place('Hilda',0,4);place('Vex',0,8);foeAt('e1',8,3);foeAt('e2',9,3);foeAt('e3',8,4);
  cb.tctl='auto_rules';Q(1,1,1);const i=LL();pbAutoRules(c);const a={L:lines(i).filter(t=>/You cast|Sora casts|Hypnotic|Fireball/.test(t)),hp:cb.foes.filter(f=>f.fx.hpat13).length};cb.tctl='manual';
  await toTurn('Sora');Object.assign(cb.pc,cbFresh(c));cb.foes.forEach(f=>{if(f.fx.hpat13)f13Off(c,f,'hpat13','test')});c.state.slots3.used=0;cb.tctl='auto_rules';const j=LL();pbAutoRules(c);a.L2=lines(j).filter(t=>/cast/.test(t));cb.tctl='manual';
  /* an ally inside the area: no Fireball */
  await toTurn('Mira');Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;cb.tctl='auto_rules';foes(60);only(['e1','e2']);foeAt('e1',5,5);foeAt('e2',7,5);place('Hilda',6,5);place('Mira',0,2);place('Sora',0,6);const k0=LL();pbAutoRules(c);a.L4=lines(k0).filter(t=>/Fireball/.test(t));cb.tctl='manual';
  await toTurn('Sora');fresh();foes(60);only(['e1','e2']);foeAt('e1',5,5);foeAt('e2',7,5);place('Hilda',6,5);place('Mira',0,2);place('Sora',0,6);c.state.slots3.used=0;cb.tctl='auto_rules';const k=LL();pbAutoRules(c);a.L3=lines(k).filter(t=>/Fireball|Lightning|Hypnotic/.test(t));cb.tctl='manual';
  place('Hilda',0,4);return a});
ck(r.hp===3&&r.L.some(t=>/Hypnotic Pattern/.test(t)),'Auto with rules: Sora casts Hypnotic Pattern on three clustered enemies (no ally inside)',JSON.stringify(r),'auto');
ck(r.L2.some(t=>/Fireball/.test(t)),'While she concentrates, Auto casts Fireball on two or more enemies instead',JSON.stringify(r.L2),'auto');
ck(!r.L3.length,'Sora with an ally between the enemies: Auto does not cast Fireball or Lightning Bolt (friendly fire)',JSON.stringify(r.L3),'auto');
ck(r.L4.some(t=>/Sculpt Spells/.test(t)),'Mira (School of Evocation) does cast it there: Sculpt Spells protects the ally (the existing evoker rule)',JSON.stringify(r.L4),'auto');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Hilda');fresh();foes(60);only(['e1']);foeAt('e1',11,0);place('Hilda',0,4);place('Mira',1,4);place('Sora',2,4);place('Vex',3,4);
  pbWith(c,nm('Mira'),()=>{c.state.hp=3});pbWith(c,nm('Sora'),()=>{c.state.hp=0;c.state.cond=['unconscious']});fo('e1').hp=fo('e1').max=60;
  cb.tctl='auto_rules';Q(2,2);const i=LL();pbAutoRules(c);const a={L:lines(i).filter(t=>/Mass Healing Word/.test(t)),hp:[pbSt(c,nm('Mira')).hp,pbSt(c,nm('Sora')).hp]};cb.tctl='manual';
  await toTurn('Hilda');Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;pbWith(c,nm('Vex'),()=>{c.state.hp=0;c.state.death={s:0,f:3,stable:false,dead:true}});fxSync(c);place('Vex',1,5);
  cb.tctl='auto_rules';const j=LL();pbAutoRules(c);a.L2=lines(j).filter(t=>/Revivify/.test(t));a.vex=[pbSt(c,nm('Vex')).hp,pbDead(pbSt(c,nm('Vex')))];cb.tctl='manual';return a});
ck(r.L.length&&r.hp[0]>3&&r.hp[1]>0,'Auto with rules: Hilda casts Mass Healing Word when two allies are down or under half HP',JSON.stringify(r),'auto');
ck(r.L2.length&&r.vex[0]===1&&!r.vex[1],'Auto with rules: Hilda casts Revivify on Vex, who died next to her this round (300 gp)',JSON.stringify(r),'auto');

/* ===== Auto with AI: options ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Mira');fresh();foes(60);only(['e1','e2','e3']);foeAt('e1',1,2);foeAt('e2',8,3);foeAt('e3',9,3);place('Mira',0,2);
  const o=pbOptions(c).map(x=>x.label).filter(l=>/Fireball|Lightning|Haste|Blink|Slow|Hypnotic/.test(l));return {o,help:HELP.pbauto.h.includes('3rd-level spells (Auto with rules)')}});
ck(['Fireball','Lightning Bolt','Haste','Blink','Slow','Hypnotic Pattern'].every(n=>r.o.some(l=>l.includes('Cast '+n))),'Auto with AI is offered Fireball, Lightning Bolt, Haste, Blink, Slow and Hypnotic Pattern (with friendly-fire warnings)',JSON.stringify(r.o),'auto');
ck(r.help,'The "?" popup describes the 3rd-level Auto rules',String(r.help),'auto');
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
