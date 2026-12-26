/* ===== VISUAL LAYER (stage 4a): look and layout only. It reads the game state; it never changes rules, dice or saved data. ===== */
const VIS={mapMode:'',mapSel:null,drawer:false,drawerAnim:false,tab:'status',dscroll:0,cbarCollapsed:false,anim:true,cid:null,seen:0,run:null,timer:null,stop:null,det:{},sec:{},objFor:null,scrollSub:false,focusIn:false};
try{VIS.anim=localStorage.getItem('oathbook.anim')!=='off'}catch(e){}
function visReduced(){try{return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}}
const vfmt=n=>typeof n==='number'?sg(n):String(n);

/* ---------- HP bar (green, then yellow, then red) and orbs ---------- */
function hpLevel(hp,max){const p=max?hp/max:0;return hp<=0?'r':p>0.5?'g':p>0.25?'y':'r'}
function hpBarHTML(hp,max,temp){
  const pct=max?Math.max(0,Math.min(100,Math.round(100*hp/max))):0;
  return '<div class="hpv"><div class="hpnum"><b>'+hp+'/'+max+'</b><span class="small muted">Hit points</span>'+(temp?'<span class="tmpchip">+'+temp+' temporary</span>':'')+'</div>'+
    '<div class="hpbar lv-'+hpLevel(hp,max)+'" role="img" aria-label="'+hp+' of '+max+' hit points"><i style="width:'+pct+'%"></i></div>'+
    (temp?'<div class="hpbar temp" role="img" aria-label="'+temp+' temporary hit points"><i style="width:'+Math.min(100,Math.round(100*temp/Math.max(1,max)))+'%"></i></div>':'')+'</div>';
}
function miniBar(hp,max){return '<span class="hpbar mini lv-'+hpLevel(hp,max)+'" aria-hidden="true"><i style="width:'+(max?Math.max(0,Math.min(100,Math.round(100*hp/max))):0)+'%"></i></span>'}
function visOrbsHTML(c){
  const st=c.state,ch=c.character;
  if(!ch.spellcasting)return '';
  if(!st.slots)return '<div class="orbrow"><span class="lbl">Spell slots</span><span class="small muted">None. Cantrips only (free).</span></div>';
  const left=st.slots.max-st.slots.used;
  const lbl=st.slots.pact?'Pact slots ('+(['','1st','2nd','3rd'][st.slots.lvl||1]||'1st')+' level, back on a short rest)':'1st-level slots';
  return '<div class="orbrow" role="img" aria-label="'+lbl+': '+left+' of '+st.slots.max+' available"><span class="lbl">'+lbl+'</span><span class="orbs">'+
    Array.from({length:st.slots.max},(x,i)=>'<i class="orb'+(i<left?' on':'')+'"></i>').join('')+'</span><b>'+left+'/'+st.slots.max+'</b><span class="small muted">Cantrips are free</span></div>';
}
/* ---------- action icons ---------- */
const VIS_ICO={
 action:'<path d="M5 19L18 6M14 5h5v5M7 13l4 4M5 19l-2 2"/>',
 bonus:'<path d="M13 2L5 13h6l-1 9 8-12h-6z"/>',
 react:'<path d="M12 3l7 3v6c0 4.5-3.5 7.5-7 9-3.5-1.5-7-4.5-7-9V6z"/>',
 move:'<path d="M8 3v10l-4 3v3h14v-3l-7-2.5V3z"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 obj:'<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10M12 9.5V4.5a1.5 1.5 0 0 1 3 0V10M15 10V6.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6.5 7-3 0-4.5-1.5-6-4.2L4 13.5a1.5 1.5 0 0 1 2.6-1.3L9 15"/>'
};
function icoSVG(k){return '<svg class="vico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+VIS_ICO[k]+'</svg>'}
function visEcoHTML(c,mini){
  const cb=c.combat,pc=cb.pc,left=cbMoveLeft(c),tot=cbSpeed(c)+pc.dash,obj=VIS.objFor===pc;
  const t=(k,label,on,sub,tip)=>'<span class="eco2 '+(on?'on':'used')+'" title="'+esc(tip)+'">'+icoSVG(k)+'<b>'+label+'</b><small>'+sub+'</small></span>';
  const o=mini?'<span class="eco2 '+(obj?'used':'on')+'" title="Free object interaction">'+icoSVG('obj')+'<b>Object</b><small>'+(obj?'used':'free')+'</small></span>'
    :'<button type="button" class="eco2 '+(obj?'used':'on')+'" data-act="visobj" aria-pressed="'+obj+'" title="Free object interaction: one per turn, such as drawing a weapon. Tap to mark it used.">'+icoSVG('obj')+'<b>Object</b><small>'+(obj?'used':'free')+'</small></button>';
  return '<div class="ecos2'+(mini?' mini':'')+'" role="group" aria-label="What you can still do this turn">'+
    t('action','Action',!pc.act,pc.act?'used':'ready','Action: attack, cast a spell, dodge, dash, disengage, use an item')+
    t('bonus','Bonus',!pc.bonus,pc.bonus?'used':'ready','Bonus action')+
    t('react','Reaction',!cb.react,cb.react?'used':'ready','Reaction: used on enemy turns, comes back at the start of your turn')+
    t('move','Move',left>0,left+'/'+tot+' ft','Movement left this turn')+o+'</div>';
}
function visFoeTags(f){
  const fx=Object.keys(f.fx).filter(k=>(SPX_NOTE[k]||k==='asleep')&&!['entangled','laugh','charmed','commanded'].includes(k));
  return f.cond.map(cap).concat(fx.map(k=>k==='asleep'?'Asleep':({mocked:'Mocked',bane:'Bane',faerie:'Faerie Fire',guided:'Guided',hexed:'Hexed',trueStrike:'True Strike'}[k]||k))).concat(f.dodge?['Dodging']:[]);
}
function visCurId(c){const cb=c.combat;return cb.cur||(cb.prompt?cb.prompt.foe:cb.order[(cb.turn+1)%cb.order.length].id)}
function visWho(c,curId){const f=curId==='pc'?null:cbFoe(c,curId);return curId==='pc'?'Your turn':f?f.name+'’s turn':''}
function visCombatBar(c){
  const cb=c.combat,st=c.state,curId=visCurId(c),who=visWho(c,curId),me=curId==='pc';
  const turn='<span class="turnnow'+(me?' me':'')+'">'+esc(who)+'</span>';
  if(VIS.cbarCollapsed)return '<div class="cbar collapsed"><button type="button" class="cbhandle" data-act="cbar" aria-expanded="false" aria-label="Open the combat bar">'+turn+visEcoHTML(c,true).replace(/<button/g,'<span').replace(/<\/button>/g,'</span>')+'<span class="grab" aria-hidden="true"></span></button></div>';
  const chips=cb.order.map(o=>{
    const f=o.id==='pc'?null:cbFoe(c,o.id),cur=curId===o.id,hp=f?f.hp:st.hp,mx=f?f.max:st.hpMax;
    const det=f?(cbActive(f)?hp+'/'+mx+' · AC '+f.ac:esc(f.status)):hp+'/'+mx+' · AC '+cbAC(c);
    const tg=f?visFoeTags(f):[];
    return '<span class="cbo-c'+(cur?' cur':'')+(f&&!cbActive(f)?' out':'')+(o.id==='pc'?' me':'')+'" role="listitem"'+(cur?' aria-current="true"':'')+'><span class="cn"><span>'+esc(o.id==='pc'?'You':f.name)+'</span><small>'+o.init+'</small></span>'+miniBar(hp,mx)+'<span class="cdet">'+det+'</span>'+(tg.length?'<span class="ctags">'+esc(tg.join(', '))+'</span>':'')+'</span>';
  }).join('');
  return '<div class="cbar"><div class="cbhead"><b>Round '+Math.max(1,cb.round)+'</b>'+turn+'</div><div class="cbo" role="list" aria-label="Turn order">'+chips+'</div>'+(cb.map?visMapHTML(c):'')+visEcoHTML(c)+
    '<button type="button" class="cbhandle" data-act="cbar" aria-expanded="true" aria-label="Collapse the combat bar"><span class="grab" aria-hidden="true"></span></button></div>';
}

/* ---------- battle map (look only; rules live in k4_map.js) ---------- */
function visTokInit(name){const ws=String(name||'?').trim().split(/\s+/),num=ws.length>1&&/^\d+$/.test(ws[ws.length-1])?ws.pop():'';return (((ws[0]||'?')[0]||'?')+(ws[1]?ws[1][0]:'')).toUpperCase().slice(0,num?1:2)+num}
function visTokHTML(c,id,curId,sel){
  const st=c.state,f=id==='pc'?null:cbFoe(c,id),name=f?f.name:(c.character.name||'You'),hp=f?f.hp:st.hp,mx=f?f.max:st.hpMax,alt=f?(f.alt||0):0,prone=f?f.cond.includes('prone'):st.cond.includes('prone');
  const cls='tok '+(f?'foe':'me')+(curId===id?' cur':'')+(sel&&f===sel?' sel':'')+(f&&f.status!=='active'?' gone':'')+(f&&MON[f.key].fly?' flier':'');
  const face=f?(monHasArt(f.key)?'<span class="tpor">'+monsterSVG(f.key,name)+'</span>':'<b>'+esc(visTokInit(name))+'</b>'):'<span class="tpor">'+portraitSVG(porFromCampaign(c),'head',name)+'</span>';
  return '<span class="'+cls+((f&&!monHasArt(f.key))?'':' haspor')+'" title="'+esc(name+(alt?', flying '+alt+' ft up':'')+(f&&f.status!=='active'?' ('+f.status+')':''))+'">'+face+miniBar(hp,mx)+(alt?'<em class="altb">'+alt+' ft</em>':'')+(prone?'<em class="prb" title="Prone">P</em>':'')+'</span>';
}
function visMapInfo(c,opt,sel){
  const cb=c.combat,st=c.state,my=visCanAct(c);
  if(opt){
    const prov=[...new Set([].concat(...Object.values(opt).map(o=>o.prov)))];
    return '<p><b>Move:</b> tap a highlighted square ('+cbMoveLeft(c)+' ft left'+(st.cond.includes('prone')?', crawling costs double':'')+'). Tap your token again to cancel.</p>'+
      (cb.pc.disengage?'<p class="ok">You disengaged: moving will not provoke opportunity attacks.</p>':prov.length?'<p class="warn">Orange squares take you out of an enemy’s reach: '+esc(prov.join(', '))+' can make an opportunity attack. Disengage first to avoid it.</p>':'');
  }
  if(sel){
    const d=mapD(c,'pc',sel.id),cv=mapCover(c,'pc',sel.id),back=mapCover(c,sel.id,'pc');
    const ws=(c.character.attacks||[]).map(a=>{const w=cbWeapon(c,a.name),ex=w&&cbAtkEx(c,sel,w);if(!w||!ex)return '';return esc(w.name)+': '+(ex.err?'<span class="warn">no ('+(ex.err.indexOf('total cover')>=0?'total cover':ex.err.indexOf('reaches only')>=0?'out of reach':'out of range')+')</span>':'<span class="ok">yes</span>'+(ex.dis.length?' (disadvantage: '+esc(ex.dis.join(', '))+')':''))}).filter(Boolean);
    return '<p><b>'+esc(sel.name)+'</b> · '+d+' ft from you'+(sel.alt?' · flying '+sel.alt+' ft up':'')+' · HP '+sel.hp+'/'+sel.max+' · AC '+sel.ac+'</p>'+
      '<p>Cover from your attacks: <b>'+esc(cv.label)+'</b>'+(cv.lvl===3?' (you cannot target it)':cv.bonus?' (+'+cv.bonus+': AC '+(sel.ac+cv.bonus)+', +'+cv.bonus+' to its Dexterity saves)':'')+' · Your cover from it: '+esc(back.label)+'</p>'+
      (ws.length?'<p>Can you hit it? '+ws.join(' · ')+'</p>':'');
  }
  if(my)return '<p class="muted">Tap your token (gold ring) to move. Tap an enemy for distance and cover.</p>';
  return '';
}
function visMapHTML(c){
  const cb=c.combat,M=cb.map,curId=visCurId(c),my=visCanAct(c);
  if(VIS.mapMode==='move'&&!my)VIS.mapMode='';
  const opt=VIS.mapMode==='move'?cbMapPcOptions(c):null;
  let sel=VIS.mapSel?cbFoe(c,VIS.mapSel):null;if(sel&&sel.status==='fled'){VIS.mapSel=null;sel=null}
  const tokAt={};
  cb.foes.forEach(f=>{if(f.status==='fled'||f.x==null)return;const k=f.y*M.w+f.x;if(f.status==='dead'&&tokAt[k])return;tokAt[k]=visTokHTML(c,f.id,curId,sel)});
  tokAt[M.pc.y*M.w+M.pc.x]=visTokHTML(c,'pc',curId,sel);
  let cells='';
  for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){
    const k=y*M.w+x,ch=M.g[k],o=opt&&opt[k],ob=MAP_OBJ[ch];
    const cls='mc '+(ch==='#'?'twall':ch==='~'?'tdiff':ob?'tobj ob'+ch:'tfloor')+(o?' reach'+(o.prov.length?' prov':''):'');
    const lab=mapName(x,y)+': '+(ch==='#'?'wall':ch==='~'?'difficult terrain':ob?ob.n+' (blocks movement, gives cover)':'open ground')+(o?', move here for '+o.cost+' ft'+(o.prov.length?', provokes '+o.prov.join(', '):''):'');
    cells+='<button type="button" class="'+cls+'" data-act="mapcell" data-x="'+x+'" data-y="'+y+'" aria-label="'+esc(lab)+'">'+(ob?'<i class="og"></i>':'')+(tokAt[k]||'')+(o&&!tokAt[k]?'<small class="mcost">'+o.cost+'</small>':'')+'</button>';
  }
  return '<div class="bmapw"><div class="bmap" role="group" aria-label="Battle map, 10 by 8 squares of 5 feet">'+cells+'</div></div><div class="mapinfo small">'+visMapInfo(c,opt,sel)+
    '<details class="covnote"><summary>Map key and cover rules</summary><p>Each square is 5 ft; diagonals also cost 5 ft. Striped squares are walls (block movement and sight). Dotted squares are difficult terrain (10 ft per square). Low walls, barrels, crates, pillars and trees block movement but give cover. Flying creatures ignore difficult terrain and objects, and show their height in blue.</p><p>'+esc(COVER_NOTE)+'</p></details></div>';
}
function visMapTap(c,x,y){
  const cb=c.combat;if(!cb||!cb.map)return;const who=mapWho(c,x,y),M=cb.map,my=visCanAct(c);
  const deadHere=!who&&cb.foes.find(f=>f.status==='dead'&&f.x===x&&f.y===y);
  if(who==='pc'){VIS.mapMode=my&&VIS.mapMode!=='move'?'move':'';VIS.mapSel=null;render(false);return}
  if(VIS.mapMode==='move'&&!who){
    const err=cbMapPcMove(c,x,y);DM.cuiErr=err;if(!err)VIS.mapMode='';
    cbMapFalls(c);if(c.state.death.dead){cbFinish(c,'dead')}
    dmSave();render(false);return;
  }
  if(who&&who!=='pc'){
    VIS.mapSel=VIS.mapSel===who?null:who;VIS.mapMode='';
    const U=DM.cui||{};if(VIS.mapSel&&['attack','bonus','spell'].includes(U.mode)&&cbActive(cbFoe(c,who))){cbUi('cbpick',{k:'tgt',v:who});return}
    render(false);return;
  }
  if(deadHere){VIS.mapSel=null}
  VIS.mapSel=null;render(false);
}

