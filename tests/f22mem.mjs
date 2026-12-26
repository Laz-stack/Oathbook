/* Long-story memory: a scripted 300-turn campaign with a stand-in DM */
import {f13Open} from './f13_head.mjs';
const {b,p,errs,URL}=await f13Open(7);
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2400):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
const STANDIN=`window.TT=0;window.RECAPS=0;window.RECAP_IN_FIGHT=0;window.RECAP_FAIL=0;window.LASTP='';
DM.fn={json:async(prompt)=>{await W(1);const c=DM.cur;
  if(/^CHAPTER RECAP/.test(prompt)){RECAPS++;if(c&&c.combat)RECAP_IN_FIGHT++;
    if(RECAPS%5===0){RECAP_FAIL++;throw {code:'upstream_error'}}
    const facts=(prompt.split('FACTS THE APP RECORDED:\\n')[1]||'').split('\\n\\nEVENTS')[0].replace(/\\n/g,' ');
    return {title:'Chapter of '+RECAPS,recap:('In this chapter the party pressed on. '+facts+' They talked, travelled and made plans together, weighing every choice with care before moving on toward the next danger on the road ahead of them.').split(' ').slice(0,118).join(' '),line:'The party pressed on ('+RECAPS+').'}}
  if(/You choose ONE action for/.test(prompt))return {choice:'A1',reason:'x'};
  if(c&&c.combat){const cb=c.combat;return {narration:'Steel rings out.',enemies:cb.foes.filter(f=>f.status==='active').map(f=>({id:f.id,action:'hold',move:'hold'}))}}
  TT++;LASTP=prompt;const k=TT,ch=[];
  if(k===10)ch.push({op:'npc',name:'Vela',role:'ferryman',attitude:'friendly'},{op:'promise',text:'Return the silver bell to Vela',who:'Vela'},{op:'add_item',name:'Moonstone key'},{op:'location',name:'Saltmarsh Docks'},{op:'quest_add',title:'Find the drowned choir'});
  else{
    if(k%7===0)ch.push({op:'location',name:'Place '+k});
    if(k%9===0)ch.push({op:'npc',name:'Npc '+k,role:'role '+k,attitude:'wary'});
    if(k%11===0)ch.push({op:'add_item',name:'Trinket '+k});
    if(k%13===0)ch.push({op:'quest_add',title:'Quest '+k});
    if(k%13===6&&k>13)ch.push({op:'quest_update',title:'Quest '+(k-6),status:'done'});
    if(k%17===0)ch.push({op:'promise',text:'Pay back debt '+k,who:'Npc '+(k-k%9)});
    if(k%34===0)ch.push({op:'promise',text:'Pay back debt '+(k-17),status:'kept'});
    if(k%25===0)ch.push({op:'long_rest'});
    if(k%20===0)ch.push({op:'time',day:Math.floor(k/20)+1,time:'Morning'});
  }
  return {narration:'Turn '+k+'. The tale goes on with rain on the reeds and talk of old bells. '.repeat(3),changes:ch,suggestions:['Go on '+k],summary:'Running summary at turn '+k+'.',scene_type:'explore'}}};`;
await E(STANDIN);
const run=async(to)=>E(async(to)=>{const c=DM.cur;let guard=0;
  while(TT<to&&guard++<to*3){
    if(c.combat){c.combat.foes.forEach(f=>{f.status='dead'});cbFinish(c,'victory');await idle();popClose({now:true});c.postCombat=null;continue}
    if(c.pending){c.pending=null}
    if(DM.err){DM.err='';}
    dmSend('I go on '+TT);await idle();for(let i=0;i<200&&MEM.busy;i++)await W(5);popClose({now:true});
  }
  for(let i=0;i<300&&(MEM.busy||(c.mem&&c.mem.chapters.some(x=>x.pending)));i++){await W(10);if(!MEM.busy&&!c.combat)memRecapRun(c)}
  return TT},to);
const t0=Date.now();
/* turns 1 to 99, a fight, on to 199, a fight, on to 300 */
await run(96);
let r=await E(async()=>{const c=DM.cur;const long=c.mem.turn-c.mem.cur.turn>=4;await fight([{type:'goblin'},{type:'wolf'}]);const ch0=c.mem.chapters.length,during=RECAP_IN_FIGHT;
  c.combat.foes.forEach(f=>{f.status='dead'});cbFinish(c,'victory');await idle();popClose({now:true});c.postCombat=null;for(let i=0;i<200&&MEM.busy;i++)await W(5);
  return {long,ch0,ch1:c.mem.chapters.length,during,last:c.mem.chapters.slice(-1)[0].why}});
