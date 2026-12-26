/* ===== ENEMY SPELLCASTING (SRD 5.1): the Acolyte, the Priest and the Druid, and the heroes' Counterspell =====
   The app chooses the enemy's spell, its level and its targets and rolls every die; the Dungeon Master only describes it.
   Slots, concentration and spell effects live on the enemy objects and the map zones, so they are saved with the fight. */
const F17={atk:null,mv:null,src:'',fa:null};
const F17_ORD=['cantrip','1st','2nd','3rd','4th','5th','6th','7th','8th','9th'];
/* what the app knows about each enemy spell */
const F17_SP={
 'Sacred Flame':{lv:0,kind:'dmg',rg:60,save:'dex',dt:'radiant'},
 'Produce Flame':{lv:0,kind:'dmg',rg:30,atk:true},
 'Shillelagh':{lv:0,kind:'self',bonus:true},
 'Guiding Bolt':{lv:1,kind:'dmg',rg:120,atk:true},
 'Cure Wounds':{lv:1,kind:'heal',rg:5},
 'Bless':{lv:1,kind:'buff',rg:30,conc:true},
 'Entangle':{lv:1,kind:'ctrl',rg:90,conc:true,save:'str'},
 'Thunderwave':{lv:1,kind:'dmg',rg:0,save:'con',dt:'thunder'},
 'Lesser Restoration':{lv:2,kind:'heal',rg:5},
 'Barkskin':{lv:2,kind:'buff',rg:0,conc:true},
 'Dispel Magic':{lv:3,kind:'heal',rg:120},
 'Spirit Guardians':{lv:3,kind:'dmg',rg:0,conc:true,save:'wis',dt:'radiant'}};
/* ---------- the three SRD spellcasters ---------- */
Object.assign(MON,{
 acolyte:{name:'Acolyte',cr:'1/4',xp:50,ac:10,hp:9,speed:30,type:'humanoid',ab:{str:0,dex:0,con:0,int:0,wis:2,cha:0},
  atk:[{n:'Club',b:2,d:'1d4',t:'bludgeoning',r:'melee'}],
  sp17:{cl:1,dc:12,atk:4,mod:2,slots:{1:3},list:['Sacred Flame','Bless','Cure Wounds'],flame:'1d8',
   out:{'Sanctuary':'Not yet: the heroes’ attacks and spells have no save step against a warded enemy yet','Light':'Narrative: no effect in a fight','Thaumaturgy':'Narrative: no effect in a fight'}},
  traits:'Spellcaster (1st level, Wisdom, spell save DC 12, +4 to hit): Sacred Flame, Bless, Cure Wounds; 3 first-level slots'},
 priest:{name:'Priest',cr:'2',xp:450,ac:13,hp:27,speed:25,type:'humanoid',ab:{str:0,dex:0,con:1,int:1,wis:3,cha:1},
  atk:[{n:'Mace',b:2,d:'1d6',t:'bludgeoning',r:'melee'},{n:'Guiding Bolt',b:5,d:'4d6',t:'radiant',r:'ranged',rng:[120,120],sp17:'Guiding Bolt'}],
  sp17:{cl:5,dc:13,atk:5,mod:3,slots:{1:4,2:3,3:2},list:['Sacred Flame','Cure Wounds','Guiding Bolt','Lesser Restoration','Dispel Magic','Spirit Guardians'],flame:'2d8',
   out:{'Sanctuary':'Not yet: the heroes’ attacks and spells have no save step against a warded enemy yet','Spiritual Weapon':'Not yet: spell tokens on the map belong to heroes only','Divine Eminence':'Not yet: a bonus action that spends a slot for extra radiant damage (left for a later round)','Light':'Narrative: no effect in a fight','Thaumaturgy':'Narrative: no effect in a fight'}},
  traits:'Spellcaster (5th level, Wisdom, spell save DC 13, +5 to hit): Sacred Flame, Cure Wounds, Guiding Bolt, Lesser Restoration, Dispel Magic, Spirit Guardians; slots 4 / 3 / 2'},
 druid:{name:'Druid',cr:'2',xp:450,ac:11,hp:27,speed:30,type:'humanoid',ab:{str:0,dex:1,con:1,int:1,wis:2,cha:0},
  atk:[{n:'Quarterstaff',b:2,d:'1d6',t:'bludgeoning',r:'melee'},{n:'Quarterstaff (Shillelagh)',b:4,d:'1d8+2',t:'bludgeoning',r:'melee',sp17:'Shillelagh'},{n:'Produce Flame',b:4,d:'1d8',t:'fire',r:'ranged',rng:[30,30],sp17:'Produce Flame'}],
  sp17:{cl:4,dc:12,atk:4,mod:2,slots:{1:4,2:3},list:['Produce Flame','Shillelagh','Entangle','Thunderwave','Barkskin'],
   out:{'Longstrider':'Not used: 10 ft more speed is not worth a slot in these fights','Speak with Animals':'Narrative: no effect in a fight','Animal Messenger':'Narrative: no effect in a fight','Druidcraft':'Narrative: no effect in a fight'}},
  traits:'Spellcaster (4th level, Wisdom, spell save DC 12, +4 to hit): Produce Flame, Shillelagh, Entangle, Thunderwave, Barkskin (AC 16 while it lasts); slots 4 / 3'}});
Object.assign(F2_PP,{acolyte:12,priest:13,druid:14});
F15_NEW.push('acolyte','priest','druid');
F15_THEMES.cult.push('acolyte','priest');F15_THEMES.bandits.push('acolyte');F15_THEMES.guards.push('acolyte','priest');F15_THEMES.beasts.push('druid');
(function(){const O=MON_OUT,s=w=>'stroke="'+O+'" stroke-width="'+(w||3)+'"';
  const head=(bg,hood,skin,o)=>'<rect width="100" height="100" fill="'+bg+'"/><path d="M14 96Q12 26 50 10Q88 26 86 96Z" fill="'+hood+'" '+s()+' stroke-linejoin="round"/><path d="M28 56Q28 28 50 26Q72 28 72 56Q72 80 50 84Q28 80 28 56Z" fill="'+skin+'" '+s(2.6)+'/>'+
    '<ellipse cx="41" cy="54" rx="4.5" ry="3.8" fill="#fff" '+s(1.8)+'/><ellipse cx="59" cy="54" rx="4.5" ry="3.8" fill="#fff" '+s(1.8)+'/><circle cx="41" cy="54.5" r="1.8" fill="'+O+'"/><circle cx="59" cy="54.5" r="1.8" fill="'+O+'"/><path d="M43 70Q50 74 57 70" stroke="'+O+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>'+(o||'');
  Object.assign(MON_ART,{
   acolyte:()=>head('#2c2a3a','#8a7f6a','#e2b48c','<circle cx="50" cy="92" r="6" fill="#f2d36a" '+s(2)+'/>'),
   priest:()=>head('#2e2436','#e8e2d0','#d9a47c','<path d="M50 12V24M44 18H56" stroke="#e0b440" stroke-width="4" stroke-linecap="round"/><path d="M38 40Q50 34 62 40" stroke="'+O+'" stroke-width="2.4" fill="none"/><path d="M36 84Q50 94 64 84" fill="none" stroke="#e0b440" stroke-width="3"/>'),
   druid:()=>head('#1f3022','#4c7a3a','#d8ad84','<path d="M22 34Q30 20 40 28M78 34Q70 20 60 28" stroke="#7fbf5a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="50" cy="18" r="4" fill="#9fe07a" '+s(1.6)+'/><path d="M40 80Q50 96 60 80" fill="#8a6a44" '+s(2)+'/>')})})();
F3_ZN.esg17='Spirit Guardians (enemy)';
F6_HAZ.push('esg17');

