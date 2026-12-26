/* ===== SPELLS part 3b: 3rd-level spells with map areas and auras (SRD 5.1) =====
   Spirit Guardians (an aura that moves with the caster), Call Lightning (a storm cloud; a bolt each turn), Stinking Cloud, Sleet Storm,
   Plant Growth, Daylight (ends magical darkness), Magic Circle (cast before a fight), Wind Wall (a wall that blows arrows aside).
   They are zones in combat.map.zones like Fog Cloud, Web and Moonbeam, so they are saved with the fight. The app rolls every die. */
const F14={go:null,fell:false,depth:0};
const F14_K={'Spirit Guardians':'sg','Call Lightning':'storm','Stinking Cloud':'stink','Sleet Storm':'sleet','Plant Growth':'plant','Daylight':'day','Magic Circle':'circle','Wind Wall':'wwall'};
const F14_ALL=['sg','storm','stink','sleet','plant','day','circle','wwall'];
const F14_IN=['cave','dungeon','tavern'];            /* map kinds with a roof */
const F14_PLANTS=['forest','open'];                  /* map kinds with plants */
const F14_SIZE={stirge:'tiny',giantbat:'large'};     /* sizes of the flying enemies (SRD) */
Object.assign(F3_ZN,{sg:'Spirit Guardians',storm:'Call Lightning (storm cloud)',stink:'Stinking Cloud',sleet:'Sleet Storm',plant:'Plant Growth',day:'Daylight',circle:'Magic Circle',wwall:'Wind Wall'});
Object.assign(F3_SP,{
 'Spirit Guardians':{st:'auto',cat:'combat',rg:0,tgt:'self',conc:true,up:{d:'1d8'},sum:'Spirits circle you in a 15-ft aura that moves with you. Enemies in it move at half speed. An enemy that enters the aura for the first time on a turn, or starts its turn there, makes a Wisdom save: 3d8 radiant (necrotic if you are evil), half on a success. Your allies are not affected. Concentration, 10 minutes.'},
 'Call Lightning':{st:'auto',cat:'combat',rg:120,tgt:'area',area:{s:'cube',n:15,o:'point',lbl:'a bolt: 5 ft around a point'},conc:true,up:{d:'1d10'},sum:'A storm cloud forms 100 ft above you (60-ft radius); it cannot form indoors. A bolt strikes a point under the cloud: each creature within 5 ft makes a Dexterity save, 3d10 lightning, half on a success (allies too). On later turns your action calls another bolt. Concentration, 10 minutes.'},
 'Stinking Cloud':{st:'auto',cat:'combat',rg:90,tgt:'area',area:{s:'sphere',n:20,o:'point',lbl:'20-ft radius'},conc:true,sum:'A 20-ft-radius cloud of nauseating gas: nobody can see in it. A creature that starts its turn inside makes a Constitution save or spends its action retching (it can still move). Creatures immune to poison are not affected. Allies too. Concentration, 1 minute.'},
 'Sleet Storm':{st:'auto',cat:'combat',rg:150,tgt:'area',area:{s:'sphere',r:40,n:40,o:'point',lbl:'40-ft radius'},conc:true,sum:'Freezing sleet in a 40-ft radius: nobody can see in it and the ground is difficult terrain. A creature that enters it for the first time on a turn, or starts its turn there, makes a Dexterity save or falls prone. A creature concentrating on a spell that starts its turn there makes a Constitution save or loses its concentration. Allies too. Concentration, 1 minute.'},
 'Plant Growth':{st:'auto',cat:'combat',rg:150,tgt:'area',area:{s:'sphere',r:100,n:10,o:'point',lbl:'100-ft radius'},sum:'Plants in a 100-ft radius grow thick and tangled: every 5 ft of walking there costs 20 ft of movement (allies too; fliers are not slowed). It needs plants (forest or open ground). Not concentration; it lasts the whole fight.'},
 'Daylight':{st:'auto',cat:'utility',rg:60,tgt:'area',area:{s:'sphere',r:60,n:60,o:'point',lbl:'60-ft radius'},sum:'Bright light fills a 60-ft radius for 1 hour. Magical darkness from a spell of 3rd level or lower that overlaps it ends (in the app: Darkness). Not concentration.'},
 'Magic Circle':{st:'auto',cat:'combat',rg:10,tgt:'self',sum:'Takes 1 minute to cast, so cast it before a fight (Spells tab). A 10-ft-radius circle around you, for 1 hour: creatures of the chosen kind cannot walk into it and have disadvantage when they attack someone inside. In this app only undead enemies exist among the kinds it can stop.'},
 'Wind Wall':{st:'auto',cat:'combat',rg:120,tgt:'area',area:{s:'wall',n:15,o:'point',lbl:'a wall 50 ft long, 15 ft high'},conc:true,opts:[['ew','East–west'],['ns','North–south']],sum:'A wall of strong wind, 50 ft long and 15 ft high. Each creature in its line when it appears makes a Strength save: 3d8 bludgeoning, half on a success (allies too). Arrows and other ordinary projectiles shot across it miss, small flying creatures cannot cross it, and it pushes fog and gas away. Concentration, 1 minute.'}
});
Object.keys(F14_K).forEach(n=>delete F4_NOTYET[n]);
Object.assign(SPX,{
 'Spirit Guardians':{l:3,t:'action',k:'f14',save:'wis',d:'3d8',dt:'radiant',conc:true},
 'Call Lightning':{l:3,t:'action',k:'f14',save:'dex',d:'3d10',dt:'lightning',conc:true},
 'Stinking Cloud':{l:3,t:'action',k:'f14',save:'con',conc:true},
 'Sleet Storm':{l:3,t:'action',k:'f14',save:'dex',conc:true},
 'Plant Growth':{l:3,t:'action',k:'f14'},
 'Daylight':{l:3,t:'action',k:'f14'},
 'Magic Circle':{l:3,t:'action',k:'f14'},
 'Wind Wall':{l:3,t:'action',k:'f14',save:'str',d:'3d8',dt:'bludgeoning',conc:true}});
Object.assign(FX_CONC_R,{'Spirit Guardians':100,'Call Lightning':100,'Stinking Cloud':10,'Sleet Storm':10,'Wind Wall':10});
F6_HAZ.push('sg','stink','sleet');F6_DIFF.push('sleet');
/* the statuses in the cast list */
['Spirit Guardians','Call Lightning','Stinking Cloud','Sleet Storm','Plant Growth','Daylight','Magic Circle','Wind Wall'].forEach(n=>{if(typeof F13_NOTYET==='object')delete F13_NOTYET[n]});

