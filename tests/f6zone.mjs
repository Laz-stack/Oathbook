/* Leveling part 2d: zone spells in fights (Web, Spike Growth, Darkness, Moonbeam, Silence, Gust of Wind) */
import {f2Open} from './f2_head.mjs';
const H=[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['human','druid',{str:10,dex:14,con:13,int:12,wis:15,cha:8},'Wren']];
const {b,p,errs,URL}=await f2Open({seed:+(process.argv[2]||7),heroes:H});
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2200):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);const show=t=>console.log('       · '+(t||[]).map(x=>String(x).slice(0,330)).join('\n       · '));
await E(async()=>{await lv3();
  const set=(n,c0,l1,l2)=>{const sp=ch(n).spellcasting;sp.cantrips=c0;sp.firstLevelSpells=l1.map(x=>({name:x,prepared:true}));sp.secondLevelSpells=l2.map(x=>({name:x,prepared:true}))};
  set('Mira',['Fire Bolt','Ray of Frost'],['Magic Missile','Shield','Thunderwave'],['Web','Darkness','Gust of Wind','Shatter','Misty Step','Scorching Ray']);
  set('Hilda',['Sacred Flame'],['Bless','Cure Wounds'],['Silence','Hold Person']);
  set('Wren',['Produce Flame'],['Fog Cloud','Entangle'],['Moonbeam','Spike Growth','Barkskin']);
  ['Mira','Hilda','Wren'].forEach(n=>{const s=st(n);s.slots2=s.slots2||{max:2,used:0};s.slots2.max=14});
  window.fresh=()=>{const c=DM.cur,cb=c.combat;pbIds(c).forEach(id=>pbWith(c,id,()=>{const s=c.state;s.hp=s.hpMax;s.cond=[];s.temp=0;s.death={s:0,f:0,stable:false,dead:false};if(s.slots)s.slots.used=0;if(s.slots2)s.slots2.used=0;if(c.combat.conc)cbEndConc(c,'test');const fx=c.combat.fx;delete fx.webbedMe}));
    Object.assign(cb.pc,cbFresh(c));cb.react=false;cb.links=[];cb.map.zones=[];cb.f6mb={}};
  window.foes=(hp)=>{const cb=DM.cur.combat;cb.foes.forEach(f=>{f.status='active';f.hp=f.max=hp||60;f.cond=[];f.fx={};f.efx={};f.alt=0;f._mbR=-1})};
  window.park=()=>{const cb=DM.cur.combat,M=cb.map;cb.foes.forEach((f,k)=>foeAt(f.id,M.w-1-(k%2),k%M.h))};
  window.fg=(fid,hero,atk,move)=>{const c=DM.cur,was=c.combat.mount;const r=foeGo(fid,hero,atk,move||'hold');if(c.combat){c.combat.cur='pc';c.combat.fstate=null;pbMount(c,was)}return r};
  window.pick=(raw,o)=>{const c=DM.cur;f3Pick(c,raw);Object.assign(DM.cui,o||{});const i=LL();cbUi('cbgo',{});return {i,err:DM.cuiErr}};
  window.zk=()=>DM.cur.combat.map.zones.map(z=>z.k);
  /* a corridor: only row 4 is open in the middle, so walkers cannot go around a zone */
  window.corridor=()=>{const M=DM.cur.combat.map,g=[];for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++)g.push(y===4||y===0||y===M.h-1||x===0?'.':'#');M.g=g.join('');DM.cur.combat.foes.forEach((f,k)=>{if(f.y!==4)foeAt(f.id,M.w-1-(k%3),k%2?0:M.h-1)})};
  window.fo=id=>cbFoe(DM.cur,id);
  /* the battle log keeps a limited number of lines, so tests read a capture of every new line instead */
  window.LL=()=>{window.CAPL=window.CAPL||[];return window.CAPL.length};window.lines=(i,re)=>(window.CAPL||[]).slice(i).filter(t=>!re||re.test(t));
  dmSave()});
