/* ===== LONG-STORY MEMORY (V65): chapter recaps, the story ledger, pinned facts, the "Story so far" screen =====
   How the story is remembered only. Rules, numbers, dice and combat are untouched.
   - The ledger is kept by app code from the game state (NPCs, places, items, quests) and from one new DM change, "promise".
   - At a natural break (long rest, new location, finished quest, finished fight, or 30 turns without one) the chapter is
     closed and ONE short AI call writes its recap, in the background, never during a fight. If the AI is not
     available the app writes a plain recap from the ledger instead.
   - Every DM turn gets a STORY MEMORY block (pinned facts, the whole ledger, recaps) that never grows past MEM_BUDGET. */
const MEM_BUDGET=9000,MEM_STORE_MAX=60000,MEM_FULL=3,MEM_MIN_TURNS=4,MEM_LONG=30;
const MEM_CAP={npc:80,place:60,item:60,promise:40,quest:60},MEM_SHOW={npc:40,place:30,item:30,promise:30,quest:40};
const MEM_KINDS=[['npc','NPCs'],['promise','Promises and debts'],['item','Important items'],['place','Places'],['quest','Quests']];
Object.assign(PX_ICO,{quill:['.......##','......###','.....###.','....###..','...###...','..###....','.##......','##.......','#........']});
const MEM={busy:false,edit:null,draft:{},open:false,addPin:false,lastBlock:''};
function memKey(s){return String(s||'').toLowerCase().replace(/\s+/g,' ').trim().slice(0,120)}
function memCut(t,n){t=String(t||'').replace(/\s+/g,' ').trim();return t.length<=n?t:dmWordCut(t,n)+'…'}
/* ---------- the memory object lives inside the campaign (so saving, backup, export and import carry it) ---------- */
function memEnsure(c){
  if(!c||!c.state)return null;if(c.mem&&c.mem.v===1)return c.mem;
  const st=c.state,log=c.log||[],turns=log.filter(e=>e.role==='dm').length;
  const m={v:1,turn:turns,n:0,chapters:[],cur:{no:1,turn:turns,day:st.day||1,loc:st.loc||'',why:''},led:{npc:[],place:[],item:[],promise:[],quest:[]},pins:[],built:turns?'old':'new'};
  c.mem=m;
  /* an older campaign: rebuild what the app can from its own data */
  if(turns){
    const seenP=new Set();log.forEach((e,i)=>{const h=e.header||'';const mm=/ - (.+)$/.exec(h);if(mm&&!seenP.has(memKey(mm[1]))){seenP.add(memKey(mm[1]));memAdd(c,'place',{name:mm[1].slice(0,80)},0,0)}});
    if(st.loc&&!seenP.has(memKey(st.loc)))memAdd(c,'place',{name:st.loc},0,0);
    (st.npcs||[]).forEach(n=>memAdd(c,'npc',{name:n.name,role:'',att:n.attitude||'',seen:'Day '+(st.day||1)},0,0));
    (st.quests||[]).forEach(q=>memAdd(c,'quest',{title:q.title,status:q.status,note:q.note||''},0,0));
    if(String(c.summary||'').trim())m.chapters.push({no:0,from:1,to:turns,day0:1,day1:st.day||1,loc0:'',loc1:st.loc||'',why:'earlier play',title:'Before the story ledger',recap:memCut(c.summary,900),line:memCut(String(c.summary).split(/(?<=[.!?])\s/)[0],200),app:true,at:new Date().toISOString()});
  }
  return m;
}
function memAdd(c,kind,o,ch,t){
  const L=c.mem.led[kind],k=memKey(kind==='promise'?o.text:kind==='quest'?o.title:o.name);if(!k)return null;
  let e=L.find(x=>x.k===k);
  if(!e){e=Object.assign({k,ch,t,tl:t},o);L.push(e);memCapLed(c,kind)}
  else{Object.keys(o).forEach(x=>{if(o[x]!==''&&o[x]!=null)e[x]=o[x]});e.tl=t}
  return e;
}
function memCapLed(c,kind){
  const L=c.mem.led[kind];
  while(L.length>MEM_CAP[kind]){
    const done=x=>!x.pin&&((kind==='quest'&&x.status!=='active')||(kind==='promise'&&x.status!=='open')||(kind==='item'&&x.how==='lost'));
    let i=L.findIndex(done);if(i<0)i=L.findIndex(x=>!x.pin);if(i<0)break;L.splice(i,1);
  }
}
/* ---------- what changed this turn (app code, from the game state) ---------- */
function memSnap(st){return {loc:st.loc||'',q:(st.quests||[]).map(q=>q.title+'|'+q.status),inv:Object.fromEntries((st.inv||[]).map(i=>[i.name,i.qty])),npc:(st.npcs||[]).map(n=>n.name+'|'+n.attitude)}}
function memDiff(c,a,changes){
  const st=c.state,m=c.mem,ch=m.cur.no,t=m.turn,brk=[];
  if((st.loc||'')!==a.loc&&st.loc){const known=m.led.place.some(x=>x.k===memKey(st.loc));const e=memAdd(c,'place',{name:st.loc},ch,t);e.visits=(e.visits||0)+1;brk.push(known?'returned to '+st.loc:'arrived at '+st.loc)}
  (st.quests||[]).forEach(q=>{const was=a.q.find(x=>x.split('|')[0]===q.title);const e=memAdd(c,'quest',{title:q.title,status:q.status,note:q.note||''},ch,t);
    if(was&&was.split('|')[1]==='active'&&q.status!=='active')brk.push('quest '+(q.status==='done'?'finished':'failed')+': '+q.title);if(!was)e.t=e.t||t});
  const now=Object.fromEntries((st.inv||[]).map(i=>[i.name,i.qty]));
  Object.keys(now).forEach(n=>{const d=now[n]-(a.inv[n]||0);if(d>0)memAdd(c,'item',{name:n,qty:now[n],how:'found'},ch,t)});
  Object.keys(a.inv).forEach(n=>{const d=a.inv[n]-(now[n]||0);if(d>0){const e=memAdd(c,'item',{name:n,qty:now[n]||0,how:now[n]?'found':'lost'},ch,t);if(!now[n])e.lostT=t}});
  /* NPCs: the app's NPC list plus every "npc" change the DM sent (even past the list's limit of 25) */
  (Array.isArray(changes)?changes:[]).forEach(x=>{
    const op=String(x&&x.op||'').toLowerCase();
    if(op==='npc'&&typeof x.name==='string'&&x.name.trim()){const n=x.name.replace(/[<>]/g,'').trim().slice(0,40);const s=st.npcs.find(y=>y.name.toLowerCase()===n.toLowerCase());
      memAdd(c,'npc',{name:n,role:typeof x.role==='string'?memCut(x.role.replace(/[<>]/g,''),60):'',att:(s&&s.attitude)||(typeof x.attitude==='string'?memCut(x.attitude,60):''),seen:'Day '+st.day+(st.loc?' at '+st.loc:'')},ch,t)}
    if(op==='promise'&&typeof x.text==='string'&&x.text.trim()){const s=['open','kept','broken'].includes(String(x.status||'').toLowerCase())?String(x.status).toLowerCase():'open';
      const e=memAdd(c,'promise',{text:memCut(x.text.replace(/[<>]/g,''),140),who:typeof x.who==='string'?memCut(x.who.replace(/[<>]/g,''),40):'',status:s},ch,t);
      if(s!=='open')brk.push('promise '+s)}
  });
  (st.npcs||[]).forEach(n=>{const was=a.npc.find(x=>x.split('|')[0]===n.name);if(!was||was.split('|')[1]!==n.attitude)memAdd(c,'npc',{name:n.name,att:n.attitude||'',seen:'Day '+st.day+(st.loc?' at '+st.loc:'')},ch,t)});
  return brk;
}
/* ---------- chapters ---------- */
function memClose(c,why,force){
  const m=c.mem,cur=m.cur;if(m.turn-cur.turn<(force?1:MEM_MIN_TURNS))return false;
  m.chapters.push({no:cur.no,from:cur.turn+1,to:m.turn,day0:cur.day,day1:c.state.day,loc0:cur.loc,loc1:c.state.loc||'',why,title:'',recap:'',line:'',pending:true,at:new Date().toISOString(),nFrom:cur.n||0,nTo:m.n});
  m.cur={no:cur.no+1,turn:m.turn,day:c.state.day,loc:c.state.loc||'',why:'',n:m.n};
  memTrim(c);return true;
}
function memChFacts(c,ch){
  const L=c.mem.led,inCh=x=>x.ch===ch.no,out=[];
  const np=L.npc.filter(inCh),pl=L.place.filter(inCh),it=L.item.filter(x=>x.ch===ch.no||(x.lostT&&x.lostT>=ch.from&&x.lostT<=ch.to)),pr=L.promise.filter(x=>x.ch===ch.no||(x.tl>=ch.from&&x.tl<=ch.to)),qu=L.quest.filter(x=>x.ch===ch.no||(x.tl>=ch.from&&x.tl<=ch.to&&x.status!=='active'));
  if(pl.length)out.push('Went to '+pl.map(x=>x.name).join(', ')+'.');
  if(np.length)out.push('Met '+np.map(x=>x.name+(x.role?' ('+x.role+')':'')).join(', ')+'.');
  if(pr.length)out.push('Promises: '+pr.map(x=>x.text+(x.who?' ('+x.who+')':'')+(x.status!=='open'?' - '+x.status:'')).join('; ')+'.');
  if(qu.length)out.push('Quests: '+qu.map(x=>x.title+' ('+x.status+')').join('; ')+'.');
  if(it.length)out.push('Items: '+it.map(x=>x.name+' ('+x.how+')').join(', ')+'.');
  return out;
}
function memAppRecap(c,ch){
  const f=memChFacts(c,ch);
  ch.title=ch.loc1?'At '+memCut(ch.loc1,40):'Chapter '+ch.no;
  ch.recap=memCut('Day '+ch.day0+(ch.day1!==ch.day0?' to '+ch.day1:'')+'. '+(f.join(' ')||'The story moved on; nothing new was recorded.')+' The chapter ended: '+ch.why+'.',900);
  ch.line=memCut((f[0]||'')+' '+(f[1]||'')||ch.title,200);ch.app=true;ch.pending=false;
}
function memEvents(c,ch){
  const ev=(c.log||[]).filter(e=>e.i>ch.nFrom&&e.i<=ch.nTo);let t='',all=[];
  ev.forEach(e=>{if(e.role==='dm'||e.role==='player'||e.role==='roll')all.push((e.role==='dm'?'DM: ':e.role==='player'?'PLAYER: ':'ROLL: ')+String(e.text||'').replace(/\s+/g,' ').slice(0,e.role==='dm'?500:200))});
  for(let i=all.length-1;i>=0;i--){if(t.length+all[i].length>6000)break;t=all[i]+'\n'+t}
  return t;
}
function memRecapPrompt(c,ch){
  const prev=c.mem.chapters.filter(x=>x.no<ch.no&&x.line).slice(-1)[0];
  return 'CHAPTER RECAP. You summarise one chapter of a solo Dungeons & Dragons 5E campaign for the story record.\n'+
    'Use ONLY the facts and events below. Never invent names, places, items or promises. If something is unclear, leave it out.\n'+
    'Return JSON only: {"title":"3 to 6 words","recap":"80 to 120 words: what happened, who was met, what was promised, what changed","line":"one sentence, at most 25 words"}\n'+
    (prev?'\nPREVIOUS CHAPTER: '+prev.line+'\n':'')+
    '\nTHIS CHAPTER: turns '+ch.from+' to '+ch.to+', Day '+ch.day0+' to '+ch.day1+(ch.loc1?', ending at '+ch.loc1:'')+'. It ended because: '+ch.why+'.\n'+
    'FACTS THE APP RECORDED:\n'+(memChFacts(c,ch).join('\n')||'(none)')+'\n\nEVENTS (oldest first):\n'+(memEvents(c,ch)||'(not available)');
}
async function memRecapRun(c){
  if(!c||!c.mem||MEM.busy||!memQuiet(c))return;
  const ch=c.mem.chapters.find(x=>x.pending);if(!ch)return;
  if(!DM.fn||DM.ai!=='on'||!DM.fn.json){memAppRecap(c,ch);memTrim(c);if(DM.cur===c)dmSave();return memRecapRun(c)}
  MEM.busy=true;let o=null;
  try{o=await DM.fn.json(memRecapPrompt(c,ch),{cache:false,modelTier:'quick'})}catch(e){o=null}
  MEM.busy=false;
  const rc=o&&typeof o.recap==='string'?dmClean(o.recap,1400):'',w=rc.split(/\s+/).filter(Boolean).length;
  if(rc&&w>=30&&w<=200){ch.recap=memCut(rc,1200);ch.title=memCut(dmClean(o.title||'',60),60)||'Chapter '+ch.no;ch.line=memCut(dmClean(o.line||'',260)||rc.split(/(?<=[.!?])\s/)[0],220);ch.app=false;ch.pending=false}
  else memAppRecap(c,ch);
  memTrim(c);
  if(DM.cur===c){dmSave();if(MEM.open)memDraw()}
  if(c.mem.chapters.some(x=>x.pending))setTimeout(()=>memRecapRun(c),0);
}
/* the recap call waits for a quiet moment: no DM reply, roll, follow-up event or fight in progress */
function memQuiet(c){return c&&!c.combat&&!DM.busy&&!c.followUp&&!c.queuedEvent&&!c.pending&&!c.awaiting&&!c.ended}
function memKick(c){setTimeout(()=>{if(memQuiet(c)&&c.mem&&c.mem.chapters.some(x=>x.pending))memRecapRun(c)},0)}
/* keep the memory inside the campaign's size limit: old full recaps shrink to their one line first */
function memTrim(c){
  const m=c.mem;let n=0;
  while(JSON.stringify(m).length>MEM_STORE_MAX&&n++<500){
    const ch=m.chapters.find(x=>!x.pin&&x.recap&&!x.pending&&m.chapters.indexOf(x)<m.chapters.length-MEM_FULL);
    if(ch){ch.recap='';ch.squeezed=true;continue}
    const k=['item','place','quest','promise','npc'].find(k=>m.led[k].length>10&&m.led[k].some(x=>!x.pin));if(!k)break;
    const L=m.led[k];L.splice(L.findIndex(x=>!x.pin),1);
  }
}
/* ---------- the block the DM gets every turn ---------- */
function memLine(kind,e){
  const at=' ['+(e.ch?'ch'+e.ch+' ':'')+'t'+(e.t||0)+']',mine=e.txt?e.txt:null;
  if(kind==='npc')return (mine||e.name+(e.role?' ('+e.role+')':'')+(e.att?'; '+e.att:'')+(e.seen?'; last seen '+e.seen:''))+at;
  if(kind==='place')return (mine||e.name+(e.visits>1?' (visited '+e.visits+' times)':''))+at;
  if(kind==='item')return (mine||e.name+(e.how==='lost'?' - lost':e.qty>1?' x'+e.qty:''))+at;
  if(kind==='promise')return '['+e.status+'] '+(mine||e.text+(e.who?' - to/with '+e.who:''))+at;
  if(kind==='quest')return '['+e.status+'] '+(mine||e.title+(e.note?' - '+memCut(e.note,80):''))+at;
  return mine||'';
}
function memLedgerText(c){
  const L=c.mem.led,out=[];
  MEM_KINDS.forEach(([k,lab])=>{
    let a=L[k].slice();if(!a.length)return;
    const live=x=>x.pin||(k==='quest'&&x.status==='active')||(k==='promise'&&x.status==='open');
    const keep=a.filter(live),rest=a.filter(x=>!live(x)).sort((x,y)=>(y.tl||0)-(x.tl||0));
    const full=keep.concat(rest.slice(0,Math.max(0,MEM_SHOW[k]-keep.length))),names=rest.slice(Math.max(0,MEM_SHOW[k]-keep.length));
    full.sort((x,y)=>(x.t||0)-(y.t||0));
    out.push(lab+':\n'+full.map(e=>'- '+(e.pin?'(pinned) ':'')+memLine(k,e)).join('\n')+(names.length?'\n- earlier, name only: '+names.map(e=>e.name||e.title||memCut(e.text,40)).join(', '):''));
  });
  return out.join('\n')||'(nothing recorded yet)';
}
function memBlock(c){
  const m=memEnsure(c);if(!m)return '';
  const head='STORY MEMORY (kept by the app from the game; these are FACTS):\n- Treat everything in this block, the Story Bible and the game state as true. Never contradict it.\n- If you need a past detail that is not recorded here or in the recent events, do not invent it: ask the player, or keep it vague.\n- Record new facts with changes: "npc" (you may add "role"), "location", "quest_add" / "quest_update", "add_item" / "remove_item", and {"op":"promise","text":"what was promised or owed","who":"name","status":"open|kept|broken"} for promises and debts.';
  const pinsU=m.pins.map(p=>'- '+p.text),pinsC=m.chapters.filter(x=>x.pin).map(x=>'- Chapter '+x.no+': '+(x.line||x.title));
  const pins=pinsU.concat(pinsC);
  const fixed=head+(pins.length?'\n\nPINNED FACTS (the player marked these; always true):\n'+pins.join('\n'):'')+'\n\nSTORY LEDGER (ch = chapter, t = turn when added):\n'+memLedgerText(c);
  const chs=m.chapters.filter(x=>!x.pending||x.recap);let full=Math.min(MEM_FULL,chs.length);let drop=0;
  const build=()=>{const shown=chs.slice(drop),out=[];
    shown.forEach((x,i)=>{const isFull=i>=shown.length-full&&x.recap;out.push('Chapter '+x.no+' (turns '+x.from+'-'+x.to+', Day '+x.day0+(x.day1!==x.day0?'-'+x.day1:'')+')'+(x.title?' "'+x.title+'"':'')+': '+(isFull?x.recap:(x.line||memCut(x.recap,200)||x.title)))});
    return '\n\nCHAPTER RECAPS (oldest first'+(drop?'; '+drop+' older chapter'+(drop>1?'s':'')+' left out to save space':'')+'):\n'+(out.join('\n')||'(the first chapter is still going)')};
  const cur='\n\nCURRENT CHAPTER: '+m.cur.no+', since turn '+(m.cur.turn+1)+' (Day '+m.cur.day+(m.cur.loc?', '+m.cur.loc:'')+'). Pending recaps: '+m.chapters.filter(x=>x.pending).length+'.';
  let t=fixed+build()+cur;
  while(t.length>MEM_BUDGET){
    const idx=chs.slice(drop).findIndex((x,i,a)=>i<a.length-full&&!x.pin);
    if(idx===0){drop++}else if(idx>0){chs.splice(drop+idx,1);drop++}
    else if(full>1)full--;else break;
    t=fixed+build()+cur;
  }
  if(t.length>MEM_BUDGET)t=t.slice(0,MEM_BUDGET-1)+'…';
  MEM.lastBlock=t;return t;
}
(function(){
  /* every DM turn: the memory block goes in just before the running summary */
  const bp=dmPrompt;dmPrompt=function(c,input){let t=bp.apply(this,arguments);try{const b=memBlock(c);if(b){const i=t.indexOf('\nRUNNING SUMMARY:');t=i>=0?t.slice(0,i)+'\n'+b+'\n'+t.slice(i):t+'\n'+b}}catch(e){console.error(e)}return t};
  /* number every log entry, so a chapter knows its events even after old entries are trimmed */
  const bl=dmLog;dmLog=function(){const r=bl.apply(this,arguments);try{const c=DM.cur;if(c&&c.mem&&c.log.length){c.mem.n++;c.log[c.log.length-1].i=c.mem.n}}catch(e){}return r};
  /* the ledger follows every DM change; "promise" is new and only feeds the ledger */
  const ba=dmApply;dmApply=function(c,changes){
    const m=memEnsure(c);if(!m)return ba.apply(this,arguments);
    const rest=Array.isArray(changes)?changes.filter(x=>String(x&&x.op||'').toLowerCase()!=='promise'):changes;
    const a=memSnap(c.state);const r=ba.call(this,c,rest);
    try{const brk=memDiff(c,a,changes);(MEM.brk=MEM.brk||[]).push(...brk);
      (Array.isArray(changes)?changes:[]).filter(x=>String(x&&x.op||'').toLowerCase()==='promise'&&typeof x.text==='string'&&x.text.trim()).forEach(x=>r.applied.push('Promise noted: '+memCut(x.text,60)+(x.status&&x.status!=='open'?' ('+x.status+')':'')));
      if(r.applied.some(t=>/^Long rest/.test(t)))MEM.brk.push('long rest');}catch(e){console.error(e)}
    return r};
  const bh=dmHandle;dmHandle=function(c,o,input){
    const m=memEnsure(c);if(!m)return bh.apply(this,arguments);
    m.turn++;MEM.brk=[];const r=bh.apply(this,arguments);
    try{const brk=MEM.brk.slice();MEM.brk=[];
      if(!c.combat){const why=brk[0]||(m.turn-m.cur.turn>=MEM_LONG?'a long stretch of story':'');if(why&&memClose(c,why))memKick(c);else if(m.chapters.some(x=>x.pending))memKick(c)}
      else if(brk.length)m.cur.why=brk[0];
    }catch(e){console.error(e)}
    return r};
  /* a finished fight is a natural break too (the recap call waits until the fight is over) */
  const bf=cbFinish;cbFinish=function(c){const r=bf.apply(this,arguments);try{if(c&&c.mem&&!c.combat){if(memClose(c,c.mem.cur.why||'a fight ended'))memKick(c)}}catch(e){console.error(e)}return r};
  const bk=dmAsk;dmAsk=async function(){const r=await bk.apply(this,arguments);try{const c=DM.cur;if(c&&c.mem&&c.mem.chapters.some(x=>x.pending))memKick(c)}catch(e){}return r};
  const br=dmResume;dmResume=function(id){br.apply(this,arguments);try{const c=DM.cur;if(c&&c.id===id){const was=!!c.mem;memEnsure(c);if(!was)dmSave();if(c.mem.chapters.some(x=>x.pending))memKick(c)}}catch(e){console.error(e)}};
})();

