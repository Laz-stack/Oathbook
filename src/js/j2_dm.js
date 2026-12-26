/* ===== AI DUNGEON MASTER, part 2: saving, turns, screens ===== */
/* ---------- storage ---------- */
function dmLocalRead(){try{const a=JSON.parse(localStorage.getItem(DM_KEY)||'[]');return Array.isArray(a)?a.filter(x=>x&&x.id&&x.state&&x.character):[]}catch(e){return null}}
function dmLocalWrite(){try{localStorage.setItem(DM_KEY,JSON.stringify(DM.list));return true}catch(e){return false}}
function dmListRefresh(){if(S.view==='play'&&DM.screen!=='play')render(false)}
async function dmInit(){
  try{const cl=window.claude;DM.fn=cl&&cl.use?(await cl.use('sample'))||null:null}catch(e){DM.fn=null}
  DM.ai=DM.fn?'on':'off';
  try{
    const cl=window.claude,user=cl&&cl.use?await cl.use('user'):null,db=cl&&cl.use?await cl.use('db'):null,uid=user?await user.id():null;
    if(db&&uid){
      DM.col=db.doc('data/users/'+uid+'/profile').collection('campaigns');DM.mode='db';
      DM.col.onSnapshot(snap=>{DM.list=snap.docs.map(d=>d.data()).filter(x=>x&&x.state&&x.character);dmListRefresh()},
        ()=>{dmFallback()});
      if(S.view==='play')render(false);return;
    }
  }catch(e){}
  dmFallback();
}
function dmFallback(){const a=dmLocalRead();if(a===null){DM.mode='memory';DM.list=[]}else{DM.mode='local';DM.list=a}if(S.view==='play')render(false)}
function dmFit(doc){ /* keep the stored document well under the 256 KB limit */
  if(doc.log.length>DM_LOG_MAX)doc.log=doc.log.slice(-DM_LOG_MAX);
  while(JSON.stringify(doc).length>200000&&doc.log.length>20)doc.log=doc.log.slice(20);
  return doc;
}
function dmSave(){
  const c=DM.cur;if(!c)return Promise.resolve();
  c.updatedAt=new Date().toISOString();
  const doc=libCopy(dmFit(c));
  DM.chain=DM.chain.then(async()=>{
    try{
      if(DM.mode==='db')await DM.col.doc(doc.id).set(doc);
      else{DM.list=DM.list.filter(x=>x.id!==doc.id).concat([doc]);if(DM.mode==='local'&&!dmLocalWrite())throw {code:'local_failed'}}
      DM.saveNote='Saved';
    }catch(e){DM.saveNote=e&&e.code==='quota_exceeded'?'Not saved: storage is full. Delete an old campaign.':e&&e.code==='local_failed'?'Not saved: this browser refused to store it.':'Not saved: will try again next turn.'}
    const n=document.getElementById('dmsave');if(n)n.textContent=DM.saveNote;
  });
  return DM.chain;
}
async function dmDeleteCampaign(id){
  DM.confirm=null;
  try{
    if(DM.mode==='db')await DM.col.doc(id).delete();
    else{DM.list=DM.list.filter(x=>x.id!==id);if(DM.mode==='local')dmLocalWrite()}
    DM.msg='Campaign deleted.';DM.msgErr=false;
  }catch(e){DM.msg='Could not delete right now. Please try again.';DM.msgErr=true}
  render(false);
}

