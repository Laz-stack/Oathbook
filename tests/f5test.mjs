/* preparing spells after a long rest */
import {f2Open} from './f2_head.mjs';
const H=[['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['human','paladin',{str:15,dex:10,con:13,int:8,wis:12,cha:14},'Seren'],['human','bard',{str:8,dex:14,con:13,int:10,wis:12,cha:15},'Tam']];
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:H});
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,1500):''));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);
await E(()=>{window.lvTo=async L=>{const c=DM.cur;c.party.members.forEach(m=>m.control='manual');lvGiveXp(c,LV_XP[L]-lvXp(c),'test');lvStart(c);await W(10);
    for(let k=0;k<6;k++){const id=lvCur(c);if(!id)break;const pl=lvPlan(c,id);pl.picks=lvAuto(c,id,L);c.party.lvl.step=lvSteps(c,id).length-1;lvConfirm(c);await W(20)}await idle();popClose({now:true})};
  window.cnt=()=>{const c=DM.cur;return ['Mira','Hilda','Seren','Tam'].map(n=>{const id=nm(n),ch=pbCS(c,id).character,prep=pbWith(c,id,()=>f5Prepares(c.character));const I=prep?f5Info(c,id):null;
    const m={wizard:'int',cleric:'wis',paladin:'cha'}[lvCls(ch)];return {n,L:ch.level,prep,cnt:I?I.n:0,exp:m?Math.max(lvCls(ch)==='paladin'&&ch.level<2?0:1,ch.abilityScores[m].modifier+(lvCls(ch)==='paladin'?Math.floor(ch.level/2):ch.level)):0,cur:I?I.cur.length:0,book:lvCls(ch)==='wizard'?I.pool.length:null,lock:I?I.lock:[]}})}});

/* ===== counts at levels 1, 2 and 3; the wizard's spellbook grows by 2 each level ===== */
const C=[];let r=await E(()=>cnt());C.push(r);
const bookStep=await E(async()=>{const c=DM.cur;lvGiveXp(c,LV_XP[2]-lvXp(c),'test');lvStart(c);await W(10);const id=nm('Mira');const ch=lvChoices(c,id,2,{});popClose({now:true});const k=ch.find(x=>x.key==='book');return k?k.title+' · '+k.n:'none'});
await E(()=>lvTo(2));r=await E(()=>cnt());C.push(r);await E(()=>lvTo(3));r=await E(()=>cnt());C.push(r);
C.forEach((row,i)=>console.log('  level '+(i+1)+': '+row.map(x=>x.n+' '+(x.prep?x.cur+'/'+x.cnt+' (rule '+x.exp+')'+(x.book!=null?' book '+x.book:''):'does not prepare')).join(' · ')));
ck(C.every(row=>row.filter(x=>x.prep).every(x=>x.cnt===x.exp)),'counts: Wizard = Int + level, Cleric = Wis + level, Paladin = Cha + half level (from level 2), at levels 1–3');
ck(C[0].find(x=>x.n==='Seren').prep===false&&C[1].find(x=>x.n==='Seren').cnt===C[1].find(x=>x.n==='Seren').exp,'Paladin: no spells at level 1 (SRD), prepares from level 2');
ck(C.every(row=>!row.find(x=>x.n==='Tam').prep),'Bard: knows a fixed set of spells, never prepares');
ck(C[0].find(x=>x.n==='Mira').book===6&&C[1].find(x=>x.n==='Mira').book===8&&C[2].find(x=>x.n==='Mira').book===10&&/Spellbook: two new spells · 2/.test(bookStep),'Wizard spellbook: 6 spells at level 1, +2 at each level-up (the level-up screen has “Spellbook: two new spells”)',bookStep);
ck(C[2].find(x=>x.n==='Hilda').lock.join()==='Bless,Cure Wounds,Lesser Restoration,Spiritual Weapon'&&C[2].find(x=>x.n==='Seren').lock.join()==='Protection from Evil and Good,Sanctuary','always-prepared spells are locked: Life domain (cleric) and oath spells (paladin)',JSON.stringify(C[2].map(x=>x.lock)));

