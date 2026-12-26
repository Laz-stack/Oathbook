/* Magic items (V70) */
import {f13Open} from './f13_head.mjs';
const H=[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['elf','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['halforc','barbarian',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Grom'],['halfling','rogue',{str:8,dex:15,con:14,int:12,wis:10,cha:13},'Pip']];
const {b,p,errs,URL}=await f13Open(+(process.argv[2]||7),H);
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2200):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
await E(async()=>{await lvTo(5);const c=DM.cur;
  window.give=(n,k,base)=>{const it=g26Make(k,base);pbSt(c,nm(n)).inv.push(it);return it.mi.u};
  window.snap=n=>pbWith(c,nm(n),()=>{const ch=c.character,st=c.state;return {ac:st.ac,sac:ch.armorClass,ab:Object.fromEntries(Object.entries(ch.abilityScores).map(([k,v])=>[k,v.score])),sv:Object.fromEntries(Object.entries(ch.savingThrows).map(([k,v])=>[k,v.bonus])),
    atk:(ch.attacks||[]).map(a=>a.name+' '+a.attackBonus+' '+a.damage),hp:st.hpMax,dc:ch.spellcasting?ch.spellcasting.saveDC:null,ath:ch.skills.Athletics.bonus,init:ch.initiative}});
  window.op=(n,o,u)=>{pxsAct('popxm26',{op:o,id:nm(n),u});popClose({now:true});return VIS.qmsg};
  window.rest=()=>{cbShortRest(c)};
  window.W9=(n,fn)=>pbWith(c,nm(n),()=>fn(c))});

/* ===== each item's effect on the right numbers ===== */
let r=await E(()=>{const c=DM.cur,a={};const s0=snap('Bram');a.s0=s0;
  const w=give('Bram','w1','longsword');op('Bram','on',w);a.w=snap('Bram').atk;a.wm=W9('Bram',c=>cbWeapon(c,'Longsword +1'));
  const base=W9('Bram',c=>pcWeaponAtk(c.character,'longsword'));a.base=base;
  const ar=give('Bram','a1','chain mail');a.worn=W9('Bram',c=>pcWorn(c.character).armor);op('Bram','on',ar);a.acA=snap('Bram').ac;a.eqA=W9('Bram',c=>JSON.stringify(c.character.equipment.filter(e=>e.type==='armor')));
  const cl=give('Bram','cloak');op('Bram','on',cl);a.acC0=snap('Bram').ac;a.err=op('Bram','att',cl);a.pend=W9('Bram',c=>g26Find(c.state,cl).mi.pend);rest();a.acC=snap('Bram');
  const ri=give('Bram','ring');op('Bram','on',ri);op('Bram','att',ri);rest();a.acR=snap('Bram');
  return a});
const aB=r.s0;
ck(r.w.some(x=>x==='Longsword +1 '+(r.base.attackBonus+1)+' '+r.base.damage.replace(/^(\d+d\d+)([+-]\d+)?/,(m,d,k)=>d+'+'+((k?+k:0)+1)))&&r.wm.magic,'Weapon +1 (Longsword +1): attack '+(r.base.attackBonus+1)+', damage one more than a plain longsword; it counts as magical',JSON.stringify(r).slice(0,1600),'effect');
ck(r.worn==='chain mail'&&r.acA===aB.ac+1&&/m26/.test(r.eqA),'Armor +1 (Chain mail +1): AC '+aB.ac+' → '+r.acA,JSON.stringify(r).slice(0,600),'effect');
ck(r.acC0===r.acA&&r.pend===true&&r.acC.ac===r.acA+1&&Object.keys(r.acC.sv).every(k=>r.acC.sv[k]===aB.sv[k]+1),'Cloak of Protection: nothing until attuned; after a short rest +1 AC and +1 to every save',JSON.stringify([r.acC0,r.acA,r.acC]),'effect');
ck(r.acR.ac===r.acA+2&&Object.keys(r.acR.sv).every(k=>r.acR.sv[k]===aB.sv[k]+2),'Ring of Protection stacks with the cloak: +2 AC, +2 saves in all',JSON.stringify(r.acR),'effect');

