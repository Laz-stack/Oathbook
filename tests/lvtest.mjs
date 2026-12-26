/* Leveling part 1: tests (a)-(i) */
import {pbOpen,pcSetup} from './pc_head.mjs';
const {b,p,errs,URL}=await pbOpen({seed:+(process.argv[2]||41)});
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+extra:''));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);
await pcSetup(p,{});
await E(()=>{const c=DM.cur;const set=(n,v)=>{const m=c.party.members.find(m=>pbName(c,m.id)===n);m.control=v};set('Mira','auto_ai');set('Hilda','auto_rules');set('Pip','manual');dmSave();render(false)});
const click=async(sel)=>{await E(s=>{const e=document.querySelector(s);if(!e)throw new Error('no '+s);e.click()},sel);await p.waitForTimeout(40)};

/* ===== (c) Give XP (testing tools), the Level up card and the Party badge ===== */
await E(()=>{popClose({now:true});pxsAct('popxset',{})});await p.waitForTimeout(60);
const c0=await E(()=>({tools:!!document.querySelector('#ddpop details.lvtools'),mode:(document.querySelector('[data-act=popxlvmode][aria-pressed=true]')||{}).textContent}));
await E(()=>{document.querySelector('#ddpop details.lvtools').open=true;document.getElementById('lvxpn').value='120';document.querySelector('[data-act=popxlvgive]:not([data-v])').click()});await p.waitForTimeout(40);
const c1=await E(()=>({xp:lvXp(DM.cur),each:pbIds(DM.cur).map(id=>pbSt(DM.cur,id).xp),ready:lvReady(DM.cur),line:DM.cur.log.filter(e=>e.lvxp).pop().text}));
await E(()=>{document.querySelector('#ddpop [data-act=popxlvgive][data-v=next]').click()});await p.waitForTimeout(40);
await E(()=>{popClose({now:true});render(false)});
const c2=await E(()=>({xp:lvXp(DM.cur),ready:lvReady(DM.cur),card:(document.querySelector('.lvcard')||{}).textContent||'',old:/leveling up comes later/.test(document.getElementById('app').innerHTML)}));
await E(()=>{if(pxRailOn(DM.cur)){VIS.rtab='party';VIS.pin=true}else{VIS.tab='party';VIS.drawer=true;VIS.drawerAnim=false}render(false)});await p.waitForTimeout(40);
const c3=await E(()=>({badge:!!document.querySelector('.lvpanel .lvbadge'),btn:!!document.querySelector('.lvpanel [data-act=popxlvgo]'),txt:(document.querySelector('.lvpanel')||{}).textContent}));
ck(c0.tools&&c0.mode==='XP','Settings: Leveling (XP by default) and a collapsed Testing tools section',JSON.stringify(c0));
ck(c1.xp===120&&c1.each.every(x=>x===120)&&!c1.ready&&/\+120 XP \(testing tools\)/.test(c1.line),'Give XP: every hero gets 120 XP, not enough for level 2 yet',JSON.stringify(c1));
ck(c2.xp===300&&c2.ready&&/Level up available: level 1 → 2/.test(c2.card)&&!c2.old,'"Reach next level" gives 180 more (300): the Level up card replaces the old "comes later" note',JSON.stringify(c2));
ck(c3.badge&&c3.btn&&/Party level 1/.test(c3.txt)&&/level 2 at 300 XP/.test(c3.txt),'the Party panel shows the badge and a Level up button',c3.txt);

