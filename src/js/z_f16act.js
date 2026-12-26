/* ===== ENEMY ACTIONS: bonus actions, reactions, recharge abilities, surprise (SRD 5.1) =====
   The app decides and rolls: Gnoll Rampage, Goblin Nimble Escape (Disengage), Orc Aggressive, Bandit captain Parry,
   Giant spider Web (recharge 5–6), the new Hell hound and its Fire Breath (recharge 5–6), surprise and Bugbear Surprise Attack. */
const F16={plus:null,ramp:null};
/* SRD Stealth bonuses of the monsters (the rest use Dexterity) */
const F16_STEALTH={goblin:6,bugbear:6,scout:6,wolf:4,direwolf:4,giantwolfspider:7,giantspider:7,lizardfolk:4,poisonoussnake:0,panther:6,kobold:2,hellhound:1,ghoul:2,veteran:1};
/* ---------- the Hell hound (CR 3, fiend) ---------- */
MON.hellhound={name:'Hell hound',cr:'3',xp:700,ac:15,hp:45,speed:50,type:'fiend',pack:true,imm:['fire'],ab:{str:3,dex:1,con:2,int:-2,wis:1,cha:-2},
  atk:[{n:'Bite',b:5,d:'1d8+3',t:'piercing',r:'melee',plus:{d:'2d6',t:'fire'}}],breath:{n:'Fire Breath',d:'6d6',t:'fire',dc:12,save:'dex',cone:15},
  traits:'Bite deals 2d6 extra fire; Fire Breath (recharge 5–6): a 15-ft cone, Dexterity save DC 12, 6d6 fire, half on a success; immune to fire; Pack Tactics; Keen Hearing and Smell; darkvision 60 ft'};
F2_PP.hellhound=15;F15_NEW.push('hellhound');
F15_THEMES.fiends=['hellhound','cultist'];F15_THEMES.cult.push('hellhound');
MON_ART.hellhound=()=>'<rect width="100" height="100" fill="#2a1414"/><path d="M22 44L14 10 40 28ZM78 44L86 10 60 28Z" fill="#3a2222" stroke="'+MON_OUT+'" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="54" rx="31" ry="30" fill="#4a2a26" stroke="'+MON_OUT+'" stroke-width="3"/><ellipse cx="50" cy="71" rx="17" ry="12" fill="#2a1a18" stroke="'+MON_OUT+'" stroke-width="2.6"/><path d="M36 80Q50 96 64 80Q58 90 50 86Q42 90 36 80Z" fill="#f28c28" stroke="'+MON_OUT+'" stroke-width="1.6"/><ellipse cx="38" cy="48" rx="5.5" ry="4.5" fill="#ffcf3a" stroke="'+MON_OUT+'" stroke-width="2"/><ellipse cx="62" cy="48" rx="5.5" ry="4.5" fill="#ffcf3a" stroke="'+MON_OUT+'" stroke-width="2"/><circle cx="38" cy="48.5" r="1.9" fill="'+MON_OUT+'"/><circle cx="62" cy="48.5" r="1.9" fill="'+MON_OUT+'"/><path d="M30 28Q34 18 42 22M70 28Q66 18 58 22" stroke="#f28c28" stroke-width="3" fill="none" stroke-linecap="round"/>';
/* ---------- the new abilities on the monsters that had them only as text ---------- */
MON.goblin.nimble=true;MON.orc.aggr=true;MON.gnoll.rampage=true;MON.banditcaptain.parry=2;MON.bugbear.surpAtk='2d6';
MON.giantspider.atk.push({n:'Web',b:5,d:'0',t:'',r:'ranged',rng:[30,60],web:{dc:12,hp:5},recharge:5});
MON.goblin.traits='Nimble Escape (a bonus action: the app uses it to Disengage when the goblin leaves a hero’s reach; hiding is not used yet)';
MON.orc.traits='Aggressive (a bonus action: the app uses it to move up to its speed toward a hero it cannot reach otherwise)';
MON.gnoll.traits='Rampage (after dropping a hero to 0 HP with a melee attack on its turn, a bonus action: move up to half its speed and bite another hero); darkvision 60 ft';
MON.banditcaptain.traits='Multiattack (two scimitars and a dagger, or two thrown daggers); Parry (a reaction: +2 AC against one melee attack it can see, if that turns a hit into a miss)';
MON.bugbear.traits='Brute (already counted in its damage); Surprise Attack (2d6 extra damage on a hit in the first round against a surprised hero); darkvision 60 ft';
MON.giantspider.traits='Poisonous bite (DC 11 Constitution save); Web (recharge 5–6): a ranged attack that restrains (DC 12 Strength check to break free, or cut the webbing: AC 10, 5 HP); Spider Climb; blindsight 10 ft, darkvision 60 ft; Large';
function f16Recharge(f){const M=MON[f.key];if(M.breath)return 'breath';const a=M.atk.find(x=>x.recharge);return a?a.n:''}
function f16Ready(f){const k=f16Recharge(f);if(!k)return false;f.rc=f.rc||{};return f.rc[k]!==false}
function f16Who(c){return pbCb(c)?pbName(c,c.combat.mount):'you'}
function f16Cap(s){s=String(s);return s.charAt(0).toUpperCase()+s.slice(1)}
function f16Heroes(c){return pbCb(c)?pbFighters(c).filter(id=>!pbDead(pbSt(c,id))):['_']}
function f16St(c,id){return id==='_'||!pbOn(c)?c.state:pbSt(c,id)}