/* ---------- helpers ---------- */
function f14Zs(c,k){return f6Zs(c,k)}
function f14Evil(c){return /evil/i.test(String(c.character.alignment||''))}
function f14Indoor(c){const M=c.combat&&c.combat.map;return !!(M&&F14_IN.includes(M.kind))}
function f14Undead(f){return MON[f.key].type==='undead'}
function f14NoPoison(f){const M=MON[f.key];return (M.imm||[]).includes('poison')||(M.cimm||[]).includes('poisoned')}
function f14Who(c){return pbCb(c)?pbName(c,c.combat.mount):'you'}
function f14Cap(s){s=String(s);return s.charAt(0).toUpperCase()+s.slice(1)}
/* the aura: every square within 15 ft of the caster that the caster can reach (no total cover) */
function f14AuraCells(c,P,ft){const M=c.combat.map,n=ft/5,out=[];for(let y=Math.max(0,P.y-n);y<=Math.min(M.h-1,P.y+n);y++)for(let x=Math.max(0,P.x-n);x<=Math.min(M.w-1,P.x+n);x++){if(mapAt(M,x,y)==='#')continue;if(mapCoverAt(M,{x:P.x,y:P.y,alt:0},{x,y,alt:0}).lvl===3)continue;out.push(y*M.w+x)}return out}
/* Spirit Guardians follows its caster */
function f14Follow(c){const cb=c.combat;if(!cb||!cb.map||!Array.isArray(cb.map.zones))return;cb.map.zones.forEach(z=>{if(z.k!=='sg')return;const P=z.by==='_'||!pbCb(c)?mapTok(c,'pc'):f3HeroPos(c,z.by);if(!P)return;const key=P.x+','+P.y;if(z.fpos===key)return;z.fpos=key;z.cells=f14AuraCells(c,P,15)})}
/* Wind Wall: 10 squares in a row, centred on the point */
function f14WallCells(c,pt,dir){const M=c.combat.map,out=[];for(let i=-4;i<=5;i++){const x=dir==='ns'?pt.x:pt.x+i,y=dir==='ns'?pt.y+i:pt.y;if(x<0||y<0||x>=M.w||y>=M.h||mapAt(M,x,y)==='#')continue;out.push({x,y})}return out}
/* does a straight shot from a to b cross a Wind Wall square (not counting the two ends)? */
function f14WallBetween(c,a,b){const cb=c.combat;if(!cb||!cb.map)return null;const ws=f14Zs(c,'wwall');if(!ws.length)return null;if((a.alt||0)>15||(b.alt||0)>15)return null;
  const M=cb.map,ka=a.y*M.w+a.x,kb=b.y*M.w+b.x,set=new Set();ws.forEach(z=>z.cells.forEach(k=>set.add(k)));
  for(let i=1;i<40;i++){const t=i/40,x=Math.floor(a.x+0.5+(b.x-a.x)*t),y=Math.floor(a.y+0.5+(b.y-a.y)*t),k=y*M.w+x;if(k!==ka&&k!==kb&&set.has(k))return ws.find(z=>z.cells.includes(k))}
  return null}

/* ---------- what each area does to an enemy or a hero ---------- */
function f14FoeSG(c,f,z,how){f._sgR=c.combat.round;const s=cbFoeSave(c,f,'wis',z.dc,null),d=cbRoll(z.d||'3d8',false),n=s.ok?Math.floor(d.total/2):d.total;
  return 'Spirit Guardians: '+f.name+' '+how+': '+f6SvF(f,s)+', '+d.text+(s.ok?' halved':'')+' = '+n+' '+z.dt+f6As(c,z.by,()=>cbFoeDamage(c,f,n,z.dt,{byPc:true}))+'.'}
function f14FoeStink(c,f,z){if(f14NoPoison(f))return 'Stinking Cloud: '+f.name+' starts its turn in the cloud, but poison does not affect it.';
  const s=cbFoeSave(c,f,'con',z.dc,null);let t='Stinking Cloud: '+f.name+' starts its turn in the cloud: '+f6SvF(f,s);
  if(!s.ok){const cb=c.combat,p=cb.plans[f.id]||{};cb.plans[f.id]={action:'hold',move:p.move||'advance',text:''};t+='. It spends its action retching (it can still move)'}return t+'.'}
function f14FoeSleet(c,f,z,how){f._slR=c.combat.round;if(f.cond.includes('prone'))return '';const s=cbFoeSave(c,f,'dex',z.dc,null);let t='Sleet Storm: '+f.name+' '+how+': '+f6SvF(f,s);
  if(!s.ok&&cbActive(f)){cbAddCond(f,'prone');t+='. It slips and falls prone'+(f.fall?' (and falls from the air)':'')}return t+'.'}
function f14HeroStink(c,z){const cb=c.combat,ch=c.character;F14.poison=/dwarf/i.test(String(ch.race||''));let s;try{s=cbPcSave(c,'con',z.dc,'Stinking Cloud')}finally{F14.poison=false}
  let t='Stinking Cloud: '+f14Who(c)+' start'+(pbCb(c)?'s':'')+' the turn in the cloud: '+f6SvH(s);if(!s.ok){cb.fx.retch14=true;t+='. No action this turn: retching (moving is still possible)'}return t+'.'}
function f14HeroSleet(c,z,how){const cb=c.combat,st=c.state;cb.f14sl=cb.f14sl||{};cb.f14sl[f3Me(c)]=cb.round;const L=[];
  if(!st.cond.includes('prone')){const s=cbPcSave(c,'dex',z.dc,'Sleet Storm');let t='Sleet Storm: '+f14Who(c)+' '+how+': '+f6SvH(s);if(!s.ok){st.cond.push('prone');t+='. Slipped and fell prone';F14.fell=true}L.push(t+'.')}
  return L.join(' ')}
function f14HeroSleetConc(c,z){const cb=c.combat;if(!cb.conc)return '';const sp=cb.conc.spell,s=cbPcSave(c,'con',z.dc,'Sleet Storm, concentration on '+sp);let t='Sleet Storm: the freezing sleet tests '+(pbCb(c)?f14Who(c)+'’s':'your')+' concentration: '+f6SvH(s);if(!s.ok)t+=cbEndConc(c,'the sleet broke it');return t+'.'}
/* a bolt from the storm cloud: everyone within 5 ft of the point (allies too); it comes straight down, so cover does not help */
function f14Bolt(c,z,pt){const cb=c.combat,M=cb.map,me=f3Me(c),d=cbRoll(z.d||'3d10',false),cells=f3Cells(c,{s:'cube',n:15,o:'point'},mapTok(c,'pc'),pt,null),ks=new Set(cells.map(q=>q.y*M.w+q.x)),parts=[];
  const foes=cb.foes.filter(f=>cbActive(f)&&f.x!=null&&f18InKs(M,f,ks)),heroes=f3HeroIds(c).filter(id=>ks.has(f6Key(M,f3HeroPos(c,id))));
  foes.forEach(f=>{const s=cbFoeSave(c,f,'dex',z.dc,null),n=s.ok?Math.floor(d.total/2):d.total;parts.push(s.text+', '+n+' lightning'+cbFoeDamage(c,f,n,'lightning',{byPc:true}))});
  heroes.forEach(id=>{const nm=id===me?'you':f3HeroName(c,id);parts.push(f14Cap(nm)+' (friendly fire): '+f3Third(f3HeroArea(c,id,()=>{const s=cbPcSave(c,'dex',z.dc,'Call Lightning'),n=s.ok?Math.floor(d.total/2):d.total;return s.text.replace(/^Your /,'')+', '+n+' lightning'+cbPcDamage(c,n,'lightning',false)}),nm))});
  z.last={x:pt.x,y:pt.y};
  return {t:'a bolt strikes '+mapName(pt.x,pt.y)+' ('+f6Range(M,[...ks])+'): '+d.text+' = '+d.total+' lightning'+(parts.length?'. '+parts.join('; '):', nobody is hit'),foes,heroes}}
