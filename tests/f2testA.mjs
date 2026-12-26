/* Leveling part 2a, party A (Barbarian, Paladin, Monk, Bard): (a)-(e), (g), (j) */
import {f2Open,PARTY_A} from './f2_head.mjs';
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:PARTY_A});
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,1500):''));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);const show=t=>console.log('       · '+t.join('\n       · '));
await E(async()=>{await lv3((n,L,pk)=>{if(n==='Seren'&&pk.style)pk.style=['Protection']});const g=ch('Grom');if(!g.attacks.some(a=>a.name==='Greataxe'))g.attacks.unshift({name:'Greataxe',attackBonus:5,damage:'1d12+3 slashing'});ch('Seren').attacks=[{name:'Battleaxe',attackBonus:5,damage:'1d8+3 slashing'},{name:'Javelin',attackBonus:5,damage:'1d6+3 piercing'}];ch('Lin').attacks=ch('Lin').attacks.filter(a=>a.name!=='Quarterstaff'&&a.name!=='Spear')});
await E(async()=>{await fight([{type:'goblin'},{type:'goblin'},{type:'skeleton'},{type:'goblin'},{type:'skeleton'}]);
  place('Grom',3,3);place('Seren',3,5);place('Lin',6,3);place('Tam',1,4);foeAt('e1',4,3);foeAt('e2',4,5);foeAt('e3',7,3);foeAt('e4',9,8);foeAt('e5',9,1)});

/* ===== (b) Barbarian: Rage with Frenzy, Reckless Attack, Frenzy attack, exhaustion ===== */
let r=await E(async()=>{const ok=await toTurn('Grom');const c=DM.cur,cb=c.combat,i=LL();
  const L0=f2List(c).map(x=>x.name+' ['+x.cost+(x.why?' — '+x.why:'')+']');
  cbUi('cb',{v:'f2',k:'frenzy'});cbUi('cb',{v:'f2',k:'reckless'});Q(9,4,5);
  cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:'Greataxe'});cbUi('cbpick',{k:'tgt',v:'e1'});cbUi('cbgo',{});
  const fr=cbBonusAttacks(c).some(b=>b.kind==='frenzy');
  return {ok,L0,lines:logFrom(i),fx:Object.keys(cb.fx),rage:dmFeat(c).rage,fr}});
show(r.lines);
ck(r.ok&&r.fx.includes('rage')&&r.fx.includes('frenzy')&&r.fx.includes('reckless')&&r.rage===2,'(b) Rage with Frenzy uses a rage (3 → 2) and adds the Frenzy and Reckless Attack effects',r.fx.join(','));
ck(r.lines.some(t=>/Greataxe: d20 with advantage \(Reckless Attack\) \[9, 4\] keeps 9/.test(t)),'(b) Reckless Attack: the Greataxe attack rolls with advantage');
ck(!r.fr,'(b) no Frenzy attack on the turn the frenzy starts');
r=await E(async()=>{const c=DM.cur,cb=c.combat;const i=LL();Q(15);const res=foeGo('e1','Grom','Scimitar');const pk=cb.prompt&&cb.prompt.kind;if(pk)cbUi('cbno',{});await idle();return {lines:logFrom(i),res,pk}});
show(r.lines);
ck(r.lines.some(t=>/Scimitar: d20 with advantage \(Reckless Attack\)/.test(t)),'(b) the goblin attacks Grom with advantage (Reckless Attack); Tam is offered Cutting Words first ('+r.pk+', declined)');
r=await E(async()=>{const ok=await toTurn('Grom');const c=DM.cur,cb=c.combat,i=LL();const fx0=Object.keys(cb.fx);const fr=cbBonusAttacks(c).find(b=>b.kind==='frenzy');
  const chips=[...document.querySelectorAll('.f2chips .f2chip')].map(x=>x.textContent);
  const t=cb.foes.find(f=>cbActive(f)&&mapD(c,'pc',f.id)<=5);
  Q(14);if(fr&&t){cbUi('cb',{v:'bonusatk',k:'frenzy'});cbUi('cbpick',{k:'weapon',v:'Greataxe'});cbUi('cbpick',{k:'tgt',v:t.id});cbUi('cbgo',{})}
  const e0=st('Grom').exh||0;pxsAct('popxf2go',{k:'endrage'});await idle();
  return {ok,fx0,fr:!!fr,chips,lines:logFrom(i),exh:st('Grom').exh,e0,bonus:cb.pc.bonus}});