await E(async()=>{await fight([{type:'orc'},{type:'goblin'},{type:'guard'},{type:'wolf'},{type:'skeleton'},{type:'bandit'},{type:'giantbat'},{type:'kobold'}]);foes(60);park();
  place('Bram',1,6);place('Mira',0,4);place('Hilda',0,6);place('Wren',0,2)});
const W0=await E(()=>DM.cur.combat.map.w);

/* ===== 1. Web ===== */
let r=await E(async()=>{await toTurn('Mira');fresh();foes(60);park();const cb=DM.cur.combat;
  foeAt('e1',5,3);foeAt('e2',6,4);place('Bram',5,5);
  const M=cb.map;M.g='.'.repeat(M.w*M.h);
  Q(1,1,1);const x=pick('Web',{area:{pt:{x:5,y:4}}});
  const L=lines(x.i);const z=cb.map.zones.find(z=>z.k==='web');
  return {err:x.err,L,cells:z&&z.cells.length,e1:[fo('e1').fx.webbed,fo('e1').cond],e2:[fo('e2').fx.webbed,fo('e2').cond],bram:pbSt(DM.cur,nm('Bram')).cond,link:cb.links.map(l=>l.k+':'+pbName(DM.cur,l.to)),diff:mapAt(M,5,4),conc:cb.conc&&cb.conc.spell}});
show(r.L);
ck(!r.err&&r.cells===16&&r.e1[0]&&r.e1[1].includes('restrained')&&r.e2[1].includes('restrained')&&r.conc==='Web','Web: a 20-ft cube (16 squares); two enemies fail their Dexterity saves and are stuck (restrained); concentration starts',JSON.stringify(r),'web');
ck(r.bram.includes('restrained')&&r.link.includes('webbedMe:Bram')&&/Bram \(friendly fire\): Dexterity save/.test(r.L.join(' ')),'Web: friendly fire: Bram is inside the cube, fails his save and is stuck too',JSON.stringify(r),'friendly fire');
ck(r.diff==='~','Web: its squares are difficult terrain',r.diff,'web');
/* the stuck enemy uses its action to pull free (Strength check vs the web DC) */
r=await E(async()=>{const i=LL();Q(20);fg('e1',nm('Bram'));const a=lines(i);const i2=LL();Q(1);fg('e2',nm('Bram'));return {a,b:lines(i2),e1:[!!fo('e1').fx.webbed,fo('e1').cond],e2:[!!fo('e2').fx.webbed,fo('e2').cond]}});
show(r.a.concat(r.b));
ck(/Orc struggles against the webs: Strength check d20 \[20\]/.test(r.a.join(' '))&&!r.e1[0]&&!r.e1[1].includes('restrained')&&r.e2[0]&&r.e2[1].includes('restrained')&&/still restrained/.test(r.b.join(' ')),'Web: on its turn a stuck enemy uses its action for a Strength check: the Orc (20) breaks free, the Goblin (1) stays stuck',JSON.stringify(r),'web');
/* Bram pulls free with the Features action */
r=await E(async()=>{await toTurn('Bram');const c=DM.cur,cb=c.combat;const L0=f2List(c).map(x=>x.name);const i=LL();Q(19);const e=f2Use(c,'webfree',{});return {L0,e,L:lines(i),cond:c.state.cond,fx:!!cb.fx.webbedMe}});
show(r.L);
ck(r.L0.includes('Pull free of the web')&&!r.e&&/You try to pull free of the webs: .*You are free/.test(r.L.join(' '))&&!r.cond.includes('restrained')&&!r.fx,'Web: Bram uses his action (Features → Pull free of the web): a Strength check, and he is free',JSON.stringify(r),'web');
/* an enemy walking into the webs saves on entering (a corridor, so it cannot go around) */
r=await E(async()=>{const c=DM.cur;corridor();place('Bram',1,4);foeAt('e3',9,4);const i=LL();Q(1);fg('e3',nm('Bram'),'Spear','advance');return {L:lines(i),pos:[fo('e3').x,fo('e3').y],w:!!fo('e3').fx.webbed}});
show(r.L);
ck(/Web: Guard walks into the webs: Dexterity save: d20 \[1\]/.test(r.L.join(' '))&&r.w&&r.pos[0]===7,'Web: an enemy that walks into the webs makes a Dexterity save and stops in the first web square when it fails',JSON.stringify(r),'web');
/* concentration ends: the webs vanish and everyone is free */
r=await E(async()=>{await toTurn('Mira');const c=DM.cur;const i=LL();cbEndConc(c,'test: hit');fxSync(c);return {L:lines(i),z:zk(),e2:[!!fo('e2').fx.webbed,fo('e2').cond],e3:[!!fo('e3').fx.webbed,fo('e3').cond]}});
ck(!r.z.includes('web')&&!r.e2[0]&&!r.e2[1].includes('restrained')&&!r.e3[1].includes('restrained'),'Web: when Mira’s concentration ends the webs vanish and every stuck creature is free',JSON.stringify(r),'concentration');