function f14StormZone(c){const me=f3Me(c),cb=c.combat;return cb.conc&&cb.conc.spell==='Call Lightning'?f14Zs(c,'storm').find(z=>z.by===me):null}
function f14BoltWhy(c,pt){const cb=c.combat,z=f14StormZone(c);if(!z)return 'You are not concentrating on Call Lightning.';if(!pt)return 'Tap where the bolt should strike.';
  const M=cb.map;if(pt.x<0||pt.y<0||pt.x>=M.w||pt.y>=M.h)return 'Choose a square on the map.';
  if(!z.cells.includes(pt.y*M.w+pt.x))return 'That square is not under the storm cloud.';const d=mapDist(mapTok(c,'pc'),{x:pt.x,y:pt.y,alt:0});if(d>120)return 'That square is '+d+' ft away: Call Lightning reaches 120 ft.';return ''}
function f14BoltAction(c,pt){const cb=c.combat,pc=cb.pc,z=f14StormZone(c);if(!z)return 'You are not concentrating on Call Lightning.';if(!cbCanAct(c))return 'You cannot act right now.';if(pc.act)return 'You already used your action.';
  const e=f14BoltWhy(c,pt);if(e)return e;pc.act=true;const b=f14Bolt(c,z,pt);cbLog(c,'Call Lightning (action): '+b.t+'.'+(b.foes.length?cbEndSanctuary(c):''));
  cbEv(c,'Call Lightning bolt: '+(b.foes.map(f=>f.name+(f.status==='dead'?' (defeated)':'')).concat(b.heroes.map(id=>f3HeroName(c,id)+' (ally!)')).join(', ')||'nobody'));if(pbCb(c)){pbSyncAll(c);pbWatch(c)}return ''}

/* ---------- the resolver ---------- */
function f14Resolve(c,raw,tids){
  const chk=cbCastCheck(c,raw);if(chk.err)return chk.err;
  const info=chk.info,cb=c.combat,pc=cb.pc,S=f3S(info.name),S2=cbSpellStats(c,info),o=Object.assign({},F3.o||{},F4.o||{}),me=f3Me(c),dc=S2.dc,N=info.name,M=cb.map,k=F14_K[N];
  if(!M)return N+' needs the battle map.';
  if(N==='Magic Circle')return 'Magic Circle takes 1 minute to cast: cast it before a fight, from the Spells tab.';
  if(N==='Call Lightning'&&f14Indoor(c))return 'Call Lightning cannot work here: there is no room for a storm cloud 100 ft above you (indoors).';
  if(N==='Plant Growth'&&!F14_PLANTS.includes(M.kind))return 'Plant Growth needs plants, and there are none here ('+M.kind+').';
  let A=null,ar=o.area;
  if(N!=='Spirit Guardians'){if(!ar){const b=f3BestArea(c,raw,F3.lv);ar=b&&b.a}if(!ar)return 'Choose where '+N+' goes on the map.';
    if(N==='Wind Wall'){F14.dir=o.opt||'ew';}
    try{A=f3AreaHits(c,info,ar)}finally{F14.dir=null}if(A.err)return A.err;
    if(N==='Call Lightning'){const d=mapDist(mapTok(c,'pc'),{x:ar.pt.x,y:ar.pt.y,alt:0});if(d>60)return 'The first bolt must strike under the cloud, which forms above you: within 60 ft (that point is '+d+' ft away).'}
    if(!A.cells.length)return N+' does not fit there.'}
  /* spend */
  pc.act=true;pc.leveledAction=true;
  let t='You cast '+N+cbSpendSlot(c,info),concEnd='';const conc=!!(SPX[N]||{}).conc;
  if(conc){if(cb.conc)concEnd=cbEndConc(c,'you started concentrating on '+N);cb.conc={spell:N}}
  const z={id:'z'+Math.floor(Math.random()*1e6),k,cells:A?A.cells.map(q=>q.y*M.w+q.x):[],by:me,conc,dc,pt:ar&&ar.pt||null};
  const parts=[],ev=[],where=()=>' ('+z.cells.length+' squares, '+f6Range(M,z.cells)+')',hn=id=>id===me?'you':f3HeroName(c,id);
  switch(k){
    case 'sg':{z.d=info.d||'3d8';z.dt=f14Evil(c)?'necrotic':'radiant';f3Zones(c).push(z);f14Follow(c);
      const inside=cb.foes.filter(f=>cbActive(f)&&f.x!=null&&f18InKs(M,f,new Set(z.cells)));
      t+=': spirits circle '+(pbCb(c)?f3HeroName(c,me):'you')+' in a 15-ft aura that moves with '+(pbCb(c)?'them':'you')+where()+'. Enemies in it move at half speed. An enemy that enters it for the first time on a turn, or starts its turn there, makes a Wisdom save (DC '+dc+'): '+z.d+' '+z.dt+', half on a success. Allies are not affected.'+(inside.length?' Already inside (hit when their turns start): '+inside.map(f=>f.name).join(', ')+'.':'');
      ev.push('Spirit Guardians around '+(pbCb(c)?f3HeroName(c,me):'the hero'));break}
    case 'storm':{const P=mapTok(c,'pc');z.d=info.d||'3d10';z.cx=P.x;z.cy=P.y;z.cells=f3Cells(c,{s:'sphere',r:60,n:200},P,{x:P.x+0.5,y:P.y+0.5},null).map(q=>q.y*M.w+q.x);f3Zones(c).push(z);
      const b=f14Bolt(c,z,ar.pt);t+=': a storm cloud gathers 100 ft above (60-ft radius, '+f6Range(M,z.cells)+'), and '+b.t+'. On later turns your action calls another bolt (Features → Call Lightning).';
      if(b.foes.length)t+=cbEndSanctuary(c);ev.push('Call Lightning: '+(b.foes.map(f=>f.name+(f.status==='dead'?' (defeated)':'')).concat(b.heroes.map(id=>f3HeroName(c,id)+' (ally!)')).join(', ')||'nobody'));break}
    case 'stink':{f3Zones(c).push(z);t+=where()+': a nauseating yellow cloud. Nobody can see in it. A creature that starts its turn inside makes a Constitution save (DC '+dc+') or spends its action retching; poison-immune creatures are not affected.'+(A.heroes.length?' Careful: '+A.heroes.map(hn).join(', ')+' '+(A.heroes.length>1||A.heroes[0]===me?'are':'is')+' inside too.':'');
      ev.push('Stinking Cloud over '+(A.foes.map(f=>f.name).concat(A.heroes.map(id=>f3HeroName(c,id)+' (ally!)')).join(', ')||'an empty area'));break}
    case 'sleet':{f3Zones(c).push(z);t+=where()+': freezing sleet. Nobody can see in it, and it is difficult terrain. A creature that enters it for the first time on a turn or starts its turn there makes a Dexterity save (DC '+dc+') or falls prone; a creature concentrating there makes a Constitution save or loses its concentration.'+(A.heroes.length?' Careful: '+A.heroes.map(hn).join(', ')+' '+(A.heroes.length>1||A.heroes[0]===me?'are':'is')+' inside too.':'');
      ev.push('Sleet Storm over '+(A.foes.map(f=>f.name).concat(A.heroes.map(id=>f3HeroName(c,id)+' (ally!)')).join(', ')||'an empty area'));break}
    case 'plant':{z.conc=false;f3Zones(c).push(z);t+=where()+': the plants grow thick and tangled. Every 5 ft of walking there costs 20 ft of movement (flying is not slowed). It lasts the whole fight.'+(A.heroes.length?' It slows '+A.heroes.map(hn).join(', ')+' too.':'');ev.push('Plant Growth');break}
    case 'day':{z.conc=false;f3Zones(c).push(z);const gone=f14DayVsDark(c,z);t+=where()+': bright light for 1 hour.'+(gone.length?' '+gone.join(' '):' No magical darkness here to end.');ev.push('Daylight'+(gone.length?' ends Darkness':''));break}
    case 'wwall':{z.dir=o.opt||'ew';f3Zones(c).push(z);
      const d=cbRoll(info.d||'3d8',false);
      A.foes.forEach(f=>{const s=cbFoeSave(c,f,'str',dc,null),n=s.ok?Math.floor(d.total/2):d.total;parts.push(s.text+', '+n+' bludgeoning'+cbFoeDamage(c,f,n,'bludgeoning',{byPc:true}))});
      A.heroes.forEach(id=>{const nm=hn(id);parts.push(f14Cap(nm)+' (friendly fire): '+f3Third(f3HeroArea(c,id,()=>{const s=cbPcSave(c,'str',dc,N),n=s.ok?Math.floor(d.total/2):d.total;return s.text.replace(/^Your /,'')+', '+n+' bludgeoning'+cbPcDamage(c,n,'bludgeoning',false)}),nm))});
      const cut=f14ClearGas(c,z.cells);
      t+=' ('+(z.dir==='ns'?'north–south':'east–west')+', '+z.cells.length+' squares, '+f6Range(M,z.cells)+'): '+d.text+' = '+d.total+' bludgeoning'+(parts.length?'. '+parts.join('; '):', nobody is in its line')+'. Arrows and other ordinary projectiles shot across it miss, and small flying creatures cannot cross it.'+(cut?' The wind clears '+cut+' squares of fog or gas.':'');
      if(A.foes.length)t+=cbEndSanctuary(c);ev.push('Wind Wall'+(A.foes.length?': '+A.foes.map(f=>f.name+(f.status==='dead'?' (defeated)':'')).join(', '):''));break}
  }
  if(concEnd)t+=concEnd;cbLog(c,t);ev.forEach(e=>cbEv(c,e));
  if(pbCb(c)){pbSyncAll(c);pbWatch(c)}cbMapFalls(c);return '';
}
/* Daylight ends the Darkness it overlaps (and the caster's concentration on it) */
function f14DayVsDark(c,day){const cb=c.combat,M=cb.map,L=[],set=new Set(day.cells);
  f6Zs(c,'dark').filter(z=>z.cells.some(k=>set.has(k))).forEach(z=>{M.zones=M.zones.filter(q=>q!==z);let t='Daylight ends the magical Darkness at '+f6Range(M,z.cells)+'.';
    const run=()=>{if(c.combat.conc&&c.combat.conc.spell==='Darkness'){const x=cbEndConc(c,'Daylight dispelled it');if(x)t+=' '+x.trim()}};if(z.by===f3Me(c)||z.by==='_'||!pbCb(c))run();else pbWith(c,z.by,run);L.push(t)});
  return L}
