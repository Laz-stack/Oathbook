/* ===== LEVELING part 5: levels 4 and 5 (SRD 5.1) — core rules and the martial classes =====
   Core: XP and milestones to level 5, proficiency bonus +3 at level 5 (saves, skills, attacks and spell numbers recalculated),
   Ability Score Improvement at level 4, new cantrip at level 4, cantrips scale at level 5, spell slots for levels 4 and 5 (3rd-level slots),
   Extra Attack at level 5. Martial: Fast Movement, Slow Fall (story), Stunning Strike, Martial Arts d6, Uncanny Dodge, Sneak Attack 3d6,
   Devotion oath spells at level 5. The app rolls every die. */
const F11={ud:null,xaLoop:false};
const F11_XA=['barbarian','fighter','monk','paladin','ranger'];
const F11_CANT={bard:{1:2,4:3},cleric:{1:3,4:4},druid:{1:2,4:3},sorcerer:{1:4,4:5},warlock:{1:2,4:3},wizard:{1:3,4:4}};
const F11_KEY={barbarian:['str','con'],fighter:['str','con'],monk:['dex','wis'],paladin:['str','cha'],ranger:['dex','wis'],rogue:['dex','con'],bard:['cha','dex'],cleric:['wis','con'],druid:['wis','con'],sorcerer:['cha','con'],warlock:['cha','con'],wizard:['int','con']};
/* SRD 5.1 3rd-level spells by class: shown as "not yet" in the pickers until 3rd-level spells are added */
const F11_L3={
 bard:['Bestow Curse','Clairvoyance','Dispel Magic','Fear','Glyph of Warding','Hypnotic Pattern','Major Image','Nondetection','Plant Growth','Sending','Speak with Dead','Speak with Plants','Stinking Cloud','Tiny Hut','Tongues'],
 cleric:['Animate Dead','Beacon of Hope','Bestow Curse','Clairvoyance','Create Food and Water','Daylight','Dispel Magic','Glyph of Warding','Magic Circle','Mass Healing Word','Meld into Stone','Protection from Energy','Remove Curse','Revivify','Sending','Speak with Dead','Spirit Guardians','Tongues','Water Walk'],
 druid:['Call Lightning','Conjure Animals','Daylight','Dispel Magic','Meld into Stone','Plant Growth','Protection from Energy','Sleet Storm','Speak with Plants','Water Breathing','Water Walk','Wind Wall'],
 sorcerer:['Blink','Clairvoyance','Daylight','Dispel Magic','Fear','Fireball','Fly','Gaseous Form','Haste','Hypnotic Pattern','Lightning Bolt','Major Image','Protection from Energy','Sleet Storm','Slow','Stinking Cloud','Tongues','Water Breathing','Water Walk'],
 warlock:['Counterspell','Dispel Magic','Fear','Fly','Gaseous Form','Hunger of Hadar','Hypnotic Pattern','Magic Circle','Major Image','Remove Curse','Tongues','Vampiric Touch'],
 wizard:['Animate Dead','Bestow Curse','Blink','Clairvoyance','Counterspell','Dispel Magic','Fear','Fireball','Fly','Gaseous Form','Glyph of Warding','Haste','Hypnotic Pattern','Lightning Bolt','Magic Circle','Major Image','Nondetection','Phantom Steed','Protection from Energy','Remove Curse','Sending','Sleet Storm','Slow','Stinking Cloud','Tiny Hut','Tongues','Vampiric Touch','Water Breathing']};
