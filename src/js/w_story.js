/* ===================== CUSTOM STORY (V35) =====================
   The player can give the Dungeon Master their own story. The AI condenses it into a compact Story Bible that the
   player reviews and edits. Every turn the app sends the Bible (or the parts that matter for the scene) and a small
   progress tracker; the AI may only update the tracker in a fixed format that the app checks.
   Nothing here changes rules, dice or combat. */

const ST_MAXW=8000,ST_BIBLEW=1500,ST_ITEMS=14;
/* key, title, id prefix, item kind, help line */
const ST_SECS=[
  ['premise','Premise','P','text','The core idea of the story in a few sentences.'],
  ['world','World and setting','W','text','Where and when the story happens: the land, the mood, the important rules of this world.'],
  ['factions','Factions','F','named','Groups with their own goals: guilds, cults, noble houses, gangs.'],
  ['npcs','Key NPCs','N','npc','Important people: what they do, what they want, what they hide, how they feel about the hero.'],
  ['locations','Important locations','L','named','Places the story visits or talks about.'],
  ['beats','Plot beats and hooks','B','text','Events that could happen, roughly in order. The DM uses them as goals, never as a script.'],
  ['endings','Possible endings','E','text','How the story might end. Usually DM only.'],
  ['tone','Tone and themes','T','text','How the story should feel and what it is about.'],
  ['avoid','Things to avoid','A','text','Content the Dungeon Master must never include.'],
  ['notes','Notes added during play','X','text','Your own notes: new NPCs, new plot points, ideas.']
];
const ST_SEC=Object.fromEntries(ST_SECS.map(s=>[s[0],s]));
const STY={view:null,ctx:'setup',busy:false,msg:'',msgErr:false,ask:null,bib:null,prevText:null,reqId:0};

function stWords(s){s=String(s||'').trim();return s?s.split(/\s+/).length:0}
function stFmt(n){return Number(n||0).toLocaleString('en-US')}
function stSetup(){const s=DM.setup;if(!s.story)s.story={use:'surprise',text:'',mode:'follow',hide:true,bible:null,changes:[],missing:[],prepFor:''};return s.story}
function stEmptyBible(){const b={v:1,seq:0};ST_SECS.forEach(s=>b[s[0]]=[]);return b}
function stId(b,sec){b.seq=(b.seq||0)+1;return ST_SEC[sec][2]+b.seq}
function stCut(v,n){v=String(v==null?'':v).replace(/\s+/g,' ').trim();return v.length>n?dmWordCut(v,n):v}
function stItemWords(sec,it){const k=ST_SEC[sec][3];return k==='npc'?stWords([it.name,it.role,it.want,it.secret,it.attitude].join(' ')):k==='named'?stWords(it.name+' '+it.t):stWords(it.t)}
function stBibleWords(b){if(!b)return 0;let n=0;ST_SECS.forEach(s=>(b[s[0]]||[]).forEach(it=>n+=stItemWords(s[0],it)));return n}
function stItemName(sec,it){const k=ST_SEC[sec][3];return k==='text'?'':String(it.name||'')}

/* turns whatever the AI sent into a clean Bible; anything cut is reported, never dropped silently */
function stNorm(o){
  const b=stEmptyBible(),notes=[];
  ST_SECS.forEach(([key,title,pre,kind])=>{
    let arr=o&&o[key];if(typeof arr==='string')arr=[arr];if(!Array.isArray(arr))arr=[];
    arr=arr.filter(x=>x!=null&&x!=='');
    if(arr.length>ST_ITEMS){notes.push(title+': the app kept the first '+ST_ITEMS+' of '+arr.length+' entries. Left out: '+arr.slice(ST_ITEMS).map(x=>typeof x==='string'?stCut(x,40):stCut(x.name||x.text||'',40)).join('; '));arr=arr.slice(0,ST_ITEMS)}
    arr.forEach(x=>{
      const dm=!!(x&&typeof x==='object'&&(x.dm_only===true||x.dm===true));
      let it;
      if(kind==='npc'){if(typeof x!=='object')x={name:String(x)};it={name:stCut(x.name,60),role:stCut(x.role,160),want:stCut(x.want,200),secret:stCut(x.secret,240),attitude:stCut(x.attitude,60),dm};if(!it.name)return}
      else if(kind==='named'){if(typeof x!=='object')x={name:'',text:String(x)};it={name:stCut(x.name,60),t:stCut(x.text||x.t||x.description,500),dm};if(!it.name&&!it.t)return}
      else{it={t:stCut(typeof x==='object'?(x.text||x.t||''):x,600),dm};if(!it.t)return}
      if(key==='endings'&&!(x&&typeof x==='object'&&x.dm_only===false))it.dm=true;
      it.id=stId(b,key);b[key].push(it);
    });
  });
  return {b,notes};
}
/* names in the original story that the Bible does not mention (a simple check by the app, not by the AI) */
const ST_COMMON=new Set('The A An And But Or If When Then Than So As At In On Of To For From By With Without Into Onto Over Under After Before During While Though Although He She It They We You I Me Him Her Them Us His Hers Its Their Our Your My This That These Those There Here What Who Whom Whose Which Where Why How Yes No Not Now Once Later Soon Every Each Some Any All Both Many Most One Two Three First Second Third Last Day Night Morning Evening Chapter Part Act Scene Mr Mrs Ms Dr Sir Lady Lord King Queen Prince Princess Captain God Gods Still Even Only Just Also Then Meanwhile Suddenly Finally'.split(' '));
function stMissingNames(text,b){
  const counts={};const re=/\b([A-Z][a-z’'-]{2,}(?:\s+(?:of\s+the\s+|of\s+|the\s+)?[A-Z][a-z’'-]{2,}){0,3})\b/g;let m;
  while((m=re.exec(String(text||''))))counts[m[1]]=(counts[m[1]]||0)+1;
  const hay=JSON.stringify(b).toLowerCase();
  return Object.keys(counts).filter(n=>{const first=n.split(/\s+/)[0];if(ST_COMMON.has(n)||(ST_COMMON.has(first)&&!/\s/.test(n)))return false;if(counts[n]<2&&!/\s/.test(n))return false;
    const parts=n.split(/\s+/).filter(w=>!/^(of|the)$/i.test(w));return !parts.some(w=>hay.indexOf(w.toLowerCase())>=0)}).slice(0,12);
}

