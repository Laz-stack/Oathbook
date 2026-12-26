/* Party combat (phase B) test fights (a)-(i) */
import {pbOpen,pbSetup} from './pb_head.mjs';
const {b,p,errs,URL}=await pbOpen({seed:+(process.argv[2]||21)});
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra?'\n       '+extra:''));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);
await pbSetup(p,{});
await E(()=>{
  window.ids=()=>DM.cur.party.members.map(m=>m.id);
  window.byName=n=>DM.cur.party.members.find(m=>pbName(DM.cur,m.id)===n).id;
  window.setCtl=(n,v)=>pxsAct('popxpbctl',{id:byName(n),v});
  window.near=(c)=>{const cb=c.combat;return pbFoes(c).filter(f=>mapD(c,'pc',f.id)<=5)};
  /* a manual turn: attack the weakest enemy in reach (through the same buttons the player uses), then End turn */
  window.manualTurn=async()=>{const c=DM.cur,cb=c.combat;if(!cb||cb.cur!=='pc'||!visCanAct(c))return false;
    const w=pbWeapons(c).filter(x=>!x.ranged)[0],t=near(c).sort((a,b)=>a.hp-b.hp)[0];
    if(w&&t){cbUi('cb',{v:'attack'});DM.cui.weapon=w.name;DM.cui.targets=[t.id];cbUi('cbgo',{})}
    if(DM.cur.combat&&DM.cur.combat.cur==='pc')document.querySelector('[data-act=cb][data-v=end]')?document.querySelector('[data-act=cb][data-v=end]').click():cbUi('cb',{v:'end'});
    await idle();return true};
  window.step=async(n)=>{for(let i=0;i<(n||1);i++){const c=DM.cur,cb=c.combat;if(!cb)return;render(false);
    if(cb.dsave){render(false);const bt=document.querySelector('[data-act=popxpbds]');if(!bt)throw new Error('NODS '+JSON.stringify({m:pbName(c,cb.mount),hero:pbName(c,cb.hero),cur:cb.cur,ctl:pbTurnCtl(c,cb.mount),tctl:cb.tctl,ft:(document.querySelector('.pxcbfoot')||{}).textContent,pop:(document.querySelector('#ddpop')||{}).textContent,wipe:c.pbWipe,hp:pbSt(c,cb.mount).hp}));bt.click();await idle();continue}
    if(cb.prompt&&pbCtrl(c,pbPromptHero(c))==='manual'){document.querySelector('[data-act=cbyes]')?document.querySelector('[data-act=cbyes]').click():cbAnswer(c,false);await idle();continue}
    if(cb.cur==='pc'&&visCanAct(c)){await manualTurn();continue}
    if(cb.autoHold){pbAutoGo(c,false);dmSave();render(false);await idle();continue}
    if(!DM.busy&&!cb.aiWait){cbRun(c);render(false)}await idle()}};
});

/* ===== (a) four heroes against five goblins on the 12 x 10 map, every control mode ===== */
await E(async()=>{const c=DM.cur;PBX.noPace=true;window.PICKS=[];const op=pbPickTarget;pbPickTarget=function(c,f,plan){const want=String(c.combat.targets[f.id]||''),h=c.party.members.find(m=>pbName(c,m.id)==='Hilda').id,alive=!pbDead(pbSt(c,h));const r=op.apply(this,arguments);PICKS.push({want,alive,pick:r&&pbName(c,r)});return r};window.PLAN=(f,c)=>({target:'Hilda',intent:'go for the cleric'});
  window.AIN=0;window.AICHOICE=()=>(++AIN===1?{choice:'A1',reason:'Best option.'}:{choice:'Z9',reason:'nonsense'});
  setCtl('Bram','manual');setCtl('Mira','auto_ai');setCtl('Hilda','auto_rules');setCtl('Pip','manual');
  /* test setup only: tougher goblins and a sturdier party so the fight lasts a few rounds */
  const os=pbCombatStart;pbCombatStart=function(c){const r=os.apply(this,arguments);if(r!==false&&c.combat){c.combat.foes.forEach(f=>{f.hp=f.max=25});pbIds(c).forEach(id=>{pbSt(c,id).temp=15})}pbCombatStart=os;return r};
  cbBegin(c,{terrain:'forest',enemies:[1,2,3,4,5].map(()=>({type:'goblin'}))});await idle();render(false)});