/* the wind clears fog and gas on its squares */
function f14ClearGas(c,cells){const M=c.combat.map,set=new Set(cells);let n=0;M.zones.forEach(q=>{if(q.k==='fog'||q.k==='stink'){const m=q.cells.length;q.cells=q.cells.filter(k=>!set.has(k));n+=m-q.cells.length}});
  const gone=M.zones.filter(q=>(q.k==='fog'||q.k==='stink')&&!q.cells.length);M.zones=M.zones.filter(q=>!gone.includes(q));
  gone.forEach(q=>{if(q.conc&&q.by!=null){const run=()=>{if(c.combat.conc)cbEndConc(c,'the wind blew the cloud away')};if(q.by===f3Me(c)||q.by==='_'||!pbCb(c))run();else pbWith(c,q.by,run)}});return n}

/* ---------- Magic Circle: cast outside a fight; it appears on the next fight's map ---------- */
const F14_TYPES=[['undead','Undead'],['fiend','Fiends'],['fey','Fey'],['elemental','Elementals'],['celestial','Celestials']];
function f14CircleWhy(c){const st=c.state;if(c.combat)return 'Magic Circle takes 1 minute to cast: cast it before a fight.';
  const ok=(st.slots3&&st.slots3.used<st.slots3.max)||(st.slots&&st.slots.pact&&(st.slots.lvl||1)>=3&&st.slots.used<st.slots.max);return ok?'':'No 3rd-level slot left.'}
function f14CircleCast(c,by,type){return (pbOn(c)?pbWith:(c2,id,fn)=>fn())(c,by,()=>{const st=c.state,e=f14CircleWhy(c);if(e)return e;
  if(st.slots&&st.slots.pact)st.slots.used++;else st.slots3.used++;const top=pbOn(c)?pbSt(c,c.party.captain):st;st.mcircle={t:type,day:top.day,time:top.time};
  dmLog('sys',(pbOn(c)?pbName(c,by):'You')+' cast'+(pbOn(c)?'s':'')+' Magic Circle (3rd-level slot, 1 minute): a 10-ft-radius circle against '+F14_TYPES.find(x=>x[0]===type)[1].toLowerCase()+' for 1 hour. If a fight starts before the time of day changes, the circle is on the map around '+(pbOn(c)?pbName(c,by):'you')+'.');return ''})}
function f14CirclePop(c){const by=pbOn(c)?pbCurMount(c):'_',e=pbOn(c)?pbWith(c,by,()=>f14CircleWhy(c)):f14CircleWhy(c);
  const b=F14_TYPES.map(x=>'<button type="button" class="pxqp" data-act="popxf14circ" data-by="'+esc(by)+'" data-v="'+x[0]+'"'+(e?' disabled':'')+'><b>'+esc(x[1])+'</b><span>'+(x[0]==='undead'?'Skeletons and zombies in this app':'None of these appear in this app yet')+'</span></button>').join('');
  popOpen({title:'Magic Circle',body:'<div class="ddtext"><p class="small">Takes 1 minute. Choose the kind of creature it stops. It lasts 1 hour: if a fight starts before the time of day changes, the circle is on the map around the caster. Those creatures cannot walk into it and have disadvantage on attacks against anyone inside.'+(e?' <span class="warn">'+esc(e)+'</span>':'')+'</p><div class="pxqps">'+b+'</div></div>',foot:'',cls:'pxqpop'})}