/* ---------- helpers ---------- */
function f17M(f){return f&&MON[f.key]&&MON[f.key].sp17}
function f17Slots(f){const S=f17M(f);if(!S)return {};if(!f.sl17||typeof f.sl17!=='object'){f.sl17={};Object.keys(S.slots).forEach(l=>{f.sl17[l]=S.slots[l]})}return f.sl17}
function f17SlotText(f){const S=f17M(f),s=f17Slots(f);return Object.keys(S.slots).map(l=>F17_ORD[l]+' '+s[l]+'/'+S.slots[l]).join(', ')}
/* the lowest free slot for a spell; heals and buffs may use a higher slot when their own level is empty */
function f17Slot(f,sp,up){const L=F17_SP[sp].lv;if(!L)return 0;const s=f17Slots(f);if(s[L]>0)return L;if(up)for(let l=L+1;l<=3;l++)if(s[l]>0)return l;return -1}
function f17Pos(f){return {x:f.x,y:f.y,alt:f.alt||0,sz:f18N(f)}}
function f17Nm(c,id){return pbOn(c)?pbName(c,id):'you'}
function f17Cap(s){s=String(s);return s.charAt(0).toUpperCase()+s.slice(1)}
function f17Up(c,id){const s=f16St(c,id);return !!(s&&s.hp>0&&!s.death.dead)}
function f17Standing(c){return f16Heroes(c).filter(id=>f17Up(c,id))}
function f17Off(f){return !cbActive(f)||!!f.fx.asleep||f.cond.some(x=>['incapacitated','stunned','paralyzed','unconscious','petrified'].includes(x))}
function f17Weapon(f){return MON[f.key].atk.find(a=>!a.sp17)}
function f17Speed(f){const M=MON[f.key];let s=M.fly||M.speed;if(f.cond.includes('prone'))s-=Math.ceil(s/2);if(f.cond.some(x=>['grappled','restrained'].includes(x)))s=0;return s}
/* the enemy can see a hero (for spells that need sight) */
function f17SeesHero(c,f,id){const cb=c.combat,M=cb.map,P=f3HeroPos(c,id),s=f16St(c,id),fx=f3HFx(c,id)||{};
  if(f.cond.includes('blinded'))return false;if(s.cond.includes('invisible')||fx.invis4)return false;
  if(f3InFog(c,P)||f3InFog(c,f17Pos(f)))return false;return mapCoverAt(M,f17Pos(f),{x:P.x,y:P.y,alt:P.alt||0}).lvl<3}
/* a hero at P can see the enemy (for Counterspell and Hellish Rebuke) */
function f17SeesFoe(c,P,f){if(f.cond.includes('invisible'))return false;if(f3InFog(c,P)||f3InFog(c,f17Pos(f)))return false;return mapCoverAt(c.combat.map,{x:P.x,y:P.y,alt:P.alt||0},f17Pos(f)).lvl<3}
/* the target of a single-target spell: the hero chosen for this turn, else the nearest one the enemy can reach and see */
function f17Target(c,f,rg){const cb=c.combat,me=f3Me(c),sp=f17Speed(f),hs=f17Standing(c);
  const ok=id=>f17SeesHero(c,f,id)&&mapDist(f17Pos(f),f3HeroPos(c,id))<=rg+sp;
  if(hs.includes(me)&&ok(me)&&!(f.fx.charmed&&f.fxBy&&f.fxBy.charmed===me))return me;
  return hs.filter(id=>id!==me&&ok(id)).sort((a,b)=>mapDist(f17Pos(f),f3HeroPos(c,a))-mapDist(f17Pos(f),f3HeroPos(c,b)))[0]||null}
/* a path that ends within `within` ft of a point (for touch spells), cheapest first */
function f17GoalSteps(c,f,goal,within,budget){const M=c.combat.map,here=f17Pos(f);if(mapDist(here,goal)<=within)return [];
  const D=mapDij(c,f.id,budget,{});let best=-1,bc=Infinity;
  for(let k=0;k<D.cost.length;k++){if(D.cost[k]>budget)continue;const x=k%M.w,y=(k/M.w)|0;if(!mapEndOk(c,f.id,x,y))continue;if(mapDist({x,y,alt:here.alt},goal)>within)continue;if(D.cost[k]<bc){bc=D.cost[k];best=k}}
  if(best<0)return null;return mapPathKeys(D,best).map(k=>({x:k%M.w,y:(k/M.w)|0,alt:here.alt}))}
/* who an enemy area catches: heroes and the enemy's own allies (friendly fire) */
function f17Area(c,f,area,pt,dir){const cb=c.combat,M=cb.map,from=f17Pos(f),cells=f3Cells(c,area,from,pt||from,dir),ks=new Set(cells.map(q=>q.y*M.w+q.x)),org=area.o==='self'?from:{x:pt.x,y:pt.y,alt:0};
  const inA=p=>(p.key?f18Sqs(p):[p]).some(q=>ks.has(q.y*M.w+q.x)&&mapCoverAt(M,{x:org.x,y:org.y,alt:0},{x:q.x,y:q.y,alt:p.alt||0}).lvl<3)&&(p.alt||0)<=Math.max(15,area.n);
  return {cells,org,heroes:f16Heroes(c).filter(id=>inA(f3HeroPos(c,id))),foes:cb.foes.filter(o=>o!==f&&cbActive(o)&&o.x!=null&&inA(o))}}

/* ---------- the casting rules: heal a hurt ally, then buff, then damage or control ---------- */
function f17Choose(c,f){const cb=c.combat,M=cb.map,S=f17M(f),has=n=>S.list.includes(n),here=f17Pos(f),sp=f17Speed(f),hs=f17Standing(c);if(!hs.length)return null;
  const conc=!!f.fx.conc17,allies=cb.foes.filter(o=>cbActive(o)&&o.x!=null);
  /* 1. heal: Cure Wounds on the most hurt ally at half HP or less that it can touch this turn */
  if(has('Cure Wounds')&&f17Slot(f,'Cure Wounds',true)>0){
    const hurt=allies.filter(o=>o.hp<o.max&&o.hp<=o.max/2&&!o.fx.chilled&&!['undead','construct'].includes(MON[o.key].type)).sort((a,b)=>a.hp/a.max-b.hp/b.max);
    for(const o of hurt){const st=o===f?[]:f17GoalSteps(c,f,f17Pos(o),5,sp);if(st)return {sp:'Cure Wounds',ally:o.id,goal:o===f?null:o.id}}}
  if(has('Lesser Restoration')&&f17Slot(f,'Lesser Restoration',true)>0){
    const sick=allies.filter(o=>o!==f&&['paralyzed','blinded','poisoned','deafened'].some(x=>o.cond.includes(x)));
    for(const o of sick){const st=f17GoalSteps(c,f,f17Pos(o),5,sp);if(st)return {sp:'Lesser Restoration',ally:o.id,goal:o.id}}}
  if(has('Dispel Magic')&&f17Slot(f,'Dispel Magic',false)>0){
    const held=allies.filter(o=>o!==f&&F17_DISABLE.some(k=>o.fx[k])&&mapDist(here,f17Pos(o))<=120&&mapCoverAt(M,here,f17Pos(o)).lvl<3&&!f3InFog(c,f17Pos(o)));
    if(held.length)return {sp:'Dispel Magic',ally:held[0].id}}
  /* 2. buff (only when it is not already concentrating) */
  if(!conc&&has('Bless')&&f17Slot(f,'Bless',true)>0){
    const near=allies.filter(o=>o!==f&&!f17Off(o)&&!o.fx.bless17&&mapDist(here,f17Pos(o))<=30);
    if(near.length>=2){const l=f17Slot(f,'Bless',true),n=3+(l-1),d=o=>Math.min(...hs.map(id=>mapDist(f17Pos(o),f3HeroPos(c,id))));
      const t=near.sort((a,b)=>d(a)-d(b)).slice(0,n).map(o=>o.id);if(t.length<n&&!f.fx.bless17)t.push(f.id);return {sp:'Bless',allies:t}}}
  if(!conc&&has('Barkskin')&&!f.fx.bark17&&f17Slot(f,'Barkskin',true)>0&&hs.some(id=>mapDist(here,f3HeroPos(c,id))<=5))return {sp:'Barkskin',ally:f.id};
  /* 3. damage or control: never at its own side; a charmed caster casts nothing harmful */
  if(f.fx.charmed)return null;
  const need=hs.length>=2?2:1;
  if(!conc&&has('Spirit Guardians')&&f17Slot(f,'Spirit Guardians',false)>0&&hs.some(id=>mapDist(here,f3HeroPos(c,id))<=15))return {sp:'Spirit Guardians'};
  if(!conc&&has('Entangle')&&f17Slot(f,'Entangle',false)>0){const b=f17BestEntangle(c,f);if(b&&b.n>=need)return {sp:'Entangle',pt:b.pt}}
  if(has('Thunderwave')&&f17Slot(f,'Thunderwave',false)>0){const b=f17BestWave(c,f);if(b&&(b.n>=need||b.adj))return {sp:'Thunderwave',dir:b.d}}
  /* the druid next to a hero fights with its staff (Shillelagh first) */
  if(has('Shillelagh')&&hs.some(id=>mapDist(here,f3HeroPos(c,id))<=5))return {sp:f.fx.shil17?'_staff':'Shillelagh'};
  if(has('Guiding Bolt')&&f17Slots(f)[1]>=2){const t=f17Target(c,f,120);if(t)return {sp:'Guiding Bolt',tgt:t,rg:120}}
  for(const n of ['Sacred Flame','Produce Flame'])if(has(n)){const rg=F17_SP[n].rg,t=f17Target(c,f,rg);if(t)return {sp:n,tgt:t,rg}}
  return null}
