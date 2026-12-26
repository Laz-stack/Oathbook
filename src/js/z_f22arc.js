/* ===== CAMPAIGNS WITH AN ENDING (V66): length, a hidden three-act plan, pacing owned by the app, the Epilogue =====
   Campaign length, story arc and ending only. Rules, numbers, dice and combat are untouched.
   - Chapters are the long-story memory chapters. Only main-story chapters count toward the length: a chapter counts when
     the DM reported main progress or a finished beat in it, and not when it reported only a side quest or detour.
     (If the DM reports nothing at all in a chapter, it counts, so a campaign can never stall on missing reports.)
   - The app decides the act from the main-story chapters done. The story may only end in Act 3. */
const ARC_LEN={short:['Short','About 4 to 6 chapters, a few evenings'],medium:['Medium','About 10 to 14 chapters'],long:['Long','About 20 to 30 chapters, a long saga'],endless:['Endless','No planned ending: play as long as you like']};
/* a2 / a3: main-story chapters done before Act 2 / Act 3 begins. The finale chapter is chapter a3+1 = min at the earliest. */
const ARC_R={short:{min:4,max:6,a2:1,a3:3},medium:{min:10,max:14,a2:3,a3:9},long:{min:20,max:30,a2:6,a3:19}};
const ARC_ACT=['','Act 1 (setup): introduce the goal, the world and the stakes; hint at the threat without revealing all of it.',
  'Act 2 (confrontation): raise the stakes with a complication, and land a twist that changes how the heroes see the threat before Act 3.',
  'Act 3 (finale): steer toward the final confrontation, resolve it with real consequences, then give a short resolution.'];