/* ---------- surprise: Stealth against passive Perception, rolled by the app ---------- */
function f16Surprise(c,side){const cb=c.combat;if(!cb||!['enemies','heroes'].includes(side))return;const L=[],heroes=f16Heroes(c),me=f3Me(c);cb.surp16={side,ids:[]};
  if(side==='enemies'){
    const rolls=cb.foes.filter(cbActive).map(f=>{const d=dmDie(20),b=F16_STEALTH[f.key]!=null?F16_STEALTH[f.key]:MON[f.key].ab.dex;return {f,t:d+b,txt:f.name+' d20 ['+d+'] '+sg(b)+' = '+(d+b)}});
    L.push('Ambush! The enemies’ Stealth: '+rolls.map(r=>r.txt).join(', ')+'.');const best=Math.min(...rolls.map(r=>r.t));
    heroes.forEach(id=>{const pp=pbOn(c)?pbCS(c,id).character.passivePerception:c.character.passivePerception,sees=rolls.filter(r=>r.t<=pp);const nm=pbOn(c)?pbName(c,id):'You';
      if(sees.length)L.push(nm+' (passive Perception '+pp+') notices '+sees.map(r=>r.f.name).join(', ')+': not surprised.');
      else{L.push(nm+' (passive Perception '+pp+') notices nobody: SURPRISED (no move, action or reaction until the end of '+(pbOn(c)?'their':'your')+' first turn).');cb.surp16.ids.push(id);
        f3HFx(c,id).surp16=true;if(pbCb(c)&&id!==cb.mount)cb.hs[id].react=true;else cb.react=true}})}
  else{
    const rolls=heroes.map(id=>{const r=f3HeroArea(c,id,()=>dmDoRoll(c,{kind:'check',ab:'dex',skill:'Stealth',dc:0,adv:'normal'}));return {id,t:r.total,txt:(pbOn(c)?pbName(c,id):'You')+' '+dmRollText(r).replace(/ vs DC 0.*$/,'').replace(/ → .*$/,'')}});
    L.push('Ambush by the heroes! Stealth: '+rolls.map(r=>r.txt).join(', ')+'.');
    cb.foes.filter(cbActive).forEach(f=>{const pp=F2_PP[f.key]||10+MON[f.key].ab.wis,sees=rolls.filter(r=>r.t<=pp);
      if(sees.length)L.push(f.name+' (passive Perception '+pp+') notices '+sees.map(r=>pbOn(c)?pbName(c,r.id):'you').join(', ')+': not surprised.');
      else{L.push(f.name+' (passive Perception '+pp+') notices nobody: SURPRISED.');cb.surp16.ids.push(f.id);f.fx.surp16=true;f.react=true}})}
  L.forEach(t=>cbLog(c,t));cbEv(c,'Surprise: '+(cb.surp16.ids.length?cb.surp16.ids.map(id=>id[0]==='e'&&cbFoe(c,id)?cbFoe(c,id).name:(pbOn(c)?pbName(c,id):'you')).join(', ')+' surprised':'nobody is surprised'))}