/* ===== before a rest: no change; after a long rest: the screen, a change, auto heroes ===== */
r=await E(async()=>{const c=DM.cur;const w0=f5Why(c,nm('Mira'));DM.drawer=null;
  c.party.members.forEach(m=>{if(pbName(c,m.id)==='Seren')m.control='auto_rules'});
  pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=Math.max(1,s.hp-3)});
  const res=dmApply(c,[{op:'long_rest'}]);render(false);await W(30);
  const pop=document.querySelector('#ddpop .f5pp'),txt=pop&&pop.textContent;
  const open=['Mira','Hilda','Seren','Tam'].map(n=>!!pbSt(c,nm(n)).prepOpen);
  /* Mira: swap one spell */
  const I=f5Info(c,nm('Mira')),out=I.cur[0],inn=I.pool.find(x=>!I.cur.includes(x)&&lvSpellLevel(x)<=I.maxLv);
  pxsAct('popxf5tog',{v:out});pxsAct('popxf5tog',{v:inn});const n=document.querySelector('#ddpop .f5n').textContent;const i=LL();pxsAct('popxf5save',{});
  const after=f5Info(c,nm('Mira')).cur,next=(document.querySelector('#ddpop .f5pp p b')||{}).textContent;
  /* Hilda: swap too; locked spells cannot be tapped */
  const J=f5Info(c,nm('Hilda')),lockDis=[...document.querySelectorAll('#ddpop .f5pop .chip[disabled]')].map(x=>x.textContent).filter(t=>/always/.test(t)).length;
  const hout=J.cur[0],hin=J.pool.find(x=>!J.cur.includes(x)&&lvSpellLevel(x)<=J.maxLv);pxsAct('popxf5tog',{v:hout});pxsAct('popxf5tog',{v:hin});pxsAct('popxf5save',{});
  const hl=pbCS(c,nm('Hilda')).character.spellcasting;const hnames=hl.firstLevelSpells.concat(hl.secondLevelSpells).filter(s=>s.prepared!==false).map(s=>s.name);
  return {w0,applied:res.applied,txt,open,out,inn,n,before:I.cur,after,log:logFrom(i),next,lockDis,hout,hin,hnames,closed:!document.querySelector('#ddpop .f5pp')}});
console.log('  '+r.applied.filter(t=>/prepares/.test(t)).join('\n  ')+'\n  '+r.log.join('\n  '));
ck(/Only after a long rest/.test(r.w0),'before resting: preparing is locked (“Only after a long rest”)',r.w0);
ck(/Prepared:/.test(r.txt||""),'after a long rest the “Prepare spells” screen opens by itself',r.txt);
ck(r.open.join()==='true,true,true,false','the window opens for the wizard, cleric and paladin, not for the bard',r.open.join());
ck(r.applied.some(t=>/^Seren \(Auto\) prepares 3 of 3 spells: .* \(always prepared: Protection from Evil and Good, Sanctuary\)/.test(t)),'Auto with rules: Seren re-prepares on her own and the log says what',r.applied.join(' | '));
ck(!r.after.includes(r.out)&&r.after.includes(r.inn)&&r.after.length===r.before.length&&r.log.some(t=>/^Mira prepares 6 of 6 spells/.test(t)),'change after a long rest: Mira swaps '+r.out+' for '+r.inn+' (6 of 6), and the log tells the Dungeon Master',JSON.stringify(r));
ck(r.next==='Hilda'&&r.lockDis===4&&!r.hnames.includes(r.hout)&&r.hnames.includes(r.hin)&&['Bless','Cure Wounds','Lesser Restoration','Spiritual Weapon'].every(x=>r.hnames.includes(x))&&r.closed,'the screen moves on to Hilda; her 4 domain spells are locked on; she swaps '+r.hout+' for '+r.hin+'; then it closes',JSON.stringify(r));