r=await E(()=>{const c=DM.cur,a={};
  /* Shield +1 on Bram (he may not carry a shield yet) */
  const s0=snap('Bram');const sh=give('Bram','s1');a.had=W9('Bram',c=>pcWorn(c.character).shield);op('Bram','on',sh);a.ac=snap('Bram').ac-s0.ac;
  /* Bracers on Mira (no armor), Mage Armor still counts them */
  const m0=snap('Mira');const br=give('Mira','bracers');op('Mira','on',br);op('Mira','att',br);rest();a.mira=snap('Mira').ac-m0.ac;a.mage=W9('Mira',c=>{c.state.mageArmor=true;const v=cbAC(c);c.state.mageArmor=false;return v-(13+cbMod(c,'dex'))});
  /* Headband on Mira: Intelligence 19 → spell save DC */
  const hd=give('Mira','head');op('Mira','on',hd);op('Mira','att',hd);rest();const m1=snap('Mira');a.int=[m0.ab.int,m1.ab.int];a.dc=[m0.dc,m1.dc];
  /* Gauntlets on Pip (Strength 8 → 19) */
  const p0=snap('Pip');const g=give('Pip','gaunt');op('Pip','on',g);op('Pip','att',g);rest();const p1=snap('Pip');a.pip=[p0.ab.str,p1.ab.str,p0.ath,p1.ath,p0.sv.str,p1.sv.str];
  /* Amulet on Grom: Constitution 19 → HP, Con save, Unarmored Defense */
  const g0=snap('Grom');const am=give('Grom','amulet');op('Grom','on',am);op('Grom','att',am);rest();const g1=snap('Grom');a.grom=[g0.ab.con,g1.ab.con,g0.hp,g1.hp,g0.sv.con,g1.sv.con,g0.ac,g1.ac];
  /* Belt on Grom: Strength 21 → attack and damage */
  const be=give('Grom','belt');op('Grom','on',be);op('Grom','att',be);rest();const g2=snap('Grom');a.belt=[g1.ab.str,g2.ab.str,g1.atk[0],g2.atk[0]];
  /* Boots of Elvenkind on Pip */
  const bo=give('Pip','boots');a.st0=W9('Pip',c=>dmRollMath(c,{kind:'check',skill:'Stealth',ab:'dex',dc:10}).mode);op('Pip','on',bo);a.st1=W9('Pip',c=>dmRollMath(c,{kind:'check',skill:'Stealth',ab:'dex',dc:10}).adv);
  /* Bag of Holding: carried, no numbers */
  const bg=give('Pip','bag');const p2=snap('Pip');a.bag=JSON.stringify(p2)===JSON.stringify(snap('Pip'))&&W9('Pip',c=>g26Card(c,nm('Pip'),g26Find(c.state,bg)));
  return a});
ck(r.ac===1||(!r.had&&r.ac===3),'Shield +1: '+(r.had?'+1 AC over the old shield':'+3 AC (shield +2, magic +1)'),JSON.stringify(r).slice(0,300),'effect');
ck(r.mira===2&&r.mage===2,'Bracers of Defense: +2 AC with no armor and no shield, also on top of Mage Armor',JSON.stringify([r.mira,r.mage]),'effect');
ck(r.int[1]===19&&r.dc[1]===r.dc[0]+Math.floor((19-10)/2)-Math.floor((r.int[0]-10)/2),'Headband of Intellect: Mira’s Intelligence '+r.int.join(' → ')+', spell save DC '+r.dc.join(' → '),JSON.stringify(r.int.concat(r.dc)),'effect');
ck(r.pip[1]===19&&r.pip[3]-r.pip[2]===5&&r.pip[5]-r.pip[4]===5,'Gauntlets of Ogre Power: Pip’s Strength '+r.pip[0]+' → 19, Athletics and Strength save +5',JSON.stringify(r.pip),'effect');
ck(r.grom[1]===19&&r.grom[3]-r.grom[2]===(4-2)*5&&r.grom[5]-r.grom[4]===2&&r.grom[7]-r.grom[6]===2,'Amulet of Health: Grom’s Constitution '+r.grom[0]+' → 19: HP max '+r.grom[2]+' → '+r.grom[3]+', Con save +2, Unarmored Defense AC +2',JSON.stringify(r.grom),'effect');
ck(r.belt[1]===21&&r.belt[2]!==r.belt[3],'Belt of Hill Giant Strength: Strength 21, attacks updated ('+r.belt[2]+' → '+r.belt[3]+')',JSON.stringify(r.belt),'effect');
ck(r.st0!=='adv'&&r.st1.includes('Boots of Elvenkind'),'Boots of Elvenkind: advantage on Stealth checks',JSON.stringify([r.st0,r.st1]),'effect');
ck(!!r.bag&&/Narrative/.test(r.bag),'Bag of Holding: carried only, changes no numbers (marked Narrative)',String(r.bag).slice(0,200),'effect');

