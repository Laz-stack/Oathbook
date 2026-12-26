/* Leveling part 2b: spells in combat */
import {f2Open} from './f2_head.mjs';
const H=[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['human','druid',{str:10,dex:14,con:13,int:12,wis:15,cha:8},'Wren']];
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:H});
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,1600):''));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);const show=t=>console.log('       · '+t.join('\n       · '));
await E(async()=>{await lv3();
  const set=(n,c0,l1)=>{const sp=ch(n).spellcasting;sp.cantrips=c0;sp.firstLevelSpells=l1.map(x=>({name:x,prepared:true}))};
  set('Mira',['Fire Bolt','Ray of Frost','Shocking Grasp'],['Magic Missile','Burning Hands','Shield','Sleep','Thunderwave','Color Spray','Fog Cloud','Grease']);
  set('Hilda',['Sacred Flame','Guidance','Spare the Dying'],['Bless','Cure Wounds','Healing Word','Guiding Bolt','Command','Shield of Faith']);
  set('Wren',['Shillelagh','Produce Flame','Resistance'],['Entangle','Faerie Fire','Goodberry','Healing Word']);
  window.FW=(f)=>{const c=DM.cur;c.combat.foes.forEach(x=>{x.hp=x.max=f||40})};dmSave()});
await E(async()=>{await fight([{type:'goblin'},{type:'goblin'},{type:'orc'},{type:'goblin'},{type:'skeleton'},{type:'kobold'},{type:'bandit'},{type:'goblin'}]);FW(40);
  place('Mira',2,4);place('Bram',5,4);place('Hilda',1,5);place('Wren',1,3);['e1','e2','e3','e4','e5','e6','e7','e8'].forEach((id,k)=>foeAt(id,6+(k%3),2+Math.floor(k/3)*2))});
const go=async(n,raw,setup)=>E(async([n,raw,setup])=>{const ok=await toTurn(n);const c=DM.cur,cb=c.combat;eval(setup||'');const i=LL();return {ok,i}},[n,raw,setup]);

/* ===== the Cast popup ===== */
let r=await E(async()=>{const ok=await toTurn('Mira');const c=DM.cur;cbUi('cb',{v:'spell'});const pop=document.querySelector('#ddpop .f3castpop');
  const rows=[...pop.querySelectorAll('.f3sp')].map(x=>({t:x.querySelector('b').textContent,dis:x.disabled,meta:(x.querySelector('.f3meta')||{}).textContent,txt:x.lastElementChild.textContent}));
  pxsAct('popxf3flt',{v:'all'});const all=document.querySelectorAll('#ddpop .f3sp').length;pxsAct('popxf3flt',{v:'combat'});popClose({now:true});return {ok,rows,all}});
const bh=r.rows.find(x=>x.t==='Burning Hands'),sh=r.rows.find(x=>x.t==='Shield');
ck(r.ok&&bh&&/Action · 1st-level slot · Self · 15-ft cone · Dex. save/.test(bh.meta)&&sh&&sh.dis&&/Reaction/.test(sh.txt)&&r.all>=r.rows.length,'Cast popup: spells grouped by level with cost, range, area and save; Shield dimmed (reaction)',JSON.stringify(r.rows.slice(0,4)));

/* ===== attack (Fire Bolt) with cover; Ray of Frost rider ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat,i=LL();Q(15,4);f3Pick(c,'Fire Bolt');cbUi('cbpick',{k:'tgt',v:'e1'});cbUi('cbgo',{});return {lines:logFrom(i),err:DM.cuiErr}});
show(r.lines);ck(r.lines.some(t=>/You cast Fire Bolt \(cantrip\) at Goblin 1: spell attack d20 \[15\] \+\d+ = \d+ vs AC \d+/.test(t)),'spell attack: Fire Bolt rolls against AC',r.err);

/* ===== area + friendly fire + upcast: Burning Hands with a 2nd-level slot ===== */
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();await toTurn('Mira');const c=DM.cur,cb=c.combat;place('Mira',4,4);place('Bram',6,5);foeAt('e1',5,4);foeAt('e2',6,4);foeAt('e3',6,3);
  f3Pick(c,'Burning Hands');DM.cui.area={dir:[1,0]};DM.cui.lv=2;render(false);
  const card=(document.querySelector('.f3card')||{}).textContent,cells=document.querySelectorAll('.bmap .mc.f3a').length,ff=document.querySelectorAll('.bmap .mc.f3ffc').length;
  const s2=st('Mira').slots2.used,i=LL();cbUi('cbgo',{});return {card,cells,ff,lines:logFrom(i),err:DM.cuiErr,s2,s2b:st('Mira').slots2.used}});
