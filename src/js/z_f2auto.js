/* ===== LEVELING part 2a: Auto with rules, Auto with AI, and what the Dungeon Master is told ===== */
function f2Do(c,k,ds){const was=FX.src;FX.src='You';let e;try{e=f2Use(c,k,ds)}finally{FX.src=was;if(c.combat)fxSync(c)}if(e&&c.combat)c.combat.events.push('could not: '+e);return e}
function f2Engaged(c){return pbFoes(c).some(f=>!cbHelpless(f)&&mapD(c,'pc',f.id)<=5)}
(function(){
  /* plans can hold feature steps: {t:'f2',k:'surge'} etc. */
  const ex=pbExec;
  pbExec=function(c,plan){
    if(!plan||!(plan.steps||[]).some(s=>s.t==='f2'))return ex.apply(this,arguments);
    for(const s of plan.steps){
      if(!c.combat||c.state.death.dead||!cbCanAct(c))break;
      if(s.t!=='f2'){ex.call(this,c,{steps:[s]});continue}
      if(s.k==='actplan'){const a=pbActPlan(c);if(a)ex.call(this,c,a);continue}
      if(f2Do(c,s.k,s))break;
    }
  };
  const ar=pbAutoRules;
  pbAutoRules=function(c){
    const cb=c.combat;if(!cb)return ar.apply(this,arguments);
    const st=c.state,cls=cbCls(c);
    if(cbCanAct(c)&&!cb.pc.act&&cb.foes.some(cbActive)){
      if(cls==='Cleric'&&f2Has(c,'Channel Divinity: Preserve Life')&&f2Res(c,'cd')>=1){const P=f2PlPlan(c);if(P.out.length>=2||P.out.some(x=>(x.id==='_'?st:pbSt(c,x.id)).hp===0))f2Do(c,'plife')}
      if(!cb.pc.act&&cls==='Cleric'&&f2Has(c,'Channel Divinity: Turn Undead')&&f2Res(c,'cd')>=1&&f2Foes30(c,30,f=>MON[f.key].type==='undead').length>=2)f2Do(c,'turn');
      if(!cb.pc.act&&cls==='Paladin'&&f2Has(c,'Channel Divinity: Turn the Unholy')&&f2Res(c,'cd')>=1&&f2Foes30(c,30,f2Unholy).length>=2)f2Do(c,'unholy');
    }
    if(cls==='Barbarian'&&f2Has(c,'Reckless Attack')&&!cb.pc.attacked&&!cb.pc.act&&cbCanAct(c)){
      const R=pbRole(c),willRage=cb.fx.rage||(dmFeat(c).rage>0&&!cb.pc.bonus);
      if(willRage&&st.hp>st.hpMax/2&&R.bm&&!R.bm.unarmed&&f2StrMelee(c,R.bm)&&pbFoes(c).some(f=>mapD(c,'pc',f.id)<=cbMoveLeft(c)+5))f2Do(c,'reckless');
    }
    return ar.apply(this,arguments);
  };
  /* after the main action: Action Surge, Horde Breaker; then bonus actions: Flurry, Cunning Disengage, (base), Bardic Inspiration */
  const bb=pbBonusAfter;
  pbBonusAfter=function(c){
    const cb=c.combat;if(!cb)return bb.apply(this,arguments);const pc=cb.pc,st=c.state,cls=cbCls(c);
    if(cls==='Fighter'&&f2Has(c,'Action Surge')&&f2Res(c,'surge')>=1&&pc.act&&!pc.surged&&pbAlive(c)){
      const R=pbRole(c),reach=R.bm?cbWReach(R.bm):5;if(pbFoes(c).filter(f=>!cbHelpless(f)&&mapD(c,'pc',f.id)<=reach).length>=2){f2Do(c,'surge');const a=pbActPlan(c);if(a)pbExec(c,a)}}
    if(pc.horde&&!pc.hordeUsed&&pbAlive(c)){const first=cbFoe(c,pc.horde.tid),w=cbWeapon(c,pc.horde.w);
      if(first&&w){const fp={x:first.x,y:first.y,alt:first.alt||0},t=pbFoes(c).filter(f=>f.id!==first.id&&mapDist(fp,{x:f.x,y:f.y,alt:f.alt||0})<=5&&!(cbAtkEx(c,f,w)||{}).err);if(t.length)pbExec(c,{steps:[{t:'atk',w:w.name,tid:pbWeakest(t).id,kind:'horde'}]})}}
    if(!c.combat||!pbAlive(c))return;
    if(!pc.bonus&&cls==='Monk'&&f2Has(c,'Flurry of Blows')&&pc.attackAction&&f2Res(c,'ki')>=1){const adj=pbFoes(c).filter(f=>mapD(c,'pc',f.id)<=5);if(adj.length)pbExec(c,{steps:[{t:'atk',w:'Unarmed Strike',tid:pbWeakest(adj).id,kind:'flurry'}]})}
    if(!c.combat||!pbAlive(c))return;
    if(!pc.bonus&&cls==='Rogue'&&f2Has(c,'Cunning Action')&&st.hp<st.hpMax/2&&f2Engaged(c)){
      if(!f2Do(c,'cdis')){const sq=pbSquares(c).filter(s=>!s.here),far=s=>Math.min(...pbFoes(c).map(f=>pbDistTo(s,f)));const best=sq.sort((a,b)=>far(b)-far(a)||a.cost-b.cost)[0];
        if(best&&far(best)>far(pbSquares(c)[0])){const was=FX.src;FX.src='You';try{cbMapPcMove(c,best.x,best.y)}finally{FX.src=was}}}
    }
    if(!c.combat||!pbAlive(c))return;
    bb.apply(this,arguments);
    if(!c.combat||!cbCanAct(c))return;
    if(!pc.bonus&&cls==='Bard'&&f2Res(c,'bi')>=1&&pbOn(c)){const me=cb.mount,mp=mapTok(c,'pc');
      const al=pbFighters(c).filter(id=>id!==me&&pbConscious(pbSt(c,id))&&!pbSt(c,id).insp&&mapDist(mp,mapTok(c,id))<=60);
      const near=id=>Math.min(...pbFoes(c).map(f=>mapDist(mapTok(c,id),{x:f.x,y:f.y,alt:f.alt||0})));
      al.sort((a,b)=>near(a)-near(b));if(al.length)f2Do(c,'insp',{id:al[0]});}
  };
  /* Auto with AI: features in the list of valid options */
  const po=pbOptions;
  pbOptions=function(c){
    const out=po.apply(this,arguments),cb=c.combat,pc=cb.pc,cls=cbCls(c),add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};
    if(!pc.act&&cbCanAct(c)){
      const cd=f2Res(c,'cd');
      if(cls==='Cleric'&&f2Has(c,'Channel Divinity: Preserve Life')&&cd>=1){const P=f2PlPlan(c);if(P.out.length)add([{t:'f2',k:'plife'}],'Use Preserve Life: heal '+P.out.map(x=>(x.id==='_'?'yourself':pbName(c,x.id))+' +'+x.n).join(', '))}
      if(cls==='Cleric'&&f2Has(c,'Channel Divinity: Turn Undead')&&cd>=1){const n=f2Foes30(c,30,f=>MON[f.key].type==='undead');if(n.length)add([{t:'f2',k:'turn'}],'Use Turn Undead on '+n.map(f=>f.name).join(', '))}
      if(cls==='Paladin'&&f2Has(c,'Channel Divinity: Turn the Unholy')&&cd>=1){const n=f2Foes30(c,30,f2Unholy);if(n.length)add([{t:'f2',k:'unholy'}],'Use Turn the Unholy on '+n.map(f=>f.name).join(', '))}
      if(cls==='Paladin'&&f2Has(c,'Channel Divinity: Sacred Weapon')&&cd>=1&&!cb.fx.sacred)add([{t:'f2',k:'sacred'}],'Use Sacred Weapon (action): +'+Math.max(1,cbMod(c,'cha'))+' to attack rolls for 1 minute');
      const a=pbActPlan(c);
      if(a&&cls==='Barbarian'&&f2Has(c,'Reckless Attack')&&!pc.attacked&&a.steps.some(s=>s.t==='atk'))add([{t:'f2',k:'reckless'}].concat(a.steps),'Reckless Attack, then: '+a.label);
      if(a&&cls==='Fighter'&&f2Has(c,'Action Surge')&&f2Res(c,'surge')>=1&&!pc.surged&&a.steps.some(s=>s.t==='atk'))add(a.steps.concat([{t:'f2',k:'surge'},{t:'f2',k:'actplan'}]),a.label+', then Action Surge and attack again');
      if(cls==='Rogue'&&f2Has(c,'Cunning Action')&&!pc.bonus&&!f2HideWhy(c))add([{t:'f2',k:'chide'},{t:'f2',k:'actplan'}],'Hide with Cunning Action (Stealth), then attack');
    }
    return out.slice(0,10);
  };
  const ap=pbAiPrompt;pbAiPrompt=function(c,id,opts){const t=ap.apply(this,arguments),r=f2ResText(c);return r?t.replace('\n\nOPTIONS:','\nClass features: '+r+'. After the chosen option the app applies feature rules (Action Surge, Flurry of Blows, Divine Smite, Cunning Action, Bardic Inspiration) by itself.\n\nOPTIONS:'):t};
})();
HELP.pbauto=HELP.pbauto||{t:'What Auto does',h:''};
HELP.pbauto.h+='<p><b>Class features (Auto with rules)</b>:</p><ul><li>Action Surge when two or more enemies are in reach after the first action.</li><li>Reckless Attack when the barbarian is (or is about to be) raging, above half HP and can reach an enemy. Frenzy is never chosen by Auto (it costs exhaustion).</li><li>Flurry of Blows after the Attack action when an enemy is next to the monk and ki is left. Open Hand: knock prone, or push away when the monk is below half HP, or no reactions if the target is already prone.</li><li>Divine Smite on a critical hit, or against a tough enemy (CR 1/2 or more, 15+ HP, undead or fiend) while 2 or more slots are left.</li><li>Cunning Action: Disengage and step away when the rogue is below half HP and next to an enemy.</li><li>Turn Undead / Turn the Unholy with two or more undead (or fiends) within 30 ft.</li><li>Preserve Life when two or more heroes are below half HP, or one is down.</li><li>Bardic Inspiration (bonus action) to the ally closest to an enemy who has no die.</li><li>Reactions: Deflect Missiles and its throw-back, Protection, Giant Killer always; Cutting Words only against an attack that would hit an ally at half HP or less and that the die could turn into a miss.</li><li>An Inspiration die is used when it could turn a failed roll into a success.</li></ul><p><b>Auto with AI</b> gets Preserve Life, Turn Undead, Turn the Unholy, Sacred Weapon, Reckless Attack, Action Surge and Hide in its list of choices; the rules above handle the rest.</p>';

