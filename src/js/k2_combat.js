/* ===== COMBAT ENGINE (stage 3b). Every die is rolled here; the AI only narrates and picks enemy intentions. ===== */
function dmFeat(c){const st=c.state;if(!st.feat)st.feat={rage:2,secondWind:true,loh:5,arcane:true};if(st.xp==null)st.xp=0;return st.feat}
function cbOn(c){return !!(c&&c.combat)}
function cbFoe(c,id){return c.combat.foes.find(f=>f.id===id)}
function cbActive(f){return f.status==='active'}
function cbHelpless(f){return ['unconscious','incapacitated','stunned','paralyzed','petrified'].some(x=>f.cond.includes(x))}
/* Rage damage bonus: +2, +3 from level 9, +4 from level 16 (SRD) */
function cbRageDmg(c){const l=c.character.level||1;return l>=16?4:l>=9?3:2}
function cbMod(c,ab){return c.character.abilityScores[ab].modifier}
function cbHasFeat(c,n){return (c.character.features||[]).some(f=>f.name===n)}
function cbCls(c){return c.character.class}
function cbAddCond(f,x){if(!f.cond.includes(x))f.cond.push(x);if(f.alt>0&&['prone','unconscious','restrained','grappled','paralyzed','stunned','petrified'].includes(x))f.fall=true}
function cbDelCond(f,x){f.cond=f.cond.filter(y=>y!==x)}
function cbLog(c,t){dmLog('roll',t)}
function cbEv(c,t){c.combat.events.push(t)}

/* ---------- dice ---------- */
function cbRoll(expr,crit,opt){
  const s=String(expr).replace(/\s+/g,'');
  if(/^\d+$/.test(s))return {total:+s,text:s};
  const m=s.match(/^(\d+)d(\d+)([+-]\d+)?$/);if(!m)return {total:0,text:'?'};
  const n=+m[1]*(crit?2:1),die=+m[2],mod=m[3]?+m[3]:0,rolls=[];
  for(let i=0;i<n;i++){let r=dmDie(die);if(opt&&opt.gwf&&r<=2)r=dmDie(die);rolls.push(r)}
  const total=Math.max(0,rolls.reduce((a,b)=>a+b,0)+mod);
  return {total,text:n+'d'+die+' ['+rolls.join(', ')+']'+(mod?(mod>0?' + ':' - ')+Math.abs(mod):'')+(opt&&opt.gwf?' (Great Weapon Fighting rerolls 1s and 2s)':'')};
}
function cbMode(adv,dis){return adv.length&&dis.length?'normal':adv.length?'adv':dis.length?'dis':'normal'}
function cbD20(mode,lucky){
  const n=mode==='normal'?1:2,d=[];let used=false;
  for(let i=0;i<n;i++){let r=dmDie(20);if(lucky&&!used&&r===1){r=dmDie(20);used=true}d.push(r)}
  return {dice:d,kept:mode==='adv'?Math.max(...d):mode==='dis'?Math.min(...d):d[0],lucky:used,mode};
}
function cbD20Text(r,adv,dis){
  const why=(r.mode==='adv'?' with advantage ('+adv.join(', ')+')':r.mode==='dis'?' with disadvantage ('+dis.join(', ')+')':(adv.length&&dis.length?' (advantage and disadvantage cancel)':''));
  return 'd20'+why+' ['+r.dice.join(', ')+']'+(r.dice.length>1?' keeps '+r.kept:'')+(r.lucky?' (Lucky rerolled a 1)':'');
}

/* ---------- the player's numbers ---------- */
function cbAC(c){
  const st=c.state;let ac=st.ac;if(st.mageArmor)ac=Math.max(ac,13+cbMod(c,'dex'));
  const cb=c.combat;if(cb){if(cb.fx.shieldOfFaith)ac+=2;if(cb.fx.shield)ac+=5}
  return ac;
}
function cbSpeed(c){
  const st=c.state;let sp=c.character.speed;
  if(st.cond.some(x=>['grappled','restrained'].includes(x))||st.exh>=5)return 0;
  if(st.exh>=2)sp=Math.floor(sp/2);
  return sp;
}
function cbWornArmor(c){return (c.character.equipment||[]).some(i=>i.type==='armor')}
function cbWeapon(c,name){
  const a=(c.character.attacks||[]).find(x=>x.name===name);if(!a)return null;
  const w=WEAP[String(name).toLowerCase()]||null,parts=String(a.damage).split(' ');
  const o={name,bonus:a.attackBonus,dice:parts[0],type:parts.slice(1).join(' ')||'bludgeoning',ranged:!!(w&&w.rng==='R'),unarmed:name==='Unarmed Strike'};
  const p=w?w.props:'';o.finesse=/finesse/.test(p);o.light=/light/.test(p);o.twoH=/two-handed/.test(p);o.heavy=/heavy/.test(p);
  o.monk=o.unarmed||(w&&w.rng==='M'&&((w.cat==='simple'&&!o.twoH&&!o.heavy)||w.key==='shortsword'));
  if(c.combat&&c.combat.fx.shillelagh&&/^(club|quarterstaff)$/i.test(name)){const sp=c.character.spellcasting,m=cbMod(c,sp?sp.ability:'wis');o.bonus=m+(c.character.proficiencyBonus||2);o.dice='1d8'+(m?sg(m):'');o.shillelagh=true}
  return o;
}
function cbSpellStats(c,info){
  if(info.racial){const ab=/high elf/i.test(info.raw||'')?'int':'cha',m=cbMod(c,ab);return {mod:m,dc:8+2+m,atk:2+m}}
  const sp=c.character.spellcasting;return {mod:cbMod(c,sp.ability),dc:sp.saveDC,atk:sp.attackBonus};
}
function cbSpellList(c){
  const sp=c.character.spellcasting;if(!sp)return [];
  return [...(sp.cantrips||[]).map(n=>({raw:n,lv:0})),...(sp.firstLevelSpells||[]).filter(s=>s.prepared!==false).map(s=>({raw:s.name,lv:1}))];
}
function cbKnows(c,name){return cbSpellList(c).some(s=>dmSpellInfo(s.raw).name===name)}
function cbSlotFree(c){const s=c.state.slots;return !!(s&&s.used<s.max)}
/* hooks for upcasting (leveling part 2b overrides them; the defaults are the level 1 behavior) */
function cbSlotOk(c,info){return cbSlotFree(c)}
function cbAnySlot(c){return cbSlotFree(c)}
function cbSpendSlot(c,info){const st=c.state;if(info.l>0){st.slots.used++;return ' (1st-level slot, '+(st.slots.max-st.slots.used)+' left)'}return ' (cantrip)'}
function cbReactSlot(c,name){const st=c.state;st.slots.used++;return {lv:1,txt:'1st-level slot, '+(st.slots.max-st.slots.used)+' left'}}

