/* ===================== PARTY COMBAT: Auto with rules, Auto with AI =====================
   Auto heroes use exactly the same actions a player would (move, attack, cast, features); the app rolls everything.
   Auto with rules (no AI, predictable), in order:
   (a) heal an ally who is down or under half HP, if this hero can heal (the most needy first);
   (b) attack the weakest enemy in reach; (c) otherwise move toward the nearest enemy and attack if possible;
   (d) ranged heroes keep their distance when they can and shoot; (e) casters use their best damage spell
   while they have slots (healers keep their last slot for healing), otherwise a cantrip;
   (f) Rage when enemies are close, Second Wind under half HP, Sneak Attack when its condition is met.
   Auto with AI: the app lists every valid option; the AI picks one with a reason; the app checks and runs it.
   If the AI fails or answers with something invalid, Auto with rules decides that turn. */

const PB_CASTERS=['Bard','Cleric','Druid','Sorcerer','Warlock','Wizard'];
function pbAvg(dice){const m=String(dice||'').match(/^(\d+)d(\d+)([+-]\d+)?$/);if(!m)return +dice||0;return +m[1]*(+m[2]+1)/2+(m[3]?+m[3]:0)}
function pbFoes(c){return c.combat.foes.filter(f=>cbActive(f))}
function pbAt(c,x,y,fn){const M=c.combat.map;if(!M)return fn();const w={x:M.pc.x,y:M.pc.y};M.pc.x=x;M.pc.y=y;try{return fn()}finally{M.pc.x=w.x;M.pc.y=w.y}}
function pbSquares(c){
  const M=c.combat.map;if(!M)return [{x:0,y:0,cost:0,prov:[],here:true}];
  const out=[{x:M.pc.x,y:M.pc.y,cost:0,prov:[],here:true}];if(!cbCanAct(c))return out;
  const o=cbMapPcOptions(c);Object.keys(o).forEach(k=>{k=+k;out.push({x:k%M.w,y:(k/M.w)|0,cost:o[k].cost,prov:o[k].prov})});return out;
}
function pbWeapons(c){return (c.character.attacks||[]).map(a=>cbWeapon(c,a.name)).filter(Boolean)}
function pbEd(w){return pbAvg(w.dice)}
function pbDistTo(s,f){return mapDist({x:s.x,y:s.y,alt:0},{x:f.x,y:f.y,alt:f.alt||0})}
function pbEngaged(c,s){return pbFoes(c).some(f=>!cbHelpless(f)&&pbDistTo(s,f)<=5)}
function pbWeakest(list){return list.slice().sort((a,b)=>a.hp-b.hp||a.id.localeCompare(b.id))[0]}
function pbOkW(c,s,f,w,melee){return pbAt(c,s.x,s.y,()=>{const ex=cbAtkEx(c,f,w);if(!ex)return {d:0};if(ex.err)return null;if(melee&&ex.ranged)return null;if(!melee&&!ex.ranged)return null;return {d:ex.dis.length}})}
function pbSq(a,b){return a.prov.length-b.prov.length||a.cost-b.cost}
function pbMv(s){return s.here?[]:[{t:'move',x:s.x,y:s.y}]}
function pbWhere(s){return s.here?'':'Move to '+mapName(s.x,s.y)+(s.prov.length?' (opportunity attack from '+s.prov.join(', ')+')':'')+' and '}

