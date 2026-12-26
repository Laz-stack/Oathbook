/* ===== PLAY SCREEN (revamp step 2C): top bar, narration, footer with quick buttons, drawer / docked panel, pixel dice =====
   Look, layout and structure only. Every button still runs the same action as before (dmsend, dmroll, dmskip,
   dmretry, dmstop, navexit, drawer, dtab, cbcast, porsave ...). The quick buttons only write a sentence into
   the message box, the same way the menu's Cast button already did; nothing is sent until you tap Send.
   The combat bar, battle map and combat footer (dmCombatHTML) are not changed here. */
Object.assign(PX_ICO,{
  menu:['.........','#########','#########','.........','#########','#########','.........','#########','#########'],
  house:['....#....','...###...','..#####..','.#######.','#########','.#######.','.##...##.','.##...##.','.##...##.'],
  eye:['.........','..#####..','.#.....#.','#..###..#','#..#.#..#','#..###..#','.#.....#.','..#####..','.........'],
  fire:['....#....','...##....','...###...','..####.#.','..######.','.#######.','.##.#.##.','#.#####.#','.#.....#.'],
  send:['#........','###......','#####....','#######..','#########','#######..','#####....','###......','#........']
});

/* ---------- small helpers ---------- */
function pxSpk(name){let h=0;const s=String(name).toLowerCase().trim();for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h%6}
function pxSegHp(hp,mx){ /* segmented pixel HP bar; keeps the green / yellow / red levels */
  const n=10,on=hp<=0||!mx?0:Math.max(1,Math.min(n,Math.round(n*hp/mx)));
  return '<span class="px-hp hpbar lv-'+hpLevel(hp,mx)+'" aria-hidden="true">'+Array.from({length:n},(x,i)=>'<i'+(i<on?'':' class="off"')+'></i>').join('')+'</span>';
}
function pxDockOn(){try{return !!(window.matchMedia&&window.matchMedia('(min-width:1100px)').matches)}catch(e){return false}}
function pxStrip(h){const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ').trim()}

/* ---------- 1. top bar ---------- */
function visTopBar(c){
  const st=c.state,ch=c.character,ac=c.combat?cbAC(c):st.ac,left=st.slots?st.slots.max-st.slots.used:0;
  const cs=st.cond.map(cap).concat(st.exh?['Exhaustion '+st.exh]:[]);
  if(st.hp===0)cs.unshift(st.death.dead?'Dead':st.death.stable?'Stable':'Dying');
  const scene='Day '+(st.day||1)+' · '+(st.time||'Morning')+(st.loc?' · '+st.loc:'');
  const mood=porMoodLabel(porMoodFor(c));
  const porAct=VIS.docked?' data-act="dtab" data-k="status"':' data-act="drawer"';
  return '<header class="topbar pxp pxtop"><div class="pxtrow">'+
    '<button type="button" class="tme pxtpor"'+porAct+' aria-label="Open the character menu: '+esc(ch.name)+', '+esc(mood)+'" title="'+esc(ch.name)+'"><span class="tmepor">'+portraitSVG(porFromCampaign(c),'head',ch.name)+'</span></button>'+
    '<div class="pxtmid"><div class="pxtname"><b>'+esc(ch.name)+'</b><span class="pxlvl"><span class="k">LV</span> '+(ch.level||1)+'</span></div>'+
    '<div class="pxtstats"><span class="thp px-stat" role="img" aria-label="'+st.hp+' of '+st.hpMax+' hit points"><span class="k">HP</span>'+pxSegHp(st.hp,st.hpMax)+'<b>'+st.hp+'/'+st.hpMax+'</b></span>'+
    (st.temp?'<span class="tmpchip" title="Temporary hit points">+'+st.temp+' temp</span>':'')+
    (st.slots?'<span class="orbs sm" role="img" aria-label="'+left+' of '+st.slots.max+' spell slots left">'+Array.from({length:st.slots.max},(x,i)=>'<i class="orb'+(i<left?' on':'')+'"></i>').join('')+'</span>':'')+
    '<span class="vac px-stat" title="Armor Class"><span class="k">AC</span><b>'+ac+'</b></span>'+
    (cs.length?'<span class="tag warn" title="'+esc(cs.join(', '))+'">'+esc(cs[0])+(cs.length>1?' +'+(cs.length-1):'')+'</span>':'')+'</div></div>'+
    (VIS.docked?'':'<button type="button" class="pxtbtn round" data-act="drawer" aria-label="Open the character menu" aria-haspopup="dialog" title="Character menu">'+pxIco('menu')+'</button>')+
    '<button type="button" class="pxtbtn" data-act="navexit" aria-label="Save and exit to Home" title="Save and exit to Home">'+pxIco('house')+'</button></div>'+
    '<div class="pxscene"><span class="scene" title="'+esc(scene)+'">'+esc(scene)+'</span><span id="dmsave" class="tsave">'+esc(DM.saveNote)+'</span></div></header>';
}

/* ---------- 2. narration ---------- */
function dmNarrHTML(t){
  return String(t).split(/\n+/).map(x=>x.trim()).filter(Boolean).map(line=>{
    const m=line.match(/^([A-Z][A-Za-z'.\- ]{0,38}):\s*(["“].*)$/);
    if(m)return '<p class="say spk'+pxSpk(m[1])+'"><b>'+esc(m[1].trim())+'</b><span>'+dmFx(esc(m[2]))+'</span></p>';
    return '<p>'+dmFx(esc(line))+'</p>';
  }).join('');
}
function dmEntryHTML(e,i){
  if(e.role==='player')return '<div class="dme pl"><span class="lbl">You</span>'+dmParas(e.text)+'</div>';
  if(e.role==='roll')return visRollEntry(e,i);
  if(e.role==='sys')return '<div class="dme sys">'+esc(e.text)+'</div>';
  if(e.foe)return '<div class="dme foe">'+dmNarrHTML(e.text)+'</div>';
  let h='<div class="dme dm">'+(e.header?'<div class="dmhdr">'+esc(e.header)+'</div>':'')+'<span class="lbl">Dungeon Master</span>'+dmNarrHTML(e.text);
  if((e.applied&&e.applied.length)||(e.rejected&&e.rejected.length)){
    h+='<div class="dmchg">'+(e.applied||[]).map(t=>'<span class="ok">'+esc(t)+'</span>').join('')+(e.rejected||[]).map(t=>'<span class="warn">Not applied: '+esc(t)+'</span>').join('')+'</div>';
  }
  return h+'</div>';
}
function dmRollCard(c){ /* the DM asks for a roll: same numbers and buttons as before, laid out as a roll card */
  const q=c.pending,m=dmRollMath(c,q),death=q.kind==='death';
  const mode=m.mode==='adv'?'Advantage':m.mode==='dis'?'Disadvantage':'Normal';
  const why=m.mode==='adv'?m.adv.join(', '):m.mode==='dis'?m.dis.join(', '):(m.adv.length&&m.dis.length?'advantage and disadvantage cancel out':'');
  const kv=(k,v,cls)=>'<div class="pxrkv'+(cls?' '+cls:'')+'"><i>'+k+'</i><b>'+v+'</b></div>';
  return '<div class="dmroll pxrollreq" role="group" aria-label="Roll needed"><div class="pxrq"><span class="pxrqt">Roll needed</span><b>'+esc(dmRollLabel(q))+'</b></div>'+
    '<div class="pxrkvs">'+(death?kv('Successes',c.state.death.s+'/3')+kv('Failures',c.state.death.f+'/3'):kv('DC',q.dc)+kv('Bonus',sg(m.bonus)))+kv('Roll',mode,m.mode)+'</div>'+
    '<p class="pxrnote">'+(death?'':esc(m.notes.join(', '))+'. ')+(why?esc(why.charAt(0).toUpperCase()+why.slice(1))+'. ':'')+(m.autoFail?'<span class="warn">'+esc(m.autoFail)+'.</span> ':'')+(dmLucky(c.character)?'Lucky: a 1 is rerolled.':'')+'</p>'+
    (q.reason?'<p class="pxrwhy">'+esc(q.reason)+'</p>':'')+
    '<div class="pxrbtns"><button type="button" class="btn primary" data-act="dmroll"'+(DM.busy?' disabled':'')+'>'+pxIco('dice')+'Roll '+(m.mode==='normal'?'d20':'2d20')+'</button>'+(death?'':'<button type="button" class="btn" data-act="dmskip"'+(DM.busy?' disabled':'')+'>Do something else instead</button>')+'</div></div>';
}
function visRollEntry(e,i){
  const dice=rollHTML(e.text),r=e.roll;
  let head='';
  if(r&&typeof r==='object'&&r.label)head='<div class="pxrhead"><b>'+esc(r.label)+'</b>'+(r.dc!=null?'<span class="pxrdc">DC '+r.dc+'</span>':'')+
    (r.mode&&r.mode!=='normal'?'<span class="pxradv '+r.mode+'">'+(r.mode==='adv'?'Advantage':'Disadvantage')+'</span>':'')+
    (typeof r.success==='boolean'?'<span class="pxres '+(r.success?'ok':'bad')+'">'+(r.success?'Success':'Failure')+'</span>':'')+'</div>';
  return '<div class="dme roll'+(dice?' hasdice':'')+(head?' pxrcard':'')+'" data-i="'+i+'">'+head+dice+'<div class="rolltxt"><span>'+esc(e.text)+'</span></div>'+(dice?'<button type="button" class="skipdice" data-act="diceskip">Skip animation</button>':'')+'</div>';
}

/* ---------- 5. pixel dice: chunky shapes drawn on a 20 x 20 grid from the same outlines as before ---------- */
const PXDIE={};
function pxDieMask(n){
  if(PXDIE[n])return PXDIE[n];
  const P={4:[[20,4],[37,34],[3,34]],6:[[5,5],[35,5],[35,35],[5,35]],8:[[20,1],[37,20],[20,39],[3,20]],10:[[20,1],[37,16],[20,39],[3,16]],12:[[20,2],[37,15],[31,36],[9,36],[3,15]],20:[[20,1],[37,10],[37,30],[20,39],[3,30],[3,10]]}[n]||[[5,5],[35,5],[35,35],[5,35]];
  const inside=(x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))c=!c}return c};
  const G=[];for(let y=0;y<20;y++){G.push([]);for(let x=0;x<20;x++)G[y].push(inside(x*2+1,y*2+1))}
  const on=(x,y)=>x>=0&&y>=0&&x<20&&y<20&&G[y][x];
  const seg=(px,py,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(px-a[0]-t*dx,py-a[1]-t*dy)};
  const tri=n===20?[[20,9],[30,27],[10,27]]:null;
  let f='',e='',i='';
  for(let y=0;y<20;y++)for(let x=0;x<20;x++){
    if(!G[y][x])continue;const r='M'+x+' '+y+'h1v1h-1z';
    if(!on(x-1,y)||!on(x+1,y)||!on(x,y-1)||!on(x,y+1))e+=r;
    else if(tri&&Math.min(seg(x*2+1,y*2+1,tri[0],tri[1]),seg(x*2+1,y*2+1,tri[1],tri[2]),seg(x*2+1,y*2+1,tri[2],tri[0]))<1.1)i+=r;
    else f+=r;
  }
  return PXDIE[n]={f,e,i};
}
function dieSVG(n,v,cls){
  const known=[4,6,8,10,12,20].includes(n),m=pxDieMask(known?n:6);
  return '<svg class="die pxd sz'+(known?n:6)+' '+(cls||'')+'" data-n="'+n+'" viewBox="0 0 20 20" shape-rendering="crispEdges" role="img" aria-label="d'+n+' rolled '+v+'">'+
    '<path class="pf" d="'+m.f+m.i+'"/>'+(m.i?'<path class="pi" d="'+m.i+'"/>':'')+'<path class="pe" d="'+m.e+'"/>'+
    '<text x="10" y="'+(n===4?13.4:10.6)+'" text-anchor="middle" dominant-baseline="central">'+v+'</text></svg>';
}
function rollHTML(text){
  const gs=rollParse(text);if(!gs.length)return '';
  return '<div class="dgroups">'+gs.map(g=>'<div class="dgroup'+(g.nat?' '+g.nat:'')+'">'+(g.label?'<span class="dlab">'+esc(g.label)+'</span>':'')+
    '<div class="dtray">'+g.dice.map(d=>{const k=/\bkept\b/.test(d.cls),x=/\bdrop\b/.test(d.cls);return '<span class="pxdw'+(k?' kept':x?' drop':'')+'">'+dieSVG(d.n,d.v,d.cls)+(k?'<small>Kept</small>':x?'<small>Dropped</small>':'')+'</span>'}).join('')+'</div>'+
    '<div class="dform">'+rollFormula(g)+(g.mode?' <span class="pxmode">'+(g.mode==='advantage'?'Advantage: kept the higher':'Disadvantage: kept the lower')+'</span>':'')+
    (g.nat==='nat20'?' <span class="nbadge good">Natural 20!</span>':g.nat==='nat1'?' <span class="nbadge bad">Natural 1</span>':'')+'</div></div>').join('')+'</div>';
}

/* ---------- 3. footer: quick buttons ---------- */
function pxQuickWhy(c,k){
  if(DM.busy)return 'The Dungeon Master is still answering.';
  if(DM.ai!=='on')return 'The AI Dungeon Master is not available here.';
  if(k==='cast'&&!c.character.spellcasting)return 'Your class does not cast spells.';
  if(k==='rest'&&c.state.hp===0)return 'You cannot rest while dying.';
  if(k==='attack'&&!(c.character.attacks||[]).length)return 'You have no weapons.';
  return '';
}
function pxQuickHTML(c){
  const Q=[['attack','sword','Attack'],['cast','spark','Cast'],['check','eye','Check'],['rest','fire','Rest']];
  return '<div class="pxquick" role="group" aria-label="Quick actions">'+Q.map(q=>{const why=pxQuickWhy(c,q[0]);
    return '<button type="button" class="pxq q-'+q[0]+'" data-act="popxq" data-k="'+q[0]+'"'+(why?' aria-disabled="true" data-why="'+esc(why)+'"':' aria-haspopup="dialog"')+'>'+pxIco(q[1])+'<span>'+q[2]+'</span></button>'}).join('')+'</div>';
}
function pxQuickPop(k){
  const c=DM.cur;if(!c)return;
  const pick=(t,label,sub,dis)=>'<button type="button" class="pxqp" data-act="popxqpick" data-t="'+esc(t)+'"'+(dis?' disabled title="'+esc(dis)+'"':'')+'><b>'+esc(label)+'</b>'+(sub||dis?'<span>'+esc(dis||sub)+'</span>':'')+'</button>';
  let title='',body='';
  if(k==='attack'){
    title='Attack';
    body='<p class="pxqhint">Pick a weapon. It is written into your message box so you can add who you attack, then tap Send.</p><div class="pxqps">'+(c.character.attacks||[]).map(a=>pick('I attack with my '+a.name+'.',a.name,'Attack '+sg(a.attackBonus)+' · '+a.damage)).join('')+'</div>';
  }else if(k==='cast'){
    const sp=c.character.spellcasting;title='Cast a spell';
    const row=(raw,lv,prepared)=>{const i=dmSpellInfo(raw);let why='';if(lv>0&&!cbSlotFree(c))why='No spell slots left';if(prepared===false)why='Not prepared today';
      return '<button type="button" class="pxqp" data-act="cbcast" data-s="'+esc(raw)+'"'+(why?' disabled title="'+esc(why)+'"':'')+'><b>'+esc(i.name)+'</b><span>'+esc(why||(lv?'Uses 1 slot':'Cantrip, free'))+'</span></button>'};
    body='<p class="pxqhint">Pick a spell. It is written into your message box so you can add a target, then tap Send.</p>'+
      ((sp.cantrips||[]).length?'<h3 class="pxh3">Cantrips</h3><div class="pxqps">'+sp.cantrips.map(n=>row(n,0)).join('')+'</div>':'')+
      ((sp.firstLevelSpells||[]).length?'<h3 class="pxh3">1st level</h3><div class="pxqps">'+sp.firstLevelSpells.map(s=>row(s.name,1,s.prepared)).join('')+'</div>':'');
  }else if(k==='check'){
    const ch=c.character;title='Make a check';
    body='<p class="pxqhint">Pick what you try. The Dungeon Master sets the DC and asks for the roll, and the app rolls the dice.</p><h3 class="pxh3">Skills</h3><div class="pxqps two">'+
      SKILLS.map(s=>{const v=ch.skills[s[0]];return v?pick('I try a '+s[0]+' check.',s[0],sg(v.bonus)+' · '+s[1].toUpperCase()+(v.expertise?' · expertise':v.proficient?' · proficient':'')):''}).join('')+'</div>'+
      '<h3 class="pxh3">Abilities</h3><div class="pxqps two">'+ABIL.map(a=>pick('I try a '+ABN[a]+' check.',ABN[a],sg(ch.abilityScores[a].modifier))).join('')+'</div>';
  }else if(k==='rest'){
    title='Rest';
    body='<p class="pxqhint">The Dungeon Master decides if you can rest here. After a rest the app rolls for a random event.</p><div class="pxqps">'+
      pick('I take a short rest (1 hour).','Short rest','1 hour: spend hit dice to heal')+pick('I make camp and take a long rest (8 hours).','Long rest','8 hours: HP, spell slots and hit dice come back')+'</div>';
  }
  const el=popOpen({title,body:'<div class="ddtext">'+body+'</div>',cls:'pxqpop'});
  el.dataset.autoclose='1';
  const x=el.querySelector('#ddx');if(x)try{x.focus({preventScroll:true})}catch(e){}
}

/* ---------- 4. drawer and docked panel ---------- */
const PX_TABS=[['status','Status'],['inv','Inventory'],['wpn','Weapons'],['spl','Spells'],['feat','Features'],['jour','Quests & Notes']];
VIS.dmap={};
function visRow(key,main,detail,extra){ /* one compact row; tapping it opens the details in a popup */
  VIS.dmap[key]={main,detail,extra:extra||''};
  return '<div class="irow pxir"><div class="ihead"><button type="button" class="ibtn" data-act="popxvis" data-k="'+esc(key)+'" aria-haspopup="dialog">'+main+'<span class="chev" aria-hidden="true"></span></button>'+(extra||'')+'</div></div>';
}
function visStatusBody(c){
  const ch=c.character,st=c.state,cb=c.combat,ac=cb?cbAC(c):st.ac,spd=cb?cbSpeed(c):ch.speed;
  let h='<div class="stats4">'+[['AC',ac],['Init',vfmt(ch.initiative)],['Speed',spd+' ft'],['Prof',vfmt(ch.proficiencyBonus)],['Passive Perc.',ch.passivePerception],['Level · XP','Lv '+ch.level+' · '+(st.xp||0)]].map(x=>'<div class="vstat"><span class="lbl">'+x[0]+'</span><b>'+esc(x[1])+'</b></div>').join('')+'</div>';
  const cs=st.cond.map(x=>[cap(x),VIS_COND[x]||'']);if(st.exh)cs.push(['Exhaustion '+st.exh,VIS_EXH.slice(0,st.exh).join('; ')+'.']);
  h+='<h4>Conditions</h4>'+(cs.length?cs.map(x=>visRow('cd:'+x[0],'<span class="rn"><b class="warn">'+esc(x[0])+'</b></span>',esc(x[1]))).join(''):'<p class="small muted">None right now.</p>');
  h+='<h4>Ability scores</h4><div class="grid2">'+ABIL.map(a=>{const s=ch.abilityScores[a],sv=ch.savingThrows[a];
    return visRow('ab:'+a,'<span class="rn"><b>'+a.toUpperCase()+'</b> '+s.score+'</span><span class="vv">'+sg(s.modifier)+'</span>',
      esc(ABN[a])+' '+s.score+', modifier '+sg(s.modifier)+'. Saving throw '+sg(sv.bonus)+(sv.proficient?' (proficient)':'')+'. Skills: '+esc(SKILLS.filter(k=>k[1]===a).map(k=>k[0]).join(', ')||'none')+'.')}).join('')+'</div>';
  const svp=ABIL.filter(a=>ch.savingThrows[a].proficient).map(a=>a.toUpperCase());
  h+='<h4>Saving throws and skills</h4>'+visRow('sv:all','<span class="rn"><b>Saving throws</b></span><span class="vv">'+esc(svp.join(', ')||'none')+'</span>',
    '<ul class="pxlist">'+ABIL.map(a=>{const sv=ch.savingThrows[a];return '<li><span>'+(sv.proficient?'<i class="pdot" title="Proficient"></i>':'<i class="pdot off"></i>')+esc(ABN[a])+'</span><b>'+sg(sv.bonus)+'</b></li>'}).join('')+'</ul><p class="small muted">● = proficient: '+sg(ch.proficiencyBonus)+' is added.</p>');
  const nP=SKILLS.filter(k=>ch.skills[k[0]]&&ch.skills[k[0]].proficient).length;
  h+=visRow('sk:all','<span class="rn"><b>Skills</b></span><span class="vv">'+nP+' proficient</span>',
    '<ul class="pxlist">'+SKILLS.map(k=>{const s=ch.skills[k[0]];if(!s)return '';return '<li><span>'+(s.expertise?'<i class="pdot ex" title="Expertise"></i>':s.proficient?'<i class="pdot" title="Proficient"></i>':'<i class="pdot off"></i>')+esc(k[0])+' <small>'+k[1].toUpperCase()+'</small></span><b>'+sg(s.bonus)+'</b></li>'}).join('')+'</ul><p class="small muted">● = proficient'+(SKILLS.some(k=>ch.skills[k[0]]&&ch.skills[k[0]].expertise)?', double dot = expertise':'')+'.</p>');
  return h;
}
function pxPanelBody(c){
  const ch=c.character,tabs=PX_TABS.filter(t=>t[0]!=='spl'||ch.spellcasting);
  if(!tabs.some(t=>t[0]===VIS.tab))VIS.tab='status';
  VIS.dmap={};
  const body={status:()=>visDrawerPor(c)+hpBarHTML(c.state.hp,c.state.hpMax,c.state.temp)+visHDRow(c)+visStatusBody(c),inv:()=>visInvBody(c),wpn:()=>visWeaponsBody(c),spl:()=>visSpellsBody(c),feat:()=>visFeatBody(c),jour:()=>visJournalBody(c)}[VIS.tab]();
  return '<div class="dtabs" role="tablist">'+tabs.map(t=>'<button type="button" role="tab" class="dtab" data-act="dtab" data-k="'+t[0]+'" aria-selected="'+(VIS.tab===t[0])+'">'+t[1]+'</button>').join('')+'</div>'+
    '<div class="dbody" id="dbody">'+body+'</div>';
}
function visDrawerHTML(c){
  const ch=c.character;
  const dice='<button type="button" class="btn sm" data-act="dicetoggle" aria-pressed="'+VIS.anim+'" title="Turn the dice animation on or off">Dice: '+(VIS.anim?'on':'off')+'</button>';
  if(VIS.docked)return '<aside class="pxdock pxp" aria-label="Character panel"><div class="dhead"><b>'+esc(ch.name)+'</b><span class="small muted grow">'+esc(ch.race+' '+ch.class+' '+ch.level)+'</span>'+dice+'</div>'+pxPanelBody(c)+'</aside>';
  if(!VIS.drawer)return '';
  const on=VIS.drawerAnim?'':' on';
  return '<div class="dback'+on+'" data-act="drawerclose"></div><aside class="drawer pxp'+(VIS.drawerAnim?'':' open')+'" role="dialog" aria-modal="true" aria-label="Character menu">'+
    '<div class="dhead"><b>'+esc(ch.name)+'</b><span class="small muted grow">'+esc(ch.race+' '+ch.class+' '+ch.level)+'</span>'+dice+'<button type="button" class="btn sm primary" data-act="drawerclose" id="dclose" aria-label="Close the menu">Close</button></div>'+
    '<div class="dexit"><button type="button" class="btn sm" data-act="navexit">'+pxIco('house')+'Save and exit to Home</button></div>'+pxPanelBody(c)+'</aside>';
}

/* ---------- the whole play screen ---------- */
function dmPlayHTML(){
  const c=DM.cur,inc=!!(c.combat&&!c.ended);
  VIS.docked=!inc&&pxDockOn();
  if(VIS.docked){VIS.drawer=false;VIS.drawerAnim=false}
  let h='<div class="shellwrap pxplay'+(inc?' incombat':'')+(VIS.docked?' docked':'')+'">'+visTopBar(c)+(inc?visCombatBar(c):'');
  let log=c.log.map(dmEntryHTML).join('');
  if(!inc&&!c.ended&&c.pending)log+=dmRollCard(c);
  if(DM.busy)log+='<div class="dme dm pxthinking" role="status"><span class="lbl">Dungeon Master</span><p class="pxthink">Thinking<span class="px-caret" aria-hidden="true"></span></p>'+(inc?'':'<button type="button" class="btn sm" data-act="dmstop">Stop</button>')+'</div>';
  else if(!inc&&DM.err)log+='<div class="dme pxerr" role="alert"><b class="pxerrt">The Dungeon Master did not answer</b><p>'+esc(DM.err)+'</p>'+(DM.canRetry&&c.awaiting?'<button type="button" class="btn primary" data-act="dmretry">Try again</button>':'')+'</div>';
  h+='<div class="narr pxp"><div class="dmlog" id="dmlog" aria-live="polite">'+log+'</div></div>';
  if(inc){h+='<footer class="dmfoot">'+dmCombatHTML(c)+'</footer>'}
  else{
    h+='<footer class="dmfoot pxp pxfoot">';
    if(c.ended)h+='<p class="pxmsg warn">This campaign has ended. You can read the story above, or start a new campaign.</p>';
    else if(!(c.pending&&c.pending.kind==='death')){
      const off=DM.busy||DM.ai!=='on'?' disabled':'';
      if(c.postCombat&&!c.pending)h+=cbAfterHTML(c);
      if(c.suggestions&&c.suggestions.length&&!c.pending)h+='<div class="chips dmsug" role="group" aria-label="Suggested actions">'+c.suggestions.map((x,i)=>'<button type="button" class="chip" data-act="dmsug" data-i="'+i+'"'+off+'>'+esc(x)+'</button>').join('')+'</div>';
      h+='<div class="pxinrow"><div class="dmin"><label class="lbl sr" for="dmin">What do you do?</label><textarea id="dmin" rows="1" maxlength="1500" placeholder="What do you do?"'+off+'>'+esc(DM.draft)+'</textarea><button type="button" class="btn primary pxsend" data-act="dmsend"'+off+'>'+pxIco('send')+'<span>Send</span></button></div>'+pxQuickHTML(c)+'</div>'+(VIS.qmsg?'<p class="pxqmsg" role="status">'+esc(VIS.qmsg)+'</p>':'');
      if(DM.ai!=='on')h+=dmAiNote();
    }
    h+='</footer>';
  }
  h+=visDrawerHTML(c)+'</div>';
  return h;
}

/* ---------- actions added by this layer (all routed through popAct -> pxsAct) ---------- */
(function(){
  const base=pxsAct;
  pxsAct=function(a,ds){
    if(a==='popxvis'){const d=VIS.dmap[ds.k];if(!d)return;
      /* spell rows: the title is only the spell name; the cost ("free", "uses 1 slot", "2nd level") is a small label in the body */
      let ttl=pxStrip(d.main)||'Details',lab='';
      if(/^sp2?:/.test(ds.k)){const t=document.createElement('div');t.innerHTML=d.main;const nb=t.querySelector('.rn b'),vv=t.querySelector('.vv');if(nb)ttl=nb.textContent.trim()||ttl;if(vv)lab='<p class="small muted pxvcost">'+esc(vv.textContent.trim())+'</p>'}
      const el=popOpen({title:ttl,body:'<div class="ddtext pxvdet">'+lab+(/^\s*</.test(d.detail)?d.detail:'<p>'+d.detail+'</p>')+'</div>',foot:d.extra,cls:'pxvpop'});
      el.dataset.autoclose='1';const x=el.querySelector('#ddx');if(x)try{x.focus({preventScroll:true})}catch(e){}return}
    if(a==='popxq'){const c=DM.cur;if(!c)return;const why=pxQuickWhy(c,ds.k);if(why){VIS.qmsg=why;render(false);return}VIS.qmsg='';pxQuickPop(ds.k);return}
    if(a==='popxqpick'){if(DM.busy||DM.ai!=='on')return;DM.draft=String(ds.t||'');VIS.qmsg='';VIS.focusIn=true;VIS.drawer=false;render(false);return}
    return base(a,ds);
  };
})();
/* a tap on an action inside a details or quick-action popup closes that popup first, then the action runs as before */
document.addEventListener('click',e=>{
  const t=e.target;if(!t||!t.closest||!POP.el||!POP.el.dataset.autoclose)return;
  const b=t.closest('[data-act]');if(b&&POP.el.contains(b)&&!b.disabled&&b.getAttribute('aria-disabled')!=='true')popClose({now:true});
},true);
/* sending clears the quick-button note */
(function(){const base=dmSend;dmSend=function(){VIS.qmsg='';return base.apply(this,arguments)}})();
/* docked panel follows the screen width */
(function(){
  try{const mq=window.matchMedia('(min-width:1100px)');const f=()=>{if(DM.cur&&DM.screen==='play'&&NAV.screen==='app'&&S.view==='play'){const was=VIS.docked;if(was!==(!(DM.cur.combat&&!DM.cur.ended)&&mq.matches))render(false)}};
    if(mq.addEventListener)mq.addEventListener('change',f);else if(mq.addListener)mq.addListener(f)}catch(e){}
})();
/* on-screen keyboard: while typing on a short screen, hide the quick buttons so the box and Send stay visible */
function pxKb(){
  const vv=window.visualViewport,h=vv?vv.height:window.innerHeight,a=document.activeElement;
  const typing=!!(a&&a.id==='dmin'),short=h<window.innerHeight*0.82||h<520;
  document.body.classList.toggle('pxkb',typing&&short);
}
document.addEventListener('focusin',pxKb);document.addEventListener('focusout',()=>setTimeout(pxKb,0));
if(window.visualViewport)window.visualViewport.addEventListener('resize',pxKb);
window.addEventListener('resize',pxKb);
/* new natural 20 / natural 1 results flash once after the dice land */
(function(){
  const base=dmAfterRender;
  dmAfterRender=function(){
    const c=DM.cur;
    if(c){
      if(VIS.flashCid!==c.id){VIS.flashCid=c.id;VIS.flashSeen=c.log.length}
      else if(c.log.length>VIS.flashSeen){const from=VIS.flashSeen;VIS.flashSeen=c.log.length;
        const log=document.getElementById('dmlog');if(log)[].forEach.call(log.querySelectorAll('.dme.roll[data-i]'),el=>{if(+el.dataset.i>=from)el.classList.add('pxflash')})}
      else if(c.log.length<VIS.flashSeen)VIS.flashSeen=c.log.length;
    }
    const r=base.apply(this,arguments);pxKb();return r;
  };
})();
