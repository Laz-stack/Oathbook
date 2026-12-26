/* ===== LEVELING part 2c: Auto with rules / Auto with AI for 2nd-level spells, and what the Dungeon Master is told ===== */
function f4Raw(c,n){return f3Spells(c).find(r=>f3Base(r)===n)}
function f4Ready(c,n){const raw=f4Raw(c,n);return raw&&f3Can(c,raw)?raw:''}
function f4InR(c,f,n){return cbActive(f)&&!(cbSpellEx(c,f,f4Pseudo(n,F4_ATK.includes(n)?'atk':'save'))||{}).err}
function f4Toughest(fs){return fs.slice().sort((a,b)=>b.hp-a.hp)[0]}
function f4Front(c){const cb=c.combat;return f3HeroIds(c).filter(id=>{const s=id==='_'?c.state:pbSt(c,id);return s.hp>0}).map(id=>({id,d:Math.min(...cb.foes.filter(cbActive).map(f=>mapDist(f3HeroPos(c,id),{x:f.x,y:f.y,alt:f.alt||0})))})).sort((a,b)=>a.d-b.d)}
/* the best place to Misty Step to: as far as possible from the nearest enemy */
function f4EscapeSq(c){
  const cb=c.combat,M=cb.map;if(!M)return null;const P=mapTok(c,'pc');let best=null;
  for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){if(f4MistyCheck(c,{x,y}))continue;const d=Math.min(...cb.foes.filter(f=>cbActive(f)&&!cbHelpless(f)).map(f=>mapDist({x,y,alt:0},{x:f.x,y:f.y,alt:f.alt||0})));
    if(!best||d>best.d||(d===best.d&&mapDist(P,{x,y,alt:0})<mapDist(P,{x:best.x,y:best.y,alt:0})))best={x,y,d}}
  return best;
}
/* a 2nd-level slot is worth spending: not a trivial fight, and a healer keeps their last slot */
function f4SlotOk(c){if(f3Trivial(c))return false;const healer=cbSpellList(c).some(s=>dmSpellInfo(s.raw).k==='heal');return !(healer&&f3SlotsLeft(c)<=1)}
/* the rules, in order (see the "?" popup) */
function f4RestorePlan(c){const raw=f4Ready(c,'Lesser Restoration');if(!raw)return null;const me=f3Me(c),P=mapTok(c,'pc');
  const id=f3HeroIds(c).find(id=>f4On(c,id,()=>['paralyzed','blinded'].some(x=>c.state.cond.includes(x)))&&(id===me||mapDist(P,f3HeroPos(c,id))<=5));
  return id?{steps:[{t:'f4',raw,lv:2,aids:[id]}],label:'Cast Lesser Restoration on '+(id===me?'yourself':f3HeroName(c,id))}:null}
