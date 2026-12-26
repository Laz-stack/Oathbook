/* ===== STATUS EFFECTS (step 2E): one shared system for the player and every enemy. SRD 5.1.
   The rules code keeps its own switches (state.cond, combat.fx, foe.fx, pc.dodge ...). This layer:
   - knows every effect (name, kind, icon, summary, what it changes, duration, what ends it early),
   - keeps one record per active effect with its source and remaining time (saved with the campaign),
   - counts time down at the right moments and ends effects by the rules,
   - writes a short line when an effect starts or ends,
   - adds the few Rage and effect rules that were missing.
   The AI never creates effects: it can only ask for conditions with add_condition / remove_condition, which the app checks. */

const FX_SPELL={bless:'Bless',shieldOfFaith:'Shield of Faith',heroism:'Heroism',protEvil:'Protection from Evil and Good',expRetreat:'Expeditious Retreat',sanctuary:'Sanctuary',shillelagh:'Shillelagh',mageArmor:'Mage Armor',shield:'Shield',
  bane:'Bane',faerie:'Faerie Fire',hexed:'Hex',entangled:'Entangle',laugh:"Tasha's Hideous Laughter",trueStrike:'True Strike',guided:'Guiding Bolt',mocked:'Vicious Mockery',commanded:'Command',charmed:'Charm Person',asleep:'Sleep'};
/* concentration spells and how long they last, in rounds (1 minute = 10 rounds) */
const FX_CONC_R={'Bless':10,'Shield of Faith':100,'Heroism':10,'Protection from Evil and Good':100,'Expeditious Retreat':100,'Bane':10,'Faerie Fire':10,'Hex':600,'Entangle':10,"Tasha's Hideous Laughter":10,'True Strike':1};
const FX_CONC_KEY={'Bless':'bless','Shield of Faith':'shieldOfFaith','Heroism':'heroism','Protection from Evil and Good':'protEvil','Expeditious Retreat':'expRetreat','Bane':'bane','Faerie Fire':'faerie','Hex':'hexed','Entangle':'entangled',"Tasha's Hideous Laughter":'laugh','True Strike':'trueStrike'};
/* buffs on the player that can outlast a fight (they keep counting down in minutes) */
const FX_CARRY=['bless','shieldOfFaith','heroism','protEvil','expRetreat','sanctuary','shillelagh'];
const FX_PC_FX=['rage','bless','shieldOfFaith','sanctuary','heroism','protEvil','expRetreat','shillelagh','shield'];
const FX_FOE_FX=['mocked','bane','charmed','commanded','entangled','faerie','laugh','guided','hexed','trueStrike','asleep'];

/* ---------- the effect book ----------
   k: help | harm | cond.  d: default duration {t:type, n:amount}. Types:
   rounds, minutes, conc (while concentrating), startNext (until the start of your next turn), turnEnd (until the end of this turn),
   endNext (until the end of your next turn), itsTurnEnd (until the end of its next turn), itsTurnStart (until the start of its next turn), rest (until a rest), removed (until removed) */
