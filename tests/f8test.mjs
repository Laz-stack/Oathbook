/* Leveling part 3b: Warlock features (Pact Magic, Dark One's Blessing, invocations, Pact Boons) and Disciple of Life */
import {f2Open} from './f2_head.mjs';
const H=[['human','warlock',{str:10,dex:14,con:13,int:8,wis:12,cha:15},'Vex'],['human','warlock',{str:8,dex:14,con:13,int:10,wis:12,cha:15},'Nyx'],['human','warlock',{str:8,dex:14,con:13,int:12,wis:10,cha:15},'Zed'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda']];
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:H});
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2200):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);

/* level 1: Pact Magic and Dark One's Blessing before leveling */
let r=await E(()=>{const c=DM.cur;return pbWith(c,nm('Vex'),()=>({s:c.state.slots,f:c.character.features.map(f=>f.name)}))});
ck(r.s&&r.s.max===1&&r.s.pact&&r.f.includes('Dark One\'s Blessing')&&r.f.some(x=>/Fiend/.test(x)),'Level 1 warlock: Fiend patron, Dark One\'s Blessing, one pact slot',JSON.stringify(r),'pact');
await E(async()=>{['Vex','Nyx','Zed'].forEach(n=>{ch(n).spellcasting.cantrips=['Eldritch Blast','Chill Touch']});
  const PK={Vex:['blade',['Agonizing Blast','Repelling Blast']],Nyx:['tome',['Armor of Shadows','Fiendish Vigor']],Zed:['chain',['Devil\'s Sight','Thief of Five Fates']]};
  await lv3((n,L,pk)=>{const x=PK[n];if(!x)return;if(L===2)pk.inv=x[1].slice();if(L===3)pk.pact=[x[0]]});
  window.LL=()=>{window.CAPL=window.CAPL||[];return window.CAPL.length};window.lines=(i,re)=>(window.CAPL||[]).slice(i).filter(t=>!re||re.test(t));
  window.fresh=()=>{const c=DM.cur,cb=c.combat;pbIds(c).forEach(id=>pbWith(c,id,()=>{const s=c.state;s.hp=s.hpMax;s.cond=[];s.temp=0;s.death={s:0,f:0,stable:false,dead:false};if(s.slots)s.slots.used=0;if(s.slots2)s.slots2.used=0;if(c.combat&&c.combat.conc)cbEndConc(c,'test')}));
    if(cb){Object.assign(cb.pc,cbFresh(c));cb.react=false;cb.map.zones=[];cb.map.g='.'.repeat(cb.map.w*cb.map.h)}};
  window.foes=(hp)=>{const cb=DM.cur.combat;cb.foes.forEach(f=>{f.status='active';f.hp=f.max=hp||60;f.cond=[];f.fx={};f.efx={};f.alt=0;f.dodge=false})};
  window.park=()=>{const cb=DM.cur.combat,M=cb.map;cb.foes.forEach((f,k)=>foeAt(f.id,M.w-1-(k%2),k%M.h))};
  window.pick=(raw,o)=>{const c=DM.cur;f3Pick(c,raw);Object.assign(DM.cui,o||{});const i=LL();cbUi('cbgo',{});return {i,err:DM.cuiErr}};
  window.fo=id=>cbFoe(DM.cur,id);dmSave()});

/* ===== 1. level-up results: invocations and pact boons ===== */
r=await E(()=>{const c=DM.cur,o={};['Vex','Nyx','Zed'].forEach(n=>{const x=ch(n);o[n]={pact:x.pact,f:x.features.filter(f=>/Invocation|Pact of/.test(f.name)).map(f=>f.name+':'+f.status),c:x.spellcasting.cantrips.slice(),l1:x.spellcasting.firstLevelSpells.map(s=>s.name),s:pbSt(c,nm(n)).slots}});
  const opts=lvChoices(c,nm('Vex'),2,{}).find(x=>x.key==='inv'),p3=lvChoices(c,nm('Vex'),3,{pact:['tome']});
  o.inv=opts.opts.map(x=>x.v+(x.dis?'(locked)':''));o.p3=p3.map(x=>x.key+':'+x.n+':'+x.opts.length);o.st=Object.keys(LV_INV).map(k=>k+'='+LV_INV[k][1]);return o});
