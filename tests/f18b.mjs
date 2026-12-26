/* Large enemies with one hero, and 4 heroes against 8 enemies (3 Large) on Auto */
import {f13Open} from './f13_head.mjs';
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2400):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const OVL=`window.overl=()=>{const c=DM.cur,cb=c.combat,M=cb.map,occ={},bad=[];cb.foes.filter(f=>(f.status==='active'||f.status==='surrendered')&&f.x!=null).forEach(f=>f18Sqs(f).forEach(q=>{const k=q.x+','+q.y;if(occ[k])bad.push(f.name+'/'+occ[k]+'@'+k);occ[k]=f.name;if(q.x<0||q.y<0||q.x>=M.w||q.y>=M.h)bad.push('off map '+f.name);else if(mapAt(M,q.x,q.y)==='#'||MAP_OBJ[mapAt(M,q.x,q.y)])bad.push('in a wall/object '+f.name+'@'+k)}));
 (pbCb(c)?pbIds(c).filter(id=>!pbDead(pbSt(c,id))).map(id=>[pbName(c,id),mapTok(c,id)]):[['you',mapTok(c,'pc')]]).forEach(([n,q])=>{const k=q.x+','+q.y;if(occ[k])bad.push(n+'/'+occ[k]+'@'+k);occ[k]=n});return bad}`;
/* --- one hero --- */
{const {b,p,errs}=await f13Open(5,[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram']]);const E=(f,a)=>p.evaluate(f,a);await E(OVL);
let r=await E(async()=>{await lvTo(5);const c=DM.cur;c.settings.difficulty='hard';const caps=[];for(let t=0;t<40;t++){const s=f15Build(c,{difficulty:'deadly',theme:'beasts'});caps.push(s.enemies.filter(e=>F2_SIZE[e.type]==='Large').length)}
  PLAN=()=>({action:'hold',move:'hold'});cbBegin(c,{terrain:'forest',enemies:[{type:'ogre'},{type:'owlbear'},{type:'brownbear'},{type:'wolf'}],app:true});await idle();popClose({now:true});const cb=c.combat;window.CAPL=window.CAPL||[];
  const a={caps,pc:pbCb(c),w:cb.map.w,bad:overl(),n:cb.foes.length,tok:(render(false),document.querySelectorAll('.bmap .tok.big18').length)};
  const og=cb.foes[0],M=cb.map;M.g='.'.repeat(M.w*M.h);cb.foes.forEach((f,i)=>{if(i){f.x=8;f.y=i*2;f.alt=0}});og.x=4;og.y=3;cb.map.pc={x:6,y:4};c.state.hp=c.state.hpMax=200;
  a.d=mapD(c,'pc',og.id);cb.cur='pc';cb.pc=cbFresh(c);const O=cbMapPcOptions(c);a.prov=(O[4*M.w+7]||{}).prov;a.into=!!O[4*M.w+5];
  const i=CAPL.length;cb.cur=og.id;cb.plans[og.id]={action:'attack',attack:'Greatclub',move:'hold'};F2.q=[15,3,3];cbFoeTurn(c,og);await idle();a.L=CAPL.slice(i);a.bad2=overl();return a});
ck(Math.max(...r.caps)<=3,'One hero: 40 deadly "beasts" fights at level 5 never have more than 3 Large enemies (most: '+Math.max(...r.caps)+')',JSON.stringify(r.caps),'solo');
ck(!r.pc&&r.w===10&&!r.bad.length&&r.n===4&&r.tok===3,'One hero (10 by 8 map): an ogre, an owlbear and a brown bear (all Large) and a wolf are placed without overlapping; 3 big tokens',JSON.stringify(r).slice(0,900),'solo');
ck(r.d===5&&JSON.stringify(r.prov)==='["Ogre"]'&&!r.into&&r.L.some(t=>/Ogre attacks you with Greatclub: d20 \[15\]/.test(t))&&!r.bad2.length,'One hero: next to the ogre’s right side she is in its reach (it attacks); stepping away provokes it; she cannot step into its squares',JSON.stringify(r).slice(0,900),'solo');
console.log('errors',JSON.stringify(errs));if(errs.length)bad++;await b.close()}

/* --- four heroes against eight enemies with three Large ones, on Auto --- */
for(const mode of ['auto_rules','auto_ai']){const {b,p,errs}=await f13Open(mode==='auto_rules'?7:11);const E=(f,a)=>p.evaluate(f,a);await E(OVL);
let r=await E(async(mode)=>{await lvTo(5);window.CAPL=window.CAPL||[];const c=DM.cur;c.settings.difficulty='hard';
  pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hpMax=s.hp=200;s.cond=[];s.death={s:0,f:0,stable:false,dead:false}});c.party.members.forEach(m=>m.control='manual');PLAN=null;
  const i=LL();cbBegin(c,{terrain:'forest',enemies:['ogre','griffon','direwolf','bandit','goblin','orc','thug','wolf'].map(type=>({type}))});await idle();popClose({now:true});
  c.combat.foes.forEach(f=>{f.hp=f.max=f.max*4});const bads=[];
  c.party.members.forEach(m=>m.control=mode);for(let g=0;g<700&&c.combat&&c.combat.round<5;g++){const cb2=c.combat;const o=overl();if(o.length)bads.push(o.join());if(cb2.prompt){cbUi('cbno',{});await idle();continue}if(cb2.cur==='pc'&&!cb2.autoHold&&pbTurnCtl(c,cb2.mount)==='manual'){cbUi('cb',{v:'end'});await idle();continue}if(cb2.autoHold){pbAutoGo(c,false);await idle();continue}pbRun(c);await idle();await W(5)}
  const L=lines(i);return {n:L.length,bads:[...new Set(bads)].slice(0,5),big:c.combat?c.combat.foes.filter(f=>f18Big(f)).map(f=>f.name+' '+f.status):'over',moves:L.filter(t=>/^(Ogre|Griffon|Dire wolf) moves/.test(t)).length,atk:L.filter(t=>/^(Ogre|Griffon|Dire wolf) attacks/.test(t)).length,round:c.combat?c.combat.round:'over'}},mode);
ck(!r.bads.length&&r.n>40&&r.moves>=1&&r.atk>=1,'4 heroes ('+mode+') against 8 enemies with 3 Large ones, four rounds: no errors, no overlaps at any moment; the Large enemies moved '+r.moves+' times and attacked '+r.atk+' times',JSON.stringify(r).slice(0,1500),'group');
console.log('errors',JSON.stringify(errs));if(errs.length)bad++;await b.close()}
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log(bad?'FAILS '+bad:'ALL OK');process.exit(bad?1:0);