/* ---------- saving throws ---------- */
function cbPcSave(c,ab,dc,why,cov){
  const cb=c.combat,rage=cb&&cb.fx.rage&&ab==='str';
  const r=dmDoRoll(c,{kind:'save',ab,dc,adv:rage?'adv':'normal'});
  let bless=0;if(cb&&cb.fx.bless&&!r.autoFail){bless=dmDie(4);r.total+=bless;r.success=r.total>=dc}
  /* cover helps Dexterity saves only (half +2, three-quarters +5) */
  const cvb=ab==='dex'&&cov&&cov.bonus&&!r.autoFail?cov.bonus:0;if(cvb){r.total+=cvb;r.success=r.total>=dc}
  let t='Your '+ABN[ab]+' save'+(why?' ('+why+')':'')+': '+(r.mode==='normal'?'d20 ['+r.dice[0]+']':'d20 '+(r.mode==='adv'?'with advantage':'with disadvantage')+' ['+r.dice.join(', ')+']')+(r.lucky?' (Lucky)':'')+' '+sg(r.bonus)+(bless?' + Bless '+bless:'')+(cvb?' + '+cvb+' '+cov.label:'')+' = '+r.total+' vs DC '+dc;
  t+=r.autoFail?' → automatic FAILURE ('+r.autoFail+')':r.success?' → SUCCESS':' → FAILURE';
  return {ok:r.success,text:t};
}
function cbFoeSave(c,f,ab,dc,opt){
  const M=MON[f.key],adv=[],dis=[];let bonus=(M.saves&&M.saves[ab]!=null)?M.saves[ab]:M.ab[ab];
  if((ab==='str'||ab==='dex')&&['unconscious','paralyzed','stunned','petrified'].some(x=>f.cond.includes(x)))return {ok:false,text:f.name+' '+ABN[ab]+' save: automatic failure (helpless)'};
  if(ab==='dex'&&f.cond.includes('restrained'))dis.push('restrained');
  if(opt&&opt.adv)adv.push(opt.adv);if(opt&&opt.dis)dis.push(opt.dis);
  const cvb=opt&&opt.cover?opt.cover.bonus:0;
  const r=cbD20(cbMode(adv,dis),false);let bane=0;if(f.fx.bane){bane=dmDie(4)}
  const total=r.kept+bonus+cvb-bane,ok=total>=dc;
  return {ok,text:f.name+' '+ABN[ab]+' save: '+cbD20Text(r,adv,dis)+' '+sg(bonus)+(cvb?' + '+cvb+' '+opt.cover.label:'')+(bane?' - Bane '+bane:'')+' = '+total+' vs DC '+dc+' → '+(ok?'SUCCESS':'FAILURE')};
}

/* ---------- damage ---------- */
function cbFoeDamage(c,f,n,type,opt){
  const M=MON[f.key];opt=opt||{};let t='';
  if(M.imm&&M.imm.includes(type))return ' ('+f.name+' is immune to '+type+')';
  if(M.vuln&&M.vuln.includes(type)){n*=2;t+=' (vulnerable to '+type+': doubled to '+n+')'}
  if(n<=0)return t;
  f.hp-=n;
  if(f.fx.asleep){delete f.fx.asleep;cbDelCond(f,'unconscious');t+=' ('+f.name+' wakes up)'}
  if(f.fx.charmed){delete f.fx.charmed;cbDelCond(f,'charmed');t+=' (the charm breaks)'}
  if(f.hp<=0){
    if(M.fort&&type!=='radiant'&&!opt.crit){
      const dc=5+n,r=dmDie(20),tot=r+M.ab.con;
      if(tot>=dc){f.hp=1;return t+' → Undead Fortitude: Con save d20 ['+r+'] '+sg(M.ab.con)+' = '+tot+' vs DC '+dc+', it stays up with 1 HP!'}
      t+=' (Undead Fortitude save '+tot+' vs DC '+dc+' fails)';
    }
    f.hp=0;f.status='dead';t+=' → '+f.name+' falls!';
    if(cbCls(c)==='Warlock'&&opt.byPc){const L=c.character.level||1,tmp=Math.max(1,cbMod(c,'cha')+L),st=c.state;if(tmp>st.temp){st.temp=tmp;t+=' Dark One\'s Blessing: you gain '+tmp+' temporary HP (Charisma '+sg(cbMod(c,'cha'))+' + warlock level '+L+').'}else t+=' Dark One\'s Blessing: '+tmp+' temporary HP, but you already have '+st.temp+' (they do not add up).'}
  }else t+=' ('+f.name+' '+f.hp+'/'+f.max+' HP)';
  return t;
}
function cbPcDamage(c,n,type,crit){
  const st=c.state,cb=c.combat;let t='';
  if(cb&&cb.fx.rage&&['bludgeoning','piercing','slashing'].includes(type)){n=Math.floor(n/2);t+=' (halved by Rage to '+n+')'}
  if(st.death.dead||n<=0)return t;
  if(st.hp===0){
    st.death.f=Math.min(3,st.death.f+(crit?2:1));st.death.stable=false;
    if(st.death.f>=3){st.death.dead=true;return t+'. Damage while dying: '+(crit?'two failures':'one failure')+'. Three death save failures: you die.'}
    return t+'. Damage while dying: '+(crit?'two death save failures':'one death save failure')+' ('+st.death.f+'/3).';
  }
  const soak=Math.min(st.temp,n);st.temp-=soak;const left=st.hp-(n-soak);
  if(soak)t+=' ('+soak+' absorbed by temporary HP)';
  if(left<=0){
    const over=-left;dmDrop(st);if(!st.cond.includes('prone'))st.cond.push('prone');
    if(cb){cb.fx.rage=0;if(cb.conc)t+=cbEndConc(c,'you fell unconscious')}
    if(over>=st.hpMax){st.death.dead=true;return t+'. The damage beyond 0 HP equals your maximum: instant death.'}
    return t+'. You drop to 0 HP and fall unconscious!';
  }
  st.hp=left;t+=' (you: '+st.hp+'/'+st.hpMax+' HP)';
  if(cb&&cb.conc&&n-soak>0){const dc=Math.max(10,Math.floor((n-soak)/2)),s=cbPcSave(c,'con',dc,'concentration on '+cb.conc.spell);t+='. '+s.text;if(!s.ok)t+=cbEndConc(c,'concentration broken')}
  return t;
}
function cbHealPc(c,n){
  const st=c.state,was=st.hp;if(st.death.dead)return 0;
  st.hp=Math.min(st.hpMax,st.hp+n);if(was===0&&st.hp>0){dmRevive(st)}
  return st.hp-was;
}
function cbEndConc(c,why){
  const cb=c.combat;if(!cb||!cb.conc)return '';
  const sp=cb.conc.spell;cb.conc=null;
  ['bless','shieldOfFaith','heroism','protEvil','expRetreat'].forEach(k=>{delete cb.fx[k]});
  cb.foes.forEach(f=>{
    ['bane','faerie','hexed','trueStrike'].forEach(k=>{delete f.fx[k]});
    if(f.fx.entangled){delete f.fx.entangled;cbDelCond(f,'restrained')}
    if(f.fx.laugh){delete f.fx.laugh;cbDelCond(f,'incapacitated')}
  });
  return ' '+sp+' ends ('+why+').';
}