ck(r.Vex.s.max===2&&r.Vex.s.lvl===2&&r.Nyx.s.lvl===2,'Pact Magic at level 3: two slots, both 2nd level',JSON.stringify(r.Vex.s),'pact');
ck(r.Vex.pact==='blade'&&r.Nyx.pact==='tome'&&r.Zed.pact==='chain'&&r.Vex.f.includes('Eldritch Invocation: Agonizing Blast:auto')&&r.Zed.f.includes('Eldritch Invocation: Devil\'s Sight:auto')&&r.Zed.f.includes('Pact of the Chain:listed'),'Level-up: two invocations at level 2 and a pact boon at level 3 are stored with the right status',JSON.stringify([r.Vex,r.Zed]),'levelup');
ck(r.inv.length>=15&&r.inv.includes('Book of Ancient Secrets(locked)')&&r.inv.includes('Voice of the Chain Master(locked)')&&!r.inv.includes('Agonizing Blast(locked)')&&r.p3.includes('pact:1:3')&&r.p3.some(x=>/^tome:3:/.test(x)),'Level-up screen offers the invocations (pact ones locked) and the 3 pact boons; Tome asks for 3 cantrips',JSON.stringify([r.inv,r.p3]),'levelup');
ck(r.Nyx.c.length>=5,'Pact of the Tome: three extra cantrips from any class list ('+r.Nyx.c.slice(2).join(', ')+')',JSON.stringify(r.Nyx.c),'tome');
ck(r.Zed.l1.includes('Find Familiar')&&r.Zed.l1.includes('Bane'),'Pact of the Chain adds Find Familiar (Narrative familiar); Thief of Five Fates adds Bane',JSON.stringify(r.Zed.l1),'chain');

/* ===== 2. Pact Magic: slots back on a short rest, cast at the slot level ===== */
r=await E(()=>{const c=DM.cur,o={};pbWith(c,nm('Nyx'),()=>{const st=c.state;st.slots.used=0;o.lv=f3Levels(c,dmSpellInfo('Charm Person'));st.slots.used=2});
  pbWith(c,nm('Vex'),()=>{c.state.slots.used=1});pbWith(c,nm('Hilda'),()=>{c.state.slots.used=1});
  const i=LL();const x=dmApply(c,[{op:'short_rest'}]);o.L=lines(i);o.after=['Vex','Nyx','Zed','Hilda'].map(n=>pbSt(c,nm(n)).slots.used);return o});
ck(r.after[0]===0&&r.after[1]===0&&r.after[3]===1&&JSON.stringify(r.lv)==='[2]','Short rest: both warlocks get their pact slots back, the cleric does not; pact spells are always cast at 2nd level',JSON.stringify(r),'pact');

/* ===== 3. in a fight ===== */
await E(async()=>{await fight([{type:'orc'},{type:'goblin'},{type:'bandit'},{type:'kobold'}]);foes(60);park();place('Vex',0,4);place('Nyx',0,2);place('Zed',0,6);place('Hilda',1,6)});
/* Agonizing Blast + Dark One's Blessing */
r=await E(async()=>{const c=DM.cur;await toTurn('Vex');fresh();foes(60);park();place('Vex',0,4);const f=c.combat.foes[0];foeAt(f.id,4,4);f.hp=5;
  Q(15,6);const x=pick('Eldritch Blast',{targets:[f.id],rb:false});const L=lines(x.i);return {err:x.err,L,temp:c.state.temp,cha:cbMod(c,'cha'),lv:c.character.level,dead:f.status}});