/* ---------- top bar ---------- */
function visTopBar(c){
  const st=c.state,ac=c.combat?cbAC(c):st.ac,left=st.slots?st.slots.max-st.slots.used:0,pct=st.hpMax?Math.max(0,Math.min(100,Math.round(100*st.hp/st.hpMax))):0;
  const cs=st.cond.map(cap).concat(st.exh?['Exhaustion '+st.exh]:[]);
  if(st.hp===0)cs.unshift(st.death.dead?'Dead':st.death.stable?'Stable':'Dying');
  const scene='Day '+(st.day||1)+' · '+(st.time||'Morning')+(st.loc?' · '+st.loc:'');
  return '<header class="topbar"><div class="trow"><button type="button" class="tbtn" data-act="navexit" aria-label="Save and exit to Home" title="Save and exit to Home"><svg class="vico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+VIS_ICO.back+'</svg></button><button type="button" class="tme" data-act="drawer" aria-label="Open the character menu: '+esc(c.character.name)+', '+esc(porMoodLabel(porMoodFor(c)))+'" title="'+esc(c.character.name)+'"><span class="tmepor">'+portraitSVG(porFromCampaign(c),'head',c.character.name)+'</span><b>'+esc(c.character.name)+'</b></button><div class="scene" title="'+esc(scene)+'">'+esc(scene)+'</div><span id="dmsave" class="tsave">'+esc(DM.saveNote)+'</span></div>'+
    '<div class="trow t2"><span class="thp" role="img" aria-label="'+st.hp+' of '+st.hpMax+' hit points"><b>'+st.hp+'/'+st.hpMax+'</b><span class="hpbar lv-'+hpLevel(st.hp,st.hpMax)+'"><i style="width:'+pct+'%"></i></span></span>'+
    (st.temp?'<span class="tmpchip" title="Temporary hit points">+'+st.temp+' temp</span>':'')+
    (st.slots?'<span class="orbs sm" role="img" aria-label="'+left+' of '+st.slots.max+' spell slots left">'+Array.from({length:st.slots.max},(x,i)=>'<i class="orb'+(i<left?' on':'')+'"></i>').join('')+'</span>':'')+
    '<span class="vac" title="Armor Class"><svg class="vico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+VIS_ICO.react+'</svg><b>'+ac+'</b></span>'+
    (cs.length?'<span class="tag warn" title="'+esc(cs.join(', '))+'">'+esc(cs[0])+(cs.length>1?' +'+(cs.length-1):'')+'</span>':'')+'</div></header>';
}

