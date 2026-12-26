/* ===== LEVELING part 2b: spell engine (slots and upcasting, areas on the grid, friendly fire, ally buffs, zones, riders) ===== */
const F3={opt:null,lv:0,shock:false};
const F3_ORD=['cantrip','1st','2nd','3rd'];
const F3_DIRS=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
const F3_METAL=['guard'];
function f3Info(raw,lv){const i=dmSpellInfo(raw);return lv!=null?f3Up(i,lv):i}
function f3S(name){return F3_SP[f3Base(name)]||{}}
/* ---------- spell slots: 1st-level, 2nd-level, pact ---------- */
function f3Levels(c,info){
  const st=c.state;if(!(info.l>0))return [0];const o=[];
  if(st.slots&&st.slots.pact){if(st.slots.used<st.slots.max&&(st.slots.lvl||1)>=info.l)o.push(st.slots.lvl||1);return o}
  if(info.l<=1&&st.slots&&st.slots.used<st.slots.max)o.push(1);if(info.l<=2&&st.slots2&&st.slots2.used<st.slots2.max)o.push(2);if(st.slots3&&st.slots3.used<st.slots3.max)o.push(3);return o;
}
function f3Lv(c,info){if(!(info.l>0))return 0;const L=f3Levels(c,info);return L.length?L[0]:Math.max(info.l,(c.state.slots&&c.state.slots.pact)?(c.state.slots.lvl||1):1)}
function f3SlotsLeft(c){const st=c.state;return (st.slots?st.slots.max-st.slots.used:0)+(st.slots2?st.slots2.max-st.slots2.used:0)+(st.slots3?st.slots3.max-st.slots3.used:0)}
cbSlotOk=function(c,info){const L=f3Levels(c,info);return F3.lv?L.includes(F3.lv):L.length>0};
cbAnySlot=function(c){return f3Levels(c,{l:1}).length>0};
cbSpendSlot=function(c,info){
  const st=c.state;if(!(info.l>0))return ' (cantrip)';
  const lv=F3.lv||f3Lv(c,info);
  if(st.slots&&st.slots.pact){st.slots.used++;const left=st.slots.max-st.slots.used;return (st.slots.lvl||1)>1?' ('+F3_ORD[st.slots.lvl]+'-level pact slot, '+left+' left)':' (1st-level slot, '+left+' left)'}
  if(lv===3&&st.slots3){st.slots3.used++;return ' (3rd-level slot, '+(st.slots3.max-st.slots3.used)+' left)'}
  if(lv===2&&st.slots2){st.slots2.used++;return ' (2nd-level slot, '+(st.slots2.max-st.slots2.used)+' left)'}
  st.slots.used++;return ' (1st-level slot, '+(st.slots.max-st.slots.used)+' left)';
};
cbReactSlot=function(c,name){
  const st=c.state;let lv=F3.ansLv||0;F3.ansLv=0;
  if(st.slots&&st.slots.pact){st.slots.used++;lv=st.slots.lvl||1;return {lv,txt:F3_ORD[lv]+'-level slot, '+(st.slots.max-st.slots.used)+' left'}}
  const L=f3Levels(c,{l:1});if(!L.includes(lv))lv=L[0]||1;
  if(lv===3){st.slots3.used++;return {lv:3,txt:'3rd-level slot, '+(st.slots3.max-st.slots3.used)+' left'}}
  if(lv===2){st.slots2.used++;return {lv:2,txt:'2nd-level slot, '+(st.slots2.max-st.slots2.used)+' left'}}
  st.slots.used++;return {lv:1,txt:'1st-level slot, '+(st.slots.max-st.slots.used)+' left'};
};
(function(){
  const si=dmSpellInfo;dmSpellInfo=function(raw){const i=si.apply(this,arguments);if(F3.lv&&F3.raw&&f3Base(raw)===f3Base(F3.raw))f3Up(i,F3.lv);return i};
})();