const F11_NOT3='Not yet: 3rd-level spells come in a later round';
/* features at levels 4 and 5 (our own words): [name, text, status] */
(function(){const A=(cls,L,arr)=>{LV_FEAT[cls]=LV_FEAT[cls]||{};LV_FEAT[cls][L]=(LV_FEAT[cls][L]||[]).concat(arr)};
  const XA=['Extra Attack','When you take the Attack action, you attack twice instead of once. The app rolls each attack separately.','auto'];
  A('barbarian',5,[XA,['Fast Movement','Your speed is 10 ft faster while you are not wearing heavy armor.','auto']]);
  A('fighter',5,[XA]);
  A('monk',4,[['Slow Fall','Reaction: when you fall, reduce the falling damage by five times your monk level. (Story only: heroes do not fall in the app\'s fights yet.)','listed'],['Ki (4 points per rest)','You now have 4 ki points.','auto']]);
  A('monk',5,[XA,['Stunning Strike','When you hit with a melee weapon attack, spend 1 ki point: the target makes a Constitution save or is stunned until the end of your next turn. In fights: Features → Stunning Strike readies it for your next hit.','auto'],
    ['Martial Arts (d6)','Your unarmed strikes and monk weapons can use a d6 for damage.','auto'],['Ki (5 points per rest)','You now have 5 ki points.','auto']]);
  A('paladin',4,[['Lay on Hands (20)','Your Lay on Hands pool is now 20 hit points.','auto']]);
  A('paladin',5,[XA,['Spellcasting: 2nd-level slots','You gain two 2nd-level spell slots and can prepare 2nd-level paladin spells.','auto'],['Oath Spells (Devotion, 5th level)','Lesser Restoration and Zone of Truth are always prepared and do not count against your prepared spells.','auto'],['Lay on Hands (25)','Your Lay on Hands pool is now 25 hit points.','auto']]);
  A('ranger',5,[XA,['Spellcasting: 2nd-level slots','You gain two 2nd-level spell slots and can learn 2nd-level ranger spells.','auto']]);
  A('rogue',5,[['Uncanny Dodge','Reaction: when an attacker you can see hits you, halve the damage of that attack. The app asks you.','auto'],['Sneak Attack (3d6)','Your Sneak Attack now deals 3d6 extra damage.','auto']]);
  A('rogue',4,[]);
  /* casters: their own new features at these levels come in later rounds */
  A('bard',5,[['Bardic Inspiration (d8)','Your Bardic Inspiration die is a d8.','auto'],['Font of Inspiration','You regain all Bardic Inspiration uses on a short rest. (Not yet: comes with the casters\' round.)','next']]);
  A('cleric',5,[['Destroy Undead (CR 1/2)','Turn Undead destroys undead of challenge 1/2 or lower that fail the save. (Not yet: comes with the casters\' round.)','next'],['Life Domain spells (5th level)','Beacon of Hope and Revivify (3rd-level spells: not yet).','next']]);
  A('druid',4,[['Wild Shape improvement','You can take the shape of beasts of challenge 1/2 or lower that can swim (not fly).','auto']]);
  A('druid',5,[['Circle Spells (5th level)','Two 3rd-level circle spells (3rd-level spells: not yet).','next']]);
  A('warlock',5,[['Pact Magic (3rd-level slots)','Your two pact slots are now 3rd level; they return on a short or long rest.','auto'],['Eldritch Invocations (3 known)','You learn a third invocation. (Not yet: comes with the casters\' round.)','next']]);
})();
function f11PB(L){return 1+Math.ceil(L/4)}
function f11L(c){return (c&&c.character&&c.character.level)||1}
function f11Cls(c){return lvCls(c.character)}
function f11XA(c){return F11_XA.includes(f11Cls(c))&&f11L(c)>=5?1:0}
const F11_ABN={str:'Strength',dex:'Dexterity',con:'Constitution',int:'Intelligence',wis:'Wisdom',cha:'Charisma'};

/* ---------- choices: Ability Score Improvement, a new cantrip, 3rd-level spells shown as not yet ---------- */
function f11AsiOpts(ch){const F=ch.abilityScores,A=['str','dex','con','int','wis','cha'],o=[];
  A.forEach(a=>{const s=F[a].score;o.push({v:a+'2',label:'+2 '+F11_ABN[a],sub:s+' → '+Math.min(20,s+2),dis:s+2>20?'It would go above 20':''})});
  for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){const a=A[i],b=A[j];o.push({v:a+'+'+b,label:'+1 '+F11_ABN[a]+', +1 '+F11_ABN[b],sub:F[a].score+' → '+(F[a].score+1)+', '+F[b].score+' → '+(F[b].score+1),dis:F[a].score>=20||F[b].score>=20?'A score would go above 20':''})}
  return o}
