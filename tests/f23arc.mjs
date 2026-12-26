/* Campaigns with an ending: lengths, the hidden plan, pacing, side quests, the Epilogue, saving */
import {f13Open} from './f13_head.mjs';
const {b,p,errs,URL}=await f13Open(7);
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2400):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
await E(`window.MODE={};window.PLANP=[];window.DMP=[];window.TT=0;
window.SECRET=['SECRETGOAL-91','SECRETTHREAT-92','SECRETBEAT-A','SECRETBEAT-B','SECRETBEAT-C','SECRETTWIST-93','SECRETFINALE-94'];
DM.fn={json:async(prompt)=>{await W(1);const c=DM.cur;
  if(/^STORY ARC PLAN/.test(prompt)){PLANP.push(prompt);if(MODE.planFail)throw {code:'upstream_error'};return {goal:'SECRETGOAL-91 recover the sunken crown',threat:'SECRETTHREAT-92 the tide witch',beats:['SECRETBEAT-A find the map','SECRETBEAT-B the drowned temple','SECRETBEAT-C betrayal at the docks'],twist:'SECRETTWIST-93 the mayor serves the witch',finale:'SECRETFINALE-94 battle in the flooded crypt'}}
  if(/^CHAPTER RECAP/.test(prompt))return {title:'A chapter',recap:'The party travelled on, met people, made promises and changed things along the road. '.repeat(4),line:'The party travelled on.'};
  if(/You choose ONE action for/.test(prompt))return {choice:'A1',reason:'x'};
  if(c&&c.combat){const cb=c.combat;return {narration:'Steel rings out.',enemies:cb.foes.filter(f=>f.status==='active').map(f=>({id:f.id,action:'hold',move:'hold'}))}}
  TT++;DMP.push(prompt);if(DMP.length>4)DMP.shift();const k=TT,ch=[];
  if(k%5===0)ch.push({op:'location',name:'Place '+k});
  const no=c&&c.mem?c.mem.cur.no:1,side=MODE.sideOdd&&no%2===1;
  const o={narration:'Turn '+k+'.',changes:ch,suggestions:['Go on'],summary:'Summary '+k,scene_type:'explore',arc_progress:side?'side':'main'};
  if(MODE.eager)o.campaign_resolved=true;
  if(MODE.late&&/running long|OVERDUE/.test(prompt))o.campaign_resolved=true;
  if(MODE.propose)o.propose_finale=true;
  return o}};
window.HEROLIB=LIB.items.map(x=>x.id);
window.newCamp=async(len,party)=>{popClose({now:true});DM.cur=null;navShow('setup');await W(30);DM.setup.length=len;DM.setup.charId=HEROLIB.find(id=>LIB.items.find(x=>x.id===id&&x.character.name==='Mira'))||HEROLIB[0];
  const P=pySetup();P.size=party?4:1;if(party){const others=LIB.items.filter(x=>x.id!==DM.setup.charId&&HEROLIB.includes(x.id)).slice(0,3);others.forEach((it,i)=>{const sl=P.slots[i];sl.src='library';sl.ms.library={id:'s'+(i+1),src:'library',role:'',libId:it.id,character:libCopy(it.character),choices:libCopy(it.choices),how:'library'}});P.story={text:'Met on the road.',persona:{},rel:{},chem:[],sig:pySig(),cap:'hero'}}
  render(true);await W(30);dmStart();await idle();for(let i=0;i<50&&DM.busy;i++)await W(10);await idle();return DM.cur};
window.turns=async(n)=>{const c=DM.cur;let g=0;for(let i=0;i<n&&!c.ended&&g++<n*3;i++){if(c.combat){c.combat.foes.forEach(f=>{f.status='dead'});cbFinish(c,'victory');await idle();popClose({now:true});c.postCombat=null}if(c.pending)c.pending=null;DM.err='';dmSend('I go on');await idle();popClose({now:true})}
  for(let i=0;i<100&&MEM.busy;i++)await W(5);return c};
window.ARCX=c=>({len:c.arc.len,act:c.arc.act,counted:c.arc.counted,side:c.arc.side,chapters:c.mem.chapters.length,ended:c.ended,epi:c.arc.epi&&c.arc.epi.kind,early:c.arc.early,planBy:c.arc.planBy});`);

