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

(async()=>{
const A=mk(),{w,E,d}=A;const click=(sel)=>{const el=d.querySelector(sel);if(!el)throw new Error('missing '+sel);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
await tick();
E('RND.keep=false;RND.locks={0:true,1:true};S.race="human";resetRace();S.cls="fighter";resetClass();rndAll();RND.locks={};S.d.name="Brann"');await tick(60);
await E('libSave(false)');E('S.view="play";render(true)');click('[data-act=dmnew]');click('[data-act=dmstart]');await tick(120);
ok(E('!!(DM.cur.combat&&DM.cur.combat.map)'),'battle map created');
ok(d.querySelectorAll('.bmap .mc').length===80,'10 x 8 grid rendered');
ok(d.querySelectorAll('.bmap .tok').length===E('1+DM.cur.combat.foes.length'),'one token per creature');
ok(/Battle map/.test(E('DM.cur.log.map(e=>e.text).join(" ")')),'map intro logged');
// deterministic test board
const SET=(g,pc,foes)=>E(`(()=>{const c=DM.cur,cb=c.combat;cb.map.g=${JSON.stringify(g)};cb.map.pc=${JSON.stringify(pc)};const F=${JSON.stringify(foes)};cb.foes.forEach((f,i)=>{const o=F[i];if(!o){f.status='fled';return}Object.assign(f,{status:'active',cond:[],fx:{},react:false,dodge:false,alt:0},o);if(o.key){const M=MON[o.key];f.hp=f.max=M.hp;f.ac=M.ac;f.name=M.name}});cb.cur='pc';cb.prompt=null;c.state.hp=c.state.hpMax;c.state.temp=0;c.state.cond=[];c.state.death={s:0,f:0,stable:false,dead:false};cb.pc=cbFresh(c);cb.react=false;c.state.hp=c.state.hpMax;c.state.cond=[];render(false)})()`);
const row='..........';const G=rows=>rows.join('');
E('DM.cur.combat.foes.length<2&&(DM.cur.combat.foes.push(Object.assign({},DM.cur.combat.foes[0],{id:"e2",name:"Goblin 2",cond:[],fx:{}})),DM.cur.combat.order.push({id:"e2",name:"Goblin 2",init:1,tb:0}))');
// distance
SET(G([row,row,row,row,row,row,row,row]),{x:0,y:0},[{x:3,y:2,key:'goblin'},{x:9,y:7,key:'goblin'}]);
ok(E('mapD(DM.cur,"pc","e1")')===15,'distance 3 squares (diagonals count 5 ft) = 15 ft');
E('DM.cur.combat.foes[0].alt=20');ok(E('mapD(DM.cur,"pc","e1")')===20,'3D distance uses height when larger (20 ft up)');
// movement costs
SET(G(['.~~.......','.#........',row,row,row,row,row,row]),{x:0,y:0},[{x:9,y:7,key:'goblin'},{x:9,y:6,key:'goblin'}]);
let O=E('JSON.stringify(cbMapPcOptions(DM.cur))');O=JSON.parse(O);
ok(O[1]&&O[1].cost===10,'difficult terrain costs 10 ft');
ok(O[3]&&O[3].cost===20,'path picks the cheapest route around difficult terrain: '+(O[3]&&O[3].cost));
ok(!O[11],'walls cannot be entered');
ok(O[21]&&O[21].cost===10,'diagonal steps cost 5 ft');
ok(!O[7*10+9]&&!O[70]&&O[60],'squares beyond 30 ft are not offered');
SET(G(['.C........',row,row,row,row,row,row,row]),{x:0,y:0},[{x:9,y:7,key:'goblin'},{x:9,y:6,key:'goblin'}]);
O=JSON.parse(E('JSON.stringify(cbMapPcOptions(DM.cur))'));ok(!O[1]&&O[2]&&O[2].cost===10,'crate blocks movement (walk around)');
// cover
const cov=(g,a,b)=>JSON.parse(E(`JSON.stringify(mapCoverAt({w:10,h:8,g:${JSON.stringify(g)}},${JSON.stringify(a)},${JSON.stringify(b)}))`));
ok(cov(G([row,row,row,row,row,row,row,row]),{x:0,y:3},{x:5,y:3}).lvl===0,'open ground: no cover');
ok(cov(G([row,row,row,'....L.....',row,row,row,row]),{x:0,y:3},{x:5,y:3}).lvl===1,'low wall in between: half cover');
let cP=cov(G([row,row,'....P.....','....P.....',row,row,row,row]),{x:0,y:3},{x:5,y:3});ok(cP.lvl===1,'pillar beside the line: half cover ('+cP.lines+' lines)');
cP=cov(G([row,row,'....P.....','....P.....','....P.....',row,row,row]),{x:0,y:3},{x:5,y:3});ok(cP.lvl===2,'target right behind a pillar row: three-quarters cover ('+cP.lines+' lines)');
cP=cov(G([row,row,row,'....L.....',row,row,row,row]),{x:0,y:2},{x:5,y:2});ok(cP.lvl===0,'line only grazes the low wall edge: no cover');
ok(cov(G(['....#.....','....#.....','....#.....','....#.....','....#.....','....#.....','....#.....','....#.....']),{x:0,y:3},{x:5,y:3}).lvl===3,'full wall: total cover');
ok(cov(G([row,row,row,'....L.....',row,row,row,row]),{x:0,y:3},{x:5,y:3,alt:20}).lvl===0,'flying 20 ft up: low wall no longer blocks');
ok(cov(G([row,row,row,'....LL....',row,row,row,row]),{x:0,y:3},{x:5,y:3}).lvl===1,'low walls never exceed half cover');
// range and reach (a fixed longsword: a random thrown weapon such as a trident may legally be thrown at 15 ft)
E('DM.cur.character.attacks=[{name:"Longsword",attackBonus:5,damage:"1d8+3 slashing"}].concat(DM.cur.character.attacks.filter(a=>!cbWeapon(DM.cur,a.name)||cbWeapon(DM.cur,a.name).ranged))');
SET(G([row,row,row,row,row,row,row,row]),{x:0,y:3},[{x:3,y:3,key:'goblin'},{x:9,y:7,key:'goblin'}]);
const melee=E('cbMapPcMelee(DM.cur).name');
let ex=JSON.parse(E('JSON.stringify(cbAtkEx(DM.cur,cbFoe(DM.cur,"e1"),cbMapPcMelee(DM.cur)))'));ok(ex.err&&/reaches only/.test(ex.err),'melee blocked at 10 ft: '+ex.err+(ex.err?'':' DIAG '+melee+' '+E('JSON.stringify(DM.cur.character.attacks)')));
ok(E('cbWReach({name:"Glaive"})')===10&&E('cbWReach({name:"Longsword"})')===5,'reach weapons reach 10 ft');
const before=E('DM.cur.combat.pc.act');const err=E('cbAttack(DM.cur,"'+melee+'","e1","normal","action")');ok(err&&!E('DM.cur.combat.pc.act'),'out-of-reach attack refused before using the action');
E('DM.cur.combat.foes[0].x=1');ex=JSON.parse(E('JSON.stringify(cbAtkEx(DM.cur,cbFoe(DM.cur,"e1"),{name:"Shortbow",ranged:true}))'));ok(ex.dis.includes('enemy next to you'),'ranged attack with an enemy adjacent: disadvantage');
E('DM.cur.combat.foes[0].x=5;DM.cur.combat.foes[0].alt=100');ex=JSON.parse(E('JSON.stringify(cbAtkEx(DM.cur,cbFoe(DM.cur,"e1"),{name:"Shortbow",ranged:true}))'));ok(ex.dis.includes('long range')&&!ex.err,'beyond normal range: disadvantage (100 ft vs 80/320)');
E('DM.cur.combat.foes[0].alt=0');
ok(/reaches 15 ft|reaches 120 ft|reaches/.test(JSON.stringify(E('JSON.stringify(cbSpellEx(DM.cur,cbFoe(DM.cur,"e1"),dmSpellInfo("Burning Hands")))'))),'Burning Hands limited to 15 ft');
// cover applied to the attack roll
SET(G([row,row,row,'..L.......',row,row,row,row]),{x:0,y:3},[{x:4,y:3,key:'goblin'},{x:9,y:7,key:'goblin'}]);
E('DM.cur.character.attacks.push({name:"Shortbow",attackBonus:4,damage:"1d6+2 piercing"})');
E('cbAttack(DM.cur,"Shortbow","e1","normal","action")');
ok(/vs AC 17 \(15 \+ 2 half cover\)/.test(E('DM.cur.log.filter(e=>!e.fx).at(-1).text')),'half cover adds +2 to the target AC: '+E('DM.cur.log.filter(e=>!e.fx).at(-1).text').slice(0,120));
E('DM.cur.character.attacks.pop()');
// Dex save cover
ok(/\+ 2 half cover/.test(E('cbFoeSave(DM.cur,cbFoe(DM.cur,"e1"),"dex",12,{cover:mapCover(DM.cur,"pc","e1")}).text')),'half cover adds +2 to its Dexterity save');
// opportunity attack on the player
SET(G([row,row,row,row,row,row,row,row]),{x:3,y:3},[{x:4,y:3,key:'goblin'},{x:9,y:7,key:'goblin'}]);
O=JSON.parse(E('JSON.stringify(cbMapPcOptions(DM.cur))'));ok(O[3*10+1]&&O[3*10+1].prov.length===1&&O[2*10+3]&&!O[2*10+3].prov.length,'leaving reach is marked as provoking; moving within reach is not');
E('F2.q=[5]');E('cbMapPcMove(DM.cur,1,3)');
ok(/Opportunity attack! You leave Goblin/.test(E('DM.cur.log.map(e=>e.text).join(" | ")'))&&E('cbFoe(DM.cur,"e1").react'),'enemy made an opportunity attack and used its reaction');
ok(E('DM.cur.combat.pc.move')===10,'moved 10 ft and movement deducted'+(E('DM.cur.combat.pc.move')===10?'':' DIAG '+E('JSON.stringify({m:DM.cur.combat.pc.move,hp:DM.cur.state.hp,pc:DM.cur.combat.map.pc,L:DM.cur.log.slice(-4).map(e=>e.text)})')));
SET(G([row,row,row,row,row,row,row,row]),{x:3,y:3},[{x:4,y:3,key:'goblin'},{x:9,y:7,key:'goblin'}]);
E('cbSimple(DM.cur,"disengage")');const n0=E('DM.cur.log.length');E('cbMapPcMove(DM.cur,1,3)');
ok(!/Opportunity attack!/.test(E('DM.cur.log.slice('+n0+').map(e=>e.text).join(" ")')),'Disengage: no opportunity attack');
// enemy leaves the player's reach: prompt
SET(G([row,row,row,row,row,row,row,row]),{x:3,y:3},[{x:4,y:3,key:'bandit'},{x:9,y:7,key:'goblin'}]);
E('DM.cur.combat.cur="e1";DM.cur.combat.plans={e1:{action:"attack",attack:"Scimitar",move:"retreat",hit:"x",miss:"y"}}');
E('F2.q=[5]');let r=E('cbFoeTurn(DM.cur,cbFoe(DM.cur,"e1"))');
ok(r==='paused'&&E('DM.cur.combat.prompt&&DM.cur.combat.prompt.kind')==='oa','a bandit attacks then retreats: you are offered an opportunity attack');
E('render(false)');ok(d.querySelector('.pxoapop.react [data-act=cbyes]')&&/Attack/.test(d.querySelector('[data-act=cbyes]').textContent)&&/reaction/.test(d.querySelector('.pxoapop.react').textContent),'reaction attack offered next to the enemy');
E('DM.cur.combat.order=[{id:"pc",init:20,tb:0},{id:"e1",init:10,tb:0},{id:"e2",init:5,tb:0}];DM.cur.combat.turn=1');
E('cbAnswer(DM.cur,true)');
ok(/Opportunity attack \(your reaction\)/.test(E('DM.cur.log.map(e=>e.text).join(" ")')),'your opportunity attack rolled, reaction used');
// flying and falling
SET(G([row,row,row,row,row,row,row,row]),{x:3,y:3},[{x:4,y:3,key:'giantbat',alt:20},{x:9,y:7,key:'goblin'}]);
ex=JSON.parse(E('JSON.stringify(cbAtkEx(DM.cur,cbFoe(DM.cur,"e1"),cbMapPcMelee(DM.cur)))'));ok(ex.err&&/20 ft up/.test(ex.err),'bat 20 ft up is out of melee reach');
ok(d.querySelector('.altb')||(E('render(false)'),d.querySelector('.altb')),'altitude label on the token');
E('cbAddCond(cbFoe(DM.cur,"e1"),"prone");cbMapFalls(DM.cur)');
ok(E('cbFoe(DM.cur,"e1").alt')===0&&/falls 20 ft and lands prone: 2d6/.test(E('DM.cur.log.filter(e=>!e.fx).at(-1).text')),'knocked prone in the air: falls 20 ft, 2d6 bludgeoning, lands prone');
SET(G([row,row,row,row,row,row,row,row]),{x:3,y:3},[{x:6,y:3,key:'giantbat',alt:20},{x:9,y:7,key:'goblin'}]);
E('DM.cur.combat.cur="e1";DM.cur.combat.plans={e1:{action:"attack",attack:"Bite",move:"advance",hit:"x",miss:"y"}}');
r=E('cbFoeTurn(DM.cur,cbFoe(DM.cur,"e1"))');
ok(E('cbFoe(DM.cur,"e1").alt')<=5&&E('mapD(DM.cur,"pc","e1")')<=5&&/Giant bat attacks you with Bite/.test(E('DM.cur.log.map(e=>e.text).join(" ")')),'bat dives to 5 ft and bites ('+E('cbFoe(DM.cur,"e1").alt')+' ft up)');
// enemy cannot reach through walls
SET(G(['....#.....','....#.....','....#.....','....#.....','....#.....','....#.....','....#.....','....#.....']),{x:2,y:3},[{x:6,y:3,key:'goblin'},{x:9,y:7,key:'goblin'}]);
E('DM.cur.combat.cur="e1";DM.cur.combat.plans={e1:{action:"attack",attack:"Scimitar",move:"advance",hit:"x",miss:"y"}}');
E('cbFoeTurn(DM.cur,cbFoe(DM.cur,"e1"))');
ok(/cannot attack you from where it is/.test(E('DM.cur.log.map(e=>e.text).join(" ")')),'blocked by walls: the attack is refused');
ok(E('cbFoe(DM.cur,"e1").x')>4,'goblin did not walk through the wall');
// AI text
const T=E('cbStateText(DM.cur)');ok(/BATTLE MAP/.test(T)&&/Player at C4/.test(T)&&/ft from the player/.test(T)&&/Cover against/.test(T),'AI is told positions, distance and cover');
console.log(T.split('\n').slice(-14).join('\n'));
console.log('errors',A.errs,'fails',fails);process.exit(0);
})();
