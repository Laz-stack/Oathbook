/* zone spells with one hero (no party): Moonbeam, Web, Spike Growth, the bonus-action rule, upcasting data */
import {f2Open} from './f2_head.mjs';
const {b,p,errs}=await f2Open({seed:+(process.argv[2]||4),heroes:[['human','druid',{str:10,dex:14,con:13,int:12,wis:15,cha:8},'Wren']]});
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,1500):''));if(!ok)bad++};
const r=await p.evaluate(async()=>{await lv3();const c=DM.cur,sp=c.character.spellcasting;sp.secondLevelSpells=['Moonbeam','Web','Spike Growth','Misty Step'].map(n=>({name:n,prepared:true}));c.state.slots2.max=9;
  dmCombatStart(c,{enemies:[{type:'bandit'}]});await idle();const cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);for(let g=0;g<20&&cb.cur!=='pc';g++){cbRun(c);await idle()}
  window.CAPL=[];const out={};const fresh=()=>{Object.assign(cb.pc,cbFresh(c))};
  cb.map.pc={x:1,y:4};cb.foes.forEach((f,k)=>{f.hp=f.max=60;f.x=5+k*3;f.y=4+k;f.alt=0});
  const go=(n,o)=>{fresh();f3Pick(c,n);Object.assign(DM.cui,o||{});const i=CAPL.length;cbUi('cbgo',{});return {err:DM.cuiErr,L:CAPL.slice(i)}};
  out.moon=go('Moonbeam',{area:{pt:{x:6,y:5}}});
  /* the bandit's turn: it starts in the beam */
  const f=cb.foes[0];let i=CAPL.length;PLAN=()=>({action:'hold',move:'hold'});cb.plans[f.id]={action:'hold',move:'hold'};cb.cur=f.id;cbFoeTurn(c,f);cb.cur='pc';out.start=CAPL.slice(i);
  /* the bonus-action rule: Misty Step first, then Web is refused */
  fresh();f3Pick(c,'Misty Step');DM.cui.pt={x:1,y:6};cbUi('cbgo',{});const ms=DM.cuiErr;f3Pick(c,'Web');DM.cui.area={pt:{x:7,y:5}};cbUi('cbgo',{});out.bonus={ms,web:DM.cuiErr};
  out.web=go('Web',{area:{pt:{x:6,y:5}}});out.webz=cb.map.zones.map(z=>z.k);
  i=CAPL.length;F2.q=[1];cb.cur=f.id;f.fx.webbed=f.fx.webbed||null;cbFoeTurn(c,f);cb.cur='pc';out.struggle=CAPL.slice(i);
  out.spike=go('Spike Growth',{area:{pt:{x:5,y:3}}});
  /* a corridor so the goblin has to cross the spikes */
  const g=[];for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++)g.push(y===4?'.':'#');M.g=g.join('');cb.map.pc={x:0,y:4};const gb=f;gb.x=M.w-1;gb.y=4;gb.cond=[];delete gb.fx.webbed;
  i=CAPL.length;cb.plans[gb.id]={action:'attack',attack:'Scimitar',move:'advance'};cb.cur=gb.id;cbFoeTurn(c,gb);cb.cur='pc';out.walk=CAPL.slice(i);
  /* tokens with one hero: Spiritual Weapon, Mirror Image, Flaming Sphere, then the Bandit's turn */
  M.g='.'.repeat(M.w*M.h);cb.map.pc={x:1,y:4};f.x=3;f.y=4;f.hp=f.max=60;f.status='active';f.cond=[];f.fx={};if(cb.conc)cbEndConc(c,'test');cb.map.zones=[];
  sp.secondLevelSpells.push(...['Spiritual Weapon','Mirror Image','Flaming Sphere'].map(n=>({name:n,prepared:true})));
  out.sw=go('Spiritual Weapon',{pt:{x:3,y:3},targets:[f.id]});out.mi=go('Mirror Image');out.fs=go('Flaming Sphere',{pt:{x:4,y:5}});
  i=CAPL.length;cb.plans[f.id]={action:'attack',attack:'Scimitar',move:'hold'};F2.q=[20];cb.cur=f.id;cbFoeTurn(c,f);cb.cur='pc';out.tok=CAPL.slice(i);out.mirror=cb.fx.mirror;
  out.up=f3Info('Moonbeam',3).d;out.conc=cb.conc&&cb.conc.spell;out.zones=cb.map.zones.map(z=>z.k);
  return out});
const J=x=>JSON.stringify(x);
if(r.dbg){console.log(JSON.stringify(r).slice(0,3000));process.exit(1)}
console.log('  '+[r.moon.L[0],...r.start,...r.web.L.slice(0,1),...r.struggle,...r.spike.L.slice(0,1),...r.walk].map(t=>String(t).slice(0,230)).join('\n  '));
ck(!r.moon.err&&r.start.some(t=>/^Moonbeam: Bandit starts its turn in the beam: Constitution save/.test(t)),'solo: Moonbeam, and the Bandit is hit when its turn starts in the beam',J(r.start));
ck(!r.bonus.ms&&/After a bonus-action spell, your action can only cast a cantrip/.test(r.bonus.web),'solo: the bonus-action rule: after Misty Step, Web (a leveled spell) is refused',J(r.bonus));
ck(!r.web.err&&r.webz.includes('web')&&!r.webz.includes('moon'),'solo: Web replaces Moonbeam (one concentration at a time)',J(r.web)+J(r.webz));
ck(r.struggle.some(t=>/struggles against the webs/.test(t))||!r.web.L.join(' ').includes('Bandit'),'solo: a stuck Bandit struggles against the webs on its turn',J(r.struggle));
ck(!r.spike.err&&r.walk.filter(t=>/^Spike Growth: Bandit moves 5 ft through the spikes/.test(t)).length>=2,'solo: Spike Growth replaces Web; the Bandit walking through takes 2d4 for each 5 ft',J(r.walk));
console.log('  '+[r.sw.L[0],r.mi.L[0],r.fs.L.filter(t=>/You cast/.test(t))[0],...r.tok].map(t=>String(t).slice(0,230)).join('\n  '));
ck(/^You cast Spiritual Weapon[^]*melee spell attack on Bandit/.test(r.sw.L[0]||'')&&/^You cast Mirror Image/.test(r.mi.L[0]||'')&&r.fs.L.some(t=>/^You cast Flaming Sphere/.test(t)),'solo: Spiritual Weapon strikes the Bandit; Mirror Image and Flaming Sphere are cast',J([r.sw,r.mi,r.fs]));
ck(r.tok.some(t=>/^Mirror Image: d20 \[20\] vs 6 → Bandit attacks one of your copies/.test(t))&&r.tok.some(t=>/^Flaming Sphere: Bandit ends its turn next to the sphere: Dexterity save/.test(t)),'solo: the Bandit’s attack goes to a copy (d20 20), and it ends its turn next to the sphere and saves',J(r.tok));
ck(r.up==='3d10','upcasting data: Moonbeam with a 3rd-level slot would deal 3d10 (no 3rd-level slots exist yet)',r.up);
console.log('errors',J(errs),bad?'FAILS '+bad:'ALL OK');await b.close();process.exit(bad?1:0);