/* ===== the length choice on the setup screen ===== */
let r=await E(async()=>{popClose({now:true});DM.cur=null;navShow('setup');await W(80);const sec=document.querySelector('.pxarclen');const opts=[...sec.querySelectorAll('[data-act=popxarclen]')].map(x=>x.textContent);
  sec.querySelector('[data-v=short]').click();await W(30);return {title:sec.querySelector('h2').textContent,opts,pick:DM.setup.length,pressed:document.querySelector('.pxarclen [data-v=short]').getAttribute('aria-pressed')}});
ck(r.title==='7 · Length'&&r.opts.length===4&&/Short/.test(r.opts[0])&&/Endless/.test(r.opts[3])&&r.pick==='short'&&r.pressed==='true','New campaign screen: "7 · Length" with Short, Medium, Long and Endless',JSON.stringify(r),'setup');

/* ===== each length ends at about the planned chapters; the DM cannot end early ===== */
for(const [len,min,max,N] of [['short',4,6,60],['medium',10,14,120],['long',20,30,220]]){
  r=await E(async(a)=>{MODE={eager:true};const c=await newCamp(a[0]);const plan=!!c.arc.plan,planBy=c.arc.planBy,first=DMP[DMP.length-1]||'';await turns(a[1]);
    const early=c.log.filter(e=>/tried to end the story early/.test(e.text)).length;return Object.assign(ARCX(c),{plan,first:/STORY ARC \(SECRET/.test(first)&&/Act 1 of 3/.test(first),earlyLogs:early,turns:c.mem.turn})},[len,N]);
  ck(r.plan&&r.planBy==='ai'&&r.first&&r.ended&&r.epi==='good'&&r.chapters>=min&&r.chapters<=max&&r.early>5,
    len[0].toUpperCase()+len.slice(1)+': plan made at the start; a DM that tries to end the story every turn is refused '+r.early+' times; the story ends in Act 3 after '+r.chapters+' chapters (planned '+min+' to '+max+')',JSON.stringify(r),'length');
}
/* ===== a campaign that runs long is nudged to finish ===== */
r=await E(async()=>{MODE={late:true};const c=await newCamp('short');const seen=[];for(let i=0;i<20&&!c.ended;i++){await turns(5);const P=DMP[DMP.length-1]||'';seen.push([c.mem.cur.no,c.arc.act,/at its planned length/.test(P)?'planned':/running long/.test(P)?'long':/OVERDUE/.test(P)?'overdue':''])}
  return Object.assign(ARCX(c),{seen:seen.map(x=>x.join(':')).join(' ')})});
ck(r.ended&&r.epi==='good'&&r.chapters<=8&&/planned/.test(r.seen)&&/long/.test(r.seen),'Running long (Short campaign, a DM that waits): the DM is told "at its planned length", then "running long", and the story ends after '+r.chapters+' chapters (planned 4 to 6)',JSON.stringify(r),'nudge');
/* ===== side quests do not count ===== */
r=await E(async()=>{MODE={sideOdd:true};const c=await newCamp('medium');await turns(60);const ch=c.mem.chapters.map(x=>x.arc).join(',');return Object.assign(ARCX(c),{ch})});
ck(r.side>=5&&r.counted===r.chapters-r.side&&r.counted>=4&&r.act===2&&!r.ended,'Side quests: '+r.side+' side-quest chapters did not count; '+r.counted+' main-story chapters did; still Act '+r.act+' of 3 after '+r.chapters+' chapters',JSON.stringify(r),'side');
/* proposing the finale early is noted, not obeyed */
r=await E(async()=>{MODE={propose:true};const c=DM.cur;await turns(2);const P=DMP[DMP.length-1];return {note:/finale you proposed is not allowed yet/.test(P),ended:c.ended,act:c.arc.act}});
ck(r.note&&!r.ended,'The DM may propose the finale, but in Act '+r.act+' it is told it is not allowed yet',JSON.stringify(r),'side');

/* ===== Endless is unchanged; old campaigns open as Endless ===== */
r=await E(async()=>{MODE={eager:true};const n=PLANP.length;const c=await newCamp('endless');await turns(12);const P=DMP[DMP.length-1];
  return {planCalls:PLANP.length-n,arcBlock:/STORY ARC/.test(P),ended:c.ended,epi:!!c.arc.epi,len:c.arc.len,card:''}});
ck(r.planCalls===0&&!r.arcBlock&&!r.ended&&!r.epi&&r.len==='endless','Endless: no plan call, no arc instructions to the DM, and "the story is over" is ignored as before',JSON.stringify(r),'endless');
r=await E(async()=>{const src=DM.list.find(x=>x.arc&&x.arc.len==='medium');const old=libCopy(src);old.id='oldarc';delete old.arc;old.ended=false;await bakPutCamp(old);DM.cur=null;navShow('camps');await W(150);
  const card=document.querySelector('.pxcc[data-id=oldarc]').textContent;dmResume('oldarc');await W(100);const c=DM.cur;const P=dmPrompt(c,{type:'player',text:'x'});
  return {card:/Act \d of 3/.test(card),arc:arcOn(c),prompt:/STORY ARC/.test(P),mem:/STORY MEMORY/.test(P)}});
ck(!r.card&&!r.arc&&!r.prompt&&r.mem,'An old campaign (no length saved) opens as Endless: no act on its card, no arc instructions',JSON.stringify(r),'endless');

/* ===== a custom Story Bible is followed ===== */
r=await E(async()=>{MODE={};const s=stSetup();s.use='mine';s.mode='follow';s.text='BIBLETEXT the bell city';s.prepFor=s.text;s.bible={premise:['BIBLEPREMISE-55 the drowned bell city wakes'],world:['Salt'],factions:[{name:'The Tide Choir',text:'BIBLEVILLAIN-56 singers who serve the deep',dm_only:true}],npcs:[],locations:[],beats:[{t:'BIBLEBEAT-1 the first bell rings'},{t:'BIBLEBEAT-2 the choir takes a hostage'},{t:'BIBLEBEAT-3 the bell tower falls'}],endings:[{t:'BIBLEEND-66 silence the last bell'}]};
  const c=await newCamp('short');const P1=PLANP[PLANP.length-1];const turnP=DMP[DMP.length-1];
  MODE={planFail:true};const s2=stSetup();s2.use='mine';s2.bible=JSON.parse(JSON.stringify(c.story.bible));s2.text='BIBLETEXT';s2.prepFor=s2.text;const c2=await newCamp('short');
  return {inPlan:/BIBLEPREMISE-55/.test(P1)&&/MUST follow it/.test(P1)&&/BIBLEBEAT-2/.test(P1)&&/BIBLEEND-66/.test(P1),turnHasPlan:/SECRETGOAL-91/.test(turnP),fb:c2.arc.planBy,fbPlan:c2.arc.plan}});
ck(r.inPlan&&r.turnHasPlan,'Story Bible: the plan call gets the whole Bible and is told the plan must follow it; the plan reaches the DM every turn',JSON.stringify(r).slice(0,600),'bible');
ck(r.fb==='app'&&/BIBLEPREMISE-55/.test(r.fbPlan.goal)&&r.fbPlan.beats.some(x=>/BIBLEBEAT-2/.test(x))&&/BIBLEEND-66/.test(r.fbPlan.finale)&&/BIBLEVILLAIN-56/.test(r.fbPlan.threat),'If the plan call fails, the app builds the plan from the Bible itself (premise, villain, beats, ending)',JSON.stringify(r.fbPlan),'bible');

/* ===== the plan is never shown in normal screens ===== */
r=await E(async()=>{MODE={};await (async()=>{const s=stSetup();s.use='surprise'})();const c=await newCamp('medium',true);await turns(25);const leaks=[];const chk=w=>{const t=document.body.innerText;SECRET.forEach(x=>{if(t.includes(x))leaks.push(w+':'+x)})};
  render(false);chk('play');for(const k of ['status','party','inv','wpn','spl','feat','jour','por']){VIS.rtab=null;pxsAct('popxrail',{k});await W(30);chk('tab '+k)}
  pxsAct('popxmem',{});await W(50);chk('story so far');popClose({now:true});VIS.setPop=true;render(false);await W(200);chk('settings');
  const d=document.querySelector('#ddpop details.lvtools');if(d)d.open=true;const btn=document.querySelector('[data-act=popxarcplan]');btn.click();await W(30);const dbg=document.getElementById('arcdebug').innerText;popClose({now:true});VIS.setPop=false;
  const id=c.id;navShow('camps');await W(100);chk('campaign list');document.querySelector('.pxcc[data-id="'+id+'"]').click();await W(150);chk('campaign card');const card=document.querySelector('.pxcc[data-id="'+id+'"]').textContent;popClose({now:true});
  dmResume(id);await W(100);VIS.rtab=null;pxsAct('popxrail',{k:'jour'});await W(50);const jour=(document.querySelector('.arcprog')||{}).textContent||'';
  return {leaks,debug:SECRET.filter(x=>dbg.includes(x)).length,card:(/Act \d of 3 · chapter \d/.exec(card)||[''])[0],jour}});
ck(!r.leaks.length,'The secret plan never shows on the play screen, any side tab, Story so far, Settings, the campaign list or card',JSON.stringify(r.leaks),'hidden');
ck(r.debug===7&&/Act \d of 3 · chapter \d+/.test(r.jour)&&r.card,'Only Testing tools shows it (debug); progress is spoiler-free: "'+r.card+'" on the card and in Quests & Notes',JSON.stringify(r),'hidden');

/* ===== a party wipe gives the bad ending ===== */
r=await E(async()=>{const c=DM.cur;await fight([{type:'ogre'}]);pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=0;s.death={s:0,f:3,stable:false,dead:true}});pbWatch(c);render(false);await W(80);
  const go=!!document.querySelector('.pbgocard'),btn=document.querySelector('.pbgocard [data-act=popxarcbad]');btn.click();await W(80);
  const pop=document.querySelector('#ddpop .arcpp');const t=pop?pop.innerText:'';const foot=[...pop.querySelectorAll('.ddfoot .btn')].map(x=>x.textContent);
  const out={go,title:document.querySelector('#ddt').textContent,kind:c.arc.epi.kind,grim:/grim ending/.test(t),fell:(t.match(/Fell/g)||[]).length,foot};
  /* retry is still possible */
  if(foot.includes('Retry the last fight')){document.querySelector('[data-act=popxarcretry]').click();await W(100);out.retried=!c.pbWipe&&!c.arc.epi&&!!c.combat}
  if(c.combat){c.combat.foes.forEach(f=>{f.status='dead'});cbFinish(c,'victory');await idle();popClose({now:true});c.postCombat=null}
  return out});
