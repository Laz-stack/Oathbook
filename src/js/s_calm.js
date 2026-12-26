/* ===== CALM PLAY SCREEN (revamp step 2D): the story is the star =====
   Look, layout, fonts, settings and display behaviour only. Every game button still runs the same action as
   before (dmsend, dmsug, dmroll, dmskip, dmretry, dmstop, cbrest, navexit, cbcast, porsave, dmhd ...).
   The typing effect only reveals text that is already complete in the page; the full text is what is saved. */
Object.assign(PX_ICO,{
  focus:['###...###','#.......#','#.......#','.........','.........','.........','#.......#','#.......#','###...###'],
  pin:['..#####..','..#####..','...###...','...###...','.#######.','....#....','....#....','....#....','....#....'],
  close:['#.......#','.#.....#.','..#...#..','...#.#...','....#....','...#.#...','..#...#..','.#.....#.','#.......#'],
  check:['.........','........#','.......##','#.....##.','##...##..','.##.##...','..###....','...#.....','.........'],
  rs_status:['..##.##..','.#######.','#########','#########','#########','.#######.','..#####..','...###...','....#....'],
  rs_inv:['...###...','..#...#..','.#######.','#.......#','#.#####.#','#.#...#.#','#.#####.#','#.......#','.#######.'],
  rs_wpn:['.......##','......###','.....###.','#...###..','.#.###...','..###....','..###....','.#..#....','#........'],
  rs_spl:['#########','##.....##','##..#..##','##.###.##','########.','##.###.##','##..#..##','##.....##','#########'],
  rs_feat:['#########','#...#...#','#..###..#','#.#####.#','#..###..#','.#.#.#.#.','.#.....#.','..#...#..','...###...'],
  rs_jour:['#########','#.......#','#.#####.#','#.......#','#.#####.#','#.......#','#.###...#','#.......#','#########'],
  rs_por:['..#####..','.#.....#.','.#.#.#.#.','.#.....#.','..#...#..','...###...','.#######.','#.......#','#########'],
  down:['....#....','....#....','....#....','....#....','#...#...#','.#..#..#.','..#.#.#..','...###...','....#....']
});
/* ---------- remembered choices (this device only) ---------- */
function pxGet(k,d){try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}}
function pxSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
VIS.typing=pxGet('oathbook.typing','on')!=='off';
VIS.tspeed=['slow','normal','fast'].includes(pxGet('oathbook.typespeed','normal'))?pxGet('oathbook.typespeed','normal'):'normal';
VIS.focus=pxGet('oathbook.focus','off')==='on';
VIS.pin=pxGet('oathbook.railpin','off')==='on';
VIS.ideas=pxGet('oathbook.ideas','on')!=='off';
/* text width: narrow, comfy, wide, full. Not chosen yet = Wide on tablet and PC, Full on phones (decided in the CSS) */
const PX_TW=[['narrow','Narrow'],['comfy','Comfortable'],['wide','Wide'],['full','Full']];
VIS.tw=PX_TW.some(o=>o[0]===pxGet('oathbook.twidth',''))?pxGet('oathbook.twidth',''):'';
function pxTwNow(){return VIS.tw||(window.innerWidth<600?'full':'wide')}
NAV.calm=pxGet('oathbook.calm','off')==='on';
VIS.rtab=VIS.pin?'status':null;
VIS.atBottom=true;VIS.logTop=0;VIS.pill=false;
/* Calm colors: one attribute on the page, the shared design system does the rest */
(function(){const base=navLook;navLook=function(){const r=base.apply(this,arguments);try{if(NAV.calm)document.documentElement.setAttribute('data-calm','');else document.documentElement.removeAttribute('data-calm')}catch(e){}return r}})();
try{navLook()}catch(e){}

