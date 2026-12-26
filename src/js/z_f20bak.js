/* ===== BACKUP AND RESTORE (V64): one file for every character, campaign and setting; single campaign export and import =====
   Saving and restoring only. It never changes rules, numbers or combat. A file is checked completely before anything is
   written; nothing is deleted unless the player picks Replace and confirms. */
const BAK_FORMAT=1,BAK_APP='Oathbook',BAK_BUILD='V64';
const BAK_LAST='oathbook.bak.last',BAK_SNOOZE='oathbook.bak.snooze',BAK_WEEK=7*24*3600*1000;
const BAK={mode:'',stage:'',text:'',file:null,msg:'',msgOk:false,showText:false,camp:'',busy:false,out:''};
/* settings = every oathbook.* key in this browser except the stored data and the reminder dates */
function bakIsSetKey(k){return /^oathbook\.[a-z0-9.]+$/.test(k)&&k!==LIB_KEY&&k!==DM_KEY&&k.indexOf('oathbook.bak.')!==0}
function bakSettings(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(bakIsSetKey(k))o[k]=String(localStorage.getItem(k))}}catch(e){}return o}
function bakDay(d){const x=d||new Date();return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
function bakWhen(iso){try{return new Date(iso).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})}catch(e){return String(iso||'')}}
function bakN(n,w){return n+' '+w+(n===1?'':'s')}
function bakKB(s){return Math.max(1,Math.round(s.length/1024))+' KB'}
/* the freshest copy of every campaign: the open one is taken from memory, the rest from storage */
function bakCampaigns(only){
  let list=DM.list.map(x=>libCopy(x));
  if(DM.cur){const cur=libCopy(dmFit(DM.cur));list=list.filter(x=>x.id!==cur.id).concat([cur])}
  if(only)list=list.filter(x=>x.id===only);
  return list;
}
function bakBuild(kind,campId){
  const o={app:BAK_APP,kind,format:BAK_FORMAT,build:BAK_BUILD,date:new Date().toISOString()};
  if(kind==='backup'){o.characters=LIB.items.map(x=>libCopy(x));o.campaigns=bakCampaigns();o.settings=bakSettings()}
  else{o.characters=[];o.campaigns=bakCampaigns(campId);o.settings={}}
  return JSON.stringify(o);
}