show(r.lines);
ck(r.ok&&!r.fx0.includes('reckless'),'(b) Reckless Attack ends at the start of Grom’s next turn');
ck(r.fr&&r.chips.some(x=>/Frenzy attack/.test(x))&&r.lines.some(t=>/^Frenzy \(bonus action\): you attack/.test(t)),'(b) next turn: the Frenzy bonus attack is offered (also as a chip) and used',r.chips.join('|'));
r=await E(async()=>{const c=DM.cur,cb=c.combat;cbUi('cb',{v:'end'});await idle();const ok=await toTurn('Grom');
  const i=LL();cbUi('cb',{v:'endrage'});await idle();return {ok,exh:st('Grom').exh,lines:logFrom(i)}});
show(r.lines);
ck(r.exh===1&&r.lines.some(t=>/frenzied rage ends: you gain one level of exhaustion \(now level 1\)/.test(t)),'(b) ending the frenzied rage gives one level of exhaustion',r.exh);
r=await E(()=>{const c=DM.cur,s=st('Grom'),hp=s.hpMax;s.exh=4;pbWith(c,nm('Grom'),()=>fxSync(c));const a={max:s.hpMax,base:s.hpBase};s.exh=3;pbWith(c,nm('Grom'),()=>fxSync(c));const b2={max:s.hpMax};
  s.exh=1;pbWith(c,nm('Grom'),()=>fxSync(c));
  const fake={state:{exh:6,hp:5,hpMax:10,death:{dead:false}}};f2Exh(fake);
  const sp=pbWith(c,nm('Grom'),()=>{s.exh=5;const v=cbSpeed(c);s.exh=2;const v2=cbSpeed(c);s.exh=1;return [v,v2]});
  const dis=pbWith(c,nm('Grom'),()=>{s.exh=3;const m=dmRollMath(c,{kind:'save',ab:'con',dc:10});s.exh=1;return m.dis});
  return {hp,a,b2,dead:fake.state.death.dead,sp,dis}});
ck(r.a.max===Math.floor(r.hp/2)&&r.a.base===r.hp&&r.b2.max===r.hp&&r.dead&&r.sp[0]===0&&r.sp[1]===15&&r.dis.includes('exhaustion'),'(b) exhaustion: level 2 halves speed, 3 disadvantage on saves, 4 halves max HP ('+r.hp+' → '+r.a.max+', back at 3), 5 speed 0, 6 death',JSON.stringify(r));

/* ===== (c) Paladin: Divine Smite on a normal hit and on a critical hit; Sacred Weapon; Turn the Unholy; Divine Sense ===== */
r=await E(async()=>{const ok=await toTurn('Seren');const c=DM.cur,cb=c.combat,i=LL();place('Seren',3,5);foeAt('e2',4,5);cbFoe(c,'e2').hp=30;cbFoe(c,'e2').max=30;
  Q(12);cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:'Battleaxe'});cbUi('cbpick',{k:'tgt',v:'e2'});cbUi('cbgo',{});
  const ask=cb.pc.ask&&cb.pc.ask.kind,card=(document.querySelector('.f2ask')||{}).textContent||'';
  pxsAct('popxf2ans',{v:'1'});const s1=st('Seren').slots.used;return {ok,ask,card,lines:logFrom(i),s1}});
show(r.lines);
ck(r.ask==='smite'&&/Divine Smite\?/.test(r.card)&&/1st-level: 2d8/.test(r.card),'(c) after a melee hit the app asks: Divine Smite? (1st-level slot: 2d8)',r.card);
ck(r.lines.some(t=>/^Your Divine Smite \(1st-level slot, 2 slots left\): 2d8 \[\d, \d\] = \d+ radiant/.test(t))&&r.s1===1,'(c) normal hit: 2d8 radiant, one slot spent');
r=await E(async()=>{const c=DM.cur,cb=c.combat,i=LL();cbUi('cb',{v:'f2',k:'surge'});
  /* a second attack this turn with a forced natural 20 against the skeleton (undead): Seren uses the Testing action reset */
  cb.pc.act=false;foeAt('e3',3,6);cbFoe(c,'e3').hp=60;cbFoe(c,'e3').max=60;Q(20);cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:'Battleaxe'});cbUi('cbpick',{k:'tgt',v:'e3'});cbUi('cbgo',{});
  const card=(document.querySelector('.f2ask')||{}).textContent||'';pxsAct('popxf2ans',{v:'1'});return {lines:logFrom(i),card}});
