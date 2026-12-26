/* Large enemies: 2 by 2 squares (placement, paths, difficult terrain, reach, opportunity attacks, cover, areas, pushes, fliers, save and reopen) */
import {f13Open} from './f13_head.mjs';
const {b,p,errs,URL}=await f13Open(+(process.argv[2]||7));
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2400):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
await E(async()=>{await lvTo(5);const c=DM.cur;c.settings.difficulty='hard';set3('Hilda',['Spirit Guardians']);set3('Sora',['Fireball']);
  window.overl=()=>{const c=DM.cur,cb=c.combat,M=cb.map,occ={},bad=[];cb.foes.filter(f=>(f.status==='active'||f.status==='surrendered')&&f.x!=null).forEach(f=>f18Sqs(f).forEach(q=>{const k=q.x+','+q.y;if(occ[k])bad.push(f.name+'/'+occ[k]+'@'+k);occ[k]=f.name;if(q.x<0||q.y<0||q.x>=M.w||q.y>=M.h)bad.push('off map '+f.name);else if(mapAt(M,q.x,q.y)==='#'||MAP_OBJ[mapAt(M,q.x,q.y)])bad.push('in a wall/object '+f.name+'@'+k)}));
    pbIds(c).filter(id=>!pbDead(pbSt(c,id))).forEach(id=>{const q=mapTok(c,id),k=q.x+','+q.y;if(occ[k])bad.push(pbName(c,id)+'/'+occ[k]+'@'+k);occ[k]=pbName(c,id)});return bad};
  window.G=(cells)=>{const M=DM.cur.combat.map,g='.'.repeat(M.w*M.h).split('');cells.forEach(([x,y,ch])=>g[y*M.w+x]=ch);M.g=g.join('')};
  window.only=(ids)=>{DM.cur.combat.foes.forEach(f=>{if(!ids.includes(f.id))f.status='dead'})};
  window.spots=()=>{place('Mira',0,0);place('Hilda',0,9);place('Sora',0,5);place('Pip',0,7)}});

/* ===== starting positions ===== */
let r=await E(async()=>{const c=DM.cur,out=[];const kinds=['forest','cave','dungeon','open','swamp','tavern','road','ruins'];
  for(let t=0;t<16;t++){PLAN=()=>({action:'hold',move:'hold'});cbBegin(c,{terrain:kinds[t%kinds.length],enemies:['ogre','owlbear','griffon','direwolf','goblin','bandit','orc','wolf'].map(type=>({type}))});await idle();popClose({now:true});
    const cb=c.combat;out.push({bad:overl(),n:cb.foes.length,big:cb.foes.filter(f=>f18Big(f)).length,tok:(render(false),document.querySelectorAll('.bmap .tok.big18').length),kind:cb.map.kind});cb.foes.forEach(f=>{f.status='dead'});cbFinish(c,'victory');await idle();popClose({now:true})}
  return out});
ck(r.every(x=>!x.bad.length&&x.n===8&&x.big===4&&x.tok===4),'Placement: 16 fights on different maps with 4 Large and 4 Medium enemies: every creature placed, nothing overlaps, nothing in a wall or off the map; each Large token drawn across its 4 squares',JSON.stringify(r).slice(0,1500),'place');
r=await E(()=>{const c=DM.cur,L=[];for(let t=0;t<40;t++){const s=f15Build(c,{difficulty:'deadly',theme:'beasts'});L.push(s.enemies.filter(e=>F2_SIZE[e.type]==='Large').length)}return L});
ck(Math.max(...r)<=4&&r.some(n=>n>=2),'Encounter sizing: 40 deadly "beasts" fights for the party: never more than 4 Large enemies (most: '+Math.max(...r)+')',JSON.stringify(r),'place');

/* the test board */
await E(async()=>{const c=DM.cur;PLAN=()=>({action:'hold',move:'hold'});await fight([{type:'ogre'},{type:'goblin'},{type:'griffon'},{type:'owlbear'},{type:'bandit'}]);foes(80);park()});