/* ---------- (a) healing ---------- */
function pbNeedy(c){
  const out=pbFighters(c).filter(h=>{const s=pbSt(c,h);return !pbDead(s)&&s.hp<s.hpMax&&(s.hp===0||s.hp<s.hpMax/2)});
  const rank=h=>{const s=pbSt(c,h);return s.hp===0?(s.death.stable?1:0):2+s.hp/s.hpMax};
  return out.sort((a,b)=>rank(a)-rank(b));
}
function pbHealPlan(c,bonusOnly){
  const cb=c.combat,F=dmFeat(c),me=cb.mount,ways=[];
  cbSpellList(c).forEach(s=>{const i=dmSpellInfo(s.raw);if(i.k!=='heal')return;if(bonusOnly&&i.t!=='bonus')return;if(cbCastCheck(c,s.raw).err)return;ways.push({k:'spell',raw:s.raw,name:i.name,bonus:i.t==='bonus',rg:PB_HEAL_RG[i.name]||5})});
  if(!bonusOnly&&cbCls(c)==='Paladin'&&F.loh>0&&!cb.pc.act)ways.push({k:'loh',name:'Lay on Hands',rg:5});
  if(!ways.length)return null;
  ways.sort((a,b)=>(b.bonus?1:0)-(a.bonus?1:0));
  const sq=pbSquares(c);
  for(const t of pbNeedy(c)){
    const tp=mapTok(c,t),tn=pbName(c,t);
    for(const w of ways){
      if(t===me&&w.k==='loh'&&c.state.hp===0)continue;
      let s=null;
      if(t===me)s=sq[0];else s=sq.filter(x=>mapDist({x:x.x,y:x.y,alt:0},tp)<=w.rg&&(w.k!=='spell'||!cb.map||mapCoverAt(cb.map,{x:x.x,y:x.y,alt:0},tp).lvl<3)).sort(pbSq)[0];
      if(!s)continue;
      const step=w.k==='loh'?{t:'loh',to:t}:{t:'heal',raw:w.raw,to:t};
      return {steps:pbMv(s).concat([step]),bonus:!!w.bonus,label:pbWhere(s)+(w.k==='loh'?'use Lay on Hands on ':'cast '+w.name+' on ')+(t===me?'yourself':tn)+' ('+(pbSt(c,t).hp===0?'down':pbSt(c,t).hp+'/'+pbSt(c,t).hpMax+' HP')+')'};
    }
  }
  return null;
}

