/* ===== PIXEL CREATOR + SHEET HELPERS (revamp step 2B, look and layout only) =====
   "?" help popups, choice tiles with an "i" button (or long press), the sheet's section popups,
   and the header measurements so sticky bars never cover content. No rules or numbers live here. */

/* ---------- more 9 x 9 pixel icons ---------- */
Object.assign(PX_ICO,{
  info:['....#....','.........','...##....','....#....','....#....','....#....','....#....','...###...','.........'],
  dice:['#########','#.......#','#.##..#.#','#.##....#','#...#...#','#....##.#','#.#..##.#','#.......#','#########'],
  lock:['...###...','..#...#..','..#...#..','.#######.','.#######.','.###.###.','.###.###.','.#######.','.#######.'],
  unlock:['...###...','..#...#..','......#..','.#######.','.#######.','.###.###.','.###.###.','.#######.','.#######.'],
  keep:['#########','#.......#','#......##','#.....#.#','##...#..#','#.#.#...#','#..#....#','#.......#','#########'],
  shield:['#########','#.......#','#..###..#','#..###..#','#...#...#','.#.....#.','.#.....#.','..#...#..','...###...'],
  star:['....#....','...###...','...###...','#########','.#######.','..#####..','..##.##..','.##...##.','.#.....#.'],
  heart:['.##...##.','####.####','#########','#########','.#######.','..#####..','...###...','....#....','.........'],
  bag:['...###...','..#...#..','.#######.','#.......#','#..###..#','#...#...#','#.......#','#.......#','.#######.'],
  spark:['....#....','....#....','.#..#..#.','..#.#.#..','####.####','..#.#.#..','.#..#..#.','....#....','....#....'],
  talk:['.#######.','#.......#','#.##.##.#','#.......#','#.#####.#','#.......#','.###.###.','...##....','...#.....'],
  scroll:['.#######.','#.......#','.#.###.#.','.#.....#.','.#.###.#.','.#.....#.','.#.##..#.','#.......#','.#######.'],
  left:['.........','....#....','...##....','..#######','.########','..#######','...##....','....#....','.........'],
  right:['.........','....#....','....##...','#######..','########.','#######..','....##...','....#....','.........']
});

/* ---------- "?" help ---------- */
const HELP={};
function helpBtn(k,label){return '<button type="button" class="pxhelp" data-act="pophelp" data-k="'+k+'" aria-label="Help: '+esc(label)+'" title="Help">'+pxIco('help')+'</button>'}
/* step title line: title, "?" help, and the small randomize / lock buttons */
function stepHead(i,title,help){
  if(help)HELP['step'+i]={t:title,h:help};
  return '<div class="pxsthead"><h2>'+title+'</h2>'+(help?helpBtn('step'+i,title):'')+'<span class="pxstt">'+stepTools(i)+'</span></div>';
}
/* a choice tile: the same choice button as before, plus an "i" button for the full description */
function tileHTML(kind,id,on,name,line){
  const act={race:'race',class:'cls',bg:'bg'}[kind];
  return '<div class="pxtile"><button type="button" class="card" data-act="'+act+'" data-v="'+id+'" aria-pressed="'+on+'"><b>'+esc(name)+'</b><span class="pxkv">'+esc(line)+'</span></button>'+
    '<button type="button" class="pxinfo" data-act="popdetail" data-k="'+kind+'" data-v="'+id+'" aria-haspopup="dialog" aria-label="'+esc(name)+' details" title="Details">'+pxIco('info')+'</button></div>';
}
/* press and hold a choice tile = open its details */
(function(){
  let t=null,fired=false,sx=0,sy=0,til=0;
  const tile=e=>e.target&&e.target.closest&&e.target.closest('.pxtile .card');
  document.addEventListener('pointerdown',e=>{
    const c=tile(e);if(!c||e.button>0)return;
    fired=false;sx=e.clientX;sy=e.clientY;clearTimeout(t);
    t=setTimeout(()=>{t=null;const i=c.parentNode.querySelector('.pxinfo');if(!i)return;fired=true;til=Date.now()+900;popAct('popdetail',i.dataset)},550);
  });
  const stop=()=>{clearTimeout(t);t=null};
  ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,stop,true));
  document.addEventListener('pointermove',e=>{if(t&&(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10))stop()},true);
  /* the tap that ends a long press must not also pick the tile or close the popup that just opened */
  document.addEventListener('click',e=>{if(fired&&Date.now()<til){fired=false;e.stopImmediatePropagation();e.preventDefault()}},true);
  document.addEventListener('contextmenu',e=>{if(tile(e))e.preventDefault()});
})();

