/* ===================== PARTY, PHASE A (V36) =====================
   A campaign can have up to 4 heroes: one captain (the hero the player plays, who talks in the story) and up to
   three teammates. Teammates are full characters made by the same rules engine, kept as COPIES in the campaign.
   In this phase they are narrative only: they take no actions, never fight, and change no numbers.
   The captain's sheet and state stay in c.character / c.state exactly as before, so rules, dice and combat are untouched. */

Object.assign(PX_ICO,{
  crown:['.........','#...#...#','##.###.##','#########','#########','#.#.#.#.#','#########','.#######.','.........'],
  party:['.##...##.','.##...##.','.........','####.####','####.####','####.####','.##...##.','.##...##.','.##...##.']
});
const PY_MAX=4,PY_CTRL=['manual','auto_rules','auto_ai'];
/* chemistry: five named levels backed by a hidden number 0-100 */
const PY_LV=[['Strangers',0,19],['Wary',20,39],['Friendly',40,59],['Trusted',60,79],['Bonded',80,100]];
const PY_MID=[10,30,50,70,90];
const PY_ROLES=[['front','Front-liner',['barbarian','fighter','paladin']],['heal','Healer or support',['cleric','druid','bard','paladin']],['arcane','Arcane',['wizard','sorcerer','warlock']],['skill','Skills or utility',['rogue','ranger','monk','bard']]];
const PY_SRC=[['library','Library'],['random','Random'],['fill','Fill the gaps']];
const PY={view:null,busy:false,msg:'',msgErr:false,reqId:0,edit:null,editMsg:'',pick:null,ctx:'setup'};

function pyLvIdx(v){v=Math.max(0,Math.min(100,Math.round(+v||0)));for(let i=0;i<PY_LV.length;i++)if(v<=PY_LV[i][2])return i;return 4}
function pyLvName(v){return PY_LV[pyLvIdx(v)][0]}
function pyHearts(v,label){const n=pyLvIdx(v)+1;return '<span class="pyhearts" role="img" aria-label="'+esc((label?label+': ':'')+pyLvName(v)+', '+n+' of 5')+'">'+[0,1,2,3,4].map(i=>'<i class="'+(i<n?'on':'off')+'">'+pxIco('heart')+'</i>').join('')+'</span>'}
function pyWords(s){s=String(s||'').trim();return s?s.split(/\s+/).length:0}
function pyCut(v,n){v=String(v==null?'':v).replace(/\s+/g,' ').trim();return v.length>n?dmWordCut(v,n):v}
function pyWordCut(t,n){const w=String(t||'').trim().split(/\s+/);return w.length<=n?String(t||'').trim():w.slice(0,n).join(' ').replace(/[,;:]$/,'')+'...'}
function pyClassKey(ch,choices){return (choices&&choices.cls)||porKeyByName(CLASSES,ch&&ch.class)}
function pyPor(ch,choices){
  const p=ch&&ch.portrait;
  if(p&&typeof p==='object')return {race:p.race,cls:p.cls,look:p,dragon:p.dragon||(choices&&choices.dragon)||'',mood:'normal'};
  if(choices)return Object.assign(porFromChoices(choices),{mood:'normal'});
  return {race:porKeyByName(RACES,ch&&ch.race),cls:porKeyByName(CLASSES,ch&&ch.class),look:{},dragon:'',mood:'normal'};
}
function pyRandLook(){
  const pk=a=>rndPick(a)[0];
  return lookClean({skin:pk(LOOK_SKIN),hair:pk(LOOK_HAIR),hairColor:pk(LOOK_HAIRC),beard:'auto',accent:pk(LOOK_ACC),bg:pk(LOOK_BG.filter(x=>x[0]!=='none'))});
}
function pyAiOk(){return !!(DM.fn&&DM.ai==='on')}

/* ================= campaign data: members, captain, migration ================= */
function pyMemState(ch){
  const s=dmNewState(ch);
  return {hp:s.hp,hpMax:s.hpMax,temp:0,ac:s.ac,slots:s.slots,hd:s.hd,inv:s.inv,gp:s.gp,cond:[],exh:0,death:{s:0,f:0,stable:false,dead:false},efx:{}};
}
/* old campaigns (one hero, schema 1) load as a party of one with that hero as captain */
function pyUpgrade(c){
  if(!c||typeof c!=='object')return c;
  let P=c.party;
  if(!P||typeof P!=='object'||!Array.isArray(P.members)||!P.members.length){
    const it=typeof LIB!=='undefined'?LIB.items.find(x=>x.id===c.charId):null;
    P=c.party={v:1,members:[{id:'m1',cap:true,src:'library',libId:c.charId||'',choices:it&&it.choices?libCopy(it.choices):null,control:'manual'}],captain:'m1',story:'',persona:{},rel:{},chem:[],dm:''};
  }
  P.members=P.members.filter(m=>m&&typeof m==='object'&&m.id).slice(0,PY_MAX);
  if(!P.members.some(m=>m.id===P.captain))P.captain=(P.members.find(m=>m.cap)||P.members[0]).id;
  P.members.forEach(m=>{m.cap=m.id===P.captain;if(!PY_CTRL.includes(m.control))m.control='manual';
    if(!m.cap){if(!m.state&&m.character)m.state=pyMemState(m.character);if(m.state&&!m.state.efx)m.state.efx={}}});
  P.persona=P.persona||{};P.rel=P.rel||{};P.chem=Array.isArray(P.chem)?P.chem:[];if(typeof P.story!=='string')P.story='';
  if(c.schemaVersion!==2)c.schemaVersion=2;
  return c;
}
/* every member with its sheet and live state (the captain's are the campaign's own) */
function pyMembers(c){
  const P=c&&c.party;if(!P||!Array.isArray(P.members)||!P.members.length)return [{id:'m1',cap:true,character:c.character,state:c.state,choices:null,control:'manual'}];
  return P.members.map(m=>m.cap||m.id===P.captain?Object.assign({},m,{cap:true,character:c.character,state:c.state,choices:m.choices||pyLibChoices(m.libId||c.charId)}):Object.assign({},m,{cap:false}));
}
function pyLibChoices(id){const it=id&&LIB.items.find(x=>x.id===id);return it&&it.choices?it.choices:null}
function pyCount(c){return c&&c.party&&Array.isArray(c.party.members)?c.party.members.length:1}
function pyPair(P,a,b){return (P.chem||[]).find(x=>(x.a===a&&x.b===b)||(x.a===b&&x.b===a))}
(function(){const base=dmUpgrade;dmUpgrade=function(c){const r=base.apply(this,arguments);try{pyUpgrade(c)}catch(e){}return r}})();