/* ---------- (b)-(e) the main action ---------- */
function pbDamageSpells(c){
  const cb=c.combat,st=c.state,healer=cbSpellList(c).some(s=>dmSpellInfo(s.raw).k==='heal'),left=st.slots?st.slots.max-st.slots.used:0;
  return cbSpellList(c).map(s=>({s,i:Object.assign(dmSpellInfo(s.raw),{raw:s.raw})})).filter(x=>{
    const i=x.i;if(!((i.k==='atk'||i.k==='save')&&i.d)&&i.k!=='missile')return false;if(i.t==='reaction')return false;
    const lv=i.l!=null?i.l:x.s.lv;if(lv>0&&(left<=0||(healer&&left<=1)))return false;
    return !cbCastCheck(c,x.s.raw).err;
  });
}
function pbSpellOpts(c,squares,onlyFoe){
  const out=[],fs=pbFoes(c).filter(f=>!onlyFoe||f===onlyFoe);if(!fs.length)return out;
  const here=squares[0],safe=squares.filter(s=>!s.here&&!s.prov.length&&!pbEngaged(c,s)).sort(pbSq).slice(0,24);
  pbDamageSpells(c).forEach(({s,i})=>{
    const lv=i.l!=null?i.l:s.lv,cands=[here].concat(i.k==='atk'&&i.r==='melee'?[]:safe);
    let best=null;
    cands.forEach(sq=>{
      const inR=fs.filter(f=>pbAt(c,sq.x,sq.y,()=>{const e=cbSpellEx(c,f,i);return !e||!e.err}));if(!inR.length)return;
      let tids,ed;
      if(i.k==='missile'){const f=pbWeakest(inR);tids=[f.id];ed=10.5}
      else if(i.k==='save'){const n=i.multi||1,ts=inR.slice().sort((a,b)=>a.hp-b.hp).slice(0,n);tids=ts.map(f=>f.id);ed=pbAvg(i.d)*(i.half?0.75:0.6)*ts.length}
      else{const f=pbWeakest(inR);tids=[f.id];const dis=i.r==='ranged'&&pbEngaged(c,sq);ed=pbAvg(i.d)*(dis?0.45:0.65)}
      const score=ed-(sq.here?0:0.3)-sq.prov.length*5;
      if(!best||score>best.score)best={sq,tids,ed,score};
    });
    if(best)out.push({lv,score:best.score,plan:{steps:pbMv(best.sq).concat([{t:'spell',raw:s.raw,tids:best.tids}]),label:pbWhere(best.sq)+'cast '+i.name+' at '+best.tids.map(id=>cbFoe(c,id).name).join(', ')+(lv>0?' (1st-level slot)':' (cantrip)')}});
  });
  return out;
}
function pbBestSpell(c,squares){
  const o=pbSpellOpts(c,squares);if(!o.length)return null;
  const lv=o.filter(x=>x.lv>0).sort((a,b)=>b.score-a.score),ca=o.filter(x=>x.lv===0).sort((a,b)=>b.score-a.score);
  return (lv[0]||ca[0]).plan;
}
function pbMeleeTo(c,w,squares,f){
  const here=squares[0];
  if(pbOkW(c,here,f,w,true))return {steps:[{t:'atk',w:w.name,tid:f.id}],label:'Attack '+f.name+' with '+w.name+' ('+f.hp+'/'+f.max+' HP)'};
  const s=squares.filter(s=>!s.here&&pbOkW(c,s,f,w,true)).sort(pbSq)[0];
  return s?{steps:pbMv(s).concat([{t:'atk',w:w.name,tid:f.id}]),label:pbWhere(s)+'attack '+f.name+' with '+w.name+' ('+f.hp+'/'+f.max+' HP)'}:null;
}
function pbRangedTo(c,w,squares,f,engagedOk){
  const here=squares[0],eh=pbEngaged(c,here),r0=pbOkW(c,here,f,w,false);
  if(r0&&(!eh||engagedOk)&&(r0.d===0||engagedOk))return {steps:[{t:'atk',w:w.name,tid:f.id}],label:'Shoot '+f.name+' with '+w.name+(r0.d?' (disadvantage)':'')};
  const s=squares.filter(s=>!s.here&&!s.prov.length&&!pbEngaged(c,s)).map(s=>({s,r:pbOkW(c,s,f,w,false)})).filter(x=>x.r).sort((a,b)=>a.r.d-b.r.d||pbSq(a.s,b.s))[0];
  if(s)return {steps:pbMv(s.s).concat([{t:'atk',w:w.name,tid:f.id}]),label:pbWhere(s.s)+'shoot '+f.name+' with '+w.name+(s.r.d?' (disadvantage)':'')};
  if(r0)return {steps:[{t:'atk',w:w.name,tid:f.id}],label:'Shoot '+f.name+' with '+w.name+(r0.d?' (disadvantage)':'')};
  return null;
}
function pbApproach(c,squares,f,keepAway){
  const ok=squares.filter(s=>!s.here&&(!keepAway||pbDistTo(s,f)>5));
  const s=ok.sort((a,b)=>pbDistTo(a,f)-pbDistTo(b,f)||pbSq(a,b))[0];
  const steps=s&&pbDistTo(s,f)<pbDistTo(squares[0],f)?pbMv(s):[];
  steps.push({t:'dashTo',tid:f.id,keep:!!keepAway});
  return {steps,label:(s?'Move toward ':'Dash toward ')+f.name+(keepAway?', keeping a safe distance':'')};
}
function pbRole(c){
  const W=pbWeapons(c),thrown=w=>/thrown/.test(((WEAP[String(w.name).toLowerCase()]||{}).props)||''),melee=W.filter(w=>!w.ranged&&w.name!=='Unarmed Strike'),ranged=W.filter(w=>w.ranged||thrown(w));
  const bm=melee.sort((a,b)=>pbEd(b)-pbEd(a))[0]||W.find(w=>w.unarmed),br=ranged.sort((a,b)=>pbEd(b)-pbEd(a))[0]||null;
  const caster=PB_CASTERS.includes(cbCls(c))&&pbDamageSpells(c).length>0;
  const isRanged=caster||(!!br&&(!bm||bm.unarmed||pbEd(br)>=pbEd(bm)-0.5)&&cbCls(c)!=='Barbarian');
  return {bm,br,caster,isRanged};
}
function pbActPlan(c,onlyFoe){
  const cb=c.combat;if(cb.pc.act||!cbCanAct(c))return null;
  const fs=pbFoes(c).filter(f=>!onlyFoe||f===onlyFoe);if(!fs.length)return null;
  const R=pbRole(c),sq=pbSquares(c),here=sq[0],eng=pbEngaged(c,here);
  if(R.caster&&!onlyFoe){const p=pbBestSpell(c,sq);if(p)return p}
  const meleeFirst=!R.isRanged||(eng&&R.bm&&!R.bm.unarmed&&(!R.br||pbEd(R.bm)>=pbEd(R.br)*0.7));
  if(meleeFirst&&R.bm){
    const inReach=fs.filter(f=>pbOkW(c,here,f,R.bm,true));
    if(inReach.length){const f=pbWeakest(inReach);return {steps:[{t:'atk',w:R.bm.name,tid:f.id}],label:'Attack '+f.name+' with '+R.bm.name+' ('+f.hp+'/'+f.max+' HP)'}}
    const byNear=fs.slice().sort((a,b)=>pbDistTo(here,a)-pbDistTo(here,b));
    for(const f of byNear){const p=pbMeleeTo(c,R.bm,sq,f);if(p)return p}
    if(R.br){for(const f of fs.slice().sort((a,b)=>a.hp-b.hp)){const p=pbRangedTo(c,R.br,sq,f,true);if(p)return p}}
    return pbApproach(c,sq,byNear[0],false);
  }
  if(R.br){
    const order=fs.slice().sort((a,b)=>a.hp-b.hp);
    for(const f of order){const p=pbRangedTo(c,R.br,sq,f,false);if(p)return p}
    for(const f of order){const p=pbRangedTo(c,R.br,sq,f,true);if(p)return p}
  }
  if(R.caster){const p=pbBestSpell(c,sq);if(p)return p}
  if(R.bm){const inReach=fs.filter(f=>pbOkW(c,here,f,R.bm,true));if(inReach.length){const f=pbWeakest(inReach);return {steps:[{t:'atk',w:R.bm.name,tid:f.id}],label:'Attack '+f.name+' with '+R.bm.name}}}
  const near=fs.slice().sort((a,b)=>pbDistTo(here,a)-pbDistTo(here,b))[0];
  if(R.isRanged&&!R.br&&!pbDamageSpells(c).some(x=>x.i.r!=='melee'))return {steps:[{t:'simple',v:'dodge'}],label:'Hold back and take the Dodge action'};
  return near?pbApproach(c,sq,near,R.isRanged):{steps:[{t:'simple',v:'dodge'}],label:'Take the Dodge action'};
}
/* Dash, then move again toward the target (keeping a safe distance for ranged heroes) */
function pbDashTo(c,s){
  const cb=c.combat,f=cbFoe(c,s.tid);if(!f||!cbActive(f))return '';
  if(!cb.pc.act){const e=cbSimple(c,'dash');if(e)return e}
  const sq=pbSquares(c),here=sq[0];
  const ok=sq.filter(x=>!x.here&&(!s.keep||pbDistTo(x,f)>5)&&!x.prov.length).sort((a,b)=>pbDistTo(a,f)-pbDistTo(b,f)||pbSq(a,b))[0];
  if(ok&&pbDistTo(ok,f)<pbDistTo(here,f))return cbMapPcMove(c,ok.x,ok.y);
  return '';
}
function pbBonusAfter(c){
  const cb=c.combat;if(!cb||cb.pc.bonus||!cbCanAct(c))return;
  const h=pbHealPlan(c,true);if(h&&!h.steps.some(s=>s.t==='move')){pbExec(c,h);if(!c.combat||cb.pc.bonus)return}
  for(const b of cbBonusAttacks(c)){
    for(const n of b.weapons){const w=cbWeapon(c,n);if(!w)continue;const sq=pbSquares(c)[0],ts=pbFoes(c).filter(f=>pbOkW(c,sq,f,w,!w.ranged));
      if(ts.length){pbExec(c,{steps:[{t:'atk',w:n,tid:pbWeakest(ts).id,kind:b.kind}]});return}}
  }
}
function pbExec(c,plan){
  const cb=c.combat;if(!cb||!plan)return;
  const was=FX.src;FX.src='You';
  try{
    for(const s of plan.steps||[]){
      if(!c.combat||c.state.death.dead||!cbCanAct(c))break;
      let err='';
      switch(s.t){
        case 'stand':err=cbMove(c,0,true);break;
        case 'feat':err=cbFeature(c,s.v);break;
        case 'move':err=cbMapPcMove(c,s.x,s.y);break;
        case 'atk':err=cbAttack(c,s.w,s.tid,'normal',s.kind||'action');break;
        case 'spell':err=cbCast(c,s.raw,s.tids||[]);break;
        case 'heal':PBX.healTo=s.to&&s.to!==cb.mount?s.to:null;err=cbCast(c,s.raw,[]);PBX.healTo=null;break;
        case 'loh':err=pbLayOnHands(c,s.to);break;
        case 'simple':err=cbSimple(c,s.v);break;
        case 'dashTo':err=pbDashTo(c,s);break;
      }
      if(c.combat&&c.combat.map)cbMapFalls(c);
      if(err){cb.events.push('could not: '+err);break}
      if(!c.combat||!c.combat.foes.some(cbActive))break;
    }
  }finally{FX.src=was;if(c.combat)fxSync(c)}
}
function pbAlive(c){return !!(c.combat&&c.combat.foes.some(cbActive)&&!c.state.death.dead&&cbCanAct(c))}
function pbAutoRules(c){
  const cb=c.combat,F=dmFeat(c),st=c.state,pre=[];
  if(st.cond.includes('prone')&&cbMoveLeft(c)>=Math.ceil(cbSpeed(c)/2))pre.push({t:'stand'});
  if(cbCls(c)==='Fighter'&&F.secondWind&&st.hp>0&&st.hp<st.hpMax/2)pre.push({t:'feat',v:'secondwind'});
  if(pre.length)pbExec(c,{steps:pre});
  if(!pbAlive(c))return;
  const h=pbHealPlan(c);if(h)pbExec(c,h);
  if(!pbAlive(c))return;
  if(cbCls(c)==='Barbarian'&&!cb.fx.rage&&F.rage>0&&!cb.pc.bonus&&pbFoes(c).some(f=>mapD(c,'pc',f.id)<=cbMoveLeft(c)+5))pbExec(c,{steps:[{t:'feat',v:'rage'}]});
  if(!pbAlive(c))return;
  if(!cb.pc.act){const a=pbActPlan(c);if(a)pbExec(c,a)}
  if(!pbAlive(c))return;
  pbBonusAfter(c);
}