/* ---------- checking a file: nothing is written here ---------- */
function bakCheck(text){
  const t=String(text||'').replace(/^﻿/,'').trim();
  if(!t)return {err:'The file or text is empty. Nothing was changed.'};
  let o;try{o=JSON.parse(t)}catch(e){return {err:'This file is damaged: it is not complete backup text (it may have been cut off while copying). Nothing was changed.'}}
  if(!o||typeof o!=='object'||Array.isArray(o))return {err:'This is not an Oathbook backup. Nothing was changed.'};
  if(o.app===BAK_APP&&o.schemaVersion!=null&&!o.kind)return {err:'This is a single character file, not a backup. To add it, open the Library and use Import JSON. Nothing was changed.'};
  if(o.app!==BAK_APP||(o.kind!=='backup'&&o.kind!=='campaign'))return {err:'This is not an Oathbook backup. Nothing was changed.'};
  if(!Number.isInteger(o.format)||o.format<1)return {err:'This backup is damaged: its version number is missing. Nothing was changed.'};
  if(o.format>BAK_FORMAT)return {err:'This backup was made by a newer version of Oathbook (backup format '+o.format+'). This app reads format '+BAK_FORMAT+'. Update the app, then try again. Nothing was changed.'};
  const chars=o.characters==null?[]:o.characters,camps=o.campaigns==null?[]:o.campaigns,sets=o.settings==null?{}:o.settings;
  if(!Array.isArray(chars)||!Array.isArray(camps)||typeof sets!=='object'||Array.isArray(sets))return {err:'This backup is damaged: a part of it has the wrong shape. Nothing was changed.'};
  const badC=chars.filter(x=>!x||typeof x!=='object'||typeof x.id!=='string'||!x.id||!x.choices||typeof x.choices!=='object').length;
  const badM=camps.filter(x=>!x||typeof x!=='object'||typeof x.id!=='string'||!x.id||!x.state||typeof x.state!=='object'||!x.character||typeof x.character!=='object'||(x.log!=null&&!Array.isArray(x.log))).length;
  const badS=Object.keys(sets).filter(k=>!bakIsSetKey(k)||typeof sets[k]!=='string'||sets[k].length>200).length;
  if(badC||badM||badS)return {err:'This backup is damaged: '+[badC?bakN(badC,'character')+' could not be read':'',badM?bakN(badM,'campaign')+' could not be read':'',badS?bakN(badS,'setting')+' could not be read':''].filter(Boolean).join(', ')+'. Nothing was changed.'};
  const big=camps.filter(x=>JSON.stringify(x).length>250000).length;
  if(big)return {err:'This backup is damaged: '+bakN(big,'campaign')+' is larger than the app can store. Nothing was changed.'};
  if(o.kind==='campaign'&&camps.length!==1)return {err:'This campaign file is damaged: it should hold exactly one campaign. Nothing was changed.'};
  if(!chars.length&&!camps.length&&!Object.keys(sets).length)return {err:'This backup is empty: it holds no characters, campaigns or settings. Nothing was changed.'};
  return {ok:true,o,kind:o.kind,chars,camps,sets,date:o.date,format:o.format};
}
function bakSummary(r){
  const fights=r.camps.filter(x=>x.combat).length,sets=Object.keys(r.sets).length;
  const what=r.kind==='campaign'?'A campaign file':'A full backup';
  let h='<p>'+what+(r.date?' from <b>'+esc(bakWhen(r.date))+'</b>':'')+' (format '+r.format+').</p><ul class="bakls">';
  if(r.kind==='backup')h+='<li><b class="pxnum">'+r.chars.length+'</b> '+(r.chars.length===1?'character':'characters')+'</li>';
  h+='<li><b class="pxnum">'+r.camps.length+'</b> '+(r.camps.length===1?'campaign':'campaigns')+(fights?' ('+fights+' in a fight)':'')+'</li>';
  if(r.kind==='backup')h+='<li><b class="pxnum">'+sets+'</b> '+(sets===1?'setting':'settings')+'</li>';
  h+='</ul>';
  const names=r.camps.slice(0,4).map(x=>x.charName||(x.character&&x.character.name)||'Unnamed hero');
  if(names.length)h+='<p class="small muted">Campaign'+(names.length>1?'s':'')+': '+esc(names.join(', '))+(r.camps.length>4?' and more':'')+'</p>';
  h+='<p class="small muted">You have now: '+bakN(LIB.items.length,'character')+' and '+bakN(DM.list.length,'campaign')+'.</p>';
  return h;
}