function f11AsiParse(v){const m=String(v||'').match(/^(str|dex|con|int|wis|cha)2$/);if(m)return {[m[1]]:2};const p=String(v||'').split('+');const o={};p.forEach(a=>{if(F11_ABN[a])o[a]=(o[a]||0)+1});return o}
(function(){
  const lc=lvChoices;lvChoices=function(c,id,L,picks){const out=lc.apply(this,arguments);
    try{const ch=pbCS(c,id).character,cls=lvCls(ch),K=CLASSES[cls];
      if(L===4)out.unshift({key:'asi',title:'Ability Score Improvement',help:'Raise one score by 2, or two scores by 1 each (20 at most). The SRD feat (Grappler) is not offered: the app has no grappling rules in fights yet.',n:1,opts:f11AsiOpts(ch)});
      const cn=F11_CANT[cls];if(cn&&cn[L]&&ch.spellcasting){const known=(ch.spellcasting.cantrips||[]).map(x=>String(x).replace(/\s*\(.*\)$/,''));
        out.push({key:'cant',title:'New cantrip',help:'One more '+K.name.toLowerCase()+' cantrip.',n:1,opts:((K.spell&&K.spell.cants)||[]).map(n=>({v:n,label:n,sub:visSpellText(n),dis:known.includes(n)?'Already known':''}))})}
      if(lvMaxSpell(cls,L)>=3&&F11_L3[cls])out.forEach(x=>{if(['spells','book','prep'].includes(x.key))F11_L3[cls].forEach(n=>{if(!x.opts.some(o=>o.v===n))x.opts.push({v:n,label:n,sub:'3rd level',dis:F11_NOT3})})});
      out.forEach(x=>{const ok=x.opts.filter(o=>!o.dis);if(x.n>ok.length)x.n=ok.length});
    }catch(e){console.error(e)}
    return out.filter(x=>x.n>0)};
  const la=lvAuto;lvAuto=function(c,id,L){const p=la.apply(this,arguments);
    try{const ch=pbCS(c,id).character,cls=lvCls(ch),F=ch.abilityScores,k=F11_KEY[cls]||['con','dex'];
      if(L===4){const a=k[0],b=k[1];p.asi=[F[a].score<=18?a+'2':F[a].score<20&&F[b].score<20?[a,b].sort((x,y)=>['str','dex','con','int','wis','cha'].indexOf(x)-['str','dex','con','int','wis','cha'].indexOf(y)).join('+'):F[b].score<=18?b+'2':'con2']}
      if(p.cant){const ch2=lvChoices(c,id,L,p).find(x=>x.key==='cant');if(ch2){const ok=ch2.opts.filter(o=>!o.dis).map(o=>o.v);const pref=['Fire Bolt','Sacred Flame','Eldritch Blast','Toll','Vicious Mockery','Produce Flame','Ray of Frost','Shocking Grasp','Guidance','Light','Mage Hand'].filter(n=>ok.includes(n));p.cant=[pref[0]||ok[0]]}}
    }catch(e){console.error(e)}
    return p};
  const al=lvAlways;lvAlways=function(ch,L){const o=al.apply(this,arguments);if(lvCls(ch)==='paladin'&&L>=5)o.push('Lesser Restoration','Zone of Truth');return o};
})();

/* ---------- applying a level: proficiency bonus, scores, everything that depends on them ---------- */
function f11Atk(ch,a,PB,pb0,L){
  const F=ch.abilityScores,str=F.str.modifier,dex=F.dex.modifier,monk=lvCls(ch)==='monk',ma=L>=5?6:4;
  if(a.beast)return;
  if(a.pact&&WEAP[a.form]){const w=WEAP[a.form],am=/finesse/.test(w.props)?Math.max(str,dex):str;a.attackBonus=am+PB;a.damage=w.die+(am?sg(am):'')+' '+w.dtype;return}
  if(a.name==='Unarmed Strike'){if(monk){const am=Math.max(str,dex);a.attackBonus=am+PB;a.damage='1d'+ma+(am?sg(am):'')+' bludgeoning'}else{a.attackBonus=str+PB;a.damage=Math.max(1,1+str)+' bludgeoning'}return}
  const k=pcNormName(a.name);if(/\+\d/.test(a.name)||!WEAP[k]){a.attackBonus+=PB-pb0;return}
  const n=pcWeaponAtk(ch,k);a.attackBonus=n.attackBonus;let d=n.damage;
  if(monk&&WEAP[k].rng==='M'&&((WEAP[k].cat==='simple'&&!/two-handed|heavy/.test(WEAP[k].props))||k==='shortsword')){const m=d.match(/^1d(\d+)/);if(m&&+m[1]<ma)d=d.replace(/^1d\d+/,'1d'+ma)}
  a.damage=d}