const ARC={busy:false,epiOpen:false};
Object.assign(PXS_OPT_ICO,{short:'scroll',medium:'book',long:'tower',endless:'spark'});
function arcOf(c){return c&&c.arc&&c.arc.v===1?c.arc:null}
function arcOn(c){const a=arcOf(c);return !!(a&&a.len!=='endless'&&ARC_R[a.len])}
function arcR(c){return ARC_R[arcOf(c).len]}
function arcActFor(c){const a=arcOf(c),R=arcR(c);return a.counted>=R.a3?3:a.counted>=R.a2?2:1}
function arcProgressText(c){if(!arcOn(c))return '';const a=arcOf(c),ch=c.mem&&c.mem.cur?c.mem.cur.no:1;return a.epi?'The End':'Act '+a.act+' of 3 · chapter '+ch}
function arcInit(c,len){
  c.arc={v:1,len:ARC_LEN[len]?len:'endless',plan:null,planBy:'',counted:0,side:0,act:1,beats:[],rep:{},early:0,note:'',push:false,epi:null,after:false,created:new Date().toISOString()};
  return c.arc;
}
function arcCut(t,n){return typeof t==='string'?memCut(t.replace(/[<>]/g,''),n):''}
/* ---------- the plan: one short AI call when the campaign starts ---------- */
function arcBibleText(c){
  const st=c.story;if(!st)return '';
  if(st.bible){const B=st.bible,L=[];const sec=(k,lab)=>{const a=B[k];if(Array.isArray(a)&&a.length)L.push(lab+': '+a.map(x=>typeof x==='string'?x:[x.name,x.role,x.t,x.text].filter(Boolean).join(' - ')).join(' | '))};
    sec('premise','Premise');sec('world','World');sec('factions','Factions');sec('npcs','NPCs');sec('locations','Places');sec('beats','Plot beats');sec('endings','Possible endings');return memCut(L.join('\n'),5000)}
  return st.text?memCut(st.text,4000):'';
}
function arcPlanPrompt(c){
  const s=c.settings,R=arcR(c),a=arcOf(c),P=c.party&&typeof pbIds==='function'&&pbOn(c)?pbIds(c).map(id=>{const ch=pbCS(c,id).character;return ch.name+' ('+ch.race+' '+ch.class+')'}).join(', '):(c.character.name+' ('+c.character.race+' '+c.character.class+')');
  const bib=arcBibleText(c);
  return 'STORY ARC PLAN. You plan the story of a '+ARC_LEN[a.len][0].toLowerCase()+' solo Dungeons & Dragons 5E campaign ('+R.min+' to '+R.max+' chapters). The plan is SECRET: only the Dungeon Master will see it.\n'+
    'Tone: '+DM_TONES[s.tone][0]+'. Setting: '+DM_SETTINGS[s.setting][0]+' ('+DM_SETTINGS[s.setting][1]+'). Difficulty: '+DM_DIFF[s.difficulty][0]+'. Heroes: '+P+'.\n'+
    (bib?'\nTHE PLAYER\'S STORY (the plan MUST follow it: use its premise, its villain or threat, its plot beats and one of its endings; do not contradict it):\n'+bib+'\n':'')+
    '\nWrite a three-act plan: Act 1 setup, Act 2 complication and a twist, Act 3 the final confrontation and a resolution. Keep it flexible: it is a direction, not a script, because the player decides what the heroes do.\n'+
    'Return JSON only: {"goal":"the main goal, one sentence","threat":"the main villain or threat, one sentence","beats":["3 to 5 key story beats, one short sentence each, in order"],"twist":"the Act 2 twist, one sentence","finale":"the final confrontation, one sentence"}';
}
function arcAppPlan(c){
  const B=c.story&&c.story.bible,set=DM_SETTINGS[c.settings.setting][0];
  const str=x=>typeof x==='string'?x:[x&&x.name,x&&(x.text||x.t||x.role)].filter(Boolean).join(': ');
  if(B){const beats=(B.beats||[]).map(str).filter(Boolean).slice(0,5);const villain=(B.npcs||[]).concat(B.factions||[]).find(x=>x&&x.dm_only)||(B.factions||[])[0]||(B.npcs||[])[0];
    return {goal:str((B.premise||[])[0])||'Follow the player\'s story to its end.',threat:villain?str(villain):'The danger at the heart of the player\'s story.',beats:beats.length>=3?beats:beats.concat(['Uncover who is behind the trouble.','A trusted ally or place is threatened.','The way to the final confrontation opens.']).slice(0,Math.max(3,beats.length)),twist:'Something believed true about the threat turns out to be false.',finale:str((B.endings||[])[0])||'Face the threat and decide the fate of the story.'}}
  return {goal:'Find and stop the hidden danger growing in the '+set.toLowerCase()+'.',threat:'A hidden enemy whose plan grows each time it is ignored.',beats:['A first sign of the danger draws the heroes in.','The heroes learn who is behind it and what they want.','The enemy strikes back at someone or something the heroes care about.','The way to the enemy\'s stronghold is found.'],twist:'An ally is not what they seemed, or the threat has a reason the heroes did not expect.',finale:'The heroes confront the enemy where its plan comes to a head.'};
}
function arcCleanPlan(o){
  if(!o||typeof o!=='object')return null;
  const beats=Array.isArray(o.beats)?o.beats.map(x=>arcCut(String(x||''),200)).filter(Boolean).slice(0,5):[];
  const p={goal:arcCut(o.goal,240),threat:arcCut(o.threat,240),beats,twist:arcCut(o.twist,240),finale:arcCut(o.finale,240)};
  return p.goal&&p.threat&&p.finale&&beats.length>=3?p:null;
}
async function arcMakePlan(c){
  const a=arcOf(c);let p=null;
  if(DM.fn&&DM.fn.json){try{p=arcCleanPlan(await DM.fn.json(arcPlanPrompt(c),{cache:false,modelTier:'quick'}))}catch(e){p=null}}
  if(p){a.plan=p;a.planBy='ai'}else{a.plan=arcAppPlan(c);a.planBy='app'}
  a.beats=a.plan.beats.map(()=>false);
}
/* ---------- what the DM is told each turn ---------- */
function arcBlock(c){
  const a=arcOf(c);if(!a)return '';
  if(a.len==='endless')return a.after?'STORY ARC: the planned main story has ended and the player chose to keep playing. Continue freely; nothing more is planned.':'';
  if(!ARC_R[a.len]||!a.plan)return '';
  const R=arcR(c),P=a.plan,next=a.beats.findIndex(x=>!x),chN=a.counted+1,total=c.mem?c.mem.cur.no:1,L=[];
  L.push('STORY ARC (SECRET plan for the Dungeon Master only: never reveal, quote or hint that a plan exists):');
  L.push('Campaign length: '+ARC_LEN[a.len][0]+' ('+R.min+' to '+R.max+' chapters). This is main-story chapter '+chN+' (chapter '+total+' overall; side quests do not count).');
  L.push('Goal: '+P.goal+'\nThreat: '+P.threat+'\nBeats (in order): '+P.beats.map((b,i)=>(i+1)+'. '+b+(a.beats[i]?' [done]':'')).join(' ')+'\nTwist (Act 2): '+P.twist+'\nFinal confrontation (Act 3): '+P.finale);
  L.push('NOW: Act '+a.act+' of 3. '+ARC_ACT[a.act]+(next>=0&&a.act<3?' Next beat to steer toward, when it fits: '+(next+1)+'. '+P.beats[next]:'')+'');
  if(a.act<3)L.push('The finale is not allowed yet: it starts in Act 3, which the app opens after '+R.a3+' main-story chapters ('+(R.a3-a.counted)+' to go).');
  else if(chN<R.min)L.push('The final confrontation can start now; it should come within the next chapter or two.');
  else if(chN<=R.max)L.push('The campaign is at its planned length: bring the final confrontation in this chapter or the next, then resolve it.');
  else if(chN<=R.max+2)L.push('The campaign is running long: start the final confrontation in this chapter, through the current scene if you can.');
  else L.push('OVERDUE: the story is well past its planned length. Open the way to the final confrontation in this scene and offer the player a clear path to it.');
  if(a.push)L.push('THE PLAYER ASKED TO HEAD FOR THE FINALE: open the way to it now.');
  if(a.note)L.push(a.note);
  L.push('PLAYER AGENCY: the plan is a direction, not a script. Never force the player. If the player goes elsewhere, follow them and bring the threads back later through consequences, rumours, people or the threat itself.');
  L.push('REPORT in your JSON reply: "arc_progress": "main" if this turn moved the main story forward, "side" for a side quest or detour the player chose, "none" otherwise; "beat_done": the number of a plan beat completed this turn (or 0); "propose_finale": true if you think the finale should start; "campaign_resolved": true ONLY in Act 3, on the turn the final confrontation is resolved'+(a.act===3?' (or when the heroes clearly fail it for good)':'')+'.');
  return L.join('\n');
}
/* ---------- the ending ---------- */
function arcHeroes(c){
  const out=[];const one=(ch,st,id)=>{const fate=!st?'Unknown':st.death&&st.death.dead?'Fell':st.hp===0?(st.death&&st.death.stable?'Unconscious but alive':'Dying'):'Survived';out.push({id,name:ch.name||'Hero',race:ch.race,cls:ch.class,level:ch.level||1,hp:st?st.hp:0,hpMax:st?st.hpMax:0,xp:st?st.xp||0:0,fate})};
  if(c.party&&typeof pbIds==='function'&&pbOn(c))pbIds(c).forEach(id=>{const x=pbCS(c,id);if(x)one(x.character,x.state,id)});else one(c.character,c.state,'');
  return out;
}
function arcEnd(c,kind,why){
  const a=arcOf(c);if(!a||a.epi)return;
  const last=(c.log||[]).filter(e=>e.role==='dm').slice(-1)[0];
  if(c.mem)memClose(c,kind==='good'?'the final confrontation':'the heroes fell',true);
  a.epi={kind,at:new Date().toISOString(),why:why||'',scene:last?memCut(last.text,900):'',heroes:arcHeroes(c),chapters:c.mem?c.mem.chapters.length:0,counted:a.counted,act:a.act,seen:false};
  if(kind==='good'){c.ended=true;dmLog('sys','The story has reached its ending. Open the Epilogue to see how it all turned out.')}
  if(c.mem)memKick(c);
  dmSave();
}
function arcEpiBody(c){
  const a=arcOf(c),E=a.epi,m=c.mem,st=c.state;if(!E)return '';
  let h='<div class="arcepi"><p class="arckind '+(E.kind==='bad'?'warn':'ok')+'">'+(E.kind==='good'?'A victory: the story is complete.':E.kind==='open'?'An open ending: you closed the story here.':'A grim ending: the heroes fell before the end.')+'</p>';
  h+='<p class="small muted">'+esc(ARC_LEN[a.len]?ARC_LEN[a.len][0]:'')+' campaign · '+E.chapters+' chapter'+(E.chapters===1?'':'s')+' · '+esc(dmWhen(E.at))+'</p>';
  if(E.scene)h+='<section class="arcsec"><h3 class="pxh3">The last scene</h3><p class="arcread">'+esc(E.scene)+'</p></section>';
  if(m&&m.chapters.length){h+='<section class="arcsec"><h3 class="pxh3">The story</h3><ol class="arcch">'+m.chapters.map((x,i)=>{const lastOne=i===m.chapters.length-1;
    return '<li><b>'+esc(x.title||('Chapter '+x.no))+'</b> '+(x.pending?'<span class="small muted">(recap being written…)</span>':esc(lastOne&&x.recap?x.recap:(x.line||memCut(x.recap,220))))+'</li>'}).join('')+'</ol></section>'}
  h+='<section class="arcsec"><h3 class="pxh3">The heroes</h3><ul class="archer">'+E.heroes.map(x=>'<li><b>'+esc(x.name)+'</b> <span class="small muted">'+esc([x.race,x.cls].filter(Boolean).join(' '))+' · level <span class="pxnum">'+x.level+'</span></span><span class="arcfate '+(x.fate==='Survived'?'ok':x.fate==='Fell'?'warn':'')+'">'+esc(x.fate)+(x.fate==='Survived'?' (HP '+x.hp+'/'+x.hpMax+')':'')+'</span></li>').join('')+'</ul></section>';
  const ch=(st.choices||[]),L=m?m.led:null,kept=L?L.promise.filter(x=>x.status!=='open'):[],qd=L?L.quest.filter(x=>x.status!=='active'):[];
  if(ch.length||kept.length||qd.length){h+='<section class="arcsec"><h3 class="pxh3">Key choices</h3><ul class="arcli">'+ch.map(x=>'<li>'+esc(x.text)+'</li>').join('')+kept.map(x=>'<li>Promise '+esc(x.status)+': '+esc(x.text)+'</li>').join('')+qd.slice(-6).map(x=>'<li>Quest '+(x.status==='done'?'completed':'failed')+': '+esc(x.title)+'</li>').join('')+'</ul></section>'}
  if(ARC.msg)h+='<p class="pxmsg ok" role="status">'+esc(ARC.msg)+'</p>';
  return h+'</div>';
}
function arcEpiFoot(c){
  const a=arcOf(c),E=a.epi,alive=E.heroes.some(x=>x.fate!=='Fell'),B=(act,t,cls)=>'<button type="button" class="btn'+(cls?' '+cls:'')+'" data-act="'+act+'">'+t+'</button>';
  return (E.kind!=='bad'&&alive?B('popxarccont','Continue as Endless','primary'):'')+(E.kind==='bad'&&c.pbWipe&&c.pbCheck?B('popxarcretry','Retry the last fight','primary'):'')+
    B('popxarcnew','New campaign, same heroes')+B('popxarcretire','Retire heroes to the library')+B('popxarcbak','Back up this campaign');
}
function arcOpenEpi(c){
  const a=arcOf(c);if(!a||!a.epi)return;a.epi.seen=true;ARC.epiOpen=true;
  const el=document.querySelector('#ddpop .arcpp');
  if(el){el.querySelector('#ddbody').innerHTML=arcEpiBody(c);el.querySelector('.ddfoot').innerHTML=arcEpiFoot(c);return}
  const p=popOpen({title:'Epilogue',body:arcEpiBody(c),foot:arcEpiFoot(c),cls:'pxvpop arcpp'});p.dataset.cb='arcClosed';
}
function arcClosed(){ARC.epiOpen=false;ARC.msg=''}
async function arcRetire(c){
  const E=arcOf(c).epi,ids=c.party&&pbOn(c)?pbIds(c):[''];let n=0;const made=[];
  for(const id of ids){
    const x=id?pbCS(c,id):{character:c.character,state:c.state},m=id?pbMem(c,id):null;if(!x)continue;
    const ch=libCopy(x.character),st=x.state,libId=(m&&m.libId)||((!id||id===(c.party&&c.party.captain))?c.charId:''),orig=libId&&LIB.items.find(i=>i.id===libId);
    ch.equipment=(ch.equipment||[]).filter(e=>e.type==='armor'||e.type==='shield'||e.type==='weapon').concat((st.inv||[]).filter(i=>!(ch.equipment||[]).some(e=>pcNormName(e.name)===pcNormName(i.name))).map(i=>({name:i.name,quantity:i.qty||1,type:'gear'})));
    ch.currency={gp:st.gp||0};
    const choices=(m&&m.choices)||(orig&&orig.choices)||null;if(!choices)continue;
    const doc=libDocFrom({character:ch,choices},libNewId(),null,'campaign');
    try{await libStoreSave(doc);n++;made.push(doc.id)}catch(e){}
  }
  E.retired=made;dmSave();return n;
}
function arcNewSame(c){
  const E=arcOf(c).epi,ids=(E.retired&&E.retired.length?E.retired:null);
  const libs=ids?ids.map(id=>LIB.items.find(x=>x.id===id)).filter(Boolean):[];
  let hero=libs[0]||LIB.items.find(x=>x.id===c.charId),rest=libs.slice(1);
  if(!libs.length&&c.party&&pbOn(c))rest=c.party.members.filter(m=>!m.cap&&m.libId).map(m=>LIB.items.find(x=>x.id===m.libId)).filter(Boolean);
  popClose({now:true});navShow('setup');
  if(hero)DM.setup.charId=hero.id;
  const P=pySetup();P.size=Math.min(4,1+rest.length);
  rest.slice(0,3).forEach((it,i)=>{const sl=P.slots[i];sl.src='library';sl.ms.library={id:'s'+(i+1),src:'library',role:'',libId:it.id,character:libCopy(it.character),choices:libCopy(it.choices),how:'library'}});
  DM.setup.length=arcOf(c).len==='endless'?'medium':arcOf(c).len;
  render(true);
}
(function(){
  /* the setup screen: 7 · Length */
  HELP.cs_len={t:'7 · Length',h:'<p>How long the story is planned to be. A chapter usually ends at a long rest, a new place, a finished quest or a finished fight.</p><ul>'+Object.keys(ARC_LEN).map(k=>'<li><b>'+ARC_LEN[k][0]+'</b>: '+ARC_LEN[k][1]+'.</li>').join('')+'</ul><p>Short, Medium and Long campaigns have a secret story plan and a real ending. Side quests you choose do not count toward the length. You always decide what your heroes do.</p>'};
  const bs=dmSetupHTML;dmSetupHTML=function(){let h=bs.apply(this,arguments);const at=h.indexOf('<div class="pxbottom"');if(at<0)return h;
    const cur=ARC_LEN[DM.setup.length]?DM.setup.length:'endless';
    const sec='<section class="panel pxgrp pxarclen">'+pxsHead('7 · Length','cs_len','Length')+'<div class="pxsetgrid2">'+pxsOpts('popxarclen',ARC_LEN,cur)+'</div></section>';
    let p=h.lastIndexOf('<p class="pxmsg',at);if(p<0||p<h.lastIndexOf('</section>',at))p=at;
    return h.slice(0,p)+sec+h.slice(p)};
  /* the first turn: make the plan before the opening scene */
  const bk=dmAsk;dmAsk=async function(input){
    const c=DM.cur;
    if(c&&input&&input.type==='start'&&!c.arc){arcInit(c,DM.setup.length||'endless');
      if(arcOn(c)&&!c.arc.plan&&!DM.busy){DM.busy=true;ARC.busy=true;render(false);try{await arcMakePlan(c)}finally{DM.busy=false;ARC.busy=false}dmSave()}}
    return bk.apply(this,arguments)};
  /* every turn: the arc block goes in front of the story memory */
  const bp=dmPrompt;dmPrompt=function(c,input){let t=bp.apply(this,arguments);try{const b=arcBlock(c);if(b){const i=t.indexOf('\nSTORY MEMORY');const j=i>=0?i:t.indexOf('\nRUNNING SUMMARY:');t=j>=0?t.slice(0,j)+'\n'+b+'\n'+t.slice(j):t+'\n'+b}}catch(e){console.error(e)}return t};
  /* read the DM's arc reports; the app decides */
  const bh=dmHandle;dmHandle=function(c,o,input){
    const a=arcOf(c);if(!arcOn(c)||!o||typeof o!=='object'||a.epi)return bh.apply(this,arguments);
    try{const no=c.mem&&c.mem.cur?c.mem.cur.no:1,r=a.rep[no]=a.rep[no]||{};const ap=String(o.arc_progress||'').toLowerCase();
      if(['main','side','none'].includes(ap)){r.any=true;if(ap==='main')r.main=true;if(ap==='side')r.side=true}
      const bd=Number(o.beat_done);if(Number.isInteger(bd)&&bd>=1&&bd<=a.beats.length&&!a.beats[bd-1]){a.beats[bd-1]=true;r.main=true;r.any=true}
    }catch(e){console.error(e)}
    const wasNote=a.note;a.note='';
    const res=bh.apply(this,arguments);
    try{
      if(o.propose_finale===true&&a.act<3)a.note='The finale you proposed is not allowed yet (Act '+a.act+'). Keep building toward it.';
      if(o.campaign_resolved===true){
        if(a.act===3&&c.mem&&c.mem.turn>(a.act3Turn||0))arcEnd(c,'good');
        else if(a.act===3)a.note='Not yet: the final act has only just begun. Play out the final confrontation in this new chapter, then resolve it.';
        else{a.early++;a.note='REFUSED: you tried to end the story in Act '+a.act+'. The story cannot end before Act 3: the threat is not finished. Show how it survives, escapes or reveals a deeper layer, and keep going.';dmLog('sys','The Dungeon Master tried to end the story early; the app kept it going (only the final act can end it).')}
      }
      if(a.push&&res!==false)a.push=false;
      if(a.epi&&a.epi.kind==='good')setTimeout(()=>{if(DM.cur===c)arcOpenEpi(c)},60);
    }catch(e){console.error(e)}
    return res};
  /* a chapter closes: count it if it was main story */
  const bc=memClose;memClose=function(c,why,force){const r=bc.apply(this,arguments);
    try{const a=arcOf(c);if(r&&arcOn(c)&&!a.epi){const ch=c.mem.chapters[c.mem.chapters.length-1],rep=a.rep[ch.no]||{};
      const counts=rep.main||!rep.any;ch.arc=counts?'main':'side';if(counts)a.counted++;else a.side++;
      const act=arcActFor(c);if(act!==a.act){a.act=act;if(act===3)a.act3Turn=c.mem.turn}
      Object.keys(a.rep).forEach(k=>{if(+k<ch.no-2)delete a.rep[k]})}}catch(e){console.error(e)}
    return r};
  /* the heroes fall: a bad ending, never a dead end */
  const ba=dmAfterState;dmAfterState=function(c){const r=ba.apply(this,arguments);try{if(arcOn(c)&&c.ended&&c.state.death&&c.state.death.dead&&!arcOf(c).epi&&!(c.party&&pbOn(c))){arcEnd(c,'bad','The hero fell.');setTimeout(()=>{if(DM.cur===c)arcOpenEpi(c)},60)}}catch(e){console.error(e)}return r};
  const bg=pbGameOverHTML;pbGameOverHTML=function(c){let h=bg.apply(this,arguments);if(!arcOn(c))return h;
    return h.replace('<button type="button" class="btn" data-act="popxpblog">','<button type="button" class="btn" data-act="popxarcbad">'+pxIco('book')+'<span>See the ending</span></button><button type="button" class="btn" data-act="popxpblog">')};
  /* buttons */
  const pa=pxsAct;pxsAct=function(a,ds){
    if(a==='popxarclen'){if(ARC_LEN[ds.v])DM.setup.length=ds.v;render(false);return}
    if(a.indexOf('popxarc')!==0)return pa.apply(this,arguments);
    const c=DM.cur;if(!c||!arcOf(c))return;const A=arcOf(c);
    switch(a){
      case 'popxarcepi':arcOpenEpi(c);return;
      case 'popxarcbad':arcEnd(c,'bad','Every hero fell.');arcOpenEpi(c);return;
      case 'popxarcretry':A.epi=null;popClose({now:true});pbRetry(c);dmSave();render(true);return;
      case 'popxarccont':A.len='endless';A.after=true;A.epi.continued=new Date().toISOString();c.ended=false;dmLog('sys','The story goes on: this campaign is now Endless.');dmSave();popClose({now:true});render(false);return;
      case 'popxarcretire':arcRetire(c).then(n=>{ARC.msg=n?'Saved '+n+' hero'+(n>1?'es':'')+' to the library at their final level. Your original heroes are unchanged.':'No heroes could be saved.';arcOpenEpi(c)});return;
      case 'popxarcnew':arcNewSame(c);return;
      case 'popxarcbak':popClose({now:true});bakOpen('exp',c.id);return;
      case 'popxarcendnow':arcEnd(c,'open','The player closed the story.');c.ended=true;dmSave();arcOpenEpi(c);render(false);return;
      case 'popxarcpush':A.push=true;dmSave();VIS.qmsg='The Dungeon Master will head for the finale.';render(false);return;
      case 'popxarcplan':{const d=document.getElementById('arcdebug');if(d)d.hidden=!d.hidden;return}
    }
  };
  /* spoiler-free progress: Quests & Notes, and the campaign card */
  const bj=visJournalBody;visJournalBody=function(c){let h=bj.apply(this,arguments);try{const a=arcOf(c);if(!a)return h;
    let x='';if(arcOn(c)||a.epi){x='<div class="arcprog"><span class="arcpt">'+esc(a.epi&&a.len==='endless'?'Endless (the main story has ended)':arcProgressText(c))+'</span>'+
      (a.epi?'<button type="button" class="btn sm" data-act="popxarcepi">Epilogue</button>':'')+
      (arcOn(c)&&!a.epi&&a.act===3&&(a.counted+1>arcR(c).max)&&!a.push?'<button type="button" class="btn sm" data-act="popxarcpush">Head for the finale</button>':'')+
      (arcOn(c)&&!a.epi&&a.act===3&&(a.counted+1>arcR(c).max+3)?'<button type="button" class="btn sm" data-act="popxarcendnow">End the story here</button>':'')+'</div>'}
    return x+h}catch(e){return h}};
  const cc=pxsCampCard;pxsCampCard=function(it){const h=cc.apply(this,arguments);try{const t=arcOn(it)?arcProgressText(it):'';if(!t)return h;
    return h.replace('<span class="pxcs muted">','<span class="pxcs arcpc">'+esc(t)+'</span><span class="pxcs muted">')}catch(e){return h}};
  /* Testing tools: a debug view of the secret plan (only there) */
  const bt=pxSetRows;pxSetRows=function(){let h=bt.apply(this,arguments);const c=DM.cur;const a=arcOf(c);if(!a||!a.plan||h.indexOf('lvtools')<0)return h;
    const P=a.plan,dbg='<div class="arcdbg"><button type="button" class="btn sm" data-act="popxarcplan">Show the story plan (debug, spoilers)</button><div id="arcdebug" hidden><p class="small">'+esc(ARC_LEN[a.len][0])+' · Act '+a.act+' · main chapters '+a.counted+', side '+a.side+' · plan by '+esc(a.planBy)+'</p><ul class="small"><li>Goal: '+esc(P.goal)+'</li><li>Threat: '+esc(P.threat)+'</li>'+P.beats.map((b,i)=>'<li>Beat '+(i+1)+(a.beats[i]?' (done)':'')+': '+esc(b)+'</li>').join('')+'<li>Twist: '+esc(P.twist)+'</li><li>Finale: '+esc(P.finale)+'</li></ul></div></div>';
    const i=h.lastIndexOf('</details>');return i<0?h:h.slice(0,i)+dbg+h.slice(i)};
})();