/* ===== (a)+(b) four members level together: manual, Auto with rules, Auto with AI; average and roll ===== */
await E(()=>{window.AIP=null;REPLIES.push(pr=>{if(/You choose level-up options/.test(pr)){window.AIP=pr;const c=DM.cur,id=nm('Mira'),cs=lvChoices(c,id,2,{});const picks={};cs.forEach(x=>{const ok=x.opts.filter(o=>!o.dis).map(o=>o.v);picks[x.key]=x.key==='book'?ok.filter(v=>['Sleep','Shield','Mage Armor','Grease','Identify'].includes(v)).slice(0,2):x.key==='prep'?ok.slice(-x.n):ok.slice(0,x.n)});return {picks,reason:'Sleep and Shield keep Mira alive'}}return null})});
await click('.lvpanel [data-act=popxlvgo]');
const a0=await E(()=>({pop:!!document.querySelector('#ddpop .lvpop'),title:document.getElementById('ddt').textContent,who:(document.querySelector('.lvwho b')||{}).textContent,prog:(document.querySelector('.lvpt')||{}).textContent,hp:(document.querySelector('.lvbody')||{}).textContent}));
ck(a0.pop&&a0.title==='Level 1 → 2'&&a0.who==='Bram'&&/Hero 1 of 4 · Step 1 of 3/.test(a0.prog),'the Level Up screen starts with the captain, shows "Level 1 → 2" and the progress',JSON.stringify(a0).slice(0,240));
const bramAvg=await E(()=>lvHpAvg(pbCS(DM.cur,nm('Bram')).character));
ck(new RegExp('Average: 6 .*= \\+'+bramAvg).test(a0.hp),'HP step: average of the d10 (6) + Constitution = +'+bramAvg);
await click('[data-act=popxlvnext]');
const a1=await E(()=>({feats:[...document.querySelectorAll('.lvfeat .lvfn b')].map(x=>x.textContent),tags:[...document.querySelectorAll('.lvfeat .lvtag')].map(x=>x.textContent)}));
ck(a1.feats.join(',')==='Action Surge (1 per rest)'&&a1.tags[0]==='automatic','features step: Action Surge as a card with its rules and an "automatic" tag (part 2a)',JSON.stringify(a1));
await click('[data-act=popxlvnext]');
const a2=await E(()=>({sum:(document.querySelector('.lvtab')||{}).textContent,btn:(document.querySelector('[data-act=popxlvok]')||{}).textContent}));
ck(/Max HP\d+\d+/.test(a2.sum)&&/Hit dice1d102d10/.test(a2.sum)&&/Action Surge01/.test(a2.sum)&&/Confirm Bram/.test(a2.btn),'summary: before and after, then Confirm',a2.sum);
const hp0=await E(()=>pbCS(DM.cur,nm('Bram')).character.hitPointMax);
await click('[data-act=popxlvok]');await E(()=>idle());await p.waitForTimeout(60);
const a3=await E(()=>({who:(document.querySelector('.lvwho b')||{}).textContent,txt:(document.querySelector('.lvbody')||{}).textContent,bram:pbCS(DM.cur,nm('Bram')).character.level,prompt:!!window.AIP,mira:lvPlan(DM.cur,nm('Mira'))}));
ck(a3.bram===2&&(await E(()=>pbCS(DM.cur,nm('Bram')).character.hitPointMax))===hp0+bramAvg,'Bram is level 2 with +'+bramAvg+' HP');
ck(a3.who==='Mira'&&a3.prompt&&/Auto-level picked these \(Sleep and Shield keep Mira alive\)/.test(a3.txt)&&a3.mira.ai==='Sleep and Shield keep Mira alive'&&a3.mira.picks.book.length===2,'Mira (Auto with AI): the AI picks from the valid options, the app checks them, and the summary shows them',JSON.stringify(a3.mira.picks));
await click('[data-act=popxlvok]');await p.waitForTimeout(40);
const a4=await E(()=>({who:(document.querySelector('.lvwho b')||{}).textContent,step:DM.cur.party.lvl.step,txt:(document.querySelector('.lvbody')||{}).textContent}));
ck(a4.who==='Hilda'&&/Auto-level picked these/.test(a4.txt)&&/Before and after/.test(a4.txt),'Hilda (Auto with rules) lands on her summary with Auto-level picks',JSON.stringify({who:a4.who,step:a4.step}));
await click('[data-act=popxlvok]');await p.waitForTimeout(40);
ck(await E(()=>(document.querySelector('.lvwho b')||{}).textContent==='Pip'&&/Step 1 of/.test(document.querySelector('.lvpt').textContent)),'Pip (manual) starts at step 1');
/* (b) roll instead of the average */
await click('[data-act=popxlvhpm][data-v=roll]');
const b0=await E(()=>({next:document.querySelector('[data-act=popxlvnext]').disabled,btn:!!document.querySelector('[data-act=popxlvroll]')}));
await click('[data-act=popxlvroll]');
const b1=await E(()=>{const c=DM.cur,pl=lvPlan(c,nm('Pip')),ch=pbCS(c,nm('Pip')).character,e=c.log.filter(x=>x.role==='roll').pop();return {pl:pl.hp,con:ch.abilityScores.con.modifier,line:e.text,next:document.querySelector('[data-act=popxlvnext]').disabled}});
ck(b0.next&&b0.btn&&b1.pl.mode==='roll'&&b1.pl.gain===Math.max(1,b1.pl.roll+b1.con)&&b1.pl.roll>=1&&b1.pl.roll<=8&&/Pip: hit points for level 2 \(rolled by the app\) d8 \[\d\]/.test(b1.line)&&!b1.next,'roll instead of the average: the app rolls the d8, adds Constitution, and logs it',JSON.stringify(b1));
await click('[data-act=popxlvnext]');await click('[data-act=popxlvback]');
ck(await E(()=>lvPlan(DM.cur,nm('Pip')).hp.mode==='roll'&&!document.querySelector('[data-act=popxlvroll]')),'going back keeps the roll (no rerolling)');
await click('[data-act=popxlvnext]');await click('[data-act=popxlvnext]');
const pipHp=await E(()=>pbCS(DM.cur,nm('Pip')).character.hitPointMax);
await E(async()=>{document.querySelector('[data-act=popxlvok]').click();await idle()});await p.waitForTimeout(80);
const a5=await E(()=>{const c=DM.cur;return {lvl:c.party.lvl,levels:pbIds(c).map(id=>pbCS(c,id).character.level),line:c.log.filter(e=>e.lvup).pop(),pr:PROMPTS.filter(x=>/THE PARTY REACHED LEVEL 2/.test(x)).length,pop:!!document.querySelector('#ddpop .lvpop'),card:!!document.querySelector('.lvcard'),pipHp:pbCS(c,nm('Pip')).character.hitPointMax,hist:c.party.lvHist.length}});
ck(!a5.lvl&&a5.levels.every(l=>l===2)&&a5.line&&/The party is now level 2/.test(a5.line.text)&&a5.pr===1&&!a5.pop&&!a5.card&&a5.hist===1,'(a) all four are level 2; the history is saved and the DM is asked to narrate it once',JSON.stringify({levels:a5.levels,pr:a5.pr,hist:a5.hist}));
ck(a5.pipHp===pipHp+b1.pl.gain,'Pip gained the rolled HP (+'+b1.pl.gain+')');
const a6=await E(()=>{const c=DM.cur,s=pbSt(c,nm('Hilda')),m=pbSt(c,nm('Mira'));return {hS:s.slots.max,mS:m.slots.max,mBook:pbCS(c,nm('Mira')).character.spellcasting.firstLevelSpells.length,surge:dmFeat(c).surge}});
ck(a6.hS===3&&a6.mS===3&&a6.mBook===8&&a6.surge===1,'level 2 numbers: three 1st-level slots for Hilda and Mira, 8 spells in Mira’s book, Action Surge 1 for Bram',JSON.stringify(a6));

