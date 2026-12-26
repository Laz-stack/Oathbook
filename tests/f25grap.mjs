/* Grapple, Shove, Ready and the Grappler feat (V68).
   REWRITTEN for this repo: the first version (38 checks) could not be recovered, so this one covers the same rules again. */
import {f13Open} from './f13_head.mjs';
const H=[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['halfling','rogue',{str:8,dex:15,con:14,int:12,wis:10,cha:13},'Pip'],['elf','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda']];
const {b,p,errs,URL}=await f13Open(+(process.argv[2]||7),H);
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,1600):''));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);
const helpers=()=>{
  window.clean=()=>{fresh();const cb=DM.cur.combat;foes(60);park();cb.foes.forEach(f=>{f.react=false});cb.plans={};['Bram','Pip','Mira','Hilda'].forEach((n,k)=>place(n,0,1+2*k))};
  window.me=n=>{const c=DM.cur;pbMount(c,nm(n));const cb=c.combat;cb.cur='pc';cb.hero=nm(n);cb.prompt=null;Object.assign(cb.pc,cbFresh(c));cb.react=false};
  window.go=(k,o)=>{const i=LL();cbUi('cb',Object.assign({v:'g24',k},o));return {err:DM.cuiErr,L:lines(i)}};
  window.held=id=>{const f=fo(id);return !!f.fx.grap24&&f.cond.includes('grappled')};
  window.wname=()=>(DM.cur.character.attacks||[]).map(a=>cbWeapon(DM.cur,a.name)).find(w=>w&&!w.ranged&&w.name!=='Unarmed Strike').name;
};
let r=await E(async()=>{const c=DM.cur;await lvTo(5);await fight([{type:'goblin'},{type:'orc'},{type:'ogre'},{type:'bandit'}]);return {n:c.combat.foes.length,k:c.combat.foes.map(f=>f.id+':'+f.key)}});
await E(helpers);
ck(r.n===4,'a level 5 party meets a goblin, an orc, an ogre and a bandit',JSON.stringify(r));

/* ---------- grapple ---------- */
r=await E(()=>{const a={},cb=DM.cur.combat;clean();place('Bram',4,4);foeAt('e1',5,4);
  me('Bram');Q(2,15);a.win=go('grapple',{id:'e1'});a.held=held('e1');a.act=cb.pc.act;a.xa=cb.pc.xa;a.sum=f3Summary(DM.cur);
  a.rel=go('release',{id:'e1'});a.free=!held('e1');
  me('Bram');Q(15,2);a.lose=go('grapple',{id:'e1'});a.lh=held('e1');
  me('Bram');a.far=go('grapple',{id:'e2'}).err;a.none=cb.pc.act;return a});
ck(!r.win.err&&r.held&&r.act&&r.win.L.some(t=>/^Grapple \(replaces one attack\) on Goblin: .*you win\. Goblin is grappled \(speed 0\)/.test(t)),'Grapple won: the goblin is grappled, speed 0, and one attack is used',JSON.stringify(r.win));
ck(r.xa===1,'Extra Attack: after a grapple one more attack is left',String(r.xa));
ck(r.sum&&/grappl/i.test(r.sum),'the Dungeon Master is told who is held',r.sum);
ck(!r.rel.err&&r.free,'letting go ends the grapple and costs nothing',JSON.stringify(r.rel));
ck(!r.lh&&r.lose.L.some(t=>/the target wins: Goblin slips your grip/.test(t)),'Grapple lost: the goblin slips away',JSON.stringify(r.lose));
ck(/ft|reach/i.test(r.far)&&!r.none,'out of reach: refused with the reason, and nothing is spent',r.far);
r=await E(()=>{clean();place('Bram',4,4);foeAt('e1',5,4);me('Bram');const c=DM.cur,f=fo('e1');
  const keep=g24FoeRoll,kh=g24HeroRoll;g24FoeRoll=()=>({tot:14,text:'14'});g24HeroRoll=()=>({tot:14,text:'14'});const x=go('grapple',{id:'e1'});g24FoeRoll=keep;g24HeroRoll=kh;return {x,h:held('e1')}});
ck(!r.h&&r.x.L.some(t=>/a tie, so the target wins/.test(t)),'a tie goes to the target',JSON.stringify(r));
r=await E(()=>{const a={};clean();place('Pip',4,4);foeAt('e3',5,4);me('Pip');a.small=go('grapple',{id:'e3'}).err;clean();place('Bram',4,4);foeAt('e3',5,4);me('Bram');Q(1,20);a.med=go('grapple',{id:'e3'});a.h=held('e3');return a});
ck(/size|big|large/i.test(r.small)&&!r.med.err&&r.h,'size: a Small rogue cannot grapple a Large ogre, a Medium fighter can',JSON.stringify(r));
r=await E(()=>{const cb=DM.cur.combat;const a={p0:[fo('e3').x,fo('e3').y],m0:cb.pc.move};a.err=cbMapPcMove(DM.cur,2,4);a.p1=[fo('e3').x,fo('e3').y];a.m1=cb.pc.move;a.at=[cb.map.pc.x,cb.map.pc.y];a.h=held('e3');return a});
ck(!r.err&&r.at.join()==='2,4'&&r.p1.join()!==r.p0.join()&&r.h&&r.m1-r.m0===20,'dragging the ogre 10 ft costs 20 ft of movement, and it comes along',JSON.stringify(r));