ck(!r.err&&r.L.some(t=>/1d10 \[6\] \+ \d+ Agonizing Blast = /.test(t)&&t.includes('= '+(6+r.cha)+' force'))&&r.dead==='dead','Agonizing Blast: Eldritch Blast damage 6 + Charisma '+r.cha+' = '+(6+r.cha)+' (battle log breakdown)',r.L.join(' | '),'agon');
ck(r.temp===r.cha+r.lv&&r.L.some(t=>/Dark One's Blessing: you gain \d+ temporary HP \(Charisma \+\d \+ warlock level 3\)/.test(t)),'Dark One\'s Blessing: dropping a foe gives Charisma + warlock level = '+r.temp+' temporary HP',r.L.join(' | '),'dob');
r=await E(async()=>{const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));c.state.temp=50;const f=cb.foes[1];foeAt(f.id,3,4);f.hp=2;Q(15,6);const x=pick('Eldritch Blast',{targets:[f.id],rb:false});return {L:lines(x.i),temp:c.state.temp}});
ck(r.temp===50&&r.L.some(t=>/they do not add up/.test(t)),'Dark One\'s Blessing does not stack with higher temporary HP (stays 50)',r.L.join(' | '),'dob');
/* Repelling Blast */
r=await E(async()=>{const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));foes(60);park();const f=cb.foes[0];foeAt(f.id,3,4);Q(15,3);const x=pick('Eldritch Blast',{targets:[f.id]});const a={L:lines(x.i),x:f.x};
  Object.assign(cb.pc,cbFresh(c));foeAt(f.id,3,4);Q(15,3);const y=pick('Eldritch Blast',{targets:[f.id],rb:false});a.x2=f.x;a.L2=lines(y.i);
  Object.assign(cb.pc,cbFresh(c));foeAt(f.id,3,4);Q(2,3);const z=pick('Eldritch Blast',{targets:[f.id]});a.x3=f.x;
  f3Pick(c,'Eldritch Blast');a.card=/Repelling Blast: push 10 ft/.test(f3PanelHTML(c));cbUi('cbx',{});return a});
ck(r.x===5&&r.L.some(t=>/Repelling Blast: .* pushed 10 ft straight away/.test(t))&&r.x2===3&&!r.L2.some(t=>/Repelling/.test(t))&&r.x3===3&&r.card,'Repelling Blast: a hit pushes 10 ft (switch on the cast card; off = no push; a miss = no push)',JSON.stringify(r).slice(0,900),'repel');
/* Eldritch Spear */
r=await E(()=>{const c=DM.cur;const a=pbWith(c,nm('Vex'),()=>{c.character.features.push({source:'Class',name:'Eldritch Invocation: Eldritch Spear',text:LV_INV['Eldritch Spear'][0],status:'auto'});return [cbSpellRange(dmSpellInfo('Eldritch Blast')),f3S('Eldritch Blast').rg]});
  const b=pbWith(c,nm('Nyx'),()=>[cbSpellRange(dmSpellInfo('Eldritch Blast')),f3S('Eldritch Blast').rg]);return {a,b}});
ck(r.a[0]===300&&r.a[1]===300&&r.b[0]===120,'Eldritch Spear: Eldritch Blast reaches 300 ft (others stay at 120 ft)',JSON.stringify(r),'spear');
r=await E(async()=>{const c=DM.cur,cb=c.combat;if(cb.mount!==nm('Vex'))await toTurn('Vex');Object.assign(cb.pc,cbFresh(c));const M=cb.map,f=cb.foes[0];foeAt(f.id,M.w-1,4);place('Vex',0,4);const d=mapD(c,'pc',f.id);Q(15,3);const x=pick('Eldritch Blast',{targets:[f.id]});return {d,err:x.err,L:lines(x.i)}});
ck(!r.err&&(r.d<=120||r.L.some(t=>/Eldritch Blast/.test(t))),'Eldritch Spear in a fight: a blast at '+r.d+' ft is allowed',JSON.stringify(r).slice(0,600),'spear');
/* Pact of the Blade */
r=await E(async()=>{const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));foes(60);park();place('Vex',0,4);const f=cb.foes[0];foeAt(f.id,1,4);const o={};
  const ch0=c.character,F=ch0.abilityScores;o.dex=F.dex.modifier;o.str=F.str.modifier;o.pb=ch0.proficiencyBonus;
  o.list=f2List(c).filter(x=>/Pact/.test(x.name)).map(x=>x.name+':'+x.why);const i=LL();o.e1=f2Use(c,'blade',{v:'Rapier'});o.act=cb.pc.act;o.atk=JSON.stringify(f8PactAtk(c));o.e2=f2Use(c,'blade',{v:'Longsword'});
  Object.assign(cb.pc,cbFresh(c));Q(14,5);o.ea=cbAttack(c,'Rapier (pact)',f.id,'normal','action');o.L=lines(i);o.w=JSON.stringify(cbWeapon(c,'Rapier (pact)'));
  Object.assign(cb.pc,cbFresh(c));o.e3=f2Use(c,'blade',{v:'Longsword'});o.atk2=JSON.stringify(f8PactAtk(c));o.n=c.character.attacks.filter(a=>a.pact).length;return o});
