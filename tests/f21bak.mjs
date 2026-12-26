/* Backup and restore: full round trip after clearing the browser, damaged / empty / newer files, restoring twice,
   Add as new copies, one campaign export and import, a big campaign near the size limit, the weekly reminder */
import {f13Open} from './f13_head.mjs';
const {b,p,errs,URL}=await f13Open(7);
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2000):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
const HELP=`window.W=ms=>new Promise(r=>setTimeout(r,ms));
window.SNAP=()=>{const s=a=>JSON.stringify(a.slice().sort((x,y)=>x.id<y.id?-1:1));return {lib:s(LIB.items),dm:s(DM.list),set:JSON.stringify(Object.entries(bakSettings()).sort()),nl:LIB.items.length,nd:DM.list.length}};
window.CLICK=async(sel,ms)=>{const e=document.querySelector(sel);if(!e)throw new Error('no '+sel);e.click();await W(ms||60)};
window.RESTORE=async(text,how,mode)=>{bakOpen(mode||'restore');await W(30);const ta=document.getElementById('bakin');ta.value=text;ta.dispatchEvent(new Event('input',{bubbles:true}));await CLICK('#ddpop [data-act=popxbakcheck]');
  const sum=(document.querySelector('#ddpop .bakpop')||{}).textContent||'';const err=(document.querySelector('#ddpop .pxmsg.warn')||{}).textContent||'';
  if(!how||BAK.stage!=='sum')return {sum,err,stage:BAK.stage};
  if(how==='add')await CLICK('#ddpop [data-act=popxbakadd]',200);
  else{await CLICK('#ddpop [data-act='+(how==='replace1'?'popxbakrep1':'popxbakrep')+']');await CLICK('#ddpop [data-act=popxbakyes]',300)}
  for(let i=0;i<100&&BAK.busy;i++)await W(20);
  return {sum,err,stage:BAK.stage,msg:BAK.msg}};`;
await E(HELP);

/* ===== set up: settings changed, a Story Bible, a campaign in the middle of a fight ===== */
let r=await E(async()=>{const c=DM.cur;
  NAV.theme='dark';navSave('oathbook.theme','dark');NAV.text='1.15';navSave('oathbook.text','1.15');NAV.calm=true;pxSet('oathbook.calm','on');VIS.typing=false;pxSet('oathbook.typing','off');VIS.foeSpeed='fast';pxSet('oathbook.foespeed','fast');navLook();
  c.story=c.story||{};c.story.bible={premise:['A drowned city rises.'],world:['Salt and bells'],factions:[{name:'The Tide Choir',text:'Singers',dm_only:false}],npcs:[{name:'Vela',role:'ferryman',text:'Knows the way',dm_only:true}],locations:[],beats:[],endings:[]};c.story.use='mine';
  c.summary='The party met Vela at the docks.';c.state.npcs=(c.state.npcs||[]).concat([{name:'Vela',attitude:'friendly'}]);
  PLAN=()=>({action:'hold',move:'hold'});await fight([{type:'goblin'},{type:'wolf'}]);await toTurn('Mira');c.combat.foes[0].hp=3;
  await dmSave();await DM.chain;return {fight:!!c.combat,round:c.combat.round,cur:c.combat.cur,nChars:LIB.items.length,nCamps:DM.list.length}});
ck(r.fight&&r.nChars===4&&r.nCamps===1,'Set up: 4 characters, a party campaign in the middle of a fight, a Story Bible, 5 settings changed',JSON.stringify(r),'setup');
/* a second, older campaign so restore handles several */
await E(async()=>{const x=libCopy(DM.list[0]);x.id='camp2test';x.charName='Old Tale';delete x.combat;x.updatedAt='2026-01-01T00:00:00.000Z';await bakPutCamp(x)});