function f11Recalc(c,b0){
  const ch=c.character,st=c.state,L=ch.level||1,PB=ch.proficiencyBonus,F=ch.abilityScores,jack=ch.jack?Math.floor(PB/2):0;
  ['str','dex','con','int','wis','cha'].forEach(a=>{F[a].modifier=Math.floor((F[a].score-10)/2)});
  Object.keys(ch.savingThrows||{}).forEach(a=>{const s=ch.savingThrows[a];s.bonus=F[a].modifier+(s.proficient?PB:0)});
  Object.keys(ch.skills||{}).forEach(n=>{const s=ch.skills[n],ab=s.ability||((SKILLS.find(x=>x[0]===n)||[])[1])||'dex';s.bonus=F[ab].modifier+(s.expertise?2*PB:s.proficient?PB:jack)});
  if(ch.skills&&ch.skills.Perception)ch.passivePerception=10+ch.skills.Perception.bonus;
  ch.initiative=F.dex.modifier+jack;
  const sp=ch.spellcasting;if(sp&&sp.ability&&F[sp.ability]){const m=F[sp.ability].modifier;sp.saveDC=8+PB+m;sp.attackBonus=PB+m}
  (ch.attacks||[]).forEach(a=>f11Atk(ch,a,PB,b0.pb,L));
  /* armor class: the same formula with the old and the new scores */
  const w=pcWorn(ch),now=pcACCalc(ch,w.armor,w.shield),cur=JSON.parse(JSON.stringify(F));Object.keys(b0.ab).forEach(a=>{F[a]={score:b0.ab[a].score,modifier:b0.ab[a].modifier}});const old=pcACCalc(ch,w.armor,w.shield);Object.assign(F,cur);
  const dac=now-old;if(dac){ch.armorClass+=dac;st.ac+=dac}
  /* hit points: a higher Constitution counts for every level */
  const dcon=F.con.modifier-b0.ab.con.modifier;if(dcon){ch.hitPointMax+=dcon*L;st.hpMax+=dcon*L;if(st.hp>0)st.hp=Math.max(1,st.hp+dcon*L)}
  pcSlow(ch);
  return {dac,dcon}}
