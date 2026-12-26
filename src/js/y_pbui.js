/* ===================== PARTY COMBAT: the screens =====================
   Turn chips, hero tokens, reaction popups next to the hero, footer states (auto turn, AI choosing, death save),
   captain popups, Game Over, the short-rest popup, control modes in the Party panel, battle-log names and filters.
   Single-hero fights draw exactly as before (every wrapper hands over to the old screen). */

const PB_HC=['#4fc3c8','#ef8a6b','#b392ff','#9ccc65'];
Object.assign(PX_ICO,{
  pb_down:['.........','.#.....#.','..#...#..','...#.#...','....#....','...#.#...','..#...#..','.#.....#.','.........'],
  pb_pause:['.........','.##...##.','.##...##.','.##...##.','.##...##.','.##...##.','.##...##.','.##...##.','.........']
});
VIS.pbPause=false;
function pbCurId(c){
  const cb=c.combat,r=pxCbRevCur();
  if(r)return r.groups[r.k].id;
  if(cb.autoHold)return cb.autoHold.id;if(cb.aiWait)return cb.aiWait.id;
  if(cb.prompt)return pbPromptHero(c);
  if(cb.cur==='pc')return cb.mount;if(cb.cur)return cb.cur;
  const o=cb.order[(cb.turn+1)%cb.order.length];return o?o.id:'';
}
function pbCrownIco(){return '<span class="pbcr" title="Captain" aria-hidden="true">'+pxIco('crown')+'</span>'}
function pbPor(c,id){return pbWith(c,id,()=>porFromCampaign(c))}
function pbAv(c,id){return '<span class="pxav me pbav hc'+pbIdx(c,id)+'">'+portraitSVG(pbPor(c,id),'head',pbName(c,id))+'</span>'}

/* ---------- replay snapshots hold every hero ---------- */
(function(){
  const bs=pxCbSnap;
  pxCbSnap=function(c){
    const cb=pbCb(c);if(!cb)return bs.apply(this,arguments);
    const s={round:cb.round,foes:cb.foes.map(f=>({x:f.x,y:f.y,alt:f.alt,hp:f.hp,status:f.status,cond:f.cond.slice(),fx:Object.assign({},f.fx),dodge:f.dodge})),h:{}};
    pbFighters(c).forEach(id=>{const st=pbSt(c,id),p=mapTok(c,id),H=cb.hs[id];s.h[id]={hp:st.hp,temp:st.temp,cond:st.cond.slice(),death:Object.assign({},st.death),react:id===cb.mount?!!cb.react:!!H.react,x:p.x,y:p.y}});
    return s;
  };
  const bh=pxCbShow;
  pxCbShow=function(c,s){
    const cb=pbCb(c);if(!cb||!s||!s.h)return bh.apply(this,arguments);
    const keep={round:cb.round,foes:cb.foes.map(f=>({x:f.x,y:f.y,alt:f.alt,hp:f.hp,status:f.status,cond:f.cond,fx:f.fx,dodge:f.dodge})),h:{}};
    pbFighters(c).forEach(id=>{const st=pbSt(c,id),H=cb.hs[id],pos=id===cb.mount?cb.map.pc:H.pos;keep.h[id]={hp:st.hp,temp:st.temp,cond:st.cond,death:st.death,react:id===cb.mount?!!cb.react:!!H.react,x:pos.x,y:pos.y}});
    const put=(v,raw)=>{cb.round=v.round;cb.foes.forEach((f,i)=>{const o=v.foes[i];if(!o)return;f.x=o.x;f.y=o.y;f.alt=o.alt;f.hp=o.hp;f.status=o.status;f.cond=o.cond;f.fx=o.fx;f.dodge=o.dodge});
      pbFighters(c).forEach(id=>{const o=v.h[id];if(!o)return;const st=pbSt(c,id),H=cb.hs[id],pos=id===cb.mount?cb.map.pc:H.pos;st.hp=o.hp;st.temp=o.temp;st.cond=o.cond;st.death=o.death;if(id===cb.mount)cb.react=o.react;else H.react=o.react;pos.x=o.x;pos.y=o.y})};
    put(s);return ()=>put(keep);
  };
})();

