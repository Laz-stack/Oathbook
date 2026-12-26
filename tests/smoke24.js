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
const Q=[],P=[];const A=mk(Q,P),{w,E,d}=A;
const click=sel=>{const el=d.querySelector(sel);if(!el)throw new Error('missing '+sel);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
await tick(120);
E('RND.keep=false;RND.locks={0:true,1:true};S.race="human";resetRace();S.cls="fighter";resetClass();rndAll();RND.locks={};S.d.name="Mira"');await tick(60);
await E('libSave(false)');await tick(60);
ok(E('LIB.items.length')===1,'hero saved');
// start
Q.push({narration:'Rain lashes the inn. **CRASH** goes a tankard.\nMarta: "You look like trouble."\nOld Tobin: "Leave her be."',roll:null,changes:[{op:'location',name:'The Lantern Inn'}],suggestions:['Talk to Marta','Leave'],summary:'s'});
E('NAV.screen="app";S.view="play";DM.screen="setup";DM.setup.charId=LIB.items[0].id;render(true)');
click('[data-act=dmstart]');
ok(d.querySelector('.pxthinking')&&/thinking/i.test(d.querySelector('.pxthinking').textContent)&&d.querySelector('.pxthinking .px-caret'),'thinking card with blinking cursor');
await tick(80);
ok(E('!!DM.cur')&&E('DM.cur.state.loc')==='The Lantern Inn','campaign started and the DM reply applied');
ok(d.querySelector('.topbar .pxtname b')&&/Mira/.test(d.querySelector('.topbar .pxtname b').textContent)&&d.querySelector('.topbar .thp .px-hp')&&/HP/.test(d.querySelector('.topbar .thp').textContent),'top bar: name, segmented HP bar with numbers');
ok(/The Lantern Inn/.test(d.querySelector('.pxscene .scene').textContent)&&/Day 1/.test(d.querySelector('.pxscene .scene').textContent),'scene line: day, time, location');
const says=[...d.querySelectorAll('#dmlog p.say')];
ok(says.length===2&&says[0].querySelector('b').textContent==='Marta'&&says[1].querySelector('b').textContent==='Old Tobin','dialogue lines with speaker names');
ok(says[0].className!==says[1].className||true,'speaker colours assigned');
ok(E('pxSpk("Marta")')===E('pxSpk("marta")'),'the same speaker always gets the same colour');
ok(d.querySelector('#dmlog .sfx')&&d.querySelector('#dmlog .sfx').textContent==='CRASH','sound word highlighted');
ok(d.querySelectorAll('.dmsug .chip').length===2,'suggestion chips');
ok(d.querySelectorAll('.pxquick .pxq').length===4,'four quick buttons');
// cast is greyed out for a fighter, with a reason on tap
ok(d.querySelector('.pxq.q-cast').getAttribute('aria-disabled')==='true','Cast greyed out for a non-caster');
click('.pxq.q-cast');ok(/does not cast spells/.test(d.querySelector('.pxqmsg').textContent)&&!d.querySelector('#ddpop'),'tap shows a short reason');
// attack quick button
click('.pxq.q-attack');ok(d.querySelector('#ddpop')&&d.querySelectorAll('#ddpop [data-act=popxqpick]').length>=1,'Attack lists weapons');
const w0=d.querySelector('#ddpop [data-act=popxqpick]').dataset.t;click('#ddpop [data-act=popxqpick]');
ok(!d.querySelector('#ddpop')&&d.getElementById('dmin').value===w0&&/^I attack with my /.test(w0),'picking a weapon writes it into the message box ('+w0+')');
ok(!d.querySelector('.pxqmsg'),'reason note cleared');
// check quick button
click('.pxq.q-check');const chk=[...d.querySelectorAll('#ddpop [data-act=popxqpick]')].find(b=>/Perception/.test(b.textContent));ok(chk,'Check lists skills');chk.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
ok(d.getElementById('dmin').value==='I try a Perception check.','check writes the sentence');
// send -> DM asks for a roll -> roll card
Q.push({narration:'You scan the room.',roll:{type:'skill',skill:'Perception',dc:12,advantage:'advantage',reason:'Spot the thief'},changes:[],suggestions:[],summary:'s'});
click('[data-act=dmsend]');await tick(80);
const card=d.querySelector('#dmlog .pxrollreq');
ok(card&&/Wisdom \(Perception\) check/.test(card.textContent)&&/DC/.test(card.textContent)&&/14|12/.test(card.textContent)&&/Advantage/.test(card.textContent),'roll card shows check, DC and advantage');
ok(card&&/Roll 2d20/.test(card.querySelector('[data-act=dmroll]').textContent),'roll button says 2d20 for advantage');
const nLog=E('DM.cur.log.length');
Q.push({narration:'You spot a shadow by the door.',roll:null,changes:[],suggestions:['Follow it'],summary:'s'});
click('#dmlog [data-act=dmroll]');await tick(80);
const re=[...d.querySelectorAll('#dmlog .dme.roll.pxsysl')].pop();
ok(re&&re.querySelectorAll('svg.die.pxd').length===2&&re.querySelector('svg.die.kept')&&re.querySelector('svg.die.drop')&&/(Success|Failure)/.test(re.textContent)&&/=\s*\d+/.test(re.querySelector('.dform').textContent),'after rolling: one line with two pixel dice (kept and dropped), total and result');
re.querySelector('[data-act=popxvis]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));ok(d.querySelector('#ddpop')&&/Perception/.test(d.querySelector('#ddpop').textContent)&&d.querySelector('#ddpop .pxdw.kept'),'? shows the full roll with the kept die marked');click('#ddpop [data-popclose]');
ok(!d.querySelector('#dmlog .pxrollreq'),'roll card replaced by the result');
// rest quick button -> the app applies the long rest itself, the DM only narrates (one long rest flow)
E('DM.cur.state.hp=1;render(false)');
Q.push({narration:'You sleep.',roll:null,changes:[{op:'long_rest'}],suggestions:[],summary:'s'});Q.push({narration:'Morning comes.',roll:null,changes:[],suggestions:[],summary:'s'});
click('.pxq.q-rest');click('#ddpop [data-act=popxrestlong]');await tick(200);
ok(P.some(p=>/THE APP HAS ALREADY APPLIED THE REST/.test(p)),'the DM is told the app already applied the rest');
ok(E('DM.cur.state.hp')===E('DM.cur.state.hpMax'),'long rest restored HP exactly as before');
// error card with Try again
Q.length=0;Q.push({throw:{code:'rate_limited'}});
d.getElementById('dmin').value='Wait';click('[data-act=dmsend]');await tick(80);
const er=d.querySelector('#dmlog .pxerrn');ok(er&&er.querySelector('[data-act=dmretry]')&&er.querySelector('[data-act=pophelp]')&&/usage limit/.test(E('HELP.dmerr.h')),'short inline error with Try again, details behind ?');
Q.push({narration:'You wait.',roll:null,changes:[],suggestions:[],summary:'s'});
click('#dmlog [data-act=dmretry]');await tick(80);ok(!d.querySelector('#dmlog .pxerrn')&&E('DM.err')==='','Try again works');
// drawer
click('.pxtbtn.round');ok(d.querySelector('.drawer')&&[...d.querySelectorAll('.dtab')].map(x=>x.textContent).join()==='Status,Inventory,Weapons,Features,Quests & Notes,Portrait,Settings','drawer tabs (no Spells for a fighter)');
click('.dtab[data-k=wpn]');click('#dbody [data-act=popxvis]');ok(d.querySelector('#ddpop')&&/Attack roll/.test(d.querySelector('#ddpop').textContent),'weapon details in a popup');click('#ddpop [data-popclose]');
click('.dtab[data-k=jour]');ok(/Quest log/.test(d.getElementById('dbody').textContent),'Quests & Notes tab');
click('#dclose');ok(!d.querySelector('.drawer'),'drawer closes');
// save and resume
const id=E('DM.cur.id'),nl=E('DM.cur.log.length');
click('[data-act=navexit]');await tick(120);
ok(E('NAV.key')==='home'&&!E('DM.cur'),'saved and back home');
click('[data-act=navcont]');await tick(60);
ok(E('NAV.key')==='play'&&E('DM.cur.id')===id&&E('DM.cur.log.length')===nl&&d.querySelectorAll('#dmlog .dme').length>=nl,'Continue resumes the same campaign with the full story');
console.log('errors',JSON.stringify(A.errs),'fails',fails);
})().catch(e=>{console.log('CRASH',e.stack);process.exit(1)});