const a0=await E(()=>{const c=DM.cur,cb=c.combat,M=cb.map,line=c.log.find(e=>/^Battle map/.test(e.text)).text;
  const sq=s=>({x:s.charCodeAt(0)-65,y:+s.slice(1)-1});
  const hp=[...line.matchAll(/(Bram|Mira|Hilda|Pip) at ([A-L]\d+)/g)].map(m=>sq(m[2])),fp=[...line.matchAll(/Goblin \d at ([A-L]\d+)/g)].map(m=>sq(m[1]));
  return {w:M.w,h:M.h,foes:cb.foes.length,heroInit:cb.order.filter(o=>o.hero).length,order:cb.order.length,
    zone:hp.length===4&&hp.every(p=>p.x<=3),cluster:hp.every(p=>hp.some(q=>q!==p&&Math.max(Math.abs(q.x-p.x),Math.abs(q.y-p.y))===1)),foeZone:fp.length===5&&fp.every(f=>f.x>=M.w-4),
    chips:document.querySelectorAll('.pxcb .cbo-c').length,tok:document.querySelectorAll('.tok.pbh').length,check:!!c.pbCheck}});
/* enemy intent targets a named hero */
let sawAI=false,sawRules=false,sawManual=false,switched=false,fellBack=false;
for(let i=0;i<60;i++){
  const s=await E(()=>{const c=DM.cur,cb=c.combat;if(!cb)return null;return {round:cb.round,cur:cb.cur,hero:cb.hero?pbName(c,cb.hero):'',man:cb.cur==='pc'&&visCanAct(c)}});
  if(!s)break;
  if(s.man)sawManual=true;
  if(!switched&&s.round>=2){await E(()=>{setCtl('Hilda','manual');setCtl('Pip','auto_rules');setCtl('Mira','auto_rules')});switched=true}
  if(switched&&!fellBack){await E(()=>{setCtl('Mira','auto_ai')});fellBack=true}
  await E(()=>step(1));
  const l=await E(()=>DM.cur.log.map(e=>e.text).join('\n'));
  if(/\(Auto with AI\) chooses/.test(l))sawAI=true;
  if(await E(()=>!!DM.cur.combat&&DM.cur.combat.round>=4))break;
}
const la=await E(()=>DM.cur.log.map(e=>e.text).join('\n'));
ck(sawManual,'manual heroes wait for the player (the footer acts for the hero whose turn it is)');
ck(sawAI,'Auto with AI: the AI picks one listed option with a reason, the app runs it');
ck(/gave no valid choice, so Auto with rules decides/.test(la),'Auto with AI falls back to the rules when the AI answers with something invalid');
ck(await E(()=>PROMPTS.some(x=>/You choose ONE action for/.test(x)&&/OPTIONS:\nA1: /.test(x))),'the AI gets the battle state and the app-made list of valid options');
const tg=await E(()=>PICKS.filter(x=>x.want==='Hilda'&&x.alive));
ck(tg.length>0&&tg.every(x=>x.pick==='Hilda'),'enemies go after the hero named in their intent ("Hilda")',JSON.stringify(tg));
const cp=await E(()=>PROMPTS.filter(x=>/PARTY FIGHTS/.test(x)).pop()||'');if(process.env.DBG)console.log(cp);if(process.env.DBG2)console.log(await E(()=>DM.cur.log.slice(-200).map(e=>(e.hero?'['+pbName(DM.cur,e.hero)+'] ':'')+e.text.slice(0,160)).join('\n')));if(process.env.DBG2)console.log(await E(()=>DM.cur.log.slice(-200).map(e=>(e.hero?'['+pbName(DM.cur,e.hero)+'] ':'')+e.text.slice(0,160)).join('\n')));
ck(/HEROES \(the party/.test(cp)&&/ENEMIES:/.test(cp)&&(cp.match(/, at [A-L]\d+/g)||[]).length>=7&&/Acting now or last|Next to act/.test(cp),'DM gets a compact state: every hero and enemy with position, HP, conditions, effects, whose turn');
ck(/"target":"<hero name>"/.test(cp)&&/no dialogue lines for any hero/.test(cp),'DM is asked for each enemy\'s target and narrates heroes without dialogue');
ck(await E(()=>{const c=DM.cur;return c.party.members.find(m=>pbName(c,m.id)==='Hilda').control==='manual'&&c.party.members.find(m=>pbName(c,m.id)==='Pip').control==='auto_rules'}),'control modes switched mid-combat');
const sw=await E(()=>{const c=DM.cur,cb=c.combat;if(!cb)return null;const L=c.log;const i=L.findIndex(e=>/the AI gave no valid choice/.test(e.text));return i});
/* map tokens and chips: crown, colours */
const tk=await E(()=>{const t=[...document.querySelectorAll('.tok.pbh')];return {cls:t.map(x=>x.className),crown:t.filter(x=>x.querySelector('.pbcrt')).length,colors:new Set(t.map(x=>[...x.classList].find(k=>/^hc\d$/.test(k)))).size,init:t.every(x=>x.querySelector('.pbin')&&x.querySelector('.tpor')&&x.querySelector('.hpbar')),chipCrown:document.querySelectorAll('.cbo-c.pbc .pbcr').length}});
ck(tk.crown===1&&tk.chipCrown===1&&tk.colors===tk.cls.length&&tk.cls.length>=3&&tk.init,'tokens: distinct colours, initials, portrait, HP bar; crown on the captain (token and chip)',JSON.stringify(tk));
/* battle log names and filters */
await E(()=>{const b=blEnsure(DM.cur);b.tab='battle';render(false)});
const bl=await E(()=>[...document.querySelectorAll('.pxbe .pxbt')].map(x=>x.textContent).slice(-12));
ck(bl.some(t=>/^(Kinds: )?\w+: ?/.test(t)||/Bram|Mira|Hilda|Pip/.test(t)),'battle log lines name the hero',JSON.stringify(bl.slice(-4)));
await E(()=>{document.querySelector('[data-act=popxbfull]').click()});await p.waitForTimeout(80);
const chips=await E(()=>[...document.querySelectorAll('.pxblchip')].map(x=>x.textContent));
ck(chips.join(',')==='All,Bram,Mira,Hilda,Pip,Enemies,Effects','Full battle log filters: All, each hero, Enemies, Effects',chips.join(','));
await E(()=>{document.querySelector('.pxblchip[data-v^="h:"]:nth-of-type(3)')&&document.querySelectorAll('.pxblchip')[2].click()});await p.waitForTimeout(60);
const fl=await E(()=>{const c=DM.cur,id=byName('Mira');const ents=[...document.querySelectorAll('#pxblfull .pxbsec.open .pxbe')].map(x=>+x.dataset.bn);const e=ents.map(bn=>blFind(c,bn));return {n:e.length,ok:e.every(x=>x&&x.h===id)}});
ck(fl.n>0&&fl.ok,'filter by one hero shows only that hero\'s lines',JSON.stringify(fl));
await E(()=>{popClose({now:true});const b=blEnsure(DM.cur);b.tab='chat';render(false)});

/* ===== (i) close and reopen the app mid-fight ===== */
const snap=await E(()=>{const c=DM.cur;dmSave();const cb=c.combat;return JSON.stringify({mount:cb.mount,cur:cb.cur,turn:cb.turn,round:cb.round,order:cb.order.map(o=>o.id),pos:pbFighters(c).map(id=>mapTok(c,id)),hp:pbIds(c).map(id=>pbSt(c,id).hp),foes:cb.foes.map(f=>[f.x,f.y,f.hp,f.status]),ctl:c.party.members.map(m=>m.control),logs:c.log.length,check:!!c.pbCheck,cap:c.party.captain})});
await p.waitForTimeout(300);await p.evaluate(()=>DM.chain.then(()=>1));{const __ls=await p.evaluate(()=>JSON.stringify(Object.assign({},localStorage)));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k]);console.log('STORAGE RESTORED')}}catch(e){}},__ls)}await p.goto(URL+'?keep=1');await p.waitForTimeout(400);
await pbSetupLite();
async function pbSetupLite(){await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;PBX.noPace=true;
  DM.fn={json:async(prompt)=>{await W(5);const c=DM.cur;if(/You choose ONE action for/.test(prompt))return {choice:'A1',reason:'ok'};if(c&&c.combat)return {narration:'Steel.',enemies:c.combat.foes.filter(f=>f.status==='active').map(f=>({id:f.id,action:'attack',move:'advance',hit:'Hit.',miss:'Miss.'}))};return {narration:'Quiet.',changes:[],suggestions:[]}}};
  window.idle=async()=>{for(let i=0;i<600&&(DM.busy||(DM.cur&&DM.cur.combat&&DM.cur.combat.aiWait));i++)await W(10);await W(5)};
  navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return true},null,{timeout:20000,polling:300});await p.waitForTimeout(200);
  await E(()=>{window.byName=n=>DM.cur.party.members.find(m=>pbName(DM.cur,m.id)===n).id;window.setCtl=(n,v)=>pxsAct('popxpbctl',{id:byName(n),v});window.near=(c)=>pbFoes(c).filter(f=>mapD(c,'pc',f.id)<=5);
    window.manualTurn=async()=>{const c=DM.cur,cb=c.combat;if(!cb||cb.cur!=='pc'||!visCanAct(c))return false;const w=pbWeapons(c).filter(x=>!x.ranged)[0],t=near(c).sort((a,b)=>a.hp-b.hp)[0];if(w&&t){cbUi('cb',{v:'attack'});DM.cui.weapon=w.name;DM.cui.targets=[t.id];cbUi('cbgo',{})}if(DM.cur.combat&&DM.cur.combat.cur==='pc')cbUi('cb',{v:'end'});await idle();return true};
    window.step=async(n)=>{for(let i=0;i<(n||1);i++){const c=DM.cur,cb=c.combat;if(!cb)return;render(false);if(cb.dsave){render(false);const bt=document.querySelector('[data-act=popxpbds]');if(!bt)throw new Error('NODS '+JSON.stringify({m:pbName(c,cb.mount),hero:pbName(c,cb.hero),cur:cb.cur,ctl:pbTurnCtl(c,cb.mount),tctl:cb.tctl,ft:(document.querySelector('.pxcbfoot')||{}).textContent,pop:(document.querySelector('#ddpop')||{}).textContent,wipe:c.pbWipe,hp:pbSt(c,cb.mount).hp}));bt.click();await idle();continue}if(cb.prompt&&pbCtrl(c,pbPromptHero(c))==='manual'){cbAnswer(c,true);await idle();continue}if(cb.cur==='pc'&&visCanAct(c)){await manualTurn();continue}if(cb.autoHold){pbAutoGo(c,false);dmSave();render(false);await idle();continue}if(!DM.busy&&!cb.aiWait){cbRun(c);render(false)}await idle()}}})}