/* ---------- 1. the combat bar: every hero and enemy as a compact chip ---------- */
function pbChip(c,o,curId){
  const cb=c.combat;
  if(o.hero){
    const id=o.id,s=pbSt(c,id),nm=pbName(c,id),cur=curId===id,dead=pbDead(s),down=!dead&&s.hp===0,crown=id===pbCrownId(c);
    const fb=typeof fxBadges==='function'?pbWith(c,id,()=>fxBadges(c,'pc')):'',fa=typeof fxAria==='function'?pbWith(c,id,()=>fxAria(c,'pc')):'';
    return '<button type="button" class="cbo-c pbc hc'+pbIdx(c,id)+(cur?' cur':'')+(dead?' out pbdead':'')+(down?' pbdown':'')+'" data-act="popxcbchip" data-k="'+esc(id)+'" aria-haspopup="dialog"'+(cur?' aria-current="true"':'')+' aria-label="'+esc(nm+(crown?', captain':'')+', '+(dead?'dead':down?(s.death.stable?'unconscious and stable':'dying'):s.hp+' of '+s.hpMax+' hit points')+fa+(cur?', acting now':'')+'. Show details')+'">'+
      pbAv(c,id)+'<span class="cn"><span class="nm">'+(crown?pbCrownIco():'')+esc(nm)+'</span>'+miniBar(s.hp,s.hpMax)+'</span>'+(down?'<i class="pbdi" aria-hidden="true">'+pxIco('pb_down')+'</i>':'')+fb+'</button>';
  }
  const f=cbFoe(c,o.id);if(!f)return '';
  const cur=curId===o.id,tg=visFoeTags(f);
  return '<button type="button" class="cbo-c'+(cur?' cur':'')+(!cbActive(f)?' out':'')+'" data-act="popxcbchip" data-k="'+o.id+'" aria-haspopup="dialog"'+(cur?' aria-current="true"':'')+' aria-label="'+esc(f.name+', '+(!cbActive(f)?f.status:f.hp+' of '+f.max+' hit points')+(typeof fxAria==='function'?fxAria(c,o.id):(tg.length?', '+tg.join(', '):''))+(cur?', acting now':'')+'. Show details')+'">'+
    pxCbAv(c,o.id)+'<span class="cn"><span class="nm">'+esc(f.name)+'</span>'+miniBar(f.hp,f.max)+'</span>'+(typeof fxBadges==='function'?fxBadges(c,o.id):'')+'</button>';
}
(function(){
  const bb=pxCbBar;
  pxCbBar=function(c,curId){
    const cb=pbCb(c);if(!cb)return bb.apply(this,arguments);
    curId=pbCurId(c);
    const hero=cb.hs[curId]?curId:null,f=hero?null:cbFoe(c,curId);
    const who=hero?pbName(c,hero)+'’s turn':f?f.name+'’s turn':'';
    const turn='<span class="turnnow pbturn'+(hero?' me':' foe')+'">'+(hero?pbAv(c,hero):'')+'<span class="pbtt"><span class="pxrnd">Round <span class="pxnum">'+Math.max(1,cb.round)+'</span></span><b>'+esc(who)+'</b></span></span>';
    if(VIS.cbarCollapsed)return '<div class="cbar collapsed pxcbar pbbar"><button type="button" class="cbhandle" data-act="cbar" aria-expanded="false" aria-label="Show the combat bar">'+turn+pxCbEco(c,true)+'<span class="pxchev" aria-hidden="true">'+pxIco('down')+'</span></button></div>';
    const chips=cb.order.map(o=>pbChip(c,o,curId)).join('');
    return '<div class="cbar pxcbar pbbar" role="region" aria-label="Combat">'+turn+'<div class="cbo" role="group" aria-label="Turn order">'+chips+'</div>'+pxCbEco(c,false)+
      '<button type="button" class="cbhandle" data-act="cbar" aria-expanded="true" aria-label="Make the combat bar smaller" title="Make smaller"><span class="pxchev up" aria-hidden="true">'+pxIco('down')+'</span></button></div>';
  };
  const bp=pxCbChipPop;
  pxCbChipPop=function(c,id){
    const cb=pbCb(c);if(!cb||!cb.hs[id])return bp.apply(this,arguments);
    const s=pbSt(c,id),ch=pbCS(c,id).character,o=cb.order.find(x=>x.id===id)||{init:'-'},row=(k,v)=>'<p><span class="k">'+k+'</span><b>'+v+'</b></p>';
    const cs=s.cond.map(cap).concat(s.exh?['Exhaustion '+s.exh]:[]);
    let body='<div class="pxscinfo pxcbinfo">'+row('Hit points',pbDead(s)?'Dead':'<span class="pxnum">'+s.hp+'/'+s.hpMax+'</span>'+(s.temp?' (+'+s.temp+' temporary)':'')+(s.hp===0&&!pbDead(s)?(s.death.stable?' · stable':' · dying ('+s.death.s+' successes, '+s.death.f+' failures)'):''))+
      row('Armor Class','<span class="pxnum">'+pbWith(c,id,()=>cbAC(c))+'</span>')+row('Speed','<span class="pxnum">'+pbWith(c,id,()=>cbSpeed(c))+'</span> ft')+row('Initiative','<span class="pxnum">'+o.init+'</span>')+row('Conditions',cs.length?esc(cs.join(', ')):'None')+
      row('Control',esc({manual:'You (manual)',auto_rules:'Auto with rules',auto_ai:'Auto with AI'}[pbCtrl(c,id)]))+'</div>';
    body+='<h3 class="pxh3">Attacks</h3><ul class="pxlist">'+(ch.attacks||[]).map(a=>{const w=pbWith(c,id,()=>cbWeapon(c,a.name));return '<li><span>'+esc(a.name)+'</span><b>'+(w?sg(w.bonus)+' · '+esc(w.dice+' '+w.type):esc(a.damage||''))+'</b></li>'}).join('')+'</ul>';
    if(typeof fxListButtons==='function')body+='<h3 class="pxh3">Effects</h3>'+pbWith(c,id,()=>fxListButtons(c,'pc'));
    body+='<h3 class="pxh3">Who plays '+esc(ch.name)+'</h3>'+pbCtlSeg(c,id);
    const el=popOpen({title:(id===pbCrownId(c)?'♔ ':'')+ch.name,body:'<div class="ddtext">'+body+'</div>',foot:'',cls:'pxvpop'});el.dataset.autoclose='1';
  };
})();