const EFX={
 rage:{n:'Rage',k:'help',ico:'fire',sum:'A battle fury: you hit harder and shrug off weapon blows.',
   chg:c=>['+'+cbRageDmg(c)+' damage on melee weapon attacks that use Strength','Resistance to bludgeoning, piercing and slashing damage (you take half)','Advantage on Strength checks and Strength saving throws','You cannot cast spells or concentrate on them'],
   d:{t:'rounds',n:10},end:'You fall unconscious, your turn ends and you have not attacked an enemy or taken damage since your last turn, you end it yourself (bonus action), or the fight ends.',
   rule:'Barbarian, level 1 (SRD 5.1): on your turn you can enter a rage as a bonus action, if you are not wearing heavy armor. It lasts 1 minute. You have advantage on Strength checks and saves, add +2 to melee weapon damage that uses Strength (+3 at level 9, +4 at level 16) and resist bludgeoning, piercing and slashing damage. You cannot cast or concentrate on spells. It ends early if you are knocked unconscious, if your turn ends and you have not attacked a hostile creature or taken damage since your last turn, or when you end it as a bonus action. 2 rages per long rest at level 1.'},
 dodge:{n:'Dodge',k:'help',ico:'rs_dash',sum:'You focus entirely on avoiding attacks.',chg:()=>['Attacks against you have disadvantage','Advantage on Dexterity saving throws'],
   d:{t:'startNext'},end:'You are incapacitated or your speed drops to 0.',rule:'The Dodge action (SRD 5.1): until the start of your next turn, attack rolls against you have disadvantage if you can see the attacker, and you make Dexterity saving throws with advantage.'},
 disengage:{n:'Disengage',k:'help',ico:'rs_away',sum:'You move carefully away from danger.',chg:()=>['Your movement does not provoke opportunity attacks'],d:{t:'turnEnd'},end:'—',rule:'The Disengage action (SRD 5.1): your movement does not provoke opportunity attacks for the rest of the turn.'},
 shield:{n:'Shield',k:'help',ico:'shield',sum:'An invisible barrier of force protects you.',chg:()=>['+5 AC, including against the attack that triggered it'],d:{t:'startNext'},end:'—',rule:'Shield, 1st level (SRD 5.1): a reaction when you are hit by an attack. Until the start of your next turn you have +5 AC.'},
 bless:{n:'Bless',k:'help',ico:'fx_sun',sum:'A blessing steadies your aim and your will.',chg:()=>['+1d4 to attack rolls and saving throws (rolled by the app)'],d:{t:'conc'},end:'Your concentration breaks, or 1 minute passes.',rule:'Bless, 1st level, concentration, up to 1 minute (SRD 5.1): whenever a blessed creature makes an attack roll or a saving throw, it adds a d4.'},
 shieldOfFaith:{n:'Shield of Faith',k:'help',ico:'fx_shieldp',sum:'A shimmering field protects you.',chg:()=>['+2 AC'],d:{t:'conc'},end:'Your concentration breaks, or 10 minutes pass.',rule:'Shield of Faith, 1st level, bonus action, concentration, up to 10 minutes (SRD 5.1): +2 AC.'},
 sanctuary:{n:'Sanctuary',k:'help',ico:'fx_dome',sum:'A divine ward makes enemies hesitate to strike you.',chg:()=>['An enemy that targets you with an attack must pass a Wisdom save, or it cannot attack you'],d:{t:'rounds',n:10},end:'You attack or cast a spell at an enemy, or 1 minute passes.',rule:'Sanctuary, 1st level, bonus action, 1 minute (SRD 5.1): any creature that targets the warded creature with an attack or harmful spell must first make a Wisdom save; on a failure it must choose a new target. The spell ends if the warded creature attacks or casts a spell that affects an enemy.'},
 heroism:{n:'Heroism',k:'help',ico:'star',sum:'You are filled with bravery.',chg:c=>['At the start of each of your turns you gain '+(c.combat&&typeof c.combat.fx.heroism==='number'?c.combat.fx.heroism:c.character.spellcasting?cbSpellStats(c,{}).mod:0)+' temporary HP','You cannot be frightened'],d:{t:'conc'},end:'Your concentration breaks, or 1 minute passes. When it ends you lose the temporary HP it gave.',rule:'Heroism, 1st level, concentration, up to 1 minute (SRD 5.1): the creature is immune to being frightened and gains temporary hit points equal to your spellcasting ability modifier at the start of each of its turns. When the spell ends, it loses any remaining temporary hit points from this spell.'},
 protEvil:{n:'Protection from Evil and Good',k:'help',ico:'fx_ward',sum:'A ward against unnatural creatures.',chg:()=>['Undead attack you with disadvantage'],d:{t:'conc'},end:'Your concentration breaks, or 10 minutes pass.',rule:'Protection from Evil and Good, 1st level, concentration, up to 10 minutes (SRD 5.1): aberrations, celestials, elementals, fey, fiends and undead have disadvantage on attack rolls against the target, and it cannot be charmed, frightened or possessed by them. In this game the only such creatures are undead.'},
 expRetreat:{n:'Expeditious Retreat',k:'help',ico:'fx_wing',sum:'You move with unnatural speed.',chg:()=>['You can take the Dash action as a bonus action on each of your turns'],d:{t:'conc'},end:'Your concentration breaks, or 10 minutes pass.',rule:'Expeditious Retreat, 1st level, bonus action, concentration, up to 10 minutes (SRD 5.1): when you cast it, and as a bonus action on each of your turns until it ends, you can take the Dash action.'},
 shillelagh:{n:'Shillelagh',k:'help',ico:'fx_club',sum:'Your club or staff is filled with nature’s power.',chg:()=>['Your club or quarterstaff uses your spellcasting ability for attack and damage rolls','Its damage die becomes a d8'],d:{t:'rounds',n:10},end:'You cast it again, let go of the weapon, or 1 minute passes.',rule:'Shillelagh, cantrip, bonus action, 1 minute (SRD 5.1).'},
 mageArmor:{n:'Mage Armor',k:'help',ico:'fx_rune',sum:'A protective magical force surrounds you.',chg:c=>['Your AC is 13 + your Dexterity modifier ('+(13+cbMod(c,'dex'))+') while you wear no armor'],d:{t:'minutes',n:480},end:'You put on armor, or 8 hours pass (a long rest).',rule:'Mage Armor, 1st level, 8 hours (SRD 5.1): the target’s base AC becomes 13 + its Dexterity modifier if it is not wearing armor.'},
 conc:{n:'Concentration',k:'help',ico:'fx_conc',sum:'You are holding a spell in place with your focus.',chg:()=>['When you take damage, the app rolls a Constitution save: DC 10 or half the damage, whichever is higher. On a failure the spell ends','You can concentrate on only one spell at a time'],d:{t:'conc'},end:'A failed Constitution save, casting another concentration spell, raging, falling unconscious, or the spell’s time running out.',rule:'Concentration (SRD 5.1): some spells last only while you concentrate. Taking damage forces a Constitution saving throw (DC 10 or half the damage taken, whichever is higher); on a failure you lose concentration. Being incapacitated or killed also ends it.'},
 exhaustion:{n:'Exhaustion',k:'harm',ico:'fx_tired',sum:'Deep weariness that builds up in levels.',chg:c=>VIS_EXH.slice(0,Math.min(6,c.state.exh||0)).map((x,i)=>'Level '+(i+1)+': '+x),d:{t:'rest'},end:'A long rest (with food and drink) removes one level.',rule:'Exhaustion (SRD 5.1) has six levels; effects add up. 1: disadvantage on ability checks. 2: speed halved. 3: disadvantage on attack rolls and saving throws. 4: hit point maximum halved. 5: speed 0. 6: death. Finishing a long rest reduces it by one level.'},
 dying:{n:'Dying',k:'cond',ico:'skull',sum:'You are at 0 HP and unconscious.',chg:c=>['Death saves: '+c.state.death.s+' successes, '+c.state.death.f+' failures','Attacks against you have advantage, and hits from within 5 ft are critical hits'],d:{t:'removed'},end:'Any healing, three successful death saves (stable), or three failures (death).',rule:'Dropping to 0 hit points (SRD 5.1): you fall unconscious. At the start of each of your turns you make a death saving throw: 10 or higher is a success. Three successes: stable. Three failures: you die. A natural 20 brings you back with 1 HP; a natural 1 counts as two failures. Damage while at 0 HP is a failure (two on a critical hit).'},
 stable:{n:'Stable',k:'cond',ico:'check',sum:'You are unconscious at 0 HP, but no longer dying.',chg:()=>['You no longer make death saves'],d:{t:'removed'},end:'Healing, or waking up after 1d4 hours with 1 HP.',rule:'Stabilizing (SRD 5.1): a stable creature does not make death saving throws, even though it has 0 hit points, but it remains unconscious. It regains 1 hit point after 1d4 hours.'},
 /* enemy effects */
 mocked:{n:'Vicious Mockery',k:'harm',ico:'talk',sum:'Stung by an insult, it falters.',chg:()=>['Disadvantage on its next attack roll'],d:{t:'itsTurnEnd'},end:'It makes an attack, or its next turn ends.',rule:'Vicious Mockery, cantrip (SRD 5.1): on a failed Wisdom save the target takes 1d4 psychic damage and has disadvantage on the next attack roll it makes before the end of its next turn.'},
 bane:{n:'Bane',k:'harm',ico:'down',sum:'A curse weakens its attacks and resolve.',chg:()=>['−1d4 to its attack rolls and saving throws (rolled by the app)'],d:{t:'conc'},end:'Your concentration breaks, or 1 minute passes.',rule:'Bane, 1st level, concentration, up to 1 minute (SRD 5.1): up to three creatures that fail a Charisma save subtract a d4 from attack rolls and saving throws.'},
 charmed:{n:'Charmed',k:'cond',ico:'heart',sum:'It sees you as a friend.',chg:()=>['It will not attack you'],d:{t:'minutes',n:60},end:'You or your allies harm it, or the spell’s time runs out.',rule:'Charmed (SRD 5.1): a charmed creature cannot attack the charmer or target it with harmful abilities or magic, and the charmer has advantage on social checks with it. Charm Person lasts 1 hour, Animal Friendship 24 hours; both end if you harm the target.'},
 commanded:{n:'Command (grovel)',k:'harm',ico:'fx_bang',sum:'It obeys your one-word command.',chg:()=>['It falls prone and loses its next turn'],d:{t:'itsTurnEnd'},end:'—',rule:'Command, 1st level (SRD 5.1): on a failed Wisdom save the target follows a one-word command on its next turn. Grovel: it falls prone and then ends its turn.'},
 entangled:{n:'Entangle',k:'harm',ico:'fx_vine',sum:'Grasping weeds and vines hold it fast.',chg:()=>['Restrained: speed 0, its attacks have disadvantage, attacks against it have advantage, disadvantage on Dexterity saves','It can use its action to make a Strength check to break free'],d:{t:'conc'},end:'It breaks free, your concentration breaks, or 1 minute passes.',rule:'Entangle, 1st level, concentration, up to 1 minute (SRD 5.1): a creature that fails a Strength save is restrained. It can use its action to make a Strength check against your spell save DC to free itself.'},
 faerie:{n:'Faerie Fire',k:'harm',ico:'fx_spark',sum:'Outlined in glowing light, it cannot hide.',chg:()=>['Attacks against it have advantage','It cannot benefit from being invisible'],d:{t:'conc'},end:'Your concentration breaks, or 1 minute passes.',rule:'Faerie Fire, 1st level, concentration, up to 1 minute (SRD 5.1): creatures that fail a Dexterity save shed light, and attack rolls against them have advantage if the attacker can see them.'},
 laugh:{n:"Tasha's Hideous Laughter",k:'harm',ico:'smile',sum:'It collapses, helpless with laughter.',chg:()=>['Prone and incapacitated: it cannot act','It makes a Wisdom save at the end of each of its turns, and with advantage each time it takes damage; a success ends it'],d:{t:'conc'},end:'It succeeds on a save, your concentration breaks, or 1 minute passes.',rule:"Tasha's Hideous Laughter, 1st level, concentration, up to 1 minute (SRD 5.1): a creature that fails a Wisdom save falls prone, becomes incapacitated and cannot stand. At the end of each of its turns, and each time it takes damage (with advantage), it makes another save; success ends the spell. Creatures with Intelligence 4 or lower are not affected."},
 guided:{n:'Guiding Bolt',k:'harm',ico:'rs_target',sum:'It glimmers with mystical light.',chg:()=>['The next attack against it has advantage'],d:{t:'endNext'},end:'Someone attacks it, or your next turn ends.',rule:'Guiding Bolt, 1st level (SRD 5.1): on a hit, the next attack roll made against the target before the end of your next turn has advantage.'},
 hexed:{n:'Hex',k:'harm',ico:'fx_curse',sum:'Cursed by your patron.',chg:()=>['Your attacks that hit it deal an extra 1d6 necrotic damage'],d:{t:'conc'},end:'Your concentration breaks, or 1 hour passes.',rule:'Hex, 1st level, bonus action, concentration, up to 1 hour (SRD 5.1): you deal an extra 1d6 necrotic damage to the target whenever you hit it with an attack. (Hex also gives disadvantage on checks with one ability; the app does not track that part.)'},
 trueStrike:{n:'True Strike',k:'harm',ico:'eye',sum:'You have seen through its defenses.',chg:()=>['Your first attack against it on your next turn has advantage'],d:{t:'endNext'},end:'You attack it, or your next turn ends.',rule:'True Strike, cantrip, concentration, up to 1 round (SRD 5.1): on your next turn you gain advantage on your first attack roll against the target, if the spell has not ended.'},
 asleep:{n:'Sleep',k:'harm',ico:'fx_zzz',sum:'It has fallen into a magical sleep.',chg:()=>['Unconscious: it cannot act, attacks against it have advantage, hits from within 5 ft are critical hits'],d:{t:'rounds',n:10},end:'It takes damage, someone shakes it awake, or 1 minute passes.',rule:'Sleep, 1st level, 1 minute (SRD 5.1): creatures fall unconscious until the spell ends, they take damage, or someone uses an action to shake or slap them awake. Undead are not affected.'},
 fdodge:{n:'Dodge',k:'help',ico:'rs_dash',sum:'It is focused on avoiding attacks.',chg:()=>['Attacks against it have disadvantage'],d:{t:'itsTurnStart'},end:'—',rule:'The Dodge action (SRD 5.1): until the start of its next turn, attack rolls against it have disadvantage.'}
};
/* the 14 SRD conditions */
const FX_COND={
 blinded:{ico:'fx_blind',sum:'Cannot see.',chg:['Its attack rolls have disadvantage','Attack rolls against it have advantage'],also:'It automatically fails ability checks that need sight.'},
 charmed:{ico:'heart',sum:'Sees the charmer as a friend.',chg:['Cannot attack the charmer'],also:'The charmer has advantage on social checks with it.'},
 deafened:{ico:'fx_deaf',sum:'Cannot hear.',chg:[],also:'It automatically fails ability checks that need hearing (the Dungeon Master handles this).'},
 frightened:{ico:'fx_fear',sum:'Gripped by fear.',chg:['Disadvantage on attack rolls and ability checks'],also:'It cannot willingly move closer to the source of its fear (the Dungeon Master handles this).'},
 grappled:{ico:'rs_hand',sum:'Held in place.',chg:['Speed 0'],also:'Ends if the grappler is incapacitated or the grappled creature is moved out of reach.'},
 incapacitated:{ico:'close',sum:'Cannot act.',chg:['No actions or reactions'],also:''},
 invisible:{ico:'fx_ghost',sum:'Cannot be seen without special senses.',chg:['Its attack rolls have advantage','Attack rolls against it have disadvantage'],also:''},
 paralyzed:{ico:'lock',sum:'Frozen in place.',chg:['Incapacitated: no actions or reactions, cannot move','Automatically fails Strength and Dexterity saves','Attacks against it have advantage; hits from within 5 ft are critical hits'],also:''},
 petrified:{ico:'fx_stone',sum:'Turned to stone.',chg:['Incapacitated: no actions or reactions, cannot move','Automatically fails Strength and Dexterity saves','Attacks against it have advantage'],also:'It also resists all damage and is immune to poison and disease (the Dungeon Master handles this).'},
 poisoned:{ico:'fx_drop',sum:'Sick from poison.',chg:['Disadvantage on attack rolls and ability checks'],also:''},
 prone:{ico:'fx_prone',sum:'Lying on the ground.',chg:['Its attack rolls have disadvantage','Melee attacks against it from within 5 ft have advantage; other attacks against it have disadvantage','Standing up costs half its movement'],also:''},
 restrained:{ico:'fx_chain',sum:'Held fast.',chg:['Speed 0','Its attack rolls have disadvantage','Attack rolls against it have advantage','Disadvantage on Dexterity saves'],also:''},
 stunned:{ico:'fx_stars',sum:'Dazed and reeling.',chg:['Incapacitated: no actions or reactions, cannot move','Automatically fails Strength and Dexterity saves','Attack rolls against it have advantage'],also:''},
 unconscious:{ico:'fx_zzz',sum:'Knocked out.',chg:['Incapacitated, cannot move or speak, drops what it holds and falls prone','Automatically fails Strength and Dexterity saves','Attacks against it have advantage; hits from within 5 ft are critical hits'],also:''}
};
Object.keys(FX_COND).forEach(k=>{const x=FX_COND[k];EFX['c_'+k]={n:cap(k),k:'cond',ico:x.ico,sum:x.sum,chg:()=>x.chg,also:x.also,d:{t:'removed'},
  end:k==='prone'?'It stands up (half its movement).':k==='unconscious'?'It regains hit points.':'The cause ends, or it is removed.',rule:cap(k)+' (SRD 5.1 condition). '+x.sum+' '+x.chg.join('. ')+(x.chg.length?'. ':'')+(x.also||'')}});

