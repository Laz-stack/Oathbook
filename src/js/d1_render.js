/* ===== RENDER HELPERS ===== */
const $=s=>document.querySelector(s);
const chip=(act,v,label,on,dis,title,extra)=>'<button type="button" class="chip" data-act="'+act+'" data-v="'+esc(v)+'"'+(extra||'')+' aria-pressed="'+(on?'true':'false')+'"'+(dis?' disabled':'')+(title?' title="'+esc(title)+'"':'')+'>'+esc(label)+'</button>';
/* styled dropdown: same options, same actions as before, only the look changed */
function ddLabel(l){
  const p=String(l).split(' · ');
  return '<span class="dd-txt"><span class="dd-main">'+esc(p[0])+'</span>'+(p.length>1?'<span class="dd-sub">'+esc(p.slice(1).join(' · '))+'</span>':'')+'</span>';
}
function sel(act,attrs,opts,val,ph){
  attrs=attrs||'';
  const key=act+'-'+attrs.replace(/[^a-z0-9]/gi,''),pairs=opts.map(o=>Array.isArray(o)?o:[o,o]),cur=pairs.find(p=>p[0]===val);
  const li=(v,l,on,cls)=>'<li role="option" tabindex="-1"'+(cls?' class="'+cls+'"':'')+' data-act="'+act+'" '+attrs+' data-ddk="'+key+'" data-val="'+esc(v)+'" aria-selected="'+on+'">'+ddLabel(l)+'</li>';
  return '<div class="dd dd-text"><button type="button" class="dd-btn'+(cur?'':' ph')+'" data-act="ddtoggle" data-ddk="'+key+'" aria-haspopup="dialog" aria-expanded="false">'+ddLabel(cur?cur[1]:(ph||'Choose…'))+'<i class="dd-caret" aria-hidden="true"></i></button>'+
    '<ul class="dd-list" role="listbox" hidden>'+li('',ph||'Choose…',!cur,'ph')+pairs.map(p=>li(p[0],p[1],p[0]===val,'')).join('')+'</ul></div>';
}
function langOpts(cur){
  const used=new Set([...(R()?R().langs:['Common']),...S.raceLangs,...S.bgLangs]);
  return LANGS.filter(l=>l===cur||!used.has(l));
}
/* long descriptions open in a tap-to-open sheet instead of stretching the page */
function detailBtn(k,label,preview){
  return '<button type="button" class="detbtn" data-act="popdetail" data-k="'+k+'" aria-haspopup="dialog"><span><b>'+esc(label)+'</b><small>'+esc(preview)+'</small></span><i aria-hidden="true">Read</i></button>';
}
function raceDetailHTML(r){return '<p class="muted">'+r.size+' · Speed '+r.speed+' ft · Languages: '+r.langs.join(', ')+'</p>'+r.traits.map(t=>'<p class="trait"><b>'+t[0]+'.</b> '+esc(t[1])+'</p>').join('')}
function classDetailHTML(k){
  return '<p class="muted">Hit die d'+k.hd+' · Saving throws: '+k.saves.map(a=>ABN[a]).join(', ')+'</p>'+
    (k.sum?'<p>'+esc(String(k.sum).replace(/^d\d+ · /,''))+'</p>':'')+
    '<p class="trait"><b>Armor.</b> '+(k.armor.length?k.armor.join(', '):'none')+'</p>'+
    '<p class="trait"><b>Weapons.</b> '+k.weapons.join(', ')+'</p>'+
    (k.tools.length?'<p class="trait"><b>Tools.</b> '+k.tools.join(', ')+'</p>':'')+
    '<p class="trait"><b>Skills.</b> Choose '+k.skillN+' (next to the Skills step).</p>'+
    k.feat.map(t=>'<p class="trait"><b>'+esc(t[0])+'.</b> '+esc(t[1])+'</p>').join('');
}
function bgDetailHTML(id){
  id=id||S.bg;
  if(id!=='acolyte')return '<p>Name your own background and pick any two skills.</p><p class="trait"><b>Languages.</b> Two of your choice.</p><p class="trait"><b>Equipment.</b> Common clothes and a belt pouch with 10 gp.</p><p class="trait"><b>Feature.</b> A small perk you describe in your own words.</p>';
  return '<p class="trait"><b>Skills.</b> Insight, Religion.</p><p class="trait"><b>Languages.</b> Two of your choice.</p><p class="trait"><b>Equipment.</b> A holy symbol, a prayer book, 5 sticks of incense, vestments, common clothes and a belt pouch with 15 gp.</p><p class="trait"><b>'+BGS.acolyte.feat[0]+'.</b> '+BGS.acolyte.feat[1]+'</p>';
}
const toggle=(arr,v,max)=>{const i=arr.indexOf(v);if(i>=0)arr.splice(i,1);else if(arr.length<max)arr.push(v)};

