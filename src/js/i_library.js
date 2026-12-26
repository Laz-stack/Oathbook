/* ===== CHARACTER LIBRARY (stage 2) =====
   Saved characters are plain JSON documents. Where they live:
   - db mode (normal):  data/users/<your id>/profile/characters/<character id>   (private to you, survives closing the app)
   - local mode (fallback): this browser's localStorage, key "oathbook.library.v1"
   Every record: {app,kind:"character",schemaVersion:1,id,source,name,race,class,level,savedAt,updatedAt,character:{...sheet...},choices:{...picks...}}  */
const LIB={mode:'loading',items:[],col:null,openId:null,confirm:null,msg:'',err:false,sheetMsg:'',busy:false,lastImported:null,showPaste:false,paste:'',copyBox:null};
const LIB_KEY='oathbook.library.v1';

/* ---------- storage adapter ---------- */
function libSorted(){return LIB.items.slice().sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')))}
function libLocalRead(){
  try{const a=JSON.parse(localStorage.getItem(LIB_KEY)||'[]');return Array.isArray(a)?a.filter(x=>x&&typeof x==='object'&&x.id&&x.choices):[]}
  catch(e){return null}
}
function libLocalWrite(){
  try{localStorage.setItem(LIB_KEY,JSON.stringify(LIB.items));return true}
  catch(e){LIB.mode='memory';return false}
}
function libRefresh(){if(S.view==='library'||S.view==='sheet')render(false)}
async function libStoreSave(doc){
  if(LIB.mode==='db'){await LIB.col.doc(doc.id).set(doc);return}
  LIB.items=LIB.items.filter(x=>x.id!==doc.id).concat([doc]);
  if(LIB.mode==='local'&&!libLocalWrite())throw {code:'local_failed'};
}
async function libStoreDelete(id){
  if(LIB.mode==='db'){await LIB.col.doc(id).delete();return}
  LIB.items=LIB.items.filter(x=>x.id!==id);
  if(LIB.mode==='local')libLocalWrite();
}
function libErrText(e){
  const c=e&&e.code;
  if(c==='quota_exceeded')return 'Your library is full. Delete a character first.';
  if(c==='invalid_argument')return 'This account cannot save characters here (view-only access).';
  if(c==='local_failed')return 'This browser would not store the character, so it only lasts until you close the page. Use Download JSON to keep it.';
  return 'Could not save right now. Please try again.';
}
async function libInit(){
  try{
    const cl=window.claude;
    const user=cl&&cl.use?await cl.use('user'):null,db=cl&&cl.use?await cl.use('db'):null;
    const uid=user?await user.id():null;
    if(db&&uid){
      LIB.col=db.doc('data/users/'+uid+'/profile').collection('characters');
      LIB.mode='db';
      LIB.col.onSnapshot(snap=>{LIB.items=snap.docs.map(d=>d.data()).filter(x=>x&&x.choices);libRefresh()},
        e=>{libFallbackLocal('Could not reach your saved library ('+((e&&e.code)||'error')+'), so this browser is used instead.')});
      return;
    }
  }catch(e){}
  libFallbackLocal('');
}
function libFallbackLocal(note){
  const a=libLocalRead();
  if(a===null){LIB.mode='memory';LIB.items=[]}else{LIB.mode='local';LIB.items=a}
  if(note){LIB.msg=note;LIB.err=true}
  libRefresh();
}

/* ---------- checking a character (used by Open and Import) ---------- */
function libCopy(o){try{return structuredClone(o)}catch(e){return JSON.parse(JSON.stringify(o))}}
function libClean(c){
  c=(c&&typeof c==='object')?c:{};
  const str=v=>typeof v==='string'?v:'';
  const arr=v=>Array.isArray(v)?v.slice(0,60).map(x=>typeof x==='string'?x:''):[];
  const o={race:str(c.race),cls:str(c.cls),bg:str(c.bg),mode:c.mode==='pb'?'pb':'std',std:{},pb:{},
    asiPick:arr(c.asiPick),dragon:str(c.dragon),raceCantrip:str(c.raceCantrip),raceLangs:arr(c.raceLangs),raceTool:arr(c.raceTool),extraSkills:arr(c.extraSkills),
    fstyle:str(c.fstyle),sdragon:str(c.sdragon),clsTools:arr(c.clsTools),clsSkills:arr(c.clsSkills),expertise:arr(c.expertise),
    bgName:str(c.bgName),bgFeature:str(c.bgFeature),bgSkills:arr(c.bgSkills),bgLangs:arr(c.bgLangs),
    eq:{},pk:{},cantrips:arr(c.cantrips),spells:arr(c.spells),prepared:arr(c.prepared),d:{},look:lookClean(c.look)};
  ABIL.forEach(a=>{const s=c.std&&c.std[a],p=c.pb&&c.pb[a];o.std[a]=Number.isInteger(s)?s:null;o.pb[a]=Number.isInteger(p)?p:8});
  if(c.eq&&typeof c.eq==='object')Object.keys(c.eq).forEach(k=>{if(/^\d+$/.test(k)&&Number.isInteger(c.eq[k]))o.eq[k]=c.eq[k]});
  if(c.pk&&typeof c.pk==='object')Object.keys(c.pk).forEach(k=>{if(/^\d+\.\d+$/.test(k)&&typeof c.pk[k]==='string')o.pk[k]=c.pk[k]});
  ['name','player','alignment','traits','ideals','bonds','flaws','appearance','backstory'].forEach(k=>{o.d[k]=str(c.d&&c.d[k]).slice(0,5000)});
  return o;
}
function libMember(c){
  const r=RACES[c.race],k=CLASSES[c.cls],b=BGS[c.bg];
  if(!r)return 'its race is not one of the SRD races';
  if(!k)return 'its class is not one of the SRD classes';
  if(!b)return 'its background is not available';
  const names=SKILLS.map(s=>s[0]),nope=(a,l)=>a.find(v=>v&&!l.includes(v));let x;
  if((x=nope(c.asiPick,ABIL)))return 'unknown ability bonus "'+x+'"';
  if(c.dragon&&!DRAGON[c.dragon])return 'unknown draconic ancestry "'+c.dragon+'"';
  if(c.raceCantrip&&!WIZC.includes(c.raceCantrip))return 'unknown cantrip "'+c.raceCantrip+'"';
  if((x=nope(c.raceLangs.concat(c.bgLangs),LANGS)))return 'unknown language "'+x+'"';
  if((x=nope(c.raceTool,["Smith's tools","Brewer's supplies","Mason's tools"])))return 'unknown tool "'+x+'"';
  if(c.fstyle&&!STYLES[c.fstyle])return 'unknown fighting style "'+c.fstyle+'"';
  if(c.sdragon&&!DRAGON[c.sdragon])return 'unknown dragon ancestor "'+c.sdragon+'"';
  if((x=nope(c.clsTools,k.toolPick?k.toolPick.list:[])))return 'tool "'+x+'" does not fit the class';
  if((x=nope(c.clsSkills,k.skillList)))return 'skill "'+x+'" is not available to a '+k.name;
  if((x=nope(c.extraSkills.concat(c.bgSkills),names)))return 'unknown skill "'+x+'"';
  if((x=nope(c.expertise,names.concat(["Thieves' tools"]))))return 'unknown expertise "'+x+'"';
  const sp=k.spell;
  if(sp){
    if((x=nope(c.cantrips,sp.cants)))return 'cantrip "'+x+'" is not on the '+k.name+' list';
    if((x=nope(c.spells.concat(c.prepared),sp.list)))return 'spell "'+x+'" is not on the '+k.name+' list';
  }else if(c.cantrips.length||c.spells.length||c.prepared.length)return 'it has spells, but a level 1 '+k.name+' has none';
  for(const g of Object.keys(c.eq))if(!k.equip[g]||!k.equip[g].o[c.eq[g]])return 'its equipment choices do not match the class';
  for(const key of Object.keys(c.pk)){
    const [g,t]=key.split('.'),opt=k.equip[g]&&k.equip[g].o[c.eq[g]],tok=opt&&opt.i[t];
    if(!tok||!tok.any||!ANY[tok.any]().includes(c.pk[key]))return 'its equipment picks do not match the class';
  }
  if(c.mode==='std'){
    const v=ABIL.map(a=>c.std[a]).filter(n=>n!=null);
    if(v.some(n=>!STD.includes(n))||new Set(v).size!==v.length)return 'its ability scores are not the standard array';
  }
  if(ABIL.some(a=>c.pb[a]<8||c.pb[a]>15))return 'point-buy scores must be 8 to 15';
  if(c.d.alignment&&!ALIGN.includes(c.d.alignment))return 'unknown alignment';
  return '';
}
/* run fn with the choices loaded into the working state, then put the working state back */
function libWithTemp(clean,fn){
  const snap=libCopy(S);
  try{Object.keys(clean).forEach(k=>{S[k]=libCopy(clean[k])});return fn()}
  finally{Object.keys(snap).forEach(k=>{S[k]=snap[k]})}
}
function libValidate(raw){
  const c=libClean(raw),m=libMember(c);
  if(m)return {error:m};
  let err='',doc=null;
  libWithTemp(c,()=>{
    const before=JSON.stringify(libClean(S));sanitize();
    if(JSON.stringify(libClean(S))!==before){err='some choices break a rule (for example a skill picked twice)';return}
    if(!allValid()){const i=STEPS.findIndex((n,i)=>stepVisible(i)&&stepErr(i));err='the '+STEPS[i]+' step is incomplete: '+stepErr(i)}
    else doc=JSON.parse(buildJSON());
  });
  return err?{error:err}:{clean:c,exp:doc};
}

/* ---------- save / open / delete / new / import ---------- */
function libNewId(){
  let s='';try{s=Array.from(crypto.getRandomValues(new Uint8Array(5))).map(b=>b.toString(36)).join('')}catch(e){s=Math.random().toString(36).slice(2,10)}
  return 'c'+Date.now().toString(36)+s;
}
function libDocFrom(exp,id,prev,source){
  const now=new Date().toISOString(),x=exp;
  return {app:'Oathbook',kind:'character',schemaVersion:1,id,source:source||(prev&&prev.source)||'created',name:x.character.name,race:x.character.race,class:x.character.class,level:x.character.level,
    savedAt:prev?prev.savedAt:now,updatedAt:now,character:x.character,choices:x.choices};
}
function libHasWork(){return !!(S.race||S.cls||S.bg||S.d.name.trim())}
function libDirty(){
  if(!libHasWork())return false;
  const saved=LIB.openId&&LIB.items.find(x=>x.id===LIB.openId);
  if(!saved)return true;
  return JSON.stringify(libClean(S))!==JSON.stringify(libClean(saved.choices));
}
async function libSave(asCopy){
  if(LIB.busy||!allValid())return;
  LIB.busy=true;LIB.sheetMsg='Saving...';LIB.err=false;render(false);
  try{
    const prev=(!asCopy&&LIB.openId)?LIB.items.find(x=>x.id===LIB.openId):null;
    const id=prev?prev.id:libNewId();
    const doc=libDocFrom(JSON.parse(buildJSON()),id,prev,'created');
    await libStoreSave(doc);
    LIB.openId=id;LIB.sheetMsg='Saved "'+doc.name+'" to your library.';LIB.err=false;
  }catch(e){LIB.sheetMsg=libErrText(e);LIB.err=true}
  LIB.busy=false;render(false);
}
function libOpen(id){
  const item=LIB.items.find(x=>x.id===id);LIB.confirm=null;
  if(!item){LIB.msg='That character could not be found.';LIB.err=true;render(false);return}
  const v=libValidate(item.choices);
  if(v.error){LIB.msg='"'+(item.name||'This character')+'" cannot be opened: '+v.error+'.';LIB.err=true;render(false);return}
  Object.keys(v.clean).forEach(k=>{S[k]=libCopy(v.clean[k])});
  RND.locks={};RND.shown=false;RND.msg='';AI.pending={};AI.msg='';
  LIB.openId=id;LIB.msg='';LIB.sheetMsg='Opened "'+item.name+'" from your library.';LIB.err=false;
  S.view='sheet';S.step=0;render(true);
}
async function libDelete(id){
  const item=LIB.items.find(x=>x.id===id);LIB.confirm=null;
  try{
    await libStoreDelete(id);
    if(LIB.openId===id)LIB.openId=null;
    LIB.msg='Deleted "'+(item?item.name:'character')+'".';LIB.err=false;
  }catch(e){LIB.msg='Could not delete right now. Please try again.';LIB.err=true}
  render(false);
}
function libNewDo(){
  const d=libClean({});d.d.name='';
  Object.keys(d).forEach(k=>{S[k]=libCopy(d[k])});
  RND.locks={};RND.shown=false;RND.msg='';AI.pending={};AI.msg='';
  LIB.openId=null;LIB.confirm=null;LIB.msg='';LIB.sheetMsg='';LIB.lastImported=null;
  S.view='create';S.step=0;render(true);
}
function libReadText(file){
  return new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(String(fr.result));fr.onerror=()=>rej(fr.error);fr.readAsText(file)});
}
async function libImportText(text,label){
  const fail=m=>{LIB.msg='Could not import '+label+': '+m;LIB.err=true;LIB.lastImported=null;render(false)};
  text=String(text||'').replace(/^\uFEFF/,'').trim();
  if(!text)return fail('nothing to import. Paste the JSON text first.');
  if(text.length>1048576)return fail('the text is larger than 1 MB, so it is not a character.');
  let data;try{data=JSON.parse(text)}catch(e){return fail('it is not valid JSON. Use text made by the Download JSON or Copy JSON button.')}
  if(!data||typeof data!=='object'||Array.isArray(data)||data.app!=='Oathbook'||!data.character||typeof data.character!=='object'||!data.choices||typeof data.choices!=='object')
    return fail('this is not an Oathbook character file. It needs the "app", "character" and "choices" parts that Download JSON creates.');
  if(data.schemaVersion!==1)return fail('it was made by a different version of Oathbook (schema '+data.schemaVersion+'), which this version cannot read.');
  const v=libValidate(data.choices);
  if(v.error)return fail('the character is not valid: '+v.error+'.');
  try{
    const id=libNewId(),doc=libDocFrom(v.exp,id,null,'imported');
    await libStoreSave(doc);
    LIB.lastImported=id;LIB.paste='';LIB.msg='Imported "'+doc.name+'" ('+doc.race+' '+doc.class+'). It is now in your library.';LIB.err=false;render(false);
  }catch(e){fail(libErrText(e))}
}
async function libImportFile(file){
  if(!file)return;
  const label='"'+file.name+'"';
  if(file.size>1048576){LIB.msg='Could not import '+label+': the file is larger than 1 MB, so it is not a character file.';LIB.err=true;render(false);return}
  let text;try{text=await libReadText(file)}catch(e){LIB.msg='Could not import '+label+': the file could not be read. Try "Import from text" instead.';LIB.err=true;render(false);return}
  return libImportText(text,label);
}
function libPickFile(){
  const f=document.getElementById('impfile');
  LIB.err=false;LIB.msg='Choose a file: a file chooser should open now. If nothing opens, your device is blocking the file chooser. Use "Import from text" below instead.';
  LIB.showPaste=true;render(false);
  const f2=document.getElementById('impfile');
  try{if(!f2)throw 0;f2.click()}catch(e){LIB.err=true;LIB.msg='The file chooser is not available here. Use "Import from text" below instead: paste the JSON and tap Import.';render(false)}
}
function libExportObj(it){return {app:'Oathbook',schemaVersion:1,rules:'D&D 5E SRD 5.1',exportedAt:new Date().toISOString(),character:it.character,choices:it.choices}}
async function libCopyJson(id){
  const it=LIB.items.find(x=>x.id===id);if(!it)return;
  const text=JSON.stringify(libExportObj(it),null,2);
  try{await navigator.clipboard.writeText(text);LIB.copyBox=null;LIB.msg='Copied the JSON for "'+it.name+'". Paste it into "Import from text" any time.';LIB.err=false}
  catch(e){LIB.copyBox={id,text};LIB.msg='Copy was blocked here. The JSON is shown below: select it all and copy it yourself.';LIB.err=true}
  render(false);
  if(LIB.copyBox){const t=document.getElementById('copybox');if(t){t.focus();t.select()}}
}

