/* ===================== LEVELING part 2a: martial and simple class features in play (SRD 5.1 rules) =====================
   The app rolls every die. Features hook into the existing engine with wrappers, so level 1 fights work as before.
   This file: data, helpers, new effects, exhaustion, dice replay (for the Bardic Inspiration prompt), attack and enemy-attack hooks, rests. */
const F2={q:null,rec:null,d20:null,w:null,hit:null,fctx:null,cov:{},cut:null,defl:null,caught:false,inspYes:null,noInsp:false,inSave:false,ui:false,kind:'',relabel:''};
const F2_PAUSE={f2pause:true};
/* SRD stat blocks: passive Perception and size of the app's monsters */
const F2_PP={goblin:9,wolf:13,skeleton:9,bandit:10,giantrat:10,zombie:8,kobold:8,cultist:10,guard:12,orc:10,giantwolfspider:13,giantbat:11,stirge:9,poisonoussnake:10};
const F2_SIZE={goblin:'Small',kobold:'Small',giantrat:'Small',stirge:'Tiny',poisonoussnake:'Tiny',giantbat:'Large'};
function f2Size(f){return F2_SIZE[f.key]||'Medium'}
function f2Big(f){return ['Large','Huge','Gargantuan'].includes(f2Size(f))}

/* ---------- the feature list switches from "manual for now" to automatic ---------- */
const F2_AUTO={'Reckless Attack':'Before your first attack on your turn you can swing wildly: advantage on Strength melee attacks this turn, but enemies get advantage against you until your next turn. In fights: Features → Reckless Attack.',
 'Frenzy':'When you rage you can choose to frenzy: on each later turn of that rage you get one melee weapon attack as a bonus action. When the rage ends you gain one level of exhaustion. In fights: Features → Rage with Frenzy.',
 'Song of Rest (d6)':'During a short rest you can perform: each friend who spends hit dice heals 1d6 extra (once per rest). Use it from the short-rest window or the Party panel.',
 'Cutting Words':'Reaction: when an enemy within 60 ft makes an attack roll, spend a Bardic Inspiration die and subtract it from that roll or from its damage. The app asks you when it can help.',
 'Channel Divinity: Turn Undead':'Action, uses Channel Divinity: undead within 30 ft make a Wisdom save against your spell DC. Those that fail flee from you for 1 minute, or until they take damage.',
 'Channel Divinity: Preserve Life':'Action, uses Channel Divinity: share up to 5 × your cleric level in healing among heroes within 30 ft, but no one above half their hit points.',
 'Action Surge (1 per rest)':'Once per short or long rest, take one extra action on your turn. In fights: Features → Action Surge after your action.',
 'Improved Critical':'Your weapon attacks are critical hits on a 19 or a 20 (the app checks it).',
 'Flurry of Blows':'After the Attack action, spend 1 ki for two unarmed strikes as a bonus action.',
 'Patient Defense':'Spend 1 ki to take the Dodge action as a bonus action.',
 'Step of the Wind':'Spend 1 ki to Dash or Disengage as a bonus action; your jumps are twice as long this turn.',
 'Open Hand Technique':'When a Flurry of Blows strike hits, pick one: the target makes a Dexterity save or falls prone, makes a Strength save or is pushed 15 ft, or cannot take reactions until the end of your next turn. Saves use your ki DC.',
 'Deflect Missiles':'Reaction when a ranged weapon attack hits you: cut the damage by 1d10 + Dexterity + monk level. If that brings it to 0, you can spend 1 ki to throw it back (ranged attack, 20/60 ft).',
 'Divine Smite':'After you hit with a melee weapon, you can spend a spell slot for extra radiant damage: 2d8 with a 1st-level slot, +1d8 per higher level (at most 5d8), +1d8 against undead or fiends. Doubled on a critical hit. The app asks after each melee hit.',
 'Channel Divinity: Sacred Weapon':'Action, uses Channel Divinity: for 1 minute your weapon adds your Charisma modifier (at least +1) to attack rolls and glows with light.',
 'Channel Divinity: Turn the Unholy':'Action, uses Channel Divinity: fiends and undead within 30 ft make a Wisdom save or flee from you for 1 minute, or until they take damage.',
 "Hunter's Prey":'Pick Colossus Slayer, Giant Killer or Horde Breaker. The app uses the one you picked.',
 'Cunning Action':'On each of your turns you can Dash, Disengage or Hide as a bonus action. In fights: Features.',
 'Fast Hands':'Bonus action: use an ordinary object (not a magic item such as a potion). In fights: Features → Fast Hands.'};
const F2_PREY={'Colossus Slayer':'Once per turn, your weapon hit deals 1d8 extra damage if the target is already hurt (the app adds it).','Giant Killer':'Reaction: when a Large or bigger enemy within 5 ft attacks you, you can attack it right back. The app asks you.','Horde Breaker':'Once on your turn, after a weapon attack, you can attack a different enemy within 5 ft of the first target. In fights: Features → Horde Breaker.'};
(function(){
  Object.keys(LV_FEAT).forEach(cls=>Object.keys(LV_FEAT[cls]).forEach(L=>LV_FEAT[cls][L].forEach(f=>{if(F2_AUTO[f[0]]){f[1]=F2_AUTO[f[0]];f[2]='auto'}})));
  LV_STYLE.Protection=['Reaction: with a shield, give disadvantage to an attack against an ally within 5 ft of you. The app asks you when it happens.','auto'];
  Object.keys(F2_PREY).forEach(k=>{LV_PREY[k]=F2_PREY[k]});
})();
/* characters saved before this part: update their stored feature tags and texts */
function f2Mig(ch){
  if(!ch||!Array.isArray(ch.features))return;
  ch.features.forEach(f=>{if(!f||!f.status)return;
    if(F2_AUTO[f.name]){f.status='auto';f.text=F2_AUTO[f.name]}
    else if(f.name==='Fighting Style: Protection'){f.status='auto';f.text=LV_STYLE.Protection[0]}
    else if(f.name.indexOf("Hunter's Prey: ")===0){const k=f.name.slice(15);if(F2_PREY[k]){f.status='auto';f.text=F2_PREY[k]}}});
}
function f2MigCamp(c){if(!c)return;f2Mig(c.character);if(c.party&&Array.isArray(c.party.members))c.party.members.forEach(m=>f2Mig(m.character));const P=c.party;if(P&&P._cap)f2Mig(P._cap.character)}