/* ===== attunement limit, unequip restores exactly, level-up safety ===== */
r=await E(()=>{const c=DM.cur,a={};const n0=W9('Bram',c=>g26AttN(c.state));
  const x=give('Bram','gaunt');op('Bram','on',x);a.lim=op('Bram','att',x);a.n=W9('Bram',c=>g26AttN(c.state));
  const s1=snap('Bram');const cl=W9('Bram',c=>g26Items(c.state).find(i=>i.mi.k==='cloak').mi.u);a.end=op('Bram','unatt',cl);const s2=snap('Bram');a.drop=[s1.ac-s2.ac,s1.sv.wis-s2.sv.wis];
  a.att2=op('Bram','att',x);rest();const s3=snap('Bram');a.str=s3.ab.str;
  /* strip and put back gives the same numbers; a level-up recalculation keeps the items */
  const s4=JSON.stringify(snap('Grom'));W9('Grom',c=>{g26Bare(c,()=>{a.bare=c.character.abilityScores.con.score})});a.same=JSON.stringify(snap('Grom'))===s4;
  W9('Grom',c=>{const b0={pb:c.character.proficiencyBonus,ab:JSON.parse(JSON.stringify(c.character.abilityScores))};g26Bare(c,()=>f11Recalc(c,b0))});a.same2=JSON.stringify(snap('Grom'))===s4;
  /* unequip everything: back to the starting numbers */
  const g=W9('Grom',c=>g26Items(c.state).map(i=>i.mi.u));g.forEach(u=>{op('Grom','unatt',u);op('Grom','off',u)});a.gback=snap('Grom');
  return {...a,n0}});
ck(r.n0===2&&/at most 3|most a hero/.test(r.lim)===false&&r.n===3,'A third attunement is allowed (cloak, ring, gauntlets = 3)',JSON.stringify(r).slice(0,500),'attune');
r=await E(()=>{const c=DM.cur;const cl=W9('Bram',c=>g26Items(c.state).find(i=>i.mi.k==='cloak').mi.u);op('Bram','att',cl);const x=give('Bram','head');op('Bram','on',x);return op('Bram','att',x)});
ck(/3 items/.test(r),'A fourth attunement is refused: "Already attuned to 3 items"',r,'attune');

/* ===== charges and the dawn recharge ===== */
await E(async()=>{const c=DM.cur;await fight([{type:'goblin'},{type:'orc'}]);foes(60);park()});
r=await E(async()=>{const c=DM.cur,cb=c.combat,a={};const u=give('Mira','wand');pbMount(c,nm('Mira'));cb.cur='pc';cb.hero=nm('Mira');Object.assign(cb.pc,cbFresh(c));place('Mira',2,2);foeAt('e1',8,2);
  const i=LL();Q(2,3,4);cbUi('cb',{v:'g26',k:'wand',u,tid:'e1'});a.err=DM.cuiErr;a.L=lines(i);a.ch=g26Find(c.state,u).mi.ch;a.hp=fo('e1').hp;
  /* last charge: d20 1 → it crumbles */
  g26Find(c.state,u).mi.ch=1;Object.assign(cb.pc,cbFresh(c));const j=LL();Q(1,1,1,1);cbUi('cb',{v:'g26',k:'wand',u,tid:'e1'});a.L2=lines(j);a.gone=!g26Find(c.state,u);
  /* potions */
  pbMount(c,nm('Bram'));cb.cur='pc';cb.hero=nm('Bram');Object.assign(cb.pc,cbFresh(c));c.state.hp=5;pcInvAdd(c.state,'Potion of superior healing',1);Q(4,4,4,4,4,4,4,4);a.sup=cbUseItem(c,'Potion of superior healing');a.hp2=c.state.hp;a.hpMax=c.state.hpMax;a.hpMax=c.state.hpMax;
  Object.assign(cb.pc,cbFresh(c));pcInvAdd(c.state,'Potion of heroism',1);c.state.temp=0;a.her=cbUseItem(c,'Potion of heroism');a.tmp=c.state.temp;a.bless=!!cb.fx.bless;cbEndConc(c,'test');a.bless2=!!cb.fx.bless;
  Object.assign(cb.pc,cbFresh(c));c.state.hp=5;pcInvAdd(c.state,'Potion of greater healing',1);Q(1,1,1,1);a.gre=cbUseItem(c,'Potion of greater healing');a.hp3=c.state.hp;
  return a});
