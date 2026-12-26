/* ===== STATUS EFFECTS: how they look (badges, header strip, popups). Reads k5_effects.js; changes nothing. ===== */
Object.assign(PX_ICO,{
  fx_sun:['#...#...#','.#.....#.','...###...','..#####..','#.#####.#','..#####..','...###...','.#.....#.','#...#...#'],
  fx_shieldp:['#########','#...#...#','#...#...#','#.#####.#','#...#...#','.#..#..#.','.#.....#.','..#...#..','...###...'],
  fx_rune:['....#....','...#.#...','..#...#..','.#..#..#.','#..###..#','.#..#..#.','..#...#..','...#.#...','....#....'],
  fx_dome:['...###...','..#...#..','.#.....#.','.#.....#.','#.......#','#...#...#','#..###..#','#..#.#..#','#########'],
  fx_ward:['..#####..','.#..#..#.','#...#...#','#...#...#','#########','#...#...#','#...#...#','.#..#..#.','..#####..'],
  fx_wing:['.....####','...######','.#######.','#######..','######...','.....###.','.......##','.........','.........'],
  fx_club:['......###','.....####','....####.','...###...','..###....','.###.....','###......','##.......','#........'],
  fx_conc:['..#####..','.#.....#.','#..###..#','#.#...#.#','#.#.#.#.#','#.#...#.#','#..###..#','.#.....#.','..#####..'],
  fx_tired:['.........','########.','#......##','#.##...##','#.##...##','#......##','########.','.........','.........'],
  fx_blind:['#........','.#.......','..#####..','.#.#..##.','#..#.#..#','.#..#..#.','..####...','.......#.','........#'],
  fx_deaf:['...#.....','..##.#.#.','####..#..','####.#.#.','####.....','..##.....','...#.....','.........','.........'],
  fx_fear:['.#######.','#.......#','#.#...#.#','#.......#','#..###..#','#.#...#.#','#..###..#','#.......#','.#######.'],
  fx_ghost:['..#####..','.#.....#.','#..#.#..#','#.......#','#.......#','#.......#','#.#.#.#.#','##.#.#.##','#.......#'],
  fx_stone:['.........','..####...','.#....##.','#.......#','#..#....#','#.....#.#','.#......#','..######.','.........'],
  fx_drop:['....#....','....#....','...###...','..#####..','.##.####.','.##.####.','.#######.','..#####..','...###...'],
  fx_prone:['.........','.........','.........','##.......','##.#####.','...######','..#.....#','.........','#########'],
  fx_chain:['.##......','#..#.....','#..#.....','.####....','...#.#...','....####.','.....#..#','.....#..#','......##.'],
  fx_stars:['.#.......','###......','.#....#..','.....###.','......#..','..#......','.###.....','..#...#..','.....###.'],
  fx_zzz:['....#####','.......#.','......#..','.....####','###......','..#......','.#.......','###......','.........'],
  fx_bang:['...###...','...###...','...###...','...###...','...###...','.........','...###...','...###...','.........'],
  fx_vine:['#...#...#','.#.#.#.#.','..#...#..','.#.#.#.#.','#...#...#','.#.#.#.#.','..#...#..','.#.#.#.#.','#...#...#'],
  fx_spark:['.#.....#.','###...###','.#..#..#.','...###...','....#....','.#.....#.','###...###','.#.....#.','.........'],
  fx_curse:['....#....','...#.#...','..#...#..','.#######.','..#...#..','.#.#.#.#.','#...#...#','.........','.........']
});
const FX_KIND={help:'Helpful effect',harm:'Harmful effect',cond:'Condition'};
function fxOrder(k){const d=EFX[k]||{};return k==='dying'||k==='stable'?0:d.k==='cond'?1:d.k==='harm'?2:k==='rage'?3:k==='conc'?4:5}
function fxWho(c,w){return w==='pc'?null:(c.combat?cbFoe(c,w):null)}
function fxItems(c,w){
  const f=fxWho(c,w);if(w!=='pc'&&!f)return [];
  const keys=w==='pc'?fxPcKeys(c):fxFoeKeys(f),R=w==='pc'?fxRecs(c.state):fxRecs(f);
  return keys.map(k=>{const d=EFX[k]||{n:k,k:'cond',ico:'info'},rec=R[k];let num='';
    if(rec){if(k==='rage'&&c.combat)num=String(c.combat.fx.rage);else if(rec.t==='rounds'&&rec.unit!=='minutes'&&rec.left!=null)num=String(rec.left);
      else if(rec.t==='conc'||k==='conc'){const cr=fxRecs(c.state).conc;if(cr&&cr.unit!=='minutes'&&cr.t!=='endNext'&&c.combat)num=String(cr.left)}}
    if(k==='exhaustion')num=String(c.state.exh);
    return {k,name:fxName(k,c),kind:d.k,ico:d.ico,num,rec,short:fxDurText(c,w,k,rec,true)}}).sort((a,b)=>fxOrder(a.k)-fxOrder(b.k));
}
function fxFresh(w,k){const p=VIS.fxPulse||{},t=p[w+':'+k];return t&&Date.now()-t<1500&&!VIS.fxPulseSeen}
/* small icon badges for tokens and turn chips: at most three (two on small maps), then "+n" */
function fxBadges(c,w){
  const it=fxItems(c,w);if(!it.length)return '';
  const b=x=>'<i class="pxfxb fk-'+x.kind+(fxFresh(w,x.k)?' pxpulse':'')+'" data-fxw="'+esc(w)+'" data-fx="'+esc(x.k)+'" title="'+esc(x.name+(x.short?' · '+x.short:''))+'">'+pxIco(x.ico)+(x.num?'<b>'+esc(x.num)+'</b>':'')+'</i>';
  let h=it.slice(0,3).map((x,i)=>b(x).replace('class="pxfxb','class="pxfxb i'+i)).join('');
  [1,2,3].forEach(n=>{if(it.length>n)h+='<i class="pxfxb more mv'+n+'" data-fxw="'+esc(w)+'" data-fx="+">+'+(it.length-n)+'</i>'});
  return '<span class="pxfxbs" aria-hidden="true">'+h+'</span>';
}
function fxAria(c,w){const it=fxItems(c,w);return it.length?', effects: '+it.map(x=>x.name+(x.short?' '+x.short:'')).join(', '):''}
/* the header strip: my effects as small chips with text; the ones that do not fit go behind "+n" */
function fxStripHTML(c){
  const it=fxItems(c,'pc');if(!it.length)return '';
  return '<span class="pxfxstrip" role="group" aria-label="Your effects">'+it.map(x=>'<button type="button" class="pxfxc fk-'+x.kind+(fxFresh('pc',x.k)?' pxpulse':'')+'" data-act="popxfx" data-w="pc" data-k="'+esc(x.k)+'" aria-haspopup="dialog" aria-label="'+esc(x.name+(x.short?', '+x.short:''))+'">'+pxIco(x.ico)+'<span class="nm">'+esc(x.k==='conc'?(fxRecs(c.state).conc&&fxRecs(c.state).conc.spell||'Concentration'):x.name)+'</span>'+(x.short?'<span class="pxnum">'+esc(x.short)+'</span>':'')+'</button>').join('')+
    '<button type="button" class="pxfxc more" data-act="popxfxall" data-w="pc" aria-haspopup="dialog" hidden>+<span class="n">0</span></button></span>';
}
function pxFxFit(){
  document.querySelectorAll('.pxfxstrip').forEach(s=>{
    const chips=[...s.querySelectorAll('.pxfxc:not(.more)')],more=s.querySelector('.pxfxc.more');
    chips.forEach(x=>x.hidden=false);more.hidden=true;
    if(s.scrollWidth<=s.clientWidth+1)return;
    more.hidden=false;let hid=0;
    for(let i=chips.length-1;i>=1&&s.scrollWidth>s.clientWidth+1;i--){chips[i].hidden=true;hid++}
    if(s.scrollWidth>s.clientWidth+1&&chips.length){chips[0].hidden=true;hid++}
    more.querySelector('.n').textContent=hid;more.setAttribute('aria-label','Show all '+chips.length+' effects');
    if(!hid)more.hidden=true;
  });
}
/* a list of effect buttons (creature popup, "+n") */
function fxListButtons(c,w){
  const it=fxItems(c,w);if(!it.length)return '<p class="pxsmall">No effects right now.</p>';
  return '<div class="pxqps">'+it.map(x=>'<button type="button" class="pxqp pxfxrow fk-'+x.kind+'" data-act="popxfx" data-w="'+esc(w)+'" data-k="'+esc(x.k)+'"><b>'+pxIco(x.ico)+esc(x.name)+'</b><span>'+esc(FX_KIND[x.kind]+(x.rec?' · '+fxDurText(c,w,x.k,x.rec,false):''))+'</span></button>').join('')+'</div>';
}
function fxYou(t,w){return w==='pc'?String(t).replace(/\bIts\b/g,'Your').replace(/\bits\b/g,'your').replace(/\bIt\b/g,'You').replace(/\bit\b/g,'you').replace(/\bYou is\b/g,'You are').replace(/\byou is\b/g,'you are').replace(/\bYou makes\b/g,'You make').replace(/\bYou falls\b/g,'You fall').replace(/\bYou stands\b/g,'You stand').replace(/\bautomatically fails\b/g,w==='pc'?'automatically fail':'automatically fails'):t}
function fxPop(c,w,k){
  const f=fxWho(c,w),d=EFX[k];if(!d)return;const R=w==='pc'?fxRecs(c.state):(f?fxRecs(f):{}),rec=R[k],nm=fxName(k,c);
  const row=(a,b)=>'<p><span class="k">'+a+'</span><b>'+b+'</b></p>';
  const chg=(d.chg?d.chg(c):[]).map(x=>k.indexOf('c_')===0||k==='fdodge'?fxYou(x,w):x);
  HELP.fxrule={t:nm,h:'<p>'+esc(d.rule||d.sum)+'</p>'+(k==='conc'||rec&&rec.t==='conc'?'<p>'+esc(EFX.conc.rule)+'</p>':'')};
  const who=w==='pc'?'You':f?f.name:'';
  const body='<p class="pxfxkind fk-'+d.k+'">'+pxIco(d.ico)+'<span>'+FX_KIND[d.k]+'</span>'+helpBtn('fxrule','How '+nm+' works')+'</p>'+
    '<p class="pxfxsum">'+esc(k.indexOf('c_')===0?fxYou(d.sum.replace(/^([A-Z])/,m=>m),w):d.sum)+'</p>'+
    (chg.length?'<h3 class="pxh3">What it changes</h3><ul class="pxfxchg">'+chg.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+
    (d.also?'<p class="pxsmall">'+esc(fxYou(d.also,w))+'</p>':'')+
    '<div class="pxscinfo">'+row('On',esc(who))+row('Source',esc((rec&&rec.src)||'Not recorded'))+row('How long',esc(fxDurText(c,w,k,rec,false)||'—'))+'</div>'+
    '<h3 class="pxh3">Ends early</h3><p>'+esc(k.indexOf('c_')===0?fxYou(d.end,w):d.end)+'</p>';
  const el=popOpen({title:nm,body:'<div class="ddtext pxfxpop">'+body+'</div>',foot:'',cls:'pxvpop'});el.dataset.autoclose='1';
}
function fxAllPop(c,w){
  const f=fxWho(c,w);const el=popOpen({title:(w==='pc'?'Your effects':(f?f.name+': effects':'Effects')),body:'<div class="ddtext">'+fxListButtons(c,w)+'</div>',foot:'',cls:'pxqpop'});el.dataset.autoclose='1';
}
(function(){
  const base=pxsAct;
  pxsAct=function(a,ds){
    const c=DM.cur;
    if(a==='popxfx'&&c){fxPop(c,ds.w||'pc',ds.k);return}
    if(a==='popxfxall'&&c){fxAllPop(c,ds.w||'pc');return}
    return base(a,ds);
  };
})();
/* a tap on a tiny badge (on a token or a turn chip) opens that effect instead of the square or the chip */
document.addEventListener('click',e=>{
  const b=e.target&&e.target.closest&&e.target.closest('.pxfxb[data-fx]');if(!b||!DM.cur)return;
  if(VIS.mzSuppress&&Date.now()<VIS.mzSuppress)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(b.dataset.fx==='+')fxAllPop(DM.cur,b.dataset.fxw);else fxPop(DM.cur,b.dataset.fxw,b.dataset.fx);
},true);
/* after each render: fit the header strip; pulses play once */
(function(){
  const base=dmAfterRender;
  dmAfterRender=function(){const r=base.apply(this,arguments);try{pxFxFit();VIS.fxPulse={}}catch(e){}return r};
  window.addEventListener('resize',()=>{try{pxFxFit()}catch(e){}});
})();