/* ---------- it breaks ---------- */
r=await E(()=>{const a={};const grab=()=>{clean();place('Bram',4,4);foeAt('e1',5,4);me('Bram');Q(1,20);go('grapple',{id:'e1'});return held('e1')};
  a.g1=grab();let i=LL();Q(20,1);g24Escape(DM.cur,fo('e1'));a.out=!held('e1');a.oL=lines(i);
  a.g2=grab();i=LL();Q(1,20);g24Escape(DM.cur,fo('e1'));a.stay=held('e1');a.sL=lines(i);
  a.g3=grab();foeAt('e1',8,4);g24Check(DM.cur);a.push=!held('e1');
  a.g4=grab();DM.cur.state.hp=0;g24Check(DM.cur);a.ko=!held('e1');return a});
ck(r.g1&&r.out&&r.oL.some(t=>/uses its action to break free: .*it wins and breaks free/.test(t)),'escape: the goblin wins its check and breaks free',JSON.stringify(r.oL));
ck(r.g2&&r.stay&&r.sL.some(t=>/it is still held/.test(t)),'escape: it loses its check and is still held',JSON.stringify(r.sL));
ck(r.g3&&r.push,'the grapple ends when the target is moved out of reach');
ck(r.g4&&r.ko,'the grapple ends when the grappler drops to 0 HP');

/* ---------- shove ---------- */
r=await E(()=>{const a={},cb=DM.cur.combat;const set=()=>{clean();place('Bram',4,4);foeAt('e1',5,4);me('Bram')};
  set();Q(1,20);a.pr=go('shove',{id:'e1',how:'prone'});a.prone=fo('e1').cond.includes('prone');
  set();Q(1,20);a.pu=go('shove',{id:'e1',how:'push'});a.at=[fo('e1').x,fo('e1').y];
  set();cb.map.g=cb.map.g.slice(0,4*cb.map.w+6)+'#'+cb.map.g.slice(4*cb.map.w+7);const g=cb.map.g;[3,5].forEach(y=>{cb.map.g=cb.map.g.slice(0,y*cb.map.w+6)+'#'+cb.map.g.slice(y*cb.map.w+7)});a.wall=go('shove',{id:'e1',how:'push'}).err;a.wact=cb.pc.act;
  set();Q(20,1);a.f=go('shove',{id:'e1',how:'prone'});a.fp=fo('e1').cond.includes('prone');
  set();Q(1,20,1,20);go('grapple',{id:'e1'});a.two=go('shove',{id:'e1',how:'prone'});a.third=go('shove',{id:'e1',how:'push'}).err;return a});
ck(!r.pr.err&&r.prone&&r.pr.L.some(t=>/falls prone/.test(t)),'Shove: knocks the goblin prone',JSON.stringify(r.pr));
ck(!r.pu.err&&r.at.join()==='6,4','Shove: pushes the goblin 5 ft straight back',JSON.stringify(r.at));
ck(/no room|wall/i.test(r.wall)&&!r.wact,'a push into a wall is refused and nothing is spent',r.wall);
ck(!r.fp&&r.f.L.some(t=>/keeps its footing/.test(t)),'a lost shove does nothing',JSON.stringify(r.f));
ck(!r.two.err&&r.two.L.some(t=>/^Extra Attack: shove/.test(t))&&!!r.third,'Extra Attack: grapple, then shove with the second attack; a third is refused',JSON.stringify([r.two,r.third]));

/* ---------- Ready ---------- */
r=await E(()=>{const a={},cb=DM.cur.combat;const set=()=>{clean();place('Bram',4,4);foeAt('e1',5,4);me('Bram');return wname()};
  let w=set();a.rd=go('ready',{r:'atk:'+w,trig:'reach'});a.act=cb.pc.act;a.on=!!cb.fx.ready24;let i=LL();Q(18,3,3);g24Fire(DM.cur,nm('Bram'),fo('e1'),'Goblin enters your reach');a.fL=lines(i);a.off=!f3HFx(DM.cur,nm('Bram')).ready24;a.hp=fo('e1').hp;
  w=set();go('ready',{r:'atk:'+w,trig:'reach'});i=LL();pbHeroTurn(DM.cur,nm('Bram'));a.lost=!f3HFx(DM.cur,nm('Bram')).ready24;a.lL=lines(i);
  w=set();a.nt=go('ready',{r:'atk:'+w,trig:''}).err;
  a.trigs=['reach','range','attack','ally','turn'].map(t=>{w=set();const ks=Object.keys(F24_TRIG);const k=ks.includes(t)?t:ks.find(x=>x.indexOf(t.slice(0,3))===0)||t;const e=go('ready',{r:'atk:'+w,trig:k,tid:'e1'});return k+':'+(e.err||'ok')});a.keys=Object.keys(F24_TRIG);return a});
