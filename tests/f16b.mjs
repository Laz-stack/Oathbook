/* Enemy actions with one hero, the Dungeon Master's ambush, and 4 heroes against 8 enemies on Auto */
import {f13Open} from './f13_head.mjs';
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2000):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
/* --- one hero --- */
{const {b,p,errs}=await f13Open(5,[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram']]);const E=(f,a)=>p.evaluate(f,a);
let r=await E(async()=>{await lvTo(3);const c=DM.cur;c.settings.difficulty='hard';PLAN=()=>({action:'hold',move:'hold'});F2.q=[10,10,10,20,20];cbBegin(c,{terrain:'open',enemies:[{type:'giantspider'},{type:'hellhound'}],surprise:'enemies',app:true});await idle();popClose({now:true});
  const cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);window.CAPL=window.CAPL||[];const a={pc:pbCb(c),surp:JSON.stringify(cb.surp16),fx:!!cb.fx.surp16,react:cb.react};
  window.toPc=async()=>{for(let g=0;g<40;g++){if(cb.prompt){cbUi('cbno',{});await idle();continue}if(cb.cur==='pc')break;cbRun(c);await idle()}};await toPc();
  a.turn=[cb.pc.act,cb.pc.bonus,cbMoveLeft(c)];const i=CAPL.length;cbUi('cb',{v:'end'});
  /* the spider webs; the hound breathes */
  cb.map.pc={x:1,y:4};const sp=cb.foes.find(f=>f.key==='giantspider'),hh=cb.foes.find(f=>f.key==='hellhound');sp.x=7;sp.y=4;hh.x=3;hh.y=4;sp.rc={};hh.rc={};c.state.hp=200;c.state.hpMax=200;
  PLAN=()=>({action:'hold',move:'hold'});const go=f=>{cb.cur=f.id;cb.plans[f.id]={action:'attack',attack:'Bite',move:'hold'};return cbFoeTurn(c,f)};c.state.cond=[];delete cb.fx.sweb16;F2.q=[15];go(sp);F2.q=[5,5,5,5,5,5,3];go(hh);cb.cur='pc';
  a.L=CAPL.slice(i).filter(t=>/Web|Fire Breath|surprised|spider|webbing/i.test(t));a.cond=c.state.cond.slice();
  a.list=f2List(c).filter(x=>x.k==='swebfree').length;return a});
ck(!r.pc&&/"side":"enemies","ids":\["_"\]/.test(r.surp)&&r.fx&&r.react&&r.turn.join()==='true,true,0','One hero: the ambushers’ Stealth beats her passive Perception: surprised, no reaction, and her first turn has no action, bonus action or movement',JSON.stringify(r),'solo');
ck(r.L.some(t=>/Giant spider attacks you with Web.*you are caught in sticky webbing|are caught in sticky webbing/.test(t))&&r.L.some(t=>/Hell hound uses Fire Breath/.test(t))&&r.cond.includes('restrained')&&r.list===1,'One hero: the spider webs her (restrained, Break free in Features) and the hound breathes fire',JSON.stringify(r),'solo');
console.log('errors',JSON.stringify(errs));if(errs.length)bad++;await b.close()}
/* --- the Dungeon Master sets an ambush; four heroes against eight enemies --- */
{const {b,p,errs}=await f13Open(7);const E=(f,a)=>p.evaluate(f,a);
let r=await E(async()=>{await lvTo(3);window.CAPL=window.CAPL||[];const c=DM.cur;c.settings.difficulty='hard';const old=DM.fn.json;
  DM.fn.json=async prompt=>{PROMPTS.push(prompt);if(DM.cur.combat)return old(prompt);return {narration:'Shapes leap from the dark!',roll:null,combat:{terrain:'forest',difficulty:'hard',theme:'goblins',surprise:'enemies'},changes:[],suggestions:[],summary:'s'}};
  PROMPTS.length=0;dmSend('We camp for the night.');await idle();DM.fn.json=old;popClose({now:true});const cb=c.combat;return {s:cb&&cb.surp16,L:CAPL.filter(t=>/Ambush!/.test(t)),p:/"surprise":"enemies"/.test(PROMPTS[0]||'')}});
ck(r.s&&r.s.side==='enemies'&&r.L.length===1&&r.p,'The Dungeon Master asks for an ambush ("surprise":"enemies"): the app rolls it at the start of the app-chosen fight',JSON.stringify(r),'dm');
r=await E(async()=>{const c=DM.cur;if(c.combat){c.combat.foes.forEach(f=>{f.status='dead'});cbFinish(c,'victory');await idle();popClose({now:true})}
  pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hpBase0=s.hpMax;s.hpMax=s.hp=300;s.cond=[];s.death={s:0,f:0,stable:false,dead:false}});c.party.members.forEach(m=>m.control='manual');PLAN=null;
  const i=LL();cbBegin(c,{terrain:'open',enemies:['gnoll','goblin','orc','banditcaptain','giantspider','bugbear','hellhound','hobgoblin'].map(type=>({type})),surprise:'enemies'});await idle();popClose({now:true});
  c.party.members.forEach(m=>m.control='auto_rules');for(let g=0;g<500&&c.combat&&c.combat.round<4;g++){const cb2=c.combat;if(cb2.prompt){cbUi('cbno',{});await idle();continue}if(cb2.cur==='pc'&&!cb2.autoHold){cbUi('cb',{v:'end'});await idle();continue}if(cb2.autoHold){pbAutoGo(c,false);await idle();continue}pbRun(c);await idle();await W(5)}
  const L=lines(i);c.party.members.forEach(m=>m.control='manual');pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hpMax=s.hpBase0;s.hp=Math.min(Math.max(1,s.hp),s.hpMax);delete s.hpBase0});
  return {n:L.length,amb:L.some(t=>/Ambush!/.test(t)),order:(L.find(t=>/Turn order/.test(t))||'').split('→').length,feats:['Rampage','Nimble Escape','Aggressive','Parry','Web','Fire Breath','recharge','Surprise Attack'].filter(k=>L.some(t=>t.includes(k))),round:c.combat?c.combat.round:'over'}});
ck(r.amb&&r.order===12&&r.n>40,'4 heroes against 8 enemies (all the new abilities), an ambush, three rounds on Auto: no errors; seen in the log: '+r.feats.join(', '),JSON.stringify(r),'group');
console.log('errors',JSON.stringify(errs));if(errs.length)bad++;await b.close()}
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log(bad?'FAILS '+bad:'ALL OK');process.exit(bad?1:0);