/* ---------- which effects are active right now (read from the rules switches) ---------- */
function fxRecs(o){if(!o.efx||typeof o.efx!=='object'||Array.isArray(o.efx))o.efx={};return o.efx}
function fxPcKeys(c){
  const st=c.state,cb=c.combat,R=fxRecs(st),out=[];
  if(st.hp===0&&!st.death.dead)out.push(st.death.stable?'stable':'dying');
  st.cond.forEach(x=>{if(x==='unconscious'&&st.hp===0)return;if(FX_COND[x])out.push('c_'+x)});
  if(st.exh)out.push('exhaustion');
  if(st.mageArmor)out.push('mageArmor');
  if(cb){FX_PC_FX.forEach(k=>{if(cb.fx[k])out.push(k)});if(cb.pc.dodge)out.push('dodge');if(cb.pc.disengage)out.push('disengage');if(cb.conc)out.push('conc')}
  else{FX_CARRY.forEach(k=>{if(R[k])out.push(k)});if(R.conc)out.push('conc')}
  return out;
}
function fxFoeKeys(f){
  if(f.status!=='active')return [];
  const out=[],hide={};
  if(f.fx.charmed)hide.charmed=1;if(f.fx.asleep)hide.unconscious=1;if(f.fx.entangled)hide.restrained=1;if(f.fx.laugh)hide.incapacitated=1;
  FX_FOE_FX.forEach(k=>{if(f.fx[k])out.push(k)});
  f.cond.forEach(x=>{if(FX_COND[x]&&!hide[x])out.push('c_'+x)});
  if(f.dodge)out.push('fdodge');
  return out;
}
/* ---------- records, sources and durations ---------- */
const FX={src:'',spell:'',collect:null,quiet:false};
function fxConcLeft(c){const cb=c.combat,R=fxRecs(c.state);return R.conc?R.conc:null}
function fxNewRec(c,who,k){
  const D=(EFX[k]||{}).d||{t:'removed'},rec={t:D.t,src:FX.src||(who==='pc'?'':'You')};
  if(D.t==='rounds'){rec.left=D.n;rec.max=D.n}
  if(D.t==='minutes'){rec.left=D.n;rec.max=D.n}
  if(D.t==='endNext')rec.ends=2;
  if(k==='rage'){rec.src='You';rec.left=c.combat?c.combat.fx.rage:10;rec.max=10}
  if(k==='conc'){const sp=(c.combat&&c.combat.conc&&c.combat.conc.spell)||'';rec.spell=sp;rec.src='You';rec.unit='rounds';rec.left=FX_CONC_R[sp]||10;rec.max=rec.left;if(sp==='True Strike'){rec.t='endNext';rec.ends=2}}
  if(k==='charmed'&&FX.spell==='Animal Friendship'){rec.left=rec.max=1440}
  if(['bless','shieldOfFaith','heroism','protEvil','expRetreat','bane','faerie','hexed','entangled','laugh','trueStrike','sanctuary','shillelagh','mageArmor','guided','mocked','commanded','charmed','asleep','shield'].includes(k))rec.src='You'+(FX_SPELL[k]?' ('+(k==='charmed'&&FX.spell?FX.spell:FX_SPELL[k])+')':'');
  if(k==='dodge'||k==='disengage')rec.src='You';
  if(who==='pc'&&k.indexOf('c_')===0&&!rec.src)rec.src='';
  return rec;
}
function fxDurText(c,who,k,rec,short){
  if(!rec)return '';
  const conc=fxConcLeft(c);
  const r=(n,m)=>{if((m||n)>=20){const mn=Math.ceil(n/10);return short?mn+' min':mn+' minute'+(mn===1?'':'s')+(m&&m!==n?' left':'')+' ('+n+' rounds)'}return short?(m&&m!==n?n+'/'+m:n+'')+' rd':(m&&m!==n?n+' of '+m+' rounds left':n+' round'+(n===1?'':'s'))};
  const mins=n=>n>=120?Math.round(n/60)+(short?' h':' hours'):n+(short?' min':' minute'+(n===1?'':'s'));
  switch(rec.t){
    case 'rounds':return rec.unit==='minutes'?mins(rec.left):r(rec.left,rec.max);
    case 'minutes':return mins(rec.left);
    case 'conc':{if(!conc)return short?'':'while you concentrate';const left=conc.unit==='minutes'?mins(conc.left):conc.t==='endNext'?(short?'':'until the end of your next turn'):r(conc.left,conc.max);return short?left:'concentration, '+left}
    case 'startNext':return short?'':'until the start of your next turn';
    case 'turnEnd':return short?'':'until the end of this turn';
    case 'endNext':return short?'':'until the end of your next turn';
    case 'itsTurnEnd':return short?'':'until the end of its next turn';
    case 'itsTurnStart':return short?'':'until the start of its next turn';
    case 'rest':return short?'':'until a long rest';
    default:return short?'':(k==='c_prone'?(who==='pc'?'until you stand up':'until it stands up'):k==='c_unconscious'?'until healed':k==='dying'?'until healed or stable':'until removed');
  }
}
function fxName(k,c){if(k==='conc'){const R=fxRecs(c.state);const sp=(c.combat&&c.combat.conc&&c.combat.conc.spell)||(R.conc&&R.conc.spell)||'';return 'Concentration'+(sp?': '+sp:'')}if(k==='exhaustion')return 'Exhaustion '+(c.state.exh||'');return (EFX[k]||{n:k}).n}

