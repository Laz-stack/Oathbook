/* ===== LEVELING part 2a: the feature actions and the Features list ===== */
function f2Act(c,need){const pc=c.combat.pc;if(!cbCanAct(c))return 'You cannot act right now.';if(need==='action'&&pc.act)return 'You already used your action.';if(need==='bonus'&&pc.bonus)return 'Bonus action already used.';return ''}
function f2Foes30(c,ft,ok){const cb=c.combat;return cb.foes.filter(f=>cbActive(f)&&ok(f)&&(!cb.map||mapD(c,'pc',f.id)<=ft))}
function f2HideWhy(c){
  const cb=c.combat;if(!cb||!cb.map)return '';
  const see=cb.foes.filter(f=>cbActive(f)&&!cbHelpless(f)&&!f.cond.includes('blinded'));
  const open=see.filter(f=>mapCoverAt(cb.map,{x:f.x,y:f.y,alt:f.alt||0},mapTok(c,'pc')).lvl<1);
  return open.length?'To hide you need cover (a tree, rock, crate or wall between you) from every enemy. '+open.map(f=>f.name).join(', ')+' can see you clearly.':'';
}
function f2Hide(c,bonus){
  const cb=c.combat,pc=cb.pc;let e=f2Act(c,bonus?'bonus':'action');if(e)return e;
  if(bonus&&!(cbCls(c)==='Rogue'&&f2Has(c,'Cunning Action')))return 'Not available.';
  e=f2HideWhy(c);if(e)return e;
  const see=cb.foes.filter(f=>cbActive(f)&&!cbHelpless(f));if(!see.length)return 'There is no one to hide from.';
  const best=see.slice().sort((a,b)=>(F2_PP[b.key]||10)-(F2_PP[a.key]||10))[0],dc=F2_PP[best.key]||10;
  if(bonus)pc.bonus=true;else pc.act=true;
  const r=dmDoRoll(c,{kind:'check',skill:'Stealth',ab:'dex',dc});
  cbLog(c,'You try to hide'+(bonus?' (Cunning Action, bonus action)':' (action)')+': '+dmRollText(r)+' (the best passive Perception among the enemies: '+dc+', '+best.name+')'+(r.success?'. You are hidden.':'. They still see you.'));
  if(r.success)cb.fx.hidden={t:2};
  f2Ev(c,'Tried to hide: '+(r.success?'hidden':'spotted'));return '';
}
function f2Turn(c,kind){
  const cb=c.combat,st=c.state,F=dmFeat(c);let e=f2Act(c,'action');if(e)return e;
  const ok=kind==='turn'?(cbCls(c)==='Cleric'&&f2Has(c,'Channel Divinity: Turn Undead')):(cbCls(c)==='Paladin'&&f2Has(c,'Channel Divinity: Turn the Unholy'));
  if(!ok)return 'Not available.';if(f2Res(c,'cd')<1)return 'Channel Divinity is used until you rest.';
  const ts=f2Foes30(c,30,f=>kind==='turn'?MON[f.key].type==='undead':f2Unholy(f));
  if(!ts.length)return kind==='turn'?'No undead within 30 ft.':'No undead or fiends within 30 ft.';
  cb.pc.act=true;f2Spend(c,'cd',1);const dc=c.character.spellcasting?c.character.spellcasting.saveDC:8+f2Pb(c)+cbMod(c,kind==='turn'?'wis':'cha');
  const parts=ts.map(f=>{const s=cbFoeSave(c,f,'wis',dc,null);if(!s.ok)f.fx.turned=f2Me(c);return s.text+(s.ok?'':' → turned')});
  const nm=kind==='turn'?'Turn Undead':'Turn the Unholy';
  cbLog(c,'You use Channel Divinity: '+nm+' (action, DC '+dc+'): '+parts.join('; ')+'.');
  f2Ev(c,nm+': '+ts.filter(f=>f.fx.turned).map(f=>f.name).join(', ')+(ts.some(f=>f.fx.turned)?' turned':' nobody turned'));return '';
}
function f2Sacred(c){
  const cb=c.combat;let e=f2Act(c,'action');if(e)return e;
  if(!(cbCls(c)==='Paladin'&&f2Has(c,'Channel Divinity: Sacred Weapon')))return 'Not available.';if(f2Res(c,'cd')<1)return 'Channel Divinity is used until you rest.';
  const w=cbMapPcMelee(c)||((c.character.attacks||[])[0]?cbWeapon(c,c.character.attacks[0].name):null);if(!w)return 'You need a weapon.';
  cb.pc.act=true;f2Spend(c,'cd',1);const b=Math.max(1,cbMod(c,'cha'));cb.fx.sacred={w:w.name,b};
  cbLog(c,'You use Channel Divinity: Sacred Weapon (action): your '+w.name+' glows with holy light. +'+b+' to attack rolls with it for 1 minute.');f2Ev(c,'Sacred Weapon on '+w.name);return '';
}
/* Preserve Life: who gets how much (the most hurt first, nobody above half) */
function f2PlPlan(c){
  const cb=pbCb(c)||c.combat,pool0=5*f2Lv(c);let pool=pool0;const out=[];
  const ids=pbOn(c)?(c.combat?pbFighters(c):pbLiving(c)):[pbOn(c)?f2Me(c):'_'];
  const me=c.combat?f2Tok(c,f2Me(c)):null;
  const list=ids.filter(id=>{const s=id==='_'?c.state:pbSt(c,id);if(!s||s.death.dead||s.hp>=Math.floor(s.hpMax/2))return false;if(c.combat&&c.combat.map&&pbCb(c)&&mapDist(me,mapTok(c,id))>30)return false;return true})
    .sort((a,b)=>{const x=a==='_'?c.state:pbSt(c,a),y=b==='_'?c.state:pbSt(c,b);return x.hp/x.hpMax-y.hp/y.hpMax});
  list.forEach(id=>{if(pool<=0)return;const s=id==='_'?c.state:pbSt(c,id),n=Math.min(pool,Math.floor(s.hpMax/2)-s.hp);if(n>0){out.push({id,n});pool-=n}});
  return {pool:pool0,out};
}
function f2Plife(c){
  const inC=!!c.combat;if(inC){const e=f2Act(c,'action');if(e)return e}
  if(!(cbCls(c)==='Cleric'&&f2Has(c,'Channel Divinity: Preserve Life')))return 'Not available.';if(f2Res(c,'cd')<1)return 'Channel Divinity is used until you rest.';
  const P=f2PlPlan(c);if(!P.out.length)return 'Nobody '+(inC?'within 30 ft ':'')+'is below half their hit points.';
  if(inC)c.combat.pc.act=true;f2Spend(c,'cd',1);
  const parts=P.out.map(x=>{const run=()=>{const w=c.state.hp;cbHealPc(c,x.n);return {got:c.state.hp-w,st:c.state}};const r=x.id==='_'?run():pbWith(c,x.id,run);return (x.id==='_'?'you':pbName(c,x.id))+' +'+r.got+' ('+r.st.hp+'/'+r.st.hpMax+')'});
  const t=(inC||!pbOn(c)?'You use':pbName(c,f2Me(c))+' uses')+' Channel Divinity: Preserve Life ('+(inC?'action, ':'')+'up to '+P.pool+' HP shared, nobody above half): '+parts.join(', ')+'.';
  if(inC){cbLog(c,t);f2Ev(c,'Preserve Life healed '+P.out.length+' hero'+(P.out.length>1?'es':''));if(pbCb(c)){pbSyncAll(c);pbWatch(c)}}else dmLog('roll',t);
  return '';
}
function f2Sense(c){
  const inC=!!c.combat;if(inC){const e=f2Act(c,'action');if(e)return e}
  if(!(cbCls(c)==='Paladin'&&f2Has(c,'Divine Sense')))return 'Not available.';if(f2Res(c,'ds')<1)return 'No uses of Divine Sense left until a long rest.';
  f2Spend(c,'ds',1);const left=f2Res(c,'ds');
  if(inC){c.combat.pc.act=true;const fs=f2Foes30(c,60,f=>['undead','fiend','celestial'].includes(MON[f.key].type)&&(!c.combat.map||mapCover(c,'pc',f.id).lvl<3));
    cbLog(c,'You use Divine Sense (action, '+left+' left until a long rest): '+(fs.length?fs.map(f=>f.name+' ('+MON[f.key].type+', '+(c.combat.map?mapD(c,'pc',f.id)+' ft':'near')+')').join(', '):'no celestials, fiends or undead within 60 ft')+'.');f2Ev(c,'Used Divine Sense');return ''}
  return {send:(pbOn(c)?pbName(c,f2Me(c)):'I')+(pbOn(c)?' uses':' use')+' Divine Sense ('+left+' use'+(left===1?'':'s')+' left until a long rest): sensing for celestials, fiends and undead within 60 ft, and any consecrated or desecrated place.'};
}
function f2Inspire(c,to){
  const inC=!!c.combat;if(inC){const e=f2Act(c,'bonus');if(e)return e}
  if(cbCls(c)!=='Bard')return 'Not available.';if(f2Res(c,'bi')<1)return 'No Bardic Inspiration left until a long rest.';
  if(!pbOn(c))return 'There is no ally to inspire (you cannot inspire yourself).';
  const me=f2Me(c)==='_'?c.party.captain:f2Me(c);if(!to||to===me)return 'Choose an ally (you cannot inspire yourself).';
  const ts=pbSt(c,to);if(!ts||pbDead(ts))return 'Choose a living ally.';if(ts.insp)return pbName(c,to)+' already has a Bardic Inspiration die.';
  if(inC&&c.combat.map&&mapDist(mapTok(c,'pc'),mapTok(c,to))>60)return pbName(c,to)+' is more than 60 ft away.';
  if(inC)c.combat.pc.bonus=true;f2Spend(c,'bi',1);const d=f2BiDie(c);ts.insp={d,by:c.character.name||'the bard',left:100};
  const t=(inC?'You give':pbName(c,me)+' gives')+' Bardic Inspiration to '+pbName(c,to)+(inC?' (bonus action, ':' (')+f2Res(c,'bi')+' left until a long rest): a d'+d+' they can add to one attack roll, ability check or saving throw within 10 minutes.';
  if(inC){cbLog(c,t);f2Ev(c,'Inspired '+pbName(c,to));pbSyncAll(c)}else{dmLog('roll',t);pbWith(c,to,()=>fxSync(c))}
  return '';
}
function f2Surge(c){
  const cb=c.combat,pc=cb.pc;if(!cbCanAct(c))return 'You cannot act right now.';
  if(!(cbCls(c)==='Fighter'&&f2Has(c,'Action Surge')))return 'Not available.';if(f2Res(c,'surge')<1)return 'Action Surge is used until you rest.';
  if(pc.surged)return 'Only one Action Surge per turn.';if(!pc.act)return 'Use your action first, then Action Surge gives you one more.';
  f2Spend(c,'surge',1);pc.act=false;pc.surged=true;
  cbLog(c,'You use Action Surge: one more action this turn ('+f2Res(c,'surge')+' left until you rest).');f2Ev(c,'Action Surge');return '';
}
function f2Reckless(c){
  const cb=c.combat,pc=cb.pc;if(!cbCanAct(c))return 'You cannot act right now.';
  if(!(cbCls(c)==='Barbarian'&&f2Has(c,'Reckless Attack')))return 'Not available.';if(pc.reckless)return 'You are already attacking recklessly this turn.';
  if(pc.attacked)return 'You decide on your first attack of the turn, and you already attacked.';
  pc.reckless=true;cb.fx.reckless=true;cbLog(c,'You attack recklessly: advantage on Strength melee attacks this turn, but attacks against you have advantage until your next turn.');f2Ev(c,'Reckless Attack');return '';
}
function f2FrenzyRage(c){
  const cb=c.combat;if(!(cbCls(c)==='Barbarian'&&f2Has(c,'Frenzy')))return 'Not available.';
  const e=cbFeature(c,'rage');if(e)return e;cb.fx.frenzy=true;cb.pc.frenzyNew=true;
  cbLog(c,'Your rage becomes a frenzy: from your next turn, one melee weapon attack as a bonus action each turn. When the rage ends you gain one level of exhaustion.');f2Ev(c,'Frenzy');return '';
}
function f2Ki(c,what){
  const cb=c.combat,pc=cb.pc;const e=f2Act(c,'bonus');if(e)return e;
  const nm={patient:'Patient Defense',swdash:'Step of the Wind',swdis:'Step of the Wind'}[what];
  if(!(cbCls(c)==='Monk'&&f2Has(c,nm)))return 'Not available.';if(f2Res(c,'ki')<1)return 'No ki points left.';
  f2Spend(c,'ki',1);pc.bonus=true;const left=f2Res(c,'ki');
  if(what==='patient'){pc.dodge=true;cbLog(c,'You use Patient Defense (bonus action, 1 ki point, '+left+' left): you take the Dodge action.');f2Ev(c,'Patient Defense')}
  if(what==='swdash'){pc.dash+=cbSpeed(c);cbLog(c,'You use Step of the Wind (bonus action, 1 ki point, '+left+' left): Dash, +'+cbSpeed(c)+' ft of movement, and your jumps are twice as long this turn.');f2Ev(c,'Step of the Wind: Dash')}
  if(what==='swdis'){pc.disengage=true;cbLog(c,'You use Step of the Wind (bonus action, 1 ki point, '+left+' left): Disengage, and your jumps are twice as long this turn.');f2Ev(c,'Step of the Wind: Disengage')}
  return '';
}
function f2Cunning(c,what){
  const cb=c.combat,pc=cb.pc;if(what==='chide')return f2Hide(c,true);
  const e=f2Act(c,'bonus');if(e)return e;if(!(cbCls(c)==='Rogue'&&f2Has(c,'Cunning Action')))return 'Not available.';
  pc.bonus=true;
  if(what==='cdash'){pc.dash+=cbSpeed(c);cbLog(c,'Cunning Action (bonus action): you Dash, +'+cbSpeed(c)+' ft of movement this turn.');f2Ev(c,'Cunning Action: Dash')}
  else{pc.disengage=true;cbLog(c,'Cunning Action (bonus action): you Disengage, so your movement does not provoke opportunity attacks this turn.');f2Ev(c,'Cunning Action: Disengage')}
  return '';
}
function f2FastOk(i){return !/potion|scroll|wand|ring|amulet|magic|\+1/i.test(i.name)}
function f2Fast(c,name){
  const cb=c.combat,pc=cb.pc;if(!(cbCls(c)==='Rogue'&&f2Has(c,'Fast Hands')))return 'Not available.';
  const it=dmFindItem(c.state,name);if(!it)return 'Item not found.';if(!f2FastOk(it))return 'A '+it.name+' is a magic item: using it takes your action, not Fast Hands.';
  const e=f2Act(c,'bonus');if(e)return e;
  const a=pc.act;pc.act=false;let err;try{err=cbUseItem(c,name)}finally{pc.act=a}
  if(!err){pc.bonus=true;f2Ev(c,'Fast Hands: used '+it.name)}return err;
}
/* one entry point for every feature button */
function f2Use(c,k,ds){
  ds=ds||{};
  switch(k){
    case 'reckless':return f2Reckless(c);
    case 'frenzy':return f2FrenzyRage(c);
    case 'surge':return f2Surge(c);
    case 'hide':return f2Hide(c,false);
    case 'cdash':case 'cdis':case 'chide':return f2Cunning(c,k);
    case 'fast':return f2Fast(c,ds.item);
    case 'patient':case 'swdash':case 'swdis':return f2Ki(c,k);
    case 'sacred':return f2Sacred(c);
    case 'turn':case 'unholy':return f2Turn(c,k);
    case 'plife':return f2Plife(c);
    case 'dsense':return f2Sense(c);
    case 'insp':return f2Inspire(c,ds.id);
  }
  return 'Not available.';
}