const back=await E(()=>{const c=DM.cur,cb=c.combat;if(!cb)return 'no combat';return JSON.stringify({mount:cb.mount,cur:cb.cur,turn:cb.turn,round:cb.round,order:cb.order.map(o=>o.id),pos:pbFighters(c).map(id=>mapTok(c,id)),hp:pbIds(c).map(id=>pbSt(c,id).hp),foes:cb.foes.map(f=>[f.x,f.y,f.hp,f.status]),ctl:c.party.members.map(m=>m.control),logs:c.log.length,check:!!c.pbCheck,cap:c.party.captain})});
ck(back===snap,'(i) close and reopen mid-fight: heroes, positions, HP, turn order, whose turn, controls, checkpoint and logs restored exactly',back===snap?'':snap+'\n       '+back);

/* ===== (b) the captain is knocked down: acting captain, then the crown returns ===== */
await E(async()=>{const c=DM.cur,P=c.party;pbIds(c).forEach(id=>{const s=pbSt(c,id);if(s.death.dead){s.death={s:0,f:0,stable:false,dead:false}}if(s.hp<3){s.hp=s.hpMax;dmRevive(s)}});
  pbWith(c,P.captain,()=>{const s=c.state;s.temp=0;cbPcDamage(c,s.hp,'slashing',false)});pbWatch(c);dmSave();render(false)});
