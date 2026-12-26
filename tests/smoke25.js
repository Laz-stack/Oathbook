function panelText(E,d){let t=d.querySelector('.topbar').textContent;['status','inv','wpn','spl','feat','jour'].forEach(k=>{E('VIS.drawer=true;VIS.drawerAnim=false;VIS.tab="'+k+'";render(false)');const b=d.getElementById('dbody');if(b)t+=' '+b.textContent});E('VIS.drawer=false;render(false)');return t}
const {JSDOM}=require('jsdom');const fs=require('fs');
const html='<!doctype html><html><body>'+fs.readFileSync('oathbook_t.html','utf8')+'</body></html>';
const STORE={};
function fakeDb(){
  const subs=[];
  const fire=()=>subs.forEach(s=>{const pre=s.p+'/';s.cb({docs:Object.keys(STORE).filter(k=>k.startsWith(pre)&&!k.slice(pre.length).includes('/')).map(k=>({data:()=>JSON.parse(STORE[k])}))})});
  const col=p=>({doc:id=>({set:async d=>{STORE[p+'/'+id]=JSON.stringify(d);setTimeout(fire,0)},delete:async()=>{delete STORE[p+'/'+id];setTimeout(fire,0)}}),onSnapshot:(cb,eb)=>{subs.push({p,cb});setTimeout(fire,0);return ()=>{}}});
  return {doc:p=>({collection:n=>col(p+'/'+n)})};
}
function mk(queue,prompts){
  const errs=[];
  const sample=async()=>({text:''});
  sample.json=async(p,o)=>{prompts.push(p);const r=queue.shift();if(!r)throw {code:'upstream_error'};if(r.throw)throw r.throw;return JSON.parse(JSON.stringify(r))};
  const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.scrollTo=()=>{};w.addEventListener('error',e=>errs.push(e.message));if(!w.crypto)w.crypto=require('crypto').webcrypto;w.matchMedia=q=>({matches:global.WIDE&&/min-width:1100px/.test(q),addEventListener(){},addListener(){}});
    const db=fakeDb();w.claude={use:async n=>n==='sample'?sample:n==='db'?db:n==='user'?{id:async()=>'u1'}:null}}});
  return {dom,w:dom.window,E:s=>dom.window.eval(s),d:dom.window.document,errs};
}
const tick=(ms)=>new Promise(r=>setTimeout(r,ms||20));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{
global.WIDE=true;
const Q=[],P=[];const A=mk(Q,P),{w,E,d}=A;
const click=sel=>{const el=typeof sel==='string'?d.querySelector(sel):sel;if(!el)throw new Error('missing '+sel);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
await tick(120);
E('RND.keep=false;RND.locks={0:true,1:true};S.race="dwarf";resetRace();S.cls="warlock";resetClass();rndAll();RND.locks={};S.d.name="Thessaly"');await tick(60);
await E('libSave(false)');await tick(60);
Q.push({narration:'Rain on the shutters.\nMarta: "Welcome."',roll:null,changes:[{op:'location',name:'Inn'}],suggestions:['Sit down','Order a drink'],summary:'s'});
E('NAV.screen="app";S.view="play";DM.screen="setup";DM.setup.charId=LIB.items[0].id;render(true)');click('[data-act=dmstart]');await tick(120);
ok(E('NAV.key')==='play','campaign started');
// wide screen: icon rail, panel collapsed by default
ok(d.querySelector('.pxrail')&&d.querySelectorAll('.pxrail .pxrb').length===7&&!d.querySelector('.pxrpanel'),'icon rail with 7 icons, panel collapsed');
ok(!d.querySelector('.pxtbtn.round')&&d.querySelector('.topbar [data-act=popxset]'),'wide screen: Settings button instead of the round menu');
ok(d.querySelectorAll('.topbar .pxtname b').length===1&&!d.querySelector('.pxrail .dhead'),'name shown once');
click('.pxrb[data-k=inv]');ok(d.querySelector('.pxrpanel.float')&&/gp/.test(d.querySelector('.pxrpanel').textContent),'tap an icon: panel opens over the side');
click('.pxrb[data-k=inv]');ok(!d.querySelector('.pxrpanel'),'tap again: closes');
click('.pxrb[data-k=status]');ok(!/Armor Class|Hit points/.test(d.querySelector('.pxrpanel').textContent)&&!d.querySelector('.pxrpanel .hpv'),'Status does not repeat HP or AC');
click('[data-act=popxpin]');ok(d.querySelector('.pxrpanel.pinned')&&d.querySelector('.shellwrap.pinned')&&w.localStorage.getItem('oathbook.railpin')==='on','pin keeps it open beside the story, remembered');
click('[data-act=popxpin]');ok(d.querySelector('.pxrpanel.float'),'unpin');click('#dclose');ok(!d.querySelector('.pxrpanel'),'close');
click('.pxrb[data-k=por]');ok(d.querySelector('.pxrpanel .pxporbig svg.por')&&d.querySelector('.pxrpanel [data-act=porsave]')&&d.querySelector('.pxrpanel .pxporwho .tag'),'Portrait panel: big portrait, mood tag, save button');click('#dclose');
// settings popup
click('.topbar [data-act=popxset]');ok(d.querySelector('#ddpop')&&d.querySelector('#ddpop [data-act=popxtype]')&&d.querySelector('#ddpop [data-act=navanim]'),'Settings popup with typing and dice switches');
click('#ddpop [data-act=navanim]');ok(E('VIS.anim')===false&&d.querySelector('#ddpop [data-act=navanim]').getAttribute('aria-checked')==='false'&&!d.querySelector('.pxdiceind.on'),'dice switch updates in place and the top bar icon shows it');
click('#ddpop [data-act=navanim]');click('#ddpop [data-popclose]');ok(!d.querySelector('#ddpop')&&E('VIS.setPop')===false,'Settings popup closes');
// focus mode
click('.topbar [data-act=popxfocus]');ok(d.querySelector('.shellwrap.focus')&&!d.querySelector('.pxrail')&&d.querySelector('.pxunfocus')&&w.localStorage.getItem('oathbook.focus')==='on','focus mode hides the rail and extra details, remembered');
click('.pxunfocus');ok(!d.querySelector('.shellwrap.focus')&&d.querySelector('.pxrail'),'restore');
// ideas toggle
ok(d.querySelectorAll('.dmsug .chip').length===2&&d.querySelector('.pxideat'),'ideas row');
click('.pxideat');ok(!d.querySelector('.dmsug')&&/2/.test(d.querySelector('.pxideab').textContent)&&w.localStorage.getItem('oathbook.ideas')==='off','ideas collapsed to a small button, remembered');click('.pxideab');ok(d.querySelector('.dmsug'),'ideas back');
ok(d.querySelector('.dmsug .chip').getAttribute('title')==='Sit down','chip keeps its full text');
// typing effect: the whole text is in the page and in the save; tapping shows it all
E('VIS.anim=true;VIS.typing=true;PX_CPS.normal=1');
Q.push({narration:'The door creaks open and a tall stranger steps inside, shaking rain from her cloak.',roll:null,changes:[],suggestions:[],summary:'s'});
d.getElementById('dmin').value='I wait';click('[data-act=dmsend]');await tick(150);
const typ=d.querySelector('#dmlog .dme.typing');
ok(typ&&typ.querySelectorAll('.tw').length>10&&typ.querySelectorAll('.tw:not(.on)').length>0,'new DM message types out word by word');
ok(/tall stranger steps inside, shaking rain from her cloak/.test(typ.textContent)&&/shaking rain/.test(E('DM.cur.log[DM.cur.log.length-1].text')),'full text is already there and saved');
click(typ);ok(!d.querySelector('#dmlog .dme.typing')&&!d.querySelector('#dmlog .tw:not(.on)'),'tap shows everything at once');
E('VIS.typing=false');
// after-fight notice inline
E('DM.cur.postCombat={xp:50,why:"victory"};render(false)');
const af=d.querySelector('#dmlog .pxafter');
ok(af&&/Victory! \+50 XP, HP/.test(af.textContent)&&af.querySelectorAll('[data-act=cbrest]').length===3&&af.querySelector('[data-act=pophelp]')&&!d.querySelector('.dmfoot .pxafter'),'after-fight notice sits in the story with 3 buttons and ?');
click(af.querySelector('[data-act=pophelp]'));ok(/Long rest/.test(d.querySelector('#ddpop').textContent),'? holds the long explanation');click('#ddpop [data-popclose]');
const n0=E('DM.cur.log.length');
Q.push({narration:'You rest.',roll:null,changes:[],suggestions:[],summary:'s'});Q.push({narration:'ok',roll:null,changes:[],suggestions:[],summary:'s'});
click(d.querySelector('#dmlog [data-act=cbrest][data-v=long]'));await tick(150);
ok(!d.querySelector('#dmlog .pxafter')&&E('DM.cur.postCombat')===null&&E('DM.cur.log.slice('+n0+').some(e=>e.role==="sys"&&/Long rest/.test(e.text))'),'after choosing it becomes a one-line system message');
E('DM.cur.postCombat={xp:10,why:"victory"};render(false)');click(d.querySelector('#dmlog [data-act=cbrest][data-v=none]'));
ok(!d.querySelector('#dmlog .pxafter')&&/You keep going/.test(d.getElementById('dmlog').textContent),'Keep going collapses to one line');
// phone: menu sheet with Portrait and Settings tabs
global.WIDE=false;E('render(false)');
ok(d.querySelector('.pxtbtn.round')&&!d.querySelector('.pxrail'),'phone: round menu button, no rail');
click('.pxtbtn.round');ok([...d.querySelectorAll('.dtab')].map(x=>x.textContent).join()==='Status,Inventory,Weapons,Spells,Features,Quests & Notes,Portrait,Settings','sheet tabs');
click('.dtab[data-k=set]');ok(d.querySelector('.drawer [data-act=popxcalm]')&&d.querySelector('.drawer [data-act=popxtspeed]'),'Settings inside the sheet');
click('.drawer [data-act=popxcalm]');ok(d.documentElement.hasAttribute('data-calm'),'calm colors from the sheet');click('.drawer [data-act=popxcalm]');
click('#dclose');
// save and resume still the same
const id=E('DM.cur.id'),nl=E('DM.cur.log.length');click('[data-act=navexit]');await tick(150);click('[data-act=navcont]');await tick(80);
ok(E('NAV.key')==='play'&&E('DM.cur.id')===id&&E('DM.cur.log.length')===nl,'save and resume');
console.log('errors',JSON.stringify(A.errs),'fails',fails);
})().catch(e=>{console.log('CRASH',e.stack);process.exit(1)});