/* ===== STEPS ===== (explanations live behind the "?" next to each step title; full choice details behind the "i" on each tile) */
function stepRace(){
  const r=R();
  let h=stepHead(0,'Choose a race','<p>The SRD includes nine races. Four of them have one subrace in the SRD, shown in brackets.</p><p>Tap the <b>i</b> on a tile (or press and hold the tile) to read all of its traits.</p>'+(r?'<p class="trait"><b>'+esc(r.name)+'.</b> '+r.size+' · Speed '+r.speed+' ft · Languages: '+r.langs.join(', ')+'.</p>':''))+'<div class="cards">'+
  Object.entries(RACES).map(([id,x])=>tileHTML('race',id,S.race===id,x.name,String(x.sum))).join('')+'</div>';
  if(r){
    let f='';
    if(r.pick)f+='<div class="field"><span class="lbl">Two abilities for +1 (not Charisma)</span><div class="chips">'+ABIL.filter(a=>a!=='cha').map(a=>chip('asi',a,ABN[a],S.asiPick.includes(a),!S.asiPick.includes(a)&&S.asiPick.length>=2)).join('')+'</div></div>';
    if(r.dragon)f+='<div class="field"><label>Draconic ancestry</label>'+sel('dragon','',Object.keys(DRAGON).map(k=>[k,k+' dragon · '+DRAGON[k][0]]),S.dragon,'Choose ancestry…')+'</div>';
    if(r.cantrip)f+='<div class="field"><label>High elf cantrip (wizard list)</label>'+sel('racecantrip','',WIZC.filter(c=>c===S.raceCantrip||!S.cantrips.includes(c)),S.raceCantrip,'Choose cantrip…')+'</div>';
    if(r.extraLangs>1)f+='<div class="field"><label>Extra languages</label>'+selMulti({key:'racelang',act:'racelangt',max:r.extraLangs,chosen:S.raceLangs.slice(0,r.extraLangs),opts:LANGS.filter(l=>S.raceLangs.includes(l)||langOpts('').includes(l)),title:'Choose extra languages',ph:'Choose languages…'})+'</div>';
    else if(r.extraLangs){for(let i=0;i<r.extraLangs;i++)f+='<div class="field"><label>Extra language</label>'+sel('racelang','data-i="'+i+'"',langOpts(S.raceLangs[i]),S.raceLangs[i],'Choose language…')+'</div>'}
    if(r.tool)f+='<div class="field"><label>Tool proficiency</label>'+sel('racetool','data-i="0"',["Smith's tools","Brewer's supplies","Mason's tools"],S.raceTool[0],'Choose tool…')+'</div>';
    if(f)h+='<div class="detail pxfields">'+f+'</div>';
  }
  return h;
}
function stepClass(){
  const k=K();
  let h=stepHead(1,'Choose a class','<p>All twelve SRD classes at level 1. Cleric, Sorcerer and Warlock use the one subclass the SRD provides.</p><p>Each tile shows the hit die and the two saving throws. Tap the <b>i</b> (or press and hold the tile) for armor, weapons, skills and features.</p>')+'<div class="cards">'+
  Object.entries(CLASSES).map(([id,x])=>tileHTML('class',id,S.cls===id,x.name,'d'+x.hd+' · '+x.saves.map(a=>a.charAt(0).toUpperCase()+a.slice(1)).join(', ')+' saves')).join('')+'</div>';
  if(k){
    let f='';
    if(S.cls==='sorcerer')f+='<div class="field"><label>Dragon ancestor</label>'+sel('sdragon','',Object.keys(DRAGON).map(k=>[k,k+' dragon · '+DRAGON[k][0]+' damage']),S.sdragon,'Choose ancestor…')+'</div>';
    if(k.style)f+='<div class="field"><label>Fighting style</label>'+sel('fstyle','',Object.keys(STYLES).map(s=>[s,s+' · '+STYLES[s]]),S.fstyle,'Choose style…')+'</div>';
    if(k.toolPick&&k.toolPick.n>1)f+='<div class="field"><label>'+esc(k.toolPick.l)+'</label>'+selMulti({key:'clstool',act:'clstoolt',max:k.toolPick.n,chosen:S.clsTools.slice(0,k.toolPick.n),opts:k.toolPick.list,title:'Choose '+k.toolPick.l.toLowerCase(),ph:'Choose…'})+'</div>';
    else if(k.toolPick){for(let i=0;i<k.toolPick.n;i++)f+='<div class="field"><label>'+esc(k.toolPick.l)+(k.toolPick.n>1?' ('+(i+1)+')':'')+'</label>'+sel('clstool','data-i="'+i+'"',k.toolPick.list.filter(t=>t===S.clsTools[i]||!S.clsTools.includes(t)),S.clsTools[i],'Choose…')+'</div>'}
    if(f)h+='<div class="detail pxfields">'+f+'</div>';
  }
  return h;
}
function stepBg(){
  const b=B(),r=R();
  let h=stepHead(2,'Choose a background','<p>The SRD 5.1 contains one background, the Acolyte. For anything else, use the custom option: you name it and pick two skills.</p>'+(S.bg==='custom'?'<p class="trait"><b>Equipment.</b> Common clothes and a belt pouch with 10 gp.</p>':''))+'<div class="cards">'+
  Object.entries(BGS).map(([id,x])=>tileHTML('bg',id,S.bg===id,x.name,id==='acolyte'?'Insight, Religion · 15 gp':'2 skills of your choice · 10 gp')).join('')+'</div>';
  if(b){
    h+='<div class="detail pxfields">';
    if(S.bg!=='acolyte')h+='<div class="field"><label for="bgn">Background name</label><input type="text" id="bgn" data-fld="bgName" value="'+esc(S.bgName)+'" placeholder="e.g. Lighthouse Keeper"></div>'+
      '<div class="field"><label for="bgf">Background feature</label><textarea class="det-ta" rows="1" id="bgf" data-fld="bgFeature" placeholder="A small perk, in your own words.">'+esc(S.bgFeature)+'</textarea></div>'+
      '<div class="field pxwide"><span class="lbl">Two skills</span><div class="chips">'+SKILLS.map(s=>{const n=s[0],fx=r&&r.skills.includes(n);return chip('bgskill',n,n,S.bgSkills.includes(n),fx||(!S.bgSkills.includes(n)&&S.bgSkills.length>=2))}).join('')+'</div></div>';
    if(b.langs>1)h+='<div class="field"><label>Languages</label>'+selMulti({key:'bglang',act:'bglangt',max:b.langs,chosen:S.bgLangs.slice(0,b.langs),opts:LANGS.filter(l=>S.bgLangs.includes(l)||langOpts('').includes(l)),title:'Choose languages',ph:'Choose languages…'})+'</div>';
    else for(let i=0;i<b.langs;i++)h+='<div class="field"><label>Language '+(i+1)+'</label>'+sel('bglang','data-i="'+i+'"',langOpts(S.bgLangs[i]),S.bgLangs[i],'Choose language…')+'</div>';
    h+='</div>';
  }
  return h;
}
function stepAbilities(){
  const F=finalScores();
  let h=stepHead(3,'Ability scores','<p>Pick a method. Your race bonuses are added automatically. (Rolling 4d6 will come in a later update.)</p><p class="trait"><b>Standard array.</b> Give each of the numbers 15, 14, 13, 12, 10 and 8 to one ability.</p><p class="trait"><b>Point buy.</b> You have 27 points. Scores run from 8 to 15 before race bonuses; higher scores cost more points.</p>')+
   '<div class="pxmodes"><div class="chips">'+chip('mode','std','Standard array',S.mode==='std','','15, 14, 13, 12, 10, 8')+chip('mode','pb','Point buy',S.mode==='pb','','27 points')+'</div>'+
   (S.mode==='pb'?'<span class="pxpts" role="status"><b>'+(27-pbSpent())+'</b> points left</span>':'')+'</div>';
  h+='<div class="abgrid">';
  ABIL.forEach(a=>{
    let ctl='';
    if(S.mode==='std'){ctl=ddHTML(a)}
    else{const c=S.pb[a];ctl='<div class="pbctl"><button type="button" class="btn" data-act="pbdn" data-a="'+a+'" aria-label="Lower '+ABN[a]+'"'+(c<=8?' disabled':'')+'>−</button><b>'+c+'</b><button type="button" class="btn" data-act="pbup" data-a="'+a+'" aria-label="Raise '+ABN[a]+'"'+((c>=15||pbSpent()-PBCOST[c]+PBCOST[c+1]>27)?' disabled':'')+'>+</button></div>'}
    h+='<div class="abbox"><span class="nm">'+ABN[a]+'</span>'+ctl+'<span class="small muted">Race bonus '+sg(F[a].racial)+'</span><span class="pxabres"><span class="big" aria-label="Score '+F[a].score+'">'+F[a].score+'</span><span class="small pxmod">Mod <b>'+sg(F[a].mod)+'</b></span></span></div>';
  });
  return h+'</div>';
}
function stepSkills(){
  const k=K(),r=R();if(!k)return stepHead(4,'Skills','')+'<p class="muted">Pick a class first.</p>';
  const fx=fixedSkills(),pr=allSkillProfs();
  let h=stepHead(4,'Skills','<p>Your class lets you choose some skills from its list. Skills you already get from your race or background are shown greyed out.</p>'+(fx.length?'<p>Already proficient from your race and background: <b>'+fx.join(', ')+'</b>.</p>':''));
  h+='<div class="field"><span class="lbl">Class skills: '+S.clsSkills.length+'/'+k.skillN+'</span><div class="chips">'+
    k.skillList.map(n=>chip('cskill',n,n,S.clsSkills.includes(n),fx.includes(n)||(!S.clsSkills.includes(n)&&S.clsSkills.length>=k.skillN))).join('')+'</div></div>';
  if(r&&r.extraSkills)h+='<div class="field"><span class="lbl">Skill Versatility: '+S.extraSkills.length+'/2</span><div class="chips">'+
    SKILLS.map(s=>s[0]).map(n=>chip('xskill',n,n,S.extraSkills.includes(n),fx.includes(n)||S.clsSkills.includes(n)||(!S.extraSkills.includes(n)&&S.extraSkills.length>=2))).join('')+'</div></div>';
  if(k.expertise)h+='<div class="field"><span class="lbl">Expertise (double bonus): '+S.expertise.length+'/2</span><div class="chips">'+
    pr.concat(["Thieves' tools"]).map(n=>chip('exp',n,n,S.expertise.includes(n),!S.expertise.includes(n)&&S.expertise.length>=2)).join('')+'</div></div>';
  return h;
}
function stepEquip(){
  const k=K();if(!k)return stepHead(5,'Equipment','')+'<p class="muted">Pick a class first.</p>';
  const fixed=k.fixed.map(t=>{const key=Array.isArray(t)?t[0]:t,q=Array.isArray(t)?t[1]:1;return (q>1?q+' × ':'')+cap(key)});
  let h=stepHead(5,'Starting equipment','<p>These are the standard class choices. Your background adds its own gear and gold.</p>'+(fixed.length?'<p><b>You also receive:</b> '+fixed.join(', ')+'.</p>':''));
  k.equip.forEach((g,gi)=>{
    h+='<div class="field"><span class="lbl">'+g.l+'</span><div class="chips">'+g.o.map((o,oi)=>chip('eq',String(oi),o.l,S.eq[gi]===oi,false,'','data-g="'+gi+'"')).join('')+'</div>';
    const oi=S.eq[gi];
    if(oi!=null&&g.o[oi])g.o[oi].i.forEach((t,ti)=>{if(t&&t.any){const opts=ANY[t.any]().map(x=>[x,cap(x)]);h+='<div class="field">'+sel('pick','data-g="'+gi+'" data-t="'+ti+'"',opts,S.pk[gi+'.'+ti],'Choose '+(t.any==='instrument'?'instrument':'weapon')+'…')+'</div>'}});
    h+='</div>';
  });
  return h;
}
function stepSpells(){
  const k=K();if(!k||!k.spell)return stepHead(6,'Spells','')+'<p class="muted">Your class has no spells at level 1.</p>';
  const c=spellCounts(),sp=k.spell;
  let h=stepHead(6,'Spells','<p>Spellcasting ability: '+ABN[sp.ab]+'. You have '+(sp.pact?'one pact slot':'two 1st-level slots')+'.</p>'+(sp.domain&&c.mode==='prepared'?'<p>Always prepared (Life Domain): '+sp.domain.join(', ')+'. They do not count against your limit.</p>':'')+'<p>Hover or press a spell to see its school of magic.</p>');
  h+='<div class="field"><span class="lbl">Cantrips: '+S.cantrips.length+'/'+c.cantrips+'</span><div class="chips">'+sp.cants.map(n=>chip('cant',n,n,S.cantrips.includes(n),(!S.cantrips.includes(n)&&S.cantrips.length>=c.cantrips)||(S.race==='elf'&&S.raceCantrip===n),SCH[n])).join('')+'</div></div>';
  if(c.mode==='known'||c.mode==='book'){const n=c.known||c.book;
    h+='<div class="field"><span class="lbl">'+(c.mode==='book'?'Spellbook':'Spells known')+' (1st level): '+S.spells.length+'/'+n+'</span><div class="chips">'+sp.list.map(s=>chip('spell',s,s,S.spells.includes(s),!S.spells.includes(s)&&S.spells.length>=n,SCH[s])).join('')+'</div></div>';}
  if(c.mode==='book')h+='<div class="field"><span class="lbl">Prepared today: '+S.prepared.length+'/'+c.prepared+'</span><div class="chips">'+S.spells.map(s=>chip('prep',s,s,S.prepared.includes(s),!S.prepared.includes(s)&&S.prepared.length>=c.prepared,SCH[s])).join('')+(S.spells.length?'':'<span class="muted small">Fill your spellbook first.</span>')+'</div></div>';
  if(c.mode==='prepared'){
    h+='<div class="field"><span class="lbl">Prepared today: '+S.prepared.length+'/'+c.prepared+'</span><div class="chips">'+sp.list.map(s=>chip('prep',s,s,S.prepared.includes(s),!S.prepared.includes(s)&&S.prepared.length>=c.prepared,SCH[s])).join('')+'</div></div>';}
  return h;
}
function stepDetails(){
  const ta=(id,l,ph)=>'<div class="field"><label for="'+id+'">'+l+'</label><textarea class="det-ta" rows="1" id="'+id+'" data-det="'+id+'" placeholder="'+ph+'">'+esc(S.d[id])+'</textarea></div>';
  const dn=R()&&S.race==='dragonborn'?'<p>Dragonborn have no hair or beard, and the scale colour follows your draconic ancestry'+(S.dragon?' ('+esc(S.dragon)+').':'. Choose it on the Race step. Until then the scales are grey.')+'</p>':'';
  return stepHead(7,'Character details','<p>Build your portrait, name your hero and write their personality. Tap a text box to make it bigger.</p>'+dn)+lookEditorHTML()+'<div id="aibox"></div><div class="row"><div class="field"><label for="name">Character name</label><input type="text" id="name" data-det="name" value="'+esc(S.d.name)+'" autocomplete="off"></div>'+
   '<div class="field"><label for="player">Player name</label><input type="text" id="player" data-det="player" value="'+esc(S.d.player)+'" autocomplete="off"></div>'+
   '<div class="field"><label>Alignment</label>'+sel('align','',ALIGN,S.d.alignment,'Choose alignment…')+'</div></div>'+
   '<div class="row">'+ta('traits','Personality traits','How do they act?')+ta('ideals','Ideals','What do they believe in?')+ta('bonds','Bonds','Who or what do they care about?')+ta('flaws','Flaws','What gets them into trouble?')+'</div>'+
   '<div class="row">'+ta('appearance','Appearance','Height, build, scars, clothing…')+ta('backstory','Backstory','Where did they come from?')+'</div>';
}
const STEPFN=[stepRace,stepClass,stepBg,stepAbilities,stepSkills,stepEquip,stepSpells,stepDetails];