await p.waitForTimeout(120);
ck(await E(()=>!!document.querySelector('#ddpop .pbcap')&&/acting captain/.test(document.querySelector('#ddpop').textContent)),'(b) the captain at 0 HP: a popup asks for an acting captain');
const actName=await E(()=>{const b=document.querySelector('#ddpop [data-act=popxpbact]');const n=b.querySelector('b').textContent;b.click();return n});
await p.waitForTimeout(80);
const cr=await E(()=>{const c=DM.cur;return {acting:pbName(c,c.party.acting),crownId:pbName(c,pbCrownId(c)),chip:(document.querySelector('.cbo-c.pbc .pbcr')||{closest:()=>null}).closest('.cbo-c').getAttribute('aria-label')}});
ck(cr.acting===actName&&cr.crownId===actName&&/^\S+/.test(cr.chip)&&cr.chip.indexOf(actName)===0,'the crown moves to the acting captain (chips and tokens)',JSON.stringify(cr));
await E(()=>{const c=DM.cur;pbWith(c,c.party.captain,()=>cbHealPc(c,4));pbWatch(c);dmSave();render(false)});
const ret=await E(()=>{const c=DM.cur;return {acting:c.party.acting,crown:pbName(c,pbCrownId(c)),cap:pbName(c,c.party.captain),log:c.log[c.log.length-1].text}});
ck(!ret.acting&&ret.crown===ret.cap&&/crown returns/.test(ret.log),'the crown returns automatically when the captain is conscious again',JSON.stringify(ret));

