/* Leveling part 2d: token spells in fights (Flaming Sphere, Spiritual Weapon, Mirror Image) */
import {f2Open} from './f2_head.mjs';
const H=[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['human','druid',{str:10,dex:14,con:13,int:12,wis:15,cha:8},'Wren']];
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:H});
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2200):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);const show=t=>console.log('       · '+(t||[]).map(x=>String(x).slice(0,330)).join('\n       · '));
await E(async()=>{await lv3();
  const set=(n,c0,l1,l2)=>{const sp=ch(n).spellcasting;sp.cantrips=c0;sp.firstLevelSpells=l1.map(x=>({name:x,prepared:true}));sp.secondLevelSpells=l2.map(x=>({name:x,prepared:true}))};
  set('Mira',['Fire Bolt'],['Magic Missile'],['Flaming Sphere','Mirror Image','Shatter']);
  set('Hilda',['Sacred Flame'],['Bless'],['Spiritual Weapon','Hold Person']);
  set('Wren',['Produce Flame'],['Entangle'],['Flaming Sphere','Barkskin']);
  ['Mira','Hilda','Wren'].forEach(n=>{const s=st(n);s.slots2=s.slots2||{max:2,used:0};s.slots2.max=14});
  window.LL=()=>{window.CAPL=window.CAPL||[];return window.CAPL.length};window.lines=(i,re)=>(window.CAPL||[]).slice(i).filter(t=>!re||re.test(t));
  window.fresh=()=>{const c=DM.cur,cb=c.combat;pbIds(c).forEach(id=>pbWith(c,id,()=>{const s=c.state;s.hp=s.hpMax;s.cond=[];s.temp=0;s.death={s:0,f:0,stable:false,dead:false};if(s.slots)s.slots.used=0;if(s.slots2)s.slots2.used=0;if(c.combat.conc)cbEndConc(c,'test');delete c.combat.fx.mirror}));
    Object.assign(cb.pc,cbFresh(c));cb.react=false;cb.links=[];cb.map.zones=[];cb.map.g='.'.repeat(cb.map.w*cb.map.h)};
  window.foes=(hp)=>{const cb=DM.cur.combat;cb.foes.forEach(f=>{f.status='active';f.hp=f.max=hp||60;f.cond=[];f.fx={};f.efx={};f.alt=0})};
  window.park=()=>{const cb=DM.cur.combat,M=cb.map;cb.foes.forEach((f,k)=>foeAt(f.id,M.w-1-(k%2),k%M.h))};
  window.fg=(fid,hero,atk,move)=>{const c=DM.cur,was=c.combat.mount;const r=foeGo(fid,hero,atk,move||'hold');if(c.combat){c.combat.cur='pc';c.combat.fstate=null;pbMount(c,was)}return r};
  window.pick=(raw,o)=>{const c=DM.cur;f3Pick(c,raw);Object.assign(DM.cui,o||{});const i=LL();cbUi('cbgo',{});return {i,err:DM.cuiErr}};
  window.zk=()=>DM.cur.combat.map.zones.map(z=>z.k);window.fo=id=>cbFoe(DM.cur,id);window.tok=k=>DM.cur.combat.map.zones.find(z=>z.k===k);
  dmSave()});
await E(async()=>{await fight([{type:'orc'},{type:'goblin'},{type:'guard'},{type:'wolf'},{type:'skeleton'},{type:'bandit'},{type:'giantbat'},{type:'kobold'}]);foes(60);park();
  place('Bram',1,6);place('Mira',0,4);place('Hilda',0,6);place('Wren',0,2)});