function f4ControlPlan(c){
  const cb=c.combat;if(!f4SlotOk(c))return null;
  if(!cb.conc){const raw=f4Ready(c,'Hold Person');if(raw){const f=f4Toughest(cb.foes.filter(f=>f4InR(c,f,'Hold Person')&&MON[f.key].type==='humanoid'&&!cbHelpless(f)&&f.hp>=8));if(f)return {steps:[{t:'f4',raw,lv:2,tids:[f.id]}],label:'Cast Hold Person on '+f.name}}}
  const raw=f4Ready(c,'Blindness/Deafness');if(raw){const f=f4Toughest(cb.foes.filter(f=>f4InR(c,f,'Blindness/Deafness')&&!f.cond.includes('blinded')&&!cbHelpless(f)&&!F4_BLINDSIGHT[f.key]&&f.hp>=10));if(f)return {steps:[{t:'f4',raw,lv:2,tids:[f.id],opt:'blind'}],label:'Cast Blindness on '+f.name}}
  return null;
}
/* single-target damage: Scorching Ray and Acid Arrow join the spell choices (scored like the others) */
function f4DamageOpts(c,squares,onlyFoe){
  const out=[],cb=c.combat;if(!f4SlotOk(c))return out;const fs=pbFoes(c).filter(f=>!onlyFoe||f===onlyFoe);if(!fs.length)return out;
  const here=squares[0],safe=squares.filter(s=>!s.here&&!s.prov.length&&!pbEngaged(c,s)).sort(pbSq).slice(0,24);
  ['Scorching Ray','Acid Arrow'].forEach(n=>{const raw=f4Ready(c,n);if(!raw)return;let best=null;
    [here].concat(safe).forEach(sq=>{const inR=fs.filter(f=>pbAt(c,sq.x,sq.y,()=>f4InR(c,f,n)));if(!inR.length)return;
      const f=pbWeakest(inR),dis=pbEngaged(c,sq),hitp=dis?0.45:0.65;let tids=[f.id],ed;
      if(n==='Scorching Ray'){const g=inR.filter(x=>x!==f).sort((a,b)=>a.hp-b.hp)[0];if(f.hp<=7&&g)tids=[g.id,f.id];ed=3*7*hitp}else ed=15*hitp+5*(1-hitp);
      const score=ed-(sq.here?0:0.3)-sq.prov.length*5;if(!best||score>best.score)best={sq,tids,score}});
    if(best)out.push({lv:2,score:best.score,plan:{steps:pbMv(best.sq).concat([{t:'f4',raw,lv:2,tids:best.tids}]),label:pbWhere(best.sq)+'cast '+n+' at '+best.tids.map(id=>cbFoe(c,id).name).join(', ')+' (2nd-level slot)'}})});
  return out;
}
(function(){
  /* plans can hold 2nd-level spell steps: {t:'f4', raw, lv, tids, aids, area, pt, opt, wpn} */
  const ex=pbExec;
  pbExec=function(c,plan){
    if(!plan||!(plan.steps||[]).some(s=>s.t==='f4'))return ex.apply(this,arguments);
    for(const s of plan.steps){
      if(!c.combat||c.state.death.dead||!cbCanAct(c))break;
      if(s.t!=='f4'){ex.call(this,c,{steps:[s]});continue}
      const was=FX.src;FX.src='You';let e;try{F3.opt={lv:s.lv,aids:s.aids,area:s.area};F4.o={pt:s.pt,opt:s.opt,wpn:s.wpn};e=cbCast(c,s.raw,s.tids||[])}finally{F3.opt=null;F4.o=null;FX.src=was;if(c.combat){cbMapFalls(c);fxSync(c)}}
      if(e){if(c.combat)c.combat.events.push('could not: '+e);break}
    }
  };
  const so=pbSpellOpts;pbSpellOpts=function(c,squares,onlyFoe){return so.apply(this,arguments).concat(f4DamageOpts(c,squares,onlyFoe))};
  const ap=pbActPlan;
  pbActPlan=function(c,onlyFoe){
    const cb=c.combat;
    if(!onlyFoe&&cb&&c.character.spellcasting&&!cb.pc.act&&cbCanAct(c)){
      const r=f4RestorePlan(c);if(r)return r;
      if(typeof f3AreaPlan==='function'){const a=f3AreaPlan(c);if(a)return a}
      const k=f4ControlPlan(c);if(k)return k}
    return ap.apply(this,arguments);
  };
  /* buffs: after Bless, Heroism and Shield of Faith come Barkskin (on the hero closest to the enemies) and Blur (yourself) */
  const bp=f3BuffPlan;
  f3BuffPlan=function(c,bonus){
    const r=bp.apply(this,arguments);if(r||bonus)return r;const cb=c.combat;if(cb.conc||!f4SlotOk(c)||!f3Close(c,40))return null;const me=f3Me(c),P=mapTok(c,'pc');
    let raw=f4Ready(c,'Barkskin');if(raw){const t=f4Front(c).map(x=>x.id).find(id=>(id===me||(mapDist(P,f3HeroPos(c,id))<=5&&!f3AllyBlocked(c,id)))&&f4On(c,id,()=>cbAC(c))<16);if(t)return {steps:[{t:'f4',raw,lv:2,aids:[t]}],label:'Cast Barkskin on '+(t===me?'yourself':f3HeroName(c,t))}}
    raw=f4Ready(c,'Blur');if(raw&&f3Close(c,30))return {steps:[{t:'f4',raw,lv:2}],label:'Cast Blur'};
    return null;
  };
  /* before acting: Misty Step away when hurt and next to an enemy; Heat Metal again; Flame Blade strikes */
  const ar=pbAutoRules;
  pbAutoRules=function(c){
    const cb=c.combat;if(!cb||!cbCanAct(c))return ar.apply(this,arguments);const pc=cb.pc,st=c.state;
    if(!pc.bonus&&!pc.leveledAction&&st.hp<=st.hpMax/2&&pbFoes(c).some(f=>!cbHelpless(f)&&mapD(c,'pc',f.id)<=5)){const raw=f4Ready(c,'Misty Step'),sq=raw&&f4EscapeSq(c);
      if(sq&&sq.d>=15){pbExec(c,{steps:[{t:'f4',raw,lv:2,pt:{x:sq.x,y:sq.y}}]})}}
    if(c.combat&&!pc.bonus&&cb.conc&&cb.conc.spell==='Heat Metal'&&!pc.heatCast){const me=f3Me(c),f=cb.foes.find(x=>cbActive(x)&&x.fx.heated&&x.fx.heated.by===me);if(f&&(f.fx.heated.armor||f.fx.heated.held))f2Do(c,'heat')}
    if(c.combat&&!pc.act&&cb.fx.fblade&&cbCanAct(c)){const pi=f4Pseudo('Flame Blade','atk','melee'),f=pbWeakest(cb.foes.filter(f=>cbActive(f)&&!(cbSpellEx(c,f,pi)||{}).err));if(f)f2Do(c,'fblade:'+f.id)}
    return ar.apply(this,arguments);
  };
  /* Auto with AI: every castable 2nd-level combat spell, with a sensible target */
  const po=pbOptions;
  pbOptions=function(c){
    let out=po.apply(this,arguments);const cb=c.combat;if(!c.character.spellcasting)return out;
    out=out.filter(o=>!(o.steps||[]).some(s=>s.t==='f3'&&dmSpellInfo(s.raw).k==='f4'&&f3Base(s.raw)!=='Shatter')).slice(0,12);
    const add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};
    const me=f3Me(c),P=mapTok(c,'pc'),fr=f4Front(c),touch=id=>id===me||(mapDist(P,f3HeroPos(c,id))<=5&&!f3AllyBlocked(c,id)),nm=id=>id===me?'yourself':f3HeroName(c,id);
    const st1=(n,steps,label)=>{const raw=f4Ready(c,n);if(!raw)return;if(['Scorching Ray','Acid Arrow','Shatter'].includes(n)&&out.some(o=>(o.steps||[]).some(s=>s.raw===raw)))return;steps[0].raw=raw;steps[0].t='f4';steps[0].lv=2;add(steps,label)};
    const foe=(n,ok)=>f4Toughest(cb.foes.filter(f=>f4InR(c,f,n)&&(!ok||ok(f))));
    if(!cb.pc.act){
      let f=pbWeakest(cb.foes.filter(f=>f4InR(c,f,'Scorching Ray')));if(f)st1('Scorching Ray',[{tids:[f.id]}],'Cast Scorching Ray (3 rays) at '+f.name);
      f=pbWeakest(cb.foes.filter(f=>f4InR(c,f,'Acid Arrow')));if(f)st1('Acid Arrow',[{tids:[f.id]}],'Cast Acid Arrow at '+f.name);
      f=foe('Ray of Enfeeblement',x=>MON[x.key].atk.some(a=>f4StrAtk(x,a)));if(f)st1('Ray of Enfeeblement',[{tids:[f.id]}],'Cast Ray of Enfeeblement at '+f.name+' (concentration)');
      f=foe('Hold Person',x=>MON[x.key].type==='humanoid'&&!cbHelpless(x));if(f)st1('Hold Person',[{tids:[f.id]}],'Cast Hold Person on '+f.name+' (concentration)');
      f=foe('Blindness/Deafness',x=>!x.cond.includes('blinded'));if(f)st1('Blindness/Deafness',[{tids:[f.id],opt:'blind'}],'Cast Blindness on '+f.name);
      f=foe('Heat Metal',x=>!!f4MetalOf(x));if(f)st1('Heat Metal',[{tids:[f.id]}],'Cast Heat Metal on '+f.name+'’s '+f4MetalOf(f).obj+' (concentration)');
      f=foe('Enlarge/Reduce');if(f)st1('Enlarge/Reduce',[{tids:[f.id],opt:'reduce'}],'Cast Reduce on '+f.name+' (concentration)');
      const b=f4Ready(c,'Shatter')&&f3BestArea(c,f4Raw(c,'Shatter'),2);if(b&&b.n>0)st1('Shatter',[{area:b.a}],'Cast Shatter hitting '+b.foes.map(f=>f.name).join(', ')+(b.heroes?' and '+b.heroes+' of your allies (friendly fire!)':''));
      const low=f3HeroIds(c).filter(id=>id===me||mapDist(P,f3HeroPos(c,id))<=30).filter(id=>f4On(c,id,()=>!c.state.aid)).sort((a,b)=>f4On(c,a,()=>c.state.hp)-f4On(c,b,()=>c.state.hp)).slice(0,3);if(low.length)st1('Aid',[{aids:low}],'Cast Aid on '+low.map(nm).join(', '));
      const sick=f3HeroIds(c).find(id=>touch(id)&&f4On(c,id,()=>f4Restore(c,true)));if(sick)st1('Lesser Restoration',[{aids:[sick]}],'Cast Lesser Restoration on '+nm(sick));
      const front=fr.map(x=>x.id).find(touch);
      if(front){st1('Barkskin',[{aids:[front]}],'Cast Barkskin on '+nm(front)+' (concentration)');st1('Enhance Ability',[{aids:[front],opt:'con'}],'Cast Enhance Ability (Bear’s Endurance) on '+nm(front)+' (concentration)');st1('Enlarge/Reduce',[{aids:[front],opt:'enlarge'}],'Cast Enlarge on '+nm(front)+' (concentration)');
        const wb=fr.map(x=>x.id).find(id=>id!==me&&touch(id));if(wb)st1('Warding Bond',[{aids:[wb]}],'Cast Warding Bond on '+nm(wb))}
      st1('Invisibility',[{aids:[me]}],'Cast Invisibility on yourself (concentration)');
      st1('Blur',[{}],'Cast Blur (concentration)');st1('Pass without Trace',[{}],'Cast Pass without Trace (concentration)');
    }
    if(!cb.pc.bonus){
      const sq=f4Ready(c,'Misty Step')&&f4EscapeSq(c);if(sq)st1('Misty Step',[{pt:{x:sq.x,y:sq.y}}],'Misty Step to '+mapName(sq.x,sq.y)+' ('+sq.d+' ft from the nearest enemy)');
      st1('Flame Blade',[{}],'Cast Flame Blade (bonus action, concentration)');
      const mw=fr.map(x=>x.id).find(id=>touch(id)&&f4On(c,id,()=>f4Wpn(c,'')));if(mw)st1('Magic Weapon',[{aids:[mw],wpn:f4On(c,mw,()=>f4Wpn(c,''))}],'Cast Magic Weapon on '+(mw===me?'your':f3HeroName(c,mw)+'’s')+' '+f4On(c,mw,()=>f4Wpn(c,''))+' (concentration)');
    }
    if(cb.fx.fblade&&!cb.pc.act){const pi=f4Pseudo('Flame Blade','atk','melee');cb.foes.filter(f=>cbActive(f)&&!(cbSpellEx(c,f,pi)||{}).err).forEach(f=>add([{t:'f2',k:'fblade:'+f.id}],'Strike '+f.name+' with Flame Blade'))}
    if(cb.conc&&cb.conc.spell==='Heat Metal'&&!cb.pc.bonus&&!cb.pc.heatCast){const f=cb.foes.find(x=>cbActive(x)&&x.fx.heated&&x.fx.heated.by===me);if(f&&(f.fx.heated.armor||f.fx.heated.held))add([{t:'f2',k:'heat'}],'Burn '+f.name+' again with Heat Metal (bonus action)')}
    out=out.slice(0,24);out.forEach((o,i)=>{o.id='A'+(i+1)});return out;
  };
})();
HELP.pbauto.h+='<p><b>2nd-level spells (Auto with rules)</b>, never in trivial fights, and a healer keeps their last slot:</p><ul><li>Lesser Restoration on an ally within reach who is paralyzed or blinded, first.</li><li>Shatter is one of the area spells (two or more enemies inside, no ally).</li><li>Hold Person on the toughest humanoid enemy (8 HP or more) when not concentrating; otherwise Blindness on the toughest enemy (10 HP or more) that is not blinded and has no blindsight.</li><li>Scorching Ray and Acid Arrow join the single-target spells, scored like the others.</li><li>Barkskin on the hero closest to the enemies (if their AC is under 16), then Blur, after Bless, Heroism and Shield of Faith.</li><li>Misty Step (bonus action) away from enemies when at half HP or less with an enemy next to you.</li><li>While active: Heat Metal burns again each turn (bonus action), and Flame Blade strikes an enemy within 5 ft.</li><li>Not used by Auto with rules: Aid, Warding Bond, Enhance Ability, Enlarge/Reduce, Invisibility, Magic Weapon, Pass without Trace, Ray of Enfeeblement, Heat Metal and Flame Blade (casting them). Auto with AI can choose every one of them.</li></ul>';
/* ---------- the Dungeon Master: bonds, Aid and 2nd-level effects ---------- */
(function(){
  const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);const cb=c.combat;if(!cb)return t;const L=[];
    f3HeroIds(c).forEach(id=>{const fx=f3HFx(c,id),s=id==='_'?c.state:pbSt(c,id);if(fx.wbond)L.push(f3HeroName(c,id)+' has Warding Bond from '+f3HeroName(c,fx.wbond));if(s&&s.aid)L.push(f3HeroName(c,id)+' has Aid (+'+s.aid+' max HP)');
      ['blur','pwt','fblade','bark','invis4','enh','mweap','enl'].forEach(k=>{if(fx[k]&&!f3Links(c).some(x=>x.to===id&&x.k===k))L.push(f3HeroName(c,id)+' has '+EFX[k].n)})});
    if(!L.length)return t;return t?t+'; '+L.join('; '):'SPELLS (tracked by the app; describe them, never change them): '+L.join('; ')};
})();
