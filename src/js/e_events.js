/* ===== EVENTS ===== */
function setStatus(t){const s=$('#status');if(s)s.textContent=t}
function fileSlug(){return (S.d.name.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,''))||'character'}
async function doDownload(){
  const json=buildJSON(),name=fileSlug()+'.json';
  try{
    const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
    if(!dl){setStatus('Saving a file is not available in this view. Use Copy JSON instead.');return}
    await dl.save({filename:name,data:json});
    setStatus('Saved '+name+'.');
  }catch(e){
    setStatus(e&&e.code==='declined'?'Download cancelled.':'The file could not be saved. Use Copy JSON instead.');
  }
}
async function doCopy(){
  const json=buildJSON(),jb=$('#jsonbox');
  try{await navigator.clipboard.writeText(json);setStatus('JSON copied to the clipboard.')}
  catch(e){popJson(true);setStatus('Copy was blocked here. The JSON opened in a box and is selected: copy it yourself.')}
}
function resetRace(){S.asiPick=[];S.dragon='';S.raceCantrip='';S.raceLangs=[];S.raceTool=[];S.extraSkills=[]}
function resetClass(){S.clsSkills=[];S.clsTools=[];S.fstyle='';S.sdragon='';S.eq={};S.pk={};S.cantrips=[];S.spells=[];S.prepared=[];S.expertise=[]}
function nextStep(d){let i=S.step+d;while(i>0&&i<STEPS.length-1&&!stepVisible(i))i+=d;S.step=Math.max(0,Math.min(STEPS.length-1,i))}

function act(a,ds,el){
  const v=ds.v,val=(el&&el.dataset&&el.dataset.val!==undefined)?el.dataset.val:(el&&el.value),k=K();
  let nav=false;
  if(a.indexOf('nav')===0){navAct(a,ds);return}
  if(a.indexOf('pop')===0){popAct(a,ds);return}
  switch(a){
    case 'view':S.view=v;nav=true;break;
    case 'step':S.step=+v;S.view='create';nav=true;break;
    case 'next':nextStep(1);nav=true;break;
    case 'back':nextStep(-1);nav=true;break;
    case 'race':if(S.race!==v){S.race=v;resetRace()}break;
    case 'asi':toggle(S.asiPick,v,2);break;
    case 'dragon':S.dragon=val;break;
    case 'racecantrip':S.raceCantrip=val;break;
    case 'racelang':S.raceLangs[+ds.i]=val;break;
    case 'racetool':S.raceTool[0]=val;break;
    case 'cls':if(S.cls!==v){S.cls=v;resetClass()}break;
    case 'fstyle':S.fstyle=val;break;
    case 'sdragon':S.sdragon=val;break;
    case 'clstool':S.clsTools[+ds.i]=val;break;
    case 'bg':S.bg=v;break;
    case 'bgskill':toggle(S.bgSkills,v,2);break;
    case 'bglang':S.bgLangs[+ds.i]=val;break;
    case 'mode':S.mode=v;break;
    case 'look':if(ds.k in LOOK_DEF){S.look=Object.assign({},S.look||{},{[ds.k]:v});S.look=lookClean(S.look)}break;
    case 'lookrnd':lookRandom();break;
    case 'bglangt':slotToggle(S.bgLangs,B().langs,val);break;
    case 'clstoolt':slotToggle(S.clsTools,k.toolPick.n,val);break;
    case 'racelangt':slotToggle(S.raceLangs,R().extraLangs,val);break;
    case 'ddtoggle':case 'ddpick':ddAct(a,ds,el);return;
    case 'pbup':{const c=S.pb[ds.a];if(c<15&&pbSpent()-PBCOST[c]+PBCOST[c+1]<=27)S.pb[ds.a]=c+1;break}
    case 'pbdn':if(S.pb[ds.a]>8)S.pb[ds.a]--;break;
    case 'cskill':toggle(S.clsSkills,v,k?k.skillN:0);break;
    case 'xskill':toggle(S.extraSkills,v,2);break;
    case 'exp':toggle(S.expertise,v,2);break;
    case 'eq':S.eq[+ds.g]=+v;Object.keys(S.pk).forEach(x=>{if(x.indexOf(ds.g+'.')===0)delete S.pk[x]});break;
    case 'pick':S.pk[ds.g+'.'+ds.t]=val;break;
    case 'cant':toggle(S.cantrips,v,spellCounts().cantrips);break;
    case 'spell':{const c=spellCounts();toggle(S.spells,v,c.known||c.book);break}
    case 'prep':toggle(S.prepared,v,spellCounts().prepared);break;
    case 'align':S.d.alignment=val;break;
    case 'aisuggest':case 'aistory':case 'aistop':case 'aireplace':case 'akeep':aiAct(a,ds);return;
    case 'rndall':case 'rndstep':case 'rndlock':case 'rndkeep':case 'rndhide':case 'rndunlock':rndAct(a,ds);return;
    case 'libsave':case 'libsavecopy':case 'libopen':case 'libopenyes':case 'libdel':case 'libdelyes':case 'libcancel':case 'libnew':case 'libnewyes':case 'libimport':case 'libpaste':case 'libpasteimport':case 'libpasteclear':case 'libcopy':case 'libcopyclose':libAct(a,ds);return;
    case 'dmnew':case 'dmback':case 'dmchar':case 'dmtone':case 'dmsetting':case 'dmdiff':case 'dmstart':case 'dmresume':case 'dmdel':case 'dmdelyes':case 'dmcancel':case 'dmsend':case 'dmsug':case 'dmroll':case 'dmskip':case 'dmretry':case 'dmstop':case 'dmhd':dmAct(a,ds);return;
    case 'mapcell':case 'drawer':case 'drawerclose':case 'dtab':case 'cbar':case 'visdet':case 'visobj':case 'diceskip':case 'dicetoggle':case 'cbcast':case 'cbatk':visAct(a,ds);return;
    case 'cb':case 'cbpick':case 'cbgo':case 'cbyes':case 'cbno':case 'cbsimple':case 'cbrest':cbUi(a,ds);return;
    case 'download':doDownload();return;
    case 'porsave':{const camp=ds.src==='camp'&&DM.cur;porSaveImage(camp?porFromCampaign(DM.cur):porFromState(),camp?DM.cur.character.name:S.d.name);return}
    case 'copy':doCopy();return;
  }
  render(nav);
  if(ds.ddk&&!(typeof POP!=='undefined'&&POP.el)){const b=document.querySelector('.dd-btn[data-ddk="'+ds.ddk+'"]');if(b)b.focus()}
}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act]');
  if(!t||t.tagName==='SELECT'||t.disabled)return;
  act(t.dataset.act,t.dataset,t);
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.tagName==='SELECT'&&t.dataset.act)act(t.dataset.act,t.dataset,t);
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.det){S.d[t.dataset.det]=t.value;renderChrome()}
  else if(t.dataset&&t.dataset.fld){S[t.dataset.fld]=t.value;renderChrome()}
});
render(true);