ck(!r.e1&&r.act&&r.atk.includes('"attackBonus":'+(r.dex+r.pb))&&/1d8\+2 piercing/.test(r.atk)&&/Action already used/.test(r.e2)&&r.L.some(t=>/pact weapon appears/.test(t)),'Pact of the Blade: summoning takes the action; Rapier (pact) = Dex +'+r.dex+' + proficiency '+r.pb+' = +'+(r.dex+r.pb)+', 1d8+2 piercing',JSON.stringify(r).slice(0,900),'blade');
ck(!r.ea&&r.L.some(t=>/with Rapier \(pact\): d20 \[14\] \+4 = 18/.test(t))&&/"finesse":true/.test(r.w)&&/"magic":true/.test(r.w),'Pact weapon attack: proficient (+4 = Dex 2 + proficiency 2), finesse, magical; battle log shows the roll',r.L.join(' | ').slice(0,700),'blade');
ck(!r.e3&&/Longsword \(pact\)/.test(r.atk2)&&/"attackBonus":2/.test(r.atk2)&&r.n===1,'Summoning again replaces it: Longsword (pact) uses Strength ('+(r.str>=0?'+':'')+r.str+' + 2)',r.atk2,'blade');
/* Armor of Shadows and Fiendish Vigor (Nyx) */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Nyx');const o={};Object.assign(cb.pc,cbFresh(c));o.e0=f2Use(c,'aos');o.ac0=cbAC(c);
  c.character.equipment=c.character.equipment.filter(i=>i.type!=='armor');const i=LL();o.e1=f2Use(c,'aos');o.ac1=cbAC(c);o.dex=cbMod(c,'dex');o.act=cb.pc.act;o.e2=f2Use(c,'vig');
  Object.assign(cb.pc,cbFresh(c));c.state.temp=0;Q(3);o.e3=f2Use(c,'vig');o.t1=c.state.temp;Object.assign(cb.pc,cbFresh(c));Q(1);o.e4=f2Use(c,'vig');o.t2=c.state.temp;o.L=lines(i);o.slots=c.state.slots.used;return o});
ck(/only works without armor/.test(r.e0)&&!r.e1&&r.ac1===13+r.dex&&r.act&&r.L.some(t=>/Armor of Shadows \(action\): .*no spell slot/.test(t))&&r.slots===0,'Armor of Shadows: refused in armor; without armor AC = 13 + Dex = '+r.ac1+', takes the action, no slot used',JSON.stringify(r).slice(0,800),'aos');
ck(/Action already used/.test(r.e2)&&!r.e3&&r.t1===7&&!r.e4&&r.t2===7&&r.L.some(t=>/1d4\+4 \[3\] .*= 7 temporary HP/.test(t)||/1d4 \[3\] \+ 4 = 7/.test(t)||/= 7 temporary HP/.test(t))&&r.L.some(t=>/do not add up/.test(t)),'Fiendish Vigor: 1d4 + 4 = 7 temporary HP (action, no slot); a lower roll (5) does not replace it',r.L.join(' | ').slice(0,800),'vigor');
/* Devil's Sight (Zed) vs Nyx in magical darkness */
r=await E(async()=>{const c=DM.cur,cb=c.combat;foes(60);park();const f=cb.foes[0],M=cb.map;
  const cells=[];for(let y=2;y<=8;y++)for(let x=0;x<=4;x++)cells.push(y*M.w+x);M.zones=[{k:'dark',cells,conc:true,by:'_',sp:'Darkness'}];foeAt(f.id,2,5);
  const run=n=>pbWith(c,nm(n),()=>{const P=c.combat.map.pc;c.combat.map.pc={x:0,y:5};const m=cbPcAtkMods(c,f,true,'normal',null);const fp=cbMapFoeAtkPick(c,f,MON[f.key].atk[0]);const se=cbSpellEx(c,f,dmSpellInfo('Eldritch Blast'));c.combat.map.pc=P;return {adv:m.adv,dis:m.dis,fadv:fp.adv||[],fdis:fp.dis||[],se:se&&se.err||''}});
  return {zed:run('Zed'),nyx:run('Nyx')}});