/* ---------- Hell hound breath: a 15-ft cone from the hound, the best of 8 directions ---------- */
function f16Cone(c,f,dir){const cells=f3Cells(c,{s:'cone',n:15},{x:f.x,y:f.y},null,dir),M=c.combat.map,ks=new Set(cells.map(q=>q.y*M.w+q.x)),org={x:f.x,y:f.y,alt:f.alt||0};
  const cov=p=>mapCoverAt(M,org,{x:p.x,y:p.y,alt:p.alt||0});
  const heroes=f16Heroes(c).filter(id=>{const p=f3HeroPos(c,id);return ks.has(p.y*M.w+p.x)&&Math.abs((f.alt||0)-0)<=15&&cov(p).lvl<3});
  const foes=c.combat.foes.filter(o=>o!==f&&cbActive(o)&&o.x!=null&&f18InKs(M,o,ks)&&Math.abs((o.alt||0)-(f.alt||0))<=15&&f18Sqs(o).some(q=>cov(q).lvl<3));
  return {cells,heroes,foes,org}}
function f16BestCone(c,f){let best=null;F3_DIRS.forEach(d=>{const A=f16Cone(c,f,d),hurt=A.foes.filter(o=>!(MON[o.key].imm||[]).includes('fire')).length,s=A.heroes.length*3-hurt*2;if(A.heroes.length&&hurt<A.heroes.length&&(!best||s>best.s))best={d,A,s}});return best}
function f16Breath(c,f,b){const cb=c.combat,B=MON[f.key].breath,M=cb.map,A=b.A,d=cbRoll(B.d,false),parts=[];f.rc=f.rc||{};f.rc.breath=false;
  A.heroes.forEach(id=>{const nm=pbOn(c)?pbName(c,id):'you',hcv=f3HCov(c,A.org,id);parts.push(f16Cap(nm)+': '+f3Third(f3HeroArea(c,id,()=>{const s=cbPcSave(c,B.save,B.dc,B.n,hcv),n=s.ok?Math.floor(d.total/2):d.total;return s.text.replace(/^Your /,'')+', '+n+' '+B.t+cbPcDamage(c,n,B.t,false)}),nm))});
  A.foes.forEach(o=>{const cv=f3CovFrom(c,A.org,o),s=cbFoeSave(c,o,B.save,B.dc,{cover:cv&&cv.lvl?cv:null}),n=s.ok?Math.floor(d.total/2):d.total;parts.push(s.text+', '+n+' '+B.t+' (its own side!)'+cbFoeDamage(c,o,n,B.t,{}))});
  cbLog(c,f.name+' uses '+B.n+' (recharge 5–6) in a 15-ft cone ('+f6Range(M,A.cells.map(q=>q.y*M.w+q.x))+'): '+d.text+' = '+d.total+' '+B.t+'. '+parts.join('; ')+'.');
  cbEv(c,f.name+' breathes fire on '+A.heroes.map(id=>pbOn(c)?pbName(c,id):'you').join(', ')+(A.foes.length?' and '+A.foes.map(o=>o.name).join(', '):''));if(pbCb(c)){pbSyncAll(c)}}

/* ---------- the giant spider's web on a hero ---------- */
function f16WebWhy(c){const cb=c.combat;if(!cb.fx.sweb16)return 'You are not caught in a web.';if(!cbCanAct2(c))return 'You cannot act right now.';if(cb.pc.act)return 'You already used your action.';return ''}
function cbCanAct2(c){const cb=c.combat;return !!(cb&&cb.cur==='pc'&&!cb.prompt&&c.state.hp>0&&!c.state.death.dead&&!c.state.cond.some(x=>['incapacitated','stunned','paralyzed','unconscious','petrified'].includes(x)))}
function f16Unweb(c,id,why){const run=()=>{const cb=c.combat;delete cb.fx.sweb16;c.state.cond=c.state.cond.filter(x=>x!=='restrained');const R=fxRecs(c.state);if(R.sweb16&&why)R.sweb16.why=why;fxSync(c)};if(pbCb(c)&&id!==c.combat.mount&&id!=='_')pbWith(c,id,run);else run()}
function f16BreakFree(c){const e=f16WebWhy(c);if(e)return e;const cb=c.combat,W=cb.fx.sweb16;cb.pc.act=true;const r=dmDoRoll(c,{kind:'check',ab:'str',skill:'Athletics',dc:W.dc});
  cbLog(c,f16Cap(f16Who(c))+' tr'+(pbCb(c)?'ies':'y')+' to break free of the spider’s web: '+dmRollText(r)+(r.success?'. Free!':'.'));if(r.success)f16Unweb(c,f3Me(c),'broke free');return ''}
function f16CutWhy(c,id){const cb=c.combat,fx=f3HFx(c,id);if(!fx||!fx.sweb16)return 'Nobody to cut free.';if(!cbCanAct2(c))return 'You cannot act right now.';if(cb.pc.act)return 'Action already used';if(mapDist(mapTok(c,'pc'),f3HeroPos(c,id))>5)return 'Too far (5 ft)';
  const w=f16CutWeapon(c);if(!w)return 'No melee weapon';return ''}