/* ---------- hooks ---------- */
(function(){
  const core=cbCastCore;cbCastCore=function(c,raw,tids){const info=dmSpellInfo(raw);if(info.k==='f14'&&c.combat)return f14Resolve(c,raw,tids||[]);
    const r=core.apply(this,arguments);
    /* after Darkness: a Daylight there ends it at once; after Gust of Wind: the wind clears Stinking Cloud too */
    if(!r&&c.combat&&c.combat.map){const M=c.combat.map;
      if(info.name==='Darkness'){const z=f6Zs(c,'dark').slice(-1)[0],day=f14Zs(c,'day');if(z&&day.length){const set=new Set();day.forEach(d=>d.cells.forEach(k=>set.add(k)));if(z.cells.some(k=>set.has(k))){M.zones=M.zones.filter(q=>q!==z);cbLog(c,'Daylight is here: the new Darkness overlaps it and ends at once.'+cbEndConc(c,'Daylight dispelled it'))}}}
      if(info.name==='Gust of Wind'){const g=f6Zs(c,'gust').slice(-1)[0];if(g){const st=f14Zs(c,'stink');if(st.length){const n=f14ClearGas(c,g.cells);if(n)cbLog(c,'Gust of Wind blows away '+n+' squares of Stinking Cloud.')}}}}
    return r};
  /* the card's "call a bolt" goes through the same Cast path */
  const cast=cbCast;cbCast=function(c,raw,tids){const G=F14.go;if(G&&c&&c.combat){F14.go=null;if(G.k==='bolt')return f14BoltAction(c,G.pt)}return cast.apply(this,arguments)};
  /* Magic Circle cannot be cast in a fight */
  const ck=cbCastCheck;cbCastCheck=function(c,raw){const r=ck.apply(this,arguments);if(r.err||!c.combat)return r;const n=dmSpellInfo(raw).name;
    if(n==='Magic Circle')return {err:'Magic Circle takes 1 minute to cast: cast it before a fight, from the Spells tab.'};
    if(n==='Call Lightning'&&c.combat.map&&f14Indoor(c))return {err:'No room for a storm cloud 100 ft up here (indoors).'};
    if(n==='Plant Growth'&&c.combat.map&&!F14_PLANTS.includes(c.combat.map.kind))return {err:'No plants here for Plant Growth.'};return r};
  /* the shapes: Wind Wall's line of squares */
  const fc=f3Cells;f3Cells=function(c,area,from,pt){if(area.s!=='wall')return fc.apply(this,arguments);const U=DM.cui||{};const dir=F14.dir||(F4.o&&F4.o.opt)||(U.spell&&f3Base(U.spell)==='Wind Wall'&&U.opt)||'ew';return f14WallCells(c,pt,dir)};
  /* zones that follow the caster are moved before anyone looks at them */
  const zs=f6Zs;f6Zs=function(c){const M=c.combat&&c.combat.map;if(M&&Array.isArray(M.zones)&&M.zones.some(z=>z.k==='sg'))f14Follow(c);return zs.apply(this,arguments)};
  /* heavily obscured: Stinking Cloud and Sleet Storm count as fog */
  const inf=f3InFog;f3InFog=function(c,p){return inf.apply(this,arguments)||!!(c.combat&&c.combat.map&&(f3ZoneAt(c.combat.map,p.x,p.y,'stink')||f3ZoneAt(c.combat.map,p.x,p.y,'sleet')))};
  const ob=f6Obsc;f6Obsc=function(c,a,b){const M=c.combat.map;if(f3ZoneAt(M,a.x,a.y,'stink')||f3ZoneAt(M,b.x,b.y,'stink')||f3ZoneAt(M,a.x,a.y,'sleet')||f3ZoneAt(M,b.x,b.y,'sleet'))return 'fog';return ob.apply(this,arguments)};
  const word=(c,a,b,arr)=>{if(!arr)return;const M=c.combat.map,w=f3ZoneAt(M,a.x,a.y,'stink')||f3ZoneAt(M,b.x,b.y,'stink')?'the cloud':f3ZoneAt(M,a.x,a.y,'sleet')||f3ZoneAt(M,b.x,b.y,'sleet')?'the sleet':'';if(!w)return;for(let i=0;i<arr.length;i++)arr[i]=String(arr[i]).replace('(fog)','('+w+')')};
  const am=cbPcAtkMods;cbPcAtkMods=function(c,f){const m=am.apply(this,arguments),cb=c.combat;if(cb&&cb.map&&f14Zs(c,['stink','sleet']).length){const P=mapTok(c,'pc');word(c,f,P,m.adv);word(c,f,P,m.dis)}return m};
  /* step costs: the aura halves enemy speed, Plant Growth makes walking cost 4 times, Magic Circle and Wind Wall block */
  const sc=mapStepCost;mapStepCost=function(M,x,y,fly,who){let n=sc.apply(this,arguments);if(!M.zones||!M.zones.length)return n;const k=y*M.w+x,c=DM.cur;
    for(const z of M.zones){if(!z.cells.includes(k))continue;
      if(z.k==='plant'&&!fly)n=Math.max(n,20);
      if(who&&who!=='pc'&&c&&c.combat){const f=cbFoe(c,who);if(!f)continue;
        if(z.k==='circle'&&MON[f.key].type===z.t&&!z.cells.includes(f6Key(M,f)))return Infinity;
        if(z.k==='wwall'&&MON[f.key].fly&&['tiny','small'].includes(F14_SIZE[f.key]||'medium')&&(f.alt||0)<=15)return Infinity}}
    if(who&&who!=='pc'&&c&&c.combat&&M.zones.some(z=>z.k==='sg'&&z.cells.includes(k)))n*=2;
    return n};
  /* entering: the aura and the sleet react; heroes stop at the edge of the gas (so Auto heroes avoid it) */
  const ftg=f6FoeTrig;f6FoeTrig=function(c,f,prev,q){if(ftg.apply(this,arguments))return true;const p={x:q.x,y:q.y,alt:q.alt||0},o={x:prev.x,y:prev.y,alt:prev.alt||0};
    if(f._sgR!==c.combat.round){const was=f6At(c,o,'sg').map(z=>z.id);if(f6At(c,p,'sg').some(z=>!was.includes(z.id)))return true}
    if(f._slR!==c.combat.round&&(p.alt||0)<=40){const was=f6At(c,o,'sleet').map(z=>z.id);if(f6At(c,p,'sleet').some(z=>!was.includes(z.id)))return true}
    return false};
  const fen=f6FoeEnter;f6FoeEnter=function(c,f,prev){fen.apply(this,arguments);const p={x:f.x,y:f.y,alt:f.alt||0},o={x:prev.x,y:prev.y,alt:prev.alt||0},L=[];
    if(cbActive(f)&&f._sgR!==c.combat.round){const was=f6At(c,o,'sg').map(z=>z.id),z=f6At(c,p,'sg').find(z=>!was.includes(z.id));if(z)L.push(f14FoeSG(c,f,z,'enters the spirits'))}
    if(cbActive(f)&&f._slR!==c.combat.round&&(p.alt||0)<=40){const was=f6At(c,o,'sleet').map(z=>z.id),z=f6At(c,p,'sleet').find(z=>!was.includes(z.id));if(z){const t=f14FoeSleet(c,f,z,'walks into the sleet');if(t)L.push(t);if(f.cond.includes('prone'))f._f14stop=true}}
    L.forEach(t=>cbLog(c,t));if(f.fall)cbMapFalls(c)};
  const hel=cbHelpless;cbHelpless=function(f){return hel.apply(this,arguments)||!!f._f14stop};
  const bw=cbMapWalk;cbMapWalk=function(c,f){try{return bw.apply(this,arguments)}finally{delete f._f14stop}};
  const htg=f6HeroTrig;f6HeroTrig=function(c,prev,q){if(htg.apply(this,arguments))return true;const cb=c.combat;
    if(f6At(c,q,'stink').length&&!f6At(c,prev,'stink').length)return true;
    if(!cb.f14sl||cb.f14sl[f3Me(c)]!==cb.round){const was=f6At(c,prev,'sleet').map(z=>z.id);if(f6At(c,q,'sleet').some(z=>!was.includes(z.id)))return true}
    return false};
  const hen=f6HeroEnter;f6HeroEnter=function(c,prev){hen.apply(this,arguments);const cb=c.combat,st=c.state,P=mapTok(c,'pc');if(!cb||st.hp===0||st.death.dead)return;
    if(!cb.f14sl||cb.f14sl[f3Me(c)]!==cb.round){const was=f6At(c,prev,'sleet').map(z=>z.id),z=f6At(c,P,'sleet').find(z=>!was.includes(z.id));if(z){const t=f14HeroSleet(c,z,pbCb(c)?'walks into the sleet':'walk into the sleet');if(t)cbLog(c,t)}}
    if(pbCb(c))pbSyncAll(c)};
  /* a hero who slips stops walking */
  const pm=cbMapPcMove;cbMapPcMove=function(c,x,y){if(F14.depth===0)F14.fell=false;else if(F14.fell)return '';F14.depth++;try{return pm.apply(this,arguments)}finally{F14.depth--}};
  /* the start of an enemy's turn */
  const ft=cbFoeTurn;cbFoeTurn=function(c,f){const cb=c.combat;
    if(!cb||!cb.map||!cbActive(f)||!f14Zs(c,['sg','stink','sleet']).length)return ft.apply(this,arguments);
    f14Follow(c);const L=[];
    const sz=f6At(c,f,'sg').find(()=>f._sgR!==cb.round);if(sz)L.push(f14FoeSG(c,f,sz,'starts its turn among the spirits'));
    if(cbActive(f)&&!cbHelpless(f)){const z=f6At(c,f,'stink')[0];if(z)L.push(f14FoeStink(c,f,z))}
    if(cbActive(f)&&f._slR!==cb.round&&(f.alt||0)<=40){const z=f6At(c,f,'sleet')[0];if(z){const t=f14FoeSleet(c,f,z,'starts its turn in the sleet');if(t)L.push(t)}}
    L.forEach(t=>cbLog(c,t));if(f.fall)cbMapFalls(c);
    if(!cbActive(f))return cbFoeEnd(c,f);
    return ft.apply(this,arguments)};
  /* the start of a hero's turn */
  const ts=fxPcTurnStart;fxPcTurnStart=function(c){const cb=c.combat;
    if(cb&&cb.map&&f14Zs(c,['stink','sleet']).length){const st=c.state,P=mapTok(c,'pc'),me=f3Me(c),L=[];
      if(st.hp>0&&!st.death.dead){const z=f6At(c,P,'stink')[0];if(z)L.push(f14HeroStink(c,z))}
      const sl=f6At(c,P,'sleet')[0];if(sl&&st.hp>0){if(!cb.f14sl||cb.f14sl[me]!==cb.round){const t=f14HeroSleet(c,sl,pbCb(c)?'starts the turn in the sleet':'start your turn in the sleet');if(t)L.push(t)}const t2=f14HeroSleetConc(c,sl);if(t2)L.push(t2)}
      L.forEach(t=>cbLog(c,t))}
    return ts.apply(this,arguments)};
  /* retching: no action this turn */
  const fr=cbFresh;cbFresh=function(c){const o=fr.apply(this,arguments);if(c.combat&&c.combat.fx.retch14){o.act=true;o.retch14=true}return o};
  const et=cbEndTurn;cbEndTurn=function(c){const cb=c&&c.combat;if(cb&&cb.pc.retch14){delete cb.pc.retch14;delete cb.fx.retch14}return et.apply(this,arguments)};
  /* dwarves: advantage on saves against poison (Dwarven Resilience) */
  const rm=dmRollMath;dmRollMath=function(c,q){const m=rm.apply(this,arguments);if(F14.poison&&q.kind==='save'){m.adv.push('Dwarven Resilience (poison)');m.mode=m.adv.length&&m.dis.length?'normal':m.adv.length?'adv':m.dis.length?'dis':'normal'}return m};
  /* Magic Circle: disadvantage for the chosen kind attacking someone inside */
  const ap=cbMapFoeAtkPick;cbMapFoeAtkPick=function(c,f){const r=ap.apply(this,arguments),cb=c.combat;if(r&&!r.err&&cb&&cb.map){const P=mapTok(c,'pc');if(f14Zs(c,'circle').some(z=>z.t===MON[f.key].type&&z.cells.includes(f6Key(cb.map,P))))r.dis.push('Magic Circle')}return r};
  /* Wind Wall: shots across it are blown aside */
  const fac=cbMapFoeAtkCheck;cbMapFoeAtkCheck=function(c,f,atk){const r=fac.apply(this,arguments);if(r&&!r.err&&atk&&atk.r==='ranged'&&f14WallBetween(c,{x:f.x,y:f.y,alt:f.alt||0},mapTok(c,'pc')))return {err:'the Wind Wall would blow its shot aside'};return r};
  const ax=cbAtkEx;cbAtkEx=function(c,f,w){const e=ax.apply(this,arguments);if(e&&e.err)return e;const rg=e?e.ranged:w&&w.ranged;if(rg&&c.combat&&c.combat.map&&f14WallBetween(c,mapTok(c,'pc'),{x:f.x,y:f.y,alt:f.alt||0}))return {err:'The Wind Wall would blow your shot aside: ranged weapon attacks across it miss.'};return e};
  /* a fight begins: a Magic Circle cast within the same part of the day appears around its caster */
  const beg=cbBegin;cbBegin=function(c){const r=beg.apply(this,arguments);try{if(c.combat&&c.combat.map){const M=c.combat.map;
      (pbOn(c)?pbIds(c):['_']).forEach(id=>{const st=id==='_'?c.state:pbSt(c,id);const m=st&&st.mcircle;if(!m)return;delete st.mcircle;const top=pbOn(c)?pbSt(c,c.party.captain):c.state;if(m.day!==top.day||m.time!==top.time)return;
        const P=id==='_'||!pbOn(c)?mapTok(c,'pc'):mapTok(c,id);if(!P)return;const cells=f14AuraCells(c,P,10);f3Zones(c).push({id:'z'+Math.floor(Math.random()*1e6),k:'circle',t:m.t,cells,by:id,conc:false,pt:{x:P.x,y:P.y}});
        dmLog('sys','Magic Circle: the circle against '+F14_TYPES.find(x=>x[0]===m.t)[1].toLowerCase()+' surrounds '+(id==='_'?'you':pbName(c,id))+' ('+f6Range(M,cells)+').')})}}catch(e){console.error(e)}return r};
  /* rests clear a prepared circle */
  const rf=cbRestFeat;cbRestFeat=function(c,kind){const r=rf.apply(this,arguments);if(kind==='long'&&c.state)delete c.state.mcircle;return r};
})();