show(r.lines);
ck(/Friendly fire: Bram/.test(r.card)&&r.cells===7&&r.ff===1,'area preview: the 15-ft cone covers 7 squares; Bram is shown as friendly fire before confirming',r.card+' cells '+r.cells);
ck(r.lines.some(t=>/You cast Burning Hands \(2nd-level slot, 1 left\): 4d6 \[[\d, ]+\] = \d+ fire\. Goblin 1 Dexterity save.*Bram \(friendly fire\): Dexterity save \(Burning Hands\)/.test(t))&&r.s2b===r.s2+1,'upcast 1: Burning Hands with a 2nd-level slot rolls 4d6; Bram in the cone makes his own save (friendly fire)',r.err);

/* ===== cover from the origin on a Dexterity save; Sacred Flame ignores cover ===== */
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();await toTurn('Hilda');const c=DM.cur,cb=c.combat,M=cb.map;place('Hilda',1,5);foeAt('e4',5,5);const g=M.g.split('');g[5*M.w+4]='C';M.g=g.join('');
  const cv=mapCover(c,'pc','e4');const i=LL();Q(9);f3Pick(c,'Sacred Flame');cbUi('cbpick',{k:'tgt',v:'e4'});cbUi('cbgo',{});g[5*M.w+4]='.';M.g=g.join('');return {cv,lines:logFrom(i),err:DM.cuiErr}});
show(r.lines);
ck(r.cv.lvl>=1&&r.lines.some(t=>/Sacred Flame.*Dexterity save: d20 \[9\] \+2 = 11 vs DC/.test(t)),'Sacred Flame: the target has '+r.cv.label+' but gets no cover bonus on the save',r.err);

/* ===== bonus action rule: Healing Word, then only a cantrip ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;cb.pc.act=false;cb.pc.leveledAction=false;st('Bram').hp=5;const i=LL();f3Pick(c,'Healing Word');DM.cui.aids=[nm('Bram')];DM.cui.ally=nm('Bram');cbUi('cbgo',{});
  const w1=f3Why(c,'Guiding Bolt'),w2=f3Why(c,'Sacred Flame');return {lines:logFrom(i),w1,w2,hp:st('Bram').hp}});
show(r.lines);
ck(/After a bonus-action spell, your action can only cast a cantrip/.test(r.w1)&&!r.w2&&r.lines.some(t=>/You cast Healing Word on Bram/.test(t)),'bonus action rule: after Healing Word, Guiding Bolt is dimmed (only a cantrip is allowed with the action)',r.w1);

/* ===== buff on allies + concentration: Bless on three heroes; damage → Constitution save; a new concentration spell ends it ===== */
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();await toTurn('Hilda');const c=DM.cur,cb=c.combat;place('Hilda',1,5);place('Bram',2,5);place('Mira',1,4);
  f3Pick(c,'Bless');DM.cui.aids=[nm('Hilda'),nm('Bram'),nm('Mira')];const i=LL();cbUi('cbgo',{});
  const has=['Bram','Mira','Hilda'].map(n=>{const id=nm(n);return id===cb.mount?!!cb.fx.bless:!!cb.hs[id].fx.bless});
  const badge=pbWith(c,nm('Bram'),()=>fxPcKeys(c).includes('bless'));
  Q(5);const dmg=cbPcDamage(c,8,'slashing',false);
  return {lines:logFrom(i),has,badge,dmg,conc:cb.conc&&cb.conc.spell}});