function f16CutWeapon(c){return (c.character.attacks||[]).map(a=>cbWeapon(c,a.name)).find(w=>w&&!w.ranged)}
function f16Cut(c,id){const e=f16CutWhy(c,id);if(e)return e;const cb=c.combat,w=f16CutWeapon(c),W=f3HFx(c,id).sweb16;cb.pc.act=true;
  const r=cbD20('normal',dmLucky(c.character)),tot=r.kept+w.bonus,hit=r.kept!==1&&(r.kept===20||tot>=10);let t=f16Cap(f16Who(c))+' hack'+(pbCb(c)?'s':'')+' at the webbing on '+pbName(c,id)+' with '+w.name+': d20 ['+r.dice.join(', ')+'] '+sg(w.bonus)+' = '+tot+' vs AC 10 → ';
  if(!hit){cbLog(c,t+'MISS.');return ''}const d=cbRoll(w.dice,r.kept===20);let n=d.total;const ty=w.type;if(/bludgeoning/.test(ty))n=0;if(/fire/.test(ty))n*=2;W.hp-=n;
  t+='HIT. '+d.text+' = '+d.total+' '+ty+(/bludgeoning/.test(ty)?' (the webbing ignores bludgeoning)':'')+' → the webbing has '+Math.max(0,W.hp)+' of 5 HP left';
  if(W.hp<=0){t+='. It tears apart: '+pbName(c,id)+' is free.';f16Unweb(c,id,'cut free')}cbLog(c,t+(W.hp>0?'.':''));return ''}