(function(){
  const la=lvApply;lvApply=function(c,id,L,plan){
    const b0=pbWith(c,id,()=>{const ch=c.character;return {pb:ch.proficiencyBonus||2,ab:JSON.parse(JSON.stringify(ch.abilityScores))}});
    const sum=la.apply(this,arguments);
    try{pbWith(c,id,()=>{const ch=c.character,st=c.state,cls=lvCls(ch),P=(plan&&plan.picks)||{};
      if(L<4){ch.proficiencyBonus=b0.pb;return}
      const PB=f11PB(L);ch.proficiencyBonus=PB;
      if(P.asi&&P.asi[0]){const up=f11AsiParse(P.asi[0]),t=[];Object.keys(up).forEach(a=>{const s=ch.abilityScores[a];const n=Math.min(20,s.score+up[a]);t.push(F11_ABN[a]+' '+s.score+' → '+n);s.score=n});
        lvPushFeat(ch,'Class','Ability Score Improvement (level 4)','You raised '+t.join(' and ')+'.','auto',L);sum.push('Ability scores: '+t.join(', '))}
      if(P.cant&&P.cant[0]&&ch.spellcasting){ch.spellcasting.cantrips=(ch.spellcasting.cantrips||[]).concat(P.cant[0]);sum.push('New cantrip: '+P.cant[0])}
      const r=f11Recalc(c,b0);
      if(PB!==b0.pb)sum.push('Proficiency bonus +'+b0.pb+' → +'+PB+' (saves, skills, attacks and spells updated)');
      if(r.dac)sum.push('AC '+(r.dac>0?'+':'')+r.dac);if(r.dcon)sum.push('HP '+(r.dcon>0?'+':'')+(r.dcon*L)+' (higher Constitution)');
      const s=lvSlots(cls,L);if(LV_KIND[cls]&&LV_KIND[cls]!=='pact'&&s[2]){st.slots3=st.slots3||{max:0,used:0};st.slots3.max=s[2];st.slots3.used=Math.min(st.slots3.used,s[2]);if(ch.spellcasting)ch.spellcasting.thirdLevelSlots=s[2];sum.push('3rd-level slots: '+s[2])}
      if(cls==='barbarian'&&L===5&&!ch.fastMove){ch.speed+=10;ch.fastMove=true;sum.push('speed +10 ft (Fast Movement)')}
      if(L===5&&f11XA(c))sum.push('Extra Attack');
    })}catch(e){console.error(e)}
    return sum};
  /* a new campaign or a teammate that starts at level 5 gets its 3rd-level slots */
  const bn=dmNewState;dmNewState=function(ch){const st=bn.apply(this,arguments);try{const L=ch.level||1,cls=lvCls(ch),s=lvSlots(cls,L);if(LV_KIND[cls]&&LV_KIND[cls]!=='pact'&&s[2])st.slots3={max:s[2],used:0}}catch(e){}return st};
  const bm=pyMemState;pyMemState=function(ch){const r=bm.apply(this,arguments);try{const s=dmNewState(ch);if(s.slots3)r.slots3=s.slots3}catch(e){}return r};
  /* a long rest refills 3rd-level slots */
  const rf=cbRestFeat;cbRestFeat=function(c,kind){const r=rf.apply(this,arguments);if(kind==='long'&&c.state.slots3)c.state.slots3.used=0;return r};
  /* the Dungeon Master's use_slot at 3rd level (outside fights) */
  const da=dmApply;dmApply=function(c,changes){if(!Array.isArray(changes)||!changes.some(x=>x&&String(x.op||'').toLowerCase()==='use_slot'&&Number(x.level)===3))return da.apply(this,arguments);
    const mine=changes.filter(x=>x&&String(x.op||'').toLowerCase()==='use_slot'&&Number(x.level)===3),rest=changes.filter(x=>!mine.includes(x)),r=da.call(this,c,rest),st=c.state;
    mine.forEach(x=>{const why=x.reason?' ('+dmClean(x.reason,60)+')':'';
      if(st.slots&&st.slots.pact&&(st.slots.lvl||1)>=3){if(st.slots.used>=st.slots.max){r.rejected.push('use_slot: no pact slots left');return}st.slots.used++;r.applied.push('Used a 3rd-level pact slot'+why);return}
      if(!st.slots3){r.rejected.push('use_slot: no 3rd-level slots');return}if(st.slots3.used>=st.slots3.max){r.rejected.push('use_slot: no 3rd-level slots left');return}
      st.slots3.used++;r.applied.push('Used a 3rd-level spell slot'+why+' ('+(st.slots3.max-st.slots3.used)+' left)')});
    return r};
  /* Fast Movement does not work in heavy armor */
  const sp=cbSpeed;cbSpeed=function(c){let s=sp.apply(this,arguments);const ch=c.character;if(ch.fastMove&&s>0){const w=pcWorn(ch),a=w.armor&&ARMOR[w.armor];if(a&&a.kind==='heavy')s=Math.max(0,s-10)}return s};
})();

/* ---------- cantrips get stronger at level 5 ---------- */
(function(){
  const si=dmSpellInfo;dmSpellInfo=function(raw){const i=si.apply(this,arguments);try{const c=DM.cur;if(!c||!c.character||i.l!==0||i.racial)return i;const L=c.character.level||1;if(L<5)return i;
    if(i.name==='Eldritch Blast'){i.multi=2;i.beams=2;return i}
    if(i.d&&/^1d\d+$/.test(String(i.d))){i.d=String(i.d).replace(/^1d/,'2d');i.scaled=true}}catch(e){}return i};
  /* Eldritch Blast: two beams at level 5, each its own attack roll (same or different targets) */
  const core=cbCastCore;cbCastCore=function(c,raw,tids){const i=dmSpellInfo(raw);if(!(c&&c.combat&&i.name==='Eldritch Blast'&&i.beams>1))return core.apply(this,arguments);
    const ts=(tids||[]).filter(Boolean),t1=ts[0],t2=ts[1]||ts[0];const r=core.call(this,c,raw,t1?[t1]:tids);if(r||!c.combat)return r;
    const f=cbFoe(c,t2),pc=c.combat.pc;if(!f||!cbActive(f)){cbLog(c,'Eldritch Blast, second beam: no target left.');return r}
    const was=pc.act;pc.act=false;cbLog(c,'Eldritch Blast, second beam (character level 5):');try{core.call(this,c,raw,[t2])}finally{pc.act=was||true}return r};
})();