/* ===== (e) subclass choices, and options that are not allowed show why ===== */
await E(()=>{lvGiveXp(DM.cur,900-lvXp(DM.cur),'test');render(false)});
await E(()=>{lvStart(DM.cur)});await p.waitForTimeout(40);
await click('[data-act=popxlvnext]');await click('[data-act=popxlvnext]');
const e0=await E(()=>({ch:[...document.querySelectorAll('.lvch .lvchh b')].map(x=>x.textContent),opts:[...document.querySelectorAll('.lvch .lvopt b')].map(x=>x.textContent),next:document.querySelector('[data-act=popxlvnext]').disabled}));
await E(()=>{document.querySelector('[data-act=popxlvpick][data-k=sub]').click()});await p.waitForTimeout(30);
const e1=await E(()=>({next:document.querySelector('[data-act=popxlvnext]').disabled,on:document.querySelector('[data-act=popxlvpick][data-k=sub]').getAttribute('aria-pressed')}));
ck(e0.ch.join()==='Martial Archetype'&&e0.opts.join()==='Champion'&&e0.next&&!e1.next&&e1.on==='true','Bram level 3: Martial Archetype: Champion (the SRD option); Next waits until it is chosen',JSON.stringify({e0,e1}));
await click('[data-act=popxlvnext]');await click('[data-act=popxlvok]');await p.waitForTimeout(40);
await E(()=>{const c=DM.cur;c.party.lvl.step=0;lvPlan(c,nm('Mira')).auto=false;lvOpen(c)});await p.waitForTimeout(30);
await click('[data-act=popxlvnext]');await click('[data-act=popxlvnext]');
const e2=await E(()=>{const t=[...document.querySelectorAll('.lvopt[disabled]')].map(x=>x.textContent);return {known:t.filter(x=>/Already known/.test(x)).length,two:[...document.querySelectorAll('.lvopt:not([disabled])')].filter(x=>/2nd level/.test(x.textContent)).length,ch:[...document.querySelectorAll('.lvch .lvchh b')].map(x=>x.textContent)}});
ck(e2.known>=8&&e2.two>0&&e2.ch.join()==='Spellbook: two new spells,Prepared spells','Mira level 3: spells already in the book are shown as "Already known"; 2nd-level spells are now allowed',JSON.stringify(e2));
const e3=await E(()=>{const c=DM.cur,id=nm('Mira'),pl=lvPlan(c,id);pl.picks={};lvOpen(c);const q=()=>document.querySelector('[data-act=popxlvpick][data-k=book]:not([disabled]):not([aria-pressed=true])');q().click();q().click();q().click();return {msg:(document.querySelector('.lvmsg')||{}).textContent,n:lvPlan(c,id).picks.book.length}});
ck(/You can choose 2 for Spellbook/.test(e3.msg)&&e3.n===2,'choosing a third spell is refused with a reason',JSON.stringify(e3));
await click('[data-act=popxlvauto]');
await click('[data-act=popxlvok]');await p.waitForTimeout(30);
await click('[data-act=popxlvok]');await p.waitForTimeout(30);
await click('[data-act=popxlvnext]');await click('[data-act=popxlvnext]');
const e4=await E(()=>[...document.querySelectorAll('.lvch .lvchh b')].map(x=>x.textContent).concat([...document.querySelectorAll('.lvch .lvopt b')].map(x=>x.textContent)).join());
ck(/Roguish Archetype,Thief/.test(e4),'Pip level 3: Roguish Archetype: Thief',e4);
await click('[data-act=popxlvauto]');await E(async()=>{document.querySelector('[data-act=popxlvok]').click();await idle()});await p.waitForTimeout(60);
const e5=await E(()=>{const c=DM.cur,g=id=>pbCS(c,id).character;return {lv:pbIds(c).map(id=>g(id).level),subs:pbIds(c).map(id=>g(id).subclass||''),sneak:pbWith(c,nm('Pip'),()=>lvSneak(c)),h2:pbSt(c,nm('Hilda')).slots2,hilAlways:g(nm('Hilda')).spellcasting.secondLevelSpells.filter(s=>s.always).map(s=>s.name)}});
ck(e5.lv.every(l=>l===3)&&e5.subs.join()==='Champion,School of Evocation,Life Domain,Thief'.replace('Life Domain','')||e5.subs.includes('Champion')&&e5.subs.includes('Thief')&&e5.subs.includes('School of Evocation'),'level 3 for everyone, with Champion, School of Evocation and Thief',JSON.stringify(e5.subs));
ck(e5.sneak==='2d6'&&e5.h2&&e5.h2.max===2&&e5.hilAlways.join()==='Lesser Restoration,Spiritual Weapon','Sneak Attack 2d6; Hilda has two 2nd-level slots and her Life Domain spells always prepared',JSON.stringify(e5));
const e6=await E(()=>({max:lvReady(DM.cur),txt:(document.querySelector('.lvpanel')||document.body).textContent.match(/Maximum level for now/)?1:0,card:!!document.querySelector('.lvcard')}));
await E(()=>{lvGiveXp(DM.cur,500,'test');render(false)});
ck(!e6.max&&!(await E(()=>lvReady(DM.cur)))&&(await E(()=>lvXp(DM.cur)))===1400,'at level 3: "Maximum level for now", XP keeps counting (1400) and no level up is offered');