/* ---------- the Features list for the active hero (cost, uses, why not) ---------- */
function f2List(c){
  const cb=c.combat,pc=cb.pc,st=c.state,cls=cbCls(c),L=[],can=cbCanAct(c),noA=pc.act?'Action already used':'',noB=pc.bonus?'Bonus action already used':'';
  const add=(k,name,cost,uses,sub,why,extra)=>L.push(Object.assign({k,name,cost,uses,sub,why:can?why:(why||'You cannot act right now')},extra||{}));
  const info=(name,cost,uses,sub,state)=>L.push({k:'',name,cost,uses,sub,why:'',info:true,state});
  const H=f2Has,ki=f2Res(c,'ki'),cd=f2Res(c,'cd'),bi=f2Res(c,'bi');
  if(cls==='Barbarian'){
    const F=dmFeat(c),heavy=(c.character.equipment||[]).some(i=>i.type==='armor'&&ARMOR[i.name.toLowerCase()]&&ARMOR[i.name.toLowerCase()].kind==='heavy');
    const rw=cb.fx.rage?'Already raging':F.rage<=0?'No rages left until a long rest':heavy?'Not in heavy armor':noB;
    add('rage','Rage','Bonus action',F.rage+' left','Extra damage, resistance to weapon damage, advantage on Strength.',rw,{v:'rage'});
    if(H(c,'Frenzy'))add('frenzy','Rage with Frenzy','Bonus action',F.rage+' left','Rage, plus a bonus melee attack on each later turn. Costs one level of exhaustion when it ends.',rw);
    if(cb.fx.rage)add('endrage','End your Rage','Bonus action','','Stop raging now.',noB,{v:'endrage'});
    const fr=cbBonusAttacks(c).find(b=>b.kind==='frenzy');
    if(cb.fx.frenzy)add('frenzyatk','Frenzy attack','Bonus action','','One melee weapon attack.',fr?'':pc.frenzyNew?'From your next turn':noB||'Not available',{bonusatk:'frenzy'});
    if(H(c,'Reckless Attack'))add('reckless','Reckless Attack','Free','','Advantage on your Strength melee attacks this turn; enemies get advantage on you until your next turn.',pc.reckless?'Already on this turn':pc.attacked?'Only before your first attack':'');
  }
  if(cls==='Fighter'){
    add('secondwind','Second Wind','Bonus action',dmFeat(c).secondWind?'1 left':'used','Heal 1d10 + '+f2Lv(c)+'.',!dmFeat(c).secondWind?'Used until you rest':st.hp>=st.hpMax?'You are at full HP':noB,{v:'secondwind'});
    if(H(c,'Action Surge'))add('surge','Action Surge','Free',f2Res(c,'surge')+' left','One more action this turn.',f2Res(c,'surge')<1?'Used until you rest':pc.surged?'Already used this turn':!pc.act?'Use your action first':'');
    if(H(c,'Improved Critical'))info('Improved Critical','Always on','','Your weapon attacks are critical hits on 19 or 20.');
  }
  if(cls==='Rogue'){
    info('Sneak Attack ('+lvSneak(c)+')','Once per turn',pc.sneak?'used this turn':'ready','With a finesse or ranged weapon, when you have advantage or an ally is next to the target (and you have no disadvantage).');
    if(H(c,'Cunning Action')){const hw=f2HideWhy(c);
      add('cdash','Cunning Action: Dash','Bonus action','','+'+cbSpeed(c)+' ft of movement.',noB);
      add('cdis','Cunning Action: Disengage','Bonus action','','Move without opportunity attacks.',noB);
      add('chide','Cunning Action: Hide','Bonus action','','Stealth against the enemies’ passive Perception.',noB||(hw?'You need cover from every enemy':''))}
    if(H(c,'Fast Hands')){const its=st.inv.filter(f2FastOk);add('fast','Fast Hands','Bonus action','','Use an ordinary object.',noB||(its.length?'':'No ordinary items (potions are magic items)'),{pick:'item'})}
  }
  if(cls==='Monk'){
    const ma=cbBonusAttacks(c).find(b=>b.kind==='martial');
    add('martial','Martial Arts strike','Bonus action','','One unarmed strike after the Attack action with a monk weapon or unarmed strike.',ma?'':noB||'Take the Attack action first (no armor or shield)',{bonusatk:'martial'});
    if(H(c,'Flurry of Blows'))add('flurry','Flurry of Blows','Bonus action','1 ki · '+ki+' left','Two unarmed strikes.',noB||(ki<1?'No ki points left':!pc.attackAction?'Take the Attack action first':''),{bonusatk:'flurry'});
    if(H(c,'Patient Defense'))add('patient','Patient Defense','Bonus action','1 ki · '+ki+' left','Take the Dodge action.',noB||(ki<1?'No ki points left':''));
    if(H(c,'Step of the Wind')){add('swdash','Step of the Wind: Dash','Bonus action','1 ki · '+ki+' left','+'+cbSpeed(c)+' ft, longer jumps.',noB||(ki<1?'No ki points left':''));add('swdis','Step of the Wind: Disengage','Bonus action','1 ki · '+ki+' left','No opportunity attacks, longer jumps.',noB||(ki<1?'No ki points left':''))}
    if(H(c,'Open Hand Technique'))info('Open Hand Technique','On a Flurry hit','','Knock prone, push 15 ft, or no reactions. Save DC '+f2KiDc(c)+'.');
    if(H(c,'Deflect Missiles'))info('Deflect Missiles','Reaction',f2React(c,f2Me(c))?'reaction used':'ready','When a ranged weapon hits you: reduce the damage by 1d10 + '+(cbMod(c,'dex')+f2Lv(c))+'. Throw it back for 1 ki if it drops to 0.');
    if(H(c,'Ki'))info('Ki save DC '+f2KiDc(c),'','','8 + proficiency + Wisdom. Ki points come back on a short or long rest.');
  }
  if(cls==='Paladin'){
    const F=dmFeat(c);
    add('loh','Lay on Hands','Action',F.loh+' HP left','Heal yourself or an ally you touch.',F.loh<=0?'Pool empty':noA,{v:'loh'});
    add('dsense','Divine Sense','Action',f2Res(c,'ds')+' left','Sense celestials, fiends and undead within 60 ft.',f2Res(c,'ds')<1?'No uses left until a long rest':noA);
    if(H(c,'Divine Smite'))info('Divine Smite','After a melee hit',f2SlotLeft(c)+' slot'+(f2SlotLeft(c)===1?'':'s'),'The app asks after each melee hit: 2d8 radiant per 1st-level slot (+1d8 vs undead and fiends).');
    if(H(c,'Channel Divinity: Sacred Weapon'))add('sacred','Sacred Weapon','Action','Channel Divinity '+cd+' left','+'+Math.max(1,cbMod(c,'cha'))+' to attack rolls for 1 minute.',cd<1?'Used until you rest':cb.fx.sacred?'Already active':noA);
    if(H(c,'Channel Divinity: Turn the Unholy')){const n=f2Foes30(c,30,f2Unholy).length;add('unholy','Turn the Unholy','Action','Channel Divinity '+cd+' left','Fiends and undead within 30 ft: Wisdom save or flee.',cd<1?'Used until you rest':!n?'No undead or fiends within 30 ft':noA)}
  }
  if(cls==='Cleric'){
    if(H(c,'Channel Divinity: Turn Undead')){const n=f2Foes30(c,30,f=>MON[f.key].type==='undead').length;add('turn','Turn Undead','Action','Channel Divinity '+cd+' left','Undead within 30 ft: Wisdom save or flee.',cd<1?'Used until you rest':!n?'No undead within 30 ft':noA)}
    if(H(c,'Channel Divinity: Preserve Life')){const P=f2PlPlan(c);add('plife','Preserve Life','Action','Channel Divinity '+cd+' left','Share '+P.pool+' HP among heroes within 30 ft (up to half their HP).',cd<1?'Used until you rest':!P.out.length?'Nobody within 30 ft is below half HP':noA,{confirm:true})}
  }
  if(cls==='Bard'){
    add('insp','Bardic Inspiration','Bonus action',bi+' left','Give an ally within 60 ft a d'+f2BiDie(c)+'.',bi<1?'None left until a long rest':!pbOn(c)?'No ally to inspire':noB,{pick:'ally'});
    if(H(c,'Cutting Words'))info('Cutting Words','Reaction',f2React(c,f2Me(c))?'reaction used':bi+' dice left','When an enemy within 60 ft attacks, subtract a die from its roll or its damage. The app asks you.');
  }
  if(cls==='Ranger'){
    if(H(c,"Hunter's Prey: Colossus Slayer"))info('Colossus Slayer','Once per turn',pc.colossus?'used this turn':'ready','+1d8 on a weapon hit against a hurt enemy (automatic).');
    if(H(c,"Hunter's Prey: Giant Killer"))info('Giant Killer','Reaction',f2React(c,f2Me(c))?'reaction used':'ready','Attack back when a Large or bigger enemy within 5 ft attacks you.');
    if(H(c,"Hunter's Prey: Horde Breaker"))add('horde','Horde Breaker','Free (once per turn)','','Attack a different enemy within 5 ft of your last target.',pc.hordeUsed?'Used this turn':!pc.horde?'Make a weapon attack first':'',{bonusatk:'horde'});
  }
  if((c.character.features||[]).some(f=>f.name==='Fighting Style: Protection'))info('Protection','Reaction',pcWorn(c.character).shield?(f2React(c,f2Me(c))?'reaction used':'ready'):'needs a shield','Give disadvantage to an attack against an ally within 5 ft of you. The app asks you.');
  return L;
}