/* ---------- 2. the map: hero tokens with their own colour, initials, portrait, HP, crown and badges ---------- */
function pbTok(c,id,curId,tg){
  const s=pbSt(c,id),nm=pbName(c,id),dead=pbDead(s),down=!dead&&s.hp===0,cb=c.combat,act=curId===id,crown=id===pbCrownId(c);
  const fb=typeof fxBadges==='function'?pbWith(c,id,()=>fxBadges(c,'pc')):'';
  return '<span class="tok pbh hc'+pbIdx(c,id)+(id===cb.mount?' me':' ally')+(act?' cur':'')+(dead?' gone pbdead':'')+(down?' pbdown':'')+(tg?' '+tg:'')+' haspor" title="'+esc(nm+(crown?' (captain)':'')+(dead?' (dead)':down?' (down)':''))+'">'+
    '<span class="tpor">'+portraitSVG(pbPor(c,id),'head',nm)+'</span><b class="pbin">'+esc(visTokInit(nm))+'</b>'+miniBar(s.hp,s.hpMax)+
    (crown?'<em class="pbcrt" aria-hidden="true">'+pxIco('crown')+'</em>':'')+(down?'<em class="pbdnt" aria-hidden="true">'+pxIco('pb_down')+'</em>':'')+(!down&&s.cond.includes('prone')?'<em class="prb" title="Prone">P</em>':'')+fb+'</span>';
}
function pbHealing(c){const U=DM.cui||{};if(U.mode!=='spell'||!U.spell)return false;return dmSpellInfo(U.spell).k==='heal'}
function pbReactHTML(c){
  const cb=c.combat,p=cb.prompt,f=cbFoe(c,p.foe),h=pbPromptHero(c),nm=pbName(c,h),pos=mapTok(c,h);
  let txt='',yes='Use Reaction';
  return pbWith(c,h,()=>{
    const st=c.state;
    if(p.kind==='oa'){const o=cbMapPcCanOA(c,f),w=o&&o.w;txt=esc(f.name)+(p.why==='flee'?' is fleeing and':' is')+' moving out of '+esc(nm)+'’s reach.'+(w?' Attack it once with '+esc(w.name)+' (<span class="pxnum">'+sg(w.bonus)+'</span>, '+esc(w.dice+' '+w.type)+')?':'');yes='Attack';
      if(!w)yes='';}
    else if(p.kind==='shield'){const ac=cbAC(c);txt=esc(f.name)+'’s '+esc(p.atk)+' would hit '+esc(nm)+': <span class="pxnum">'+p.roll.total+'</span> vs AC <span class="pxnum">'+ac+'</span>. Cast Shield (+5 AC, AC <span class="pxnum">'+(ac+5)+'</span>) and it misses. Uses a spell slot (<span class="pxnum">'+(st.slots.max-st.slots.used)+'</span> left).';yes='Cast Shield'}
    else{txt=esc(f.name)+' just hurt '+esc(nm)+'. Hellish Rebuke: it makes a Dexterity save (DC <span class="pxnum">'+cbSpellStats(c,{}).dc+'</span>) or takes 2d10 fire (half on a success). Uses a spell slot (<span class="pxnum">'+(st.slots.max-st.slots.used)+'</span> left).';yes='Cast Hellish Rebuke'}
    return '<div class="pxoapop react pbreact pxanch" data-ax="'+pos.x+'" data-ay="'+pos.y+'" role="alertdialog" aria-labelledby="pxoar"><b id="pxoar">Use Reaction? · '+esc(nm)+'</b><p>'+txt+'</p><p class="pxsmall">This uses '+esc(nm)+'’s reaction until their next turn.</p>'+
      '<div class="pxnbtns">'+(yes?'<button type="button" class="btn primary" data-act="cbyes">'+yes+'</button>':'')+'<button type="button" class="btn" data-act="cbno">'+(p.kind==='shield'?'Take the hit':p.kind==='oa'?'Let it go':'No')+'</button></div></div>';
  });
}
(function(){
  const bm=pxCbMapHTML;
  pxCbMapHTML=function(c,curId){
    const cb=pbCb(c);if(!cb)return bm.apply(this,arguments);
    curId=pbCurId(c);
    const M=cb.map,rev=pxCbRevCur(),my=visCanAct(c)&&!rev,U=DM.cui||{};
    if(VIS.mapMode==='move'&&!my)VIS.mapMode='';
    if(!my)VIS.oaAsk=null;
    const opt=VIS.mapMode==='move'?cbMapPcOptions(c):null;
    let sel=VIS.mapSel?cbFoe(c,VIS.mapSel):null;if(sel&&(sel.status==='fled'||sel.x==null)){VIS.mapSel=null;sel=null}
    const tgt=my&&pxCbTargeting(c),heal=my&&pbHealing(c);
    const tokAt={};
    cb.foes.forEach(f=>{if(f.status==='fled'||f.x==null)return;const k=f.y*M.w+f.x;if(f.status==='dead'&&tokAt[k])return;
      let tg='';if(tgt&&cbActive(f)){const n=cbMapTgtNote(c,f);tg=n.err?'nogo':((U.targets||[]).includes(f.id)?'picked':'cango')}
      tokAt[k]={h:pxCbTok(c,f.id,curId,sel,tg),fly:f.alt>0&&f.status==='active',name:f.name+(f.status!=='active'?' ('+f.status+')':'')+(f.alt?', '+f.alt+' ft up':'')+(typeof fxAria==='function'?fxAria(c,f.id):'')}});
    pbFighters(c).slice().sort((a,b)=>(pbDead(pbSt(c,a))?0:1)-(pbDead(pbSt(c,b))?0:1)).forEach(id=>{const p=mapTok(c,id),k=p.y*M.w+p.x,s=pbSt(c,id);if(pbDead(s)&&tokAt[k])return;
      let tg='';if(heal&&!pbDead(s)){const ok=s.hp<s.hpMax;tg=U.ally===id?'picked':ok?'cango':''}
      tokAt[k]={h:pbTok(c,id,curId,tg),name:pbName(c,id)+(id===pbCrownId(c)?' (captain)':'')+(pbDead(s)?' (dead)':s.hp===0?' (down)':', '+s.hp+' of '+s.hpMax+' HP')+(typeof fxAria==='function'?pbWith(c,id,()=>fxAria(c,'pc')):'')}});
    let cells='';
    for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){
      const k=y*M.w+x,ch=M.g[k],o=opt&&opt[k],ob=MAP_OBJ[ch],t=tokAt[k];
      const cls='mc '+(ch==='#'?'twall':ch==='~'?'tdiff':ob?'tobj ob'+ch:'tfloor')+(o?' reach'+(o.prov.length?' prov':''):'')+(opt&&!o&&!t?' dim':'')+(t&&t.fly?' aloft':'')+((x*7+y*3)%3===0?' v1':'');
      const lab=mapName(x,y)+': '+(t?t.name+', ':'')+(ch==='#'?'wall':ch==='~'?'difficult terrain':ob?ob.n+' (blocks movement, gives cover)':'open ground')+(o?', move here for '+o.cost+' ft'+(o.prov.length?', provokes an opportunity attack from '+o.prov.join(', '):''):'');
      cells+='<button type="button" class="'+cls+'" data-act="mapcell" data-x="'+x+'" data-y="'+y+'" aria-label="'+esc(lab)+'">'+(ob?'<i class="og"></i>':'')+(t&&t.fly?'<i class="pxshadow" aria-hidden="true"></i>':'')+(t?t.h:'')+
        (o&&!t?'<small class="mcost" aria-hidden="true">'+o.cost+'</small>'+(o.prov.length?'<em class="pxprov" aria-hidden="true">!</em>':''):'')+'</button>';
    }
    let over='';
    if(sel&&!rev){const d=mapD(c,'pc',sel.id),cv=mapCover(c,'pc',sel.id);
      over+='<div class="pxtchip pxanch" data-ax="'+sel.x+'" data-ay="'+sel.y+'" role="status"><b>'+esc(sel.name)+'</b><span><span class="pxnum">'+d+'</span> ft from '+esc(pbName(c,cb.mount))+(sel.alt?' · <span class="pxnum">'+sel.alt+'</span> ft up':'')+'</span><span>'+esc(pxCbCoverText(sel,cv))+'</span>'+
        '<button type="button" class="pxq2" data-act="popxcov" data-k="'+sel.id+'" aria-label="How cover was decided" title="How cover was decided">?</button></div>'}
    if(VIS.oaAsk&&my){const a=VIS.oaAsk,n=a.prov;
      over+='<div class="pxoapop pxanch" data-ax="'+a.x+'" data-ay="'+a.y+'" role="alertdialog" aria-labelledby="pxoat"><b id="pxoat">Opportunity attack</b><p>Moving to '+mapName(a.x,a.y)+' (<span class="pxnum">'+a.cost+'</span> ft) lets '+esc(n.join(' and '))+' attack '+esc(pbName(c,cb.mount))+' as they leave '+(n.length>1?'their':'its')+' reach.</p><p class="pxsmall">Disengage first to move safely.</p>'+
        '<div class="pxnbtns"><button type="button" class="btn primary" data-act="popxoago">Move anyway</button><button type="button" class="btn" data-act="popxoano">Cancel</button></div></div>'}
    if(cb.prompt&&!rev&&pbCtrl(c,pbPromptHero(c))==='manual')over+=pbReactHTML(c);
    let hint='';const me=pbName(c,cb.mount);
    if(my&&opt){const prov=Object.values(opt).some(o=>o.prov.length);hint='Tap a blue square to move '+esc(me)+' · <span class="pxnum">'+cbMoveLeft(c)+'</span> ft left'+(cb.pc.disengage?' · disengaged':prov?' · <em class="pxprov" aria-hidden="true">!</em> = opportunity attack':'')}
    else if(my&&heal)hint='Tap a hero to heal, or pick one below';
    else if(my&&tgt)hint='Tap an enemy to pick '+esc(me)+'’s target';
    else if(my&&!sel&&!VIS.oaAsk)hint='Tap '+esc(me)+' (glowing) to move, or an enemy for range and cover';
    else if(sel&&!rev)hint='Tap '+esc(sel.name)+' again to close';
    const tool=(act,ico,label,extra)=>'<button type="button" class="pxmt" data-act="'+act+'"'+(extra||'')+' aria-label="'+label+'" title="'+label+'">'+pxIco(ico)+'</button>';
    return '<div class="pxmapv" id="pxmapv"><div class="pxmapz" id="pxmapz"><div class="pxmapfit"><div class="bmap k-'+esc(M.kind)+(opt?' moving':'')+(tgt||heal?' targeting':'')+'" role="group" aria-label="Battle map, '+M.w+' by '+M.h+' squares of 5 feet">'+cells+'</div></div></div>'+over+
      '</div><div class="pxmapstrip"><p class="pxmaphint">'+hint+'</p>'+
      '<div class="pxmtools" role="group" aria-label="Map view">'+(pxCbPhone()?'':tool('popxmapz','rs_plus','Zoom in',' data-k="in"')+tool('popxmapz','rs_minus','Zoom out',' data-k="out"'))+tool('popxmapz','rs_target','Center on the acting hero',' data-k="me"')+tool('popxmapkey','help','Map key and cover rules',' aria-haspopup="dialog"')+'</div></div>';
  };
  const bt=visMapTap;
  visMapTap=function(c,x,y){
    const cb=pbCb(c);if(!cb)return bt.apply(this,arguments);
    const who=mapWho(c,x,y);
    if(who&&cb.hs[who]){
      if(visCanAct(c)&&pbHealing(c)){DM.cui.ally=who;render(false);return}
      if(VIS.mapMode==='move'){DM.cuiErr=pbName(c,who)+' is standing there. You can pass through an ally’s square, but not stop in it.';render(false);return}
      pxCbChipPop(c,who);return;
    }
    if(who==='pc'&&visCanAct(c)&&pbHealing(c)){DM.cui.ally=cb.mount;render(false);return}
    return bt.apply(this,arguments);
  };
  const bc=visCanAct;
  visCanAct=function(c){const cb=pbCb(c);if(cb&&(cb.autoHold||cb.aiWait||cb.dsave||c.pbWipe||(cb.cur==='pc'?pbTurnCtl(c,cb.mount):pbCtrl(c,cb.mount))!=='manual'))return false;return bc.apply(this,arguments)};
})();

