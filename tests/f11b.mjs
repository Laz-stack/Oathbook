/* Leveling part 5 (b): Paladin, Ranger, and the casters' core numbers at levels 4 and 5 */
import {f2Open} from './f2_head.mjs';
const H=[['human','paladin',{str:15,dex:10,con:13,int:8,wis:12,cha:14},'Seren'],['elf','ranger',{str:12,dex:15,con:13,int:10,wis:14,cha:8},'Ash'],['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['human','warlock',{str:10,dex:14,con:13,int:8,wis:12,cha:15},'Vex']];
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:H});
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2200):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
let r=await E(async()=>{window.lvTo=async(Lmax,over)=>{const c=DM.cur;c.party.members.forEach(m=>m.control='manual');
    for(let L=lvLevel(c)+1;L<=Lmax;L++){lvGiveXp(c,LV_XP[L]-lvXp(c),'test');lvStart(c);await W(10);
      for(let k=0;k<6;k++){const id=lvCur(c);if(!id)break;const pl=lvPlan(c,id);pl.picks=lvAuto(c,id,L);if(over)over(pbName(c,id),L,pl.picks,id);c.party.lvl.step=lvSteps(c,id).length-1;lvConfirm(c);await W(20)}
      await idle();popClose({now:true})}
    pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax});dmSave()};
  window.LL=()=>{window.CAPL=window.CAPL||[];return window.CAPL.length};window.lines=(i,re)=>(window.CAPL||[]).slice(i).filter(t=>!re||re.test(t));
  ch('Vex').spellcasting.cantrips=['Eldritch Blast','Chill Touch'];
  await lvTo(3);const c=DM.cur,o={dc3:ch('Mira').spellcasting.saveDC,pdc3:ch('Seren').spellcasting.saveDC};
  lvGiveXp(c,LV_XP[4]-lvXp(c),'test');o.k4=lvChoices(c,nm('Mira'),4,{}).map(x=>x.key+':'+x.n);o.k4r=lvChoices(c,nm('Ash'),4,{}).map(x=>x.key+':'+x.n);
  await lvTo(4);lvGiveXp(c,LV_XP[5]-lvXp(c),'test');const ch5=lvChoices(c,nm('Mira'),5,{});o.book=(ch5.find(x=>x.key==='book')||{opts:[]}).opts.filter(x=>/3rd level/.test(x.sub)).map(x=>x.v+'|'+x.dis).slice(0,3);
  o.k5w=lvChoices(c,nm('Vex'),5,{}).map(x=>x.key+':'+x.n);
  await lvTo(5);const S=n=>pbSt(c,nm(n));
  o.slots={Seren:[S('Seren').slots,S('Seren').slots2,S('Seren').slots3],Ash:[S('Ash').slots,S('Ash').slots2],Mira:[S('Mira').slots,S('Mira').slots2,S('Mira').slots3],Vex:S('Vex').slots};
  o.dc5=ch('Mira').spellcasting.saveDC;o.pdc5=ch('Seren').spellcasting.saveDC;o.oath=ch('Seren').spellcasting.secondLevelSpells.filter(s=>s.always).map(s=>s.name);o.sf=ch('Seren').features.filter(f=>f.lvl>=4).map(f=>f.name);
  o.ash=lvKnownNames(ch('Ash')).length;o.cant=ch('Mira').spellcasting.cantrips.length;o.vf=ch('Vex').features.filter(f=>f.lvl>=4).map(f=>f.name+':'+f.status);
  o.txt=dmStateText(c.state)+'\n'+pyNowText(c);return o});