/* ---------- small helpers (one hero, or a party) ---------- */
function f2Lv(c){return (c.character&&c.character.level)||1}
function f2Has(c,n){return (c.character.features||[]).some(f=>f.name===n||f.name.indexOf(n+' (')===0)}
function f2Pb(c){return c.character.proficiencyBonus||2}
function f2Me(c){const cb=pbCb(c);if(cb)return cb.mount;return c.party&&pbOn(c)?pbCurMount(c):'_'}
function f2With(c,id,fn){return pbCb(c)||(c.party&&id&&id!=='_'&&c.party.members&&c.party.members.length>1)?pbWith(c,id,fn):fn()}
function f2Nm(c,id){return pbCb(c)||pbOn(c)?pbName(c,id):(c.character.name||'You')}
function f2Heroes(c){const cb=pbCb(c);return cb?pbFighters(c).filter(id=>!pbDead(pbSt(c,id))):['_']}
function f2Tok(c,id){return pbCb(c)?mapTok(c,id):mapTok(c,'pc')}
function f2React(c,id){const cb=c.combat;if(!pbCb(c)||id===cb.mount||id==='_')return !!cb.react;const H=cb.hs[id];return !!(H&&H.react)}
function f2UseReact(c,id){const cb=c.combat;if(!pbCb(c)||id===cb.mount||id==='_')cb.react=true;else if(cb.hs[id])cb.hs[id].react=true}
function f2Ctl(c,id){return pbCb(c)?pbCtrl(c,id):'manual'}
function f2Auto(c){const cb=pbCb(c);return !!(cb&&pbTurnCtl(c,cb.mount)!=='manual')}
function f2Up(st){return !!(st&&st.hp>0&&!st.death.dead&&!st.cond.some(x=>['incapacitated','stunned','paralyzed','unconscious','petrified'].includes(x)))}
function f2Res(c,k){const F=dmFeat(c);if(F[k]!=null)return F[k];const R=lvRes(c.character,f2Lv(c));if(k==='ds')return f2DsMax(c);return R[k]||0}
function f2Spend(c,k,n){const F=dmFeat(c);F[k]=Math.max(0,f2Res(c,k)-(n||1))}
function f2DsMax(c){return Math.max(1,1+cbMod(c,'cha'))}
function f2BiMax(c){return Math.max(1,cbMod(c,'cha'))}
function f2BiDie(c){const L=f2Lv(c);return L>=15?12:L>=10?10:L>=5?8:6}
function f2KiDc(c){return 8+f2Pb(c)+cbMod(c,'wis')}
function f2MaDie(c){const L=f2Lv(c);return L>=17?10:L>=11?8:L>=5?6:4}
function f2Slots(c){const st=c.state,o=[];if(st.slots&&!st.slots.pact&&st.slots.max-st.slots.used>0)o.push(1);if(st.slots2&&st.slots2.max-st.slots2.used>0)o.push(2);return o}
function f2SlotLeft(c){const st=c.state;return (st.slots&&!st.slots.pact?st.slots.max-st.slots.used:0)+(st.slots2?st.slots2.max-st.slots2.used:0)}
function f2Unholy(f){const t=(MON[f.key]||{}).type;return t==='undead'||t==='fiend'}
function f2StrMelee(c,w,ex){return !!w&&!w.ranged&&!(ex&&ex.ranged)&&(!w.finesse||cbMod(c,'str')>=cbMod(c,'dex'))}
function f2Relabel(label,fn){const L=cbLog;cbLog=function(c,t){return L(c,String(t).replace(/^You attack /,label+' you attack ').replace(/^Opportunity attack \(your reaction\) on /,label+' '))};try{return fn()}finally{cbLog=L}}
function f2Ev(c,t){if(c.combat)cbEv(c,t)}

/* ---------- new effects (badges, durations, popups) ---------- */
Object.assign(EFX,{
 reckless:{n:'Reckless Attack',k:'harm',ico:'sword',sum:'You attack all-out and leave yourself open.',chg:()=>['Advantage on melee weapon attacks that use Strength this turn','Attack rolls against you have advantage'],d:{t:'startNext'},end:'The start of your next turn.',rule:'Barbarian, level 2 (SRD 5.1): decide when you make your first attack on your turn.'},
 frenzy:{n:'Frenzy',k:'help',ico:'skull',sum:'Your rage turns into a frenzy.',chg:()=>['One melee weapon attack as a bonus action on each of your later turns while the rage lasts','When the rage ends you gain one level of exhaustion'],d:{t:'removed'},end:'Your rage ends.',rule:'Path of the Berserker, level 3 (SRD 5.1).'},
 sacred:{n:'Sacred Weapon',k:'help',ico:'spark',sum:'Your weapon blazes with holy light.',chg:c=>{const s=c.combat&&c.combat.fx.sacred;return ['+'+(s?s.b:1)+' to attack rolls with your '+(s?s.w:'weapon'),'It sheds bright light 20 ft and dim light 20 ft more']},d:{t:'rounds',n:10},end:'1 minute passes, you drop the weapon, or you fall unconscious.',rule:'Oath of Devotion, Channel Divinity (SRD 5.1).'},
 hidden:{n:'Hidden',k:'help',ico:'fx_ghost',sum:'The enemies have lost sight of you.',chg:()=>['Your next attack has advantage','Enemies prefer other targets; if one attacks you, it has disadvantage'],d:{t:'removed'},end:'You attack or cast a spell, or your next turn ends (the enemies find you).',rule:'Hiding (SRD 5.1): a Dexterity (Stealth) check against the enemies’ passive Perception. You need cover from them.'},
 insp:{n:'Bardic Inspiration',k:'help',ico:'scroll',sum:'A bard’s words lift your spirit.',chg:c=>{const i=c.state.insp;return ['Add a d'+(i?i.d:6)+' to one attack roll, ability check or saving throw (once). The app asks you after the d20, when the die could change the result']},d:{t:'removed'},end:'You use the die, or 10 minutes pass.',rule:'Bard, level 1 (SRD 5.1): a creature can hold only one Bardic Inspiration die.'},
 turned:{n:'Turned',k:'harm',ico:'fx_fear',sum:'Holy power drives it away.',chg:()=>['It spends its turns fleeing (Dash) as far from the hero as it can','It cannot take reactions'],d:{t:'rounds',n:10},end:'It takes any damage, or 1 minute passes.',rule:'Turn Undead / Turn the Unholy (SRD 5.1).'},
 noreact:{n:'Off balance',k:'harm',ico:'lock',sum:'An open-hand strike leaves it reeling.',chg:()=>['It cannot take reactions (no opportunity attacks)'],d:{t:'endNext'},end:'The end of the monk’s next turn.',rule:'Open Hand Technique, level 3 (SRD 5.1).'}
});
FX_PC_FX.push('reckless','frenzy','sacred','hidden');
FX_FOE_FX.push('turned','noreact');
(function(){
  const pk=fxPcKeys;fxPcKeys=function(c){const r=pk.apply(this,arguments);if(c.state&&c.state.insp)r.push('insp');return r};
  const nr=fxNewRec;fxNewRec=function(c,who,k){const r=nr.apply(this,arguments);
    if(k==='reckless'||k==='frenzy'||k==='sacred'||k==='hidden')r.src='You';
    if(k==='insp'&&c.state.insp)r.src=c.state.insp.by||'';
    if(k==='turned'||k==='noreact')r.src='You ('+(k==='turned'?'Channel Divinity':'Open Hand Technique')+')';
    return r};
  const dt=fxDurText;fxDurText=function(c,who,k,rec,short){
    if(k==='insp'&&c.state.insp){const m=Math.max(1,Math.ceil((c.state.insp.left||0)/10));return short?m+' min':m+' minute'+(m===1?'':'s')+' left'}
    if(k==='hidden')return short?'':'until you attack or cast, or your next turn ends';
    if(k==='frenzy')return short?'':'while your rage lasts';
    return dt.apply(this,arguments)};
  const ep=fxEndPc;fxEndPc=function(c,k,why){if(k==='insp'){const R=fxRecs(c.state);if(R.insp)R.insp.why=why;delete c.state.insp;return}return ep.apply(this,arguments)};
  /* time: the inspiration die lasts 10 minutes (100 rounds) */
  const ts=fxPcTurnStart;fxPcTurnStart=function(c){const cb=c.combat;
    if(cb){if(cb.fx.reckless)delete cb.fx.reckless;const i=c.state.insp;if(i){i.left=(i.left||100)-1;if(i.left<=0)fxEndPc(c,'insp','10 minutes have passed')}}
    return ts.apply(this,arguments)};
  const te=fxPcTurnEnd;fxPcTurnEnd=function(c){const cb=c.combat;
    if(cb&&cb.fx.hidden){cb.fx.hidden.t=(cb.fx.hidden.t||2)-1;if(cb.fx.hidden.t<=0){const R=fxRecs(c.state);if(R.hidden)R.hidden.why='the enemies found you';delete cb.fx.hidden}}
    return te.apply(this,arguments)};
  const ps=fxPass;fxPass=function(c,mins,why){if(c&&c.state&&!c.combat&&mins>0){const i=c.state.insp;if(i){i.left=(i.left||100)-mins*10;if(i.left<=0)fxEndPc(c,'insp',why||'10 minutes have passed')}}return ps.apply(this,arguments)};
  /* every sync: exhaustion levels 4 and 6, Frenzy's exhaustion, Sacred Weapon ends when you drop */
  const sy=fxSync;fxSync=function(c){if(c&&c.state){f2Frenzy(c);f2Exh(c);const cb=c.combat;if(cb&&cb.fx.sacred&&c.state.hp===0){const R=fxRecs(c.state);if(R.sacred)R.sacred.why='you fell unconscious';delete cb.fx.sacred}if(cb&&cb.fx.hidden&&c.state.hp===0)delete cb.fx.hidden}return sy.apply(this,arguments)};
})();