/* ---------- the card: "call a bolt" mode, Wind Wall direction; the map: areas drawn; the Spells tab: Magic Circle ---------- */
(function(){
  const ph=f3PanelHTML;f3PanelHTML=function(c){
    const U=DM.cui;if(U.f14mv==='bolt'){const pt=U.area&&U.area.pt,e=f14BoltWhy(c,pt),i=f3Info('Call Lightning',3),A=pt?f3AreaHits(c,i,{pt}):null;
      let h='<div class="cbsub f3card"><div class="f3ch"><b>Call a lightning bolt</b>'+helpBtn('f14storm','How Call Lightning works')+'<span class="f3meta">Action · under the cloud · Dex. save</span></div><span class="small">Tap a square under the storm cloud.</span>';
      if(A)h+='<p class="f3hits"><span>Hit: <b>'+(A.foes.length?esc(A.foes.map(f=>f.name).join(', ')):'no enemies')+'</b></span>'+(A.heroes.length?'<span class="f3ff">Friendly fire: '+esc(A.heroes.map(id=>id===f3Me(c)?'you':f3HeroName(c,id)).join(', '))+'</span>':'')+(e&&pt?'<span class="warn">'+esc(e)+'</span>':'')+'</p>';
      return h+'<div class="chips"><button type="button" class="btn primary" data-act="cbgo"'+(e?' disabled':'')+'>Call the bolt</button><button type="button" class="btn sm" data-act="cb" data-v="close">Cancel</button></div></div>'}
    let h=ph.apply(this,arguments);if(!U.spell)return h;const i=f3Info(U.spell,U.lv),S=f3S(i.name);if(i.k!=='f14')return h;let x='';
    if(S.opts)x+='<div class="chips f4opt" role="group" aria-label="Direction"><span class="small muted">Direction:</span>'+S.opts.map(o=>'<button type="button" class="chip" data-act="popxf4opt" data-v="'+o[0]+'" aria-pressed="'+((U.opt||'ew')===o[0])+'">'+esc(o[1])+'</button>').join('')+'</div>';
    const w=i.name==='Call Lightning'&&f14Indoor(c)?'Indoors: no room for the storm cloud.':i.name==='Plant Growth'&&c.combat.map&&!F14_PLANTS.includes(c.combat.map.kind)?'No plants here.':'';
    if(w)x+='<p class="small warn">'+esc(w)+'</p>';
    return x?h.replace('<div class="chips"><button type="button" class="btn primary" data-act="cbgo"',x+'<div class="chips"><button type="button" class="btn primary" data-act="cbgo"'):h};
  const ui=cbUi;cbUi=function(a,ds){const c=DM.cur,U=DM.cui||{};if(c&&c.combat&&a==='cbgo'&&U.f14mv==='bolt'){F14.go={k:'bolt',pt:U.area&&U.area.pt};try{return ui.apply(this,arguments)}finally{F14.go=null}}return ui.apply(this,arguments)};
  const pk=f3Pick;f3Pick=function(c,raw){pk.apply(this,arguments);const U=DM.cui;if(dmSpellInfo(raw).name==='Wind Wall'&&!U.opt)U.opt='ew'};
  const bm=pxCbMapHTML;pxCbMapHTML=function(c){if(c.combat&&c.combat.map)f14Follow(c);
    let h=bm.apply(this,arguments);const cb=c.combat,M=cb&&cb.map;if(!M)return h;const zs=f14Zs(c,F14_ALL);
    if(zs.length){const ov={},lab={};zs.forEach(z=>z.cells.forEach(k=>{ov[k]=(ov[k]||'')+'<i class="f6zv f6zv-'+z.k+'" aria-hidden="true"></i>';lab[k]=(lab[k]||'')+', '+F3_ZN[z.k]}));
      h=h.replace(/(<button type="button" class="mc [^"]*" data-act="mapcell" data-x="(\d+)" data-y="(\d+)" aria-label=")([^"]*)(">)/g,(m,a,x,y,l,e)=>{const k=+y*M.w+(+x);return ov[k]?a+l+esc(lab[k])+e+ov[k]:m})}
    if((DM.cui||{}).f14mv==='bolt')h=h.replace(/<p class="pxmaphint">[^]*?<\/p>/,'<p class="pxmaphint">Tap a square under the storm cloud for the bolt · orange = friendly fire</p>');
    return h};
  const mk=pxMapKeyPop;pxMapKeyPop=function(){mk.apply(this,arguments);const c=DM.cur;if(!c||!c.combat||!c.combat.map)return;const ks=[...new Set(f14Zs(c,F14_ALL).map(z=>z.k))];if(!ks.length)return;
    const T={sg:'Spirit Guardians: enemies slowed; Wisdom save or damage',storm:'Call Lightning: under the storm cloud',stink:'Stinking Cloud: cannot see; Constitution save or lose the action',sleet:'Sleet Storm: cannot see; difficult terrain; Dexterity save or prone',plant:'Plant Growth: walking costs 4 times as much',day:'Daylight: bright light; ends magical darkness',circle:'Magic Circle: the chosen kind cannot enter',wwall:'Wind Wall: arrows across it miss'};
    const b=[...document.querySelectorAll('#ddpop .pxkeys')].pop();if(b)b.insertAdjacentHTML('afterend','<ul class="pxkeys">'+ks.map(k=>'<li><span class="pxkey f6key" aria-hidden="true"><i class="f6zv f6zv-'+k+'"></i></span><span>'+esc(T[k])+'</span></li>').join('')+'</ul>')};
  /* the Spells tab outside fights: Magic Circle opens its chooser */
  const px=pxsAct;pxsAct=function(a,ds){const c=DM.cur;
    if(a==='popxlvcast3'&&ds.s==='Magic Circle'&&c&&!c.combat){f14CirclePop(c);return}
    if(a==='popxf14circ'){const e=f14CircleCast(c,ds.by,ds.v);if(e)DM.err=e;popClose({now:true});dmSave();render(false);return}
    return px.apply(this,arguments)};
  const bsp=visSpellsBody;visSpellsBody=function(c){let h=bsp.apply(this,arguments);try{const st=c.state;if(st.mcircle)h+=visRow('f14circ','<span class="rn"><b>Magic Circle</b></span><span class="vv">ready</span>','Against '+F14_TYPES.find(x=>x[0]===st.mcircle.t)[1].toLowerCase()+': it will be on the map if a fight starts before the time of day changes.','');
      if(!c.combat&&/data-s="Magic Circle"/.test(h))h=h.replace(/(data-act=")popxlvcast3(" data-s="Magic Circle")([^>]*?) disabled/,'$1popxlvcast3$2$3');}catch(e){}return h};
})();
HELP.f14storm={t:'Call Lightning',h:'<p>The storm cloud stays where it formed (60-ft radius). Each turn while you concentrate, your action can call a bolt onto a square under the cloud within 120 ft of you.</p><p>Everyone within 5 ft of that square makes a Dexterity save: 3d10 lightning, half on a success. Allies too. The bolt falls straight down, so cover does not help.</p><p>Indoors the cloud cannot form. Stormy weather would add 1d10: the app does not track weather, so it never adds it.</p>'};

