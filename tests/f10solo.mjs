/* save spells with one hero (no party), and typing a suggestion in the real cast card */
import {f2Open} from './f2_head.mjs';
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,1500):''));if(!ok)bad++};
const {b,p,errs}=await f2Open({seed:5,heroes:[['halfelf','bard',{str:8,dex:14,con:13,int:10,wis:12,cha:15},'Tam']]});
await p.evaluate(async()=>{await lv3();const c=DM.cur;c.character.spellcasting.secondLevelSpells=['Calm Emotions','Enthrall','Suggestion','Zone of Truth'].map(x=>({name:x,prepared:true}));
  c.settings.difficulty='hard';PLAN=()=>({action:'hold',move:'hold'});cbBegin(c,{terrain:'open',enemies:[{type:'bandit'},{type:'guard'}]});await idle();const cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);for(let g=0;g<20&&cb.cur!=='pc';g++){cbRun(c);await idle()}
  window.CAPL=[];cb.map.pc={x:1,y:4};cb.foes.forEach((f,k)=>{f.hp=f.max=40;f.x=3+k;f.y=4;f.alt=0});Object.assign(cb.pc,cbFresh(c));
  f3Pick(c,'Suggestion');DM.cui.targets=[cb.foes[0].id];render(false);await W(40);document.getElementById('f10sug').scrollIntoView({block:'center'})});
await p.fill('#f10sug','Run back to your camp and stay there');
await p.evaluate(()=>{F2.q=[1]});
await p.click('[data-act=cbgo]');await p.waitForTimeout(150);
let r=await p.evaluate(()=>{const c=DM.cur,f=c.combat.foes[0];return {fx:f.fx.sugg,L:CAPL.filter(t=>/Suggestion/.test(t))}});
ck(r.fx&&/Run back to your camp/.test(r.fx.text)&&r.L.some(t=>/Bandit Wisdom save: d20 \[1\]/.test(t)),'solo bard: typing a suggestion in the cast card and tapping Cast; the app rolls the Bandit’s save (1, fails)',JSON.stringify(r));
r=await p.evaluate(async()=>{const c=DM.cur,cb=c.combat;cbEndConc(c,'t');Object.assign(cb.pc,cbFresh(c));c.state.slots2.used=0;F2.q=[1,20];f3Pick(c,'Zone of Truth');DM.cui.area={pt:{x:3,y:4}};const i=CAPL.length;cbUi('cbgo',{});
  const z=f6Zs(c,'truth')[0];const txt=cbStateText(c);return {L:CAPL.slice(i),res:z&&z.res,txt:/Zone of Truth of you/.test(txt)||/Zone of Truth of /.test(txt)}});
ck(r.res&&Object.values(r.res).length>=2&&r.L.some(t=>/Zone of Truth/.test(t))&&r.txt,'solo bard: Zone of Truth rolls each enemy’s save (and Tam’s, inside the zone); the DM is told',JSON.stringify(r));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');await b.close();process.exit(bad?1:0);
