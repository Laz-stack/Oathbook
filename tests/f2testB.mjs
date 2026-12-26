/* Leveling part 2a, party B (Fighter, Rogue, Ranger, Cleric): (a), (f), (h) */
import {f2Open,PARTY_B} from './f2_head.mjs';
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:PARTY_B});
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,1500):''));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);const show=t=>console.log('       · '+t.join('\n       · '));
await E(async()=>{await lv3((n,L,pk)=>{if(n==='Ash'&&pk.prey)pk.prey=['Colossus Slayer']});
  ch('Bram').attacks=[{name:'Longsword',attackBonus:5,damage:'1d8+3 slashing'},{name:'Light crossbow',attackBonus:4,damage:'1d8+2 piercing'}];
  ch('Pip').attacks=[{name:'Shortsword',attackBonus:5,damage:'1d6+3 piercing'},{name:'Dagger',attackBonus:5,damage:'1d4+3 piercing'}];
  ch('Ash').attacks=[{name:'Longsword',attackBonus:3,damage:'1d8+1 slashing'},{name:'Longbow',attackBonus:7,damage:'1d8+3 piercing'}];
  const s=st('Pip');s.inv.push({name:'Caltrops',qty:1},{name:'Potion of Healing',qty:1})});
await E(async()=>{await fight([{type:'orc'},{type:'orc'},{type:'zombie'},{type:'skeleton'},{type:'giant bat'}]);
  place('Bram',3,3);place('Pip',3,5);place('Ash',1,4);place('Hilda',2,6);foeAt('e1',4,3);foeAt('e2',4,4);foeAt('e3',5,6);foeAt('e4',4,7);foeAt('e5',9,1);
  DM.cur.combat.foes.forEach(f=>{f.hp=f.max=60})});

/* ===== Fighter: Action Surge, Improved Critical, Second Wind at level 3 ===== */
let r=await E(async()=>{const ok=await toTurn('Bram');const c=DM.cur,cb=c.combat,i=LL();
  const w0=f2List(c).find(x=>x.k==='surge').why;
  Q(19);cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:'Longsword'});cbUi('cbpick',{k:'tgt',v:'e1'});cbUi('cbgo',{});
  cbUi('cb',{v:'f2',k:'surge'});const act=cb.pc.act;Q(19);cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:'Longsword'});cbUi('cbpick',{k:'tgt',v:'e1'});cbUi('cbgo',{});
  const e2=f2Use(c,'surge');st('Bram').hp=10;cbUi('cb',{v:'secondwind'});
  return {ok,w0,act,e2,lines:logFrom(i),surge:f2Res(c,'surge'),sw:dmFeat(c).secondWind}});
show(r.lines);
ck(/Use your action first/.test(r.w0)&&!r.act&&r.surge===0&&r.lines.some(t=>/You use Action Surge: one more action this turn \(0 left until you rest\)/.test(t)),'Action Surge: offered after the action, gives a second action (1 → 0 per rest)',r.w0);
ck(r.lines.filter(t=>/\[19\] \+5 = 24 vs AC 13 → 19, CRITICAL HIT! \(Improved Critical: 19–20\)\. Damage 2d8/.test(t)).length===2,'Improved Critical: a natural 19 is a critical hit (damage dice doubled), on both attacks');
ck(/Only one Action Surge per turn|used until you rest/i.test(r.e2)&&r.lines.some(t=>/Second Wind: 1d10 \[\d+\] \+ 3 = \d+/.test(t))&&r.sw===false,'Second Wind at level 3 heals 1d10 + 3 (the level); Action Surge cannot be used twice',r.e2);

/* ===== Rogue: Sneak Attack (ally next to the target, once per turn), Cunning Action, Hide, Fast Hands ===== */
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();const ok=await toTurn('Pip');const c=DM.cur,cb=c.combat,i=LL();place('Pip',3,4);place('Bram',5,4);foeAt('e2',4,4);
  Q(14,3,2,2);cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:'Shortsword'});cbUi('cbpick',{k:'tgt',v:'e2'});cbUi('cbgo',{});
  const off=cbBonusAttacks(c).find(b=>b.kind==='offhand');Q(15,3);if(off){cbUi('cb',{v:'bonusatk',k:'offhand'});cbUi('cbpick',{k:'weapon',v:off.weapons[0]});cbUi('cbpick',{k:'tgt',v:'e2'});cbUi('cbgo',{})}
  return {ok,off:!!off,lines:logFrom(i)}});