/* ===== (c) a downed hero makes death saves, then is healed ===== */
await E(async()=>{setCtl('Pip','manual');const c=DM.cur,id=byName('Pip');pbWith(c,id,()=>{c.state.temp=0;cbPcDamage(c,c.state.hp,'piercing',false)});dmSave();render(false)});
let ds=null;
for(let i=0;i<40&&!ds;i++){ds=await E(()=>{const c=DM.cur,cb=c.combat;render(false);return cb&&cb.dsave&&pbName(c,cb.mount)==='Pip'?document.querySelector('.pbds')?document.querySelector('.pbds').textContent:'nocard '+JSON.stringify({ft:(document.querySelector('.pxcbfoot')||{}).textContent,pr:cb.prompt,hold:cb.autoHold,ai:cb.aiWait,rev:!!pxCbRevCur(),pop:(document.querySelector('#ddpop')||{}).textContent,scr:DM.screen,ctl:pbTurnCtl(c,cb.mount)}):null});if(!ds)await E(async()=>{const c=DM.cur,cb=c.combat;if(cb&&cb.cur==='pc'&&pbName(c,cb.mount)!=='Pip'&&visCanAct(c)){cbUi('cb',{v:'end'});await idle()}else await step(1)})}
ck(ds&&/Pip is dying/.test(ds)&&/Roll death save/.test(ds),'(c) a manual downed hero gets the death save card on their turn',String(ds).slice(0,80));
const d1=await E(async()=>{document.querySelector('[data-act=popxpbds]').click();await idle();const c=DM.cur,s=pbSt(c,byName('Pip'));return {s:s.death.s,f:s.death.f,hp:s.hp,line:c.log.filter(e=>/death saving throw/.test(e.text)).map(e=>pbYou(e.text,'Pip')).pop()}});
ck(d1.line&&/Pip’s turn, round \d+: death saving throw \(rolled by the app\) d20 \[\d+\]/.test(d1.line)&&(d1.s+d1.f>0||d1.hp===1),'the app rolls the death save (DC 10 rules)',JSON.stringify(d1));
const hl=await E(()=>{const c=DM.cur,id=byName('Pip'),s=pbSt(c,id);if(s.death.dead)return 'dead';pbWith(c,id,()=>cbHealPc(c,3));return {hp:s.hp,unc:s.cond.includes('unconscious'),ds:s.death.s+s.death.f}});
ck(hl.hp>=3&&!hl.unc&&hl.ds===0,'healing wakes the downed hero and clears the death saves',JSON.stringify(hl));
/* damage while down counts as a failure, a crit as two; instant death */
const dd=await E(()=>{const c=DM.cur,id=byName('Pip');return pbWith(c,id,()=>{const s=c.state;s.hp=0;s.cond=['unconscious','prone'];s.death={s:0,f:0,stable:false,dead:false};cbPcDamage(c,2,'slashing',false);const f1=s.death.f;cbPcDamage(c,2,'slashing',true);const f2=s.death.f;s.death={s:0,f:0,stable:false,dead:false};s.hp=3;dmRevive(s);cbPcDamage(c,3+s.hpMax,'slashing',false);const inst=s.death.dead;s.death={s:0,f:0,stable:false,dead:false};s.hp=s.hpMax;dmRevive(s);s.cond=[];return {f1,f2,inst}})});
ck(dd.f1===1&&dd.f2===3&&dd.inst,'damage while down = 1 failure, a critical hit = 2, leftover damage of max HP = instant death',JSON.stringify(dd));

