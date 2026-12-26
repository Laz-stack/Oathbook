/* Enemy spellcasting with one hero (Counterspell and Hellish Rebuke on the solo screen), and 4 heroes against 8 enemies with casters on Auto */
import {f13Open} from './f13_head.mjs';
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2400):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
/* --- one hero: a tiefling warlock with Counterspell and Hellish Rebuke --- */
{const {b,p,errs}=await f13Open(5,[['tiefling','warlock',{str:8,dex:14,con:14,int:10,wis:12,cha:15},'Vex']]);const E=(f,a)=>p.evaluate(f,a);
let r=await E(async()=>{await lvTo(5);const c=DM.cur;const sp=c.character.spellcasting;set3('Vex',['Counterspell']);if(!(sp.firstLevelSpells||[]).some(s=>s.name==='Hellish Rebuke'))(sp.firstLevelSpells=sp.firstLevelSpells||[]).push({name:'Hellish Rebuke',prepared:true});
  PLAN=()=>({action:'hold',move:'hold'});cbBegin(c,{terrain:'open',enemies:[{type:'acolyte'},{type:'priest'}],app:true});await idle();popClose({now:true});const cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);window.CAPL=window.CAPL||[];
  cb.map.pc={x:1,y:4};const ac=cb.foes[0],pr=cb.foes[1];ac.x=7;ac.y=4;pr.x=7;pr.y=7;cb.foes.forEach(f=>{f.hp=f.max=40});c.state.hp=c.state.hpMax=60;
  const go=(f,a)=>{cb.cur=f.id;cb.react=false;cb.plans[f.id]={action:'attack',attack:a,move:'hold'};return cbFoeTurn(c,f)};
  const a={pc:pbCb(c),know:cbKnows(c,'Counterspell'),slot:JSON.stringify(c.state.slots)};
  /* the acolyte's Sacred Flame (a cantrip: no Counterspell question) hurts her: Hellish Rebuke is offered */
  let i=CAPL.length;F2.q=[3,6];const r1=go(ac,'Club');render(false);a.k1=cb.prompt&&cb.prompt.kind;a.ui1=(document.querySelector('.pxcbfoot')||{}).textContent||'';
  F2.q=[2,5,5,5];cbUi('cbyes',{});await idle();a.L1=CAPL.slice(i);
  /* the priest's Guiding Bolt (1st level): Counterspell is offered on the solo screen */
  i=CAPL.length;ac.hp=40;cb.react=false;const r2=go(pr,'Mace');render(false);a.k2=cb.prompt&&cb.prompt.kind;a.ui2=(document.querySelector('.pxcbfoot')||{}).textContent||'';
  cbUi('cbyes',{});await idle();a.L2=CAPL.slice(i);const n2=a.L2.findIndex((t,k)=>k>0&&/ casts /.test(t)&&!/Counterspell/.test(t));if(n2>0)a.L2=a.L2.slice(0,n2);a.slot2=JSON.stringify(c.state.slots);a.react=cb.react;return a});
ck(!r.pc&&r.know&&r.k1==='rebuke'&&r.L1.some(t=>/Sacred Flame on you: Dexterity save .*\[3\].*FAILURE, 1d8 \[6\] = 6 radiant/.test(t))&&r.L1.some(t=>/Hellish Rebuke at Acolyte/.test(t)),'One hero: the acolyte’s Sacred Flame hurts her (her own save, 3, fails); Hellish Rebuke is offered and burns the acolyte',JSON.stringify(r).slice(0,1600),'solo');
ck(r.k2==='f2cs'&&/Priest is casting Guiding Bolt \(1st level\) at you\. Counterspell: the spell fails/.test(r.ui2)&&r.L2.some(t=>/You cast Counterspell \(reaction, 3rd-level slot, \d left\) on Priest’s Guiding Bolt \(1st level\).*fails/.test(t))&&!r.L2.some(t=>/attacks you with Guiding Bolt/.test(t)),'One hero: Counterspell question on the solo screen for the priest’s Guiding Bolt; she counters it (pact slot spent)',r.ui2+' || '+r.L2.join(' | ')+' '+r.slot2,'solo');
console.log('errors',JSON.stringify(errs));if(errs.length)bad++;await b.close()}

/* --- four heroes against eight enemies with three casters, on Auto --- */
for(const mode of ['auto_rules','auto_ai']){const {b,p,errs}=await f13Open(mode==='auto_rules'?7:11);const E=(f,a)=>p.evaluate(f,a);
let r=await E(async(mode)=>{await lvTo(5);window.CAPL=window.CAPL||[];const c=DM.cur;c.settings.difficulty='hard';set3('Mira',['Counterspell','Fireball','Dispel Magic']);
  pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hpBase0=s.hpMax;s.hpMax=s.hp=200;s.cond=[];s.death={s:0,f:0,stable:false,dead:false}});c.party.members.forEach(m=>m.control='manual');PLAN=null;
  const i=LL();cbBegin(c,{terrain:'open',enemies:['priest','druid','acolyte','acolyte','bandit','thug','guard','bandit'].map(type=>({type}))});await idle();popClose({now:true});
  c.combat.foes.forEach(f=>{f.hp=f.max=f.max*6});
  c.party.members.forEach(m=>m.control=mode);for(let g=0;g<700&&c.combat&&c.combat.round<6;g++){const cb2=c.combat;if(cb2.prompt){cbUi('cbno',{});await idle();continue}if(cb2.cur==='pc'&&!cb2.autoHold&&pbTurnCtl(c,cb2.mount)==='manual'){cbUi('cb',{v:'end'});await idle();continue}if(cb2.autoHold){pbAutoGo(c,false);await idle();continue}pbRun(c);await idle();await W(5)}
  const L=lines(i);const cb=c.combat;const sl=cb?cb.foes.filter(f=>f.sl17).map(f=>f.name+' '+JSON.stringify(f.sl17)):[];
  return {n:L.length,casts:[...new Set(L.filter(t=>/ casts [A-Z]/.test(t)&&!/^(You|Mira|Hilda|Sora|Pip)/.test(t)).map(t=>t.replace(/^.*? casts ([A-Za-z ]+?)( at| on| as|\s\(|\.).*$/,'$1')))],cs:L.filter(t=>/casts Counterspell/.test(t)),round:cb?cb.round:'over',sl,prompts:L.filter(t=>/Counterspell for/.test(t)).length}},mode);
ck(r.n>60&&r.casts.length>=3&&r.cs.length>=1,'4 heroes ('+mode+') against 8 enemies with a priest, a druid and two acolytes, five rounds: no errors; enemy spells seen: '+r.casts.join(', ')+'; the Auto wizard counters '+r.cs.length+' time(s) by itself',JSON.stringify(r).slice(0,1800),'group');
console.log('errors',JSON.stringify(errs));if(errs.length)bad++;await b.close()}
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log(bad?'FAILS '+bad:'ALL OK');process.exit(bad?1:0);