show(r.lines);
ck(/1st-level: 6d8/.test(r.card)&&r.lines.some(t=>/natural 20, CRITICAL HIT/.test(t))&&r.lines.some(t=>/Divine Smite \(1st-level slot, 1 slot left\): 6d8 \[[\d, ]+\] \(critical hit: dice doubled\) \(\+1d8 against undead\)/.test(t)),'(c) critical hit on the skeleton: (2d8 + 1d8 undead) doubled = 6d8',r.card);
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();const ok=await toTurn('Seren');const c=DM.cur,cb=c.combat,i=LL();
  
  const L=f2List(c).filter(x=>['sacred','unholy','dsense','loh'].includes(x.k)).map(x=>x.name+':'+(x.why||'ok'));
  cbUi('cb',{v:'f2',k:'sacred'});const w=cbWeapon(c,'Battleaxe').bonus;return {ok,L,lines:logFrom(i),w,fx:Object.keys(cb.fx),cd:f2Res(c,'cd')}});
show(r.lines);
ck(r.fx.includes('sacred')&&r.w===5+2&&r.cd===0&&r.lines.some(t=>/Sacred Weapon \(action\): your Battleaxe glows/.test(t)),'(c) Sacred Weapon: +2 (Charisma) to Battleaxe attacks (5 → 7), Channel Divinity spent',JSON.stringify(r.L));
r=await E(async()=>{const c=DM.cur,cb=c.combat,i=LL();cb.pc.act=false;const e=f2Use(c,'unholy');cb.pc.act=false;const before=dmFeat(c).ds;cbUi('cb',{v:'f2',k:'dsense'});return {e,lines:logFrom(i),ds:f2Res(c,'ds'),before}});
show(r.lines);
ck(/Channel Divinity is used until you rest/.test(r.e),'(c) Turn the Unholy is refused: Channel Divinity already used (one per rest)');
ck(r.ds===2&&r.lines.some(t=>/Divine Sense \(action, 2 left until a long rest\): Skeleton( \d)? \(undead, \d+ ft\)/.test(t)),'(c) Divine Sense (3 uses = 1 + Charisma) finds the skeleton',r.ds);

/* ===== (d) Monk: Flurry of Blows (1 ki), Open Hand Technique, Deflect Missiles (and throw back), Patient Defense, Step of the Wind ===== */
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();const ok=await toTurn('Lin');const c=DM.cur,cb=c.combat,i=LL();
  const g=cb.foes.filter(f=>cbActive(f)&&f.key==='goblin');foeAt(g[0].id,7,3);place('Lin',6,3);const t=g[0].id;cbFoe(c,t).hp=30;cbFoe(c,t).max=30;
  Q(15,3);cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:'Unarmed Strike'});cbUi('cbpick',{k:'tgt',v:t});cbUi('cbgo',{});
  const k0=f2Res(c,'ki');const chips=[...document.querySelectorAll('.f2chips .f2chip')].map(x=>x.textContent);
  /* goblins have 7 HP: give it more so it survives the strikes */
  cbFoe(c,t).hp=30;cbFoe(c,t).max=30;
  Q(16,2,3,2);cbUi('cb',{v:'bonusatk',k:'flurry'});cbUi('cbpick',{k:'tgt',v:t});cbUi('cbgo',{});
  const ask1=cb.pc.ask&&cb.pc.ask.kind,card=(document.querySelector('.f2ask')||{}).textContent;
  Q(3);pxsAct('popxf2ans',{v:'prone'});const ask2=cb.pc.ask&&cb.pc.ask.kind;
  Q(4);pxsAct('popxf2ans',{v:'push'});
  return {ok,k0,k1:f2Res(c,'ki'),chips,ask1,ask2,card,lines:logFrom(i),cond:cbFoe(c,t).cond,pos:[cbFoe(c,t).x,cbFoe(c,t).y]}});