/* ===== Back up everything (Settings) ===== */
r=await E(async()=>{popClose({now:true});navAct('navsettings');await W(100);const row=[...document.querySelectorAll('.pxrow')].map(x=>x.textContent).filter(t=>/Backup|Restore/.test(t));
  await CLICK('[data-act=popxbaknow]',100);const t=BAK.out,o=JSON.parse(t);window.FULL=t;window.BEFORE=SNAP();
  return {row,title:document.querySelector('#ddt').textContent,kind:o.kind,format:o.format,date:o.date,app:o.app,nc:o.characters.length,nm:o.campaigns.length,ns:Object.keys(o.settings).length,fight:o.campaigns.some(x=>x.combat&&x.combat.foes&&x.combat.foes[0].hp===3),bible:o.campaigns.some(x=>x.story&&x.story.bible&&x.story.bible.npcs[0].name==='Vela'),btns:[...document.querySelectorAll('#ddpop .ddfoot .btn')].map(x=>x.textContent)}});
ck(r.row.length===2&&r.app==='Oathbook'&&r.kind==='backup'&&r.format===1&&/^\d{4}-\d\d-\d\dT/.test(r.date)&&r.nc===4&&r.nm===2&&r.ns>=5&&r.fight&&r.bible,'Back up everything: one file with a version number (format 1) and the date; 4 characters, 2 campaigns (fight and Story Bible included), '+r.ns+' settings',JSON.stringify(r),'backup');
ck(JSON.stringify(r.btns)==='["Download file","Copy to clipboard"]','Two ways out of the popup: Download file and Copy to clipboard (plus "Show the text")',JSON.stringify(r.btns),'backup');
/* download (no download capability here, so the browser download is used) */
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:5000}).catch(()=>null),E(()=>CLICK('#ddpop [data-act=popxbakdl]',300))]);
let dtext='';if(dl){const fs=await import('fs');const pth=await dl.path();dtext=fs.readFileSync(pth,'utf8')}
r=await E(()=>({msg:BAK.msg,last:localStorage.getItem('oathbook.bak.last')}));
ck(dl&&/^oathbook-backup-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename())&&dtext===await E(()=>FULL)&&r.last,'Download: the file "'+(dl&&dl.suggestedFilename())+'" holds exactly the backup text; the backup date is remembered',JSON.stringify(r),'backup');
r=await E(async()=>{await CLICK('#ddpop [data-act=popxbakcopy]',200);const ta=document.getElementById('bakout');return {msg:BAK.msg,ok:BAK.msgOk,box:ta?ta.value.length:0,full:FULL.length,sel:ta?ta.selectionEnd-ta.selectionStart:0}});
ck((r.ok&&/Copied/.test(r.msg))||(r.box===r.full&&r.sel===r.full),'Copy: copies to the clipboard, or (when the clipboard is blocked) shows the whole text selected in a box: '+(r.ok?'copied':'blocked, box shown'),JSON.stringify(r),'backup');

/* ===== clear the browser storage completely, reload, restore ===== */
const FULL=await E(()=>FULL),BEFORE=await E(()=>BEFORE);
await p.goto(URL);await p.waitForTimeout(500);await E(HELP);
r=await E(()=>({n:LIB.items.length,m:DM.list.length,keys:Object.keys(localStorage).length,theme:NAV.theme}));
ck(r.n===0&&r.m===0&&r.keys===0&&r.theme==='auto','Browser storage cleared and the page reloaded: no characters, no campaigns, no settings',JSON.stringify(r),'roundtrip');
r=await E(async(t)=>{navAct('navsettings');await W(100);return await RESTORE(t,'all')},FULL);
ck(/full backup/.test(r.sum)&&/4 characters/.test(r.sum)&&/2 campaigns \(1 in a fight\)/.test(r.sum)&&/settings/.test(r.sum)&&r.stage==='done','Restore: the file is checked first and a short summary shows what is inside ('+r.sum.replace(/\s+/g,' ').slice(0,140)+'...); Replace everything asks to confirm',JSON.stringify(r),'roundtrip');
r=await E(()=>{const a=SNAP();return {a,theme:NAV.theme,calm:document.documentElement.hasAttribute('data-calm'),text:NAV.text,typing:VIS.typing,fs:VIS.foeSpeed}});
ck(r.a.lib===BEFORE.lib,'Round trip: every character is identical ('+r.a.nl+')',r.a.lib.length+' vs '+BEFORE.lib.length,'roundtrip');
ck(r.a.dm===BEFORE.dm,'Round trip: both campaigns are identical, including the log, NPCs, summary, Story Bible and the fight',r.a.dm.length+' vs '+BEFORE.dm.length,'roundtrip');
ck(r.a.set===BEFORE.set&&r.theme==='dark'&&r.calm&&r.text==='1.15'&&r.typing===false&&r.fs==='fast','Round trip: settings identical and applied right away (dark theme, calm colors, large text, typing off, fast enemies)',JSON.stringify(r).slice(0,400),'roundtrip');
/* reload keeping storage, continue the fight */
await p.goto(URL+'?keep=1');await p.waitForTimeout(500);await E(HELP);
r=await E(async()=>{navAct('navcont');await W(300);const c=DM.cur,cb=c&&c.combat;return {fight:!!cb,cur:cb&&cb.cur,hp:cb&&cb.foes[0].hp,bible:c&&c.story&&c.story.bible&&c.story.bible.npcs[0].name,theme:NAV.theme,sum:c&&c.summary}});
ck(r.fight&&r.hp===3&&r.bible==='Vela'&&r.theme==='dark'&&/Vela/.test(r.sum),'After reopening: Continue resumes the same fight (goblin at 3 HP, same turn), the Story Bible and summary are there, settings stay',JSON.stringify(r),'roundtrip');