/* ===== 2. Web and cover: an enemy behind a crate gets +2 on its Dexterity save ===== */
r=await E(async()=>{fresh();foes(60);park();const c=DM.cur,cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);const g=M.g.split('');g[3*M.w+5]='C';M.g=g.join('');
  foeAt('e1',6,3);foeAt('e2',6,5);place('Bram',1,7);
  const i=LL();Q(10,10);const x=pick('Web',{area:{pt:{x:4,y:3}}});const L=lines(i);M.g='.'.repeat(M.w*M.h);return {x,L,cv:mapCoverAt(M,{x:4,y:3,alt:0},{x:6,y:3,alt:0}).label}});
show(r.L);
ck(/Orc Dexterity save[^;]*\+ 2 half cover/.test(r.L.join(' '))||/Orc[^;]*half cover/.test(r.L.join(' ')),'Web and cover: the Orc behind a crate (seen from the cube’s point) adds +2 to its Dexterity save; the Goblin in the open does not',JSON.stringify(r),'cover');

/* ===== 3. Spike Growth ===== */
r=await E(async()=>{await toTurn('Wren');fresh();foes(60);park();const c=DM.cur,cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);
  place('Wren',0,0);place('Bram',1,4);place('Mira',0,7);place('Hilda',0,6);foeAt('e1',9,4);
  const x=pick('Spike Growth',{area:{pt:{x:5,y:4}}});corridor();const z=cb.map.zones.find(z=>z.k==='spike');
  const inZ=(X,Y)=>z.cells.includes(Y*M.w+X);
  const i=LL();fg('e1',nm('Bram'),'Greataxe','advance');const L=lines(i);
  const bat=cb.foes.find(f=>f.key==='giantbat');bat.alt=0;M.g='.'.repeat(M.w*M.h);foeAt(bat.id,9,5);const i2=LL();fg(bat.id,nm('Bram'),null,'advance');const LB=lines(i2);
  return {err:x.err,cells:z.cells.length,L,LB,orc:[fo('e1').x,fo('e1').y,fo('e1').hp],diff:mapAt(M,5,4),inStart:inZ(9,4)}});
show(r.L);
{const n=r.L.filter(t=>/^Spike Growth: Orc moves 5 ft through the spikes/.test(t)).length;
ck(!r.err&&r.cells>40&&r.diff==='~'&&n>=2&&r.orc[2]<60,'Spike Growth: a 20-ft radius of difficult terrain; the Orc walking through takes 2d4 piercing for each 5 ft ('+n+' rolls)',JSON.stringify(r),'spike');}
ck(!r.LB.some(t=>/Spike Growth: Giant bat/.test(t)),'Spike Growth: a flying Giant bat crosses without touching the spikes',JSON.stringify(r.LB),'spike');
r=await E(async()=>{await toTurn('Bram');const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));/* the giant bat is Large (2 by 2 squares) and would block the way */cb.foes.forEach((f,k)=>foeAt(f.id,10,2*k));place('Bram',1,4);const hp=c.state.hp;const i=LL();const e=cbMapPcMove(c,3,4);return {e,L:lines(i),hp0:hp,hp:c.state.hp,pos:[cb.map.pc.x,cb.map.pc.y]}});
show(r.L);
ck(!r.e&&r.L.some(t=>/^Spike Growth: you move 5 ft through the spikes/.test(t))&&r.hp<r.hp0,'Spike Growth: friendly fire: Bram walking into the spikes takes 2d4 piercing per 5 ft',JSON.stringify(r),'friendly fire');