show(r.lines);
ck(r.k0===3&&r.k1===2&&r.chips.some(x=>/Flurry of Blows/.test(x))&&r.lines.some(t=>/Flurry of Blows \(bonus action, 1 ki point, 2 left\)/.test(t))&&r.lines.filter(t=>/^Flurry of Blows \(strike [12] of 2\): you attack/.test(t)).length===2,'(d) Flurry of Blows: 1 ki (3 → 2), two unarmed strikes, offered as a chip',r.chips.join('|'));
ck(r.ask1==='oh'&&/Save DC 12/.test(r.card)&&r.lines.some(t=>/Open Hand Technique \(knock down\): .*Dexterity save.*vs DC 12 → FAILURE.*falls prone/.test(t))&&r.lines.some(t=>/Open Hand Technique \(push\): .*Strength save.*→ FAILURE.*pushed 15 ft/.test(t))&&r.cond.includes('prone'),'(d) Open Hand Technique after each Flurry hit: knocked prone (Dex save), then pushed 15 ft (Str save), ki DC 12',r.card);
r=await E(async()=>{const c=DM.cur,cb=c.combat;cbUi('cb',{v:'end'});await idle();
  const g=cb.foes.find(f=>cbActive(f)&&f.key==='goblin'&&f.id==='e4')||cb.foes.find(f=>cbActive(f)&&f.key==='goblin');foeAt(g.id,9,8);const i=LL();
  Q(17);const res=foeGo(g.id,'Lin','Shortbow','hold');const cut=cb.prompt&&cb.prompt.kind;if(cut==='f2cut')cbUi('cbno',{});const pr=cb.prompt&&cb.prompt.kind,pop=(document.querySelector('.pbreact')||{}).textContent;render(false);const pop2=(document.querySelector('.pbreact')||{}).textContent;
  Q(6,1);cbUi('cbyes',{});const pr2=cb.prompt&&cb.prompt.kind;const k1=pbWith(c,nm('Lin'),()=>f2Res(c,'ki'));Q(12,2);cbUi('cbyes',{});await idle();
  return {res,pr,pr2,pop:pop2,lines:logFrom(i),k1,k2:pbWith(c,nm('Lin'),()=>f2Res(c,'ki')),hp:st('Lin').hp,max:st('Lin').hpMax}});
show(r.lines);
ck(r.pr==='f2defl'&&/Deflect Missiles: reduce the damage by 1d10 \+ 6/.test(r.pop),'(d) a Shortbow hit on Lin (Tam declines Cutting Words): the app asks Deflect Missiles (1d10 + Dex 3 + level 3)',r.pop);
ck(r.lines.some(t=>/Deflect Missiles: 1d10 \[6\] \+3 \+ 3 = 12, 3 → 0: caught!/.test(t))&&r.pr2==='f2throw','(d) the damage (3) drops to 0: caught, and the app offers to throw it back');
ck(r.k1===2&&r.k2===1&&r.lines.some(t=>/throw the missile back \(Deflect Missiles, 1 ki point, 1 left\)/.test(t)),'(d) throwing it back costs 1 ki (2 → 1) and is a ranged attack');
r=await E(async()=>{const ok=await toTurn('Lin');const c=DM.cur,cb=c.combat,i=LL();cbUi('cb',{v:'f2',k:'patient'});const d=cb.pc.dodge;const e=f2Use(c,'swdash');return {ok,d,e,lines:logFrom(i),ki:f2Res(c,'ki'),fx:fxPcKeys(c)}});
show(r.lines);
ck(r.d&&r.ki===0&&/Bonus action already used/.test(r.e)&&r.fx.includes('dodge'),'(d) Patient Defense: 1 ki (1 → 0), Dodge as a bonus action; Step of the Wind then refused (bonus action used)',r.e);