/* ---------- storage writes (the same stores the app already uses) ---------- */
async function bakPutCamp(doc){
  if(DM.mode==='db'){await DM.col.doc(doc.id).set(doc);return}
  DM.list=DM.list.filter(x=>x.id!==doc.id).concat([doc]);
  if(DM.mode==='local'&&!dmLocalWrite())throw {code:'local_failed'};
}
async function bakDelCamp(id){
  if(DM.mode==='db'){await DM.col.doc(id).delete();return}
  DM.list=DM.list.filter(x=>x.id!==id);if(DM.mode==='local'&&!dmLocalWrite())throw {code:'local_failed'};
}
function bakFresh(x){x=libCopy(x);x.id=libNewId();x.updatedAt=new Date().toISOString();return x}
function bakSnapLocal(){return {lib:LIB.items.map(x=>libCopy(x)),dm:DM.list.map(x=>libCopy(x))}}
function bakUndoLocal(s){LIB.items=s.lib;DM.list=s.dm;if(LIB.mode==='local')libLocalWrite();if(DM.mode==='local')dmLocalWrite()}
/* put the restored settings into the running app too */
function bakReloadSettings(){
  const g=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}};
  const t=g('oathbook.theme','auto');NAV.theme=(t==='light'||t==='dark')?t:'auto';
  const x=g('oathbook.text','1');NAV.text=NAV_TEXT.some(o=>o[0]===x)?x:'1';
  NAV.font=g('oathbook.font','pixel')==='plain'?'plain':'pixel';
  NAV.calm=g('oathbook.calm','off')==='on';VIS.anim=g('oathbook.anim','on')!=='off';
  VIS.typing=g('oathbook.typing','on')!=='off';const sp=g('oathbook.typespeed','normal');VIS.tspeed=['slow','normal','fast'].includes(sp)?sp:'normal';
  VIS.focus=g('oathbook.focus','off')==='on';VIS.pin=g('oathbook.railpin','off')==='on';VIS.ideas=g('oathbook.ideas','on')!=='off';
  const tw=g('oathbook.twidth','');VIS.tw=PX_TW.some(o=>o[0]===tw)?tw:'';
  const fs=g('oathbook.foespeed','');VIS.foeSpeed=PX_FS.some(o=>o[0]===fs)?fs:'normal';VIS.cbarCollapsed=g('oathbook.cbar','open')==='closed';
  navLook();
}
async function bakApply(r,how){
  if(LIB.mode==='loading'||DM.mode==='loading')return {err:'Your saved data is still loading. Try again in a moment. Nothing was changed.'};
  try{await DM.chain}catch(e){}
  const local=LIB.mode!=='db'&&DM.mode!=='db',snap=local?bakSnapLocal():null;
  let nc=0,nm=0,ns=0,del=0;
  try{
    if(how==='add'){
      for(const x of r.chars){await libStoreSave(bakFresh(x));nc++}
      for(const x of r.camps){await bakPutCamp(bakFresh(dmFit(libCopy(x))));nm++}
    }else if(how==='replace1'){ /* one campaign file: replace the saved campaign with the same id */
      const x=dmFit(libCopy(r.camps[0]));if(DM.cur&&DM.cur.id===x.id)DM.cur=null;await bakPutCamp(x);nm++;
    }else{ /* replace everything: write the backup first, delete the rest only after every write worked */
      const keepC=new Set(r.chars.map(x=>x.id)),keepM=new Set(r.camps.map(x=>x.id));
      for(const x of r.chars){await libStoreSave(libCopy(x));nc++}
      for(const x of r.camps){await bakPutCamp(dmFit(libCopy(x)));nm++}
      for(const x of LIB.items.slice())if(!keepC.has(x.id)){await libStoreDelete(x.id);del++}
      for(const x of DM.list.slice())if(!keepM.has(x.id)){await bakDelCamp(x.id);del++}
      DM.cur=null;DM.pop=null;LIB.pop=null;
      const old=bakSettings();try{Object.keys(old).forEach(k=>localStorage.removeItem(k));Object.keys(r.sets).forEach(k=>{localStorage.setItem(k,r.sets[k]);ns++})}catch(e){}
      bakReloadSettings();
    }
  }catch(e){
    if(local){bakUndoLocal(snap);return {err:'The restore could not be saved ('+(e&&e.code==='local_failed'?'this browser is out of space':'storage error')+'). Everything was put back as it was.'}}
    return {err:'The restore stopped after '+bakN(nc,'character')+' and '+bakN(nm,'campaign')+' ('+((e&&e.code)||'storage error')+'). Nothing was deleted. Try again.'}
  }
  return {ok:true,nc,nm,ns,del};
}

/* ---------- moving the text: download, clipboard, text box ---------- */
async function bakDownload(text,name){
  try{
    const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
    if(dl){await dl.save({filename:name,data:text});return {ok:'Saved '+name+'.'}}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);return {ok:'Download started: '+name+'.'};
  }catch(e){return {err:e&&e.code==='declined'?'Download cancelled.':'The file could not be saved here. Use Copy instead.'}}
}
async function bakCopy(text){try{await navigator.clipboard.writeText(text);return {ok:'Copied. Paste it somewhere safe, like a note or an email to yourself.'}}catch(e){return {err:'Copy was blocked here. The text is in the box below and is selected: copy it yourself.'}}}
function bakMark(){try{localStorage.setItem(BAK_LAST,new Date().toISOString());localStorage.removeItem(BAK_SNOOZE)}catch(e){}}