/* ---------- Extra Attack: a second attack with the same Attack action ---------- */
(function(){
  const at=cbAttack;cbAttack=function(c,name,tid,sit,kind){const cb=c&&c.combat;if(!cb||kind!=='action'||F2.relabel==='Horde Breaker:')return at.apply(this,arguments);const pc=cb.pc;
    if(!pc.act){const r=at.apply(this,arguments);if(!r&&c.combat&&pc.act&&pc.attackAction&&f11XA(c)&&!(pc.ask&&pc.ask.fn==='atk')){pc.xa=f11XA(c);if(!f2Auto(c))cbLog(c,'Extra Attack: one more attack with this Attack action (tap Attack again).')}return r}
    if(!(pc.attackAction&&pc.xa>0))return at.apply(this,arguments);
    pc.xa--;pc.act=false;let r;const wl=F2.relabel;F2.relabel=wl||'Extra Attack:';
    try{r=at.apply(this,arguments)}finally{F2.relabel=wl;if(c.combat){const paused=pc.ask&&pc.ask.fn==='atk';if(r||paused)pc.xa++;pc.act=true}}
    return r};
  const why=pxCbWhy;pxCbWhy=function(c,v){const pc=c.combat&&c.combat.pc;if(v==='attack'&&pc&&pc.act&&pc.attackAction&&pc.xa>0&&(c.character.attacks||[]).length)return '';return why.apply(this,arguments)};
  /* Auto heroes make their extra attacks with the usual rules */
  const more=c=>{const cb=c.combat;if(F11.xaLoop||!cb)return;F11.xaLoop=true;
    try{for(let g=0;g<3;g++){const pc=cb.pc;if(!c.combat||!(pc.xa>0)||!pc.attackAction||!cbCanAct(c)||!c.combat.foes.some(cbActive))break;
      pc.act=false;let plan;try{plan=pbActPlan(c)}finally{pc.act=true}if(!plan)break;const xa=pc.xa;pbExec(c,plan);if(pc.xa>=xa)break}}finally{F11.xaLoop=false}};
  const ex=pbExec;pbExec=function(c){const r=ex.apply(this,arguments);try{if(c.combat&&f2Auto(c))more(c)}catch(e){console.error(e)}return r};
  const ar=pbAutoRules;pbAutoRules=function(c){const r=ar.apply(this,arguments);try{if(c.combat)more(c)}catch(e){console.error(e)}return r};
})();

/* ---------- Monk: Stunning Strike ---------- */
function f11StunWhy(c){if(!(f11Cls(c)==='monk'&&f11L(c)>=5))return 'Not available.';if(f2Res(c,'ki')<1)return 'No ki points left';return ''}
function f11StunTry(c,f){const cb=c.combat,pc=cb.pc,H=F2.hit;if(!pc.stunArm||!H||!H.hit||H.ranged||H.fid!==f.id||!cbActive(f))return '';
  if(f2Res(c,'ki')<1){pc.stunArm=false;return ''}pc.stunArm=false;f2Spend(c,'ki',1);const dc=f2KiDc(c),s=cbFoeSave(c,f,'con',dc,null);let t='Stunning Strike (1 ki point, '+f2Res(c,'ki')+' left): '+s.text;
  if(!s.ok&&cbActive(f)){if(!f.cond.includes('stunned'))cbAddCond(f,'stunned');f.fx.stun11={by:f2Me(c),n:2};t+=': '+f.name+' is stunned until the end of your next turn.'}else t+='.';
  f2Ev(c,'Stunning Strike on '+f.name+(s.ok?' (resisted)':' (stunned)'));return t}