/* ---------- log lines ---------- */
function fxLog(c,t){
  if(FX.quiet)return;
  if(FX.collect){FX.collect.push(t);return}
  if(DM.cur===c)dmLog('sys',t,{fx:true});
}
function fxPulse(id,k){try{VIS.fxPulse=VIS.fxPulse||{};VIS.fxPulse[id+':'+k]=Date.now()}catch(e){}}

/* ---------- keep the records in step with the rules switches ---------- */
function fxSync(c){
  if(!c||!c.state)return;
  const st=c.state,cb=c.combat,R=fxRecs(st);
  /* Heroism: you cannot be frightened */
  if(((cb&&cb.fx.heroism)||(!cb&&R.heroism))&&st.cond.includes('frightened')){st.cond=st.cond.filter(x=>x!=='frightened');fxLog(c,'Heroism: you cannot be frightened, so Frightened ends.')}
  const keys=fxPcKeys(c).sort((a,b)=>(b==='conc')-(a==='conc'));
  keys.forEach(k=>{if(!R[k]){R[k]=fxNewRec(c,'pc',k);if(k!=='stable'&&k!=='dying'&&k!=='conc'&&!(FX.dmOps&&k.indexOf('c_')===0)){const d=fxDurText(c,'pc',k,R[k],false);fxLog(c,fxName(k,c)+' begins'+(R[k].src&&R[k].src!=='You'&&k.indexOf('c_')===0?' ('+R[k].src+')':'')+(d&&k!=='disengage'?' · '+d:'')+'.')}fxPulse('pc',k)}});
  Object.keys(R).forEach(k=>{if(!keys.includes(k)){const rec=R[k];delete R[k];if(k!=='stable'&&k!=='dying'&&k!=='conc'&&!(FX.dmOps&&k.indexOf('c_')===0)&&!(rec&&rec.silent))fxLog(c,fxName(k,c)+' ends'+(rec&&rec.why?' ('+rec.why+')':'')+'.');fxPulse('pc','-')}});
  if(R.rage&&cb)R.rage.left=cb.fx.rage;
  if(R.exhaustion){if(R.exhaustion.lvl!=null&&R.exhaustion.lvl!==st.exh&&!FX.dmOps)fxLog(c,'Exhaustion is now level '+st.exh+'.');R.exhaustion.lvl=st.exh}
  if(R.conc&&cb&&cb.conc&&R.conc.spell!==cb.conc.spell){R.conc=fxNewRec(c,'pc','conc')}
  if(!cb)return;
  cb.foes.forEach(f=>{
    const FR=fxRecs(f),ks=fxFoeKeys(f);
    if(f.status!=='active'){if(Object.keys(FR).length)f.efx={};return}
    ks.forEach(k=>{if(!FR[k]){FR[k]=fxNewRec(c,f.id,k);if(k!=='fdodge'){const d=fxDurText(c,f.id,k,FR[k],false);fxLog(c,f.name+': '+fxName(k,c)+' begins'+(d?' · '+d:'')+'.')}fxPulse(f.id,k)}});
    Object.keys(FR).forEach(k=>{if(!ks.includes(k)){const rec=FR[k];delete FR[k];if(k!=='fdodge'&&!(rec&&rec.silent))fxLog(c,f.name+': '+fxName(k,c)+' ends'+(rec&&rec.why?' ('+rec.why+')':'')+'.');fxPulse(f.id,'-')}});
  });
}
/* end one effect by switching off its rule (records follow in fxSync) */
function fxEndPc(c,k,why){
  const st=c.state,cb=c.combat,R=fxRecs(st);if(R[k])R[k].why=why;
  if(k==='rage'&&cb){cb.fx.rage=0;return}
  if(k==='conc'||(FX_CONC_KEY[FX_SPELL[k]]&&k!=='sanctuary'&&k!=='shillelagh')){
    if(cb&&cb.conc){const sp=cb.conc.spell;FX.quiet=true;cbEndConc(c,why);FX.quiet=false;fxMarkConcEnd(c,sp,why);return}
    if(!cb&&R.conc){const sp=R.conc.spell,kk=FX_CONC_KEY[sp];fxMarkConcEnd(c,sp,why);delete R.conc;if(kk&&R[kk]){R[kk].why=why;fxHeroEnd(c,kk);delete R[kk];fxLog(c,FX_SPELL[kk]+' ends ('+why+').')}fxLog(c,'Concentration ends ('+why+').');return}
  }
  if(k==='mageArmor'){st.mageArmor=false;return}
  if(cb&&cb.fx[k]){delete cb.fx[k];return}
  if(!cb&&R[k]){fxHeroEnd(c,k);fxLog(c,fxName(k,c)+' ends ('+why+').');delete R[k]}
}
function fxMarkConcEnd(c,sp,why){
  const R=fxRecs(c.state),kk=FX_CONC_KEY[sp];if(R.conc)R.conc.why=why;if(kk&&R[kk]){R[kk].why=why;fxHeroEnd(c,kk)}
  if(c.combat)c.combat.foes.forEach(f=>{const FR=fxRecs(f);if(kk&&FR[kk])FR[kk].why=why});
}
function fxHeroEnd(c,k){ /* Heroism: its temporary hit points go away when it ends */
  if(k!=='heroism')return;const st=c.state,m=c.combat&&typeof c.combat.fx.heroism==='number'?c.combat.fx.heroism:c.character.spellcasting?cbSpellStats(c,{}).mod:0;
  if(st.temp>0&&st.temp<=m){st.temp=0;fxLog(c,'Heroism ends: its temporary HP are gone.')}
}
function fxEndFoe(c,f,k,why){
  const FR=fxRecs(f);if(FR[k])FR[k].why=why;
  if(k==='asleep'){delete f.fx.asleep;cbDelCond(f,'unconscious');return}
  if(k==='charmed'){delete f.fx.charmed;cbDelCond(f,'charmed');return}
  delete f.fx[k];
}

