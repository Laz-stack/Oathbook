/* ===== HOME SCREEN AND APP NAVIGATION (V15) =====
   This file only decides WHICH screen is showing. It does not touch rules, dice or game state.
   NAV.screen is 'title', 'home', 'settings', 'help', 'portraits', or 'app'. 'app' means the older screens
   (Create, Sheet, Library, Campaigns, Play), which are chosen by S.view and DM.screen as before. */
const NAV={screen:'title',key:'',stack:[],mode:'',armed:false,canHist:true,modal:null,tt:null,theme:'auto',text:'1',font:'pixel',msg:''};
const NAV_TEXT=[['0.9','Small'],['1','Medium'],['1.15','Large'],['1.3','Extra large']];
try{
  const t=localStorage.getItem('oathbook.theme'),x=localStorage.getItem('oathbook.text');
  if(t==='light'||t==='dark')NAV.theme=t;
  if(NAV_TEXT.some(o=>o[0]===x))NAV.text=x;
  if(localStorage.getItem('oathbook.font')==='plain')NAV.font='plain';
}catch(e){}
function navLook(){
  const r=document.documentElement;
  if(NAV.theme==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',NAV.theme);
  r.style.setProperty('--ts',NAV.text);
  if(NAV.font==='plain')r.setAttribute('data-font','plain');else r.removeAttribute('data-font');
  document.body.classList.toggle('noanim',!VIS.anim);
}
function navSave(k,v){try{localStorage.setItem(k,v)}catch(e){}}

/* ---------- which screen is this? ---------- */
function navKey(){
  if(NAV.screen!=='app')return NAV.screen;
  if(S.view==='play'){
    if(DM.screen==='play'&&DM.cur)return 'play';
    return DM.screen==='setup'?'setup':'camps';
  }
  return S.view;
}
function navGrp(k){return k==='create'||k==='sheet'?'char':k==='setup'||k==='camps'?'camp':k}
function navShow(k){
  switch(k){
    case 'home':case 'settings':case 'help':case 'title':case 'portraits':NAV.screen=k;break;
    case 'create':case 'sheet':case 'library':NAV.screen='app';S.view=k;break;
    case 'camps':NAV.screen='app';S.view='play';DM.screen='list';DM.cur=null;break;
    case 'setup':NAV.screen='app';S.view='play';DM.screen='setup';break;
    default:NAV.screen='home';
  }
  render(true);
}
function navPrev(){
  while(NAV.stack.length){
    const k=NAV.stack.pop();
    if(k==='play'||k==='title')continue;
    if(navGrp(k)===navGrp(NAV.key))continue;
    return k;
  }
  return 'home';
}
function navSync(){ /* called after every render: remembers where we came from and picks the slide direction */
  const k=navKey(),old=NAV.key;
  if(k===old)return '';
  NAV.key=k;
  let dir='fade';
  if(NAV.mode==='back')dir='back';
  else if(old&&old!=='title'&&navGrp(old)!==navGrp(k)){
    if(k!=='home'){NAV.stack.push(old);if(NAV.stack.length>20)NAV.stack.shift()}
    dir=k==='home'?'back':'fwd';
  }
  if(k==='home')NAV.stack.length=0;
  NAV.mode='';
  return dir;
}
function navAnim(dir,k){
  const m=document.getElementById('main');if(!m)return;
  m.classList.remove('sfwd','sback','sfade');void m.offsetWidth;
  if(VIS.anim)m.classList.add(dir==='fwd'&&k!=='play'?'sfwd':dir==='back'?'sback':'sfade');
}

/* ---------- Android back gesture / browser back ---------- */
function navHistFix(){ /* keeps one extra history entry above the first, so the system back press stays inside the app */
  if(!NAV.canHist)return;
  const root=NAV.key==='home'||NAV.key==='title';
  if(root||NAV.armed)return;
  try{history.pushState({oathbook:1},'');NAV.armed=true}catch(e){NAV.canHist=false;NAV.armed=false}
}
window.addEventListener('popstate',()=>{
  NAV.armed=false; /* the extra entry was used up; the next screen puts a new one back */
  navBack();
});
function navBack(){ /* one step back: close a box, close the menu, or go to the screen before */
  if(typeof POP!=='undefined'&&POP.el){popClose();navHistFix();return}
  if(NAV.modal){NAV.modal=null;navModalDraw();navHistFix();return}
  if(typeof VIS!=='undefined'&&VIS.drawer){VIS.drawer=false;render(false);return}
  const k=NAV.key;
  if(k==='title'){navShow('home');return}
  if(k==='home'){return}
  if(k==='play'){navExitAsk();navHistFix();return}
  const t=navPrev();NAV.mode='back';navShow(t);
}
function navHome(){
  if(NAV.key==='play'){navExitAsk();return}
  NAV.mode='back';navShow('home');
}

/* ---------- leaving the play screen ---------- */
function navExitAsk(){
  const c=DM.cur;
  if(!c){NAV.mode='back';navShow('home');return}
  if(c.combat&&!c.ended){
    NAV.modal={kind:'exit',title:'Leave the battle?',text:'You are in the middle of a fight. It is saved exactly as it is now: hit points, positions and whose turn it is. You can pick it up later with Continue.',yes:'Save and exit',no:'Stay in the fight'};
    navModalDraw();return;
  }
  navExitDo();
}
async function navExitDo(){
  NAV.modal=null;navModalDraw();
  const c=DM.cur;
  if(c){
    try{await dmSave()}catch(e){}
    if(DM.ctl)DM.ctl.abort();
    DM.screen='list';DM.cur=null;DM.err='';DM.msg='';
  }
  NAV.mode='back';navShow('home');
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&DM.cur)dmSave()});

