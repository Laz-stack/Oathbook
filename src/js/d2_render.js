/* ===== SHEET ===== */
/* ===== SHEET =====
   A compact header (portrait, name, HP, key numbers, ability strip) and big section buttons.
   Each section opens in a popup (sheetSecs in p_screens.js builds the same boxes as before). */
function sheetHTML(){
  if(!allValid()){
    const bad=STEPS.map((n,i)=>[n,i]).filter(([n,i])=>stepVisible(i)&&stepErr(i));
    return '<section class="panel"><h2>Sheet not ready yet</h2><p class="muted">A few choices are still missing. Tap one to jump there.</p><div class="chips">'+bad.map(([n,i])=>chip('step',String(i),n+': '+stepErr(i),false)).join('')+'</div></section>';
  }
  const C=derive(),k=K(),r=R(),d=S.d,pp=porFromState(),secs=sheetSecs(C);
  HELP.save={t:'Saving your character',h:'<p><b>Save to library</b> keeps the character in Oathbook so you can start campaigns with it.</p><p><b>Download JSON</b> saves a file that holds the whole sheet plus the picks needed to reopen it later. <b>Copy JSON</b> and <b>Show JSON</b> give you the same text.</p><p><b>Edit choices</b> goes back to the creator.</p>'};
  const st=(l,v,full)=>'<div><i title="'+(full||l)+'">'+l+'</i><b>'+v+'</b></div>';
  let h='<div class="sheet pxsh">';
  h+='<section class="pxshead" aria-label="Character summary"><button type="button" class="sheetpor" data-act="popsec" data-i="8" aria-label="Portrait and details">'+portraitSVG(pp,'bust',porLabel(pp))+(porNote(pp)?'<span class="sheetpn">Placeholder</span>':'')+'</button>'+
    '<div class="pxshinfo"><div class="nameplate"><span class="sr">Character name: </span><b>'+esc(d.name.trim())+'</b></div><span class="pxtags"><span class="pxtag">'+esc(r.name)+'</span><span class="pxtag">'+esc(k.name)+'</span><span class="pxtag"><span class="k">LV</span> 1</span></span>'+
    '<div class="px-stat pxhprow"><span class="k">HP</span>'+pxHpBar(C.hp,C.hp)+'<span>'+C.hp+'/'+C.hp+'</span></div></div>'+
    '<div class="stat pxshstats">'+st('AC',C.ac,'Armor class')+st('Init',sg(C.init),'Initiative')+st('Speed',C.speed+'<small>ft</small>')+st('Prof',sg(PB),'Proficiency bonus')+'</div>'+
    '<div class="abs pxshabs">'+ABIL.map(a=>'<div class="ab" title="'+ABN[a]+'"><i>'+a.toUpperCase()+'<span class="sr"> ('+ABN[a]+')</span></i><span class="m">'+sg(C.F[a].mod)+'</span><span class="s">'+C.F[a].score+'</span></div>').join('')+'</div></section>';
  h+='<nav class="pxsecs" aria-label="Sheet sections">'+secs.map((s,i)=>'<button type="button" class="pxsec" data-act="popsec" data-i="'+i+'" aria-haspopup="dialog"><span class="pxsecico">'+pxIco(s.ico)+'</span><span class="pxsect"><b>'+s.t+'</b><small>'+esc(s.pre)+'</small></span></button>').join('')+'</nav>';
  h+='<section class="pxshact pxsave" aria-label="Save this character"><div class="chips">'+libSaveHTML()+'<button type="button" class="btn" data-act="download">Download<span class="pxhide-s"> JSON</span></button><button type="button" class="btn" data-act="copy">Copy<span class="pxhide-s"> JSON</span></button><button type="button" class="btn" data-act="popjson" aria-haspopup="dialog"><span class="pxhide-s">Show </span>JSON</button><button type="button" class="btn" data-act="porsave"><span class="pxhide-s">Save </span>Portrait<span class="pxhide-s"> as image</span></button><button type="button" class="btn" data-act="step" data-v="0">Edit<span class="pxhide-s"> choices</span></button>'+helpBtn('save','Saving your character')+'</div>'+libMsgHTML()+'<p class="small" id="status" role="status"></p>'+
    '<div id="jsonwrap" hidden><textarea class="jsonbox" id="jsonbox" readonly tabindex="-1"></textarea></div></section></div>';
  return h;
}