/* ---------- start ---------- */
function cbFresh(c){return {act:false,bonus:false,move:0,dash:0,dodge:false,disengage:false,attackAction:false,attackWith:'',sneak:false,bonusSpell:false,leveledAction:false}}
function dmCombatStart(c,spec){
  dmFeat(c);
  const list=Array.isArray(spec&&spec.enemies)?spec.enemies:[],keys=[],bad=[];
  list.slice(0,6).forEach(e=>{const k=dmMonKey(e&&(e.type||e.monster||e.key));if(!k){bad.push(String(e&&(e.type||e.name)||'?').slice(0,30));return}keys.push({k,name:dmClean(e.name,40).replace(/[<>]/g,'')})});
  if(!keys.length){dmLog('sys','The Dungeon Master tried to start a fight with enemies the app does not know ('+(bad.join(', ')||'none')+'), so no combat started.');return false}
  const cap=DM_BUDGET[c.settings.difficulty]||100;let cut=0;
  while(keys.length>1&&dmEncounterXP(keys.map(x=>x.k))>cap){keys.pop();cut++}
  const seen={};keys.forEach(x=>{const n=x.name||MON[x.k].name;seen[n]=(seen[n]||0)+1});
  const cnt={};
  const foes=keys.map((x,i)=>{const M=MON[x.k];let n=x.name||M.name;if(seen[n]>1){cnt[n]=(cnt[n]||0)+1;n+=' '+cnt[n]}return {id:'e'+(i+1),key:x.k,name:n,hp:M.hp,max:M.hp,ac:M.ac,cond:[],fx:{},status:'active',dodge:false}});
  /* initiative: the player uses the sheet's Dexterity (Lucky and conditions apply); enemies d20 + Dex */
  const pr=dmDoRoll(c,{kind:'check',ab:'dex',dc:10,adv:'normal'});
  const order=[{id:'pc',name:c.character.name||'You',init:pr.total,tb:cbMod(c,'dex')+0.5}];
  const parts=['You '+pr.total+' (d20 ['+pr.dice.join(', ')+']'+(pr.lucky?' Lucky':'')+' '+sg(pr.bonus)+')'];
  foes.forEach(f=>{const d=dmDie(20),m=MON[f.key].ab.dex;order.push({id:f.id,name:f.name,init:d+m,tb:m});parts.push(f.name+' '+(d+m)+' (d20 ['+d+'] '+sg(m)+')')});
  order.sort((a,b)=>b.init-a.init||b.tb-a.tb);
  c.combat={round:0,turn:order.length-1,order,foes,fx:{},conc:null,pc:cbFresh(c),react:false,events:[],plans:{},prompt:null,cur:null};
  cbMapMake(c,spec);
  c.pending=null;c.suggestions=[];c.postCombat=null;c.state.rest=false;
  dmLog('sys','Combat begins! '+foes.map(f=>f.name).join(', ')+(cut?' (the app removed '+cut+' enem'+(cut>1?'ies':'y')+' to keep the fight fair for '+DM_DIFF[c.settings.difficulty][0]+')':'')+(bad.length?' (unknown enemies ignored: '+bad.join(', ')+')':''));
  cbLog(c,'Initiative: '+parts.join(', ')+'. Turn order: '+order.map(o=>o.id==='pc'?'You':o.name).join(' → '));
  cbMapIntro(c);
  return true;
}
/* move through the turn order until it is the player's turn; enemy turns need the AI's plans */
function cbRun(c){
  const cb=c.combat;if(!cb)return;
  let guard=0;
  while(cb&&c.combat===cb&&guard++<40){
    if(cb.prompt)return;
    if(c.state.death.dead){cbFinish(c,'dead');return}
    if(!cb.foes.some(cbActive)){cbFinish(c,'victory');return}
    cb.turn=(cb.turn+1)%cb.order.length;if(cb.turn===0)cb.round++;
    const o=cb.order[cb.turn];
    if(o.id==='pc'){cbPcTurnStart(c);return}
    const f=cbFoe(c,o.id);if(!cbActive(f))continue;
    cb.cur=f.id;
    if(cbFoeTurn(c,f)==='paused')return;
  }
}
function cbNeedPlans(c){
  /* the AI plans before the enemies act. Called once per round, when the player's turn ends (or at the start if enemies go first) */
  const cb=c.combat;
  for(let i=1;i<=cb.order.length;i++){const o=cb.order[(cb.turn+i)%cb.order.length];if(o.id==='pc')return false;const f=cbFoe(c,o.id);if(cbActive(f))return true}
  return false;
}

