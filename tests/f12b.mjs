/* Leveling part 5b (b): Wizard, Warlock, Paladin, Ranger at levels 4 and 5 */
import {f2Open} from './f2_head.mjs';
const H=[['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['human','warlock',{str:10,dex:14,con:13,int:8,wis:12,cha:15},'Vex'],['human','paladin',{str:15,dex:10,con:13,int:8,wis:12,cha:14},'Seren'],['elf','ranger',{str:12,dex:15,con:13,int:10,wis:14,cha:8},'Ash']];
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:H});
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2200):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
await E(()=>{window.lvTo=async(Lmax,over)=>{const c=DM.cur;c.party.members.forEach(m=>m.control='manual');
    for(let L=lvLevel(c)+1;L<=Lmax;L++){lvGiveXp(c,LV_XP[L]-lvXp(c),'test');lvStart(c);await W(10);
      for(let k=0;k<6;k++){const id=lvCur(c);if(!id)break;const pl=lvPlan(c,id);pl.picks=lvAuto(c,id,L);if(over)over(pbName(c,id),L,pl.picks,id);c.party.lvl.step=lvSteps(c,id).length-1;lvConfirm(c);await W(20)}
      await idle();popClose({now:true})}
    pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax});dmSave()};
  window.LL=()=>{window.CAPL=window.CAPL||[];return window.CAPL.length};window.lines=(i,re)=>(window.CAPL||[]).slice(i).filter(t=>!re||re.test(t));
  window.fo=id=>cbFoe(DM.cur,id);window.W9=(n,fn)=>pbWith(DM.cur,nm(n),()=>fn(DM.cur));ch('Vex').spellcasting.cantrips=['Eldritch Blast','Chill Touch']});
let r=await E(async()=>{await lvTo(3,(n,L,pk)=>{if(n==='Vex'&&L===3)pk.pact=['blade']});const c=DM.cur,o={};o.book3=ch('Mira').spellcasting.firstLevelSpells.concat(ch('Mira').spellcasting.secondLevelSpells).length;
  o.inv2=lvChoices(c,nm('Vex'),2,{}).find(x=>x.key==='inv');o.inv2=o.inv2?o.inv2.opts.filter(x=>!x.dis).map(x=>x.v):[];
  await lvTo(4);o.b4=W9('Mira',c=>f7ArcBudget(c));o.book4=ch('Mira').spellcasting.firstLevelSpells.concat(ch('Mira').spellcasting.secondLevelSpells).length;
  lvGiveXp(c,LV_XP[5]-lvXp(c),'test');const x=lvChoices(c,nm('Vex'),5,{}).find(q=>q.key==='inv5');o.inv5=x?x.opts.map(q=>q.v+'|'+q.dis):[];o.auto5=lvAuto(c,nm('Vex'),5).inv5;
  await lvTo(5);o.b5=W9('Mira',c=>f7ArcBudget(c));o.book5=ch('Mira').spellcasting.firstLevelSpells.concat(ch('Mira').spellcasting.secondLevelSpells,ch('Mira').spellcasting.thirdLevelSpells||[]).length;o.prep=W9('Mira',c=>lvPrepN(c.character,5));o.intm=ch('Mira').abilityScores.int.modifier;
  o.vf=ch('Vex').features.filter(f=>/Invocation/.test(f.name)).map(f=>f.name+':'+f.status);o.sf=ch('Seren').features.filter(f=>f.lvl>=4).map(f=>f.name+':'+f.status);o.af=ch('Ash').features.filter(f=>f.lvl>=4).map(f=>f.name+':'+f.status);
  o.dm=pyNowText(c)+' '+dmStateText(c.state);return o});
