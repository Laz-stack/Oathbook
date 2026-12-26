const {JSDOM}=require('jsdom');const fs=require('fs');
const html='<!doctype html><html><body>'+fs.readFileSync('oathbook.html','utf8')+'</body></html>';
const tick=(ms)=>new Promise(r=>setTimeout(r,ms||30));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
function mk(){
  const errs=[];let w;
  const sample=async()=>({text:''});
  sample.json=async p=>{await new Promise(r=>setTimeout(r,5));
    if(p.includes('running COMBAT')){const c=w.eval('DM').cur;return {narration:'Steel rings.',enemies:c.combat?c.combat.foes.filter(f=>f.status==='active').map(f=>({id:f.id,action:'hold'})):[],end_combat:null,summary:'fight'}}
    if(p.includes('Begin the campaign'))return {narration:'Rats pour from the sewer grate!',roll:null,combat:{terrain:'dungeon',enemies:[{type:'giant rat'},{type:'giant rat'}]},changes:[{op:'location',name:'Old Sewers'}],suggestions:[],summary:'s'};
    return {narration:'ok',roll:null,changes:[],suggestions:['Look'],summary:'s'}};
  const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(win){win.OATH_TEST_FIXED_ENEMIES=true;w=win;win.scrollTo=()=>{};win.addEventListener('error',e=>errs.push(e.message));if(!win.crypto)win.crypto=require('crypto').webcrypto;win.claude={use:async n=>n==='sample'?sample:null}}});
  return {w:dom.window,E:s=>dom.window.eval(s),d:dom.window.document,errs};
}
(async()=>{
const {w,E,d,errs}=mk();const click=sel=>{const el=d.querySelector(sel);if(!el)throw new Error('missing '+sel);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
const txt=()=>d.body.textContent;
/* the system back press arrives as a 'popstate' event a moment later (later still when the machine is busy): wait for the expected result, up to 2 s */
const back=async cond=>{w.history.back();for(let g=0;g<100&&!cond();g++)await tick(20)};
await tick(80);
// 1 title -> home
ok(d.querySelector('.title')&&E('NAV.key')==='title','title screen first');
click('.title');
ok(d.querySelector('.pxhome')&&E('NAV.key')==='home','tap skips to home');
ok(/Oathbook/.test(d.querySelector('.pxname').textContent)&&d.querySelector('#pxscene.on canvas.pxspr')&&d.body.classList.contains('pxonhome'),'name and campfire scene');
const labels=[...d.querySelectorAll('.pxmenu .px-btn')].map(b=>(b.querySelector('.px-label')||b.querySelector('span')).childNodes[0].textContent).join('|');
ok(labels==='Continue|New Campaign|Create Hero|Library|Settings|Help','six buttons: '+labels);
ok(d.querySelector('.pxcont').disabled,'Continue disabled with no campaigns');
ok(!d.querySelector('#ntop').innerHTML,'no top bar on home');
// 2 settings
click('[data-act=navsettings]');
ok(E('NAV.key')==='settings'&&d.querySelector('.ntop h1').textContent==='Settings','settings has top bar');
click('[data-act=navtheme][data-v=dark]');ok(d.documentElement.getAttribute('data-theme')==='dark'&&w.localStorage.getItem('oathbook.theme')==='dark','dark theme');
click('[data-act=navtheme][data-v=light]');ok(d.documentElement.getAttribute('data-theme')==='light','light theme');
click('[data-act=navtheme][data-v=auto]');ok(!d.documentElement.hasAttribute('data-theme'),'auto theme');
click('[data-act=navtext][data-v="1.3"]');ok(d.documentElement.style.getPropertyValue('--ts')==='1.3','text size');
click('[data-act=navtext][data-v="1"]');
click('[data-act=navanim][data-v=off]');ok(E('VIS.anim')===false&&d.body.classList.contains('noanim')&&w.localStorage.getItem('oathbook.anim')==='off','animations off');
click('[data-act=navanim][data-v=on]');ok(E('VIS.anim')===true&&!d.body.classList.contains('noanim'),'animations on');
click('[data-act=navback]');ok(E('NAV.key')==='home','Back from settings -> home');
click('[data-act=navhelp]');ok(/How to play/.test(txt())&&d.querySelectorAll('.pxtopic').length===6,'help topics');click('[data-k=h_play]');ok(d.querySelector('#ddpop')&&/Start/.test(d.querySelector('#ddpop').textContent),'help topic opens a popup');click('#ddpop [data-popclose]');ok(!d.querySelector('#ddpop'),'help popup closes');
click('[data-act=navhome]');ok(E('NAV.key')==='home','Home button from help');
// 4 empty states
click('[data-act=navnew]');
ok(E('NAV.key')==='setup'&&/no characters yet/i.test(txt())&&d.querySelector('[data-act=navcreate]'),'new campaign: no characters message + Create button');
ok(d.querySelector('.ntop h1').textContent==='Campaigns'&&d.querySelectorAll('.ntabs .segb').length===2,'campaign tabs');
click('[data-act=navcreate]');ok(E('NAV.key')==='create'&&d.querySelector('.ntop h1').textContent==='Create Character','goes to creator');
click('[data-act=navback]');ok(E('NAV.key')==='setup','Back returns to campaign setup');
click('[data-act=navhome]');ok(E('NAV.key')==='home','Home');
click('[data-act=navlib]');ok(E('NAV.key')==='library'&&/No heroes yet/.test(d.querySelector('.pxempty')&&d.querySelector('.pxempty').textContent),'library friendly empty message');
click('[data-act=navback]');ok(E('NAV.key')==='home','Back from library -> home');
// 3 character + campaign
E('RND.keep=false;RND.locks={0:true,1:true};S.race="human";resetRace();S.cls="fighter";resetClass();rndAll();RND.locks={};S.d.name="Mira"');await tick(60);
await E('libSave(false)');await tick(30);
ok(E('LIB.items.length')===1,'character saved');
ok(/1 saved/.test(d.querySelector('[data-act=navlib]').textContent),'home shows 1 saved');
click('[data-act=navnew]');click('[data-act=dmstart]');await tick(150);
ok(E('NAV.key')==='play'&&E('!!DM.cur.combat'),'campaign started in combat');
ok(!d.querySelector('.ntop'),'play uses its own top bar');
const pos0=E('JSON.stringify(DM.cur.combat.foes.map(f=>[f.x,f.y,f.hp]))'),cb0=E('DM.cur.combat.round');
// exit mid-combat
click('[data-act=navexit]');
ok(d.querySelector('.nmod')&&/Leave the battle/.test(d.querySelector('.nmod').textContent),'confirm before leaving combat');
click('[data-act=navmodalno]');ok(!d.querySelector('.nmod')&&E('NAV.key')==='play'&&E('!!DM.cur'),'Stay keeps the fight');
click('.pxtbtn.round');ok(d.querySelector('.topbar [data-act=navexit]'),'Save and exit to Home is in the top bar');
click('[data-act=navexit]');ok(d.querySelector('.nmod'),'drawer exit also asks');
click('[data-act=navmodalyes]');await tick(80);
ok(E('NAV.key')==='home'&&E('DM.cur')===null,'saved and exited to Home');
ok(E('DM.list.length')===1&&E('!!DM.list[0].combat'),'campaign still holds combat state');
const cont=d.querySelector('.pxcont');
ok(!cont.disabled&&/Mira/.test(cont.textContent)&&/LV 1/.test(cont.textContent)&&/Old Sewers/.test(cont.textContent),'Continue shows name + location: '+cont.textContent.replace(/\s+/g,' '));
click('[data-act=navcont]');
ok(E('NAV.key')==='play'&&E('JSON.stringify(DM.cur.combat.foes.map(f=>[f.x,f.y,f.hp]))')===pos0&&E('DM.cur.combat.round')===cb0,'Continue restores the same fight');
// non-combat exit is immediate
E('DM.cur.combat=null;render(false)');click('[data-act=navexit]');await tick(60);
ok(E('NAV.key')==='home'&&!d.querySelector('.nmod'),'no confirm outside combat');
// campaign list
click('[data-act=navnew]');click('.ntabs [data-act=dmback]');
const row=d.querySelector('.pxcc').textContent;
ok(E('NAV.key')==='camps'&&/Mira/.test(row)&&/Level 1/.test(row)&&/Old Sewers/.test(row),'list row: '+row.replace(/\s+/g,' ').slice(0,140));
click('.pxcc');ok(d.querySelector('#ddpop')&&/Last played/.test(d.querySelector('#ddpop').textContent),'tap opens the campaign popup');click('#ddpop [data-act=dmdel]');ok(/cannot be undone/.test(d.querySelector('#ddpop').textContent),'delete asks');click('#ddpop [data-act=dmcancel]');ok(E('DM.list.length')===1,'cancel keeps it');click('#ddpop [data-popclose]');ok(!d.querySelector('#ddpop'),'popup closes');
click('.ntabs [data-act=dmnew]');ok(E('NAV.key')==='setup','switch to new campaign tab');
// history / Android back
click('[data-act=navhome]');await tick(60);click('[data-act=navsettings]');
ok(E('NAV.armed')===true,'history armed on sub screen');
await back(()=>E('NAV.key')==='home');
ok(E('NAV.key')==='home','system back from settings -> home');
await tick(40);click('[data-act=navnew]');E('S.view="create";render(true)');
await back(()=>E('NAV.key')==='setup');ok(E('NAV.key')==='setup','system back one screen: create -> setup');
await back(()=>E('NAV.key')==='home');ok(E('NAV.key')==='home','system back again -> home');
// system back in combat asks
await tick(60);click('[data-act=navcont]');E('DM.cur.combat||cbBegin(DM.cur,{terrain:"cave",enemies:[{type:"giant rat"}]});render(false)');
await back(()=>d.querySelector('.nmod'));
ok(d.querySelector('.nmod')&&E('NAV.key')==='play','system back in combat asks first');
click('[data-act=navmodalno]');
await back(()=>d.querySelector('.nmod'));ok(d.querySelector('.nmod'),'asks again');
click('[data-act=navmodalyes]');await tick(80);ok(E('NAV.key')==='home','then exits');
// clear data
click('[data-act=navsettings]');
click('[data-act=navclear][data-v=all]');ok(d.querySelector('.nmod')&&/cannot be undone/.test(d.querySelector('.nmod').textContent),'clear asks first');
click('[data-act=navmodalno]');ok(E('DM.list.length')===1&&E('LIB.items.length')===1,'cancel keeps data');
click('[data-act=navclear][data-v=all]');click('[data-act=navmodalyes]');await tick(120);
ok(E('DM.list.length')===0&&E('LIB.items.length')===0&&/Deleted 1 character and 1 campaign/.test(txt()),'cleared: '+(/Deleted[^.]*\./.exec(txt())||[''])[0]);
click('[data-act=navhome]');ok(d.querySelector('.pxcont').disabled,'Continue disabled again');
console.log('errors',errs,'fails',fails);
process.exit(fails?1:0);
})();