/* ---------- player turn ---------- */
function cbPcTurnStart(c){
  const cb=c.combat,st=c.state;
  cb.cur='pc';cb.pc=cbFresh(c);cb.react=false;cb.events=[];
  if(cb.fx.shield){delete cb.fx.shield}
  if(cb.fx.rage){cb.fx.rage--;if(cb.fx.rage<=0){cb.fx.rage=0;cbLog(c,'Your Rage ends.')}}
  if(cb.fx.heroism&&st.hp>0){const m=typeof cb.fx.heroism==='number'?cb.fx.heroism:cbSpellStats(c,{}).mod;if(m>st.temp){st.temp=m;cbLog(c,'Heroism: you gain '+m+' temporary HP.')}}
  if(st.hp===0&&!st.death.dead){
    if(!st.death.stable){
      const r=dmDoRoll(c,{kind:'death'}),d=st.death;
      let t='Your turn, round '+cb.round+': death saving throw (rolled by the app) d20 ['+r.dice.join(', ')+']'+(r.lucky?' (Lucky)':'')+' = '+r.kept;
      if(r.nat20){st.hp=1;dmRevive(st);t+=' → natural 20! You regain 1 HP and wake up (still prone).';cbLog(c,t);cbEv(c,'Death save: natural 20, back up with 1 HP');return}
      if(r.success)d.s++;else d.f+=r.nat1?2:1;
      t+=r.success?' → success':r.nat1?' → natural 1: two failures':' → failure';
      t+=' ('+d.s+' successes, '+Math.min(3,d.f)+' failures)';
      if(d.f>=3){d.dead=true;t+='. You die.'}else if(d.s>=3){d.stable=true;d.s=0;d.f=0;t+='. You are stable, but still unconscious.'}
      cbLog(c,t);cbEv(c,'Death save: '+(d.dead?'third failure, the character dies':d.stable?'third success, stable':r.success?'success':'failure'));
      if(d.dead){cbFinish(c,'dead');return}
    }else{cbLog(c,'Your turn: you are unconscious but stable. The enemies leave you where you fell.');cbEv(c,'Unconscious and stable');cbFinish(c,'down');return}
    cbEndTurn(c);
  }
}
function cbCanAct(c){const cb=c.combat;return !!(cb&&cb.cur==='pc'&&!cb.prompt&&c.state.hp>0&&!c.state.death.dead&&!c.state.cond.some(x=>['incapacitated','stunned','paralyzed','unconscious','petrified'].includes(x)))}
function cbPcAtkMods(c,f,ranged,sit,ex){
  const st=c.state,adv=[],dis=[],pc=st.cond;
  if(sit==='adv')adv.push('situation');if(sit==='dis')dis.push('situation');
  if(pc.includes('poisoned'))dis.push('poisoned');if(pc.includes('prone'))dis.push('you are prone');if(pc.includes('restrained'))dis.push('restrained');
  if(pc.includes('blinded'))dis.push('blinded');if(pc.includes('frightened'))dis.push('frightened');if(pc.includes('invisible'))adv.push('invisible');
  if(st.exh>=3)dis.push('exhaustion');
  const far=ranged||(ex&&ex.far);
  if(f.cond.includes('prone'))(far?dis:adv).push(far?'target prone ('+(ranged?'ranged':'more than 5 ft away')+')':'target prone');
  if(['restrained','stunned','paralyzed','unconscious'].some(x=>f.cond.includes(x)))adv.push('target '+['restrained','stunned','paralyzed','unconscious'].filter(x=>f.cond.includes(x))[0]);
  if(f.dodge&&!cbHelpless(f))dis.push('target dodging');
  if(f.cond.includes('blinded'))adv.push('target blinded');if(f.cond.includes('petrified'))adv.push('target petrified');if(f.cond.includes('invisible'))dis.push('target invisible');
  if(f.fx.faerie)adv.push('Faerie Fire');if(f.fx.guided)adv.push('Guiding Bolt');if(f.fx.trueStrike)adv.push('True Strike');
  if(ex){(ex.adv||[]).forEach(x=>adv.push(x));(ex.dis||[]).forEach(x=>dis.push(x))}
  return {adv,dis};
}
/* one attack roll by the player (weapon or spell attack) */
function cbPcHit(c,f,bonus,ranged,sit,ex){
  const cvb=ex&&ex.cov?ex.cov.bonus:0,AC=f.ac+cvb;
  const m=cbPcAtkMods(c,f,ranged,sit,ex),r=cbD20(cbMode(m.adv,m.dis),dmLucky(c.character));
  let bless=0;if(c.combat.fx.bless)bless=dmDie(4);
  const total=r.kept+bonus+bless,hit=r.kept!==1&&(r.kept===20||total>=AC);
  const crit=hit&&(r.kept===20||(!ranged&&!(ex&&ex.far)&&['paralyzed','unconscious'].some(x=>f.cond.includes(x))));
  delete f.fx.guided;delete f.fx.trueStrike;
  const txt=cbD20Text(r,m.adv,m.dis)+' '+sg(bonus)+(bless?' + Bless '+bless:'')+' = '+total+' vs AC '+AC+(cvb?' ('+f.ac+' + '+cvb+' '+ex.cov.label+')':'')+' → '+(r.kept===1?'natural 1, MISS':!hit?'MISS':crit?(r.kept===20?'natural 20, CRITICAL HIT!':'CRITICAL HIT (helpless target)'):'HIT');
  return {hit,crit,mode:r.mode,txt};
}
function cbEndSanctuary(c){if(c.combat.fx.sanctuary){delete c.combat.fx.sanctuary;return ' Your Sanctuary ends.'}return ''}
function cbAttack(c,name,tid,sit,kind){
  const cb=c.combat,pc=cb.pc,f=cbFoe(c,tid),w=cbWeapon(c,name);
  if(!cbCanAct(c)||!f||!cbActive(f)||!w)return 'Pick a weapon and a target.';
  const ex=cbAtkEx(c,f,w);if(ex&&ex.err)return ex.err;
  if(kind==='action'){if(pc.act)return 'You already used your action.';pc.act=true;pc.attackAction=true;pc.attackWith=name}
  else{if(pc.bonus)return 'You already used your bonus action.';if(!cbBonusAttacks(c).some(b=>b.kind===kind&&b.weapons.includes(name)))return 'That bonus attack is not available.';pc.bonus=true}
  const h=cbPcHit(c,f,w.bonus,ex?ex.ranged:w.ranged,sit,ex);
  let t=(kind==='offhand'?'Off-hand attack':kind==='martial'?'Martial Arts bonus strike':'You attack')+' '+f.name+' with '+name+': '+h.txt;
  if(h.hit){
    let dice=w.dice;
    if(kind==='offhand'&&!cbHasFeat(c,'Fighting Style: Two-Weapon Fighting')){const m=dice.match(/^(\d+d\d+)([+-]\d+)?$/);if(m&&m[2]&&+m[2]>0)dice=m[1]}
    const gwf=cbHasFeat(c,'Fighting Style: Great Weapon Fighting')&&!w.ranged&&(w.twoH||/versatile/.test((WEAP[name.toLowerCase()]||{}).props||''));
    const d=cbRoll(dice,h.crit,{gwf});let total=d.total,extra='';
    const strMelee=!(ex?ex.ranged:w.ranged)&&(!w.finesse||cbMod(c,'str')>=cbMod(c,'dex'));
    if(cb.fx.rage&&strMelee){const rb=cbRageDmg(c);total+=rb;extra+=' + Rage '+rb}
    if(cbCls(c)==='Rogue'&&!pc.sneak&&h.mode==='adv'&&(w.finesse||w.ranged)){const s=cbRoll(lvSneak(c),h.crit);total+=s.total;pc.sneak=true;extra+=' + Sneak Attack '+s.text}
    t+='. Damage '+d.text+extra+' = '+total+' '+w.type+cbFoeDamage(c,f,total,w.type,{crit:h.crit,byPc:true});
    if(f.fx.hexed&&f.hp>0&&cbActive(f)){const x=cbRoll('1d6',h.crit);t+='. Hex '+x.text+' = '+x.total+' necrotic'+cbFoeDamage(c,f,x.total,'necrotic',{byPc:true})}
    cbEv(c,(kind==='action'?'Attacked ':'Bonus attack on ')+f.name+' with '+name+': '+(h.crit?'critical hit':'hit')+', '+(f.status==='dead'?f.name+' is defeated':f.name+' wounded'));
  }else cbEv(c,(kind==='action'?'Attacked ':'Bonus attack on ')+f.name+' with '+name+': missed');
  t+=cbEndSanctuary(c);
  cbLog(c,t);return '';
}
function cbBonusAttacks(c){
  const cb=c.combat,pc=cb.pc,out=[];if(!pc.attackAction||pc.bonus)return out;
  const used=cbWeapon(c,pc.attackWith);if(!used)return out;
  if(cbCls(c)==='Monk'&&used.monk)out.push({kind:'martial',label:'Martial Arts strike',weapons:['Unarmed Strike']});
  if(used.light&&!used.ranged){
    const inv=c.state.inv,qty=n=>(inv.find(i=>i.name.toLowerCase()===n.toLowerCase())||{qty:0}).qty;
    const ws=(c.character.attacks||[]).map(a=>cbWeapon(c,a.name)).filter(w=>w&&w.light&&!w.ranged&&(w.name!==used.name||qty(w.name)>=2)).map(w=>w.name);
    if(ws.length)out.push({kind:'offhand',label:'Off-hand attack',weapons:ws});
  }
  return out;
}