/* ===== PAGE CHROME ===== */
function summaryHTML(){
  const r=R(),k=K(),n=S.d.name.trim();
  if(!r&&!k&&!n)return '<b>New hero</b>';
  const pp=porFromState();
  const pn=porNote(pp);
  let h='<button type="button" class="sumpor" data-act="step" data-v="7" title="Edit portrait" aria-label="Edit portrait">'+portraitSVG(pp,'head',porLabel(pp))+'</button>'+(pn?'<span class="porchip" role="status" title="'+esc(pn)+'">Placeholder portrait: '+esc(pn.split('. ')[0].replace(/^Choose a race to start your portrait$/,'choose a race').replace(/^Choose a class to add an outfit$/,'choose a class').replace(/^The (.+) portrait is not drawn yet, so this grey placeholder is shown$/,'$1 not drawn yet').replace(/^The (.+) outfit is not drawn yet, so a grey placeholder outfit is shown$/,'$1 outfit not drawn yet'))+'</span>':'')+'<b>'+esc(n||'Unnamed hero')+'</b><span>'+[r&&r.name,k&&k.name+' 1'].filter(Boolean).join(' · ')+'</span>';
  if(allValid()){const C=derive();h+='<span>HP <b>'+C.hp+'</b></span><span>AC <b>'+C.ac+'</b></span>'}
  return h;
}
const STEP_SHORT={Background:'Backgr.',Abilities:'Stats',Equipment:'Gear'};
function stepperHTML(){ /* pixel step bar: same step buttons as before, plus Review (opens the sheet) */
  let no=0;
  const items=STEPS.map((n,i)=>{
    if(!stepVisible(i))return '';
    no++;const cur=S.step===i,done=!stepErr(i);
    return '<li><button type="button" data-act="step" data-v="'+i+'" title="'+n+'" class="pxstep '+(cur?'cur ':'')+(done?'done':'')+'"'+(cur?' aria-current="step"':'')+'><span class="pxsn" aria-hidden="true"><i>'+no+'</i></span><span class="pxsl">'+(STEP_SHORT[n]||n)+'</span>'+(done&&!cur?'<span class="sr"> (done)</span>':'')+'</button></li>';
  }).join('');
  const ready=allValid();
  return '<ol class="pxsteps" aria-label="Steps">'+items+'<li><button type="button" data-act="view" data-v="sheet" class="pxstep rev'+(ready?' done':'')+'"><span class="pxsn" aria-hidden="true"><i>'+(no+1)+'</i></span><span class="pxsl">Review</span></button></li></ol>';
}
function stepperScroll(st){ /* keep the current step in view on small screens */
  const c=st&&st.querySelector('.pxstep.cur');if(!c||st.scrollWidth<=st.clientWidth)return;
  const li=c.parentNode;st.scrollLeft=Math.max(0,li.offsetLeft-(st.clientWidth-li.offsetWidth)/2);
}
function navHTML(){
  const err=stepErr(S.step),last=S.step===STEPS.length-1;
  return '<button type="button" class="btn" data-act="back"'+(S.step===0?' disabled':'')+'>Back</button><span class="hint" role="status">'+esc(err)+'</span>'+
    (last?'<button type="button" class="btn primary" data-act="view" data-v="sheet"'+(err?' disabled':'')+'>Open my sheet</button>':'<button type="button" class="btn primary" data-act="next"'+(err?' disabled':'')+'>Next</button>');
}
function renderChrome(){
  $('#summary').innerHTML=summaryHTML();
  const st=$('#stepper'),nv=$('#nav');if(st){st.innerHTML=stepperHTML();stepperScroll(st)}if(nv)nv.innerHTML=navHTML();
  renderRnd();
  $('#tabCreate').classList.toggle('on',S.view==='create');$('#tabSheet').classList.toggle('on',S.view==='sheet');$('#tabLib').classList.toggle('on',S.view==='library');$('#tabPlay').classList.toggle('on',S.view==='play');$('#summary').style.display=S.view==='play'?'none':'';
  document.documentElement.style.setProperty('--sumh',($('#summary').offsetHeight||0)+'px');
}
function render(top){
  sanitize();
  if(typeof navPre==='function'&&navPre(top))return;
  {const sh=S.view==='play'&&typeof DM!=='undefined'&&DM.screen==='play'&&!!DM.cur;document.body.classList.toggle('shell',sh);document.documentElement.classList.toggle('shell',sh);if(!sh&&typeof VIS!=='undefined')VIS.drawer=false}
  if(S.view==='create'){
    if(!stepVisible(S.step))S.step=5;
    $('#main').innerHTML='<div class="rndbar" id="rndbar"></div><div id="rndsum"></div><div class="stepper" id="stepper"></div><section class="panel" id="body"></section><div class="nav" id="nav"></div>';
    $('#body').innerHTML=STEPFN[S.step]();
    if(S.step===7)renderAI();
  }else if(S.view==='play'){
    $('#main').innerHTML=dmHTML();dmAfterRender();
  }else if(S.view==='library'){
    $('#main').innerHTML=libHTML();
  }else{
    $('#main').innerHTML=sheetHTML();
    const jb=$('#jsonbox');if(jb&&allValid())jb.value=buildJSON();
  }
  renderChrome();
  if(typeof navPost==='function')navPost(top);
  if(typeof popAfter==='function')popAfter();
  if(top)window.scrollTo(0,0);
}