/* ===== 1. Flaming Sphere ===== */
let r=await E(async()=>{await toTurn('Mira');fresh();foes(60);park();const c=DM.cur,cb=c.combat;place('Mira',0,4);place('Bram',1,7);foeAt('e1',5,4);foeAt('e2',6,4);
  f3Pick(c,'Flaming Sphere');const def=DM.cui.pt;DM.cui.pt={x:5,y:4};render(false);const occ=(document.querySelector('.f3card .warn')||{}).textContent;
  const x=pick('Flaming Sphere',{pt:{x:5,y:5}});const z=tok('fsphere');render(false);const icon=document.querySelectorAll('.bmap .f6tok-fsphere').length;
  return {def,occ,err:x.err,L:lines(x.i),z:z&&[z.pt,z.d,z.dc],conc:cb.conc&&cb.conc.spell,icon}});
show(r.L);
ck(r.def&&/Someone is in that square/.test(r.occ||'')&&!r.err&&r.z&&r.z[0].x===5&&r.z[0].y===5&&r.conc==='Flaming Sphere'&&r.icon===1,'Flaming Sphere: the card suggests a square next to the enemies, refuses an occupied one; cast at F6, concentration starts, the ball is drawn on the map',JSON.stringify(r),'sphere');
r=await E(async()=>{const i=LL();Q(1,1,4,5);fg('e1',nm('Bram'));const L=lines(i);return {L,hp:fo('e1').hp}});
show(r.L);
ck(/Flaming Sphere: Orc ends its turn next to the sphere: Dexterity save: d20 \[1\][^,]*FAILURE, 2d6 \[4, 5\] = 9 fire/.test(r.L.join(' '))&&r.hp===51,'Flaming Sphere: the Orc ends its turn within 5 ft: Dexterity save (1, fails), 2d6 = 9 fire',JSON.stringify(r),'sphere');
/* ram (bonus action) through Features and the card */
r=await E(async()=>{await toTurn('Mira');const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));const z=tok('fsphere');z.pt={x:5,y:5};z.cells=[5*cb.map.w+5];foeAt('e1',5,4);foeAt('e2',8,5);
  const L0=f2List(c).find(x=>x.k==='fsmove');const e0=f2Use(c,'fsmove',{});render(false);const card=/Move Flaming Sphere/.test((document.querySelector('.f3card')||{}).textContent||'');
  visMapTap(c,8,5);render(false);const ram=(document.querySelector('.f3card .f3hits')||{}).textContent;const i=LL();Q(20,6,6);cbUi('cbgo',{});
  return {L0:!!L0,e0,card,ram,L:lines(i),pt:z.pt,bonus:cb.pc.bonus,hp:fo('e2').hp,again:f6FsMove(c,{x:2,y:2})}});
show(r.L);
ck(r.L0&&!r.e0&&r.card&&/Ram: Goblin/.test(r.ram)&&/roll the sphere from F6 into Goblin and it stops at H6/.test(r.L.join(' '))&&/Goblin is rammed: Dexterity save: d20 \[20\][^,]*SUCCESS, 2d6 \[6, 6\] halved = 6 fire/.test(r.L.join(' '))&&r.hp===54&&r.bonus,'Flaming Sphere: Features → roll or ram; tapping the Goblin rams it: it stops next to it, the Goblin saves (20) and takes half (6); it uses the bonus action',JSON.stringify(r),'sphere');
ck(/already used your bonus action/.test(r.again),'Flaming Sphere: only one move per turn (bonus action)',r.again,'sphere');
r=await E(()=>{const c=DM.cur;Object.assign(c.combat.pc,cbFresh(c));const z=tok('fsphere');z.pt={x:0,y:0};return f6FsMove(c,{x:9,y:0})});
ck(/reaches 30 ft/.test(r),'Flaming Sphere: it rolls at most 30 ft',r,'sphere');
/* friendly fire: Bram ends his turn next to it */
r=await E(async()=>{const c=DM.cur,cb=c.combat,z=tok('fsphere');z.pt={x:2,y:6};z.cells=[6*cb.map.w+2];place('Bram',1,6);await toTurn('Bram');const i=LL();Q(1,3,3);cbUi('cb',{v:'end'});await idle();return {L:lines(i,/Flaming Sphere/)}});
show(r.L);
ck(r.L.some(t=>/^Flaming Sphere: you end your turn next to the sphere: Dexterity save \(Flaming Sphere\): d20 \[1\][^,]*FAILURE, 2d6 \[3, 3\] = 6 fire/.test(t)),'Flaming Sphere: friendly fire: Bram ends his turn next to it and saves (fails, 6 fire)',JSON.stringify(r),'friendly fire');
r=await E(async()=>{await toTurn('Mira');const c=DM.cur;Object.assign(c.combat.pc,cbFresh(c));const z0=!!tok('fsphere');cbEndConc(c,'test: hit');return {z0,z:!!tok('fsphere')}});
ck(r.z0&&!r.z,'Flaming Sphere: when concentration ends the sphere disappears',JSON.stringify(r),'concentration');