ck(!r.zed.dis.some(x=>/darkness/.test(x))&&r.zed.adv.some(x=>/darkness/.test(x))&&!r.zed.fadv.some(x=>/darkness/.test(x))&&r.zed.fdis.some(x=>/darkness/.test(x))&&!/darkness/.test(r.zed.se)&&r.nyx.dis.some(x=>/darkness/.test(x))&&/darkness/.test(r.nyx.se),'Devil\'s Sight: in magical darkness the warlock sees (advantage, enemy has disadvantage, can target spells); a warlock without it cannot',JSON.stringify(r),'devil');
/* Thief of Five Fates (Zed) */
r=await E(async()=>{const c=DM.cur,cb=c.combat;cb.map.zones=[];await toTurn('Zed');fresh();foes(60);park();place('Zed',0,4);const f=cb.foes[0];foeAt(f.id,3,4);const o={};
  Q(1);const x=pick('Bane',{targets:[f.id]});o.e1=x.err;o.L=lines(x.i);o.slot=c.state.slots.used;o.t5=dmFeat(c).t5f;Object.assign(cb.pc,cbFresh(c));if(cb.conc)cbEndConc(c,'test');o.chk=cbCastCheck(c,'Bane').err;
  cbRestFeat(c,'long');o.t5b=dmFeat(c).t5f;o.chk2=cbCastCheck(c,'Bane').err||'';return o});
ck(!r.e1&&r.slot===1&&r.L.some(t=>/Thief of Five Fates: Bane is used/.test(t))&&r.t5===false&&/until your next long rest/.test(r.chk)&&r.t5b===true&&!r.chk2,'Thief of Five Fates: Bane with a pact slot, then refused until a long rest',JSON.stringify(r).slice(0,800),'t5f');

/* ===== 4. Disciple of Life ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Hilda');fresh();pbWith(c,nm('Vex'),()=>{c.state.hp=1});place('Hilda',1,6);place('Vex',1,5);const o={};
  Q(4);const x=pick('Cure Wounds',{aids:[nm('Vex')],lv:1});o.e1=x.err;o.L1=lines(x.i);o.hp1=pbSt(c,nm('Vex')).hp;o.wis=cbMod(c,'wis');
  Object.assign(cb.pc,cbFresh(c));pbWith(c,nm('Vex'),()=>{c.state.hp=1});Q(4,4);const y=pick('Cure Wounds',{aids:[nm('Vex')],lv:2});o.e2=y.err;o.L2=lines(y.i);o.hp2=pbSt(c,nm('Vex')).hp;
  Object.assign(cb.pc,cbFresh(c));c.state.hp=1;Q(2);const z=pick('Healing Word',{aids:[nm('Hilda')],lv:1});o.e3=z.err;o.L3=lines(z.i);o.hp3=c.state.hp;
  const n=pbWith(c,nm('Vex'),()=>{c.state.hp=1;return f2Has(c,'Disciple of Life')});o.notCleric=!n;return o});
ck(!r.e1&&r.L1.some(t=>/\[4\] \+ 3 Disciple of Life/.test(t))&&r.hp1===1+4+3+r.wis,'Disciple of Life on an ally: Cure Wounds (1st) 4 + 3 Disciple + Wis '+r.wis+' → HP '+r.hp1,r.L1.join(' | '),'disciple');
ck(!r.e2&&r.L2.some(t=>/\+ 4 Disciple of Life/.test(t))&&r.hp2===1+8+4+r.wis,'Disciple of Life upcast: Cure Wounds at 2nd level adds 2 + 2 = 4',r.L2.join(' | '),'disciple');
ck(!r.e3&&r.L3.some(t=>/\[2\] \+ 3 Disciple of Life/.test(t))&&r.hp3===1+2+3+r.wis,'Disciple of Life on yourself: Healing Word 2 + 3 + Wis',r.L3.join(' | '),'disciple');

/* ===== 5. Auto with rules / Auto with AI ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Nyx');fresh();foes(60);park();place('Nyx',0,2);c.state.mageArmor=false;cb.tctl='auto_rules';const i=LL();pbAutoRules(c);const a={L:lines(i).filter(t=>/Armor of Shadows|Fiendish/.test(t)),ma:c.state.mageArmor};
  Object.assign(cb.pc,cbFresh(c));a.opts=pbOptions(c).map(o=>o.label).filter(l=>/Armor of Shadows|Fiendish|pact weapon/.test(l));cb.tctl='manual';
  await toTurn('Vex');Object.assign(cb.pc,cbFresh(c));c.character.attacks=c.character.attacks.filter(x=>!x.pact);a.vopts=pbOptions(c).map(o=>o.label).filter(l=>/pact weapon/.test(l));
  const o=pbOptions(c).find(o=>/pact weapon/.test(o.label));if(o)pbExec(c,o);a.pw=!!f8PactAtk(c);return a});
ck(r.ma&&r.L.some(t=>/Armor of Shadows/.test(t)),'Auto with rules: with no enemy within 30 ft, the warlock puts on Armor of Shadows first',JSON.stringify(r),'auto');
ck(r.opts.some(l=>/Fiendish Vigor/.test(l))&&r.vopts.length===1&&r.pw,'Auto with AI: Fiendish Vigor and "summon your pact weapon" are in its list; the summon runs',JSON.stringify(r),'auto');
r=await E(()=>/Warlocks \(Auto with rules\)/.test(HELP.pbauto.h));ck(r,'The "?" popup explains the warlock auto rules',null,'auto');

/* ===== 6. outside a fight: Spells tab buttons ===== */
/* (checked after the fight ends, below) */