/* ---------- time: rounds in a fight, minutes outside ---------- */
function fxPcTurnStart(c){
  const cb=c.combat;if(!cb)return;const R=fxRecs(c.state);
  Object.keys(R).forEach(k=>{const r=R[k];if(r.t==='rounds'&&k!=='rage'&&k!=='conc'&&r.left!=null){r.left--;if(r.left<=0)fxEndPc(c,k,'1 minute has passed')}});
  if(R.conc&&cb.conc&&R.conc.t!=='endNext'){R.conc.left--;if(R.conc.left<=0)fxEndPc(c,'conc','its time ran out')}
  cb.foes.forEach(f=>{const FR=fxRecs(f);Object.keys(FR).forEach(k=>{const r=FR[k];if(r.t==='rounds'&&r.left!=null){r.left--;if(r.left<=0)fxEndFoe(c,f,k,'1 minute has passed')}})});
}
function fxPcTurnEnd(c){
  const cb=c.combat;if(!cb)return;const R=fxRecs(c.state);
  cb.foes.forEach(f=>{const FR=fxRecs(f);Object.keys(FR).forEach(k=>{const r=FR[k];if(r.t==='endNext'){r.ends=(r.ends||2)-1;if(r.ends<=0)fxEndFoe(c,f,k,'your next turn ended')}})});
  if(R.conc&&R.conc.t==='endNext'&&cb.conc){R.conc.ends=(R.conc.ends||2)-1;if(R.conc.ends<=0)fxEndPc(c,'conc','its time ran out')}
  /* Rage ends if you have not attacked a hostile creature or taken damage since your last turn */
  if(cb.fx.rage&&!cb.rageHit){if(R.rage)R.rage.why='you did not attack or take damage since your last turn';cb.fx.rage=0}
  cb.rageHit=false;
  if(cb.pc.disengage)cb.pc.disengage=false;
}
/* minutes pass outside a fight (time of day, rests) */
function fxPass(c,mins,why){
  if(!c||c.combat||!(mins>0))return;const R=fxRecs(c.state);
  Object.keys(R).forEach(k=>{const r=R[k];if(r&&(r.t==='minutes'||r.unit==='minutes')&&r.left!=null){r.left-=mins;if(r.left<=0){if(k==='mageArmor'){r.why=why;c.state.mageArmor=false}else fxEndPc(c,k,why)}}});
  fxSync(c);
}