(function(){
  const at=cbAttack;cbAttack=function(c,name,tid,sit,kind){const cb=c&&c.combat;if(!cb||f11Cls(c)!=='monk'||f11L(c)<5)return at.apply(this,arguments);const f=cbFoe(c,tid),pc=cb.pc;
    if(f&&f2Auto(c)&&!pc.stunArm&&f2Res(c,'ki')>=2&&f.hp>=15&&!f.cond.includes('stunned')&&!cbHelpless(f))pc.stunArm=true;
    F2.hit=null;const r=at.apply(this,arguments);if(!r&&f&&c.combat){const w=cbWeapon(c,name);if(w&&!w.ranged){const t=f11StunTry(c,f);if(t)cbLog(c,t)}}return r};
  const ms=cbMapPcStrike;cbMapPcStrike=function(c,f,w){F2.hit=null;const r=ms.apply(this,arguments);if(c.combat&&f11Cls(c)==='monk'&&w&&!w.ranged){const t=f11StunTry(c,f);if(t)return (r||'')+' '+t}return r};
  /* it ends at the end of the monk's next turn */
  const et=cbEndTurn;cbEndTurn=function(c){const cb=c&&c.combat;if(cb){const me=f2Me(c);cb.foes.forEach(f=>{const v=f.fx.stun11;if(v&&v.by===me){v.n--;if(v.n<=0){delete f.fx.stun11;cbDelCond(f,'stunned');cbLog(c,'Stunning Strike ends: '+f.name+' is no longer stunned.')}}})}return et.apply(this,arguments)};
  const bl=f2List;f2List=function(c){const L=bl.apply(this,arguments);if(f11Cls(c)==='monk'&&f11L(c)>=5){const pc=c.combat.pc,w=f11StunWhy(c);
    L.push({k:'stun',name:pc.stunArm?'Stunning Strike: ready':'Stunning Strike',cost:'Free',uses:'1 ki · '+f2Res(c,'ki')+' left',sub:pc.stunArm?'Your next melee hit spends 1 ki: Constitution save (DC '+f2KiDc(c)+') or stunned. Tap again to cancel.':'Ready it for your next melee hit: 1 ki point, Constitution save (DC '+f2KiDc(c)+') or stunned until the end of your next turn.',why:pc.stunArm?'':w})}
    if(f11Cls(c)==='rogue'&&f11L(c)>=5)L.push({k:'',name:'Uncanny Dodge',cost:'Reaction',uses:f2React(c,f2Me(c))?'reaction used':'ready',sub:'When an attacker you can see hits you: halve the damage. The app asks you.',why:'',info:true});
    return L};
  const bu=f2Use;f2Use=function(c,k,ds){if(k==='stun'){const pc=c.combat.pc;if(pc.stunArm){pc.stunArm=false;return ''}const w=f11StunWhy(c);if(w)return w;pc.stunArm=true;return ''}return bu.apply(this,arguments)};
})();