ck(!r.rd.err&&r.act&&r.on,'Ready an attack: uses the action and waits',JSON.stringify(r.rd));
ck(r.off&&r.hp<60&&r.fL.some(t=>/[Rr]ead/.test(t)&&/HIT/.test(t)),'when the trigger happens, the readied attack is rolled by the app and used up',JSON.stringify(r.fL));
ck(r.lost&&r.lL.some(t=>/[Rr]ead/.test(t)),'if the trigger never comes, the readied action is lost at the start of the next turn',JSON.stringify(r.lL));
ck(/trigger/i.test(r.nt)&&r.keys.length===5&&r.keys.length===new Set(r.trigs.filter(x=>/:ok$/.test(x))).size,'all five triggers can be chosen; no trigger is refused',JSON.stringify([r.nt,r.keys,r.trigs]));
r=await E(()=>{const a={},cb=DM.cur.combat,c=DM.cur;clean();place('Mira',4,4);foeAt('e1',7,4);me('Mira');const u=c.state.slots.used;a.x=go('ready',{r:'sp:Magic Missile',trig:'range'});a.used=c.state.slots.used-u;a.conc=!!cb.conc;const i=LL();if(cb.conc)cbEndConc(c,'test');fxSync(c);g24Lost(c,'concentration ended');a.gone=!cb.fx.ready24;return a});
ck(!r.x.err&&r.used===1&&r.conc,'Ready a spell: the slot is spent right away and the spell is held with concentration',JSON.stringify(r));

/* ---------- the Grappler feat ---------- */
r=await E(()=>{const c=DM.cur,a={},cb=c.combat;clean();place('Bram',4,4);foeAt('e1',5,4);me('Bram');a.no=go('pin',{id:'e1'}).err;
  const asi=lvChoices(c,nm('Bram'),4,{}).find(x=>(x.opts||[]).some(o=>/^feat:/.test(o.v)));a.offer=!!asi;
  const has=cbHasFeat;cbHasFeat=function(c,n){return n==='Grappler'?true:has.apply(this,arguments)};
  Q(1,20);go('grapple',{id:'e1'});cb.pc.act=false;a.adv=cbPcAtkMods(c,fo('e1'),false,'normal',null).adv;Q(1,20);a.pin=go('pin',{id:'e1'});a.both=fo('e1').cond.includes('restrained')&&c.state.cond.includes('restrained');go('release',{id:'e1'});a.clear=!fo('e1').cond.includes('restrained')&&!c.state.cond.includes('restrained');cbHasFeat=has;return a});
ck(r.offer,'the Grappler feat is offered with the level 4 choice');
ck(/Grappler/.test(r.no),'Pin needs the feat',r.no);
ck(r.adv.some(x=>/[Gg]rappl/.test(x))&&!r.pin.err&&r.both&&r.clear,'Grappler: advantage against the held creature; Pin restrains both; letting go clears it',JSON.stringify(r));

/* ---------- Auto, then close and reopen ---------- */
r=await E(async()=>{const c=DM.cur;clean();place('Bram',4,4);foeAt('e1',5,4);me('Bram');c.party.members.forEach(m=>m.control='auto_rules');const r0=c.combat.round;PLAN=()=>({action:'attack',move:'advance'});c.combat.tctl='auto_rules';pbAutoGo(c,false);
  for(let g=0;g<60&&c.combat&&c.combat.round<r0+3;g++){if(c.combat.autoHold)pbAutoGo(c,false);else pbRun(c);await idle();await W(5)}const ok=!c.combat||c.combat.round>r0;c.party.members.forEach(m=>m.control='manual');return {ok}});
ck(r.ok,'Auto with rules plays several rounds without getting stuck',JSON.stringify(r));
r=await E(async()=>{const c=DM.cur;if(!c.combat){pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax;s.cond=[];s.death={s:0,f:0,stable:false,dead:false};delete s.diedR});c.postCombat=null;await fight([{type:'goblin'},{type:'orc'}])}
  clean();place('Bram',4,4);foeAt('e1',5,4);place('Mira',8,2);me('Mira');go('ready',{r:'mv:away',trig:'reach'});a1=!!f3HFx(c,nm('Mira')).ready24;me('Bram');Q(1,20);go('grapple',{id:'e1'});dmSave();await DM.chain;return {h:held('e1'),rd:a1,ls:JSON.stringify(Object.assign({},localStorage))}});
const was=r;await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},r.ls);
await p.goto(URL+'?keep=1');await E(()=>{DM.mode='local';DM.ai='on';VIS.anim=false});
await p.waitForFunction(()=>{if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});
r=await E(()=>{const c=DM.cur,N=n=>pbIds(c).find(id=>pbName(c,id)===n),f=cbFoe(c,'e1');return {h:!!(f.fx.grap24&&f.fx.grap24.by===N('Bram')),rd:!!f3HFx(c,N('Mira')).ready24}});
ck(was.h&&r.h&&r.rd===was.rd,'close and reopen mid-fight: the grapple and the readied action come back',JSON.stringify([was.h,was.rd,r]));
ck(!errs.length,'no page errors',errs.join(' | '));
console.log(bad?'FAILS '+bad:'ALL OK');await b.close();process.exit(bad?1:0);