/* ---------- screens ---------- */
function libSaveHTML(){
  return '<button type="button" class="btn primary" data-act="libsave"'+(LIB.busy?' disabled':'')+'>'+(LIB.openId?'Save<span class="pxhide-s"> changes to library</span>':'Save<span class="pxhide-s"> to library</span>')+'</button>'+
    (LIB.openId?'<button type="button" class="btn" data-act="libsavecopy"'+(LIB.busy?' disabled':'')+'><span class="pxhide-s">Save as </span>New copy</button>':'');
}
function libMsgHTML(){return LIB.sheetMsg?'<p class="small'+(LIB.err?' warn':' ok')+'" role="status">'+esc(LIB.sheetMsg)+'</p>':''}
function libHTML(){
  const items=libSorted(),c=LIB.confirm;
  const note={db:'Saved to your Claude account for this artifact. Only you can see these, and they will still be here next time you open Oathbook.',local:'Saved in this browser only. Use Download JSON on the sheet as a backup.',memory:'Saving is not possible in this view, so characters last only until you close this page. Use Download JSON on the sheet to keep them.',loading:'Loading your library...'}[LIB.mode]||'';
  let h='<section class="panel libpanel"><div class="rndtop"><h2>Character library</h2><div class="chips"><button type="button" class="btn primary" data-act="libimport">Import JSON</button><button type="button" class="btn" data-act="libnew">New character</button></div></div><p class="small muted">'+esc(note)+'</p>';
  if(LIB.msg){h+='<p class="small'+(LIB.err?' warn':' ok')+'" role="status">'+esc(LIB.msg)+(LIB.lastImported&&!LIB.err?' <button type="button" class="btn sm" data-act="libopen" data-id="'+LIB.lastImported+'">Open it</button>':'')+'</p>'}
  if(LIB.showPaste)h+='<div class="libconfirm" style="border-color:var(--line)"><label class="small" for="imptext"><b>Import from text</b>: paste the JSON text of a character</label><textarea id="imptext" class="jsonbox" placeholder="Paste JSON here" spellcheck="false">'+esc(LIB.paste)+'</textarea><div class="chips"><button type="button" class="btn primary sm" data-act="libpasteimport">Import</button><button type="button" class="btn sm" data-act="libpasteclear">Clear</button></div></div>';
  else h+='<p class="small"><button type="button" class="btn sm" data-act="libpaste">Import from text</button> <span class="muted">Paste JSON if the file chooser does not work on your device.</span></p>';
  if(LIB.copyBox)h+='<div class="libconfirm" style="border-color:var(--line)"><label class="small" for="copybox"><b>JSON to copy</b></label><textarea id="copybox" class="jsonbox" readonly>'+esc(LIB.copyBox.text)+'</textarea><div class="chips"><button type="button" class="btn sm" data-act="libcopyclose">Close</button></div></div>';
  if(c&&c.type==='new')h+='<div class="libconfirm"><p class="small">Start a new character? The character you are editing has changes that are not saved, and they will be lost.</p><div class="chips"><button type="button" class="btn sm" data-act="libnewyes">Start new</button><button type="button" class="btn sm" data-act="libcancel">Cancel</button></div></div>';
  if(!items.length&&LIB.mode!=='loading')h+='<div class="empty"><p><b>Your library is empty, for now.</b></p><p class="muted">Heroes you save will live here. Build one in Create, open the Sheet and press Save to library, or import a JSON file you downloaded earlier.</p><div class="chips"><button type="button" class="btn primary" data-act="navcreate">Create Character</button></div></div>';
  h+='<div class="liblist">'+items.map(it=>{
    const when=it.updatedAt?new Date(it.updatedAt).toLocaleDateString():'';
    let right='<button type="button" class="btn sm" data-act="libopen" data-id="'+esc(it.id)+'">Open</button><button type="button" class="btn sm" data-act="libcopy" data-id="'+esc(it.id)+'">Copy JSON</button><button type="button" class="btn sm" data-act="libdel" data-id="'+esc(it.id)+'">Delete</button>',extra='';
    if(c&&c.id===it.id&&c.type==='del'){extra='<p class="small warn">Delete "'+esc(it.name)+'"? This cannot be undone.</p>';right='<button type="button" class="btn sm" data-act="libdelyes" data-id="'+esc(it.id)+'">Yes, delete</button><button type="button" class="btn sm" data-act="libcancel">Cancel</button>'}
    if(c&&c.id===it.id&&c.type==='open'){extra='<p class="small warn">Opening replaces the character you are editing, which has unsaved changes.</p>';right='<button type="button" class="btn sm" data-act="libopenyes" data-id="'+esc(it.id)+'">Open anyway</button><button type="button" class="btn sm" data-act="libcancel">Cancel</button>'}
    const pp=porFromChoices(it.choices);
    return '<div class="librow'+(LIB.openId===it.id?' cur':'')+'"><span class="libpor">'+portraitSVG(pp,'head',porLabel(pp))+'</span><div class="lname"><b>'+esc(it.name||'Unnamed')+'</b><span class="small muted">'+esc([it.race,it.class,'Level '+(it.level||1)].join(' · '))+(when?' · saved '+esc(when):'')+(it.source==='imported'?' · imported':'')+'</span>'+extra+'</div><div class="rb">'+right+'</div></div>';
  }).join('')+'</div><p class="small muted">You can also drop a .json file anywhere on this screen to import it.</p></section>';
  return h;
}
function libAct(a,ds){
  if(a==='libsave')libSave(false);
  else if(a==='libsavecopy')libSave(true);
  else if(a==='libopen'){if(libDirty()&&LIB.openId!==ds.id){LIB.confirm={type:'open',id:ds.id};render(false)}else libOpen(ds.id)}
  else if(a==='libopenyes')libOpen(ds.id);
  else if(a==='libdel'){LIB.confirm={type:'del',id:ds.id};render(false)}
  else if(a==='libdelyes')libDelete(ds.id);
  else if(a==='libcancel'){LIB.confirm=null;render(false)}
  else if(a==='libnew'){if(libDirty()){LIB.confirm={type:'new'};render(false)}else libNewDo()}
  else if(a==='libnewyes')libNewDo();
  else if(a==='libimport')libPickFile();
  else if(a==='libpaste'){LIB.showPaste=true;render(false)}
  else if(a==='libpasteimport'){const t=document.getElementById('imptext');if(t)LIB.paste=t.value;libImportText(LIB.paste,'the pasted text')}
  else if(a==='libpasteclear'){LIB.paste='';render(false)}
  else if(a==='libcopy')libCopyJson(ds.id);
  else if(a==='libcopyclose'){LIB.copyBox=null;render(false)}
}
document.addEventListener('change',e=>{
  const t=e.target;
  if(t&&t.id==='impfile'){const f=t.files&&t.files[0];t.value='';libImportFile(f)}
});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='imptext')LIB.paste=e.target.value});
document.addEventListener('cancel',e=>{if(e.target&&e.target.id==='impfile'){LIB.msg='No file chosen. You can also use "Import from text" below.';LIB.err=false;render(false)}},true);
document.addEventListener('dragover',e=>{if(S.view==='library'&&e.dataTransfer&&Array.from(e.dataTransfer.types||[]).includes('Files'))e.preventDefault()});
document.addEventListener('drop',e=>{
  if(S.view==='library'&&e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0]){e.preventDefault();libImportFile(e.dataTransfer.files[0])}
});
libInit();