/* ===== (d) the captain dies: choose a new permanent captain ===== */
await E(()=>{const c=DM.cur,P=c.party;window.OLDCAP=pbName(c,P.captain);window.OLDLOC=pbCapState(c).loc;pbWith(c,P.captain,()=>{const s=c.state;s.hp=0;s.death={s:0,f:2,stable:false,dead:false};if(!s.cond.includes('unconscious'))s.cond.push('unconscious');cbPcDamage(c,1,'slashing',false)});pbWatch(c);dmSave();render(false)});
await p.waitForTimeout(120);
if(process.env.DBG3)console.log(await E(()=>{const c=DM.cur,P=c.party;return JSON.stringify({nca:P.newCapAsk,aa:P.actAsk,act:P.acting,dead:pbDead(pbSt(c,P.captain)),cb:!!c.combat,pop:(document.querySelector('#ddpop')||{}).textContent,wipe:c.pbWipe,last:c.log.slice(-4).map(e=>e.text.slice(0,120))})}));
ck(await E(()=>!!document.querySelector('#ddpop .pbcap')&&/new captain/i.test(document.querySelector('#ddpop').textContent)),'(d) the captain died: a popup asks for a new permanent captain');
const nc=await E(async()=>{const b=[...document.querySelectorAll('#ddpop [data-act=popxpbnewcap]')].find(x=>/Hilda/.test(x.textContent))||document.querySelector('#ddpop [data-act=popxpbnewcap]');const n=b.querySelector('b').textContent;b.click();await W(50);
  const c=DM.cur,P=c.party,old=P.members.find(m=>m.character&&m.character.name===OLDCAP);
  return {n,cap:pbName(c,P.captain),char:c.character&&pbCapState(c)===pbSt(c,P.captain),oldStored:!!(old&&old.state&&old.state.death.dead),loc:pbCapState(c).loc===OLDLOC,crown:pbName(c,pbCrownId(c)),title:c.title}});
ck(nc.cap===nc.n&&nc.crown===nc.n&&nc.oldStored&&nc.loc,'the new captain takes over (story place, quests kept); the fallen captain stays dead in the party',JSON.stringify(nc));

/* ===== (e) a party wipe, then Retry fight ===== */
const before=await E(()=>{const c=DM.cur;window.BEFORE={hp:Object.keys(c.pbCheck.states).map(id=>c.pbCheck.states[id].hp)};return BEFORE});
await E(()=>{const c=DM.cur;pbFighters(c).forEach(id=>{const s=pbSt(c,id);s.hp=0;s.death.dead=true});cbRun(c);dmSave();render(false)});await p.waitForTimeout(80);
const go=await E(()=>({wipe:!!DM.cur.pbWipe,screen:!!document.querySelector('.pbgo'),btns:[...document.querySelectorAll('.pbgo .btn')].map(b=>b.textContent)}));
ck(go.wipe&&go.screen&&go.btns.join('|')==='Retry fight|View battle log|Back to home','(e) every hero dead: Game Over with Retry fight, View battle log, Back to home',JSON.stringify(go));
await E(()=>{document.querySelector('.pbgo [data-act=popxpblog]').click()});await p.waitForTimeout(60);
ck(await E(()=>!!document.querySelector('#pxblfull')),'View battle log opens the full battle log');
await E(()=>{popClose({now:true})});
await E(async()=>{document.querySelector('.pbgo [data-act=popxpbretry]').click();await idle()});await p.waitForTimeout(80);
const rt=await E(()=>{const c=DM.cur;return {chk:Object.keys(c.pbCheck.states).map(id=>c.pbCheck.states[id].hp).join()===BEFORE.hp.join(),wipe:!!c.pbWipe,combat:!!c.combat,cap:pbName(c,c.party.captain),hp:Object.keys(c.pbCheck.states).map(id=>pbSt(c,id).hp),alive:pbLiving(c).length,line:c.log.some(e=>/Retry: the fight starts again/.test(e.text))}});
ck(rt.chk&&!rt.wipe&&rt.combat&&rt.alive===4&&rt.cap===OLDCAPNAME()&&rt.line,'Retry fight goes back to the checkpoint: everyone alive, the original captain, a fresh fight',JSON.stringify(rt));
function OLDCAPNAME(){return 'Bram'}