/* ---------- the grid: which squares an area covers ---------- */
function f3Cells(c,area,from,pt,dir){
  const M=c.combat.map,out=[],n=Math.round(area.n/5),inb=(x,y)=>x>=0&&y>=0&&x<M.w&&y<M.h;
  if(area.s==='cone'||area.s==='line'){
    const [dx,dy]=dir||[1,0],len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,ox=5*from.x+2.5+2.5*dx,oy=5*from.y+2.5+2.5*dy;
    for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){const vx=5*x+2.5-ox,vy=5*y+2.5-oy,al=vx*ux+vy*uy,pe=Math.abs(-vx*uy+vy*ux);
      if(al<=0||al>area.n+0.01)continue;if(area.s==='cone'?pe<=al/2+1.26:pe<=2.5)out.push({x,y})}
  }else if(area.s==='cube'&&area.o==='self'){
    const [dx,dy]=dir||[1,0];
    for(let a=1;a<=n;a++)for(let b=0;b<n;b++){let x,y;const l=b-Math.floor((n-1)/2);
      if(dx&&dy){x=from.x+dx*a;y=from.y+dy*(b+1)}else if(dx){x=from.x+dx*a;y=from.y+l}else{x=from.x+l;y=from.y+dy*a}
      if(inb(x,y))out.push({x,y})}
  }else if(area.s==='cube'||area.s==='square'){
    const x0=pt.x-Math.floor((n-1)/2),y0=pt.y-Math.floor((n-1)/2);
    for(let y=y0;y<y0+n;y++)for(let x=x0;x<x0+n;x++)if(inb(x,y))out.push({x,y});
  }else if(area.s==='sphere'){
    const r=area.r||area.n,ox=5*pt.x,oy=5*pt.y;
    for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++)if(Math.hypot(5*x+2.5-ox,5*y+2.5-oy)<=r+0.01)out.push({x,y});
  }
  return out.filter(q=>mapAt(M,q.x,q.y)!=='#');
}
function f3Me(c){return pbCb(c)?c.combat.mount:'_'}
function f3HeroIds(c){return pbCb(c)?pbFighters(c).filter(id=>!pbDead(pbSt(c,id))):['_']}
function f3HeroPos(c,id){return pbCb(c)?mapTok(c,id):mapTok(c,'pc')}
function f3HeroName(c,id){return pbCb(c)?pbName(c,id):(id==='_'?'you':pbName(c,id))}
function f3HFx(c,id){const cb=c.combat;if(!pbCb(c)||id===cb.mount||id==='_')return cb.fx;return cb.hs[id].fx}
/* who an area hits: enemies and heroes in it (friendly fire), with total cover from the origin blocking it */
function f3AreaHits(c,info,a){
  const cb=c.combat,M=cb.map,S=f3S(info.name),area=Object.assign({},S.area,info.radius?{r:info.radius}:{}),from=mapTok(c,'pc');
  if(!a)return {cells:[],foes:[],heroes:[],err:'Choose where the area goes.'};
  const cells=f3Cells(c,area,from,a.pt||from,a.dir),key=new Set(cells.map(q=>q.y*M.w+q.x)),org=area.o==='self'?from:(a.pt||from);
  const inA=(p,alt)=>key.has(p.y*M.w+p.x)&&(alt||0)<=area.n&&mapCoverAt(M,{x:org.x,y:org.y,alt:0},{x:p.x,y:p.y,alt:alt||0}).lvl<3;
  const foes=cb.foes.filter(f=>cbActive(f)&&f.x!=null&&f18Sqs(f).some(q=>inA(q,f.alt)));
  const me=f3Me(c),heroes=f3HeroIds(c).filter(id=>{if(area.o==='self'&&id===me)return false;return inA(f3HeroPos(c,id),0)});
  let err='';if(area.o==='point'){const d=mapDist(from,{x:a.pt.x,y:a.pt.y,alt:0});const rg=S.rg||60;if(d>rg)err='That point is '+d+' ft away: '+info.name+' reaches '+rg+' ft.'}
  return {cells,foes,heroes,org,err,area};
}
function f3HCov(c,org,id){const p=f3HeroPos(c,id);return mapCoverAt(c.combat.map,{x:org.x,y:org.y,alt:0},{x:p.x,y:p.y,alt:p.alt||0})}
/* total cover between the caster and an ally blocks a spell that targets that ally */
function f3AllyBlocked(c,id){const cb=c.combat;if(!cb||!cb.map||id===f3Me(c)||id==='_')return false;const p=f3HeroPos(c,id);return mapCoverAt(cb.map,mapTok(c,'pc'),{x:p.x,y:p.y,alt:p.alt||0}).lvl===3}
function f3CovFrom(c,org,f){return mapCoverAt(c.combat.map,{x:org.x,y:org.y,alt:0},{x:f.x,y:f.y,alt:f.alt||0})}

/* ---------- zones on the map (Fog Cloud, Entangle, Grease) ---------- */
function f3Zones(c){const M=c.combat&&c.combat.map;if(!M)return [];if(!Array.isArray(M.zones))M.zones=[];return M.zones}
function f3ZoneAt(M,x,y,k){return (M&&Array.isArray(M.zones)?M.zones:[]).find(z=>(!k||z.k===k)&&z.cells.includes(y*M.w+x))||null}
function f3InFog(c,p){return !!f3ZoneAt(c.combat.map,p.x,p.y,'fog')}
(function(){const ma=mapAt;mapAt=function(M,x,y){const ch=ma.apply(this,arguments);if(ch==='.'&&M.zones&&M.zones.length&&M.zones.some(z=>(z.k==='entangle'||z.k==='grease')&&z.cells.includes(y*M.w+x)))return '~';return ch}})();
const F3_ZN={fog:'Fog Cloud',entangle:'Entangle',grease:'Grease'};

/* ---------- concentration links: buffs on allies and effects on heroes that end with the caster's concentration ---------- */
function f3Links(c){const cb=c.combat;if(!Array.isArray(cb.links))cb.links=[];return cb.links}
function f3Link(c,to,k,conc){f3Links(c).push({by:f3Me(c),to,k,conc:!!conc})}
function f3Unlink(c,L,why){
  const cb=c.combat;if(!cb)return;
  const run=()=>{const fx=f3HFx(c,L.to),st=c.state;
    if(L.k==='heroism'&&typeof fx.heroism==='number'&&st.temp>0&&st.temp<=fx.heroism){st.temp=0}
    if(L.k==='entangledMe')st.cond=st.cond.filter(x=>x!=='restrained');
    if(L.k==='blindMe')st.cond=st.cond.filter(x=>x!=='blinded');
    if(L.k==='asleepMe')st.cond=st.cond.filter(x=>x!=='unconscious');
    const R=fxRecs(st);if(R[L.k]&&why)R[L.k].why=why;delete fx[L.k];fxSync(c)};
  if(pbCb(c)&&L.to!==cb.mount)pbWith(c,L.to,run);else run();
}
(function(){
  const ec=cbEndConc;
  cbEndConc=function(c,why){
    const cb=c.combat;if(!cb||!cb.conc)return ec.apply(this,arguments);
    const me=f3Me(c),sp=cb.conc.spell,r=ec.apply(this,arguments);
    if(!c.combat)return r;
    const keep=[];f3Links(c).forEach(L=>{if(L.by===me&&L.conc)f3Unlink(c,L,why);else keep.push(L)});cb.links=keep;
    const M=cb.map;if(M&&M.zones){const gone=M.zones.filter(z=>z.by===me&&z.conc);M.zones=M.zones.filter(z=>!(z.by===me&&z.conc));if(gone.length)fxLog(c,gone.map(z=>F3_ZN[z.k]).join(', ')+' fades from the map.')}
    cb.foes.forEach(f=>{['hmark','witch'].forEach(k=>{if(f.fx[k]&&f.fx[k]===me){delete f.fx[k]}})});
    const own={'Divine Favor':'dfavor','Guidance':'guid','Resistance':'resist'}[sp];if(own&&!f3Links(c).some(L=>L.to===me&&L.k===own))delete cb.fx[own];
    return r;
  };
})();