/* ---------- exhaustion: all six SRD levels ---------- */
function f2Exh(c){
  const st=c.state;if(!st||!st.death)return;const e=st.exh||0;
  if(e>=4&&!st.hpBase&&!st.death.dead){st.hpBase=st.hpMax;st.hpMax=Math.max(1,Math.floor(st.hpBase/2));if(st.hp>st.hpMax)st.hp=st.hpMax;dmLog('sys','Exhaustion level '+e+': your hit point maximum is halved ('+st.hpBase+' → '+st.hpMax+').')}
  else if(e<4&&st.hpBase){st.hpMax=st.hpBase;delete st.hpBase;dmLog('sys','Exhaustion is below level 4: your hit point maximum is back to '+st.hpMax+'.')}
  if(e>=6&&!st.death.dead){st.death.dead=true;st.hp=0;dmLog('sys','Exhaustion level 6: you die.')}
}
/* Frenzy: when the rage ends, one level of exhaustion */
function f2Frenzy(c){
  const cb=c.combat;if(!cb||!cb.fx.frenzy||cb.fx.rage)return;
  delete cb.fx.frenzy;const st=c.state;st.exh=Math.min(6,(st.exh||0)+1);
  dmLog('sys','Your frenzied rage ends: you gain one level of exhaustion (now level '+st.exh+').');f2Ev(c,'Frenzy ended: one level of exhaustion');
}

/* ---------- dice: recording and replay (the Inspiration prompt re-runs an attack with the same dice) ---------- */
(function(){
  const dd=dmDie;dmDie=function(n){let v;if(F2.q&&F2.q.length)v=F2.q.shift();else v=dd.apply(this,arguments);if(F2.rec)F2.rec.push(v);return v};
  const d20=cbD20;cbD20=function(){const r=d20.apply(this,arguments);F2.d20=r;return r};
  const md=cbMode;cbMode=function(adv,dis){if(F2.inj){const j=F2.inj;F2.inj=null;j.adv.forEach(x=>adv.push(x));j.dis.forEach(x=>dis.push(x))}return md.apply(this,arguments)};
})();
function f2Snap(c){const cb=c.combat,st=c.state,cp=o=>o==null?o:JSON.parse(JSON.stringify(o));
  return {pc:cp(cb.pc),fx:cp(cb.fx),conc:cp(cb.conc),rageHit:cb.rageHit,react:cb.react,foes:cb.foes.map(f=>({fx:cp(f.fx),cond:f.cond.slice(),hp:f.hp,status:f.status})),slots:cp(st.slots),slots2:cp(st.slots2),slots3:cp(st.slots3),F:cp(dmFeat(c)),hp:st.hp,temp:st.temp,insp:cp(st.insp)}}
function f2Restore(c,s){const cb=c.combat,st=c.state;
  Object.keys(cb.pc).forEach(k=>delete cb.pc[k]);Object.assign(cb.pc,s.pc);Object.keys(cb.fx).forEach(k=>delete cb.fx[k]);Object.assign(cb.fx,s.fx);cb.conc=s.conc;cb.rageHit=s.rageHit;cb.react=s.react;
  cb.foes.forEach((f,i)=>{const x=s.foes[i];if(!x)return;f.fx=x.fx;f.cond=x.cond;f.hp=x.hp;f.status=x.status});
  if(s.slots)st.slots=s.slots;if(s.slots2)st.slots2=s.slots2;if(s.slots3)st.slots3=s.slots3;st.feat=s.F;st.hp=s.hp;st.temp=s.temp;if(s.insp)st.insp=s.insp;else delete st.insp}

/* ---------- Bardic Inspiration: using the die ---------- */
function f2InspUse(c,why){const st=c.state,i=st.insp;if(!i)return 0;const n=dmDie(i.d);const R=fxRecs(st);if(R.insp)R.insp.why='used on '+why;delete st.insp;return n}
(function(){
  /* checks and saves made with dmDoRoll: in a fight the die is used when it could turn a failure into a success; outside, the roll card asks (see below) */
  const dr=dmDoRoll;dmDoRoll=function(c,q){const r=dr.apply(this,arguments);
    if(F2.noInsp||F2.inSave||!c||!c.state||!c.state.insp||r.autoFail||!['check','save','tool'].includes(q.kind))return r;
    let use=F2.inspYes;if(use==null)use=(!!c.combat||F2.inspAuto)&&!r.success&&r.total+c.state.insp.d>=q.dc;
    if(use){const n=f2InspUse(c,dmRollLabel(q));r.insp=n;r.total+=n;r.success=r.total>=q.dc}
    return r};
  const rt=dmRollText;dmRollText=function(r){let t=rt.apply(this,arguments);if(r&&r.insp)t=t.replace(' = '+r.total+' vs DC',' + Bardic Inspiration '+r.insp+' = '+r.total+' vs DC');return t};
  /* saving throws in a fight (after Bless) */
  const ps=cbPcSave;cbPcSave=function(c,ab,dc,why){F2.inSave=true;let s;try{s=ps.apply(this,arguments)}finally{F2.inSave=false}
    const st=c.state;if(!s.ok&&st.insp&&!/automatic FAILURE/.test(s.text)){const m=s.text.match(/= (-?\d+) vs DC (\d+)/);
      if(m&&+m[1]+st.insp.d>=+m[2]){const n=f2InspUse(c,ABN[ab]+' save'),tot=+m[1]+n,ok=tot>=+m[2];s={ok,text:s.text.replace(/ = -?\d+ vs DC \d+ → FAILURE/,' + Bardic Inspiration '+n+' = '+tot+' vs DC '+m[2]+' → '+(ok?'SUCCESS':'FAILURE'))}}}
    return s};
  /* initiative is an ability check, but the app never spends the die on it */
  const cs=dmCombatStart;dmCombatStart=function(){F2.noInsp=true;try{return cs.apply(this,arguments)}finally{F2.noInsp=false}};
  const ps2=pbCombatStart;pbCombatStart=function(){F2.noInsp=true;try{return ps2.apply(this,arguments)}finally{F2.noInsp=false}};
  /* outside a fight: the roll card asks whether to add the die when it could turn a failure into a success */
  const rn=dmRollNow;dmRollNow=function(){
    const c=DM.cur,q=c&&c.pending;
    if(!c||!q||DM.busy||c.ended||c.combat||q.kind==='death'||q.group||c.f2insp||F2.inspYes!=null||!['check','save','tool'].includes(q.kind))return rn.apply(this,arguments);
    const who=pbOn(c)&&typeof pcWho==='function'?pcWho(c,q):null,run=fn=>who?pbWith(c,who,fn):fn();
    const st=run(()=>c.state);if(!st.insp)return rn.apply(this,arguments);
    F2.rec=[];F2.noInsp=true;let r;try{r=run(()=>dmDoRoll(c,q))}finally{F2.noInsp=false}
    const dice=F2.rec;F2.rec=null;
    if(r.autoFail||r.success||r.total+st.insp.d<q.dc){F2.q=dice.slice();F2.inspYes=false;try{return rn.apply(this,arguments)}finally{F2.q=null;F2.inspYes=null}}
    c.f2insp={dice,total:r.total,dc:q.dc,label:dmRollLabel(q),d:st.insp.d,who:who||'',kept:r.kept};dmSave();render(false);
  };
})();
function f2InspAnswer(c,yes){
  const a=c.f2insp;if(!a)return;delete c.f2insp;
  F2.q=a.dice.slice();F2.inspYes=!!yes;try{dmRollNow()}finally{F2.q=null;F2.inspYes=null}
}