const F17_DISABLE=['held','hpat13','laugh','slowed13','feared13','curse13','faerie','bane','hexed'];
function f17BestEntangle(c,f){const cb=c.combat,M=cb.map,here=f17Pos(f);let best=null;const seen={};
  f17Standing(c).forEach(id=>{const P=f3HeroPos(c,id);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const pt={x:P.x+dx,y:P.y+dy};const k=pt.x+','+pt.y;if(seen[k]||pt.x<0||pt.y<0||pt.x>=M.w||pt.y>=M.h)continue;seen[k]=1;
    if(mapDist(here,{x:pt.x,y:pt.y,alt:0})>90||mapCoverAt(M,here,{x:pt.x,y:pt.y,alt:0}).lvl===3)continue;
    const A=f17Area(c,f,{s:'square',n:20,o:'point'},pt),h=A.heroes.filter(i=>f17Up(c,i)&&!f16St(c,i).cond.includes('restrained'));
    if(A.foes.length)continue;
    if(!best||h.length>best.n)best={pt,n:h.length}}});
  return best}
function f17BestWave(c,f){let best=null;const here=f17Pos(f);F3_DIRS.forEach(d=>{const A=f17Area(c,f,{s:'cube',n:15,o:'self'},null,d);if(A.foes.length)return;const h=A.heroes.filter(i=>f17Up(c,i));if(!h.length)return;
  const adj=h.some(i=>mapDist(here,f3HeroPos(c,i))<=5);if(!best||h.length>best.n)best={d,n:h.length,adj}});return best}

/* ---------- concentration ---------- */
function f17EndConc(c,f,why){const cb=c.combat,X=f.fx.conc17;if(!X||!cb)return '';const L=[];delete f.fx.conc17;
  const FR=fxRecs(f);if(FR.conc17)FR.conc17.why=why;
  cb.foes.forEach(o=>{if(o.fx.bless17&&o.fx.bless17.by===f.id){const R=fxRecs(o);if(R.bless17)R.bless17.why=why;delete o.fx.bless17}
    if(o.fx.ent17===f.id){delete o.fx.ent17;delete o.fx.entangled;cbDelCond(o,'restrained')}});
  if(f.fx.bark17){f.ac-=f.fx.bark17.add;if(FR.bark17)FR.bark17.why=why;delete f.fx.bark17}
  if(cb.map&&Array.isArray(cb.map.zones)){const gone=cb.map.zones.filter(z=>z.by===f.id&&z.conc);if(gone.length){cb.map.zones=cb.map.zones.filter(z=>!(z.by===f.id&&z.conc));L.push(gone.map(z=>F3_ZN[z.k]||z.k).join(', ')+' fades from the map')}}
  f16Heroes(c).forEach(id=>{const fx=f3HFx(c,id);if(fx&&fx.entBy17===f.id)f17FreeHero(c,id,why)});
  fxSync(c);if(pbCb(c))pbSyncAll(c);
  return ' '+f.name+'’s '+X.sp+' ends ('+why+')'+(L.length?'; '+L.join('; '):'')+'.'}
function f17FreeHero(c,id,why){const run=()=>{const fx=c.combat.fx;delete fx.entBy17;if(fx.entangledMe){delete fx.entangledMe;c.state.cond=c.state.cond.filter(x=>x!=='restrained');const R=fxRecs(c.state);if(R.entangledMe&&why)R.entangledMe.why=why}fxSync(c)};
  if(pbCb(c)&&id!==c.combat.mount&&id!=='_')pbWith(c,id,run);else run()}
/* concentration ends on its own when the caster falls or is incapacitated */
function f17Sweep(c){const cb=c.combat;if(!cb)return;cb.foes.forEach(f=>{if(f.fx&&f.fx.conc17&&f17Off(f)){const t=f17EndConc(c,f,cbActive(f)?'it is incapacitated':'it is out of the fight');if(t)cbLog(c,t.trim())}})}
/* Spirit Guardians follows its caster */
function f17Follow(c){const cb=c.combat;if(!cb||!cb.map||!Array.isArray(cb.map.zones))return;cb.map.zones.forEach(z=>{if(z.k!=='esg17')return;const f=cbFoe(c,z.by);if(!f||f.x==null)return;const key=f.x+','+f.y;if(z.fpos===key)return;z.fpos=key;z.cells=f14AuraCells(c,f17Pos(f),15)})}

/* ---------- casting ---------- */
function f17CastLine(c,f,X){const S=F17_SP[X.sp],l=X.lvC;let tg='';
  if(X.tgt)tg=' at '+f17Nm(c,X.tgt);else if(X.ally){const o=cbFoe(c,X.ally);tg=o===f?' on itself':' on '+(o?o.name:'an ally')}else if(X.allies)tg=' on '+X.allies.map(id=>id===f.id?'itself':cbFoe(c,id).name).join(', ');
  const sl=l>0?' ('+F17_ORD[l]+'-level slot, '+f17Slots(f)[l]+' left)':' (cantrip)';return f.name+' casts '+X.sp+tg+(S.bonus?' as a bonus action':'')+sl+(S.conc?'; it concentrates on it':'')+'.'}
/* checks just before casting (after moving): range, sight, slots */
function f17Valid(c,f,X){const S=F17_SP[X.sp],here=f17Pos(f);
  if(S.lv>0&&f17Slot(f,X.sp,S.kind==='heal'||S.kind==='buff')<=0)return 'no '+F17_ORD[S.lv]+'-level slot is left';
  if(X.tgt){if(!f17Up(c,X.tgt))return f17Nm(c,X.tgt)+' is down';if(!f17SeesHero(c,f,X.tgt))return 'it cannot see '+f17Nm(c,X.tgt);const d=mapDist(here,f3HeroPos(c,X.tgt));if(d>S.rg)return f17Nm(c,X.tgt)+' is '+d+' ft away (range '+S.rg+' ft)'}
  if(X.ally){const o=cbFoe(c,X.ally);if(!o||!cbActive(o))return 'its ally is gone';const d=mapDist(here,f17Pos(o));if(d>S.rg)return o.name+' is '+d+' ft away'}
  if(X.allies&&!X.allies.some(id=>{const o=cbFoe(c,id);return o&&cbActive(o)&&mapDist(here,f17Pos(o))<=30}))return 'its allies moved away';
  return ''}
