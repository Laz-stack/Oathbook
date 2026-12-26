/* ===== LEVELING part 2b: Auto with rules / Auto with AI casting, and what the Dungeon Master is told ===== */
function f3Trivial(c){const fs=c.combat.foes.filter(cbActive);return fs.reduce((a,f)=>a+f.hp,0)<=20}
function f3Can(c,raw){const k=cbCastCheck(c,raw);return !k.err}
function f3Spells(c){return cbSpellList(c).map(s=>s.raw)}
/* the best place for an area spell from where the hero stands: most enemies, no hero inside */
function f3BestArea(c,raw,lv){
  const i=f3Info(raw,lv),S=f3S(i.name),M=c.combat.map;if(!M||!S.area)return null;let best=null;
  const cands=S.area.o==='self'?F3_DIRS.map(d=>({dir:d})):(()=>{const o=[],P=mapTok(c,'pc');for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){if(mapDist(P,{x,y,alt:0})<=(S.rg||60))o.push({pt:{x,y}})}return o})();
  cands.forEach(a=>{const A=f3AreaHits(c,i,a);if(A.err)return;const n=A.foes.filter(f=>!cbHelpless(f)).length;if(!best||n-A.heroes.length*3>best.score)best={a,n,heroes:A.heroes.length,score:n-A.heroes.length*3,foes:A.foes}});
  return best;
}
function f3AreaPlan(c){
  if(f3Trivial(c))return null;let pick=null;
  ['Burning Hands','Thunderwave','Color Spray','Sleep','Entangle','Faerie Fire','Grease','Shatter'].forEach(n=>{
    const raw=f3Spells(c).find(r=>f3Base(r)===n);if(!raw||!f3Can(c,raw))return;const i=dmSpellInfo(raw);if((i.conc||f3S(n).conc)&&c.combat.conc)return;
    const lv=f3Lv(c,i),b=f3BestArea(c,raw,lv);if(!b||b.n<2||b.heroes)return;
    const w={'Burning Hands':3,'Thunderwave':3,'Color Spray':2.5,'Sleep':2.6,'Entangle':2.2,'Faerie Fire':1.5,'Grease':1.2,'Shatter':3.4}[n]*b.n;
    if(!pick||w>pick.w)pick={w,raw,lv,area:b.a,label:'Cast '+n+' ('+F3_ORD[lv]+'-level slot) at '+b.foes.map(f=>f.name).join(', ')};
  });
  return pick?{steps:[{t:f3Base(pick.raw)==='Shatter'?'f4':'f3',raw:pick.raw,lv:pick.lv,area:pick.area}],label:pick.label}:null;
}
function f3Close(c,ft){const P=mapTok(c,'pc');return c.combat.foes.some(f=>cbActive(f)&&mapDist(P,{x:f.x,y:f.y,alt:f.alt||0})<=ft)}
function f3BuffPlan(c,bonus){
  const cb=c.combat;if(cb.conc||f3Trivial(c)||!f3Close(c,40))return null;const me=f3Me(c),P=mapTok(c,'pc');
  const order=bonus?["Hunter's Mark",'Hex','Divine Favor','Shield of Faith']:['Bless','Heroism','Shield of Faith'];
  for(const n of order){
    const raw=f3Spells(c).find(r=>f3Base(r)===n);if(!raw||!f3Can(c,raw))continue;const i=dmSpellInfo(raw);if(bonus!==(i.t==='bonus'))continue;const S=f3S(n),lv=f3Lv(c,i);if(lv>1)continue;
    if(n==="Hunter's Mark"||n==='Hex'){const f=cb.foes.filter(f=>cbActive(f)&&!(cbSpellEx(c,f,i)||{}).err).sort((a,b)=>b.hp-a.hp)[0];if(f)return {steps:[{t:'f3',raw,lv,tids:[f.id]}],label:'Cast '+n+' on '+f.name};continue}
    if(n==='Divine Favor')return {steps:[{t:'f3',raw,lv}],label:'Cast Divine Favor'};
    const rg=S.rg||5,ids=f3HeroIds(c).filter(id=>{const s=id==='_'?c.state:pbSt(c,id);return s.hp>0&&(id===me||(mapDist(P,f3HeroPos(c,id))<=rg&&!f3AllyBlocked(c,id)))});
    const fight=id=>{const p=f3HeroPos(c,id);return -Math.min(...cb.foes.filter(cbActive).map(f=>mapDist(p,{x:f.x,y:f.y,alt:f.alt||0})))};
    ids.sort((a,b)=>fight(b)-fight(a));const aids=ids.slice(0,S.n||1);if(!aids.length)continue;
    return {steps:[{t:'f3',raw,lv,aids}],label:'Cast '+n+' on '+aids.map(id=>id===me?'yourself':f3HeroName(c,id)).join(', ')};
  }
  return null;
}
(function(){
  const ex=pbExec;
  pbExec=function(c,plan){
    if(!plan||!(plan.steps||[]).some(s=>s.t==='f3'))return ex.apply(this,arguments);
    for(const s of plan.steps){
      if(!c.combat||c.state.death.dead||!cbCanAct(c))break;
      if(s.t!=='f3'){ex.call(this,c,{steps:[s]});continue}
      const was=FX.src;FX.src='You';let e;try{F3.opt={lv:s.lv,aids:s.aids,area:s.area};e=cbCast(c,s.raw,s.tids||[])}finally{F3.opt=null;FX.src=was;if(c.combat){cbMapFalls(c);fxSync(c)}}
      if(e){if(c.combat)c.combat.events.push('could not: '+e);break}
    }
  };
  /* single-target damage spells: area spells and buffs are planned separately; no leveled slots in trivial fights */
  const ds=pbDamageSpells;
  pbDamageSpells=function(c){const r=ds.apply(this,arguments);const triv=c.combat&&f3Trivial(c);return r.filter(x=>!x.i.f3area&&!/^f3/.test(x.i.k||'')&&!(triv&&(x.i.l>0)))};
  const ap=pbActPlan;
  pbActPlan=function(c,onlyFoe){
    if(!onlyFoe&&c.combat&&c.character.spellcasting&&!c.combat.pc.act&&cbCanAct(c)){const a=f3AreaPlan(c);if(a)return a;const b=f3BuffPlan(c,false);if(b)return b}
    return ap.apply(this,arguments);
  };
  const bb=pbBonusAfter;
  pbBonusAfter=function(c){const cb=c.combat;
    if(cb&&c.character.spellcasting&&!cb.pc.bonus&&cbCanAct(c)){const b=f3BuffPlan(c,true);if(b){pbExec(c,b);if(!c.combat)return}}
    return bb.apply(this,arguments);
  };
  /* Auto with AI: every castable combat spell, with its best target or area */
  const po=pbOptions;
  pbOptions=function(c){
    const out=po.apply(this,arguments),cb=c.combat;if(!c.character.spellcasting||cb.pc.act)return out;
    const add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};
    f3Spells(c).forEach(raw=>{const i=dmSpellInfo(raw),S=f3S(i.name);if(S.cat!=='combat'||!f3Can(c,raw)||i.t==='reaction'||i.k==='heal')return;const lv=f3Lv(c,i);
      if(S.tgt==='area'){const b=f3BestArea(c,raw,lv);if(b&&b.n>0)add([{t:'f3',raw,lv,area:b.a}],'Cast '+i.name+' ('+F3_ORD[lv]+') hitting '+b.foes.map(f=>f.name).join(', ')+(b.heroes?' and '+b.heroes+' of your allies (friendly fire!)':''));return}
      if(S.tgt==='ally'||S.tgt==='self'){if((i.conc||S.conc)&&cb.conc)return;const p=f3BuffPlan(c,i.t==='bonus');if(p&&p.steps[0].raw===raw)add(p.steps,p.label);else if(S.tgt==='self')add([{t:'f3',raw,lv}],'Cast '+i.name);return}
      if(S.tgt==='enemy'){const f=cb.foes.filter(f=>cbActive(f)&&!(cbSpellEx(c,f,i)||{}).err).sort((a,b)=>a.hp-b.hp)[0];if(f)add([{t:'f3',raw,lv,tids:[f.id]}],'Cast '+i.name+(lv?' ('+F3_ORD[lv]+')':'')+' at '+f.name)}});
    return out.slice(0,12);
  };
})();
HELP.pbauto.h+='<p><b>Spells (Auto with rules)</b>:</p><ul><li>Heal an ally who is down or under half HP first.</li><li>Use an area spell (Burning Hands, Thunderwave, Color Spray, Sleep, Entangle, Faerie Fire, Grease) when two or more enemies are inside the area and no ally is.</li><li>Start a concentration buff (Bless, Heroism, Shield of Faith; Hunter’s Mark, Hex or Divine Favor as a bonus action) when not concentrating and enemies are within 40 ft.</li><li>Otherwise the best single-target spell, or a cantrip when no slots are left.</li><li>Trivial fights (the enemies left have 20 HP or less in total): cantrips and weapons only, except healing.</li><li>Always the lowest slot available; 2nd-level slots only when no 1st-level slot is left.</li></ul><p><b>Auto with AI</b> gets every castable combat spell in its list, with the best target or area.</p>';
/* ---------- the Dungeon Master: concentration, zones and buffs from other heroes ---------- */
function f3Summary(c){
  const cb=c.combat;if(!cb)return '';const L=[];
  f3HeroIds(c).forEach(id=>{const conc=pbCb(c)&&id!==cb.mount?(cb.hs[id]||{}).conc:cb.conc;if(conc)L.push(f3HeroName(c,id)+' concentrates on '+conc.spell)});
  (cb.map&&cb.map.zones||[]).forEach(z=>L.push(F3_ZN[z.k]+' covers '+z.cells.length+' squares'+(z.conc?' (concentration)':z.left!=null?' ('+z.left+' rounds left)':'')));
  f3Links(c).forEach(x=>L.push(f3HeroName(c,x.to)+' has '+(EFX[x.k]||{n:x.k}).n+' from '+f3HeroName(c,x.by)));
  return L.length?'SPELLS (tracked by the app; describe them, never change them): '+L.join('; '):'';
}
(function(){
  const ps=pbStateText;pbStateText=function(c){const t=ps.apply(this,arguments),s=f3Summary(c);return s?t+'\n'+s:t};
  const cs=cbStateText;cbStateText=function(c){const t=cs.apply(this,arguments);if(pbCb(c))return t;const s=f3Summary(c);return s?t+'\n'+s:t};
})();
/* ---------- spell follow-ups in the Features list: Witch Bolt again, move Hex or Hunter's Mark, break free, wake an ally ---------- */
(function(){
  const bl=f2List;
  f2List=function(c){
    const L=bl.apply(this,arguments),cb=c.combat,pc=cb.pc,me=f3Me(c),can=cbCanAct(c),noA=pc.act?'Action already used':'',noB=pc.bonus?'Bonus action already used':'';
    const add=(k,name,cost,sub,why,extra)=>L.push(Object.assign({k,name,cost,uses:'',sub,why:can?why:(why||'You cannot act right now')},extra||{}));
    if(cb.conc&&cb.conc.spell==='Witch Bolt'){const t=cb.foes.find(f=>f.fx.witch===me&&cbActive(f));add('witch','Witch Bolt: strike again','Action','1d12 lightning to '+(t?t.name:'the target')+', no attack roll.',!t?'The target is gone':mapD(c,'pc',t.id)>30?'More than 30 ft away':noA)}
    if(cb.conc&&(cb.conc.spell==='Hex'||cb.conc.spell==="Hunter's Mark")){const k=cb.conc.spell==='Hex'?'hexed':'hmark',has=cb.foes.some(f=>cbActive(f)&&f.fx[k]&&(!pbCb(c)||!f.fxBy||!f.fxBy[k]||f.fxBy[k]===me));
      if(!has){const n=cb.foes.filter(cbActive).sort((a,b)=>mapD(c,'pc',a.id)-mapD(c,'pc',b.id))[0];add('remark','Move '+cb.conc.spell,'Bonus action','Mark '+(n?n.name+' (the nearest enemy)':'a new enemy')+'.',!n?'No enemy left':noB)}}
    if(cb.fx.entangledMe&&c.state.cond.includes('restrained'))add('breakfree','Break free of the vines','Action','Strength check against DC '+cb.fx.entangledMe+'.',noA);
    if(cb.map)f3HeroIds(c).forEach(id=>{if(id===me)return;const fx=f3HFx(c,id);if(fx.asleepMe&&mapDist(mapTok(c,'pc'),f3HeroPos(c,id))<=5)add('wake:'+id,'Wake '+f3HeroName(c,id),'Action','Shake them awake (magical sleep).',noA)});
    return L;
  };
  const bu=f2Use;
  f2Use=function(c,k,ds){
    const cb=c.combat;if(!cb)return bu.apply(this,arguments);const pc=cb.pc,me=f3Me(c);
    if(k==='witch'){if(!cbCanAct(c))return 'You cannot act right now.';if(pc.act)return 'You already used your action.';const t=cb.foes.find(f=>f.fx.witch===me&&cbActive(f));if(!t)return 'The target is gone.';if(mapD(c,'pc',t.id)>30)return 'More than 30 ft away.';
      pc.act=true;pc.witchUsed=true;const d=cbRoll('1d12',false);cbLog(c,'Witch Bolt (action): the arc burns '+t.name+' again: '+d.text+' = '+d.total+' lightning'+cbFoeDamage(c,t,d.total,'lightning',{byPc:true}));cbEv(c,'Witch Bolt on '+t.name);return ''}
    if(k==='remark'){if(!cbCanAct(c))return 'You cannot act right now.';if(pc.bonus)return 'Bonus action already used.';const kk=cb.conc&&cb.conc.spell==='Hex'?'hexed':'hmark';const n=cb.foes.filter(cbActive).sort((a,b)=>mapD(c,'pc',a.id)-mapD(c,'pc',b.id))[0];if(!n)return 'No enemy left.';
      pc.bonus=true;n.fx[kk]=true;n.fxBy=n.fxBy||{};n.fxBy[kk]=me;cbLog(c,'You move '+cb.conc.spell+' to '+n.name+' (bonus action).');cbEv(c,cb.conc.spell+' moved to '+n.name);return ''}
    if(k==='breakfree'){if(!cbCanAct(c))return 'You cannot act right now.';if(pc.act)return 'You already used your action.';pc.act=true;const dc=cb.fx.entangledMe,r=dmDoRoll(c,{kind:'check',ab:'str',skill:'Athletics',dc});
      cbLog(c,'You try to break free of the vines: '+dmRollText(r)+(r.success?'. You are free.':'.'));if(r.success){delete cb.fx.entangledMe;c.state.cond=c.state.cond.filter(x=>x!=='restrained');cb.links=f3Links(c).filter(L=>!(L.to===me&&L.k==='entangledMe'))}return ''}
    if(/^wake:/.test(k)){if(!cbCanAct(c))return 'You cannot act right now.';if(pc.act)return 'You already used your action.';const id=k.slice(5);pc.act=true;f3HeroArea(c,id,()=>{const fx=f3HFx(c,id);delete fx.asleepMe;c.state.cond=c.state.cond.filter(x=>x!=='unconscious')});cbLog(c,'You shake '+f3HeroName(c,id)+' awake.');cbEv(c,'Woke '+f3HeroName(c,id));if(pbCb(c))pbSyncAll(c);return ''}
    return bu.apply(this,arguments);
  };
})();