/* ===== (e) Bard: Bardic Inspiration given and used (prompt), Cutting Words ===== */
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();const ok=await toTurn('Tam');const c=DM.cur,cb=c.combat,i=LL();
  const chip=[...document.querySelectorAll('.f2chips .f2chip')].map(x=>x.textContent),bi0=f2Res(c,'bi');
  pxsAct('popxf2go',{k:'insp'});const pop=[...document.querySelectorAll('#ddpop .pxqp b')].map(x=>x.textContent);
  pxsAct('popxf2do',{k:'insp',id:nm('Grom')});return {ok,chip,pop,lines:logFrom(i),bi0,bi:f2Res(c,'bi'),g:st('Grom').insp}});
show(r.lines);
ck(r.chip.includes('Inspire')&&r.pop.includes('Grom')&&r.bi===r.bi0-1&&r.g&&r.g.d===6&&r.lines.some(t=>new RegExp('give Bardic Inspiration to Grom \\(bonus action, '+r.bi+' left until a long rest\\): a d6').test(t)),'(e) Bardic Inspiration (bonus action) gives Grom a d6 ('+r.bi0+' → '+r.bi+' left)',JSON.stringify(r.pop));
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();const ok=await toTurn('Grom');const c=DM.cur,cb=c.combat,i=LL();
  const t=cb.foes.find(f=>cbActive(f));foeAt(t.id,4,3);place('Grom',3,3);t.ac=15;t.hp=40;t.max=40;t.cond=[];
  const bdg=!!document.querySelector('.pbh.me .fxb, .tok.pbh.me [class*=fx]');
  Q(8);cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:'Greataxe'});cbUi('cbpick',{k:'tgt',v:t.id});cbUi('cbgo',{});
  const ask=cb.pc.ask&&cb.pc.ask.kind,card=(document.querySelector('.f2ask')||{}).textContent,n0=LL()-i;
  Q(5);pxsAct('popxf2ans',{v:'yes'});return {ok,ask,card,n0,lines:logFrom(i),insp:st('Grom').insp,keys:fxPcKeys(c)}});
show(r.lines);
ck(r.ask==='insp'&&/Your roll against .*: 13 vs AC 15, a miss\. Add your d6\?/.test(r.card)&&r.n0===0,'(e) Grom rolls 8 + 5 = 13 vs AC 15: the app pauses and asks to add the d6 (nothing rolled twice)',r.card);
ck(r.lines.some(t=>/\[8\] \+5 \+ Bardic Inspiration \d = \d+ vs AC 15 → HIT/.test(t))&&!r.insp&&!r.keys.includes('insp'),'(e) the die is added to the same roll (8 + 5 + die), the attack hits and the effect ends');
r=await E(async()=>{cbUi('cb',{v:'end'});await idle();const c=DM.cur,cb=c.combat;place('Tam',1,4);place('Seren',3,5);const g=cb.foes.find(f=>cbActive(f));foeAt(g.id,4,6);const i=LL();
  Q(16);const res=foeGo(g.id,'Seren','Scimitar');render(false);const pop=(document.querySelector('.pbreact')||{}).textContent,pk=cb.prompt&&cb.prompt.kind;
  Q(6);pxsAct('popxf2rv',{v:'atk'});await idle();return {pk,pop,lines:logFrom(i),bi:pbWith(c,nm('Tam'),()=>f2Res(c,'bi')),react:cb.hs[nm('Tam')].react||(cb.mount===nm('Tam')&&cb.react)}});
show(r.lines);
ck(r.pk==='f2prot'||r.pk==='f2cut','(e) a goblin attacks Seren (the reaction prompts appear)',r.pk+' '+r.pop);