/* ---------- 3. the footer: whose turn, auto turns, the AI choosing, death saves, reactions ---------- */
function pbDeathCard(c){
  const d=c.state.death,nm=pbName(c,c.combat.mount),dots=(n,cls)=>[0,1,2].map(k=>'<i class="pxdd'+(k<n?' '+cls:'')+'"></i>').join('');
  HELP.death={t:'Death saves',h:'<p>At 0 HP a hero is dying. On each of their turns they roll a d20: 10 or higher is a success, below 10 a failure. A natural 20 brings them back with 1 HP, a natural 1 counts as two failures.</p><p>Three successes: stable. Three failures: dead. Damage while dying adds a failure (two for a critical hit). Any healing wakes them up.</p>'};
  return '<div class="dmroll pxnote pbds" role="group" aria-label="Death saving throw"><div class="pxnoteh">'+pbAv(c,c.combat.mount)+'<b>'+esc(nm)+' is dying</b>'+helpBtn('death','Death saves')+'</div><p class="pxrline">Successes '+dots(d.s,'ok')+' <span class="sr">'+d.s+' of 3</span> · Failures '+dots(Math.min(3,d.f),'bad')+' <span class="sr">'+Math.min(3,d.f)+' of 3</span></p>'+
    '<div class="pxnbtns"><button type="button" class="btn primary" data-act="popxpbds">Roll death save</button></div></div>';
}
(function(){
  const bf=pxCbFootHTML;
  pxCbFootHTML=function(c){
    const cb=pbCb(c);if(!cb||pxCbRevCur())return bf.apply(this,arguments);
    const F=b=>'<footer class="dmfoot pxfoot pxcbfoot"><div class="cbt">'+b+'</div></footer>';
    if(cb.prompt){const h=pbPromptHero(c);return F('<div class="pxcbstat" role="status">'+pbAv(c,h)+'<span class="pxetag">Reaction</span><span>'+esc(pbName(c,h))+': decide on the map.</span></div>')}
    if(cb.autoHold){const id=cb.autoHold.id;
      return F('<div class="pxcbstat pbauto" role="status">'+pbAv(c,id)+'<span class="pbat"><b>'+esc(pbName(c,id))+(VIS.pbPause?' is waiting (paused)':' is acting')+'</b><span class="pxsmall">'+(pbTurnCtl(c,id)==='auto_ai'?'Auto with AI':'Auto with rules')+'</span></span>'+
        '<button type="button" class="btn sm" data-act="popxpbpause" aria-pressed="'+VIS.pbPause+'">'+pxIco(VIS.pbPause?'play':'pb_pause')+'<span>'+(VIS.pbPause?'Resume':'Pause')+'</span></button><button type="button" class="btn sm" data-act="popxpbskip">'+pxIco('right')+'<span>Skip</span></button>'+helpBtn('pbauto','What Auto does')+'</div>')}
    if(cb.aiWait){const id=cb.aiWait.id;return F('<div class="pxcbstat pbauto" role="status">'+pbAv(c,id)+'<span class="pbat"><b><span class="pxthink">'+esc(pbName(c,id))+' is choosing<span class="px-caret" aria-hidden="true"></span></span></b><span class="pxsmall">Auto with AI</span></span>'+helpBtn('pbauto','What Auto does')+'</div>')}
    if(cb.dsave)return F(pbDeathCard(c));
    if(cb.cur==='pc'&&pbTurnCtl(c,cb.mount)!=='manual'&&!DM.busy)return F('<div class="pxcbstat" role="status">'+pbAv(c,cb.mount)+'<span>'+esc(pbName(c,cb.mount))+' is acting.</span></div>');
    return bf.apply(this,arguments);
  };
  const bl=pxCbLogHTML;
  pxCbLogHTML=function(c){let h=bl.apply(this,arguments);if(pbCb(c))h=h.replace(/<div class="dme pxnote pxdeath"[\s\S]*?<\/p><\/div>/,'');return h};
})();
HELP.pbauto={t:'What Auto does',h:'<p><b>Auto with rules</b> plays a hero with simple, predictable rules, without using the AI. In order:</p><ol><li>If an ally is down or under half HP and this hero can heal, heal the one who needs it most.</li><li>If an enemy is in reach, attack the weakest one in reach.</li><li>Otherwise move toward the nearest enemy and attack if possible.</li><li>Ranged heroes keep their distance when they can and shoot.</li><li>Spellcasters use their best damage spell while they have spell slots (healers keep their last slot for healing), otherwise a cantrip.</li><li>Class features: Rage when enemies are close, Second Wind under half HP, Sneak Attack whenever its condition is met.</li></ol><p>Auto heroes also take opportunity attacks and cast Shield or Hellish Rebuke when it helps.</p><p><b>Auto with AI</b>: the app lists every valid action for the hero; the AI picks one and says why; the app checks it, then rolls everything. If the AI fails or picks something invalid, Auto with rules decides that turn.</p><p><b>Pause</b> stops before the hero acts. <b>Resume</b> carries on. A change of control mode applies from that hero’s next turn. <b>Skip</b> stops waiting and acts at once. The speed is the Turn speed in Settings.</p>'};

