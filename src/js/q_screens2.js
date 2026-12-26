/* ===== PIXEL LIST SCREENS (revamp step 3): Library, New campaign, Campaign list, Settings, Help =====
   Look, layout and structure only. Saving, importing, deleting, starting and resuming still use the
   same functions as before (libOpen, libDelete, libImportText, dmStart, dmResume ...). Long text and
   the actions live in popups that read their content from the same state the old screens used. */
Object.assign(PX_ICO,{
  skull:['.#######.','#########','##.###.##','##.###.##','####.####','.#######.','..#.#.#..','..#.#.#..','..#####..'],
  smile:['.#######.','#.......#','#.#...#.#','#.#...#.#','#.......#','#.#...#.#','#..###..#','#.......#','.#######.'],
  tower:['#.#.#.#.#','#########','.#######.','.#.###.#.','.#.###.#.','.#######.','.###.###.','.###.###.','#########'],
  tree:['...###...','..#####..','.#######.','#########','.#######.','..#####..','....#....','....#....','...###...'],
  anchor:['....#....','...###...','....#....','.#######.','....#....','#...#...#','##..#..##','.#######.','...###...'],
  door:['.#######.','#.......#','#.#####.#','#.#...#.#','#.#...#.#','#.#.#.#.#','#.#...#.#','#.#####.#','#########'],
  chest:['.#######.','#.......#','#########','#...#...#','#...#...#','#.#####.#','#.......#','#.......#','#########']
});

/* ---------- shared little pieces ---------- */
function pxsFr(pp,label,big){return '<span class="pxfr'+(big?' big':'')+'">'+portraitSVG(pp,'head',label)+'</span>'}
function pxsDate(iso){try{return iso?new Date(iso).toLocaleDateString():''}catch(e){return ''}}
function pxsHead(title,key,label){return '<div class="pxsthead"><h2>'+title+'</h2>'+(key?helpBtn(key,label||title):'')+'</div>'}
function pxsLine(cls,txt){return txt?'<p class="pxmsg '+cls+'" role="status">'+txt+'</p>':''}