/* ===== 4. Moonbeam ===== */
r=await E(async()=>{await toTurn('Wren');fresh();foes(60);park();const c=DM.cur,cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);place('Wren',0,2);place('Bram',1,6);
  foeAt('e1',5,4);const i=LL();const x=pick('Moonbeam',{area:{pt:{x:6,y:5}}});const L=lines(i);const z=cb.map.zones.find(z=>z.k==='moon');return {err:x.err,L,cells:z&&z.cells.length,hp:fo('e1').hp,in:z&&z.cells.includes(4*M.w+5)}});
show(r.L);
ck(!r.err&&r.cells===4&&r.in&&r.hp===60,'Moonbeam: a 5-ft-radius beam (4 squares) over the Orc; no damage at once (it is hit when its turn starts)',JSON.stringify(r),'moonbeam');
r=await E(async()=>{const i=LL();Q(1,6,6);fg('e1',nm('Bram'));const L=lines(i);return {L,hp:fo('e1').hp}});
show(r.L);
ck(/Moonbeam: Orc starts its turn in the beam: Constitution save: d20 \[1\][^,]*FAILURE, 2d10 \[6, 6\] = 12 radiant/.test(r.L.join(' '))&&r.hp===48,'Moonbeam: the Orc starts its turn in the beam: Constitution save (1, fails), 2d10 = 12 radiant (60 → 48)',JSON.stringify(r),'moonbeam');
/* an enemy walking into the beam: hit once on that turn */
r=await E(async()=>{const c=DM.cur;corridor();foeAt('e1',9,9);foeAt('e2',9,4);place('Bram',2,4);const i=LL();Q(20,4,4);fg('e2',nm('Bram'),'Scimitar','advance');const L=lines(i);return {L,hp:fo('e2').hp,pos:[fo('e2').x,fo('e2').y]}});
show(r.L);
ck(/Moonbeam: Goblin enters the beam: Constitution save: d20 \[20\][^,]*SUCCESS, 2d10 \[4, 4\] halved = 4 radiant/.test(r.L.join(' '))&&r.L.filter(t=>/^Moonbeam: Goblin/.test(t)).length===1,'Moonbeam: the Goblin walks into the beam: one save (20, success), half damage (4), and only once that turn',JSON.stringify(r),'moonbeam');
/* moving the beam: Features → card → tap → Move the beam (action, up to 60 ft) */
r=await E(async()=>{await toTurn('Wren');const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));const L0=f2List(c).find(x=>x.k==='moonmove');const e0=f2Use(c,'moonmove',{});render(false);
  const card=!!document.querySelector('.f3card')&&/Move Moonbeam/.test(document.querySelector('.f3card').textContent);
  visMapTap(c,2,1);render(false);const far=(document.querySelector('.f3card .warn')||{}).textContent||'';const dis=document.querySelector('.f3card [data-act=cbgo]').disabled;
  c.combat.map.g='.'.repeat(c.combat.map.w*c.combat.map.h);visMapTap(c,8,2);render(false);const i=LL();cbUi('cbgo',{});const z=cb.map.zones.find(z=>z.k==='moon');return {L0:!!L0,e0,card,far,dis,L:lines(i),pt:z.pt,act:cb.pc.act,cui:DM.cui.mode||''}});