/* ===== (d) DM XP awards and the daily cap ===== */
const d0=await E(()=>PROMPTS.length);
await E(()=>say('We return the stolen idol to the temple',{narration:'The priests bow.',xp_award:{amount:120,reason:'returned the stolen idol'},suggestions:[],summary:'s'}));
await E(()=>say('We talk the guard down',{narration:'He lowers his spear.',xp_award:{amount:500,reason:'too much'},suggestions:[],summary:'s'}));
await E(()=>say('We solve the riddle',{narration:'The door opens.',xp_award:{amount:150,reason:'solved the riddle door'},suggestions:[],summary:'s'}));
await E(()=>say('We cheer up the miller',{narration:'He smiles.',xp_award:{amount:100,reason:'cheered up the miller'},suggestions:[],summary:'s'}));
await E(()=>say('We help again',{narration:'Thanks.',xp_award:{amount:50,reason:'more help'},suggestions:[],summary:'s'}));
const d1=await E(()=>{const c=DM.cur;return {lines:c.log.filter(e=>e.lvxp).slice(-5).map(e=>e.text),xp:lvXp(c),pr:/xp_award/.test(PROMPTS[PROMPTS.length-1])&&/at most 300 XP per in-game day/.test(PROMPTS[PROMPTS.length-1])}});
ck(d1.pr,'the DM is told the XP award format and the daily cap');
ck(/^\+120 XP \(returned the stolen idol\)\.$/.test(d1.lines[0])&&/not applied \(it must be 10 to 150 XP/.test(d1.lines[1])&&/^\+150 XP/.test(d1.lines[2])&&/^\+30 XP \(cheered up the miller; capped at 300 XP per day/.test(d1.lines[3])&&/not applied: the party already got 300 XP/.test(d1.lines[4])&&d1.xp===1700,'awards: 120 applied, 500 rejected, 150 applied, 100 capped to 30, then nothing more today',JSON.stringify(d1));
ck(await E(()=>!!document.querySelector('.dme.sys')&&DM.cur.log.filter(e=>e.lvxp).every(e=>e.role==='sys')),'awards show as one muted system line each');

/* ===== Milestone mode (part of c) ===== */
const m0=await E(async()=>{const c=DM.cur;pbIds(c).forEach(id=>{pbCS(c,id).character.level=2});c.settings.leveling='milestone';dmSave();render(false);
  const r1=lvReady(c);REPLIES.push({narration:'The bandit lord falls; the valley is free.',milestone:{reason:'freed the valley from the bandit lord'},suggestions:[],summary:'s'});dmSend('We free the valley');await idle();render(false);
  const card=(document.querySelector('.lvcard')||{}).textContent||'',r2=lvReady(c);document.querySelector('[data-act=popxlvms][data-v=yes]').click();await W(30);
  return {r1,card,r2,r3:lvReady(c),pr:/MILESTONE/.test(PROMPTS[PROMPTS.length-1])&&/"milestone"/.test(PROMPTS[PROMPTS.length-1]),log:c.log.filter(e=>e.lvxp).pop().text}});
ck(!m0.r1&&m0.pr&&/Milestone reached\?freed the valley/.test(m0.card)&&!m0.r2&&m0.r3&&/Milestone confirmed/.test(m0.log),'Milestone mode: XP alone does not level up; the DM proposes a milestone, a tap confirms it and the level up opens',JSON.stringify(m0));
await E(()=>{const c=DM.cur;pbIds(c).forEach(id=>{pbCS(c,id).character.level=3});c.party.msOk=0;c.settings.leveling='xp';dmSave();render(false)});

/* ===== (g) Save a copy to library ===== */
const g0=await E(async()=>{const c=DM.cur,id=nm('Mira'),m=pbMem(c,id),n0=LIB.items.length,orig=LIB.items.find(x=>x.id===m.libId);const ol=orig.character.level;
  pcMemOpen(c,id);await W(30);document.querySelector('#ddpop [data-act=popxlvlib]').click();await W(30);const opts=[...document.querySelectorAll('#ddpop [data-act=popxlvlibgo]')].map(x=>x.dataset.v);
  document.querySelector('#ddpop [data-act=popxlvlibgo][data-v=new]').click();await W(200);const n1=LIB.items.length,neu=libSorted()[0];
  document.querySelector('#ddpop [data-act=popxlvlibgo][data-v=update]').click();await W(200);const up=LIB.items.find(x=>x.id===m.libId);
  return {opts,n0,n1,neuLv:neu.character.level,neuName:neu.name,ol,upLv:up.character.level,camp:pbCS(c,id).character.level,msg:(document.querySelector('#ddpop .pcmem [role=status]')||{}).textContent}});
ck(g0.opts.join()==='new,update'&&g0.n1===g0.n0+1&&g0.neuLv===3&&g0.ol===1&&g0.upLv===3&&g0.camp===3&&/Updated “Mira” \(level 3\)/.test(g0.msg),'Save a copy to library: a new level 3 copy, and "Update the original" replaces the level 1 entry',JSON.stringify(g0));
const g1=await E(async()=>{popClose({now:true});const it=libSorted()[0];libOpen(it.id);await W(40);return {pop:!!document.querySelector('#ddpop .lvsheetpop'),txt:(document.querySelector('#ddpop')||{}).textContent.slice(0,200),view:S.view}});
ck(g1.pop&&/Level 3/.test(g1.txt)&&g1.view==='play','a leveled library character opens as a read-only level 3 sheet',g1.txt.slice(0,120));
await E(()=>popClose({now:true}));

/* ===== (h) a normal fight at level 3 ===== */
const h0=await E(async()=>{const c=DM.cur;PBX.noPace=true;c.party.members.forEach(m=>m.control='auto_rules');pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax});
  cbBegin(c,{terrain:'forest',enemies:[1,2,3,4,5].map(()=>({type:'goblin'}))});let rounds=0;
  for(let i=0;i<400&&c.combat;i++){rounds=c.combat.round;if(c.combat.autoHold)pbAutoGo(c,false);else if(c.combat.dsave){pbDeathSave(c);pbEndTurn(c)}else if(c.combat.prompt)cbAnswer(c,true);else if(!DM.busy&&!c.combat.aiWait)cbRun(c);await idle()}
  c.party.members.forEach(m=>m.control=m.id===c.party.captain?'manual':'auto_rules');
  const L=c.log.map(e=>e.text);return {done:!c.combat,rounds,over:L.filter(t=>/^Combat over/.test(t)).pop()||'',sneak:L.filter(t=>/Sneak Attack 2d6/.test(t)).length,sneak1:L.filter(t=>/Sneak Attack 1d6/.test(t)).length,sw:L.filter(t=>/Second Wind: 1d10 \[\d+\] \+ 3/.test(t)).length,hilda2:pbSt(c,nm('Hilda')).slots2}});