/* ---------- drawer / bottom sheet ---------- */
const VIS_TABS=[['status','Status'],['inv','Inventory'],['wpn','Weapons'],['spl','Spells'],['feat','Features'],['jour','Journal']];
function visHDRow(c){
  const st=c.state,ch=c.character,hdLeft=st.hd.max-st.hd.used;
  return '<div class="dmrow"><span class="lbl">Hit dice</span><span>'+hdLeft+'/'+st.hd.max+' '+esc(st.hd.die)+'</span></div>'+
    (st.rest?'<p class="small">Short rest: '+(hdLeft&&st.hp<st.hpMax?'<button type="button" class="btn sm" data-act="dmhd"'+(DM.busy?' disabled':'')+'>Spend a hit die ('+esc(st.hd.die)+' '+sg(ch.abilityScores.con.modifier)+')</button>':'<span class="muted">'+(hdLeft?'you are at full HP':'no hit dice left')+'</span>')+'</p>':'');
}
function visDrawerPor(c){ /* portrait at the top of the Status tab; the expression follows HP and the fight result */
  const ch=c.character,pp=porFromCampaign(c),m=pp.mood;
  return '<div class="dpor"><span class="dporimg">'+portraitSVG(pp,'bust',porLabel(pp)+'. '+porMoodLabel(m))+'</span><div class="dporinfo"><b>'+esc(ch.name)+'</b><span class="small muted">'+esc(ch.race+' '+ch.class)+'</span><span class="tag'+(m==='normal'?'':m==='win'?' ok':' warn')+'">'+esc(porMoodLabel(m))+'</span>'+porSaveBtn(' data-src="camp"')+'</div></div>';
}
function visDrawerHTML(c){
  if(!VIS.drawer)return '';
  const ch=c.character,tabs=VIS_TABS.filter(t=>t[0]!=='spl'||ch.spellcasting);
  if(!tabs.some(t=>t[0]===VIS.tab))VIS.tab='status';
  const body={status:()=>visDrawerPor(c)+hpBarHTML(c.state.hp,c.state.hpMax,c.state.temp)+visHDRow(c)+visStatusBody(c),inv:()=>visInvBody(c),wpn:()=>visWeaponsBody(c),spl:()=>visSpellsBody(c),feat:()=>visFeatBody(c),jour:()=>visJournalBody(c)}[VIS.tab]();
  const on=VIS.drawerAnim?'':' on';
  return '<div class="dback'+on+'" data-act="drawerclose"></div><aside class="drawer'+(VIS.drawerAnim?'':' open')+'" role="dialog" aria-modal="true" aria-label="Character menu">'+
    '<div class="dhead"><b>'+esc(ch.name)+'</b><span class="small muted grow">'+esc(ch.race+' '+ch.class+' '+ch.level)+'</span><button type="button" class="btn sm" data-act="dicetoggle" aria-pressed="'+VIS.anim+'" title="Turn the dice animation on or off">Dice animation: '+(VIS.anim?'on':'off')+'</button><button type="button" class="btn sm primary" data-act="drawerclose" id="dclose" aria-label="Close the menu">Close</button></div>'+
    '<div class="dexit"><button type="button" class="btn sm" data-act="navexit">'+navIco('home')+' Save and exit to Home</button></div>'+
    '<div class="dtabs" role="tablist">'+tabs.map(t=>'<button type="button" role="tab" class="dtab" data-act="dtab" data-k="'+t[0]+'" aria-selected="'+(VIS.tab===t[0])+'">'+t[1]+'</button>').join('')+'</div>'+
    '<div class="dbody" id="dbody">'+body+'</div></aside>';
}
function visViewport(){
  const vv=window.visualViewport,h=vv?vv.height:window.innerHeight;
  document.documentElement.style.setProperty('--appvh',Math.round(h)+'px');
  if(document.body&&document.body.classList.contains('shell')){try{window.scrollTo(0,0)}catch(e){}const l=document.getElementById('dmlog');if(l)l.scrollTop=l.scrollHeight}
}
/* ---------- dice: parse the app's own roll line and show it with dice shapes ---------- */
function dieShape(n){
  switch(n){
    case 4:return '<polygon points="20,4 37,34 3,34"/>';
    case 6:return '<rect x="6" y="6" width="28" height="28" rx="5"/>';
    case 8:return '<polygon points="20,2 36,20 20,38 4,20"/>';
    case 10:return '<polygon points="20,2 36,16 20,38 4,16"/>';
    case 12:return '<polygon points="20,3 36,15 30,35 10,35 4,15"/>';
    case 20:return '<polygon points="20,2 36,11 36,29 20,38 4,29 4,11"/><polyline class="in" points="20,9 30,27 10,27 20,9"/>';
    default:return '<rect x="6" y="6" width="28" height="28" rx="5"/>';
  }
}
function dieSVG(n,v,cls){
  const known=[4,6,8,10,12,20].includes(n);
  return '<svg class="die sz'+(known?n:6)+' '+(cls||'')+'" data-n="'+n+'" viewBox="0 0 40 40" role="img" aria-label="d'+n+' rolled '+v+'">'+dieShape(n)+'<text x="20" y="'+(n===4?27:21)+'" text-anchor="middle" dominant-baseline="central">'+v+'</text></svg>';
}
function rollParse(text){
  text=String(text||'');
  const re=/(\d*)d(\d+)(?: with (advantage|disadvantage)(?: \([^)]*\))?)?\s*\[([\d,\s]+)\](?:,? (?:keeps|kept) (\d+))?/g,toks=[];let m;
  while((m=re.exec(text))){
    if(m.index>0&&/[A-Za-z]/.test(text[m.index-1]))continue;
    const die=+m[2],vals=m[4].split(',').map(x=>+x.trim()).filter(x=>x>0);
    if(!vals.length||die<2||die>100)continue;
    let kept=m[5]?+m[5]:null;
    if(kept==null&&m[3])kept=m[3]==='advantage'?Math.max.apply(null,vals):Math.min.apply(null,vals);
    toks.push({s:m.index,e:m.index+m[0].length,die,vals,mode:m[3]||'',kept});
  }
  const groups=[];
  for(let i=0;i<toks.length;){
    const g=[toks[i]];let j=i;
    while(toks[j+1]&&!/[=().,→:]/.test(text.slice(toks[j].e,toks[j+1].s))){g.push(toks[j+1]);j++}
    const first=g[0],last=g[g.length-1],tail=text.slice(last.e,toks[j+1]?toks[j+1].s:text.length);
    const sum=g.reduce((a,t)=>a+(t.kept!=null&&t.vals.length>1&&t.mode?t.kept:t.vals.reduce((x,y)=>x+y,0)),0);
    let total=null,mod=0;
    const eq=tail.match(/^[^=.→;]{0,90}?=\s*(\d+)/);
    if(eq){total=+eq[1];mod=total-sum}
    else{const m2=tail.match(/^\s*(?:\(Lucky[^)]*\))?\s*([+-])\s*(\d+)/);if(m2){mod=(m2[1]==='-'?-1:1)*(+m2[2]);total=sum+mod}}
    const dice=[];let nat='';
    g.forEach(t=>t.vals.forEach((v,k)=>{
      let cls='';
      if(t.mode&&t.kept!=null&&t.vals.length>1){const ki=t.vals.indexOf(t.kept);cls=k===ki?'kept':'drop'}
      const isKept=!t.mode||cls==='kept';
      if(t.die===20&&isKept&&!nat){if(v===20){nat='nat20';cls+=' nat20'}else if(v===1){nat='nat1';cls+=' nat1'}}
      dice.push({n:t.die,v,cls:cls.trim()});
    }));
    const pre=text.slice(Math.max(0,first.s-40),first.s);
    let label='';const lm=pre.match(/([A-Z][A-Za-z' ]{0,24}?) \d+ \($/);if(lm)label=lm[1];else if(/Damage $/.test(pre))label='Damage';
    const kv=[];g.forEach(t=>{if(t.mode&&t.kept!=null&&t.vals.length>1)kv.push(t.kept);else t.vals.forEach(v=>kv.push(v))});
    groups.push({dice,kv,mod,total,nat,label,mode:g[0].mode});
    i=j+1;
  }
  return groups;
}
function rollFormula(g){
  if(g.total==null)return '';
  const parts=g.kv.join(' + ')+(g.mod>0?' + '+g.mod:g.mod<0?' − '+Math.abs(g.mod):'');
  if(g.kv.length===1&&g.mod===0)return '<b>'+g.total+'</b>';
  return parts+' = <b>'+g.total+'</b>';
}
function rollHTML(text){
  const gs=rollParse(text);if(!gs.length)return '';
  return '<div class="dgroups">'+gs.map(g=>'<div class="dgroup'+(g.nat?' '+g.nat:'')+'">'+(g.label?'<span class="dlab">'+esc(g.label)+'</span>':'')+
    '<div class="dtray">'+g.dice.map(d=>dieSVG(d.n,d.v,d.cls)).join('')+'</div>'+
    '<div class="dform">'+rollFormula(g)+(g.mode?' <span class="small muted">'+(g.mode==='advantage'?'advantage: kept the higher':'disadvantage: kept the lower')+'</span>':'')+
    (g.nat==='nat20'?' <span class="nbadge good">Natural 20!</span>':g.nat==='nat1'?' <span class="nbadge bad">Natural 1</span>':'')+'</div></div>').join('')+'</div>';
}
function visRollEntry(e,i){
  const dice=rollHTML(e.text);
  return '<div class="dme roll'+(dice?' hasdice':'')+'" data-i="'+i+'">'+dice+'<div class="rolltxt"><span class="d20" aria-hidden="true">d20</span><span>'+esc(e.text)+'</span></div>'+(dice?'<button type="button" class="skipdice" data-act="diceskip">Skip animation</button>':'')+'</div>';
}

/* the animation only shows numbers the app already rolled; the real number is in the page from the start */
function visAnimate(c){
  const log=document.getElementById('dmlog');
  if(VIS.cid!==c.id){VIS.cid=c.id;VIS.seen=c.log.length;return}
  const from=VIS.seen;VIS.seen=c.log.length;
  if(!log||!VIS.anim||visReduced()||c.log.length<=from)return;
  visFinish();
  const els=[].slice.call(log.querySelectorAll('.dme.roll[data-i]')).filter(e=>+e.dataset.i>=from&&e.querySelector('svg.die')).slice(-4);
  if(!els.length)return;
  const dice=[];
  els.forEach(el=>{el.classList.add('rolling');[].forEach.call(el.querySelectorAll('svg.die'),(s,k)=>{s.style.animationDelay=(k%6*45)+'ms';s.classList.add('tumble');const t=s.querySelector('text');dice.push({s,t,fin:t.textContent,n:+s.getAttribute('data-n')||6})})});
  VIS.run={els,dice};let tick=0;
  VIS.timer=setInterval(()=>{tick++;dice.forEach((d,k)=>{d.t.textContent=((tick*5+k*3)%d.n)+1})},75);
  VIS.stop=setTimeout(visFinish,1000);
  log.scrollTop=log.scrollHeight;
}
function visFinish(){
  if(VIS.timer){clearInterval(VIS.timer);VIS.timer=null}
  if(VIS.stop){clearTimeout(VIS.stop);VIS.stop=null}
  const r=VIS.run;VIS.run=null;if(!r)return;
  r.dice.forEach(d=>{d.t.textContent=d.fin;d.s.classList.remove('tumble');d.s.classList.add('land')});
  r.els.forEach(el=>el.classList.remove('rolling'));
}
function visAfter(){
  const c=DM.cur;if(!c)return;
  visAnimate(c);
  const db=document.getElementById('dbody');if(db&&VIS.dscroll)db.scrollTop=VIS.dscroll;
  if(VIS.drawer&&VIS.drawerAnim){const go=()=>{VIS.drawerAnim=false;const d=document.querySelector('.drawer'),b=document.querySelector('.dback');if(d)d.classList.add('open');if(b)b.classList.add('on');const x=document.getElementById('dclose');if(x&&x.focus)try{x.focus({preventScroll:true})}catch(e){}};
    if(window.requestAnimationFrame)requestAnimationFrame(()=>requestAnimationFrame(go));else setTimeout(go,30)}
  if(VIS.scrollSub){VIS.scrollSub=false;const el=document.querySelector('.cbsub');if(el&&el.scrollIntoView)el.scrollIntoView({block:'nearest',behavior:'smooth'})}
  if(VIS.focusIn){VIS.focusIn=false;const t=document.getElementById('dmin');if(t){if(t.scrollIntoView)t.scrollIntoView({block:'nearest'});t.focus()}}
}

/* ---------- expandable panels ---------- */
const VIS_COND={
 blinded:'You cannot see. Your attacks have disadvantage and attacks against you have advantage.',
 charmed:'You cannot attack the charmer. The charmer has advantage on social checks against you.',
 deafened:'You cannot hear and automatically fail checks that need hearing.',
 frightened:'Disadvantage on ability checks and attacks while the source of fear is in sight. You cannot willingly move closer to it.',
 grappled:'Your speed is 0.',
 incapacitated:'You cannot take actions or reactions.',
 invisible:'Attacks against you have disadvantage and your attacks have advantage.',
 paralyzed:'You cannot move, act or speak. You fail Strength and Dexterity saves. Attacks against you have advantage, and hits from within 5 feet are critical hits.',
 petrified:'You are turned to stone: you cannot act, and you resist all damage.',
 poisoned:'Disadvantage on attack rolls and ability checks.',
 prone:'You can only crawl, or stand up using half your movement. Your attacks have disadvantage. Melee attacks against you have advantage, ranged attacks against you have disadvantage.',
 restrained:'Your speed is 0. Your attacks and Dexterity saves have disadvantage. Attacks against you have advantage.',
 stunned:'You cannot act or move. You fail Strength and Dexterity saves. Attacks against you have advantage.',
 unconscious:'You cannot act, move or speak, and you fall prone. You fail Strength and Dexterity saves. Attacks against you have advantage, and hits from within 5 feet are critical hits.'
};
const VIS_EXH=['Disadvantage on ability checks','Speed halved','Disadvantage on attack rolls and saving throws','Hit point maximum halved','Speed reduced to 0','Death'];
function visRow(key,main,detail,extra){
  const on=!!VIS.det[key];
  return '<div class="irow'+(on?' open':'')+'"><div class="ihead"><button type="button" class="ibtn" data-act="visdet" data-k="'+esc(key)+'" aria-expanded="'+on+'">'+main+'<span class="chev" aria-hidden="true"></span></button>'+(extra||'')+'</div>'+(on?'<div class="idet">'+detail+'</div>':'')+'</div>';
}
function visStatusBody(c){
  const ch=c.character,st=c.state,cb=c.combat,ac=cb?cbAC(c):st.ac,spd=cb?cbSpeed(c):ch.speed;
  let h='<div class="stats4">'+[['Armor Class',ac],['Initiative',vfmt(ch.initiative)],['Speed',spd+' ft'],['Proficiency',vfmt(ch.proficiencyBonus)],['Passive Perception',ch.passivePerception],['Level · XP','Lv '+ch.level+' · '+(st.xp||0)+' XP']].map(x=>'<div class="vstat"><span class="lbl">'+x[0]+'</span><b>'+esc(x[1])+'</b></div>').join('')+'</div>';
  h+='<h4>Conditions</h4>';
  const cs=st.cond.map(x=>[cap(x),VIS_COND[x]||'']);if(st.exh)cs.push(['Exhaustion '+st.exh,VIS_EXH.slice(0,st.exh).join('; ')+'.']);
  h+=cs.length?cs.map(x=>'<div class="cond"><b class="warn">'+esc(x[0])+'</b><span class="small">'+esc(x[1])+'</span></div>').join(''):'<p class="small muted">None right now.</p>';
  h+='<h4>Ability scores</h4><div class="grid2">'+ABIL.map(a=>{const s=ch.abilityScores[a],sv=ch.savingThrows[a];
    return visRow('ab:'+a,'<span class="rn"><b>'+a.toUpperCase()+'</b> '+s.score+'</span><span class="vv">'+sg(s.modifier)+'</span>',
      esc(ABN[a])+' '+s.score+', modifier '+sg(s.modifier)+'. Saving throw '+sg(sv.bonus)+(sv.proficient?' (proficient)':'')+'. Skills: '+esc(SKILLS.filter(k=>k[1]===a).map(k=>k[0]).join(', ')||'none')+'.')}).join('')+'</div>';
  h+='<h4>Saving throws</h4><div class="grid2">'+ABIL.map(a=>{const sv=ch.savingThrows[a];
    return visRow('sv:'+a,'<span class="rn">'+(sv.proficient?'<i class="pdot" title="Proficient"></i>':'<i class="pdot off"></i>')+a.toUpperCase()+'<small> '+esc(ABN[a])+'</small></span><span class="vv">'+sg(sv.bonus)+'</span>',
      esc(ABN[a])+' saving throw: '+sg(ch.abilityScores[a].modifier)+' from the ability'+(sv.proficient?' and '+sg(ch.proficiencyBonus)+' proficiency':', no proficiency')+' = '+sg(sv.bonus)+'.')}).join('')+'</div>';
  h+='<h4>Skills <span class="small muted">(● = proficient)</span></h4><div class="grid2">'+SKILLS.map(k=>{const s=ch.skills[k[0]];if(!s)return '';
    return visRow('sk:'+k[0],'<span class="rn">'+(s.expertise?'<i class="pdot ex" title="Expertise"></i>':s.proficient?'<i class="pdot" title="Proficient"></i>':'<i class="pdot off"></i>')+esc(k[0])+'<small> '+k[1].toUpperCase()+'</small></span><span class="vv">'+sg(s.bonus)+'</span>',
      esc(k[0])+' ('+esc(ABN[k[1]])+'): '+sg(ch.abilityScores[k[1]].modifier)+' from the ability'+(s.expertise?' and '+sg(2*ch.proficiencyBonus)+' expertise':s.proficient?' and '+sg(ch.proficiencyBonus)+' proficiency':', not proficient')+' = '+sg(s.bonus)+'.')}).join('')+'</div>';
  return h;
}
function visItemInfo(c,name){
  const n=String(name).toLowerCase().trim(),eq=(c.character.equipment||[]).find(e=>String(e.name).toLowerCase()===n),b=[];
  const w=WEAP[n]||WEAP[n.replace(/s$/,'')],a=ARMOR[n];
  if(w)b.push('Weapon ('+w.cat+', '+(w.rng==='R'?'ranged':'melee')+'): '+w.die+' '+w.dtype+' damage'+(w.props?'. Properties: '+w.props:'')+'.');
  if(a)b.push('Armor ('+a.kind+'): base AC '+a.base+(a.dex==='full'?' + your Dexterity modifier':a.dex==='max2'?' + Dexterity modifier (max +2)':', no Dexterity bonus')+(a.str?'. Needs Strength '+a.str:'')+(a.stealth?'. Disadvantage on Stealth':'')+'.');
  if(n==='shield')b.push('Shield: +2 AC while you carry it.');
  if(/potion of healing/.test(n))b.push('Heals 2d4 + 2 HP. In a fight, use it with the Use item button.');
  if(!b.length&&eq&&eq.type)b.push('Type: '+eq.type+'.');
  return b.join(' ')||'An item from your pack. The Dungeon Master describes what it does when you use it.';
}
function visInvBody(c){
  const st=c.state;
  return '<div class="coins"><span class="coin" aria-hidden="true"></span><b>'+st.gp+'</b> gp</div>'+(st.inv.length?st.inv.map(i=>visRow('inv:'+i.name,'<span class="rn">'+esc(i.name)+'</span><span class="vv">'+(i.qty>1?'x'+i.qty:'')+'</span>',esc(visItemInfo(c,i.name))+(i.qty>1?' You have '+i.qty+'.':''))).join(''):'<p class="small muted">Your pack is empty.</p>');
}
function visCanAct(c){const cb=c.combat;return !!(cb&&cb.cur==='pc'&&!cb.prompt&&!DM.busy&&cbCanAct(c))}
function visWeaponsBody(c){
  const list=c.character.attacks||[];if(!list.length)return '<p class="small muted">No weapons.</p>';
  return list.map(a=>{
    const w=WEAP[String(a.name).toLowerCase()],can=visCanAct(c)&&!c.combat.pc.act;
    const info=(w?esc(w.cat+' '+(w.rng==='R'?'ranged':'melee')+' weapon'+(w.props?': '+w.props:''))+'. ':a.name==='Unarmed Strike'?'Punches, kicks and headbutts. ':'')+'Attack roll d20 '+sg(a.attackBonus)+'. Damage '+esc(a.damage)+'.';
    const btn=c.combat?'<button type="button" class="btn sm cast" data-act="cbatk" data-w="'+esc(a.name)+'"'+(can?'':' disabled title="'+(visCanAct(c)?'Action already used':'Only on your turn')+'"')+'>Attack</button>':'';
    return visRow('wp:'+a.name,'<span class="rn"><b>'+esc(a.name)+'</b></span><span class="vv">'+sg(a.attackBonus)+' · '+esc(a.damage)+'</span>',info,btn);
  }).join('');
}
function visSpellText(raw){
  const i=dmSpellInfo(raw);let eff='';
  switch(i.k){
    case 'atk':eff='Spell attack ('+(i.r||'ranged')+'): '+i.d+' '+i.dt+' damage'+(i.fx==='guided'?'. The next attack against the target has advantage':'')+'.';break;
    case 'save':eff=ABN[i.save]+' saving throw'+(i.d?': '+i.d+' '+i.dt+' damage'+(i.half?' (half on a success)':''):'')+(SPX_NOTE[i.fx]?'. On a failure: '+SPX_NOTE[i.fx]:'')+(i.multi>1?'. Up to '+i.multi+' targets':'')+'.';break;
    case 'heal':eff='Heals '+i.d+' + your spellcasting modifier.';break;
    case 'temp':eff='Gives you '+i.d+' temporary hit points.';break;
    case 'buff':eff=SPX_BUFF[i.fx]||'A helpful effect on you.';break;
    case 'mark':eff=SPX_NOTE[i.fx]||'Marks a target.';break;
    case 'missile':eff='Up to three darts of 1d4 + 1 force damage. They never miss.';break;
    case 'sleep':eff='5d8 hit points of creatures fall asleep, weakest first.';break;
    case 'react':eff=i.name==='Shield'?'Reaction: +5 AC until your next turn.':'Reaction: a creature that just hurt you makes a Dexterity save or takes 2d10 fire damage.';break;
    default:eff='Story effect only. The app tracks no numbers for this spell, so tell the Dungeon Master how you use it.';
  }
  const when=i.t==='bonus'?'Bonus action':i.t==='reaction'?'Reaction':'Action';
  return when+(i.conc?' · concentration':'')+'. '+eff;
}
function visSpellsBody(c){
  const sp=c.character.spellcasting,st=c.state;if(!sp)return '<p class="small muted">This character does not cast spells.</p>';
  const row=(raw,lv,prepared)=>{
    const i=dmSpellInfo(raw);let why='';
    if(c.ended)why='The campaign has ended';
    else if(c.combat){if(!visCanAct(c))why='Only on your turn';else{const chk=cbCastCheck(c,raw);if(chk.err)why=chk.err}}
    else if(DM.busy||DM.ai!=='on')why='The Dungeon Master is busy';
    else if(lv>0&&!cbSlotFree(c))why='No spell slots left';
    if(prepared===false)why='Not prepared today';
    const btn='<button type="button" class="btn sm cast" data-act="cbcast" data-s="'+esc(raw)+'"'+(why?' disabled title="'+esc(why)+'"':'')+'>Cast</button>';
    return visRow('sp:'+raw,'<span class="rn"><b>'+esc(i.name)+'</b></span><span class="vv">'+(lv?'uses 1 slot':'free')+'</span>',esc(visSpellText(raw))+(why?' <span class="warn small">('+esc(why)+')</span>':'')+(c.combat?'':' <span class="small muted">Outside a fight, Cast writes the spell into your message box.</span>'),btn);
  };
  let h='<div class="stats4"><div class="vstat"><span class="lbl">Spell ability</span><b>'+esc(ABN[sp.ability]||sp.ability)+'</b></div><div class="vstat"><span class="lbl">Save DC</span><b>'+sp.saveDC+'</b></div><div class="vstat"><span class="lbl">Spell attack</span><b>'+vfmt(sp.attackBonus)+'</b></div></div>';
  h+='<h4>Cantrips <span class="small muted">(no slot needed)</span></h4>'+((sp.cantrips||[]).length?sp.cantrips.map(n=>row(n,0)).join(''):'<p class="small muted">None.</p>');
  h+='<h4>1st level</h4>'+visOrbsHTML(c)+((sp.firstLevelSpells||[]).length?sp.firstLevelSpells.map(s=>row(s.name,1,s.prepared)).join(''):'<p class="small muted">No 1st-level spells.</p>');
  return h;
}
function visFeatBody(c){
  const fs=c.character.features||[];
  return cbStatusHTML(c)+(fs.length?fs.map(f=>visRow('ft:'+f.name,'<span class="rn"><b>'+esc(f.name)+'</b></span><span class="vv">'+esc(f.source||'')+'</span>',esc(f.text||'No description.'))).join(''):'<p class="small muted">No features.</p>');
}
function visJournalBody(c){
  const st=c.state;let h='';
  h+='<div class="dmrow"><span class="lbl">Day and time</span><span>Day '+(st.day||1)+', '+esc(st.time||'Morning')+'</span></div>';
  h+='<div class="dmrow"><span class="lbl">Location</span><span>'+esc(st.loc||'Not set yet')+'</span></div>';
  if(st.clocks&&st.clocks.length)h+='<div><span class="lbl">Growing threats</span>'+st.clocks.map(k=>'<div class="clock"><span class="small">'+esc(k.title)+(k.filled>=k.size?' <b class="warn">(has come to pass)</b>':'')+'</span><span class="segs" aria-label="'+k.filled+' of '+k.size+'">'+Array.from({length:k.size},(x,i)=>'<i class="'+(i<k.filled?'on':'')+'"></i>').join('')+'</span></div>').join('')+'</div>';
  if(st.npcs&&st.npcs.length)h+='<div><span class="lbl">People met</span><ul class="dmq">'+st.npcs.map(n=>'<li><b>'+esc(n.name)+'</b>'+(n.attitude?' <span class="small muted">'+esc(n.attitude)+'</span>':'')+'</li>').join('')+'</ul></div>';
  if(st.choices&&st.choices.length)h+='<details class="small"><summary>Key choices ('+st.choices.length+')</summary><ul class="dmq">'+st.choices.map(x=>'<li>Day '+x.day+': '+esc(x.text)+'</li>').join('')+'</ul></details>';
  h+='<div><span class="lbl">Quest log</span>'+(st.quests.length?'<ul class="dmq">'+st.quests.map(q=>'<li class="'+q.status+'"><b>'+esc(q.title)+'</b>'+(q.status!=='active'?' <span class="small">('+(q.status==='done'?'completed':'failed')+')</span>':'')+(q.note?'<br><span class="small muted">'+esc(q.note)+'</span>':'')+'</li>').join('')+'</ul>':'<p class="small muted">No quests yet</p>')+'</div>';
  if(c.summary)h+='<details class="small"><summary>Story so far</summary><p class="muted">'+esc(c.summary)+'</p></details>';
  return h;
}
function visAct(a,ds){
  const c=DM.cur;DM.cui=DM.cui||{};
  if(a==='visdet'){VIS.det[ds.k]=!VIS.det[ds.k];render(false);return}
  if(a==='drawer'){VIS.drawer=true;VIS.drawerAnim=true;VIS.dscroll=0;render(false);return}
  if(a==='drawerclose'){VIS.drawer=false;VIS.drawerAnim=false;render(false);return}
  if(a==='dtab'){VIS.tab=ds.k;VIS.dscroll=0;render(false);return}
  if(a==='cbar'){VIS.cbarCollapsed=!VIS.cbarCollapsed;render(false);return}
  if(a==='mapcell'){if(c&&c.combat)visMapTap(c,+ds.x,+ds.y);return}
  if(a==='visobj'){if(c&&c.combat)VIS.objFor=VIS.objFor===c.combat.pc?null:c.combat.pc;render(false);return}
  if(a==='diceskip'){visFinish();return}
  if(a==='dicetoggle'){VIS.anim=!VIS.anim;try{localStorage.setItem('oathbook.anim',VIS.anim?'on':'off')}catch(e){}visFinish();render(false);return}
  if(!c)return;
  if(a==='cbcast'){
    if(c.combat){if(!visCanAct(c))return;DM.cui={mode:'spell',spell:ds.s,targets:[],sit:'normal'};DM.cuiErr='';VIS.scrollSub=true;VIS.drawer=false}
    else{if(DM.busy||DM.ai!=='on')return;DM.draft='I cast '+dmSpellInfo(ds.s).name+'.';VIS.focusIn=true;VIS.drawer=false}
    render(false);return;
  }
  if(a==='cbatk'){if(!visCanAct(c))return;DM.cui={mode:'attack',weapon:ds.w,sit:'normal',targets:[]};DM.cuiErr='';VIS.scrollSub=true;VIS.drawer=false;render(false);return}
}
document.addEventListener('toggle',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.sec)VIS.sec[t.dataset.sec]=t.open},true);

document.addEventListener('scroll',e=>{if(e.target&&e.target.id==='dbody')VIS.dscroll=e.target.scrollTop},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&VIS.drawer){VIS.drawer=false;VIS.drawerAnim=false;render(false)}});
if(window.visualViewport){window.visualViewport.addEventListener('resize',visViewport);window.visualViewport.addEventListener('scroll',()=>{if(document.body.classList.contains('shell')){try{window.scrollTo(0,0)}catch(e){}}})}
window.addEventListener('resize',visViewport);visViewport();