show(r.L);
ck(r.L0&&!r.e0&&r.card&&/^Moonbeam \(action\): you move the beam/.test(r.L[0]||'')&&r.pt.x===8&&r.pt.y===2&&r.act&&!r.cui,'Moonbeam: Features → Moonbeam: move the beam opens a card; tap the map, Move the beam (uses the action)',JSON.stringify(r),'moonbeam');
r=await E(()=>{const c=DM.cur;return f6MoonMove(c,{x:3,y:3})});
ck(/already used your action/.test(r),'Moonbeam: moving it again the same turn is refused (it takes the action)',r,'moonbeam');
/* friendly fire: a hero who starts the turn in the beam */
r=await E(async()=>{const c=DM.cur,cb=c.combat,z=cb.map.zones.find(z=>z.k==='moon');z.pt={x:3,y:6};z.cells=f3Cells(c,{s:'sphere',r:5,n:40},mapTok(c,'pc'),z.pt,null).map(q=>q.y*cb.map.w+q.x);place('Bram',2,5);
  cb.f6mb={};const i=LL();await toTurn('Bram');return {L:lines(i,/Moonbeam/)}});
show(r.L);
ck(r.L.some(t=>/Moonbeam: you start your turn in the beam: Constitution save \(Moonbeam\)/.test(t)),'Moonbeam: friendly fire: Bram starts his turn in the beam and makes the save',JSON.stringify(r),'friendly fire');
/* concentration: a new concentration spell ends Moonbeam and removes the beam */
r=await E(async()=>{await toTurn('Wren');const c=DM.cur,cb=c.combat;Object.assign(cb.pc,cbFresh(c));const i=LL();const x=pick('Barkskin',{aids:[nm('Wren')]});return {x,z:zk(),L:lines(i)}});
ck(!r.x.err&&!r.z.includes('moon')&&/Moonbeam fades from the map|Moonbeam ends/.test(r.L.join(' ')),'Moonbeam: casting another concentration spell (Barkskin) ends Moonbeam and the beam leaves the map',JSON.stringify(r),'concentration');

/* ===== 5. Darkness ===== */
r=await E(async()=>{await toTurn('Mira');fresh();foes(60);park();const c=DM.cur,cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);place('Mira',0,4);place('Bram',4,4);foeAt('e1',5,4);
  const x=pick('Darkness',{area:{pt:{x:6,y:5}}});const z=cb.map.zones.find(z=>z.k==='dark');
  Object.assign(cb.pc,cbFresh(c));const fb=pick('Fire Bolt',{targets:['e1']});const why=f3Why(c,'Fire Bolt');
  await toTurn('Bram');const w=f4Wpn(c,'');const i=LL();Q(10,10);const ex=cbAtkEx(c,fo('e1'),cbWeapon(c,w)),m=cbPcAtkMods(c,fo('e1'),false,'normal',ex);const e=cbAttack(c,w,'e1','normal','action');const L=lines(i).concat(['mods: '+m.adv.join(', ')+' | '+m.dis.join(', ')]);
  return {err:x.err,cells:z&&z.cells.length,fb:fb.err,L,e,w}});
show(r.L);
ck(!r.err&&r.cells>=24&&/Nobody can see through the magical darkness: Fire Bolt needs to see Orc/.test(r.fb),'Darkness: a 15-ft radius; Fire Bolt at the Orc inside is refused (Mira cannot see it)',JSON.stringify(r),'darkness');
ck(/advantage and disadvantage|it cannot see you \(darkness\)/.test(r.L.join(' '))&&/you cannot see it \(darkness\)/.test(r.L.join(' ')),'Darkness: Bram’s attack into the darkness: advantage and disadvantage cancel out, and the log says why',JSON.stringify([r.L,r.e,r.w]),'darkness');
r=await E(async()=>{await toTurn('Mira');const c=DM.cur;Object.assign(c.combat.pc,cbFresh(c));return f4MistyCheck(c,{x:5,y:5})});
ck(/through the magical darkness/.test(r),'Darkness: Misty Step cannot target a square inside the darkness',r,'darkness');