/* ===== 2. Spiritual Weapon ===== */
r=await E(async()=>{await toTurn('Hilda');fresh();foes(60);park();const c=DM.cur,cb=c.combat;place('Hilda',0,6);foeAt('e2',6,4);foeAt('e1',9,9);fo('e2').hp=30;
  f3Pick(c,'Spiritual Weapon');const def={pt:DM.cui.pt,t:DM.cui.targets};const i=LL();Q(15,5);cbUi('cbgo',{});const L=lines(i);const z=tok('sweapon');
  const after=pick('Hold Person',{targets:['e2']}).err;const st2=cbSpellStats(c,{});return {def,L,z:z&&[z.pt,z.left,z.conc],after,hp:fo('e2').hp,mod:st2.mod,atk:st2.atk,bonus:cb.pc.bonus,act:cb.pc.act}});
show(r.L);
ck(r.def.t[0]==='e2'&&r.z&&r.z[1]===10&&r.z[2]===false&&new RegExp('spectral weapon appears at [A-L]\\d+ and makes a melee spell attack on Goblin d20 \\[15\\] \\+'+r.atk+' = '+(15+r.atk)+' vs AC 15 → HIT\\. Damage 1d8 \\[5\\] \\+ '+r.mod+' = '+(5+r.mod)+' force').test(r.L.join(' '))&&r.hp===30-5-r.mod,'Spiritual Weapon: bonus action; it appears next to the Goblin and strikes: melee spell attack, 1d8 + spell modifier force; no concentration, 10 rounds',JSON.stringify(r),'weapon');
ck(/After a bonus-action spell, your action can only cast a cantrip/.test(r.after)&&!r.act,'Spiritual Weapon: the bonus-action rule: after it, Hold Person (2nd level) is refused for the action',r.after,'bonus rule');
r=await E(async()=>{const c=DM.cur,cb=c.combat;const same=f6SwStrike(c,null,'e2');const x=pick('Sacred Flame',{targets:['e2']});const y=pick('Bless',{aids:[nm('Hilda')]});return {same,x:x.err,y:y.err,z:!!tok('sweapon')}});
ck(/already used your bonus action|already struck this turn/.test(r.same)&&!r.x,'Spiritual Weapon: it cannot strike again on the turn it was cast; a cantrip still works for the action',JSON.stringify(r),'bonus rule');
/* the next turn: Features → move and strike (up to 20 ft) */
r=await E(async()=>{const c=DM.cur,cb=c.combat;cbUi('cb',{v:'end'});await idle();Q(1,1,1,1,1,1,1,1);await toTurn('Hilda');F2.q=null;const z=tok('sweapon');const left=z.left;foeAt('e3',z.pt.x+3,z.pt.y);
  const L0=f2List(c).find(x=>x.k==='swstrike');f2Use(c,'swstrike',{});const far=f6SwStrike(c,{x:z.pt.x+5,y:z.pt.y},'e3');
  visMapTap(c,z.pt.x+2,z.pt.y);render(false);visMapTap(c,z.pt.x+3,z.pt.y);render(false);const chips=[...document.querySelectorAll('.f3card [data-act=popxf6tgt]')].map(x=>x.textContent);const i=LL();Q(1);cbUi('cbgo',{});return {L0:!!L0,far,chips,L:lines(i),left,z:[z.pt,z.left]}});