ck(!r.err&&r.L.some(t=>/^You use the Wand of Magic Missiles \(1 charge, 6 left\): three darts at Goblin, 1d4 \[2\] \+ 1, 1d4 \[3\] \+ 1, 1d4 \[4\] \+ 1 = 12 force/.test(t))&&r.ch===6&&r.hp===48,'Wand of Magic Missiles: 1 charge for three darts (3 + 4 + 5 = 12 force); 6 charges left',JSON.stringify(r).slice(0,900),'charges');
ck(r.L2.some(t=>/Last charge: d20 \[1\] → the wand crumbles/.test(t))&&r.gone,'The last charge, d20 roll of 1: the wand crumbles',JSON.stringify(r.L2),'charges');
ck(!r.sup&&r.hp2===Math.min(r.hpMax,45)&&!r.her&&r.tmp===10&&r.bless&&r.bless2&&!r.gre&&r.hp3===5+8,'Potions: Superior Healing (8d4+8 = 40), Heroism (10 temporary HP and Bless that survives a concentration change), Greater Healing (4d4+4 = 8)',JSON.stringify(r),'charges');
r=await E(async()=>{const c=DM.cur,a={};const cb=c.combat;cb.foes.forEach(f=>{f.status='dead';f.hp=0});cbFinish(c,'victory');await idle();popClose({now:true});
  const u=give('Mira','wand');const it=pbWith(c,nm('Mira'),()=>g26Find(c.state,u));it.mi.ch=2;g26Dawn(c);a.d0=it.mi.dawn;const day=pbCapState(c).day;
  F26.q=[3];dmApply(c,[{op:'time',day:day+1,time:'Morning'}]);a.ch=it.mi.ch;F26.q=[6];dmApply(c,[{op:'time',day:day+2,time:'Morning'}]);a.ch2=it.mi.ch;a.L=lines(LL()-6).filter(t=>/Wand/.test(t));return a});
ck(r.ch===6&&r.ch2===7,'Dawn: the wand regains 1d6 + 1 charges (3 + 1: 2 → 6), never above 7 (next dawn: 7)',JSON.stringify(r),'charges');

/* ===== loot tables, levels 1 to 5 ===== */
r=await E(()=>{const c=DM.cur,out={bad:[],tab:{}};
  for(let L=1;L<=5;L++){const seen={};for(const [src,k] of [['fight','easy'],['fight','medium'],['fight','hard'],['fight','deadly'],['dm','minor'],['dm','major'],['dm','hoard']])for(let i=0;i<300;i++){
      const T=src==='fight'?G26_FIGHT[k]:G26_KIND[k];const r=g26RollTreasure(c,T,L,4);
      r.items.forEach(it=>{const rr=g26Def(it).r;seen[rr]=(seen[rr]||0)+1;if(L<=4&&rr==='rare')out.bad.push([L,k,it.name])});
      r.pots.forEach(p=>{const rr=G26_POT[p].r;seen['potion '+rr]=(seen['potion '+rr]||0)+1;if(L<=4&&rr==='rare')out.bad.push([L,k,p])});
      if(r.gold<1||r.gold>T.g*6*L*4)out.bad.push([L,k,'gold '+r.gold])}
    out.tab[L]=seen}
  return out});
ck(!r.bad.length&&!r.tab[1].rare&&!r.tab[4].rare&&r.tab[5].rare>0&&r.tab[3].uncommon>0,'Loot tables: 2,100 rolls per level, levels 1–5. No rare item or rare potion below level 5 (a rare item does appear at level 5); gold always inside its table',JSON.stringify(r).slice(0,900),'loot');
console.log('       per level:',JSON.stringify(r.tab));