function f17Cast(c,f,plan){const cb=c.combat,X=Object.assign({},plan.cast17),S=F17_SP[X.sp];
  if(X.sp==='_staff')return null;
  if(X.sp==='Shillelagh'){f.fx.shil17={left:10};FX.src=f.name+' (Shillelagh)';fxSync(c);FX.src='';cbLog(c,f.name+' casts Shillelagh as a bonus action (cantrip): its quarterstaff now hits with +4 for 1d8 + 2 (1 minute).');cbEv(c,f.name+' casts Shillelagh');return null}
  const e=f17Valid(c,f,X);if(e){cbLog(c,f.name+' cannot cast '+X.sp+' ('+e+'), so it fights with its '+f17Weapon(f).n+'.');return null}
  if(S.atk){const a=MON[f.key].atk.find(x=>x.sp17===X.sp);F17.atk=f.id;const chk=cbMapFoeAtkCheck(c,f,a);F17.atk=null;if(chk.err){cbLog(c,f.name+' cannot cast '+X.sp+' ('+chk.err+'), so it fights with its '+f17Weapon(f).n+'.');return null}}
  /* spend the slot, start concentrating, then the heroes may counter it */
  const l=S.lv>0?f17Slot(f,X.sp,S.kind==='heal'||S.kind==='buff'):0;X.lvC=l;if(l>0)f17Slots(f)[l]--;
  let pre='';if(S.conc&&f.fx.conc17)pre=f17EndConc(c,f,'it started concentrating on '+X.sp);
  cbLog(c,f17CastLine(c,f,X)+pre);cbEv(c,f.name+' casts '+X.sp);
  const cs=f17CsRun(c,f,X,plan,f17Cands(c,f,X));if(cs==='paused')return 'paused';
  if(cs==='countered'){cbFoeLine(c,plan.text);if(pbCb(c))pbSyncAll(c);return cbFoeEnd(c,f)}
  return f17Apply(c,f,X,plan)}
/* the spell takes effect */
function f17Apply(c,f,X,plan){const cb=c.combat,S=F17_SP[X.sp],Mo=f17M(f),dc=Mo.dc,l=X.lvC||S.lv,parts=[],hurt=[];
  const was=FX.src;FX.src=f.name+' ('+X.sp+')';
  try{
  if(S.atk){F17.atk=f.id;try{return cbFoeAttack(c,f,Object.assign({},plan,{attack:MON[f.key].atk.find(x=>x.sp17===X.sp).n,cast17:null,hit:'',miss:''}))}finally{F17.atk=null}}
  switch(X.sp){
   case 'Sacred Flame':{const id=X.tgt,nm=f17Nm(c,id);
     const t=f3Third(f3HeroArea(c,id,()=>{const s=cbPcSave(c,'dex',dc,'cover does not help');if(s.ok)return s.text.replace(/^Your /,'')+': no damage';const d=cbRoll(Mo.flame,false),n=d.total;hurt.push(id);return s.text.replace(/^Your /,'')+', '+d.text+' = '+n+' radiant'+cbPcDamage(c,n,'radiant',false)}),nm);
     cbLog(c,'Sacred Flame on '+nm+': '+t+'.');break}
   case 'Cure Wounds':{const o=cbFoe(c,X.ally),d=cbRoll(l+'d8',false),n=d.total+Mo.mod,was0=o.hp;o.hp=Math.min(o.max,o.hp+n);
     cbLog(c,'Cure Wounds on '+(o===f?'itself':o.name)+': '+d.text+' + '+Mo.mod+' = '+n+' → '+o.name+' regains '+(o.hp-was0)+' HP ('+o.hp+'/'+o.max+').');break}
   case 'Lesser Restoration':{const o=cbFoe(c,X.ally),x=['paralyzed','blinded','poisoned','deafened'].find(k=>o.cond.includes(k));
     if(x){cbDelCond(o,x);({paralyzed:['held'],blinded:['blind2','cspray'],deafened:['deaf2'],poisoned:[]}[x]||[]).forEach(k=>{const R=fxRecs(o);if(R[k])R[k].why='Lesser Restoration';delete o.fx[k]})}
     cbLog(c,'Lesser Restoration on '+o.name+': '+(x?f17Cap(x)+' ends.':'nothing to end.'));break}
   case 'Dispel Magic':{const o=cbFoe(c,X.ally);cbLog(c,'Dispel Magic'+f13Dispel(c,o,null,null));break}
   case 'Bless':{const ids=X.allies.filter(id=>{const o=cbFoe(c,id);return o&&cbActive(o)&&mapDist(f17Pos(f),f17Pos(o))<=30});ids.forEach(id=>{cbFoe(c,id).fx.bless17={by:f.id}});f.fx.conc17={sp:'Bless',lv:l};
     cbLog(c,'Bless: '+ids.map(id=>id===f.id?f.name:cbFoe(c,id).name).join(', ')+' add 1d4 to attack rolls and saving throws (rolled by the app) while '+f.name+' concentrates.');break}
   case 'Barkskin':{const add=Math.max(0,16-f.ac);f.fx.bark17={add};f.ac+=add;f.fx.conc17={sp:'Barkskin',lv:l};cbLog(c,'Barkskin: '+f.name+'’s skin turns hard as bark: AC '+f.ac+' while it concentrates.');break}
   case 'Spirit Guardians':{const z={id:'z'+Math.floor(Math.random()*1e6),k:'esg17',cells:[],by:f.id,conc:true,dc,d:'3d8',dt:'radiant'};f3Zones(c).push(z);f17Follow(c);f.fx.conc17={sp:'Spirit Guardians',lv:l};
     cbLog(c,'Spirit Guardians: spirits circle '+f.name+' in a 15-ft aura that moves with it ('+z.cells.length+' squares). A hero who enters it for the first time on a turn, or starts a turn there, makes a Wisdom save (DC '+dc+'): 3d8 radiant, half on a success; heroes move at half speed in it. Its allies are not affected.');break}
   case 'Entangle':{const A=f17Area(c,f,{s:'square',n:20,o:'point'},X.pt),M=cb.map;
     A.heroes.forEach(id=>{const nm=f17Nm(c,id);parts.push(f17Cap(nm)+': '+f3HeroArea(c,id,()=>{const s=cbPcSave(c,'str',dc,'Entangle'),st=c.state,fx=c.combat.fx;let x=s.text.replace(/^Your /,'');if(!s.ok){if(!st.cond.includes('restrained'))st.cond.push('restrained');fx.entangledMe=dc;fx.entBy17=f.id;x+=': restrained'}fxSync(c);return x}))});
     A.foes.forEach(o=>{const s=cbFoeSave(c,o,'str',dc,null);let x=s.text+' (its own side!)';if(!s.ok){cbAddCond(o,'restrained');o.fx.entangled=dc;o.fx.ent17=f.id;x+=': restrained'}parts.push(x)});
     f3Zones(c).push({id:'z'+Math.floor(Math.random()*1e6),k:'entangle',cells:A.cells.map(q=>q.y*M.w+q.x),by:f.id,conc:true,dc});f.fx.conc17={sp:'Entangle',lv:l};
     cbLog(c,'Entangle: vines fill a 20-ft square ('+A.cells.length+' squares, '+f6Range(M,A.cells.map(q=>q.y*M.w+q.x))+'): '+(parts.length?parts.join('; '):'nobody in it')+'. The area is difficult terrain; a restrained creature can use its action for a Strength check (DC '+dc+') to break free.');break}
   case 'Thunderwave':{const A=f17Area(c,f,{s:'cube',n:15,o:'self'},null,X.dir),d=cbRoll(l+1+'d8',false),M=cb.map,org=f17Pos(f);
     A.heroes.forEach(id=>{const nm=f17Nm(c,id);parts.push(f17Cap(nm)+': '+f3Third(f3HeroArea(c,id,()=>{const s=cbPcSave(c,'con',dc,'Thunderwave'),n=s.ok?Math.floor(d.total/2):d.total;let x=s.text.replace(/^Your /,'')+', '+n+' thunder'+cbPcDamage(c,n,'thunder',false);
       if(n>0)hurt.push(id);if(!s.ok&&c.state.hp>0){const P=mapTok(c,'pc'),m=f6Push(c,id,[P.x-org.x,P.y-org.y],10);if(m)x+=', pushed '+m+' ft'}return x}),nm))});
     A.foes.forEach(o=>{const s=cbFoeSave(c,o,'con',dc,null),n=s.ok?Math.floor(d.total/2):d.total;let x=s.text+', '+n+' thunder (its own side!)'+cbFoeDamage(c,o,n,'thunder',{});if(!s.ok&&cbActive(o)){const m=f6Push(c,o,[o.x-org.x,o.y-org.y],10);if(m)x+=', pushed '+m+' ft'}parts.push(x)});
     cbLog(c,'Thunderwave: a 15-ft cube of thunder ('+f6Range(M,A.cells.map(q=>q.y*M.w+q.x))+'): '+d.text+' = '+d.total+' thunder'+(l>1?' (cast at '+F17_ORD[l]+' level)':'')+'. '+(parts.length?parts.join('; '):'Nobody is in it')+'. A boom is heard 300 ft away.');break}
  }
  }finally{FX.src=was}
  fxSync(c);if(pbCb(c))pbSyncAll(c);cbFoeLine(c,plan.text);
  if(cb.map)cbMapFalls(c);
  const r=f17RebukeAsk(c,f,hurt);if(r)return r;
  return cbFoeEnd(c,f)}