/* ---------- the popup ---------- */
HELP.bak={t:'Backup and restore',h:'<p><b>Back up everything</b> makes one file with all your characters, campaigns (story, Story Bible, NPCs, log and any fight in progress) and settings.</p><ul><li><b>Download</b> saves it as a file.</li><li><b>Copy</b> puts the text on the clipboard: paste it into a note or an email to yourself. Use this in the Claude app, where files can be hard to reach.</li></ul><p><b>Restore</b> checks the file first and shows what is inside. <b>Add as new copies</b> keeps everything you have. <b>Replace everything</b> deletes what you have now and puts the backup in its place, after you confirm.</p>'};
function bakTitle(){return {backup:'Back up everything',restore:'Restore from a backup',exp:'Export campaign',imp:'Import a campaign'}[BAK.mode]||'Backup'}
function bakBody(){
  let h='<div class="bakpop">';
  const msg=BAK.msg?'<p class="pxmsg '+(BAK.msgOk?'ok':'warn')+'" role="status">'+esc(BAK.msg)+'</p>':'';
  if(BAK.mode==='backup'||BAK.mode==='exp'){
    if(!BAK.out)BAK.out=bakBuild(BAK.mode==='backup'?'backup':'campaign',BAK.camp);
    const o=JSON.parse(BAK.out);
    if(BAK.mode==='backup')h+='<p>One file with <b class="pxnum">'+o.characters.length+'</b> '+(o.characters.length===1?'character':'characters')+', <b class="pxnum">'+o.campaigns.length+'</b> '+(o.campaigns.length===1?'campaign':'campaigns')+' and <b class="pxnum">'+Object.keys(o.settings).length+'</b> settings. '+helpBtn('bak','Backup and restore')+'</p>';
    else{const c=o.campaigns[0]||{};h+='<p><b>'+esc(c.charName||(c.character&&c.character.name)||'Campaign')+'</b>: story, Story Bible, NPCs, log'+(c.combat?' and the fight in progress':'')+'.</p>'}
    h+='<p class="small muted">'+esc(bakWhen(o.date))+' · '+bakKB(BAK.out)+' · format '+o.format+'</p>'+msg;
    if(BAK.showText)h+='<label class="pclab">Backup text<textarea class="jsonbox baktext" id="bakout" readonly rows="5">'+esc(BAK.out)+'</textarea></label>';
    else h+='<button type="button" class="btn sm bakshow" data-act="popxbakshow">Show the text</button>';
  }else if(BAK.stage==='paste'){
    h+='<p>'+(BAK.mode==='imp'?'Paste the text of an exported campaign, or choose its file.':'Paste the backup text, or choose the backup file.')+' Nothing changes until you confirm. '+helpBtn('bak','Backup and restore')+'</p>'+msg+
      '<label class="pclab">Paste here<textarea class="jsonbox baktext" id="bakin" rows="5" placeholder="{&quot;app&quot;:&quot;Oathbook&quot;, ...}">'+esc(BAK.text)+'</textarea></label>'+
      '<div class="bakrow"><button type="button" class="btn sm" data-act="popxbakpick">Choose file</button><input type="file" id="bakfile" accept=".json,application/json,text/plain" hidden>'+(BAK.text?'<button type="button" class="btn sm" data-act="popxbakclear">Clear</button>':'')+'</div>';
  }else if(BAK.stage==='sum'||BAK.stage==='confirm'){
    const r=BAK.file;h+=bakSummary(r)+msg;
    if(BAK.stage==='confirm'){
      h+=BAK.how==='replace1'?'<p class="pxmsg warn">Replace your saved copy of this campaign with the one in the file? Your current progress in it will be lost. This cannot be undone.</p>':
        '<p class="pxmsg warn">Replace everything? This deletes your current '+bakN(LIB.items.length,'character')+' and '+bakN(DM.list.length,'campaign')+' and puts the backup in their place, settings too. This cannot be undone.</p>';
    }else h+='<p class="small">'+(r.kind==='backup'?'<b>Add as new copies</b> keeps everything you have and adds these next to it (your settings stay as they are). <b>Replace everything</b> swaps all your data and settings for the backup.':
      '<b>Add as a new copy</b> keeps everything you have.'+(DM.list.some(x=>x.id===r.camps[0].id)?' <b>Replace my copy</b> overwrites the saved campaign with the same story.':''))+'</p>';
  }else if(BAK.stage==='done')h+=msg;
  return h+'</div>';
}
function bakFoot(){
  const B=(act,txt,cls,dis)=>'<button type="button" class="btn'+(cls?' '+cls:'')+'" data-act="'+act+'"'+(dis||BAK.busy?' disabled':'')+'>'+txt+'</button>';
  if(BAK.mode==='backup'||BAK.mode==='exp')return B('popxbakdl','Download file','primary')+B('popxbakcopy','Copy to clipboard');
  if(BAK.stage==='paste')return B('popxbakcheck','Check','primary',!BAK.text.trim());
  if(BAK.stage==='sum'){const r=BAK.file;
    if(r.kind==='backup')return B('popxbakadd','Add as new copies','primary')+B('popxbakrep','Replace everything','danger')+B('popxbakback','Back');
    return B('popxbakadd','Add as a new copy','primary')+(DM.list.some(x=>x.id===r.camps[0].id)?B('popxbakrep1','Replace my copy','danger'):'')+B('popxbakback','Back')}
  if(BAK.stage==='confirm')return B('popxbakyes',BAK.how==='replace1'?'Yes, replace it':'Yes, replace everything','danger')+B('popxbakno','Cancel');
  return '<button type="button" class="btn primary" data-popclose>Done</button>';
}
function bakDraw(){
  const el=document.querySelector('#ddpop .bakpp');
  if(!el){const p=popOpen({title:bakTitle(),body:bakBody(),foot:bakFoot(),cls:'pxvpop bakpp'});p.dataset.cb='bakClosed';bakWire();return}
  const b=el.querySelector('#ddbody'),keep=b.scrollTop;el.querySelector('#ddt').textContent=bakTitle();b.innerHTML=bakBody();b.scrollTop=keep;el.querySelector('.ddfoot').innerHTML=bakFoot();bakWire();
}
function bakClosed(){BAK.mode='';BAK.out='';BAK.file=null;BAK.busy=false}
function bakWire(){
  const ta=document.getElementById('bakin');if(ta)ta.oninput=()=>{const had=!!BAK.text.trim();BAK.text=ta.value;if(had!==!!BAK.text.trim()){const f=document.querySelector('#ddpop .ddfoot');if(f)f.innerHTML=bakFoot()}};
  const fi=document.getElementById('bakfile');if(fi)fi.onchange=()=>{const f=fi.files&&fi.files[0];if(!f)return;const rd=new FileReader();
    rd.onload=()=>{BAK.text=String(rd.result||'');bakDoCheck()};rd.onerror=()=>{BAK.msg='That file could not be read. Nothing was changed.';BAK.msgOk=false;bakDraw()};rd.readAsText(f)};
  const out=document.getElementById('bakout');if(out&&BAK.selOut){BAK.selOut=false;try{out.focus();out.select()}catch(e){}}
}
function bakOpen(mode,camp){Object.assign(BAK,{mode,camp:camp||'',stage:mode==='restore'||mode==='imp'?'paste':'',text:'',file:null,msg:'',msgOk:false,showText:false,out:'',busy:false,how:''});DM.pop=null;LIB.pop=null;bakDraw()}
function bakDoCheck(){
  const r=bakCheck(BAK.text);
  if(r.err){BAK.stage='paste';BAK.msg=r.err;BAK.msgOk=false;BAK.file=null}
  else if(BAK.mode==='imp'&&r.kind!=='campaign'){BAK.stage='paste';BAK.msg='This is a full backup, not a campaign file. Use Restore in Settings to restore it. Nothing was changed.';BAK.msgOk=false}
  else{BAK.file=r;BAK.stage='sum';BAK.msg=''}
  bakDraw();
}
async function bakDoApply(how){
  BAK.busy=true;bakDraw();
  const r=await bakApply(BAK.file,how);BAK.busy=false;
  if(r.err){BAK.stage='sum';BAK.msg=r.err;BAK.msgOk=false}
  else{BAK.stage='done';BAK.msgOk=true;
    BAK.msg=how==='add'?'Added '+bakN(r.nc,'character')+' and '+bakN(r.nm,'campaign')+' as new copies. Nothing you had was changed.':
      how==='replace1'?'Replaced your saved copy of this campaign.':'Restored '+bakN(r.nc,'character')+', '+bakN(r.nm,'campaign')+' and '+bakN(r.ns,'setting')+'. '+(r.del?'Removed '+r.del+' item'+(r.del===1?'':'s')+' that were not in the backup.':'')}
  if(NAV.screen==='app')render(false);else render(false);
  bakDraw();
}
(function(){
  const pa=pxsAct;pxsAct=function(a,ds){
    if(a.indexOf('popxbak')!==0)return pa.apply(this,arguments);
    switch(a){
      case 'popxbaknow':bakOpen('backup');return;
      case 'popxbakrestore':bakOpen('restore');return;
      case 'popxbakexp':bakOpen('exp',ds.id);return;
      case 'popxbakimp':bakOpen('imp');return;
      case 'popxbakdismiss':try{localStorage.setItem(BAK_SNOOZE,new Date(Date.now()+BAK_WEEK).toISOString())}catch(e){}render(false);return;
      case 'popxbakshow':BAK.showText=true;BAK.selOut=true;bakDraw();return;
      case 'popxbakdl':bakDownload(BAK.out,BAK.mode==='exp'?'oathbook-campaign-'+bakDay()+'.json':'oathbook-backup-'+bakDay()+'.json').then(x=>{BAK.msg=x.ok||x.err;BAK.msgOk=!!x.ok;if(x.ok&&BAK.mode==='backup')bakMark();bakDraw()});return;
      case 'popxbakcopy':bakCopy(BAK.out).then(x=>{BAK.msg=x.ok||x.err;BAK.msgOk=!!x.ok;if(x.err){BAK.showText=true;BAK.selOut=true}if(BAK.mode==='backup')bakMark();bakDraw()});return;
      case 'popxbakpick':{const f=document.getElementById('bakfile');if(f){f.value='';f.click()}return}
      case 'popxbakclear':BAK.text='';BAK.msg='';bakDraw();return;
      case 'popxbakcheck':{const ta=document.getElementById('bakin');if(ta)BAK.text=ta.value;bakDoCheck();return}
      case 'popxbakback':BAK.stage='paste';BAK.msg='';bakDraw();return;
      case 'popxbakadd':bakDoApply('add');return;
      case 'popxbakrep':BAK.how='all';BAK.stage='confirm';bakDraw();return;
      case 'popxbakrep1':BAK.how='replace1';BAK.stage='confirm';bakDraw();return;
      case 'popxbakno':BAK.stage='sum';bakDraw();return;
      case 'popxbakyes':bakDoApply(BAK.how==='replace1'?'replace1':'all');return;
    }
  };
  /* Settings → Saved data: Back up and Restore rows */
  const bs=navSettingsHTML;navSettingsHTML=function(){let h=bs.apply(this,arguments);
    let last='';try{last=localStorage.getItem(BAK_LAST)||''}catch(e){}
    const rows=pxsRow('Backup','<button type="button" class="btn sm" data-act="popxbaknow">Back up everything</button>',last?'Last backup: '+esc(bakWhen(last)):'No backup yet')+
      pxsRow('Restore','<button type="button" class="btn sm" data-act="popxbakrestore">Restore</button>','From a backup file or text');
    const at=h.indexOf('<p class="pxnote">',h.indexOf("Saved data"));return at<0?h:h.slice(0,at)+rows+h.slice(at)};
  /* campaign menu: Export; campaign list: Import */
  const cp=pxsCampPop;pxsCampPop=function(){const o=cp.apply(this,arguments);const it=DM.list.find(x=>x.id===DM.pop);
    if(it&&!(DM.confirm&&DM.confirm.id===it.id))o.foot=o.foot+'<button type="button" class="btn" data-act="popxbakexp" data-id="'+esc(it.id)+'">Export</button>';return o};
  const dl=dmListHTML;dmListHTML=function(){const h=dl.apply(this,arguments);return h.replace(/(<div class="pxtools">[\s\S]*?)(<\/div>)/,'$1<button type="button" class="btn sm bakimp" data-act="popxbakimp">Import campaign</button>$2')};
  /* gentle weekly reminder on Home */
  const hh=pxHomeHTML;pxHomeHTML=function(){const h=hh.apply(this,arguments);if(!bakDue())return h;
    let last='';try{last=localStorage.getItem(BAK_LAST)||''}catch(e){}
    const days=last?Math.floor((Date.now()-new Date(last).getTime())/86400000):0;
    const row='<div class="bakrem" role="status"><span>'+(last?'Last backup '+days+' days ago.':'No backup yet.')+'</span><button type="button" class="btn sm" data-act="popxbaknow">Back up now</button><button type="button" class="bakx" data-act="popxbakdismiss" aria-label="Remind me next week" title="Remind me next week">'+pxIco('close')+'</button></div>';
    return h.replace('<div class="px-panel pxmenuin" style="display:grid">','<div class="px-panel pxmenuin" style="display:grid">'+row)};
})();
function bakDue(){
  if(!LIB.items.length&&!DM.list.length)return false;
  let last='',snz='';try{last=localStorage.getItem(BAK_LAST)||'';snz=localStorage.getItem(BAK_SNOOZE)||''}catch(e){return false}
  if(snz&&Date.now()<new Date(snz).getTime())return false;
  return !last||Date.now()-new Date(last).getTime()>BAK_WEEK;
}