/* ---------- spells ---------- */
function cbCastCheck(c,raw){
  const cb=c.combat,pc=cb.pc,info=dmSpellInfo(raw);info.raw=raw;
  if(!cbCanAct(c))return {err:'You cannot act right now.'};
  if(info.t==='reaction')return {err:'Cast on an enemy\'s turn, when it is offered.'};
  if(cb.fx.rage)return {err:'You cannot cast spells while raging.'};
  const lv=info.l!=null?info.l:(cbSpellList(c).find(s=>s.raw===raw)||{lv:1}).lv;info.l=lv;
  if(lv>0&&!cbSlotOk(c,info))return {err:'No spell slots left.'};
  if(info.t==='bonus'){if(pc.bonus)return {err:'Bonus action already used.'};if(pc.leveledAction)return {err:'After casting a leveled spell with your action, you cannot cast a bonus-action spell this turn.'}}
  else{if(pc.act)return {err:'Action already used.'};if(pc.bonusSpell&&lv>0)return {err:'After a bonus-action spell, your action can only cast a cantrip.'}}
  if(info.fx==='mageArmor'&&cbWornArmor(c))return {err:'Mage Armor only works without armor.'};
  if(info.fx==='shillelagh'&&!(c.character.attacks||[]).some(a=>/^(club|quarterstaff)$/i.test(a.name)))return {err:'You need a club or quarterstaff.'};
  return {info};
}
function cbCast(c,raw,tids){return cbCastCore(c,raw,tids)}
function cbCastCore(c,raw,tids){
  const chk=cbCastCheck(c,raw);if(chk.err)return chk.err;
  const info=chk.info,cb=c.combat,pc=cb.pc,st=c.state,S2=cbSpellStats(c,info);
  const targets=(tids||[]).map(id=>cbFoe(c,id)).filter(f=>f&&cbActive(f));
  const hostile=['atk','save','missile','mark','sleep'].includes(info.k)&&info.fx!=='trueStrike'||info.fx==='hexed';
  if(['atk','save','mark'].includes(info.k)&&!targets.length)return 'Pick a target.';
  if(info.k==='missile'&&!targets.length)return 'Pick a target.';
  if(info.k==='atk'&&targets.length>1)targets.length=1;
  if(info.k==='save'&&targets.length>(info.multi||1))return 'This spell can affect at most '+(info.multi||1)+' target'+((info.multi||1)>1?'s':'')+'.';
  if(cb.map){const e=cbMapSpellCheck(c,info,targets);if(e)return e}
  /* spend */
  if(info.t==='bonus'){pc.bonus=true;pc.bonusSpell=true}else{pc.act=true;if(info.l>0)pc.leveledAction=true}
  let t='You cast '+info.name+cbSpendSlot(c,info);
  if(info.conc){if(cb.conc)t+='.'+cbEndConc(c,'you started concentrating on '+info.name);cb.conc={spell:info.name}}
  const ev=[];
  switch(info.k){
    case 'atk':{
      const f=targets[0],h=cbPcHit(c,f,S2.atk,info.r==='ranged','normal',cb.map?cbSpellEx(c,f,info):null);t+=' at '+f.name+': spell attack '+h.txt;
      if(h.hit){const d=cbRoll(info.d,h.crit);t+='. Damage '+d.text+' = '+d.total+' '+info.dt+cbFoeDamage(c,f,d.total,info.dt,{crit:h.crit,byPc:true});
        if(info.fx==='guided'&&cbActive(f)){f.fx.guided=true;t+='. The next attack against it has advantage.'}
        if(f.fx.hexed&&cbActive(f)){const x=cbRoll('1d6',h.crit);t+='. Hex '+x.text+' necrotic'+cbFoeDamage(c,f,x.total,'necrotic',{byPc:true})}}
      ev.push(info.name+' at '+f.name+': '+(h.hit?(h.crit?'critical hit':'hit')+(f.status==='dead'?', defeated':''):'missed'));break;
    }
    case 'save':{
      targets.forEach(f=>{
        const M=MON[f.key];
        if(info.only&&M.type!==info.only){t+='. '+f.name+' is not a '+info.only+', so it is unaffected';ev.push(info.name+': '+f.name+' unaffected');return}
        if(info.dumb&&M.ab.int>-4){t+='. '+f.name+' is too intelligent for this spell';ev.push(info.name+': '+f.name+' unaffected');return}
        if(info.notDumb&&M.ab.int<=-3){t+='. '+f.name+' is too simple-minded to be affected';ev.push(info.name+': '+f.name+' unaffected');return}
        const s=cbFoeSave(c,f,info.save,S2.dc,{adv:info.adv?'it is fighting you':(f.key==='cultist'&&info.fx==='charmed'?'Dark Devotion':''),cover:cb.map&&info.save==='dex'&&!info.nocover?mapCover(c,'pc',f.id):null});t+='. '+s.text;
        if(info.d){const d=cbRoll(info.d,false);let n=s.ok?(info.half?Math.floor(d.total/2):0):d.total;
          if(n>0)t+=', damage '+d.text+(s.ok?' halved':'')+' = '+n+' '+info.dt+cbFoeDamage(c,f,n,info.dt,{byPc:true});else if(s.ok)t+=', no damage'}
        if(!s.ok&&info.fx&&cbActive(f)){
          const fx=info.fx;
          if(fx==='prone'||fx==='commanded'||fx==='laugh')cbAddCond(f,'prone');
          if(fx==='entangled'){cbAddCond(f,'restrained');f.fx.entangled=S2.dc}
          else if(fx==='laugh'){cbAddCond(f,'incapacitated');f.fx.laugh=S2.dc}
          else if(fx==='charmed'){cbAddCond(f,'charmed');f.fx.charmed=true}
          else if(fx!=='prone')f.fx[fx]=true;
          t+=': '+SPX_NOTE[fx];
        }
        ev.push(info.name+' on '+f.name+': '+(s.ok?'resisted':'took effect')+(f.status==='dead'?', defeated':''));
      });break;
    }
    case 'missile':{
      const parts=[];for(let i=0;i<(info.darts||3);i++){const f=targets[i%targets.length];if(!cbActive(f))continue;const d=cbRoll('1d4+1',false);parts.push('dart at '+f.name+' '+d.text+' = '+d.total+' force'+cbFoeDamage(c,f,d.total,'force',{byPc:true}))}
      t+=': '+({3:'three',4:'four',5:'five'}[info.darts||3]||info.darts)+' glowing darts strike automatically. '+parts.join('; ');ev.push('Magic Missile hits '+targets.map(f=>f.name+(f.status==='dead'?' (defeated)':'')).join(', '));break;
    }
    case 'heal':{const d=cbRoll(info.d,false),n=d.total+S2.mod,got=cbHealPc(c,Math.max(0,n));t+=' on yourself: '+d.text+' '+sg(S2.mod)+' = '+n+' → +'+got+' HP ('+st.hp+'/'+st.hpMax+')';ev.push(info.name+': healed '+got+' HP');break}
    case 'temp':{const d=cbRoll(info.d,false);if(d.total>st.temp)st.temp=d.total;t+=': '+d.text+' = '+d.total+' temporary HP';ev.push(info.name+': '+d.total+' temporary HP');break}
    case 'buff':{
      if(info.fx==='mageArmor'){st.mageArmor=true;t+=': your AC is now '+cbAC(c)}
      else{cb.fx[info.fx]=true;if(info.fx==='expRetreat'){pc.dash+=cbSpeed(c);t+=' and Dash as part of it (+'+cbSpeed(c)+' ft)'}if(info.fx==='shieldOfFaith')t+=': your AC is now '+cbAC(c)}
      t+='. '+SPX_BUFF[info.fx];ev.push('Cast '+info.name+' on themself');break;
    }
    case 'mark':{const f=targets[0];f.fx[info.fx]=true;t+=' on '+f.name+': '+SPX_NOTE[info.fx];ev.push(info.name+' on '+f.name);break}
    case 'sleep':{
      const d=cbRoll('5d8',false);let pool=d.total;const hit=[];
      t+=': '+d.text+' = '+pool+' hit points of creatures fall asleep, weakest first';
      cb.foes.filter(f=>cbActive(f)&&MON[f.key].type!=='undead'&&!f.cond.includes('unconscious')&&(!cb.map||cbMapInSpell(c,f,info))).sort((a,b)=>a.hp-b.hp).forEach(f=>{if(f.hp<=pool&&pool>0){pool-=f.hp;cbAddCond(f,'unconscious');cbAddCond(f,'prone');f.fx.asleep=true;hit.push(f.name)}else pool=0});
      t+='. '+(hit.length?hit.join(', ')+' fall'+(hit.length===1?'s':'')+' asleep (damage wakes them).':'Nobody is affected.')+(cb.foes.some(f=>cbActive(f)&&MON[f.key].type==='undead')?' Undead are immune.':'');
      ev.push('Sleep: '+(hit.join(', ')||'no one')+' asleep');break;
    }
    default:{t+='. This spell has a story effect only: the Dungeon Master describes what happens.';ev.push('Cast '+info.name+(targets.length?' at '+targets.map(f=>f.name).join(', '):''))}
  }
  if(hostile)t+=cbEndSanctuary(c);
  cbLog(c,t);ev.forEach(e=>cbEv(c,e));return '';
}