/* ---------- turns ---------- */
function dmLog(role,text,extra){DM.cur.log.push(Object.assign({role,text,t:Date.now()},extra||{}))}
function dmErrText(code){
  if(code==='rate_limited')return {t:'The Dungeon Master is busy, or you have reached your Claude usage limit. Wait a minute, then tap Try again.',retry:true};
  if(code==='session_expired')return {t:'Your Claude sign-in has expired. Sign in again, then tap Try again.',retry:true};
  if(code==='cancelled')return {t:'Stopped. Tap Try again when you are ready, or type a different action.',retry:true};
  if(code==='refused')return {t:'The Dungeon Master would not continue with that. Try a different action.',retry:false};
  if(['not_granted','sampling_disabled','not_declared','capability_disabled','capability_removed'].includes(code)){DM.ai='off';return {t:'The AI is not available: access to Claude was declined or is turned off for this view. Close and reopen the app and choose Allow when it asks.',retry:false}}
  if(code==='bad_reply')return {t:'The Dungeon Master\'s reply came back incomplete. Tap Try again.',retry:true};
  return {t:'The Dungeon Master could not answer this time (connection or service problem). Tap Try again.',retry:true};
}
async function dmAsk(input){
  const c=DM.cur;if(!c||DM.busy)return;
  if(!DM.fn||DM.ai!=='on'){DM.err=dmErrText('not_granted').t;DM.canRetry=false;render(false);return}
  c.awaiting=input;DM.busy=true;DM.err='';DM.canRetry=false;DM.ctl=new AbortController();dmSave();render(false);
  let o=null,code='';
  try{
    o=await DM.fn.json((input.type==='combat'?dmCombatPrompt:dmPrompt)(c,input),{signal:DM.ctl.signal,cache:false});
    if(!o||typeof o!=='object'||!dmClean(o.narration,1))code='bad_reply';
  }catch(e){code=(e&&e.code)||'upstream_error';if(code==='invalid_json'||code==='empty_completion')code='bad_reply'}
  DM.busy=false;DM.ctl=null;
  if(DM.cur!==c)return; /* left the campaign meanwhile */
  if(code){const m=dmErrText(code);DM.err=m.t;DM.canRetry=m.retry;dmSave();render(false);return}
  DM.inHandle=true;try{if(input.type==='combat')dmCombatHandle(c,o,input);else dmHandle(c,o,input)}finally{DM.inHandle=false}
  c.awaiting=null;
  if(c.nextAsk){const x=c.nextAsk;c.nextAsk=null;c.followUp=null;dmAsk(x);return}
  if(c.followUp){const ev=c.followUp;c.followUp=null;c.suggestions=[];dmAsk({type:'event',text:ev});return}
  dmSave();render(false);
}
function dmUpgrade(c){ /* campaigns saved before the story-tracking update */
  const st=c.state;if(st.day==null)st.day=1;if(!st.time)st.time='Morning';st.npcs=st.npcs||[];st.choices=st.choices||[];st.clocks=st.clocks||[];
  c.pastSug=c.pastSug||[];c.scenes=c.scenes||[];dmFeat(c);if(c.lastHeader==null)c.lastHeader='';return c;
}
function dmSugKey(x){return String(x).toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/\b(the|a|an|to|my|your)\b/g,'').replace(/\s+/g,' ').trim()}
function dmEventCheck(c,why){
  const at=DM_EVENT_AT[c.settings.difficulty]||16,r=dmDie(20);
  if(r<at){dmLog('roll','Random event check ('+why+'): d20 ['+r+'], needs '+at+'+ → nothing happens');return ''}
  const t=dmDie(6),ev=DM_EVENTS[t-1];
  dmLog('roll','Random event check ('+why+'): d20 ['+r+'], needs '+at+'+ → EVENT! Type d6 ['+t+']: '+ev);
  return 'The app rolled for a random event ('+why+'): d20 ['+r+'] (an event happens on '+at+'+) → EVENT. Event type (d6 ['+t+']): '+ev+'. Narrate this event so it fits the setting, the current scene and the growing threats. Do not resolve it for the player; end by asking what they do.';
}
function dmHandle(c,o,input){
  dmUpgrade(c);
  const st=c.state,res=dmApply(c,o.changes);
  const entry={applied:res.applied,rejected:res.rejected};
  let roll=null;
  if(o.roll&&typeof o.roll==='object'){const q=dmNormRoll(o.roll);if(q&&q.err)entry.rejected.push('roll request: '+q.err);else if(q)roll=q}
  const hdr='Day '+st.day+', '+st.time+' - '+(st.loc||'Somewhere unknown');
  if(hdr!==c.lastHeader||o.new_scene===true){entry.header=hdr;c.lastHeader=hdr}
  const sc=String(o.scene_type||'').toLowerCase();if(DM_SCENES.includes(sc)){entry.scene=sc;c.scenes.push(sc);if(c.scenes.length>8)c.scenes.shift()}
  dmLog('dm',dmNarr(o.narration,3000),entry);
  c.summary=dmClean(o.summary,1500)||c.summary;
  const seen=new Set(c.pastSug.map(dmSugKey)),fresh=[];
  (Array.isArray(o.suggestions)?o.suggestions:[]).map(x=>dmClean(x,90)).filter(Boolean).forEach(x=>{const k=dmSugKey(x);if(k&&!seen.has(k)){seen.add(k);fresh.push(x)}});
  c.suggestions=fresh.slice(0,4);c.pastSug=c.pastSug.concat(c.suggestions).slice(-40);
  c.pending=roll;
  dmAfterState(c);
  /* random events: rolled by the app, only after travel or rest, never in reply to an event */
  if(!c.ended&&!(input&&input.type==='event')&&st.hp>0){
    const rested=res.applied.some(t=>/^(Short rest|Long rest)/.test(t)),why=o.long_travel===true?'long travel':rested?'resting':'';
    if(why){const ev=dmEventCheck(c,why);if(ev){if(c.pending)c.queuedEvent=ev;else c.followUp=ev}}
  }
  if(o.combat&&typeof o.combat==='object'&&!c.ended&&!c.combat&&!(input&&input.noCombat)&&c.state.hp>0){c.pending=null;cbBegin(c,o.combat)}
}
/* the app's own follow-ups: dying, stable, dead */
function dmAfterState(c){
  const st=c.state;
  if(st.death.dead){c.ended=true;c.combat=null;c.pending=null;c.suggestions=[];dmLog('sys','Your character has died. This campaign has ended.');return}
  if(st.hp===0&&!st.death.stable&&!c.combat){c.pending={kind:'death',reason:'You are at 0 HP. Roll a death saving throw: 10 or higher is a success. Three successes and you stabilize; three failures and you die.'};c.suggestions=[]}
}
function dmSend(text){
  const c=DM.cur;text=String(text||'').trim();
  if(!c||DM.busy||c.ended||!text)return;
  if(c.pending&&c.pending.kind==='death')return;
  if(c.combat)return;
  c.pending=null;c.state.rest=false;c.suggestions=[];c.postCombat=null;
  dmLog('player',text.slice(0,1500));DM.draft='';
  dmAsk({type:'action',text:text.slice(0,1500)});
}
function dmRollNow(){
  const c=DM.cur,q=c&&c.pending;if(!q||DM.busy||c.ended)return;
  const r=dmDoRoll(c,q);
  dmLog('roll',dmRollText(r)+(q.reason&&q.kind!=='death'?' (for: '+q.reason+')':''),{roll:r});
  c.pending=null;
  if(q.kind!=='death'){const ex=c.queuedEvent||'';c.queuedEvent=null;dmAsk({type:'roll',text:dmRollText(r),extra:ex});return}
  const st=c.state,d=st.death;
  if(r.nat20){st.hp=1;dmRevive(st);dmLog('sys','Natural 20! You regain 1 HP and wake up.');dmAsk({type:'event',text:'The character was dying at 0 HP and rolled a natural 20 on a death saving throw: they regain 1 HP and wake up.'});return}
  if(r.success)d.s++;else d.f+=r.nat1?2:1;
  if(d.f>=3){d.dead=true;dmAfterState(c);dmSave();render(false);return}
  if(d.s>=3){
    d.stable=true;const h=dmDie(4);st.hp=1;dmRevive(st);
    dmLog('sys','Three successes: you are stable. After '+h+' hour'+(h>1?'s':'')+' (1d4 rolled: '+h+') you regain 1 HP and wake up.');
    dmAsk({type:'event',text:'The character stabilized at 0 HP, and after '+h+' hours unconscious they regain 1 HP and wake up. Describe where they wake and what has changed.'});return;
  }
  dmAfterState(c);dmSave();render(false);
}
function dmSpendHD(){
  const c=DM.cur,st=c&&c.state;if(!st||DM.busy||!st.rest||st.hd.used>=st.hd.max||st.hp>=st.hpMax||st.hp===0)return;
  const die=+st.hd.die.replace('d',''),r=dmDie(die),con=c.character.abilityScores.con.modifier,heal=Math.max(0,r+con),was=st.hp;
  st.hd.used++;st.hp=Math.min(st.hpMax,st.hp+heal);
  dmLog('roll','Hit die: '+st.hd.die+' ['+r+'] '+(con<0?'- '+(-con):'+ '+con)+' Constitution = '+heal+' → +'+(st.hp-was)+' HP ('+st.hp+'/'+st.hpMax+')');
  dmSave();render(false);
}
function dmStart(){
  const s=DM.setup,item=LIB.items.find(x=>x.id===s.charId);
  if(!item||!DM.fn||DM.ai!=='on')return;
  const ch=libCopy(item.character);
  if(!ch||!ch.abilityScores||!ch.skills||!ch.savingThrows||!Number.isInteger(ch.hitPointMax)){DM.msg='That saved character is missing sheet data. Open it in the Library and save it again.';DM.msgErr=true;render(false);return}
  const now=new Date().toISOString();
  DM.cur={app:'Oathbook',kind:'campaign',schemaVersion:1,id:libNewId(),title:(ch.name||'Unnamed')+' · '+DM_SETTINGS[s.setting][0],
    charId:item.id,charName:ch.name,charLabel:ch.race+' '+ch.class+' '+ch.level,settings:{tone:s.tone,setting:s.setting,difficulty:s.difficulty},
    createdAt:now,updatedAt:now,character:ch,state:dmNewState(ch),pastSug:[],scenes:[],lastHeader:'',summary:'',log:[],pending:null,suggestions:[],awaiting:null,ended:false};
  DM.screen='play';DM.err='';DM.draft='';DM.saveNote='';
  dmSave();dmAsk({type:'start'});
}
function dmResume(id){
  const it=DM.list.find(x=>x.id===id);if(!it)return;
  DM.cur=dmUpgrade(libCopy(it));DM.screen='play';DM.err='';DM.draft='';DM.saveNote='Saved';DM.confirm=null;
  if(DM.cur.awaiting){DM.err='The last turn did not finish. Tap Try again to ask the Dungeon Master again.';DM.canRetry=true}
  render(true);
}