show(r.lines);
ck(r.lines.some(t=>/Sneak Attack 2d6 \[\d, \d\] \(an ally is next to it\)/.test(t))&&(!r.off||r.lines.filter(t=>/Sneak Attack/.test(t)).length===1),'Sneak Attack (2d6 at level 3) with an ally next to the target, only once per turn');
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();const ok=await toTurn('Pip');const c=DM.cur,cb=c.combat,i=LL();
  const chips=[...document.querySelectorAll('.f2chips .f2chip')].map(x=>x.textContent);const why=f2HideWhy(c);
  /* cover: a wall of crates between Pip and everyone */
  const M=cb.map,g=M.g.split('');for(let y=0;y<M.h;y++){g[y*M.w+1]='#'}M.g=g.join('');place('Pip',0,4);
  const why2=f2HideWhy(c);Q(17);cbUi('cb',{v:'f2',k:'chide'});const hid=!!cb.fx.hidden;
  cbUi('cb',{v:'f2',k:'cdash'});const e1=DM.cuiErr;
  const fh=f2Use(c,'fast',{item:'Potion of Healing'});
  M.g='.'.repeat(M.w*M.h);
  return {ok,chips,why,why2,hid,e1,fh,lines:logFrom(i),keys:fxPcKeys(c)}});
show(r.lines);
ck(!r.chips.some(x=>/Cunning: Hide/.test(x))&&/need cover/.test(r.why)&&r.chips.some(x=>/Cunning: Dash/.test(x))&&r.chips.some(x=>/Fast Hands/.test(x)),'Cunning Action and Fast Hands appear as bonus chips (Hide only with cover: '+r.why.slice(0,60)+'…)',r.chips.join('|'));
ck(r.why2===''&&r.hid&&r.keys.includes('hidden')&&r.lines.some(t=>/try to hide \(Cunning Action, bonus action\): Dexterity \(Stealth\) check: d20 \[17\] .*vs DC (\d+).*passive Perception.*You are hidden/.test(t)),'Hide with Cunning Action: Stealth against the best passive Perception (with cover) → hidden',r.why2);
ck(/Bonus action already used/.test(r.e1)&&/magic item/.test(r.fh),'Cunning Dash refused after the bonus action; Fast Hands refuses a potion (a magic item)',r.e1+' | '+r.fh);
r=await E(async()=>{const c=DM.cur,cb=c.combat,i=LL();cb.pc.act=false;Q(4,15);cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:'Shortsword'});cbUi('cbpick',{k:'tgt',v:'e2'});place('Pip',3,4);cbUi('cbgo',{});return {lines:logFrom(i),keys:fxPcKeys(c)}});
show(r.lines);
ck(r.lines.some(t=>/with advantage \(you are hidden\)/.test(t))&&!r.keys.includes('hidden'),'hidden: the next attack has advantage, then the hero is revealed');
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();const ok=await toTurn('Pip');const c=DM.cur,cb=c.combat,i=LL();cbUi('cb',{v:'f2',k:'fast',item:'Caltrops'});const b1=cb.pc.bonus;cbUi('cb',{v:'f2',k:'cdis'});return {ok,b1,e:DM.cuiErr,lines:logFrom(i)}});
show(r.lines);
ck(r.b1&&r.lines.some(t=>/You use your Caltrops/.test(t))&&/Bonus action already used/.test(r.e),'Fast Hands: use Caltrops as a bonus action');

/* ===== Ranger (Hunter): Colossus Slayer, Giant Killer, Horde Breaker ===== */
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();const ok=await toTurn('Ash');const c=DM.cur,cb=c.combat,i=LL();place('Ash',3,2);foeAt('e1',4,3);cbFoe(c,'e1').hp=50;
  Q(15,4);cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:'Longsword'});cbUi('cbpick',{k:'tgt',v:'e1'});cbUi('cbgo',{});
  cb.pc.act=false;Q(15,4);cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:'Longsword'});cbUi('cbpick',{k:'tgt',v:'e1'});cbUi('cbgo',{});
  return {ok,lines:logFrom(i)}});
show(r.lines);
ck(r.lines.filter(t=>/^Colossus Slayer \(once per turn, the target was already hurt\): 1d8 \[\d\] = \d slashing/.test(t)).length===1,'Colossus Slayer: +1d8 on a hit against a hurt enemy, once per turn');
r=await E(async()=>{const c=DM.cur,cb=c.combat,id=nm('Ash');const f=pbCS(c,id).character.features.find(x=>/^Hunter's Prey: /.test(x.name));f.name="Hunter's Prey: Horde Breaker";
  cb.pc.act=false;delete cb.pc.horde;cb.pc.hordeUsed=false;foeAt('e2',4,2);foeAt('e1',4,3);const i=LL();
  Q(15,4);cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:'Longsword'});cbUi('cbpick',{k:'tgt',v:'e1'});cbUi('cbgo',{});
  const L=f2List(c).find(x=>x.k==='horde');pxsAct('popxf2go',{k:'horde'});const U=JSON.stringify(DM.cui);Q(15,4);cbUi('cbpick',{k:'tgt',v:'e2'});cbUi('cbgo',{});
  const again=f2List(c).find(x=>x.k==='horde').why;return {L,U,again,lines:logFrom(i)}});