/* ===== the Spells tab button, the DM text, no change during a fight, the window closes ===== */
r=await E(async()=>{const c=DM.cur;pbMount(c,nm('Mira'));const tab=visSpellsBody(c);pbMount(c,c.party.captain);const dm=dmStateText(c.state);
  await fight([{type:'goblin'}]);render(false);await W(20);const wf=f5Why(c,nm('Mira'));pxsAct('popxf5open',{id:nm('Mira')});const fp=document.querySelector('#ddpop .f5pp'),save=!!(fp&&fp.querySelector('[data-act=popxf5save]'));popClose({now:true});
  const was=f5Info(c,nm('Mira')).cur.join();pxsAct('popxf5tog',{v:f5Info(c,nm('Mira')).pool[0]});
  c.combat.foes.forEach(f=>{f.hp=0;f.status='dead'});cbFinish(c,'victory');await idle();c.postCombat=null;render(false);
  return {tab:/Prepare spells.*you can change them now/.test(tab),dm:/PREPARED SPELLS.*Mira \d+\/\d+ prepared \(may still change them/.test(dm),wf,save,same:was===f5Info(c,nm('Mira')).cur.join(),after:f5Why(c,nm('Mira'))}});
ck(r.tab,'Spells tab: a “Prepare spells” button, usable right after the long rest');
ck(r.dm,'the Dungeon Master is told who prepares how many spells, and that they may still change them');
ck(r.wf==='Not during a fight.'&&!r.save&&r.same,'during a fight: no change possible (the screen has no Save, taps do nothing)',JSON.stringify(r));
ck(/Only after a long rest/.test(r.after),'the fight closed the window: after it, preparing waits for the next long rest',r.after);
/* ===== one long rest flow from the three starts: the choice bar, the Rest button, a typed message ===== */
r=await E(async()=>{const c=DM.cur;window.PR=[];DM.ai='on';DM.fn={json:async(p)=>{PR.push(String(p));await W(5);return {narration:'Night passes quietly.',changes:[{op:'long_rest'},{op:'add_item',name:'Torch'}],suggestions:['Go on'],summary:'s'}}};
  const spend=()=>pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=Math.max(1,s.hp-2);if(s.slots)s.slots.used=s.slots.max;s.hd.used=s.hd.max});
  const look=async(start)=>{spend();popClose({now:true});pbIds(c).forEach(id=>{delete pbSt(c,id).prepOpen});const hd0=st('Mira').hd.used,i=LL(),n=PR.length;await start();await idle();render(false);await W(40);
    const pop=document.querySelector('#ddpop .f5pp');const out={pop:!!pop,slots:st('Mira').slots.used,hd:st('Mira').hd.used,hd0,hp:st('Mira').hp===st('Mira').hpMax,lines:logFrom(i),asked:PR.slice(n).join(' '),open:!!st('Mira').prepOpen};popClose({now:true});return out};
  c.postCombat={xp:0,why:'victory',share:[]};const bar=await look(async()=>cbUi('cbrest',{v:'long'}));
  const btn=await look(async()=>{pxQuickPop('rest');const b=document.querySelector('#ddpop [data-act=popxrestlong]');if(b)b.click()});
  const typed=await look(async()=>{dmSend('We make camp for the night by the river.')});
  return {bar,btn,typed}});
for(const k of ['bar','btn','typed']){const x=r[k];console.log('  '+k+': '+x.lines.filter(t=>/Long rest|rest|Night/.test(t)).join(' | ').slice(0,300));
  ck(x.pop&&x.slots===0&&x.hd<x.hd0&&x.hp&&x.open&&/THE APP HAS ALREADY APPLIED THE REST/.test(x.asked)&&x.lines.filter(t=>/^Long rest: HP, spell slots and hit dice restored/.test(t)).length===1,
    'long rest from '+({bar:'the choice bar after a fight',btn:'the Rest button',typed:'a typed message (“We make camp for the night…”)'})[k]+': the app restores HP, slots and hit dice once (the DM’s own long_rest is refused), the DM only narrates, and the Prepare spells screen opens',JSON.stringify(x))}
ck(r.typed.lines[0]==='We make camp for the night by the river.','the typed message stays in the chat as the player’s line',r.typed.lines[0]);
/* short rest: no screen, and it closes the window */
r=await E(async()=>{const c=DM.cur;popClose({now:true});const o1=!!st('Mira').prepOpen;DM.fn={json:async()=>({narration:'A short break.',changes:[{op:'short_rest'}],suggestions:['Go'],summary:'s'})};dmSend('We take a short rest.');await idle();render(false);await W(40);
  return {o1,o2:!!st('Mira').prepOpen,pop:!!document.querySelector('#ddpop .f5pp'),why:f5Why(c,nm('Mira'))}});