/* ---------- hooks into the rules (wrappers: the original code still runs as before) ---------- */
(function(){
  /* player's turn starts / ends */
  const pts=cbPcTurnStart;cbPcTurnStart=function(c){fxPcTurnStart(c);FX.src='';const r=pts.apply(this,arguments);fxSync(c);return r};
  const pte=cbEndTurn;cbEndTurn=function(c){if(c&&c.combat){fxPcTurnEnd(c);fxSync(c)}return pte.apply(this,arguments)};
  /* each enemy turn: effects it causes are credited to it */
  const ft=cbFoeTurn;cbFoeTurn=function(c,f){const was=FX.src;FX.src=f.name;try{return ft.apply(this,arguments)}finally{fxSync(c);FX.src=was}};
  const foa=cbMapFoeOA;cbMapFoeOA=function(c,f){const was=FX.src;FX.src=f.name;try{return foa.apply(this,arguments)}finally{FX.src=was}};
  /* the player's actions */
  const ui=cbUi;cbUi=function(a,ds){const c=DM.cur;FX.src='You';try{return ui.apply(this,arguments)}finally{FX.src='';if(c)fxSync(c)}};
  const cast=cbCast;cbCast=function(c,raw){FX.spell=dmSpellInfo(raw).name;try{return cast.apply(this,arguments)}finally{fxSync(c);FX.spell=''}};
  const ans=cbAnswer;cbAnswer=function(c){FX.src='You';try{return ans.apply(this,arguments)}finally{FX.src='';fxSync(c)}};
  const mt=visMapTap;visMapTap=function(c){FX.src='You';try{return mt.apply(this,arguments)}finally{FX.src='';if(DM.cur)fxSync(DM.cur)}};
  /* Rage: attacking a hostile creature or taking damage keeps it going */
  const at=cbAttack;cbAttack=function(c){const r=at.apply(this,arguments);if(!r&&c.combat)c.combat.rageHit=true;return r};
  const ps=cbMapPcStrike;cbMapPcStrike=function(c){if(c.combat)c.combat.rageHit=true;return ps.apply(this,arguments)};
  const pd=cbPcDamage;cbPcDamage=function(c,n){const st=c.state,cb=c.combat,hp=st.hp,tmp=st.temp,raging=!!(cb&&cb.fx.rage),conc=cb&&cb.conc&&cb.conc.spell;
    const r=pd.apply(this,arguments);
    if(cb&&(st.hp<hp||st.temp<tmp||n>0))cb.rageHit=true;
    const R=fxRecs(st);
    if(raging&&cb&&!cb.fx.rage&&R.rage)R.rage.why='you fell unconscious';
    if(conc&&cb&&!cb.conc&&R.conc){R.conc.why=/unconscious/.test(r)?'you fell unconscious':'concentration broken';fxMarkConcEnd(c,conc,R.conc.why)}
    return r};
  /* Hideous Laughter: a new save, with advantage, each time it takes damage */
  const fd=cbFoeDamage;cbFoeDamage=function(c,f){const had=f.fx.laugh,hp=f.hp;let r=fd.apply(this,arguments);
    if(had&&f.fx.laugh&&cbActive(f)&&f.hp<hp){const s=cbFoeSave(c,f,'wis',f.fx.laugh,{adv:'it took damage'});r+='. Hideous Laughter, save after damage: '+s.text;if(s.ok){delete f.fx.laugh;cbDelCond(f,'incapacitated');const FR=fxRecs(f);if(FR.laugh)FR.laugh.why='it saved after taking damage';r+='. It stops laughing'}}
    return r};
  /* Rage: advantage on Strength checks; Dodge: advantage on Dexterity saves */
  const rm=dmRollMath;dmRollMath=function(c,q){const m=rm.apply(this,arguments),cb=c.combat;
    const add=w=>{m.adv.push(w);m.mode=m.adv.length&&m.dis.length?'normal':m.adv.length?'adv':m.dis.length?'dis':'normal'};
    if(cb&&cb.fx.rage&&(q.kind==='check'||q.kind==='tool')&&q.ab==='str')add('Rage');
    if(cb&&cb.pc.dodge&&q.kind==='save'&&q.ab==='dex'&&c.state.hp>0)add('Dodge');
    return m};
  /* Bless outside a fight: +1d4 on saving throws the Dungeon Master asks for */
  const dr=dmDoRoll;dmDoRoll=function(c,q){const r=dr.apply(this,arguments);
    if(!c.combat&&q.kind==='save'&&fxRecs(c.state).bless&&!r.autoFail){r.bless=dmDie(4);r.total+=r.bless;r.success=r.total>=q.dc}
    return r};
  const rt=dmRollText;dmRollText=function(r){let t=rt.apply(this,arguments);if(r.bless)t=t.replace(' = '+r.total+' vs DC',' + Bless '+r.bless+' = '+r.total+' vs DC');return t};
  /* Shield of Faith outside a fight still adds +2 AC */
  const ac=cbAC;cbAC=function(c){let v=ac.apply(this,arguments);if(!c.combat&&fxRecs(c.state).shieldOfFaith)v+=2;return v};
  /* a fight starts: lasting buffs and concentration come along */
  const cs=dmCombatStart;dmCombatStart=function(c){const R=fxRecs(c.state);const ok=cs.apply(this,arguments);
    if(ok&&c.combat){const cb=c.combat;cb.rageHit=false;
      FX_CARRY.forEach(k=>{if(R[k]){cb.fx[k]=true;if(R[k].left!=null){R[k].left=R[k].left*10;R[k].max=R[k].max?R[k].max*10:R[k].left;R[k].unit='rounds';R[k].t=R[k].t==='minutes'?'rounds':R[k].t}}});
      if(R.conc){cb.conc={spell:R.conc.spell};R.conc.left=R.conc.left*10;R.conc.max=(R.conc.max||R.conc.left)*1;R.conc.unit='rounds'}
      const was=FX.quiet;FX.quiet=true;fxSync(c);FX.quiet=was}
    return ok};
  /* a fight ends: Rage, Dodge and turn-based effects end; longer buffs on you keep running in minutes */
  const fin=cbFinish;cbFinish=function(c,why){
    const cb=c.combat;if(!cb)return fin.apply(this,arguments);
    const R=fxRecs(c.state),carry={},lines=[];
    if(why!=='dead'){
      const concSp=cb.conc&&cb.conc.spell,concKey=concSp&&FX_CONC_KEY[concSp],concLeft=R.conc?R.conc.left:0;
      FX_CARRY.forEach(k=>{if(!cb.fx[k])return;const isConc=concKey===k,left=isConc?concLeft:(R[k]&&R[k].left)||0;
        if(left>10)carry[k]={left:Math.ceil(left/10),max:Math.ceil(((isConc?(R.conc&&R.conc.max):(R[k]&&R[k].max))||left)/10),conc:isConc};
        else lines.push(FX_SPELL[k]+' ends (the fight is over and its minute has passed).')});
      if(cb.fx.rage)lines.push('Rage ends (the fight is over).');
      if(concSp&&!(concKey&&carry[concKey]))lines.push('Concentration on '+concSp+' ends (the fight is over).');
    }
    const r=fin.apply(this,arguments);
    Object.keys(R).forEach(k=>{if(FX_PC_FX.includes(k)||['dodge','disengage','conc'].includes(k))delete R[k]});
    Object.keys(carry).forEach(k=>{const x=carry[k];R[k]=x.conc?{t:'conc',src:'You ('+FX_SPELL[k]+')'}:{t:'minutes',left:x.left,max:x.max,src:'You ('+FX_SPELL[k]+')',unit:'minutes'};if(x.conc)R.conc={t:'minutes',unit:'minutes',left:x.left,max:x.max,spell:FX_SPELL[k],src:'You'};lines.push(FX_SPELL[k]+' continues: '+x.left+' minute'+(x.left===1?'':'s')+' left.')});
    lines.forEach(t=>dmLog('sys',t,{fx:true}));
    FX.quiet=true;fxSync(c);FX.quiet=false;
    return r};
  /* the Dungeon Master's changes outside a fight: conditions, time passing, rests, damage while concentrating */
  const ap=dmApply;dmApply=function(c,changes){
    const st=c.state,day=st.day,ti=DM_TIMES.indexOf(st.time),hp=st.hp,tmp=st.temp,R=fxRecs(st),concSp=!c.combat&&R.conc&&R.conc.spell;
    FX.src='Dungeon Master';FX.dmOps=true;const col=FX.collect;FX.collect=[];
    const res=ap.apply(this,arguments);
    try{
      const ops=(Array.isArray(changes)?changes:[]).map(x=>String(x&&x.op||'').toLowerCase());
      fxSync(c);
      let mins=0;const ti2=DM_TIMES.indexOf(st.time);
      if(st.day!==day||ti2!==ti)mins+=((st.day-day)*DM_TIMES.length+(ti2-ti))*180;
      if(ops.includes('short_rest'))mins=Math.max(mins,60);if(ops.includes('long_rest'))mins=Math.max(mins,480);
      if(mins>0)fxPass(c,mins,ops.includes('long_rest')?'a long rest':ops.includes('short_rest')?'a short rest':'time passed');
      /* concentration outside a fight: damage means a Constitution save, rolled by the app */
      if(concSp&&!c.combat&&fxRecs(st).conc&&ops.includes('damage')){const lost=Math.max(0,hp-st.hp)+Math.max(0,tmp-st.temp);
        if(lost>0){if(st.hp===0)fxEndPc(c,'conc','you fell unconscious');else{const dc=Math.max(10,Math.floor(lost/2)),s=cbPcSave(c,'con',dc,'concentration on '+concSp);FX.collect.push(s.text);if(!s.ok)fxEndPc(c,'conc','concentration broken')}}}
      fxSync(c);
      FX.collect.forEach(t=>res.applied.push(t));
    }finally{FX.collect=col;FX.src='';FX.dmOps=false}
    return res};
  const sr=cbShortRest;cbShortRest=function(c){const r=sr.apply(this,arguments);if(c.state.rest)fxPass(c,60,'a short rest');return r};
  /* Rage: you can end it as a bonus action */
  const ui2=cbUi;cbUi=function(a,ds){
    const c=DM.cur;
    if(a==='cb'&&ds&&ds.v==='endrage'&&c&&c.combat){const cb=c.combat;let err='';
      if(!cbCanAct(c))err='You cannot act right now.';else if(!cb.fx.rage)err='You are not raging.';else if(cb.pc.bonus)err='Bonus action already used.';
      if(!err){cb.pc.bonus=true;const R=fxRecs(c.state);if(R.rage)R.rage.why='you ended it as a bonus action';cb.fx.rage=0;cbEv(c,'Ended the rage');fxSync(c)}
      DM.cuiErr=err;dmSave();render(false);return}
    return ui2.apply(this,arguments)};
})();