/* Hellish Rebuke after an enemy spell hurts a hero */
function f17RebukeAsk(c,f,ids){const cb=c.combat;if(!cbActive(f))return '';
  for(const id of ids){if(!f17Up(c,id)||f2React(c,id))continue;const P=f3HeroPos(c,id);if(mapDist(P,f17Pos(f))>60||!f17SeesFoe(c,P,f))continue;
    if(!f3HeroArea(c,id,()=>cbKnows(c,'Hellish Rebuke')&&cbAnySlot(c)))continue;
    if(pbCb(c))pbMount(c,id);cb.prompt={kind:'rebuke',foe:f.id,hero:pbCb(c)?id:undefined};return 'paused'}
  return ''}

/* ---------- Counterspell (the heroes' reaction) ---------- */
/* heroes who can counter: Counterspell prepared, a 3rd-level slot, the reaction unused, within 60 ft and able to see the caster */
function f17Cands(c,f,X){if(!(X.lvC>0))return [];
  return f16Heroes(c).filter(id=>{const s=f16St(c,id);if(!f2Up(s)||f2React(c,id))return false;const P=f3HeroPos(c,id);if(mapDist(P,f17Pos(f))>60||!f17SeesFoe(c,P,f))return false;
    return f3HeroArea(c,id,()=>{const cb=c.combat;if(cb.fx.rage||cb.fx.surp16||c.state.cond.includes('blinded'))return false;if(f6At(c,mapTok(c,'pc'),'silence').length)return false;return cbKnows(c,'Counterspell')&&f3Levels(c,{l:3}).length>0})})}
/* Auto heroes counter every enemy spell of 1st level or higher */
function f17CsAuto(c,id,X){return (X.lvC||0)>=1}
function f17CsRun(c,f,X,plan,list){const cb=c.combat;
  for(let i=0;i<list.length;i++){const id=list[i];
    if(f2Ctl(c,id)==='manual'){cb.prompt={kind:'f2cs',foe:f.id,hero:id,tgt:pbCb(c)?cb.mount:'_',sp:X.sp,lv:X.lvC,X,plan:{text:plan.text||''},left:list.slice(i+1)};return 'paused'}
    if(f17CsAuto(c,id,X))return f17Counter(c,f,id,X)?'countered':'go'}
  return 'go'}
function f17Counter(c,f,id,X){const cb=c.combat,nm=f17Cap(f17Nm(c,id));let t='',ok=false;f2UseReact(c,id);
  f3HeroArea(c,id,()=>{F3.ansLv=3;const sl=cbReactSlot(c,'Counterspell');t=nm+' cast'+(nm==='You'?'':'s')+' Counterspell (reaction, '+sl.txt+') on '+f.name+'’s '+X.sp+' ('+F17_ORD[X.lvC]+' level)';
    if(X.lvC<=sl.lv){ok=true;t+=': the spell is '+F17_ORD[sl.lv]+' level or lower, so it fails.'}
    else{const ab=(c.character.spellcasting&&c.character.spellcasting.ability)||'int',r=dmDoRoll(c,{kind:'check',ab,dc:10+X.lvC});ok=r.success;t+=': it is above '+F17_ORD[sl.lv]+' level, so an ability check: '+dmRollText(r)+(ok?'. The spell fails.':'. The spell still goes off.')}
    fxSync(c)});
  cbLog(c,t);cbEv(c,nm+' counters '+f.name+'’s '+X.sp+(ok?'':' (but fails)'));if(pbCb(c))pbSyncAll(c);return ok}