ck(r.o1&&!r.o2&&!r.pop&&/Only after a long rest/.test(r.why),'short rest: no Prepare screen, and it ends the chance to change prepared spells',JSON.stringify(r));
/* closing without saving keeps the old choice; the Spells tab reopens it until the next fight or rest */
r=await E(async()=>{const c=DM.cur;DM.fn={json:async()=>({narration:'Morning.',changes:[],suggestions:['Go'],summary:'s'})};popClose({now:true});const i0=LL();dmSend('I take a long rest.');await idle();render(false);await W(40);window.DBG=logFrom(i0).join(' | ')+' || busy '+DM.busy+' pop '+(document.querySelector('#ddpop')||{}).className+' f5Pop '+VIS.f5Pop;
  const pop=!!document.querySelector('#ddpop .f5pp');const was=f5Info(c,nm('Mira')).cur.join();const I=f5Info(c,nm('Mira'));pxsAct('popxf5tog',{v:I.cur[0]});pxsAct('popxf5tog',{v:I.pool.find(x=>!I.cur.includes(x)&&lvSpellLevel(x)<=I.maxLv)});popClose({now:true});
  const same=f5Info(c,nm('Mira')).cur.join()===was;DM.fn={json:async()=>({narration:'You talk.',changes:[],suggestions:['Go'],summary:'s'})};dmSend('I ask the innkeeper about the road.');await idle();
  pbMount(c,nm('Mira'));const tab=visSpellsBody(c);pbMount(c,c.party.captain);pxsAct('popxf5open',{id:nm('Mira')});const again=!!document.querySelector('#ddpop .f5pp [data-act=popxf5save]');popClose({now:true});
  return {pop,same,tab:/you can change them now/.test(tab),again,dbg:window.DBG}});
ck(r.pop&&r.same&&r.tab&&r.again,'closing without saving keeps the old spells; after another message the Spells tab still opens the screen (until the next fight or rest)',JSON.stringify(r));
/* a rest asked for during a fight is refused */
r=await E(async()=>{const c=DM.cur;await fight([{type:'goblin'}]);const s0=JSON.stringify(st('Mira').slots),i=LL();await toTurn(pbName(c,c.combat.mount));
  DM.cui={mode:'other',sit:'normal',targets:[]};render(false);const ta=document.getElementById('cbother');if(ta)ta.value='I take a long rest right here.';cbUi('cbgo',{});const err=DM.cuiErr;DM.cui={};
  dmSend('We make camp for the night.');const L=logFrom(i);const r={err,ta:!!ta,lines:L.filter(t=>/rest/i.test(t)),slots:JSON.stringify(st('Mira').slots)===s0,inFight:!!c.combat};
  c.combat.foes.forEach(f=>{f.hp=0;f.status='dead'});cbFinish(c,'victory');await idle();c.postCombat=null;return r});
ck(r.ta&&r.err==='You cannot rest during a fight.'&&r.slots&&r.inFight&&!r.lines.some(t=>/^Long rest/.test(t)),'during a fight a rest request (Talk or the chat) is refused: “You cannot rest during a fight.”',JSON.stringify(r));

/* ===== close and reopen ===== */
r=await E(async()=>{const c=DM.cur;DM.fn={json:async()=>({narration:'Morning.',changes:[],suggestions:['Go'],summary:'s'})};dmSend('We rest for the night.');await idle();render(false);await W(30);popClose({now:true});const I=f5Info(c,nm('Hilda'));f5Apply(c,nm('Hilda'),I.cur.slice(1).concat(I.pool.filter(x=>!I.cur.includes(x)&&lvSpellLevel(x)<=I.maxLv).slice(0,1)));dmSave();
  return JSON.stringify(['Mira','Hilda','Seren'].map(n=>[f5Info(c,nm(n)).cur.slice().sort(),!!pbSt(c,nm(n)).prepOpen]))});
const snap=r;await p.waitForTimeout(300);await p.evaluate(()=>DM.chain.then(()=>1));{const __ls=await p.evaluate(()=>JSON.stringify(Object.assign({},localStorage)));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k]);console.log('STORAGE RESTORED')}}catch(e){}},__ls)}await p.goto(URL+'?keep=1');await p.waitForTimeout(400);
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return true},null,{timeout:20000,polling:300});await p.waitForTimeout(300);
r=await E(()=>{const c=DM.cur,nm=n=>pbIds(c).find(id=>pbName(c,id)===n);return JSON.stringify(['Mira','Hilda','Seren'].map(n=>[f5Info(c,nm(n)).cur.slice().sort(),!!pbSt(c,nm(n)).prepOpen]))});
ck(r===snap,'close and reopen: every hero’s prepared spells (and the open window) come back',snap+'\n       '+r);
console.log('errors',JSON.stringify(errs));console.log(bad?'FAILS '+bad:'ALL OK');await b.close();process.exit(bad?1:0);