/* ---------- other actions ---------- */
function cbSimple(c,what){
  const cb=c.combat,pc=cb.pc;if(!cbCanAct(c))return 'You cannot act right now.';
  if(what==='dashbonus'){if(!cb.fx.expRetreat)return 'Not available.';if(pc.bonus)return 'Bonus action already used.';pc.bonus=true;pc.dash+=cbSpeed(c);cbLog(c,'You Dash as a bonus action (Expeditious Retreat): +'+cbSpeed(c)+' ft of movement.');cbEv(c,'Dashed (Expeditious Retreat)');return ''}
  if(pc.act)return 'You already used your action.';pc.act=true;
  if(what==='dodge'){pc.dodge=true;cbLog(c,'You take the Dodge action: attacks against you have disadvantage until your next turn, and you have advantage on Dexterity saves.');cbEv(c,'Took the Dodge action')}
  if(what==='dash'){pc.dash+=cbSpeed(c);cbLog(c,'You Dash: +'+cbSpeed(c)+' ft of movement this turn.');cbEv(c,'Dashed')}
  if(what==='disengage'){pc.disengage=true;cbLog(c,'You Disengage: your movement does not provoke opportunity attacks this turn.');cbEv(c,'Disengaged')}
  return '';
}
function cbMoveLeft(c){const pc=c.combat.pc;return Math.max(0,cbSpeed(c)+pc.dash-pc.move)}
function cbMove(c,ft,stand){
  const cb=c.combat,pc=cb.pc,st=c.state;if(!cbCanAct(c))return 'You cannot act right now.';
  if(stand){const cost=Math.ceil(cbSpeed(c)/2);if(!st.cond.includes('prone'))return 'You are not prone.';if(cbMoveLeft(c)<cost)return 'Not enough movement to stand.';pc.move+=cost;st.cond=st.cond.filter(x=>x!=='prone');cbLog(c,'You stand up (costs '+cost+' ft of movement).');cbEv(c,'Stood up');return ''}
  ft=+ft;if(!(ft>0)||ft>cbMoveLeft(c))return 'Not enough movement.';
  pc.move+=ft;cbLog(c,'You move '+ft+' ft'+(st.cond.includes('prone')?' (crawling)':'')+' ('+cbMoveLeft(c)+' ft left).');cbEv(c,'Moved '+ft+' ft');return '';
}
function cbUseItem(c,name){
  const cb=c.combat,pc=cb.pc,st=c.state,it=dmFindItem(st,name);if(!cbCanAct(c))return 'You cannot act right now.';
  if(!it)return 'Item not found.';if(pc.act)return 'You already used your action.';pc.act=true;
  if(/potion of healing/i.test(it.name)){const d=cbRoll('2d4+2',false),got=cbHealPc(c,d.total);it.qty--;if(!it.qty)st.inv.splice(st.inv.indexOf(it),1);cbLog(c,'You drink a Potion of Healing: '+d.text+' = '+d.total+' → +'+got+' HP ('+st.hp+'/'+st.hpMax+').');cbEv(c,'Drank a potion of healing (+'+got+' HP)');return ''}
  cbLog(c,'You use your '+it.name+' (the Dungeon Master describes the effect).');cbEv(c,'Used item: '+it.name);return '';
}
function cbFeature(c,what){
  const cb=c.combat,pc=cb.pc,st=c.state,F=dmFeat(c);if(!cbCanAct(c))return 'You cannot act right now.';
  if(what==='rage'){
    if(cbCls(c)!=='Barbarian')return 'Not available.';if(pc.bonus)return 'Bonus action already used.';if(cb.fx.rage)return 'You are already raging.';if(F.rage<=0)return 'No rages left until a long rest.';
    if((c.character.equipment||[]).some(i=>i.type==='armor'&&ARMOR[i.name.toLowerCase()]&&ARMOR[i.name.toLowerCase()].kind==='heavy'))return 'You cannot rage in heavy armor.';
    pc.bonus=true;F.rage--;cb.fx.rage=10;if(cb.conc)cbLog(c,cbEndConc(c,'raging'));
    cbLog(c,'You RAGE! (bonus action, '+F.rage+' left): +2 damage on Strength melee attacks, resistance to bludgeoning, piercing and slashing, advantage on Strength checks and saves.');cbEv(c,'Entered a rage');return '';
  }
  if(what==='secondwind'){
    if(cbCls(c)!=='Fighter')return 'Not available.';if(pc.bonus)return 'Bonus action already used.';if(!F.secondWind)return 'Second Wind is used until you rest.';if(st.hp>=st.hpMax)return 'You are at full HP.';
    pc.bonus=true;F.secondWind=false;const d=cbRoll('1d10+'+((c.character&&c.character.level)||1),false),got=cbHealPc(c,d.total);cbLog(c,'Second Wind: '+d.text+' = '+d.total+' → +'+got+' HP ('+st.hp+'/'+st.hpMax+').');cbEv(c,'Used Second Wind (+'+got+' HP)');return '';
  }
  if(what==='loh'){
    if(cbCls(c)!=='Paladin')return 'Not available.';if(pc.act)return 'You already used your action.';if(F.loh<=0)return 'Your Lay on Hands pool is empty.';if(st.hp>=st.hpMax)return 'You are at full HP.';
    const n=Math.min(F.loh,st.hpMax-st.hp);pc.act=true;F.loh-=n;cbHealPc(c,n);cbLog(c,'Lay on Hands: you restore '+n+' HP ('+st.hp+'/'+st.hpMax+'; '+F.loh+' left in the pool).');cbEv(c,'Used Lay on Hands (+'+n+' HP)');return '';
  }
  return 'Not available.';
}