/* ================= CHARACTER LIBRARY ================= */
function pxsLibCard(it){
  const pp=porFromChoices(it.choices),ch=it.character||{},hp=ch.hitPointMax||0,cur=LIB.openId===it.id;
  return '<button type="button" class="pxcc'+(cur?' cur':'')+'" data-act="popxlib" data-id="'+esc(it.id)+'" aria-haspopup="dialog">'+
    pxsFr(pp,porLabel(pp))+
    '<span class="pxcb"><b class="pxnm">'+esc(it.name||'Unnamed')+'</b><span class="pxcs">'+esc([it.race,it.class].filter(Boolean).join(' · '))+' · Level '+(it.level||1)+'</span>'+
    '<span class="px-stat pxhpl"><span class="k">HP</span>'+pxHpBar(hp,hp)+'<span>'+hp+'</span></span></span>'+(cur?'<span class="pxedit">Editing</span>':'')+'</button>';
}
function libHTML(){
  const items=libSorted();
  const note={db:'Saved to your Claude account for this artifact. Only you can see these, and they will still be here next time you open Oathbook.',local:'Saved in this browser only. Use Download JSON on the sheet as a backup.',memory:'Saving is not possible in this view, so characters last only until you close this page. Use Download JSON on the sheet to keep them.',loading:'Loading your library...'}[LIB.mode]||'';
  HELP.libnote={t:'Your library',h:'<p>'+esc(note)+'</p><p>Tap a hero to open it, copy its JSON or delete it. <b>Import JSON</b> adds a character from a file or from pasted text. You can also drop a .json file anywhere on this screen.</p>'};
  let h='<div class="pxpage pxlib"><div class="pxtools"><span class="pxcount px-label">'+(LIB.mode==='loading'?'Loading...':items.length+' saved')+'</span>'+helpBtn('libnote','Your library')+'<span class="pxgrow"></span>'+
    '<button type="button" class="btn" data-act="libimport">Import JSON</button><button type="button" class="btn primary" data-act="libnew">New character</button></div>';
  if(LIB.msg)h+='<p class="pxmsg '+(LIB.err?'warn':'ok')+'" role="status">'+esc(LIB.msg)+(LIB.lastImported&&!LIB.err?' <button type="button" class="btn sm" data-act="libopen" data-id="'+LIB.lastImported+'">Open it</button>':'')+'</p>';
  if(!items.length&&LIB.mode!=='loading')h+='<div class="pxempty"><span class="pxeico">'+pxIco('chest')+'</span><h2>No heroes yet</h2><p class="muted">Heroes you save will live here.</p><button type="button" class="btn primary" data-act="navcreate">Create Character</button></div>';
  else h+='<div class="pxcards">'+items.map(pxsLibCard).join('')+'</div>';
  return h+'</div>';
}
function pxsStats(list){return '<div class="pxsumgrid">'+list.map(x=>'<div class="pxst"><i>'+x[0]+'</i><b>'+x[1]+'</b></div>').join('')+'</div>'}
function pxsLibPop(){
  const c=LIB.confirm,B=(cls,act,txt,id)=>'<button type="button" class="btn'+(cls?' '+cls:'')+'" data-act="'+act+'"'+(id?' data-id="'+esc(id)+'"':'')+'>'+txt+'</button>';
  if(c&&c.type==='new')return {title:'Start a new character?',body:'<p>Start a new character? The character you are editing has changes that are not saved, and they will be lost.</p>',foot:B('danger','libnewyes','Start new')+B('','libcancel','Cancel')};
  if(LIB.showPaste){
    return {title:'Import a character',
      body:(LIB.msg?'<p class="pxmsg '+(LIB.err?'warn':'ok')+'" role="status">'+esc(LIB.msg)+'</p>':'')+'<label class="small" for="imptext"><b>Import from text</b>: paste the JSON text of a character</label><textarea id="imptext" class="jsonbox" placeholder="Paste JSON here" spellcheck="false">'+esc(LIB.paste)+'</textarea>',
      foot:B('primary','libpasteimport','Import')+B('','libpasteclear','Clear')+B('','libimport','Choose file')+(LIB.lastImported&&!LIB.err?B('','libopen','Open it',LIB.lastImported):'')};
  }
  const it=LIB.items.find(x=>x.id===LIB.pop);if(!it)return {title:'Hero',body:'',foot:''};
  const ch=it.character||{},pp=porFromChoices(it.choices),ab=ch.abilityScores||{};
  let body='<div class="pxsumhead">'+pxsFr(pp,porLabel(pp),true)+'<div class="pxsumwho"><span>'+esc([it.race,it.class].filter(Boolean).join(' · '))+' · Level '+(it.level||1)+'</span><span class="small muted">'+esc([ch.background,ch.alignment].filter(Boolean).join(' · '))+'</span><span class="small muted">Saved '+esc(pxsDate(it.updatedAt))+(it.source==='imported'?' · imported':'')+'</span></div></div>'+
    pxsStats([['HP',ch.hitPointMax||'-'],['AC',ch.armorClass||'-'],['Speed',(ch.speed||'-')+(ch.speed?' ft':'')],['Init',ch.initiative==null?'-':(ch.initiative>=0?'+':'')+ch.initiative]])+
    '<div class="pxsumgrid six">'+ABIL.map(a=>'<div class="pxst"><i>'+a.toUpperCase()+'</i><b>'+(ab[a]?ab[a].score:'-')+'</b></div>').join('')+'</div>';
  let foot=B('primary','libopen','Open',it.id)+B('','libcopy','Copy JSON',it.id)+B('danger','libdel','Delete',it.id);
  if(c&&c.id===it.id&&c.type==='del'){body='<p class="pxmsg warn">Delete "'+esc(it.name)+'"? This cannot be undone.</p>'+body;foot=B('danger','libdelyes','Yes, delete',it.id)+B('','libcancel','Cancel')}
  if(c&&c.id===it.id&&c.type==='open'){body='<p class="pxmsg warn">Opening replaces the character you are editing, which has unsaved changes.</p>'+body;foot=B('primary','libopenyes','Open anyway',it.id)+B('','libcancel','Cancel')}
  if(LIB.copyBox&&LIB.copyBox.id===it.id)body+='<label class="small" for="copybox"><b>JSON to copy</b></label><textarea id="copybox" class="jsonbox" readonly>'+esc(LIB.copyBox.text)+'</textarea>';
  if(LIB.msg&&!c)body+='<p class="pxmsg '+(LIB.err?'warn':'ok')+'" role="status">'+esc(LIB.msg)+'</p>';
  return {title:it.name||'Hero',body,foot};
}