/* ===== paths and difficult terrain ===== */
r=await E(()=>{const c=DM.cur,cb=c.combat,M=cb.map;only(['e1','e2']);spots();const wall=[];for(let y=0;y<M.h;y++)if(y!==4)wall.push([5,y,'#']);G(wall);foeAt('e1',8,4);foeAt('e2',8,7);
  const a={ogre1:mapDij(c,'e1',Infinity,{ignoreCreatures:true}).cost[4*M.w+2],gob1:mapDij(c,'e2',Infinity,{ignoreCreatures:true}).cost[4*M.w+2]};
  G(wall.filter(q=>q[1]!==5));a.ogre2=mapDij(c,'e1',Infinity,{ignoreCreatures:true}).cost[4*M.w+2];
  G([[7,5,'~']]);foeAt('e1',8,4);const D=mapDij(c,'e1',30,{});a.diff=D.cost[4*M.w+7];a.plain=D.cost[3*M.w+8];a.end=[mapEndOk(c,'e1',M.w-1,0),mapEndOk(c,'e1',2,2),mapEndOk(c,'e1',8,4)];G([]);return a});
ck(r.ogre1===Infinity&&r.gob1<Infinity&&r.ogre2<Infinity,'Pathfinding around obstacles: the ogre cannot pass a gap one square wide (the goblin can); with a gap two squares wide it gets through',JSON.stringify(r),'path');
ck(r.diff===10&&r.plain===5,'Difficult terrain: a step where only one of its four squares is difficult costs 10 ft; a clear step 5 ft',JSON.stringify(r),'path');
ck(r.end.join()==='false,true,true','A Large creature cannot stop where its 2 by 2 would leave the map',JSON.stringify(r.end),'path');

/* ===== reach from corners ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(80);only(['e1']);spots();foeAt('e1',5,4);place('Hilda',7,6);place('Pip',0,9);
  const a={d:[mapD(c,'e1',nm('Hilda'))]};const i=LL();Q(15,3,3);foeGo('e1','Hilda','Greatclub','hold');await idle();a.L=lines(i);
  place('Hilda',8,6);a.d.push(mapD(c,'e1',nm('Hilda')));const j=LL();foeGo('e1','Hilda','Greatclub','hold');await idle();a.L2=lines(j);
  await toTurn('Pip');Object.assign(cb.pc,cbFresh(c));place('Pip',4,6);const w=cbMapPcMelee(c);a.ex=JSON.stringify(cbAtkEx(c,fo('e1'),w));a.d.push(mapD(c,'pc','e1'));
  place('Pip',7,3);a.d.push(mapD(c,'pc','e1'));return a});
ck(r.d[0]===5&&r.L.some(t=>/Ogre attacks .*Greatclub/.test(t))&&r.d[1]===10&&r.L2.some(t=>/cannot use its Greatclub from there \(out of reach \(10 ft\)\)/.test(t))&&!/err/.test(r.ex)&&r.d[2]===5&&r.d[3]===5,'Reach from corners: the ogre (F5–G6) reaches Hilda diagonally off its far corner (5 ft), but not 10 ft away (it throws a javelin instead); Pip’s melee reaches it from its other corners',JSON.stringify(r).slice(0,1200),'reach');

/* ===== opportunity attacks ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(80);only(['e1']);spots();foeAt('e1',5,4);place('Pip',7,5);Object.assign(cb.pc,cbFresh(c));const M=cb.map;const O=cbMapPcOptions(c);
  const a={away:(O[5*M.w+8]||{}).prov,along:(O[6*M.w+7]||{}).prov,into:!!O[5*M.w+6]};
  place('Mira',4,4);const nx1={x:6,y:4,alt:0,sz:2},nx2={x:5,y:3,alt:0,sz:2};cb.hs[nm('Mira')]?cb.hs[nm('Mira')].react=false:0;
  a.oa1=!!pbOACheck(c,nm('Mira'),fo('e1'),nx1);a.oa2=!!pbOACheck(c,nm('Mira'),fo('e1'),nx2);return a});
ck(JSON.stringify(r.away)==='["Ogre"]'&&JSON.stringify(r.along)==='[]'&&!r.into,'Opportunity attacks: Pip stepping away from the ogre’s side provokes it; stepping along its side (still next to one of its squares) does not; its squares cannot be entered',JSON.stringify(r),'oa');
ck(r.oa1&&!r.oa2,'The ogre moving: Mira gets an opportunity attack when the whole 2 by 2 leaves her reach, not when one square is still next to her',JSON.stringify(r),'oa');
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(80);only(['e1']);spots();foeAt('e1',5,4);place('Hilda',4,6);place('Pip',0,9);await toTurn('Mira');const i=LL();
  cb.plans.e1={action:'attack',attack:'Greatclub',move:'retreat'};cb.targets.e1='Hilda';cb.cur='e1';pbFoeTurn(c,fo('e1'));await idle();const a={k:cb.prompt&&cb.prompt.kind,h:cb.prompt&&pbName(c,pbPromptHero(c))};if(cb.prompt){cbUi('cbyes',{});await idle()}a.L=lines(i);return a});
ck(r.k==='oa'&&r.h==='Hilda'&&r.L.some(t=>/opportunity attack|Opportunity attack|reaction/.test(t)),'The ogre attacks Hilda and then retreats: Hilda is asked for an opportunity attack as its block leaves his reach',JSON.stringify(r).slice(0,1200),'oa');

/* ===== cover ===== */
r=await E(()=>{const c=DM.cur,cb=c.combat,M=cb.map;fresh();foes(80);only(['e1']);spots();place('Sora',1,4);foeAt('e1',6,3);G([[4,3,'#'],[4,4,'#'],[3,3,'#']]);
  const best=mapCover(c,nm('Sora'),'e1'),anchor=mapCoverAt(M,mapTok(c,nm('Sora')),{x:6,y:3,alt:0});G([]);return {best:best.lvl,anchor:anchor.lvl}});