/* ---------- Rogue: Uncanny Dodge ---------- */
(function(){
  const fr=cbFoeResolve;cbFoeResolve=function(c,f,atk,roll,hit,plan,pre,note){const cb=c.combat,st=c.state,me=f2Me(c);
    if(hit&&!roll.udDone&&f11Cls(c)==='rogue'&&f11L(c)>=5&&!f2React(c,me)&&f2Up(st)&&!st.cond.includes('blinded')){roll.udDone=true;
      const p={kind:'f2ud',foe:f.id,hero:me,tgt:me,atk:atk.n,roll,hit,plan,pre,note};if(f2Ctl(c,me)==='manual'){cb.prompt=p;return 'paused'}return f11UdApply(c,p,true)}
    return fr.apply(this,arguments)};
  const pd=cbPcDamage;cbPcDamage=function(c,n,type,crit){if(F11.ud&&n>0){const x=F11.ud;F11.ud=null;const h=Math.floor(n/2);return ' (Uncanny Dodge: halved, '+n+' → '+h+')'+pd.call(this,c,h,type,crit)}return pd.apply(this,arguments)};
  const pt=f2PromptText;f2PromptText=function(c,p){if(p.kind!=='f2ud')return pt.apply(this,arguments);const f=cbFoe(c,p.foe),tn=pbCb(c)?pbName(c,p.tgt):'you';
    return {t:(f?f.name:'It')+'’s '+esc(p.atk)+' hits '+esc(tn)+'. Uncanny Dodge: halve the damage (uses the reaction).',yes:'Halve it',no:'No',more:''}};
  const an=cbAnswer;cbAnswer=function(c,yes){const cb=c&&c.combat,p=cb&&cb.prompt;if(!p||p.kind!=='f2ud')return an.apply(this,arguments);
    const v=F2.ansV||(yes?'yes':'no');F2.ansV=null;cb.prompt=null;const f=cbFoe(c,p.foe),was=FX.src;FX.src=f?f.name:'';
    try{if(pbCb(c))pbMount(c,p.tgt||p.hero);f11UdApply(c,p,v!=='no')}finally{FX.src=was;fxSync(c)}
    if(c.combat&&c.combat.map)cbMapFalls(c);if(c.combat&&!c.combat.prompt)cbRun(c)};
})();
function f11UdApply(c,p,yes){const f=cbFoe(c,p.foe),atk=MON[f.key].atk.find(a=>a.n===p.atk)||MON[f.key].atk[0];p.roll.udDone=true;
  if(yes){f2UseReact(c,p.hero);F11.ud={by:p.hero};f2Ev(c,'Uncanny Dodge against '+f.name)}
  try{return cbFoeResolve(c,f,atk,p.roll,p.hit,p.plan,p.pre,p.note)}finally{F11.ud=null}}

/* ---------- 3rd-level slots on the Spells tab ---------- */
(function(){
  const bsp=visSpellsBody;visSpellsBody=function(c){let h=bsp.apply(this,arguments);const st=c.state;if(!st.slots3)return h;const left=st.slots3.max-st.slots3.used;
    return h+'<h4>3rd-level slots</h4><div class="orbrow" role="img" aria-label="'+left+' of '+st.slots3.max+' 3rd-level spell slots left"><span class="orbs">'+Array.from({length:st.slots3.max},(x,i)=>'<i class="orb'+(i<left?' on':'')+'"></i>').join('')+'</span><b>'+left+'/'+st.slots3.max+'</b></div><p class="small muted">3rd-level spells come in a later round. In a fight you can already use these slots to cast a 1st- or 2nd-level spell at 3rd level.</p>'};
})();

/* ---------- help and the Dungeon Master ---------- */
HELP.pbauto.h+='<p><b>Levels 4 and 5 (Auto with rules and Auto with AI)</b>: Extra Attack: after the first attack of the Attack action, an Auto hero makes its second attack with the usual attack rules (the weakest enemy in reach, moving if needed). A level 5 monk readies Stunning Strike for an enemy with 15 HP or more that is not stunned yet, while it has 2 ki points or more. A level 5 rogue always uses Uncanny Dodge on the first hit each round. Eldritch Blast at level 5 fires both beams at the chosen target.</p>';
(function(){
  const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);const cb=c.combat;if(!cb)return t;const L=cb.foes.filter(f=>cbActive(f)&&f.fx.stun11).map(f=>f.name+' is stunned by Stunning Strike (it cannot act)');return L.length?(t||'')+'\nMARTIAL EFFECTS (tracked by the app): '+L.join('; '):t};
})();

/* teammates' 3rd-level slots in the party block for the Dungeon Master */
(function(){const bn=pyNowText;pyNowText=function(c){let t=bn.apply(this,arguments);try{pyMembers(c).filter(m=>!m.cap).forEach(m=>{const st=m.state||{},x=[];if(st.slots3)x.push('3rd-level slots '+(st.slots3.max-st.slots3.used)+'/'+st.slots3.max);if(st.slots&&st.slots.pact&&(st.slots.lvl||1)>=2)x.push('pact slots are '+(['','1st','2nd','3rd'][st.slots.lvl]||'')+' level');
  if(!x.length)return;const nm=m.character.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');t=t.replace(new RegExp('('+nm+' HP \\d+/\\d+ \\([^)]*)\\)'),'$1; '+x.join(', ')+')')})}catch(e){}return t}})();