/* ---------- what the Dungeon Master is told each turn ---------- */
function fxPromptText(c){
  const L=[],pc=fxPcKeys(c).filter(k=>k!=='disengage').map(k=>{const R=fxRecs(c.state)[k];const d=fxDurText(c,'pc',k,R,false);return fxName(k,c)+(d?' ('+d+')':'')});
  L.push('Player: '+(pc.join('; ')||'none'));
  if(c.combat)c.combat.foes.filter(f=>f.status==='active').forEach(f=>{const ks=fxFoeKeys(f);if(ks.length)L.push(f.name+': '+ks.map(k=>{const d=fxDurText(c,f.id,k,fxRecs(f)[k],false);return fxName(k,c)+(d?' ('+d+')':'')}).join('; '))});
  return 'ACTIVE EFFECTS (owned by the app, with time left; describe them when it fits, e.g. a raging player; never start, extend or end an effect yourself. Outside combat you may only ask for conditions with add_condition / remove_condition, and the app checks them):\n  '+L.join('\n  ');
}
(function(){
  const s1=dmStateText;dmStateText=function(st){const t=s1.apply(this,arguments);const c=DM.cur;return c&&c.state===st?t+'\n'+fxPromptText(c):t};
  const s2=cbStateText;cbStateText=function(c){return s2.apply(this,arguments)+'\n'+fxPromptText(c)};
})();