ck(r.best<r.anchor,'Cover uses its best square: walls hide the ogre’s top-left square ('+['none','half','three-quarters','total'][r.anchor]+'), but its lower squares are more exposed: '+['no cover','half cover','three-quarters cover','total cover'][r.best],JSON.stringify(r),'cover');

/* ===== Fireball and Spirit Guardians ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(80);only(['e1','e2']);spots();foeAt('e1',8,3);foeAt('e2',11,9);await toTurn('Sora');Object.assign(cb.pc,cbFresh(c));place('Sora',1,5);
  /* a 20-ft sphere at G8 reaches only the ogre's lower-left square */
  const A=f3AreaHits(c,dmSpellInfo('Fireball'),{pt:{x:6,y:7}});const a={hits:A.foes.map(f=>f.name),anchorIn:A.cells.some(q=>q.x===8&&q.y===3),anyIn:A.cells.some(q=>f18Covers(fo('e1'),q.x,q.y))};
  const hp=fo('e1').hp;const x=pick('Fireball',{area:{pt:{x:6,y:7}}});await idle();a.L=lines(x.i);a.dh=hp-fo('e1').hp;return a});
ck(r.hits.includes('Ogre')&&!r.anchorIn&&r.anyIn&&r.dh>0&&r.L.some(t=>/Ogre Dexterity save/.test(t)),'Fireball catches the ogre when only one of its squares is inside the sphere',JSON.stringify(r).slice(0,1200),'area');
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(80);only(['e1']);spots();await toTurn('Hilda');Object.assign(cb.pc,cbFresh(c));place('Hilda',5,5);foeAt('e1',1,1);
  const x=pick('Spirit Guardians',{});const z=f6Zs(c,'sg')[0],M=cb.map;const a={err:x.err,anchorIn:z.cells.includes(1*M.w+1),corner:z.cells.includes(2*M.w+2)};
  const i=LL();Q(2,4,4,4);foeGo('e1','Hilda','Greatclub','hold');await idle();a.L=lines(i);return a});
ck(!r.err&&!r.anchorIn&&r.corner&&r.L.some(t=>/Spirit Guardians: Ogre starts its turn among the spirits: .*\[2\]/.test(t)),'Spirit Guardians: the ogre’s top-left square is outside Hilda’s aura but its lower corner is inside: it saves at the start of its turn',JSON.stringify(r).slice(0,1200),'area');