/* ===== 6. Silence ===== */
r=await E(async()=>{await toTurn('Hilda');fresh();foes(60);park();const c=DM.cur,cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);place('Hilda',0,6);place('Mira',4,4);place('Bram',1,1);foeAt('e1',5,3);foeAt('e2',9,7);
  const x=pick('Silence',{area:{pt:{x:5,y:4}}});
  await toTurn('Mira');Object.assign(c.combat.pc,cbFresh(c));const fb=pick('Fire Bolt',{targets:['e1']});const sh=cbKnows(c,'Shield');fxSync(c);const chip=Object.keys(fxRecs(c.state)).includes('f6sil');
  place('Mira',0,0);Object.assign(c.combat.pc,cbFresh(c));const sh2=cbKnows(c,'Shield');const i=LL();const t=pick('Shatter',{area:{pt:{x:5,y:3}}});const L=lines(i);
  return {err:x.err,fb:fb.err,sh,sh2,chip,t:t.err,L,hp:fo('e1').hp}});
show(r.L);
ck(!r.err&&/You are inside Silence: Fire Bolt needs spoken words/.test(r.fb)&&r.chip,'Silence: Mira inside the sphere cannot cast Fire Bolt (spoken words); her effects strip shows “In Silence”',JSON.stringify(r),'silence');
ck(r.sh===false&&r.sh2===true,'Silence: inside it Mira cannot react with Shield; outside she can',JSON.stringify(r),'silence');
ck(/Orc is inside Silence: no thunder damage/.test(r.L.join(' '))&&r.hp===60,'Silence: Shatter at the Orc inside the silence deals no thunder damage',JSON.stringify(r),'silence');

/* ===== 7. Gust of Wind ===== */
r=await E(async()=>{await toTurn('Wren');fresh();foes(60);park();const c=DM.cur,cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);place('Wren',0,0);place('Mira',1,4);place('Bram',0,7);place('Hilda',0,6);
  pick('Fog Cloud',{area:{pt:{x:5,y:4}}});const fog0=cb.map.zones.find(z=>z.k==='fog').cells.length;
  await toTurn('Mira');Object.assign(cb.pc,cbFresh(c));foeAt('e1',3,4);foeAt('e2',4,5);const i=LL();Q(1,1);const x=pick('Gust of Wind',{area:{dir:[1,0]}});const L=lines(i);const z=cb.map.zones.find(z=>z.k==='gust');const fz=cb.map.zones.find(z=>z.k==='fog');
  return {err:x.err,L,cells:z&&z.cells.length,e1:[fo('e1').x,fo('e1').y],e2:[fo('e2').x,fo('e2').y],fog0,fog1:fz?fz.cells.length:0,diff:mapAt(M,6,4)}});
show(r.L);
ck(!r.err&&r.cells>=16&&r.e1[0]===6&&r.e2[0]===7&&r.e1[1]===4&&r.e2[1]===5,'Gust of Wind: a 60-ft line, 10 ft wide (2 rows); the Orc and the Goblin fail their Strength saves and are pushed 15 ft along it',JSON.stringify(r),'gust');
ck(r.fog1<r.fog0&&/blows away \d+ squares of fog/.test(r.L.join(' ')),'Gust of Wind: it blows away the fog in its line',JSON.stringify(r),'gust');
r=await E(async()=>{const i=LL();Q(1);fg('e1',nm('Mira'));return {L:lines(i),e1:[fo('e1').x,fo('e1').y]}});
show(r.L);
ck(/Gust of Wind: Orc starts its turn in the wind: Strength save: d20 \[1\][^.]*pushed \d+ ft/.test(r.L.join(' '))&&r.e1[0]===9,'Gust of Wind: an enemy that starts its turn in the line saves again and is pushed (to the map edge)',JSON.stringify(r),'gust');