/* ---------- running an auto turn (from the loop, or when the pacing timer fires) ---------- */
function pbAutoGo(c,inLoop){
  const cb=c.combat;if(!cb)return;
  const id=cb.autoHold?cb.autoHold.id:cb.hero;cb.autoHold=null;if(!id)return;
  pbMount(c,id);
  if(pbTurnCtl(c,id)==='manual'){if(c.state.hp===0&&!c.state.death.dead&&!c.state.death.stable)cb.dsave=true;return 'wait'}
  const st=c.state;
  if(st.hp===0&&!st.death.dead){const r=pbDeathSave(c);if(r!=='up'){pbEndTurn(c,inLoop);return}}
  if(!cbCanAct(c)){cbLog(c,'Your turn: you cannot act ('+(st.cond.filter(x=>['incapacitated','stunned','paralyzed','unconscious','petrified'].includes(x)).join(', ')||'helpless')+').');pbEndTurn(c,inLoop);return}
  if(pbTurnCtl(c,id)==='auto_ai'&&DM.fn&&DM.ai==='on'){cb.aiWait={id};pbAiTurn(c,id);return 'wait'}
  pbAutoRules(c);
  if(!c.combat)return;
  pbEndTurn(c,inLoop);
}

/* ---------- Auto with AI: the app lists the valid options, the AI picks one ---------- */
function pbOptions(c){
  const out=[],add=p=>{if(!p||!p.steps||!p.steps.length)return;const key=JSON.stringify(p.steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps:p.steps,label:p.label})};
  const cb=c.combat;
  add(pbHealPlan(c));
  if(!cb.pc.act){
    add(pbActPlan(c));
    const R=pbRole(c),sq=pbSquares(c);
    pbFoes(c).slice().sort((a,b)=>a.hp-b.hp).forEach(f=>{if(R.bm&&!R.bm.unarmed)add(pbMeleeTo(c,R.bm,sq,f));if(R.br)add(pbRangedTo(c,R.br,sq,f,true))});
    pbSpellOpts(c,sq).sort((a,b)=>b.score-a.score).slice(0,3).forEach(x=>add(x.plan));
    if(pbEngaged(c,sq[0])){const far=sq.filter(s=>!s.here).sort((a,b)=>Math.min(...pbFoes(c).map(f=>pbDistTo(b,f)))-Math.min(...pbFoes(c).map(f=>pbDistTo(a,f))))[0];
      if(far)add({steps:[{t:'simple',v:'disengage'},{t:'move',x:far.x,y:far.y}],label:'Disengage and fall back to '+mapName(far.x,far.y)})}
    add({steps:[{t:'simple',v:'dodge'}],label:'Take the Dodge action (attacks against you have disadvantage)'});
  }
  return out.slice(0,8);
}
function pbAiPrompt(c,id,opts){
  const ch=c.character,st=c.state,F=dmFeat(c);
  const res=[];if(st.slots)res.push('spell slots '+(st.slots.max-st.slots.used)+'/'+st.slots.max);if(cbCls(c)==='Barbarian')res.push('rages '+F.rage);if(cbCls(c)==='Fighter')res.push('Second Wind '+(F.secondWind?'ready':'used'));if(cbCls(c)==='Paladin')res.push('Lay on Hands pool '+F.loh);
  return 'You choose ONE action for '+ch.name+', a level '+(ch.level||1)+' '+ch.race+' '+ch.class+', on their turn in a Dungeons & Dragons 5th Edition fight (SRD 5.1). The app has already listed every valid option and it rolls every die and applies every rule: you only choose. Choose what is smartest for the whole party: get fallen allies back up, finish badly wounded enemies, keep fragile heroes out of melee, avoid needless opportunity attacks.\n'+
    'Reply with ONLY a JSON object: {"choice":"A1","reason":"one short line"}\n\n'+
    'BATTLE (owned by the app):\n'+pbStateText(c,{})+'\n\n'+ch.name+': HP '+st.hp+'/'+st.hpMax+', AC '+cbAC(c)+(res.length?', '+res.join(', '):'')+'.\n\nOPTIONS:\n'+opts.map(o=>o.id+': '+o.label).join('\n');
}
async function pbAiTurn(c,id){
  const cb=c.combat,req=++PBX.aiReq;PBX.aiFor=id;
  const opts=pbOptions(c);let pick=null,reason='',asked=false;
  if(opts.length>1){
    asked=true;
    try{const o=await DM.fn.json(pbAiPrompt(c,id,opts),{cache:false});
      if(o&&typeof o==='object'){const ch=String(o.choice||'').trim().toUpperCase();pick=opts.find(x=>x.id===ch)||null;reason=dmClean(o.reason,140)}}catch(e){pick=null}
  }
  if(PBX.aiReq!==req||DM.cur!==c||c.combat!==cb||!cb.aiWait||cb.aiWait.id!==id)return;
  PBX.aiFor=null;cb.aiWait=null;pbMount(c,id);
  if(pbTurnCtl(c,id)==='manual'){dmSave();render(false);return}
  if(pick)dmLog('sys',pbName(c,id)+' (Auto with AI) chooses: '+pick.label+(reason?'. Why: '+reason.replace(/[.!\s]+$/,''):'')+'.');
  else if(asked)dmLog('sys',pbName(c,id)+' (Auto with AI): the AI gave no valid choice, so Auto with rules decides this turn.');
  if(pick){pbExec(c,{steps:pick.steps});if(pbAlive(c)){if(!c.combat.pc.act){const a=pbActPlan(c);if(a)pbExec(c,a)}if(pbAlive(c))pbBonusAfter(c)}}
  else pbAutoRules(c);
  if(c.combat)pbEndTurn(c);
  dmSave();render(false);
}