/* ================= CAMPAIGN LIST ================= */
function pxsCampCard(it){
  const st=it.state||{},ch=it.character||{},nm=it.charName||ch.name||'Unnamed hero',pp=porFromCampaign(it);
  return '<button type="button" class="pxcc" data-act="popxcamp" data-id="'+esc(it.id)+'" aria-haspopup="dialog">'+pxsFr(pp,'Portrait of '+nm)+
    '<span class="pxcb"><b class="pxnm">'+esc(nm)+'</b><span class="pxcs">Level '+(ch.level||1)+' '+esc([ch.race,ch.class].filter(Boolean).join(' '))+'</span>'+
    '<span class="pxcw">'+esc(st.loc||'Just starting')+'</span>'+
    (it.ended?'<span class="px-stat pxhpl"><span class="k">Ended</span></span>':'<span class="px-stat pxhpl"><span class="k">HP</span>'+pxHpBar(st.hp||0,st.hpMax||0)+'<span>'+(st.hp||0)+'/'+(st.hpMax||0)+'</span></span>')+
    '<span class="pxcs muted">'+esc(pxsDate(it.updatedAt))+'</span></span></button>';
}
function pxsAiNote(){
  if(DM.ai==='on')return '';
  if(DM.ai==='loading')return '<p class="pxmsg">Connecting to the AI...</p>';
  HELP.ainote={t:'AI Dungeon Master',h:'<p>The AI Dungeon Master is not available in this view (Claude access is off or was declined). You can still look at your campaigns. Close and reopen the app and choose Allow to play.</p>'};
  return '<p class="pxmsg warn" role="status">The AI Dungeon Master is not available here. '+helpBtn('ainote','AI Dungeon Master')+'</p>';
}
function dmListHTML(){
  const items=DM.list.slice().sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)));
  const note={db:'Campaigns save automatically to your Claude account after every turn. Only you can see them.',local:'Campaigns save automatically in this browser only.',memory:'Saving is not possible in this view, so campaigns last only until you close this page.',loading:'Loading your campaigns...'}[DM.mode]||'';
  HELP.campnote={t:'Your campaigns',h:'<p>'+esc(note)+'</p><p>Tap a campaign to resume it, see where you left off, or delete it. Your hero stays in the library if you delete a campaign.</p>'};
  let h='<div class="pxpage pxcamps"><div class="pxtools"><span class="pxcount px-label">'+(DM.mode==='loading'?'Loading...':items.length+' saved')+'</span>'+helpBtn('campnote','Your campaigns')+'</div>'+pxsAiNote();
  if(DM.msg)h+='<p class="pxmsg '+(DM.msgErr?'warn':'ok')+'" role="status">'+esc(DM.msg)+'</p>';
  if(!items.length&&DM.mode!=='loading')h+='<div class="pxempty"><span class="pxeico">'+pxIco('book')+'</span><h2>No campaigns yet</h2><p class="muted">Start an adventure with a hero from your library.</p><button type="button" class="btn primary" data-act="dmnew">New Campaign</button></div>';
  else h+='<div class="pxcards">'+items.map(pxsCampCard).join('')+'</div>';
  return h+'</div>';
}
function pxsCampPop(){
  const it=DM.list.find(x=>x.id===DM.pop);if(!it)return {title:'Campaign',body:'',foot:''};
  const st=it.state||{},s=it.settings||{},ch=it.character||{},nm=it.charName||ch.name||'Unnamed hero',c=DM.confirm,pp=porFromCampaign(it);
  const B=(cls,act,txt)=>'<button type="button" class="btn'+(cls?' '+cls:'')+'" data-act="'+act+'" data-id="'+esc(it.id)+'">'+txt+'</button>';
  const sum=String(it.summary||'').trim();
  let body='<div class="pxsumhead">'+pxsFr(pp,'Portrait of '+nm,true)+'<div class="pxsumwho"><span>Level '+(ch.level||1)+' '+esc([ch.race,ch.class].filter(Boolean).join(' '))+'</span><span class="small">'+(it.ended?'<span class="warn">Ended</span> · ':'')+'Location: '+esc(st.loc||'Just starting')+'</span><span class="small muted">Last played '+esc(dmWhen(it.updatedAt))+'</span></div></div>'+
    (it.ended?'':'<div class="px-stat pxhpl"><span class="k">HP</span>'+pxHpBar(st.hp||0,st.hpMax||0)+'<span>'+(st.hp||0)+'/'+(st.hpMax||0)+'</span></div>')+
    '<p class="small muted">'+esc([DM_SETTINGS[s.setting]&&DM_SETTINGS[s.setting][0],DM_TONES[s.tone]&&DM_TONES[s.tone][0],DM_DIFF[s.difficulty]&&DM_DIFF[s.difficulty][0]].filter(Boolean).join(' · '))+'</p>'+
    (sum?'<h3 class="pxh3">Story so far</h3><p class="pxsummary">'+esc(sum.length>420?sum.slice(0,420).replace(/\s+\S*$/,'')+'...':sum)+'</p>':'');
  let foot=B('primary','dmresume',it.ended?'View':'Resume')+B('danger','dmdel','Delete');
  if(c&&c.id===it.id){body='<p class="pxmsg warn">Delete this campaign? This cannot be undone. Your character stays in the library.</p>'+body;foot=B('danger','dmdelyes','Yes, delete')+'<button type="button" class="btn" data-act="dmcancel">Cancel</button>'}
  return {title:nm,body,foot};
}