/* ---------- the hero's attack rolls: Improved Critical, Reckless Attack, hidden, the Inspiration prompt ---------- */
(function(){
  const am=cbPcAtkMods;cbPcAtkMods=function(c,f,ranged,sit,ex){const m=am.apply(this,arguments),cb=c.combat;
    if(cb&&cb.pc.reckless&&F2.w&&f2StrMelee(c,F2.w,ex)&&!ranged)m.adv.push('Reckless Attack');
    if(cb&&cb.fx.hidden)m.adv.push('you are hidden');
    return m};
  const ph=cbPcHit;cbPcHit=function(c,f,bonus,ranged,sit,ex){
    F2.d20=null;const h=ph.apply(this,arguments),r=F2.d20,cb=c.combat,st=c.state;
    const far=ranged||(ex&&ex.far),helpless=!far&&['paralyzed','unconscious'].some(x=>f.cond.includes(x));
    if(F2.w&&r&&r.kept===19&&!h.crit&&f2Has(c,'Improved Critical')){h.hit=true;h.crit=true;h.txt=h.txt.replace(/ → [^→]*$/,' → 19, CRITICAL HIT! (Improved Critical: 19–20)')}
    if(st.insp&&!h.hit&&r&&r.kept!==1){
      const m=h.txt.match(/= (-?\d+) vs AC (\d+)/);
      if(m&&+m[1]+st.insp.d>=+m[2]){
        let use=F2.inspYes;
        if(use==null){if(!f2Auto(c)&&F2.rec)throw Object.assign(F2_PAUSE,{info:{total:+m[1],ac:+m[2],d:st.insp.d,kept:r.kept,foe:f.name}});use=true}
        if(use){const n=f2InspUse(c,'an attack roll'),tot=+m[1]+n,hit=tot>=+m[2];h.hit=hit;h.crit=hit&&(r.kept===20||helpless);
          h.txt=h.txt.replace(' = '+m[1]+' vs AC',' + Bardic Inspiration '+n+' = '+tot+' vs AC').replace(/ → [^→]*$/,' → '+(hit?(h.crit?'CRITICAL HIT (helpless target)':'HIT'):'MISS'))}
      }
    }
    F2.hit={hit:h.hit,crit:h.crit,ranged:!!(ranged||(ex&&ex.ranged)),fid:f.id};
    return h};
  /* Sacred Weapon: + Charisma to attack rolls with that weapon */
  const bw=cbWeapon;cbWeapon=function(c,name){const o=bw.apply(this,arguments);const cb=c&&c.combat;if(o&&cb&&cb.fx.sacred&&cb.fx.sacred.w===name){o.bonus+=cb.fx.sacred.b;o.sacred=true}return o};
  /* bonus attacks: Frenzy; Flurry of Blows and Horde Breaker only through their own buttons; Martial Arts needs no armor or shield */
  const ba=cbBonusAttacks;cbBonusAttacks=function(c){let out=ba.apply(this,arguments);const cb=c.combat,pc=cb.pc;
    if(out.some(b=>b.kind==='martial')){const w=pcWorn(c.character);if(w.armor||w.shield)out=out.filter(b=>b.kind!=='martial')}
    if(!pc.bonus&&cb.fx.rage&&cb.fx.frenzy&&!pc.frenzyNew){const ws=(c.character.attacks||[]).map(a=>cbWeapon(c,a.name)).filter(w=>w&&!w.ranged).map(w=>w.name);if(ws.length)out.push({kind:'frenzy',label:'Frenzy attack',weapons:ws})}
    if(F2.ui||F2.kind){
      if(F2.kind==='flurry')out.push({kind:'f2fl',label:'Flurry strike',weapons:['Unarmed Strike']});
      if(!pc.bonus&&cbCls(c)==='Monk'&&f2Has(c,'Flurry of Blows')&&pc.attackAction&&f2Res(c,'ki')>=1)out.push({kind:'flurry',label:'Flurry of Blows',weapons:['Unarmed Strike']});
      if(pc.horde&&!pc.hordeUsed)out.push({kind:'horde',label:'Horde Breaker',weapons:[pc.horde.w]});
    }
    return out};
})();
/* ---------- the hero's weapon attack: replay, post-hit features ---------- */
(function(){
  const at=cbAttack;
  cbAttack=function(c,name,tid,sit,kind){
    const cb=c&&c.combat;if(!cb)return at.apply(this,arguments);
    if(cb.pc.ask&&!F2.inAsk)f2AskDecline(c);
    if(kind==='flurry')return f2Flurry(c,tid,sit);
    if(kind==='horde')return f2Horde(c,name,tid,sit);
    const pc=cb.pc,f=cbFoe(c,tid),w=cbWeapon(c,name),hp0=f?f.hp:0,snap=f2Snap(c),manual=!f2Auto(c);
    const wasW=F2.w,wasR=F2.rec;F2.w=w;F2.hit=null;F2.ui=true;if(manual&&c.state.insp&&F2.inspYes==null)F2.rec=[];
    let err;
    try{
      const lab=kind==='frenzy'?'Frenzy (bonus action):':F2.relabel||'';
      err=lab?f2Relabel(lab,()=>at.apply(this,arguments)):at.apply(this,arguments);
    }catch(e){
      if(e&&e.f2pause){const info=e.info;delete F2_PAUSE.info;f2Restore(c,snap);pc.ask={kind:'insp',fn:'atk',args:[name,tid,sit,kind],dice:F2.rec||[],info};F2.rec=wasR;F2.w=wasW;F2.ui=false;return ''}
      throw e;
    }finally{F2.w=wasW;F2.ui=false;if(F2.rec&&F2.rec!==wasR)F2.rec=wasR}
    if(err||!c.combat)return err;
    if(f2Has(c,'Reckless Attack'))pc.attacked=true;
    if(cb.fx.hidden){const R=fxRecs(c.state);if(R.hidden)R.hidden.why='you attacked';delete cb.fx.hidden}
    const H=F2.hit;
    if(w&&!pc.hordeUsed&&kind!=='horde'&&f2Has(c,"Hunter's Prey: Horde Breaker"))pc.horde={tid,w:name};
    if(H&&H.hit&&f&&cbActive(f)){
      if(f2Has(c,"Hunter's Prey: Colossus Slayer")&&!pc.colossus&&hp0<f.max){pc.colossus=true;const d=cbRoll('1d8',H.crit);cbLog(c,'Colossus Slayer (once per turn, the target was already hurt): '+d.text+' = '+d.total+' '+w.type+cbFoeDamage(c,f,d.total,w.type,{crit:H.crit,byPc:true}))}
      if(cbActive(f)&&!H.ranged&&f2CanSmite(c))f2SmiteOffer(c,f,H.crit);
    }
    return err;
  };
  const cc=cbCast;
  cbCast=function(c,raw,tids){
    const cb=c&&c.combat;if(!cb)return cc.apply(this,arguments);
    if(cb.pc.ask&&!F2.inAsk)f2AskDecline(c);
    const snap=f2Snap(c),manual=!f2Auto(c),wasR=F2.rec;if(manual&&c.state.insp&&F2.inspYes==null)F2.rec=[];
    let err;
    try{err=cc.apply(this,arguments)}catch(e){
      if(e&&e.f2pause){const info=e.info;delete F2_PAUSE.info;f2Restore(c,snap);cb.pc.ask={kind:'insp',fn:'cast',args:[raw,tids],dice:F2.rec||[],info};F2.rec=wasR;return ''}
      throw e;
    }finally{if(F2.rec&&F2.rec!==wasR)F2.rec=wasR}
    if(!err&&c.combat&&cb.fx.hidden){const i=dmSpellInfo(raw);if(i.k!=='heal'||true){const R=fxRecs(c.state);if(R.hidden)R.hidden.why='you cast a spell';delete cb.fx.hidden}}
    return err;
  };
  /* reaction strikes (opportunity attacks, Giant Killer) count as weapon attacks for Improved Critical */
  const ps=cbMapPcStrike;cbMapPcStrike=function(c,f,w){const was=F2.w;F2.w=w;try{return ps.apply(this,arguments)}finally{F2.w=was}};
})();

