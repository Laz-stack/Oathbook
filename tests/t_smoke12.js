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
  const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.scrollTo=()=>{};w.addEventListener('error',e=>errs.push(e.message));if(!w.crypto)w.crypto=require('crypto').webcrypto;
    const db=fakeDb();w.claude={use:async n=>n==='sample'?sample:n==='db'?db:n==='user'?{id:async()=>'u1'}:null}}});
  return {dom,w:dom.window,E:s=>dom.window.eval(s),d:dom.window.document,errs};
}
const tick=(ms)=>new Promise(r=>setTimeout(r,ms||20));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{
const Q=[],P=[];let A=mk(Q,P);const {w,E,d}=A;
const click=sel=>{const el=d.querySelector(sel);if(!el)throw new Error('no '+sel);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
await tick(50);
E('RND.keep=false;S.race="dwarf";S.cls="fighter";RND.locks={race:true,cls:true};rndAll()');
E('S.d.name="Borin"');ok(E('allValid()'),'valid char');
await E('libSave(false)');await tick(30);
ok(E('LIB.mode')==='db'&&E('DM.mode')==='db','db mode both');
click('#tabPlay');ok(d.body.textContent.includes('No campaigns yet'),'empty campaigns');
click('[data-act=dmnew]');ok(d.querySelector('[data-act=dmchar][aria-pressed=true]'),'char preselected');
click('[data-act=dmtone][data-v=grim]');click('[data-act=dmsetting][data-v=port]');click('[data-act=dmdiff][data-v=hard]');
Q.push({narration:'Rain lashes the docks of Saltmere.\n\nA bell tolls.',roll:null,changes:[{op:'location',name:'Saltmere Docks'},{op:'quest_add',title:'Find the ferryman',note:'He vanished last night'}],suggestions:['Ask the harbormaster','Search the pier','Head to the tavern'],summary:'Borin arrives at Saltmere docks.'});
click('[data-act=dmstart]');ok(d.body.textContent.includes('thinking'),'thinking shown');await tick(40);
ok(P[P.length-1].includes('Grim')&&P[P.length-1].includes('Port city')&&P[P.length-1].includes('Hard')&&P[P.length-1].includes('Borin'),'settings + character in prompt');
ok(E('DM.cur.state.loc')==='Saltmere Docks'&&E('DM.cur.state.quests.length')===1,'opening changes applied');
ok(d.querySelectorAll('[data-act=dmsug]').length===3,'3 suggestions');
const ch=JSON.parse(E('JSON.stringify(DM.cur.character)'));
// action with roll + invalid changes
Q.push({narration:'You creep toward the guard...',roll:{type:'skill',skill:'stealth',ability:'dex',dc:13,advantage:'normal',reason:'Sneak past the guard'},changes:[{op:'remove_item',name:'Golden crown'},{op:'add_condition',name:'cursed'},{op:'damage',dice:'99d6'},{op:'gold',amount:-9999},{op:'use_slot',level:1},{op:'fly'},{op:'remove_item',name:'Rations',qty:1}],suggestions:[],summary:'Borin sneaks.'});
d.getElementById('dmin').value='I sneak past the guard';click('[data-act=dmsend]');await tick(40);
ok(P[P.length-1].includes('I sneak past the guard')&&P[P.length-1].includes('HP '+ch.hitPointMax+'/'+ch.hitPointMax),'action + state in prompt');
const last=JSON.parse(E('JSON.stringify(DM.cur.log[DM.cur.log.length-1])'));
console.log('  applied:',last.applied,'\n  rejected:',last.rejected);
ok(last.rejected.length>=6,'invalid changes rejected');
ok(d.querySelector('.dmroll')&&d.querySelector('.dmroll').textContent.includes('Dexterity (Stealth) check'),'roll card');
const m=JSON.parse(E('JSON.stringify(dmRollMath(DM.cur,DM.cur.pending))'));
ok(m.bonus===ch.skills.Stealth.bonus,'stealth bonus matches sheet '+m.bonus);
console.log('  armor stealth dis:',m.dis,'armor:',ch.equipment.filter(i=>i.type==='armor').map(i=>i.name));
ok(!d.querySelector('[data-act=dmsug]'),'no suggestions while roll pending');
Q.push({narration:'The guard turns...',roll:null,changes:[{op:'damage',dice:'1d4',type:'bludgeoning',reason:'slipped'},{op:'add_item',name:'Brass key'}],suggestions:['Run','Hide'],summary:'s'});
click('[data-act=dmroll]');await tick(40);
ok(P[P.length-1].includes('Dexterity (Stealth) check: d20')&&/vs DC 13 → (SUCCESS|FAILURE)/.test(P[P.length-1]),'roll result sent to AI');
console.log('  roll entry:',E('DM.cur.log.find(e=>e.role==="roll").text'));
const hp=E('DM.cur.state.hp');ok(hp<ch.hitPointMax&&hp>=ch.hitPointMax-4,'damage rolled by app: '+hp);
ok(E('DM.cur.state.inv.some(i=>i.name==="Brass key")'),'item added');
// error + retry
Q.push({throw:{code:'rate_limited'}});
click('[data-act=dmsug]');await tick(40);
ok(d.body.textContent.includes('usage limit')&&d.querySelector('[data-act=dmretry]'),'rate limit message + retry');
Q.push({narration:'You run.',roll:null,changes:[],suggestions:['Look around'],summary:'ran'});
click('[data-act=dmretry]');await tick(40);ok(!E('DM.err')&&E('DM.cur.awaiting')===null,'retry worked');
// bad reply
Q.push({nothing:1});d.getElementById('dmin').value='wait';click('[data-act=dmsend]');await tick(40);
ok(E('DM.err').includes('incomplete'),'bad reply handled');
Q.push({narration:'Time passes.',roll:null,changes:[{op:'damage',amount:E('DM.cur.state.hp')}],suggestions:[],summary:'x'});
click('[data-act=dmretry]');await tick(40);
ok(E('DM.cur.state.hp')===0&&E('DM.cur.pending.kind')==='death','dropped to 0, death save pending');
ok(!d.getElementById('dmin'),'no typing while dying');
let n=0;Q.push({narration:'You wake.',roll:null,changes:[],suggestions:['Stand'],summary:'woke'});
while(E('DM.cur.pending&&DM.cur.pending.kind==="death"')&&n<10){click('[data-act=dmroll]');await tick(40);n++}
console.log('  death saves:',E('DM.cur.log.filter(e=>e.role==="roll"||e.role==="sys").slice(-4).map(e=>e.text).join(" | ")'));
ok(E('DM.cur.ended')||E('DM.cur.state.hp')===1,'death resolved: '+(E('DM.cur.ended')?'dead':'woke'));
await tick(40);
const id=E('DM.cur.id'),logN=E('DM.cur.log.length');
// reopen app (same store)
const P2=[],Q2=[];const B=mk(Q2,P2);await tick(60);
B.E('S.view="play";render(true)');
ok(B.d.body.textContent.includes('Borin')&&B.d.body.textContent.includes('Port city')&&B.d.body.textContent.includes('Last played'),'campaign listed after reopening');
B.E('dmResume("'+id+'")');
ok(B.E('DM.cur.log.length')===logN&&B.E('DM.cur.state.loc')==='Saltmere Docks','resumed with full log + state');
ok(panelText(B.E,B.d).includes('Find the ferryman'),'quest log shown');
ok(panelText(B.E,B.d).includes('Brass key'),'inventory shown');
// summary in prompt
if(!B.E('DM.cur.ended')){Q2.push({narration:'ok',roll:null,changes:[],suggestions:['a','b'],summary:'s2'});B.d.getElementById('dmin').value='look';B.d.querySelector('[data-act=dmsend]').dispatchEvent(new B.w.MouseEvent('click',{bubbles:true}));await tick(40);ok(P2[0].includes('RUNNING SUMMARY:\nwoke')||P2[0].includes('RUNNING SUMMARY'),'summary sent')}
// delete with confirm
B.E('dmAct("dmback",{})');B.d.querySelector('.pxcc').dispatchEvent(new B.w.MouseEvent('click',{bubbles:true}));B.d.querySelector('#ddpop [data-act=dmdel]').dispatchEvent(new B.w.MouseEvent('click',{bubbles:true}));
ok(B.d.body.textContent.includes('cannot be undone'),'delete confirm');
B.d.querySelector('[data-act=dmdelyes]').dispatchEvent(new B.w.MouseEvent('click',{bubbles:true}));await tick(40);
ok(B.E('DM.list.length')===0,'deleted');
console.log('errors',A.errs,B.errs,'fails',fails);
})();