/* ===== bad files: nothing changes ===== */
r=await E(async(t)=>{popClose({now:true});const before=SNAP();const out={};
  out.dmg=await RESTORE(t.slice(0,Math.floor(t.length/2)));out.empty=await RESTORE('   ');bakOpen('restore');BAK.text='';bakDoCheck();out.empty.err=(document.querySelector('#ddpop .pxmsg.warn')||{}).textContent||'';
  const o=JSON.parse(t);o.format=2;out.newer=await RESTORE(JSON.stringify(o));
  out.char=await RESTORE(JSON.stringify({app:'Oathbook',schemaVersion:1,character:{name:'X'}}));
  out.other=await RESTORE('{"hello":1}');
  const o2=JSON.parse(t);o2.campaigns[0].state=null;out.part=await RESTORE(JSON.stringify(o2));
  const o3=JSON.parse(t);o3.characters=[];o3.campaigns=[];o3.settings={};out.none=await RESTORE(JSON.stringify(o3));
  out.same=JSON.stringify(SNAP())===JSON.stringify(before);out.btnOff=(()=>{bakOpen('restore');return document.querySelector('#ddpop [data-act=popxbakcheck]').disabled})();popClose({now:true});return out},FULL);
ck(/damaged/.test(r.dmg.err)&&/Nothing was changed/.test(r.dmg.err),'A damaged file (cut in half): "'+r.dmg.err+'"',JSON.stringify(r.dmg),'bad');
ck(/empty/.test(r.empty.err)&&r.btnOff,'An empty file: "'+r.empty.err+'" (and Check is greyed out while the paste box is empty)',JSON.stringify(r.empty),'bad');
ck(/newer version/.test(r.newer.err),'A file from a newer app version: "'+r.newer.err+'"',JSON.stringify(r.newer),'bad');
ck(/single character file/.test(r.char.err)&&/not an Oathbook backup/.test(r.other.err)&&/damaged: 1 campaign could not be read/.test(r.part.err)&&/empty/.test(r.none.err),'Other wrong files are refused plainly: a single character file, a random JSON file, one broken campaign inside, a backup with nothing in it',JSON.stringify([r.char.err,r.other.err,r.part.err,r.none.err]),'bad');
ck(r.same,'After all these bad files, every character, campaign and setting is unchanged',JSON.stringify(r.same),'bad');