/* ---------- hooks ---------- */
(function(){
  /* the start of an enemy's turn: the app picks the spell (the Dungeon Master's plan only keeps its flee, surrender or hold) */
  const ft=cbFoeTurn;cbFoeTurn=function(c,f){const cb=c.combat;F17.bl=null;f17Sweep(c);
    if(!cb||!cb.map||!f17M(f)||!cbActive(f))return ft.apply(this,arguments);
    if(f.fx.shil17&&!(f.fx.shil17.left>0))delete f.fx.shil17;
    const p0=cb.plans[f.id]||{},act=String(p0.action||'attack').toLowerCase();
    const busy=f.fx.surp16||f.fx.commanded||f17Off(f)||f.fx.entangled||(f.fx.webbed&&f.cond.includes('restrained'));
    let X=null;if(!busy&&act==='attack')X=f17Choose(c,f);
    if(X){const S=F17_SP[X.sp]||{};const plan=Object.assign({},p0,{action:'attack',cast17:X,hit:'',miss:''});
      if(X.sp==='Shillelagh'||X.sp==='_staff'){plan.attack='Quarterstaff (Shillelagh)';plan.move='advance';if(!f.fx.shil17)plan.attack='Quarterstaff'}
      else if(S.atk){plan.attack=MON[f.key].atk.find(a=>a.sp17===X.sp).n;plan.move='keep_distance'}
      else{plan.attack=f17Weapon(f).n;plan.move=X.tgt?'keep_distance':X.goal?'advance':'hold'}
      if(X.tgt&&pbCb(c)&&X.tgt!==cb.mount){pbMount(c,X.tgt);cb.ftarget=X.tgt}
      cb.plans[f.id]=plan;
      F17.mv=X.tgt&&!S.atk?{id:f.id,atk:{r:'ranged',rng:[X.rg,X.rg]}}:X.goal?{id:f.id,goal:X.goal}:null}
    else{const a=MON[f.key].atk.find(x=>x.n.toLowerCase()===String(p0.attack||'').toLowerCase());if(cb.plans[f.id]&&a&&a.sp17)cb.plans[f.id].attack=f17Weapon(f).n}
    try{return ft.apply(this,arguments)}finally{F17.mv=null}};
  /* movement toward the spell's range or the ally it must touch */
  const ps=cbMapPlanSteps;cbMapPlanSteps=function(c,f,intent,atk,budget){const V=F17.mv;
    if(V&&V.id===f.id&&!V.used&&intent!=='hold'){V.used=true;
      if(V.goal){const o=cbFoe(c,V.goal);const st=o?f17GoalSteps(c,f,f17Pos(o),5,budget):null;return st||[]}
      if(V.atk)return ps.call(this,c,f,'keep_distance',V.atk,budget)}
    return ps.apply(this,arguments)};
  /* the action: cast the chosen spell (or fall back to the weapon) */
  const fa=cbFoeAttack;F17.fa=fa;cbFoeAttack=function(c,f,plan){const cb=c.combat;
    if(!cb||!plan||!plan.cast17||!cbActive(f))return fa.apply(this,arguments);
    const X=plan.cast17;if(X.sp==='Shillelagh'&&f.fx.shil17)X.sp='_staff';
    const r=f17Cast.call(this,c,f,plan);if(r!=null)return r;
    const p2=Object.assign({},plan,{cast17:null});const wpn=f.fx.shil17&&MON[f.key].atk.find(a=>a.sp17==='Shillelagh');p2.attack=wpn?wpn.n:f17Weapon(f).n;
    if(wpn){F17.atk=f.id;try{return fa.call(this,c,f,p2)}finally{F17.atk=null}}return fa.call(this,c,f,p2)};
  /* spell attacks are only used when the app casts them; the staff uses Shillelagh only while it lasts */
  const ack=cbMapFoeAtkCheck;cbMapFoeAtkCheck=function(c,f,atk){if(atk&&atk.sp17){if(atk.sp17==='Shillelagh'?!f.fx.shil17:F17.atk!==f.id)return {err:atk.sp17==='Shillelagh'?'Shillelagh is not active':'it casts spells only when the app chooses them'}}return ack.apply(this,arguments)};
  /* Bless on an enemy: +1d4 to its attack rolls; Guiding Bolt's glow: advantage on the next attack against the hero */
  const ap=cbMapFoeAtkPick;cbMapFoeAtkPick=function(c,f,atk){let r=ap.apply(this,arguments);if(!r||r.err||!c.combat)return r;const fx=c.combat.fx;
    if(fx.gbMe17){r.adv.push('Guiding Bolt glow');delete fx.gbMe17;fxSync(c)}
    if(f.fx.bless17){const d=dmDie(4);r.atk=Object.assign({},r.atk,{b:r.atk.b+d});F17.bl={f:f.id,from:' '+sg(r.atk.b)+' = ',to:' '+sg(r.atk.b-d)+' + Bless '+d+' = '}}
    return r};
  const lg=cbLog;cbLog=function(c,t){const B=F17.bl;if(B&&typeof t==='string'&&t.indexOf(B.from)>=0)t=t.replace(B.from,B.to);return lg.call(this,c,t)};
  const fa2=cbFoeAttack;cbFoeAttack=function(c,f,plan){const was=F17.bl;try{const r=fa2.apply(this,arguments);const B=F17.bl,cb=c.combat;if(B&&cb&&cb.prompt){const P=cb.prompt;if(P.roll&&P.roll.txt)P.roll.txt=P.roll.txt.replace(B.from,B.to);if(typeof P.pre==='string')P.pre=P.pre.replace(B.from,B.to)}return r}finally{F17.bl=was&&was.f!==f.id?was:null}};
  /* Bless on an enemy: +1d4 to its saving throws */
  const fs=cbFoeSave;cbFoeSave=function(c,f,ab,dc,opt){const s=fs.apply(this,arguments);if(!f||!f.fx||!f.fx.bless17)return s;const m=String(s.text).match(/ = (-?\d+) vs DC (\d+) → (SUCCESS|FAILURE)$/);if(!m)return s;
    const d=dmDie(4),tot=+m[1]+d,ok=tot>=+m[2];return Object.assign({},s,{ok,text:s.text.slice(0,s.text.length-m[0].length)+' + Bless '+d+' = '+tot+' vs DC '+m[2]+' → '+(ok?'SUCCESS':'FAILURE')})};
  /* an enemy that takes damage while concentrating rolls a Constitution save */
  const fd=cbFoeDamage;cbFoeDamage=function(c,f,n,type,opt){const h0=f.hp;let t=fd.apply(this,arguments);const X=f.fx&&f.fx.conc17;if(!X||!c.combat)return t;
    if(!cbActive(f))return t+f17EndConc(c,f,'it fell');const lost=h0-f.hp;if(lost<=0)return t;
    const dc=Math.max(10,Math.floor(lost/2)),s=cbFoeSave(c,f,'con',dc,null);t+='. Concentration on '+X.sp+': '+s.text;if(!s.ok)t+='.'+f17EndConc(c,f,'concentration broken');return t};
  /* Guiding Bolt: on a hit the next attack against the hero has advantage */
  const fr=cbFoeResolve;cbFoeResolve=function(c,f,atk,roll,hit){if(hit&&atk&&atk.sp17==='Guiding Bolt'&&c.combat){c.combat.fx.gbMe17={by:f.id,r:c.combat.round};FX.src=f.name+' (Guiding Bolt)';try{fxSync(c)}finally{FX.src=''}}return fr.apply(this,arguments)};
  /* the end of an enemy's turn: the glow from its last Guiding Bolt fades; Shillelagh counts down */
  const fe=cbFoeEnd;cbFoeEnd=function(c,f){const cb=c.combat;if(cb){if(f.fx.shil17&&cb.cur===f.id&&f._shR!==cb.round){f._shR=cb.round;f.fx.shil17.left--}
      f16Heroes(c).forEach(id=>{const fx=f3HFx(c,id);if(fx&&fx.gbMe17&&fx.gbMe17.by===f.id&&cb.round>fx.gbMe17.r){const run=()=>{delete c.combat.fx.gbMe17;fxSync(c)};if(pbCb(c)&&id!==cb.mount&&id!=='_')pbWith(c,id,run);else run()}})}
    return fe.apply(this,arguments)};
  /* the enemy Spirit Guardians aura: it follows its caster; heroes in it move at half speed */
  const zs=f6Zs;f6Zs=function(c){const M=c.combat&&c.combat.map;if(M&&Array.isArray(M.zones)&&M.zones.some(z=>z.k==='esg17'))f17Follow(c);return zs.apply(this,arguments)};
  const sc=mapStepCost;mapStepCost=function(M,x,y,fly,who){let n=sc.apply(this,arguments);if(who==='pc'&&M.zones&&M.zones.some(z=>z.k==='esg17'&&z.cells.includes(y*M.w+x))&&n<Infinity)n*=2;return n};
  const htg=f6HeroTrig;f6HeroTrig=function(c,prev,q){if(htg.apply(this,arguments))return true;const was=f6At(c,prev,'esg17').map(z=>z.id);return f6At(c,q,'esg17').some(z=>!was.includes(z.id)&&f17SgReady(c,f3Me(c)))};
  const hen=f6HeroEnter;f6HeroEnter=function(c,prev){hen.apply(this,arguments);const P=mapTok(c,'pc'),was=f6At(c,prev,'esg17').map(z=>z.id),z=f6At(c,P,'esg17').find(z=>!was.includes(z.id));
    if(z&&f17Up(c,f3Me(c))&&f17SgReady(c,f3Me(c))){cbLog(c,f17HeroSG(c,z,'enter'));if(pbCb(c))pbSyncAll(c)}};
  const ts=fxPcTurnStart;fxPcTurnStart=function(c){const cb=c.combat;f17Sweep(c);
    if(cb&&cb.map&&f6Zs(c,'esg17').length){const z=f6At(c,mapTok(c,'pc'),'esg17')[0];if(z&&f17Up(c,f3Me(c))&&f17SgReady(c,f3Me(c)))cbLog(c,f17HeroSG(c,z,'start'))}
    return ts.apply(this,arguments)};
  /* Dispel Magic cast by a hero ends the enemies' spells too */
  const dm=f13Dispel;f13Dispel=function(c,f,id,A){const cb=c.combat,L=[];
    if(f){if(f.fx.bless17){const by=cbFoe(c,f.fx.bless17.by);L.push('Bless');const R=fxRecs(f);if(R.bless17)R.bless17.why='Dispel Magic';delete f.fx.bless17;if(by&&by.fx.conc17&&by.fx.conc17.sp==='Bless'&&!cb.foes.some(o=>o.fx.bless17&&o.fx.bless17.by===by.id)){by.fx.conc17.empty=true;f17EndConc(c,by,'nobody is blessed any more')}}
      if(f.fx.bark17){L.push('Barkskin');f17EndConc(c,f,'Dispel Magic')}
      if(f.fx.shil17){L.push('Shillelagh');delete f.fx.shil17}
      if(f.fx.conc17&&f.fx.conc17.sp==='Bless'&&!f.fx.bless17&&!cb.foes.some(o=>o.fx.bless17&&o.fx.bless17.by===f.id))f17EndConc(c,f,'nobody is blessed any more');
      let t=dm.apply(this,arguments);if(!L.length)return t;fxSync(c);
      return /no spell is on it\.$/.test(t)?' on '+f.name+': '+L.join(', ')+' end'+(L.length>1?'':'s')+'.':t.replace(' on '+f.name+': ',' on '+f.name+': '+L.join(', ')+', ')}
    if(id){const fx=f3HFx(c,id);if(fx&&fx.entBy17&&fx.entangledMe){L.push('Entangle');f17FreeHero(c,id,'Dispel Magic')}if(fx&&fx.gbMe17){L.push('Guiding Bolt glow');const run=()=>{delete c.combat.fx.gbMe17;fxSync(c)};if(pbCb(c)&&id!==cb.mount&&id!=='_')pbWith(c,id,run);else run()}
      let t=dm.apply(this,arguments);if(!L.length)return t;return /no spell is on (you|them)\.$/.test(t)?' on '+f13Nm(c,id)+': '+L.join(', ')+' end.':t.replace(/ end\.$/,', '+L.join(', ')+' end.')}
    if(A&&cb.map){const mine=f3Zones(c).filter(z=>z.cells.includes(A.key)&&cbFoe(c,z.by));if(mine.length){const ends=[];
        mine.forEach(z=>{L.push(F3_ZN[z.k]||z.k);cb.map.zones=cb.map.zones.filter(q=>q!==z);const o=cbFoe(c,z.by);if(z.conc&&o&&o.fx.conc17){const x=f17EndConc(c,o,'Dispel Magic ended it');if(x)ends.push(x.trim())}});
        const rest=f3Zones(c).some(z=>z.cells.includes(A.key));const t0=' on '+mapName(A.pt.x,A.pt.y)+': '+L.join('; ')+' ends.'+(ends.length?' '+ends.join(' '):'');if(!rest)return t0;return dm.apply(this,arguments).replace(/ ends\.$/,' ends.')+t0.replace(/^ on [^:]*:/,' Also')}}
    return dm.apply(this,arguments)};
  /* the reaction prompt */
  const pt=f2PromptText;f2PromptText=function(c,p){if(p.kind!=='f2cs')return pt.apply(this,arguments);const f=cbFoe(c,p.foe),hn=pbCb(c)?pbName(c,p.hero):'you',S=p.X||{};
    const lv3=f3HeroArea(c,p.hero,()=>{const st=c.state;return st.slots&&st.slots.pact?st.slots.max-st.slots.used:st.slots3?st.slots3.max-st.slots3.used:0});
    let what=esc(p.sp)+' ('+F17_ORD[p.lv]+' level)';if(S.tgt)what+=' at '+esc(f17Nm(c,S.tgt));else if(S.ally){const o=cbFoe(c,S.ally);what+=' on '+esc(o===f?'itself':o?o.name:'an ally')}else if(S.allies)what+=' on its allies';
    return {t:esc(f?f.name:'An enemy')+' is casting '+what+'. Counterspell'+(pbCb(c)?' for '+esc(hn):'')+': the spell fails (3rd-level slot, '+lv3+' left'+(p.lv>3?'; a spell above 3rd level needs an ability check, DC '+(10+p.lv):'')+').',yes:'Counter it',no:'Let it happen',more:''}};
  const an=cbAnswer;cbAnswer=function(c,yes){const cb=c&&c.combat,p=cb&&cb.prompt;if(!p||p.kind!=='f2cs')return an.apply(this,arguments);
    const v=F2.ansV||(yes?'yes':'no');F2.ansV=null;cb.prompt=null;const f=cbFoe(c,p.foe);
    if(f&&cbActive(f)){let res='go';
      if(v!=='no')res=f17Counter(c,f,p.hero,p.X)?'countered':'go';else cbLog(c,f17Cap(f17Nm(c,p.hero))+' let'+(pbCb(c)?'s ':' ')+f.name+'’s '+p.sp+' happen.');
      if(res==='go'&&p.left&&p.left.length){const L=p.left.filter(id=>f17Cands(c,f,p.X).includes(id));res=f17CsRun(c,f,p.X,p.plan,L)}
      if(res!=='paused'){if(pbCb(c)&&p.tgt&&p.tgt!=='_')pbMount(c,p.tgt);
        if(res==='countered'){cbFoeLine(c,p.plan.text);cbFoeEnd(c,f)}else f17Apply(c,f,p.X,p.plan)}}
    if(c.combat&&c.combat.map)cbMapFalls(c);if(c.combat&&!c.combat.prompt)cbRun(c)};
  const ar=pbAutoReact;pbAutoReact=function(c){const cb=c.combat,p=cb.prompt;if(!p||p.kind!=='f2cs')return ar.apply(this,arguments);const v=f17CsAuto(c,p.hero,p.X)?'yes':'no';F2.ansV=v;cbAnswer(c,v!=='no')};
  /* the enemy's Entangle shows who holds the vines */
  const fy=fxSync;fxSync=function(c){const r=fy.apply(this,arguments);try{const cb=c&&c.combat;if(cb&&cb.fx.entBy17){if(!cb.fx.entangledMe)delete cb.fx.entBy17;const R=fxRecs(c.state);if(R.entangledMe&&cb.fx.entBy17){const o=cbFoe(c,cb.fx.entBy17);R.entangledMe.t='removed';R.entangledMe.src=(o?o.name:'An enemy')+' (Entangle)'}}}catch(e){}return r};
  /* the fight ends: the enemies' spells end */
  const fin=cbFinish;cbFinish=function(c){const cb=c.combat;if(cb){f16Heroes(c).forEach(id=>{const fx=f3HFx(c,id);if(fx&&fx.entBy17)f17FreeHero(c,id,'the fight is over');if(fx&&fx.gbMe17){const run=()=>{delete c.combat.fx.gbMe17};if(pbCb(c)&&id!==cb.mount&&id!=='_')pbWith(c,id,run);else run()}})}return fin.apply(this,arguments)};
  /* the map: the enemy aura */
  const bm=pxCbMapHTML;pxCbMapHTML=function(c){if(c.combat&&c.combat.map)f17Follow(c);let h=bm.apply(this,arguments);const cb=c.combat,M=cb&&cb.map;if(!M)return h;const zs=f6Zs(c,'esg17');if(!zs.length)return h;
    const ov={},lab={};zs.forEach(z=>{const o=cbFoe(c,z.by);z.cells.forEach(k=>{ov[k]=(ov[k]||'')+'<i class="f6zv f6zv-esg17" aria-hidden="true"></i>';lab[k]=(lab[k]||'')+', Spirit Guardians of '+(o?o.name:'an enemy')})});
    return h.replace(/(<button type="button" class="mc [^"]*" data-act="mapcell" data-x="(\d+)" data-y="(\d+)" aria-label=")([^"]*)(">)/g,(m,a,x,y,l,e)=>{const k=+y*M.w+(+x);return ov[k]?a+l+esc(lab[k])+e+ov[k]:m})};
  const mk=pxMapKeyPop;pxMapKeyPop=function(){mk.apply(this,arguments);const c=DM.cur;if(!c||!c.combat||!c.combat.map||!f6Zs(c,'esg17').length)return;const b=[...document.querySelectorAll('#ddpop .pxkeys')].pop();
    if(b)b.insertAdjacentHTML('afterend','<ul class="pxkeys"><li><span class="pxkey f6key" aria-hidden="true"><i class="f6zv f6zv-esg17"></i></span><span>'+esc('Enemy Spirit Guardians: heroes slowed; Wisdom save or damage')+'</span></li></ul>')};
  /* the Dungeon Master is told */
  const su=f3Summary;f3Summary=function(c){let t=su.apply(this,arguments);const cb=c.combat;if(!cb)return t;const L=[];
    cb.foes.filter(o=>cbActive(o)&&f17M(o)).forEach(o=>L.push(o.name+' slots '+f17SlotText(o)+(o.fx.conc17?', concentrating on '+o.fx.conc17.sp:'')));
    cb.foes.filter(o=>cbActive(o)&&(o.fx.bless17||o.fx.bark17||o.fx.shil17)).forEach(o=>L.push(o.name+' has '+[o.fx.bless17?'Bless':'',o.fx.bark17?'Barkskin (AC '+o.ac+')':'',o.fx.shil17?'Shillelagh':''].filter(Boolean).join(', ')));
    f16Heroes(c).forEach(id=>{const fx=f3HFx(c,id)||{},nm=pbOn(c)?pbName(c,id):'The hero';if(fx.entBy17&&fx.entangledMe)L.push(nm+' is restrained by an enemy’s Entangle');if(fx.gbMe17)L.push(nm+' glows from Guiding Bolt (the next attack against them has advantage)')});
    if(f6Zs(c,'esg17').length)L.push('an enemy Spirit Guardians aura is up');
    if(!L.length)return t;const x='ENEMY SPELLS (chosen, rolled and tracked by the app; describe them, never change them): '+L.join('; ');return t?t+'\n'+x:x};
  const pr=dmPrompt;dmPrompt=function(c,input){let t=pr.apply(this,arguments);try{t=t.replace('never add monsters, never change their numbers or stats.','never add monsters, never change their numbers or stats. Enemy spellcasters (acolytes, priests, druids) choose their spells by the app’s rules: never pick an enemy’s spell, its targets or its dice; describe what the app reports.')}catch(e){}return t};
})();
/* the hero side of the enemy aura */
function f17SgReady(c,id){const cb=c.combat,k=cb.round+':'+cb.turn;cb.sg17=cb.sg17||{};return cb.sg17[id]!==k}
function f17HeroSG(c,z,how){const cb=c.combat,id=f3Me(c);cb.sg17=cb.sg17||{};cb.sg17[id]=cb.round+':'+cb.turn;const o=cbFoe(c,z.by),nm=f17Nm(c,id);
  const s=cbPcSave(c,'wis',z.dc,'Spirit Guardians'),d=cbRoll(z.d||'3d8',false),n=s.ok?Math.floor(d.total/2):d.total;const was=FX.src;FX.src=(o?o.name:'An enemy')+' (Spirit Guardians)';
  try{return f3Third('Spirit Guardians of '+(o?o.name:'an enemy')+': '+(nm==='you'?'you '+(how==='start'?'start your turn':'enter the spirits'):nm+' '+(how==='start'?'starts their turn':'enters the spirits'))+' there: '+s.text.replace(/^Your /,'')+', '+d.text+(s.ok?' halved':'')+' = '+n+' '+(z.dt||'radiant')+cbPcDamage(c,n,z.dt||'radiant',false)+'.',nm)}finally{FX.src=was}}