ck(r.long&&r.during===0&&r.ch1===r.ch0+1&&/fight|arrived|returned|quest|long rest|promise|stretch/.test(r.last),'A finished fight closes the chapter; no recap call is made during the fight ('+r.last+')',JSON.stringify(r),'chapters');
await run(150);
/* pins and edits by the player through the Story so far screen */
r=await E(async()=>{const c=DM.cur;popClose({now:true});VIS.rtab='jour';render(false);await W(50);
  const btn=document.querySelector('[data-act=popxmem]');btn.click();await W(100);const title=document.querySelector('#ddt').textContent;
  document.querySelector('[data-act=popxmempin][data-k="ch:1"]').click();await W(30);
  document.querySelector('[data-act=popxmemadd]').click();await W(30);document.querySelector('#ddpop .memedit textarea').value='The bell tolls only at midnight';document.querySelector('[data-act=popxmemsave]').click();await W(30);
  const npc=c.mem.led.npc.find(x=>x.name==='Npc 27');document.querySelector('#ddpop [data-act=popxmempin][data-k="npc:'+npc.k+'"]').click();await W(30);
  /* edit an old chapter's one line, and pin it */
  document.querySelector('[data-act=popxmemedit][data-k="ch:3"]').click();await W(30);document.querySelector('#ddpop .memedit [data-memf=line]').value='OLDLINE-33: the lantern was smashed at the mill';document.querySelector('[data-act=popxmemsave]').click();await W(30);
  document.querySelector('[data-act=popxmempin][data-k="ch:3"]').click();await W(30);popClose({now:true});
  return {title,p1:c.mem.chapters[0].pin,pins:c.mem.pins.length,npcPin:npc.pin,ed:c.mem.chapters.find(x=>x.no===3).edited}});
ck(r.title==='Story so far'&&r.p1&&r.pins===1&&r.npcPin&&r.ed,'Story so far (from the Quests & Notes tab): pinned chapter 1, added the fact "The bell tolls only at midnight", pinned NPC "Npc 27", edited and pinned chapter 3',JSON.stringify(r),'screen');
await run(199);
await E(async()=>{const c=DM.cur;await fight([{type:'bandit'}]);c.combat.foes.forEach(f=>{f.status='dead'});cbFinish(c,'victory');await idle();popClose({now:true});c.postCombat=null});
await run(290);
/* edit the newest recap through the screen */
r=await E(async()=>{const c=DM.cur;const last=c.mem.chapters.filter(x=>!x.pending).slice(-1)[0];pxsAct('popxmem',{});await W(50);
  document.querySelector('[data-act=popxmemedit][data-k="ch:'+last.no+'"]').click();await W(30);const ta=document.querySelector('#ddpop .memedit [data-memf=recap]');ta.value='EDITMARK-77 The party swore an oath at the reed shrine and buried the old captain under the willow, then set out at dawn.';
  document.querySelector('[data-act=popxmemsave]').click();await W(30);popClose({now:true});return {no:last.no}});