/* ===== 7. Dungeon Master text; close and reopen mid-fight ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Zed');pbWith(c,nm('Zed'),()=>{dmFeat(c).t5f=false;c.state.temp=6});pbWith(c,nm('Nyx'),()=>{c.state.mageArmor=true});
  const txt=pbStateText(c).split('\n').filter(l=>/WARLOCK FEATURES/.test(l)).join(' ');dmSave();
  return {txt,snap:JSON.stringify({f:pbIds(c).map(id=>pbSt(c,id).feat),t:pbIds(c).map(id=>pbSt(c,id).temp),ma:pbIds(c).map(id=>!!pbSt(c,id).mageArmor),atk:pbIds(c).map(id=>(pbCS(c,id).character.attacks||[]).filter(a=>a.pact).map(a=>a.name)),s:pbIds(c).map(id=>pbSt(c,id).slots)})}});
ck(/Vex: Fiend patron .*Agonizing Blast.*Pact of the Blade, pact weapon out: Longsword \(pact\)/.test(r.txt)&&/Zed: .*Thief of Five Fates used/.test(r.txt)&&/Nyx: .*Mage Armor on/.test(r.txt),'The Dungeon Master is told invocations, pact boon, pact weapon, Thief of Five Fates and Mage Armor',r.txt,'dm');
const snap=r.snap;
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(200);
r=await E(()=>{const c=DM.cur;return JSON.stringify({f:pbIds(c).map(id=>pbSt(c,id).feat),t:pbIds(c).map(id=>pbSt(c,id).temp),ma:pbIds(c).map(id=>!!pbSt(c,id).mageArmor),atk:pbIds(c).map(id=>(pbCS(c,id).character.attacks||[]).filter(a=>a.pact).map(a=>a.name)),s:pbIds(c).map(id=>pbSt(c,id).slots)})});
ck(r===snap&&/"t5f":false/.test(snap)&&/Longsword \(pact\)/.test(snap),'Close and reopen mid-fight: pact weapon, temporary HP, Mage Armor, Thief of Five Fates used and pact slots come back',r===snap?'':snap.slice(0,700)+'\n       '+r.slice(0,700),'save');
r=await E(async()=>{const c=DM.cur,cb=c.combat;window.CAPL=[];window.LL=()=>window.CAPL.length;window.lines=(i,re)=>window.CAPL.slice(i).filter(t=>!re||re.test(t));
  {const _dl=dmLog;dmLog=function(r,t){window.CAPL.push(String(t));return _dl.apply(this,arguments)}}
  const nm=n=>pbIds(c).find(id=>pbName(c,id)===n),W=ms=>new Promise(r=>setTimeout(r,ms)),idle=async()=>{for(let i=0;i<600&&(DM.busy||(DM.cur&&DM.cur.combat&&DM.cur.combat.aiWait));i++)await W(10);await W(5)};
  for(let g=0;g<60;g++){if(cb.prompt){cbUi('cbno',{});await idle();continue}if(cb.cur==='pc'&&cb.mount===nm('Vex')&&!cb.pc.ask)break;if(cb.cur==='pc'){if(cb.pc.ask)pxsAct('popxf2ans',{v:'no'});cbUi('cb',{v:'end'});await idle();continue}if(cb.autoHold){pbAutoGo(c,false);await idle();continue}pbRun(c);await idle();await W(10)}
  const place=(x,y)=>{cb.map.pc={x,y}},foeAt=(id,x,y)=>{const f=cbFoe(c,id);f.x=x;f.y=y;f.alt=0};Object.assign(cb.pc,cbFresh(c));cb.foes.forEach(f=>{f.status='active';f.hp=60;f.cond=[];f.fx={}});const f=cb.foes.find(x=>cbActive(x));foeAt(f.id,3,4);place(0,4);F2.q=[15,6];f3Pick(c,'Eldritch Blast');Object.assign(DM.cui,{targets:[f.id]});const i=LL();cbUi('cbgo',{});return lines(i).join(' | ')});
ck(/Agonizing Blast/.test(r)&&/Repelling Blast/.test(r),'After reopening, Agonizing and Repelling Blast still work',r.slice(0,600),'save');

/* ===== 8. outside a fight ===== */
r=await E(async()=>{const c=DM.cur,nm=n=>pbIds(c).find(id=>pbName(c,id)===n),LL=()=>window.CAPL.length,lines=i=>window.CAPL.slice(i);cbFinish(c,'fled');await new Promise(r=>setTimeout(r,300));popClose({now:true});const o={};o.combat=!!c.combat;
  pbWith(c,nm('Nyx'),()=>{c.state.mageArmor=false;c.state.temp=0});const i=LL();
  pxsAct('popxf8aos',{id:nm('Nyx')});pxsAct('popxf8vig',{id:nm('Nyx')});o.ma=pbSt(c,nm('Nyx')).mageArmor;o.t=pbSt(c,nm('Nyx')).temp;
  F8.bladeId=nm('Vex');pxsAct('popxf8form',{id:nm('Vex'),v:'Warhammer'});o.atk=(pbCS(c,nm('Vex')).character.attacks||[]).filter(a=>a.pact).map(a=>a.name);o.L=lines(i);
  o.cl=pbWith(c,nm('Hilda'),()=>{c.state.slots.used=0;return c.state.hp});pbWith(c,nm('Vex'),()=>{c.state.hp=1});F2.q=[5];const cn=pcCastNow(c,{id:nm('Hilda'),raw:'Cure Wounds',name:'Cure Wounds',lv:1,to:nm('Vex')});o.cn=cn.text;
  pbWith(c,nm('Zed'),()=>{c.state.slots.used=2});dmApply(c,[{op:'short_rest'}]);o.zs=pbSt(c,nm('Zed')).slots.used;return o});
ck(!r.combat&&r.ma&&r.t>=5&&r.atk.join()==='Warhammer (pact)'&&r.L.some(t=>/Armor of Shadows: /.test(t)&&!/\(action\)/.test(t)),'Outside a fight: Armor of Shadows, Fiendish Vigor and summoning a pact weapon need no action',JSON.stringify(r).slice(0,700),'aos');
ck(/\[5\] \+ 3 Disciple of Life/.test(r.cn),'Disciple of Life outside a fight (Cure Wounds on an ally)',r.cn,'disciple');
ck(r.zs===0,'Short rest outside a fight restores pact slots',String(r.zs),'pact');

console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