show(r.L);
ck(r.L0&&/moves up to 20 ft/.test(r.far)&&r.chips.some(t=>/Guard/.test(t))&&/^Spiritual Weapon \(bonus action\): it moves from [A-L]\d+ to [A-L]\d+ and makes a melee spell attack on Guard d20 \[1\]/.test(r.L[0]||''),'Spiritual Weapon: next turn, Features → move and strike: it moves (up to 20 ft; 25 ft is refused) and strikes the Guard (natural 1 misses)',JSON.stringify(r),'weapon');
ck(r.left===9,'Spiritual Weapon: its 10 rounds count down on the caster’s turns (9 left)',JSON.stringify(r),'weapon');
r=await E(async()=>{const c=DM.cur;const z=tok('sweapon');z.left=1;const i=LL();cbUi('cb',{v:'end'});await idle();await toTurn('Hilda');return {z:!!tok('sweapon'),L:lines(i,/Spiritual Weapon/)}});
ck(!r.z&&r.L.some(t=>/Spiritual Weapon ends \(1 minute has passed\)/.test(t)),'Spiritual Weapon: after 1 minute it ends and leaves the map',JSON.stringify(r),'weapon');

/* ===== 3. Mirror Image ===== */
r=await E(async()=>{await toTurn('Mira');fresh();foes(60);park();const c=DM.cur,cb=c.combat;place('Mira',3,4);foeAt('e1',4,4);foeAt('e2',4,5);foeAt('e4',2,4);
  const x=pick('Mirror Image');fxSync(c);const n0=cb.fx.mirror;const chip=Object.keys(fxRecs(c.state)).includes('mirror');const ac=10+cbMod(c,'dex');
  let i=LL();Q(6,15);fg('e1',nm('Mira'));const A=lines(i);const n1=pbWith(c,nm('Mira'),()=>c.combat.fx.mirror);
  i=LL();Q(5,10,3);fg('e2',nm('Mira'));const B=lines(i);const n2=pbWith(c,nm('Mira'),()=>c.combat.fx.mirror);
  fo('e4').cond.push('blinded');i=LL();fg('e4',nm('Mira'));const C=lines(i);fo('e4').cond=[];
  return {err:x.err,L:lines(x.i),n0,chip,A,n1,B,n2,C,ac}});
show(r.L.concat(r.A,r.B,r.C));
ck(!r.err&&r.n0===3&&r.chip,'Mirror Image: three copies; the effect shows on Mira',JSON.stringify(r),'mirror');
ck(new RegExp('Mirror Image: d20 \\[6\\] vs 6 → Orc attacks one of your copies with Greataxe: d20 \\[15\\] \\+5 = 20 vs AC '+r.ac+' → HIT: the copy vanishes \\(2 left\\)').test(r.A.join(' '))&&r.n1===2,'Mirror Image: the Orc rolls 6 (needs 6 with three copies): it attacks a copy and destroys it (2 left)',JSON.stringify(r.A),'mirror');
ck(/Mirror Image: d20 \[5\] vs 8 → Goblin picks the real you/.test(r.B.join(' '))&&/Goblin attacks you with Scimitar/.test(r.B.join(' '))&&r.n2===2,'Mirror Image: the Goblin rolls 5 (needs 8 with two): it attacks the real Mira',JSON.stringify(r.B),'mirror');
ck(/Mirror Image does not fool Wolf \(it cannot see\)/.test(r.C.join(' ')),'Mirror Image: a blinded Wolf is not fooled',JSON.stringify(r.C),'mirror');
r=await E(async()=>{const c=DM.cur;pbWith(c,nm('Mira'),()=>{c.combat.fx.mirror=1});const i=LL();Q(11,19);fg('e1',nm('Mira'));const L=lines(i);const n=pbWith(c,nm('Mira'),()=>{fxSync(c);return [c.combat.fx.mirror,Object.keys(fxRecs(c.state)).includes('mirror')]});return {L,n,all:lines(i)}});
show(r.L);
ck(/vs 11 → Orc attacks one of your copies[^]*HIT: the copy vanishes \(0 left\)/.test(r.L.join(' '))&&!r.n[0]&&!r.n[1],'Mirror Image: the last copy (needs 11) is destroyed and the spell ends',JSON.stringify(r),'mirror');

