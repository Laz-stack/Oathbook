/* 3rd-level spells with one hero (no party) */
import {f13Open} from './f13_head.mjs';
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,1800):''));if(!ok)bad++};
const {b,p,errs,URL}=await f13Open(5,[['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira']]);
await p.evaluate(async()=>{await lvTo(5);const c=DM.cur;set3('Mira',['Fireball','Haste','Blink','Vampiric Touch','Hypnotic Pattern','Protection from Energy','Dispel Magic']);
  c.settings.difficulty='hard';PLAN=()=>({action:'hold',move:'hold'});cbBegin(c,{terrain:'open',enemies:[{type:'bandit'},{type:'guard'},{type:'orc'}]});await idle();const cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);for(let g=0;g<20&&cb.cur!=='pc';g++){cbRun(c);await idle()}
  window.toPc=async()=>{const c=DM.cur,cb=c.combat;for(let g=0;g<40;g++){if(cb.prompt){cbUi('cbno',{});await idle();continue}if(cb.cur==='pc')break;cbRun(c);await idle()}};
  window.CAPL=[];cb.map.pc={x:0,y:4};cb.foes.forEach((f,k)=>{f.hp=f.max=60;f.x=6+k%2;f.y=4+Math.floor(k/2);f.alt=0});Object.assign(cb.pc,cbFresh(c))});
let r=await p.evaluate(()=>{const c=DM.cur,cb=c.combat;F2.q=[3,3,3,3,3,3,3,3,1,1,1];f3Pick(c,'Fireball');DM.cui.area={pt:{x:6,y:4}};const i=CAPL.length;cbUi('cbgo',{});return {e:DM.cuiErr,L:CAPL.slice(i),hp:cb.foes.map(f=>f.hp),pc:pbCb(c)}});
ck(!r.e&&!r.pc&&r.hp.every(h=>h===36)&&r.L.some(t=>/You cast Fireball.*24 fire/.test(t)),'solo wizard: Fireball hits all three enemies (24 each)',JSON.stringify(r));
r=await p.evaluate(async()=>{const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;const ac=cbAC(c);f3Pick(c,'Haste');const i=CAPL.length;cbUi('cbgo',{});const a={e:DM.cuiErr,ac:[ac,cbAC(c)],L:CAPL.slice(i)};
  a.list=f2List(c).filter(x=>/^h13/.test(x.k)).length;cbEndConc(c,'test');a.leth=!!cb.fx.leth13;
  cbUi('cb',{v:'end'});for(let g=0;g<30&&cb.cur!=='pc';g++){cbRun(c);await idle()}a.pc=[cb.pc.act,cb.pc.bonus,cbMoveLeft(c)];a.L2=CAPL.slice(i).filter(t=>/Haste/.test(t));
  cbUi('cb',{v:'end'});for(let g=0;g<30&&cb.cur!=='pc';g++){cbRun(c);await idle()}a.pc2=[cb.pc.act,cbMoveLeft(c)>0,!!cb.fx.leth13];return a});
ck(!r.e&&r.ac[1]===r.ac[0]+2&&r.list===3&&r.leth&&r.pc.join()==='true,true,0'&&r.pc2.join()==='false,true,false'&&r.L2.some(t=>/Haste has worn off: You cannot move or act/.test(t)),'solo: Haste on yourself (+2 AC, the Haste actions); when it ends you lose your next turn, then act normally',JSON.stringify(r));
r=await p.evaluate(async()=>{const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;f3Pick(c,'Blink');cbUi('cbgo',{});const i=CAPL.length;F2.q=[18];const hp=c.state.hp;
  const n0=cb.foes.length;cb.foes.forEach((f,k)=>{f.x=1;f.y=3+k});PLAN=()=>({action:'attack',move:'hold'});cbUi('cb',{v:'end'});for(let g=0;g<30&&cb.cur!=='pc';g++){cbRun(c);await idle()}PLAN=()=>({action:'hold',move:'hold'});
  return {n0,L:CAPL.slice(i).filter(t=>/Blink|Ethereal|attacks/.test(t)),hp:[hp,c.state.hp]}});
const ri=r.L.findIndex(t=>/Blink: You return/.test(t));
ck(r.L.some(t=>/Blink: d20 \[18\] → You vanish into the Ethereal Plane/.test(t))&&r.L.some(t=>/cannot find you: you are on the Ethereal Plane/.test(t))&&ri>0&&!r.L.slice(0,ri).some(t=>/attacks you/.test(t)),'solo: Blink: on 18 you vanish; the enemies cannot find you; you return at the start of your turn',JSON.stringify(r));
r=await p.evaluate(async()=>{const c=DM.cur,cb=c.combat;PLAN=()=>({action:'hold',move:'hold'});await toPc();Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;c.state.hp=5;cb.foes.forEach(f=>{f.hp=Math.max(f.hp,40);f.status='active'});cb.foes[0].x=1;cb.foes[0].y=4;c.state.cond=[];F2.q=[18,6,6,6];f3Pick(c,'Vampiric Touch');DM.cui.targets=[cb.foes[0].id];const i=CAPL.length;cbUi('cbgo',{});
  const a={e:DM.cuiErr,hp:c.state.hp,L:CAPL.slice(i)};Object.assign(cb.pc,cbFresh(c));F2.q=[18,1,1,1];a.e2=f2Use(c,'vt13:'+cb.foes[0].id);a.hp2=c.state.hp;
  Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;f3Pick(c,'Protection from Energy');DM.cui.opt='cold';cbUi('cbgo',{});a.e3=DM.cuiErr;const h=c.state.hp;F2.q=[20];cbPcDamage(c,8,'cold',false);delete cb.fx.blink13;a.cold=h-c.state.hp;
  Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;f3Pick(c,'Dispel Magic');DM.cui.opt='ally';DM.cui.aids=['_'];const j=CAPL.length;cbUi('cbgo',{});a.e4=DM.cuiErr;a.L4=CAPL.slice(j);a.pfe=!!cb.fx.pfe13;a.conc=cb.conc;return a});
ck(!r.e&&r.hp===14&&!r.e2&&r.hp2===15&&!r.e3&&r.cold===4,'solo: Vampiric Touch (18 necrotic, heal 9) and again from Features; Protection from Energy halves cold (8 → 4)',JSON.stringify(r));
ck(!r.e4&&!r.pfe&&r.L4.some(t=>/Protection from Energy/.test(t)),'solo: Dispel Magic on yourself ends Protection from Energy',JSON.stringify(r));
r=await p.evaluate(()=>{const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));c.state.slots3.used=0;f3Pick(c,'Haste');cbUi('cbgo',{});cb.fx.blink13={left:4};dmSave();return JSON.stringify([cb.fx,cb.links,cb.conc])});
const snap=r;
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await p.evaluate(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(200);
r=await p.evaluate(()=>{const c=DM.cur,cb=c&&c.combat;return cb?{s:JSON.stringify([cb.fx,cb.links,cb.conc]),dm:f13DMText(c)}:{s:'',dm:''}});
ck(r.s===snap&&/hasted/.test(r.dm)&&/blinking/.test(r.dm),'solo: close and reopen mid-fight keeps Haste and Blink; the Dungeon Master is told',snap+'\n       '+JSON.stringify(r));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');await b.close();process.exit(bad?1:0);