/* ---------- 4. the spell card: heal an ally ---------- */
(function(){
  const bp=cbPanelHTML;
  cbPanelHTML=function(c){
    let h=bp.apply(this,arguments);const cb=pbCb(c),U=DM.cui||{};
    if(!cb||U.mode!=='spell'||!U.spell||!pbHealing(c))return h;
    const i=dmSpellInfo(U.spell),rg=PBX_HEAL_RG(i.name);if(!U.ally)U.ally=cb.mount;
    const chips='<div class="chips pbheal" role="group" aria-label="Heal who"><span class="small muted">Heal:</span>'+pbFighters(c).filter(id=>!pbDead(pbSt(c,id))).map(id=>{const s=pbSt(c,id),d=id===cb.mount?0:pbHealRange(c,id),far=d>rg;
      return '<button type="button" class="chip" data-act="popxpbally" data-id="'+esc(id)+'" aria-pressed="'+(U.ally===id)+'"'+(far?' disabled':'')+'>'+esc(id===cb.mount?pbName(c,id)+' (self)':pbName(c,id))+' <span class="muted">'+(s.hp===0?'down':s.hp+'/'+s.hpMax)+(id===cb.mount?'':' · '+d+' ft'+(far?' (too far)':''))+'</span></button>'}).join('')+'</div>';
    const at=h.indexOf('<div class="chips"><button type="button" class="btn primary" data-act="cbgo"');
    return at<0?h+chips:h.slice(0,at)+chips+h.slice(at);
  };
  const bu=cbUi;
  cbUi=function(a,ds){
    const c=DM.cur,cb=pbCb(c),U=DM.cui||{};
    if(cb&&a==='cbgo'&&U.mode==='spell'&&U.spell&&pbHealing(c)&&U.ally&&U.ally!==cb.mount)PBX.healTo=U.ally;
    if(cb&&a==='cb'&&ds&&ds.v==='loh'){const near=pbFighters(c).filter(id=>id!==cb.mount&&!pbDead(pbSt(c,id))&&pbSt(c,id).hp<pbSt(c,id).hpMax&&pbHealRange(c,id)<=5);if(near.length){pbLohPop(c,near);return}}
    try{return bu.apply(this,arguments)}finally{PBX.healTo=null}
  };
})();
function PBX_HEAL_RG(n){return PB_HEAL_RG[n]||5}
function pbLohPop(c,near){
  const cb=c.combat,F=dmFeat(c),me=cb.mount;
  const btn=(id,lab)=>'<button type="button" class="pxqp" data-act="popxpbloh" data-id="'+esc(id)+'"><b>'+esc(lab)+'</b><span>'+(pbSt(c,id).hp===0?'Down':pbSt(c,id).hp+'/'+pbSt(c,id).hpMax+' HP')+'</span></button>';
  const el=popOpen({title:'Lay on Hands ('+F.loh+' left)',body:'<div class="ddtext"><p>Choose who to heal. You can touch heroes within 5 ft.</p><div class="pxqps">'+(c.state.hp<c.state.hpMax?btn(me,pbName(c,me)+' (self)'):'')+near.map(id=>btn(id,pbName(c,id))).join('')+'</div></div>',foot:'',cls:'pxqpop'});el.dataset.autoclose='1';
}