show(r.lines);
ck(r.L&&!r.L.why&&/"kind":"horde"/.test(r.U)&&r.lines.some(t=>/^Horde Breaker: you attack Orc 2 with Longsword/.test(t))&&/Used this turn/.test(r.again),'Horde Breaker: after a weapon attack, one more attack on a different enemy within 5 ft of the first target, once per turn',r.again);
r=await E(async()=>{const c=DM.cur,cb=c.combat,id=nm('Ash');pbCS(c,id).character.features.find(x=>/^Hunter's Prey: /.test(x.name)).name="Hunter's Prey: Giant Killer";
  cbUi('cb',{v:'end'});await idle();const bat=cbFoe(c,'e5');bat.hp=bat.max=60;place('Ash',3,2);foeAt('e5',4,2);bat.alt=0;cb.hs[id].react=false;
  pbIds(c).forEach(h=>{if(h!==id&&cb.hs[h])cb.hs[h].react=true});const i=LL();Q(5);foeGo('e5','Ash','Bite');render(false);const pk=cb.prompt&&cb.prompt.kind,pop=(document.querySelector('.pbreact')||{}).textContent;
  Q(14,5);cbUi('cbyes',{});await idle();return {pk,pop,lines:logFrom(i)}});
show(r.lines);
ck(r.pk==='f2gk'&&/Giant bat \(Large\) attacked Ash/.test(r.pop)&&r.lines.some(t=>/^Giant Killer \(your reaction\) on Giant bat with Longsword|Giant Killer \(your reaction\) on Giant bat/.test(t)),'Giant Killer: a Large giant bat attacks Ash from 5 ft, Ash attacks back with the reaction',r.pop);

/* ===== (f) Cleric: Turn Undead against two undead; turned enemies flee; damage ends it ===== */
r=await E(async()=>{const ok=await toTurn('Hilda');const c=DM.cur,cb=c.combat,i=LL();place('Hilda',3,6);foeAt('e3',5,6);foeAt('e4',4,7);
  Q(3,4);cbUi('cb',{v:'f2',k:'turn'});const t=cb.foes.filter(f=>f.fx.turned).map(f=>f.name);const keys=cb.foes.filter(f=>f.key==='zombie'||f.key==='skeleton').map(f=>fxFoeKeys(f));
  render(false);const badge=document.querySelectorAll('.tok [class*=fxb], .tok .fxb').length;
  return {ok,t,keys,lines:logFrom(i),cd:f2Res(c,'cd')}});
show(r.lines);
ck(r.t.length===2&&r.cd===0&&r.lines.some(t=>/Channel Divinity: Turn Undead \(action, DC 13\): Zombie Wisdom save: d20 \[3\] \+0 = 3 vs DC 13 → FAILURE → turned; Skeleton Wisdom save: d20 \[4\] -1 = 3 vs DC 13 → FAILURE → turned/.test(t))&&r.keys.every(k=>k.includes('turned')),'(f) Turn Undead (DC 13): the zombie and the skeleton both fail their Wisdom saves and are turned',JSON.stringify(r.keys));
r=await E(async()=>{const c=DM.cur,cb=c.combat;cbUi('cb',{v:'end'});const i=LL();for(const f of cb.foes.filter(f=>f.fx.turned)){const p0=[f.x,f.y];cb.plans[f.id]={action:'attack',move:'advance'};cb.cur=f.id;cb.hero=null;pbFoeTurn(c,f);if(cb.prompt)cbUi('cbno',{})}
  await idle();const z=cb.foes.find(f=>f.key==='zombie');const hp=z.hp;cbFoeDamage(c,z,3,'fire',{});return {lines:logFrom(i),z:z.fx.turned,sk:!!cb.foes.find(f=>f.key==='skeleton').fx.turned}});
show(r.lines);
ck(r.lines.some(t=>/Zombie is turned: it uses its whole turn to flee from Hilda \(Dash\)/.test(t))&&r.lines.some(t=>/Skeleton is turned/.test(t))&&!r.z&&r.sk,'(f) on their turns the turned undead flee (Dash, no attack); damage ends Turned for the zombie');

/* ===== Cleric: Preserve Life ===== */
r=await E(async()=>{const ok=await toTurn('Hilda');const c=DM.cur,cb=c.combat;['Bram','Pip'].forEach(n=>{const s=st(n);s.hp=2});place('Hilda',3,6);place('Bram',4,5);place('Pip',3,4);place('Ash',11,0);const s=st('Ash');s.hp=1;
  pbWith(c,nm('Hilda'),()=>{dmFeat(c).cd=1});const P=f2PlPlan(c);pxsAct('popxf2go',{k:'plife'});const pop=(document.querySelector('#ddpop')||{}).textContent;const i=LL();pxsAct('popxf2do',{k:'plife'});
  return {ok,P,pop,lines:logFrom(i),hp:['Bram','Pip','Ash'].map(n=>st(n).hp+'/'+st(n).hpMax)}});
show(r.lines);
ck(r.P.pool===15&&r.lines.some(t=>/Preserve Life \(action, up to 15 HP shared, nobody above half\): /.test(t))&&r.hp[2]==='1/'+r.hp[2].split('/')[1]&&/Preserve Life shares up to 15 HP/.test(r.pop),'Preserve Life: 15 HP (5 × level 3) shared among heroes within 30 ft, nobody above half; Ash (far away) gets nothing',JSON.stringify(r.hp));


/* ===== (h) Auto with AI: the features are in the list of valid options ===== */
r=await E(async()=>{const c=DM.cur,out={};for(const n of ['Bram','Hilda','Pip']){const ok=await toTurn(n);if(!ok)continue;const cb=c.combat;pbWith(c,nm(n),()=>{dmFeat(c).surge=1;dmFeat(c).cd=1});out[n]=pbOptions(c).map(o=>o.label)}return out});
ck((r.Bram||[]).some(x=>/Action Surge/.test(x))&&(r.Hilda||[]).some(x=>/Preserve Life|Turn Undead/.test(x)),'(h) Auto with AI: Action Surge, Preserve Life / Turn Undead are in the list of valid options',JSON.stringify(r));

/* ===== (h) Auto with rules uses the features ===== */
r=await E(async()=>{const c=DM.cur;if(c.combat){c.combat.foes.forEach(f=>{f.hp=0;f.status='dead'});cbFinish(c,'victory');await idle()}c.postCombat=null;pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax;s.death={s:0,f:0,stable:false,dead:false};s.cond=[];s.feat=Object.assign(s.feat,{surge:1,cd:1});s.slots&&(s.slots.used=0)});
  dmSave();PLAN=(f)=>({action:'attack',move:'hold'});window.CAPL=[];cbBegin(c,{terrain:'open',enemies:[{type:'orc'},{type:'orc'},{type:'skeleton'},{type:'zombie'},{type:'orc'}]});await idle();
  const cb=c.combat;cb.map.g='.'.repeat(cb.map.w*cb.map.h);place('Bram',4,4);foeAt('e1',5,4);foeAt('e2',5,5);foeAt('e3',3,6);foeAt('e4',2,6);foeAt('e5',6,6);place('Hilda',2,5);place('Pip',4,5);place('Ash',1,1);
  cb.foes.forEach(f=>{f.hp=f.max=90});c.party.members.forEach(m=>m.control='auto_rules');if(cb.cur==='pc'){cb.tctl='auto_rules';pbAutoGo(c,false);await idle()}else pbRun(c);
  for(let g=0;g<30&&c.combat;g++){if(c.combat.prompt){pbRun(c)}if(c.combat&&c.combat.autoHold)pbAutoGo(c,false);else if(c.combat&&c.combat.cur!=='pc')pbRun(c);await idle();await W(5);if(c.combat&&c.combat.round>=3)break}
  const L=window.CAPL||[];window.CAPL=null;return {lines:L}});
const auto=r.lines;
const has=re=>auto.some(t=>re.test(t));
if(process.env.AUTO)show(auto);console.log('       auto-fight lines with features:');show(auto.filter(t=>/Action Surge|Turn Undead|Cunning Action|Sneak Attack|Colossus|Preserve Life|Improved Critical/.test(t)).slice(0,12));
ck(has(/Action Surge/)&&has(/Turn Undead/),'(h) Auto with rules: Bram uses Action Surge with two enemies in reach; Hilda uses Turn Undead with two undead within 30 ft');
console.log('errors',JSON.stringify(errs));
await b.close();process.exit(bad?1:0);
