const {JSDOM}=require('jsdom');const fs=require('fs');
const html='<!doctype html><html><body>'+fs.readFileSync('oathbook.html','utf8')+'</body></html>';
const tick=(ms)=>new Promise(r=>setTimeout(r,ms||30));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];let w;
const sample=async()=>({text:''});
sample.json=async p=>{await new Promise(r=>setTimeout(r,5));return {narration:'You arrive at the gate.',roll:null,changes:[{op:'location',name:'Old Gate'}],suggestions:['Look'],summary:'s'}};
const store={};
const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(win){win.OATH_TEST_FIXED_ENEMIES=true;w=win;win.scrollTo=()=>{};win.addEventListener('error',e=>errs.push(e.message));if(!win.crypto)win.crypto=require('crypto').webcrypto;win.claude={use:async n=>n==='sample'?sample:null}}});
const d=dom.window.document,E=s=>dom.window.eval(s);
const click=sel=>{const el=d.querySelector(sel);if(!el)throw new Error('missing '+sel);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
(async()=>{
await tick(100);click('.title');
// make and save a hero
E('RND.keep=false;RND.locks={0:true,1:true};S.race="human";resetRace();S.cls="fighter";resetClass();rndAll();RND.locks={};S.d.name="Mira"');await tick(60);
await E('libSave(false)');await tick(30);
ok(E('LIB.items.length')===1,'saved a hero');
// library screen
click('[data-act=navlib]');
ok(d.body.classList.contains('pxscr')&&d.querySelectorAll('.pxcc').length===1,'library shows one card');
ok(/Mira/.test(d.querySelector('.pxcc').textContent)&&/Level 1/.test(d.querySelector('.pxcc').textContent)&&d.querySelector('.pxcc .px-hp'),'card: name, level, HP bar');
ok(d.querySelector('[data-act=libimport]')&&/Import JSON/.test(d.querySelector('[data-act=libimport]').textContent),'Import JSON button in header row');
// card popup
click('.pxcc');
ok(d.querySelector('#ddpop')&&d.querySelector('#ddpop [data-act=libopen]')&&d.querySelector('#ddpop [data-act=libcopy]')&&d.querySelector('#ddpop [data-act=libdel]'),'card popup has Open, Copy JSON, Delete');
ok(/HP/.test(d.querySelector('#ddpop').textContent)&&/Level 1/.test(d.querySelector('#ddpop').textContent),'popup has a summary');
// copy json (clipboard missing in jsdom -> text box shown)
click('#ddpop [data-act=libcopy]');await tick(60);
ok(d.querySelector('#ddpop #copybox')&&/"app": "Oathbook"/.test(d.querySelector('#copybox').value),'Copy JSON falls back to a text box in the popup');
const exported=d.querySelector('#copybox').value;
// delete with confirm, cancel then confirm
click('#ddpop [data-act=libdel]');ok(/cannot be undone/.test(d.querySelector('#ddpop').textContent)&&d.querySelector('#ddpop [data-act=libdelyes]'),'delete asks first');
click('#ddpop [data-act=libcancel]');ok(E('LIB.items.length')===1&&d.querySelector('#ddpop [data-act=libopen]'),'cancel keeps the hero');
click('#ddpop [data-act=libdel]');click('#ddpop [data-act=libdelyes]');await tick(80);
ok(E('LIB.items.length')===0&&!d.querySelector('#ddpop')&&d.querySelector('.pxempty'),'delete removes it, popup closes, empty state shows');
ok(/No heroes yet/.test(d.querySelector('.pxempty').textContent)&&d.querySelector('.pxempty [data-act=navcreate]'),'empty state: text and Create Character button');
// import: bad text shows an error in the popup, good text imports
click('[data-act=libimport]');ok(d.querySelector('#ddpop #imptext'),'Import opens a popup with a paste box');
d.querySelector('#imptext').value='{nope';d.querySelector('#imptext').dispatchEvent(new w.Event('input',{bubbles:true}));
click('#ddpop [data-act=libpasteimport]');await tick(40);
ok(/not valid JSON/.test(d.querySelector('#ddpop').textContent),'bad JSON error is shown in the popup');
d.querySelector('#imptext').value=exported;d.querySelector('#imptext').dispatchEvent(new w.Event('input',{bubbles:true}));
click('#ddpop [data-act=libpasteimport]');await tick(80);
ok(E('LIB.items.length')===1&&/Imported "Mira"/.test(d.querySelector('#ddpop').textContent),'good JSON imports and says so');
ok(d.querySelector('#ddpop [data-act=libopen]'),'popup offers Open it');
click('#ddpop [data-popclose]');ok(!d.querySelector('#ddpop')&&E('LIB.showPaste')===false,'Close closes the import popup');
// open from the card popup
click('.pxcc');click('#ddpop [data-act=libopen]');
if(E('LIB.confirm&&LIB.confirm.type')==='open'){ok(/replaces the character you are editing/.test(d.querySelector('#ddpop').textContent),'unsaved work: asks before opening, inside the popup');click('#ddpop [data-act=libopenyes]')}
ok(E('S.view')==='sheet'&&!d.querySelector('#ddpop')&&E('S.d.name')==='Mira','Open loads the hero on the sheet and closes the popup');
// campaign: setup, start, list, resume, delete
click('[data-act=navhome]');click('[data-act=navnew]');
ok(E('NAV.key')==='setup'&&d.querySelectorAll('.pxhc').length===1&&d.querySelectorAll('.pxsetgrid .pxopt').length===10&&d.querySelectorAll('.pxststep .pxopt').length===2,'setup: hero strip, 10 option tiles, and 2 story tiles');
ok(d.querySelector('.pxhc[aria-pressed=true]'),'first hero is preselected');
click('[data-act=dmtone][data-v=grim]');click('[data-act=dmsetting][data-v=forest]');click('[data-act=dmdiff][data-v=hard]');
ok(E('DM.setup.tone')==='grim'&&E('DM.setup.setting')==='forest'&&E('DM.setup.difficulty')==='hard','tiles change the same settings');
click('[data-k=cs_tone]');ok(d.querySelector('#ddpop')&&/Grim/.test(d.querySelector('#ddpop').textContent),'? explains the group');click('#ddpop [data-popclose]');
ok(d.querySelector('.pxbottom [data-act=dmback]')&&d.querySelector('.pxbottom [data-act=dmstart]'),'bottom bar: Back and Start');
click('[data-act=dmstart]');await tick(200);
ok(E('NAV.key')==='play'&&E('DM.cur.settings.tone')==='grim'&&E('DM.cur.state.loc')==='Old Gate','campaign started with the chosen settings');
click('[data-act=navexit]');await tick(60);
click('[data-act=navnew]');click('.ntabs [data-act=dmback]');
ok(E('NAV.key')==='camps'&&d.querySelectorAll('.pxcc').length===1&&/Old Gate/.test(d.querySelector('.pxcc').textContent),'campaign list card shows the location');
click('.pxcc');ok(/Old Gate/.test(d.querySelector('#ddpop').textContent)&&d.querySelector('#ddpop [data-act=dmresume]'),'campaign popup: summary and Resume');
click('#ddpop [data-act=dmresume]');await tick(40);
ok(E('NAV.key')==='play'&&!d.querySelector('#ddpop'),'Resume goes back into the game');
click('[data-act=navexit]');await tick(60);click('[data-act=navnew]');click('.ntabs [data-act=dmback]');
click('.pxcc');click('#ddpop [data-act=dmdel]');ok(/cannot be undone/.test(d.querySelector('#ddpop').textContent),'campaign delete asks');
click('#ddpop [data-act=dmdelyes]');await tick(80);
ok(E('DM.list.length')===0&&!d.querySelector('#ddpop')&&/No campaigns yet/.test(d.querySelector('.pxempty').textContent),'deleted: empty state "No campaigns yet"');
// settings
click('[data-act=navhome]');click('[data-act=navsettings]');
ok(d.body.classList.contains('pxscr')&&d.querySelectorAll('.pxsw').length===4&&d.querySelectorAll('.pxrc .seg').length===3,'settings: switches and segmented controls');
click('[data-act=popxcalm]');ok(d.documentElement.hasAttribute('data-calm')&&E('NAV.calm')===true,'Calm colors on');click('[data-act=popxcalm]');ok(!d.documentElement.hasAttribute('data-calm'),'Calm colors off');
click('[data-act=popxtype]');ok(E('VIS.typing')===false,'typing effect off');click('[data-act=popxtype]');ok(E('VIS.typing')===true,'typing effect on');
click('[data-act=popxtspeed][data-v=fast]');ok(E('VIS.tspeed')==='fast','typing speed');click('[data-act=popxtspeed][data-v=normal]');
const a0=E('VIS.anim');click('[data-act=navanim]');ok(E('VIS.anim')===!a0&&d.querySelector('[data-act=navanim]').getAttribute('aria-checked')===String(!a0),'animations switch');
click('[data-act=navfont]');ok(E('NAV.font')==='plain'&&d.documentElement.getAttribute('data-font')==='plain','plain font switch');click('[data-act=navfont]');ok(E('NAV.font')==='pixel','plain font off again');
click('[data-act=navtext][data-v="1.15"]');ok(E('NAV.text')==='1.15','text size');click('[data-act=navtext][data-v="1"]');
click('[data-act=navtheme][data-v=light]');ok(d.documentElement.getAttribute('data-theme')==='light','theme');click('[data-act=navtheme][data-v=auto]');
click('[data-act=navclear][data-v=chars]');ok(d.querySelector('.nmod')&&/All 1 character in the library will be deleted/.test(d.querySelector('.nmod').textContent),'clear asks and names what goes');
click('[data-act=navmodalno]');ok(E('LIB.items.length')===1,'cancel keeps data');
click('[data-act=navclear][data-v=chars]');click('[data-act=navmodalyes]');await tick(120);
ok(E('LIB.items.length')===0,'clear characters works');
// help
click('[data-act=navhome]');click('[data-act=navhelp]');
ok(d.querySelectorAll('.pxtopic').length===6,'six help topics');
for(const k of ['h_create','h_play','h_dice','h_combat','h_save','h_ai']){click('[data-k='+k+']');ok(d.querySelector('#ddpop')&&d.querySelector('#ddpop .ddtext').textContent.length>80,'help popup '+k);click('#ddpop [data-popclose]')}
console.log('errors',JSON.stringify(errs),'fails',fails);
})().catch(e=>{console.log('CRASH',e.stack);process.exit(1)});