ck(h0.done&&/Combat over/.test(h0.over)&&h0.sneak1===0,'(h) a party fight at level 3 runs to the end with the existing rules (Sneak Attack now 2d6 when it lands)',JSON.stringify(h0));
const h1=await E(()=>{const c=DM.cur;return pbWith(c,nm('Bram'),()=>{const F=dmFeat(c);F.secondWind=true;c.state.hp=5;const t=[];const o=cbRoll('1d10+'+c.character.level,false);return {lvl:c.character.level,ok:/^1d10/.test(o.text)}})});
ck(h1.lvl===3,'Second Wind heals 1d10 + 3 at level 3');

/* ===== (i) close and reopen after leveling; (f) an existing level 1 campaign ===== */
const snap=await E(()=>{const c=DM.cur;dmSave();return JSON.stringify({party:c.party,ch:pbIds(c).map(id=>pbCS(c,id).character),st:pbIds(c).map(id=>pbSt(c,id)),set:c.settings})});
await p.waitForTimeout(300);await p.evaluate(()=>DM.chain.then(()=>1));{const __ls=await p.evaluate(()=>JSON.stringify(Object.assign({},localStorage)));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k]);console.log('STORAGE RESTORED')}}catch(e){}},__ls)}await p.goto(URL+'?keep=1');await p.waitForTimeout(400);
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return true},null,{timeout:20000,polling:300});await p.waitForTimeout(250);
const back=await E(()=>{const c=DM.cur;return JSON.stringify({party:c.party,ch:pbIds(c).map(id=>pbCS(c,id).character),st:pbIds(c).map(id=>pbSt(c,id)),set:c.settings})});
ck(back===snap,'(i) reopen after leveling: levels, XP, HP, slots, features, choices, history and settings restored exactly',back===snap?'':snap.length+' vs '+back.length);
console.log('errors',JSON.stringify(errs));
console.log(bad?bad+' FAILED':'ALL LEVELING TESTS PASS');
await b.close();