/* ---------- what the Dungeon Master is told ---------- */
function f2ResText(c){
  const cls=cbCls(c),F=dmFeat(c),cb=c.combat,o=[];
  if(cls==='Barbarian')o.push('rages '+F.rage);
  if(cls==='Fighter'){o.push('Second Wind '+(F.secondWind?'ready':'used'));if(f2Has(c,'Action Surge'))o.push('Action Surge '+f2Res(c,'surge'))}
  if(cls==='Monk'&&f2Lv(c)>=2)o.push('ki '+f2Res(c,'ki')+'/'+f2Lv(c));
  if(cls==='Paladin'){o.push('Lay on Hands '+F.loh+', Divine Sense '+f2Res(c,'ds'));if(f2Lv(c)>=3)o.push('Channel Divinity '+f2Res(c,'cd'))}
  if(cls==='Cleric'&&f2Lv(c)>=2)o.push('Channel Divinity '+f2Res(c,'cd'));
  if(cls==='Bard')o.push('Bardic Inspiration '+f2Res(c,'bi'));
  if(cb){if(cb.fx.reckless)o.push('attacking recklessly');if(cb.fx.frenzy)o.push('frenzied');if(cb.fx.sacred)o.push('Sacred Weapon on '+cb.fx.sacred.w);if(cb.fx.hidden)o.push('hidden')}
  if(c.state.insp)o.push('holds a d'+c.state.insp.d+' Bardic Inspiration from '+c.state.insp.by);
  if(c.state.exh)o.push('exhaustion '+c.state.exh);
  return o.join(', ');
}
function f2Summary(c){
  const ids=pbOn(c)?pbLiving(c):[null],L=[];
  ids.forEach(id=>{const t=id?pbWith(c,id,()=>f2ResText(c)):f2ResText(c);if(t)L.push((id?pbName(c,id):(c.character.name||'Player'))+': '+t)});
  if(!L.length)return '';
  return 'CLASS FEATURES (tracked by the app; when the log shows a hero used one, such as Action Surge, Divine Smite, Flurry of Blows or Turn Undead, describe it in a few words; never use, refresh or invent features or their numbers yourself): '+L.join('; ');
}
(function(){
  const ps=pbStateText;pbStateText=function(c){const t=ps.apply(this,arguments),s=f2Summary(c);return s?t+'\n'+s:t};
  const cs=cbStateText;cbStateText=function(c){const t=cs.apply(this,arguments);if(pbCb(c))return t;const s=f2Summary(c);return s?t+'\n'+s:t};
  const ds=dmStateText;dmStateText=function(st){const t=ds.apply(this,arguments),c=DM.cur;if(!c||c.combat||c.state!==st)return t;const s=f2Summary(c);return s?t+'\n'+s:t};
})();
