/* ===== UI ONLY: custom ability dropdown + expanding text boxes (no calculations here) ===== */
function ddHTML(a){
  const used=ABIL.filter(x=>x!==a).map(x=>S.std[x]),cur=S.std[a];
  const opts=STD.filter(v=>!used.includes(v));
  return '<div class="dd"><button type="button" class="dd-btn'+(cur==null?' ph':'')+'" data-act="ddtoggle" data-a="'+a+'" data-ddk="ab-'+a+'" aria-haspopup="dialog" aria-expanded="false" aria-label="'+ABN[a]+' base score: '+(cur==null?'unassigned':cur)+'"><span>'+(cur==null?'Assign…':cur)+'</span><i class="dd-caret" aria-hidden="true"></i></button>'+
    '<ul class="dd-list" role="listbox" aria-label="'+ABN[a]+' base score" hidden>'+
    '<li role="option" tabindex="-1" class="ph" data-act="ddpick" data-a="'+a+'" data-v="" aria-selected="'+(cur==null)+'">Unassigned</li>'+
    opts.map(v=>'<li role="option" tabindex="-1" data-act="ddpick" data-a="'+a+'" data-v="'+v+'" aria-selected="'+(cur===v)+'">'+v+'</li>').join('')+'</ul></div>';
}
function ddClose(){
  document.querySelectorAll('.dd.open').forEach(d=>{d.classList.remove('open');d.querySelector('.dd-list').hidden=true;d.querySelector('.dd-btn').setAttribute('aria-expanded','false')});
}
function ddOpen(dd){
  ddClose();
  const list=dd.querySelector('.dd-list');
  dd.classList.add('open');list.hidden=false;dd.querySelector('.dd-btn').setAttribute('aria-expanded','true');
  const s=list.querySelector('[aria-selected="true"]')||list.querySelector('[role=option]');
  if(s)s.focus();
}
function ddAct(a,ds,el){
  if(a==='ddtoggle'){const dd=el.closest('.dd');if(dd.classList.contains('open'))ddClose();else ddOpen(dd);return}
  S.std[ds.a]=ds.v?+ds.v:null;           /* same assignment the old dropdown made */
  render();
  const b=document.querySelector('.dd-btn[data-a="'+ds.a+'"]');if(b)b.focus();
}
document.addEventListener('click',e=>{if(!e.target.closest('.dd'))ddClose()});
document.addEventListener('keydown',e=>{
  const t=e.target;if(!t.closest)return;
  const dd=t.closest('.dd');if(!dd)return;
  const btn=dd.querySelector('.dd-btn'),opts=[...dd.querySelectorAll('[role=option]')],i=opts.indexOf(t);
  if(t===btn){
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();ddOpen(dd)}
    else if(e.key==='Escape')ddClose();
    return;
  }
  if(i<0)return;
  if(e.key==='ArrowDown'){e.preventDefault();opts[Math.min(opts.length-1,i+1)].focus()}
  else if(e.key==='ArrowUp'){e.preventDefault();opts[Math.max(0,i-1)].focus()}
  else if(e.key==='Home'){e.preventDefault();opts[0].focus()}
  else if(e.key==='End'){e.preventDefault();opts[opts.length-1].focus()}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();t.click()}
  else if(e.key==='Escape'){e.preventDefault();ddClose();btn.focus()}
  else if(e.key==='Tab')ddClose();
});

/* text boxes: small until focused, then grow to show everything */
const isTA=el=>!!(el&&el.matches&&el.matches('textarea.det-ta'));
function taGrow(el,instant){
  if(instant)el.style.transition='none';
  if(instant)el.style.height='0px';
  el.style.height=Math.max(el.scrollHeight+2,84)+'px';
  if(instant)requestAnimationFrame(()=>{el.style.transition=''});
}
document.addEventListener('focusin',e=>{if(isTA(e.target))taGrow(e.target,false)});
document.addEventListener('focusout',e=>{const t=e.target;if(isTA(t)){t.style.height='';t.scrollTop=0}});
document.addEventListener('input',e=>{if(isTA(e.target)&&document.activeElement===e.target)taGrow(e.target,true)});