show(r.lines);
ck(r.has.every(Boolean)&&r.badge&&r.conc==='Bless','buff: Bless on Hilda, Bram and Mira (one concentration; Bram shows the Bless badge)',JSON.stringify(r.has));
ck(/Constitution save \(concentration on Bless\): d20 \[5\]/.test(r.dmg),'concentration: damage makes Hilda roll a Constitution save (rolled by the app)',r.dmg);
r=await E(async()=>{const c=DM.cur,cb=c.combat;if(!cb.conc){cb.conc={spell:'Bless'};cb.hs[nm('Bram')].fx.bless=true;f3Links(c).push({by:cb.mount,to:nm('Bram'),k:'bless',conc:true})}
  cb.pc.bonus=false;cb.pc.bonusSpell=false;cb.pc.act=true;cb.pc.leveledAction=false;const i=LL();f3Pick(c,'Shield of Faith');DM.cui.aids=[nm('Bram')];cbUi('cbgo',{});
  return {lines:logFrom(i),bless:!!cb.hs[nm('Bram')].fx.bless,sof:!!cb.hs[nm('Bram')].fx.shieldOfFaith,conc:cb.conc&&cb.conc.spell,ac:pbWith(c,nm('Bram'),()=>cbAC(c))}});
show(r.lines);
ck(!r.bless&&r.sof&&r.conc==='Shield of Faith'&&r.lines.some(t=>/Bless ends \(you started concentrating on Shield of Faith\)/.test(t)),'one concentration at a time: Shield of Faith on Bram ends Bless on everyone (Bram AC '+r.ac+')');

/* ===== upcast 2: Magic Missile with a 2nd-level slot (4 darts); condition: Command ===== */
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();await toTurn('Mira');const c=DM.cur,cb=c.combat;const ts=cb.foes.filter(cbActive).slice(0,2).map(f=>f.id);
  f3Pick(c,'Magic Missile');DM.cui.lv=2;ts.forEach(id=>cbUi('cbpick',{k:'tgt',v:id}));const i=LL();cbUi('cbgo',{});return {lines:logFrom(i)}});
show(r.lines);ck(r.lines.some(t=>/You cast Magic Missile \(2nd-level slot, 0 left\): four glowing darts/.test(t)&&(t.match(/dart at/g)||[]).length===4),'upcast 2: Magic Missile with a 2nd-level slot fires 4 darts');
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();await toTurn('Hilda');const c=DM.cur,cb=c.combat;const f=cb.foes.find(f=>cbActive(f));foeAt(f.id,3,6);place('Hilda',1,5);Q(2);const i=LL();f3Pick(c,'Command');cbUi('cbpick',{k:'tgt',v:f.id});cbUi('cbgo',{});return {lines:logFrom(i),cond:f.cond,fx:Object.keys(f.fx)}});
show(r.lines);ck(r.cond.includes('prone')&&r.fx.includes('commanded'),'condition: Command (Wisdom save fails) → prone and loses its turn');

/* ===== zone: Entangle (difficult terrain, restrained, concentration) and Fog Cloud ===== */
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();await toTurn('Wren');const c=DM.cur,cb=c.combat;const fs=cb.foes.filter(cbActive);foeAt(fs[0].id,8,7);if(fs[1])foeAt(fs[1].id,9,7);place('Wren',1,3);
  f3Pick(c,'Entangle');DM.cui.area={pt:{x:8,y:7}};Q(2,3);const i=LL();cbUi('cbgo',{});render(false);const z=document.querySelectorAll('.bmap .mc.f3z-entangle').length;
  return {lines:logFrom(i),z,zones:(cb.map.zones||[]).map(x=>x.k+':'+x.cells.length),diff:mapAt(cb.map,8,7),conc:cb.conc&&cb.conc.spell,restr:fs.slice(0,2).map(f=>f.cond.includes('restrained'))}});
show(r.lines);ck(r.zones.includes('entangle:16')&&r.z===16&&r.diff==='~'&&r.conc==='Entangle'&&r.restr.every(Boolean),'zone: Entangle marks a 20-ft square (16 squares) on the map, restrains both enemies, and is difficult terrain',JSON.stringify(r));

/* ===== reaction: Shield when an attack would hit Mira (manual) ===== */
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();const c=DM.cur,cb=c.combat;const f=cb.foes.find(f=>cbActive(f)&&!f.cond.includes('restrained')&&!f.cond.includes('prone'))||cb.foes.find(cbActive);f.cond=[];f.fx={};foeAt(f.id,3,4);place('Mira',2,4);cb.hs[nm('Mira')].react=false;
  const s1=pbSt(c,nm('Mira')).slots.used;Q(9);foeGo(f.id,'Mira','Scimitar');render(false);const pk=cb.prompt&&cb.prompt.kind,pop=(document.querySelector('.pbreact')||{}).textContent;const i=LL();
  if(pk==='shield')cbUi('cbyes',{});await idle();return {pk,pop,lines:logFrom(i)}});