/* ---------- hooks ---------- */
(function(){
  /* the start of an enemy's turn: recharge rolls; surprised enemies lose the turn; the spider and the hound choose */
  const ft=cbFoeTurn;cbFoeTurn=function(c,f){const cb=c.combat;if(!cb||!cbActive(f))return ft.apply(this,arguments);const M=MON[f.key];
    const k=f16Recharge(f);if(k){f.rc=f.rc||{};if(f.rc[k]===false){const d=dmDie(6);if(d>=5){f.rc[k]=true}cbLog(c,f.name+' recharge ('+(k==='breath'?M.breath.n:k)+'): d6 ['+d+'] → '+(d>=5?'ready again':'not yet (needs 5 or 6)')+'.')}}
    if(f.fx.surp16){delete f.fx.surp16;cb.plans[f.id]={action:'hold',move:'hold',text:''};cbLog(c,f.name+' is surprised: it cannot move or act this turn.');
      const r=ft.apply(this,arguments);f.react=false;return r}
    if(M.atk.some(a=>a.web)&&f16Ready(f)&&cb.map&&!cbHelpless(f)){const st=c.state,d=mapD(c,f.id,'pc');
      if(!st.cond.includes('restrained')&&st.hp>0&&d>5&&d<=60){const p=cb.plans[f.id]||{};cb.plans[f.id]=Object.assign({},p,{action:'attack',attack:'Web',move:'hold'})}
      else if((cb.plans[f.id]||{}).attack==='Web')cb.plans[f.id].attack='Bite'}
    else if(M.atk.some(a=>a.web)&&(cb.plans[f.id]||{}).attack==='Web')cb.plans[f.id].attack='Bite';
    /* Orc Aggressive: when it cannot reach a hero this turn, a bonus action to move up to its speed toward one */
    if(M.aggr&&cb.map&&!cbHelpless(f)){const p=cb.plans[f.id]||{},a=String(p.action||'attack').toLowerCase(),d=mapD(c,f.id,'pc');
      if(a==='attack'&&(!p.move||p.move==='advance')&&d>M.speed+5&&!f.cond.includes('prone')&&!f.cond.includes('restrained')){const sp=M.speed;M.speed=sp*2;cbLog(c,f.name+' is Aggressive (bonus action): it moves up to '+sp+' ft more toward its target.');try{return ft.apply(this,arguments)}finally{M.speed=sp}}}
    return ft.apply(this,arguments)};
  /* the attack: the hound's breath, the spider's web */
  const fa=cbFoeAttack;cbFoeAttack=function(c,f,plan){const cb=c.combat,M=MON[f.key];
    if(cb&&cb.map&&M.breath&&f16Ready(f)&&!f._ma&&!f._ramp){const b=f16BestCone(c,f);if(b){f16Breath(c,f,b);cbFoeLine(c,plan&&plan.text);return cbFoeEnd(c,f)}}
    return fa.apply(this,arguments)};
  const fr=cbFoeResolve;cbFoeResolve=function(c,f,atk,roll,hit,plan){const cb=c.combat,M=MON[f.key];
    if(atk&&atk.web){f.rc=f.rc||{};f.rc.Web=false;
      if(hit){const st=c.state,nm=f16Who(c);if(!st.cond.includes('restrained'))st.cond.push('restrained');cb.fx.sweb16={dc:atk.web.dc,hp:atk.web.hp,by:f.id};
        cbLog(c,roll.txt+' → HIT. '+f16Cap(nm)+' '+(pbCb(c)?'is':'are')+' caught in sticky webbing: RESTRAINED (break free with a DC '+atk.web.dc+' Strength check as an action, or an ally cuts the webbing: AC 10, 5 HP).');cbFoeLine(c,plan&&plan.hit);if(pbCb(c))pbSyncAll(c);return cbFoeEnd(c,f)}
      return fr.apply(this,arguments)}
    /* Bugbear Surprise Attack: the first round, against a surprised hero */
    if(hit&&cb&&M.surpAtk&&cb.round===1&&cb.surp16&&cb.surp16.side==='enemies'&&cb.surp16.ids.includes(f3Me(c))&&!F15.extra){F15.extra={d:M.surpAtk,why:'Surprise Attack (you were surprised)',crit:roll.crit}}
    if(hit&&atk&&atk.plus)F16.plus={d:atk.plus.d,t:atk.plus.t,crit:roll.crit};
    if(cb&&M.rampage&&atk&&atk.r==='melee'&&cb.cur===f.id&&f._rampR!==cb.round)F16.ramp={f};
    try{return fr.apply(this,arguments)}finally{F16.plus=null;F16.ramp=null}};
  /* extra damage of another type (the hound's fire) */
  const pd=cbPcDamage;cbPcDamage=function(c,n,type,crit){const P=F16.plus;if(!P)return pd.apply(this,arguments);F16.plus=null;let t=pd.apply(this,arguments);const st=c.state;
    if(!st.death.dead){const x=cbRoll(P.d,P.crit);t+=' plus '+x.text+' = '+x.total+' '+P.t+pd.call(this,c,x.total,P.t,false)}return t};
  /* Gnoll Rampage: after its melee attack drops a hero on its turn */
  const fe=cbFoeEnd;cbFoeEnd=function(c,f){const R=F16.ramp,cb=c.combat;
    if(R&&R.f===f&&cb&&c.state.hp===0&&cbActive(f)&&!cbHelpless(f)&&f._rampR!==cb.round){F16.ramp=null;f._rampR=cb.round;const r=f16Rampage(c,f);if(r)return r}
    return fe.apply(this,arguments)};
  /* Parry: +2 AC against one melee attack it can see, used when that turns a hit into a miss */
  const ph=cbPcHit;cbPcHit=function(c,f,bonus,ranged){const h=ph.apply(this,arguments);const M=f&&MON[f.key];
    if(h.hit&&M&&M.parry&&!ranged&&c.combat&&!f.react&&cbActive(f)&&!cbHelpless(f)&&!f.cond.includes('blinded')&&!f.fx.surp16){const m=String(h.txt).match(/ = (\d+) vs AC (\d+)/),nat=/natural 20/.test(h.txt);
      const P=mapTok(c,'pc'),unseen=c.state.cond.includes('invisible')||c.combat.fx.invis4||(c.combat.map&&(f3InFog(c,P)||f3InFog(c,f)));
      if(m&&!nat&&!unseen&&+m[1]<+m[2]+M.parry){f.react=true;h.hit=false;h.crit=false;h.txt=h.txt.replace(/ → (CRITICAL HIT[^]*|HIT)$/,' → '+f.name+' uses Parry (reaction): AC '+(+m[2]+M.parry)+' → MISS');cbEv(c,f.name+' parries')}}
    return h};
  /* Nimble Escape: a goblin leaving a hero's reach disengages (bonus action) */
  const bw=cbMapWalk;cbMapWalk=function(c,f){const cb=c.combat,S=cb&&cb.fstate;
    if(S&&S.steps&&S.steps.length&&!S.disengage&&MON[f.key].nimble&&f._nimR!==cb.round){let leaves=false;const hs=f16Heroes(c).filter(id=>f16St(c,id).hp>0);let prev={x:f.x,y:f.y,alt:f.alt||0};
      for(const q of S.steps){if(hs.some(id=>{const p=f3HeroPos(c,id);return mapDist(prev,p)<=5&&mapDist(q,p)>5})){leaves=true;break}prev=q}
      if(leaves){S.disengage=true;f._nimR=cb.round;cbLog(c,f.name+' uses Nimble Escape (bonus action): it disengages, so moving away provokes no opportunity attacks.')}}
    return bw.apply(this,arguments)};
  /* surprised heroes: no move, no action, no bonus action in their first turn; reactions come back when it ends */
  const ts=fxPcTurnStart;fxPcTurnStart=function(c){const cb=c.combat;if(cb&&cb.fx.surp16)cbLog(c,f16Cap(f16Who(c))+' '+(pbCb(c)?'is':'are')+' surprised: no move, action or bonus action this turn.');return ts.apply(this,arguments)};
  const fr0=cbFresh;cbFresh=function(c){const o=fr0.apply(this,arguments);if(c.combat&&c.combat.fx.surp16){o.act=true;o.bonus=true;o.surp16=true}return o};
  const pht=pbHeroTurn;pbHeroTurn=function(c){const r=pht.apply(this,arguments);if(c.combat&&c.combat.fx.surp16)c.combat.react=true;return r};
  const cpt=cbPcTurnStart;cbPcTurnStart=function(c){const r=cpt.apply(this,arguments);if(c.combat&&c.combat.fx.surp16)c.combat.react=true;return r};
  const ml=cbMoveLeft;cbMoveLeft=function(c){if(c.combat&&c.combat.pc.surp16)return 0;return ml.apply(this,arguments)};
  const et=cbEndTurn;cbEndTurn=function(c){const cb=c&&c.combat;if(cb&&cb.pc.surp16){delete cb.pc.surp16;delete cb.fx.surp16;cb.react=false}return et.apply(this,arguments)};
  /* a surprised hero cannot make an opportunity attack yet */
  const oa=cbMapPcCanOA;cbMapPcCanOA=function(c){if(c.combat&&c.combat.fx.surp16)return null;return oa.apply(this,arguments)};
  /* the fight begins: surprise */
  const surp=(c,spec,r)=>{try{const s=spec&&spec.surprise;if(r&&s&&c.combat)f16Surprise(c,String(s).toLowerCase())}catch(e){console.error(e)}return r};
  const dcs=dmCombatStart;dmCombatStart=function(c,spec){if(pbOn(c))return dcs.apply(this,arguments);return surp(c,spec,dcs.apply(this,arguments))};
  const pcs=pbCombatStart;pbCombatStart=function(c,spec){return surp(c,spec,pcs.apply(this,arguments))};
  /* the web is used only when it is ready, at a hero who is not restrained yet */
  const ack=cbMapFoeAtkCheck;cbMapFoeAtkCheck=function(c,f,atk){if(atk&&atk.web){if(!f16Ready(f))return {err:'its web is not ready'};if(c.state.cond.includes('restrained'))return {err:'the target is already restrained'}}return ack.apply(this,arguments)};
  /* the web: breaking free; webbed heroes are out of the web when the fight ends */
  const fin=cbFinish;cbFinish=function(c){const cb=c.combat;if(cb)f16Heroes(c).forEach(id=>{const fx=f3HFx(c,id);if(fx&&fx.sweb16)f16Unweb(c,id,'the fight is over');if(fx)delete fx.surp16});return fin.apply(this,arguments)};
  const bl=f2List;f2List=function(c){const L=bl.apply(this,arguments),cb=c.combat,can=cbCanAct2(c);
    if(cb.fx.sweb16)L.push({k:'swebfree',name:'Break free of the spider’s web',cost:'Action',uses:'',sub:'Strength (Athletics) check against DC '+cb.fx.sweb16.dc+'.',why:can?(cb.pc.act?'Action already used':''):'You cannot act right now'});
    if(pbCb(c))f16Heroes(c).filter(id=>id!==cb.mount&&(f3HFx(c,id)||{}).sweb16).forEach(id=>L.push({k:'swebcut:'+id,name:'Cut '+pbName(c,id)+' free of the web',cost:'Action',uses:'',sub:'A melee weapon attack against the webbing (AC 10, '+f3HFx(c,id).sweb16.hp+' HP left).',why:f16CutWhy(c,id)}));
    return L};
  const bu=f2Use;f2Use=function(c,k){if(!c.combat)return bu.apply(this,arguments);if(k==='swebfree')return f16BreakFree(c);if(/^swebcut:/.test(k))return f16Cut(c,k.slice(8));return bu.apply(this,arguments)};
  /* Auto with rules: a webbed hero breaks free; a free hero next to a webbed ally cuts it loose */
  const ar=pbAutoRules;pbAutoRules=function(c){const cb=c.combat;if(cb&&cbCanAct2(c)&&!cb.pc.act){if(cb.fx.sweb16)f2Do(c,'swebfree');else if(pbCb(c)){const id=f16Heroes(c).find(h=>h!==cb.mount&&(f3HFx(c,h)||{}).sweb16&&!f16CutWhy(c,h));if(id)f2Do(c,'swebcut:'+id)}}return ar.apply(this,arguments)};
  const po=pbOptions;pbOptions=function(c){let out=po.apply(this,arguments);const cb=c.combat;if(!cb||cb.pc.act)return out;const add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};
    if(cb.fx.sweb16)add([{t:'f2',k:'swebfree'}],'Break free of the spider’s web (Strength check, DC '+cb.fx.sweb16.dc+')');
    if(pbCb(c))f16Heroes(c).filter(h=>h!==cb.mount&&(f3HFx(c,h)||{}).sweb16&&!f16CutWhy(c,h)).forEach(h=>add([{t:'f2',k:'swebcut:'+h}],'Cut '+pbName(c,h)+' free of the web'));
    out.forEach((o,i)=>{o.id='A'+(i+1)});return out};
  /* the Dungeon Master is told */
  const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);const cb=c.combat;if(!cb)return t;const L=[];
    cb.foes.filter(cbActive).forEach(f=>{const k=f16Recharge(f);if(k)L.push(f.name+' '+(k==='breath'?MON[f.key].breath.n:k)+' '+(f16Ready(f)?'ready':'recharging (5–6 on a d6 at the start of its turn)'));if(MON[f.key].parry)L.push(f.name+' reaction '+(f.react?'used this round':'ready (Parry)'));if(f.fx.surp16)L.push(f.name+' is surprised')});
    f16Heroes(c).forEach(id=>{const fx=f3HFx(c,id)||{},nm=pbOn(c)?pbName(c,id):'The hero';if(fx.sweb16)L.push(nm+' is restrained by a spider’s web (DC '+fx.sweb16.dc+' Strength check, or cut it: '+fx.sweb16.hp+' HP left)');if(fx.surp16)L.push(nm+' is surprised (no move, action or reaction until the end of their first turn)')});
    if(!L.length)return t;const x='ENEMY ACTIONS (tracked by the app; describe them, never change them): '+L.join('; ');return t?t+'\n'+x:x};
  /* the Dungeon Master asks for surprise; the app rolls it */
  const pr=dmPrompt;dmPrompt=function(c,input){let t=pr.apply(this,arguments);try{
    t=t.replace('never add monsters, never change their numbers or stats.','never add monsters, never change their numbers or stats. When the enemies ambush the heroes, add "surprise":"enemies"; when the heroes ambush enemies who have not noticed them, add "surprise":"heroes". The app rolls Stealth against passive Perception and tells you who is surprised.');
    t=t.replace('"difficulty":"medium","theme":"goblins"}','"difficulty":"medium","theme":"goblins","surprise":null}')}catch(e){}return t};
})();
/* Gnoll Rampage: move up to half its speed (never leaving a hero's reach, so no opportunity attack) and bite another standing hero */
function f16Rampage(c,f){const cb=c.combat,M=MON[f.key],half=Math.floor((M.speed)/2),here={x:f.x,y:f.y,alt:f.alt||0};
  const others=f16Heroes(c).filter(id=>id!==f3Me(c)&&f16St(c,id).hp>0);if(!others.length){cbLog(c,f.name+' could Rampage, but no other hero is standing.');return ''}
  const D=mapDij(c,f.id,half,{});const hs=f16Heroes(c).filter(id=>f16St(c,id).hp>0);let best=null;
  for(const id of others){const P=f3HeroPos(c,id);
    if(mapDist(here,P)<=5){best={id,k:null,cost:0};break}
    for(let k=0;k<D.cost.length;k++){if(D.cost[k]>half)continue;const x=k%D.w,y=(k/D.w)|0;if(mapDist({x,y,alt:0},P)>5||!mapEndOk(c,f.id,x,y))continue;
      let prev=here,ok=true;for(const q of mapPathKeys(D,k).map(kk=>({x:kk%D.w,y:(kk/D.w)|0,alt:0}))){if(hs.some(h=>{const p=f3HeroPos(c,h);return mapDist(prev,p)<=5&&mapDist(q,p)>5}))ok=false;prev=q}
      if(ok&&(!best||D.cost[k]<best.cost))best={id,k,cost:D.cost[k]}}}
  if(!best){cbLog(c,f.name+' could Rampage, but it cannot reach another standing hero within half its speed without provoking an opportunity attack.');return ''}
  let t=f.name+' goes on a Rampage (bonus action)';if(best.k!=null){const x=best.k%D.w,y=(best.k/D.w)|0;t+=': it moves '+best.cost+' ft to '+mapName(x,y);f.x=x;f.y=y}
  t+=' and bites '+pbName(c,best.id)+'.';cbLog(c,t);cbEv(c,f.name+' rampages toward '+pbName(c,best.id));
  pbMount(c,best.id);cb.ftarget=best.id;return cbFoeAttack(c,f,{attack:'Bite',hit:'',miss:'',text:''})}