/* ---------- Features: call a bolt ---------- */
(function(){
  const bl=f2List;f2List=function(c){const L=bl.apply(this,arguments),cb=c.combat,pc=cb.pc,can=cbCanAct(c);
    const z=f14StormZone(c);if(z)L.push({k:'callbolt',name:'Call Lightning: call a bolt',cost:'Action',uses:'',sub:'3d10 lightning (Dexterity save) within 5 ft of a square under the cloud.',why:can?(pc.act?'Action already used':''):'You cannot act right now'});
    return L};
  const bu=f2Use;f2Use=function(c,k,ds){const cb=c.combat;if(!cb)return bu.apply(this,arguments);
    if(k==='callbolt'){if(ds&&ds.pt)return f14BoltAction(c,ds.pt);const z=f14StormZone(c);if(!z)return 'You are not concentrating on Call Lightning.';if(!cbCanAct(c))return 'You cannot act right now.';if(cb.pc.act)return 'You already used your action.';
      DM.cui={mode:'spell',spell:'Call Lightning',f3:true,f14mv:'bolt',lv:3,targets:[],aids:[],area:z.last?{pt:z.last}:null,sit:'normal'};DM.cuiErr='';VIS.mapMode='';VIS.drawer=false;popClose({now:true});return ''}
    return bu.apply(this,arguments)};
})();

/* ---------- Auto with rules / Auto with AI ---------- */
function f14BoltSpot(c){const z=f14StormZone(c);if(!z)return null;const cb=c.combat,M=cb.map;let best=null;
  for(const k of z.cells){const pt={x:k%M.w,y:(k/M.w)|0};if(f14BoltWhy(c,pt))continue;const ks=new Set(f3Cells(c,{s:'cube',n:15,o:'point'},mapTok(c,'pc'),pt,null).map(q=>q.y*M.w+q.x));
    const n=cb.foes.filter(f=>cbActive(f)&&f.x!=null&&f18InKs(M,f,ks)).length,h=f3HeroIds(c).filter(id=>ks.has(f6Key(M,f3HeroPos(c,id)))).length;if(h||!n)continue;if(!best||n>best.n)best={pt,n}}
  return best}