/* ===== pushes and Misty Step ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat,M=cb.map;fresh();foes(80);only(['e1','e2']);spots();if(cb.conc)cbEndConc(c,'test');
  foeAt('e1',5,4);foeAt('e2',3,4);place('Mira',1,4);const a={};a.m1=f6Push(c,fo('e2'),[1,0],15);a.g=[fo('e2').x,fo('e2').y];
  foeAt('e1',M.w-3,4);a.m2=f6Push(c,fo('e1'),[1,0],15);a.o=[fo('e1').x,fo('e1').y];G([[M.w-1,8,'#']]);foeAt('e1',M.w-4,7);a.m3=f6Push(c,fo('e1'),[1,0],10);a.o3=[fo('e1').x,fo('e1').y];G([]);
  await toTurn('Sora');place('Sora',2,2);foeAt('e1',4,2);a.misty=[f4MistyCheck(c,{x:5,y:3}),f4MistyCheck(c,{x:4,y:5})];a.bad=overl();return a});
ck(r.m1===5&&r.g.join()==='4,4','A push toward the ogre stops: the goblin pushed 15 ft moves 5 ft and stops next to it, never into its squares',JSON.stringify(r),'push');
ck(r.m2===5&&r.o[0]===10&&r.m3===5&&r.o3.join()==='9,7'&&!r.bad.length,'Pushing the ogre: it moves its whole 2 by 2 and stops at the map edge (5 ft of 15) or before a wall (5 ft of 10)',JSON.stringify(r),'push');
ck(/already in that square/.test(r.misty[0])&&!r.misty[1],'Misty Step: Sora cannot teleport into any of the ogre’s 4 squares; the square below it is fine',JSON.stringify(r.misty),'push');
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(80);only(['e1','e5']);spots();foeAt('e1',6,4);foeAt('e5',3,4);place('Pip',1,4);await toTurn('Pip');Object.assign(cb.pc,cbFresh(c));
  /* Pip shoves... the Thunderwave from the druid in the last round covers the hero side; here: Gust of Wind style push of a Medium bandit toward the ogre */
  const m=f6Push(c,fo('e5'),[1,0],15);return {m,pos:[fo('e5').x,fo('e5').y],bad:overl()}});
ck(r.m===10&&r.pos.join()==='5,4'&&!r.bad.length,'A bandit pushed 15 ft toward the ogre stops in the last free square next to it (10 ft)',JSON.stringify(r),'push');

/* ===== a flying griffon ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat,M=cb.map;fresh();foes(80);only(['e3']);spots();const g=[];for(let y=0;y<M.h;y++)g.push([6,y,'T'],[7,y,'T']);G(g);foeAt('e3',9,4);fo('e3').alt=10;
  const D=mapDij(c,'e3',Infinity,{ignoreCreatures:true});const a={over:D.cost[4*M.w+3],endOnTree:mapEndOk(c,'e3',6,4),endOk:mapEndOk(c,'e3',3,4)};
  const i=LL();Q(15,3,3,3,3,15,3,3,3);foeGo('e3','Sora','Claws','advance');await idle();a.L=lines(i);a.pos=[fo('e3').x,fo('e3').y,fo('e3').alt];a.d=mapD(c,'e3',nm('Sora'));a.bad=overl();G([]);return a});
ck(r.over<Infinity&&!r.endOnTree&&r.endOk&&r.L.some(t=>/Griffon moves/.test(t))&&r.d<=5&&!r.bad.length,'A flying griffon (2 by 2) flies over a row of trees it could not walk through, never stops on them, and lands next to Sora to attack',JSON.stringify(r).slice(0,1200),'fly');

/* ===== save and reopen mid-fight ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(80);cb.foes.forEach(f=>{f.status='active'});spots();foeAt('e1',5,4);foeAt('e2',8,8);foeAt('e3',8,1);fo('e3').alt=10;foeAt('e4',9,5);foeAt('e5',4,8);dmSave();
  return JSON.stringify(cb.foes.map(f=>[f.id,f.x,f.y,f.alt||0]))});
const snap=r;
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(300);
r=await E(()=>{const c=DM.cur,cb=c.combat;render(false);return {s:JSON.stringify(cb.foes.map(f=>[f.id,f.x,f.y,f.alt||0])),tok:document.querySelectorAll('.bmap .tok.big18').length,dm:pbStateText(c),who:mapWho(c,6,5)}});
ck(r.s===snap&&r.tok===3&&/LARGE ENEMIES \(2 by 2 squares/.test(r.dm)&&/Ogre fills F5–G6/.test(r.dm)&&r.who==='e1','Close and reopen mid-fight: positions come back, the 3 Large tokens are drawn across 2 by 2, a tap on any ogre square finds it, and the Dungeon Master is told which squares they fill',r.s+' '+r.tok+' '+r.dm.slice(-400),'save');

console.log('errors',JSON.stringify(errs));if(errs.length)bad++;
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
await b.close();console.log(bad?'FAILS '+bad:'ALL OK');process.exit(bad?1:0);