/* ---------- 5. the Party panel: who controls each hero ---------- */
function pbCtlSeg(c,id){
  const cur=pbCtrl(c,id);
  return '<div class="seg pbctl" role="group" aria-label="Who plays '+esc(pbName(c,id))+'">'+[['manual','Manual'],['auto_rules','Auto: rules'],['auto_ai','Auto: AI']].map(o=>'<button type="button" class="segb" data-act="popxpbctl" data-id="'+esc(id)+'" data-v="'+o[0]+'" aria-pressed="'+(cur===o[0])+'">'+o[1]+'</button>').join('')+'</div>';
}
(function(){
  const bt=pyTabHTML;
  pyTabHTML=function(c){
    let h=bt.apply(this,arguments);if(!pbOn(c))return h;
    const P=c.party,mates=P.members.filter(m=>m.id!==P.captain);
    const all=mates.length&&mates.every(m=>pbCtrl(c,m.id)===pbCtrl(c,mates[0].id))?pbCtrl(c,mates[0].id):'';
    let ctl='<section class="pbctls" aria-label="Who controls each hero"><div class="pbctlh"><h4>Who controls each hero</h4>'+helpBtn('pbauto','What Auto does')+'</div>';
    P.members.forEach(m=>{ctl+='<div class="pbctlr"><span class="pbctln">'+(m.id===pbCrownId(c)?pbCrownIco():'')+esc(pbName(c,m.id))+'</span>'+pbCtlSeg(c,m.id)+'</div>'});
    ctl+='<div class="pbctlr all"><span class="pbctln">All teammates</span><div class="seg pbctl" role="group" aria-label="All teammates">'+[['manual','Manual'],['auto_rules','Auto: rules'],['auto_ai','Auto: AI']].map(o=>'<button type="button" class="segb" data-act="popxpbctlall" data-v="'+o[0]+'" aria-pressed="'+(all===o[0])+'">'+o[1]+'</button>').join('')+'</div></div>';
    ctl+='<p class="small muted">Changes count from each hero’s next turn. Auto with rules uses no AI.</p>';
    if(!c.combat&&c.state.rest)ctl+='<div class="pyacts"><button type="button" class="btn sm" data-act="popxpbrest">'+pxIco('heart')+'<span>Spend hit dice</span></button></div>';
    ctl+='</section>';
    const at=h.indexOf('<div class="pyacts"><button type="button" class="btn" data-act="popxpystory"');
    return at<0?h+ctl:h.slice(0,at)+ctl+h.slice(at);
  };
})();

/* ---------- 6. captain popups, Game Over, the short-rest popup ---------- */
function pbOpenCapPop(c){
  const P=c.party,open=document.querySelector('#ddpop .pbcap');
  if(open&&P.newCapAsk&&open.closest('#ddpop').dataset.kind==='act')popClose({now:true});else if(open)return;
  if(P.newCapAsk){
    const L=pbLiving(c);if(!L.length){P.newCapAsk=false;return}
    const el=popOpen({title:'Choose a new captain',body:'<div class="ddtext pbcapb"><p>'+esc(pbName(c,P.captain))+' has died. Choose the hero who leads the party from now on. The captain is the hero who talks in the story.</p><div class="pxqps">'+
      L.map(id=>'<button type="button" class="pxqp" data-act="popxpbnewcap" data-id="'+esc(id)+'"><b>'+esc(pbName(c,id))+'</b><span>'+esc(pbCS(c,id).character.race+' '+pbCS(c,id).character.class)+' · '+pbSt(c,id).hp+'/'+pbSt(c,id).hpMax+' HP</span></button>').join('')+'</div></div>',foot:'',cls:'pxqpop pbcap'});el.dataset.kind='new';
    return;
  }
  if(P.actAsk){
    const L=pbLiving(c).filter(id=>id!==P.captain&&pbConscious(pbSt(c,id)));if(!L.length){P.actAsk=false;return}
    const el=popOpen({title:'Choose an acting captain',body:'<div class="ddtext pbcapb"><p>'+esc(pbName(c,P.captain))+' is unconscious. Choose a teammate to lead for now. The crown goes back to '+esc(pbName(c,P.captain))+' as soon as they are conscious again.</p><div class="pxqps">'+
      L.map(id=>'<button type="button" class="pxqp" data-act="popxpbact" data-id="'+esc(id)+'"><b>'+esc(pbName(c,id))+'</b><span>'+esc(pbCS(c,id).character.race+' '+pbCS(c,id).character.class)+' · '+pbSt(c,id).hp+'/'+pbSt(c,id).hpMax+' HP</span></button>').join('')+'</div></div>',foot:'',cls:'pxqpop pbcap'});
    el.dataset.cb='pbCapClosed';el.dataset.kind='act';
  }
}
function pbCapClosed(){const c=DM.cur;if(!c||!c.party)return;const P=c.party;if(P.actAsk&&!P.acting){const L=pbLiving(c).filter(id=>id!==P.captain&&pbConscious(pbSt(c,id)));if(L.length){P.acting=L[0];P.actAsk=false;dmLog('sys',pbName(c,L[0])+' leads as acting captain while '+pbName(c,P.captain)+' is down.');dmSave();setTimeout(()=>render(false),0)}}}
function pbGameOverHTML(c){
  const K=!!c.pbCheck;
  return '<div class="shellwrap pxplay pxcalm pbgo"><section class="pbgocard" role="alertdialog" aria-labelledby="pbgot"><span class="pbgoi">'+pxIco('skull')+'</span><h2 id="pbgot">Game over</h2><p>Every hero has fallen.</p>'+
    (K?'<p class="small muted">Retry fight goes back to the checkpoint the app saved when this fight began.</p>':'')+
    '<div class="pbgob">'+(K?'<button type="button" class="btn primary" data-act="popxpbretry">'+pxIco('rs_target')+'<span>Retry fight</span></button>':'')+
    '<button type="button" class="btn" data-act="popxpblog">'+pxIco('scroll')+'<span>View battle log</span></button><button type="button" class="btn" data-act="navexit">'+pxIco('house')+'<span>Back to home</span></button></div></section></div>';
}
function pbRestHTML(c){
  const cap=c.state,on=!!cap.rest;
  let h='<div class="ddtext pbrest"><p>'+(on?'Short rest: each hero can spend hit dice to heal (the app rolls the die and adds Constitution).':'Spend hit dice during a short rest.')+'</p>';
  pbLiving(c).forEach(id=>{const s=pbSt(c,id),left=s.hd.max-s.hd.used,why=!on?'Not resting':s.hp===0?'Unconscious':s.hp>=s.hpMax?'Full HP':left<=0?'No hit dice left':'';
    h+='<div class="pbrr"><span class="pbrn">'+pbAv(c,id)+'<span><b>'+esc(pbName(c,id))+'</b><span class="pxsmall">HP <span class="pxnum">'+s.hp+'/'+s.hpMax+'</span> · hit dice <span class="pxnum">'+left+'/'+s.hd.max+'</span> '+esc(s.hd.die)+'</span></span></span>'+
      '<button type="button" class="btn sm" data-act="popxpbhd" data-id="'+esc(id)+'"'+(why?' disabled':'')+'>'+(why?esc(why):'Spend a hit die')+'</button></div>'});
  return h+'</div>';
}
function pbOpenRest(c){
  const el=document.querySelector('#ddpop .pbrestpop');
  if(el){el.querySelector('#ddbody').innerHTML=pbRestHTML(c);return}
  popOpen({title:'Short rest: hit dice',body:pbRestHTML(c),foot:'<button type="button" class="btn" data-act="popxpbautohd">Auto spend</button><button type="button" class="btn primary" data-popclose>Done</button>',cls:'pxvpop pbrestpop'});
}
(function(){
  const bc=pxCombatHTML;
  pxCombatHTML=function(c){if(pbCb(c)&&c.pbWipe)return pbGameOverHTML(c);return bc.apply(this,arguments)};
})();

