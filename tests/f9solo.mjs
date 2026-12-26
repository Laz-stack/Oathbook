/* Wild Shape with one hero (no party) */
import {f2Open} from './f2_head.mjs';
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,1500):''));if(!ok)bad++};
const {b,p,errs}=await f2Open({seed:5,heroes:[['human','druid',{str:10,dex:14,con:13,int:12,wis:15,cha:8},'Wren']]});
let r=await p.evaluate(async()=>{const c=DM.cur;lvGiveXp(c,LV_XP[2]-lvXp(c),'test');lvStart(c);await W(10);for(let k=0;k<3;k++){const id=lvCur(c);if(!id)break;const pl=lvPlan(c,id);pl.picks=lvAuto(c,id,2);c.party.lvl.step=lvSteps(c,id).length-1;lvConfirm(c);await W(20)}await idle();popClose({now:true});c.state.hp=c.state.hpMax;
  c.settings.difficulty=Object.keys(DM_BUDGET).sort((a,b)=>DM_BUDGET[b]-DM_BUDGET[a])[0];PLAN=()=>({action:'hold',move:'hold'});cbBegin(c,{terrain:'open',enemies:[{type:'bandit'},{type:'goblin'}]});await idle();const cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);for(let g=0;g<20&&cb.cur!=='pc';g++){cbRun(c);await idle()}
  window.CAPL=[];cb.map.pc={x:1,y:4};cb.foes.forEach((f,k)=>{f.hp=f.max=60;f.x=2+k;f.y=4+k;f.alt=0});Object.assign(cb.pc,cbFresh(c));
  const e=f2Use(c,'wshape',{v:'wolf'});render(false);await W(30);const tok=!!document.querySelector('.tok.f9ws svg[aria-label*="Wild Shape: Wolf"]');const top=(document.querySelector('.pxtop')||{}).textContent||'';
  const mods=cbPcAtkMods(c,cb.foes[0],false,'normal',null).adv;const hp0=c.state.ws.hp0;const t=cbPcDamage(c,14,'slashing',false);
  const o={e,tok,top:/11\/11/.test(top),pack:mods.some(x=>/Pack/.test(x)),t,hp:c.state.hp,hp0,ws:!!c.state.ws};
  cbFinish(c,'fled');await W(50);popClose({now:true});c.state.hp=c.state.hpMax;dmFeat(c).ws=1;f9Start(c,'panther');o.p=c.state.ws&&c.state.ws.k;
  visAct('cbcast',{s:'Produce Flame'});o.castErr=DM.err;DM.err='';const d=dmApply(c,[{op:'damage',amount:16,type:'slashing'}]);o.d=d.applied.join(' | ');o.hp2=c.state.hp;o.ws2=!!c.state.ws;o.txt=dmStateText(c.state);return o});
ck(!r.e&&r.tok&&r.top&&!r.pack&&!r.ws&&r.hp===r.hp0-3&&/extra 3 damage carries over/.test(r.t),'solo druid: wolf token and top bar HP 11/11; no Pack Tactics alone; 14 damage → 3 carries over',JSON.stringify(r));
ck(r.p==='panther'&&/cannot cast spells in Wild Shape/.test(r.castErr)&&/panther form drops to 0 HP\. .*extra 3 damage carries over/.test(r.d)&&!r.ws2&&r.hp2===r.hp0-3,'solo druid outside a fight: panther; casting refused; 16 damage from the Dungeon Master drops the panther (13 HP) and 3 carries over',JSON.stringify(r));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');await b.close();process.exit(bad?1:0);