/* ================= NEW CAMPAIGN SETUP ================= */
const PXS_OPT_ICO={heroic:'star',grim:'skull',funny:'smile',classic:'tower',forest:'tree',port:'anchor',dungeon:'door',easy:'heart',normal:'shield',hard:'sword'};
function pxsOpts(act,map,cur){
  return '<div class="pxopts">'+Object.keys(map).map(k=>'<button type="button" class="pxopt" data-act="'+act+'" data-v="'+k+'" aria-pressed="'+(cur===k)+'"><span class="pxoi">'+pxIco(PXS_OPT_ICO[k]||'star')+'</span><span class="pxot"><b>'+esc(map[k][0])+'</b><span>'+esc(map[k][1])+'</span></span></button>').join('')+'</div>';
}
function dmSetupHTML(){
  const s=DM.setup,chars=libSorted();
  if(s.charId&&!chars.some(x=>x.id===s.charId))s.charId='';
  HELP.cs_hero={t:'1 · Hero',h:'<p>Pick the saved character who will play this adventure. Your hero comes along with a copy of the sheet, so changing the character later does not change a campaign that has already started.</p>'};
  HELP.cs_tone={t:'2 · Tone',h:'<p>The tone is how the Dungeon Master tells the story.</p><ul>'+Object.keys(DM_TONES).map(k=>'<li><b>'+esc(DM_TONES[k][0])+'</b>: '+esc(DM_TONES[k][1])+'</li>').join('')+'</ul>'};
  HELP.cs_setting={t:'3 · Setting',h:'<p>The setting is where the adventure begins.</p><ul>'+Object.keys(DM_SETTINGS).map(k=>'<li><b>'+esc(DM_SETTINGS[k][0])+'</b>: '+esc(DM_SETTINGS[k][1])+'</li>').join('')+'</ul>'};
  HELP.cs_diff={t:'4 · Difficulty',h:'<p>Difficulty changes how hard the checks are (the DC you must roll to beat) and how harsh failures feel. Dice are always rolled by the app.</p><ul>'+Object.keys(DM_DIFF).map(k=>'<li><b>'+esc(DM_DIFF[k][0])+'</b>: '+esc(DM_DIFF[k][1])+'</li>').join('')+'</ul>'};
  let h='<div class="pxpage pxsetup">'+pxsAiNote();
  if(LIB.mode!=='loading'&&!chars.length){
    return h+'<div class="pxempty"><span class="pxeico">'+pxIco('hero')+'</span><h2>You have no heroes yet</h2><p class="muted">Every adventure needs a hero. Create one, press Save on the sheet, then come back here.</p><div class="chips"><button type="button" class="btn primary" data-act="navcreate">Create Character</button><button type="button" class="btn" data-act="navlib">Open Library</button></div></div></div>';
  }
  h+='<section class="panel pxgrp pxhero">'+pxsHead('1 · Hero','cs_hero','Hero')+(LIB.mode==='loading'?'<p class="muted">Loading your library...</p>':
    '<div class="pxheroes" role="group" aria-label="Choose a hero">'+chars.map(it=>{const pp=porFromChoices(it.choices);return '<button type="button" class="pxhc" data-act="dmchar" data-id="'+esc(it.id)+'" aria-pressed="'+(s.charId===it.id)+'">'+pxsFr(pp,porLabel(pp))+'<span class="pxcb"><b class="pxnm">'+esc(it.name||'Unnamed')+'</b><span class="pxcs">'+esc([it.race,it.class].filter(Boolean).join(' · '))+' · Level '+(it.level||1)+'</span></span></button>'}).join('')+'</div>')+'</section>';
  h+='<div class="pxsetgrid"><section class="panel pxgrp">'+pxsHead('2 · Tone','cs_tone','Tone')+pxsOpts('dmtone',DM_TONES,s.tone)+'</section>'+
    '<section class="panel pxgrp">'+pxsHead('3 · Setting','cs_setting','Setting')+pxsOpts('dmsetting',DM_SETTINGS,s.setting)+'</section>'+
    '<section class="panel pxgrp">'+pxsHead('4 · Difficulty','cs_diff','Difficulty')+pxsOpts('dmdiff',DM_DIFF,s.difficulty)+'</section></div>';
  if(DM.msg)h+='<p class="pxmsg '+(DM.msgErr?'warn':'ok')+'" role="status">'+esc(DM.msg)+'</p>';
  const ready=s.charId&&DM.ai==='on';
  const need=!s.charId?'Pick a hero to start.':DM.ai==='loading'?'Connecting to the AI...':DM.ai!=='on'?'The AI is not available here.':'Ready to start.';
  h+='<div class="pxbottom"><button type="button" class="btn" data-act="dmback">Back</button><span class="hint'+(ready?' ok':'')+'" role="status">'+need+'</span><button type="button" class="btn primary" data-act="dmstart"'+(ready?'':' disabled')+'>Start</button></div></div>';
  return h;
}