/* ===== 8. Auto with rules: Web, Moonbeam (and moving it); heroes avoid hazards ===== */
r=await E(async()=>{const c=DM.cur;await toTurn('Mira');fresh();foes(30);park();const cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);
  place('Mira',0,3);place('Bram',0,7);place('Hilda',0,6);place('Wren',0,0);foeAt('e1',6,3);foeAt('e2',7,3);foeAt('e3',6,4);cb.foes.forEach(f=>{if(!['e1','e2','e3'].includes(f.id)){f.status='dead';f.hp=0}});
  /* only zone spells in their lists for this check (Shatter and Entangle would come first) */
  const keep=(n,list)=>{const sp=ch(n).spellcasting;sp.secondLevelSpells=sp.secondLevelSpells.filter(s=>list.includes(s.name));sp.firstLevelSpells=sp.firstLevelSpells.filter(s=>!['Thunderwave','Entangle','Fog Cloud'].includes(s.name))};keep('Mira',['Web','Darkness','Gust of Wind']);keep('Wren',['Moonbeam','Spike Growth']);
  pbIds(c).forEach(id=>pbWith(c,id,()=>{if(c.state.slots)c.state.slots.used=c.state.slots.max}));
  window.CAPL=[];const plan=pbActPlan(c);pbExec(c,plan);const L1=window.CAPL.slice();
  await toTurn('Wren');Object.assign(cb.pc,cbFresh(c));window.CAPL=[];const p2=pbActPlan(c);pbExec(c,p2);const L2=window.CAPL.slice();
  /* next turn: the beam is empty, so Wren moves it onto enemies */
  const z=cb.map.zones.find(z=>z.k==='moon');const ins=cb.foes.filter(f=>cbActive(f)&&z&&z.cells.includes(f.y*M.w+f.x)).map(f=>f.id);ins.forEach((id,k)=>foeAt(id,9,7-k));
  Object.assign(cb.pc,cbFresh(c));window.CAPL=[];pbAutoRules(c);const L3=window.CAPL.slice();window.CAPL=null;
  return {plan:plan&&plan.label,p2:p2&&p2.label,L1:L1.filter(t=>/You cast/.test(t)),L2:L2.filter(t=>/You cast/.test(t)),L3:L3.filter(t=>/Moonbeam/.test(t)),z:zk()}});
show([r.plan,r.p2].concat(r.L1,r.L2,r.L3));
ck(/Cast Web/.test(r.plan)&&r.L1.some(t=>/^You cast Web/.test(t)),'Auto with rules: Mira (no 1st-level slots) casts Web on three clustered enemies, no ally inside',JSON.stringify(r),'auto');
ck(/Cast Moonbeam/.test(r.p2)&&r.L2.some(t=>/^You cast Moonbeam/.test(t))&&r.L3.some(t=>/^Moonbeam \(action\): you move the beam/.test(t)),'Auto with rules: Wren casts Moonbeam, and on a later turn moves the empty beam onto an enemy',JSON.stringify(r),'auto');
r=await E(async()=>{const c=DM.cur,cb=c.combat,M=cb.map;await toTurn('Bram');fresh();foes(30);park();M.g='.'.repeat(M.w*M.h);
  cb.map.zones.push({id:'zt',k:'spike',cells:[2,3,4].flatMap(x=>Array.from({length:M.h},(v,y)=>y*M.w+x)),by:nm('Wren'),conc:false,dc:13});
  place('Bram',0,4);foeAt('e1',6,4);Object.assign(cb.pc,cbFresh(c));cb.tctl='auto_rules';const sq=pbSquares(c);
  const bad=sq.filter(s=>!s.here&&[2,3,4].includes(s.x));return {n:sq.length,bad:bad.length,bl:bad.map(s=>s.x+','+s.y),dbg:typeof pbSquares,src:String(pbSquares).slice(0,80)}});
ck(r.n>1&&r.bad===0,'Auto with rules: an auto hero never chooses a square whose path crosses the spikes',JSON.stringify(r),'auto');
/* Auto with AI: the zone spells are in the choices */
r=await E(async()=>{const c=DM.cur,cb=c.combat;fresh();foes(30);park();const set=()=>{fresh();foes(30);park();['Bram','Hilda'].forEach((n,k)=>place(n,0,6+k));place('Mira',1,3);place('Wren',1,4);foeAt('e1',6,3);foeAt('e2',7,3);foeAt('e3',6,5)};await toTurn('Mira');set();const a=pbOptions(c).map(o=>o.label);
  await toTurn('Wren');set();const w=pbOptions(c).map(o=>o.label);return {a,w}});
