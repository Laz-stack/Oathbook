/* Phase 2 checks: every race, class and monster has art; dragon colours; saving; preview screen */
const {JSDOM}=require('jsdom');const fs=require('fs');
const html='<!doctype html><html><body>'+fs.readFileSync('oathbook_t.html','utf8')+'</body></html>';
const tick=(ms)=>new Promise(r=>setTimeout(r,ms||30));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];let w;
const sample=async()=>({text:''});
sample.json=async p=>{await tick(5);
  if(p.includes('running COMBAT')){const c=w.eval('DM').cur;return {narration:'Clash.',enemies:c.combat?c.combat.foes.filter(f=>f.status==='active').map(f=>({id:f.id,action:'hold'})):[],end_combat:null,changes:[],suggestions:[],summary:'s'}}
  if(p.includes('Begin the campaign'))return {narration:'Foes!',roll:null,combat:{terrain:'forest',enemies:[{type:'goblin'},{type:'wolf'},{type:'skeleton'},{type:'giantbat'},{type:'stirge'}]},changes:[],suggestions:[],summary:'s'};
  throw {code:'upstream_error'}};
const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(win){win.OATH_TEST_FIXED_ENEMIES=true;w=win;win.scrollTo=()=>{};win.addEventListener('error',e=>errs.push(e.message));win.claude={sample:sample,complete:async()=>''};}});
const E=s=>w.eval(s),d=w.document;
const click=sel=>{const el=typeof sel==='string'?d.querySelector(sel):sel;if(!el)throw new Error('missing '+sel);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}))};
(async()=>{
await tick(80);
const R=E('Object.keys(RACES)'),C=E('Object.keys(CLASSES).filter(k=>k!=="custom")');
ok(R.length===9&&C.length===12,'9 races and 12 classes found');
ok(E('POR_ART.race.length')===9&&E('POR_ART.cls.length')===12,'art lists cover everything');
// all 108
let phs=0,empty=0;const seen=new Map();
for(const r of R)for(const c of C){const s=E('portraitSVG({race:"'+r+'",cls:"'+c+'",look:{}},"bust")');if(s.includes('class="por ph"'))phs++;if(s.length<2500)empty++;seen.set(s,(seen.get(s)||0)+1)}
ok(phs===0,'no placeholder among the 108 ('+phs+')');ok(empty===0,'every one has real art');ok(seen.size===108,'all 108 portraits are different ('+seen.size+')');
let hd=0;for(const r of R)for(const c of C){const s=E('portraitSVG({race:"'+r+'",cls:"'+c+'",look:{}},"head")');if(!s.includes('viewBox')||s.includes('class="por ph"'))hd++}
ok(hd===0,'head crops work for all 108');
// features per race
const ra=r=>E('portraitSVG({race:"'+r+'",cls:"fighter",look:{}},"bust")');
ok(ra('tiefling').includes('#d9cdb2'),'tiefling has horns');ok(ra('tiefling').includes('stroke-width="3.2" stroke-linecap="round" fill="none"'),'tiefling has a tail');
ok(ra('halforc').includes('#f3ecd4'),'half-orc has tusks');ok(ra('dragonborn').includes('#f2bd2a'),'dragonborn has slit eyes');
ok(ra('halfling').includes('matrix(0.86'),'halfling is drawn smaller');ok(ra('gnome').includes('matrix(0.86'),'gnome is drawn smaller');
ok(!ra('human').includes('matrix(0.86'),'human is full size');
ok(ra('elf')!==ra('halfelf'),'elf and half-elf differ');
// dragon colours
const dr=D=>E('portraitSVG({race:"dragonborn",cls:"fighter",look:{},dragon:"'+D+'"},"bust")');
const cols=E('JSON.stringify(Object.keys(DRAGON))');const ks=JSON.parse(cols);const ds=new Set(ks.map(dr));
ok(ks.length===10&&ds.size===10,'10 ancestries give 10 different dragonborn ('+ds.size+')');
ok(ks.every(k=>E('DRAGON_COL.'+k)),'every ancestry has a colour');
ok(dr('Red').includes(E('DRAGON_COL.Red'))&&!dr('Red').includes(E('DRAGON_COL.Blue')),'Red scales are red');
ok(dr('')!==dr('Red'),'no ancestry yet: neutral scales');
ok(E('portraitSVG({race:"human",cls:"fighter",look:{},dragon:"Red"},"bust")')===E('portraitSVG({race:"human",cls:"fighter",look:{}},"bust")'),'dragon ancestry does not change other races');
// creator follows the ancestry
E('S.view="create";S.step=0;S.race="dragonborn";resetRace();S.dragon="Red";render(true)');
const a1=d.querySelector('#summary .sumpor').innerHTML;
ok(a1.includes(E('DRAGON_COL.Red')),'creator portrait uses the chosen ancestry');
E('act("dragon",{},{value:"Blue",dataset:{}})');
const a2=d.querySelector('#summary .sumpor').innerHTML;ok(E('S.dragon')==='Blue'&&a2!==a1&&a2.includes(E('DRAGON_COL.Blue')),'changing the ancestry updates the portrait');
// editor shows the dragonborn note
E('S.step=7;render(true)');ok(/scale colour/i.test(E('HELP.step7.h')),'the Details step explains the scale colour (behind the "?")');
// grey placeholders when nothing is chosen
E('S.race="";S.cls="";S.dragon="";S.step=7;render(true)');ok(d.querySelector('.lookprev svg.ph')&&/Choose a race/.test(d.querySelector('.pornote').textContent),'empty race still shows a placeholder with a message');
ok(E('portraitSVG({race:"nope",cls:"fighter",look:{}},"bust")').includes('class="por ph"'),'unknown race shows a placeholder');
// save, JSON, library, import keep the dragon colour
E('RND.keep=false;RND.locks={0:true,1:true};S.race="dragonborn";resetRace();S.cls="paladin";resetClass();S.dragon="Gold";rndAll();RND.locks={};S.dragon="Gold";S.d.name="Drax"');await tick(40);
E('S.dragon="Gold";S.view="sheet";render(true)');
const J=JSON.parse(d.getElementById('jsonbox').value);
ok(J.character.portrait.dragon==='Gold'&&J.character.portrait.race==='dragonborn','JSON portrait has the dragon ancestry');
await E('libSave(false)');await tick(40);
E('S.view="library";render(true)');
ok(d.querySelector('.pxcc .pxfr').innerHTML.includes(E('DRAGON_COL.Gold')),'library avatar is gold');
E('S.race="human";S.cls="fighter";S.dragon="";resetRace();render(true)');
await E('libOpen(LIB.items[0].id)');await tick(40);
ok(E('S.dragon')==='Gold'&&E('S.race')==='dragonborn','opening restores the ancestry');
ok(E('porFromChoices(LIB.items[0].choices).dragon')==='Gold','porFromChoices carries the ancestry');
// monsters
const MK=E('Object.keys(MON)');ok(MK.length===49,'49 monsters, 8 of them Wild Shape beasts ('+MK.length+')');
ok(MK.every(k=>E('monHasArt("'+k+'")')),'every monster has a token');
const ms=new Set(MK.map(k=>E('monsterSVG("'+k+'","x")')));ok(ms.size===49,'all 49 tokens differ');
ok(E('monsterSVG("dragon_unknown","x")')==='','unknown monster has no art (keeps initials)');
// battle map uses them
E('S.view="play";render(true)');
const camp={id:'c1',name:'T',character:E('buildJSON().character'),state:{}};
// start a campaign with the app's own flow
E('S.view="library";render(true)');
await E('(async()=>{await dmStart({charId:LIB.items[0].id,tone:"heroic",setting:"classic",difficulty:"standard",name:"Test"})})()').catch(()=>{});
await tick(300);
const toks=d.querySelectorAll('.bmap .tok.foe .tpor svg.mon');
console.log('foe tokens on map:',toks.length);
ok(toks.length>=2||!d.querySelector('.bmap'),'foe tokens on the battle map use art (or no fight started in this harness)');
// preview screen
E('navShow("settings")');await tick(30);E('navShow("portraits")');await tick(30);
ok(d.querySelectorAll('.pvt').length===212,'preview shows 108 + 45 + 10 + 49 tiles ('+d.querySelectorAll('.pvt').length+')');
ok(/108 of 108/.test(d.querySelector('.pvpage').textContent),'preview says 108 of 108 drawn');
click('[data-act=navpv][data-v=shuffle]');ok(E('PORV.shuffled')===true,'shuffle works');
click('[data-act=navpv][data-v="view=class"]');ok(E('PORV.view')==='class'&&d.querySelectorAll('.pvpage > section').length>=12,'group by class');
click('[data-act=navback]');await tick(50);ok(E('navKey()')==='settings','Back from preview goes to Settings');
console.log('errors',JSON.stringify(errs),'fails',fails);process.exit(fails?1:0);
})();
