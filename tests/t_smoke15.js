const {JSDOM}=require('jsdom');const fs=require('fs');
const html='<!doctype html><html><body>'+fs.readFileSync('oathbook_t.html','utf8')+'</body></html>';
function mk(){
  const errs=[],P=[];let w;
  const sample=async()=>({text:''});
  sample.json=async p=>{P.push(p);await new Promise(r=>setTimeout(r,5));
    if(p.includes('running COMBAT')){const c=w.eval('DM').cur;return {narration:'*CLANG!* Steel rings.\nGoblin: "Die!"',enemies:c.combat?c.combat.foes.filter(f=>f.status==='active').map(f=>({id:f.id,action:'attack',attack:w.eval('MON')[f.key].atk[0].n,hit:'It strikes true.',miss:'It whiffs.'})):[],end_combat:null,summary:'fight'}}
    if(p.includes('THE COMBAT HAS ENDED'))return {narration:'Silence falls.',roll:null,changes:[{op:'add_item',name:'Rusty key'}],suggestions:['Search the bodies'],summary:'won'};
    if(p.includes('story assistant'))throw {code:'upstream_error'};
    if(p.includes('Begin the campaign'))return {narration:'Rats pour from the sewer grate!',roll:null,combat:{enemies:[{type:'giant rat'},{type:'giant rat'},{type:'goblin'}]},changes:[{op:'location',name:'Sewers'}],suggestions:[],summary:'s'};
    return {narration:'ok',roll:null,changes:[],suggestions:['Look'],summary:'s'}};
  const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(win){win.OATH_TEST_FIXED_ENEMIES=true;w=win;win.scrollTo=()=>{};win.addEventListener('error',e=>errs.push(e.message));if(!win.crypto)win.crypto=require('crypto').webcrypto;win.claude={use:async n=>n==='sample'?sample:null}}});
  dom.window.eval('pxCbRevStart=function(){}');return {w:dom.window,E:s=>dom.window.eval(s),d:dom.window.document,errs,P};
}
const tick=(ms)=>new Promise(r=>setTimeout(r,ms||30));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const ADJ="(()=>{const c=DM.cur,cb=c.combat;if(!cb||!cb.map)return '';const f=cb.foes.find(f=>f.status==='active');if(!f)return '';f.alt=0;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const x=f.x+dx,y=f.y+dy;if((dx||dy)&&x>=0&&y>=0&&x<10&&y<8&&mapEndOk(c,'pc',x,y)){cb.map.pc={x,y};render(false);return f.id}}return ''})()";
(async()=>{
const A=mk(),{w,E,d}=A;const click=(sel)=>{const el=d.querySelector(sel);if(!el)throw new Error('missing '+sel);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
await tick();
// ---- parser on real roll-line formats
const P=s=>JSON.parse(E('JSON.stringify(rollParse('+JSON.stringify(s)+'))'));
let g=P('You attack Goblin with Longsword: d20 [14] +5 = 19 vs AC 15 → HIT. Damage 1d8 [6] + 3 = 9 slashing');
ok(g.length===2&&g[0].total===19&&g[0].mod===5&&g[1].total===9&&g[1].mod===3&&g[1].label==='Damage','attack+damage groups');
g=P('You attack Goblin with Longsword: d20 with advantage (situation) [20, 7] keeps 20 +5 = 25 vs AC 15 → natural 20, CRITICAL HIT!. Damage 2d8 [3, 4] + 3 = 10 slashing');
ok(g[0].nat==='nat20'&&g[0].dice.filter(x=>x.cls.includes('kept')).length===1&&g[0].dice.filter(x=>x.cls==='drop').length===1&&g[0].total===25,'advantage keeps one, nat20 flagged');
ok(g[1].dice.length===2&&g[1].kv.join()==='3,4'&&g[1].total===10&&g[1].mod===3,'2d8 damage');
g=P('Survival check: d20 with disadvantage [3, 1], kept 1 - 2 = -1 vs DC 12 → FAILURE');
ok(g[0].nat==='nat1'&&g[0].total===-1&&g[0].mod===-2,'disadvantage nat 1 negative total');
g=P('Initiative: You 17 (d20 [12] +5), Goblin 14 (d20 [11] +3). Turn order: You → Goblin');
ok(g.length===2&&g[0].total===17&&g[0].label==='You'&&g[1].total===14&&g[1].label==='Goblin','initiative groups');
g=P('Your turn, round 2: death saving throw (rolled by the app) d20 [14] = 14 → success (1 successes, 0 failures)');
ok(g.length===1&&g[0].total===14&&g[0].mod===0,'death save');
g=P('Hit die: d8 [5] + 2 Constitution = 7 → +7 HP');ok(g[0].total===7&&g[0].mod===2,'hit die');
g=P('You attack Orc: d20 [15] +5 = 20 vs AC 13 → HIT. Damage 1d8 [4] + 3 + Rage 2 + Sneak Attack 1d6 [5] = 14 slashing');
ok(g[1].dice.length===2&&g[1].total===14&&g[1].mod===5,'merged damage with riders');
ok(P('The wind howls.').length===0,'no dice in plain text');
// ---- screens
E('RND.keep=false;RND.locks={0:true,1:true};S.race="human";resetRace();S.cls="wizard";resetClass();rndAll();RND.locks={};S.d.name="Mira"');await tick(60);
ok(E('allValid()')&&E('S.cls')==='wizard','wizard made');
await E('libSave(false)');E('S.view="play";render(true)');click('[data-act=dmnew]');click('[data-act=dmstart]');E('DM.cur.state.temp=99');await tick(120);
ok(E('!!DM.cur.combat'),'combat running');
E('DM.cur.state.hp=DM.cur.state.hpMax;render(false)');ok(d.querySelector('.topbar .hpbar.lv-g'),'vitals HP bar green at full');
ok(d.querySelectorAll('.topbar .pxo-t .orb').length===E('DM.cur.state.slots.max')&&d.querySelectorAll('.topbar .pxo-t .orb.on').length===E('DM.cur.state.slots.max-DM.cur.state.slots.used'),'orbs match slots');
ok(/\d+\/\d+/.test(d.querySelector('.thp b').textContent),'HP numbers shown: '+d.querySelector('.thp b').textContent);
const setHp=(h,t)=>{E('DM.cur.state.hp='+h+';DM.cur.state.temp='+(t||0)+';render(false)')};
setHp(Math.floor(E('DM.cur.state.hpMax')*0.4)||1);ok(d.querySelector('.topbar .hpbar.lv-y')||d.querySelector('.topbar .hpbar.lv-r'),'lower HP changes color (hpMax '+E('DM.cur.state.hpMax')+')');
setHp(1,3);ok(d.querySelector('.topbar .hpbar.lv-r')&&d.querySelector('.topbar .tmpchip')&&/3 temp/.test(d.querySelector('.topbar .tmpchip').textContent),'red at low HP + temp HP bar');
setHp(E('DM.cur.state.hpMax'));
ok(d.querySelectorAll('.cbo-c .hpbar.mini').length===E('DM.cur.combat.order.length'),'mini HP bar per combatant');
ok(/turn/.test(d.querySelector('.turnnow').textContent),'turn banner: '+d.querySelector('.turnnow').textContent);
// get to my turn (temporary HP so random enemy hits can't kill the 5 HP wizard before its first turn; removed after)
E('DM.cur.state.temp=99');
for(let i=0;i<40&&E('DM.cur.combat&&DM.cur.combat.cur')!=='pc';i++){await tick(30);if(E('DM.busy'))continue;if(E('DM.cur.combat&&DM.cur.combat.prompt')){click('[data-act=cbno]');continue}if(d.querySelector('[data-act=cbsimple]'))click('[data-act=cbsimple]')}
E('DM.cur.state.temp=0;DM.cur.state.hp=DM.cur.state.hpMax;render(false)');
ok(E('DM.cur.combat.cur')==='pc','my turn reached');
ok(d.querySelectorAll('.ecos2 .eco2').length===5&&d.querySelectorAll('.ecos2 .eco2.on').length===5,'5 action icons, all ready');
click('[data-act=visobj]');ok(d.querySelector('button.eco2.used'),'free object marked used');
// panels
ok(d.querySelector('.pxtbtn.round'),'one menu button');ok(!d.querySelector('.drawer'),'drawer closed at first');
click('.pxtbtn.round');ok(d.querySelector('.drawer'),'drawer opens');
const tabsTxt=[...d.querySelectorAll('.dtab')].map(x=>x.textContent).join();ok(tabsTxt==='Status,Inventory,Weapons,Spells,Features,Quests & Notes,Portrait,Settings','tabs: '+tabsTxt);
ok(/Skills/.test(d.getElementById('dbody').textContent)&&/proficient/.test(d.getElementById('dbody').textContent),'status tab has a Skills summary row');
click('[data-act=popxvis][data-k="sk:all"]');ok(d.querySelector('#ddpop')&&/Perception/.test(d.querySelector('#ddpop').textContent)&&d.querySelectorAll('#ddpop .pdot:not(.off)').length>=2,'tap Skills shows all skills with proficient marks in a popup');click('#ddpop [data-popclose]');
click('[data-act=popxvis][data-k="ab:str"]');ok(d.querySelector('#ddpop')&&/Strength/.test(d.querySelector('#ddpop').textContent),'tap an ability shows its detail');click('#ddpop [data-popclose]');
click('.dtab[data-k=inv]');ok(/gp/.test(d.getElementById('dbody').textContent),'inventory coins');
click('.dtab[data-k=wpn]');ok(/\d+d\d+/.test(d.getElementById('dbody').textContent),'weapons show damage');
click('.dtab[data-k=spl]');ok(d.querySelectorAll('#dbody [data-act=cbcast]').length>=3,'spell Cast buttons');
const fire=d.querySelector('#dbody [data-act=cbcast]:not([disabled])');ok(fire,'a Cast button is enabled on my turn');
if(fire){const nm=fire.dataset.s;click('#dbody [data-act=cbcast]:not([disabled])');ok(E('DM.cui.mode')==='spell'&&E('DM.cui.spell')===nm&&!d.querySelector('.drawer'),'Cast opens the spell panel and closes the drawer ('+nm+')')}
click('.pxtbtn.round');click('.dback');ok(!d.querySelector('.drawer'),'tapping outside closes the drawer');
click('.cbhandle');ok(d.querySelector('.cbar.collapsed')&&d.querySelectorAll('.cbar.collapsed .eco2').length===5&&/turn/.test(d.querySelector('.cbar.collapsed .turnnow').textContent),'combat bar collapses to a strip');click('.cbhandle');ok(!d.querySelector('.cbar.collapsed'),'and expands again');
ok(d.querySelector('.dmfoot [data-act=cb][data-v=attack]')&&d.querySelector('.dmfoot [data-act=cb][data-v=end]'),'action row is in the footer');
E('DM.cui={};render(false)');
// real attack for dice animation: wizard may have no weapon button; use quarterstaff/dagger
if(d.querySelector('[data-act=cb][data-v=attack]:not([disabled])')){
  click('[data-act=cb][data-v=attack]');{const _t=E(ADJ);click(_t?'[data-act=cbpick][data-k=tgt][data-v='+_t+']':'[data-act=cbpick][data-k=tgt]')};
  const before=E('DM.cur.log.length');click('[data-act=cbgo]');
  const newRolls=E('DM.cur.log.slice('+before+').filter(e=>e.role==="roll").length');
  ok(newRolls>=1,'attack produced roll lines');
  ok(d.querySelector('.dme.roll.rolling')&&d.querySelector('svg.die.tumble'),'dice are tumbling right after the roll');
  // the real number is already stored; check text after finish equals log
  await tick(1200);
  ok(!d.querySelector('.dme.rolling')&&!d.querySelector('svg.die.tumble'),'animation finished within ~1s');
  const last=[...d.querySelectorAll('.dme.roll.hasdice')].pop();
  const logTxt=E('DM.cur.log.filter(e=>e.role==="roll").pop().text');
  const firstDie=last.querySelector('svg.die text').textContent;
  ok(new RegExp('\\['+firstDie+'[\\],]').test(logTxt),'first die shows the app-rolled number '+firstDie+' (log: '+logTxt.slice(0,60)+')');
  ok(/=\s*\d+/.test((last.querySelector('.dform')||last.querySelector('.pxcbt')).textContent),'result formula shown in the short line');
  // skip
  click('[data-act=cb][data-v=end]');
}
// toggle off
click('.pxtbtn.round');click('.dtab[data-k=set]');click('.drawer [data-act=navanim]');ok(E('VIS.anim')===false&&d.querySelector('.drawer [data-act=navanim]').getAttribute('aria-checked')==='false'&&!d.querySelector('.pxdiceind.on'),'dice animation switched off in Settings, top bar icon shows it');
click('.drawer [data-act=navanim]');ok(E('VIS.anim')===true&&d.querySelector('.pxdiceind.on'),'and on again');click('.dback');
console.log('errors',A.errs,'fails',fails);
process.exit(0);
})();
