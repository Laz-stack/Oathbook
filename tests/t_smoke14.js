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
E('RND.keep=false;RND.locks={0:true,1:true};S.race="human";resetRace();S.cls="fighter";resetClass();rndAll();RND.locks={};S.d.name="Brann"');await tick(60);ok(E('allValid()')&&E('S.cls')==='fighter','fighter made');
await E('libSave(false)');E('S.view="play";render(true)');click('[data-act=dmnew]');
click('[data-act=dmstart]');await tick(80);
ok(E('!!DM.cur.combat'),'combat started from DM reply');if(!E('!!DM.cur.combat')){console.log(E('DM.cur.log.map(e=>e.role+": "+e.text.slice(0,140))').join('\n'));process.exit(0)}
ok(E('DM.cur.combat.foes.length')===2,'budget trimmed 3 enemies to 2 on Normal: '+E('DM.cur.combat.foes.map(f=>f.name).join()'));
console.log('  ',E('DM.cur.log.filter(e=>e.role!=="dm").slice(-2).map(e=>e.text).join(" | ")'));
ok(d.querySelector('.cbo-c.cur'),'current turn highlighted');
// play the fight (a sturdy hero, so random dice cannot end it with the hero down: the XP check needs a win)
E('DM.cur.state.hpMax=DM.cur.state.hp=200');
let rounds=0;
while(E('!!DM.cur.combat')&&rounds<30){
  await tick(20);
  if(E('DM.busy'))continue;
  if(E('DM.cur.combat&&DM.cur.combat.prompt')){click('[data-act=cbno]');continue}
  if(E('DM.cur.combat&&DM.cur.combat.cur')!=='pc'){if(E('DM.err'))console.log('   DM ERR',E('DM.err'));if(d.querySelector('[data-act=cbsimple]'))click('[data-act=cbsimple]');continue}
  rounds++;
  if(E('DM.cur.state.hp')>0){
    if(rounds===1){ // economy check
      click('[data-act=cb][data-v=attack]');
      {const _t=E(ADJ);click(_t?'[data-act=cbpick][data-k=tgt][data-v='+_t+']':'[data-act=cbpick][data-k=tgt]')};click('[data-act=cbgo]');
      ok(E('DM.cur.combat?DM.cur.combat.pc.act:true'),'action marked used');
      ok(!d.querySelector('[data-act=cb][data-v=attack]')||d.querySelector('[data-act=cb][data-v=attack]').disabled,'attack button disabled after use');
      if(E('!!DM.cur.combat')&&d.querySelector('[data-act=popxcbmore]'))click('[data-act=popxcbmore]');
      if(E('!!DM.cur.combat')&&d.querySelector('[data-act=cb][data-v=secondwind]:not([disabled])')){click('[data-act=cb][data-v=secondwind]');ok(E('DM.cur.combat?DM.cur.combat.pc.bonus:true'),'second wind uses bonus action '+E('DM.cuiErr')+' hp '+E('DM.cur.state.hp')+'/'+E('DM.cur.state.hpMax'))}
      if(E('!!DM.cur.combat')){click('[data-act=cb][data-v=move]');if(d.querySelector('.mc.reach:not(.prov)'))click('.mc.reach:not(.prov)');else{click('.mc.reach');ok(d.querySelector('.pxoapop [data-act=popxoago]'),'opportunity attack warning before moving');click('[data-act=popxoago]')}ok(E('DM.cur.combat?DM.cur.combat.pc.move:5')>0,'movement used')}
    }else if(E('!!DM.cur.combat')){click('[data-act=cb][data-v=attack]');{const _t=E(ADJ);click(_t?'[data-act=cbpick][data-k=tgt][data-v='+_t+']':'[data-act=cbpick][data-k=tgt]')};click('[data-act=cbgo]')}
  }
  if(E('!!DM.cur.combat&&DM.cur.combat.cur==="pc"'))click('[data-act=cb][data-v=end]');
  await tick(40);
}
await tick(100);
const logs=E('DM.cur.log.filter(e=>e.role==="roll").map(e=>e.text)');
// verify arithmetic of every "d20 [...] +b = total" line
let bad=0,checked=0;logs.forEach(t=>{const re=/d20[^\[]*\[([\d, ]+)\](?: keeps (\d+))?(?: \(Lucky[^)]*\))? ([+-]\d+)(?: \+ Bless (\d+))?(?: - Bane (\d+))? = (-?\d+)/g;let m;while((m=re.exec(t))){checked++;const ds=m[1].split(',').map(Number);const kept=m[2]?+m[2]:ds[0];if(kept+ +m[3]+(+m[4]||0)-(+m[5]||0)!==+m[6]){bad++;console.log('   BAD',t.slice(0,160))}}});
ok(bad===0&&checked>=2,'attack/save arithmetic correct in '+checked+' rolls');
console.log('   sample:',logs.find(t=>t.startsWith('You attack')),'\n   foe:',logs.find(t=>/attacks you/.test(t)));
const ended=E('DM.cur.ended');
if(!ended){
  ok(E('DM.cur.state.xp')===50,'XP awarded 2 x 25 = '+E('DM.cur.state.xp')+(E('DM.cur.state.xp')===50?'':' DIAG '+E('JSON.stringify({hp:DM.cur.state.hp,cb:!!DM.cur.combat,L:DM.cur.log.filter(e=>e.role!=="dm").slice(-8).map(e=>e.text.slice(0,200))})')));
  ok(d.querySelector('[data-act=cbrest][data-v=short]'),'rest offer shown');
  ok(E('DM.cur.state.inv.some(i=>i.name==="Rusty key")'),'aftermath narrated and loot added');
}else console.log('   (character died this run)');if(ended)console.log(E('DM.cur.log.filter(e=>e.role!=="dm").map(e=>"     "+e.text.slice(0,150))').join('\n'))
console.log('errors',A.errs);
// ===== engine unit checks on a wizard =====
const B=mk();await tick();
B.E('RND.keep=false;RND.locks={0:true,1:true};S.race="human";resetRace();S.cls="wizard";resetClass();rndAll();RND.locks={};S.d.name="Ilsa"');await tick(60);
const ch=JSON.parse(B.E('buildJSON()')).character;
ch.spellcasting.cantrips=['Fire Bolt','Ray of Frost','Light'];ch.spellcasting.firstLevelSpells=[{name:'Magic Missile',prepared:true},{name:'Sleep',prepared:true},{name:'Shield',prepared:true},{name:'Mage Armor',prepared:true},{name:'Burning Hands',prepared:true}];
B.E('DM.ai="on";DM.cur={id:"t",settings:{tone:"heroic",setting:"classic",difficulty:"hard"},character:'+JSON.stringify(ch)+',log:[],summary:"",state:dmNewState('+JSON.stringify(ch)+')};dmUpgrade(DM.cur);DM.screen="play";S.view="play";');
B.E('dmCombatStart(DM.cur,{enemies:[{type:"orc"}]})');
const c=()=>B.E('DM.cur');
ok(B.E('DM.cur.combat.foes.length')===1,'one orc allowed on hard');
B.E('DM.cur.combat.cur="pc";DM.cur.combat.pc=cbFresh(DM.cur)');
const slots0=B.E('DM.cur.state.slots.used');
B.E('cbCast(DM.cur,"Magic Missile",["e1"])');
ok(B.E('DM.cur.state.slots.used')===slots0+1,'magic missile used a slot');
console.log('   ',B.E('DM.cur.log.filter(e=>!e.fx).at(-1).text'));
ok(/1d4 \[\d\] \+ 1 = \d/.test(B.E('DM.cur.log.filter(e=>!e.fx).at(-1).text')),'missile darts auto-hit 1d4+1');
ok(B.E('cbCast(DM.cur,"Fire Bolt",["e1"])')==='Action already used.','one action per turn');
B.E('DM.cur.combat.pc=cbFresh(DM.cur)');B.E('cbCast(DM.cur,"Fire Bolt",["e1"])');ok(B.E('DM.cur.state.slots.used')===slots0+1,'cantrip used no slot');
// crit doubling and nat 1
B.E('window._d=dmDie;dmDie=n=>n===20?20:1');B.E('DM.cur.combat.pc=cbFresh(DM.cur);DM.cur.combat.foes[0].hp=99;DM.cur.combat.foes[0].max=99;DM.cur.combat.foes[0].status="active"');B.E('cbCast(DM.cur,"Fire Bolt",["e1"])');
ok(/CRITICAL HIT!.*2d10 \[1, 1\]/.test(B.E('DM.cur.log.filter(e=>!e.fx).at(-1).text')),'natural 20 doubles damage dice');
B.E('dmDie=n=>1');B.E('DM.cur.combat.pc=cbFresh(DM.cur)');B.E('cbCast(DM.cur,"Fire Bolt",["e1"])');
ok(/natural 1, MISS/.test(B.E('DM.cur.log.filter(e=>!e.fx).at(-1).text')),'natural 1 misses');
// advantage on prone target: keep higher
B.E('dmDie=(()=>{let i=0;return n=>n===20?[3,17][i++%2]:2})()');B.E('DM.cur.combat.foes[0].cond=["prone"];DM.cur.combat.pc=cbFresh(DM.cur)');
B.E('cbCast(DM.cur,"Shocking Grasp",["e1"])');// not known -> narrative? use attack instead
B.E("(()=>{const c=DM.cur,cb=c.combat;if(!cb.map)return;const f=cb.foes[0],p=cb.map.pc;f.alt=0;f.x=-9;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const x=p.x+dx,y=p.y+dy;if(f.x===-9&&(dx||dy)&&x>=0&&y>=0&&x<10&&y<8&&mapEndOk(c,'e1',x,y)){f.x=x;f.y=y}}})()");B.E('DM.cur.combat.pc=cbFresh(DM.cur)');B.E('cbAttack(DM.cur,DM.cur.character.attacks[0].name,"e1","normal","action")');
console.log('   ',B.E('DM.cur.log.filter(e=>!e.fx).at(-1).text').slice(0,170));
ok(/with advantage \(target prone\) \[3, 17\] keeps 17/.test(B.E('DM.cur.log.filter(e=>!e.fx).at(-1).text'))||/ranged/.test(B.E('DM.cur.log.filter(e=>!e.fx).at(-1).text')),'advantage keeps higher die');
B.E('dmDie=window._d;DM.cur.combat.foes[0].cond=[]');
// shield reaction
B.E('DM.cur.combat.cur="e1";DM.cur.state.hp=DM.cur.state.hpMax;dmDie=(n=>n===20?10:3);DM.cur.combat.foes[0].status="active";DM.cur.combat.foes[0].hp=15');
const res=B.E('cbFoeTurn(DM.cur,DM.cur.combat.foes[0])');
console.log('   foe vs AC',B.E('cbAC(DM.cur)'),'result',res,B.E('JSON.stringify(DM.cur.combat.prompt&&DM.cur.combat.prompt.kind)'));
if(res==='paused'){B.E('DM.cur.combat.plans={}');B.E('window.cbRun=()=>{}');B.E('cbAnswer(DM.cur,true)');ok(/now misses/.test(B.E('DM.cur.log.filter(e=>!e.fx).at(-1).text'))&&B.E('DM.cur.combat.fx.shield'),'Shield turns hit into miss, +5 AC')}
B.E('dmDie=window._d');
// sleep vs undead
const C2=mk();await tick();
B.E('dmCombatStart(DM.cur,{enemies:[{type:"skeleton"}]})');
B.E('DM.cur.combat.cur="pc";DM.cur.combat.pc=cbFresh(DM.cur);DM.cur.state.slots.used=0;DM.cur.state.hp=DM.cur.state.hpMax;DM.cur.state.cond=[];DM.cur.state.death={s:0,f:0,stable:false,dead:false}');/* earlier random hits can leave the hero down: start this check awake */B.E('cbCast(DM.cur,"Sleep",[])');
ok(/Undead are immune/.test(B.E('DM.cur.log.filter(e=>!e.fx).at(-1).text'))&&!B.E('DM.cur.combat.foes[0].fx.asleep'),'sleep does not affect undead');
// skeleton bludgeoning vulnerability
B.E('DM.cur.combat.foes[0].hp=13');const t=B.E('cbFoeDamage(DM.cur,DM.cur.combat.foes[0],4,"bludgeoning",{})');ok(/doubled to 8/.test(t)&&B.E('DM.cur.combat.foes[0].hp')===5,'vulnerability doubles damage');
// zombie fortitude
B.E('dmCombatStart(DM.cur,{enemies:[{type:"zombie"}]})');B.E('dmDie=n=>20;DM.cur.combat.foes[0].hp=5');const zt=B.E('cbFoeDamage(DM.cur,DM.cur.combat.foes[0],8,"slashing",{})');B.E('dmDie=window._d');
ok(/Undead Fortitude/.test(zt)&&B.E('DM.cur.combat.foes[0].hp')===1,'zombie Undead Fortitude');
// death and dying in combat
B.E('dmCombatStart(DM.cur,{enemies:[{type:"bandit"}]})');B.E('DM.cur.state.hp=3;DM.cur.state.temp=0;DM.cur.combat.fx={}');
const dt=B.E('cbPcDamage(DM.cur,5,"slashing",false)');ok(B.E('DM.cur.state.hp')===0&&B.E('DM.cur.state.cond.includes("unconscious")')&&B.E('DM.cur.state.cond.includes("prone")'),'0 HP: unconscious and prone');
B.E('cbPcDamage(DM.cur,2,"slashing",true)');ok(B.E('DM.cur.state.death.f')===2,'crit while down = 2 failures');
B.E('DM.cur.state.death.f=0;DM.cur.combat.turn=DM.cur.combat.order.findIndex(o=>o.id==="pc");window.cbAsk=()=>{}');
B.E('dmDie=n=>20');B.E('cbPcTurnStart(DM.cur)');B.E('dmDie=window._d');
ok(B.E('DM.cur.state.hp')===1&&/natural 20/.test(B.E('DM.cur.log.filter(e=>!e.fx).at(-1).text')),'death save natural 20: back with 1 HP');
B.E('DM.cur.state.hp=0;DM.cur.state.death={s:0,f:0,stable:false,dead:false};dmDie=n=>1');B.E('cbPcTurnStart(DM.cur)');B.E('dmDie=window._d');
ok(B.E('DM.cur.state.death.f')===2,'death save natural 1 = two failures');
// rage halves
const R=mk();await tick();
R.E('RND.keep=false;RND.locks={0:true,1:true};S.race="human";resetRace();S.cls="barbarian";resetClass();rndAll();RND.locks={};S.d.name="Ka"');await tick(60);
const bch=JSON.parse(R.E('buildJSON()')).character;
R.E('DM.cur={id:"r",settings:{tone:"heroic",setting:"classic",difficulty:"normal"},character:'+JSON.stringify(bch)+',log:[],summary:"",state:dmNewState('+JSON.stringify(bch)+')};dmUpgrade(DM.cur)');
R.E('dmCombatStart(DM.cur,{enemies:[{type:"bandit"}]})');R.E('DM.cur.combat.cur="pc";DM.cur.combat.pc=cbFresh(DM.cur)');
ok(R.E('cbFeature(DM.cur,"rage")')===''&&R.E('DM.cur.state.feat.rage')===1,'rage uses bonus action and a use');
const hp0=R.E('DM.cur.state.hp');R.E('cbPcDamage(DM.cur,7,"slashing",false)');ok(R.E('DM.cur.state.hp')===hp0-3,'rage halves slashing (7 -> 3)');
// resume mid-combat (save + reopen)
R.E('DM.cur.combat.cur="pc";DM.cur.combat.pc=cbFresh(DM.cur)');
const saved=R.E('JSON.stringify(DM.cur)');
const Z=mk();await tick();Z.E('DM.list=['+saved+'];S.view="play";render(true);dmResume("r")');
ok(Z.d.querySelector('.cbturn')&&Z.d.querySelector('[data-act=cb][data-v=attack]'),'reopened campaign shows the fight on your turn');
ok(Z.E('DM.cur.combat.fx.rage')===10,'rage still active after reopening');
console.log('errors',A.errs,B.errs,R.errs,Z.errs,'fails',fails);
})();