/* ---------- character sheet sections ---------- */
function sheetSecs(C){
  C=C||derive();
  const k=K(),r=R(),d=S.d,pp=porFromState();
  const dot=(p,e)=>'<span class="d'+(e?' e':p?' p':'')+'" aria-hidden="true"></span>'+(e?'<span class="sr">Expertise: </span>':p?'<span class="sr">Proficient: </span>':'');
  const legend=ex=>'<p class="pxlegend" aria-hidden="true"><span><span class="d p"></span>Proficient</span>'+(ex?'<span><span class="d e"></span>Expertise</span>':'')+'<span><span class="d"></span>Not proficient</span></p>';
  const box=(t,inner,cls)=>'<div class="box'+(cls?' '+cls:'')+'">'+(t?'<h3>'+t+'</h3>':'')+inner+'</div>';
  const hf=(l,v)=>'<div class="hf"><i>'+l+'</i>'+(v?esc(v):'&nbsp;')+'</div>';
  const nProf=C.skills.filter(s=>s.prof).length,nExp=C.skills.filter(s=>s.exp).length;
  const pt=(l,v)=>'<div class="pxpt"><h4>'+l+'</h4><p class="pre small">'+(v?esc(v):'<span class="muted">Not written yet</span>')+'</p></div>';
  const best=C.attacks.reduce((m,a)=>Math.max(m,a.bonus),-99);
  const firstLine=[d.traits,d.ideals,d.bonds,d.flaws,d.backstory].find(x=>x&&x.trim());
  const sp=C.spell;
  const secs=[
    {t:'Saving Throws',ico:'shield',pre:C.saves.filter(s=>s.prof).map(s=>ABN[s.ab]).join(', ')+' proficient',
      html:box('','<ul class="lst">'+C.saves.map(s=>'<li>'+dot(s.prof)+'<span class="v">'+sg(s.bonus)+'</span><span>'+ABN[s.ab]+'</span></li>').join('')+'</ul>'+legend(false))},
    {t:'Skills',ico:'star',pre:nProf+' proficient'+(nExp?' · '+nExp+' expertise':''),
      html:box('','<ul class="lst">'+C.skills.map(s=>'<li>'+dot(s.prof,s.exp)+'<span class="v">'+sg(s.bonus)+'</span><span>'+s.name+' <span class="a">('+s.ab.toUpperCase()+')</span></span></li>').join('')+'</ul>'+legend(nExp>0))},
    {t:'Combat',ico:'heart',pre:'AC '+C.ac+' · HP '+C.hp+'/'+C.hp+' · Hit dice '+C.hd,
      html:box('Hit points','<div class="px-stat pxhprow"><span class="k">HP</span>'+pxHpBar(C.hp,C.hp)+'<span>'+C.hp+'/'+C.hp+'</span></div><div class="pxcbgrid"><div class="stat"><div><i>Maximum</i><b>'+C.hp+'</b></div><div><i>Current</i><b>'+C.hp+'</b></div><div><i>Temporary</i><b>&nbsp;</b></div><div><i>Hit dice</i><b>'+C.hd+'</b></div></div>'+
        '<div class="stat"><div class="pxdeath"><i>Death saves</i><b><span>Success <span class="pxpips" aria-label="none">○○○</span></span> <span>Failure <span class="pxpips" aria-label="none">○○○</span></span></b></div></div></div>','pxhpbox')+
        box('Combat stats','<div class="pxcbgrid"><div class="stat"><div><i>Armor class</i><b>'+C.ac+'</b></div><div><i>Initiative</i><b>'+sg(C.init)+'</b></div><div><i>Speed</i><b>'+C.speed+' ft</b></div><div><i>Proficiency</i><b>'+sg(PB)+'</b></div><div><i>Passive Perc.</i><b>'+C.passive+'</b></div><div><i>Inspiration</i><b>&nbsp;</b></div></div></div><p class="small muted">AC from: '+C.acNote+'. Size: '+r.size+'.</p>','pxcombat')+
        box('Conditions','<p class="small">None</p>')},
    {t:'Attacks & Spellcasting',ico:'sword',pre:sp?'Spell save DC '+sp.dc+' · Spell attack '+sg(sp.atk):C.attacks.length+' attacks · best '+sg(best),
      html:box('Attacks','<div class="tw"><table class="atk"><tr><th>Name</th><th>Atk</th><th>Damage</th></tr>'+
        C.attacks.map(a=>'<tr><td>'+esc(a.name)+(a.prof?'':' <span class="warn small">(not proficient)</span>')+(a.note?'<br><span class="muted small">'+esc(a.note)+'</span>':'')+'</td><td>'+sg(a.bonus)+'</td><td>'+esc(a.dmg)+' '+a.type+'</td></tr>').join('')+'</table></div>')+
        (sp?box('Spellcasting','<div class="stat"><div><i>Ability</i><b>'+sp.ab.toUpperCase()+'</b></div><div><i>Save DC</i><b>'+sp.dc+'</b></div><div><i>Attack</i><b>'+sg(sp.atk)+'</b></div></div>'+
          '<div class="spl"><div><p class="lbl">Cantrips</p>'+(sp.cantrips.map(c=>'<p class="small">'+esc(c)+'</p>').join('')||'<p class="small muted">none</p>')+'</div>'+
          '<div><p class="lbl">1st level · '+(sp.pact?'1 pact slot':sp.slots+' slots')+'</p>'+(sp.lvl1.map(s=>'<p class="small">'+(s.prepared?'● ':'○ ')+esc(s.name)+(s.domain?' <span class="muted">(domain)</span>':'')+'</p>').join('')||'<p class="small muted">none</p>')+
          (sp.mode==='book'?'<p class="small muted">● prepared, ○ in spellbook only</p>':'')+'</div></div>','pxspells'):'')},
    {t:'Equipment',ico:'bag',pre:C.inv.length+' items · '+C.gp+' gp',
      html:box('','<ul class="lst">'+C.inv.map(i=>'<li><span class="v">'+i.qty+'</span><span>'+esc(i.name)+(i.note?'<br><span class="muted small">'+esc(i.note)+'</span>':'')+'</span></li>').join('')+'</ul><p class="pxgp"><b>'+C.gp+' gp</b></p>'+
        (C.warnings.length?'<p class="warn small">'+C.warnings.map(esc).join('<br>')+'</p>':''))},
    {t:'Features & Traits',ico:'spark',pre:C.feats.length+' features · '+C.feats.slice(0,2).map(f=>f[1]).join(', '),
      html:C.feats.map(f=>'<div class="featrow pxfeat"><b>'+esc(f[1])+'</b> <span class="muted">('+f[0]+')</span><p class="featfull">'+esc(f[2])+'</p></div>').join('')},
    {t:'Proficiencies & Languages',ico:'talk',pre:C.langs.join(', '),
      html:box('','<p class="small"><b>Armor:</b> '+(C.armorProf.length?C.armorProf.join(', '):'none')+'</p><p class="small"><b>Weapons:</b> '+C.weaponProf.join(', ')+'</p><p class="small"><b>Tools:</b> '+(C.toolProf.length?C.toolProf.join(', '):'none')+'</p><p class="small"><b>Languages:</b> '+C.langs.join(', ')+'</p>')},
    {t:'Personality & Backstory',ico:'scroll',pre:firstLine?firstLine.trim().split('\n')[0]:'Nothing written yet',
      html:box('',pt('Personality traits',d.traits)+pt('Ideals',d.ideals)+pt('Bonds',d.bonds)+pt('Flaws',d.flaws)+pt('Appearance',d.appearance)+pt('Backstory',d.backstory),'pxperso')},
    {t:'Portrait & Details',ico:'hero',pre:[S.bg==='custom'?S.bgName:B().name,d.alignment].filter(Boolean).join(' · '),
      html:'<div class="pxpordet"><div class="pxbigpor">'+portraitSVG(pp,'bust',porLabel(pp))+'</div><div class="hfields">'+hf('Class & level',k.name+' 1')+hf('Race',r.name)+hf('Background',S.bg==='custom'?S.bgName:B().name)+hf('Alignment',d.alignment)+hf('Player name',d.player)+hf('Experience points','0')+hf('Size',r.size)+'</div></div>'+
        '<div class="chips"><button type="button" class="btn" data-act="step" data-v="7">Edit look and details</button></div>'}
  ];
  return secs;
}
const SEC={list:[],i:0};
function secOpen(i){
  if(!allValid())return;
  SEC.list=sheetSecs();
  popOpen({title:' ',body:'',cls:'pxsecpop',foot:'<span></span>'});
  secShow(i);
  const x=document.getElementById('ddx');if(x)try{x.focus({preventScroll:true})}catch(e){}
}
function secShow(i){
  const L=SEC.list,n=L.length;if(!n||!POP.el)return;
  i=((i%n)+n)%n;SEC.i=i;
  const s=L[i],p=(i-1+n)%n,q=(i+1)%n;
  document.getElementById('ddt').textContent=s.t;
  const b=document.getElementById('ddbody');b.innerHTML='<div class="sheet pxsecbody">'+s.html+'</div>';b.scrollTop=0;
  const f=POP.el.querySelector('.ddfoot');
  f.innerHTML='<button type="button" class="btn pxprev" data-act="popsecnav" data-i="'+p+'" aria-label="Previous section: '+L[p].t+'">'+pxIco('left')+'<span>'+L[p].t+'</span></button><span class="pxsecno" aria-live="polite">'+(i+1)+' / '+n+'</span><button type="button" class="btn pxnext" data-act="popsecnav" data-i="'+q+'" aria-label="Next section: '+L[q].t+'"><span>'+L[q].t+'</span>'+pxIco('right')+'</button>';
}
/* arrow keys move between sections; any other button inside a section closes it first (e.g. "Edit look") */
document.addEventListener('keydown',e=>{
  if(!POP.el||!POP.el.querySelector('.pxsecpop'))return;
  const t=document.activeElement;if(t&&(t.tagName==='TEXTAREA'||t.tagName==='INPUT'))return;
  if(e.key==='ArrowLeft'){e.preventDefault();secShow(SEC.i-1)}
  else if(e.key==='ArrowRight'){e.preventDefault();secShow(SEC.i+1)}
});
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('.pxsecpop [data-act]');
  if(b&&b.dataset.act!=='popsecnav')popClose({now:true});
},true);

/* ---------- keep sticky bars from covering content ---------- */
function pxMeasure(){
  const r=document.documentElement,n=document.querySelector('#ntop .ntop'),s=document.getElementById('summary');
  r.style.setProperty('--ntoph',(n?n.offsetHeight:0)+'px');
  r.style.setProperty('--sumh',(s&&s.offsetParent?s.offsetHeight:0)+'px');
  const h=document.getElementById('hdr');r.style.setProperty('--hdrh',(h&&document.body.classList.contains('pxscr')?h.offsetHeight:0)+'px');
}
(function(){
  const base=render;try{new ResizeObserver(()=>{try{pxMeasure()}catch(e){}}).observe(document.getElementById('hdr'))}catch(e){}
  render=function(){const x=base.apply(this,arguments);try{pxMeasure()}catch(e){}return x};
  window.addEventListener('resize',()=>{try{pxMeasure()}catch(e){}});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{try{pxMeasure()}catch(e){}});
})();
