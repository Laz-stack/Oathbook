/* Spells part 3b: Haste, Blink, healing and support at 3rd level; Life and Land spells; Mire the Mind; Auto */
import {f13Open} from './f13_head.mjs';
const H=[['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['human','sorcerer',{str:8,dex:14,con:13,int:10,wis:12,cha:15},'Sora'],['human','druid',{str:10,dex:14,con:13,int:12,wis:15,cha:8},'Wren'],['human','warlock',{str:10,dex:14,con:13,int:8,wis:12,cha:15},'Vex']];
const {b,p,errs,URL}=await f13Open(+(process.argv[2]||7),H);
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2400):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
/* ===== levels: Life domain, Land circle, Mire the Mind ===== */
let r=await E(async()=>{const o={};ch('Vex').spellcasting.cantrips=['Eldritch Blast','Chill Touch'];
  await lvTo(5,(n,L,pk,id)=>{if(n==='Wren'&&L===2)pk.land=['grassland'];if(n==='Vex'&&L===5){const x=lvChoices(DM.cur,id,5,pk).find(q=>q.key==='inv5');o.inv5=x?x.opts.filter(q=>!q.dis).map(q=>q.v):[];pk.inv5=['Mire the Mind']}
    if(n==='Hilda'&&L===5){const x=lvChoices(DM.cur,id,5,pk).find(q=>q.key==='prep');o.hprep=x?x.opts.map(q=>q.v):[];o.hn=x&&x.n;o.hhelp=x&&x.help}});
  const t3=n=>(ch(n).spellcasting.thirdLevelSpells||[]).map(s=>s.name+(s.always?'*':'')+(s.inv?'('+s.inv+')':''));o.H=t3('Hilda');o.W=t3('Wren');o.V=t3('Vex');o.S=t3('Sora');
  o.hf=ch('Hilda').features.filter(f=>/Life Domain spells \(5th/.test(f.name)).map(f=>f.status);o.wf=ch('Wren').features.filter(f=>/Circle Spells \(5th/.test(f.name)).map(f=>f.status+':'+f.text);
  o.vf=ch('Vex').features.filter(f=>/Mire/.test(f.name)).map(f=>f.status);o.prepN=W9('Hilda',c=>lvPrepN(c.character,5));o.wis=ch('Hilda').abilityScores.wis.modifier;
  o.prepd=ch('Hilda').spellcasting.firstLevelSpells.concat(ch('Hilda').spellcasting.secondLevelSpells,ch('Hilda').spellcasting.thirdLevelSpells).filter(s=>s.prepared!==false&&!s.always&&!s.extra).length;
  o.sheet=dmSheetText(ch('Hilda'));return o});
ck(r.H.includes('Beacon of Hope*')&&r.H.includes('Revivify*')&&r.hf[0]==='auto'&&!r.hprep.includes('Beacon of Hope')&&!r.hprep.includes('Revivify')&&/Beacon of Hope, Revivify/.test(r.hhelp)&&r.prepd===r.prepN,'Cleric 5 (Life): Beacon of Hope and Revivify always prepared and not counted ('+r.prepd+' prepared = Wisdom + 5); feature now automatic',JSON.stringify(r),'life');
ck(r.W.includes('Daylight*')&&r.W.includes('Haste*')&&r.wf[0].startsWith('auto'),'Druid 5 (grassland): Daylight and Haste always prepared (Daylight is "not yet" in fights)',JSON.stringify(r.W)+' '+JSON.stringify(r.wf),'land');
ck(r.inv5.includes('Mire the Mind')&&r.V.includes('Slow(Mire the Mind)')&&r.vf[0]==='auto','Warlock 5: Mire the Mind can be picked now; it adds Slow',JSON.stringify([r.inv5,r.V,r.vf]),'warlock');
ck(/3rd-level spells .*Beacon of Hope/.test(r.sheet),'The Dungeon Master’s sheet lists the 3rd-level spells',r.sheet.slice(0,400),'dm');
/* older sheet (made before this version): fixed when opened */
r=await E(()=>{const c=DM.cur,ch2=ch('Hilda'),sp=ch2.spellcasting;sp.thirdLevelSpells=[];delete ch2.f13v;ch2.features.find(f=>/Life Domain spells \(5th/.test(f.name)).status='next';
  const v=ch('Vex');v.features.push({source:'Class',name:'Eldritch Invocation: Sign of Ill Omen',text:'',lvl:5,status:'auto'});delete v.f13v;render(false);
  return {H:sp.thirdLevelSpells.map(s=>s.name+(s.always?'*':'')),st:ch2.features.find(f=>/Life Domain spells \(5th/.test(f.name)).status,V:ch('Vex').spellcasting.thirdLevelSpells.map(s=>s.name+(s.inv?'('+s.inv+')':''))}});
ck(r.H.join()==='Beacon of Hope*,Revivify*'&&r.st==='auto'&&r.V.includes('Bestow Curse(Sign of Ill Omen)'),'An older level 5 sheet gets its always-prepared spells when opened; Sign of Ill Omen adds Bestow Curse',JSON.stringify(r),'life');

await E(async()=>{set3('Sora',['Haste','Blink','Hypnotic Pattern','Fireball']);set3('Hilda',['Mass Healing Word','Protection from Energy','Remove Curse','Dispel Magic']);
  pbIds(DM.cur).forEach(id=>pbWith(DM.cur,id,()=>{DM.cur.state.gp=400}));
  const c=DM.cur;c.settings.difficulty='hard';await fight([{type:'bandit'},{type:'cultist'},{type:'guard'},{type:'orc'}]);foes(60);park();place('Hilda',0,2);place('Sora',0,4);place('Wren',0,6);place('Vex',0,8);
  window.only=(ids)=>{DM.cur.combat.foes.forEach(f=>{if(!ids.includes(f.id))f.status='dead'})}});

/* ===== Haste ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Sora');fresh();foes(60);only(['e1']);place('Sora',0,4);place('Wren',2,4);foeAt('e1',3,4);
  const before=W9('Wren',c=>[cbAC(c),cbSpeed(c)]);const far=(place('Wren',8,4),f3Pick(c,'Haste'),DM.cui.aids=[nm('Wren')],cbUi('cbgo',{}),DM.cuiErr);place('Wren',2,4);
  const x=pick('Haste',{aids:[nm('Wren')]});const after=W9('Wren',c=>[cbAC(c),cbSpeed(c),dmRollMath(c,{kind:'save',ab:'dex'}).mode,dmRollMath(c,{kind:'save',ab:'wis'}).mode]);
  return {far,err:x.err,L:lines(x.i),before,after,conc:cb.conc&&cb.conc.spell}});
ck(/30 ft/.test(r.far||'')&&!r.err&&r.after[0]===r.before[0]+2&&r.after[1]===r.before[1]*2&&r.after[2]==='adv'&&r.after[3]==='normal'&&r.conc==='Haste','Haste on Wren (30 ft range; 40 ft away is refused): AC +2, speed doubled, advantage on Dexterity saves only; concentration',JSON.stringify(r),'haste');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Wren');Object.assign(cb.pc,cbFresh(c));const L0=f2List(c).filter(x=>/^h13/.test(x.k)).map(x=>x.name);const w=c.character.attacks.find(a=>a.name!=='Unarmed Strike')||c.character.attacks[0];
  const i=LL();Q(15,3);const e=cbAttack(c,w.name,'e1','normal','haste13');const a={L0,e,L:lines(i),act:cb.pc.act,h:cb.pc.h13};a.e2=f2Use(c,'h13dash');const m0=cbMoveLeft(c);Q(15,3);a.e3=cbAttack(c,w.name,'e1','normal','action');a.act2=cb.pc.act;
  Object.assign(cb.pc,cbFresh(c));a.h2=cb.pc.h13;const m1=cbMoveLeft(c);a.e4=f2Use(c,'h13dash');a.m=[m1,cbMoveLeft(c),cbSpeed(c)];return a});
ck(r.L0.length===3&&!r.e&&!r.act&&r.h&&r.L.some(t=>/Haste action: .*d20 \[15\]/.test(t)),'Wren’s Haste action: one weapon attack, rolled by the app; the normal action is still free',JSON.stringify(r),'haste');
ck(/already used the Haste action/.test(r.e2)&&!r.e3&&r.act2,'Only one Haste action per turn (Dash after the attack is refused); the normal action still works',JSON.stringify(r),'haste');
ck(!r.h2&&!r.e4&&r.m[1]===r.m[0]+r.m[2],'Next turn: Haste Dash adds the full (doubled) speed again',JSON.stringify(r.m),'haste');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Sora');const i=LL();const t=cbEndConc(c,'test: concentration broken');const a={L:lines(i),fx:JSON.stringify(f3HFx(c,nm('Wren')))};
  const j=LL();await toTurn('Wren');a.L2=lines(j);a.pc=[cb.pc.act,cb.pc.bonus,cbMoveLeft(c)];a.atk=cbAttack(c,c.character.attacks[0].name,'e1','normal','action');a.ac=cbSpeed(c);
  cbUi('cb',{v:'end'});await idle();await toTurn('Wren');a.pc2=[cb.pc.act,cbMoveLeft(c)>0];return a});
ck(r.L.some(t=>/Haste ends for Wren: a wave of lethargy/.test(t))&&/leth13/.test(r.fx),'Haste ends (Sora’s concentration breaks): a wave of lethargy hits Wren',r.L.join(' | ')+' '+r.fx,'haste');
ck(r.L2.some(t=>/Haste has worn off: Wren cannot move or act this turn/.test(t))&&r.pc[0]&&r.pc[1]&&r.pc[2]===0&&r.atk,'Wren’s next turn: no action, no bonus action, no movement',JSON.stringify(r),'haste');
ck(!r.pc2[0]&&r.pc2[1],'The turn after that, Wren acts normally again',JSON.stringify(r.pc2),'haste');

/* ===== Blink ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Sora');fresh();foes(60);only(['e1','e2']);place('Sora',0,4);place('Hilda',0,2);foeAt('e1',1,4);foeAt('e2',1,3);
  const x=pick('Blink',{});const a={err:x.err,conc:!!cb.conc,L:lines(x.i)};const i=LL();Q(15);cbUi('cb',{v:'end'});await idle();a.L2=lines(i);a.eth=!!pbCS(c,nm('Sora')).combat||JSON.stringify(cb.hs[nm('Sora')].fx);
  const j=LL();foeGo('e1',nm('Sora'));await idle();a.L3=lines(j);a.sora=pbSt(c,nm('Sora')).hp;a.max=pbSt(c,nm('Sora')).hpMax;
  a.pick=pbPickTarget(c,fo('e2'),{});a.soraId=nm('Sora');const others=['Hilda','Wren','Vex'].map(n=>[n,pbSt(c,nm(n)).hp]);['Hilda','Wren','Vex'].forEach(n=>pbWith(c,nm(n),()=>{c.state.death={s:0,f:3,stable:false,dead:true}}));
  const k=LL();foeGo('e1',nm('Sora'));await idle();a.alone=lines(k);others.forEach(([n,h])=>pbWith(c,nm(n),()=>{c.state.death={s:0,f:0,stable:false,dead:false};c.state.hp=h}));return a});
ck(!r.err&&!r.conc&&r.L2.some(t=>/Blink: d20 \[15\] → Sora vanishes into the Ethereal Plane/.test(t)),'Blink (not concentration): at the end of Sora’s turn the app rolls d20 [15]: she vanishes',JSON.stringify(r),'blink');
ck(r.sora===r.max&&r.pick!==r.soraId&&r.alone.some(t=>/cannot find Sora: they are on the Ethereal Plane \(Blink\)/.test(t)),'While she is ethereal, enemies attack someone else; with nobody else to attack, the Bandit cannot find her',r.L3.join(' | ')+' pick '+r.pick+' || '+r.alone.join(' | '),'blink');
r=await E(async()=>{const c=DM.cur,cb=c.combat;const i=LL();await toTurn('Sora');const a={L:lines(i,/Blink/),fx:JSON.stringify(cb.fx)};const j=LL();Q(10);cbUi('cb',{v:'end'});await idle();a.L2=lines(j,/Blink/);
  await toTurn('Sora');const k=LL();cb.fx.blink13.left=1;Q(12);cbUi('cb',{v:'end'});await idle();a.L3=lines(k,/Blink/);a.end=W9('Sora',c=>!c.combat.fx.blink13);return a});
ck(r.L.some(t=>/returns? from the Ethereal Plane/.test(t))&&r.L2.some(t=>/d20 \[10\] → no blink/.test(t))&&r.L3.some(t=>/Blink ends \(1 minute/.test(t))&&r.end,'She returns at the start of her turn; on a 10 she stays; after 1 minute (10 rounds) Blink ends',JSON.stringify(r),'blink');

/* ===== Mass Healing Word, Beacon of Hope ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Hilda');fresh();foes(60);only(['e1']);place('Hilda',0,2);place('Sora',2,2);place('Wren',3,3);place('Vex',11,9);foeAt('e1',9,0);
  pbWith(c,nm('Wren'),()=>{c.state.hp=0;c.state.cond=['unconscious']});pbWith(c,nm('Sora'),()=>{c.state.hp=5});const mod=cbSpellStats(c,{}).mod;
  Q(2,3);const x=pick('Mass Healing Word',{aids:[nm('Sora'),nm('Wren')]});const a={mod,err:x.err,L:lines(x.i),hp:[pbSt(c,nm('Sora')).hp,pbSt(c,nm('Wren')).hp],w:pbSt(c,nm('Wren')).cond.slice(),bonus:cb.pc.bonus,act:cb.pc.act};
  return a});
ck(!r.err&&r.bonus&&!r.act&&r.hp[0]===5+2+r.mod+5&&r.hp[1]===3+r.mod+5&&!r.w.includes('unconscious')&&r.L.some(t=>/Mass Healing Word \(3rd-level.*bonus action.*Sora: 1d4 \[2\].*Disciple of Life.*Wren: 1d4 \[3\].*back on their feet/.test(t)),'Mass Healing Word (bonus action): each ally rolls 1d4 + '+r.mod+' separately, + 5 Disciple of Life; Wren gets up from 0 HP',JSON.stringify(r),'mhw');
r=await E(async()=>{const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;const x=pick('Beacon of Hope',{aids:[nm('Hilda'),nm('Sora'),nm('Wren')]});const a={err:x.err,L:lines(x.i),conc:cb.conc&&cb.conc.spell};
  a.m=W9('Wren',c=>[dmRollMath(c,{kind:'save',ab:'wis'}).mode,dmRollMath(c,{kind:'death'}).mode,dmRollMath(c,{kind:'save',ab:'dex'}).mode]);
  Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;pbWith(c,nm('Sora'),()=>{c.state.hp=1});pbWith(c,nm('Wren'),()=>{c.state.hp=1});const mod=cbSpellStats(c,{}).mod;const i=LL();Q(1,1);const e=pick('Mass Healing Word',{aids:[nm('Sora'),nm('Wren')]});a.L2=lines(e.i);a.err2=e.err;a.hp=[pbSt(c,nm('Sora')).hp,pbSt(c,nm('Wren')).hp];a.mod=mod;
  pbWith(c,nm('Wren'),()=>{c.state.hp=0;c.state.death={s:0,f:0,stable:false,dead:false}});const j=LL();Q(4,15);a.ds=W9('Wren',c=>pbDeathSave(c));a.L3=lines(j);pbWith(c,nm('Wren'),()=>{c.state.hp=10});return a});
ck(!r.err&&r.conc==='Beacon of Hope'&&r.m.join()==='adv,adv,normal','Beacon of Hope: advantage on Wisdom saves and death saves (not Dexterity); concentration',JSON.stringify(r),'beacon');
ck(!r.err2&&r.hp[0]===1+4+r.mod+5&&r.L2.some(t=>/at its maximum \(Beacon of Hope\) 4/.test(t)),'With Beacon of Hope, healing gives the most possible: 1d4 counts as 4 (the forced 1s are not used)',r.L2.join(' | '),'beacon');
ck(r.L3.some(t=>/death saving throw .*d20 \[4, 15\]/.test(t)),'A death save under Beacon of Hope is rolled with advantage [4, 15]',r.L3.join(' | '),'beacon');

/* ===== Protection from Energy, Remove Curse on an ally ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();Object.assign(cb.pc,cbFresh(c));place('Sora',1,2);const x=pick('Protection from Energy',{aids:[nm('Sora')],opt:'fire'});const a={err:x.err,L:lines(x.i),conc:cb.conc&&cb.conc.spell};
  a.f=W9('Sora',c=>{const h=c.state.hp;const t=cbPcDamage(c,10,'fire',false);return [h-c.state.hp,t]});a.k=W9('Sora',c=>{const h=c.state.hp;cbPcDamage(c,10,'cold',false);return h-c.state.hp});
  Object.assign(cb.pc,cbFresh(c));const y=pick('Remove Curse',{opt:'ally',aids:[nm('Sora')]});a.rc=y.err;a.L2=lines(y.i);return a});
ck(!r.err&&r.conc==='Protection from Energy'&&r.f[0]===5&&/Protection from Energy: fire halved, 10 → 5/.test(r.f[1])&&r.k===10,'Protection from Energy (fire) on Sora: 10 fire becomes 5; 10 cold stays 10; concentration',JSON.stringify(r),'pfe');
ck(!r.rc&&r.L2.some(t=>/Remove Curse .*on Sora: there is no curse/.test(t)),'Remove Curse on an ally: the app says there is no curse (enemies do not curse heroes yet)',r.L2.join(' | '),'remove');

/* ===== Revivify ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();Object.assign(cb.pc,cbFresh(c));place('Wren',1,2);place('Hilda',0,2);
  pbWith(c,nm('Wren'),()=>{c.state.hp=0;c.state.cond=['unconscious']});const down=(f3Pick(c,'Revivify'),DM.cui.aids=[nm('Wren')],cbUi('cbgo',{}),DM.cuiErr);
  pbWith(c,nm('Wren'),()=>{c.state.death={s:0,f:3,stable:false,dead:true}});fxSync(c);const dr=pbSt(c,nm('Wren')).diedR;
  c.state.gp=200;const poor=(f3Pick(c,'Revivify'),DM.cui.aids=[nm('Wren')],cbUi('cbgo',{}),DM.cuiErr);c.state.gp=400;
  const html=(f3Pick(c,'Revivify'),f3PanelHTML(c));const x=pick('Revivify',{aids:[nm('Wren')]});
  const a={down,dr,round:cb.round,poor,html:/Fallen:.*Wren/.test(html),err:x.err,L:lines(x.i),w:JSON.stringify([pbSt(c,nm('Wren')).hp,pbSt(c,nm('Wren')).death,pbSt(c,nm('Wren')).cond]),gp:c.state.gp,s3:c.state.slots3.used};
  /* died 11 rounds ago */
  Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;pbWith(c,nm('Wren'),()=>{c.state.hp=0;c.state.death={s:0,f:3,stable:false,dead:true};c.state.diedR=cb.round-11});a.old=(f3Pick(c,'Revivify'),DM.cui.aids=[nm('Wren')],cbUi('cbgo',{}),DM.cuiErr);
  pbWith(c,nm('Wren'),()=>{c.state.diedR=cb.round-3});dmSave();return a});
ck(/not dead \(only down: healing works\)/.test(r.down||''),'Revivify on a hero who is only down (0 HP, not dead) is refused: healing works for that',r.down,'revivify');
ck(r.dr===r.round&&/300 gp/.test(r.poor||'')&&r.html,'When a hero dies the app notes the round; with only 200 gp Revivify is refused (300 gp in place of diamonds); the card lists fallen allies',JSON.stringify(r),'revivify');
ck(!r.err&&/^\[1,\{"s":0,"f":0,"stable":false,"dead":false\},\[\]\]$/.test(r.w)&&r.gp===100&&r.s3===1&&r.L.some(t=>/Revivify .*on Wren: they come back to life with 1 HP.*300 gp/.test(t)),'Revivify on Wren (died this round): back to life with 1 HP, death saves cleared; 300 gp taken; a 3rd-level slot',JSON.stringify(r),'revivify');
ck(/more than 1 minute \(10 rounds\)/.test(r.old||''),'Died 11 rounds ago: refused (more than 1 minute)',r.old,'revivify');

/* ===== close and reopen mid-fight ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;W9('Sora',c=>{c.combat.conc={spell:'Haste'};c.combat.fx.blink13={left:6};c.combat.fx.ethereal13=true});f3Link(c,nm('Wren'),'haste13',true);
  pbWith(c,nm('Wren'),()=>{c.combat.fx.haste13=nm('Sora');c.combat.fx.pfe13={by:nm('Hilda'),t:'cold'};c.combat.fx.beacon13=nm('Hilda')});dmSave();
  const snap=JSON.stringify({l:cb.links,h:pbIds(c).map(id=>[f3HFx(c,id),pbSt(c,id).diedR,pbSt(c,id).death])});return snap});
const snap=r;
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(200);
r=await E(()=>{const c=DM.cur,cb=c.combat;return {s:JSON.stringify({l:cb.links,h:pbIds(c).map(id=>[f3HFx(c,id),pbSt(c,id).diedR,pbSt(c,id).death])}),dm:f13DMText(c)}});
ck(r.s===snap&&/Wren is hasted/.test(r.dm)&&/resists cold/.test(r.dm)&&/Sora is blinking \(on the Ethereal Plane now\)/.test(r.dm)&&/Beacon of Hope/.test(r.dm),'Close and reopen mid-fight: Haste (and its link), Blink, Protection from Energy, Beacon of Hope and death times come back; the Dungeon Master is told',r.s===snap?r.dm:snap.slice(0,700)+'\n       '+r.s.slice(0,700),'save');
await E(async()=>{window.idle=async()=>{for(let i=0;i<600&&(DM.busy||(DM.cur&&DM.cur.combat&&DM.cur.combat.aiWait));i++)await W(10);await W(5)};window.nm=n=>pbIds(DM.cur).find(id=>pbName(DM.cur,id)===n);window.ch=n=>pbCS(DM.cur,nm(n)).character;window.W9=(n,fn)=>pbWith(DM.cur,nm(n),()=>fn(DM.cur));window.LL=()=>{window.CAPL=window.CAPL||[];return window.CAPL.length};window.lines=(i,re)=>(window.CAPL||[]).slice(i).filter(t=>!re||re.test(t));window.Q=(...v)=>{F2.q=v};window.fo=id=>cbFoe(DM.cur,id);
  {const _dl=dmLog;dmLog=function(r,t){if(window.CAPL)window.CAPL.push(String(t));return _dl.apply(this,arguments)}}});

/* ===== Revivify after the fight ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;pbWith(c,nm('Wren'),()=>{c.state.hp=0;c.state.death={s:0,f:3,stable:false,dead:true};c.state.diedR=cb.round-2});
  pbWith(c,nm('Hilda'),()=>{c.state.slots3.used=0;c.state.gp=400});cbFinish(c,'won');await idle();popClose({now:true});const a={fresh:pbSt(c,nm('Wren')).diedFresh,left:pbSt(c,nm('Wren')).diedLeft,dead:pbDead(pbSt(c,nm('Wren')))};
  const by=nm('Hilda');const i=LL();a.e=f13ReviveOut(c,by,nm('Wren'));a.L=lines(i);a.w=[pbSt(c,nm('Wren')).hp,pbDead(pbSt(c,nm('Wren')))];a.gp=pbSt(c,by).gp;
  pbWith(c,nm('Wren'),()=>{c.state.hp=0;c.state.death={s:0,f:3,stable:false,dead:true};c.state.diedFresh=true;c.state.diedLeft=2});DM.ai='off';try{DM.draft='We look around.';dmSend()}catch(e){}a.after=f13ReviveOut(c,by,nm('Wren'));
  pbWith(c,nm('Wren'),()=>{c.state.hp=10;c.state.death={s:0,f:0,stable:false,dead:false}});dmSave();return a});
ck(r.fresh&&r.left===2&&r.dead&&!r.e&&r.w[0]===1&&!r.w[1]&&r.gp===100&&r.L.some(t=>/casts Revivify .*Wren: they come back to life with 1 HP/.test(t)),'Right after the fight (Wren died 2 rounds before the end): Revivify from the Spells tab brings Wren back with 1 HP; 300 gp taken',JSON.stringify(r),'revivify');
ck(/more than 1 minute/.test(r.after||''),'Once the story moves on (a new message to the Dungeon Master), Revivify is refused: more than a minute has passed',r.after,'revivify');
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