/* ---------- pending choices on your own turn (Inspiration on an attack, Divine Smite, Open Hand) ---------- */
function f2AskDecline(c){const p=c.combat&&c.combat.pc.ask;if(!p)return;f2AskAnswer(c,p.kind==='insp'?'no':'no')}
function f2AskAnswer(c,v){
  const cb=c.combat,p=cb&&cb.pc.ask;if(!p)return '';delete cb.pc.ask;
  const was=F2.inAsk;F2.inAsk=true;let err='';
  try{
    if(p.kind==='insp'){
      F2.q=p.dice.slice();F2.inspYes=v==='yes';
      try{err=p.fn==='atk'?cbAttack(c,...p.args):cbCast(c,...p.args)}finally{F2.q=null;F2.inspYes=null}
    }else if(p.kind==='smite'){const f=cbFoe(c,p.tid);if(v!=='no'&&f&&cbActive(f))err=f2Smite(c,f,p.crit,+v)}
    else if(p.kind==='oh'){const f=cbFoe(c,p.tid);if(v!=='no'&&f&&cbActive(f))f2OpenHand(c,f,v);if(p.next&&c.combat)f2FlurryStrike(c,p.next.tid,p.next.sit,2)}
  }finally{F2.inAsk=was}
  return err||'';
}

/* ---------- Divine Smite ---------- */
function f2CanSmite(c){return cbCls(c)==='Paladin'&&f2Has(c,'Divine Smite')&&f2Slots(c).length>0}
function f2SmiteDice(c,f,lv){return Math.min(5,1+lv)+(f2Unholy(f)?1:0)}
function f2SmiteOffer(c,f,crit){
  const cb=c.combat;
  if(f2Auto(c)){const sl=f2Slots(c),tough=MON[f.key].xp>=100||f.hp>=15||f2Unholy(f);if(crit||(tough&&f2SlotLeft(c)>=2))f2Smite(c,f,crit,sl[0]);return}
  cb.pc.ask={kind:'smite',tid:f.id,crit:!!crit};
}
function f2Smite(c,f,crit,lv){
  const st=c.state;lv=lv===2?2:1;
  if(lv===2){if(!st.slots2||st.slots2.used>=st.slots2.max)return 'No 2nd-level slot left.';st.slots2.used++}else{if(!st.slots||st.slots.pact||st.slots.used>=st.slots.max)return 'No 1st-level slot left.';st.slots.used++}
  const n=f2SmiteDice(c,f,lv),d=cbRoll(n+'d8',crit),left=f2SlotLeft(c);
  cbLog(c,'Your Divine Smite ('+(lv===2?'2nd':'1st')+'-level slot, '+left+' slot'+(left===1?'':'s')+' left): '+d.text+(crit?' (critical hit: dice doubled)':'')+(f2Unholy(f)?' (+1d8 against '+MON[f.key].type+')':'')+' = '+d.total+' radiant'+cbFoeDamage(c,f,d.total,'radiant',{crit,byPc:true}));
  f2Ev(c,'Divine Smite on '+f.name+' ('+d.total+' radiant)'+(f.status==='dead'?', defeated':''));
  return '';
}