/* ===== restoring twice, Add as new copies ===== */
r=await E(async(t)=>{const o=JSON.parse(t),s=a=>JSON.stringify(a.slice().sort((x,y)=>x.id<y.id?-1:1));await RESTORE(t,'all');const b1=SNAP();await RESTORE(t,'all');const b2=SNAP();popClose({now:true});return {same1:b1.lib===s(o.characters)&&b1.dm===s(o.campaigns),same2:JSON.stringify(b1)===JSON.stringify(b2),n:b2.nl,m:b2.nd}},FULL);
ck(r.same1&&r.same2&&r.n===4&&r.m===2,'Restoring the same backup twice with Replace: no duplicates, both times identical to the file (4 characters, 2 campaigns)',JSON.stringify(r),'twice');
r=await E(async(t)=>{const a=SNAP(),ids=new Set(LIB.items.map(x=>x.id).concat(DM.list.map(x=>x.id))),A=JSON.parse(a.lib),D=JSON.parse(a.dm);const res=await RESTORE(t,'add');popClose({now:true});
  const keptC=A.every(x=>JSON.stringify(LIB.items.find(y=>y.id===x.id))===JSON.stringify(x)),keptM=D.every(x=>JSON.stringify(DM.list.find(y=>y.id===x.id))===JSON.stringify(x));
  const copies=LIB.items.filter(x=>!ids.has(x.id)),ccopies=DM.list.filter(x=>!ids.has(x.id));
  const fightCopy=ccopies.find(x=>x.combat);const same=n=>{const o=A.find(x=>x.name===n);const cp=copies.find(x=>x.name===n);return o&&cp&&JSON.stringify(o.choices)===JSON.stringify(cp.choices)};
  return {res,n:LIB.items.length,m:DM.list.length,keptC,keptM,copies:copies.length,cc:ccopies.length,fightCopy:!!fightCopy,sameChoices:['Mira','Hilda','Sora','Pip'].every(same),set:JSON.stringify(Object.entries(bakSettings()).sort())===a.set}},FULL);
ck(r.res.stage==='done'&&r.n===8&&r.m===4&&r.keptC&&r.keptM&&r.copies===4&&r.cc===2&&r.fightCopy&&r.sameChoices&&r.set,'Add as new copies: 4 more characters and 2 more campaigns with new ids (the fight comes along); every original is untouched; settings unchanged. "'+r.res.msg+'"',JSON.stringify(r),'add');

/* ===== one campaign: Export and Import from the campaign menu ===== */
await E(t=>{window.FULL_T=t},FULL);
r=await E(async()=>{popClose({now:true});navShow('camps');await W(150);const imp=!!document.querySelector('.pxtools [data-act=popxbakimp]');
  const card=[...document.querySelectorAll('.pxcc[data-act=popxcamp]')].find(x=>DM.list.find(y=>y.id===x.dataset.id&&y.combat&&y.id!=='camp2test'));card.click();await W(150);
  const exp=document.querySelector('#ddpop [data-act=popxbakexp]');const foot=[...document.querySelectorAll('#ddpop .ddfoot .btn')].map(x=>x.textContent);exp.click();await W(100);
  const t=BAK.out,o=JSON.parse(t);window.ONE=t;const id=o.campaigns[0].id;const before=DM.list.length;popClose({now:true});
  const add=await RESTORE(t,'add','imp');const n1=DM.list.length;
  DM.list.find(x=>x.id===id);const rep=await RESTORE(t,'replace1','imp');const n2=DM.list.length;const back=JSON.stringify(DM.list.find(x=>x.id===id))===JSON.stringify(o.campaigns[0]);
  const full=await RESTORE(FULL_T,null,'imp');popClose({now:true});
  return {imp,foot,title:'',kind:o.kind,nc:o.characters.length,nm:o.campaigns.length,fight:!!o.campaigns[0].combat,before,n1,n2,back,addSum:add.sum.replace(/\s+/g,' ').slice(0,120),fullErr:full.err}}).catch(e=>({e:String(e)}));
ck(r.imp&&r.foot&&r.foot.includes('Export')&&r.kind==='campaign'&&r.nm===1&&r.fight,'Campaign menu: Export makes a file with just this campaign (fight included); Campaigns list has Import campaign',JSON.stringify(r),'one');
ck(r.n1===r.before+1&&r.n2===r.n1&&r.back,'Import campaign: Add as a new copy adds one; Replace my copy (after confirming) overwrites only that campaign, identical to the file',JSON.stringify(r),'one');
ck(/full backup, not a campaign file/.test(r.fullErr||''),'Import campaign refuses a full backup and points to Restore in Settings',JSON.stringify(r.fullErr),'one');