/* ---------- top bar: each fact once ---------- */
function pxRailOn(c){return !!(c&&!(c.combat&&!c.ended)&&pxDockOn())}
function visTopBar(c){
  const st=c.state,ch=c.character,ac=cbAC(c),left=st.slots?st.slots.max-st.slots.used:0,rail=pxRailOn(c);
  const cs=st.cond.map(cap).concat(st.exh?['Exhaustion '+st.exh]:[]);
  if(st.hp===0)cs.unshift(st.death.dead?'Dead':st.death.stable?'Stable':'Dying');
  const day='Day '+(st.day||1)+' \u00b7 '+(st.time||'Morning'),loc=st.loc||'',scene=day+(loc?' \u00b7 '+loc:'');
  const porAct=rail?' data-act="popxrail" data-k="por"':' data-act="popxsheet" data-k="por"';
  const B=(act,ico,label,extra)=>'<button type="button" class="pxtbtn" data-act="'+act+'" aria-label="'+label+'" title="'+label+'"'+(extra||'')+'>'+pxIco(ico)+'</button>';
  const orbs=(cls)=>st.slots?'<span class="orbs sm '+cls+'" role="img" aria-label="'+left+' of '+st.slots.max+' spell slots left" title="Spell slots">'+Array.from({length:st.slots.max},(x,i)=>'<i class="orb'+(i<left?' on':'')+'"></i>').join('')+'</span>':'';
  const extra=(st.temp?'<span class="tmpchip" title="Temporary hit points">+'+st.temp+' temp</span>':'')+
    (typeof fxStripHTML==='function'?fxStripHTML(c):(cs.length?'<span class="tag warn" title="'+esc(cs.join(', '))+'">'+esc(cs[0])+(cs.length>1?' +'+(cs.length-1):'')+'</span>':''))+orbs('pxo-p');
  return '<header class="topbar pxtop"><div class="pxr1">'+
    '<button type="button" class="tme pxtpor"'+porAct+' aria-label="Portrait: '+esc(ch.name)+'" title="Portrait"><span class="tmepor">'+portraitSVG(porFromCampaign(c),'head',ch.name)+'</span></button>'+
    '<div class="pxtmid"><div class="pxtname"><b>'+esc(ch.name)+'</b><span class="pxlvl" aria-label="Level '+(ch.level||1)+'"><span class="pxlvl-l">Level </span><span class="pxlvl-s">Lv </span><span class="pxnum">'+(ch.level||1)+'</span></span></div>'+
    '<div class="pxtstats"><span class="thp" role="img" aria-label="'+st.hp+' of '+st.hpMax+' hit points"><span class="k kt">HP</span>'+pxSegHp(st.hp,st.hpMax)+'<b class="pxnum">'+st.hp+'/'+st.hpMax+'</b></span>'+
    '<span class="vac" title="Armor Class" aria-label="Armor Class '+ac+'"><span class="k kt">AC</span><span class="ki" aria-hidden="true">'+pxIco('shield')+'</span><b class="pxnum">'+ac+'</b></span>'+orbs('pxo-t')+'</div></div>'+
    '<div class="pxtbtns">'+B('popxfocus','focus','Focus mode: hide everything but the story',' aria-pressed="false"')+
    (rail?B('popxset','gear','Settings',' aria-haspopup="dialog"'):'<button type="button" class="pxtbtn round" data-act="drawer" aria-label="Open the character menu" aria-haspopup="dialog" title="Character menu">'+pxIco('menu')+'</button>')+
    B('navexit','house','Save and exit to Home')+'</div></div>'+
    '<div class="pxr2"><div class="pxscene"><button type="button" class="scene pxsc" data-act="popxscene" aria-haspopup="dialog" aria-label="Scene: '+esc(scene)+'. Tap for details" title="'+esc(scene)+'"><span class="pxscd">'+esc(day)+'</span>'+(loc?'<span class="pxscl"> \u00b7 '+esc(loc)+'</span>':'<span class="pxscl"></span>')+'</button></div>'+
    (extra?'<div class="pxtx">'+extra+'</div>':'')+
    '<div class="pxmarks"><span class="pxdiceind'+(VIS.anim?' on':'')+'" role="img" aria-label="Dice animation '+(VIS.anim?'on':'off')+'" title="Dice animation '+(VIS.anim?'on':'off')+' (change it in Settings)">'+pxIco('dice')+'</span>'+
    '<span class="pxsaved" role="img" aria-label="Saved" title="Saved">'+pxIco('check')+'</span><span id="dmsave" class="tsave" role="status">'+esc(DM.saveNote)+'</span>'+
    (VIS.focus?'<button type="button" class="pxtbtn pxunfocus" data-act="popxfocus" aria-pressed="true" aria-label="Leave focus mode" title="Leave focus mode">'+pxIco('focus')+'</button>':'')+'</div></div></header>';
}
/* the "Saved" text becomes a small check; a problem shows as a short warning */
function pxSaveMark(){
  const n=document.getElementById('dmsave'),sc=n&&n.closest('.pxtop');if(!sc)return;
  const t=(n.textContent||'').trim();sc.classList.toggle('saved',t==='Saved');sc.classList.toggle('unsaved',!!t&&t!=='Saved');
}
(function(){try{new MutationObserver(()=>pxSaveMark()).observe(document.body,{subtree:true,characterData:true,childList:true})}catch(e){}})();