show(r.lines);ck(r.pk==='shield'&&/Cast Shield/.test(r.pop)&&r.lines.some(t=>/You cast Shield \(reaction, \d(st|nd)-level slot, \d left\): AC \d+/.test(t)),'reaction: an attack would hit Mira, the app asks “Use Reaction?”, Shield is cast',r.pop);

/* ===== healing upcast: Cure Wounds with a 2nd-level slot on Bram; Spare the Dying ===== */
r=await E(async()=>{const ok=await toTurn('Hilda');const c=DM.cur,cb=c.combat;place('Hilda',1,5);place('Bram',2,5);st('Bram').hp=3;const i=LL();f3Pick(c,'Cure Wounds');DM.cui.aids=[nm('Bram')];DM.cui.ally=nm('Bram');DM.cui.lv=2;cbUi('cbgo',{});
  return {ok,lines:logFrom(i),err:DM.cuiErr}});
show(r.lines);ck(r.lines.some(t=>/You cast Cure Wounds on Bram \(2nd-level slot, \d left\): 2d8 \[\d, \d\]/.test(t)),'healing: Cure Wounds with a 2nd-level slot heals 2d8 + Wisdom',r.err);


/* ===== more: Witch Bolt again, Hellish Rebuke with a 2nd-level slot, Sleep friendly fire, Fog Cloud ===== */
r=await E(async()=>{const ok=await toTurn('Mira');const c=DM.cur,cb=c.combat;const sp=ch('Mira').spellcasting;sp.firstLevelSpells.push({name:'Witch Bolt',prepared:true},{name:'Hellish Rebuke',prepared:true});
  const s=st('Mira');s.slots.used=0;s.slots2.used=0;Object.assign(cb.pc,cbFresh(c));if(cb.conc)cbEndConc(c,'test');
  const f=cb.foes.find(f=>cbActive(f));f.cond=[];f.fx={};f.hp=f.max=50;foeAt(f.id,5,4);place('Mira',2,4);cb.foes.forEach(x=>{if(x!==f&&cbActive(x)&&mapDist({x:2,y:4},x)<=5)foeAt(x.id,11,9-(x.id.charCodeAt(1)%5))});const i=LL();Q(17,6);f3Pick(c,'Witch Bolt');cbUi('cbpick',{k:'tgt',v:f.id});cbUi('cbgo',{});
  cbUi('cb',{v:'end'});await idle();await toTurn('Mira');const L=f2List(c).find(x=>x.k==='witch');Q(7);pxsAct('popxf2go',{k:'witch'});return {ok,L:L&&L.why,lines:logFrom(i).filter(t=>/Witch Bolt/.test(t)),fid:f.id}});
show(r.lines);ck(r.lines.some(t=>/You cast Witch Bolt/.test(t))&&r.lines.some(t=>/Witch Bolt \(action\): the arc burns .* again: 1d12 \[7\]/.test(t)),'concentration: Witch Bolt hits, and on the next turn the action deals 1d12 again (Features)',r.L);
r=await E(async()=>{const c=DM.cur,cb=c.combat,f=cb.foes.find(cbActive);cbUi('cb',{v:'end'});await idle();
  f.cond=[];f.fx={};f.hp=f.max=50;foeAt(f.id,3,4);place('Mira',2,4);const s=st('Mira');s.slots.used=0;s.slots2.used=0;pbMount(c,nm('Mira'));cb.react=false;cb.cur=f.id;cb.hero=null;cb.ftarget=nm('Mira');cb.prompt={kind:'rebuke',foe:f.id,hero:nm('Mira')};render(false);
  const pk3=cb.prompt.kind,pop3=(document.querySelector('.pbreact')||{}).textContent;const i=LL();Q(3,4,4,4);pxsAct('popxf3rl',{v:'2'});await idle();return {pk3,pop3,lines:logFrom(i).filter(t=>/Rebuke/.test(t)),s2:s.slots2.used}});
