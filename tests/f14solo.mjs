/* 3rd-level areas with one hero (no party): Spirit Guardians, Magic Circle, Stinking Cloud on yourself */
import {f13Open} from './f13_head.mjs';
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,1800):''));if(!ok)bad++};
const {b,p,errs,URL}=await f13Open(5,[['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda']]);
let r=await p.evaluate(async()=>{await lvTo(5);const c=DM.cur;set3('Hilda',['Spirit Guardians','Magic Circle']);const e=f14CircleCast(c,'_','undead');
  c.settings.difficulty='hard';PLAN=()=>({action:'hold',move:'hold'});cbBegin(c,{terrain:'open',enemies:[{type:'skeleton'},{type:'bandit'}]});await idle();const cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);
  window.toPc=async()=>{for(let g=0;g<40;g++){if(cb.prompt){cbUi('cbno',{});await idle();continue}if(cb.cur==='pc')break;cbRun(c);await idle()}};await toPc();
  const z=f6Zs(c,'circle')[0];return {e,pc:pbCb(c),z:z&&{t:z.t,n:z.cells.length,by:z.by}}});
ck(!r.e&&!r.pc&&r.z&&r.z.t==='undead'&&r.z.by==='_','solo cleric: Magic Circle cast before the fight surrounds her when the fight starts',JSON.stringify(r));
r=await p.evaluate(async()=>{const c=DM.cur,cb=c.combat;window.CAPL=[];cb.map.pc={x:2,y:4};cb.map.zones=[];cb.foes.forEach((f,k)=>{f.hp=f.max=60;f.x=4+k;f.y=4;f.alt=0});Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;
  f3Pick(c,'Spirit Guardians');cbUi('cbgo',{});const a={e:DM.cuiErr,n:f6Zs(c,'sg').length};F2.q=[1,4,4,4,1,4,4,4];cbUi('cb',{v:'end'});await toPc();a.L=CAPL.filter(t=>/Spirit Guardians:/.test(t));a.hp=cb.foes.map(f=>f.hp);
  a.before=f6Zs(c,'sg')[0].cells.includes(0);a.mv=cbMoveLeft(c);const e=cbMapPcMove(c,0,2);a.e2=e;a.pos=JSON.stringify(cb.map.pc);a.fp=f6Zs(c,'sg')[0].fpos;a.cells=f6Zs(c,'sg')[0].cells.includes(0);return a});
const cnt=n=>r.L.filter(t=>t.includes(n+' starts its turn')).length;
ck(!r.e&&r.n===1&&cnt('Bandit')>=1&&cnt('Bandit')===cnt('Skeleton')&&r.hp.every(h=>h<60)&&!r.e2&&!r.before&&r.cells,'solo: Spirit Guardians hits both enemies once each time their turns start, and the aura moves when she walks',JSON.stringify(r));
r=await p.evaluate(()=>{const c=DM.cur,cb=c.combat;cb.map.zones.push({id:'zs',k:'stink',cells:[cb.map.pc.y*cb.map.w+cb.map.pc.x],by:'x',conc:false,dc:15});F2.q=[3,2];fxPcTurnStart(c);const o=cbFresh(c);const L=CAPL.filter(t=>/Stinking/.test(t));cbEndTurn&&0;return {L,act:o.act}});
ck(r.act&&r.L.some(t=>/Stinking Cloud: you start the turn in the cloud: Constitution save \(Stinking Cloud\): d20 with advantage \[3, 2\].*FAILURE/.test(t)),'solo: starting a turn in a Stinking Cloud: Constitution save (advantage for a dwarf), failed: no action this turn',JSON.stringify(r));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');await b.close();process.exit(bad?1:0);