/* ---------- AI calls (all go through the app's existing AI connection) ---------- */
function stAiOk(){return !!(DM.fn&&DM.ai==='on')}
async function stAi(prompt){return await DM.fn.json(prompt,{cache:false})}
function stBiblePrompt(text){
  return 'You help a player turn their own story into a compact STORY BIBLE for an AI Dungeon Master running a D&D 5E game (SRD 5.1 rules). The Dungeon Master will receive this Bible every turn, so it must be short and clear.\n\n'+
  'Rules:\n- At most '+ST_BIBLEW+' words in total. Be compact: short sentences, no repetition.\n- Keep every name exactly as the player wrote it. Do not rename anything.\n- Do not invent new facts. If you had to add, merge, shorten in a way that loses facts, leave something out, or change anything, write one line for it in "changes".\n'+
  '- Mark "dm_only": true on anything the player\'s hero should not know yet: twists, hidden identities, the true villain, betrayals, hidden places. Possible endings are DM only unless the story says otherwise.\n- An NPC "secret" is what they hide (empty if none). "attitude" is how they feel about the hero at the start (for example wary, friendly, hostile).\n- "avoid" lists only content the player says they do not want.\n\n'+
  'Reply with ONLY this JSON object:\n{"premise":["1-3 sentences"],"world":["short entries"],"factions":[{"name":"","text":"","dm_only":false}],"npcs":[{"name":"","role":"","want":"","secret":"","attitude":"","dm_only":false}],"locations":[{"name":"","text":"","dm_only":false}],"beats":[{"text":"","dm_only":false}],"endings":[{"text":"","dm_only":true}],"tone":["short entries"],"avoid":["short entries"],"changes":["one line per thing you left out, merged, shortened, renamed or invented"]}\n\n'+
  'THE PLAYER\'S STORY:\n<<<\n'+text+'\n>>>';
}
const ST_TOPICS=[
  ['premise','What is the big idea of your story? One or two sentences is enough.'],
  ['setting','Where and when does it happen?'],
  ['threat','Who or what is the villain or the threat?'],
  ['characters','Who are the key characters the hero will meet?'],
  ['tone','What tone do you want: heroic, grim, funny, mysterious, something else?'],
  ['avoid','Is there anything you want kept out of the story?']
];

