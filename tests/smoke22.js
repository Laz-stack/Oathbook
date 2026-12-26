/* Phase 2 checks: every race, class and monster has art; dragon colours; saving; preview screen */
const {JSDOM}=require('jsdom');const fs=require('fs');
const html='<!doctype html><html><body>'+fs.readFileSync('oathbook.html','utf8')+'</body></html>';
const tick=(ms)=>new Promise(r=>setTimeout(r,ms||30));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];let w;
const sample=async()=>({text:''});
sample.json=async p=>{await tick(5);
  if(p.includes('running COMBAT')){const c=w.eval('DM').cur;return {narration:'Clash.',enemies:c.combat?c.combat.foes.filter(f=>f.status==='active').map(f=>({id:f.id,action:'hold'})):[],end_combat:null,changes:[],suggestions:[],summary:'s'}}
  if(p.includes('Begin the campaign'))return {narration:'Foes!',roll:null,combat:{terrain:'forest',enemies:[{type:'goblin'}]},changes:[],suggestions:[],summary:'s'};
  throw {code:'upstream_error'}};
const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(win){win.OATH_TEST_FIXED_ENEMIES=true;w=win;win.scrollTo=()=>{};win.addEventListener('error',e=>errs.push(e.message));if(!win.crypto)win.crypto=require('crypto').webcrypto;win.claude={use:async n=>n==='sample'?sample:null};}});
const E=s=>w.eval(s),d=w.document;
const click=sel=>{const el=typeof sel==='string'?d.querySelector(sel):sel;if(!el)throw new Error('missing '+sel);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}))};
(async()=>{
await tick(80);
click('.title');await tick(30);
ok(d.querySelector('.pxhome')&&E('NAV.key')==='home','home screen shows');
ok(d.querySelector('#pxscene.on')&&d.body.classList.contains('pxonhome'),'campfire scene layer is on');
ok(d.querySelector('#pxscene img').getAttribute('src')==='home-scene.jpg','scene uses the stored image file');
ok(d.querySelector('.pxcont').disabled&&/No hero yet/.test(d.querySelector('.pxcont').textContent),'Continue disabled with a clear text');
ok(/Your story begins here/.test(d.querySelector('#pxscene .pxtag').textContent)&&!d.querySelector('#pxscene .pxhot'),'empty log: "Your story begins here"');
ok(d.querySelector('.pxlogo svg.pxmark')&&/Oathbook/.test(d.querySelector('.pxname').textContent),'title with the original pixel mark');
const acts=[...d.querySelectorAll('.pxmenu .px-btn')].map(b=>b.dataset.act||'(off)').join(',');
ok(acts==='(off),navnew,navcreate,navlib,navsettings,navhelp','same six actions: '+acts);
// settings: font toggle, scene hidden elsewhere
click('[data-act=navsettings]');await tick(30);
ok(!d.querySelector('#pxscene.on')&&!d.body.classList.contains('pxonhome'),'scene hidden on Settings');
ok(d.querySelector('[data-act=navfont][data-v=plain]'),'Settings has the Font option');
click('[data-act=navfont][data-v=plain]');
ok(d.documentElement.getAttribute('data-font')==='plain'&&w.localStorage.getItem('oathbook.font')==='plain','plain font on and remembered');
click('[data-act=navfont][data-v=pixel]');
ok(!d.documentElement.hasAttribute('data-font')&&w.localStorage.getItem('oathbook.font')==='pixel','pixel font back');
click('[data-act=navtheme][data-v=light]');ok(d.documentElement.getAttribute('data-theme')==='light','theme still works');
click('[data-act=navtext][data-v="1.3"]');ok(d.documentElement.style.getPropertyValue('--ts')==='1.3','text size still works');
click('[data-act=navtext][data-v="1"]');click('[data-act=navtheme][data-v=auto]');
click('[data-act=navhome]');await tick(30);
ok(d.querySelector('#pxscene.on'),'scene back on Home');
// a hero
E('RND.keep=false;RND.locks={0:true,1:true};S.race="dwarf";resetRace();S.cls="wizard";resetClass();rndAll();RND.locks={};S.d.name="Tova"');await tick(30);
await E('libSave(false)');await tick(30);
E('NAV.screen="app";S.view="play";DM.screen="setup";DM.setup.charId=LIB.items[0].id;render(true)');click('[data-act=dmstart]');await tick(250);
await E('navExitDo()');await tick(60);
ok(E('NAV.key')==='home'&&!d.querySelector('.pxcont').disabled,'Continue enabled after a campaign');
const ct=d.querySelector('.pxcont').textContent.replace(/\s+/g,' ');
ok(/Tova/.test(ct)&&/LV 1/.test(ct)&&/HP/.test(ct)&&/Last scene/.test(ct)&&d.querySelectorAll('.pxcont .px-hp i').length===10,'status box: name, LV, HP bar, last scene ('+ct.trim()+')');
ok(d.querySelector('.pxcont .px-slot svg.por'),'status box has the portrait slot');
const hot=d.querySelector('#pxscene .pxhot');
ok(hot&&hot.dataset.act==='navcont'&&/Continue with Tova/.test(hot.getAttribute('aria-label')),'hero by the fire can be tapped (Continue)');
click('#pxscene .pxhot');await tick(60);
ok(E('NAV.key')==='play','tapping the hero continues the campaign');
await E('navExitDo()');await tick(60);
// sprites
const combos=[];for(const r of ['human','dwarf'])for(const c of ['fighter','wizard'])for(const h of ['short','long','braid','topknot','wild','bald'])for(const b of ['auto','none','stubble','short','long','braided'])combos.push({race:r,cls:c,look:{hair:h,beard:b,skin:'tan',hairColor:'ginger',accent:'green'}});
const keys=new Set(combos.map(p=>E('(()=>{const r=pxsBuild('+JSON.stringify(p)+',0,0);let s="";r.each((x,y,c)=>{s+=x+","+y+c+";"});return s.length+":"+s.split("").reduce((a,c)=>(a*31+c.charCodeAt(0))|0,0)})()')));
ok(keys.size===100,'sprite looks: 144 tried, 100 different as expected (auto beard = race default; the wizard hat hides topknot and wild hair) ('+keys.size+')');
ok(E('pxsKnown({race:"human",cls:"fighter"})&&pxsKnown({race:"dwarf",cls:"wizard"})&&!pxsKnown({race:"elf",cls:"fighter"})&&!pxsKnown({race:"human",cls:"bard"})'),'Human/Dwarf x Fighter/Wizard drawn, others not yet');
ok(E('pxsBuild({race:"elf",cls:"bard",look:{}},0,0).m.size')>100,'other races get a silhouette');
ok(E('pxsBuild({race:"dwarf",cls:"fighter",look:{}},1,0).m.size')!==E('pxsBuild({race:"dwarf",cls:"fighter",look:{}},0,0).m.size'),'breathing frame differs');
// unknown race shows a labelled silhouette
E('S.race="elf";resetRace();S.cls="bard";resetClass();RND.locks={0:true,1:true};rndAll();RND.locks={};S.d.name="Lia"');await tick(30);
await E('libSave(true)');await tick(30);
E('NAV.screen="app";S.view="play";DM.screen="setup";DM.setup.charId=LIB.items.find(x=>x.name==="Lia").id;render(true)');click('[data-act=dmstart]');await tick(250);
await E('navExitDo()');await tick(60);
const h2=d.querySelector('#pxscene .pxhot');
ok(h2&&h2.classList.contains('sil')&&!h2.classList.contains('tip')&&/Elf Bard · sprite coming soon/.test(h2.textContent),'elf bard: silhouette, tooltip hidden until tapped ('+(h2&&h2.textContent)+')');
click('#pxscene .pxhot');ok(h2.classList.contains('tip')&&E('NAV.key')==='home','first tap shows the small tooltip and stays on Home');
click('#pxscene .pxhot');await tick(60);ok(E('NAV.key')==='play','second tap continues');
await E('navExitDo()');await tick(60);
// animations off -> still scene, no loop
E('VIS.anim=false;navShow("settings");navShow("home")');await tick(30);
ok(E('PXA.raf')===0,'animations off: no animation loop');
E('VIS.anim=true');
console.log('errors',JSON.stringify(errs),'fails',fails);process.exit(fails?1:0);
})();