/* ---------- Flurry of Blows and Open Hand Technique ---------- */
function f2Flurry(c,tid,sit){
  const cb=c.combat,pc=cb.pc;
  if(!cbCanAct(c))return 'You cannot act right now.';
  if(cbCls(c)!=='Monk'||!f2Has(c,'Flurry of Blows'))return 'Not available.';
  if(!pc.attackAction)return 'Flurry of Blows comes right after you take the Attack action.';
  if(pc.bonus)return 'Bonus action already used.';if(f2Res(c,'ki')<1)return 'No ki points left.';
  const f=cbFoe(c,tid);if(!f||!cbActive(f))return 'Pick a target.';const w=cbWeapon(c,'Unarmed Strike');const ex=cbAtkEx(c,f,w);if(ex&&ex.err)return ex.err;
  f2Spend(c,'ki',1);pc.bonus=true;
  cbLog(c,'You use Flurry of Blows (bonus action, 1 ki point, '+f2Res(c,'ki')+' left): two unarmed strikes.');f2Ev(c,'Flurry of Blows (1 ki)');
  f2FlurryStrike(c,tid,sit,1);
  return '';
}
function f2FlurryStrike(c,tid,sit,n){
  const cb=c.combat;if(!cb||!cbCanAct(c))return;const pc=cb.pc;
  let f=cbFoe(c,tid);const w=cbWeapon(c,'Unarmed Strike');
  if(!f||!cbActive(f)||(cbAtkEx(c,f,w)||{}).err){const alt=cb.foes.filter(x=>cbActive(x)&&!(cbAtkEx(c,x,w)||{}).err).sort((a,b)=>a.hp-b.hp)[0];if(!alt){cbLog(c,'Flurry of Blows, strike '+n+': no enemy in reach.');return}f=alt}
  const hp0=f.hp;pc.bonus=false;F2.kind='flurry';F2.hit=null;
  try{F2.relabel='Flurry of Blows (strike '+n+' of 2):';cbAttack(c,'Unarmed Strike',f.id,sit||'normal','f2fl')}finally{F2.kind='';F2.relabel='';pc.bonus=true}
  if(!c.combat)return;
  const H=F2.hit,next=n===1?{tid:f.id,sit}:null;
  if(H&&H.hit&&cbActive(f)&&f2Has(c,'Open Hand Technique')){
    if(f2Auto(c)){f2OpenHand(c,f,f2OhPick(c,f))}
    else{cb.pc.ask={kind:'oh',tid:f.id,next};return}
  }
  if(next)f2FlurryStrike(c,next.tid,next.sit,2);
}
function f2OhPick(c,f){const st=c.state;if(st.hp<st.hpMax/2)return 'push';return f.cond.includes('prone')?'noreact':'prone'}
function f2OpenHand(c,f,v){
  const dc=f2KiDc(c);
  if(v==='prone'){const s=cbFoeSave(c,f,'dex',dc,null);if(!s.ok)cbAddCond(f,'prone');cbLog(c,'Open Hand Technique (knock down): '+s.text+(s.ok?'. It keeps its feet.':'. '+f.name+' falls prone!'));f2Ev(c,'Open Hand: '+f.name+(s.ok?' resisted':' knocked prone'))}
  else if(v==='push'){const s=cbFoeSave(c,f,'str',dc,null);let t='Open Hand Technique (push): '+s.text;if(!s.ok){const m=f2Push(c,f,15);t+='. '+f.name+' is pushed '+m+' ft'+(m<15?' (blocked)':'')+(c.combat.map?' to '+mapName(f.x,f.y):'')+'.'}else t+='. It stands firm.';cbLog(c,t);f2Ev(c,'Open Hand: '+f.name+(s.ok?' resisted the push':' pushed away'))}
  else{f.fx.noreact=true;cbLog(c,'Open Hand Technique: '+f.name+' cannot take reactions until the end of your next turn.');f2Ev(c,'Open Hand: '+f.name+' cannot react')}
}
function f2Push(c,f,ft){
  const cb=c.combat,M=cb.map;if(!M)return ft;const me=f2Tok(c,f2Me(c));
  const dx=Math.sign(f.x-me.x),dy=Math.sign(f.y-me.y);if(!dx&&!dy)return 0;let moved=0;
  for(let i=0;i<ft/5;i++){const x=f.x+dx,y=f.y+dy;if(!mapPass(M,x,y,!!MON[f.key].fly)||!mapEndOk(c,f.id,x,y))break;f.x=x;f.y=y;moved+=5}
  return moved;
}
/* ---------- Horde Breaker ---------- */
function f2Horde(c,name,tid,sit){
  const cb=c.combat,pc=cb.pc;if(!cbCanAct(c))return 'You cannot act right now.';
  const h=pc.horde;if(!h||pc.hordeUsed)return 'Horde Breaker comes after a weapon attack on your turn, once per turn.';
  const f=cbFoe(c,tid),first=cbFoe(c,h.tid);if(!f||!cbActive(f))return 'Pick a target.';if(f.id===h.tid)return 'Horde Breaker needs a different enemy.';
  if(first&&cb.map&&mapDist({x:first.x,y:first.y,alt:first.alt||0},{x:f.x,y:f.y,alt:f.alt||0})>5)return f.name+' must be within 5 ft of '+first.name+'.';
  pc.hordeUsed=true;const act=pc.act,aa=pc.attackAction,aw=pc.attackWith;pc.act=false;
  let err;try{F2.relabel='Horde Breaker:';err=cbAttack(c,h.w,tid,sit||'normal','action')}finally{F2.relabel='';pc.act=act||!err;pc.attackAction=aa||pc.attackAction;pc.attackWith=aw||pc.attackWith}
  if(err)pc.hordeUsed=false;else f2Ev(c,'Horde Breaker attack');
  return err;
}