/* ===== the DM cannot invent items; treasure; quest ===== */
r=await E(()=>{const c=DM.cur,a={};const st=pbCapState(c);const n0=st.inv.length;
  const x=dmApply(c,[{op:'add_item',name:'Ring of Protection'},{op:'add_item',name:'Longsword +2'}]);a.rej=x.rejected;a.n=st.inv.length-n0;
  c.party.loot=null;pcLootFrom(c,{items:['Cloak of Protection','Potion of superior healing','Longsword'],gold:30},'story');a.loot=c.party.loot&&c.party.loot.items.map(i=>i.name);c.party.loot=null;
  F26.q=[3,3,100,100];const y=dmApply(c,[{op:'treasure',kind:'minor',from:'a dusty chest'},{op:'treasure',kind:'hoard'}]);a.t=c.party.loot&&{gold:c.party.loot.gold,items:c.party.loot.items.map(i=>i.name),from:c.party.loot.from};c.party.loot=null;
  F26.q=[6,6,6,6,6,6,6,6,1,1,1,1,1];dmApply(c,[{op:'treasure',kind:'hoard'}]);const day=st.day;F26.q=[1,1,1,1,1,1,1,1,100,100,100,100,100];const z=dmApply(c,[{op:'treasure',kind:'hoard'}]);a.hoard2=z.applied;c.party.loot=null;
  dmApply(c,[{op:'quest_add',title:'Find the lost bell'}]);F26.q=[2,2,2,2,100,100];dmApply(c,[{op:'quest_update',title:'Find the lost bell',status:'done'}]);a.q=c.party.loot&&c.party.loot.from;c.party.loot=null;
  a.p=dmPrompt(c,{type:'player',text:'hi'});return a});
ck(r.rej.length===2&&r.n===0&&r.loot.join()==='Longsword','The DM tries to invent items: add_item "Ring of Protection" and "Longsword +2" are refused; in loot, the Cloak and the Superior potion are dropped, the plain Longsword stays',JSON.stringify(r).slice(0,700),'dm');
ck(r.t&&r.t.gold===6*5*4&&/a dusty chest/.test(r.t.from)&&r.hoard2.some(t=>/hoard was found recently/.test(t))&&/quest reward, Find the lost bell/.test(r.q),'The DM asks for "treasure": only the first per reply is rolled (minor: 2d6 = 6 × level 5 × 4 heroes = 120 gp); a second hoard within 3 days becomes major; a finished quest pays a major treasure',JSON.stringify(r).slice(0,600),'dm');
ck(/"op":"treasure"/.test(r.p)&&/MAGIC ITEMS \(tracked by the app\): Bram: .*Ring of Protection \(worn, attuned\)/.test(r.p)&&/never invent a magic item/.test(r.p),'The DM is told what each hero wears and carries, and how to ask for treasure',r.p.slice(r.p.indexOf('MAGIC ITEMS'),r.p.indexOf('MAGIC ITEMS')+500),'dm');

/* ===== sharing and transferring; Auto heroes equip ===== */
r=await E(()=>{const c=DM.cur,a={};const P=c.party;P.loot=null;c.party.members.forEach(m=>m.control=m.character&&m.character.name==='Pip'||pbName(c,m.id)==='Pip'?'auto_rules':'manual');
  F26.q=[3,3,1,1,1];g26Treasure(c,'dm','minor');const L=P.loot;L.items=L.items.concat([{k:'x1',name:'Cloak of Protection',key:'x',kind:'magic',gp:400,qty:1,to:'',eq:false,mi:g26Make('cloak').mi},{k:'x2',name:'Rapier +1',key:'y',kind:'magic',gp:400,qty:1,to:'',eq:false,mi:g26Make('w1','rapier').mi}]);
  pcSuggest(c);a.sug=L.items.map(i=>i.name+'→'+(i.to==='pouch'?'pouch':pbName(c,i.to)));L.items.forEach(i=>{if(i.mi)i.to=nm('Pip')});pcLootDone(c);
  const pip=pbSt(c,nm('Pip'));a.pip=g26Items(pip).map(i=>i.name+(i.mi.eq?' eq':'')+(i.mi.pend?' pend':''));a.patk=pbCS(c,nm('Pip')).character.attacks.map(x=>x.name);
  /* Transfer the equipped, attuned cloak from Bram to Mira, then to the pouch and back */
  rest();a.catt=W9('Bram',c=>g26Items(c.state).find(i=>i.mi.k==='cloak').mi.att);const s0=snap('Bram');const ok=pcTransfer(c,nm('Bram'),nm('Mira'),'Cloak of Protection');const s1=snap('Bram');a.tr=[ok,s0.ac-s1.ac,s0.sv.dex-s1.sv.dex];const mc=g26Items(pbSt(c,nm('Mira'))).find(i=>i.mi.k==='cloak');a.mira=mc&&[mc.mi.eq,mc.mi.att];
  pcTransfer(c,nm('Mira'),'pouch','Cloak of Protection');a.pouch=P.pouch.filter(i=>i.mi).map(i=>i.name);pcTransfer(c,'pouch',nm('Bram'),'Cloak of Protection');a.back=g26Items(pbSt(c,nm('Bram'))).filter(i=>i.mi.k==='cloak').length;
  c.party.members.forEach(m=>m.control='manual');return a});