/* ===== Paladin Protection (reaction, shield) ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;place('Grom',3,4);place('Seren',3,5);const g=cb.foes.find(f=>cbActive(f));foeAt(g.id,4,3);const i=LL();
  cb.hs[nm('Seren')].react=false;if(cb.mount===nm('Seren'))cb.react=false;cb.hs[nm('Tam')].react=true;if(cb.mount===nm('Tam'))cb.react=true;
  Q(12,15);foeGo(g.id,'Grom','Scimitar');render(false);const pk=cb.prompt&&cb.prompt.kind,pop=(document.querySelector('.pbreact')||{}).textContent;
  cbUi('cbyes',{});if(cb.prompt&&cb.prompt.kind==='f2cut')cbUi('cbno',{});await idle();return {pk,pop,lines:logFrom(i)}});
show(r.lines);
ck(r.pk==='f2prot'&&/Protection gives the attack disadvantage/.test(r.pop)&&r.lines.some(t=>/Scimitar: d20 with disadvantage \(Protection \(Seren\)\) \[12, 15\] keeps 12/.test(t)),'Protection: Seren (with a shield, 5 ft from Grom) is asked first; the attack on Grom rolls with disadvantage',r.pop);

/* ===== (j) close and reopen mid-fight: uses, ki, effects and the Inspiration die are restored ===== */
r=await E(async()=>{const ok=await toTurn('Tam');const c=DM.cur,cb=c.combat;cbUi('cb',{v:'f2',k:'insp',id:nm('Lin')});dmSave();
  const pick=()=>JSON.stringify({F:pbIds(c).map(id=>pbSt(c,id).feat),insp:pbIds(c).map(id=>pbSt(c,id).insp||null),exh:pbIds(c).map(id=>pbSt(c,id).exh),hs:Object.keys(cb.hs).map(id=>Object.keys(cb.hs[id].fx).sort()),foes:cb.foes.map(f=>Object.keys(f.fx)),slots:pbIds(c).map(id=>pbSt(c,id).slots)});
  window.SNAP=pick();return {ok,snap:SNAP,id:c.id}});
const snapJ=r.snap;
await p.waitForTimeout(300);await p.evaluate(()=>DM.chain.then(()=>1));{const __ls=await p.evaluate(()=>JSON.stringify(Object.assign({},localStorage)));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k]);console.log('STORAGE RESTORED')}}catch(e){}},__ls)}await p.goto(URL+'?keep=1');await p.waitForTimeout(400);
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return true},null,{timeout:20000,polling:300});await p.waitForTimeout(300);
r=await E(()=>{const c=DM.cur,cb=c.combat;return {snap:JSON.stringify({F:pbIds(c).map(id=>pbSt(c,id).feat),insp:pbIds(c).map(id=>pbSt(c,id).insp||null),exh:pbIds(c).map(id=>pbSt(c,id).exh),hs:Object.keys(cb.hs).map(id=>Object.keys(cb.hs[id].fx).sort()),foes:cb.foes.map(f=>Object.keys(f.fx)),slots:pbIds(c).map(id=>pbSt(c,id).slots)}),feat:!!document.querySelector('[data-act=popxf2]'),chips:document.querySelectorAll('.f2chips .f2chip').length}});
ck(r.snap===snapJ&&r.feat,'(j) close and reopen mid-fight: ki, Channel Divinity, slots, rages, Inspiration dice, exhaustion and active effects are all back; the Features button is there',r.snap===snapJ?'':snapJ+'\n       '+r.snap);
await E(async()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));{const _dl=dmLog;dmLog=function(r,t){if(window.CAPL)window.CAPL.push(String(t));return _dl.apply(this,arguments)}}window.nm=n=>pbIds(DM.cur).find(id=>pbName(DM.cur,id)===n);window.st=n=>pbSt(DM.cur,n?nm(n):DM.cur.party.captain);window.LL=()=>DM.cur.log.length;window.logFrom=i=>DM.cur.log.slice(i).map(e=>e.text);window.Q=(...v)=>{F2.q=v};window.place=(n,x,y)=>{const c=DM.cur,cb=c.combat,id=nm(n);if(id===cb.mount)cb.map.pc={x,y};else cb.hs[id].pos={x,y}};window.foeAt=(fid,x,y)=>{const f=cbFoe(DM.cur,fid);f.x=x;f.y=y;f.alt=0};
  window.idle=async()=>{for(let i=0;i<600&&(DM.busy||(DM.cur&&DM.cur.combat&&DM.cur.combat.aiWait));i++)await W(10);await W(5)};
  DM.fn={json:async()=>{await W(5);const c=DM.cur;if(c&&c.combat)return {narration:'.',enemies:c.combat.foes.filter(f=>f.status==='active').map(f=>({id:f.id,action:'hold',move:'hold'}))};return {narration:'Quiet.',changes:[],suggestions:['Rest'],summary:'s'}}}});