/* ===== 4. Auto with rules: Flaming Sphere and ramming; Spiritual Weapon cast and strikes; Mirror Image ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Mira');fresh();foes(30);park();place('Mira',0,2);place('Bram',0,8);place('Hilda',1,8);place('Wren',0,0);foeAt('e1',6,3);foeAt('e2',7,4);foeAt('e3',9,9);
  cb.foes.forEach(f=>{if(!['e1','e2','e3'].includes(f.id)){f.status='dead';f.hp=0}});pbIds(c).forEach(id=>pbWith(c,id,()=>{if(c.state.slots)c.state.slots.used=c.state.slots.max}));
  const sp=ch('Mira').spellcasting;sp.secondLevelSpells=sp.secondLevelSpells.filter(s=>s.name!=='Shatter');
  window.CAPL=[];const p1=pbActPlan(c);pbExec(c,p1);const L1=window.CAPL.slice();
  Object.assign(cb.pc,cbFresh(c));window.CAPL=[];pbBonusAfter(c);const L2=window.CAPL.slice();
  await toTurn('Hilda');Object.assign(cb.pc,cbFresh(c));window.CAPL=[];pbExec(c,{steps:[{t:'f3',raw:'Sacred Flame',lv:0,tids:['e3']}]});pbBonusAfter(c);const L3=window.CAPL.slice();
  Object.assign(cb.pc,cbFresh(c));cb.pc.swCast=false;window.CAPL=[];pbBonusAfter(c);const L4=window.CAPL.slice();
  return {p1:p1&&p1.label,L1:L1.filter(t=>/You cast/.test(t)),L2:L2.filter(t=>/Flaming Sphere/.test(t)),L3:L3.filter(t=>/Spiritual Weapon/.test(t)),L4:L4.filter(t=>/Spiritual Weapon/.test(t))}});
show([r.p1].concat(r.L1,r.L2,r.L3,r.L4));
ck(/Cast Flaming Sphere next to 2 enemies/.test(r.p1)&&r.L1.some(t=>/^You cast Flaming Sphere/.test(t)),'Auto with rules: Mira (no 1st-level slots) casts Flaming Sphere next to two enemies, no ally within 5 ft',JSON.stringify(r),'auto');
ck(r.L2.some(t=>/^Flaming Sphere \(bonus action\): you roll the sphere( from \S+)? into /.test(t)),'Auto with rules: with the bonus action, the sphere is rolled into the weakest enemy it can reach',JSON.stringify(r),'auto');
ck(r.L3.some(t=>/^You cast Spiritual Weapon/.test(t))&&r.L4.some(t=>/^Spiritual Weapon \(bonus action\): /.test(t)),'Auto with rules: Hilda casts Spiritual Weapon as the bonus action after a cantrip, and on the next turn it strikes again',JSON.stringify(r),'auto');
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Mira');fresh();foes(30);park();place('Mira',3,4);foeAt('e1',4,4);cb.foes.forEach(f=>{if(f.id!=='e1'&&f.id!=='e2'){f.status='dead';f.hp=0}});foeAt('e2',9,9);
  pbIds(c).forEach(id=>pbWith(c,id,()=>{if(c.state.slots)c.state.slots.used=c.state.slots.max}));const sp=ch('Mira').spellcasting;sp.secondLevelSpells=sp.secondLevelSpells.filter(s=>s.name==='Mirror Image');
  const p1=pbActPlan(c);return {p1:p1&&p1.label}});
ck(/Cast Mirror Image/.test(r.p1),'Auto with rules: with an enemy next to her and no copies, Mira casts Mirror Image',JSON.stringify(r),'auto');
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(30);park();place('Mira',0,2);foeAt('e1',6,3);foeAt('e2',7,4);cb.foes.forEach(f=>{if(!['e1','e2'].includes(f.id)){f.status='dead';f.hp=0}});
  const sp=ch('Mira').spellcasting;sp.secondLevelSpells=['Flaming Sphere','Mirror Image','Shatter'].map(n=>({name:n,prepared:true}));Object.assign(cb.pc,cbFresh(c));const a=pbOptions(c).map(o=>o.label);
  await toTurn('Hilda');Object.assign(cb.pc,cbFresh(c));const h=pbOptions(c).map(o=>o.label);return {a,h}});
ck(r.a.some(l=>/^Cast Flaming Sphere at/.test(l))&&r.a.some(l=>/^Cast Mirror Image/.test(l))&&r.h.some(l=>/^Cast Spiritual Weapon next to/.test(l)),'Auto with AI: Flaming Sphere, Mirror Image (Mira) and Spiritual Weapon (Hilda) are in the choices',JSON.stringify(r),'auto');

/* ===== 5. the Dungeon Master, and close and reopen mid-fight ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;await toTurn('Mira');fresh();foes(60);park();place('Mira',0,4);foeAt('e1',5,4);
  pick('Flaming Sphere',{pt:{x:4,y:4}});Object.assign(cb.pc,cbFresh(c));
  Q(1,1,1,1,1,1,1,1);await toTurn('Hilda');F2.q=null;foeAt('e2',6,6);place('Hilda',0,6);Object.assign(cb.pc,cbFresh(c));pick('Spiritual Weapon',{pt:{x:5,y:6},targets:['e2']});
  await toTurn('Bram');pbWith(c,nm('Mira'),()=>{c.combat.fx.mirror=2});render(false);const txt=pbStateText(c).split('\n').filter(l=>/SPELLS/.test(l)).join(' ');
  dmSave();return {txt,snap:JSON.stringify({z:cb.map.zones,mi:pbWith(c,nm('Mira'),()=>c.combat.fx.mirror),conc:Object.keys(cb.hs).map(id=>(id===cb.mount?cb.conc:cb.hs[id].conc)||null)}),ic:document.querySelectorAll('.bmap .f6tok').length}});
ck(/Flaming Sphere of Mira at E5/.test(r.txt)&&/Spiritual Weapon of Hilda at F7: 10 rounds left/.test(r.txt)&&/Mira has 2 mirror images/.test(r.txt),'The Dungeon Master is told where the sphere and the weapon are and how many copies Mira has',r.txt,'dm');
const snap=r.snap;
await p.waitForTimeout(300);await p.evaluate(()=>DM.chain.then(()=>1));{const __ls=await p.evaluate(()=>JSON.stringify(Object.assign({},localStorage)));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k]);console.log('STORAGE RESTORED')}}catch(e){}},__ls)}await p.goto(URL+'?keep=1');await p.waitForTimeout(400);
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return true},null,{timeout:20000,polling:300});await p.waitForTimeout(300);
r=await E(()=>{const c=DM.cur,cb=c.combat,nm=n=>pbIds(c).find(id=>pbName(c,id)===n);render(false);return {s:JSON.stringify({z:cb.map.zones,mi:pbWith(c,nm('Mira'),()=>c.combat.fx.mirror),conc:Object.keys(cb.hs).map(id=>(id===cb.mount?cb.conc:cb.hs[id].conc)||null)}),ic:document.querySelectorAll('.bmap .f6tok').length}});
ck(r.s===snap&&/fsphere/.test(snap)&&/sweapon/.test(snap)&&r.ic===2,'Close and reopen mid-fight: the sphere, the weapon (with its rounds left), Mira’s 2 copies and the concentration come back, and both tokens are drawn',r.s===snap?JSON.stringify(r):snap.slice(0,500)+'\n       '+r.s.slice(0,500),'save');

console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