/* ---------- the "Story so far" screen ---------- */
HELP.memsf={t:'Story so far',h:'<p>The app keeps a record of your campaign so the Dungeon Master does not forget.</p><ul><li><b>Chapters</b>: at a long rest, a new place, a finished quest or fight, the chapter closes and a short recap is written.</li><li><b>Story ledger</b>: people met, promises, items, places and quests, kept by the app from the game.</li><li><b>Pin</b> a line so it is always sent to the Dungeon Master. <b>Edit</b> a line to correct it; your text is used from then on.</li></ul><p>All of it is sent to the Dungeon Master as facts every turn, within a fixed size.</p>'};
function memIcoBtn(act,k,ico,label,on){return '<button type="button" class="memib'+(on?' on':'')+'" data-act="'+act+'" data-k="'+esc(k)+'" aria-label="'+esc(label)+'"'+(on!=null?' aria-pressed="'+!!on+'"':'')+' title="'+esc(label)+'">'+pxIco(ico)+'</button>'}
function memEntryKey(kind,e){return kind+':'+e.k}
function memFind(c,key){
  const m=c.mem,[kind,...r]=key.split(':'),k=r.join(':');
  if(kind==='ch'){const x=m.chapters.find(x=>String(x.no)===k);return x?{kind,e:x}:null}
  if(kind==='pin'){const x=m.pins.find(x=>x.id===k);return x?{kind,e:x}:null}
  const x=(m.led[kind]||[]).find(x=>x.k===k);return x?{kind,e:x}:null;
}
function memEditBox(key,fields){
  return '<div class="memedit">'+fields.map(f=>'<label class="pclab">'+f[1]+'<textarea data-memf="'+f[0]+'" rows="'+(f[3]||2)+'">'+esc(f[2]||'')+'</textarea></label>').join('')+
    '<div class="memrow2"><button type="button" class="btn sm primary" data-act="popxmemsave" data-k="'+esc(key)+'">Save</button><button type="button" class="btn sm" data-act="popxmemcancel">Cancel</button>'+
    (/^(npc|place|item|promise|quest):/.test(key)?'<button type="button" class="btn sm" data-act="popxmemreset" data-k="'+esc(key)+'">Use the app\'s text</button>':'')+'</div></div>';
}
function memBody(c){
  const m=memEnsure(c);if(!m)return '<p>No campaign open.</p>';
  let h='<div class="memsf"><p class="pxnote">Chapters, people, promises, items, places and quests the Dungeon Master always remembers. '+helpBtn('memsf','Story so far')+'</p>';
  /* pinned facts */
  h+='<section class="memsec"><h3 class="pxh3">Pinned facts</h3>';
  const pins=m.pins.map(p=>MEM.edit==='pin:'+p.id?memEditBox('pin:'+p.id,[['text','Fact',p.text]]):'<div class="memli"><span class="memtx">'+esc(p.text)+'</span>'+memIcoBtn('popxmemedit','pin:'+p.id,'quill','Edit this fact')+memIcoBtn('popxmemdel','pin:'+p.id,'close','Remove this fact')+'</div>');
  const pc=m.chapters.filter(x=>x.pin).map(x=>'<div class="memli"><span class="memtx"><span class="memtag">Chapter '+x.no+'</span> '+esc(x.line||x.title)+'</span>'+memIcoBtn('popxmempin','ch:'+x.no,'pin','Unpin',true)+'</div>');
  const pl=[];MEM_KINDS.forEach(([k])=>m.led[k].filter(e=>e.pin).forEach(e=>pl.push('<div class="memli"><span class="memtx">'+esc(memLine(k,e).replace(/ \[.*\]$/,''))+'</span>'+memIcoBtn('popxmempin',memEntryKey(k,e),'pin','Unpin',true)+'</div>')));
  h+=(pins.concat(pc,pl).join('')||'<p class="small muted">Nothing pinned yet. Pin a chapter or a ledger line below, or add your own fact.</p>');
  h+=MEM.edit==='new'?memEditBox('new',[['text','New fact (always true in this story)','']]):'<button type="button" class="btn sm" data-act="popxmemadd">Add a fact</button>';
  h+='</section>';
  /* chapters */
  h+='<section class="memsec"><h3 class="pxh3">Chapters</h3>';
  if(!m.chapters.length)h+='<p class="small muted">Chapter 1 is still going. A recap is written at the next long rest, new place, finished quest or finished fight.</p>';
  m.chapters.forEach(x=>{const key='ch:'+x.no;
    h+='<article class="memch'+(x.pin?' pinned':'')+'"><div class="memchh"><span class="memchm"><b>'+esc(x.title||('Chapter '+x.no))+'</b><span class="small muted">Chapter '+x.no+' · turns '+x.from+'–'+x.to+' · Day '+x.day0+(x.day1!==x.day0?'–'+x.day1:'')+(x.app?' · written by the app':'')+(x.edited?' · edited by you':'')+'</span></span>'+
      (x.pending?'':memIcoBtn('popxmempin',key,'pin',x.pin?'Unpin this chapter':'Pin this chapter',!!x.pin)+memIcoBtn('popxmemedit',key,'quill','Edit this recap'))+'</div>';
    if(MEM.edit===key)h+=memEditBox(key,[['recap','Recap',x.recap,5],['line','One-line summary',x.line,2]]);
    else h+=x.pending?'<p class="small muted">Recap being written…</p>':'<p class="memrc">'+esc(x.recap||x.line||'')+'</p>'+(x.squeezed?'<p class="small muted">Shortened to its one line to save space.</p>':'');
    h+='</article>'});
  h+='<p class="small muted">Now: chapter '+m.cur.no+', since turn '+(m.cur.turn+1)+'.</p></section>';
  /* ledger */
  h+='<section class="memsec"><h3 class="pxh3">Story ledger</h3>';
  MEM_KINDS.forEach(([k,lab])=>{const L=m.led[k];
    h+='<details class="memled"'+(L.length&&L.length<=12?' open':'')+'><summary>'+lab+' <span class="small muted">('+L.length+')</span></summary>';
    h+=L.length?L.slice().reverse().map(e=>{const key=memEntryKey(k,e);
      if(MEM.edit===key)return memEditBox(key,[['txt','Your text',e.txt||memLine(k,e).replace(/ \[.*\]$/,'').replace(/^\[[a-z]+\] /,'')]]);
      return '<div class="memli'+(e.pin?' pinned':'')+'"><span class="memtx">'+esc(memLine(k,e).replace(/ \[(ch\d+ )?t\d+\]$/,''))+'<span class="memat">'+(e.ch?'ch '+e.ch+' · ':'')+'turn '+(e.t||0)+(e.txt?' · edited':'')+'</span></span>'+memIcoBtn('popxmempin',key,'pin',e.pin?'Unpin':'Pin',!!e.pin)+memIcoBtn('popxmemedit',key,'quill','Edit')+'</div>'}).join(''):'<p class="small muted">Nothing yet.</p>';
    h+='</details>'});
  h+='</section></div>';
  return h;
}
function memDraw(){
  const c=DM.cur;if(!c)return;MEM.open=true;
  const el=document.querySelector('#ddpop .mempp');
  if(!el){const p=popOpen({title:'Story so far',body:memBody(c),foot:'<button type="button" class="btn primary" data-popclose>Close</button>',cls:'pxvpop mempp'});p.dataset.cb='memClosed';return}
  const b=el.querySelector('#ddbody'),keep=b.scrollTop,openD=[...b.querySelectorAll('details.memled')].map(d=>d.open);
  b.innerHTML=memBody(c);b.scrollTop=keep;[...b.querySelectorAll('details.memled')].forEach((d,i)=>{if(openD[i]!=null)d.open=openD[i]});
  const ta=b.querySelector('.memedit textarea');if(ta&&MEM.focus){MEM.focus=false;try{ta.focus()}catch(e){}}
}
function memClosed(){MEM.open=false;MEM.edit=null}
(function(){
  const pa=pxsAct;pxsAct=function(a,ds){
    if(a.indexOf('popxmem')!==0)return pa.apply(this,arguments);
    const c=DM.cur;if(!c)return;memEnsure(c);const m=c.mem;
    switch(a){
      case 'popxmem':MEM.edit=null;memDraw();return;
      case 'popxmemadd':MEM.edit='new';MEM.focus=true;memDraw();return;
      case 'popxmemedit':MEM.edit=ds.k;MEM.focus=true;memDraw();return;
      case 'popxmemcancel':MEM.edit=null;memDraw();return;
      case 'popxmempin':{const f=memFind(c,ds.k);if(f){f.e.pin=!f.e.pin}dmSave();memDraw();return}
      case 'popxmemdel':{const id=ds.k.slice(4);m.pins=m.pins.filter(x=>x.id!==id);dmSave();memDraw();return}
      case 'popxmemreset':{const f=memFind(c,ds.k);if(f)delete f.e.txt;MEM.edit=null;dmSave();memDraw();return}
      case 'popxmemsave':{
        const box=document.querySelector('#ddpop .memedit'),v=k=>{const t=box&&box.querySelector('[data-memf="'+k+'"]');return t?t.value.replace(/[<>]/g,'').replace(/\s+/g,' ').trim():''};
        if(ds.k==='new'){const t=memCut(v('text'),200);if(t&&m.pins.length<12)m.pins.push({id:libNewId(),text:t,at:new Date().toISOString()})}
        else{const f=memFind(c,ds.k);if(f){
          if(f.kind==='ch'){const r=memCut(v('recap'),1200),l=memCut(v('line'),220);if(r){f.e.recap=r;f.e.squeezed=false}if(l)f.e.line=l;f.e.edited=true}
          else if(f.kind==='pin'){const t=memCut(v('text'),200);if(t)f.e.text=t}
          else{const t=memCut(v('txt'),200);if(t)f.e.txt=t}}}
        MEM.edit=null;memTrim(c);dmSave();memDraw();return}
    }
  };
  /* the button: top of the Quests & Notes tab */
  const bj=visJournalBody;visJournalBody=function(c){let h=bj.apply(this,arguments);try{const m=memEnsure(c);const n=m?m.chapters.length:0;
    h=h.replace('<details class="small"><summary>Story so far</summary>','<details class="small memlatest"><summary>Latest summary</summary>');return '<div class="memopen"><button type="button" class="btn sm" data-act="popxmem">'+pxIco('book')+'<span>Story so far</span></button><span class="small muted">'+(n?n+' chapter'+(n>1?'s':'')+' · ':'')+'chapter '+(m?m.cur.no:1)+' now</span></div>'+h}catch(e){return h}};
})();
