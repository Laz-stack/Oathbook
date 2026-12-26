/* ===== POPUP PICKERS AND DETAIL SHEETS (V16) =====
   Look and behaviour only. The same <div class="dd"> pickers are still drawn on the page (with their
   options hidden); tapping one now opens the options in a popup. Choosing an option runs the very same
   action as before (the option keeps its data-act / data-val), so no rule or calculation changes. */
const POP={el:null,key:'',multi:0,prevFocus:null,scrollY:0};
function popLock(on){document.documentElement.classList.toggle('poplock',on);document.body.classList.toggle('poplock',on)}
function popClose(o){
  const el=POP.el;if(!el)return;
  const key=POP.key,y=POP.scrollY,pf=POP.prevFocus;
  POP.el=null;POP.key='';POP.multi=0;popLock(false);
  if(el.dataset&&el.dataset.cb&&typeof window[el.dataset.cb]==='function'){try{window[el.dataset.cb](el.dataset.pk)}catch(e){}}
  const done=()=>{if(el.parentNode)el.parentNode.removeChild(el)};
  el.removeAttribute('id');el.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id')); /* a closing box must not be mistaken for a new one opened right after it */
  if(typeof VIS!=='undefined'&&VIS.anim&&!(o&&o.now)){el.classList.add('closing');setTimeout(done,180)}else done();
  try{
    const b=key&&document.querySelector('.dd-btn[data-ddk="'+key+'"]');
    const t=b||(pf&&document.body.contains(pf)?pf:null);
    if(t&&!(o&&o.now))t.focus({preventScroll:true});
    if(Math.abs(window.scrollY-y)>1)window.scrollTo(0,y);
  }catch(e){}
}
function popOpen(o){
  popClose({now:true});
  const el=document.createElement('div');
  el.className='ddpop';el.id='ddpop';
  el.innerHTML='<div class="ddback" data-popclose></div><div class="ddsheet'+(o.cls?' '+o.cls:'')+'" role="dialog" aria-modal="true" aria-labelledby="ddt">'+
    '<div class="ddhead"><h2 id="ddt"></h2><span class="ddcount" id="ddcount" role="status" hidden></span><button type="button" class="btn sm" data-popclose id="ddx" aria-label="Close">Close</button></div>'+
    '<div class="ddsub"></div><div class="ddbody" id="ddbody"></div><div class="ddfoot"></div></div>';
  el.querySelector('#ddt').textContent=o.title;
  el.querySelector('.ddsub').innerHTML=o.sub||'';el.querySelector('.ddsub').hidden=!o.sub;
  el.querySelector('#ddbody').innerHTML=o.body||'';
  el.querySelector('.ddfoot').innerHTML=o.foot||'';el.querySelector('.ddfoot').hidden=!o.foot;
  POP.prevFocus=document.activeElement;POP.scrollY=window.scrollY;POP.key=o.key||'';POP.multi=o.multi||0;
  document.body.appendChild(el);POP.el=el;popLock(true);
  if(typeof navHistFix==='function')navHistFix();
  return el;
}
/* ---------- pickers ---------- */
function popTitle(dd){
  if(dd.dataset.title)return dd.dataset.title;
  const ul=dd.querySelector('.dd-list'),al=ul&&ul.getAttribute('aria-label');
  if(al)return 'Choose '+al;
  const f=dd.closest('.field'),lb=f&&f.querySelector('label,.lbl'),t=lb?lb.textContent.trim():'';
  if(t)return /^choose/i.test(t)?t:'Choose '+t.charAt(0).toLowerCase()+t.slice(1);
  const ph=dd.querySelector('.dd-list li.ph');
  return ph?ph.textContent.trim().replace(/[….]+$/,'').trim()||'Choose':'Choose';
}
function popOptsHTML(dd){
  const lis=[...dd.querySelectorAll('.dd-list li')],multi=+dd.dataset.multi||0;
  const hasTxt=lis.some(l=>l.querySelector('.dd-txt'));
  const out=lis.map(li=>{
    const c=li.cloneNode(true);
    c.classList.add('ddopt');c.setAttribute('tabindex','-1');
    if(li.classList.contains('ph')){
      if(li.getAttribute('aria-selected')==='true')return '';
      c.innerHTML='<span class="dd-txt"><span class="dd-main">Clear choice</span></span>';
    }
    return c.outerHTML;
  }).join('');
  return '<ul class="ddopts'+(hasTxt?'':' nums')+'" role="listbox"'+(multi?' aria-multiselectable="true"':'')+'>'+out+'</ul>';
}
function popMultiInfo(dd){
  const max=+dd.dataset.multi||0,n=dd.querySelectorAll('.dd-list li[aria-selected="true"]').length;
  return {max,n,text:n+' of '+max+' chosen'};
}
function popFill(dd){ /* (re)draws the options inside the open popup from the picker on the page */
  const body=document.getElementById('ddbody');if(!body)return;
  const keep=body.scrollTop,fa=document.activeElement,fv=fa&&body.contains(fa)?fa.dataset.val:null;
  body.innerHTML=popOptsHTML(dd);
  body.scrollTop=keep;
  if(fv!=null){const n=[...body.querySelectorAll('.ddopt')].find(x=>x.dataset.val===fv);if(n)try{n.focus({preventScroll:true})}catch(e){}}
  if(POP.multi){
    const m=popMultiInfo(dd),cn=document.getElementById('ddcount');
    cn.hidden=false;cn.textContent=m.text;
    body.querySelectorAll('.ddopt').forEach(li=>{
      if(li.getAttribute('aria-selected')!=='true'&&m.n>=m.max)li.setAttribute('aria-disabled','true');
    });
  }
}
function ddClose(){} /* the old in-page list is gone; kept so older code can still call it */
function ddOpen(dd){
  const btn=dd&&dd.querySelector('.dd-btn');if(!btn||!dd.querySelector('.dd-list'))return;
  const multi=+dd.dataset.multi||0;
  const el=popOpen({title:popTitle(dd),body:'',key:btn.dataset.ddk||'',multi});
  popFill(dd);
  if(multi){const f=el.querySelector('.ddfoot');f.hidden=false;f.innerHTML='<button type="button" class="btn primary" data-popclose id="dddone">Done</button>'}
  const body=document.getElementById('ddbody'),s=body.querySelector('[aria-selected="true"]')||body.querySelector('.ddopt');
  if(s){body.scrollTop=Math.max(0,s.offsetTop-body.clientHeight/2+s.offsetHeight/2);try{s.focus({preventScroll:true})}catch(e){}}
}
/* after every render: keep a multi-choice popup up to date, or close it if its picker is gone */
function popAfter(){
  if(!POP.el||!POP.key)return;
  const b=document.querySelector('.dd-btn[data-ddk="'+POP.key+'"]');
  if(!b){popClose({now:true});return}
  if(POP.multi)popFill(b.closest('.dd'));
}
/* ---------- detail sheets (long descriptions) ---------- */
function popDetail(title,html){
  popOpen({title,body:'<div class="ddtext">'+html+'</div>'});
  const x=document.getElementById('ddx');if(x)try{x.focus({preventScroll:true})}catch(e){}
}
function popJson(select){
  const json=allValid()?buildJSON():'';
  popOpen({title:'Character JSON',body:'<div class="ddtext"><p class="small muted">This is your whole character sheet as text. Copy it to keep a backup, or use Download JSON.</p><textarea class="jsonbox" id="jsonpop" readonly spellcheck="false"></textarea><p class="small" id="jsonpopmsg" role="status"></p></div>',foot:'<button type="button" class="btn primary" data-act="popjsoncopy">Copy JSON</button>'});
  const t=document.getElementById('jsonpop');if(t){t.value=json;if(select){try{t.focus({preventScroll:true});t.select()}catch(e){}}}
}
async function popJsonCopy(){
  const t=document.getElementById('jsonpop'),m=document.getElementById('jsonpopmsg');if(!t)return;
  try{await navigator.clipboard.writeText(t.value);if(m)m.textContent='JSON copied to the clipboard.'}
  catch(e){try{t.focus();t.select()}catch(x){}if(m)m.textContent='Copy was blocked here. The text is selected: copy it yourself.'}
}
/* ---------- actions ---------- */
function popAct(a,ds){
  if(a.indexOf('popx')===0){pxsAct(a,ds);return}
  if(a==='popdetail'){
    const k=ds.k,v=ds.v;
    if(v){ /* the "i" on a choice tile, or a long press on it */
      if(k==='race'&&RACES[v])popDetail(RACES[v].name,raceDetailHTML(RACES[v]));
      else if(k==='class'&&CLASSES[v])popDetail(CLASSES[v].name,classDetailHTML(CLASSES[v]));
      else if(k==='bg'&&BGS[v])popDetail(BGS[v].name,bgDetailHTML(v));
      return;
    }
    if(k==='race'&&R())popDetail(R().name,raceDetailHTML(R()));
    else if(k==='class'&&K())popDetail(K().name,classDetailHTML(K()));
    else if(k==='bg'&&B())popDetail(B().name,bgDetailHTML());
    return;
  }
  if(a==='popfeat'){
    if(!allValid())return;
    const f=derive().feats[+ds.i];if(!f)return;
    popDetail(f[1],'<p class="muted">'+esc(f[0])+'</p><p>'+esc(f[2])+'</p>');
    return;
  }
  if(a==='pophelp'){const x=HELP[ds.k];if(x)popDetail(x.t,x.h);return}
  if(a==='popsec'){secOpen(+ds.i);return}
  if(a==='popsecnav'){secShow(+ds.i);return}
  if(a==='popjson'){popJson(false);return}
  if(a==='popjsoncopy'){popJsonCopy();return}
}
/* choose-several pickers keep the same slots as the old separate pickers */
function slotToggle(arr,n,v){
  const i=arr.indexOf(v);
  if(i>=0){arr[i]='';return}
  for(let j=0;j<n;j++)if(!arr[j]){arr[j]=v;return}
}
function selMulti(o){
  const chosen=o.chosen.filter(Boolean),full=chosen.length>=o.max;
  const li=v=>{const on=chosen.includes(v);return '<li role="option" data-act="'+o.act+'" data-ddk="'+o.key+'" data-val="'+esc(v)+'" aria-selected="'+on+'"'+(!on&&full?' aria-disabled="true"':'')+'>'+ddLabel(v)+'</li>'};
  const main=chosen.length?chosen.join(', '):(o.ph||'Choose…');
  return '<div class="dd dd-text" data-multi="'+o.max+'" data-title="'+esc(o.title)+'"><button type="button" class="dd-btn'+(chosen.length?'':' ph')+'" data-act="ddtoggle" data-ddk="'+o.key+'" aria-haspopup="dialog" aria-expanded="false"><span class="dd-txt"><span class="dd-main">'+esc(main)+'</span><span class="dd-sub">'+chosen.length+' of '+o.max+' chosen</span></span><i class="dd-caret" aria-hidden="true"></i></button>'+
    '<ul class="dd-list" role="listbox" hidden>'+o.opts.map(li).join('')+'</ul></div>';
}
/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const t=e.target;if(!t.closest)return;
  if(t.closest('[data-popclose]')){e.stopPropagation();popClose();return}
  const opt=t.closest('.ddopt');
  if(opt&&POP.el&&POP.el.contains(opt)){
    if(opt.getAttribute('aria-disabled')==='true'){e.stopPropagation();e.preventDefault();return}
    if(!POP.multi)popClose(); /* picking one closes the popup at once; the normal handler then applies the choice */
  }
},true);
document.addEventListener('keydown',e=>{
  if(!POP.el)return;
  const opts=[...POP.el.querySelectorAll('.ddopt:not([aria-disabled="true"])')],t=document.activeElement,i=opts.indexOf(t);
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();popClose();return}
  if(e.key==='Tab'){
    const f=[...POP.el.querySelectorAll('button,textarea,[tabindex="-1"].ddopt')].filter(x=>!x.disabled&&x.offsetParent!==null);
    if(!f.length)return;
    const a=f[0],z=f[f.length-1];
    if(!POP.el.contains(t)){e.preventDefault();a.focus()}
    else if(e.shiftKey&&t===a){e.preventDefault();z.focus()}
    else if(!e.shiftKey&&t===z){e.preventDefault();a.focus()}
    return;
  }
  if(!opts.length||(t&&t.tagName==='TEXTAREA'))return;
  if(e.key==='ArrowDown'){e.preventDefault();(opts[i<0?0:Math.min(opts.length-1,i+1)]).focus({preventScroll:false})}
  else if(e.key==='ArrowUp'){e.preventDefault();(opts[i<0?0:Math.max(0,i-1)]).focus()}
  else if(e.key==='Home'){e.preventDefault();opts[0].focus()}
  else if(e.key==='End'){e.preventDefault();opts[opts.length-1].focus()}
  else if((e.key==='Enter'||e.key===' ')&&i>=0){e.preventDefault();t.click()}
},true);