Object.assign(EFX,{sweb16:{n:'Caught in a web',k:'harm',ico:'fx_chain',sum:'Sticky webbing holds you.',chg:c=>{const W=c&&c.combat&&c.combat.fx.sweb16;return ['Restrained: speed 0, your attacks have disadvantage, attacks against you have advantage','Action: Strength check DC '+(W?W.dc:12)+' to break free (Features), or an ally cuts the webbing (AC 10, '+(W?W.hp:5)+' HP)']},d:{t:'removed'},end:'You break free, an ally cuts you free, or the fight ends.',rule:'Giant spider Web (SRD 5.1).'},
 surp16:{n:'Surprised',k:'cond',ico:'fx_fear',sum:'Caught off guard.',chg:()=>['No move, action or bonus action in your first turn','No reaction until that turn ends'],d:{t:'removed'},end:'The end of your first turn.',rule:'Surprise (SRD 5.1).'}});
FX_PC_FX.push('sweb16','surp16');
HELP.f16act={t:'Enemy actions and surprise',h:'<p>The app decides and rolls these; the Dungeon Master only describes them.</p><ul>'+
 '<li><b>Surprise.</b> When the Dungeon Master says the enemies (or the heroes) ambush, the app rolls Stealth for every ambusher and compares it with each target’s passive Perception. A creature that notices nobody is surprised: in its first turn it cannot move, act or take a bonus action, and it cannot take reactions until that turn ends.</li>'+
 '<li><b>Bugbear Surprise Attack.</b> In the first round, a bugbear’s hit on a surprised hero deals 2d6 extra damage.</li>'+
 '<li><b>Gnoll Rampage.</b> When a gnoll drops a hero to 0 HP with a melee attack on its own turn, it moves up to half its speed and bites another standing hero, but only if it can get there without leaving any hero’s reach (no opportunity attack). Never against a hero who is already down.</li>'+
 '<li><b>Goblin Nimble Escape.</b> A goblin that would leave a hero’s reach disengages as a bonus action, so it provokes no opportunity attack. (Hiding is not used yet.)</li>'+
 '<li><b>Orc Aggressive.</b> An orc that cannot reach a hero this turn moves up to its speed more toward it as a bonus action.</li>'+
 '<li><b>Bandit captain Parry.</b> Once per round (its reaction, back at the start of its turn), +2 AC against a melee attack it can see, used only when that turns a hit into a miss. Not against a natural 20. Parrying uses the same reaction as its opportunity attacks.</li>'+
 '<li><b>Giant spider Web (recharge 5–6).</b> Ready at the start; after it is used, the spider rolls a d6 at the start of each turn and it is ready again on 5 or 6. It webs a hero 10 to 60 ft away who is not already restrained; otherwise it bites. A webbed hero is restrained: break free with a DC 12 Strength (Athletics) check as an action, or an ally next to them cuts the webbing (AC 10, 5 HP; bludgeoning does not hurt it, fire does double).</li>'+
 '<li><b>Hell hound Fire Breath (recharge 5–6).</b> When ready, it breathes instead of biting if the 15-ft cone catches at least one hero and fewer of its allies than heroes (allies immune to fire do not count). Dexterity save DC 12, 6d6 fire, half on a success; cover helps the save; enemies in the cone are hurt too.</li></ul>'};
HELP.h_combat.h+='<p><b>Enemy actions and surprise:</b> '+helpBtn('f16act','Enemy actions and surprise')+' bonus actions, reactions, recharge abilities and ambushes are decided and rolled by the app.</p>';
(function(){const eh=f15EncHTML;f15EncHTML=function(e){return eh.apply(this,arguments).replace('</div>','<p class="small">Enemy abilities and surprise: '+helpBtn('f16act','Enemy actions and surprise')+'</p></div>')}})();