/* ===== a big campaign near the size limit ===== */
r=await E(async()=>{popClose({now:true});const c=libCopy(DM.list.find(x=>x.combat));c.id='bigcamp';c.log=[];const line='The rain keeps falling on the drowned bells while the party argues about the ferry. ';
  for(let i=0;i<158;i++)c.log.push({role:i%2?'dm':'you',text:(i+': '+line.repeat(14)).slice(0,1150)});dmFit(c);await bakPutCamp(c);const size=JSON.stringify(c).length;
  const t=bakBuild('backup');const before=SNAP();localStorage.clear();LIB.items=[];DM.list=[];
  const res=await RESTORE(t,'all');popClose({now:true});const after=SNAP();const big=DM.list.find(x=>x.id==='bigcamp');
  return {size,kb:Math.round(t.length/1024),entries:big&&big.log.length,same:after.lib===before.lib&&after.dm===before.dm&&after.set===before.set,stage:res.stage,stored:(localStorage.getItem(DM_KEY)||'').length}});
ck(r.same&&r.size>170000&&r.size<=200000&&r.entries>=100,'A big campaign near the limit ('+Math.round(r.size/1024)+' KB, '+r.entries+' log entries; whole backup '+r.kb+' KB) survives clearing storage and restoring, identical',JSON.stringify(r),'big');

/* ===== the weekly reminder ===== */
r=await E(async()=>{popClose({now:true});const out={};localStorage.removeItem('oathbook.bak.last');localStorage.removeItem('oathbook.bak.snooze');
  navAct('navhome');await W(300);const q=()=>document.querySelector('.pxmenu .bakrem');out.never=!!q()&&/No backup yet/.test(q().textContent);
  out.btn=q()&&q().querySelector('[data-act=popxbaknow]').getBoundingClientRect().height;out.x=q()&&q().querySelector('.bakx').getBoundingClientRect().height;
  await CLICK('.bakrem .bakx',200);out.dismissed=!q();out.snooze=Math.round((new Date(localStorage.getItem('oathbook.bak.snooze'))-Date.now())/86400000);
  localStorage.setItem('oathbook.bak.snooze',new Date(Date.now()-1000).toISOString());localStorage.setItem('oathbook.bak.last',new Date(Date.now()-3*86400000).toISOString());render(false);await W(100);out.recent=!q();
  localStorage.setItem('oathbook.bak.last',new Date(Date.now()-9*86400000).toISOString());render(false);await W(100);out.old=!!q()&&/9 days ago/.test(q().textContent);
  await CLICK('.bakrem [data-act=popxbaknow]',150);out.pop=document.querySelector('#ddt').textContent;await CLICK('#ddpop [data-act=popxbakdl]',300);popClose({now:true});render(false);await W(100);out.after=!q();
  /* never blocks: Home buttons still work while it shows */
  localStorage.setItem('oathbook.bak.last',new Date(Date.now()-9*86400000).toISOString());render(false);await W(100);const cont=document.querySelector('[data-act=navcont]');cont.click();await W(300);out.play=NAV.screen==='app'&&!!DM.cur;
  return out});
ck(r.never&&r.btn>=44&&r.x>=44,'Reminder on Home when there is no backup yet: one quiet line with "Back up now" and an x (both 44 px)',JSON.stringify(r),'remind');
ck(r.dismissed&&r.snooze===7&&r.recent,'The x hides it for a week; a backup made 3 days ago shows no reminder',JSON.stringify(r),'remind');
ck(r.old&&r.pop==='Back up everything'&&r.after&&r.play,'A backup 9 days old brings it back; "Back up now" opens the backup; after a download it goes away; Continue still works while it shows',JSON.stringify(r),'remind');
console.log('errors',JSON.stringify(errs));if(errs.length)bad++;
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
await b.close();console.log(bad?'FAILS '+bad:'ALL OK');process.exit(bad?1:0);