ck(!r.inv2.includes('One with Shadows')&&!r.inv2.includes('Thirsting Blade'),'Level 2 invocation list does not offer the level 5 ones',JSON.stringify(r.inv2),'warlock');
ck(r.inv5.some(x=>/^Thirsting Blade\|$/.test(x))&&r.inv5.some(x=>/^Mire the Mind\|$/.test(x))&&r.inv5.some(x=>/^Sign of Ill Omen\|$/.test(x))&&r.inv5.some(x=>/^One with Shadows\|$/.test(x))&&r.inv5.some(x=>/^Book of Ancient Secrets\|Needs Pact of the Tome/.test(x))&&r.auto5[0]==='Thirsting Blade','Level 5: a third invocation; Thirsting Blade and One with Shadows open, Mire the Mind and Sign of Ill Omen open too (3rd-level spells are in); Auto-level picks Thirsting Blade for a blade warlock',JSON.stringify(r.inv5),'warlock');
ck(r.vf.filter(x=>/^Eldritch Invocation: /.test(x)).length===3&&r.vf.includes('Eldritch Invocation: Thirsting Blade:auto'),'Warlock 5 has three invocations',JSON.stringify(r.vf),'warlock');
ck(r.b4===2&&r.b5===3&&r.book4===r.book3+2&&r.book5===r.book4+2&&r.prep===r.intm+5,'Wizard: Arcane Recovery 2 slot levels at 4, 3 at 5; two spellbook spells per level ('+r.book3+' → '+r.book4+' → '+r.book5+'); prepares Intelligence + 5 = '+r.prep,JSON.stringify(r),'wizard');
ck(r.sf.some(x=>/^Oath Spells \(Devotion, 5th level\):auto/.test(x))&&r.af.some(x=>/^Spellcasting: 2nd-level slots:auto/.test(x)),'Paladin and Ranger 5: their spellcasting features are in (from the last round)',JSON.stringify([r.sf,r.af]),'core');

/* ===== Arcane Recovery with a 3rd-level slot ===== */
r=await E(async()=>{const c=DM.cur;return W9('Mira',c=>{const st=c.state,F=dmFeat(c),o={};st.slots.used=2;st.slots2.used=1;st.slots3.used=1;F.arcane=true;st.arcOpen=true;
  o.over=f7ArcApply(c,'_',{3:1,1:1});o.ok=f7ArcApply(c,'_',{3:1});o.after=[st.slots.used,st.slots2.used,st.slots3.used,F.arcane];o.again=(F.arcane=false,f7ArcWhy(c));
  /* the Auto path (no popup) takes the highest spent slot first */
  st.slots.used=2;st.slots2.used=1;st.slots3.used=1;F.arcane=true;o.auto=lvRecover(c,3);o.after2=[st.slots.used,st.slots2.used,st.slots3.used];
  st.slots3.used=1;F.arcane=true;st.arcOpen=true;F7.arcPick=null;f7ArcOpen(c,'_');o.pick=JSON.stringify(F7.arcPick);o.html=/3rd-level slots spent: 1/.test(f7ArcHTML(c,'_'));popClose({now:true});return o})});
ck(/That is 4 slot levels; Arcane Recovery allows 3/.test(r.over)&&!r.ok&&r.after[2]===0&&r.after[3]===false,'Arcane Recovery at level 5: a 3rd + 1st (4 slot levels) is refused; one 3rd-level slot (3) is recovered; then it is used for the day',JSON.stringify(r),'wizard');
ck(/one 3rd-level slot/.test(r.auto)&&r.after2[2]===0&&r.pick==='{"1":0,"2":0,"3":1}'&&r.html,'The popup offers 3rd-level slots and picks the 3rd-level one first; the Auto path does the same',JSON.stringify(r),'wizard');

/* ===== Thirsting Blade in a fight ===== */
await E(async()=>{const c=DM.cur;c.settings.difficulty='hard';await fight([{type:'orc'},{type:'bandit'},{type:'guard'},{type:'cultist'}]);const cb=c.combat;cb.foes.forEach(f=>{f.hp=f.max=60});place('Mira',0,2);place('Vex',0,4);place('Seren',0,6);place('Ash',0,8)});
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Vex');Object.assign(cb.pc,cbFresh(c));if(!f8PactAtk(c))f8Summon(c,'Longsword');Object.assign(cb.pc,cbFresh(c));foeAt('e1',1,4);const w=f8PactAtk(c).name,i=LL();
  Q(15,4,12,5);const e1=cbAttack(c,w,'e1','normal','action');const xa=cb.pc.xa;const e2=cbAttack(c,w,'e1','normal','action');
  Object.assign(cb.pc,cbFresh(c));const other=c.character.attacks.find(a=>!a.pact&&a.name!=='Unarmed Strike');let e3='',xb=0;if(other){Q(15,4);e3=cbAttack(c,other.name,'e1','normal','action');xb=cb.pc.xa||0}
  return {w,e1,e2,xa,L:lines(i),e3,xb,other:other&&other.name}});
ck(!r.e1&&!r.e2&&r.xa===1&&r.L.filter(t=>/with Longsword \(pact\): d20/.test(t)).length===2&&(!r.other||r.xb===0),'Thirsting Blade: two attacks with the pact weapon, each rolled; another weapon gets only one'+(r.other?' ('+r.other+')':''),r.L.join(' | '),'warlock');
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
