function panelText(E,d){let t=d.querySelector('.topbar').textContent;['status','inv','wpn','spl','feat','jour'].forEach(k=>{E('VIS.drawer=true;VIS.drawerAnim=false;VIS.tab="'+k+'";render(false)');const b=d.getElementById('dbody');if(b)t+=' '+b.textContent});E('VIS.drawer=false;render(false)');return t}
const {JSDOM}=require('jsdom');const fs=require('fs');
const html='<!doctype html><html><body>'+fs.readFileSync('oathbook_t.html','utf8')+'</body></html>';
const Q=[],P=[],errs=[];
const RC=[]; /* chapter recap calls (long-story memory) are counted apart from DM turns */
const sample=async()=>({text:''});sample.json=async p=>{if(/^CHAPTER RECAP/.test(p)){RC.push(p);throw {code:'upstream_error'}}P.push(p);const r=Q.shift();if(!r)throw {code:'upstream_error'};return JSON.parse(JSON.stringify(r))};
const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.scrollTo=()=>{};w.addEventListener('error',e=>errs.push(e.message));if(!w.crypto)w.crypto=require('crypto').webcrypto;w.claude={use:async n=>n==='sample'?sample:null}}});
const w=dom.window,E=s=>w.eval(s),d=w.document;
const tick=()=>new Promise(r=>setTimeout(r,40));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const click=sel=>d.querySelector(sel).dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const send=async t=>{d.getElementById('dmin').value=t;click('[data-act=dmsend]');await tick()};
(async()=>{
await tick();E('RND.keep=false;rndAll();S.d.name="Wren"');await E('libSave(false)');
E('S.view="play";render(true)');click('[data-act=dmnew]');
Q.push({narration:'*CRACK!* Thunder splits the sky over Port Valen.\n\nBrine and tar sting your nose.\nKira: "Who are you?"\nOld Tom: "Leave her be."',roll:null,scene_type:'talk',new_scene:true,long_travel:false,
 changes:[{op:'time',day:1,time:'Evening'},{op:'location',name:'The Rusty Anchor Tavern, Port Valen'},{op:'npc',name:'Kira',attitude:'wary',voice:'clipped',want:'passage north',secret:'she stole the idol'},{op:'clock_add',title:'The drowning ritual completes',size:3,daily:true},{op:'quest_add',title:'Find the idol'}],
 suggestions:['Buy Kira a drink','Ask Old Tom about the storm','Juggle the tavern knives'],summary:'Wren meets Kira.'});
click('[data-act=dmstart]');await tick();
const dm=d.querySelector('.dme.dm');
ok(dm.querySelector('.dmhdr')&&dm.querySelector('.dmhdr').textContent==='Day 1, Evening - The Rusty Anchor Tavern, Port Valen','header shown');
ok(dm.querySelectorAll('p.say').length===2&&dm.querySelector('p.say b').textContent==='Kira','dialogue lines formatted');
ok(dm.querySelector('.sfx')&&dm.querySelector('.sfx').textContent==='CRACK!','sound word styled');
const stat=panelText(E,d);
ok(stat.includes('Day 1 · Evening')&&stat.includes('The drowning ritual completes')&&stat.includes('Kira')&&!stat.includes('stole the idol'),'panel: time, threat, NPC, secret hidden');
// same scene, repeated suggestion filtered, time backwards rejected, choice recorded
Q.push({narration:'Kira narrows her eyes.',roll:null,scene_type:'talk',changes:[{op:'time',day:1,time:'Morning'},{op:'choice',text:'Promised Kira passage north'},{op:'npc',name:'Kira',attitude:'friendly'}],suggestions:['Buy Kira a drink!','Show Kira the map','Whistle a sea shanty'],summary:'s'});
await send('I offer Kira passage north');
let last=JSON.parse(E('JSON.stringify(DM.cur.log.at(-1))'));
ok(!last.header,'no header when nothing changed');
ok(last.rejected.some(x=>x.includes('backwards')),'time going backwards rejected');
ok(E('DM.cur.suggestions.length')===2&&!E('DM.cur.suggestions.join()').includes('drink'),'repeated suggestion removed');
ok(last.applied.some(x=>x.includes('Kira is now friendly'))&&last.applied.some(x=>x.includes('Remembered')),'attitude + choice applied');
// prompt contents
const p=P.at(-1);
ok(p.includes('secret she stole the idol')&&p.includes('Promised')===false,'prompt before has secret');
// next day: daily clock advances; header changes
Q.push({narration:'Dawn breaks.',roll:null,scene_type:'explore',changes:[{op:'time',day:2,time:'Dawn'}],suggestions:['Check the docks'],summary:'s'});
await send('I sleep in the attic');
last=JSON.parse(E('JSON.stringify(DM.cur.log.at(-1))'));
ok(last.header==='Day 2, Dawn - The Rusty Anchor Tavern, Port Valen','header on new day');
ok(last.applied.some(x=>x.includes('Threat grows: The drowning ritual completes (1/3)')),'daily threat advanced');
ok(P.at(-1).includes('Promised Kira passage north')&&P.at(-1).includes('RECENT SCENE TYPES (oldest first): talk, talk')&&P.at(-1).includes('Buy Kira a drink'),'prompt has choices, scene types, past suggestions');
// long travel -> forced event
E('window._d=dmDie;dmDie=n=>n===20?19:2');
Q.push({narration:'You set out on the coast road.',roll:null,scene_type:'explore',long_travel:true,changes:[{op:'time',day:2,time:'Dusk'},{op:'location',name:'Coast road'}],suggestions:['Keep walking'],summary:'s'});
Q.push({narration:'A cart lies overturned; a merchant waves.\nMerchant: "Help!"',roll:null,scene_type:'talk',changes:[{op:'npc',name:'Merchant',attitude:'desperate'}],suggestions:['Help lift the cart','Check the woods'],summary:'s'});
await send('I travel along the coast to Gull Point');await tick();
E('dmDie=window._d');
const rl=E('DM.cur.log.filter(e=>e.role==="roll").map(e=>e.text).join(" | ")');console.log('  ',rl);
ok(rl.includes('EVENT! Type d6 [2]'),'app rolled random event');
ok(P.at(-1).includes('The app rolled for a random event (long travel): d20 [19]'),'event sent to AI');
ok(E('DM.cur.log.filter(e=>!e.fx).at(-1).text').includes('overturned'),'event narrated');
ok(P.length>=5,'calls '+P.length);
// travel without event (low roll)
E('dmDie=n=>1');Q.push({narration:'Quiet road.',roll:null,scene_type:'explore',long_travel:true,changes:[],suggestions:['Rest'],summary:'s'});
const n=P.length;await send('I walk on');E('dmDie=window._d');
ok(P.length===n+1&&E('DM.cur.log.filter(e=>e.role==="roll").at(-1).text').includes('nothing happens'),'no event, no extra AI call');
// old campaign upgrade
const old=JSON.parse(E('JSON.stringify(DM.cur)'));['day','time','npcs','choices','clocks'].forEach(k=>delete old.state[k]);delete old.pastSug;delete old.scenes;delete old.lastHeader;old.id='old1';
E('DM.list.push('+JSON.stringify(old)+');dmResume("old1")');
ok(E('DM.cur.state.day')===1&&Array.isArray(E('DM.cur.state.npcs'))&&d.querySelector('.topbar'),'old campaign upgraded and renders');
console.log('errors',errs,'fails',fails);
})();
