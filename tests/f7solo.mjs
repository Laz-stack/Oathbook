/* sorcerer and wizard features with one hero (no party) */
import {f2Open} from './f2_head.mjs';
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,1500):''));if(!ok)bad++};
let {b,p,errs}=await f2Open({seed:5,heroes:[['human','sorcerer',{str:8,dex:14,con:13,int:10,wis:12,cha:15},'Sora']]});
let r=await p.evaluate(async()=>{await lv3((n,L,pk)=>{if(L===3)pk.meta=['Twinned Spell','Empowered Spell']});const c=DM.cur,sp=c.character.spellcasting;sp.cantrips=['Fire Bolt','Ray of Frost'];
  c.settings.difficulty=Object.keys(DM_BUDGET).sort((a,b)=>DM_BUDGET[b]-DM_BUDGET[a])[0];PLAN=()=>({action:'hold',move:'hold'});cbBegin(c,{terrain:'open',enemies:[{type:'bandit'},{type:'goblin'}]});await idle();const cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);for(let g=0;g<20&&cb.cur!=='pc';g++){cbRun(c);await idle()}
  window.CAPL=[];cb.map.pc={x:1,y:4};cb.foes.forEach((f,k)=>{f.hp=f.max=60;f.x=4+k;f.y=4+k;f.alt=0});Object.assign(cb.pc,cbFresh(c));
  const kn=f7Known(c);f3Pick(c,'Fire Bolt');Object.assign(DM.cui,{targets:[cb.foes[0].id],mm:{k:'Twinned Spell',twin:cb.foes[1].id,emp:true}});cbUi('cbgo',{});const e=DM.cuiErr;const L=CAPL.slice();
  Object.assign(cb.pc,cbFresh(c));c.state.slots.used=1;dmFeat(c).sp=0;const fl=f2Use(c,'flex',{v:'s1'});return {kn,e,L:L.filter(t=>/Fire Bolt|Metamagic/.test(t)),sp:f7SP(c),fl,bonus:cb.pc.bonus}});
console.log('  '+r.L.join('\n  ').slice(0,900));
ck(r.kn.join()==='Empowered Spell,Twinned Spell'&&!r.e&&r.L.filter(t=>/Fire Bolt/.test(t)).length===2&&r.L.some(t=>/Twinned Spell .* \+ Empowered Spell/.test(t)),'solo sorcerer: Metamagic picked at level-up; Twinned + Empowered Fire Bolt hits two enemies',JSON.stringify(r));
ck(!r.fl&&r.sp===1&&r.bonus,'solo sorcerer: Flexible Casting in a fight (slot → 1 point, bonus action)',JSON.stringify(r));
await b.close();
({b,p,errs}=await f2Open({seed:6,heroes:[['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira']]}));
r=await p.evaluate(async()=>{await lv3();const c=DM.cur;c.state.slots.used=2;c.state.slots2.used=1;c.state.rest=false;cbShortRest(c);await idle();render(false);await W(40);if(!document.querySelector('#ddpop .f7arcpop')){popClose({now:true});await W(30);render(false);await W(40)}
  const open=!!document.querySelector('#ddpop .f7arcpop');const pick=JSON.stringify(F7.arcPick);pxsAct('popxf7arcgo',{});await W(20);return {open,pick,s:[c.state.slots.used,c.state.slots2.used,dmFeat(c).arcane]}});
ck(r.open&&r.pick==='{"1":0,"2":1,"3":0}'&&r.s[1]===0&&r.s[2]===false,'solo wizard: the Arcane Recovery popup opens after a short rest and recovers a 2nd-level slot',JSON.stringify(r));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');await b.close();process.exit(bad?1:0);