/* ---------- Counterspell becomes automatic ---------- */
delete F13_NOTYET['Counterspell'];
F3_SP['Counterspell']={st:'auto',cat:'combat',rg:60,tgt:'none',sum:'Reaction when an enemy within 60 ft that you can see casts a spell: it fails. Against a spell above your slot’s level, an ability check with your spellcasting ability (DC 10 + its level). The app asks you when an enemy casts a spell of 1st level or higher.'};
SPX['Counterspell']={l:3,t:'reaction',k:'react'};
/* ---------- effects: chips, popups, begins / ends lines ---------- */
Object.assign(EFX,{
 conc17:{n:'Concentration',k:'help',ico:'fx_conc',sum:'It holds a spell with its focus.',chg:f=>{const X=f&&f.fx&&f.fx.conc17;return [X?'Concentrating on '+X.sp:'Concentrating on a spell','Damage makes it roll a Constitution save (DC 10 or half the damage); on a failure the spell ends']},d:{t:'removed'},end:'It fails a concentration save, falls, is incapacitated, starts another concentration spell, or Dispel Magic ends the spell.',rule:'Concentration (SRD 5.1).'},
 bless17:{n:'Bless',k:'help',ico:'fx_sun',sum:'A blessing steadies it.',chg:()=>['+1d4 to its attack rolls and saving throws (rolled by the app)'],d:{t:'removed'},end:'Its caster’s concentration ends, or Dispel Magic.',rule:'Bless, 1st level, concentration, up to 1 minute (SRD 5.1).'},
 bark17:{n:'Barkskin',k:'help',ico:'fx_stone',sum:'Its skin is hard as bark.',chg:f=>['AC at least 16'+(f&&f.ac?' (now '+f.ac+')':'')],d:{t:'removed'},end:'Its concentration ends, or Dispel Magic.',rule:'Barkskin, 2nd level, concentration, up to 1 hour (SRD 5.1).'},
 shil17:{n:'Shillelagh',k:'help',ico:'fx_rune',sum:'Its staff glows with nature’s power.',chg:()=>['Quarterstaff: +4 to hit, 1d8 + 2 bludgeoning'],d:{t:'removed'},end:'1 minute (10 of its turns), or Dispel Magic.',rule:'Shillelagh, cantrip (SRD 5.1).'},
 gbMe17:{n:'Guiding Bolt glow',k:'harm',ico:'fx_spark',sum:'Mystical light glitters on you.',chg:()=>['The next attack roll against you has advantage'],d:{t:'removed'},end:'The next attack against you, or the end of the caster’s next turn.',rule:'Guiding Bolt, 1st level (SRD 5.1).'}});