/* ---------- story entries ---------- */
function dmEntryHTML(e,i){
  if(e.role==='player')return '<div class="dme pl" data-i="'+i+'"><span class="sr">You: </span>'+dmParas(e.text)+'</div>';
  if(e.role==='roll')return visRollEntry(e,i);
  if(e.role==='sys')return '<div class="dme sys" data-i="'+i+'">'+esc(e.text)+'</div>';
  if(e.foe)return '<div class="dme foe" data-i="'+i+'">'+dmNarrHTML(e.text)+'</div>';
  let h='<div class="dme dm" data-i="'+i+'">'+(e.header?'<div class="dmhdr">'+esc(e.header)+'</div>':'')+'<span class="sr">Dungeon Master: </span>'+dmNarrHTML(e.text);
  if((e.applied&&e.applied.length)||(e.rejected&&e.rejected.length)){
    h+='<p class="dmchg">'+(e.applied||[]).map(t=>'<span class="ok">'+esc(t)+'</span>').join(' · ')+((e.applied||[]).length&&(e.rejected||[]).length?' · ':'')+(e.rejected||[]).map(t=>'<span class="warn">Not applied: '+esc(t)+'</span>').join(' · ')+'</p>';
  }
  return h+'</div>';
}
/* a roll result is one small line: little dice, the sum, the result; the full line is behind "?" */
function pxRollShort(e){
  const r=e.roll,t=String(e.text||'');
  if(r&&typeof r==='object'&&r.label){
    const b=r.bonus?(r.bonus>0?' + ':' − ')+Math.abs(r.bonus):'';
    return esc(r.label)+': <span class="pxnum">'+r.kept+b+' = '+r.total+'</span>'+(r.dc!=null?' vs DC <span class="pxnum">'+r.dc+'</span>':'')+(typeof r.success==='boolean'?' · <b class="'+(r.success?'ok':'bad')+'">'+(r.success?'Success':'Failure')+'</b>':'');
  }
  if(/^Random event check/.test(t))return /EVENT!/.test(t)?'<b class="warn">Random event!</b> Something happens.':'Random event check: nothing happens.';
  const gs=rollParse(t);
  if(gs.length){const g=gs[0];const lab=(t.split(':')[0]||g.label||'Roll').slice(0,40);const tail=(t.match(/→\s*([^(]{1,40})/)||[])[1];
    return esc(lab)+(g.total!=null?': <span class="pxnum">'+(g.kv.join(' + ')+(g.mod>0?' + '+g.mod:g.mod<0?' − '+Math.abs(g.mod):''))+' = '+g.total+'</span>':'')+(tail?' → '+esc(tail.trim()):'');}
  return esc(t.length>90?t.slice(0,90).replace(/\s+\S*$/,'')+'...':t);
}
function visRollEntry(e,i){
  const gs=rollParse(e.text),key='roll:'+i;
  const dice=gs.length?'<span class="dtray">'+gs.map(g=>g.dice.map(d=>dieSVG(d.n,d.v,d.cls)).join('')).join('')+'</span>':'';
  const nat=gs.some(g=>g.nat==='nat20')?' nat20':gs.some(g=>g.nat==='nat1')?' nat1':'';
  VIS.dmap[key]={main:'Roll',detail:(gs.length?rollHTML(e.text):'')+'<p>'+esc(e.text)+'</p>',extra:''};
  return '<div class="dme roll pxsysl'+(dice?' hasdice':'')+nat+'" data-i="'+i+'">'+dice+'<span class="dform pxrs">'+pxRollShort(e)+'</span>'+
    '<button type="button" class="pxq2" data-act="popxvis" data-k="'+key+'" aria-label="Roll details" title="Details">?</button>'+(dice?'<button type="button" class="skipdice" data-act="diceskip">Skip</button>':'')+'</div>';
}
function dmRollCard(c){
  const q=c.pending,m=dmRollMath(c,q),death=q.kind==='death';
  const mode=m.mode==='adv'?'Advantage':m.mode==='dis'?'Disadvantage':'';
  const why=m.mode==='adv'?m.adv.join(', '):m.mode==='dis'?m.dis.join(', '):(m.adv.length&&m.dis.length?'advantage and disadvantage cancel out':'');
  HELP.rollq={t:dmRollLabel(q),h:'<p>'+(death?'You are at 0 HP. 10 or higher is a success; three successes and you stabilize, three failures and you die.':'Your bonus: '+esc(m.notes.join(', '))+'.')+'</p>'+(why?'<p>'+esc(why.charAt(0).toUpperCase()+why.slice(1))+'.</p>':'')+(m.autoFail?'<p class="warn">'+esc(m.autoFail)+'.</p>':'')+(dmLucky(c.character)?'<p>Lucky: a natural 1 is rerolled.</p>':'')+'<p>The app rolls the dice. The Dungeon Master never makes up a roll.</p>'};
  return '<div class="dmroll pxrollreq pxnote" role="group" aria-label="Roll needed"><div class="pxnoteh"><span class="pxrqt">Roll needed</span><b>'+esc(dmRollLabel(q))+'</b>'+helpBtn('rollq','How this roll works')+'</div>'+
    '<p class="pxrline">'+(death?'Successes <span class="pxnum">'+c.state.death.s+'/3</span> · Failures <span class="pxnum">'+c.state.death.f+'/3</span>':'DC <span class="pxnum">'+q.dc+'</span> · Bonus <span class="pxnum">'+sg(m.bonus)+'</span>')+(mode?' · <b class="'+m.mode+'">'+mode+'</b>':'')+(m.autoFail?' · <span class="warn">'+esc(m.autoFail)+'</span>':'')+'</p>'+
    (q.reason?'<p class="pxrwhy">'+esc(q.reason)+'</p>':'')+
    '<div class="pxnbtns"><button type="button" class="btn primary" data-act="dmroll"'+(DM.busy?' disabled':'')+'>'+pxIco('dice')+'Roll '+(m.mode==='normal'?'d20':'2d20')+'</button>'+(death?'':'<button type="button" class="btn" data-act="dmskip"'+(DM.busy?' disabled':'')+'>Do something else</button>')+'</div></div>';
}
function pxAfterHTML(c){ /* the after-fight choice, inline at the end of the story */
  const p=c.postCombat,st=c.state;
  const head={victory:'Victory!',escaped:'You escaped.',peace:'The fight is over.',down:'You were knocked out.'}[p.why]||'The fight is over.';
  HELP.after={t:'After the fight',h:'<p>HP '+st.hp+'/'+st.hpMax+', hit dice '+(st.hd.max-st.hd.used)+'/'+st.hd.max+(st.slots?', spell slots '+(st.slots.max-st.slots.used)+'/'+st.slots.max:'')+'.</p><p><b>Short rest</b> (1 hour): spend hit dice to heal'+(st.slots&&st.slots.pact?' and get your Pact Magic slots back':'')+'.</p><p><b>Long rest</b> (8 hours): all HP, spell slots and half your hit dice come back.</p><p><b>Keep going</b>: carry on without resting.</p><p>The app may roll for a random event while you rest.</p>'};
  return '<div class="dme pxnote pxafter" role="group" aria-label="After the fight"><div class="pxnoteh"><b>'+head+(p.xp?' +<span class="pxnum">'+p.xp+'</span> XP,':'')+' HP <span class="pxnum">'+st.hp+'/'+st.hpMax+'</span></b>'+helpBtn('after','After the fight')+'</div>'+
    '<div class="pxnbtns"><button type="button" class="btn primary" data-act="cbrest" data-v="short"'+(st.hp===0||DM.busy?' disabled':'')+'>Short rest</button><button type="button" class="btn" data-act="cbrest" data-v="long"'+(DM.busy?' disabled':'')+'>Long rest</button><button type="button" class="btn" data-act="cbrest" data-v="none">Keep going</button></div></div>';
}
(function(){const base=cbUi;cbUi=function(a,ds){if(a==='cbrest'&&ds&&ds.v==='none'&&DM.cur&&DM.cur.postCombat&&!DM.busy)VIS.afterLine={cid:DM.cur.id,n:DM.cur.log.length};return base.apply(this,arguments)}})();

/* ---------- footer ---------- */
function pxQuickHTML(c){
  const Q=[['attack','sword','Attack'],['cast','spark','Cast'],['check','eye','Check'],['rest','fire','Rest']];
  return '<div class="pxquick" role="group" aria-label="Quick actions">'+Q.map(q=>{const why=pxQuickWhy(c,q[0]);
    return '<button type="button" class="pxq q-'+q[0]+(VIS.qopen===q[0]?' on':'')+'" data-act="popxq" data-k="'+q[0]+'"'+(why?' aria-disabled="true" data-why="'+esc(why)+'"':' aria-haspopup="dialog"')+'>'+pxIco(q[1])+'<span>'+q[2]+'</span></button>'}).join('')+'</div>';
}
function pxFootHTML(c){
  let h='<footer class="dmfoot pxfoot">';
  if(c.ended)return h+'<p class="pxended">This campaign has ended. You can read the story above, or start a new campaign.</p></footer>';
  if(c.pending&&c.pending.kind==='death')return h+'</footer>';
  const off=DM.busy||DM.ai!=='on'?' disabled':'',sug=(c.suggestions&&c.suggestions.length&&!c.pending)?c.suggestions:null;
  if(sug&&VIS.ideas)h+='<div class="pxideas"><button type="button" class="pxideat" data-act="popxideas" aria-expanded="true" aria-controls="pxsug" title="Hide the ideas">Ideas</button><div class="chips dmsug" id="pxsug" role="group" aria-label="Suggested actions">'+
    sug.map((x,i)=>'<button type="button" class="chip" data-act="dmsug" data-i="'+i+'" title="'+esc(x)+'"'+off+'><span>'+esc(x)+'</span></button>').join('')+'</div></div>';
  h+='<div class="dmin">'+(sug&&!VIS.ideas?'<button type="button" class="pxideab" data-act="popxideas" aria-expanded="false" title="Show the ideas">Ideas <span class="pxnum">'+sug.length+'</span></button>':'')+
    '<label class="lbl sr" for="dmin">What do you do?</label><textarea id="dmin" rows="1" maxlength="1500" placeholder="What do you do?"'+off+'>'+esc(DM.draft)+'</textarea><button type="button" class="btn primary pxsend" data-act="dmsend"'+off+'>'+pxIco('send')+'<span>Send</span></button></div>';
  h+=pxQuickHTML(c)+(VIS.qmsg?'<p class="pxqmsg" role="status">'+esc(VIS.qmsg)+'</p>':'');
  if(DM.ai!=='on')h+='<p class="pxqmsg" role="status">'+(DM.ai==='loading'?'Connecting to the AI...':'The AI Dungeon Master is not available here. '+helpBtn('ainote','AI Dungeon Master'))+'</p>';
  if(DM.ai!=='on'&&DM.ai!=='loading')HELP.ainote={t:'AI Dungeon Master',h:'<p>The AI Dungeon Master is not available in this view (Claude access is off or was declined). You can still read your campaign. Close and reopen the app and choose Allow to play.</p>'};
  return h+'</footer>';
}

/* ---------- character panel: rail on wide screens, bottom sheet on phones ---------- */
/* id, full name, icon, short label (the short label shows on hover or press; the full name on long-press) */
const PX_TABS2=[['status','Status','rs_status','Status'],['inv','Inventory','rs_inv','Items'],['wpn','Weapons','rs_wpn','Weapons'],['spl','Spells','rs_spl','Spells'],['feat','Features','rs_feat','Features'],['jour','Quests & Notes','rs_jour','Quests'],['por','Portrait','rs_por','Portrait']];
function pxTabs(c,sheet){return PX_TABS2.filter(t=>t[0]!=='spl'||c.character.spellcasting).concat(sheet?[['set','Settings','gear']]:[])}
function visStatusBody(c){ /* name, HP and AC live in the top bar, so they are not repeated here */
  const ch=c.character,st=c.state,cb=c.combat,spd=cb?cbSpeed(c):ch.speed;
  let h='<div class="stats4">'+[['Initiative',vfmt(ch.initiative)],['Speed',spd+' ft'],['Proficiency',vfmt(ch.proficiencyBonus)],['Passive Perception',ch.passivePerception],['XP',(st.xp||0)]].map(x=>'<div class="vstat"><span class="lbl">'+x[0]+'</span><b class="pxnum">'+esc(x[1])+'</b></div>').join('')+'</div>';
  const cs=st.cond.map(x=>[cap(x),VIS_COND[x]||'']);if(st.exh)cs.push(['Exhaustion '+st.exh,VIS_EXH.slice(0,st.exh).join('; ')+'.']);
  h+='<h4>Conditions</h4>'+(cs.length?cs.map(x=>visRow('cd:'+x[0],'<span class="rn"><b class="warn">'+esc(x[0])+'</b></span>',esc(x[1]))).join(''):'<p class="small muted">None right now.</p>');
  h+='<h4>Ability scores</h4><div class="grid2">'+ABIL.map(a=>{const s=ch.abilityScores[a],sv=ch.savingThrows[a];
    return visRow('ab:'+a,'<span class="rn">'+esc(ABN[a])+'</span><span class="vv pxnum">'+s.score+' ('+sg(s.modifier)+')</span>',
      esc(ABN[a])+' '+s.score+', modifier '+sg(s.modifier)+'. Saving throw '+sg(sv.bonus)+(sv.proficient?' (proficient)':'')+'. Skills: '+esc(SKILLS.filter(k=>k[1]===a).map(k=>k[0]).join(', ')||'none')+'.')}).join('')+'</div>';
  const svp=ABIL.filter(a=>ch.savingThrows[a].proficient).map(a=>ABN[a]);
  h+='<h4>Saving throws and skills</h4>'+visRow('sv:all','<span class="rn">Saving throws</span><span class="vv">'+esc(svp.join(', ')||'none')+'</span>',
    '<ul class="pxlist">'+ABIL.map(a=>{const sv=ch.savingThrows[a];return '<li><span>'+(sv.proficient?'<i class="pdot" title="Proficient"></i>':'<i class="pdot off"></i>')+esc(ABN[a])+'</span><b class="pxnum">'+sg(sv.bonus)+'</b></li>'}).join('')+'</ul><p class="small muted">● = proficient: '+sg(ch.proficiencyBonus)+' is added.</p>');
  const nP=SKILLS.filter(k=>ch.skills[k[0]]&&ch.skills[k[0]].proficient).length;
  h+=visRow('sk:all','<span class="rn">Skills</span><span class="vv">'+nP+' proficient</span>',
    '<ul class="pxlist">'+SKILLS.map(k=>{const s=ch.skills[k[0]];if(!s)return '';return '<li><span>'+(s.expertise?'<i class="pdot ex" title="Expertise"></i>':s.proficient?'<i class="pdot" title="Proficient"></i>':'<i class="pdot off"></i>')+esc(k[0])+' <small>'+esc(ABN[k[1]])+'</small></span><b class="pxnum">'+sg(s.bonus)+'</b></li>'}).join('')+'</ul><p class="small muted">● = proficient'+(SKILLS.some(k=>ch.skills[k[0]]&&ch.skills[k[0]].expertise)?', double dot = expertise':'')+'.</p>');
  return h;
}
function pxPortraitBody(c){
  const ch=c.character,pp=porFromCampaign(c),m=pp.mood;
  return '<div class="pxporbig">'+portraitSVG(pp,'bust',porLabel(pp)+'. '+porMoodLabel(m))+'</div><p class="pxporwho">'+esc(ch.race+' '+ch.class)+' · <span class="tag'+(m==='normal'?'':m==='win'?' ok':' warn')+'">'+esc(porMoodLabel(m))+'</span></p><div class="porsaverow">'+porSaveBtn(' data-src="camp"')+'</div>';
}
function pxSetRows(){
  return pxsRow('Text size',navSeg('navtext',NAV_TEXT,NAV.text))+
    pxsRow('Theme',navSeg('navtheme',[['auto','Auto'],['light','Light'],['dark','Dark']],NAV.theme))+
    pxsRow('Text width',navSeg('popxtw',PX_TW,pxTwNow()),'How wide the story lines are')+
    pxsRow('Calm colors',pxsSw('popxcalm',NAV.calm?'off':'on',NAV.calm,'Calm colors'),'Softer, warmer colors')+
    pxsRow('Typing effect',pxsSw('popxtype',VIS.typing?'off':'on',VIS.typing,'Typing effect'),'Story text appears as it is written')+
    pxsRow('Typing speed',navSeg('popxtspeed',[['slow','Slow'],['normal','Normal'],['fast','Fast']],VIS.tspeed))+
    pxsRow('Dice and animations',pxsSw('navanim',VIS.anim?'off':'on',!!VIS.anim,'Dice and animations'),'Rolling dice, typing and sliding');
}
function pxPanelBody(c,tab){
  VIS.dmap=VIS.dmap||{};
  const b={status:()=>visHDRow(c)+visStatusBody(c),inv:()=>visInvBody(c),wpn:()=>visWeaponsBody(c),spl:()=>visSpellsBody(c),feat:()=>visFeatBody(c),jour:()=>visJournalBody(c),por:()=>pxPortraitBody(c),set:()=>'<div class="pxsetrows">'+pxSetRows()+'</div>'}[tab];
  return '<div class="dbody" id="dbody">'+(b?b():'')+'</div>';
}
function visDrawerHTML(c){
  if(pxRailOn(c)){
    if(VIS.focus)return '';
    const tabs=pxTabs(c,false);
    if(VIS.rtab&&!tabs.some(t=>t[0]===VIS.rtab))VIS.rtab='status';
    let h='<nav class="pxrail" aria-label="Character panel">'+tabs.map(t=>'<button type="button" class="pxrb'+(VIS.rtab===t[0]?' on':'')+'" data-act="popxrail" data-k="'+t[0]+'" data-short="'+esc(t[3]||t[1])+'" data-full="'+esc(t[1])+'" aria-pressed="'+(VIS.rtab===t[0])+'" aria-label="'+t[1]+'">'+pxIco(t[2])+'</button>').join('')+'</nav>';
    if(VIS.rtab){const t=tabs.find(x=>x[0]===VIS.rtab);
      h+='<aside class="pxrpanel'+(VIS.pin?' pinned':' float')+'" aria-label="'+t[1]+'"><div class="pxrph"><h2>'+t[1]+'</h2>'+
        '<button type="button" class="pxtbtn sm" data-act="popxpin" aria-pressed="'+VIS.pin+'" aria-label="'+(VIS.pin?'Unpin the panel':'Pin the panel open')+'" title="'+(VIS.pin?'Unpin':'Pin open')+'">'+pxIco('pin')+'</button>'+
        '<button type="button" class="pxtbtn sm" data-act="popxrail" data-k="" id="dclose" aria-label="Close the panel" title="Close">'+pxIco('close')+'</button></div>'+pxPanelBody(c,VIS.rtab)+'</aside>';}
    return h;
  }
  if(!VIS.drawer)return '';
  const tabs=pxTabs(c,true);if(!tabs.some(t=>t[0]===VIS.tab))VIS.tab='status';
  const on=VIS.drawerAnim?'':' on';
  return '<div class="dback'+on+'" data-act="drawerclose"></div><aside class="drawer'+(VIS.drawerAnim?'':' open')+'" role="dialog" aria-modal="true" aria-label="Character menu">'+
    '<div class="dtabs" role="tablist">'+tabs.map(t=>'<button type="button" role="tab" class="dtab" data-act="dtab" data-k="'+t[0]+'" aria-selected="'+(VIS.tab===t[0])+'">'+pxIco(t[2])+'<span>'+t[1]+'</span></button>').join('')+
    '<button type="button" class="pxtbtn sm" data-act="drawerclose" id="dclose" aria-label="Close the menu" title="Close">'+pxIco('close')+'</button></div>'+pxPanelBody(c,VIS.tab)+'</aside>';
}

/* ---------- the whole play screen ---------- */
function dmPlayHTML(){
  const c=DM.cur,inc=!!(c.combat&&!c.ended),rail=pxRailOn(c);
  VIS.docked=false;VIS.dmap={};
  if(rail){VIS.drawer=false;VIS.drawerAnim=false;if(VIS.pin&&!VIS.rtab)VIS.rtab='status'}
  let h='<div class="shellwrap pxplay pxcalm'+(inc?' incombat':'')+(rail&&!VIS.focus?' wide':'')+(VIS.focus?' focus':'')+' tw-'+(VIS.tw||'auto')+(rail&&VIS.pin&&VIS.rtab&&!VIS.focus?' pinned':'')+'">'+visTopBar(c)+(inc?visCombatBar(c):'');
  let log=c.log.map(dmEntryHTML).join('');
  if(!inc&&!c.ended){
    if(VIS.afterLine&&VIS.afterLine.cid===c.id&&!c.postCombat)log+='<div class="dme sys">The fight is over. You keep going.</div>';
    if(c.postCombat&&!c.pending)log+=pxAfterHTML(c);
    if(c.pending)log+=dmRollCard(c);
  }
  if(DM.busy)log+='<div class="dme pxthinking" role="status"><span class="pxthink">The Dungeon Master is thinking<span class="px-caret" aria-hidden="true"></span></span>'+(inc?'':'<button type="button" class="btn sm" data-act="dmstop">Stop</button>')+'</div>';
  else if(!inc&&DM.err){HELP.dmerr={t:'The Dungeon Master did not answer',h:'<p>'+esc(DM.err)+'</p>'};
    log+='<div class="dme pxnote pxerrn" role="alert"><div class="pxnoteh"><b>The Dungeon Master did not answer.</b>'+helpBtn('dmerr','What happened')+'</div>'+(DM.canRetry&&c.awaiting?'<div class="pxnbtns"><button type="button" class="btn primary" data-act="dmretry">Try again</button></div>':'')+'</div>'}
  h+='<div class="narr"><div class="dmlog" id="dmlog" aria-live="polite">'+log+'</div>'+
    '<button type="button" class="pxnewpill" data-act="popxbottom" hidden>'+pxIco('down')+'<span>New message</span></button>'+
    '<button type="button" class="pxtobottom" data-act="popxbottom" aria-label="Scroll to the newest message" title="Newest message" hidden>'+pxIco('down')+'</button></div>';
  h+=inc?'<footer class="dmfoot">'+dmCombatHTML(c)+'</footer>':pxFootHTML(c);
  h+=visDrawerHTML(c)+'</div>';
  return h;
}

/* ---------- reading comfort: scroll only when already at the bottom; typing effect ---------- */
function pxLog(){return document.getElementById('dmlog')}
function pxNearBottom(l){return l.scrollHeight-l.clientHeight-l.scrollTop<48}
function pxPillUpdate(){
  const l=pxLog();if(!l)return;const at=pxNearBottom(l);VIS.atBottom=at;VIS.logTop=l.scrollTop;if(at)VIS.pill=false;
  const p=document.querySelector('.pxnewpill'),b=document.querySelector('.pxtobottom');
  if(p)p.hidden=!(VIS.pill&&!at);if(b)b.hidden=at||(VIS.pill&&!at);
}
document.addEventListener('scroll',e=>{if(e.target&&e.target.id==='dmlog'&&!VIS.progScroll){VIS.follow=false;pxPillUpdate()}},true);
function pxScrollTo(top){const l=pxLog();if(!l)return;VIS.progScroll=true;l.scrollTop=top;VIS.logTop=l.scrollTop;setTimeout(()=>{VIS.progScroll=false;pxPillUpdate()},0)}
(function(){const base=dmSend;dmSend=function(){VIS.forceBottom=true;return base.apply(this,arguments)}})();
const PX_CPS={slow:35,normal:75,fast:160};
function pxTypeOn(){return VIS.typing&&VIS.anim&&!visReduced()}
function pxTypeWrap(el){ /* splits the entry's words into spans once; the layout is final from the start, so nothing moves */
  if(el.dataset.tw)return [].slice.call(el.querySelectorAll('.tw'));
  el.dataset.tw='1';const out=[];
  const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentNode&&n.parentNode.closest('.dmhdr,.sr,.dmchg')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
  nodes.forEach(n=>{const parts=n.textContent.split(/(\s+)/);const f=document.createDocumentFragment();
    parts.forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){f.appendChild(document.createTextNode(p));return}const s=document.createElement('span');s.className='tw';s.textContent=p;f.appendChild(s);out.push(s)});
    n.parentNode.replaceChild(f,n)});
  return out;
}
function pxTypeStop(all){
  const t=VIS.ty;if(!t)return;clearTimeout(t.timer);t.timer=null;
  if(all){t.shown=Infinity;document.querySelectorAll('.dme.typing .tw').forEach(s=>s.classList.add('on'));document.querySelectorAll('.dme.typing').forEach(e=>e.classList.remove('typing'));VIS.ty=null}
}
function pxTypeRun(){
  const t=VIS.ty;if(!t)return;const l=pxLog();const el=l&&l.querySelector('.dme[data-i="'+t.i+'"]');if(!el){VIS.ty=null;return}
  const words=pxTypeWrap(el);el.classList.add('typing');
  for(let k=0;k<Math.min(t.shown,words.length);k++)words[k].classList.add('on');
  clearTimeout(t.timer);
  const step=()=>{
    if(VIS.ty!==t)return;
    const ws=[].slice.call(el.querySelectorAll('.tw'));if(!el.isConnected)return;
    if(t.shown>=ws.length){el.classList.remove('typing');VIS.ty=null;return}
    const w=ws[t.shown++];w.classList.add('on');
    if(VIS.follow&&l){const wr=w.getBoundingClientRect(),lr=l.getBoundingClientRect();if(wr.bottom>lr.bottom-16)pxScrollTo(l.scrollTop+(wr.bottom-lr.bottom)+48)}
    t.timer=setTimeout(step,Math.max(12,Math.round((w.textContent.length+1)*1000/PX_CPS[VIS.tspeed||'normal'])));
  };
  t.timer=setTimeout(step,40);
}
document.addEventListener('click',e=>{const d=e.target&&e.target.closest&&e.target.closest('.dme.typing');if(d)pxTypeStop(true)},true);
(function(){
  const base=dmAfterRender;
  dmAfterRender=function(){
    const c=DM.cur,keepTop=VIS.logTop,wasBottom=VIS.atBottom;
    const r=base.apply(this,arguments);
    const l=pxLog();if(!c||!l)return r;
    let fresh=false,from=0;
    if(VIS.tyCid!==c.id){VIS.tyCid=c.id;VIS.tySeen=c.log.length;VIS.ty=null;VIS.pill=false;VIS.forceBottom=true}
    else if(c.log.length>VIS.tySeen){fresh=true;from=VIS.tySeen;VIS.tySeen=c.log.length}
    else if(c.log.length<VIS.tySeen)VIS.tySeen=c.log.length;
    /* start typing the newest Dungeon Master message that just arrived */
    if(fresh&&pxTypeOn()){for(let k=c.log.length-1;k>=from;k--){if(c.log[k].role==='dm'&&!c.log[k].foe){pxTypeStop(true);VIS.ty={i:k,shown:0,timer:null};break}}}
    if(!pxTypeOn())pxTypeStop(true);
    /* where to scroll */
    if(VIS.forceBottom||wasBottom){
      VIS.forceBottom=false;
      const tgt=VIS.ty&&l.querySelector('.dme[data-i="'+VIS.ty.i+'"]');
      if(tgt&&fresh){const top=tgt.offsetTop-16,max=l.scrollHeight-l.clientHeight;pxScrollTo(Math.min(max,Math.max(0,top)));VIS.follow=true}
      else pxScrollTo(l.scrollHeight);
      VIS.pill=false;
    }else{pxScrollTo(keepTop);if(fresh)VIS.pill=true}
    if(VIS.ty)pxTypeRun();
    pxPillUpdate();pxSaveMark();
    return r;
  };
})();