/* ================= SETTINGS ================= */
function pxsSw(act,val,on,label){return '<button type="button" class="pxsw" role="switch" aria-checked="'+on+'" aria-label="'+esc(label)+'" data-act="'+act+'" data-v="'+val+'"><span class="pxswt"><i></i></span><span class="pxswl">'+(on?'On':'Off')+'</span></button>'}
function pxsRow(label,ctrl,sub){return '<div class="pxrow"><span class="pxrl">'+label+(sub?'<small>'+sub+'</small>':'')+'</span><span class="pxrc">'+ctrl+'</span></div>'}
function navSettingsHTML(){
  const nc=LIB.items.length,nm=DM.list.length;
  const where=(DM.mode==='db'||LIB.mode==='db')?'Saved to your Claude account, so it is still here next time.':(DM.mode==='local'||LIB.mode==='local')?'Saved in this browser only.':'Saving is not available in this view, so data lasts only until you close the page.';
  HELP.set_look={t:'Look and feel',h:'<ul><li><b>Theme</b>: Auto follows your device. Dark is the dark fantasy look.</li><li><b>Text size</b>: makes all text smaller or bigger.</li><li><b>Plain font</b>: swaps the pixel font for a clean, easy-to-read font everywhere.</li><li><b>Animations</b>: dice rolls, the typing effect and sliding between screens. Turn off if you prefer things still.</li><li><b>Calm colors</b>: softer, warmer colors on every screen.</li><li><b>Typing effect</b>: the story text appears as it is written. Tap the text to show it all at once. The full text is always saved.</li></ul>'};
  HELP.set_data={t:'Saved data',h:'<p>'+esc(where)+'</p><p>Clearing cannot be undone. Download your characters first if you want a backup.</p>'};
  HELP.set_about={t:'About Oathbook',h:'<p>Oathbook is a 5E character creator and AI Dungeon Master. It uses rules from the SRD 5.1. All dice are rolled by the app, never by the AI.</p>'};
  const clr=(v,n,lab,all)=>'<button type="button" class="btn danger sm" data-act="navclear" data-v="'+v+'"'+(n?'':' disabled')+' aria-label="Clear '+lab+'">'+(all?'Clear all':'Clear')+'</button>';
  return '<div class="pxpage pxset"><div class="pxgroups">'+
    '<section class="panel pxgrp">'+pxsHead('Look and feel','set_look')+
      pxsRow('Theme',navSeg('navtheme',[['auto','Auto'],['light','Light'],['dark','Dark']],NAV.theme))+
      pxsRow('Text size',navSeg('navtext',NAV_TEXT,NAV.text))+
      pxsRow('Plain font',pxsSw('navfont',NAV.font==='plain'?'pixel':'plain',NAV.font==='plain','Plain font'))+
      pxsRow('Animations',pxsSw('navanim',VIS.anim?'off':'on',!!VIS.anim,'Animations'))+
      pxsRow('Calm colors',pxsSw('popxcalm',NAV.calm?'off':'on',!!NAV.calm,'Calm colors'))+
      pxsRow('Typing effect',pxsSw('popxtype',VIS.typing?'off':'on',VIS.typing!==false,'Typing effect'))+
      pxsRow('Typing speed',navSeg('popxtspeed',[['slow','Slow'],['normal','Normal'],['fast','Fast']],VIS.tspeed||'normal'))+'</section>'+
    '<section class="panel pxgrp">'+pxsHead('Saved data','set_data')+
      pxsRow('Heroes',nc+' saved')+pxsRow('Campaigns',nm+' saved')+
      '<p class="pxnote">'+esc(where)+'</p>'+(NAV.msg?'<p class="pxmsg ok" role="status">'+esc(NAV.msg)+'</p>':'')+
      pxsRow('Portraits','<button type="button" class="btn sm" data-act="navportraits">Preview</button>','All race and class portraits')+'</section>'+
    '<section class="panel pxgrp pxdanger">'+pxsHead('Danger zone')+'<p class="pxnote">Clearing asks you to confirm first, and cannot be undone.</p>'+
      pxsRow('Campaigns',clr('camps',nm,'campaigns'),nm+' saved')+pxsRow('Heroes',clr('chars',nc,'characters'),nc+' saved')+pxsRow('Everything',clr('all',nc||nm,'everything',true),'Heroes and campaigns')+'</section>'+
    '<section class="panel pxgrp">'+pxsHead('About','set_about')+'<p class="pxnote"><b>Oathbook</b> · D&amp;D 5E · SRD 5.1</p></section>'+
  '</div></div>';
}

