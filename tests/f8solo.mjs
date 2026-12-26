/* warlock and Life cleric features with one hero (no party) */
import {f2Open} from './f2_head.mjs';
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,1500):''));if(!ok)bad++};
let {b,p,errs}=await f2Open({seed:5,heroes:[['human','warlock',{str:10,dex:14,con:13,int:8,wis:12,cha:15},'Vex']]});
let r=await p.evaluate(async()=>{const c=DM.cur;c.character.spellcasting.cantrips=['Eldritch Blast','Chill Touch'];
  await lv3((n,L,pk)=>{if(L===2)pk.inv=['Agonizing Blast','Repelling Blast'];if(L===3)pk.pact=['blade']});
  c.settings.difficulty=Object.keys(DM_BUDGET).sort((a,b)=>DM_BUDGET[b]-DM_BUDGET[a])[0];PLAN=()=>({action:'hold',move:'hold'});cbBegin(c,{terrain:'open',enemies:[{type:'bandit'},{type:'goblin'}]});await idle();const cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);for(let g=0;g<20&&cb.cur!=='pc';g++){cbRun(c);await idle()}
  window.CAPL=[];cb.map.pc={x:1,y:4};cb.foes.forEach((f,k)=>{f.hp=f.max=60;f.x=4+k;f.y=4+k;f.alt=0});Object.assign(cb.pc,cbFresh(c));const f=cb.foes[0];f.hp=3;
  F2.q=[15,4];f3Pick(c,'Eldritch Blast');Object.assign(DM.cui,{targets:[f.id]});cbUi('cbgo',{});const e=DM.cuiErr,L=CAPL.slice(),temp=c.state.temp;
  Object.assign(cb.pc,cbFresh(c));const e2=f2Use(c,'blade',{v:'Shortsword'});const atk=f8PactAtk(c);
  c.state.slots.used=2;const txt=dmStateText(c.state);cbFinish(c,'fled');await W(50);popClose({now:true});cbShortRest(c);return {e,L,temp,cha:cbMod(c,'cha'),e2,atk,su:c.state.slots.used,txt:pbOn(c)?'party':''}});
ck(!r.e&&r.L.some(t=>/\[4\] \+ \d Agonizing Blast/.test(t))&&r.temp===r.cha+3,'solo warlock: Agonizing Blast drops the foe; Dark One\'s Blessing gives '+r.temp+' temporary HP',JSON.stringify(r));
ck(!r.e2&&r.atk&&r.atk.name==='Shortsword (pact)'&&r.su===0,'solo warlock: pact weapon summoned; pact slots back after a short rest',JSON.stringify(r));
await b.close();
({b,p,errs}=await f2Open({seed:6,heroes:[['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda']]}));
r=await p.evaluate(async()=>{const c=DM.cur;c.settings.difficulty=Object.keys(DM_BUDGET).sort((a,b)=>DM_BUDGET[b]-DM_BUDGET[a])[0];PLAN=()=>({action:'hold',move:'hold'});cbBegin(c,{terrain:'open',enemies:[{type:'goblin'}]});await idle();const cb=c.combat;for(let g=0;g<20&&cb.cur!=='pc';g++){cbRun(c);await idle()}
  window.CAPL=[];Object.assign(cb.pc,cbFresh(c));c.state.hp=1;c.state.slots.used=0;F2.q=[5];f3Pick(c,'Cure Wounds');cbUi('cbgo',{});return {e:DM.cuiErr,L:CAPL.filter(t=>/Cure Wounds/.test(t)),hp:c.state.hp,w:cbMod(c,'wis')}});
ck(!r.e&&r.L.some(t=>/\[5\] \+ 3 Disciple of Life/.test(t))&&r.hp===1+5+3+r.w,'solo cleric: Cure Wounds on herself adds 3 for Disciple of Life (HP '+r.hp+')',JSON.stringify(r));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');await b.close();process.exit(bad?1:0);