/* ---------- long press on an idea chip shows its full text ---------- */
(function(){
  let t=null,fired=false,til=0,sx=0,sy=0;
  const chip=e=>e.target&&e.target.closest&&e.target.closest('.dmsug .chip');
  document.addEventListener('pointerdown',e=>{const c=chip(e);if(!c||e.button>0)return;fired=false;sx=e.clientX;sy=e.clientY;clearTimeout(t);
    t=setTimeout(()=>{t=null;fired=true;til=Date.now()+900;const i=+c.dataset.i,x=DM.cur&&DM.cur.suggestions[i];if(!x)return;
      const el=popOpen({title:'Idea',body:'<div class="ddtext"><p>'+esc(x)+'</p></div>',foot:'<button type="button" class="btn primary" data-act="dmsug" data-i="'+i+'"'+(DM.busy||DM.ai!=='on'?' disabled':'')+'>Do this</button>',cls:'pxvpop'});el.dataset.autoclose='1'},550)});
  const stop=()=>{clearTimeout(t);t=null};
  ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,stop,true));
  document.addEventListener('pointermove',e=>{if(t&&(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10))stop()},true);
  document.addEventListener('click',e=>{if(fired&&Date.now()<til&&chip(e)){fired=false;e.stopImmediatePropagation();e.preventDefault()}},true);
  document.addEventListener('contextmenu',e=>{if(chip(e))e.preventDefault()});
})();