/* ================= HELP ================= */
HELP.h_create={t:'How to create a character',h:'<ol><li>Tap <b>Create Character</b> on Home and follow the steps along the top: race, class, background, ability scores, skills, gear, spells (casters only) and details.</li><li>Tap a tile to choose it. Tap the <b>i</b> on a tile, or press and hold it, to read everything about it. The <b>?</b> by each step title explains that step.</li><li>Ability scores use the standard array or point buy.</li><li><b>Random</b> fills the choices for you. <b>Keep picks</b> protects what you already chose when you randomize.</li><li>When every step is done, tap <b>Open my sheet</b>. The sheet does all the math. Tap <b>Save</b> to put the hero in your library.</li></ol>'};
HELP.h_play={t:'How to play',h:'<ol><li>Tap <b>New Campaign</b>, pick a saved hero, a tone, a setting and a difficulty, then <b>Start</b>. The AI Dungeon Master tells the story.</li><li>Type what you want to do, or tap a suggestion.</li><li>When the story needs a dice roll you will see a <b>Roll</b> button. The app rolls the dice and the story goes on.</li><li>The round button in the corner opens your character: status, inventory, weapons, spells, features and journal. It also has <b>Save and exit to Home</b>.</li><li>Every screen has a <b>Back</b> and a <b>Home</b> button at the top. On Android, the back gesture goes back one screen too.</li></ol>'};
HELP.h_dice={t:'Dice and rolls',h:'<p>The app rolls every die, with a random number generator. The AI never invents a roll.</p><ol><li>When your action needs a roll, you see a <b>Roll</b> button that says what is being rolled.</li><li>Tap it. The app rolls the die, adds your bonuses and shows the total.</li><li>Then the Dungeon Master tells what happens. You can also choose not to roll and do something else.</li></ol><p>You can switch the dice animation off in Settings.</p>'};
HELP.h_combat={t:'Combat basics',h:'<ol><li>In a battle the turn order shows at the top.</li><li>On your turn use the buttons for Move, Attack, Cast and the other actions.</li><li>Tap your token on the map to see where you can walk. Orange squares mean an enemy gets a free attack as you leave.</li><li>You can leave a fight and come back: it is saved exactly as it is, including hit points, positions and whose turn it is.</li></ol>'};
HELP.h_save={t:'Saving and exporting',h:'<ul><li>On the sheet, tap <b>Save</b> to keep a hero in the Library. Campaigns save by themselves after every turn.</li><li><b>Continue</b> on Home picks up where you stopped, even in the middle of a fight.</li><li>On the sheet, <b>Download JSON</b> keeps a backup file and <b>Copy</b> copies the text.</li><li>In the Library, tap a hero and choose <b>Copy JSON</b> to copy it.</li><li><b>Import JSON</b> in the Library adds a hero from a file or from pasted text.</li></ul>'};
HELP.h_ai={t:'Using the AI helper',h:'<p>In the Details step of the creator, the Story helper writes story text only. It never changes your stats, numbers or rules, and it will not overwrite text you wrote unless you confirm.</p><p><b>Suggest ideas</b> fills personality traits, ideals, bonds and flaws. <b>Write backstory</b> writes a short backstory.</p><p>The AI Dungeon Master tells the story in a campaign. It asks for rolls, but the app does the rolling.</p>'};
function navHelpHTML(){
  const T=[['h_create','hero','How to create a character','Race, class, scores, sheet'],['h_play','play','How to play','Start a campaign and go'],['h_dice','dice','Dice and rolls','The app rolls, never the AI'],['h_combat','sword','Combat basics','Turns, moves, actions'],['h_save','book','Saving and exporting','Library, JSON, import'],['h_ai','spark','Using the AI helper','Story ideas and the DM']];
  return '<div class="pxpage pxhelpscr"><p class="pxnote">Tap a topic to read a short guide.</p><div class="pxtopics">'+T.map(t=>'<button type="button" class="pxtopic" data-act="pophelp" data-k="'+t[0]+'" aria-haspopup="dialog"><span class="pxoi">'+pxIco(t[1])+'</span><span class="pxot"><b>'+t[2]+'</b><span>'+t[3]+'</span></span></button>').join('')+'</div></div>';
}

