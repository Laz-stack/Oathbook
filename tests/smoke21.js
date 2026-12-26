/* Phase 2 checks: every race, class and monster has art; dragon colours; saving; preview screen */
const {JSDOM}=require('jsdom');const fs=require('fs');
const html='<!doctype html><html><body>'+fs.readFileSync('oathbook_t.html','utf8')+'</body></html>';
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
const mf=(hp,mx,extra)=>E('porMoodFor('+JSON.stringify(Object.assign({state:{hp:hp,hpMax:mx}},extra||{}))+')');
ok(mf(10,10)==='normal'&&mf(5,10)==='normal','full HP and exactly half are normal');
ok(mf(4,10)==='hurt'&&mf(3,10)==='hurt','below half is hurt');
ok(mf(2,10)==='bad'&&mf(1,10)==='bad','below a quarter is badly wounded');
ok(mf(0,10)==='down','0 HP is unconscious');
ok(mf(6,28)==='bad'&&mf(7,28)==='hurt'&&mf(13,28)==='hurt'&&mf(14,28)==='normal','boundaries on 28 max HP (exactly 1/4 and 1/2 are not below)');
ok(mf(10,10,{postCombat:{why:'victory'}})==='win','victory after a fight');
ok(mf(10,10,{postCombat:{why:'escaped'}})==='normal','escaping is not a victory');
ok(mf(10,10,{postCombat:{why:'victory'},combat:{}})==='normal','no victory face while still fighting');
ok(mf(3,10,{postCombat:{why:'victory'}})==='hurt','a hurt winner still looks hurt');
ok(mf(0,10,{postCombat:{why:'victory'}})==='down','0 HP beats victory');
ok(E('porMoodFor(null)')==='normal'&&E('porMoodFor({})')==='normal','missing state is normal');
ok(E('porMoodClean("weird")')==='normal','unknown mood falls back to normal');
const R=E('Object.keys(RACES)'),C=E('Object.keys(CLASSES).filter(k=>k!=="custom")');
let same=0;
for(const r of R){const set=new Set(['normal','hurt','bad','down','win'].map(m=>E('portraitSVG({race:"'+r+'",cls:"rogue",look:{},dragon:"Red",mood:"'+m+'"},"bust")')));if(set.size!==5)same++}
ok(same===0,'every race has 5 different expressions');
let bad=0;for(const r of R)for(const c of C)for(const m of['hurt','bad','down','win']){const s=E('portraitSVG({race:"'+r+'",cls:"'+c+'",look:{},mood:"'+m+'"},"head")');if(!s.includes('<svg'))bad++}
ok(bad===0,'all 108 draw in every expression');
ok(E('portraitSVG({race:"human",cls:"fighter",look:{}},"bust")')===E('portraitSVG({race:"human",cls:"fighter",look:{},mood:"normal"},"bust")'),'no mood given = normal');
// make a character + campaign
E('RND.keep=false;RND.locks={0:true,1:true};S.race="dwarf";resetRace();S.cls="fighter";resetClass();rndAll();RND.locks={};S.d.name="Borga"');await tick(40);
await E('libSave(false)');await tick(40);
E('S.view="play";DM.screen="list";render(true)');E('DM.setup.charId=LIB.items[0].id');
E('DM.screen="setup";render(true)');click('[data-act=dmstart]');await tick(250);
ok(E('!!DM.cur'),'campaign started');
const hpMax=E('DM.cur.state.hpMax');
ok(d.querySelector('.topbar .tme .tmepor svg.por'),'play screen: portrait chip in the top bar');
ok(/Borga/.test(d.querySelector('.topbar .pxtname b').textContent),'play screen: my name sits next to the portrait');
const topSvg=()=>d.querySelector('.topbar .tmepor').innerHTML;
const t0=topSvg();
E('DM.cur.state.hp='+Math.max(1,Math.floor(hpMax/2)-1)+';render(false)');
const t1=topSvg();ok(t0!==t1&&E('porMoodFor(DM.cur)')==='hurt','portrait changes when HP drops below half');
E('DM.cur.state.hp=1;render(false)');ok(topSvg()!==t1&&E('porMoodFor(DM.cur)')==='bad','and again below a quarter');
E('DM.cur.state.hp=0;render(false)');ok(E('porMoodFor(DM.cur)')==='down','0 HP: unconscious');
E('DM.cur.state.hp='+hpMax+';DM.cur.combat=null;DM.cur.postCombat={xp:50,why:"victory"};render(false)');ok(E('porMoodFor(DM.cur)')==='win','after a won fight: victorious');
const win=topSvg();
E('DM.cur.postCombat=null;render(false)');ok(topSvg()!==win,'goes back to normal after the fight moves on');
// HP, dice and state untouched by drawing
ok(E('DM.cur.state.hp')===hpMax,'HP value itself is untouched');
// drawer
click('.topbar .tme');await tick(50);
ok(d.querySelector('.drawer .pxporbig svg.por'),'tapping the small portrait opens the Portrait tab with the big portrait');
ok(d.querySelector('.drawer .dbody').firstElementChild.classList.contains('pxporbig'),'portrait is at the top of the Portrait tab');
ok(/Normal/.test(d.querySelector('.drawer .pxporwho .tag').textContent),'drawer shows the expression name');
E('DM.cur.state.hp=1;render(false)');ok(/Badly wounded/.test(d.querySelector('.drawer .pxporwho .tag').textContent),'drawer expression follows HP');
click('[data-act=dtab][data-k=inv]');ok(!d.querySelector('.drawer .pxporbig'),'other tabs do not show it');ok(!d.querySelector('.drawer .dhead'),'no repeated name header in the panel');
click('[data-act=dtab][data-k=por]');
// save as image: no downloads here -> clear message
click('.drawer [data-act=porsave]');await tick(80);
ok(/not available/i.test(d.querySelector('.drawer .porimgmsg').textContent),'no save available: clear message ('+d.querySelector('.drawer .porimgmsg').textContent.slice(0,60)+')');
// downloads present but canvas missing in jsdom: still a clear message
w.claude={use:async n=>n==='downloads'?{save:async()=>{throw {code:'declined'}}}:null};
E('POR_IMG.timeout=40');click('.drawer [data-act=porsave]');await tick(200);
ok(/could not be turned into an image|cancelled/i.test(d.querySelector('.drawer .porimgmsg').textContent),'canvas problem gives a clear message');
// standalone svg is valid
const sv=E('porSvgStandalone({race:"human",cls:"wizard",look:{},mood:"hurt"},512)');
ok(sv.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"'),'export svg is standalone 512x512');
// creator and sheet buttons
E('VIS.drawer=false;S.view="sheet";NAV.screen="app";render(true)');
ok(d.querySelector('.sheet [data-act=porsave]')||d.querySelector('[data-act=porsave]'),'sheet has the Save portrait as image button');
E('S.view="create";S.step=7;render(true)');ok(d.querySelector('.lookbox [data-act=porsave]'),'portrait editor has the button');
// preview screen
E('navShow("portraits")');ok(d.querySelectorAll('.pvexp .pvt').length===45,'preview: 9 races x 5 expressions ('+d.querySelectorAll('.pvexp .pvt').length+')');
// token on map
console.log('errors',JSON.stringify(errs),'fails',fails);process.exit(fails?1:0);
})();