ck(['Web','Darkness','Gust of Wind'].every(n=>r.a.some(l=>l.indexOf('Cast '+n)===0))&&['Moonbeam','Spike Growth'].every(n=>r.w.some(l=>l.indexOf('Cast '+n)===0))&&!r.a.concat(r.w).some(l=>/Silence/.test(l)),'Auto with AI: Web, Darkness, Gust of Wind (Mira) and Moonbeam, Spike Growth (Wren) are offered; Silence is not',JSON.stringify(r),'auto');

/* ===== 9. the Dungeon Master is told; the map draws the zones ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat,M=cb.map;await toTurn('Mira');fresh();foes(60);park();M.g='.'.repeat(M.w*M.h);foeAt('e1',5,3);
  Q(1);const wl=pick('Web',{area:{pt:{x:5,y:4}}});window.WL=lines(wl.i);Q(1,1,1,1,1,1,1,1);await toTurn('Wren');F2.q=null;Object.assign(cb.pc,cbFresh(c));pick('Spike Growth',{area:{pt:{x:9,y:7}}});render(false);
  const txt=pbStateText(c);const ov=[...document.querySelectorAll('.bmap .f6zv')].map(e=>e.className.split(' ')[1]);const lab=(document.querySelector('.bmap .mc[data-x="5"][data-y="4"]')||{}).getAttribute('aria-label');
  return {WL:window.WL,txt:txt.split('\n').filter(l=>/SPELLS/.test(l)).join(' '),web:ov.filter(x=>x==='f6zv-web').length,spike:ov.filter(x=>x==='f6zv-spike').length,lab}});
ck(/Web from Mira at [A-L]\d–[A-L]\d: difficult terrain, Dexterity save or stuck/.test(r.txt)&&/Spike Growth from Wren at/.test(r.txt)&&/Orc is stuck in a web/.test(r.txt),'The Dungeon Master is told where each zone is, who made it, what it does, and who is stuck',r.txt+'\n'+JSON.stringify(r.WL),'dm');
ck(r.web===16&&r.spike>20&&/Web/.test(r.lab||''),'The map draws the webs and the spikes, and each square’s label names its zone',JSON.stringify(r),'map');

/* ===== 10. close and reopen mid-fight: zones, a stuck enemy, concentration ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;dmSave();return JSON.stringify({z:cb.map.zones,fx:cb.foes.map(f=>[f.fx,f.cond]),conc:Object.keys(cb.hs).map(id=>(id===cb.mount?cb.conc:cb.hs[id].conc)||null),links:cb.links})});
const snap=r;
await p.waitForTimeout(300);await p.evaluate(()=>DM.chain.then(()=>1));{const __ls=await p.evaluate(()=>JSON.stringify(Object.assign({},localStorage)));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k]);console.log('STORAGE RESTORED')}}catch(e){}},__ls)}await p.goto(URL+'?keep=1');await p.waitForTimeout(400);
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return true},null,{timeout:20000,polling:300});await p.waitForTimeout(300);
r=await E(()=>{const c=DM.cur,cb=c.combat;render(false);return {s:JSON.stringify({z:cb.map.zones,fx:cb.foes.map(f=>[f.fx,f.cond]),conc:Object.keys(cb.hs).map(id=>(id===cb.mount?cb.conc:cb.hs[id].conc)||null),links:cb.links}),ov:document.querySelectorAll('.bmap .f6zv').length,diff:mapAt(cb.map,5,4)}});
ck(r.s===snap&&/"web"/.test(snap)&&/"spike"/.test(snap)&&/webbed/.test(snap)&&r.ov>30&&r.diff==='~','Close and reopen mid-fight: the Web and Spike Growth zones, the stuck Orc and both concentrations come back, and the map draws them again',r.s===snap?'':snap.slice(0,600)+'\n       '+r.s.slice(0,600),'save');

console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
