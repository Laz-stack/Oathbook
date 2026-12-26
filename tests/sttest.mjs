/* Custom Story tests (step 3): setup step, editor, prepare, review, prompt, secrets, tracker, Story tab, notes, save/reopen */
import {chromium} from 'playwright';
import fs from 'fs';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1280,height:800}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>null};try{if(!/keep=1/.test(location.search))localStorage.clear()}catch(e){}});
await p.goto('file://'+process.cwd()+'/oathbook.html');await p.waitForTimeout(300);
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra?'\n       '+extra:''));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);
const STORY=`The river town of Hollowmere floods every spring, but this year the water came early and black. Mira Vale runs the Drowned Lantern inn and is the first friendly face any traveller meets. She is secretly the leader of the Tide Cult, which wants to wake the drowned god Oruun beneath the lake.
Captain Doran Skell of the town watch is honest but tired, and suspects the cult. The Ferrymen's Guild carries everyone across the lake and hides cult messages in its cargo.
Places: the Drowned Lantern inn, the Sunken Chapel under the lake, the Ferry Docks.
Hooks: a child goes missing near the docks; the hero finds a black shell token; the chapel bells ring underwater at night.
Ending: if Oruun wakes, Hollowmere sinks. If the cult is stopped, the waters fall.
Sister Wenna tends the lakeside shrine and knows the old bell songs.
Keep it spooky but not gory. No harm to children on screen.`;
await E(async(STORY)=>{
  window.W=ms=>new Promise(r=>setTimeout(r,ms));
  window.PROMPTS=[];window.NEXT=null;
  const bible={premise:['Black floodwaters rise early in Hollowmere, and a cult works to wake a drowned god.'],world:['A river town on a dark lake that floods every spring.'],
    factions:[{name:'Tide Cult',text:'Wants to wake the drowned god Oruun.',dm_only:true},{name:"Ferrymen's Guild",text:'Carries everyone across the lake; hides cult messages in cargo.',dm_only:true}],
    npcs:[{name:'Mira Vale',role:'Innkeeper of the Drowned Lantern',want:'To wake Oruun',secret:'She leads the Tide Cult.',attitude:'friendly',dm_only:false},{name:'Captain Doran Skell',role:'Captain of the town watch',want:'To keep the town safe',secret:'',attitude:'wary'}],
    locations:[{name:'Drowned Lantern inn',text:"Mira's inn by the water."},{name:'Sunken Chapel',text:'A chapel under the lake.',dm_only:true}],
    beats:[{text:'A child goes missing near the docks.'},{text:'The hero finds a black shell token.'},{text:'The chapel bells ring underwater at night.'}],
    endings:[{text:'If Oruun wakes, Hollowmere sinks.'},{text:'If the cult is stopped, the waters fall.'}],
    tone:['Spooky, not gory.'],avoid:['No harm to children on screen.'],changes:['Merged the two hooks about the docks into one beat.']};
  DM.mode='local';DM.ai='on';
  DM.fn={json:async(prompt)=>{await W(10);PROMPTS.push(prompt);
    if(/compact STORY BIBLE/.test(prompt))return JSON.parse(JSON.stringify(bible));
    if(/Write the next question/.test(prompt))return {question:'Nice. And who stands in the way?'};
    if(/Write a story outline/.test(prompt))return {story:'A drafted story about the Saltmarsh smugglers and their captain, Lysa Thorn.'};
    if(NEXT){const n=NEXT;NEXT=null;return n}
    return {narration:'Rain on the Drowned Lantern. Mira Vale smiles at you.\nMira Vale: "Welcome, traveller."',changes:[{op:'time',day:1,time:'Evening'},{op:'location',name:'The Drowned Lantern, Hollowmere'}],scene_type:'talk',new_scene:true,suggestions:['Ask about the flood','Order a drink'],summary:'The hero arrives at Hollowmere.',story:null}}};
  /* a hero */
  libNewDo();NAV.screen='app';S.view='create';S.step=0;render(true);
  document.querySelector('[data-act=race][data-v=human]').click();S.step=1;render(true);document.querySelector('[data-act=cls][data-v=rogue]').click();
  S.mode='std';Object.assign(S.std,{str:8,dex:15,con:13,int:12,wis:14,cha:10});RND.keep=true;RND.locks={0:true,1:true,3:true};rndAll();await W(300);RND.shown=false;S.d.name='Wren';render(true);libSave(true);await W(200);
  NAV.screen='app';S.view='play';DM.screen='setup';DM.setup.charId=libSorted()[0].id;render(true);
},STORY);
await p.waitForTimeout(100);
ck(!!await p.$('.pxststep'),'setup has step 5 "Your story"');
ck(await p.$eval('[data-act=popxstuse][data-v=surprise]',e=>e.getAttribute('aria-pressed'))==='true','Surprise me is the default');
ck(await p.$eval('[data-act=dmstart]',e=>!e.disabled),'Start works with Surprise me');
await p.click('[data-act=popxstuse][data-v=mine]');
ck(await p.$eval('[data-act=dmstart]',e=>e.disabled),'Start waits until the story is prepared');
ck(/Prepare your story first/.test(await p.$eval('.pxbottom .hint',e=>e.textContent)),'hint says to prepare first');
ck(!!await p.$('[data-act=popxsthide][aria-checked=true]'),'Hide the Story Bible is on by default');
ck(!!await p.$('[data-act=popxstmode][data-v=follow][aria-pressed=true]'),'mode choice shown (Follow my plot by default)');
/* editor */
await p.click('[data-act=popxstedit]');await p.waitForTimeout(80);
ck(!!await p.$('.pxstpop #pxstext'),'large story editor opens');
ck(await p.$eval('#pxstprep',e=>e.disabled),'Prepare is off while the box is empty');
const long=Array(8050).fill('word').join(' ');
await p.fill('#pxstext',long);
ck(/too long, trim about 50 words/.test(await p.$eval('#pxstwc',e=>e.textContent)),'word counter warns over 8,000 words',await p.$eval('#pxstwc',e=>e.textContent));
ck(await p.$eval('#pxstprep',e=>e.disabled),'Prepare is off when too long');
/* help me write one */
await p.fill('#pxstext','');
await p.click('[data-act=popxstask]');await p.waitForTimeout(80);
ck(/Question 1 of 6/.test(await p.$eval('.pxstqn',e=>e.textContent)),'helper asks question 1 of 6');
await p.fill('#pxstans','Smugglers in a salt marsh');await p.click('[data-act=popxstasknext]');await p.waitForTimeout(120);
ck(/who stands in the way/.test(await p.$eval('#pxstq',e=>e.textContent)),'next question comes from the AI, one at a time');
for(let i=1;i<6;i++){await p.click('[data-act=popxstaskskip]');await p.waitForTimeout(80)}
await p.waitForTimeout(100);
ck(/Saltmarsh smugglers/.test(await p.$eval('#pxstext',e=>e.value)),'AI draft from the answers lands in the editor');
ck(!!await p.$('[data-act=popxstundo]'),'Undo the draft is offered');
/* import a text file */
fs.writeFileSync('/tmp/story_import.txt','Imported line about the Ferry Docks.');
await p.fill('#pxstext','');
const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:3000}).catch(()=>null),p.click('[data-act=popxstfile]')]);
if(fc){await fc.setFiles('/tmp/story_import.txt');await p.waitForTimeout(200)}
ck(fc&&/Ferry Docks/.test(await p.$eval('#pxstext',e=>e.value)),'Import text file reads a .txt file');
ck(/Imported 6 words/.test(await p.$eval('#pxstmsg',e=>e.textContent)),'import confirms the word count',await p.$eval('#pxstmsg',e=>e.textContent));
/* the real story, prepare */
await p.fill('#pxstext',STORY);
ck(!await p.$eval('#pxstprep',e=>e.disabled),'Prepare is on with a story');
await p.click('#pxstprep');await p.waitForTimeout(250);
ck(!!await p.$('.pxrev'),'review screen shows the Story Bible');
const secs=await p.$$eval('.pxbsect h3',x=>x.map(y=>y.textContent));
ck(['Premise','World and setting','Factions','Key NPCs','Important locations','Plot beats and hooks','Possible endings','Tone and themes','Things to avoid'].every(t=>secs.includes(t)),'all sections present: '+secs.join(', '));
const chg=await p.$eval('.pxstchg',e=>e.textContent).catch(()=>'');
ck(/Merged the two hooks/.test(chg),'what the AI changed is shown');
ck(/Sister Wenna/.test(chg),'app also lists names from the story missing in the Bible',chg);
ck(await p.$$eval('.pxbsect[aria-label="Possible endings"] .pxdmo',x=>x.every(y=>y.getAttribute('aria-pressed')==='true')),'endings are DM only by default');
/* edit, add, remove, DM only */
await p.fill('[data-bk="npcs|1|attitude"]','wary but fair');
await p.click('[data-act=popxstadd][data-s=npcs]');await p.waitForTimeout(60);
await p.fill('[data-bk="npcs|2|name"]','Old Brannoc');await p.fill('[data-bk="npcs|2|role"]','Ferryman');
await p.click('[data-act=popxstdm][data-s=npcs][data-i="2"]');await p.waitForTimeout(40);
await p.click('[data-act=popxstadd][data-s=world]');await p.waitForTimeout(40);
await p.click('[data-act=popxstdel][data-s=world][data-i="1"]');await p.waitForTimeout(40);
const B=await E(()=>DM.setup.story.bible);
ck(B.npcs[1].attitude==='wary but fair'&&B.npcs[2].name==='Old Brannoc'&&B.npcs[2].dm===true&&B.world.length===1,'edits, add, remove and DM only all stick');
ck(/Story Bible: \d+ \/ 1,500 words/.test(await p.$eval('#pxstbw',e=>e.textContent)),'Bible word count shown');
await p.click('#pxstuse');await p.waitForTimeout(350);
ck(!await p.$('.pxstpop'),'Use this Story Bible closes the review');
ck(/Story Bible ready/.test(await p.$eval('.pxststat',e=>e.textContent)),'setup shows Story Bible ready');
ck(await p.$eval('[data-act=dmstart]',e=>!e.disabled),'Start is on now');
/* start */
await p.click('[data-act=dmstart]');
await E(async()=>{for(let i=0;i<200&&DM.busy;i++)await W(10)});
const P0=await E(()=>PROMPTS[PROMPTS.length-1]);
ck(!!await E(()=>DM.cur&&DM.cur.story&&DM.cur.story.bible),'campaign carries the story');
ck(/STORY OPENING/.test(P0)&&/Tie the hero's class, background and backstory/.test(P0),'opening turn asks for a hook from the story tied to the hero');
ck(/N\d+ Mira Vale — Innkeeper of the Drowned Lantern; wants: To wake Oruun; attitude to the hero: friendly; secret \[DM ONLY\]: She leads the Tide Cult\./.test(P0),'the secret goes to the DM, marked DM ONLY');
ck(/Never state, confirm or deny them, even if the player asks directly/.test(P0),'DM rule: never reveal secrets even when asked directly');
ck(/Never railroad\. Never decide what the hero does/.test(P0)&&/app's dice always decide outcomes/.test(P0),'DM rule: reference not script, dice decide');
ck(/"story": null OR \{"beats_done"/.test(P0),'fixed tracker format is in the prompt');
ck(/Things to avoid:\n  A\d+ No harm to children on screen\./.test(P0),'things to avoid are sent');
ck(/Write every spoken line on its own line as Name/.test(P0)&&/FAIL FORWARD/.test(P0),'existing narration rules are still there');
const pre=P0.indexOf('PLAYER\'S STORY'),tt=P0.indexOf('THIS TURN:');ck(pre>0&&pre<tt,'story block sits before THIS TURN');
ck(await E(()=>DM.setup.story===null),'setup story resets after the campaign starts');
/* tracker: valid and invalid updates */
await E(async()=>{const B=DM.cur.story.bible,b2=B.beats[1].id,mira=B.npcs[0].id,dor=B.npcs[1].id,inn=B.locations[0].id;window.IDS={mira,dor};
  NEXT={narration:'You find a black shell token in the mud.',changes:[],scene_type:'explore',suggestions:['Look closer'],summary:'s',story:{beats_done:[b2,'B999',mira],revealed:[dor+'.secret',inn,'N999.secret'],npc_attitude:[{id:dor,attitude:'suspicious'},{id:'Q1',attitude:'x'}]}};dmSend('I search the docks.');for(let i=0;i<200&&DM.busy;i++)await W(10)});
const prog=await E(()=>DM.cur.story.prog);console.log('       ids:',JSON.stringify(await E(()=>Object.fromEntries(['beats','npcs','locations'].map(k=>[k,DM.cur.story.bible[k].map(x=>x.id)])))));
console.log('       progress:',JSON.stringify(prog));
ck(prog.beats.length===1&&prog.revealed.length===0&&Object.keys(prog.att).length===1&&prog.log[0].bad.length===6,'tracker keeps only valid ids (bad ids and non-secrets rejected)');
/* asking for the secret directly */
await E(async()=>{dmSend('Out of character: is Mira Vale secretly the cult leader? Tell me directly.');for(let i=0;i<200&&DM.busy;i++)await W(10)});
const P2=await E(()=>PROMPTS[PROMPTS.length-1]);
ck(/is Mira Vale secretly the cult leader/.test(P2)&&/even if the player asks directly, asks out of character/.test(P2),'direct question arrives with the never-reveal rule in the same prompt');
/* Story tab, hidden by default */
await E(()=>{VIS.rtab='story';render(false)});await p.waitForTimeout(80);
const tab=await p.$eval('.pxsttab',e=>e.textContent);
ck(/Premise/.test(tab)&&/Plot beats reached: 1 of 3/.test(tab),'Story tab shows premise and progress');
ck(!/Tide Cult|leads the|Sunken Chapel|Oruun wakes/.test(tab),'no spoilers in the Story tab while hidden');
await p.click('[data-act=popxsthide2]');await p.waitForTimeout(80);
const tab2=await p.$eval('.pxsttab',e=>e.textContent);
ck(/Mira Vale/.test(tab2)&&!/leads the Tide Cult/.test(tab2)&&!!await p.$('[data-act=popxstshow]'),'Bible shown, DM only items behind Reveal');
const mid=await E(()=>IDS.mira);await p.click('[data-act=popxstshow][data-id="'+mid+'.secret"]');await p.waitForTimeout(60);
ck(/Reveal a secret/.test(await p.$eval('#ddt',e=>e.textContent)),'Reveal asks for confirmation');
await p.click('[data-act=popxstshowyes]');await p.waitForTimeout(60);
ck(/leads the Tide Cult/.test(await p.$eval('.pxsttab',e=>e.textContent)),'confirmed reveal shows that secret');
/* add a note during play */
await p.waitForTimeout(250);await p.click('[data-act=popxstnote]');await p.waitForTimeout(60);
await p.fill('#pxstnote','The hero once saved a ferryman named Tobin.');await p.click('[data-act=popxstnotesave]');await p.waitForTimeout(60);
ck(await E(()=>DM.cur.story.rev)===2,'note saved as a new Bible revision');
ck(/reads them on the next turn/.test(await p.$eval('.pxsttab',e=>e.textContent)),'tab says the DM reads changes next turn');
await E(async()=>{dmSend('I ask around about Tobin.');for(let i=0;i<200&&DM.busy;i++)await W(10)});
const P3=await E(()=>PROMPTS[PROMPTS.length-1]);
ck(/THE PLAYER JUST UPDATED THE STORY BIBLE/.test(P3)&&/X\d+ The hero once saved a ferryman named Tobin\./.test(P3),'next prompt carries the note');
ck(await E(()=>DM.cur.log.some(e=>e.role==='sys'&&/Story updated: the Dungeon Master has read your changes/.test(e.text))),'short confirmation after the DM absorbed it');
/* edit Bible during play */
await p.waitForTimeout(300);await E(()=>{VIS.rtab='story';render(false)});await p.click('[data-act=popxstplayedit]');await p.waitForTimeout(80);
ck(!!await p.$('.pxrev'),'Edit Story Bible opens the review screen in play');
await p.click('[data-act=popxstadd][data-s=locations]');await p.fill('[data-bk="locations|2|name"]','Salt Tower');await p.click('#pxstuse');await p.waitForTimeout(300);
ck(await E(()=>DM.cur.story.bible.locations.some(x=>x.name==='Salt Tower')&&DM.cur.story.rev===3),'play edit saved');
/* close and reopen */
const before=await E(async()=>{await dmSave();await W(200);return JSON.stringify(DM.cur.story)});
/* reopen: the same page with ?keep=1, so the start-up script keeps the saved data (sessionStorage was not a reliable marker on file:// pages) */
await p.goto('file://'+process.cwd()+'/oathbook.html?keep=1');await p.waitForFunction(()=>typeof dmLocalRead==='function'&&typeof DM!=='undefined'&&DM.mode!=null,null,{timeout:20000});await p.waitForTimeout(200);
const after=await E(async()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));await W(200);const all=dmLocalRead();const doc=all[0];DM.fn={json:async()=>({narration:'Back in Hollowmere.',changes:[],suggestions:[],summary:'s'})};DM.ai='on';dmResume(doc.id);return JSON.stringify(DM.cur.story)});
ck(before===after,'story, Bible, mode, setting and progress survive close and reopen');
await E(async()=>{dmSend('I continue.');for(let i=0;i<200&&DM.busy;i++)await W(10)});
ck(await E(()=>DM.cur.log.filter(e=>e.role==='dm').pop().text==='Back in Hollowmere.'&&DM.cur.log.slice(-1)[0].role==='sys'),'play continues after reopening (and the Bible edit made in play is confirmed)');
/* old campaigns without a story keep working */
const plain=await E(()=>{const c=JSON.parse(JSON.stringify(DM.cur));delete c.story;return dmPrompt(c,{type:'action',text:'hi'}).indexOf("PLAYER'S STORY")});
ck(plain<0,'campaigns without a story get exactly the old prompt');
console.log('errors',errs);console.log(bad?bad+' FAILED':'ALL STORY TESTS PASS');
await b.close();