/* ===== (f) Pause and Skip on auto turns ===== */
await E(async()=>{const c=DM.cur;PBX.noPace=false;VIS.anim=true;VIS.foeSpeed='slow';c.party.members.forEach(m=>m.control='auto_rules');render(false);
  for(let i=0;i<40&&c.combat&&!c.combat.autoHold;i++){if(c.combat.cur==='pc'&&visCanAct(c))cbUi('cb',{v:'end'});else if(!DM.busy&&!c.combat.aiWait&&!c.combat.prompt)cbRun(c);render(false);await idle();await W(30)}});
await E(async()=>{for(let i=0;i<1500&&pxCbRevCur();i++)await W(10)});
const f0=await E(()=>{const c=DM.cur,cb=c.combat;return cb&&cb.autoHold?{rev:pxCbRevCur(),ft:(document.querySelector('.pxcbfoot')||{}).textContent,who:pbName(c,cb.autoHold.id),foot:document.querySelector('.pbauto')?document.querySelector('.pbauto').textContent:''}:null});
ck(f0&&/is acting/.test(f0.foot)&&/Pause/.test(f0.foot)&&/Skip/.test(f0.foot),'(f) an auto turn shows "is acting" with Pause and Skip',JSON.stringify(f0));
await E(async()=>{for(let i=0;i<1500&&pxCbRevCur();i++)await W(10)});
await E(()=>{document.querySelector('[data-act=popxpbpause]').click()});
await p.waitForTimeout(2300);
const f1=await E(()=>{const c=DM.cur,cb=c.combat;return {hold:!!(cb&&cb.autoHold),who:cb&&cb.autoHold&&pbName(c,cb.autoHold.id),foot:(document.querySelector('.pbauto')||{}).textContent||''}});
ck(f1.hold&&f1.who===f0.who&&/paused/.test(f1.foot)&&/Resume/.test(f1.foot),'Pause stops the auto hero before acting',JSON.stringify(f1));
const n0=await E(()=>DM.cur.log.length);
await E(()=>{document.querySelector('[data-act=popxpbskip]').click()});await p.waitForTimeout(60);
const f2=await E(()=>({n:DM.cur.log.length,still:!!(DM.cur.combat&&DM.cur.combat.autoHold&&pbName(DM.cur,DM.cur.combat.autoHold.id)===window.F0WHO)}));
ck(f2.n>n0,'Skip makes the auto hero act at once',JSON.stringify(f2));
await E(()=>{VIS.anim=false;PBX.noPace=true;clearTimeout(PBX.timer);PBX.timer=null;VIS.pbPause=false});

/* ===== (h) XP split and (g) rests with several heroes ===== */
await E(async()=>{const c=DM.cur;window.XP0=pbIds(c).map(id=>pbSt(c,id).xp||0);
  pbIds(c).forEach(id=>{const s=pbSt(c,id);s.death={s:0,f:0,stable:false,dead:false};s.hp=s.hpMax;dmRevive(s);s.cond=[]});if(c.party.acting)pbWatch(c);c.combat.foes.forEach(f=>{if(f.status==='active')f.hp=1});
  const victim=byName('Pip');pbSt(c,victim).death.dead=true;pbSt(c,victim).hp=0;window.DEADID=victim;
  for(let i=0;i<300&&c.combat;i++){if(c.combat.autoHold){pbAutoGo(c,false)}else if(c.combat.cur==='pc'&&visCanAct(c))cbUi('cb',{v:'end'});else if(c.combat.dsave){pbDeathSave(c);pbEndTurn(c)}else if(c.combat.prompt)cbAnswer(c,true);else if(!DM.busy&&!c.combat.aiWait)cbRun(c);await idle();
    }
  dmSave();render(false)});