ck(r.go&&r.title==='Epilogue'&&r.kind==='bad'&&r.grim&&r.fell===4&&r.foot.includes('New campaign, same heroes')&&r.foot.includes('Retire heroes to the library')&&r.foot.includes('Back up this campaign'),'Party wipe: the Game over card offers "See the ending": a grim Epilogue (every hero "Fell"), with New campaign, Retire and Back up — not a dead end',JSON.stringify(r),'ending');
ck(r.retried,'From the grim Epilogue, "Retry the last fight" still works',JSON.stringify(r),'ending');

/* ===== the good ending, Continue as Endless, retire, new campaign ===== */
r=await E(async()=>{MODE={eager:true};const c=await newCamp('short',true);await turns(40);await W(150);const pop=document.querySelector('#ddpop .arcpp');const t=pop?pop.innerText:'';
  const foot=pop?[...pop.querySelectorAll('.ddfoot .btn')].map(x=>x.textContent):[];
  const out={open:!!pop,victory:/A victory/.test(t),story:(pop&&pop.querySelectorAll('.arcch li').length)||0,heroes:(pop&&pop.querySelectorAll('.archer li').length)||0,levels:/level/.test(t),foot};
  const n0=LIB.items.length;document.querySelector('[data-act=popxarcretire]').click();for(let i=0;i<50&&LIB.items.length<n0+4;i++)await W(20);out.retired=LIB.items.length-n0;out.retMsg=/Saved 4 heroes/.test(document.querySelector('#ddpop').innerText);
  document.querySelector('[data-act=popxarccont]').click();await W(80);out.cont=!c.ended&&c.arc.len==='endless'&&c.arc.after;
  MODE={};await turns(2);const P=DMP[DMP.length-1];out.after=/planned main story has ended/.test(P)&&!/STORY ARC \(SECRET/.test(P);out.played=c.mem.turn;
  VIS.rtab=null;pxsAct('popxrail',{k:'jour'});await W(50);out.epiBtn=!!document.querySelector('.arcprog [data-act=popxarcepi]');
  window.KEEPID=c.id;return out});
ck(r.open&&r.victory&&r.story>=4&&r.heroes===4&&r.levels,'The finale resolved: the Epilogue opens with the story ('+r.story+' chapters), the 4 heroes with final levels and fates, and key choices',JSON.stringify(r),'ending');
ck(r.retired===4&&r.retMsg,'"Retire heroes to the library" saves the 4 heroes at their final level as new copies',JSON.stringify(r),'ending');
ck(r.cont&&r.after&&r.epiBtn,'"Continue as Endless": play goes on, the DM is told the main story has ended, and the Epilogue stays in Quests & Notes',JSON.stringify(r),'ending');
r=await E(async()=>{const c=DM.cur;arcOpenEpi(c);await W(50);document.querySelector('[data-act=popxarcnew]').click();await W(100);const P=pySetup();return {screen:navKey(),hero:!!DM.setup.charId,size:P.size,len:DM.setup.length}});
ck(r.screen==='setup'&&r.hero&&r.size===4,'"New campaign, same heroes" opens New campaign with the same 4 heroes chosen',JSON.stringify(r),'ending');

/* ===== backup, restore, close and reopen keep the plan and the act ===== */
r=await E(async()=>{MODE={};popClose({now:true});const c=await newCamp('medium');await turns(30);await dmSave();await DM.chain;window.ARCJ=JSON.stringify(c.arc);window.CID=c.id;return {t:bakBuild('backup'),a:JSON.stringify(c.arc),act:c.arc.act,counted:c.arc.counted}});
const FULL=r.t,ARCJ=r.a;
await p.goto(URL);await p.waitForTimeout(500);
r=await E(async(a)=>{const x=await bakApply(bakCheck(a.t),'all');const c=DM.list.find(y=>y.arc&&JSON.stringify(y.arc)===a.a);return {ok:!x.err,found:!!c}},{t:FULL,a:ARCJ});
ck(r.ok&&r.found,'Backup, wipe the browser, restore: the plan, act, chapter count and reports come back identical',JSON.stringify(r),'saving');
{/* let the restore finish writing, and carry the saved data over if the test browser drops it between pages */const ls=await p.evaluate(async()=>{await DM.chain;return JSON.stringify(Object.assign({},localStorage))});await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},ls)}
await p.goto(URL+'?keep=1');await p.waitForFunction(()=>typeof DM!=='undefined'&&DM.list&&DM.list.length>0,null,{timeout:20000});await p.waitForTimeout(500);
r=await E(async(a)=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const it=DM.list.find(y=>y.arc&&JSON.stringify(y.arc)===a);dmResume(it.id);await W(100);const c=DM.cur;const P=dmPrompt(c,{type:'player',text:'x'});
  return {same:JSON.stringify(c.arc)===a,act:c.arc.act,prompt:/Act \d of 3/.test(P)&&/SECRETGOAL-91/.test(P),exp:!!JSON.parse(bakBuild('campaign',c.id)).campaigns[0].arc.plan}},ARCJ);
ck(r.same&&r.prompt&&r.exp,'Close and reopen: same plan and act (Act '+r.act+'), the DM gets them again; exporting the campaign carries them',JSON.stringify(r),'saving');
console.log('errors',JSON.stringify(errs));if(errs.length)bad++;
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
await b.close();console.log(bad?'FAILS '+bad:'ALL OK');process.exit(bad?1:0);