/* ---------- actions added by this layer ---------- */
(function(){
  const base=pxsAct;
  pxsAct=function(a,ds){
    if(a==='popxfocus'){VIS.focus=!VIS.focus;pxSet('oathbook.focus',VIS.focus?'on':'off');render(false);return}
    if(a==='popxrail'){const k=ds.k||'';if(!k){VIS.rtab=null;VIS.pin=false;pxSet('oathbook.railpin','off')}else VIS.rtab=(VIS.rtab===k&&!VIS.pin)?null:k;VIS.tab=VIS.rtab||VIS.tab;render(false);return}
    if(a==='popxpin'){VIS.pin=!VIS.pin;pxSet('oathbook.railpin',VIS.pin?'on':'off');if(VIS.pin&&!VIS.rtab)VIS.rtab='status';render(false);return}
    if(a==='popxsheet'){VIS.tab=ds.k||'status';VIS.drawer=true;VIS.drawerAnim=true;VIS.dscroll=0;render(false);return}
    if(a==='popxscene'){const c=DM.cur;if(!c)return;const st=c.state;
      const el=popOpen({title:'Where and when',body:'<div class="pxscinfo"><p><span class="k">Day</span><b>'+(st.day||1)+'</b></p><p><span class="k">Time</span><b>'+esc(st.time||'Morning')+'</b></p><p><span class="k">Place</span><b>'+esc(st.loc||'Unknown')+'</b></p></div>',foot:'',cls:'pxvpop'});return}
    if(a==='popxset'){VIS.setPop=true;render(false);return}
    if(a==='popxcalm'){NAV.calm=ds.v==='on';pxSet('oathbook.calm',NAV.calm?'on':'off');navLook();render(false);return}
    if(a==='popxtype'){VIS.typing=ds.v==='on';pxSet('oathbook.typing',VIS.typing?'on':'off');if(!VIS.typing)pxTypeStop(true);render(false);return}
    if(a==='popxtw'){if(PX_TW.some(o=>o[0]===ds.v)){VIS.tw=ds.v;pxSet('oathbook.twidth',ds.v)}render(false);return}
    if(a==='popxtspeed'){if(['slow','normal','fast'].includes(ds.v)){VIS.tspeed=ds.v;pxSet('oathbook.typespeed',ds.v)}render(false);return}
    if(a==='popxideas'){VIS.ideas=!VIS.ideas;pxSet('oathbook.ideas',VIS.ideas?'on':'off');render(false);return}
    if(a==='popxbottom'){const l=pxLog();if(l){VIS.pill=false;l.scrollTo?l.scrollTo({top:l.scrollHeight,behavior:VIS.anim&&!visReduced()?'smooth':'auto'}):(l.scrollTop=l.scrollHeight)}return}
    if(a==='popxq'){const c=DM.cur;if(c&&!pxQuickWhy(c,ds.k)){VIS.qopen=ds.k;const q=document.querySelector('.pxq.q-'+ds.k);if(q)q.classList.add('on')}return base(a,ds)}
    return base(a,ds);
  };
})();
/* the quick-button "pressed" look ends when its popup closes */
(function(){const base=popClose;popClose=function(){if(VIS.qopen){VIS.qopen=null;document.querySelectorAll('.pxq.on').forEach(b=>b.classList.remove('on'))}return base.apply(this,arguments)}})();
/* Settings popup on wide screens stays in step with the switches */
(function(){
  const bw=pxsWant,bc=pxsClosed;
  pxsWant=function(){if(VIS.setPop&&NAV.screen==='app'&&S.view==='play'&&DM.screen==='play'&&DM.cur)return {k:'play:set',fn:()=>({title:'Settings',body:'<div class="pxsetrows">'+pxSetRows()+'</div>',foot:''})};if(VIS.setPop)VIS.setPop=false;return bw.apply(this,arguments)};
  pxsClosed=function(pk){if(pk==='play:set')VIS.setPop=false;return bc.apply(this,arguments)};
})();
/* the unpinned panel closes with Escape */
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&VIS.rtab&&!VIS.pin&&!POP.el&&DM.cur&&S.view==='play'){VIS.rtab=null;render(false)}});