show(r.lines);ck(r.pk3==='rebuke'&&/2nd-level: 3d10/.test(r.pop3)&&r.lines.some(t=>/Hellish Rebuke at .* \(reaction, 2nd-level slot, \d left\): .*fire 3d10/.test(t)),'reaction upcast: Hellish Rebuke offers 1st-level 2d10 or 2nd-level 3d10; with the 2nd-level slot it rolls 3d10',r.pop3);
r=await E(async()=>{const ok=await toTurn('Mira');const c=DM.cur,cb=c.combat;const s=st('Mira');s.slots.used=0;Object.assign(cb.pc,cbFresh(c));if(cb.conc)cbEndConc(c,'test');
  const fs=cb.foes.filter(cbActive);fs.forEach(f=>{f.hp=f.max=50;f.cond=[];f.fx={}});fs[0].hp=4;foeAt(fs[0].id,6,6);place('Bram',6,7);st('Bram').hp=6;place('Mira',2,4);
  f3Pick(c,'Sleep');DM.cui.area={pt:{x:7,y:7}};render(false);const card=(document.querySelector('.f3card')||{}).textContent;Q(5,5,5,5,5);const i=LL();cbUi('cbgo',{});
  const asleep=!!cb.hs[nm('Bram')].fx.asleepMe,cond=st('Bram').cond.slice();
  /* Hilda wakes Bram (an action) */
  cbUi('cb',{v:'end'});await idle();await toTurn('Hilda');place('Hilda',5,7);const L=f2List(c).find(x=>/^wake:/.test(x.k));if(L)cbUi('cb',{v:'f2',k:L.k});
  return {card,lines:logFrom(i).filter(t=>/Sleep|awake/.test(t)),asleep,cond,awake:!st('Bram').cond.includes('unconscious')}});
show(r.lines);ck(/Friendly fire: Bram/.test(r.card)&&r.asleep&&r.cond.includes('unconscious')&&r.awake&&r.lines.some(t=>/Bram \(friendly fire\) fall asleep|Bram \(friendly fire\)/.test(t)),'friendly fire: Sleep catches Bram (6 HP) inside the sphere; Hilda shakes him awake with her action',r.card);
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();await toTurn('Mira');const c=DM.cur,cb=c.combat;const s=st('Mira');s.slots.used=0;Object.assign(cb.pc,cbFresh(c));if(cb.conc)cbEndConc(c,'test');
  const f=cb.foes.find(cbActive);f.cond=[];f.fx={};foeAt(f.id,8,4);place('Mira',2,4);f3Pick(c,'Fog Cloud');DM.cui.area={pt:{x:9,y:4}};const i=LL();cbUi('cbgo',{});render(false);const fog=document.querySelectorAll('.bmap .mc.f3z-fog').length;
  Object.assign(cb.pc,cbFresh(c));const e=f3Why(c,'Fire Bolt');f3Pick(c,'Fire Bolt');DM.cui.targets=[f.id];cbUi('cbgo',{});const err=DM.cuiErr;DM.cui={};
  return {fog,e,err,lines:logFrom(i).slice(0,1)}});
show(r.lines);ck(r.fog>20&&/Nobody can see through the fog/.test(r.err),'zone: Fog Cloud draws a cloud on the map; Fire Bolt cannot target a creature inside it',r.err);
r=await E(async()=>{const c=DM.cur;c.party.members.forEach(m=>{if(pbName(c,m.id)==='Mira')m.control='auto_ai'});const cb=c.combat;Object.assign(cb.pc,cbFresh(c));if(cb.conc)cbEndConc(c,'test');const s=st('Mira');s.slots.used=0;return pbOptions(c).map(o=>o.label)});
ck(r.some(x=>/Cast Burning Hands|Cast Thunderwave|Cast Color Spray|Cast Sleep|Cast Grease|Cast Fog Cloud/.test(x))&&r.some(x=>/Cast (Fire Bolt|Ray of Frost|Magic Missile)/.test(x)),'Auto with AI: castable spells (single target and area, with the best area) are in the list of choices',JSON.stringify(r));