/* ---------- 7. the logs name the hero ---------- */
function pbHeroLine(t){return /^(You |Your |Off-hand attack|Martial Arts|Second Wind|Lay on Hands|Heroism|Opportunity attack \(your reaction\))/.test(t)}
function pbNameShort(short,text,nm){let s=pbYou(short,nm);if(pbHeroLine(text)&&s.indexOf(esc(nm))<0)s='<b class="pbwho">'+esc(nm)+'</b> · '+s;return s}
(function(){
  const br=pxCbRollEntry;
  pxCbRollEntry=function(e,i){
    const c=DM.cur,nm=pbOn(c)?pbLogName(c,e):'';if(!nm)return br.apply(this,arguments);
    let h=br.apply(this,arguments);const short=pxCbShort(e.text),ns=pbNameShort(short,e.text,nm);
    h=h.replace('<span class="pxcbt">'+short+'</span>','<span class="pxcbt">'+ns+'</span>');
    const k=VIS.dmap&&VIS.dmap['roll:'+i];if(k){k.detail=k.detail.replace('<p>'+esc(e.text)+'</p>','<p>'+esc(pbYou(e.text,nm))+'</p>');k.main=pbYou(k.main,nm)}
    return h;
  };
  const be=dmEntryHTML;
  dmEntryHTML=function(e,i){const c=DM.cur,nm=pbOn(c)&&e&&e.role==='sys'?pbLogName(c,e):'';if(!nm)return be.apply(this,arguments);return be.call(this,Object.assign({},e,{text:pbFxTxt(c,e,pbYou(e.text,nm),nm)}),i)};
  /* battle log */
  const brc=blRecord;
  blRecord=function(role,text,extra){const r=brc.apply(this,arguments);try{const c=DM.cur,L=c&&c.log,le=L&&L[L.length-1],b=c&&c.blog;if(pbOn(c)&&le&&le.hero&&b&&b.cur){const e=b.cur.ents[b.cur.ents.length-1];if(e&&e.b===le.bn)e.h=le.hero}}catch(e){}return r};
  const bto=blTurnOf;
  blTurnOf=function(c){const cb=pbCb(c);if(cb&&(cb.cur==='pc'||cb.autoHold||cb.aiWait))return {r:cb.round||1,t:pbName(c,cb.mount)};return bto.apply(this,arguments)};
  const bw=blWho;
  blWho=function(t,k,tn){const c=DM.cur;if(pbOn(c)&&tn&&pbIds(c).some(id=>pbName(c,id)===tn))return bw.call(this,t,k,'You');return bw.apply(this,arguments)};
  const bs=blShort;
  blShort=function(e){const s=bs.apply(this,arguments),c=DM.cur;if(!pbOn(c)||!e.h)return s;const nm=pbName(c,e.h);if(e.k==='fx')return pbFxTxt(c,{fx:true},s,esc(nm));if(e.k==='xp'||e.k==='init')return s;return pbNameShort(s,e.x,nm)};
  const bk=blBreak;
  blBreak=function(e){const s=bk.apply(this,arguments),c=DM.cur;if(!pbOn(c)||!e.h)return s;return pbYou(s,esc(pbName(c,e.h)))};
  const bp=blPass;
  blPass=function(e,f){if(String(f).indexOf('h:')===0)return e.h===f.slice(2);return bp.apply(this,arguments)};
  const bfi=blFullInner;
  blFullInner=function(c){
    let h=bfi.apply(this,arguments);if(!pbOn(c))return h;
    const F=VIS.blF||(VIS.blF={f:'all',open:{}});
    const chips=[['all','All']].concat(pbIds(c).map(id=>['h:'+id,pbName(c,id)])).concat([['foe','Enemies'],['fx','Effects']]).map(x=>'<button type="button" class="pxtiny pxblchip" data-act="popxbflt" data-v="'+esc(x[0])+'" aria-pressed="'+(F.f===x[0])+'"><span>'+esc(x[1])+'</span></button>').join('');
    return h.replace(/<div class="pxblchips" role="group" aria-label="Show">[\s\S]*?<\/div>/,'<div class="pxblchips" role="group" aria-label="Show">'+chips+'</div>');
  };
  const bsu=blSumText;
  blSumText=function(p){const t=bsu.apply(this,arguments);return pbOn(DM.cur)?t.replace(' · you dealt ',' · the party dealt ').replace(' · you took ',' · the party took ').replace(/^You were knocked out/,'The party was knocked out').replace(/^You escaped/,'The party escaped'):t};
})();
/* Settings: one speed for auto heroes and enemies */
(function(){const b=pxSetRows;pxSetRows=function(){return b.apply(this,arguments).replace('Enemy turn speed','Turn speed').replace('How fast enemy turns play in a fight','How fast auto heroes and enemies play in a fight')}})();