const xp=await E(()=>{const c=DM.cur,line=c.log.filter(e=>/^Combat over/.test(e.text)).pop();return {line:line&&line.text,xp:pbIds(c).map((id,i)=>(pbSt(c,id).xp||0)-XP0[i]),dead:pbIds(c).map(id=>pbDead(pbSt(c,id)))}});
const tot=xp.line&&+((xp.line.match(/\+(\d+) XP/)||[])[1]);const alive=xp.dead.filter(d=>!d).length,share=Math.floor(tot/alive);
ck(xp.line&&xp.xp.every((v,i)=>xp.dead[i]?v===0:v===share),'(h) XP is split evenly between the living heroes (the dead hero gets none)',JSON.stringify(xp));
await E(async()=>{const c=DM.cur;pbLiving(c).forEach(id=>{const s=pbSt(c,id);s.hp=Math.max(1,s.hpMax-6);s.hd.used=0});c.postCombat={xp:0,why:'victory'};render(false);cbUi('cbrest',{v:'short'});await idle();render(false);await W(80)});
const r1=await E(()=>({n:pbLiving(DM.cur).length,combat:!!DM.cur.combat,pc:JSON.stringify(DM.cur.postCombat),aw:DM.cur.awaiting,scr:DM.screen,last:DM.cur.log.slice(-14).map(e=>(e.hero?"["+e.hero+"]":"")+e.text.slice(0,260)),pop:!!document.querySelector('#ddpop .pbrestpop'),rows:document.querySelectorAll('#ddpop .pbrr').length,btn:document.querySelectorAll('#ddpop [data-act=popxpbhd]:not([disabled])').length,auto:!!document.querySelector('#ddpop [data-act=popxpbautohd]')}));
ck(r1.pop&&r1.n>=2&&r1.rows===r1.n&&r1.btn===r1.n&&r1.auto,'(g) short rest: a popup with a hit-die control for each living hero and Auto spend',JSON.stringify(r1));
const r2=await E(async()=>{const c=DM.cur,ids=pbLiving(c),hp0=ids.map(id=>pbSt(c,id).hp);document.querySelector('#ddpop [data-act=popxpbhd]').click();await W(40);const hp1=ids.map(id=>pbSt(c,id).hp);document.querySelector('#ddpop [data-act=popxpbautohd]').click();await W(40);return {hp0,hp1,hp2:ids.map(id=>pbSt(c,id).hp),hd:ids.map(id=>pbSt(c,id).hd.used),lines:c.log.filter(e=>/^Hit die for /.test(e.text)).length}});
ck(r2.hp1[0]>=r2.hp0[0]&&r2.hd.every(x=>x===1)&&r2.lines===r2.hd.length,'spending a hit die (one hero, then Auto spend for the rest) rolls and heals',JSON.stringify(r2));
await E(async()=>{popClose({now:true});const c=DM.cur;pbLiving(c).forEach(id=>{const s=pbSt(c,id);s.hp=1;if(s.slots)s.slots.used=s.slots.max});c.postCombat={xp:0,why:'victory'};cbUi('cbrest',{v:'long'});await idle()});
const r3=await E(()=>{const c=DM.cur;return pbIds(c).map(id=>{const s=pbSt(c,id);return {n:pbName(c,id),full:s.hp===s.hpMax,slots:s.slots?s.slots.used===0:true,hd:s.hd.used,dead:pbDead(s)}})});
ck(r3.filter(x=>!x.dead).every(x=>x.full&&x.slots&&x.hd===0)&&r3.filter(x=>x.dead).every(x=>!x.full),'long rest: every living hero gets HP, spell slots and half their hit dice back; the dead stay dead',JSON.stringify(r3));

/* a single-hero campaign still uses the old combat */
console.log('errors',JSON.stringify(errs));
console.log(bad?bad+' FAILED':'ALL PARTY COMBAT TESTS PASS');
await b.close();