/* ---------- side rail labels: short label on hover/press/keyboard focus, full name on long-press ---------- */
(function(){
  let tip=null,hideT=null,lpT=null,fired=false,til=0,sx=0,sy=0,cur=null;
  const rb=e=>e.target&&e.target.closest&&e.target.closest('.pxrb');
  function el(){if(!tip||!tip.isConnected){tip=document.createElement('div');tip.className='pxtip';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.appendChild(tip)}return tip}
  function show(b,full){clearTimeout(hideT);const t=el();t.textContent=full?b.dataset.full:b.dataset.short;t.classList.toggle('full',!!full);t.hidden=false;cur=b;
    const r=b.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight;
    t.style.left=Math.max(8,r.left-8-w)+'px';t.style.top=Math.max(8,Math.min(innerHeight-h-8,r.top+(r.height-h)/2))+'px'}
  function hide(delay){clearTimeout(hideT);hideT=setTimeout(()=>{if(tip)tip.hidden=true;cur=null},delay||0)}
  document.addEventListener('pointerover',e=>{const b=rb(e);if(b&&e.pointerType==='mouse')show(b,false)});
  document.addEventListener('pointerout',e=>{const b=rb(e);if(b&&e.pointerType==='mouse')hide(0)});
  document.addEventListener('focusin',e=>{const b=rb(e);if(b&&b.matches(':focus-visible'))show(b,false)});
  document.addEventListener('focusout',e=>{if(rb(e))hide(0)});
  document.addEventListener('pointerdown',e=>{const b=rb(e);if(!b||e.button>0)return;fired=false;sx=e.clientX;sy=e.clientY;show(b,false);clearTimeout(lpT);
    lpT=setTimeout(()=>{lpT=null;fired=true;til=Date.now()+900;show(b,true)},550)});
  const up=e=>{clearTimeout(lpT);lpT=null;if(cur&&e.pointerType!=='mouse')hide(fired?1600:900)};
  ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,up,true));
  document.addEventListener('pointermove',e=>{if(lpT&&(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10)){clearTimeout(lpT);lpT=null}},true);
  /* a long-press only shows the name; it does not open or close the panel */
  document.addEventListener('click',e=>{if(fired&&Date.now()<til&&rb(e)){fired=false;e.stopImmediatePropagation();e.preventDefault()}},true);
  document.addEventListener('contextmenu',e=>{if(rb(e))e.preventDefault()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide(0)});
  window.addEventListener('resize',()=>hide(0));
  window.pxTipHide=()=>hide(0);
})();