ck(r.sug.some(x=>/Cloak of Protection→/.test(x))&&r.pip.some(x=>/^Rapier \+1 eq/.test(x))&&r.pip.some(x=>/^Cloak of Protection eq pend/.test(x))&&r.patk.includes('Rapier +1'),'Loot sharing with magic items: Pip (Auto with rules) gets a Rapier +1 and a Cloak: he equips both and will attune to the cloak at the next short rest',JSON.stringify(r).slice(0,900),'share');
ck(r.tr[0]&&r.tr[1]===1&&r.tr[2]===1&&r.mira&&r.mira.join()==='false,false'&&r.pouch.join()==='Cloak of Protection'&&r.back>=1,'Transfer: Bram gives his worn, attuned cloak to Mira: he loses +1 AC and +1 saves, she gets it unequipped and unattuned; it goes to the pouch and back with its data',JSON.stringify(r).slice(0,700),'share');

/* ===== Auto heroes use potions and the wand ===== */
await E(async()=>{const c=DM.cur;await fight([{type:'goblin'},{type:'orc'}]);foes(60);park()});
r=await E(()=>{const c=DM.cur,cb=c.combat,a={};pbMount(c,nm('Mira'));cb.cur='pc';cb.hero=nm('Mira');Object.assign(cb.pc,cbFresh(c));c.state.slots.used=c.state.slots.max;['slots2','slots3'].forEach(k=>{if(c.state[k])c.state[k].used=c.state[k].max});
  place('Mira',2,2);foeAt('e1',8,2);foeAt('e2',9,6);give('Mira','wand');const cn=c.character.spellcasting.cantrips;c.character.spellcasting.cantrips=[];a.plan=pbActPlan(c);c.character.spellcasting.cantrips=cn;
  c.state.hp=3;pcInvAdd(c.state,'Potion of healing',1);a.plan2=pbActPlan(c);c.state.hp=c.state.hpMax;a.opts=pbOptions(c).map(o=>o.label).filter(x=>/Wand|Drink/.test(x));return a});
ck(r.plan&&r.plan.steps[0].k==='wand'&&r.plan2&&r.plan2.steps[0].k==='potion','Auto with rules: Mira with no slots and no cantrips (only weak weapon attacks) uses the wand; at 3 HP she drinks a healing potion first',JSON.stringify(r).slice(0,600),'auto');
ck(r.opts.some(x=>/^Wand of Magic Missiles at/.test(x)),'Auto with AI: the wand is an option',JSON.stringify(r.opts),'auto');