/* ===== (g) rests restore the right uses; Song of Rest; Lay on Hands and Inspiration outside a fight ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;cb.foes.forEach(f=>{f.hp=0;f.status='dead'});cbFinish(c,'victory');await idle();
  const F0=n=>pbSt(c,nm(n)).feat;pbWith(c,nm('Seren'),()=>{dmFeat(c).loh=9});const before={bi:F0('Tam').bi,ds:F0('Seren').ds,rage:F0('Grom').rage,loh:9};
  pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=Math.max(1,s.hp-8)});
  cbUi('cbrest',{v:'short'});await idle();
  const F=n=>pbSt(c,nm(n)).feat;const after={ki:F('Lin').ki,cd:F('Seren').cd,bi:F('Tam').bi,ds:F('Seren').ds,rage:F('Grom').rage,loh:F('Seren').loh};
  const rows=[...document.querySelectorAll('#ddpop .pbrr')].map(x=>x.textContent);
  pxsAct('popxf2out',{k:'song',id:nm('Tam')});const i=LL();
  const g=nm('Grom');pxsAct('popxpbhd',{id:g});pxsAct('popxpbhd',{id:g});
  return {before,after,rows,lines:logFrom(i)}});
show(r.lines);
ck(r.after.ki===3&&r.after.cd===1&&r.after.bi===r.before.bi&&r.after.ds===r.before.ds&&r.after.rage===r.before.rage&&r.after.loh===9,'(g) short rest: ki (3) and Channel Divinity (1) come back; Bardic Inspiration, Divine Sense, rages and Lay on Hands do not',JSON.stringify(r.after)+' before '+JSON.stringify(r.before));
ck(r.rows.some(t=>/Song of Rest/.test(t))&&r.lines.filter(t=>/Song of Rest \(Tam\): Grom heals 1d6 \[\d\] extra/.test(t)).length===1&&r.lines.filter(t=>/Hit die for Grom/.test(t)).length===2,'(g) Song of Rest (performed from the short-rest window): Grom’s first hit die heals 1d6 more, the second does not');
r=await E(async()=>{const c=DM.cur;popClose({now:true});const i=LL();const s=st('Lin');s.hp=Math.max(1,s.hpMax-6);s.cond.push('poisoned');pbWith(c,nm('Seren'),()=>{dmFeat(c).loh=15});
  if(pxRailOn(c)){VIS.rtab='party';VIS.pin=true}else{VIS.tab='party';VIS.drawer=true;VIS.drawerAnim=false}render(false);
  const panel=(document.querySelector('.f2out')||{}).textContent||'';
  pxsAct('popxf2lohp',{id:nm('Seren')});const pop=(document.querySelector('#ddpop')||{}).textContent;
  pxsAct('popxf2out',{k:'loh',id:nm('Seren'),to:nm('Lin')});pxsAct('popxf2out',{k:'cure',id:nm('Seren'),to:nm('Lin')});
  return {panel,pop,lines:logFrom(i),hp:s.hp,max:s.hpMax,pois:s.cond.includes('poisoned'),loh:pbSt(c,nm('Seren')).feat.loh}});
show(r.lines);
ck(/Lay on Hands/.test(r.panel)&&/Divine Sense/.test(r.panel)&&/Bardic Inspiration/.test(r.panel)&&r.hp===r.max&&!r.pois&&r.lines.some(t=>/Lay on Hands \(Seren\): 6 HP to Lin/.test(t))&&r.lines.some(t=>/5 points cure the poison on Lin/.test(t)),'outside a fight (Party panel): Lay on Hands heals Lin 6 HP and cures poison for 5 points',r.panel.slice(0,200));
r=await E(async()=>{const c=DM.cur;pbSt(c,nm('Lin')).insp=null;delete pbSt(c,nm('Lin')).insp;pbWith(c,nm('Tam'),()=>{dmFeat(c).bi=1});const i=LL();
  pxsAct('popxf2out',{k:'insp',id:nm('Tam'),to:nm('Lin')});const j=LL();
  c.pending={kind:'check',ab:'dex',skill:'Acrobatics',dc:20,reason:'leap the gap',who:nm('Lin')};render(false);
  const m=pbWith(c,nm('Lin'),()=>dmRollMath(c,c.pending));Q(20-m.bonus-3);dmRollNow();
  const card=(document.querySelector('.f2ask')||{}).textContent||'',held=!!c.f2insp,n0=LL()-j;
  Q(5);pxsAct('popxf2iy',{});await idle();return {card,held,n0,lines:logFrom(i),insp:!!pbSt(c,nm('Lin')).insp}});
show(r.lines);
ck(r.held&&/Lin rolled d20 \[\d+\] for a total of 17 vs DC 20: a failure\. Add the Bardic Inspiration d6\?/.test(r.card)&&r.n0===0,'outside a fight: Lin’s check fails by 3, the roll card asks to add the d6 (the roll is not logged twice)',r.card);
{const m=r.lines.map(t=>t.match(/Lin: Dexterity \(Acrobatics\) check: d20 \[\d+\] \+ \d+ \+ Bardic Inspiration (\d) = (\d+) vs DC 20 → (\w+)/)).find(Boolean);ck(m&&+m[2]===17+(+m[1])&&m[3]===(+m[2]>=20?'SUCCESS':'FAILURE')&&!r.insp,'the d6 ('+(m&&m[1])+') is added to the same roll: '+(m&&m[2])+' vs DC 20; the die is used')}
r=await E(async()=>{const c=DM.cur;pbSt(c,nm('Grom')).exh=1;dmApply(c,[{op:'long_rest'}]);const F=n=>pbSt(c,nm(n)).feat;return {bi:F('Tam').bi,ds:F('Seren').ds,rage:F('Grom').rage,loh:F('Seren').loh,ki:F('Lin').ki,exh:pbSt(c,nm('Grom')).exh}});
ck(r.bi===3&&r.ds===3&&r.rage===3&&r.loh===15&&r.ki===3&&r.exh===0,'(g) long rest: Bardic Inspiration 3, Divine Sense 3, rages 3, Lay on Hands 15, ki 3, exhaustion 1 → 0',JSON.stringify(r));

/* ===== (h) Auto with rules, party A ===== */
r=await E(async()=>{const c=DM.cur;c.postCombat=null;c.pending=null;delete c.f2insp;pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax;s.cond=[]});
  DM.fn={json:async(pr)=>{await W(5);const c=DM.cur;if(c&&c.combat)return {narration:'.',enemies:c.combat.foes.filter(f=>f.status==='active').map(f=>({id:f.id,action:'attack',move:'hold'}))};return {narration:'Quiet.',changes:[],suggestions:['Go'],summary:'s'}}};
  window.CAPL=[];cbBegin(c,{terrain:'open',enemies:[{type:'orc'},{type:'orc'},{type:'skeleton'},{type:'orc'}]});await idle();
  const cb=c.combat;cb.map.g='.'.repeat(cb.map.w*cb.map.h);place('Grom',4,4);place('Lin',4,6);place('Seren',2,5);place('Tam',1,1);foeAt('e1',5,4);foeAt('e2',5,6);foeAt('e3',3,6);foeAt('e4',5,5);
  cb.foes.forEach(f=>{f.hp=f.max=45});c.party.members.forEach(m=>m.control='auto_rules');if(cb.cur==='pc'){cb.tctl='auto_rules';pbAutoGo(c,false);await idle()}else pbRun(c);
  for(let g=0;g<30&&c.combat;g++){if(c.combat.autoHold)pbAutoGo(c,false);else if(c.combat.cur!=='pc')pbRun(c);await idle();await W(5);if(c.combat&&c.combat.round>=3)break}
  const L=window.CAPL||[];window.CAPL=null;return {lines:L}});
{const has=re=>r.lines.some(t=>re.test(t));if(process.env.AUTO)show(r.lines);
show(r.lines.filter(t=>/Flurry|Reckless|Bardic Inspiration|Divine Smite|Open Hand|RAGE/.test(t)).slice(0,10));
ck(has(/Flurry of Blows \(bonus action/)&&has(/You attack recklessly/)&&has(/give Bardic Inspiration to/)&&has(/You RAGE/),'(h) Auto with rules, party A: Grom rages and attacks recklessly, Lin uses Flurry of Blows (and Open Hand), Tam gives Bardic Inspiration')}
console.log('errors',JSON.stringify(errs));
await b.close();process.exit(bad?1:0);