/* ---------- little pieces ---------- */
const NAV_ICO={
  play:'<path d="M8 5l11 7-11 7z"/>',
  newc:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M12 9v6M9 12h6"/>',
  hero:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  lib:'<rect x="4" y="4" width="4" height="16" rx="1"/><rect x="10" y="4" width="4" height="16" rx="1"/><path d="M16.5 6l3.5 1-3 13-3.6-1z"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 015 0c0 2-2.5 2-2.5 4M12 17h.01"/>',
  home:'<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
  back:'<path d="M15 5l-7 7 7 7"/>'
};
function navIco(n){return '<svg class="nico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+NAV_ICO[n]+'</svg>'}
function navSeg(act,opts,cur){
  return '<div class="seg" role="group">'+opts.map(o=>'<button type="button" class="segb" data-act="'+act+'" data-v="'+o[0]+'" aria-pressed="'+(String(cur)===String(o[0]))+'">'+o[1]+'</button>').join('')+'</div>';
}
function navHeroSVG(){ /* simple original picture: moonlit hills, a tower, a glowing open book */
  const stars=[[22,24],[60,50],[96,18],[140,40],[175,16],[232,30],[262,14],[290,60],[352,22],[376,70],[30,86],[120,70],[250,70],[380,40]];
  return '<svg viewBox="0 0 400 230" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A glowing open book under a moonlit sky"><defs>'+
   '<linearGradient id="hSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0d29"/><stop offset=".55" stop-color="#27285f"/><stop offset="1" stop-color="#8a4f6e"/></linearGradient>'+
   '<radialGradient id="hMoon"><stop offset="0" stop-color="#fff7d8"/><stop offset="1" stop-color="#e9c46a"/></radialGradient>'+
   '<radialGradient id="hGlow"><stop offset="0" stop-color="#ffd36b" stop-opacity=".8"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>'+
   '<linearGradient id="hPage" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ecd7a0"/><stop offset="1" stop-color="#fff4cf"/></linearGradient>'+
   '<linearGradient id="hGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#b9831f"/></linearGradient></defs>'+
   '<rect width="400" height="230" fill="url(#hSky)"/>'+
   stars.map(s=>'<circle cx="'+s[0]+'" cy="'+s[1]+'" r="1.2" fill="#fff" opacity=".8"/>').join('')+
   '<circle cx="320" cy="52" r="48" fill="url(#hGlow)" opacity=".5"/><circle cx="320" cy="52" r="20" fill="url(#hMoon)"/><circle cx="327" cy="46" r="16" fill="#27285f" opacity=".16"/>'+
   '<polygon points="0,172 50,116 86,152 130,100 186,160 236,120 292,166 342,124 400,172 400,230 0,230" fill="#1c2050"/>'+
   '<polygon points="0,196 60,150 112,186 172,140 232,190 292,156 352,190 400,166 400,230 0,230" fill="#12163a"/>'+
   '<rect x="42" y="128" width="14" height="46" fill="#0a0c25"/><polygon points="39,128 49,108 59,128" fill="#0a0c25"/><rect x="46" y="140" width="4" height="8" rx="2" fill="#ffd36b"/>'+
   '<rect x="344" y="140" width="12" height="40" fill="#0a0c25"/><polygon points="341,140 350,122 359,140" fill="#0a0c25"/><rect x="348" y="150" width="4" height="7" rx="2" fill="#ffd36b"/>'+
   '<path d="M0 216 Q100 192 200 207 T400 200 V230 H0Z" fill="#080a1e"/>'+
   '<circle cx="200" cy="124" r="78" fill="url(#hGlow)"/>'+
   '<circle cx="200" cy="118" r="64" fill="none" stroke="#e0b24f" stroke-width="1.2" stroke-dasharray="2 6" opacity=".7"/>'+
   '<circle cx="200" cy="118" r="54" fill="none" stroke="#e0b24f" stroke-width="1" opacity=".4"/>'+
   '<polygon points="200,150 138,137 138,92 200,104 262,92 262,137" fill="#5a2a33" stroke="url(#hGold)" stroke-width="2" stroke-linejoin="round"/>'+
   '<polygon points="200,143 146,132 146,97 200,108" fill="url(#hPage)"/><polygon points="200,143 254,132 254,97 200,108" fill="url(#hPage)"/>'+
   '<g stroke="#a9884a" stroke-width="1" opacity=".7"><path d="M154 106l38 8M154 114l38 8M154 122l38 8M246 106l-38 8M246 114l-38 8M246 122l-38 8"/></g>'+
   '<path d="M200 108V143" stroke="#8a6a2b" stroke-width="1.5"/>'+
   '<path d="M200 62l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#ffe9a8"/><path d="M160 74l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6zM244 78l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z" fill="#ffd36b" opacity=".85"/>'+
   '</svg>';
}
function navLatest(){
  const a=DM.list.slice().sort((x,y)=>String(y.updatedAt).localeCompare(String(x.updatedAt)));
  return a[0]||null;
}
function navCName(it){return it.charName||(it.character&&it.character.name)||'Unnamed hero'}
function navCLevel(it){return (it.character&&it.character.level)||1}

/* ---------- home ---------- */
function navHomeHTML(){
  const c=navLatest(),loading=DM.mode==='loading',nChars=LIB.items.length;
  let cont;
  if(c){
    const st=c.state||{};
    cont='<button type="button" class="hbtn big" data-act="navcont"><span class="hi">'+navIco('play')+'</span><span class="ht"><b>Continue</b><small>'+esc(navCName(c))+' · Level '+navCLevel(c)+(c.ended?' · ended':'')+'</small><small>Last scene: '+esc(st.loc||'Just starting')+'</small></span></button>';
  }else{
    cont='<button type="button" class="hbtn big" disabled><span class="hi">'+navIco('play')+'</span><span class="ht"><b>Continue</b><small>'+(loading?'Looking for your campaigns...':'No campaign yet. Start a new one below.')+'</small></span></button>';
  }
  return '<div class="home"><div class="hero">'+navHeroSVG()+'<div class="htitle"><div class="hname">Oathbook</div><div class="hsub">Dungeons &amp; Dragons 5E · SRD 5.1</div></div></div>'+
    '<nav class="hbtns" aria-label="Main menu">'+cont+
    '<button type="button" class="hbtn" data-act="navnew"><span class="hi">'+navIco('newc')+'</span><span class="ht"><b>New Campaign</b><small>Pick a hero, a tone and a setting</small></span></button>'+
    '<div class="hpair"><button type="button" class="hbtn half" data-act="navcreate"><span class="hi">'+navIco('hero')+'</span><span class="ht"><b>Create Character</b></span></button>'+
    '<button type="button" class="hbtn half" data-act="navlib"><span class="hi">'+navIco('lib')+'</span><span class="ht"><b>Character Library</b><small>'+(loading||LIB.mode==='loading'?'Loading...':nChars+' saved')+'</small></span></button></div>'+
    '<div class="hpair"><button type="button" class="hbtn half sm" data-act="navsettings"><span class="hi">'+navIco('gear')+'</span><span class="ht"><b>Settings</b></span></button>'+
    '<button type="button" class="hbtn half sm" data-act="navhelp"><span class="hi">'+navIco('help')+'</span><span class="ht"><b>Help</b></span></button></div></nav></div>';
}
function navTitleHTML(){
  return '<div class="title" data-act="navskip" role="button" tabindex="0" aria-label="Tap to begin"><div class="hero big">'+navHeroSVG()+'<div class="htitle"><div class="hname">Oathbook</div><div class="hsub">Dungeons &amp; Dragons 5E · SRD 5.1</div></div></div><p class="tapmsg">Tap to begin</p></div>';
}

/* ---------- settings ---------- */
function navSettingsHTML(){
  const nc=LIB.items.length,nm=DM.list.length;
  const where=(DM.mode==='db'||LIB.mode==='db')?'Saved to your Claude account, so it is still here next time.':(DM.mode==='local'||LIB.mode==='local')?'Saved in this browser only.':'Saving is not available in this view, so data lasts only until you close the page.';
  return '<div class="spage"><section class="panel"><h2>Look and feel</h2>'+
    '<div class="field"><span class="lbl">Theme</span>'+navSeg('navtheme',[['auto','Auto'],['light','Light'],['dark','Dark']],NAV.theme)+'<span class="small muted">Auto follows your device. Dark is the dark fantasy look.</span></div>'+
    '<div class="field"><span class="lbl">Text size</span>'+navSeg('navtext',NAV_TEXT,NAV.text)+'</div>'+
    '<div class="field"><span class="lbl">Font</span>'+navSeg('navfont',[['pixel','Pixel'],['plain','Plain']],NAV.font)+'<span class="small muted">Plain swaps the pixel font for a clean, easy-to-read font everywhere.</span></div>'+
    '<div class="field"><span class="lbl">Animations</span>'+navSeg('navanim',[['on','On'],['off','Off']],VIS.anim?'on':'off')+'<span class="small muted">Dice rolls and sliding between screens. Turn off if you prefer things still.</span></div></section>'+
    '<section class="panel"><h2>Saved data</h2><p>You have <b>'+nc+'</b> saved character'+(nc===1?'':'s')+' and <b>'+nm+'</b> campaign'+(nm===1?'':'s')+'. '+esc(where)+'</p>'+
    (NAV.msg?'<p class="small ok" role="status">'+esc(NAV.msg)+'</p>':'')+
    '<div class="chips"><button type="button" class="btn" data-act="navclear" data-v="camps"'+(nm?'':' disabled')+'>Clear campaigns</button><button type="button" class="btn" data-act="navclear" data-v="chars"'+(nc?'':' disabled')+'>Clear characters</button><button type="button" class="btn danger" data-act="navclear" data-v="all"'+(nc||nm?'':' disabled')+'>Clear everything</button></div>'+
    '<p class="small muted">You will be asked to confirm. Clearing cannot be undone. Download your characters first if you want a backup.</p></section>'+
    '<section class="panel"><h2>Portraits</h2><p class="small muted">See every portrait and monster token the app can draw. Handy for checking that all 108 race and class combinations look right.</p><div class="chips"><button type="button" class="btn" data-act="navportraits">Portrait preview</button></div></section>'+
    '<section class="panel"><h2>About</h2><p class="small muted">Oathbook · a 5E character creator and AI Dungeon Master. Uses rules from the SRD 5.1. All dice are rolled by the app, never by the AI.</p></section></div>';
}
function navClearAsk(kind){
  const nc=LIB.items.length,nm=DM.list.length,cw=n=>n+' campaign'+(n===1?'':'s'),hw=n=>n+' character'+(n===1?'':'s');
  const t={camps:['Clear all campaigns?','All '+cw(nm)+' will be deleted, including any fight in progress. Your characters stay in the library.'],chars:['Clear all characters?','All '+hw(nc)+' in the library will be deleted. Your campaigns keep their own copy of their hero.'],all:['Clear everything?','All '+hw(nc)+' and all '+cw(nm)+' will be deleted.']}[kind];
  NAV.modal={kind:'clear',v:kind,title:t[0],text:t[1]+' This cannot be undone.',yes:'Yes, delete',no:'Cancel',danger:true};
  navModalDraw();
}
async function navClearDo(kind){
  NAV.modal=null;navModalDraw();
  let n1=0,n2=0;
  try{await DM.chain}catch(e){}
  if(kind!=='chars'){for(const it of DM.list.slice()){await dmDeleteCampaign(it.id);n2++}DM.msg=''}
  if(kind!=='camps'){for(const it of LIB.items.slice()){await libDelete(it.id);n1++}LIB.msg=''}
  NAV.msg='Deleted '+n1+' character'+(n1===1?'':'s')+' and '+n2+' campaign'+(n2===1?'':'s')+'.';
  render(false);
}

/* ---------- help ---------- */
function navHelpHTML(){
  const st=(n,t,p)=>'<li><b>'+t+'</b><span>'+p+'</span></li>';
  return '<div class="spage"><section class="panel"><h2>How to play</h2><ol class="hlist">'+
    st(1,'Make a hero','Tap <b>Create Character</b> and walk through the steps: race, class, background, ability scores, skills, gear and details. The sheet fills in and does all the math. Press <b>Save to library</b> on the sheet when you are happy.')+
    st(2,'Start a campaign','Tap <b>New Campaign</b>, pick a saved hero, a tone, a setting and a difficulty, then <b>Start adventure</b>. The AI Dungeon Master tells the story.')+
    st(3,'Play','Type what you want to do, or tap a suggestion. When the story needs a dice roll you will see a <b>Roll</b> button. The app rolls the dice, never the AI, and then the story goes on.')+
    st(4,'Fight','In a battle the turn order shows at the top. On your turn use the buttons for Move, Attack, Cast and the other actions. Tap your token on the map to see where you can walk. Orange squares mean an enemy gets a free attack as you leave.')+
    st(5,'Your menu','The round button in the corner opens your character: status, inventory, weapons, spells, features and journal. It also has <b>Save and exit to Home</b>.')+
    st(6,'Saving','The game saves after every turn. Tap <b>Continue</b> on the Home screen to pick up where you stopped, even in the middle of a fight. Use <b>Download JSON</b> on a sheet to keep a backup of a character.')+
    st(7,'Going back','Every screen has a <b>Back</b> button and a <b>Home</b> button at the top. On Android, the back gesture goes back one screen too.')+
    '</ol></section></div>';
}

/* ---------- top bar for the older screens ---------- */
function navTopHTML(k){
  const T={create:'Create Character',sheet:'Character Sheet',library:'Character Library',setup:'Campaigns',camps:'Campaigns',settings:'Settings',help:'Help',portraits:'Portrait preview'}[k]||'Oathbook';
  let tabs='';
  if(k==='create'||k==='sheet')tabs='<div class="seg wide" role="group">'+[['create','Create'],['sheet','Sheet']].map(o=>'<button type="button" class="segb" data-act="view" data-v="'+o[0]+'" aria-pressed="'+(k===o[0])+'">'+o[1]+'</button>').join('')+'</div>';
  else if(k==='setup'||k==='camps')tabs='<div class="seg wide" role="group"><button type="button" class="segb" data-act="dmnew" aria-pressed="'+(k==='setup')+'">New campaign</button><button type="button" class="segb" data-act="dmback" aria-pressed="'+(k==='camps')+'">Campaigns ('+DM.list.length+')</button></div>';
  return '<div class="ntop"><button type="button" class="nbtn" data-act="navback" aria-label="Back">'+navIco('back')+'<span class="nl">Back</span></button><h1>'+T+'</h1><button type="button" class="nbtn" data-act="navhome" aria-label="Home">'+navIco('home')+'<span class="nl hide-s">Home</span></button></div>'+(tabs?'<div class="ntabs">'+tabs+'</div>':'');
}

/* ---------- confirmation box ---------- */
function navModalDraw(){
  const m=document.getElementById('navmodal');if(!m)return;
  const q=NAV.modal;
  if(!q){m.innerHTML='';m.className='';return}
  m.className='nmod';
  m.innerHTML='<div role="alertdialog" aria-modal="true" aria-labelledby="nmt"><h2 id="nmt">'+esc(q.title)+'</h2><p>'+esc(q.text)+'</p><div class="chips"><button type="button" class="btn'+(q.danger?' danger':' primary')+'" data-act="navmodalyes">'+esc(q.yes)+'</button><button type="button" class="btn'+(q.danger?' primary':'')+'" data-act="navmodalno" id="nmno">'+esc(q.no)+'</button></div></div>';
  const b=document.getElementById('nmno');if(b)try{b.focus()}catch(e){}
}

/* ---------- hooks used by render() ---------- */
function navPre(top){ /* returns true when a nav screen drew itself */
  if(NAV.screen==='app')return false;
  if(typeof popClose==='function')popClose({now:true});
  document.body.classList.remove('shell');document.documentElement.classList.remove('shell');
  if(typeof VIS!=='undefined')VIS.drawer=false;
  document.body.classList.add('navmode');document.body.classList.remove('pxscr','pxsheetv','pxnosum');
  document.body.classList.toggle('pxscr',NAV.screen==='settings'||NAV.screen==='help');
  const main=document.getElementById('main'),k=NAV.screen;
  $('#ntop').innerHTML=(k==='settings'||k==='help'||k==='portraits')?navTopHTML(k):'';
  $('#summary').style.display='none';
  if(!(k==='title'&&main.dataset.scr==='title')){
    main.innerHTML={title:navTitleHTML,home:pxHomeHTML,settings:navSettingsHTML,help:navHelpHTML,portraits:portraitPreviewHTML}[k]();
  }
  main.dataset.scr=k;
  if(k==='home')pxSceneShow();else pxSceneHide();
  const dir=navSync();
  if(dir)navAnim(dir,k);
  clearTimeout(NAV.tt);
  if(k==='title')NAV.tt=setTimeout(()=>{if(NAV.screen==='title')navShow('home')},VIS.anim?2600:1200);
  navLook();navModalDraw();navHistFix();
  if(top)window.scrollTo(0,0);
  return true;
}
function navPost(top){ /* after the older screens drew */
  document.body.classList.remove('navmode');
  pxSceneHide();
  const main=document.getElementById('main');if(main)main.dataset.scr='app';
  const k=navKey();
  document.body.classList.toggle('pxscr',k==='create'||k==='sheet'||k==='library'||k==='setup'||k==='camps');document.body.classList.toggle('pxnosum',k==='library'||k==='setup'||k==='camps');document.body.classList.toggle('pxsheetv',k==='sheet'); /* pixel look for the creator and the sheet (look only) */
  $('#ntop').innerHTML=k==='play'?'':navTopHTML(k);
  const dir=navSync();
  if(dir)navAnim(dir,k);
  navLook();navModalDraw();navHistFix();
}

/* ---------- actions ---------- */
function navAct(a,ds){
  switch(a){
    case 'navhome':navHome();return;
    case 'navback':navBack();return;
    case 'navskip':if(NAV.screen==='title')navShow('home');return;
    case 'navcont':{const c=navLatest();if(!c)return;NAV.screen='app';S.view='play';dmResume(c.id);return}
    case 'navnew':NAV.screen='app';S.view='play';dmAct('dmnew',{});return;
    case 'navcreate':NAV.screen='app';S.view='create';render(true);return;
    case 'navlib':NAV.screen='app';S.view='library';render(true);return;
    case 'navsettings':NAV.msg='';navShow('settings');return;
    case 'navhelp':navShow('help');return;
    case 'navportraits':navShow('portraits');return;
    case 'navpv':porvAct(String(ds.v||''));return;
    case 'navexit':navExitAsk();return;
    case 'navtheme':NAV.theme=ds.v;navSave('oathbook.theme',NAV.theme);render(false);return;
    case 'navtext':NAV.text=ds.v;navSave('oathbook.text',NAV.text);render(false);return;
    case 'navpxhero':pxHeroTap();return;
    case 'navfont':NAV.font=ds.v==='plain'?'plain':'pixel';navSave('oathbook.font',NAV.font);render(false);return;
    case 'navanim':VIS.anim=ds.v==='on';navSave('oathbook.anim',VIS.anim?'on':'off');render(false);return;
    case 'navclear':navClearAsk(ds.v);return;
    case 'navmodalyes':{const q=NAV.modal;if(!q)return;if(q.kind==='exit')navExitDo();else if(q.kind==='clear')navClearDo(q.v);return}
    case 'navmodalno':NAV.modal=null;navModalDraw();return;
  }
}
document.addEventListener('keydown',e=>{
  if(NAV.screen==='title'&&(e.key==='Enter'||e.key===' '||e.key==='Escape')){e.preventDefault();navShow('home');return}
  if(e.key==='Escape'&&NAV.modal){NAV.modal=null;navModalDraw()}
});
/* when saved data finishes loading, refresh the Home screen */
(function(){
  const wrap=n=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(){const r=f.apply(this,arguments);if(NAV.screen==='home'||NAV.screen==='settings')render(false);return r}};
  ['dmListRefresh','dmFallback','libRefresh'].forEach(wrap);
})();
navLook();