/* ================= setup state ================= */
function pySetup(){
  const s=DM.setup;
  if(!s.party)s.party={size:1,slots:[0,1,2].map(i=>({src:'random',ms:{},busy:false,err:'',req:0})),cap:'hero',story:null};
  return s.party;
}
function pySlotM(sl){return sl&&sl.ms?sl.ms[sl.src]||null:null}
function pyHero(){const s=DM.setup,it=s.charId&&LIB.items.find(x=>x.id===s.charId);return it?{id:'hero',src:'library',libId:it.id,character:it.character,choices:it.choices,lib:it}:null}
function pySetupMembers(){
  const P=pySetup(),out=[],h=pyHero();if(h)out.push(h);
  for(let i=0;i<P.size-1;i++){const m=pySlotM(P.slots[i]);if(m)out.push(Object.assign({slot:i},m))}
  return out;
}
function pyCapId(){const P=pySetup(),M=pySetupMembers();return M.some(m=>m.id===P.cap)?P.cap:'hero'}
function pySig(){return pySetupMembers().map(m=>m.id+':'+(m.libId||'')+':'+m.character.name+':'+m.character.class+':'+m.character.race).join('|')}
function pyHeroLevel(){const h=pyHero();return h?(h.character.level||1):1}
/* why a library character cannot join (empty when it can) */
function pyLibWhy(it,slot){
  const h=pyHero(),P=pySetup();
  if(h&&it.id===h.libId)return 'Already in the party (your step 1 hero)';
  for(let i=0;i<P.size-1;i++){if(i===slot)continue;const m=pySlotM(P.slots[i]);if(m&&m.src==='library'&&m.libId===it.id)return 'Already in the party (teammate '+(i+2)+')'}
  const lv=(it.character&&it.character.level)||it.level||1;
  if(lv!==pyHeroLevel())return 'Level '+lv+': the party is level '+pyHeroLevel();
  const v=libValidate(it.choices);if(v.error)return 'Cannot be used: '+v.error;
  return '';
}
function pyLibConflict(i){const P=pySetup(),m=pySlotM(P.slots[i]);if(!m||m.src!=='library')return '';const it=LIB.items.find(x=>x.id===m.libId)||{id:m.libId,character:m.character,choices:m.choices,level:m.character.level};return pyLibWhy(it,i)}
function pyRoles(M){return PY_ROLES.map(r=>({k:r[0],n:r[1],who:M.filter(m=>r[2].includes(pyClassKey(m.character,m.choices))).map(m=>m.character.name||'Unnamed')}))}
/* the role a "Fill the gaps" teammate will cover, and a class for it */
function pyGap(slot){
  const M=pySetupMembers().filter(m=>m.slot!==slot),have=new Set(M.map(m=>pyClassKey(m.character,m.choices)));
  const miss=PY_ROLES.filter(r=>!r[2].some(k=>have.has(k)));
  if(!miss.length){let pool=Object.keys(CLASSES).filter(k=>!have.has(k));if(!pool.length)pool=Object.keys(CLASSES);return {role:'',name:'',cls:rndPick(pool)}}
  const first=miss[0];let pool=first[2].filter(k=>!have.has(k));if(!pool.length)pool=first[2];
  const score=k=>miss.filter(r=>r[2].includes(k)).length,best=Math.max(...pool.map(score));
  return {role:first[0],name:first[1],cls:rndPick(pool.filter(k=>score(k)===best))};
}
function pyDupes(M){
  const seen={},out=[];
  M.forEach(m=>{const k=m.character.race+' '+m.character.class;(seen[k]=seen[k]||[]).push(m.character.name||'Unnamed')});
  Object.keys(seen).forEach(k=>{if(seen[k].length>1)out.push(seen[k].join(' and ')+' are both '+k+'s')});
  return out;
}

/* ================= making a teammate ================= */
/* mechanics: the existing randomizer, inside a temporary copy of the creator state (the creator is put back afterwards) */
function pyGenMech(cls){
  let out=null;
  libWithTemp(libClean({}),()=>{
    for(let t=0;t<8&&!out;t++){
      const blank=libClean({});Object.keys(blank).forEach(k=>{S[k]=libCopy(blank[k])});
      rndRace(true);
      if(cls){S.cls=cls;resetClass();rndClass(false)}else rndClass(true);
      rndBg(true);rndAbilities(true);sanitize();rndSkills(true);rndEquip(true);rndSpells(true);rndRepair();
      S.d.alignment=rndPick(ALIGN);S.look=pyRandLook();S.d.name='';
      const brief=aiBrief(),fb=rndFallback(true);
      S.d.name=fb.name;
      if(!allValid())continue;
      const clean=libClean(S);clean.d.name='';
      out={clean,brief,fb};
    }
  });
  return out;
}
function pyBibleVisible(max){
  const s=stSetup();if(s.use!=='mine'||!s.bible)return '';
  const B=s.bible,L=[];
  ST_SECS.forEach(([key,title,,kind])=>{if(key==='endings'||key==='notes')return;
    const items=(B[key]||[]).filter(it=>!it.dm);if(!items.length)return;
    L.push(title+': '+items.map(it=>kind==='npc'?it.name+(it.role?' ('+it.role+')':''):kind==='named'?it.name+(it.t?': '+it.t:''):it.t).join('; '))});
  return pyWordCut(L.join('\n'),max||350);
}
function pyCtxText(slot){
  const M=pySetupMembers().filter(m=>m.slot!==slot),s=DM.setup;
  const L=M.map(m=>{const ch=m.character,p=ch.personality||{};return '- '+(ch.name||'Unnamed')+', '+ch.race+' '+ch.class+' ('+ch.background+')'+(p.traits?': '+pyCut(p.traits,160):'')});
  let t='The party so far:\n'+(L.join('\n')||'- (nobody yet)')+'\nCampaign: tone '+DM_TONES[s.tone][0]+', setting '+DM_SETTINGS[s.setting][0]+'.';
  const b=pyBibleVisible(250);if(b)t+='\nThe player\'s story world (use it as background, do not contradict it):\n'+b;
  return t;
}
function pyNarrPrompt(brief,slot,role){
  const names=pySetupMembers().filter(m=>m.slot!==slot).map(m=>m.character.name).filter(Boolean);
  return AI_RULES+'\nTask: write the story entries for a new teammate who is joining an adventuring party. The game rules already chose the race, class, background, alignment, ability scores, skills and gear (see the brief). Write ONLY story text.\n'+
    '- "name": a fitting fantasy name for the race (a given name and, where it suits the race, a family or clan name).'+(names.length?' It must be different from these names already in the party: '+names.join(', ')+'.':'')+'\n'+
    '- "traits": two short personality traits, first person.\n- "ideals", "bonds", "flaws": one short first-person sentence each, at most 35 words.\n- "appearance": one or two short sentences, at most 40 words.\n'+
    '- "backstory": two short paragraphs, about 120 to 160 words in total, third person, plain text. Fit the race, class, background and alignment, and give this character a reason to travel with a party like this one. Do not decide how they met the others; that is written later.\n'+
    (role?'- This teammate fills the party\'s missing role: '+role+'.\n':'')+
    'Plain text only, no markdown.\nReply with ONLY a JSON object with the keys name, traits, ideals, bonds, flaws, appearance, backstory.\n\n'+pyCtxText(slot)+'\n\nCharacter brief:\n'+brief;
}
async function pyMake(i){
  const P=pySetup(),sl=P.slots[i];if(!sl||sl.busy||sl.src==='library')return;
  sl.err='';
  const src=sl.src;let role='',roleName='',cls='';
  if(src==='fill'){const g=pyGap(i);role=g.role;roleName=g.name;cls=g.cls}
  const mech=pyGenMech(cls);
  if(!mech){sl.err='The randomizer could not make a valid character. Tap Create again.';render(false);return}
  sl.busy=true;const req=++sl.req;render(false);
  let map=null;
  if(pyAiOk()){try{const o=await DM.fn.json(pyNarrPrompt(mech.brief,i,roleName),{cache:false});if(o&&typeof o==='object')map=o}catch(e){map=null}}
  if(sl.req!==req)return;
  sl.busy=false;
  const d=mech.clean.d;let used=0;
  RT_KEYS.forEach(k=>{const v=map&&typeof map[k]==='string'?aiClean(map[k],k==='backstory'?1800:400):'';if(v)used++;d[k]=v||mech.fb[k]||''});
  const others=pySetupMembers().filter(m=>m.slot!==i).map(m=>String(m.character.name||'').toLowerCase());
  if(others.includes(d.name.toLowerCase()))d.name=mech.fb.name+(others.includes(mech.fb.name.toLowerCase())?' the Younger':'');
  const v=libValidate(mech.clean);
  if(v.error){sl.err='The new teammate did not pass the rules check ('+v.error+'). Tap Create again.';render(false);return}
  sl.ms[src]={id:'s'+(i+1),src,role,libId:'',character:v.exp.character,choices:v.exp.choices,how:used?'ai':'built-in'};
  render(false);
}
async function pyMakeAll(){
  const P=pySetup();
  for(let i=0;i<P.size-1;i++){const sl=P.slots[i];if(sl.src!=='library'&&!pySlotM(sl)&&!sl.busy)await pyMake(i)}
}