ck(r.k4.includes('asi:1')&&r.k4.includes('cant:1')&&r.k4.some(x=>/^book:2/.test(x))&&r.k4r.includes('asi:1')&&!r.k4r.some(x=>/^cant/.test(x)),'Level-up screen at 4: Wizard gets ASI, a new cantrip and two spellbook spells; Ranger gets ASI (no cantrips)',JSON.stringify([r.k4,r.k4r]),'core');
ck(r.book.length===3&&r.book.every(x=>/\|$/.test(x)),'At level 5 the spellbook picker offers 3rd-level wizard spells (open since the 3rd-level spells round: '+r.book.map(x=>x.split('|')[0]).join(', ')+'…)',JSON.stringify(r.book),'slots');
ck(r.slots.Mira[0].max===4&&r.slots.Mira[1].max===3&&r.slots.Mira[2]&&r.slots.Mira[2].max===2,'Wizard 5 slots: 4 / 3 / 2 (two 3rd-level slots)',JSON.stringify(r.slots.Mira),'slots');
ck(r.slots.Seren[0].max===4&&r.slots.Seren[1].max===2&&!r.slots.Seren[2]&&r.slots.Ash[0].max===4&&r.slots.Ash[1].max===2,'Paladin and Ranger 5 slots: 4 / 2',JSON.stringify([r.slots.Seren,r.slots.Ash]),'slots');
ck(r.slots.Vex.max===2&&r.slots.Vex.lvl===3&&r.vf.some(x=>/Pact Magic \(3rd-level slots\):auto/.test(x)),'Warlock 5: two pact slots, now 3rd level',JSON.stringify([r.slots.Vex,r.vf]),'slots');
ck(r.dc5===r.dc3+1+(0)||r.dc5===r.dc3+2,'Spell save DC follows proficiency (Wizard DC '+r.dc3+' → '+r.dc5+', with the Intelligence increase from the ASI)',JSON.stringify([r.dc3,r.dc5]),'pb');
ck(r.pdc5>=r.pdc3+1&&r.oath.includes('Lesser Restoration')&&r.oath.includes('Zone of Truth')&&r.sf.includes('Extra Attack'),'Paladin 5: DC '+r.pdc3+' → '+r.pdc5+', Oath spells Lesser Restoration and Zone of Truth always prepared, Extra Attack',JSON.stringify([r.oath,r.sf]),'paladin');
ck(r.ash===4,'Ranger 5 knows 4 spells',String(r.ash),'ranger');
ck(/3rd-level/.test(r.txt)&&/party level 5/.test(r.txt),'The Dungeon Master is told level 5 and the 3rd-level slots',r.txt.split('\n').filter(l=>/level|slot/i.test(l)).join(' | ').slice(0,600),'dm');

/* ===== fights: cantrip scaling, Eldritch Blast beams, a 3rd-level slot, Smite and Extra Attack for the Paladin ===== */
await E(async()=>{const c=DM.cur;c.settings.difficulty='hard';await fight([{type:'orc'},{type:'bandit'},{type:'guard'},{type:'cultist'}]);const cb=c.combat;cb.foes.forEach(f=>{f.hp=f.max=60});place('Seren',0,2);place('Ash',0,4);place('Mira',0,6);place('Vex',0,8)});
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Mira');Object.assign(cb.pc,cbFresh(c));const f=cb.foes[0];foeAt(f.id,4,6);const i=LL();Q(15,7,6);f3Pick(c,'Fire Bolt');DM.cui.targets=[f.id];cbUi('cbgo',{});const L1=lines(i);
  Object.assign(cb.pc,cbFresh(c));const j=LL();Q(1,1,1,1,1,1,1,1,1,1);f3Pick(c,'Magic Missile');DM.cui.lv=3;DM.cui.targets=[f.id];cbUi('cbgo',{});const L2=lines(j);return {L1,L2,s3:c.state.slots3}});
ck(r.L1.some(t=>/Fire Bolt.*2d10 \[7, 6\]/.test(t)),'Cantrip scaling: Fire Bolt deals 2d10 at character level 5',r.L1.join(' | '),'cantrip');
ck(r.L2.some(t=>/3rd-level slot, 1 left/.test(t))&&r.L2.some(t=>/five glowing darts/.test(t))&&r.s3.used===1,'A 3rd-level slot upcasts Magic Missile (5 darts)',r.L2.join(' | '),'slots');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Vex');Object.assign(cb.pc,cbFresh(c));const f=cb.foes[1];foeAt(f.id,4,8);const i=LL();Q(15,4,16,5);f3Pick(c,'Eldritch Blast');DM.cui.targets=[f.id];cbUi('cbgo',{});return {L:lines(i),err:DM.cuiErr}});
ck(r.L.filter(t=>/spell attack d20 \[1[56]\]/.test(t)).length===2&&r.L.some(t=>/second beam/.test(t)),'Eldritch Blast at level 5: two beams, two separate attack rolls (15, then 16)',r.L.join(' | '),'cantrip');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Seren');Object.assign(cb.pc,cbFresh(c));const f=cb.foes[2];foeAt(f.id,1,2);const w=c.character.attacks[0].name,i=LL();Q(15,4,12,4);cbAttack(c,w,f.id,'normal','action');const ask=cb.pc.ask&&cb.pc.ask.kind;if(ask)pxsAct('popxf2ans',{v:'2'});
  const e2=cbAttack(c,w,f.id,'normal','action');if(cb.pc.ask)pxsAct('popxf2ans',{v:'no'});return {L:lines(i),ask,e2}});
ck(r.ask==='smite'&&r.L.some(t=>/Divine Smite \(2nd-level slot/.test(t)&&/3d8/.test(t))&&!r.e2&&r.L.filter(t=>/with .*: d20/.test(t)).length===2,'Paladin 5: Divine Smite with a 2nd-level slot (3d8) and a second attack from Extra Attack',r.L.join(' | '),'paladin');
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