/* ===== close and reopen mid-fight: slots, concentration, zones and buffs come back ===== */
r=await E(()=>{const c=DM.cur,cb=c.combat;dmSave();return JSON.stringify({z:cb.map.zones,links:cb.links,slots:pbIds(c).map(id=>[pbSt(c,id).slots,pbSt(c,id).slots2]),conc:Object.keys(cb.hs).map(id=>(id===cb.mount?cb.conc:cb.hs[id].conc)||null)})});
const snap=r;
await p.waitForTimeout(300);await p.evaluate(()=>DM.chain.then(()=>1));{const __ls=await p.evaluate(()=>JSON.stringify(Object.assign({},localStorage)));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k]);console.log('STORAGE RESTORED')}}catch(e){}},__ls)}await p.goto(URL+'?keep=1');await p.waitForTimeout(400);
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return true},null,{timeout:20000,polling:300});await p.waitForTimeout(300);
r=await E(()=>{const c=DM.cur,cb=c.combat;return {s:JSON.stringify({z:cb.map.zones,links:cb.links,slots:pbIds(c).map(id=>[pbSt(c,id).slots,pbSt(c,id).slots2]),conc:Object.keys(cb.hs).map(id=>(id===cb.mount?cb.conc:cb.hs[id].conc)||null)}),z:document.querySelectorAll('.bmap .mc.f3z-entangle').length}});
ck(r.s===snap&&r.z===16,'close and reopen mid-fight: zones, concentration, slots and buff links are restored; the Entangle zone is drawn again',r.s===snap?'':snap+'\n       '+r.s);
await E(async()=>{{const _dl=dmLog;dmLog=function(r,t){if(window.CAPL)window.CAPL.push(String(t));return _dl.apply(this,arguments)}}window.nm=n=>pbIds(DM.cur).find(id=>pbName(DM.cur,id)===n);window.st=n=>pbSt(DM.cur,n?nm(n):DM.cur.party.captain);window.LL=()=>DM.cur.log.length;window.logFrom=i=>DM.cur.log.slice(i).map(e=>e.text);window.Q=(...v)=>{F2.q=v};
  window.idle=async()=>{for(let i=0;i<600&&(DM.busy||(DM.cur&&DM.cur.combat&&DM.cur.combat.aiWait));i++)await W(10);await W(5)};window.place=(n,x,y)=>{const c=DM.cur,cb=c.combat,id=nm(n);if(id===cb.mount)cb.map.pc={x,y};else cb.hs[id].pos={x,y}};window.foeAt=(fid,x,y)=>{const f=cbFoe(DM.cur,fid);f.x=x;f.y=y;f.alt=0};
  DM.fn={json:async()=>{await W(5);const c=DM.cur;if(c&&c.combat)return {narration:'.',enemies:c.combat.foes.filter(f=>f.status==='active').map(f=>({id:f.id,action:'attack',move:'hold'}))};return {narration:'Quiet.',changes:[],suggestions:['Go'],summary:'s'}}}});

/* ===== Auto with rules caster: an area spell on two enemies, a concentration buff ===== */
r=await E(async()=>{const c=DM.cur;c.combat.foes.forEach(f=>{f.hp=0;f.status='dead'});cbFinish(c,'victory');await idle();c.postCombat=null;pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax;s.cond=[];if(s.slots)s.slots.used=0;if(s.slots2)s.slots2.used=0});
  window.CAPL=[];cbBegin(c,{terrain:'open',enemies:[{type:'orc'},{type:'orc'},{type:'orc'}]});await idle();const cb=c.combat;cb.map.g='.'.repeat(cb.map.w*cb.map.h);cb.foes.forEach(f=>{f.hp=f.max=40});
  place('Mira',2,4);place('Bram',1,7);place('Hilda',1,5);place('Wren',0,2);foeAt('e1',3,4);foeAt('e2',4,4);foeAt('e3',4,3);
  c.party.members.forEach(m=>m.control='auto_rules');if(cb.cur==='pc'){cb.tctl='auto_rules';pbAutoGo(c,false);await idle()}else pbRun(c);
  for(let g=0;g<20&&c.combat;g++){if(c.combat.autoHold)pbAutoGo(c,false);else if(c.combat.cur!=='pc')pbRun(c);await idle();await W(5);if(c.combat&&c.combat.round>=2)break}
  const L=window.CAPL||[];window.CAPL=null;return {lines:L.filter(t=>/You cast/.test(t))}});
show(r.lines);
ck(r.lines.some(t=>/You cast (Burning Hands|Thunderwave|Color Spray|Sleep)/.test(t))&&r.lines.some(t=>/You cast (Bless|Shield of Faith|Heroism)/.test(t)),'Auto with rules: Mira uses an area spell on two or more enemies; Hilda starts a concentration buff');
console.log('errors',JSON.stringify(errs));
await b.close();process.exit(bad?1:0);