/* ---------- enemy attacks: Reckless, hidden, Protection, Cutting Words, Deflect Missiles, Giant Killer ---------- */
function f2ProtWho(c,f){
  const cb=pbCb(c);if(!cb)return null;const tg=cb.mount,tp=mapTok(c,tg),fp={x:f.x,y:f.y,alt:f.alt||0};
  return pbFighters(c).find(id=>{if(id===tg)return false;const s=pbSt(c,id);if(!f2Up(s)||f2React(c,id))return false;
    const x=pbCS(c,id).character;if(!(x.features||[]).some(q=>q.name==='Fighting Style: Protection'))return false;if(!pcWorn(x).shield)return false;
    return mapDist(mapTok(c,id),tp)<=5&&mapCoverAt(cb.map,mapTok(c,id),fp).lvl<3})||null;
}
function f2CutWho(c,f){
  const fp={x:f.x,y:f.y,alt:f.alt||0};
  return f2Heroes(c).find(id=>f2With(c,id,()=>{const st=c.state;if(!f2Up(st)||f2React(c,id))return false;if(cbCls(c)!=='Bard'||!f2Has(c,'Cutting Words')||f2Res(c,'bi')<1)return false;
    return !c.combat.map||mapDist(f2Tok(c,id),fp)<=60}))||null;
}
(function(){
  const fa=cbFoeAttack;
  cbFoeAttack=function(c,f,plan){
    const cb=c.combat;
    if(cb&&!F2.protSkip&&!f.fx.charmed&&c.state.hp>0&&!c.state.death.dead){
      const pr=f2ProtWho(c,f);
      if(pr){if(f2Ctl(c,pr)==='manual'){cb.prompt={kind:'f2prot',foe:f.id,hero:pr,tgt:cb.mount,plan};cbLog(c,f.name+' attacks '+pbName(c,cb.mount)+'.');return 'paused'}
        F2.protBy=pr}
    }
    F2.fctx={f:f.id,prot:F2.protBy||null};F2.protSkip=false;F2.protBy=null;
    if(F2.fctx.prot){f2UseReact(c,F2.fctx.prot);f2Ev(c,pbName(c,F2.fctx.prot)+' used Protection')}
    try{return fa.apply(this,arguments)}finally{F2.fctx=null}
  };
  const ap=cbMapFoeAtkPick;
  cbMapFoeAtkPick=function(c,f,atk){const r=ap.apply(this,arguments);
    if(F2.fctx&&r&&!r.err){const cb=c.combat;F2.cov[f.id]=r.cov?r.cov.bonus:0;
      if(cb.fx.reckless&&c.state.hp>0)r.adv.push('Reckless Attack');
      if(cb.fx.hidden)r.dis.push('it cannot see the hidden hero');
      if(F2.fctx.prot)r.dis.push('Protection ('+pbName(c,F2.fctx.prot)+')')}
    return r};
  const oa=cbMapFoeOA;
  cbMapFoeOA=function(c,f){const cb=c.combat,j={adv:[],dis:[]};if(cb.fx.reckless)j.adv.push('Reckless Attack');if(cb.fx.hidden)j.dis.push('it cannot see the hidden hero');
    if(j.adv.length||j.dis.length)F2.inj=j;try{return oa.apply(this,arguments)}finally{F2.inj=null}};
  const fs=cbFoeSave;cbFoeSave=function(){const j=F2.inj;F2.inj=null;try{return fs.apply(this,arguments)}finally{F2.inj=j}};
  /* turned and off-balance enemies cannot make opportunity attacks */
  const co=cbMapFoeCanOA;cbMapFoeCanOA=function(c,f){if(f.fx.turned||f.fx.noreact)return false;return co.apply(this,arguments)};
  /* damage to the hero: Cutting Words on damage, Deflect Missiles */
  const pd=cbPcDamage;cbPcDamage=function(c,n,type,crit){let pre='';
    if(F2.cut){const x=F2.cut;F2.cut=null;const was=n;n=Math.max(0,n-x.n);pre+=' (Cutting Words by '+x.by+': −'+x.n+', '+was+' → '+n+')'}
    if(F2.defl){const x=F2.defl;F2.defl=null;const was=n;n=Math.max(0,n-x.n);pre+=' (Deflect Missiles: '+x.txt+' = '+x.n+', '+was+' → '+n+(n===0?': caught!':'')+')';if(n===0)F2.caught=true}
    if(pre&&n<=0)return pre;
    return pre+pd.call(this,c,n,type,crit)};
  /* damage to an enemy ends Turned */
  const fd=cbFoeDamage;cbFoeDamage=function(c,f,n){const hp=f.hp,was=f.fx.turned;let r=fd.apply(this,arguments);
    if(was&&f.fx.turned&&f.hp<hp){delete f.fx.turned;const FR=fxRecs(f);if(FR.turned)FR.turned.why='it took damage';if(cbActive(f))r+=' ('+f.name+' is no longer turned)'}
    return r};
  const fr=cbFoeResolve;
  cbFoeResolve=function(c,f,atk,roll,hit,plan,pre,note){
    const cb=c.combat,st=c.state,me=f2Me(c),nm=f2Nm(c,me);
    /* Cutting Words: an attack that would hit (not a natural 20) */
    if(hit&&!roll.cwDone&&roll.kept!==20&&st.hp>0){
      const bd=f2CutWho(c,f);
      if(bd){roll.cwDone=true;const ac=cbAC(c)+(F2.cov[f.id]||0),die=f2With(c,bd,()=>f2BiDie(c));
        const p={kind:'f2cut',foe:f.id,hero:bd,tgt:me,atk:atk.n,roll,hit,plan,pre,note,ac,die};
        if(f2Ctl(c,bd)==='manual'){cb.prompt=p;return 'paused'}
        const low=st.hp<=st.hpMax/2,can=roll.total-die<ac;
        if(low&&can)return f2CutApply(c,p,'atk');
      }
    }
    /* Deflect Missiles: hit by a ranged weapon attack */
    if(hit&&!roll.dfDone&&atk.r==='ranged'&&cbCls(c)==='Monk'&&f2Has(c,'Deflect Missiles')&&!f2React(c,me)&&f2Up(st)){
      roll.dfDone=true;const p={kind:'f2defl',foe:f.id,hero:me,tgt:me,atk:atk.n,roll,hit,plan,pre,note};
      if(f2Ctl(c,me)==='manual'){cb.prompt=p;return 'paused'}
      return f2DeflApply(c,p,true);
    }
    F2.caught=false;
    const r=fr.apply(this,arguments);
    if(!c.combat||cb.prompt||r==='paused')return r;
    /* Deflect Missiles caught it: throw it back for 1 ki */
    if(F2.caught){F2.caught=false;if(f2Res(c,'ki')>=1&&cbActive(f)&&f2Up(c.state)&&mapD(c,'pc',f.id)<=60){const p={kind:'f2throw',foe:f.id,hero:me,tgt:me,atk:atk.n};
      if(f2Ctl(c,me)==='manual'){cb.prompt=p;return 'paused'}f2Throw(c,p);}}
    /* Giant Killer: a Large or bigger enemy within 5 ft attacked you */
    if(c.combat&&!cb.prompt&&f2Has(c,"Hunter's Prey: Giant Killer")&&f2Big(f)&&cbActive(f)&&!f2React(c,me)&&f2Up(c.state)&&mapD(c,'pc',f.id)<=5){
      const p={kind:'f2gk',foe:f.id,hero:me,tgt:me};
      if(f2Ctl(c,me)==='manual'){cb.prompt=p;return 'paused'}f2GiantKill(c,p);
    }
    return r;
  };
})();
function f2CutApply(c,p,how){
  const f=cbFoe(c,p.foe),bnm=pbCb(c)?pbName(c,p.hero):f2Nm(c,p.hero),atk=MON[f.key].atk.find(a=>a.n===p.atk)||MON[f.key].atk[0];
  const n=f2With(c,p.hero,()=>{f2Spend(c,'bi',1);return dmDie(f2BiDie(c))});f2UseReact(c,p.hero);
  f2With(c,p.hero,()=>f2Ev(c,'Cutting Words against '+f.name));
  p.roll.cwDone=true;
  if(how==='dmg'){F2.cut={n,by:bnm};return cbFoeResolve(c,f,atk,p.roll,p.hit,p.plan,p.pre,p.note)}
  const tot=p.roll.total-n,hit=tot>=p.ac;p.roll.total=tot;
  return cbFoeResolve(c,f,atk,p.roll,hit,p.plan,p.pre+'Cutting Words ('+bnm+', reaction): −'+n+' (d'+p.die+') = '+tot+' vs AC '+p.ac+' → ',p.note);
}
function f2DeflApply(c,p,yes){
  const f=cbFoe(c,p.foe),atk=MON[f.key].atk.find(a=>a.n===p.atk)||MON[f.key].atk[0];
  if(yes){f2UseReact(c,p.hero);const d=dmDie(10),dx=cbMod(c,'dex'),L=f2Lv(c);F2.defl={n:Math.max(0,d+dx+L),txt:'1d10 ['+d+'] '+sg(dx)+' + '+L};f2Ev(c,'Deflect Missiles')}
  p.roll.cwDone=true;p.roll.dfDone=true;
  return cbFoeResolve(c,f,atk,p.roll,p.hit,p.plan,p.pre,p.note);
}
function f2Throw(c,p){
  const f=cbFoe(c,p.foe);if(!f||!cbActive(f))return;
  f2Spend(c,'ki',1);f2UseReact(c,p.hero);
  const d=mapD(c,'pc',f.id),dis=[];if(d>20)dis.push('long range');if(cbMapNextToPc(c).length)dis.push('enemy next to you');
  const bonus=f2Pb(c)+cbMod(c,'dex'),was=F2.w;F2.w=null;let h;try{h=cbPcHit(c,f,bonus,true,'normal',{ranged:true,dis,adv:[],cov:mapCover(c,'pc',f.id)})}finally{F2.w=was}
  let t='You throw the missile back (Deflect Missiles, 1 ki point, '+f2Res(c,'ki')+' left) at '+f.name+': '+h.txt;
  if(h.hit){const dm=cbRoll('1d'+f2MaDie(c)+sg(cbMod(c,'dex')).replace('+0',''),h.crit),ty=(MON[f.key].atk.find(a=>a.n===p.atk)||{t:'piercing'}).t;t+='. Damage '+dm.text+' = '+dm.total+' '+ty+cbFoeDamage(c,f,dm.total,ty,{crit:h.crit,byPc:true})}
  cbLog(c,t);f2Ev(c,'Threw a missile back at '+f.name+(h.hit?' (hit)':' (missed)'));
}
function f2GiantKill(c,p){
  const f=cbFoe(c,p.foe);if(!f||!cbActive(f))return;const w=cbMapPcMelee(c)||((c.character.attacks||[])[0]&&cbWeapon(c,c.character.attacks[0].name));if(!w)return;
  f2UseReact(c,p.hero);f2Relabel('Giant Killer (your reaction) on',()=>cbMapPcStrike(c,f,w));f2Ev(c,'Giant Killer attack on '+f.name);
}
/* answers to the new reaction prompts */
(function(){
  const an=cbAnswer;
  cbAnswer=function(c,yes){
    const cb=c&&c.combat,p=cb&&cb.prompt;
    if(!p||!/^f2/.test(p.kind))return an.apply(this,arguments);
    const v=F2.ansV||(yes?'yes':'no');F2.ansV=null;
    cb.prompt=null;const f=cbFoe(c,p.foe);const was=FX.src;FX.src=f?f.name:'';
    try{
      if(pbCb(c))pbMount(c,p.tgt||p.hero);
      if(p.kind==='f2prot'){F2.protSkip=true;if(v!=='no')F2.protBy=p.hero;cbFoeAttack(c,f,p.plan)}
      else if(p.kind==='f2cut'){if(v==='no'){const atk=MON[f.key].atk.find(a=>a.n===p.atk)||MON[f.key].atk[0];p.roll.cwDone=true;cbFoeResolve(c,f,atk,p.roll,p.hit,p.plan,p.pre,p.note)}else f2CutApply(c,p,v==='dmg'?'dmg':'atk')}
      else if(p.kind==='f2defl')f2DeflApply(c,p,v!=='no');
      else if(p.kind==='f2throw'){if(v!=='no'){FX.src='You';f2Throw(c,p)}}
      else if(p.kind==='f2gk'){if(v!=='no'){FX.src='You';f2GiantKill(c,p)}}
    }finally{FX.src=was;fxSync(c)}
    if(c.combat&&c.combat.map)cbMapFalls(c);
    if(c.combat&&!c.combat.prompt)cbRun(c);
  };
  const ar=pbAutoReact;
  pbAutoReact=function(c){const cb=c.combat,p=cb.prompt;if(!p||!/^f2/.test(p.kind))return ar.apply(this,arguments);
    let v='yes';
    if(p.kind==='f2cut'){const s=pbSt(c,p.tgt);v=s&&s.hp<=s.hpMax/2&&p.roll.total-p.die<p.ac?'atk':'no'}
    F2.ansV=v;cbAnswer(c,v!=='no')};
})();
/* the turned enemy flees from the hero who turned it; hidden heroes are picked last */
(function(){
  const pt=pbPickTarget;
  pbPickTarget=function(c,f,plan){const cb=c.combat;
    if(f.fx.turned&&cb.hs[f.fx.turned]&&!pbDead(pbSt(c,f.fx.turned))){delete cb.targets[f.id];delete cb.intents[f.id];return f.fx.turned}
    const hid=pbFighters(c).filter(id=>cb.hs[id]&&cb.hs[id].fx&&cb.hs[id].fx.hidden);
    const id=pt.apply(this,arguments);
    if(id&&hid.includes(id)){const alt=pbFighters(c).filter(h=>!hid.includes(h)&&!pbDead(pbSt(c,h))&&pbSt(c,h).hp>0);if(alt.length){const me={x:f.x,y:f.y,alt:f.alt||0};alt.sort((a,b)=>mapDist(me,mapTok(c,a))-mapDist(me,mapTok(c,b)));return alt[0]}}
    return id};
  const ft=cbFoeTurn;
  cbFoeTurn=function(c,f){
    const cb=c.combat;
    if(cb&&f.fx.turned&&cbActive(f)&&!cbHelpless(f)&&!f.fx.asleep){
      const by=pbCb(c)?pbName(c,f.fx.turned):'you';
      cbLog(c,f.name+' is turned: it uses its whole turn to flee from '+by+' (Dash).');
      cb.plans[f.id]={action:'dash',move:'retreat',text:''};
    }
    return ft.apply(this,arguments);
  };
})();