/* ---------- enemy turns ---------- */
/* an enemy's ability check: advantage and disadvantage from effects (leveling part 2c hooks in) */
function cbFoeCheckMods(c,f,ab){return {adv:[],dis:[]}}
function cbDefaultPlan(c,f){const M=MON[f.key];if(c.state.hp===0&&M.type!=='undead')return {action:'hold',auto:true};return {action:'attack',attack:M.atk[0].n,auto:true}}
function cbFoeLine(c,text){if(text)dmLog('dm',dmNarr(text,240),{foe:true})}
function cbFoeTurn(c,f){
  const cb=c.combat,M=MON[f.key],st=c.state;
  f.dodge=false;f.react=false;f.stood=false;cb.fstate=null;
  if(f.fx.commanded){delete f.fx.commanded;cbLog(c,f.name+' obeys the Command and grovels: it loses this turn.');return cbFoeEnd(c,f)}
  if(f.fx.asleep||cbHelpless(f)){cbLog(c,f.name+' is '+(f.fx.asleep?'asleep':f.fx.laugh?'helpless with laughter':f.cond.filter(x=>['unconscious','incapacitated','stunned','paralyzed'].includes(x))[0])+' and cannot act.');return cbFoeEnd(c,f)}
  if(f.cond.includes('prone')){cbDelCond(f,'prone');f.stood=true;cbLog(c,f.name+' stands up (half its movement).')}
  if(f.fx.entangled){const m=cbFoeCheckMods(c,f,'str'),rr=cbD20(cbMode(m.adv,m.dis),false),r=rr.kept,tot=r+M.ab.str,ok=tot>=f.fx.entangled;cbLog(c,f.name+' struggles against the vines: Strength check '+(rr.dice.length>1||m.adv.length||m.dis.length?cbD20Text(rr,m.adv,m.dis):'d20 ['+r+']')+' '+sg(M.ab.str)+' = '+tot+' vs DC '+f.fx.entangled+' → '+(ok?'breaks free':'still restrained')+'.');if(ok){delete f.fx.entangled;cbDelCond(f,'restrained')}return cbFoeEnd(c,f)}
  let plan=cb.plans[f.id];delete cb.plans[f.id];
  if(!plan||typeof plan!=='object')plan=cbDefaultPlan(c,f);
  const act=String(plan.action||'attack').toLowerCase();
  if(cb.map){const r=cbMapFoeTurn(c,f,plan,act);if(r)return r}
  if(act==='flee'){f.status='fled';cbLog(c,f.name+' flees the fight.');cbFoeLine(c,plan.text);return 'done'}
  if(act==='surrender'){f.status='surrendered';cbLog(c,f.name+' surrenders.');cbFoeLine(c,plan.text);return 'done'}
  if(act==='dodge'){f.dodge=true;cbLog(c,f.name+' takes the Dodge action.');cbFoeLine(c,plan.text);return cbFoeEnd(c,f)}
  if(act!=='attack'){cbLog(c,f.name+' '+(act==='dash'?'dashes':act==='disengage'?'disengages':'holds its ground')+'.');cbFoeLine(c,plan.text);return cbFoeEnd(c,f)}
  return cbFoeAttack(c,f,plan);
}
function cbFoeAttack(c,f,plan){
  const cb=c.combat,M=MON[f.key],st=c.state;
  if(f.fx.charmed){cbLog(c,f.name+' is charmed and will not attack you.');return cbFoeEnd(c,f)}
  if(st.death.dead)return 'done';
  if(cb.fx.sanctuary){const s=cbFoeSave(c,f,'wis',typeof cb.fx.sanctuary==='number'?cb.fx.sanctuary:cbSpellStats(c,{}).dc,null);cbLog(c,'Sanctuary: '+s.text+(s.ok?'':'. '+f.name+' cannot bring itself to attack you.'));if(!s.ok)return cbFoeEnd(c,f)}
  let atk=M.atk.find(a=>a.n.toLowerCase()===String(plan.attack||'').toLowerCase())||M.atk[0],mx=null;
  if(cb.map){mx=cbMapFoeAtkPick(c,f,atk);if(mx.err){cbLog(c,mx.err);cbFoeLine(c,plan.text);return cbFoeEnd(c,f)}if(mx.note)cbLog(c,mx.note);atk=mx.atk}
  const ranged=atk.r==='ranged',adv=[],dis=[],pcC=st.cond,down=st.hp===0;
  ['poisoned','prone','restrained','blinded','frightened'].forEach(x=>{if(f.cond.includes(x))dis.push(f.name+' '+x)});
  if(f.fx.mocked){dis.push('Vicious Mockery');delete f.fx.mocked}
  if(cb.pc.dodge&&!down)dis.push('you are dodging');
  if(pcC.includes('prone'))(ranged?dis:adv).push(ranged?'you are prone (ranged)':'you are prone');
  if(down||['restrained','paralyzed','stunned'].some(x=>pcC.includes(x)))adv.push(down?'you are unconscious':'you are restrained');
  if(pcC.includes('invisible'))dis.push('you are invisible');
  if(f.cond.includes('invisible'))adv.push(f.name+' invisible');if(pcC.includes('blinded'))adv.push('you are blinded');if(pcC.includes('petrified'))adv.push('you are petrified');
  if(M.pack&&cb.foes.some(o=>o!==f&&cbActive(o)&&!cbHelpless(o)&&(!cb.map||mapD(c,o.id,'pc')<=5)))adv.push('Pack Tactics');
  if(cb.fx.protEvil&&M.type==='undead')dis.push('Protection from Evil and Good');
  if(mx){mx.adv.forEach(x=>adv.push(x));mx.dis.forEach(x=>dis.push(x))}
  const cvb=mx?mx.cov.bonus:0;
  const r=cbD20(cbMode(adv,dis),false);let bane=0;if(f.fx.bane)bane=dmDie(4);
  const total=r.kept+atk.b-bane,ac=cbAC(c)+cvb,hit=r.kept!==1&&(r.kept===20||total>=ac),crit=hit&&(r.kept===20||((down||pcC.includes('paralyzed'))&&!ranged));
  const roll={dice:r.dice,kept:r.kept,total,crit,txt:f.name+' attacks you with '+atk.n+': '+cbD20Text(r,adv,dis)+' '+sg(atk.b)+(bane?' - Bane '+bane:'')+' = '+total+' vs your AC '+ac+(cvb?' ('+mx.cov.label+')':'')};
  if(hit&&r.kept!==20&&!down&&!cb.react&&cbKnows(c,'Shield')&&cbAnySlot(c)&&total<ac+5){
    cb.prompt={kind:'shield',foe:f.id,atk:atk.n,roll,cov:cvb,plan:{hit:plan.hit,miss:plan.miss}};cbLog(c,roll.txt+' → it would HIT.');return 'paused';
  }
  return cbFoeResolve(c,f,atk,roll,hit,plan,roll.txt+' → ','');
}
function cbFoeResolve(c,f,atk,roll,hit,plan,pre,note){
  const st=c.state,cb=c.combat;
  if(!hit){cbLog(c,pre+(roll.kept===1?'natural 1, MISS.':'MISS.')+(note||''));cbFoeLine(c,plan.miss);return cbFoeEnd(c,f)}
  const d=cbRoll(atk.d,roll.crit);
  let t=pre+(roll.crit?'CRITICAL HIT! ':'HIT. ')+'Damage '+d.text+' = '+d.total+' '+atk.t+cbPcDamage(c,d.total,atk.t,roll.crit);
  if(atk.rider&&st.hp>0&&!st.death.dead){
    const R=atk.rider,s=cbPcSave(c,R.save,R.dc,atk.n);t+=' '+s.text+'.';
    if(R.cond&&!s.ok){if(!st.cond.includes(R.cond))st.cond.push(R.cond);t+=' You are knocked '+R.cond+'!'}
    if(R.dmg){const x=cbRoll(R.dmg,false),n=s.ok?(R.half?Math.floor(x.total/2):0):x.total;if(n>0)t+=' Poison '+x.text+(s.ok?' halved':'')+' = '+n+' '+R.dt+cbPcDamage(c,n,R.dt,false)}
  }
  cbLog(c,t);cbFoeLine(c,plan.hit);
  if(st.death.dead)return 'done';
  if(st.hp>0&&!cb.react&&cbKnows(c,'Hellish Rebuke')&&cbAnySlot(c)&&cbActive(f)){cb.prompt={kind:'rebuke',foe:f.id};return 'paused'}
  return cbFoeEnd(c,f);
}
function cbFoeEnd(c,f){
  delete f.fx.mocked;
  if(c.combat&&c.combat.map){if(cbMapEndHook(c,f)==='paused')return 'paused';cbMapFalls(c)}
  if(f.fx.laugh&&cbActive(f)){const s=cbFoeSave(c,f,'wis',f.fx.laugh,null);cbLog(c,'End of its turn, Hideous Laughter: '+s.text+(s.ok?'. It stops laughing.':''));if(s.ok){delete f.fx.laugh;cbDelCond(f,'incapacitated')}}
  return 'done';
}
/* answers to the reaction prompts */
function cbAnswer(c,yes){
  const cb=c.combat,p=cb&&cb.prompt;if(!p)return;
  const f=cbFoe(c,p.foe),st=c.state;cb.prompt=null;
  if(p.kind==='shield'){
    const atk=MON[f.key].atk.find(a=>a.n===p.atk)||MON[f.key].atk[0];
    if(yes){const sl=cbReactSlot(c,'Shield');cb.react=true;cb.fx.shield=true;const ac=cbAC(c)+(p.cov||0);
      cbLog(c,'You cast Shield (reaction, '+sl.txt+'): AC '+ac+' until your next turn.');cbEv(c,'Cast Shield as a reaction');
      cbFoeResolve(c,f,atk,p.roll,p.roll.total>=ac,p.plan,f.name+'\'s attack: ',' The attack ('+p.roll.total+') now misses your AC '+ac+'.');
    }else cbFoeResolve(c,f,atk,p.roll,true,p.plan,'You take the hit. ','');
  }else if(p.kind==='rebuke'){
    if(yes){
      const sl=cbReactSlot(c,'Hellish Rebuke');cb.react=true;const S2=cbSpellStats(c,{}),s=cbFoeSave(c,f,'dex',S2.dc,null),d=cbRoll((sl.lv+1)+'d10',false),n=s.ok?Math.floor(d.total/2):d.total;
      cbLog(c,'You cast Hellish Rebuke at '+f.name+' (reaction, '+(sl.lv===1?'1st-level slot':sl.txt)+'): '+s.text+', fire '+d.text+(s.ok?' halved':'')+' = '+n+cbFoeDamage(c,f,n,'fire',{byPc:true}));cbEv(c,'Hellish Rebuke on '+f.name+(f.status==='dead'?': defeated':''));
    }
    cbFoeEnd(c,f);
  }else if(p.kind==='oa'){cbMapOAAnswer(c,p,yes)}
  if(cb.map)cbMapFalls(c);
  cbRun(c);
}