function f14SGNear(c){const cb=c.combat,P=mapTok(c,'pc'),fs=cb.foes.filter(f=>cbActive(f)&&!cbHelpless(f)&&f.x!=null);return {n15:fs.filter(f=>mapDist(P,f)<=15).length,n30:fs.filter(f=>mapDist(P,f)<=30).length}}
function f14WallSpot(c){const cb=c.combat,P=mapTok(c,'pc'),M=cb.map;const ar=cb.foes.filter(f=>cbActive(f)&&!cbHelpless(f)&&f.x!=null&&MON[f.key].atk.some(a=>a.r==='ranged')&&mapDist(P,f)>10).sort((a,b)=>mapDist(P,a)-mapDist(P,b))[0];if(!ar)return null;
  const dx=ar.x-P.x,dy=ar.y-P.y,dir=Math.abs(dx)>=Math.abs(dy)?'ns':'ew',pt={x:Math.round(P.x+dx/2),y:Math.round(P.y+dy/2)};if(pt.x===P.x&&pt.y===P.y)return null;return {pt,dir,f:ar}}
(function(){
  const ap=f3AreaPlan;f3AreaPlan=function(c){const cb=c.combat;if(cb.conc||f3Trivial(c)||!f4SlotOk(c))return ap.apply(this,arguments);const r=f14Plan(c);return r||ap.apply(this,arguments)};
  const f14Plan=function(c){const cb=c.combat;
    const sg=f4Ready(c,'Spirit Guardians');if(sg){const n=f14SGNear(c);if(n.n15>=1&&n.n30>=2)return {steps:[{t:'f4',raw:sg,lv:3}],label:'Cast Spirit Guardians (3rd-level slot): '+n.n30+' enemies within 30 ft'}}
    const cl=f4Ready(c,'Call Lightning');if(cl&&!f14Indoor(c)){const b=f3BestArea(c,cl,3);if(b&&!b.heroes&&b.n>=2&&mapDist(mapTok(c,'pc'),{x:b.a.pt.x,y:b.a.pt.y,alt:0})<=60)return {steps:[{t:'f4',raw:cl,lv:3,area:b.a}],label:'Cast Call Lightning on '+b.foes.map(f=>f.name).join(', ')}}
    for(const n of ['Stinking Cloud','Sleet Storm']){const raw=f4Ready(c,n);if(!raw)continue;const b=f3BestArea(c,raw,3);if(!b||b.heroes)continue;const k=n==='Stinking Cloud'?b.foes.filter(f=>!f14NoPoison(f)).length:b.n;if(k>=3)return {steps:[{t:'f4',raw,lv:3,area:b.a}],label:'Cast '+n+' on '+b.foes.map(f=>f.name).join(', ')}}
    return null};
  const ar=pbAutoRules;pbAutoRules=function(c){const cb=c.combat;
    if(cb&&cb.map&&cbCanAct(c)&&!cb.pc.act){const rv=typeof f13RevWhy==='function'&&f4Ready(c,'Revivify')&&f13All(c).some(h=>h!==f3Me(c)&&!f13RevWhy(c,h));
      if(!rv){const s=f14BoltSpot(c);if(s)f2Do(c,'callbolt',{pt:s.pt})}}
    return ar.apply(this,arguments)};
  const po=pbOptions;pbOptions=function(c){let out=po.apply(this,arguments);const cb=c.combat;if(!c.character.spellcasting||!cb.map)return out;
    const add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};
    if(!cb.pc.act){
      const sg=f4Ready(c,'Spirit Guardians');if(sg){const n=f14SGNear(c);add([{t:'f4',raw:sg,lv:3}],'Cast Spirit Guardians (concentration): an aura that hurts and slows enemies near you ('+n.n15+' within 15 ft)')}
      [['Call Lightning','a bolt: Dexterity save, 3d10 lightning'],['Stinking Cloud','Constitution save or no action'],['Sleet Storm','Dexterity save or prone; difficult terrain'],['Plant Growth','walking costs 4 times as much']].forEach(([n,w])=>{const raw=f4Ready(c,n);if(!raw)return;const b=f3BestArea(c,raw,3);if(!b||!b.n)return;
        add([{t:'f4',raw,lv:3,area:b.a}],'Cast '+n+': '+b.foes.map(f=>f.name).join(', ')+' ('+w+')'+(b.heroes?' and '+b.heroes+' of your allies (friendly fire!)':''))});
      const dl=f4Ready(c,'Daylight');if(dl&&f6Zs(c,'dark').length){const z=f6Zs(c,'dark')[0],M=cb.map;add([{t:'f4',raw:dl,lv:3,area:{pt:{x:z.cells[0]%M.w,y:(z.cells[0]/M.w)|0}}}],'Cast Daylight to end the magical Darkness')}
      const ww=f4Ready(c,'Wind Wall');if(ww){const s=f14WallSpot(c);if(s)add([{t:'f4',raw:ww,lv:3,area:{pt:s.pt},opt:s.dir}],'Cast Wind Wall between you and '+s.f.name+' (its arrows would miss)')}
      const s=f14BoltSpot(c);if(s)add([{t:'f2',k:'callbolt',pt:s.pt}],'Call a lightning bolt onto '+s.n+' enem'+(s.n>1?'ies':'y')+' (action)')}
    out=out.slice(0,48);out.forEach((o,i)=>{o.id='A'+(i+1)});return out};
})();
HELP.pbauto.h+='<p><b>3rd-level areas (Auto with rules)</b>, before the 1st- and 2nd-level area spells, only when not concentrating and never in trivial fights: Spirit Guardians when an enemy is within 15 ft and two or more are within 30 ft; then Call Lightning outdoors on two or more enemies with no ally under the bolt; then Stinking Cloud or Sleet Storm on three or more enemies with no ally inside. While Call Lightning lasts, the hero calls a bolt each turn onto enemies with no ally nearby (unless a fallen ally needs Revivify). Auto heroes do not walk into Stinking Cloud or Sleet Storm on their own. Not used by Auto with rules: Plant Growth, Daylight, Wind Wall (Auto with AI can choose them) and Magic Circle (cast before a fight).</p>';

/* ---------- the Dungeon Master ---------- */
(function(){
  const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);const cb=c.combat;if(!cb||!cb.map)return t;f14Follow(c);const L=[];
    f14Zs(c,F14_ALL).forEach(z=>L.push(F3_ZN[z.k]+(z.by!=null?' from '+f3HeroName(c,z.by):'')+' at '+f6Range(cb.map,z.cells)+({sg:': moves with its caster; enemies slowed, Wisdom save or '+(z.d||'3d8')+' '+(z.dt||'radiant'),storm:': the caster can call a bolt each turn',stink:': cannot see; Constitution save or no action at turn start',sleet:': cannot see; difficult terrain; Dexterity save or prone',plant:': walking costs 4 times as much',day:': bright light',circle:': '+(z.t||'undead')+' cannot enter and attack those inside with disadvantage',wwall:': arrows across it miss'}[z.k]||'')));
    if(!L.length)return t;return t?t+'; '+L.join('; '):'SPELLS (tracked by the app; describe them, never change them): '+L.join('; ')};
})();