/* ---------- rests: Bardic Inspiration and Divine Sense come back on a long rest; Song of Rest ---------- */
(function(){
  const rf=cbRestFeat;
  cbRestFeat=function(c,kind){const out=rf.apply(this,arguments),F=dmFeat(c);
    if(kind==='long'){if(cbCls(c)==='Bard'&&F.bi!=null&&F.bi!==f2BiMax(c)){F.bi=f2BiMax(c)}if(cbCls(c)==='Paladin'&&F.ds!=null&&F.ds!==f2DsMax(c)){F.ds=f2DsMax(c)}}
    return out};
  const sr=cbShortRest;cbShortRest=function(c){if(c.party)delete c.party.song;return sr.apply(this,arguments)};
  const ds=dmSend;dmSend=function(){const c=DM.cur;if(c&&c.party&&!c.combat)delete c.party.song;if(c&&c.f2insp)return;return ds.apply(this,arguments)};
  const ap=dmApply;dmApply=function(c,changes){
    const ops=(Array.isArray(changes)?changes:[]).map(x=>String(x&&x.op||'').toLowerCase()),ids=c.party&&pbOn(c)?pbIds(c):[null];
    const had={};ids.forEach(id=>{const s=id?pbSt(c,id):c.state;if(s&&s.hpBase)had[id||'_']=1});
    if(ops.includes('short_rest')&&c.party)delete c.party.song;
    const r=ap.apply(this,arguments);
    ids.forEach(id=>{const run=()=>{f2Exh(c);if(had[id||'_']&&!c.state.hpBase&&ops.includes('long_rest'))c.state.hp=c.state.hpMax};id?pbWith(c,id,run):run()});
    return r};
  /* hit dice: Song of Rest adds 1d6 once per hero per rest */
  const sp=pbSpendHD;pbSpendHD=function(c,id){const s=pbSt(c,id),hp=s?s.hp:0,used=s?s.hd.used:0;const e=sp.apply(this,arguments);if(!e&&s&&s.hd.used>used)f2Song(c,id);return e};
  const sh=dmSpendHD;dmSpendHD=function(){const c=DM.cur,st=c&&c.state,used=st?st.hd.used:0;sh.apply(this,arguments);if(st&&st.hd.used>used){f2Song(c,c.party&&c.party.captain||'_');dmSave();render(false)}};
  /* levels with a halved maximum (exhaustion 4+) */
  const la=lvApply;lvApply=function(c){const ids=c.party?pbIds(c):[];ids.forEach(id=>{const s=pbSt(c,id);if(s&&s.hpBase){s.hpMax=s.hpBase;delete s.hpBase}});const r=la.apply(this,arguments);ids.forEach(id=>pbWith(c,id,()=>f2Exh(c)));try{f2MigCamp(c)}catch(e){}return r};
  const rs=dmResume;dmResume=function(){const r=rs.apply(this,arguments);try{f2MigCamp(DM.cur)}catch(e){}return r};
})();
function f2Song(c,id){
  const P=c.party;if(!P||!P.song)return;const by=P.song.by,bs=pbSt(c,by);if(!bs||!f2Up(bs))return;
  P.song.got=P.song.got||[];if(P.song.got.includes(id))return;P.song.got.push(id);
  const s=pbOn(c)?pbSt(c,id):c.state,d=dmDie(6),was=s.hp;s.hp=Math.min(s.hpMax,s.hp+d);
  dmLog('roll','Song of Rest ('+pbName(c,by)+'): '+(pbOn(c)?pbName(c,id)+' heals':'you heal')+' 1d6 ['+d+'] extra → +'+(s.hp-was)+' HP ('+s.hp+'/'+s.hpMax+')');
}