/* ================= popups: keep one open while the state says so ================= */
function pxsWant(){
  if(NAV.screen!=='app')return null;
  if(S.view==='library'){
    const c=LIB.confirm;
    if(c&&c.type==='open'){LIB.showPaste=false;LIB.pop=c.id}
    if(c&&c.type==='new')return {k:'lib:new',fn:pxsLibPop};
    if(LIB.showPaste)return {k:'lib:imp',fn:pxsLibPop};
    if(LIB.pop&&LIB.items.some(x=>x.id===LIB.pop))return {k:'lib:'+LIB.pop,fn:pxsLibPop};
    LIB.pop=null;
  }
  if(S.view==='play'&&DM.screen==='list'){
    if(DM.pop&&DM.list.some(x=>x.id===DM.pop))return {k:'camp:'+DM.pop,fn:pxsCampPop};
    DM.pop=null;
  }
  return null;
}
function pxsSync(){
  const w=pxsWant(),cur=POP.el&&POP.el.dataset&&POP.el.dataset.pk?POP.el:null;
  if(!w){if(cur)popClose({now:true});return}
  const o=w.fn();
  if(cur&&cur.dataset.pk===w.k){
    const b=cur.querySelector('#ddbody'),f=cur.querySelector('.ddfoot'),keep=b.scrollTop;
    cur.querySelector('#ddt').textContent=o.title;b.innerHTML='<div class="ddtext">'+o.body+'</div>';b.scrollTop=keep;
    f.innerHTML=o.foot||'';f.hidden=!o.foot;
    if(!cur.contains(document.activeElement)){const x=cur.querySelector('#ddx');if(x)try{x.focus({preventScroll:true})}catch(e){}}
    return;
  }
  const el=popOpen({title:o.title,body:'<div class="ddtext">'+o.body+'</div>',foot:o.foot,cls:'pxlp'});
  el.dataset.pk=w.k;el.dataset.cb='pxsClosed';
  const x=el.querySelector('#ddx');if(x)try{x.focus({preventScroll:true})}catch(e){}
}
function pxsClosed(pk){ /* closing a popup with Close, Escape or the back gesture cancels whatever it was asking */
  if(pk==='lib:new'){if(LIB.confirm&&LIB.confirm.type==='new')LIB.confirm=null}
  else if(pk==='lib:imp')LIB.showPaste=false;
  else if(/^lib:/.test(pk)){const id=pk.slice(4);if(LIB.pop===id)LIB.pop=null;if(LIB.confirm&&LIB.confirm.id===id)LIB.confirm=null;if(LIB.copyBox&&LIB.copyBox.id===id)LIB.copyBox=null}
  else if(/^camp:/.test(pk)){const id=pk.slice(5);if(DM.pop===id)DM.pop=null;if(DM.confirm&&DM.confirm.id===id)DM.confirm=null}
}
function pxsAct(a,ds){
  if(a==='popxlib'){LIB.pop=ds.id;LIB.confirm=null;LIB.copyBox=null;pxsSync()}
  else if(a==='popxcamp'){DM.pop=ds.id;DM.confirm=null;pxsSync()}
}
(function(){
  const base=render;
  render=function(){const x=base.apply(this,arguments);try{pxsSync()}catch(e){console.error(e)}return x};
})();