/* ================= party story and chemistry ================= */
const PY_LET='ABCD';
function pyStoryPrompt(M,capId){
  const s=DM.setup,L=[];
  M.forEach((m,i)=>{const ch=m.character,p=ch.personality||{};
    L.push('['+PY_LET[i]+'] '+(ch.name||'Unnamed')+': level '+(ch.level||1)+' '+ch.race+' '+ch.class+'; background '+ch.background+(ch.alignment?'; '+ch.alignment:'')+(m.id===capId?'. CAPTAIN (the player\'s own character).':'.'));
    ['traits','ideals','bonds','flaws'].forEach(k=>{if(p[k])L.push('    '+k[0].toUpperCase()+k.slice(1)+': '+pyCut(p[k],220))});
    if(p.backstory)L.push('    Backstory: '+pyCut(p.backstory,700));
  });
  const b=pyBibleVisible(350);
  return 'You write the shared history of a Dungeons & Dragons 5th Edition (SRD 5.1) adventuring party, for an AI Dungeon Master. Write ONLY story text: never mention game statistics, numbers, dice, levels or rules, and never give anyone abilities, spells or items.\n\n'+
    'MEMBERS (letters are ids):\n'+L.join('\n')+'\n\nCampaign: tone '+DM_TONES[s.tone][0]+' ('+DM_TONES[s.tone][1]+'), setting '+DM_SETTINGS[s.setting][0]+' ('+DM_SETTINGS[s.setting][1]+').\n'+
    (b?'\nTHE PLAYER\'S STORY WORLD (what the player knows; do not contradict it and do not invent secrets about these people or places):\n'+b+'\n':'')+
    '\nWrite:\n1. "story": 150 to 250 words, third person, plain text, short paragraphs: how the party met and why they travel together. Use each member\'s backstory, personality and background, and never contradict them. The captain is the heart of the group.\n'+
    '2. "persona": for EVERY member, one line of at most 15 words summing up their personality.\n'+
    '3. "relations": for every member EXCEPT the captain, one line of at most 25 words about their relationship with the captain.\n'+
    '4. "chemistry": for EVERY pair of members, a starting bond level and a one-line reason of at most 20 words, based on their traits, ideals, bonds, flaws, alignment and backgrounds. Levels: Strangers, Wary, Friendly, Trusted, Bonded. Starting levels should be Wary, Friendly or Trusted. Use Strangers or Bonded only if your story clearly says so; then set "exception": true and copy the exact sentence from your story that shows it into "evidence".\n\n'+
    'Reply with ONLY this JSON object:\n{"story":"...","persona":[{"id":"A","line":"..."}],"relations":[{"id":"B","line":"..."}],"chemistry":[{"a":"A","b":"B","level":"Friendly","reason":"...","exception":false,"evidence":""}]}';
}
function pyNormKey(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
/* turns the AI reply into checked party data: every member, every pair, levels in range */
function pyNormStory(o,M,capId){
  const notes=[],byLet={};M.forEach((m,i)=>byLet[PY_LET[i]]=m.id);
  const idOf=x=>{x=String(x==null?'':x).trim().replace(/^\[|\]$/g,'').toUpperCase();if(byLet[x])return byLet[x];const n=M.find(m=>pyNormKey(m.character.name)===pyNormKey(x));return n?n.id:''};
  let text=String(o&&o.story||'').replace(/\r/g,'').replace(/\*\*|__|`/g,'').trim();
  const wc=pyWords(text);
  if(wc>300){text=pyWordCut(text,250);notes.push('The party story was '+wc+' words, so the app shortened it to about 250.')}
  else if(wc&&wc<120)notes.push('The party story is short ('+wc+' words). You can add to it.');
  const persona={},rel={};
  (Array.isArray(o&&o.persona)?o.persona:[]).forEach(x=>{const id=x&&idOf(x.id);if(id&&!persona[id])persona[id]=pyCut(x.line,140)});
  (Array.isArray(o&&o.relations)?o.relations:[]).forEach(x=>{const id=x&&idOf(x.id);if(id&&id!==capId&&!rel[id])rel[id]=pyCut(x.line,200)});
  M.forEach(m=>{if(!persona[m.id]){persona[m.id]=pyCut(String((m.character.personality||{}).traits||'').split(/(?<=[.!?])\s/)[0],140);notes.push('No personality line for '+m.character.name+': the app used their first trait.')}
    if(m.id!==capId&&!rel[m.id]){rel[m.id]='';notes.push('No relationship line for '+m.character.name+': write one below.')}});
  const hay=pyNormKey(text),chem=[];
  for(let i=0;i<M.length;i++)for(let j=i+1;j<M.length;j++){
    const a=M[i].id,b=M[j].id,nm=M[i].character.name+' and '+M[j].character.name;
    const x=(Array.isArray(o&&o.chemistry)?o.chemistry:[]).find(y=>y&&((idOf(y.a)===a&&idOf(y.b)===b)||(idOf(y.a)===b&&idOf(y.b)===a)));
    if(!x){chem.push({a,b,v:PY_MID[2],why:'',note:'The AI gave no level for '+nm+', so the app set Friendly.'});continue}
    let li=PY_LV.findIndex(l=>l[0].toLowerCase()===String(x.level||'').trim().toLowerCase()),note='';
    if(li<0){li=2;note='Unknown level "'+pyCut(x.level,20)+'": set to Friendly.'}
    if(li===0||li===4){const ev=pyNormKey(x.evidence);
      if(!(x.exception===true&&ev.length>=12&&hay.indexOf(ev)>=0)){note=PY_LV[li][0]+' was changed to '+(li===0?'Wary':'Trusted')+': starting bonds stay between Wary and Trusted unless the party story clearly says otherwise.';li=li===0?1:3}}
    chem.push({a,b,v:PY_MID[li],why:pyCut(x.reason,180),note});
  }
  return {text,persona,rel,chem,notes};
}
async function pyWriteStory(){
  const P=pySetup(),M=pySetupMembers(),capId=pyCapId();
  if(M.length<2||M.length!==P.size)return;
  if(!pyAiOk()){PY.msg='The AI is not available here, so the party story cannot be written.';PY.msgErr=true;pyRender();return}
  PY.busy=true;PY.msg='';PY.view='story';const req=++PY.reqId;pyRender();render(false);
  let o=null,err='';
  try{o=await DM.fn.json(pyStoryPrompt(M,capId),{cache:false});if(!o||typeof o!=='object'||!String(o.story||'').trim())err='The AI reply could not be read.'}catch(e){err='The AI could not write the party story ('+((e&&e.code)||'error')+').'}
  if(req!==PY.reqId)return;
  PY.busy=false;
  if(err){PY.msg=err+' Tap Write again.';PY.msgErr=true;if(PY.view)pyRender();render(false);return}
  const r=pyNormStory(o,M,capId);
  P.story={text:r.text,persona:r.persona,rel:r.rel,chem:r.chem,notes:r.notes,sig:pySig(),cap:capId};
  PY.msg='';if(PY.view)pyRender();render(false);
}

/* ================= setup screen: step 2 · Party ================= */
HELP.cs_party={t:'2 · Party',h:'<p>Play alone, or bring up to three teammates (a party of 4 at most, counting your captain).</p><ul><li><b>Library</b>: a saved hero joins as a copy. Changing them in the campaign never changes your library.</li><li><b>Random</b>: the randomizer builds a legal character with the same rules as the creator, and the AI helper writes their name, personality and backstory.</li><li><b>Fill the gaps</b>: the app checks which roles your party lacks (front-liner, healer or support, arcane, skills or utility) and builds a teammate for one of them.</li></ul><p>The AI only writes story text. Every number comes from the rules engine. The <b>captain</b> (the crown) is the hero you play: the one who talks in the story.</p><p>In a fight every hero takes their own turn. In the Party panel you choose who you control yourself and who the app plays (Auto). Teammates do not speak yet.</p><p><b>Party story and chemistry</b>: the AI writes how the party met, and a starting bond for every pair (Strangers, Wary, Friendly, Trusted, Bonded). You can edit all of it. Chemistry is story flavor only: it changes no numbers.</p>'};
function pyCardHTML(o){
  const hp=o.st?o.st.hp:o.ch.hitPointMax,mx=o.st?o.st.hpMax:o.ch.hitPointMax,sl=o.st?o.st.slots:(o.ch.spellcasting&&o.ch.spellcasting.firstLevelSlots?{max:o.ch.spellcasting.firstLevelSlots,used:0}:null);
  const left=sl?sl.max-sl.used:0,nm=o.ch.name||'Unnamed';
  return '<button type="button" class="pymc'+(o.cap?' cap':'')+'" data-act="'+o.act+'" data-id="'+esc(o.id)+'" aria-haspopup="dialog" aria-label="'+esc(nm+(o.cap?', captain':'')+'. Open the sheet')+'">'+
    '<span class="pxfr">'+portraitSVG(pyPor(o.ch,o.choices),'head',nm)+'</span>'+
    '<span class="pymb"><span class="pymn"><b>'+esc(nm)+'</b>'+(o.cap?'<span class="pycrown" title="Captain">'+pxIco('crown')+'<span class="sr">Captain</span></span>':'')+'</span>'+
    '<span class="pyms">'+esc(o.ch.race+' · '+o.ch.class)+' · Lv <span class="pxnum">'+(o.ch.level||1)+'</span></span>'+
    '<span class="pystats"><span class="px-stat pyhp"><span class="k">HP</span>'+pxSegHp(hp,mx)+'<b class="pxnum">'+hp+'/'+mx+'</b></span>'+
    (sl?'<span class="orbs sm" role="img" aria-label="'+left+' of '+sl.max+' spell slots left" title="Spell slots">'+Array.from({length:sl.max},(x,i)=>'<i class="orb'+(i<left?' on':'')+'"></i>').join('')+'</span>':'')+'</span>'+
    (o.sub?'<span class="pysub">'+o.sub+'</span>':'')+'</span></button>';
}
function pySrcSeg(i,cur,busy){
  return '<div class="seg pysrc" role="group" aria-label="Where teammate '+(i+2)+' comes from">'+PY_SRC.map(o=>'<button type="button" class="segb" data-act="popxpysrc" data-i="'+i+'" data-v="'+o[0]+'" aria-pressed="'+(cur===o[0])+'"'+(busy?' disabled':'')+'>'+o[1]+'</button>').join('')+'</div>';
}
function pyCapBtn(id,cap){return '<button type="button" class="btn sm pycapb" data-act="popxpycap" data-id="'+esc(id)+'" aria-pressed="'+cap+'"'+(cap?' disabled':'')+'>'+pxIco('crown')+'<span>'+(cap?'Captain':'Make captain')+'</span></button>'}
function pySlotHTML(i){
  const P=pySetup(),sl=P.slots[i],m=pySlotM(sl),cap=pyCapId(),ai=pyAiOk(),ed=PY.edit&&PY.edit.slot===i;
  let h='<div class="pyslot" role="group" aria-label="Teammate '+(i+2)+'"><div class="pyslh"><b class="pyslt">Teammate '+(i+2)+'</b>'+pySrcSeg(i,sl.src,sl.busy||ed)+'</div>';
  if(sl.busy)h+='<p class="pxthink pyth" role="status">'+(sl.src==='fill'?'Filling a gap':'Creating a teammate')+': building a legal character, then the AI writes their story<span class="px-caret" aria-hidden="true"></span></p>';
  else if(m){
    const conf=pyLibConflict(i),role=m.role?PY_ROLES.find(r=>r[0]===m.role):null;
    const sub=[m.src==='library'?'From your library (a copy)':m.how==='edited'?'Edited in the creator':m.how==='ai'?'Story by the AI helper':'Story from the built-in lists (AI not available)',role?'Fills: '+role[1]:''].filter(Boolean).map(esc).join(' · ');
    h+=pyCardHTML({act:'popxpyview',id:m.id,ch:m.character,choices:m.choices,cap:cap===m.id,sub});
    if(conf)h+='<p class="pxmsg warn" role="status">'+esc(conf)+'. Choose someone else.</p>';
    if(ed)h+='<p class="pxmsg" role="status">This teammate is open in the creator.</p><div class="pyacts"><button type="button" class="btn sm primary" data-act="popxpyeditgo">Back to the creator</button><button type="button" class="btn sm" data-act="popxpyeditcancel">Cancel the edit</button></div>';
    else h+='<div class="pyacts">'+pyCapBtn(m.id,cap===m.id)+
      (m.src==='library'?'<button type="button" class="btn sm" data-act="popxpypick" data-i="'+i+'">'+pxIco('book')+'<span>Change</span></button>':
        '<button type="button" class="btn sm" data-act="popxpymake" data-i="'+i+'">'+pxIco('dice')+'<span>Regenerate</span></button><button type="button" class="btn sm" data-act="popxpyedit" data-i="'+i+'">'+pxIco('hero')+'<span>Edit in creator</span></button>')+'</div>';
  }else{
    if(sl.src==='library')h+='<div class="pyacts"><button type="button" class="btn primary sm" data-act="popxpypick" data-i="'+i+'">'+pxIco('book')+'<span>Choose from library</span></button></div>';
    else{
      let line='A random legal character at level '+pyHeroLevel()+'. The AI helper writes the story'+(ai?'.':' when it is available (built-in lists are used otherwise).');
      if(sl.src==='fill'){const g=pyGap(i);line=g.role?'Will fill: <b>'+esc(g.name)+'</b>.':'No roles are missing, so this makes a teammate of a class the party does not have yet.'}
      h+='<p class="pysltxt">'+line+'</p><div class="pyacts"><button type="button" class="btn primary sm" data-act="popxpymake" data-i="'+i+'">'+pxIco('spark')+'<span>Create teammate</span></button></div>';
    }
  }
  if(sl.err)h+='<p class="pxmsg warn" role="alert">'+esc(sl.err)+'</p>';
  return h+'</div>';
}
function pyStoryCardHTML(){
  const P=pySetup(),M=pySetupMembers(),full=M.length===P.size,st=P.story,stale=st&&st.sig!==pySig(),ai=pyAiOk();
  let h='<div class="pyscard"><h3 class="pxh3">Party story and chemistry</h3>';
  if(PY.busy)h+='<p class="pxthink" role="status">Writing the party story<span class="px-caret" aria-hidden="true"></span></p>';
  else if(!st)h+='<p class="pysltxt">'+(full?'The AI writes how your party met, one line about each teammate and the captain, and a starting bond for every pair. You can edit all of it.':'Fill every teammate slot first.')+'</p>';
  else{
    h+='<p class="pystprev">'+esc(pyWordCut(st.text,36))+'</p><p class="pysltxt">Chemistry: <b class="pxnum">'+st.chem.length+'</b> pair'+(st.chem.length===1?'':'s')+' · '+esc(st.chem.map(x=>pyLvName(x.v)).join(', '))+'</p>';
    if(stale)h+='<p class="pxmsg warn" role="status">The party changed since this was written. Write it again.</p>';
    else if(st.cap!==pyCapId())h+='<p class="pxmsg warn" role="status">The captain changed after this was written. Check the relationship lines, or write it again.</p>';
  }
  h+='<div class="pyacts">';
  if(st&&!stale)h+='<button type="button" class="btn sm" data-act="popxpyrev">'+pxIco('rs_expand')+'<span>Review and edit</span></button>';
  h+='<button type="button" class="btn sm'+(st&&!stale?'':' primary')+'" data-act="popxpywrite"'+(full&&ai&&!PY.busy&&!P.slots.some(s=>s.busy)?'':' disabled')+'>'+pxIco('spark')+'<span>'+(st?'Write again':'Write party story')+'</span></button></div>';
  if(!ai)h+='<p class="pysltxt">The AI is not available here, so the party story cannot be written.</p>';
  return h+'</div>';
}
function pySetupHTML(){
  const P=pySetup(),h0=pyHero(),cap=pyCapId(),M=pySetupMembers();
  let h='<section class="panel pxgrp pyparty">'+pxsHead('2 · Party','cs_party','Party')+
    '<div class="pxsetrows">'+pxsRow('Party size','<div class="seg" role="group" aria-label="Party size">'+[1,2,3,4].map(n=>'<button type="button" class="segb" data-act="popxpysize" data-v="'+n+'" aria-pressed="'+(P.size===n)+'">'+n+'</button>').join('')+'</div>','Counting your captain')+'</div>';
  if(P.size<2)return h+'<p class="pysltxt">You play alone. Choose 2 to 4 to bring teammates.</p></section>';
  h+='<div class="pyslots">';
  if(h0)h+='<div class="pyslot" role="group" aria-label="Your hero from step 1"><div class="pyslh"><b class="pyslt">Hero from step 1</b></div>'+pyCardHTML({act:'popxpyview',id:'hero',ch:h0.character,choices:h0.choices,cap:cap==='hero',sub:'From your library (a copy)'})+'<div class="pyacts">'+pyCapBtn('hero',cap==='hero')+'</div></div>';
  for(let i=0;i<P.size-1;i++)h+=pySlotHTML(i);
  h+='</div>';
  const empty=P.slots.slice(0,P.size-1).filter(s=>s.src!=='library'&&!pySlotM(s)&&!s.busy).length;
  if(empty>1)h+='<div class="pyacts"><button type="button" class="btn sm" data-act="popxpymakeall">'+pxIco('spark')+'<span>Create all '+empty+' teammates</span></button></div>';
  const R=pyRoles(M);
  h+='<div class="pyroles" role="list" aria-label="Party roles">'+R.map(r=>'<div class="pyrole '+(r.who.length?'ok':'miss')+'" role="listitem"><span class="pyri">'+pxIco(r.who.length?'check':'close')+'</span><span><b>'+esc(r.n)+'</b><span>'+(r.who.length?esc(r.who.join(', ')):'Missing')+'</span></span></div>').join('')+'</div>';
  pyDupes(M).forEach(t=>{h+='<p class="pxmsg warn" role="status">'+esc(t)+'. That is allowed, just less varied.</p>'});
  return h+pyStoryCardHTML()+'</section>';
}
(function(){
  const base=dmSetupHTML;
  dmSetupHTML=function(){
    let h=base.apply(this,arguments);
    if(h.indexOf('class="pxbottom"')<0)return h;
    h=h.replace('<h2>2 · Tone</h2>','<h2>3 · Tone</h2>').replace('<h2>3 · Setting</h2>','<h2>4 · Setting</h2>').replace('<h2>4 · Difficulty</h2>','<h2>5 · Difficulty</h2>').replace('<h2>5 · Your story</h2>','<h2>6 · Your story</h2>').replace(/\(step 5\)/g,'(step 6)');
    [['cs_tone','3 · Tone'],['cs_setting','4 · Setting'],['cs_diff','5 · Difficulty'],['cs_story','6 · Your story']].forEach(x=>{if(HELP[x[0]])HELP[x[0]].t=x[1]});
    const at=h.indexOf('<div class="pxsetgrid">');
    if(at>=0)h=h.slice(0,at)+pySetupHTML()+h.slice(at);
    const why=DM.setup.charId?pyBlock():'';
    if(why)h=h.replace(/(<span class="hint)( ok)?(" role="status">)[^<]*(<\/span>)/,'$1$3'+esc(why)+'$4').replace('data-act="dmstart">','data-act="dmstart" disabled>');
    return h;
  };
})();
function pyBlock(){
  const P=pySetup();
  if(PY.edit)return 'Finish or cancel editing teammate '+(PY.edit.slot+2)+' first.';
  if(P.size<2)return '';
  for(let i=0;i<P.size-1;i++){const sl=P.slots[i];
    if(sl.busy)return 'Wait until teammate '+(i+2)+' is ready.';
    if(!pySlotM(sl))return 'Choose or create teammate '+(i+2)+' (step 2).';
    const c=pyLibConflict(i);if(c)return 'Teammate '+(i+2)+': '+c+'.';}
  if(PY.busy)return 'Wait for the party story.';
  if(!P.story)return 'Write the party story first (step 2).';
  if(P.story.sig!==pySig())return 'The party changed: write the party story again (step 2).';
  return '';
}

/* ================= popups during setup: library chooser, party story review ================= */
function pyOpenPop(){
  let el=document.querySelector('#ddpop .pypop');
  if(!el){const p=popOpen({title:'Party',body:'',foot:'<span></span>',cls:'pxvpop pxstpop pypop'});el=p.querySelector('.ddsheet')}
  return el;
}
function pyMsgHTML(){return PY.msg?'<p class="pxmsg '+(PY.msgErr?'warn':'ok')+'" role="status">'+esc(PY.msg)+'</p>':''}
function pyRender(keep){
  if(!PY.view)return;
  const sheet=pyOpenPop(),body=sheet.querySelector('#ddbody'),foot=sheet.querySelector('.ddfoot'),top=body.scrollTop;
  let t='Party',b='',f='';
  if(PY.view==='pick'){t='Choose teammate '+(PY.pick+2);[b,f]=pyPickHTML()}
  else if(PY.view==='story'){t='Party story and chemistry';[b,f]=pyStoryHTML()}
  sheet.querySelector('#ddt').textContent=t;body.innerHTML=b;foot.innerHTML=f;foot.hidden=!f;body.scrollTop=keep?top:0;
}
function pyPickHTML(){
  const i=PY.pick,items=libSorted(),cur=pySlotM(pySetup().slots[i]);
  let h='<div class="pxst"><p class="pxsthint">Pick a saved hero. They join as a copy, so your library stays the same. Heroes who cannot join show why.</p><div class="pypicks">';
  items.forEach(it=>{const why=pyLibWhy(it,i),pp=porFromChoices(it.choices),on=cur&&cur.src==='library'&&cur.libId===it.id;
    h+='<button type="button" class="pxcc pypick'+(why?' off':'')+'" data-act="popxpychoose" data-id="'+esc(it.id)+'" aria-pressed="'+!!on+'"'+(why?' aria-disabled="true" disabled':'')+'>'+pxsFr(pp,porLabel(pp))+
      '<span class="pxcb"><b class="pxnm">'+esc(it.name||'Unnamed')+'</b><span class="pxcs">'+esc([it.race,it.class].filter(Boolean).join(' · '))+' · Level '+(it.level||1)+'</span>'+(why?'<span class="pywhy">'+esc(why)+'</span>':'')+'</span></button>'});
  if(!items.length)h+='<p class="pxsthint">Your library is empty. Save a hero from the creator first, or use Random.</p>';
  return [h+'</div></div>','<button type="button" class="btn" data-popclose>Cancel</button>'];
}
function pyStoryHTML(){
  const P=pySetup(),st=P.story,M=pySetupMembers(),cap=pyCapId();
  if(PY.busy)return ['<div class="pxst"><p class="pxthink" role="status">Writing the party story<span class="px-caret" aria-hidden="true"></span></p><p class="pxsthint">The AI is reading every member\'s backstory and personality'+(pyBibleVisible(10)?', and your Story Bible (without its DM only secrets),':'')+' to write how your party met.</p></div>','<button type="button" class="btn" data-act="popxpycancel">Cancel</button>'];
  if(!st)return ['<div class="pxst">'+pyMsgHTML()+'</div>','<button type="button" class="btn" data-popclose>Close</button><button type="button" class="btn primary" data-act="popxpywrite">Write again</button>'];
  const nm=id=>{const m=M.find(x=>x.id===id);return m?m.character.name||'Unnamed':'(no longer in the party)'};
  const n=pyWords(st.text);
  let h='<div class="pxst pyrev">'+pyMsgHTML();
  if(st.notes&&st.notes.length)h+='<div class="pxstchg" role="note"><h3 class="pxh3">What the app checked or changed</h3><ul>'+st.notes.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>';
  h+='<section class="pxbsect"><div class="pxbsh"><h3>How the party met</h3><span class="pxbsn" id="pystwc">'+n+' words</span></div><p class="pxbshelp">About 150 to 250 words. The Dungeon Master reads it every turn in a short form.</p>'+
    '<label class="sr" for="pystext">Party story</label><textarea id="pystext" class="pxsttext pyst" data-py="text" maxlength="2400">'+esc(st.text)+'</textarea></section>';
  h+='<section class="pxbsect"><div class="pxbsh"><h3>The members</h3></div><p class="pxbshelp">One line of personality for each, and how each teammate gets on with the captain.</p>';
  M.forEach(m=>{const isCap=m.id===cap;
    h+='<div class="pxbk"><div class="pymemh">'+(isCap?'<span class="pycrown">'+pxIco('crown')+'</span>':'')+'<b>'+esc(m.character.name||'Unnamed')+'</b><span class="pyms">'+esc(m.character.race+' · '+m.character.class)+(isCap?' · Captain':'')+'</span></div><div class="pxbkg">'+
      '<label class="pxbkf wide" for="pyper-'+m.id+'"><span>Personality in one line</span><textarea id="pyper-'+m.id+'" data-py="per|'+m.id+'" rows="2" maxlength="140">'+esc(st.persona[m.id]||'')+'</textarea></label>'+
      (isCap?'':'<label class="pxbkf wide" for="pyrel-'+m.id+'"><span>Relationship with the captain, '+esc(nm(cap))+'</span><textarea id="pyrel-'+m.id+'" data-py="rel|'+m.id+'" rows="2" maxlength="200">'+esc(st.rel[m.id]||'')+'</textarea></label>')+'</div></div>'});
  h+='</section><section class="pxbsect"><div class="pxbsh"><h3>Chemistry</h3><span class="pxbsn">'+st.chem.length+'</span></div><p class="pxbshelp">A starting bond for every pair. Story flavor only: it changes no numbers in the game.</p>';
  st.chem.forEach((x,i)=>{
    h+='<div class="pxbk pychem"><div class="pymemh"><b>'+esc(nm(x.a))+' &amp; '+esc(nm(x.b))+'</b>'+pyHearts(x.v)+'</div>'+
      '<div class="seg pylvs" role="group" aria-label="Bond level for '+esc(nm(x.a)+' and '+nm(x.b))+'">'+PY_LV.map((l,k)=>'<button type="button" class="segb" data-act="popxpylv" data-i="'+i+'" data-v="'+k+'" aria-pressed="'+(pyLvIdx(x.v)===k)+'">'+l[0]+'</button>').join('')+'</div>'+
      (x.note?'<p class="pywhy">'+esc(x.note)+'</p>':'')+
      '<label class="pxbkf" for="pywhy-'+i+'"><span>Reason</span><textarea id="pywhy-'+i+'" data-py="why|'+i+'" rows="3" maxlength="180">'+esc(x.why||'')+'</textarea></label></div>'});
  h+='</section></div>';
  return [h,'<button type="button" class="btn" data-act="popxpywrite">'+pxIco('spark')+'<span>Write again</span></button><button type="button" class="btn primary" data-popclose>Done</button>'];
}
document.addEventListener('input',e=>{
  const t=e.target;if(!t||!t.dataset||!t.dataset.py||!t.closest('.pypop'))return;
  const st=pySetup().story;if(!st)return;const [k,id]=t.dataset.py.split('|');
  if(k==='text'){st.text=t.value;const w=document.getElementById('pystwc');if(w)w.textContent=pyWords(t.value)+' words'}
  else if(k==='per')st.persona[id]=t.value;
  else if(k==='rel')st.rel[id]=t.value;
  else if(k==='why'){const x=st.chem[+id];if(x)x.why=t.value}
});

/* ================= Edit in creator ================= */
function pyEditStart(i){
  const P=pySetup(),sl=P.slots[i],m=pySlotM(sl);if(!m||PY.edit)return;
  const v=libValidate(m.choices);if(v.error){sl.err='This teammate cannot be opened in the creator: '+v.error+'.';render(false);return}
  PY.edit={slot:i,src:sl.src,snap:libCopy(S),openId:LIB.openId,sheetMsg:LIB.sheetMsg,rnd:{locks:RND.locks,shown:RND.shown,msg:RND.msg}};PY.editMsg='';
  Object.keys(v.clean).forEach(k=>{S[k]=libCopy(v.clean[k])});
  RND.locks={};RND.shown=false;RND.msg='';AI.pending={};AI.msg='';LIB.openId=null;LIB.sheetMsg='';
  NAV.screen='app';S.view='create';S.step=0;render(true);
}
function pyEditRestore(){
  const E=PY.edit;if(!E)return;
  Object.keys(E.snap).forEach(k=>{S[k]=E.snap[k]});
  LIB.openId=E.openId;LIB.sheetMsg=E.sheetMsg||'';RND.locks=E.rnd.locks;RND.shown=E.rnd.shown;RND.msg=E.rnd.msg;AI.pending={};
  PY.edit=null;PY.editMsg='';
}
function pyToSetup(){NAV.screen='app';S.view='play';DM.screen='setup';render(true)}
function pyEditDone(){
  const E=PY.edit;if(!E)return;
  if(!allValid()){const i=STEPS.findIndex((n,i)=>stepVisible(i)&&stepErr(i));PY.editMsg='Finish every step first. '+STEPS[i]+': '+stepErr(i);render(false);return}
  const exp=JSON.parse(buildJSON()),v=libValidate(exp.choices);
  if(v.error){PY.editMsg='This character breaks a rule: '+v.error+'.';render(false);return}
  const sl=pySetup().slots[E.slot],old=sl.ms[E.src]||{};
  sl.ms[E.src]={id:'s'+(E.slot+1),src:E.src,role:old.role||'',libId:'',character:v.exp.character,choices:v.exp.choices,how:'edited'};sl.err='';
  pyEditRestore();pyToSetup();
}
(function(){
  const base=navTopHTML;
  navTopHTML=function(k){
    const h=base.apply(this,arguments);
    if(!PY.edit||(k!=='create'&&k!=='sheet'))return h;
    return h+'<div class="pyedit" role="region" aria-label="Editing a teammate"><span class="pyedt">'+pxIco('party')+'<span>Editing teammate '+(PY.edit.slot+2)+' for your new party.</span></span>'+
      '<span class="pyacts"><button type="button" class="btn sm primary" data-act="popxpyeditdone">Use in party</button><button type="button" class="btn sm" data-act="popxpyeditcancel">Cancel</button></span>'+
      (PY.editMsg?'<p class="pxmsg warn" role="alert">'+esc(PY.editMsg)+'</p>':'')+'</div>';
  };
})();

/* ================= read-only member sheet (the existing sheet section popups) ================= */
function pySheet(ch,choices,st){
  const v=choices?libValidate(choices):{error:'missing'};
  if(v.error){
    const F=ch.abilityScores||{};
    popOpen({title:ch.name||'Hero',cls:'pxvpop',body:'<div class="ddtext"><p>'+esc([ch.race,ch.class,'Level '+(ch.level||1)].join(' · '))+'</p><p>HP '+(st?st.hp+'/'+st.hpMax:ch.hitPointMax)+' · AC '+ch.armorClass+' · Speed '+ch.speed+' ft</p><p>'+ABIL.map(a=>ABN[a]+' '+(F[a]?F[a].score:'-')).join(', ')+'</p></div>'});
    return;
  }
  let L=[];libWithTemp(v.clean,()=>{L=sheetSecs()});
  const hp=ch.hitPointMax;
  L.forEach(s=>{
    s.html=s.html.replace(/<div class="chips"><button type="button" class="btn" data-act="step"[^]*?<\/button><\/div>/,'');
    if(st&&s.t==='Combat'){
      s.html=s.html.replace(pxHpBar(hp,hp)+'<span>'+hp+'/'+hp+'</span>',pxHpBar(st.hp,st.hpMax)+'<span>'+st.hp+'/'+st.hpMax+'</span>')
        .replace('<div><i>Current</i><b>'+hp+'</b>','<div><i>Current</i><b>'+st.hp+'</b>')
        .replace('<div><i>Temporary</i><b>&nbsp;</b>','<div><i>Temporary</i><b>'+(st.temp||'&nbsp;')+'</b>')
        .replace('<div><i>Hit dice</i><b>'+ch.hitDice+'</b>','<div><i>Hit dice</i><b>'+(st.hd.max-st.hd.used)+'/'+st.hd.max+' '+esc(st.hd.die)+'</b>')
        .replace('<p class="small">None</p>','<p class="small">'+esc((st.cond||[]).map(cap).join(', ')||'None')+'</p>');
    }
  });
  SEC.list=L;SEC.who=ch.name||'Hero';
  popOpen({title:' ',body:'',cls:'pxsecpop pysheetpop',foot:'<span></span>'});secShow(0);
  const x=document.getElementById('ddx');if(x)try{x.focus({preventScroll:true})}catch(e){}
}
(function(){
  const bs=secShow;secShow=function(){const r=bs.apply(this,arguments);try{if(SEC.who&&POP.el&&POP.el.querySelector('.pysheetpop')){const t=document.getElementById('ddt');if(t)t.textContent=SEC.who+' · '+SEC.list[SEC.i].t}}catch(e){}return r};
  const bo=secOpen;secOpen=function(){SEC.who='';return bo.apply(this,arguments)};
})();
function pyViewSetup(id){
  const M=pySetupMembers(),m=M.find(x=>x.id===id);if(m)pySheet(m.character,m.choices,null);
}

/* ================= starting the campaign with the party ================= */
function pyBuildPending(){
  const P=pySetup(),M=pySetupMembers(),cap=pyCapId(),st=P.size>1?P.story:null;
  return {members:M.slice(0,P.size).map(m=>({sid:m.id,src:m.src,role:m.role||'',libId:m.libId||'',character:libCopy(m.character),choices:libCopy(m.choices)})),cap,
    story:st?String(st.text||'').trim():'',persona:st?libCopy(st.persona):{},rel:st?libCopy(st.rel):{},chem:st?libCopy(st.chem):[]};
}
function pyAttach(c,pp){
  const ids={};pp.members.forEach((m,i)=>ids[m.sid]='m'+(i+1));
  const capM=pp.members.find(m=>m.sid===pp.cap)||pp.members[0];
  if(capM&&capM.sid!=='hero'){ /* a teammate was made captain: the campaign is played with that hero */
    c.character=libCopy(capM.character);c.state=dmNewState(c.character);
    c.charId=capM.libId||'';c.charName=c.character.name;c.charLabel=c.character.race+' '+c.character.class+' '+c.character.level;
    c.title=(c.character.name||'Unnamed')+' · '+DM_SETTINGS[c.settings.setting][0];
  }
  const members=pp.members.map(m=>{const id=ids[m.sid],isCap=m===capM;
    const o={id,cap:isCap,src:m.src,role:m.role,libId:m.libId,choices:m.choices,control:isCap?'manual':'auto_rules'};
    if(!isCap){o.character=m.character;o.state=pyMemState(m.character)}
    return o});
  const map=o=>{const r={};Object.keys(o||{}).forEach(k=>{if(ids[k])r[ids[k]]=o[k]});return r};
  c.party={v:1,members,captain:ids[capM.sid],story:pp.story,persona:map(pp.persona),rel:map(pp.rel),
    chem:(pp.chem||[]).filter(x=>ids[x.a]&&ids[x.b]).map(x=>({a:ids[x.a],b:ids[x.b],v:x.v,why:x.why||''})),dm:''};
  c.schemaVersion=2;c.party.ctrlV=2;
  c.party.dm=pyDmSummary(c);
}
(function(){
  const base=dmStart;
  dmStart=function(){
    const why=DM.setup.charId?pyBlock():'';
    if(why){DM.msg=why;DM.msgErr=true;render(false);return}
    DM.pendingParty=pyHero()?pyBuildPending():null;
    const before=DM.cur;
    try{base.apply(this,arguments)}finally{
      if(DM.cur&&DM.cur!==before&&DM.cur.party){DM.setup.party=null;PY.view=null}
      DM.pendingParty=null;
    }
  };
  const bs=dmSave;
  dmSave=function(){const c=DM.cur;if(DM.pendingParty&&c&&!c.party&&!c.log.length){try{pyAttach(c,DM.pendingParty)}catch(e){console.error(e)}DM.pendingParty=null}return bs.apply(this,arguments)};
})();

/* ================= what the Dungeon Master receives ================= */
/* the long part: built once when the campaign starts and saved with it (at most about 100 words per member) */
function pyDmSummary(c){
  const P=c.party,M=pyMembers(c),cap=M.find(m=>m.cap),L=[];
  M.forEach(m=>{const ch=m.character||{};
    let t=(ch.name||'Unnamed')+': level '+(ch.level||1)+' '+ch.race+' '+ch.class+', '+ch.background+(ch.alignment?', '+ch.alignment:'')+'. Personality: '+(P.persona[m.id]||pyCut(String((ch.personality||{}).traits||''),120)||'not written')+'.';
    if(m.cap)t+=' CAPTAIN: the player\'s character.';
    else{const x=pyPair(P,m.id,cap.id);t+=' With the captain: '+(P.rel[m.id]||'travels with the captain')+(x?' Bond with the captain: '+pyLvName(x.v)+'.':'')}
    L.push('- '+pyWordCut(t,100));
  });
  const others=(P.chem||[]).filter(x=>x.a!==cap.id&&x.b!==cap.id).map(x=>{const a=M.find(m=>m.id===x.a),b=M.find(m=>m.id===x.b);return a&&b?a.character.name+' & '+b.character.name+': '+pyLvName(x.v):''}).filter(Boolean);
  return 'Members:\n'+L.join('\n')+(others.length?'\nChemistry between teammates: '+others.join('; ')+'.':'')+(P.story?'\nHow they met (party backstory): '+pyWordCut(P.story,250):'');
}
/* the small part, sent every turn: what changes */
function pyNowText(c){
  return pyMembers(c).filter(m=>!m.cap).map(m=>{const st=m.state||{},R=st.efx?Object.keys(st.efx):[];
    return m.character.name+' HP '+st.hp+'/'+st.hpMax+(st.slots?', spell slots '+(st.slots.max-st.slots.used)+'/'+st.slots.max:'')+', conditions '+((st.cond||[]).join(', ')||'none')+', effects '+(R.join(', ')||'none')}).join('; ');
}
function pyPromptBlock(c,input){
  const P=c.party,M=pyMembers(c),cap=M.find(m=>m.cap);
  if(!P.dm)P.dm=pyDmSummary(c);
  const names=M.filter(m=>!m.cap).map(m=>m.character.name).join(', ');
  return 'THE PARTY (tracked by the app): '+M.length+' heroes travel together. The CAPTAIN is '+cap.character.name+', the player character above. Teammates: '+names+'.\n'+
    '- The player controls only the captain. Only the captain speaks and acts for the player; "you" is always the captain.\n'+
    '- Outside fights, teammates are present and supportive in the narration: show them following, reacting, keeping watch, helping in small ways that need no roll. They NEVER speak: no dialogue lines, no quoted words from them. Outside fights they take no mechanical actions: no rolls, attacks, spells, skill checks, items, damage, healing or conditions for them. Never invent a result for a teammate. "changes" only ever apply to the captain.\n'+
    '- FIGHTS: every hero fights. When you start a combat, the app runs every hero\'s turn and rolls everything. With a party you may use up to 8 enemies; choose a fair fight for the number of heroes and the difficulty setting.\n'+
    '- Keep each teammate consistent with their personality and their chemistry. Chemistry is story flavor only and changes no numbers.\n'+
    'PARTY SUMMARY (saved when the campaign began):\n'+P.dm+'\n'+
    'TEAMMATES NOW: '+pyNowText(c)+'.';
}
const PY_OPEN='PARTY OPENING: the opening hook may show the whole party together, consistent with how they met. The teammates stay silent and the captain is the one the scene speaks to.';
(function(){
  const base=dmPrompt;
  dmPrompt=function(c,input){
    let t=base.apply(this,arguments);
    try{
      if(!c||pyCount(c)<2)return t;
      const fIdx=t.lastIndexOf('\n'+DM_FORMAT);if(fIdx<0)return t;
      const tIdx=t.lastIndexOf('\n\nTHIS TURN:',fIdx);
      const blk='\n'+pyPromptBlock(c,input),open=input&&input.type==='start'?'\n'+PY_OPEN+'\n':'';
      if(tIdx>=0)t=t.slice(0,tIdx)+'\n'+blk+t.slice(tIdx,fIdx)+open+t.slice(fIdx);
      else t=t.slice(0,fIdx)+blk+open+t.slice(fIdx);
    }catch(e){}
    return t;
  };
  const bc=dmCombatPrompt;
  dmCombatPrompt=function(c,input){
    let t=bc.apply(this,arguments);
    try{
      if(!c||pyCount(c)<2)return t;
      const names=pyMembers(c).filter(m=>!m.cap).map(m=>m.character.name).join(', ');
      const i=t.indexOf('\n\nCOMBAT STATE');
      const line='\nTeammates '+names+' are with the captain but stay out of this fight in this version: never narrate them attacking, casting, being attacked or hurt, never speak for them, and never invent rolls or results for them.';
      if(i>=0)t=t.slice(0,i)+line+t.slice(i);
    }catch(e){}
    return t;
  };
})();

/* ================= during play: the Party panel ================= */
(function(){
  const base=pxTabs;
  pxTabs=function(c,sheet){const t=base.apply(this,arguments).slice();
    if(c&&pyCount(c)>1&&!t.some(x=>x[0]==='party')){const i=t.findIndex(x=>x[0]==='status');t.splice(i>=0?i+1:0,0,['party','Party','party','Party'])}
    return t};
  const bp=pxPanelBody;
  pxPanelBody=function(c,tab){if(tab==='party')return '<div class="dbody" id="dbody">'+pyTabHTML(c)+'</div>';return bp.apply(this,arguments)};
})();
function pyTabHTML(c){
  const P=c.party,M=pyMembers(c),cap=M.find(m=>m.cap);
  let h='<div class="pyptab"><div class="pycards">';
  M.forEach(m=>{const x=m.cap?null:pyPair(P,m.id,cap.id);
    h+=pyCardHTML({act:'popxpysheet',id:m.id,ch:m.character,choices:m.choices,st:m.state,cap:m.cap,
      sub:m.cap?'Captain · the hero you play':(x?'<span class="pybond">Bond: '+esc(pyLvName(x.v))+' '+pyHearts(x.v,'Bond with the captain')+'</span>':'')})});
  h+='</div><div class="pyacts"><button type="button" class="btn" data-act="popxpystory" aria-haspopup="dialog">'+pxIco('scroll')+'<span>Party story and chemistry</span></button></div>'+
    '<p class="small muted pynote">Teammates travel with you and fight beside you. They do not speak yet.</p></div>';
  return h;
}
function pyPlayStory(c){
  const P=c.party,M=pyMembers(c),cap=M.find(m=>m.cap),nm=id=>{const m=M.find(x=>x.id===id);return m?m.character.name:'?'};
  let b='<div class="ddtext pyread"><h3 class="pxh3">How the party met</h3>'+(P.story?dmParas(P.story):'<p class="muted">No party story was written.</p>');
  b+='<h3 class="pxh3">The members</h3><ul class="pylist">'+M.map(m=>'<li><b>'+esc(m.character.name)+'</b>'+(m.cap?' (captain)':'')+(P.persona[m.id]?': '+esc(P.persona[m.id]):'')+(!m.cap&&P.rel[m.id]?'<br><span class="muted">With '+esc(cap.character.name)+':</span> '+esc(P.rel[m.id]):'')+'</li>').join('')+'</ul>';
  b+='<h3 class="pxh3">Chemistry</h3><p class="small muted">Story flavor only: it changes no numbers.</p><ul class="pylist">'+(P.chem||[]).map(x=>'<li><b>'+esc(nm(x.a))+' &amp; '+esc(nm(x.b))+'</b> · '+esc(pyLvName(x.v))+' '+pyHearts(x.v)+(x.why?'<br>'+esc(x.why):'')+'</li>').join('')+'</ul></div>';
  popOpen({title:'Party story and chemistry',body:b,cls:'pxvpop pypop pyplaypop'});
  const x=document.getElementById('ddx');if(x)try{x.focus({preventScroll:true})}catch(e){}
}

/* ================= campaign list, campaign popup and Continue: the captain plus mini portraits ================= */
function pyMiniHTML(doc){
  const P=doc&&doc.party;if(!P||!Array.isArray(P.members)||P.members.length<2)return '';
  const T=P.members.filter(m=>!(m.cap||m.id===P.captain)&&m.character);
  return '<span class="pymini" role="img" aria-label="'+esc('Party of '+P.members.length+': with '+T.map(m=>m.character.name).join(', '))+'">'+T.slice(0,3).map(m=>'<span class="pyhd">'+portraitSVG(pyPor(m.character,m.choices),'head','')+'</span>').join('')+'<span class="pyplus">+'+T.length+'</span></span>';
}
(function(){
  const bc=pxsCampCard;
  pxsCampCard=function(it){const h=bc.apply(this,arguments),m=pyMiniHTML(it);if(!m)return h;const at=h.indexOf('<span class="pxcw">');return at<0?h:h.slice(0,at)+m+h.slice(at)};
  const bp=pxsCampPop;
  pxsCampPop=function(){const o=bp.apply(this,arguments);try{const it=DM.list.find(x=>x.id===DM.pop),P=it&&it.party;
    if(P&&P.members&&P.members.length>1){const T=P.members.filter(m=>!(m.cap||m.id===P.captain)&&m.character).map(m=>m.character.name);
      o.body=o.body.replace('</div></div>','</div></div><p class="small">Party of <b>'+P.members.length+'</b>: captain with '+esc(T.join(', '))+'.</p>')}}catch(e){}return o};
  const bh=pxHomeHTML;
  pxHomeHTML=function(){const h=bh.apply(this,arguments),c=navLatest(),m=c?pyMiniHTML(c):'';if(!m)return h;const at=h.indexOf('<span class="pxwhere">');return at<0?h:h.slice(0,at)+m+h.slice(at)};
})();

/* ================= actions ================= */
(function(){
  const base=pxsAct;
  pxsAct=function(a,ds){
    if(a.indexOf('popxpy')!==0)return base.apply(this,arguments);
    const P=pySetup();
    switch(a){
      case 'popxpysize':{const n=Math.max(1,Math.min(PY_MAX,+ds.v||1));P.size=n;if(!pySetupMembers().some(m=>m.id===P.cap))P.cap='hero';DM.msg='';render(false);return}
      case 'popxpysrc':{const sl=P.slots[+ds.i];if(!sl||sl.busy||!PY_SRC.some(x=>x[0]===ds.v))return;sl.src=ds.v;sl.err='';if(!pySetupMembers().some(m=>m.id===P.cap))P.cap='hero';render(false);return}
      case 'popxpymake':pyMake(+ds.i);return;
      case 'popxpymakeall':pyMakeAll();return;
      case 'popxpypick':PY.pick=+ds.i;PY.view='pick';PY.msg='';pyRender();return;
      case 'popxpychoose':{const i=PY.pick,it=LIB.items.find(x=>x.id===ds.id),sl=P.slots[i];if(!it||!sl||pyLibWhy(it,i))return;
        sl.ms.library={id:'s'+(i+1),src:'library',role:'',libId:it.id,character:libCopy(it.character),choices:libCopy(it.choices),how:'library'};sl.err='';
        PY.view=null;popClose();render(false);return}
      case 'popxpycap':{if(pySetupMembers().some(m=>m.id===ds.id))P.cap=ds.id;render(false);return}
      case 'popxpyview':pyViewSetup(ds.id);return;
      case 'popxpyedit':pyEditStart(+ds.i);return;
      case 'popxpyeditgo':if(PY.edit){NAV.screen='app';S.view='create';render(true)}return;
      case 'popxpyeditdone':pyEditDone();return;
      case 'popxpyeditcancel':if(PY.edit){pyEditRestore();pyToSetup()}return;
      case 'popxpywrite':PY.view='story';pyWriteStory();return;
      case 'popxpyrev':PY.view='story';PY.msg='';pyRender();return;
      case 'popxpycancel':PY.reqId++;PY.busy=false;PY.view=null;popClose();render(false);return;
      case 'popxpylv':{const st=P.story,x=st&&st.chem[+ds.i],k=+ds.v;if(!x||!(k>=0&&k<5))return;x.v=PY_MID[k];x.note='';pyRender(true);return}
      case 'popxpysheet':{const c=DM.cur,m=c&&pyMembers(c).find(x=>x.id===ds.id);if(m)pySheet(m.character,m.choices,m.state);return}
      case 'popxpystory':if(DM.cur&&DM.cur.party)pyPlayStory(DM.cur);return;
    }
  };
})();
/* closing a setup popup (Close, the backdrop or Escape) ends that view and refreshes the setup card */
(function(){const base=popClose;popClose=function(){const ours=!!document.querySelector('#ddpop .pypop:not(.pyplaypop)');if(ours){PY.view=null}const r=base.apply(this,arguments);if(ours)setTimeout(()=>{if(!document.querySelector('#ddpop .pypop'))render(false)},0);return r}})();