/* ---------- casting: new behaviors go to the 2b resolver, the rest to the existing one (with upcasting) ---------- */
function f3New(info){return !!(info.f3area||/^f3/.test(info.k||'')||info.f3ally)}
(function(){
  const core=cbCastCore;
  cbCastCore=function(c,raw,tids){
    const info=dmSpellInfo(raw);
    if(f3New(info))return f3Resolve(c,raw,tids||[]);
    if(info.name==='Shocking Grasp')F3.shock=true;
    F2.hit=null;let r;try{r=core.apply(this,arguments)}finally{F3.shock=false}
    if(!r&&c.combat){const H=F2.hit,f=H&&cbFoe(c,H.fid),me=f3Me(c);
      if(H&&H.hit&&f&&cbActive(f)){
        if(info.name==='Chill Touch'){f.fx.chilled=me;cbLog(c,f.name+' cannot regain hit points until your next turn'+(MON[f.key].type==='undead'?', and it attacks you with disadvantage.':'.'))}
        if(info.name==='Ray of Frost'){f.fx.slowed=me;cbLog(c,f.name+'’s speed drops by 10 ft until the start of your next turn.')}
        if(info.name==='Shocking Grasp'){f.fx.shocked=true;cbLog(c,f.name+' cannot take reactions until its next turn.')}
        if(info.name==='Witch Bolt'){f.fx.witch=me;c.combat.pc.witchCast=true;cbLog(c,'A crackling arc links you to '+f.name+': while you concentrate, your action can deal 1d12 lightning to it again.')}
      }else if(info.name==='Witch Bolt'&&c.combat.conc&&c.combat.conc.spell==='Witch Bolt'){cbLog(c,cbEndConc(c,'the bolt missed').trim())}
    }
    return r;
  };
  /* casting context: slot level, options from the card or the auto planner */
  const cast=cbCast;
  cbCast=function(c,raw,tids){
    const o=F3.opt||{};F3.opt=null;const i0=dmSpellInfo(raw);
    const was=[F3.lv,F3.raw,F3.o];F3.lv=o.lv!=null&&o.lv>0?o.lv:f3Lv(c,i0);F3.raw=raw;F3.o=o;
    if(i0.l>0&&f3Levels(c,i0).length&&!f3Levels(c,i0).includes(F3.lv))F3.lv=f3Levels(c,i0)[0];
    try{return cast.apply(this,arguments)}finally{F3.lv=was[0];F3.raw=was[1];F3.o=was[2]}
  };
  const chk=cbCastCheck;
  cbCastCheck=function(c,raw){
    const S=f3S(dmSpellInfo(raw).name);
    if(S.ct&&c.combat)return {err:S.ct.indexOf('reaction')===0?'Used as a reaction when someone falls: tell the Dungeon Master.':'Takes '+S.ct+' to cast: use it outside a fight.'};
    return chk.apply(this,arguments);
  };
  /* Shocking Grasp: advantage against metal armor; fog: nobody can see in it */
  const am=cbPcAtkMods;cbPcAtkMods=function(c,f,ranged,sit,ex){const m=am.apply(this,arguments);if(F3.shock&&F3_METAL.includes(f.key))m.adv.push('metal armor');
    const cb=c.combat;if(cb&&cb.map&&(f3InFog(c,f)||f3InFog(c,mapTok(c,'pc')))){m.adv.push('it cannot see you (fog)');m.dis.push('you cannot see it (fog)')}return m};
  const se=cbSpellEx;cbSpellEx=function(c,f,info){const e=se.apply(this,arguments);if(e&&!e.err&&c.combat&&c.combat.map&&!f3S(info.name).area&&(f3InFog(c,f)||f3InFog(c,mapTok(c,'pc'))))return {err:'Nobody can see through the fog: '+info.name+' needs to see '+f.name+'.'};return e};
})();
/* one hero's saving throw and damage inside an area (friendly fire), mounted on that hero */
function f3HeroArea(c,id,fn){return pbCb(c)&&id!==c.combat.mount?pbWith(c,id,fn):fn()}
function f3Third(t,nm){if(nm==='you')return t;return String(t).replace(/\(you: /g,'('+nm+': ').replace(/You drop to 0 HP and fall unconscious!/g,nm+' drops to 0 HP and falls unconscious!').replace(/you die/g,nm+' dies').replace(/\(halved by Rage/g,'(halved by Rage')}
function f3Resolve(c,raw,tids){
  const chk=cbCastCheck(c,raw);if(chk.err)return chk.err;
  const info=chk.info,cb=c.combat,pc=cb.pc,st=c.state,S=f3S(info.name),S2=cbSpellStats(c,info),o=F3.o||{},me=f3Me(c),dc=S2.dc;
  /* targets first, so nothing is spent on an invalid cast */
  let A=null,aids=[];
  if(S.tgt==='area'){let ar=o.area;if(!ar&&cb.map&&typeof f3BestArea==='function'){const b=f3BestArea(c,raw,F3.lv);ar=b&&b.a}A=f3AreaHits(c,info,ar);if(!ar)return 'Choose where the area goes on the map.';if(A.err)return A.err}
  if(S.tgt==='ally'){aids=(o.aids&&o.aids.length?o.aids:[me]).slice(0,info.n||S.n||1);
    for(const id of aids){const s=id==='_'?st:pbSt(c,id),nm=f3HeroName(c,id);if(!s||pbDead(s))return nm+' cannot be targeted.';
      const d=id===me?0:mapDist(mapTok(c,'pc'),f3HeroPos(c,id)),rg=S.rg||5;if(d>rg)return nm+' is '+d+' ft away: '+info.name+' reaches '+(rg<=5?'only by touch (5 ft)':rg+' ft')+'.';
      if(f3AllyBlocked(c,id))return nm.charAt(0).toUpperCase()+nm.slice(1)+' has total cover, so '+info.name+' cannot target them.';
      if(info.name==='Spare the Dying'&&!(s.hp===0&&!s.death.stable))return nm+' is not dying.';
      if(info.name==='Mage Armor'&&f3HeroArea(c,id,()=>cbWornArmor(c)))return nm+' is wearing armor: Mage Armor needs no armor.';}}
  /* spend */
  if(info.t==='bonus'){pc.bonus=true;pc.bonusSpell=true}else{pc.act=true;if(info.l>0)pc.leveledAction=true}
  let t='You cast '+info.name+cbSpendSlot(c,info),concEnd='';
  if(info.conc||S.conc){if(cb.conc)concEnd=cbEndConc(c,'you started concentrating on '+info.name);cb.conc={spell:info.name}}
  const ev=[];
  const names=ids=>ids.map(id=>id===me?'you':f3HeroName(c,id)).join(', ');
  switch(info.name){
    case 'Burning Hands':case 'Thunderwave':{
      const ab=info.name==='Thunderwave'?'con':'dex',dt=info.name==='Thunderwave'?'thunder':'fire',d=cbRoll(info.d,false),parts=[];
      t+=': '+d.text+' = '+d.total+' '+dt+(A.foes.length+A.heroes.length?'':', nobody in the area');
      A.foes.forEach(f=>{const cv=ab==='dex'?f3CovFrom(c,A.org,f):null,s=cbFoeSave(c,f,ab,dc,{cover:cv&&cv.lvl?cv:null}),n=s.ok?Math.floor(d.total/2):d.total;let x=s.text+', '+n+' '+dt+cbFoeDamage(c,f,n,dt,{byPc:true});
        if(info.name==='Thunderwave'&&!s.ok&&cbActive(f)){const m=f2Push(c,f,10);if(m)x+=', pushed '+m+' ft'}parts.push(x)});
      A.heroes.forEach(id=>{const nm=f3HeroName(c,id);const hcv=ab==='dex'?f3HCov(c,A.org,id):null;parts.push(nm.charAt(0).toUpperCase()+nm.slice(1)+' (friendly fire): '+f3Third(f3HeroArea(c,id,()=>{const s=cbPcSave(c,ab,dc,info.name,hcv),n=s.ok?Math.floor(d.total/2):d.total;let x=s.text.replace(/^Your /,'')+', '+n+' '+dt+cbPcDamage(c,n,dt,false);if(info.name==='Thunderwave'&&!s.ok&&pbCb(c)){const m=f3PushHero(c,id,10,A.org);if(m)x+=', pushed '+m+' ft'}return x}),nm))});
      if(parts.length)t+='. '+parts.join('; ');ev.push(info.name+': '+(A.foes.map(f=>f.name+(f.status==='dead'?' (defeated)':'')).concat(A.heroes.map(id=>f3HeroName(c,id)+' (ally!)')).join(', ')||'nobody'));break;
    }
    case 'Color Spray':case 'Sleep':{
      const d=cbRoll(info.d||(info.name==='Sleep'?'5d8':'6d10'),false);let pool=d.total;const hit=[];
      const pool0=A.foes.map(f=>({f,hp:f.hp,nm:f.name})).concat(A.heroes.map(id=>({h:id,hp:(id==='_'?st:pbSt(c,id)).hp,nm:f3HeroName(c,id)})));
      const ok=x=>{if(x.f){const M0=MON[x.f.key];if(info.name==='Sleep')return M0.type!=='undead'&&!x.f.cond.includes('unconscious');return !x.f.cond.includes('blinded')&&!x.f.cond.includes('unconscious')}
        const s=x.h==='_'?st:pbSt(c,x.h),ch=x.h==='_'?c.character:pbCS(c,x.h).character;if(s.hp===0)return false;if(info.name==='Sleep')return !/elf/i.test(ch.race||'');return !s.cond.includes('blinded')};
      pool0.filter(ok).sort((a,b)=>a.hp-b.hp).forEach(x=>{if(pool<=0||x.hp>pool)return;pool-=x.hp;hit.push(x);
        if(x.f){if(info.name==='Sleep'){cbAddCond(x.f,'unconscious');cbAddCond(x.f,'prone');x.f.fx.asleep=true}else{cbAddCond(x.f,'blinded');x.f.fx.cspray=me}}
        else f3HeroArea(c,x.h,()=>{const s2=c.state,fx=f3HFx(c,x.h);if(info.name==='Sleep'){if(!s2.cond.includes('unconscious'))s2.cond.push('unconscious');if(!s2.cond.includes('prone'))s2.cond.push('prone');fx.asleepMe=10;if(c.combat.conc)cbEndConc(c,'you fell asleep')}else{if(!s2.cond.includes('blinded'))s2.cond.push('blinded');fx.blindMe=me}})});
      const how=info.name==='Sleep'?'fall asleep':'are blinded until the end of your next turn';
      t+=': '+d.text+' = '+d.total+' hit points of creatures, weakest first. '+(hit.length?hit.map(x=>x.nm+(x.h?' (friendly fire)':'')).join(', ')+' '+how+'.':'Nobody is affected.')+(info.name==='Sleep'&&A.foes.some(f=>MON[f.key].type==='undead')?' Undead are immune.':'');
      ev.push(info.name+': '+(hit.map(x=>x.nm).join(', ')||'no one')+(info.name==='Sleep'?' asleep':' blinded'));break;
    }
    case 'Faerie Fire':case 'Entangle':case 'Grease':{
      const ab={'Faerie Fire':'dex','Entangle':'str','Grease':'dex'}[info.name],parts=[];
      A.foes.forEach(f=>{const cv=ab==='dex'?f3CovFrom(c,A.org,f):null,s=cbFoeSave(c,f,ab,dc,{cover:cv&&cv.lvl?cv:null});let x=s.text;
        if(!s.ok){if(info.name==='Faerie Fire'){f.fx.faerie=true;x+=': outlined'}else if(info.name==='Entangle'){cbAddCond(f,'restrained');f.fx.entangled=dc;x+=': restrained'}else{cbAddCond(f,'prone');x+=': falls prone'}}parts.push(x)});
      A.heroes.forEach(id=>{const hcv=ab==='dex'?f3HCov(c,A.org,id):null;parts.push(f3HeroName(c,id).replace(/^./,m=>m.toUpperCase())+' (friendly fire): '+f3HeroArea(c,id,()=>{const s=cbPcSave(c,ab,dc,info.name,hcv);let x=s.text.replace(/^Your /,'');const s2=c.state,fx=f3HFx(c,id);
        if(!s.ok){if(info.name==='Faerie Fire'){fx.faerieMe=true;x+=': outlined'}else if(info.name==='Entangle'){if(!s2.cond.includes('restrained'))s2.cond.push('restrained');fx.entangledMe=dc;x+=': restrained'}else{if(!s2.cond.includes('prone'))s2.cond.push('prone');x+=': falls prone'}}
        return x}));
        if(info.name!=='Grease')f3Link(c,id,info.name==='Faerie Fire'?'faerieMe':'entangledMe',true)});
      if(info.name!=='Faerie Fire'){const M=cb.map;f3Zones(c).push({id:'z'+Date.now()%100000+Math.floor(Math.random()*99),k:info.name==='Entangle'?'entangle':'grease',cells:A.cells.map(q=>q.y*M.w+q.x),by:me,conc:info.name==='Entangle',left:info.name==='Grease'?10:null,dc})}
      t+=' ('+A.cells.length+' squares)'+(parts.length?': '+parts.join('; '):': nobody in the area')+(info.name!=='Faerie Fire'?'. The area is difficult terrain'+(info.name==='Grease'?'; ending a turn there means another Dexterity save':'')+'.':'.');
      ev.push(info.name+': '+(A.foes.map(f=>f.name).concat(A.heroes.map(id=>f3HeroName(c,id)+' (ally!)')).join(', ')||'nobody'));break;
    }
    case 'Fog Cloud':{const M=cb.map;f3Zones(c).push({id:'z'+Math.floor(Math.random()*1e6),k:'fog',cells:A.cells.map(q=>q.y*M.w+q.x),by:me,conc:true,left:null});
      t+=': a '+(info.radius||20)+'-ft-radius cloud of fog fills '+A.cells.length+' squares. Nobody can see into it; spells that need sight cannot target creatures inside, and attacks into or out of it cancel out (disadvantage and advantage).';ev.push('Fog Cloud');break}
    case 'Bless':case 'Shield of Faith':case 'Heroism':case 'Protection from Evil and Good':case 'Sanctuary':case 'Mage Armor':case 'Longstrider':case 'Guidance':case 'Resistance':{
      const k={'Bless':'bless','Shield of Faith':'shieldOfFaith','Heroism':'heroism','Protection from Evil and Good':'protEvil','Sanctuary':'sanctuary','Longstrider':'longstr','Guidance':'guid','Resistance':'resist'}[info.name],mod=S2.mod;
      aids.forEach(id=>{if(info.name==='Mage Armor'){f3HeroArea(c,id,()=>{c.state.mageArmor=true});return}
        const fx=f3HFx(c,id);fx[k]=k==='heroism'?Math.max(1,mod):k==='sanctuary'?dc:true;if(info.conc||S.conc){if(id!==me)f3Link(c,id,k,true)}
        if(k==='heroism')f3HeroArea(c,id,()=>{const s2=c.state;s2.cond=s2.cond.filter(x=>x!=='frightened')})});
      t+=' on '+names(aids)+': '+(SPX_BUFF[k]||F3_BUFF[k]||F3_BUFF[info.name]||'');
      ev.push(info.name+' on '+aids.map(id=>id===me?'themself':f3HeroName(c,id)).join(', '));break;
    }
    case 'Spare the Dying':{const id=aids[0],s=id==='_'?st:pbSt(c,id);s.death.stable=true;s.death.s=0;s.death.f=0;t+=' on '+names([id])+': stable (no more death saves).';ev.push('Spare the Dying: '+f3HeroName(c,id)+' is stable');break}
    case 'Divine Favor':{cb.fx.dfavor=true;t+=': your weapon hits deal 1d4 extra radiant damage for 1 minute.';ev.push('Divine Favor');break}
    case 'Goodberry':{const it=st.inv.find(i=>i.name==='Goodberry');if(it)it.qty+=10;else st.inv.push({name:'Goodberry',qty:10});t+=': ten magic berries (Use item: eat one to heal 1 HP).';ev.push('Goodberry');break}
    default:t+='.';
  }
  if(A&&A.foes.length)t+=cbEndSanctuary(c);if(concEnd)t+=concEnd;
  cbLog(c,t);ev.forEach(e=>cbEv(c,e));
  if(pbCb(c)){pbSyncAll(c);pbWatch(c)}
  return '';
}
const F3_BUFF={longstr:'+10 ft speed for 1 hour.',guid:'+1d4 to the next ability check (concentration, 1 minute).',resist:'+1d4 to the next saving throw (concentration, 1 minute).','Mage Armor':'AC 13 + Dexterity while not wearing armor (8 hours).'};

/* ---------- new effects ---------- */
Object.assign(EFX,{
 longstr:{n:'Longstrider',k:'help',ico:'rs_boot',sum:'Your stride lengthens.',chg:()=>['+10 ft speed'],d:{t:'rounds',n:600},end:'1 hour passes.',rule:'Longstrider, 1st level, 1 hour (SRD 5.1).'},
 guid:{n:'Guidance',k:'help',ico:'star',sum:'A little divine help for your next task.',chg:()=>['+1d4 to your next ability check (added when it can turn a failure into a success)'],d:{t:'conc'},end:'You use it, or the caster’s concentration ends.',rule:'Guidance, cantrip, concentration, up to 1 minute (SRD 5.1).'},
 resist:{n:'Resistance',k:'help',ico:'fx_ward',sum:'A small ward against harm.',chg:()=>['+1d4 to your next saving throw (added when it can turn a failure into a success)'],d:{t:'conc'},end:'You use it, or the caster’s concentration ends.',rule:'Resistance, cantrip, concentration, up to 1 minute (SRD 5.1).'},
 dfavor:{n:'Divine Favor',k:'help',ico:'fx_sun',sum:'Divine power fills your weapon.',chg:()=>['Your weapon hits deal 1d4 extra radiant damage'],d:{t:'conc'},end:'Your concentration ends, or 1 minute passes.',rule:'Divine Favor, 1st level, bonus action, concentration, up to 1 minute (SRD 5.1).'},
 faerieMe:{n:'Faerie Fire',k:'harm',ico:'fx_spark',sum:'You glow with a friend’s faerie light.',chg:()=>['Attacks against you have advantage'],d:{t:'conc'},end:'The caster’s concentration ends.',rule:'Faerie Fire (friendly fire).'},
 entangledMe:{n:'Entangled',k:'harm',ico:'fx_vine',sum:'Vines hold you fast.',chg:()=>['Restrained: speed 0, your attacks have disadvantage, attacks against you have advantage','Use your action to break free (Strength check)'],d:{t:'conc'},end:'You break free, or the caster’s concentration ends.',rule:'Entangle (friendly fire).'},
 asleepMe:{n:'Magical sleep',k:'harm',ico:'fx_zzz',sum:'You are sound asleep.',chg:()=>['Unconscious: you cannot act; attacks against you have advantage and hits from within 5 ft are critical hits','Damage, or an ally’s action, wakes you'],d:{t:'rounds',n:10},end:'You take damage, an ally wakes you, or 1 minute passes.',rule:'Sleep (friendly fire).'},
 blindMe:{n:'Color Spray',k:'harm',ico:'fx_blind',sum:'Dazzled by colors.',chg:()=>['Blinded: your attacks have disadvantage, attacks against you have advantage'],d:{t:'removed'},end:'The end of the caster’s next turn.',rule:'Color Spray (friendly fire).'},
 cspray:{n:'Color Spray',k:'harm',ico:'fx_blind',sum:'Dazzled by colors.',chg:()=>['Blinded: its attacks have disadvantage, attacks against it have advantage'],d:{t:'endNext'},end:'The end of the caster’s next turn.',rule:'Color Spray, 1st level (SRD 5.1).'},
 hmark:{n:"Hunter's Mark",k:'harm',ico:'rs_target',sum:'Marked by a hunter.',chg:()=>['The ranger’s weapon hits deal 1d6 extra damage to it'],d:{t:'conc'},end:'The ranger’s concentration ends.',rule:"Hunter's Mark, 1st level, bonus action, concentration, up to 1 hour (SRD 5.1)."},
 witch:{n:'Witch Bolt',k:'harm',ico:'rs_bolt',sum:'A crackling arc of lightning links it to the caster.',chg:()=>['The caster can use an action to deal 1d12 lightning to it'],d:{t:'conc'},end:'The caster uses the action for something else, the target is more than 30 ft away, or concentration ends.',rule:'Witch Bolt (SRD-style lightning arc).'},
 chilled:{n:'Chill Touch',k:'harm',ico:'fx_curse',sum:'A ghostly hand clings to it.',chg:()=>['It cannot regain hit points','Undead: disadvantage on attacks against the caster'],d:{t:'removed'},end:'The start of the caster’s next turn.',rule:'Chill Touch, cantrip (SRD 5.1).'},
 slowed:{n:'Ray of Frost',k:'harm',ico:'fx_stone',sum:'Frost slows it.',chg:()=>['−10 ft speed'],d:{t:'removed'},end:'The start of the caster’s next turn.',rule:'Ray of Frost, cantrip (SRD 5.1).'},
 shocked:{n:'Shocking Grasp',k:'harm',ico:'rs_bolt',sum:'Lightning still crackles through it.',chg:()=>['It cannot take reactions'],d:{t:'itsTurnStart'},end:'The start of its next turn.',rule:'Shocking Grasp, cantrip (SRD 5.1).'}
});
FX_PC_FX.push('longstr','guid','resist','dfavor','faerieMe','entangledMe','asleepMe','blindMe');
FX_FOE_FX.push('cspray','hmark','witch','chilled','slowed','shocked');
FX_CARRY.push('longstr');FX_SPELL.longstr='Longstrider';FX_SPELL.dfavor='Divine Favor';FX_SPELL.hmark="Hunter's Mark";FX_SPELL.witch='Witch Bolt';
Object.assign(FX_CONC_R,{'Divine Favor':10,"Hunter's Mark":600,'Witch Bolt':10,'Fog Cloud':600,'Guidance':10,'Resistance':10});
Object.assign(FX_CONC_KEY,{'Divine Favor':'dfavor'});
SPX_NOTE.hmark='marked: your weapon hits deal 1d6 extra damage to it';
(function(){
  const fk=fxFoeKeys;fxFoeKeys=function(f){let r=fk.apply(this,arguments);if(f.fx.cspray)r=r.filter(k=>k!=='c_blinded');return r};
  const pk=fxPcKeys;fxPcKeys=function(c){let r=pk.apply(this,arguments);const cb=c.combat;if(cb){if(cb.fx.blindMe)r=r.filter(k=>k!=='c_blinded');if(cb.fx.entangledMe)r=r.filter(k=>k!=='c_restrained');if(cb.fx.asleepMe)r=r.filter(k=>k!=='c_unconscious')}else if(fxRecs(c.state).longstr&&!r.includes('longstr'))r.push('longstr');return r};
  const ef=fxEndFoe;fxEndFoe=function(c,f,k,why){if(k==='cspray'){delete f.fx.cspray;cbDelCond(f,'blinded');const FR=fxRecs(f);if(FR.cspray)FR.cspray.why=why;return}return ef.apply(this,arguments)};
  /* speed: Longstrider, Ray of Frost */
  const sp=cbSpeed;cbSpeed=function(c){let v=sp.apply(this,arguments);if(v>0&&(c.combat?c.combat.fx.longstr:fxRecs(c.state).longstr))v+=10;return v};
  const mp=cbMapPlanSteps;cbMapPlanSteps=function(c,f,intent,atk,budget){if(f.fx.slowed)budget=Math.max(0,budget-10);return mp.call(this,c,f,intent,atk,budget)};
  const co=cbMapFoeCanOA;cbMapFoeCanOA=function(c,f){if(f.fx.shocked)return false;return co.apply(this,arguments)};
  /* the start of a hero's turn: clear their Chill Touch and Ray of Frost marks; Grease ticks; Witch Bolt range */
  const ts=fxPcTurnStart;fxPcTurnStart=function(c){const cb=c.combat;if(cb){const me=f3Me(c);
      cb.foes.forEach(f=>{['chilled','slowed'].forEach(k=>{if(f.fx[k]===me){const FR=fxRecs(f);if(FR[k])FR[k].why='the caster’s turn started';delete f.fx[k]}})});
      f3Zones(c).forEach(z=>{if(z.by===me&&z.left!=null)z.left--});const M=cb.map;if(M&&M.zones){const gone=M.zones.filter(z=>z.left!=null&&z.left<=0);if(gone.length){M.zones=M.zones.filter(z=>!(z.left!=null&&z.left<=0));fxLog(c,gone.map(z=>F3_ZN[z.k]).join(', ')+' ends (1 minute has passed).')}}
      const sleep=cb.fx.asleepMe;if(typeof sleep==='number'){cb.fx.asleepMe=sleep-1;if(cb.fx.asleepMe<=0){delete cb.fx.asleepMe;c.state.cond=c.state.cond.filter(x=>x!=='unconscious');fxLog(c,'You wake up (1 minute has passed).')}}
    }return ts.apply(this,arguments)};
  const te=fxPcTurnEnd;fxPcTurnEnd=function(c){const cb=c.combat;if(cb){const me=f3Me(c);
      /* Color Spray on a hero ends at the end of the caster's next turn */
      f3Links(c);cb.blinds=(cb.blinds||[]);
      f3HeroIds(c).forEach(id=>{const fx=f3HFx(c,id);if(fx.blindMe===me){fx.blindN=(fx.blindN||2)-1;if(fx.blindN<=0){delete fx.blindN;f3Unlink(c,{to:id,k:'blindMe'},'the caster’s next turn ended')}}});
      /* Witch Bolt ends if the action was used for something else, or the target is out of range */
      if(cb.conc&&cb.conc.spell==='Witch Bolt'){const t=cb.foes.find(f=>f.fx.witch===me&&cbActive(f));if(!t||mapD(c,'pc',t.id)>30)cbLog(c,cbEndConc(c,!t?'its target is gone':'the target is more than 30 ft away').trim());else if(cb.pc.act&&!cb.pc.witchUsed&&!cb.pc.witchCast)cbLog(c,cbEndConc(c,'you used your action for something else').trim())}
      /* Grease: ending a turn in it */
      const p=mapTok(c,'pc'),z=f3ZoneAt(cb.map,p.x,p.y,'grease');if(z&&c.state.hp>0&&!c.state.cond.includes('prone')){const s=cbPcSave(c,'dex',z.dc,'Grease');if(!s.ok)c.state.cond.push('prone');cbLog(c,'You end your turn on the grease: '+s.text+(s.ok?'.':'. You fall prone.'))}
    }return te.apply(this,arguments)};
  const fe=cbFoeEnd;cbFoeEnd=function(c,f){const cb=c.combat;if(cb&&cb.map&&cbActive(f)&&!f.cond.includes('prone')){const z=f3ZoneAt(cb.map,f.x,f.y,'grease');if(z){const s=cbFoeSave(c,f,'dex',z.dc,null);if(!s.ok)cbAddCond(f,'prone');cbLog(c,f.name+' ends its turn on the grease: '+s.text+(s.ok?'.':'. It falls prone.'))}}return fe.apply(this,arguments)};
  const ft=cbFoeTurn;cbFoeTurn=function(c,f){if(f.fx.shocked){delete f.fx.shocked}return ft.apply(this,arguments)};
  /* enemy attacks: faerie light on a hero, sleeping heroes, undead chilled by this hero, fog */
  const ap=cbMapFoeAtkPick;cbMapFoeAtkPick=function(c,f,atk){const r=ap.apply(this,arguments);if(r&&!r.err&&c.combat){const cb=c.combat,me=f3Me(c);
      if(cb.fx.faerieMe)r.adv.push('you glow with Faerie Fire');if(cb.fx.asleepMe)r.adv.push('you are asleep');if(f.fx.chilled===me&&MON[f.key].type==='undead')r.dis.push('Chill Touch');
      if(f3InFog(c,f)||f3InFog(c,mapTok(c,'pc'))){r.adv.push('you cannot see it (fog)');r.dis.push('it cannot see you (fog)')}}return r};
  const fr=cbFoeResolve;cbFoeResolve=function(c,f,atk,roll,hit){const cb=c.combat;if(cb&&hit&&cb.fx.asleepMe&&atk.r==='melee'&&mapD(c,'pc',f.id)<=5)roll.crit=true;return fr.apply(this,arguments)};
  /* damage wakes a sleeping hero */
  const pd=cbPcDamage;cbPcDamage=function(c,n){const cb=c.combat,was=cb&&cb.fx.asleepMe;const r=pd.apply(this,arguments);
    if(was&&cb.fx.asleepMe&&n>0&&c.state.hp>0){delete cb.fx.asleepMe;c.state.cond=c.state.cond.filter(x=>x!=='unconscious');return r+' (the damage wakes you up)'}return r};
  /* weapon hits: Divine Favor, Hunter's Mark */
  const at=cbAttack;cbAttack=function(c,name,tid){const cb=c&&c.combat;F2.hit=null;const f=cb&&cbFoe(c,tid),w=cb&&cbWeapon(c,name);const r=at.apply(this,arguments);
    if(!r&&c.combat&&f&&w&&F2.hit&&F2.hit.hit&&F2.hit.fid===f.id&&cbActive(f)){const H=F2.hit,me=f3Me(c);
      if(cb.fx.dfavor){const d=cbRoll('1d4',H.crit);cbLog(c,'Divine Favor: '+d.text+' = '+d.total+' radiant'+cbFoeDamage(c,f,d.total,'radiant',{crit:H.crit,byPc:true}))}
      if(cbActive(f)&&f.fx.hmark&&(!pbCb(c)||!f.fxBy||!f.fxBy.hmark||f.fxBy.hmark===me)){const d=cbRoll('1d6',H.crit);cbLog(c,"Hunter's Mark: "+d.text+' = '+d.total+' '+w.type+cbFoeDamage(c,f,d.total,w.type,{crit:H.crit,byPc:true}))}}
    return r};
  /* Goodberry: eat one (action) to heal 1 HP */
  const ui=cbUseItem;cbUseItem=function(c,name){const st=c.state,it=dmFindItem(st,name);if(!it||it.name!=='Goodberry')return ui.apply(this,arguments);
    const cb=c.combat,pc=cb.pc;if(!cbCanAct(c))return 'You cannot act right now.';if(pc.act)return 'You already used your action.';pc.act=true;const got=cbHealPc(c,1);it.qty--;if(!it.qty)st.inv.splice(st.inv.indexOf(it),1);
    cbLog(c,'You eat a Goodberry: +'+got+' HP ('+st.hp+'/'+st.hpMax+').');cbEv(c,'Ate a Goodberry');return ''};
  /* Guidance and Resistance: +1d4 when it could turn a failure into a success */
  const dr=dmDoRoll;dmDoRoll=function(c,q){const r=dr.apply(this,arguments),cb=c&&c.combat;
    if(cb&&cb.fx.guid&&(q.kind==='check'||q.kind==='tool')&&!r.success&&r.total+4>=q.dc&&!F3.noGuid){const n=dmDie(4);r.guid=n;r.total+=n;r.success=r.total>=q.dc;f3UseCantripBuff(c,'guid')}return r};
  const rt=dmRollText;dmRollText=function(r){let t=rt.apply(this,arguments);if(r&&r.guid)t=t.replace(/ = (\d+) vs DC/,' + Guidance '+r.guid+' = $1 vs DC');return t};
  const ps=cbPcSave;cbPcSave=function(c,ab,dc,why){let s=ps.apply(this,arguments);const cb=c.combat;
    if(cb&&cb.fx.resist&&!s.ok&&!/automatic FAILURE/.test(s.text)){const m=s.text.match(/= (-?\d+) vs DC (\d+)/);if(m&&+m[1]+4>=+m[2]){const n=dmDie(4),tot=+m[1]+n,ok=tot>=+m[2];s={ok,text:s.text.replace(/ = -?\d+ vs DC \d+ → FAILURE/,' + Resistance '+n+' = '+tot+' vs DC '+m[2]+' → '+(ok?'SUCCESS':'FAILURE'))};f3UseCantripBuff(c,'resist')}}
    return s};
  /* healing an ally: total cover blocks it */
  const ha=pbHealAlly;pbHealAlly=function(c,raw,to){if(c.combat&&f3AllyBlocked(c,to)){const i=dmSpellInfo(raw),n=pbName(c,to);return n+' has total cover, so '+(i&&i.name||'the spell')+' cannot target them.'}return ha.apply(this,arguments)};
  /* concentration ends when the caster is incapacitated */
  const sy=fxSync;fxSync=function(c){const cb=c&&c.combat;if(cb&&cb.conc&&c.state&&c.state.cond.some(x=>['incapacitated','stunned','paralyzed','unconscious','petrified'].includes(x))){const sp=cb.conc.spell;const t=cbEndConc(c,'you are incapacitated');if(t)dmLog('roll','Concentration on '+sp+' ends: you are incapacitated.')}return sy.apply(this,arguments)};
  /* a fight ends: conditions caused by friendly fire go away with their effects */
  const fin=cbFinish;cbFinish=function(c,why){const cb=c.combat;if(cb){f3HeroIds(c).forEach(id=>{const fx=f3HFx(c,id),run=()=>{const s=c.state;if(fx.entangledMe)s.cond=s.cond.filter(x=>x!=='restrained');if(fx.blindMe)s.cond=s.cond.filter(x=>x!=='blinded');if(fx.asleepMe&&s.hp>0)s.cond=s.cond.filter(x=>x!=='unconscious')};pbCb(c)&&id!==cb.mount?pbWith(c,id,run):run()})}return fin.apply(this,arguments)};
})();
function f3UseCantripBuff(c,k){
  const cb=c.combat,me=f3Me(c);const fx=cb.fx;delete fx[k];const R=fxRecs(c.state);if(R[k])R[k].why='used';
  const L=f3Links(c).find(x=>x.to===me&&x.k===k);
  if(L){cb.links=f3Links(c).filter(x=>x!==L);const end=()=>{if(cb.conc&&cb.conc.spell===(k==='guid'?'Guidance':'Resistance'))cbEndConc(c,'its target used it')};pbCb(c)&&L.by!==cb.mount?pbWith(c,L.by,end):end()}
  else if(cb.conc&&cb.conc.spell===(k==='guid'?'Guidance':'Resistance'))cbEndConc(c,'you used it');
}

/* Thunderwave on an ally: pushed away from the caster on the map */
function f3PushHero(c,id,ft,me){
  const cb=c.combat,M=cb.map,H=cb.hs[id];if(!M||!H)return 0;const p=H.pos,dx=Math.sign(p.x-me.x),dy=Math.sign(p.y-me.y);if(!dx&&!dy)return 0;let m=0;
  for(let i=0;i<ft/5;i++){const x=p.x+dx,y=p.y+dy;if(!mapPass(M,x,y,false)||mapWho(c,x,y))break;p.x=x;p.y=y;m+=5}return m;
}