/* ===== battle log breakdown and magic weapons ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat,a={};pbMount(c,nm('Bram'));cb.cur='pc';cb.hero=nm('Bram');Object.assign(cb.pc,cbFresh(c));place('Bram',4,4);foeAt('e1',5,4);fo('e1').hp=60;fo('e1').status='active';
  let i=LL();Q(15,3);cbAttack(c,'Longsword +1','e1','normal','action');a.atk=lines(i);
  i=LL();Q(10,1);foeGo('e1','Bram','Scimitar','hold');await idle();a.foe=lines(i);
  a.save=cbPcSave(c,'wis',30,'test').text;
  const pw=c.character.attacks.find(x=>!x.m26&&x.name!=='Unarmed Strike').name;a.pw=pw;
  a.plain=cbWeapon(c,pw).magic;cb.fx.mweap={by:nm('Bram'),w:pw};a.mw=cbWeapon(c,pw).magic;delete cb.fx.mweap;
  const at=c.character.attacks.find(x=>x.name===pw);at.pact=true;a.pact=cbWeapon(c,pw).magic;delete at.pact;return a});
ck(r.atk.some(t=>/with Longsword \+1 \(magic weapon: \+1 to hit and damage, already counted\)/.test(t))&&r.foe.some(t=>/vs your AC \d+ \(includes \+\d+ from /.test(t))&&/\(includes \+1 from Ring of Protection\)/.test(r.save),'Battle log breakdown: the magic weapon’s +1, the AC items and the save items are named in the lines',JSON.stringify(r).slice(0,1200),'log');
ck(r.plain===false&&r.mw===true&&r.pact===true,'Magic weapons: a +1 weapon, a weapon under Magic Weapon and a Pact of the Blade weapon count as magical; a plain one does not',JSON.stringify([r.plain,r.mw,r.pact]),'log');

/* ===== loot after a won fight ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;c.party.loot=null;cb.enc={diff:'hard'};cb.foes.forEach(f=>{f.status='dead';f.hp=0});const i=LL();F26.q=[4,4,4,100,100];cbFinish(c,'victory');await idle();popClose({now:true});return {L:lines(i,/Treasure/),loot:c.party.loot&&c.party.loot.gold}});
ck(r.L.some(t=>/^Treasure \(rolled by the app, after the fight \(hard\)\): 240 gp \(3d6 \[4, 4, 4\] × level 5 × 4 heroes\)\./.test(t))&&r.loot===240,'After a won hard fight the app rolls the treasure (3d6 × level × heroes = 240 gp) and it goes to the sharing popup',JSON.stringify(r),'loot');

/* ===== close and reopen ===== */
r=await E(async()=>{const c=DM.cur;await fight([{type:'goblin'}]);foes(60);park();dmSave();await DM.chain;return JSON.stringify(['Bram','Mira','Grom','Pip'].map(n=>[snap(n),g26Items(pbSt(c,nm(n))).map(i=>i.name+i.mi.eq+i.mi.att+(i.mi.ch||''))]))});
const snapA=r;
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(300);
r=await E(()=>{const c=DM.cur;const nm=n=>pbIds(c).find(id=>pbName(c,id)===n);const snap=n=>pbWith(c,nm(n),()=>{const ch=c.character,st=c.state;return {ac:st.ac,sac:ch.armorClass,ab:Object.fromEntries(Object.entries(ch.abilityScores).map(([k,v])=>[k,v.score])),sv:Object.fromEntries(Object.entries(ch.savingThrows).map(([k,v])=>[k,v.bonus])),
    atk:(ch.attacks||[]).map(a=>a.name+' '+a.attackBonus+' '+a.damage),hp:st.hpMax,dc:ch.spellcasting?ch.spellcasting.saveDC:null,ath:ch.skills.Athletics.bonus,init:ch.initiative}});
  return {s:JSON.stringify(['Bram','Mira','Grom','Pip'].map(n=>[snap(n),g26Items(pbSt(c,nm(n))).map(i=>i.name+i.mi.eq+i.mi.att+(i.mi.ch||''))])),sum:f3Summary(c)}});
ck(r.s===snapA&&/MAGIC ITEMS: Bram:/.test(r.sum),'Close and reopen mid-fight: every item, its state and every sheet number come back; the combat DM text lists the items',r.s.slice(0,300)+'\n'+snapA.slice(0,300),'save');
console.log('errors',JSON.stringify(errs));if(errs.length)bad++;await b.close();

/* ===== an old saved character and a solo hero ===== */
{const o=await f13Open(5,[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Solo']]);
  r=await o.p.evaluate(async()=>{const c=DM.cur,a={};const before=JSON.stringify([c.character,c.state.inv]);g26SyncAll(c);a.same=JSON.stringify([c.character,c.state.inv])===before;a.mag=c.character.mag26;
    a.rows=(()=>{return visInvBody(c).length>0})();
    F26.q=[2,2,100,100];const r=g26Treasure(c,'fight','medium');a.gp=r.gold;a.L=g26Lv(c);
    const u=g26Make('cloak');c.state.inv.push(u);pxsAct('popxm26',{op:'on',id:'_',u:u.mi.u});pxsAct('popxm26',{op:'att',id:'_',u:u.mi.u});popClose({now:true});cbShortRest(c);a.att=u.mi.att;a.save=c.character.savingThrows.str.bonus;
    return a});
  ck(r.same&&!r.mag&&r.gp===4*r.L,'An old character with no magic items: syncing changes nothing (no item layer); solo treasure goes straight to the pack (2d6 = 4 × the level)',JSON.stringify(r),'old');
  ck(r.att===true,'Solo hero: equip and attune (after a short rest) work the same way',JSON.stringify(r),'old');
  console.log('errors',JSON.stringify(o.errs));if(o.errs.length)bad++;await o.b.close()}
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log(bad?'FAILS '+bad:'ALL OK');process.exit(bad?1:0);
