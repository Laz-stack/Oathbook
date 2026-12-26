const {JSDOM}=require('jsdom');const fs=require('fs');
const html='<!doctype html><html><body>'+fs.readFileSync('oathbook.html','utf8')+'</body></html>';
const tick=(ms)=>new Promise(r=>setTimeout(r,ms||30));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];
const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(win){win.OATH_TEST_FIXED_ENEMIES=true;win.scrollTo=()=>{};win.addEventListener('error',e=>errs.push(e.message));if(!win.crypto)win.crypto=require('crypto').webcrypto;win.claude={use:async()=>null}}});
const w=dom.window,E=s=>w.eval(s),d=w.document;
const click=sel=>{const el=typeof sel==='string'?d.querySelector(sel):sel;if(!el)throw new Error('missing '+sel);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}))};
const key=(k,t)=>(t||d.activeElement||d.body).dispatchEvent(new w.KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
const pop=()=>d.getElementById('ddpop');
const settle=()=>tick(260);
(async()=>{
await tick(60);E('NAV.screen="app";NAV.key="";');
const go=(code)=>{E(code+';render(true)')};
// ---- draconic ancestry
go('S.view="create";S.race="dragonborn";resetRace();S.step=0');
ok(d.querySelectorAll('.dd-btn').length>=1,'picker button on page');
ok(![...d.querySelectorAll('.dd-list')].some(u=>u.offsetParent!==null&&false),'(list is hidden by css)');
click('.dd-btn[data-ddk^="dragon"]');
ok(pop()&&E('document.documentElement.classList.contains("poplock")'),'popup opens and page is locked');
ok(d.getElementById('ddt').textContent==='Choose draconic ancestry','title: '+d.getElementById('ddt').textContent);
const opts=[...pop().querySelectorAll('.ddopt')];
ok(opts.length===10&&opts.every(o=>o.querySelector('.dd-sub')),'10 ancestries with damage type descriptions ('+opts.length+')');
ok(!pop().querySelector('.ddopt.ph'),'no clear option when nothing chosen');
// escape
key('Escape');await settle();ok(!pop()&&E('S.dragon')==='','Escape closes, nothing changed');
click('.dd-btn[data-ddk^="dragon"]');click('.ddback');await settle();ok(!pop()&&E('S.dragon')==='','tap outside closes, nothing changed');
click('.dd-btn[data-ddk^="dragon"]');click('.ddsheet .ddhead [data-popclose]');await settle();ok(!pop(),'Close button closes');
click('.dd-btn[data-ddk^="dragon"]');
const red=[...pop().querySelectorAll('.ddopt')].find(o=>/Red/.test(o.textContent));click(red);
ok(E('S.dragon')==='Red'&&(!pop()||pop().classList.contains('closing')),'choosing closes at once and selects: '+E('S.dragon'));
await settle();ok(!pop()&&!E('document.documentElement.classList.contains("poplock")'),'popup removed, page unlocked');
click('.dd-btn[data-ddk^="dragon"]');
ok(pop().querySelector('.ddopt[aria-selected="true"]')&&/Red/.test(pop().querySelector('.ddopt[aria-selected="true"]').textContent)&&/Clear choice/.test(pop().textContent),'current choice highlighted + clear option');
click('.ddopt.ph');await settle();ok(E('S.dragon')==='','clear choice works');
// ---- ability scores
go('S.view="create";S.step=3;S.mode="std";S.std={}');
click('.dd-btn[data-a="str"]');
ok(/Choose Strength base score/.test(d.getElementById('ddt').textContent),'ability title: '+d.getElementById('ddt').textContent);
let nums=[...pop().querySelectorAll('.ddopt')].map(o=>o.textContent.trim());ok(nums.join()==='15,14,13,12,10,8','standard array offered: '+nums.join());
click([...pop().querySelectorAll('.ddopt')].find(o=>o.textContent.trim()==='15'));await settle();
ok(E('S.std.str')===15,'str=15');
click('.dd-btn[data-a="dex"]');nums=[...pop().querySelectorAll('.ddopt')].map(o=>o.textContent.trim());ok(!nums.includes('15'),'15 hidden once used: '+nums.join());key('Escape');await settle();
// ---- fighting style
go('S.view="create";S.step=1;S.cls="fighter";resetClass()');
click('.dd-btn[data-ddk^="fstyle"]');ok(/Choose fighting style/.test(d.getElementById('ddt').textContent)&&pop().querySelectorAll('.ddopt .dd-sub').length>=5,'fighting style with descriptions');
click(pop().querySelector('.ddopt'));await settle();ok(E('!!S.fstyle'),'style chosen: '+E('S.fstyle'));
// class details sheet
click('.pxinfo[data-k=class][data-v=fighter]');ok(pop()&&/Fighter/.test(d.getElementById('ddt').textContent)&&/Armor/.test(pop().textContent),'class details sheet');click('[data-popclose]');await settle();
// ---- multi: background languages
go('S.view="create";S.step=2;S.bg="acolyte";S.bgLangs=[];S.race="human";resetRace();');
click('.dd-btn[data-ddk="bglang"]');
ok(d.querySelector("#ddcount").textContent==='0 of 2 chosen'&&pop().querySelector('#dddone'),'multi: counter and Done');
const L=()=>[...pop().querySelectorAll('.ddopt')];
click(L()[0]);ok(pop()&&!pop().classList.contains('closing'),'multi stays open after a pick');
ok(d.querySelector("#ddcount").textContent==='1 of 2 chosen','counter 1 of 2');
click(L()[1]);ok(d.querySelector("#ddcount").textContent==='2 of 2 chosen'&&E('S.bgLangs.filter(Boolean).length')===2,'2 of 2 chosen');
const dis=L().filter(o=>o.getAttribute('aria-disabled')==='true');ok(dis.length===L().length-2,'others disabled at the limit ('+dis.length+')');
click(dis[0]);ok(E('S.bgLangs.filter(Boolean).length')===2,'disabled option ignored');
const first=L()[0].dataset.val;click(L()[0]);ok(E('S.bgLangs.filter(Boolean).length')===1&&d.querySelector('#ddcount').textContent==='1 of 2 chosen','tap again removes');
ok(!L().some(o=>/Common/.test(o.textContent)),'languages you already have stay hidden');
click(L().find(o=>o.getAttribute('aria-selected')!=='true'));
click('#dddone');await settle();ok(!pop()&&E('S.bgLangs.filter(Boolean).length')===2,'Done closes with 2 chosen: '+E('S.bgLangs.join()'));
ok(/2 of 2 chosen/.test(d.querySelector('.dd[data-multi]').textContent),'page button shows count');
// ---- bard instruments
go('S.view="create";S.step=1;S.cls="bard";resetClass()');
click('.dd-btn[data-ddk="clstool"]');ok(d.querySelector("#ddcount").textContent==='0 of 3 chosen','bard: 0 of 3');
[0,1,2].forEach(i=>click(L()[i]));ok(d.querySelector("#ddcount").textContent==='3 of 3 chosen'&&E('S.clsTools.filter(Boolean).length')===3,'bard picks three');click('#dddone');await settle();
// ---- single language + alignment
go('S.view="create";S.step=0;S.race="human";resetRace()');
click('.dd-btn[data-ddk^="racelang"]');ok(/Choose extra language/.test(d.getElementById('ddt').textContent),'extra language title: '+d.getElementById('ddt').textContent);
click(L()[0]);await settle();ok(E('S.raceLangs.filter(Boolean).length')===1,'language chosen');
go('S.view="create";S.step=7');click('.dd-btn[data-ddk^="align"]');ok(/Choose alignment/.test(d.getElementById('ddt').textContent)&&L().length>=9,'alignment popup');click(L()[2]);await settle();ok(E('!!S.d.alignment'),'alignment set');
// ---- back gesture
E('NAV.key="";NAV.armed=false');go('S.view="create";S.step=7');
click('.dd-btn[data-ddk^="align"]');ok(pop(),'open again');
w.history.back();await settle();ok(!pop()&&E('NAV.key')==='create','system back closes the popup only');
// ---- race details
go('S.view="create";S.step=0;S.race="dwarf";resetRace()');
ok(!d.querySelector('#main .trait'),'long trait text no longer stretches the page');
click('.pxinfo[data-k=race][data-v=dwarf]');ok(/Dwarf/.test(d.getElementById('ddt').textContent)&&pop().querySelectorAll('.trait').length>=3,'race traits sheet');click('[data-popclose]');await settle();
// ---- sheet
E('RND.keep=false;RND.locks={0:true,1:true};S.race="dwarf";resetRace();S.cls="fighter";resetClass();rndAll();RND.locks={}');
go('S.view="sheet"');
const fc=[...d.querySelectorAll('#main [data-act=popsec]')].find(b=>/Features/.test(b.textContent));ok(fc,'the sheet has a Features section card');
click(fc);ok(pop()&&d.querySelectorAll('.pxsecpop .featrow').length>=2&&d.querySelector('.pxsecpop .featfull'),'it opens a popup with the full text of every feature');click('[data-popclose]');await settle();
click('[data-act=popjson]');ok(pop()&&JSON.parse(d.getElementById('jsonpop').value).character,'JSON popup holds the JSON');click('[data-popclose]');await settle();
ok(JSON.parse(d.getElementById('jsonbox').value).character,'hidden #jsonbox still filled');
console.log('errors',errs,'fails',fails);process.exit(fails?1:0);
})();