/* ---------- screens ---------- */
function dmWhen(iso){try{return new Date(iso).toLocaleString([], {dateStyle:'medium',timeStyle:'short'})}catch(e){return ''}}
function dmAiNote(){
  if(DM.ai==='on')return '';
  if(DM.ai==='loading')return '<p class="small muted">Connecting to the AI...</p>';
  return '<p class="small warn" role="status">The AI Dungeon Master is not available in this view (Claude access is off or was declined). You can still look at your campaigns. Close and reopen the app and choose Allow to play.</p>';
}
function dmListHTML(){
  const items=DM.list.slice().sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt))),c=DM.confirm;
  const note={db:'Campaigns save automatically to your Claude account after every turn. Only you can see them.',local:'Campaigns save automatically in this browser only.',memory:'Saving is not possible in this view, so campaigns last only until you close this page.',loading:'Loading your campaigns...'}[DM.mode]||'';
  let h='<section class="panel"><div class="rndtop"><h2>Campaigns</h2><button type="button" class="btn primary" data-act="dmnew">New campaign</button></div><p class="small muted">'+note+'</p>'+dmAiNote();
  if(DM.msg)h+='<p class="small '+(DM.msgErr?'warn':'ok')+'" role="status">'+esc(DM.msg)+'</p>';
  if(!items.length&&DM.mode!=='loading')h+='<div class="empty"><p><b>No campaigns yet.</b></p><p class="muted">Tap New campaign to start an adventure with a character from your library.</p></div>';
  h+='<div class="liblist">'+items.map(it=>{
    const st=it.state,s=it.settings||{};
    let right='<button type="button" class="btn sm primary" data-act="dmresume" data-id="'+esc(it.id)+'">'+(it.ended?'View':'Resume')+'</button><button type="button" class="btn sm" data-act="dmdel" data-id="'+esc(it.id)+'">Delete</button>',extra='';
    if(c&&c.id===it.id){extra='<p class="small warn">Delete this campaign? This cannot be undone. Your character stays in the library.</p>';right='<button type="button" class="btn sm" data-act="dmdelyes" data-id="'+esc(it.id)+'">Yes, delete</button><button type="button" class="btn sm" data-act="dmcancel">Cancel</button>'}
    const ch=it.character||{},nm=it.charName||ch.name||'Unnamed hero';
    return '<div class="librow"><div class="lname"><b>'+esc(nm)+'</b><span class="small">Level '+(ch.level||1)+' '+esc([ch.race,ch.class].filter(Boolean).join(' '))+'</span><span class="small">'+(it.ended?'<span class="warn">Ended</span> · ':'')+'Location: '+esc(st.loc||'Just starting')+(it.ended?'':' · HP '+st.hp+'/'+st.hpMax)+'</span><span class="small muted">Last played '+esc(dmWhen(it.updatedAt))+' · '+esc([DM_SETTINGS[s.setting]&&DM_SETTINGS[s.setting][0],DM_TONES[s.tone]&&DM_TONES[s.tone][0],DM_DIFF[s.difficulty]&&DM_DIFF[s.difficulty][0]].filter(Boolean).join(' · '))+'</span>'+extra+'</div><div class="rb">'+right+'</div></div>';
  }).join('')+'</div></section>';
  return h;
}
function dmChoice(act,map,cur){
  return '<div class="cards">'+Object.keys(map).map(k=>'<button type="button" class="card" data-act="'+act+'" data-v="'+k+'" aria-pressed="'+(cur===k)+'"><b>'+map[k][0]+'</b><span>'+map[k][1]+'</span></button>').join('')+'</div>';
}
function dmSetupHTML(){
  const s=DM.setup,chars=libSorted();
  if(s.charId&&!chars.some(x=>x.id===s.charId))s.charId='';
  let h='<section class="panel"><div class="rndtop"><h2>New campaign</h2><button type="button" class="btn" data-act="dmback">Back to campaigns</button></div>'+dmAiNote();
  h+='<div class="field"><span class="lbl">1. Character</span>';
  if(LIB.mode==='loading')h+='<p class="muted">Loading your library...</p>';
  else if(!chars.length)h+='<div class="empty"><p><b>You have no characters yet.</b></p><p class="muted">Every adventure needs a hero. Create one, press Save to library on the sheet, then come back here.</p><div class="chips"><button type="button" class="btn primary" data-act="navcreate">Create Character</button><button type="button" class="btn" data-act="navlib">Open Library</button></div></div>';
  else h+='<div class="cards">'+chars.map(it=>'<button type="button" class="card" data-act="dmchar" data-id="'+esc(it.id)+'" aria-pressed="'+(s.charId===it.id)+'"><b>'+esc(it.name||'Unnamed')+'</b><span>'+esc(it.race+' · '+it.class+' · Level '+(it.level||1))+'</span></button>').join('')+'</div>';
  h+='</div><div class="field"><span class="lbl">2. Tone</span>'+dmChoice('dmtone',DM_TONES,s.tone)+'</div>';
  h+='<div class="field"><span class="lbl">3. Setting</span>'+dmChoice('dmsetting',DM_SETTINGS,s.setting)+'</div>';
  h+='<div class="field"><span class="lbl">4. Difficulty</span>'+dmChoice('dmdiff',DM_DIFF,s.difficulty)+'</div>';
  if(DM.msg)h+='<p class="small '+(DM.msgErr?'warn':'ok')+'">'+esc(DM.msg)+'</p>';
  const ready=s.charId&&DM.ai==='on';
  h+='<div class="nav"><span class="small muted">'+(s.charId?'':'Pick a character to start.')+'</span><button type="button" class="btn primary" data-act="dmstart"'+(ready?'':' disabled')+'>Start adventure</button></div></section>';
  return h;
}
function dmParas(t){return String(t).split(/\n\s*\n/).map(p=>'<p>'+esc(p.trim()).replace(/\n/g,'<br>')+'</p>').join('')}
function dmFx(h){return h.replace(/\*\*([^*\n]{1,40})\*\*/g,'<b class="sfx">$1</b>').replace(/\*([^*\n]{1,40})\*/g,'<i class="sfx">$1</i>').replace(/\*/g,'')}
function dmNarrHTML(t){
  return String(t).split(/\n+/).map(x=>x.trim()).filter(Boolean).map(line=>{
    const m=line.match(/^([A-Z][A-Za-z'.\- ]{0,38}):\s*(["\u201C].*)$/);
    if(m)return '<p class="say"><b>'+esc(m[1])+':</b> '+dmFx(esc(m[2]))+'</p>';
    return '<p>'+dmFx(esc(line))+'</p>';
  }).join('');
}
function dmEntryHTML(e,i){
  if(e.role==='player')return '<div class="dme pl"><span class="lbl">You</span>'+dmParas(e.text)+'</div>';
  if(e.role==='roll')return visRollEntry(e,i);
  if(e.role==='sys')return '<div class="dme sys">'+esc(e.text)+'</div>';
  if(e.foe)return '<div class="dme foe">'+dmNarrHTML(e.text)+'</div>';
  let h='<div class="dme dm">'+(e.header?'<div class="dmhdr">'+esc(e.header)+'</div>':'')+'<span class="lbl">Dungeon Master</span>'+dmNarrHTML(e.text);
  if((e.applied&&e.applied.length)||(e.rejected&&e.rejected.length)){
    h+='<div class="dmchg">'+(e.applied||[]).map(t=>'<span class="ok">'+esc(t)+'</span>').join('')+(e.rejected||[]).map(t=>'<span class="warn">Not applied: '+esc(t)+'</span>').join('')+'</div>';
  }
  return h+'</div>';
}
function dmRollCard(c){
  const q=c.pending,m=dmRollMath(c,q);
  const why=m.mode==='adv'?'Advantage ('+m.adv.join(', ')+')':m.mode==='dis'?'Disadvantage ('+m.dis.join(', ')+')':(m.adv.length&&m.dis.length?'Advantage and disadvantage cancel out':'Normal roll');
  return '<div class="dmroll" role="group" aria-label="Roll needed"><b>Roll needed: '+esc(dmRollLabel(q))+'</b>'+
    '<span class="small">'+(q.kind==='death'?'Successes '+c.state.death.s+'/3 · Failures '+c.state.death.f+'/3':'DC '+q.dc+' · Your bonus '+sg(m.bonus)+' ('+esc(m.notes.join(', '))+')')+' · '+esc(why)+(m.autoFail?' · <span class="warn">'+esc(m.autoFail)+'</span>':'')+(dmLucky(c.character)?' · Lucky: a 1 is rerolled':'')+'</span>'+
    (q.reason?'<span class="small muted">'+esc(q.reason)+'</span>':'')+
    '<div class="chips"><button type="button" class="btn primary" data-act="dmroll"'+(DM.busy?' disabled':'')+'>Roll d20</button>'+(q.kind==='death'?'':'<button type="button" class="btn" data-act="dmskip"'+(DM.busy?' disabled':'')+'>Do something else instead</button>')+'</div></div>';
}
function dmPlayHTML(){
  const c=DM.cur;
  let h='<div class="shellwrap'+((c.combat&&!c.ended)?' incombat':'')+'">'+visTopBar(c)+((c.combat&&!c.ended)?visCombatBar(c):'');
  h+='<div class="narr"><div class="dmlog" id="dmlog" aria-live="polite">'+c.log.map(dmEntryHTML).join('')+(DM.busy?'<div class="dme sys">The Dungeon Master is thinking...</div>':'')+'</div><button type="button" class="fab" data-act="drawer" aria-label="Open the character menu" aria-haspopup="dialog">'+icoSVG('menu')+'</button></div>';
  h+='<footer class="dmfoot">';
  if(c.combat&&!c.ended)h+=dmCombatHTML(c);else{
  if(DM.busy)h+='<div class="chips"><span class="small" role="status">The Dungeon Master is thinking...</span><button type="button" class="btn sm" data-act="dmstop">Stop</button></div>';
  else if(DM.err)h+='<div class="libconfirm"><p class="small warn" role="alert">'+esc(DM.err)+'</p>'+(DM.canRetry&&c.awaiting?'<div class="chips"><button type="button" class="btn sm primary" data-act="dmretry">Try again</button></div>':'')+'</div>';
  if(c.ended)h+='<p class="warn">This campaign has ended. You can read the story above, or start a new campaign.</p>';
  else if(c.pending)h+=dmRollCard(c);
  if(!c.ended&&!(c.pending&&c.pending.kind==='death')){
    const off=DM.busy||DM.ai!=='on'?' disabled':'';
    if(c.postCombat&&!c.pending)h+=cbAfterHTML(c);
    if(c.suggestions&&c.suggestions.length&&!c.pending)h+='<div class="chips dmsug">'+c.suggestions.map((x,i)=>'<button type="button" class="chip" data-act="dmsug" data-i="'+i+'"'+off+'>'+esc(x)+'</button>').join('')+'</div>';
    h+='<div class="dmin"><label class="lbl sr" for="dmin">What do you do?</label><textarea id="dmin" rows="1" maxlength="1500" placeholder="Describe your action or what you say..."'+off+'>'+esc(DM.draft)+'</textarea><button type="button" class="btn primary" data-act="dmsend"'+off+'>Send</button></div>';
    if(DM.ai!=='on')h+=dmAiNote();
  }
  }
  h+='</footer>'+visDrawerHTML(c)+'</div>';
  return h;
}
function dmHTML(){
  if(DM.screen==='play'&&DM.cur)return dmPlayHTML();
  if(DM.screen==='setup')return dmSetupHTML();
  return dmListHTML();
}
function dmAfterRender(){
  const l=document.getElementById('dmlog');if(l)l.scrollTop=l.scrollHeight;
  visAfter();
}
function dmAct(a,ds){
  switch(a){
    case 'dmnew':DM.screen='setup';DM.msg='';if(!DM.setup.charId&&LIB.items.length)DM.setup.charId=libSorted()[0].id;render(true);return;
    case 'dmback':if(DM.ctl)DM.ctl.abort();DM.screen='list';DM.cur=null;DM.msg='';DM.err='';render(true);return;
    case 'dmchar':DM.setup.charId=ds.id;break;
    case 'dmtone':DM.setup.tone=ds.v;break;
    case 'dmsetting':DM.setup.setting=ds.v;break;
    case 'dmdiff':DM.setup.difficulty=ds.v;break;
    case 'dmstart':dmStart();return;
    case 'dmresume':dmResume(ds.id);return;
    case 'dmdel':DM.confirm={id:ds.id};break;
    case 'dmdelyes':dmDeleteCampaign(ds.id);return;
    case 'dmcancel':DM.confirm=null;break;
    case 'dmsend':{const t=document.getElementById('dmin');dmSend(t?t.value:DM.draft);return}
    case 'dmsug':{const c=DM.cur,x=c&&c.suggestions[+ds.i];if(x)dmSend(x);return}
    case 'dmroll':dmRollNow();return;
    case 'dmskip':if(DM.cur){DM.cur.pending=null;dmLog('sys','You chose not to roll and do something else instead.');dmSave()}break;
    case 'dmretry':if(DM.cur&&DM.cur.awaiting)dmAsk(DM.cur.awaiting);return;
    case 'dmstop':if(DM.ctl)DM.ctl.abort();return;
    case 'dmhd':dmSpendHD();return;
  }
  render(false);
}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='dmin')DM.draft=e.target.value});
document.addEventListener('keydown',e=>{
  if(e.target&&e.target.id==='dmin'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();dmSend(e.target.value)}
});
document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='dmstat')DM.statOpen=e.target.open},true);
dmInit();