const editedNo=r.no;
await run(300);
const secs=Math.round((Date.now()-t0)/1000);
r=await E(()=>{const c=DM.cur,m=c.mem;dmSend('I look back on it all');return 0});
await E(async()=>{await idle();for(let i=0;i<200&&MEM.busy;i++)await W(5)});
r=await E(()=>{const c=DM.cur,m=c.mem,P=LASTP,blk=MEM.lastBlock;const doc=JSON.stringify(dmFit(libCopy(c)));
  const total=P.length,i0=P.indexOf('STORY MEMORY'),i1=P.indexOf('\nRUNNING SUMMARY:');
  return {turns:TT,chapters:m.chapters.length,app:m.chapters.filter(x=>x.app).length,recaps:RECAPS,fails:RECAP_FAIL,inFight:RECAP_IN_FIGHT,
    has:['Vela','ferryman','Return the silver bell to Vela','Moonstone key','Saltmarsh Docks','Find the drowned choir'].map(w=>[w,P.includes(w)]),
    t10:/Vela \(ferryman\)[^\n]*\[ch\d+ t1[01]\]/.test(blk),vline:(blk.split('\n').find(l=>/Vela \(/.test(l))||''),
    blk:blk.length,total,order:i0>0&&i0<i1,pinFact:/PINNED FACTS[\s\S]*The bell tolls only at midnight/.test(blk),pinCh1:blk.includes('- Chapter 1:'),pinNpc:/\(pinned\) Npc 27/.test(blk),
    old:blk.includes('OLDLINE-33'),edited:blk.includes('EDITMARK-77'),left:(/(\d+) older chapters? left out/.exec(blk)||[])[1]||0,
    led:Object.fromEntries(Object.entries(m.led).map(([k,v])=>[k,v.length])),memKB:Math.round(JSON.stringify(m).length/1024),docKB:Math.round(doc.length/1024),log:c.log.length,
    rule:/never contradict/i.test(blk)&&/do not invent/i.test(blk)&&/"op":"promise"/.test(blk)}});
console.log('       300-turn run: '+secs+' s; '+JSON.stringify({chapters:r.chapters,appWritten:r.app,recapCalls:r.recaps,failed:r.fails,ledger:r.led,blockChars:r.blk,promptChars:r.total,memKB:r.memKB,docKB:r.docKB,omitted:r.left}));
ck(r.turns>=300&&r.has.every(x=>x[1])&&r.t10,'Turn 300: the NPC (Vela, ferryman), the promise (silver bell), the item (Moonstone key), the place (Saltmarsh Docks) and the quest (Find the drowned choir) from turn 10 are all in what the DM receives',JSON.stringify([r.has,r.vline]),'memory');
ck(r.blk<=9000&&r.order,'Size budget holds: the story memory block is '+r.blk+' characters (budget 9,000); whole DM prompt '+r.total+' characters; '+r.left+' oldest chapter lines left out to fit',JSON.stringify(r),'budget');
ck(r.pinFact&&r.pinCh1&&r.pinNpc&&r.old,'Pinned facts stay at turn 300: the added fact, chapter 1, NPC "Npc 27" and the edited, pinned chapter 3 line',JSON.stringify(r),'pins');
ck(r.edited,'The edited recap (chapter '+editedNo+') is what the DM receives',JSON.stringify(r.edited),'pins');
ck(r.chapters>=25&&r.recaps>=20&&r.fails>=3&&r.app>=r.fails&&r.inFight===0,'Chapters: '+r.chapters+' recaps, '+r.recaps+' AI calls (one per chapter, never in a fight); the '+r.fails+' failed calls got a recap written by the app instead',JSON.stringify(r),'chapters');
ck(r.rule,'The DM is told: these are facts, never contradict them, ask or stay vague instead of inventing, and how to record promises',JSON.stringify(r.rule),'rules');
ck(r.memKB<=60&&r.docKB<=200,'Storage: the memory is '+r.memKB+' KB (limit 60) inside a campaign of '+r.docKB+' KB (limit about 200)',JSON.stringify(r),'storage');

/* ===== backup, clear, restore; close and reopen ===== */
r=await E(async()=>{await dmSave();await DM.chain;window.MEMJ=JSON.stringify(DM.cur.mem);window.BLK=memBlock(DM.cur);return bakBuild('backup')});
const FULL=r;const MEMJ=await E(()=>MEMJ),BLK=await E(()=>BLK);
await p.goto(URL);await p.waitForTimeout(500);
r=await E(async(t)=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));const n0=DM.list.length;const chk=bakCheck(t);const x=await bakApply(chk,'all');const c=DM.list.find(x=>x.mem);return {n0,ok:!x.err,same:c&&JSON.stringify(c.mem)}},FULL);
ck(r.n0===0&&r.ok&&r.same===MEMJ,'Backup, clear the browser, restore: the recaps, ledger, pins and edits come back identical',JSON.stringify({n0:r.n0,ok:r.ok,len:(r.same||'').length,want:MEMJ.length}),'backup');
await p.goto(URL+'?keep=1');await p.waitForTimeout(500);
r=await E(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));navAct('navcont');await W(300);const c=DM.cur;const b=memBlock(c);
  const one=JSON.parse(bakBuild('campaign',c.id));return {same:b,exp:!!(one.campaigns[0].mem&&one.campaigns[0].mem.chapters.length)}});
ck(r.same===BLK,'Close and reopen: the DM receives exactly the same story memory',String(r.same.length)+' vs '+BLK.length,'backup');
ck(r.exp,'Exporting one campaign includes its recaps, ledger and pins',JSON.stringify(r.exp),'backup');

/* ===== an old campaign (saved before this update) ===== */
r=await E(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const src=DM.list.find(x=>x.mem);const old=libCopy(src);old.id='oldcamp';delete old.mem;old.log.forEach(e=>delete e.i);
  await bakPutCamp(old);DM.cur=null;dmResume('oldcamp');await W(100);const c=DM.cur,m=c.mem;const P=dmPrompt(c,{type:'player',text:'hi'});
  return {built:m.built,npc:m.led.npc.length,stNpc:c.state.npcs.length,quest:m.led.quest.length,stQ:c.state.quests.length,place:m.led.place.length,ch0:m.chapters.length&&m.chapters[0].title,inP:P.includes('STORY MEMORY')&&P.includes(c.state.npcs[0].name),saved:!!(DM.list.find(x=>x.id==='oldcamp')||{}).mem}});
ck(r.built==='old'&&r.npc===r.stNpc&&r.quest===r.stQ&&r.place>=10&&r.ch0==='Before the story ledger'&&r.inP&&r.saved,'An old campaign opens and gets a ledger built from its own data: '+r.npc+' NPCs, '+r.quest+' quests, '+r.place+' places (from the log), and its summary as chapter 0',JSON.stringify(r),'old');
console.log('errors',JSON.stringify(errs));if(errs.length)bad++;
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
await b.close();console.log(bad?'FAILS '+bad:'ALL OK');process.exit(bad?1:0);