/* ---------- 8. after every render: popups, pacing, zoom ---------- */
function pbModal(){return !!document.querySelector('#ddpop .pbcap')}
function pbTick(){
  PBX.timer=null;const c=DM.cur;if(!c||!pbCb(c))return;const cb=c.combat;
  if(!cb.autoHold||VIS.pbPause||DM.busy||pxCbRevCur()||pbModal())return;
  pbAutoGo(c,false);dmSave();render(false);
}
function pbCenter(sel){
  const v=document.getElementById('pxmapv'),z=document.getElementById('pxmapz');if(!v||!z)return;const t=z.querySelector(sel);if(!t)return;
  const m=VIS.mz,W=v.clientWidth,H=v.clientHeight,Z=z.getBoundingClientRect(),r=t.getBoundingClientRect();
  const cx=(r.left+r.width/2-Z.left)/m.s,cy=(r.top+r.height/2-Z.top)/m.s;m.x=W/2-cx*m.s;m.y=H/2-cy*m.s;pxMapApply();
}
(function(){
  const base=dmAfterRender;
  dmAfterRender=function(){
    const r=base.apply(this,arguments);
    try{
      const c=DM.cur;if(!pbOn(c))return r;
      const P=c.party;
      if((P.actAsk||P.newCapAsk)&&(!document.querySelector('#ddpop')||(P.newCapAsk&&document.querySelector('#ddpop[data-kind=act]'))))pbOpenCapPop(c);
      if(VIS.pbRestPop){VIS.pbRestPop=false;if(!c.combat)pbOpenRest(c)}
      const cb=pbCb(c);if(!cb||c.pbWipe)return r;
      /* tokens stay at least about 44 px at the normal zoom on small screens; pinch or the buttons zoom out */
      const bm=document.querySelector('.pxcb .bmap');
      if(bm&&cb.map){const key=c.id+'|'+cb.map.g+'|'+(window.innerWidth>>4)+'x'+(window.innerHeight>>4);
        if(VIS.pbZoomKey!==key){VIS.pbZoomKey=key;const cell=bm.getBoundingClientRect().width/cb.map.w/(VIS.mz.s||1);if(cell>0&&cell<45.5){VIS.mz.s=Math.min(3,45.5/cell);VIS.pbZoomHero=null}else if(VIS.mz.s>1&&cell>=45.5){VIS.mz={s:1,x:0,y:0}}pxMapApply()}
        const act=pbCurId(c);if(VIS.mz.s>1.01&&cb.hs[act]&&VIS.pbZoomHero!==act+'|'+cb.round){VIS.pbZoomHero=act+'|'+cb.round;pbCenter('.tok.pbh.cur')}}
      if(cb.autoHold&&!PBX.timer&&!VIS.pbPause&&!DM.busy&&!pxCbRevCur()&&!pbModal())PBX.timer=setTimeout(pbTick,PX_FS_MS[VIS.foeSpeed]||1100);
      if(cb.aiWait&&PBX.aiFor!==cb.aiWait.id)pbAiTurn(c,cb.aiWait.id);
    }catch(e){console.error(e)}
    return r;
  };
})();

/* ---------- 9. actions ---------- */
(function(){
  const base=pxsAct;
  pxsAct=function(a,ds){
    const c=DM.cur;
    if(a==='popxbflt'&&c&&pbOn(c)&&String(ds.v||'').indexOf('h:')===0){const F=VIS.blF||(VIS.blF={f:'all',open:{}});F.f=String(ds.v);blFullRefresh(c);return}
    if(a.indexOf('popxpb')!==0||!c)return base.apply(this,arguments);
    const cb=pbCb(c),P=c.party;
    switch(a){
      case 'popxpbctl':{const m=pbMem(c,ds.id);if(m&&PY_CTRL.includes(ds.v)){m.control=ds.v;if(cb&&cb.autoHold&&cb.autoHold.id===ds.id&&ds.v==='manual'){clearTimeout(PBX.timer);PBX.timer=null;pbAutoGo(c,false)}dmSave();
        const pop=document.querySelector('#ddpop .pxvpop .pbctl[aria-label="Who plays '+pbName(c,ds.id)+'"]');if(pop)pop.outerHTML=pbCtlSeg(c,ds.id);render(false)}return}
      case 'popxpbctlall':{if(!PY_CTRL.includes(ds.v))return;P.members.forEach(m=>{if(m.id!==P.captain)m.control=ds.v});if(cb&&cb.autoHold&&ds.v==='manual'){clearTimeout(PBX.timer);PBX.timer=null;pbAutoGo(c,false)}dmSave();render(false);return}
      case 'popxpbpause':VIS.pbPause=!VIS.pbPause;if(VIS.pbPause){clearTimeout(PBX.timer);PBX.timer=null}render(false);return;
      case 'popxpbskip':clearTimeout(PBX.timer);PBX.timer=null;VIS.pbPause=false;if(cb&&cb.autoHold){pbAutoGo(c,false);dmSave()}render(false);return;
      case 'popxpbds':{if(!cb||!cb.dsave)return;pbMount(c,cb.mount);const r=pbDeathSave(c);if(r!=='up')pbEndTurn(c);dmSave();render(false);return}
      case 'popxpbally':{const U=DM.cui||{};U.ally=ds.id;render(false);return}
      case 'popxpbloh':{if(!cb)return;popClose({now:true});DM.cuiErr=pbLayOnHands(c,ds.id)||'';FX.src='You';fxSync(c);FX.src='';dmSave();render(false);return}
      case 'popxpbact':{if(!pbConscious(pbSt(c,ds.id)))return;P.acting=ds.id;P.actAsk=false;popClose({now:true});dmLog('sys',pbName(c,ds.id)+' leads as acting captain while '+pbName(c,P.captain)+' is down.');dmSave();render(false);return}
      case 'popxpbnewcap':{if(pbDead(pbSt(c,ds.id)))return;const was=pbName(c,P.captain);popClose({now:true});pbSetCaptain(c,ds.id);dmLog('sys',pbName(c,ds.id)+' is the new captain of the party, after the death of '+was+'.');dmSave();render(true);return}
      case 'popxpbretry':pbRetry(c);dmSave();render(true);return;
      case 'popxpblog':blFull(c);return;
      case 'popxpbrest':pbOpenRest(c);return;
      case 'popxpbhd':{const e=pbSpendHD(c,ds.id);if(e)VIS.qmsg=e;dmSave();pbOpenRest(c);render(false);return}
      case 'popxpbautohd':pbAutoSpend(c);dmSave();pbOpenRest(c);render(false);return;
    }
  };
})();