FX_FOE_FX.push('conc17','bless17','bark17','shil17');FX_PC_FX.push('gbMe17');
HELP.f17ec={t:'Enemy spellcasters',h:'<p>The app chooses each enemy spell, its level and its targets, and rolls every die. The Dungeon Master only describes it. Each caster has its own spell slots (shown in its Status tab and saved with the fight).</p>'+
 '<p><b>What a caster does on its turn</b>, in this order:</p><ol>'+
 '<li><b>Heal.</b> Cure Wounds on the most hurt ally (itself included) at half HP or less that it can reach and touch this turn. A priest also ends paralysis, blindness or poison on an ally (Lesser Restoration) and ends a hero’s spell on an ally (Dispel Magic: Hold Person, Hypnotic Pattern, Slow, Fear and the like).</li>'+
 '<li><b>Buff</b>, only when it is not already concentrating. Bless when at least two allies are within 30 ft (up to three creatures, the ones nearest the heroes). A druid casts Barkskin on itself when a hero stands next to it.</li>'+
 '<li><b>Damage or control.</b> Spirit Guardians when a hero is within 15 ft; Entangle when the square catches two heroes (one in a solo fight); Thunderwave when the cube catches two heroes or one next to it; Guiding Bolt while it has two or more 1st-level slots (it keeps one for healing); otherwise Sacred Flame or Produce Flame. A druid next to a hero casts Shillelagh (a bonus action) and fights with its staff.</li></ol>'+
 '<p><b>Slots.</b> A spell uses the lowest free slot of its level. Heals and buffs may use a higher slot when their own level is empty (and get stronger); damage spells never use a higher slot.</p>'+
 '<p><b>Its own side.</b> A caster never casts a spell whose area would catch one of its allies, and a charmed caster casts nothing harmful. If allies are caught anyway, the spell works on them too.</p>'+
 '<p><b>Concentration.</b> One concentration spell at a time. When the caster takes damage the app rolls its Constitution save (DC 10 or half the damage). The spell ends when that save fails, when the caster falls or is incapacitated, or when it starts another concentration spell. Its effects (Bless, Barkskin, Entangle, the aura) end with it.</p>'+
 '<p><b>Saves.</b> Heroes use their real saves (Bless, cover for Dexterity saves where the spell allows it, resistances and conditions). Sacred Flame ignores cover.</p>'+
 '<p><b>Your reactions.</b> Shield works against Guiding Bolt and Produce Flame (they are attack rolls). Hellish Rebuke can answer any enemy spell that hurts you. <b>Counterspell</b>: when an enemy you can see within 60 ft casts a spell of 1st level or higher and you have Counterspell prepared, your reaction and a 3rd-level slot, the app asks you. The spell fails; a spell above 3rd level would need an ability check (DC 10 + its level). Cantrips are not offered, to avoid a question every enemy turn. Auto heroes always counter spells of 1st level or higher.</p>'+
 '<p><b>Dispel Magic</b> from a hero ends an enemy’s Bless, Barkskin or Shillelagh, an enemy Entangle or Spirit Guardians area, and the enemy spells on a hero. <b>Remove Curse</b> has nothing new to end: no enemy caster here casts curses.</p>'};
HELP.h_combat.h+='<p><b>Enemy spellcasters:</b> '+helpBtn('f17ec','Enemy spellcasters')+' how acolytes, priests and druids choose their spells, and how Counterspell works.</p>';
(function(){const eh=f15EncHTML;f15EncHTML=function(e){const h=eh.apply(this,arguments);return e.keys.some(k=>MON[k].sp17)?h.replace('</div>','<p class="small">Spellcasters: '+helpBtn('f17ec','Enemy spellcasters')+'</p></div>'):h}})();