/* ---------- the popup: editor, questions, review ---------- */
function stOpenPop(){
  let el=document.querySelector('#ddpop .pxstpop');
  if(!el){const p=popOpen({title:'Your story',body:'',foot:'<span></span>',cls:'pxvpop pxstpop'});el=p.querySelector('.ddsheet')}
  return el;
}
function stD(){return STY.ctx==='play'?STY.playD:stSetup()}
function stRender(keepScroll){
  if(!STY.view)return;
  const sheet=stOpenPop(),body=sheet.querySelector('#ddbody'),foot=sheet.querySelector('.ddfoot'),top=body.scrollTop;
  let t='Your story',b='',f='';
  if(STY.view==='edit'){t='Your story';[b,f]=stEditHTML()}
  else if(STY.view==='ask'){t='Help me write a story';[b,f]=stAskHTML()}
  else if(STY.view==='review'){t='Story Bible';[b,f]=stReviewHTML()}
  else if(STY.view==='note'){t='Add a story note';[b,f]=stNoteHTML()}
  sheet.querySelector('#ddt').textContent=t;body.innerHTML=b;foot.innerHTML=f;foot.hidden=!f;
  body.scrollTop=keepScroll?top:0;
}
function stMsgHTML(){return STY.msg?'<p class="pxmsg '+(STY.msgErr?'warn':'ok')+'" role="status" id="pxstmsg">'+esc(STY.msg)+'</p>':'<p class="pxmsg" role="status" id="pxstmsg" hidden></p>'}
function stWcText(n){return stFmt(n)+' / '+stFmt(ST_MAXW)+' words'+(n>ST_MAXW?': too long, trim about '+stFmt(n-ST_MAXW)+' words':'')}
function stEditHTML(){
  const d=stD(),n=stWords(d.text),ai=stAiOk();
  const b='<div class="pxst">'+
    '<p class="pxsthint">Paste or write your story: the world, the people, the secrets, how it might end. Up to '+stFmt(ST_MAXW)+' words. The AI turns it into a short Story Bible that you can check and edit before you play.</p>'+
    '<label class="sr" for="pxstext">Your story</label><textarea id="pxstext" class="pxsttext" spellcheck="true" placeholder="Once, in the drowned city of …">'+esc(d.text||'')+'</textarea>'+
    '<div class="pxstmeta"><span id="pxstwc" class="pxstwc'+(n>ST_MAXW?' over':'')+'" role="status" aria-live="polite">'+stWcText(n)+'</span>'+(STY.prevText!=null?'<button type="button" class="btn sm" data-act="popxstundo">Undo the draft</button>':'')+'</div>'+
    stMsgHTML()+
    '<div class="pxstbtns"><button type="button" class="btn" data-act="popxstfile">'+pxIco('book')+'<span>Import text file</span></button>'+
    '<button type="button" class="btn" data-act="popxstask"'+(ai&&!STY.busy?'':' disabled')+'>'+pxIco('spark')+'<span>Help me write one</span></button></div>'+
    (ai?'':'<p class="pxsthint">The AI is not available here, so it cannot help you write or prepare a story.</p>')+'</div>';
  const can=n>0&&n<=ST_MAXW&&ai&&!STY.busy;
  const f='<button type="button" class="btn primary" data-act="popxstprep" id="pxstprep"'+(can?'':' disabled')+'>Prepare story</button>';
  return [b,f];
}
function stAskHTML(){
  const A=STY.ask,i=A.i,last=i===ST_TOPICS.length-1;
  if(A.writing)return ['<div class="pxst"><p class="pxthink" role="status">Writing your story from your answers<span class="px-caret" aria-hidden="true"></span></p></div>',''];
  const b='<div class="pxst"><p class="pxstqn">Question '+(i+1)+' of '+ST_TOPICS.length+'</p>'+
    '<p class="pxstq" id="pxstq">'+(A.loading?'<span class="pxthink">Thinking of the next question<span class="px-caret" aria-hidden="true"></span></span>':esc(A.q))+'</p>'+
    '<label class="sr" for="pxstans">Your answer</label><textarea id="pxstans" class="pxsttext short" placeholder="Your answer (or skip)">'+esc(A.ans[i]||'')+'</textarea>'+stMsgHTML()+'</div>';
  const f='<button type="button" class="btn" data-act="popxstaskback">'+(i?'Back':'Back to my text')+'</button><button type="button" class="btn" data-act="popxstaskskip"'+(A.loading?' disabled':'')+'>Skip</button><button type="button" class="btn primary" data-act="popxstasknext"'+(A.loading?' disabled':'')+'>'+(last?'Write my story':'Next')+'</button>';
  return [b,f];
}
function stNoteHTML(){
  return ['<div class="pxst"><p class="pxsthint">Add a new NPC, a plot point, a place or an idea. The Dungeon Master reads it from the next turn on.</p><label class="sr" for="pxstnote">Note</label><textarea id="pxstnote" class="pxsttext short" maxlength="600" placeholder="For example: Old Brannoc the ferryman owes the hero a favour.">'+esc(STY.note||'')+'</textarea>'+
    '<button type="button" class="pxdmo" data-act="popxstnotedm" aria-pressed="'+!!STY.noteDm+'"><span class="pxdmb" aria-hidden="true"></span><span>DM only (a secret)</span></button>'+stMsgHTML()+'</div>',
    '<button type="button" class="btn" data-popclose>Cancel</button><button type="button" class="btn primary" data-act="popxstnotesave">Add note</button>'];
}
function stField(sec,i,f,label,val,area,max){
  const id='pxbk-'+sec+'-'+i+'-'+f;
  return '<label class="pxbkf'+(area?' wide':'')+'" for="'+id+'"><span>'+label+'</span>'+(area?'<textarea id="'+id+'" data-bk="'+sec+'|'+i+'|'+f+'" rows="2" maxlength="'+max+'">'+esc(val||'')+'</textarea>':'<input id="'+id+'" type="text" data-bk="'+sec+'|'+i+'|'+f+'" maxlength="'+max+'" value="'+esc(val||'')+'">')+'</label>';
}
function stItemHTML(sec,it,i){
  const kind=ST_SEC[sec][3];let h='<div class="pxbk'+(it.dm?' dm':'')+'">';
  if(kind==='npc')h+='<div class="pxbkg">'+stField(sec,i,'name','Name',it.name,false,60)+stField(sec,i,'role','Role',it.role,false,160)+stField(sec,i,'attitude','Attitude to the hero',it.attitude,false,60)+stField(sec,i,'want','Wants',it.want,true,200)+stField(sec,i,'secret','Secret (always hidden from you in play)',it.secret,true,240)+'</div>';
  else if(kind==='named')h+='<div class="pxbkg">'+stField(sec,i,'name','Name',it.name,false,60)+stField(sec,i,'t','Description',it.t,true,500)+'</div>';
  else h+='<div class="pxbkg">'+stField(sec,i,'t',ST_SEC[sec][1],it.t,true,600)+'</div>';
  h+='<div class="pxbka"><button type="button" class="pxdmo" data-act="popxstdm" data-s="'+sec+'" data-i="'+i+'" aria-pressed="'+!!it.dm+'"><span class="pxdmb" aria-hidden="true"></span><span>DM only</span></button>'+
    '<button type="button" class="btn sm" data-act="popxstdel" data-s="'+sec+'" data-i="'+i+'" aria-label="Remove this entry">Remove</button></div></div>';
  return h;
}
function stReviewHTML(){
  if(STY.busy)return ['<div class="pxst"><p class="pxthink" role="status">Preparing your Story Bible<span class="px-caret" aria-hidden="true"></span></p><p class="pxsthint">The AI is reading your story and making a short version for the Dungeon Master. This can take a little while for a long story.</p>'+stMsgHTML()+'</div>','<button type="button" class="btn" data-act="popxstcancel">Cancel</button>'];
  const B=STY.bib;
  if(!B)return ['<div class="pxst">'+stMsgHTML()+'</div>','<button type="button" class="btn" data-act="popxstedit">Back to my text</button><button type="button" class="btn primary" data-act="popxstprep">Try again</button>'];
  const n=stBibleWords(B),play=STY.ctx==='play',d=stD();
  let h='<div class="pxst pxrev">';
  h+='<div class="pxbwrow"><span id="pxstbw" class="pxstwc'+(n>ST_BIBLEW?' over':'')+'" role="status" aria-live="polite">'+stBwText(n)+'</span></div>';
  h+='<p class="pxsthint">Check every section. Edit anything, add or remove entries, and mark secrets as <b>DM only</b>: the Dungeon Master knows them, but never tells you until you uncover them in the story.</p>';
  const ch=(!play&&d.changes||[]),miss=(!play&&d.missing||[]);
  if(ch.length||miss.length){
    h+='<div class="pxstchg" role="note"><h3 class="pxh3">What the AI changed or left out</h3>'+(ch.length?'<ul>'+ch.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+
      (miss.length?'<p>Names in your story that are not in the Bible: <b>'+esc(miss.join(', '))+'</b>. Add them below if they matter.</p>':'')+'</div>';
  }
  ST_SECS.forEach(([key,title,,kind,help])=>{
    if(key==='notes'&&!play&&!(B.notes||[]).length)return;
    const items=B[key]||[];
    h+='<section class="pxbsect" aria-label="'+esc(title)+'"><div class="pxbsh"><h3>'+esc(title)+'</h3><span class="pxbsn">'+items.length+'</span></div><p class="pxbshelp">'+esc(help)+'</p>'+
      items.map((it,i)=>stItemHTML(key,it,i)).join('')+
      '<button type="button" class="btn sm pxbadd" data-act="popxstadd" data-s="'+key+'"'+(items.length>=ST_ITEMS?' disabled':'')+'>'+pxIco('rs_plus')+'<span>Add '+({npcs:'an NPC',factions:'a faction',locations:'a location',beats:'a plot beat',endings:'an ending',notes:'a note'}[key]||'an entry')+'</span></button></section>';
  });
  h+=stMsgHTML()+'</div>';
  const over=n>ST_BIBLEW;
  const f=play?'<button type="button" class="btn" data-popclose>Cancel</button><button type="button" class="btn primary" data-act="popxstsave" id="pxstuse"'+(over?' disabled':'')+'>Save changes</button>'
    :'<button type="button" class="btn" data-act="popxstedit">Back to my text</button><button type="button" class="btn primary" data-act="popxstok" id="pxstuse"'+(over?' disabled':'')+'>Use this Story Bible</button>';
  return [h,f];
}
function stBwText(n){return 'Story Bible: '+stFmt(n)+' / '+stFmt(ST_BIBLEW)+' words'+(n>ST_BIBLEW?': too long, trim about '+stFmt(n-ST_BIBLEW)+' words so each turn stays small':'')}

/* live typing: keep the text in the campaign data as you type (nothing is lost if the popup closes) */
document.addEventListener('input',e=>{
  const t=e.target;if(!t||!t.closest||!t.closest('.pxstpop'))return;
  if(t.id==='pxstext'){const d=stD();d.text=t.value;const n=stWords(t.value),w=document.getElementById('pxstwc');if(w){w.textContent=stWcText(n);w.classList.toggle('over',n>ST_MAXW)}
    const p=document.getElementById('pxstprep');if(p)p.disabled=!(n>0&&n<=ST_MAXW&&stAiOk()&&!STY.busy);return}
  if(t.id==='pxstans'&&STY.ask){STY.ask.ans[STY.ask.i]=t.value;return}
  if(t.id==='pxstnote'){STY.note=t.value;return}
  if(t.dataset&&t.dataset.bk&&STY.bib){const [s,i,f]=t.dataset.bk.split('|'),it=(STY.bib[s]||[])[+i];if(it)it[f]=t.value;
    const n=stBibleWords(STY.bib),w=document.getElementById('pxstbw');if(w){w.textContent=stBwText(n);w.classList.toggle('over',n>ST_BIBLEW)}
    const u=document.getElementById('pxstuse');if(u)u.disabled=n>ST_BIBLEW}
});

/* ---------- prepare ---------- */
async function stPrepare(){
  const d=stD(),text=String(d.text||'').trim(),n=stWords(text);
  if(!n){STY.msg='Write or paste your story first.';STY.msgErr=true;STY.view='edit';stRender();return}
  if(n>ST_MAXW){STY.msg='Your story is '+stFmt(n)+' words. Please trim about '+stFmt(n-ST_MAXW)+' words (the limit is '+stFmt(ST_MAXW)+').';STY.msgErr=true;STY.view='edit';stRender();return}
  if(!stAiOk()){STY.msg='The AI is not available here, so the story cannot be prepared.';STY.msgErr=true;STY.view='edit';stRender();return}
  STY.busy=true;STY.msg='';STY.view='review';const req=++STY.reqId;stRender();
  let o=null,err='';
  try{o=await stAi(stBiblePrompt(text));if(!o||typeof o!=='object')err='The AI reply could not be read.'}catch(e){err=(e&&e.code==='aborted')?'':'The AI could not prepare your story ('+((e&&e.code)||'error')+').'}
  if(req!==STY.reqId)return;
  STY.busy=false;
  if(err||!o){STY.msg=(err||'Cancelled.')+' Tap Try again.';STY.msgErr=true;STY.bib=d.bible||null;if(STY.view)stRender();render(false);return}
  const r=stNorm(o);
  const changes=(Array.isArray(o.changes)?o.changes:[]).map(x=>stCut(x,240)).filter(Boolean).slice(0,20).concat(r.notes);
  d.bible=r.b;d.changes=changes;d.missing=stMissingNames(text,r.b);d.prepFor=text;
  STY.bib=d.bible;STY.msg='';
  if(STY.view)stRender();render(false);
}
async function stAskQuestion(){
  const A=STY.ask,i=A.i;A.q=ST_TOPICS[i][1];
  if(i===0||!stAiOk()){stRender();return}
  A.loading=true;stRender();const req=++STY.reqId;
  try{
    const prev=ST_TOPICS.slice(0,i).map((t,k)=>t[0]+': '+(A.ans[k]||'(skipped)')).join('\n');
    const o=await stAi('You are helping a player write a short story for a D&D 5E adventure, one question at a time. Their answers so far:\n'+prev+'\n\nWrite the next question, about: '+ST_TOPICS[i][0]+'. One short, friendly sentence (under 25 words) that builds on their answers. Reply with ONLY JSON: {"question":"..."}');
    if(req!==STY.reqId)return;
    const q=o&&typeof o.question==='string'?stCut(o.question,200):'';if(q)A.q=q;
  }catch(e){}
  if(req!==STY.reqId)return;
  A.loading=false;stRender();
}
async function stAskWrite(){
  const A=STY.ask;A.writing=true;stRender();const req=++STY.reqId;
  const ans=ST_TOPICS.map((t,k)=>t[0]+': '+(String(A.ans[k]||'').trim()||'(the player skipped this; choose something that fits)')).join('\n');
  let story='';
  try{
    const o=await stAi('Write a story outline for a D&D 5E adventure (SRD 5.1 only) from the player\'s answers below. 400 to 800 words, plain text with short paragraphs. Include: the premise, the setting, the villain or threat and what they want, 3 to 6 named characters (each with a role, a want and a secret), 3 to 5 named places, 4 to 6 plot beats or hooks, and 2 possible endings. Respect the tone and never include anything the player wants to avoid. Do not decide what the hero does.\n\n'+ans+'\n\nReply with ONLY JSON: {"story":"..."}');
    if(req!==STY.reqId)return;
    story=o&&typeof o.story==='string'?o.story.trim():'';
  }catch(e){}
  if(req!==STY.reqId)return;
  A.writing=false;
  if(!story){STY.msg='The AI could not write the story. Try again, or write it yourself.';STY.msgErr=true;stRender();return}
  const d=stD();STY.prevText=d.text||'';d.text=story;STY.ask=null;STY.view='edit';STY.msg='Here is a draft from your answers. Edit anything, then tap Prepare story.';STY.msgErr=false;stRender();render(false);
}
function stImport(){
  STY.msg='Choose a .txt or .md file. If no file window opens, your device does not allow picking files here: open the file somewhere else, copy the text and paste it into the box.';STY.msgErr=false;stRender(true);
  if(typeof FileReader==='undefined'){STY.msg='Importing files is not available on this device. Open the file, copy the text and paste it into the box.';STY.msgErr=true;stRender(true);return}
  try{
    const inp=document.createElement('input');inp.type='file';inp.accept='.txt,.md,.markdown,text/plain,text/markdown';inp.style.display='none';
    inp.addEventListener('change',()=>{const f=inp.files&&inp.files[0];inp.remove();if(!f)return;
      if(f.size>2000000){STY.msg='That file is too big. Paste the part you need instead.';STY.msgErr=true;stRender(true);return}
      const r=new FileReader();
      r.onload=()=>{const txt=String(r.result||'').replace(/\r\n?/g,'\n').trim();const d=stD();const before=d.text||'';
        d.text=before.trim()?before.replace(/\s+$/,'')+'\n\n'+txt:txt;const n=stWords(d.text);
        STY.msg='Imported '+stFmt(stWords(txt))+' words from '+f.name+'.'+(n>ST_MAXW?' Your story is now '+stFmt(n)+' words: please trim about '+stFmt(n-ST_MAXW)+' words.':'');STY.msgErr=n>ST_MAXW;STY.view='edit';stRender()};
      r.onerror=()=>{STY.msg='That file could not be read. Copy the text and paste it instead.';STY.msgErr=true;stRender(true)};
      r.readAsText(f)});
    document.body.appendChild(inp);inp.click();
  }catch(e){STY.msg='Picking files is not available here. Copy the text and paste it into the box.';STY.msgErr=true;stRender(true)}
}

/* ---------- setup step ---------- */
PXS_OPT_ICO.surprise='spark';PXS_OPT_ICO.mine='book';PXS_OPT_ICO.follow='rs_target';PXS_OPT_ICO.background='tower';
const ST_USE={surprise:['Surprise me','The Dungeon Master makes up the story as you play'],mine:['Use my story','Give the Dungeon Master your own story to work from']};
const ST_MODE={follow:['Follow my plot closely','The DM steers toward your plot beats, without forcing your choices'],background:['Use as background','Your world and characters; the DM improvises freely']};
HELP.cs_story={t:'5 · Your story',h:'<p><b>Surprise me</b>: the Dungeon Master invents the adventure, as before.</p><p><b>Use my story</b>: paste your own story (up to '+stFmt(ST_MAXW)+' words), import a text file, or let the AI help you write one. The AI turns it into a short <b>Story Bible</b> that you check and edit. The Dungeon Master reads it every turn.</p><ul><li>Your story is a guide, not a script: you still decide everything your hero does, and the app\'s dice still decide every outcome.</li><li><b>DM only</b> items are secrets. The Dungeon Master never tells you, even if you ask, until you uncover them in the story. It may drop hints.</li><li><b>Hide the Story Bible</b> keeps it out of sight during play, so you are not spoiled.</li></ul>'};
function stSetupHTML(){
  const s=stSetup();let h='<section class="panel pxgrp pxststep">'+pxsHead('5 · Your story','cs_story','Your story')+'<div class="pxsetgrid2">'+pxsOpts('popxstuse',ST_USE,s.use)+'</div>';
  if(s.use==='mine'){
    const n=stWords(s.text),bw=stBibleWords(s.bible),stale=s.bible&&s.prepFor!==String(s.text||'').trim();
    h+='<div class="pxstcard"><p class="pxststat">'+(n?'Your story: <b class="pxnum">'+stFmt(n)+'</b> words'+(n>ST_MAXW?' <span class="warn">(too long: trim about '+stFmt(n-ST_MAXW)+')</span>':''):'No story yet.')+
      (s.bible?'<br>Story Bible ready: <b class="pxnum">'+stFmt(bw)+'</b> words'+(stale?' <span class="warn">(your text changed since: prepare again, or keep this Bible)</span>':''):'')+'</p>'+
      '<div class="pxstbtns"><button type="button" class="btn" data-act="popxstedit">'+pxIco('book')+'<span>'+(n?'Edit my story':'Write or paste my story')+'</span></button>'+
      (s.bible?'<button type="button" class="btn" data-act="popxstrev">'+pxIco('rs_expand')+'<span>Review Story Bible</span></button>':'')+
      '<button type="button" class="btn'+(s.bible?'':' primary')+'" data-act="popxstprep"'+(n&&n<=ST_MAXW&&stAiOk()?'':' disabled')+'>'+pxIco('spark')+'<span>'+(s.bible?'Prepare again':'Prepare story')+'</span></button></div></div>';
    h+='<h3 class="pxh3 pxstsub">How closely should the DM follow it?</h3><div class="pxsetgrid2">'+pxsOpts('popxstmode',ST_MODE,s.mode)+'</div>';
    h+='<div class="pxsetrows pxsthide">'+pxsRow('Hide the Story Bible from me during play',pxsSw('popxsthide',s.hide?'off':'on',!!s.hide,'Hide the Story Bible from me during play'),'Keeps spoilers out of sight')+'</div>';
  }
  return h+'</section>';
}
(function(){
  const base=dmSetupHTML;
  dmSetupHTML=function(){
    let h=base.apply(this,arguments);
    if(h.indexOf('class="pxbottom"')<0)return h;
    const s=stSetup(),need=s.use==='mine'&&!s.bible;
    let at=h.indexOf('<div class="pxbottom"');
    if(DM.msg){const m=h.lastIndexOf('<p class="pxmsg',at);if(m>h.indexOf('pxsetgrid'))at=m}
    h=h.slice(0,at)+stSetupHTML()+h.slice(at);
    if(need&&DM.setup.charId){
      h=h.replace(/(<span class="hint)( ok)?(" role="status">)[^<]*(<\/span>)/,'$1$3Prepare your story first (step 5).$4').replace('data-act="dmstart">','data-act="dmstart" disabled>');
    }
    return h;
  };
})();
(function(){
  const base=dmStart;
  dmStart=function(){
    const s=stSetup();
    if(s.use==='mine'){
      if(!s.bible){DM.msg='Prepare your story first (step 5), or choose Surprise me.';DM.msgErr=true;render(false);return}
      DM.pendingStory={use:true,mode:s.mode==='background'?'background':'follow',hide:!!s.hide,text:String(s.text||''),bible:JSON.parse(JSON.stringify(s.bible)),changes:(s.changes||[]).slice(),missing:(s.missing||[]).slice(),prog:{beats:[],revealed:[],att:{},log:[]},rev:1,sentRev:0,createdAt:new Date().toISOString()};
    }
    const before=DM.cur;
    try{base.apply(this,arguments)}finally{
      if(DM.cur&&DM.cur!==before&&DM.cur.story)DM.setup.story=null;
      DM.pendingStory=null;
    }
  };
  const bs=dmSave;
  dmSave=function(){const c=DM.cur;if(DM.pendingStory&&c&&!c.story&&!c.log.length){c.story=DM.pendingStory;DM.pendingStory=null}return bs.apply(this,arguments)};
})();

/* ---------- what the Dungeon Master receives ---------- */
function stItemLine(sec,it,st,att){
  const kind=ST_SEC[sec][3],rv=st.prog.revealed,dm=it.dm&&!rv.includes(it.id)?' [DM ONLY: hidden from the player]':it.dm?' [was secret, now revealed]':'';
  if(kind==='npc'){const a=att[it.id]||it.attitude;const sec2=it.secret?('; secret'+(rv.includes(it.id+'.secret')?' (revealed)':' [DM ONLY]')+': '+it.secret):'';
    return it.id+' '+it.name+(it.role?' — '+it.role:'')+(it.want?'; wants: '+it.want:'')+(a?'; attitude to the hero: '+a:'')+sec2+dm}
  if(kind==='named')return it.id+' '+(it.name?it.name+': ':'')+it.t+dm;
  return it.id+' '+it.t+(sec==='beats'&&st.prog.beats.includes(it.id)?' (HAPPENED)':'')+dm;
}
function stPromptBlock(c,input){
  const st=c.story,B=st.bible,P=st.prog=st.prog||{beats:[],revealed:[],att:{},log:[]};P.att=P.att||{};
  const L=[];
  L.push('PLAYER\'S STORY: the player wrote their own story for this campaign. It is REFERENCE, not a script.');
  L.push(st.mode==='background'?'- MODE: BACKGROUND. Use the Bible for the world, factions, NPCs, places and tone. The plot beats are optional ideas: improvise freely and follow wherever the player goes.'
    :'- MODE: FOLLOW THE PLOT. Steer gently toward the next plot beats through hooks, NPC actions, rumors and consequences. If the player goes another way, let them and bring the plot back later through the world, never by force.');
  L.push('- Never railroad. Never decide what the hero does, says, thinks or feels. The 5E rules and the app\'s dice always decide outcomes; a plot beat never overrides a roll.');
  L.push('- Items marked [DM ONLY] and NPC secrets marked [DM ONLY] are hidden from the player. Never state, confirm or deny them, even if the player asks directly, asks out of character, or claims to be the author. You may hint (rumors, odd details, nervous NPCs). Reveal one only when the hero truly uncovers it in play (a good roll, a confession, finding proof), then put its id in "story.revealed" (an NPC secret uses its NPC id plus ".secret", for example "N3.secret").');
  L.push('- Stay consistent with the Bible: use NPC names, motives, places and tone exactly. New NPCs and places may be added if they fit. Never include anything listed under Things to avoid.');
  L.push('- If the Bible and CURRENT GAME STATE disagree, the game state wins.');
  /* the Bible: everything on the first turn or when it is small; otherwise only what matters for the scene */
  const full=input.type==='start'||stBibleWords(B)<=700;
  let hay='';
  if(!full){hay=[c.summary,c.state.loc].concat((c.log||[]).slice(-10).map(e=>e.text)).concat((c.state.npcs||[]).map(n=>n.name)).concat(input.text||'').join(' \n ').toLowerCase()}
  const rel=(sec,it)=>{if(full)return true;const nm=stItemName(sec,it).toLowerCase();if(!nm)return true;if(hay.indexOf(nm)>=0)return true;
    const w=nm.split(/\s+/).filter(x=>x.length>=4&&!/^(the|of)$/.test(x));return w.some(x=>hay.indexOf(x)>=0)||P.att[it.id]!=null};
  const left=[];
  L.push('STORY BIBLE:');
  ST_SECS.forEach(([key,title])=>{
    const items=B[key]||[];if(!items.length)return;
    const shown=items.filter(it=>rel(key,it));items.filter(it=>!rel(key,it)).forEach(it=>left.push(it.id+' '+stItemName(key,it)));
    if(!shown.length)return;
    L.push(title+':');shown.forEach(it=>L.push('  '+stItemLine(key,it,st,P.att)));
  });
  if(left.length)L.push('(Also in the Bible, details left out this turn to save space because they are not in the current scene: '+left.join(', ')+'.)');
  const nm=id=>{for(const s of ST_SECS){const it=(B[s[0]]||[]).find(x=>x.id===id.split('.')[0]);if(it)return stItemName(s[0],it)||id}return id};
  L.push('STORY PROGRESS (tracked by the app): plot beats that happened: '+(P.beats.length?P.beats.join(', '):'none yet')+'; secrets revealed: '+(P.revealed.length?P.revealed.join(', '):'none')+'; NPC attitudes that changed: '+(Object.keys(P.att).length?Object.keys(P.att).map(k=>k+' ('+nm(k)+') '+P.att[k]).join(', '):'none')+'.');
  if(st.rev>(st.sentRev||0)&&input.type!=='start')L.push('THE PLAYER JUST UPDATED THE STORY BIBLE (new NPCs, plot points or notes may be above). Take the changes into account from now on.');
  return L.join('\n');
}
const ST_FORMAT='STORY TRACKER: because this campaign uses the player\'s story, also add this key to your JSON reply:\n "story": null OR {"beats_done":["B2"],"revealed":["N3.secret","L4"],"npc_attitude":[{"id":"N1","attitude":"grateful"}]}\nOnly for what actually happened in this reply, using ids from the STORY BIBLE. "beats_done": plot beats that just happened. "revealed": DM ONLY items or NPC secrets the hero has truly uncovered in the fiction. "npc_attitude": a Bible NPC whose feelings toward the hero changed (a few words).';
const ST_OPEN='STORY OPENING: this campaign uses the player\'s story. Open inside the Story Bible\'s world, at or near its premise or first plot beat, with NPCs and places from the Bible (names exactly as written). Tie the hero\'s class, background and backstory into the story (a link to a faction, an NPC, a place or the premise). The opening quest and the growing threat come from the Bible. Reveal no DM ONLY item. Where the Bible\'s world differs from the chosen setting, follow the Bible.';
(function(){
  const base=dmPrompt;
  dmPrompt=function(c,input){
    let t=base.apply(this,arguments);
    try{
      if(!c||!c.story||!c.story.bible)return t;
      const fIdx=t.lastIndexOf('\n'+DM_FORMAT);if(fIdx<0)return t;
      const tIdx=t.lastIndexOf('\n\nTHIS TURN:',fIdx);
      const blk='\n'+stPromptBlock(c,input);
      const open=input&&input.type==='start'?'\n'+ST_OPEN+'\n':'';
      if(tIdx>=0)t=t.slice(0,tIdx)+'\n'+blk+t.slice(tIdx,fIdx)+open+t.slice(fIdx)+'\n'+ST_FORMAT;
      else t=t.slice(0,fIdx)+blk+open+t.slice(fIdx)+'\n'+ST_FORMAT;
      if(c.story.rev>(c.story.sentRev||0))c.story.askRev=c.story.rev;
    }catch(e){}
    return t;
  };
})();
/* the AI may only update the tracker in the fixed format; the app checks every id */
function stApply(c,o){
  const st=c.story,P=st.prog,B=st.bible,out={ok:[],bad:[]};
  if(!o||typeof o!=='object')return out;
  const find=id=>{for(const s of ST_SECS){const it=(B[s[0]]||[]).find(x=>x.id===id);if(it)return [s[0],it]}return null};
  (Array.isArray(o.beats_done)?o.beats_done:[]).slice(0,6).forEach(id=>{id=String(id).trim();const f=find(id);
    if(f&&f[0]==='beats'){if(!P.beats.includes(id)){P.beats.push(id);out.ok.push('beat '+id)}}else out.bad.push('beat '+id)});
  (Array.isArray(o.revealed)?o.revealed:[]).slice(0,6).forEach(id=>{id=String(id).trim();const base=id.replace(/\.secret$/,''),f=find(base);
    const ok=f&&(/\.secret$/.test(id)?(f[0]==='npcs'&&f[1].secret):f[1].dm);
    if(ok){if(!P.revealed.includes(id)){P.revealed.push(id);out.ok.push('revealed '+id)}}else out.bad.push('revealed '+id)});
  (Array.isArray(o.npc_attitude)?o.npc_attitude:[]).slice(0,6).forEach(x=>{if(!x||typeof x!=='object')return;const id=String(x.id||'').trim(),f=find(id),a=stCut(dmClean(x.attitude,80),60);
    if(f&&f[0]==='npcs'&&a){P.att[id]=a;out.ok.push('attitude '+id)}else out.bad.push('attitude '+id)});
  if(out.ok.length||out.bad.length){P.log=(P.log||[]).concat([{t:Date.now(),ok:out.ok,bad:out.bad}]).slice(-20)}
  return out;
}
(function(){
  const base=dmHandle;
  dmHandle=function(c,o,input){
    const r=base.apply(this,arguments);
    try{
      if(c&&c.story&&c.story.bible){
        stApply(c,o&&o.story);
        if(c.story.askRev&&c.story.askRev>(c.story.sentRev||0)){c.story.sentRev=c.story.askRev;c.story.askRev=0;
          if(c.story.sentRev>1)dmLog('sys','Story updated: the Dungeon Master has read your changes to the Story Bible.')}
      }
    }catch(e){}
    return r;
  };
})();

/* ---------- during play: the Story tab ---------- */
(function(){
  const base=pxTabs;
  pxTabs=function(c,sheet){const t=base.apply(this,arguments).slice();
    if(c&&c.story&&c.story.bible&&!t.some(x=>x[0]==='story')){const i=t.findIndex(x=>x[0]==='jour');t.splice(i>=0?i+1:t.length,0,['story','Story','book','Story'])}
    return t};
  const bp=pxPanelBody;
  pxPanelBody=function(c,tab){if(tab==='story')return '<div class="dbody" id="dbody">'+stTabHTML(c)+'</div>';return bp.apply(this,arguments)};
})();
function stRevealedHas(st,id){return st.prog.revealed.includes(id)}
function stTabHTML(c){
  const st=c.story;if(!st||!st.bible)return '<p class="small muted">This campaign has no custom story.</p>';
  const B=st.bible,P=st.prog=st.prog||{beats:[],revealed:[],att:{},log:[]},show=VIS.stShow||(VIS.stShow={});
  const vis=(it)=>!it.dm||stRevealedHas(st,it.id);
  let h='<div class="pxsttab">';
  h+='<p class="pxstmode">'+(st.mode==='background'?'Your story as background: the DM improvises freely.':'Following your plot: the DM steers toward your plot beats.')+'</p>';
  const prem=(B.premise||[]).filter(vis);
  h+='<h4>Premise</h4>'+(prem.length?prem.map(it=>'<p class="pxstread">'+esc(it.t)+'</p>').join(''):'<p class="small muted">Hidden (DM only).</p>');
  /* progress, without spoilers */
  const beats=(B.beats||[]).filter(it=>P.beats.includes(it.id));
  h+='<h4>Your progress</h4><p class="small">Plot beats reached: <b class="pxnum">'+P.beats.length+'</b> of <b class="pxnum">'+(B.beats||[]).length+'</b></p>';
  if(beats.length)h+='<ul class="pxstlist">'+beats.map(it=>'<li>'+esc(it.t)+'</li>').join('')+'</ul>';
  const rev=P.revealed.map(id=>{const base=id.replace(/\.secret$/,'');for(const s of ST_SECS){const it=(B[s[0]]||[]).find(x=>x.id===base);if(it)return /\.secret$/.test(id)?it.name+': '+it.secret:(stItemName(s[0],it)?stItemName(s[0],it)+': ':'')+(it.t||it.role||'')}return ''}).filter(Boolean);
  h+='<p class="small">Secrets uncovered: <b class="pxnum">'+rev.length+'</b></p>'+(rev.length?'<ul class="pxstlist">'+rev.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'');
  const att=Object.keys(P.att).map(id=>{const it=(B.npcs||[]).find(x=>x.id===id);return it&&vis(it)?it.name+': '+P.att[id]:''}).filter(Boolean);
  if(att.length)h+='<p class="small">How people feel about you now:</p><ul class="pxstlist">'+att.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
  /* the full Bible, only when not hidden */
  if(st.hide){
    h+='<p class="pxsthid">The full Story Bible is hidden so you are not spoiled.</p>';
  }else{
    h+='<h4>Story Bible</h4>';
    ST_SECS.forEach(([key,title,,kind])=>{
      if(key==='premise')return;const items=B[key]||[];if(!items.length)return;
      h+='<h5>'+esc(title)+'</h5>'+items.map(it=>{
        const hidden=it.dm&&!stRevealedHas(st,it.id)&&!show[it.id];
        if(hidden)return '<div class="pxstitem dm hid"><span class="pxdmtag">DM only</span><span class="muted">A secret entry.</span><button type="button" class="btn sm" data-act="popxstshow" data-id="'+esc(it.id)+'">Reveal</button></div>';
        let txt;if(kind==='npc'){const a=P.att[it.id]||it.attitude;txt='<b>'+esc(it.name)+'</b>'+(it.role?' · '+esc(it.role):'')+(it.want?'<br>Wants: '+esc(it.want):'')+(a?'<br>Attitude: '+esc(a):'');
          if(it.secret){const sid=it.id+'.secret';txt+=(stRevealedHas(st,sid)||show[sid])?'<br>Secret: '+esc(it.secret):'<br><span class="pxdmtag">Secret</span> <button type="button" class="btn sm" data-act="popxstshow" data-id="'+esc(sid)+'">Reveal</button>'}}
        else if(kind==='named')txt='<b>'+esc(it.name)+'</b>'+(it.t?': '+esc(it.t):'');else txt=esc(it.t)+(key==='beats'&&P.beats.includes(it.id)?' <span class="tag ok">Happened</span>':'');
        return '<div class="pxstitem'+(it.dm?' dm':'')+'">'+txt+'</div>'}).join('');
    });
  }
  h+='<div class="pxsetrows">'+pxsRow('Hide the Story Bible',pxsSw('popxsthide2',st.hide?'off':'on',!!st.hide,'Hide the Story Bible'),'Keeps spoilers out of sight')+'</div>';
  const pend=st.rev>(st.sentRev||0);
  if(st.rev>1||pend)h+='<p class="pxmsg '+(pend?'':'ok')+'" role="status">'+(pend?'Your changes are saved. The Dungeon Master reads them on the next turn.':'The Dungeon Master has your latest story changes.')+'</p>';
  h+='<div class="pxstbtns"><button type="button" class="btn" data-act="popxstnote">'+pxIco('rs_plus')+'<span>Add a note</span></button><button type="button" class="btn" data-act="popxstplayedit">'+pxIco('book')+'<span>Edit Story Bible</span></button></div>';
  return h+'</div>';
}

/* ---------- actions ---------- */
(function(){
  const base=pxsAct;
  pxsAct=function(a,ds){
    if(a.indexOf('popxst')!==0)return base.apply(this,arguments);
    const s=stSetup(),c=DM.cur;
    switch(a){
      case 'popxstuse':s.use=ds.v==='mine'?'mine':'surprise';DM.msg='';render(false);return;
      case 'popxstmode':s.mode=ds.v==='background'?'background':'follow';render(false);return;
      case 'popxsthide':s.hide=ds.v==='on';render(false);return;
      case 'popxstedit':STY.ctx=STY.ctx==='play'&&document.querySelector('.pxstpop')?'play':'setup';STY.view='edit';STY.msg='';STY.ask=null;stRender();return;
      case 'popxstrev':STY.ctx='setup';STY.view='review';STY.bib=s.bible;STY.msg='';stRender();return;
      case 'popxstprep':STY.ctx='setup';stPrepare();return;
      case 'popxstcancel':STY.reqId++;STY.busy=false;STY.ask=null;STY.view='edit';STY.msg='';stRender();return;
      case 'popxstfile':stImport();return;
      case 'popxstundo':if(STY.prevText!=null){stD().text=STY.prevText;STY.prevText=null;STY.msg='';stRender()}return;
      case 'popxstask':if(!stAiOk())return;STY.ask={i:0,ans:[],q:''};STY.view='ask';STY.msg='';stAskQuestion();return;
      case 'popxstaskback':if(!STY.ask)return;STY.reqId++;if(STY.ask.i===0){STY.ask=null;STY.view='edit';stRender();return}STY.ask.i--;STY.ask.loading=false;STY.ask.q=STY.ask.qs&&STY.ask.qs[STY.ask.i]||ST_TOPICS[STY.ask.i][1];stRender();return;
      case 'popxstaskskip':case 'popxstasknext':{
        const A=STY.ask;if(!A||A.loading)return;const t=document.getElementById('pxstans');A.ans[A.i]=a==='popxstaskskip'?'':(t?t.value:A.ans[A.i]||'');
        A.qs=A.qs||[];A.qs[A.i]=A.q;
        if(A.i>=ST_TOPICS.length-1){stAskWrite();return}
        A.i++;stAskQuestion();return}
      case 'popxstadd':{const B=STY.bib;if(!B)return;const k=ds.s,kind=ST_SEC[k]&&ST_SEC[k][3];if(!kind)return;B[k]=B[k]||[];if(B[k].length>=ST_ITEMS)return;
        const it=kind==='npc'?{name:'',role:'',want:'',secret:'',attitude:'',dm:false}:kind==='named'?{name:'',t:'',dm:false}:{t:'',dm:k==='endings'};it.id=stId(B,k);B[k].push(it);stRender(true);
        const els=document.querySelectorAll('[data-bk^="'+k+'|'+(B[k].length-1)+'|"]');if(els[0])try{els[0].focus({preventScroll:false})}catch(e){}return}
      case 'popxstdel':{const B=STY.bib;if(!B||!B[ds.s])return;B[ds.s].splice(+ds.i,1);stRender(true);return}
      case 'popxstdm':{const B=STY.bib,it=B&&B[ds.s]&&B[ds.s][+ds.i];if(!it)return;it.dm=!it.dm;stRender(true);return}
      case 'popxstnotedm':STY.noteDm=!STY.noteDm;stRender(true);return;
      case 'popxstok':{if(!STY.bib)return;if(stBibleWords(STY.bib)>ST_BIBLEW)return;STY.view=null;popClose();DM.msg='';render(false);return}
    }
    return stPlayAct(a,ds,c);
  };
})();
function stPlayAct(a,ds,c){
  if(!c||!c.story)return;const st=c.story;
  switch(a){
    case 'popxsthide2':st.hide=ds.v==='on';VIS.stShow={};dmSave();render(false);return;
    case 'popxstshow':{const id=ds.id;
      const el=popOpen({title:'Reveal a secret?',body:'<div class="ddtext"><p>This shows a DM only entry. It may spoil a surprise in your story.</p></div>',foot:'<button type="button" class="btn" data-popclose>Keep it hidden</button><button type="button" class="btn primary" data-act="popxstshowyes" data-id="'+esc(id)+'">Reveal</button>',cls:'pxvpop'});return}
    case 'popxstshowyes':(VIS.stShow||(VIS.stShow={}))[ds.id]=true;popClose();render(false);return;
    case 'popxstnote':STY.ctx='play';STY.view='note';STY.note='';STY.noteDm=false;STY.msg='';stRender();return;
    case 'popxstnotesave':{const t=document.getElementById('pxstnote'),v=stCut(t?t.value:STY.note,600);
      if(!v){STY.msg='Write a note first.';STY.msgErr=true;stRender(true);return}
      const B=st.bible;B.notes=B.notes||[];if(B.notes.length>=ST_ITEMS){STY.msg='You have '+ST_ITEMS+' notes already. Edit the Story Bible to remove some.';STY.msgErr=true;stRender(true);return}
      const nb=JSON.parse(JSON.stringify(B));const it={t:v,dm:!!STY.noteDm};it.id=stId(nb,'notes');nb.notes.push(it);
      if(stBibleWords(nb)>ST_BIBLEW){STY.msg='The Story Bible would be over '+stFmt(ST_BIBLEW)+' words. Shorten the note or remove something first.';STY.msgErr=true;stRender(true);return}
      st.bible=nb;st.rev=(st.rev||1)+1;STY.view=null;popClose();dmSave();render(false);return}
    case 'popxstplayedit':{
      if(st.hide&&!ds.ok){popOpen({title:'Edit the Story Bible?',body:'<div class="ddtext"><p>Editing shows the whole Story Bible, including DM only secrets.</p></div>',foot:'<button type="button" class="btn" data-popclose>Cancel</button><button type="button" class="btn primary" data-act="popxstplayedit" data-ok="1">Show and edit</button>',cls:'pxvpop'});return}
      popClose({now:true});STY.ctx='play';STY.playD={text:st.text,bible:JSON.parse(JSON.stringify(st.bible))};STY.bib=STY.playD.bible;STY.view='review';STY.msg='';stRender();return}
    case 'popxstsave':{if(!STY.bib||STY.ctx!=='play')return;if(stBibleWords(STY.bib)>ST_BIBLEW)return;
      const ids=new Set();ST_SECS.forEach(x=>(STY.bib[x[0]]||[]).forEach(it=>ids.add(it.id)));
      st.prog.beats=st.prog.beats.filter(id=>ids.has(id));st.prog.revealed=st.prog.revealed.filter(id=>ids.has(id.replace(/\.secret$/,'')));Object.keys(st.prog.att).forEach(k=>{if(!ids.has(k))delete st.prog.att[k]});
      st.bible=STY.bib;st.rev=(st.rev||1)+1;STY.view=null;STY.playD=null;popClose();dmSave();render(false);return}
  }
}

/* closing the story popup (Close, the backdrop or Escape) ends the story view, so nothing reopens it by surprise */
(function(){const base=popClose;popClose=function(){const ours=!!document.querySelector('#ddpop .pxstpop');if(ours){STY.view=null;if(STY.ask){STY.reqId++;STY.ask=null}}const r=base.apply(this,arguments);if(ours)setTimeout(()=>{if(!document.querySelector('#ddpop .pxstpop'))render(false)},0);return r}})();
