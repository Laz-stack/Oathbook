const {JSDOM}=require('jsdom');const fs=require('fs');
const html='<!doctype html><html><body>'+fs.readFileSync('oathbook_t.html','utf8')+'</body></html>';
const tick=(ms)=>new Promise(r=>setTimeout(r,ms||30));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];let w;
const sample=async()=>({text:''});
sample.json=async p=>{await tick(5);
  if(p.includes('running COMBAT')){const c=w.eval('DM').cur;return {narration:'Clash.',enemies:c.combat?c.combat.foes.filter(f=>f.status==='active').map(f=>({id:f.id,action:'hold'})):[],end_combat:null,summary:'f'}}
  if(p.includes('Begin the campaign'))return {narration:'Goblins!',roll:null,combat:{terrain:'forest',enemies:[{type:'goblin'}]},changes:[],suggestions:[],summary:'s'};
  if(p.includes('story assistant'))throw {code:'upstream_error'};
  return {narration:'ok',roll:null,changes:[],suggestions:[],summary:'s'}};
const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(win){win.OATH_TEST_FIXED_ENEMIES=true;w=win;win.scrollTo=()=>{};win.addEventListener('error',e=>errs.push(e.message));if(!win.crypto)win.crypto=require('crypto').webcrypto;win.claude={use:async n=>n==='sample'?sample:null}}});
const E=s=>w.eval(s),d=w.document;
const click=sel=>{const el=typeof sel==='string'?d.querySelector(sel):sel;if(!el)throw new Error('missing '+sel);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}))};
(async()=>{
await tick(80);
ok(E('JSON.stringify(S.look)')===E('JSON.stringify(LOOK_DEF)'),'default look in state');
E('S.view="create";S.step=0;S.race="human";resetRace();render(true)');
ok(d.querySelector('#summary .sumpor svg.por'),'summary shows a live portrait');
const h1=d.querySelector('#summary .sumpor').innerHTML;
E('S.race="dwarf";resetRace();render(false)');
const h2=d.querySelector('#summary .sumpor').innerHTML;ok(h1!==h2,'portrait changes when race changes');
E('S.cls="wizard";resetClass();render(false)');ok(d.querySelector('#summary .sumpor').innerHTML!==h2,'portrait changes when class changes');
click('#summary .sumpor');ok(E('S.step')===7&&d.querySelector('.lookbox .lookprev svg'),'tapping it opens the portrait editor (Details)');
click('.swatch[data-k=skin][data-v=deep]');ok(E('S.look.skin')==='deep'&&d.querySelector('.lookprev').innerHTML.includes('#4e2f1e'),'skin swatch updates the preview');
click('[data-act=look][data-k=hair][data-v=topknot]');ok(E('S.look.hair')==='topknot','hair style chip');
click('[data-act=look][data-k=bg][data-v=forest]');ok(E('S.look.bg')==='forest','background chip');
E('act("look",{k:"skin",v:"purple"},null);');ok(E('S.look.skin')==='light','bad value cleaned to default');
const seen=new Set();for(let i=0;i<12;i++){click('[data-act=lookrnd]');seen.add(E('JSON.stringify(S.look)'));ok(E('JSON.stringify(lookClean(S.look))===JSON.stringify(S.look)'),'random look '+(i+1)+' valid')}
ok(seen.size>8,'random looks vary ('+seen.size+'/12 different)');
// build full character
E('RND.keep=false;RND.locks={0:true,1:true};S.race="dwarf";resetRace();S.cls="fighter";resetClass();rndAll();RND.locks={};S.d.name="Borga"');await tick(40);
E('S.look={skin:"tan",hair:"braid",hairColor:"ginger",beard:"braided",accent:"green",bg:"stone"};S.view="sheet";render(true)');
ok(d.querySelector('.sheetpor svg.por'),'sheet shows the portrait');
const J=JSON.parse(d.getElementById('jsonbox').value);
ok(J.character.portrait&&J.character.portrait.race==='dwarf'&&J.character.portrait.cls==='fighter'&&J.character.portrait.beard==='braided','JSON character.portrait: '+JSON.stringify(J.character.portrait));
ok(J.choices.look&&J.choices.look.hairColor==='ginger','JSON choices.look');
await E('libSave(false)');await tick(40);
E('S.view="library";render(true)');ok(d.querySelector('.pxcc .pxfr svg.por'),'library row avatar');
// import with a changed look and a broken value
const J2=JSON.parse(JSON.stringify(J));J2.choices.d.name='Borga Two';J2.choices.look={skin:'deep',hair:'wild',hairColor:'white',beard:'short',accent:'violet',bg:'nope'};
await E('libImportText('+JSON.stringify(JSON.stringify(J2))+',"t")');await tick(40);
const it=E('JSON.stringify(LIB.items.find(x=>x.name==="Borga Two").choices.look)');
ok(it===JSON.stringify({skin:'deep',hair:'wild',hairColor:'white',beard:'short',accent:'violet',bg:'night'}),'import keeps look, fixes bad background: '+it);
const id=E('LIB.items.find(x=>x.name==="Borga Two").id');E('libOpen("'+id+'")');
ok(E('S.look.hair')==='wild'&&E('S.look.accent')==='violet','opening loads the look back');
// old file without look
const J3=JSON.parse(JSON.stringify(J));J3.choices.d.name='Oldie';delete J3.choices.look;delete J3.character.portrait;
await E('libImportText('+JSON.stringify(JSON.stringify(J3))+',"t")');await tick(40);
ok(E('JSON.stringify(LIB.items.find(x=>x.name==="Oldie").choices.look)')===E('JSON.stringify(LOOK_DEF)'),'older file without a look gets the default');
// campaign token
E('S.view="play";DM.screen="list";render(true)');E('DM.setup.charId=LIB.items.find(x=>x.name==="Borga").id');
E('DM.screen="setup";render(true)');click('[data-act=dmstart]');await tick(200);
ok(E('!!DM.cur.combat&&!!DM.cur.combat.map'),'fight with map started');
ok(d.querySelector('.bmap .tok.me.haspor .tpor svg.por'),'my map token uses the portrait');
ok(E('DM.cur.character.portrait.beard')==='braided','campaign copy keeps the portrait');
ok(d.querySelector('.bmap .tok.foe .tpor svg.mon'),'enemy tokens now show monster art');
E('delete DM.cur.character.portrait;render(false)');ok(d.querySelector('.bmap .tok.me.haspor svg'),'older campaign falls back to the library look');
E('DM.cur.charId="zzz";render(false)');ok(d.querySelector('.bmap .tok.me.haspor svg'),'no library copy: falls back to race/class');
console.log('errors',errs,'fails',fails);process.exit(fails?1:0);
})();