/* ---------- ideas row: a soft fade on the right edge while more ideas are hidden ---------- */
function pxIdeasFade(){
  const w=document.querySelector('.pxideas'),s=w&&w.querySelector('.dmsug');if(!s)return;
  w.classList.toggle('more',s.scrollWidth-s.clientWidth-s.scrollLeft>4);
  w.classList.toggle('moreL',s.scrollLeft>4);
}
document.addEventListener('scroll',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('dmsug'))pxIdeasFade()},true);
window.addEventListener('resize',()=>pxIdeasFade());
(function(){const base=dmAfterRender;dmAfterRender=function(){const r=base.apply(this,arguments);try{pxIdeasFade();if(window.pxTipHide)pxTipHide()}catch(e){}return r}})();

/* ---------- scrollbar width, so the story column and the footer line up exactly ---------- */
function pxSbw(){
  const l=pxLog(),w=l&&l.closest('.pxcalm');if(!w)return;
  const v=Math.max(0,l.offsetWidth-l.clientWidth)+'px';if(w.style.getPropertyValue('--sbw')!==v)w.style.setProperty('--sbw',v);
}
(function(){
  const base=dmAfterRender;dmAfterRender=function(){const r=base.apply(this,arguments);try{pxSbw();const l=pxLog();if(l&&window.ResizeObserver){if(VIS.sbwRO)VIS.sbwRO.disconnect();VIS.sbwRO=new ResizeObserver(()=>pxSbw());VIS.sbwRO.observe(l);[].forEach.call(l.children,c=>VIS.sbwRO.observe(c))}}catch(e){}return r};
  window.addEventListener('resize',()=>pxSbw());
})();