/* ---------- ending ---------- */
function cbEndTurn(c){
  const cb=c.combat;if(!cb)return;cb.cur=null;
  if(!cb.foes.some(cbActive)){cbFinish(c,'victory');return}
  cbAsk(c,{type:'combat',phase:'turn',text:cb.events.join('; ')||'The player did nothing notable this turn.'});
}
function cbFinish(c,why){
  const cb=c.combat;if(!cb)return;const st=c.state;dmFeat(c);
  const counts=f=>why==='escaped'||why==='down'?(f.status==='dead'||f.status==='surrendered'):true;
  const xp=why==='dead'?0:cb.foes.filter(counts).reduce((a,f)=>a+MON[f.key].xp,0);
  cbEndConc(c,'the fight is over');
  if(st.hp>0)st.cond=st.cond.filter(x=>x!=='prone');
  st.xp+=xp;
  const outcome=cb.foes.map(f=>f.name+': '+({dead:'defeated',fled:'fled',surrendered:'surrendered',active:why==='peace'?'stood down':'still there'}[f.status])).join(', ');
  const events=cb.events.join('; ');
  c.combat=null;
  if(why==='dead'){dmAfterState(c);return}
  let wake='';
  if(st.hp===0&&st.death.stable){const h=dmDie(4);st.hp=1;dmRevive(st);st.cond=st.cond.filter(x=>x!=='prone');wake=' After '+h+' hour'+(h>1?'s':'')+' (1d4 rolled: '+h+') you regain 1 HP and wake up.'}
  dmLog('sys','Combat over ('+({victory:'victory',escaped:'you escaped',peace:'the fight ended peacefully',down:'you were knocked out'}[why]||why)+'). '+outcome+'. +'+xp+' XP (total '+st.xp+' XP).'+wake);
  c.postCombat={xp,why};
  cbAsk(c,{type:'event',noCombat:true,text:'THE COMBAT HAS ENDED ('+why+'). Last actions: '+(events||'none')+'. Enemy outcomes: '+outcome+'. The app awarded '+xp+' XP.'+(wake?' The character was unconscious and stable; after some hours they woke with 1 HP.':'')+(why==='down'?' The enemies did not finish the character off: decide fairly what they did instead (left, robbed, captured or dragged them somewhere) and fail forward.':'')+' Narrate the aftermath in under 90 words in the usual style. If defeated or surrendered enemies plausibly carried something, you may add modest loot with add_item or gold. Do not start another combat in this reply, and do not add short_rest or long_rest changes: the app offers rests itself.'});
}
function cbAsk(c,input){if(DM.inHandle)c.nextAsk=input;else dmAsk(input)}

/* ---------- rests after combat (5E rules, applied by the app) ---------- */
function cbRestFeat(c,kind){
  const F=dmFeat(c),st=c.state,out=[];
  if(kind==='long'){F.rage=2;F.secondWind=true;F.loh=5;F.arcane=true;if(st.mageArmor){st.mageArmor=false;out.push('Mage Armor ends')}}
  else{
    if(cbCls(c)==='Fighter'&&!F.secondWind){F.secondWind=true;out.push('Second Wind recharged')}
    if(cbCls(c)==='Wizard'&&F.arcane&&st.slots&&st.slots.used>0){st.slots.used--;F.arcane=false;out.push('Arcane Recovery: 1 spell slot regained')}
  }
  return out;
}
function cbShortRest(c){
  const st=c.state;c.postCombat=null;if(st.hp===0)return;
  st.rest=true;const out=['Short rest (1 hour)'];
  if(st.slots&&st.slots.pact&&st.slots.used){st.slots.used=0;out.push('Pact Magic slots restored')}
  out.push(...cbRestFeat(c,'short'));
  dmLog('sys',out.join('. ')+'. You can spend hit dice to heal with the button in the status panel.');
  return dmEventCheck(c,'resting');
}
function cbLongRest(c){
  const st=c.state;c.postCombat=null;
  const r=dmApply(c,[{op:'long_rest'}]);
  const ti=DM_TIMES.indexOf(st.time)+3,day=st.day+(ti>=DM_TIMES.length?1:0);
  const r2=dmApply(c,[{op:'time',day,time:DM_TIMES[ti%DM_TIMES.length]}]);
  dmLog('sys',[...r.applied,...r.rejected,...r2.applied].join('. ')+'.');
  return dmEventCheck(c,'resting');
}
