/* ===== SPELLS part 3: 3rd-level spells (SRD 5.1) — data for every 3rd-level spell, and the ones that need no new map system in fights =====
   Automatic: Fireball, Lightning Bolt, Vampiric Touch, Fear, Slow, Hypnotic Pattern, Bestow Curse, Haste, Blink, Mass Healing Word, Revivify,
   Beacon of Hope, Protection from Energy, Remove Curse, Dispel Magic. Not yet: spells that need new zones, tokens, summons or hero height (Fly).
   Spells are stored in spellcasting.thirdLevelSpells. The app rolls every die. */
const F13={maxHeal:false,inCurse:false};
/* SRD 5.1 class lists, 3rd level */
const LV_L3={
 bard:['Bestow Curse','Clairvoyance','Dispel Magic','Fear','Glyph of Warding','Hypnotic Pattern','Major Image','Nondetection','Plant Growth','Sending','Speak with Dead','Speak with Plants','Stinking Cloud','Tiny Hut','Tongues'],
 cleric:['Animate Dead','Beacon of Hope','Bestow Curse','Clairvoyance','Create Food and Water','Daylight','Dispel Magic','Glyph of Warding','Magic Circle','Mass Healing Word','Meld into Stone','Protection from Energy','Remove Curse','Revivify','Sending','Speak with Dead','Spirit Guardians','Tongues','Water Walk'],
 druid:['Call Lightning','Conjure Animals','Daylight','Dispel Magic','Meld into Stone','Plant Growth','Protection from Energy','Sleet Storm','Speak with Plants','Water Breathing','Water Walk','Wind Wall'],
 paladin:['Create Food and Water','Daylight','Dispel Magic','Magic Circle','Remove Curse','Revivify'],
 ranger:['Conjure Animals','Daylight','Nondetection','Plant Growth','Protection from Energy','Speak with Plants','Water Breathing','Water Walk','Wind Wall'],
 sorcerer:['Blink','Clairvoyance','Counterspell','Daylight','Dispel Magic','Fear','Fireball','Fly','Gaseous Form','Haste','Hypnotic Pattern','Lightning Bolt','Major Image','Protection from Energy','Sleet Storm','Slow','Stinking Cloud','Tongues','Water Breathing','Water Walk'],
 warlock:['Counterspell','Dispel Magic','Fear','Fly','Gaseous Form','Hypnotic Pattern','Magic Circle','Major Image','Remove Curse','Tongues','Vampiric Touch'],
 wizard:['Animate Dead','Bestow Curse','Blink','Clairvoyance','Counterspell','Dispel Magic','Fear','Fireball','Fly','Gaseous Form','Glyph of Warding','Haste','Hypnotic Pattern','Lightning Bolt','Magic Circle','Major Image','Nondetection','Phantom Steed','Protection from Energy','Remove Curse','Sending','Sleet Storm','Slow','Stinking Cloud','Tiny Hut','Tongues','Vampiric Touch','Water Breathing']};
Object.keys(LV_L3).forEach(k=>{F11_L3[k]=LV_L3[k].slice()});
const F13_ALL=[...new Set(Object.values(LV_L3).flat())].sort();
/* school and a short summary (our own words) */
Object.assign(LV_SPD,{
 'Animate Dead':['Necromancy','Raise a skeleton or zombie servant from bones or a corpse (1 minute to cast).'],
 'Beacon of Hope':['Abjuration','Allies of your choice gain advantage on Wisdom and death saves and regain the most possible HP from healing. Concentration, 1 minute.'],
 'Bestow Curse':['Necromancy','Touch: Wisdom save or a curse of your choice. Concentration, 1 minute.'],
 'Blink':['Transmutation','For 1 minute, at the end of each of your turns you may vanish into the Ethereal Plane until your next turn.'],
 'Call Lightning':['Conjuration','A storm cloud lets you call down lightning bolts each turn. Concentration, 10 minutes.'],
 'Clairvoyance':['Divination','Create an invisible sensor you can see or hear through, far away (10 minutes to cast).'],
 'Conjure Animals':['Conjuration','Summon fey spirits in the shape of beasts that fight for you. Concentration, 1 hour.'],
 'Counterspell':['Abjuration','Reaction: interrupt a creature casting a spell.'],
 'Create Food and Water':['Conjuration','Create enough food and water for fifteen people for a day.'],
 'Daylight':['Evocation','A 60-ft sphere of bright light that dispels magical darkness. 1 hour.'],
 'Dispel Magic':['Abjuration','End spells of 3rd level or lower on a creature, object or area.'],
 'Fear':['Illusion','A 30-ft cone of dread: Wisdom save or frightened, and it flees from you. Concentration, 1 minute.'],
 'Fireball':['Evocation','A 20-ft-radius explosion of fire: Dexterity save, 8d6 fire, half on a success.'],
 'Fly':['Transmutation','A willing creature gains a flying speed of 60 ft. Concentration, 10 minutes.'],
 'Gaseous Form':['Transmutation','A willing creature becomes a slow-flying cloud of mist. Concentration, 1 hour.'],
 'Glyph of Warding':['Abjuration','Inscribe a magical trap that explodes or releases a spell (1 hour to cast).'],
 'Haste':['Transmutation','A willing creature gets double speed, +2 AC, advantage on Dexterity saves and an extra limited action. When it ends, the creature loses its next turn. Concentration, 1 minute.'],
 'Hypnotic Pattern':['Illusion','A 30-ft cube of twisting colours: Wisdom save or charmed and incapacitated until harmed or shaken awake. Concentration, 1 minute.'],
 'Lightning Bolt':['Evocation','A 100-ft line of lightning: Dexterity save, 8d6 lightning, half on a success.'],
 'Magic Circle':['Abjuration','A cylinder that wards against one kind of creature (1 minute to cast). 1 hour.'],
 'Major Image':['Illusion','A realistic illusion of an object, creature or scene with sound and smell. Concentration, 10 minutes.'],
 'Mass Healing Word':['Evocation','Bonus action: up to six creatures within 60 ft each heal 1d4 + your spell modifier.'],
 'Meld into Stone':['Transmutation','Step into a stone surface and hide inside it for up to 8 hours.'],
 'Nondetection':['Abjuration','Hide a creature or object from divination magic for 8 hours.'],
 'Phantom Steed':['Illusion','A quiet, fast magical horse appears for an hour (1 minute to cast).'],
 'Plant Growth':['Transmutation','Plants in a large area become thick and tangled, or the land becomes very fertile.'],
 'Protection from Energy':['Abjuration','A willing creature resists acid, cold, fire, lightning or thunder damage. Concentration, 1 hour.'],
 'Remove Curse':['Abjuration','Touch: every curse on a creature or object ends.'],
 'Revivify':['Necromancy','Touch a creature that died within the last minute: it returns to life with 1 HP (uses diamonds worth 300 gp).'],
 'Sending':['Evocation','Send a short message of 25 words to a creature you know, anywhere.'],
 'Sleet Storm':['Conjuration','Freezing rain and sleet in a 40-ft radius: difficult terrain, prone and broken concentration. Concentration, 1 minute.'],
 'Slow':['Transmutation','Up to six creatures in a 40-ft cube: Wisdom save or slowed (half speed, −2 AC and Dexterity saves, no reactions, a limited action). Concentration, 1 minute.'],
 'Speak with Dead':['Necromancy','A corpse answers up to five questions.'],
 'Speak with Plants':['Transmutation','Talk with plants and ask them about the area for 10 minutes.'],
 'Spirit Guardians':['Conjuration','Spirits circle you: enemies near you are slowed and take radiant or necrotic damage. Concentration, 10 minutes.'],
 'Stinking Cloud':['Conjuration','A 20-ft sphere of nauseating gas: Constitution save or lose your action. Concentration, 1 minute.'],
 'Tiny Hut':['Evocation','A dome of force shelters up to ten creatures for 8 hours (ritual).'],
 'Tongues':['Divination','A creature understands and is understood in any language for 1 hour.'],
 'Vampiric Touch':['Necromancy','Touch: melee spell attack, 3d6 necrotic, and you heal half. Again as an action each turn. Concentration, 1 minute.'],
 'Water Breathing':['Transmutation','Up to ten creatures can breathe underwater for 24 hours.'],
 'Water Walk':['Transmutation','Up to ten creatures can walk on liquid surfaces for 1 hour.'],
 'Wind Wall':['Evocation','A wall of strong wind that blocks gas, small flyers and arrows. Concentration, 1 minute.']});
Object.keys(LV_SPD).forEach(k=>{if(typeof SCH==='object'&&!SCH[k])SCH[k]=LV_SPD[k][0]});
/* how each one works in fights */
const F13_NOTYET={'Counterspell':'enemies do not cast spells in the app yet','Spirit Guardians':'needs an aura that moves with you on the map','Call Lightning':'needs a storm cloud area on the map',
  'Stinking Cloud':'needs a gas cloud area on the map','Sleet Storm':'needs a sleet area on the map','Wind Wall':'needs a wall on the map','Plant Growth':'needs an overgrowth area on the map',
  'Animate Dead':'needs servant tokens on the map','Conjure Animals':'needs summoned creatures on the map','Daylight':'needs light areas on the map','Magic Circle':'needs a warding area on the map',
  'Glyph of Warding':'needs traps on the map','Gaseous Form':'needs a mist form for heroes','Fly':'heroes have no height on the map yet (only enemies can fly)'};
Object.assign(F4_NOTYET,F13_NOTYET);
const F13_NARR=['Clairvoyance','Create Food and Water','Major Image','Meld into Stone','Nondetection','Phantom Steed','Sending','Speak with Dead','Speak with Plants','Tiny Hut','Tongues','Water Breathing','Water Walk'];
Object.assign(F3_SP,{
 'Fireball':{st:'auto',cat:'combat',rg:150,tgt:'area',area:{s:'sphere',n:20,o:'point',lbl:'20-ft radius'},up:{d:'1d6'},sum:'A bead of fire bursts in a 20-ft radius: Dexterity save, 8d6 fire, half on a success. Allies inside are hit too.'},
 'Lightning Bolt':{st:'auto',cat:'combat',rg:0,tgt:'area',area:{s:'line',n:100,o:'self',lbl:'100-ft line, 5 ft wide'},up:{d:'1d6'},sum:'A bolt of lightning in a 100-ft line from you: Dexterity save, 8d6 lightning, half on a success. Allies in the line are hit too.'},
 'Vampiric Touch':{st:'auto',cat:'combat',rg:5,tgt:'enemy',conc:true,up:{d:'1d6'},sum:'Melee spell attack: 3d6 necrotic and you regain half the damage as HP. While you concentrate, your action can do it again (Features → Vampiric Touch). Concentration, 1 minute.'},
 'Fear':{st:'auto',cat:'combat',rg:0,tgt:'area',area:{s:'cone',n:30,o:'self'},conc:true,sum:'A 30-ft cone of dread: Wisdom save or frightened. A frightened enemy spends its turns dashing away from you; it saves again at the end of a turn when it can no longer see you. Allies in the cone save too. Concentration, 1 minute.'},
 'Slow':{st:'auto',cat:'combat',rg:120,tgt:'area',area:{s:'cube',n:40,o:'point'},conc:true,sum:'Up to six enemies in a 40-ft cube (you choose: allies are left out): Wisdom save or slowed: half speed, −2 AC and Dexterity saves, no reactions. It saves again at the end of each of its turns. Concentration, 1 minute.'},
 'Hypnotic Pattern':{st:'auto',cat:'combat',rg:120,tgt:'area',area:{s:'cube',n:30,o:'point'},conc:true,sum:'A 30-ft cube of shifting colours: Wisdom save or charmed and incapacitated (it cannot act). It ends for a creature that takes damage or is shaken awake. Allies inside save too. Concentration, 1 minute.'},
 'Bestow Curse':{st:'auto',cat:'combat',rg:5,tgt:'enemy',conc:true,opts:[['wis','Weak Wisdom saves'],['dex','Weak Dexterity saves'],['con','Weak Constitution saves'],['str','Weak Strength saves'],['atk','It misses you more'],['act','It may lose its action'],['dmg','+1d8 from you']],sum:'Touch: Wisdom save or a curse you choose: disadvantage on one kind of saving throw; disadvantage on its attacks against you; a Wisdom save each turn or it loses its action; or your attacks and spells deal 1d8 more necrotic to it. Concentration, 1 minute.'},
 'Haste':{st:'auto',cat:'combat',rg:30,tgt:'ally',n:1,conc:true,sum:'A willing creature: double speed, +2 AC, advantage on Dexterity saves, and an extra action each turn (one weapon attack, Dash or Disengage). When the spell ends, it cannot move or act until after its next turn. Concentration, 1 minute.'},
 'Blink':{st:'auto',cat:'combat',rg:0,tgt:'self',sum:'For 1 minute, at the end of each of your turns the app rolls a d20: on 11 or more you vanish into the Ethereal Plane until the start of your next turn, and enemies cannot attack you.'},
 'Mass Healing Word':{st:'auto',cat:'combat',rg:60,tgt:'ally',n:6,up:{d:'1d4'},sum:'Bonus action: up to six creatures within 60 ft each heal 1d4 + your spell modifier (each rolled separately). It can wake fallen allies.'},
 'Revivify':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,sum:'Touch an ally who died within the last minute (10 rounds): they come back to life with 1 HP. Uses diamonds worth 300 gp (the app takes 300 gp from the caster, because it has no gem items).'},
 'Beacon of Hope':{st:'auto',cat:'combat',rg:30,tgt:'ally',n:8,conc:true,sum:'Allies of your choice within 30 ft: advantage on Wisdom and death saves, and healing gives them the most HP possible. Concentration, 1 minute.'},
 'Protection from Energy':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,conc:true,opts:[['fire','Fire'],['cold','Cold'],['lightning','Lightning'],['acid','Acid'],['thunder','Thunder']],sum:'A willing creature takes half damage from one type: acid, cold, fire, lightning or thunder. Concentration, 1 hour.'},
 'Remove Curse':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,opts:[['ally','An ally'],['foe','An enemy']],sum:'Touch: every curse on the creature ends (in fights: Bestow Curse and Hex).'},
 'Dispel Magic':{st:'auto',cat:'combat',rg:120,tgt:'enemy',opts:[['foe','An enemy'],['ally','An ally'],['zone','A spell area']],sum:'End every spell of 3rd level or lower on one enemy or ally, or one spell area or token on the map (the app only has spells up to 3rd level, so no check is needed).'}
});
F13_NARR.forEach(n=>{F3_SP[n]={st:'narr',cat:'utility',rg:0,sum:LV_SPD[n][1]}});
Object.keys(F13_NOTYET).forEach(n=>{F3_SP[n]={st:'no',cat:n==='Counterspell'?'combat':'combat',rg:60,sum:LV_SPD[n][1]}});
['Fear','Slow','Hypnotic Pattern','Bestow Curse','Haste','Blink','Mass Healing Word','Revivify','Beacon of Hope','Protection from Energy','Remove Curse','Dispel Magic','Fireball','Lightning Bolt','Vampiric Touch'].forEach(n=>delete F4_NOTYET[n]);
Object.assign(SPX,{
 'Fireball':{l:3,t:'action',k:'f13',save:'dex',d:'8d6',dt:'fire'},'Lightning Bolt':{l:3,t:'action',k:'f13',save:'dex',d:'8d6',dt:'lightning'},
 'Vampiric Touch':{l:3,t:'action',k:'f13',d:'3d6',dt:'necrotic',conc:true},'Fear':{l:3,t:'action',k:'f13',save:'wis',conc:true},'Slow':{l:3,t:'action',k:'f13',save:'wis',conc:true},
 'Hypnotic Pattern':{l:3,t:'action',k:'f13',save:'wis',conc:true},'Bestow Curse':{l:3,t:'action',k:'f13',save:'wis',conc:true},'Haste':{l:3,t:'action',k:'f13',conc:true},
 'Blink':{l:3,t:'action',k:'f13'},'Mass Healing Word':{l:3,t:'bonus',k:'f13',d:'1d4'},'Revivify':{l:3,t:'action',k:'f13'},'Beacon of Hope':{l:3,t:'action',k:'f13',conc:true},
 'Protection from Energy':{l:3,t:'action',k:'f13',conc:true},'Remove Curse':{l:3,t:'action',k:'f13'},'Dispel Magic':{l:3,t:'action',k:'f13'}});
F13_ALL.forEach(n=>{if(!SPX[n])SPX[n]={l:3,t:n==='Counterspell'?'reaction':'action',k:'narr'};else if(SPX[n].l==null)SPX[n].l=3});
Object.assign(SPX_RG,{'Vampiric Touch':5,'Bestow Curse':5,'Haste':30,'Mass Healing Word':60,'Revivify':5,'Beacon of Hope':30,'Protection from Energy':5,'Remove Curse':5,'Dispel Magic':120});
Object.assign(FX_CONC_R,{'Fear':10,'Slow':10,'Hypnotic Pattern':10,'Bestow Curse':10,'Haste':10,'Vampiric Touch':10,'Beacon of Hope':10,'Protection from Energy':600});
LV_GOOD.unshift('Fireball','Hypnotic Pattern','Mass Healing Word','Haste','Revivify','Lightning Bolt','Slow','Fear','Beacon of Hope','Dispel Magic','Vampiric Touch','Bestow Curse','Protection from Energy','Remove Curse','Blink');LV_GOOD.push('Spirit Guardians','Counterspell','Fly','Call Lightning');
/* Dispel Magic and Remove Curse: the chosen kind of target changes what the card asks for */
['Dispel Magic','Remove Curse'].forEach(n=>Object.defineProperty(F3_SP[n],'tgt',{get(){const U=DM.cui||{};const o=U.spell&&f3Base(U.spell)===n?U.opt:null;return o==='zone'?'area':o==='foe'?'enemy':o==='ally'?'ally':(n==='Remove Curse'?'ally':'enemy')},enumerable:true}));
F3_SP['Dispel Magic'].area={s:'sphere',n:0,o:'point',lbl:'one square'};

/* ---------- where 3rd-level spells are stored: thirdLevelSpells (older code knows only 1st and 2nd) ---------- */
function f13Is3(n){return F13_ALL.includes(n)}
function f13Split(sp){if(!sp)return;const all=(sp.thirdLevelSpells||[]).concat(sp.firstLevelSpells||[],sp.secondLevelSpells||[]),t=[],seen={};
  all.filter(s=>f13Is3(s.name)).forEach(s=>{const e=seen[s.name];if(e){e.prepared=e.prepared!==false||s.prepared!==false;if(s.always)e.always=true;if(s.extra)e.extra=true;if(s.inv)e.inv=s.inv}else{seen[s.name]=Object.assign({},s);t.push(seen[s.name])}});
  sp.firstLevelSpells=(sp.firstLevelSpells||[]).filter(s=>!f13Is3(s.name));sp.secondLevelSpells=(sp.secondLevelSpells||[]).filter(s=>!f13Is3(s.name));sp.thirdLevelSpells=t}
/* run older code that reads 1st and 2nd level only, with the 3rd-level spells visible in the 2nd-level list, then put them back */
function f13Merge(sp,fn){if(!sp)return fn();sp.secondLevelSpells=(sp.secondLevelSpells||[]).concat(sp.thirdLevelSpells||[]);sp.thirdLevelSpells=[];try{return fn()}finally{f13Split(sp)}}
(function(){
  const sl=lvSpellLevel;lvSpellLevel=function(n){return f13Is3(n)?3:sl.apply(this,arguments)};
  const cl=lvClassList;lvClassList=function(ch,maxLv){const a=cl.apply(this,arguments);if(maxLv>=3)return [...new Set(a.concat(LV_L3[lvCls(ch)]||[]))];return a};
  const kn=lvKnownNames;lvKnownNames=function(ch){const a=kn.apply(this,arguments);const sp=ch.spellcasting;return sp?a.concat((sp.thirdLevelSpells||[]).map(s=>s.name)):a};
  const al=lvAlways;lvAlways=function(ch,L){const o=al.apply(this,arguments),cls=lvCls(ch);if(cls==='cleric'&&L>=5)o.push('Beacon of Hope','Revivify');if(cls==='druid'&&L>=5&&ch.landType&&F12_LAND5[ch.landType])o.push(...F12_LAND5[ch.landType]);return o};
  const lc=lvChoices;lvChoices=function(c,id,L,picks){const ch=pbCS(c,id).character,sp=ch.spellcasting;const out=f13Merge(sp,()=>lc.apply(this,arguments));
    try{const cls=lvCls(ch),max=lvMaxSpell(cls,L),known=lvKnownNames(ch),alw=lvAlways(ch,L);
      out.forEach(x=>{if(!['spells','book','prep'].includes(x.key))return;if(x.key==='prep')x.opts=x.opts.filter(o=>!alw.includes(o.v));
        x.opts.forEach(o=>{if(f13Is3(o.v)){if(max>=3&&o.dis===F11_NOT3)o.dis=known.includes(o.v)&&x.key!=='prep'?'Already known':'';o.sub='3rd level · '+((LV_SPD[o.v]||[])[1]||'')+(F3_SP[o.v]&&F3_SP[o.v].st==='no'?' (in fights: not yet)':F3_SP[o.v]&&F3_SP[o.v].st==='narr'?' (story spell)':'')}});
        if(max>=3&&x.key!=='prep'&&cls==='wizard'===(x.key==='book'))(LV_L3[cls]||[]).forEach(n=>{if(!x.opts.some(o=>o.v===n))x.opts.push({v:n,label:n,sub:'3rd level · '+((LV_SPD[n]||[])[1]||''),dis:known.includes(n)?'Already known':''})});
        if(x.key==='prep'&&sp)x.def=[...new Set((x.def||[]).concat((sp.thirdLevelSpells||[]).filter(s=>s.prepared!==false&&!s.always&&!s.extra).map(s=>s.name)))];
        const ok=x.opts.filter(o=>!o.dis);if(x.n>ok.length)x.n=ok.length});
    }catch(e){console.error(e)}
    return out.filter(x=>x.n>0)};
  const la=lvAuto;lvAuto=function(c,id,L){const ch=pbCS(c,id).character;const p=la.apply(this,arguments);
    try{if(lvMaxSpell(lvCls(ch),L)>=3)['spells','book'].forEach(k=>{if(!p[k]||!p[k].length||p[k].some(f13Is3))return;const x=lvChoices(c,id,L,p).find(q=>q.key===k);if(!x)return;
      const ok=x.opts.filter(o=>!o.dis&&f13Is3(o.v)&&F3_SP[o.v]&&F3_SP[o.v].st==='auto').map(o=>o.v).sort((a,b)=>lvRank(a)-lvRank(b));if(ok.length)p[k]=[ok[0]].concat(p[k].filter(v=>v!==ok[0])).slice(0,p[k].length)})}catch(e){console.error(e)}
    try{const cls=lvCls(ch);if(cls==='wizard'&&p.prep&&p.book){const nb=p.book.filter(n=>f13Is3(n)&&F3_SP[n]&&F3_SP[n].st==='auto'&&!p.prep.includes(n));if(nb.length&&p.prep.length){p.prep=p.prep.slice(0,p.prep.length-1).concat(nb[0])}}}catch(e){console.error(e)}
    return p};
  const ap=lvApply;lvApply=function(c,id,L,plan){const sp=pbCS(c,id).character.spellcasting;return f13Merge(sp,()=>ap.apply(this,arguments))};
  const fi=f5Info;f5Info=function(c,id){const sp=f5On(c,id,()=>c.character.spellcasting);return f13Merge(sp,()=>fi.apply(this,arguments))};
  const fa=f5Apply;f5Apply=function(c,id){const sp=f5On(c,id,()=>c.character.spellcasting);return f13Merge(sp,()=>fa.apply(this,arguments))};
  const fsl=cbSpellList;cbSpellList=function(c){const r=fsl.apply(this,arguments);const sp=c.character.spellcasting;if(!sp||!c.combat)return r;
    return r.concat((sp.thirdLevelSpells||[]).filter(s=>s.prepared!==false).map(s=>({raw:s.name,lv:3})))};
  const ds=dmSheetText;dmSheetText=function(ch){let t=ds.apply(this,arguments);try{const sp=ch.spellcasting;if(sp&&sp.thirdLevelSpells&&sp.thirdLevelSpells.length)t=t.replace(/(Spellcasting \([^\n]*)/,'$1; 3rd-level spells '+sp.thirdLevelSpells.map(s=>s.name+(s.prepared===false?' (not prepared)':'')).join(', '))}catch(e){}return t};
})();
/* sheets made before this version: always-prepared 3rd-level spells for level 5 clerics and druids */
function f13FixSheet(c){const ch=c.character,sp=ch.spellcasting;if(!sp||ch.f13v===1)return;ch.f13v=1;f13Split(sp);const L=ch.level||1;
  lvAlways(ch,L).filter(f13Is3).forEach(n=>{const e=sp.thirdLevelSpells.find(s=>s.name===n);if(e){e.prepared=true;e.always=true}else sp.thirdLevelSpells.push({name:n,prepared:true,always:true})});
  (ch.features||[]).forEach(f=>{if(f.name==='Life Domain spells (5th level)'||f.name==='Circle Spells (5th level)')f.status='auto'});
  if(f2Has(c,'Eldritch Invocation: Mire the Mind')&&!sp.thirdLevelSpells.some(s=>s.name==='Slow'))sp.thirdLevelSpells.push({name:'Slow',prepared:true,extra:true,inv:'Mire the Mind'});
  if(f2Has(c,'Eldritch Invocation: Sign of Ill Omen')&&!sp.thirdLevelSpells.some(s=>s.name==='Bestow Curse'))sp.thirdLevelSpells.push({name:'Bestow Curse',prepared:true,extra:true,inv:'Sign of Ill Omen'})}
(function(){
  const set=(cls,L,name,text)=>{const f=((LV_FEAT[cls]||{})[L]||[]).find(x=>x[0]===name);if(f){f[1]=text;f[2]='auto'}F2_AUTO[name]=text};
  set('cleric',5,'Life Domain spells (5th level)','Beacon of Hope and Revivify are always prepared and do not count against your prepared spells.');
  set('druid',5,'Circle Spells (5th level)','Your land adds two 3rd-level spells, always prepared (some of them are not yet usable in fights).');
  LV_INV['Mire the Mind']=['Cast Slow once with a warlock spell slot; then not again until a long rest.','auto','5th level',ch=>(ch.level||1)>=4];
  LV_INV['Sign of Ill Omen']=['Cast Bestow Curse once with a warlock spell slot; then not again until a long rest.','auto','5th level',ch=>(ch.level||1)>=4];
  const ar=dmAfterRender;dmAfterRender=function(){const r=ar.apply(this,arguments);try{const c=DM.cur;if(c)(pbOn(c)?pbIds(c):['_']).forEach(id=>(id==='_'||!pbOn(c)?f13FixSheet(c):pbWith(c,id,()=>f13FixSheet(c))))}catch(e){}return r};
  const la=lvApply;lvApply=function(c,id){const r=la.apply(this,arguments);try{pbWith(c,id,()=>{delete c.character.f13v;f13FixSheet(c)})}catch(e){}return r};
  /* Mire the Mind and Sign of Ill Omen: once per long rest */
  const inv={'Slow':['Mire the Mind','mire'],'Bestow Curse':['Sign of Ill Omen','omen']};
  const viaInv=(c,n)=>{const sp=c.character.spellcasting,x=inv[n];return !!(x&&sp&&(sp.thirdLevelSpells||[]).some(s=>s.name===n&&s.inv===x[0]))};
  const ck=cbCastCheck;cbCastCheck=function(c,raw){const r=ck.apply(this,arguments);if(r.err||!c.combat)return r;const n=dmSpellInfo(raw).name;if(viaInv(c,n)&&dmFeat(c)[inv[n][1]]===false)return {err:inv[n][0]+': '+n+' is used until your next long rest.'};return r};
  const cast=cbCast;cbCast=function(c,raw){const n=dmSpellInfo(raw).name,v=c&&c.combat&&viaInv(c,n);const r=cast.apply(this,arguments);if(!r&&v&&c.combat){dmFeat(c)[inv[n][1]]=false;cbLog(c,inv[n][0]+': '+n+' is used until your next long rest.')}return r};
  const rf=cbRestFeat;cbRestFeat=function(c,kind){const r=rf.apply(this,arguments);if(kind==='long'){const F=dmFeat(c);F.mire=true;F.omen=true}return r};
})();

/* ---------- small helpers ---------- */
function f13Nm(c,id){return id===f3Me(c)?'you':f3HeroName(c,id)}
function f13Who(c){return pbCb(c)?pbName(c,c.combat.mount):'you'}
function f13All(c){return pbCb(c)?pbFighters(c):['_']}
function f13Cap(s){return String(s).charAt(0).toUpperCase()+String(s).slice(1)}
function f13HSt(c,id){return id==='_'||!pbOn(c)?c.state:pbSt(c,id)}
function f13Off(c,f,k,why){const FR=fxRecs(f);if(FR[k]&&why)FR[k].why=why;const v=f.fx[k];delete f.fx[k];
  if(k==='hpat13'){cbDelCond(f,'charmed');cbDelCond(f,'incapacitated')}if(k==='feared13')cbDelCond(f,'frightened');return v}
const F13_FOE=['feared13','slowed13','hpat13','curse13'];
const F13_HERO=['haste13','beacon13','pfe13','hpatMe13','fearMe13'];

/* ---------- the resolver ---------- */
function f13Resolve(c,raw,tids){
  const chk=cbCastCheck(c,raw);if(chk.err)return chk.err;
  const info=chk.info,cb=c.combat,pc=cb.pc,st=c.state,N=info.name,S=f3S(N),S2=cbSpellStats(c,info),dc=S2.dc,me=f3Me(c),o=Object.assign({},F3.o||{},F4.o||{}),M=cb.map;
  const tg=S.tgt;let A=null,foes=[],aids=[];
  if(tg==='area'){let ar=o.area;if(!ar&&typeof f3BestArea==='function'&&N!=='Dispel Magic'){const b=f3BestArea(c,raw,F3.lv);ar=b&&b.a}if(!ar)return 'Choose where '+N+' goes on the map.';
    if(N==='Dispel Magic'){if(!ar.pt)return 'Tap a square with a spell area.';const d=mapDist(mapTok(c,'pc'),{x:ar.pt.x,y:ar.pt.y,alt:0});if(d>120)return 'That square is '+d+' ft away: Dispel Magic reaches 120 ft.';
      const key=ar.pt.y*M.w+ar.pt.x;if(!f3Zones(c).some(z=>z.cells.includes(key)))return 'There is no spell area or token on that square.';A={pt:ar.pt,key}}
    else{A=f3AreaHits(c,info,ar);if(A.err)return A.err}}
  if(tg==='enemy'){foes=(tids||[]).map(id=>cbFoe(c,id)).filter(f=>f&&cbActive(f));if(!foes.length)return 'Pick a target.';foes=foes.slice(0,1);
    for(const f of foes){const e=cbSpellEx(c,f,info);if(e&&e.err)return e.err}}
  if(tg==='ally'){aids=(o.aids&&o.aids.length?o.aids:N==='Revivify'?[]:[me]).slice(0,info.n||S.n||1);if(!aids.length)return 'Pick an ally.';
    for(const id of aids){const s=f13HSt(c,id),nm=f3HeroName(c,id);
      if(N==='Revivify'){const w=f13RevWhy(c,id);if(w)return w}else if(!s||pbDead(s))return nm+' cannot be targeted.';
      const d=id===me?0:mapDist(mapTok(c,'pc'),f3HeroPos(c,id)),rg=S.rg||5;if(d>rg)return f13Cap(nm)+' is '+d+' ft away: '+N+' reaches '+(rg<=5?'only by touch (5 ft)':rg+' ft')+'.';
      if(f3AllyBlocked(c,id))return f13Cap(nm)+' has total cover, so '+N+' cannot target them.'}
    if(N==='Revivify'&&(st.gp||0)<300)return 'Revivify needs diamonds worth 300 gp: the app takes 300 gp of '+(pbOn(c)?f3HeroName(c,me)+'’s':'your')+' money in their place, and there is only '+(st.gp||0)+' gp.'}
  if(N==='Vampiric Touch'&&foes[0]&&mapD(c,'pc',foes[0].id)>5)return foes[0].name+' is out of reach: Vampiric Touch needs a touch (5 ft).';
  if(N==='Bestow Curse'&&foes[0]&&mapD(c,'pc',foes[0].id)>5)return foes[0].name+' is out of reach: Bestow Curse needs a touch (5 ft).';
  /* spend */
  if(info.t==='bonus'){pc.bonus=true;pc.bonusSpell=true}else{pc.act=true;pc.leveledAction=true}
  let t='You cast '+N+cbSpendSlot(c,info),concEnd='';const conc=!!(SPX[N]||{}).conc;
  if(conc){if(cb.conc)concEnd=cbEndConc(c,'you started concentrating on '+N);cb.conc={spell:N}}
  const parts=[],ev=[],link=(id,k)=>f3Link(c,id,k,true),where=()=>' ('+A.cells.length+' squares, '+f6Range(M,A.cells.map(q=>q.y*M.w+q.x))+')';
  switch(N){
    case 'Fireball':case 'Lightning Bolt':{
      const dt=info.dt||(N==='Fireball'?'fire':'lightning'),d=cbRoll(info.d,false);t+=where()+': '+d.text+' = '+d.total+' '+dt+(A.foes.length+A.heroes.length?'':', nobody in the area');
      A.foes.forEach(f=>{const cv=f3CovFrom(c,A.org,f),s=cbFoeSave(c,f,'dex',dc,{cover:cv&&cv.lvl?cv:null}),n=s.ok?Math.floor(d.total/2):d.total;parts.push(s.text+', '+n+' '+dt+cbFoeDamage(c,f,n,dt,{byPc:true}))});
      A.heroes.forEach(id=>{const nm=f3HeroName(c,id),hcv=f3HCov(c,A.org,id);parts.push(f13Cap(id===me?'you':nm)+' (friendly fire): '+f3Third(f3HeroArea(c,id,()=>{const s=cbPcSave(c,'dex',dc,N,hcv),n=s.ok?Math.floor(d.total/2):d.total;return s.text.replace(/^Your /,'')+', '+n+' '+dt+cbPcDamage(c,n,dt,false)}),id===me?'you':nm))});
      if(parts.length)t+='. '+parts.join('; ');if(A.foes.length)t+=cbEndSanctuary(c);
      ev.push(N+': '+(A.foes.map(f=>f.name+(f.status==='dead'?' (defeated)':'')).concat(A.heroes.map(id=>f3HeroName(c,id)+' (ally!)')).join(', ')||'nobody'));break}
    case 'Vampiric Touch':{cb.fx.vtouch13={d:info.d||'3d6'};t+=f13VtStrike(c,foes[0],info.d||'3d6');ev.push('Vampiric Touch on '+foes[0].name);break}
    case 'Fear':{
      A.foes.forEach(f=>{const s=cbFoeSave(c,f,'wis',dc,null);let x=s.text;if(!s.ok&&cbActive(f)){f.fx.feared13={by:me,dc};cbAddCond(f,'frightened');x+=': frightened (it will flee from you)'}parts.push(x)});
      A.heroes.forEach(id=>{const nm=id===me?'you':f3HeroName(c,id);parts.push(f13Cap(nm)+' (friendly fire): '+f3HeroArea(c,id,()=>{const s=cbPcSave(c,'wis',dc,N);let x=s.text.replace(/^Your /,'');if(!s.ok){const s2=c.state;if(!s2.cond.includes('frightened'))s2.cond.push('frightened');f3HFx(c,id).fearMe13=me;x+=': frightened (heroes are not forced to flee by the app)'}return x}));if(f3HFx(c,id).fearMe13)link(id,'fearMe13')});
      t+=where()+(parts.length?': '+parts.join('; '):': nobody is in the cone')+'.';if(!A.foes.some(f=>f.fx.feared13)&&!A.heroes.some(id=>f3HFx(c,id).fearMe13))concEnd+=cbEndConc(c,'nobody was frightened');
      ev.push('Fear: '+(A.foes.filter(f=>f.fx.feared13).map(f=>f.name).join(', ')||'nobody')+' frightened');break}
    case 'Slow':{
      const pick=A.foes.slice().sort((a,b)=>b.hp-a.hp).slice(0,6);
      pick.forEach(f=>{const s=cbFoeSave(c,f,'wis',dc,null);let x=s.text;if(!s.ok&&cbActive(f)){f.fx.slowed13={by:me,dc};x+=': slowed'}parts.push(x)});
      t+=where()+(parts.length?': '+parts.join('; '):': no enemy is inside')+'.'+(A.foes.length>6?' (Only six creatures can be chosen: the toughest six.)':'')+(A.heroes.length?' Allies inside are not chosen.':'')+' A slowed creature has half speed, −2 AC and Dexterity saves, no reactions and a limited action; it saves again at the end of each of its turns.';
      if(!pick.some(f=>f.fx.slowed13))concEnd+=cbEndConc(c,'every target resisted');ev.push('Slow: '+(pick.filter(f=>f.fx.slowed13).map(f=>f.name).join(', ')||'nobody')+' slowed');break}
    case 'Hypnotic Pattern':{
      A.foes.forEach(f=>{if(f.cond.includes('blinded')){parts.push(f.name+': blinded, it cannot see the pattern');return}const s=cbFoeSave(c,f,'wis',dc,null);let x=s.text;if(!s.ok&&cbActive(f)){f.fx.hpat13={by:me};cbAddCond(f,'charmed');cbAddCond(f,'incapacitated');x+=': charmed and incapacitated'}parts.push(x)});
      A.heroes.forEach(id=>{const nm=id===me?'you':f3HeroName(c,id);parts.push(f13Cap(nm)+' (friendly fire): '+f3HeroArea(c,id,()=>{const s2=c.state;if(s2.cond.includes('blinded'))return 'blinded, cannot see it';const s=cbPcSave(c,'wis',dc,N);let x=s.text.replace(/^Your /,'');if(!s.ok){['charmed','incapacitated'].forEach(k=>{if(!s2.cond.includes(k))s2.cond.push(k)});f3HFx(c,id).hpatMe13=me;x+=': charmed and incapacitated'}return x}));if(f3HFx(c,id).hpatMe13)link(id,'hpatMe13')});
      t+=where()+(parts.length?': '+parts.join('; '):': nobody is inside')+'. It ends for a creature that takes damage or is shaken awake (an action).';
      if(!A.foes.some(f=>f.fx.hpat13)&&!A.heroes.some(id=>f3HFx(c,id).hpatMe13))concEnd+=cbEndConc(c,'nobody was caught');ev.push('Hypnotic Pattern: '+(A.foes.filter(f=>f.fx.hpat13).map(f=>f.name).join(', ')||'nobody')+' entranced');break}
    case 'Bestow Curse':{
      const f=foes[0],opt=o.opt||'wis',s=cbFoeSave(c,f,'wis',dc,null),lbl={wis:'disadvantage on Wisdom saves',dex:'disadvantage on Dexterity saves',con:'disadvantage on Constitution saves',str:'disadvantage on Strength saves',atk:'disadvantage on its attacks against you',act:'a Wisdom save at the start of each of its turns or it loses its action',dmg:'your attacks and spells deal 1d8 more necrotic damage to it'}[opt];
      t+=' on '+f.name+': '+s.text;if(!s.ok&&cbActive(f)){f.fx.curse13={by:me,opt,dc};t+=': cursed ('+lbl+').'}else{t+='.';concEnd+=cbEndConc(c,'the target resisted')}ev.push('Bestow Curse on '+f.name+(f.fx.curse13?' ('+lbl+')':' (resisted)'));break}
    case 'Haste':{const id=aids[0];f3HFx(c,id).haste13=me;link(id,'haste13');t+=' on '+f13Nm(c,id)+': double speed, +2 AC, advantage on Dexterity saves, and an extra action each turn (one weapon attack, Dash or Disengage: Features → Haste). When it ends, '+f13Nm(c,id)+' cannot move or act until after their next turn.';ev.push('Haste on '+f3HeroName(c,id));break}
    case 'Blink':{cb.fx.blink13={left:10};t+=': for 1 minute, at the end of each of your turns the app rolls a d20; on 11 or more you vanish into the Ethereal Plane until the start of your next turn.';ev.push('Blink');break}
    case 'Mass Healing Word':{const lv=F3.lv||3,disc=typeof f8Disc==='function'&&f8Disc(c)?2+lv:0;
      aids.forEach(id=>{const s=f13HSt(c,id);if(!s||pbDead(s)){parts.push(f3HeroName(c,id)+': beyond healing');return}const b=f13HFxAny(c,id,'beacon13');F13.maxHeal=b;const dr=cbRoll(info.d||'1d4',false);F13.maxHeal=false;const n=Math.max(0,dr.total+S2.mod+disc),was=s.hp;
        const got=f3HeroArea(c,id,()=>cbHealPc(c,n));parts.push(f13Cap(f13Nm(c,id))+': '+dr.text+' '+sg(S2.mod)+(disc?' + '+disc+' Disciple of Life':'')+' = '+n+' → +'+got+' HP ('+s.hp+'/'+s.hpMax+')'+(was===0&&s.hp>0?', back on their feet':''))});
      t+=' (bonus action): '+parts.join('; ')+'.';ev.push('Mass Healing Word on '+aids.map(id=>f3HeroName(c,id)).join(', '));break}
    case 'Revivify':{const id=aids[0],s=f13HSt(c,id);st.gp=(st.gp||0)-300;s.death={s:0,f:0,stable:false,dead:false};s.hp=1;s.cond=s.cond.filter(x=>x!=='unconscious');delete s.diedR;delete s.diedFresh;
      t+=' on '+f3HeroName(c,id)+': they come back to life with 1 HP. The diamonds (300 gp of your money) are used up ('+st.gp+' gp left).';ev.push('Revivify: '+f3HeroName(c,id)+' lives again');break}
    case 'Beacon of Hope':{aids.forEach(id=>{f3HFx(c,id).beacon13=me;link(id,'beacon13')});t+=' on '+aids.map(id=>f13Nm(c,id)).join(', ')+': advantage on Wisdom saves and death saves, and healing gives them the most HP possible.';ev.push('Beacon of Hope on '+aids.map(id=>f3HeroName(c,id)).join(', '));break}
    case 'Protection from Energy':{const id=aids[0],ty=o.opt||'fire';f3HFx(c,id).pfe13={by:me,t:ty};link(id,'pfe13');t+=' on '+f13Nm(c,id)+': resistance to '+ty+' damage (half damage).';ev.push('Protection from Energy ('+ty+') on '+f3HeroName(c,id));break}
    case 'Remove Curse':{
      if(foes.length){const f=foes[0],L=[];if(f.fx.curse13){f13Off(c,f,'curse13','Remove Curse');L.push('Bestow Curse')}if(f.fx.hexed){delete f.fx.hexed;L.push('Hex')}t+=' on '+f.name+': '+(L.length?L.join(' and ')+' end'+(L.length>1?'':'s')+'.':'there is no curse on it.')}
      else{const id=aids[0];t+=' on '+f13Nm(c,id)+': there is no curse on '+(id===me?'you':'them')+' (enemies in the app do not curse heroes yet).'}
      ev.push('Remove Curse');break}
    case 'Dispel Magic':t+=f13Dispel(c,foes[0]||null,aids[0]||null,A);ev.push('Dispel Magic');break;
  }
  if(concEnd)t+=concEnd;cbLog(c,t);ev.forEach(e=>cbEv(c,e));if(pbCb(c)){pbSyncAll(c);pbWatch(c)}return '';
}
function f13HFxAny(c,id,k){const fx=c.combat?f3HFx(c,id):null;return !!(fx&&fx[k])}
/* Vampiric Touch: one melee spell attack; half the necrotic damage heals the caster */
function f13VtStrike(c,f,d){const S2=cbSpellStats(c,{}),ex=c.combat.map?cbSpellEx(c,f,{name:'Vampiric Touch',k:'atk',r:'melee'}):null,h=cbPcHit(c,f,S2.atk,false,'normal',ex);let t=' at '+f.name+': melee spell attack '+h.txt;
  if(h.hit){const r=cbRoll(d,h.crit),hp0=f.hp;t+='. Damage '+r.text+' = '+r.total+' necrotic'+cbFoeDamage(c,f,r.total,'necrotic',{crit:h.crit,byPc:true});const heal=Math.floor(r.total/2),got=cbHealPc(c,heal);t+='. You regain '+got+' HP (half of '+r.total+', '+c.state.hp+'/'+c.state.hpMax+')'}
  return t}
function f13VtWhy(c,f){const cb=c.combat;if(!cb.fx.vtouch13)return 'Not active.';if(!cbCanAct(c))return 'You cannot act right now.';if(cb.pc.act)return 'Action already used';if(!f||!cbActive(f))return 'Pick an enemy.';if(mapD(c,'pc',f.id)>5)return f.name+' is out of reach (5 ft).';return ''}
/* Revivify: dead, within 1 minute (10 rounds) */
function f13RevWhy(c,id){const s=f13HSt(c,id),nm=f3HeroName(c,id);if(!s)return 'Nobody to revive.';if(!pbDead(s))return f13Cap(nm)+' is not dead'+(s.hp===0?' (only down: healing works)':'')+'.';
  if(c.combat){if(s.diedR==null)return f13Cap(nm)+' died too long ago.';if(c.combat.round-s.diedR>10)return f13Cap(nm)+' died more than 1 minute (10 rounds) ago.'}
  else if(!s.diedFresh||s.diedLeft>10)return f13Cap(nm)+' died more than 1 minute ago.';
  return ''}
/* Dispel Magic: everything the app tracks from spells, on one enemy, one hero, or one area */
const F13_FOE_SPELL=['held','blind2','deaf2','enfeebled','heated','heatDis','reduced','acid4','faerie','bane','hexed','entangled','laugh','charmed','commanded','mocked','guided','trueStrike','asleep','webbed','calmed','enthr','levit','sugg','cspray','witch'].concat(F13_FOE);
function f13Dispel(c,f,id,A){const cb=c.combat,L=[];
  if(f){F13_FOE_SPELL.forEach(k=>{if(!f.fx[k])return;L.push(FX_SPELL[k]||(EFX[k]||{}).n||k);
      if(k==='held')cbDelCond(f,'paralyzed');if(k==='blind2'||k==='cspray')cbDelCond(f,'blinded');if(k==='entangled'||k==='webbed')cbDelCond(f,'restrained');if(k==='laugh'){cbDelCond(f,'incapacitated');cbDelCond(f,'prone')}if(k==='charmed')cbDelCond(f,'charmed');if(k==='asleep'){cbDelCond(f,'unconscious')}
      if(k==='levit'){const x=f10Off(c,f,'levit','Dispel Magic');if(x)L.push('('+x+')');return}if(F13_FOE.includes(k)){f13Off(c,f,k,'Dispel Magic');return}const FR=fxRecs(f);if(FR[k])FR[k].why='Dispel Magic';delete f.fx[k]});
    return ' on '+f.name+': '+(L.length?L.join(', ')+' end'+(L.length>1?'':'s')+'.':'no spell is on it.')}
  if(id){const fx=f3HFx(c,id),links=f3Links(c).filter(x=>x.to===id);links.forEach(x=>{L.push((EFX[x.k]||{n:x.k}).n);f3Unlink(c,x,'Dispel Magic')});cb.links=f3Links(c).filter(x=>x.to!==id);
    ['blur','pwt','fblade','mirror','blink13','ethereal13','vtouch13','bless','shieldOfFaith','heroism','protEvil','expRetreat','sanctuary','shillelagh'].forEach(k=>{if(fx[k]){L.push((EFX[k]||{n:k}).n||k);delete fx[k]}});
    f3HeroArea(c,id,()=>{if(c.state.mageArmor){c.state.mageArmor=false;L.push('Mage Armor')}});
    return ' on '+f13Nm(c,id)+': '+(L.length?[...new Set(L)].join(', ')+' end.':'no spell is on '+(id===f3Me(c)?'you':'them')+'.')}
  if(A){const zs=f3Zones(c).filter(z=>z.cells.includes(A.key));zs.forEach(z=>{L.push(F3_ZN[z.k]||z.k);cb.map.zones=cb.map.zones.filter(q=>q!==z);
      if(z.conc&&z.by!=null){const run=()=>{if(c.combat.conc){const t=cbEndConc(c,'Dispel Magic ended it');if(t)L.push(t.trim())}};if(z.by===f3Me(c)||z.by==='_'||!pbCb(c))run();else pbWith(c,z.by,run)}});
    return ' on '+mapName(A.pt.x,A.pt.y)+': '+L.join('; ')+' ends.'}
  return '.'}

/* ---------- effects: chips, popups, begins / ends lines ---------- */
Object.assign(EFX,{
 feared13:{n:'Fear',k:'cond',ico:'fx_fear',sum:'Terror drives it away.',chg:()=>['Frightened: it spends its turns dashing away from the caster','It saves again at the end of a turn when it cannot see the caster'],d:{t:'conc'},end:'It saves, or the caster’s concentration ends.',rule:'Fear, 3rd level, concentration, up to 1 minute (SRD 5.1).'},
 slowed13:{n:'Slow',k:'harm',ico:'down',sum:'Its movements are sluggish.',chg:()=>['Half speed, −2 AC and −2 to Dexterity saves','No reactions; only a limited action','A Wisdom save at the end of each of its turns ends it'],d:{t:'conc'},end:'It saves, or the caster’s concentration ends.',rule:'Slow, 3rd level, concentration, up to 1 minute (SRD 5.1).'},
 hpat13:{n:'Hypnotic Pattern',k:'cond',ico:'fx_stars',sum:'It stares at the colours, lost.',chg:()=>['Charmed and incapacitated: it cannot act; speed 0','It ends if it takes damage'],d:{t:'conc'},end:'It takes damage, or the caster’s concentration ends.',rule:'Hypnotic Pattern, 3rd level, concentration, up to 1 minute (SRD 5.1).'},
 curse13:{n:'Bestow Curse',k:'harm',ico:'fx_curse',sum:'A curse clings to it.',chg:f=>{const v=f&&f.fx&&f.fx.curse13;return [v?{wis:'Disadvantage on Wisdom saves',dex:'Disadvantage on Dexterity saves',con:'Disadvantage on Constitution saves',str:'Disadvantage on Strength saves',atk:'Disadvantage on its attacks against the caster',act:'A Wisdom save at the start of each turn or it loses its action',dmg:'The caster’s attacks and spells deal 1d8 more necrotic'}[v.opt]:'A curse']},d:{t:'conc'},end:'Remove Curse, Dispel Magic, or the caster’s concentration ends.',rule:'Bestow Curse, 3rd level, concentration, up to 1 minute (SRD 5.1).'},
 haste13:{n:'Haste',k:'help',ico:'fx_wing',sum:'You move with blinding speed.',chg:()=>['Speed doubled, +2 AC, advantage on Dexterity saves','One extra action each turn: one weapon attack, Dash or Disengage (Features → Haste)','When it ends you cannot move or act until after your next turn'],d:{t:'conc'},end:'The caster’s concentration ends.',rule:'Haste, 3rd level, concentration, up to 1 minute (SRD 5.1).'},
 leth13:{n:'Haste wears off',k:'harm',ico:'fx_tired',sum:'A wave of lethargy follows the haste.',chg:()=>['You cannot move or take actions until after your next turn'],d:{t:'removed'},end:'The end of your next turn.',rule:'Haste, 3rd level (SRD 5.1).'},
 beacon13:{n:'Beacon of Hope',k:'help',ico:'fx_sun',sum:'Hope shines through you.',chg:()=>['Advantage on Wisdom saves and death saves','Healing gives you the most hit points possible'],d:{t:'conc'},end:'The caster’s concentration ends.',rule:'Beacon of Hope, 3rd level, concentration, up to 1 minute (SRD 5.1).'},
 pfe13:{n:'Protection from Energy',k:'help',ico:'fx_ward',sum:'A ward shields you from one kind of energy.',chg:c=>{const v=c&&c.combat&&c.combat.fx.pfe13;return ['Half damage from '+(v?v.t:'one damage type')]},d:{t:'conc'},end:'The caster’s concentration ends.',rule:'Protection from Energy, 3rd level, concentration, up to 1 hour (SRD 5.1).'},
 blink13:{n:'Blink',k:'help',ico:'fx_ghost',sum:'You flicker between planes.',chg:()=>['At the end of each of your turns, a d20: 11 or more and you vanish until your next turn'],d:{t:'rounds',n:10},end:'1 minute passes.',rule:'Blink, 3rd level, 1 minute (SRD 5.1).'},
 ethereal13:{n:'On the Ethereal Plane',k:'help',ico:'fx_ghost',sum:'You have vanished from this world for a moment.',chg:()=>['Enemies cannot attack or affect you until the start of your next turn'],d:{t:'startNext'},end:'The start of your next turn.',rule:'Blink, 3rd level (SRD 5.1).'},
 hpatMe13:{n:'Hypnotic Pattern',k:'cond',ico:'fx_stars',sum:'You are lost in the colours.',chg:()=>['Charmed and incapacitated: you cannot act','It ends if you take damage or an ally shakes you awake (their action)'],d:{t:'conc'},end:'Damage, an ally’s action, or the caster’s concentration ends.',rule:'Hypnotic Pattern, 3rd level (SRD 5.1).'},
 fearMe13:{n:'Fear',k:'cond',ico:'fx_fear',sum:'Dread grips you.',chg:()=>['Frightened (disadvantage on attacks and checks while the caster is in sight)','The app does not force heroes to run away'],d:{t:'conc'},end:'The caster’s concentration ends.',rule:'Fear, 3rd level (SRD 5.1).'},
 vtouch13:{n:'Vampiric Touch',k:'help',ico:'fx_drop',sum:'Your touch drains life.',chg:()=>['Action: melee spell attack, the damage heals you by half (Features → Vampiric Touch)'],d:{t:'conc'},end:'Your concentration ends.',rule:'Vampiric Touch, 3rd level, concentration, up to 1 minute (SRD 5.1).'}
});
FX_FOE_FX.push(...F13_FOE);FX_PC_FX.push('haste13','leth13','beacon13','pfe13','blink13','ethereal13','hpatMe13','fearMe13','vtouch13');
Object.assign(FX_SPELL,{feared13:'Fear',slowed13:'Slow',hpat13:'Hypnotic Pattern',curse13:'Bestow Curse',haste13:'Haste',beacon13:'Beacon of Hope',pfe13:'Protection from Energy',blink13:'Blink',hpatMe13:'Hypnotic Pattern',fearMe13:'Fear',vtouch13:'Vampiric Touch'});

/* ---------- the rules around them ---------- */
(function(){
  const core=cbCastCore;cbCastCore=function(c,raw,tids){const info=dmSpellInfo(raw);if(info.k==='f13'&&c.combat)return f13Resolve(c,raw,tids||[]);return core.apply(this,arguments)};
  /* concentration ends: enemies lose Fear, Slow, Hypnotic Pattern and the curse; heroes their links (Haste leaves its lethargy) */
  const ec=cbEndConc;cbEndConc=function(c,why){const cb=c.combat;if(!cb||!cb.conc)return ec.apply(this,arguments);const me=f3Me(c),sp=cb.conc.spell,r=ec.apply(this,arguments);if(!c.combat)return r;
    cb.foes.forEach(f=>F13_FOE.forEach(k=>{const v=f.fx[k];if(v&&v.by===me)f13Off(c,f,k,why)}));if(sp==='Vampiric Touch'||cb.fx.vtouch13&&!c.combat.conc)delete cb.fx.vtouch13;return r};
  const ul=f3Unlink;f3Unlink=function(c,L,why){const k=L.k;ul.apply(this,arguments);if(!c.combat)return;
    const run=fn=>{if(pbCb(c)&&L.to!==c.combat.mount&&L.to!=='_')pbWith(c,L.to,fn);else fn()};
    const who=f13Nm(c,L.to),own=L.to===f3Me(c);
    if(k==='haste13')run(()=>{c.combat.fx.leth13=true;fxSync(c);cbLog(c,'Haste ends for '+who+': a wave of lethargy, so no moving or acting until after '+(own?'your':'their')+' next turn.')});
    if(k==='hpatMe13')run(()=>{c.state.cond=c.state.cond.filter(x=>x!=='charmed'&&x!=='incapacitated')});
    if(k==='fearMe13')run(()=>{c.state.cond=c.state.cond.filter(x=>x!=='frightened')})};
  /* damage */
  const fd=cbFoeDamage;cbFoeDamage=function(c,f,n,type,opt){let t=fd.apply(this,arguments);const cb=c.combat;if(!cb||!(n>0))return t;
    if(f.fx.hpat13&&cbActive(f)){f13Off(c,f,'hpat13','it took damage');t+=' (it snaps out of the Hypnotic Pattern)'}
    const cu=f.fx.curse13;if(cu&&cu.opt==='dmg'&&opt&&opt.byPc&&!F13.inCurse&&cbActive(f)&&cu.by===f3Me(c)){F13.inCurse=true;try{const d=cbRoll('1d8',false);t+='. Bestow Curse: '+d.text+' necrotic'+cbFoeDamage(c,f,d.total,'necrotic',{byPc:true})}finally{F13.inCurse=false}}
    return t};
  const pd=cbPcDamage;cbPcDamage=function(c,n,type,crit){const cb=c.combat;
    if(cb&&n>0&&cb.fx.pfe13&&cb.fx.pfe13.t===type){const h=Math.floor(n/2);const t=' (Protection from Energy: '+type+' halved, '+n+' → '+h+')'+pd.call(this,c,h,type,crit);return t}
    const r=pd.apply(this,arguments);if(cb&&n>0&&cb.fx.hpatMe13){const L=f3Links(c).find(x=>x.k==='hpatMe13'&&x.to===f3Me(c));if(L){f3Unlink(c,L,'damage');cb.links=f3Links(c).filter(x=>x!==L)}else{delete cb.fx.hpatMe13;c.state.cond=c.state.cond.filter(x=>x!=='charmed'&&x!=='incapacitated')}return r+' (the Hypnotic Pattern breaks)'}return r};
  /* Slow: −2 AC, −2 Dexterity saves, half speed, no reactions; Bestow Curse on saves */
  const ph=cbPcHit;cbPcHit=function(c,f){if(f&&f.fx&&f.fx.slowed13){f.ac-=2;try{const h=ph.apply(this,arguments);h.txt=h.txt.replace(/vs AC (\d+)/,'vs AC $1 (Slow −2)');return h}finally{f.ac+=2}}return ph.apply(this,arguments)};
  const fs=cbFoeSave;cbFoeSave=function(c,f,ab,dc,opt){const M=MON[f.key];let o=opt;const cu=f.fx&&f.fx.curse13;if(cu&&cu.opt===ab)o=Object.assign({},opt||{},{dis:'Bestow Curse'});
    if(ab==='dex'&&f.fx&&f.fx.slowed13){const was=M.ab.dex,ws=M.saves&&M.saves.dex;M.ab.dex-=2;if(ws!=null)M.saves.dex-=2;try{const r=fs.call(this,c,f,ab,dc,o);r.text+=' (Slow −2)';return r}finally{M.ab.dex=was;if(ws!=null)M.saves.dex=ws}}
    return fs.call(this,c,f,ab,dc,o)};
  const oa=cbMapFoeCanOA;cbMapFoeCanOA=function(c,f){if(f.fx.slowed13||f.fx.hpat13)return false;return oa.apply(this,arguments)};
  const pk=pbPickTarget;pbPickTarget=function(c,f,plan){const cb=c.combat;
    if(f.fx.feared13&&cb.hs&&cb.hs[f.fx.feared13.by]&&!pbDead(pbSt(c,f.fx.feared13.by))){delete cb.targets[f.id];return f.fx.feared13.by}
    const id=pk.apply(this,arguments);if(id&&cb.hs&&cb.hs[id]&&cb.hs[id].fx&&cb.hs[id].fx.ethereal13){const alt=pbFighters(c).filter(h=>h!==id&&!pbDead(pbSt(c,h))&&pbSt(c,h).hp>0&&!(cb.hs[h].fx||{}).ethereal13);if(alt.length)return alt[0]}return id};
  const ft=cbFoeTurn;cbFoeTurn=function(c,f){const cb=c.combat;
    if(!cb||!cbActive(f)||cbHelpless(f))return ft.apply(this,arguments);
    if(f.fx.feared13){cb.plans[f.id]={action:'dash',move:'retreat',text:''};cbLog(c,'Fear: '+f.name+' is frightened and dashes away from '+f13Nm(c,f.fx.feared13.by)+'.')}
    const cu=f.fx.curse13;if(cu&&cu.opt==='act'){const s=cbFoeSave(c,f,'wis',cu.dc,null);cbLog(c,'Bestow Curse, start of its turn: '+s.text+(s.ok?'.':': it loses its action.'));if(!s.ok)cb.plans[f.id]={action:'hold',move:(cb.plans[f.id]||{}).move||'advance',text:''}}
    if(f.fx.slowed13){const M=MON[f.key],sp=M.speed,fl=M.fly;M.speed=Math.floor(sp/2);if(fl)M.fly=Math.floor(fl/2);try{return ft.apply(this,arguments)}finally{M.speed=sp;if(fl)M.fly=fl;f.react=true}}
    return ft.apply(this,arguments)};
  /* the end of an enemy's turn: Slow repeats its save; Fear repeats when it cannot see the caster */
  const fe=cbFoeEnd;cbFoeEnd=function(c,f){const cb=c.combat;if(cb&&cbActive(f)&&f._f13r!==cb.round){f._f13r=cb.round;
      const sl=f.fx.slowed13;if(sl){const s=cbFoeSave(c,f,'wis',sl.dc,null);cbLog(c,'End of its turn, Slow: '+s.text+(s.ok?'. It is no longer slowed.':'.'));if(s.ok)f13Off(c,f,'slowed13','it saved')}
      const fr=f.fx.feared13;if(fr&&cb.map){const P=f3HeroPos(c,fr.by),cv=mapCoverAt(cb.map,{x:P.x,y:P.y,alt:0},{x:f.x,y:f.y,alt:f.alt||0}),hid=cv.lvl===3||f3InFog(c,f)||f3InFog(c,P);
        if(hid){const s=cbFoeSave(c,f,'wis',fr.dc,null);cbLog(c,'End of its turn, Fear (it cannot see '+f13Nm(c,fr.by)+'): '+s.text+(s.ok?'. It is no longer frightened.':'.'));if(s.ok)f13Off(c,f,'feared13','it saved')}}}
    return fe.apply(this,arguments)};
  /* Haste: AC, speed, Dexterity saves; Beacon of Hope: Wisdom and death saves */
  const ac=cbAC;cbAC=function(c){let a=ac.apply(this,arguments);if(c.combat&&c.combat.fx.haste13)a+=2;return a};
  const sp=cbSpeed;cbSpeed=function(c){let s=sp.apply(this,arguments);if(c.combat&&c.combat.fx.haste13)s*=2;return s};
  const ml=cbMoveLeft;cbMoveLeft=function(c){if(c.combat&&c.combat.pc.leth13)return 0;return ml.apply(this,arguments)};
  const rm=dmRollMath;dmRollMath=function(c,q){const m=rm.apply(this,arguments);try{const fx=c.combat&&c.combat.fx;if(fx){if(fx.haste13&&q.kind==='save'&&q.ab==='dex')m.adv.push('Haste');
      if(fx.beacon13&&(q.kind==='death'||(q.kind==='save'&&q.ab==='wis')))m.adv.push('Beacon of Hope');m.mode=m.adv.length&&m.dis.length?'normal':m.adv.length?'adv':m.dis.length?'dis':'normal'}}catch(e){}return m};
  /* healing under Beacon of Hope gives the most possible */
  const rl=cbRoll;cbRoll=function(expr,crit,opt){if(F13.maxHeal){F13.maxHeal=false;const m=String(expr).replace(/\s+/g,'').match(/^(\d+)d(\d+)([+-]\d+)?$/);if(m){const n=+m[1]*+m[2]+(m[3]?+m[3]:0);return {total:n,text:expr+' at its maximum (Beacon of Hope) '+n}}}return rl.apply(this,arguments)};
  const ha=pbHealAlly;pbHealAlly=function(c,raw,to){F13.maxHeal=!!(c.combat&&f13HFxAny(c,to,'beacon13'));try{return ha.apply(this,arguments)}finally{F13.maxHeal=false}};
  const core2=cbCastCore;cbCastCore=function(c,raw){const i=dmSpellInfo(raw);if(c&&c.combat&&i.k==='heal'&&c.combat.fx.beacon13&&!PBX.healTo){F13.maxHeal=true;try{return core2.apply(this,arguments)}finally{F13.maxHeal=false}}return core2.apply(this,arguments)};
  /* a hero's turn starts: lethargy, Blink returns; ends: Blink rolls */
  const ts=fxPcTurnStart;fxPcTurnStart=function(c){const cb=c.combat;if(cb){const fx=cb.fx;
      if(fx.ethereal13){delete fx.ethereal13;cbLog(c,'Blink: '+f13Cap(f13Who(c))+' return'+(pbCb(c)?'s':'')+' from the Ethereal Plane.')}}
    const r=ts.apply(this,arguments);if(cb&&cb.fx.leth13)cbLog(c,'Haste has worn off: '+f13Cap(f13Who(c))+' cannot move or act this turn.');return r};
  const fr0=cbFresh;cbFresh=function(c){const o=fr0.apply(this,arguments);if(c.combat&&c.combat.fx.leth13){o.act=true;o.bonus=true;o.leth13=true}return o};
  const et=cbEndTurn;cbEndTurn=function(c){const cb=c&&c.combat;if(cb&&cb.fx.blink13&&c.state.hp>0){const B=cb.fx.blink13,d=dmDie(20);B.left--;
      if(d>=11){cb.fx.ethereal13=true;cbLog(c,'Blink: d20 ['+d+'] → '+f13Cap(f13Who(c))+' vanish'+(pbCb(c)?'es':'')+' into the Ethereal Plane until the start of the next turn.')}else cbLog(c,'Blink: d20 ['+d+'] → no blink this turn.');
      if(B.left<=0){delete cb.fx.blink13;cbLog(c,'Blink ends (1 minute has passed).')}}
    if(cb&&cb.pc.leth13){delete cb.pc.leth13;delete cb.fx.leth13;fxSync(c)}return et.apply(this,arguments)};
  /* enemies cannot attack a hero on the Ethereal Plane */
  const fa=cbFoeAttack;cbFoeAttack=function(c,f){if(c.combat&&c.combat.fx.ethereal13){cbLog(c,f.name+' cannot find '+f13Who(c)+': '+(pbCb(c)?'they are':'you are')+' on the Ethereal Plane (Blink).');return cbFoeEnd(c,f)}return fa.apply(this,arguments)};
  const ap=cbMapFoeAtkPick;cbMapFoeAtkPick=function(c,f){const r=ap.apply(this,arguments),cu=f.fx&&f.fx.curse13;if(r&&!r.err&&cu&&cu.opt==='atk'&&cu.by===f3Me(c))r.dis.push('Bestow Curse');return r};
  /* death: remember when, for Revivify */
  const fs2=fxSync;fxSync=function(c){const r=fs2.apply(this,arguments);try{if(c&&c.combat)(pbOn(c)?pbIds(c):['_']).forEach(id=>{const s=f13HSt(c,id);if(s&&pbDead(s)&&s.diedR==null)s.diedR=c.combat.round})}catch(e){}return r};
  const fin=cbFinish;cbFinish=function(c){const cb=c.combat;if(cb)(pbOn(c)?pbIds(c):['_']).forEach(id=>{const s=f13HSt(c,id);if(s&&pbDead(s)){if(s.diedR==null)s.diedR=cb.round;s.diedLeft=cb.round-s.diedR;s.diedFresh=true}});return fin.apply(this,arguments)};
  const sd=dmSend;dmSend=function(){const c=DM.cur;try{if(c)(pbOn(c)?pbIds(c):['_']).forEach(id=>{const s=f13HSt(c,id);if(s)s.diedFresh=false})}catch(e){}return sd.apply(this,arguments)};
})();

/* ---------- Features: Vampiric Touch again, Haste's extra action, shaking an ally awake ---------- */
(function(){
  const ba=cbBonusAttacks;cbBonusAttacks=function(c){const out=ba.apply(this,arguments),cb=c.combat;if(cb&&cb.fx.haste13&&!cb.pc.h13&&(F2.ui||F13.kind)){const ws=(c.character.attacks||[]).map(a=>a.name);if(ws.length)out.push({kind:'haste13',label:'Haste attack',weapons:ws})}return out};
  const bp=cbPanelHTML;cbPanelHTML=function(c){let h=bp.apply(this,arguments);const U=DM.cui||{};if(U.mode==='bonus'&&U.kind==='haste13')h=h.replace(/<b>[^<]*\(bonus action\)<\/b>/,'<b>Haste: one weapon attack (extra action)</b>');return h};
  const at=cbAttack;cbAttack=function(c,name,tid,sit,kind){const cb=c&&c.combat;if(!cb||kind!=='haste13')return at.apply(this,arguments);const pc=cb.pc;
    if(!cb.fx.haste13)return 'Haste is not active.';if(pc.h13)return 'You already used the Haste action this turn.';
    const was={act:pc.act,aa:pc.attackAction,aw:pc.attackWith,xa:pc.xa};pc.act=false;const wl=F2.relabel;F2.relabel='Haste action:';let r;
    try{r=at.call(this,c,name,tid,sit,'action')}finally{F2.relabel=wl;pc.act=was.act;pc.attackAction=was.aa;pc.attackWith=was.aw;pc.xa=was.xa}
    if(!r)pc.h13=true;return r};
  const bl=f2List;f2List=function(c){const L=bl.apply(this,arguments),cb=c.combat,pc=cb.pc,can=cbCanAct(c);
    const add=(k,name,cost,uses,sub,why,extra)=>L.push(Object.assign({k,name,cost,uses,sub,why:can?why:(why||'You cannot act right now')},extra||{}));
    if(cb.fx.vtouch13)cb.foes.filter(f=>cbActive(f)&&cb.map&&mapD(c,'pc',f.id)<=5).forEach(f=>add('vt13:'+f.id,'Vampiric Touch: '+f.name,'Action','','Melee spell attack, '+cb.fx.vtouch13.d+' necrotic; you heal half.',f13VtWhy(c,f)));
    if(cb.fx.haste13){const used=pc.h13?'Haste action already used this turn':'';
      add('h13atk','Haste: one weapon attack','Haste action','','One weapon attack (not Extra Attack).',used,{bonusatk:'haste13'});
      add('h13dash','Haste: Dash','Haste action','','+'+cbSpeed(c)+' ft of movement this turn.',used);add('h13dis','Haste: Disengage','Haste action','','Move without opportunity attacks this turn.',used)}
    if(pbCb(c))pbFighters(c).filter(id=>id!==cb.mount&&cb.hs[id]&&(cb.hs[id].fx||{}).hpatMe13&&mapDist(mapTok(c,'pc'),mapTok(c,id))<=5).forEach(id=>add('shake13:'+id,'Shake '+pbName(c,id)+' awake','Action','','End the Hypnotic Pattern on them.',pc.act?'Action already used':''));
    return L};
  const bu=f2Use;f2Use=function(c,k,ds){const cb=c.combat,pc=cb&&cb.pc;
    if(/^vt13:/.test(k)){const f=cbFoe(c,k.slice(5)),e=f13VtWhy(c,f);if(e)return e;pc.act=true;cbLog(c,'Vampiric Touch (action)'+f13VtStrike(c,f,cb.fx.vtouch13.d));cbEv(c,'Vampiric Touch on '+f.name);return ''}
    if(k==='h13dash'||k==='h13dis'){if(!cb.fx.haste13)return 'Haste is not active.';if(pc.h13)return 'You already used the Haste action this turn.';pc.h13=true;if(k==='h13dash'){pc.dash+=cbSpeed(c);cbLog(c,'Haste action: Dash (+'+cbSpeed(c)+' ft).')}else{pc.disengage=true;cbLog(c,'Haste action: Disengage.')}return ''}
    if(/^shake13:/.test(k)){const id=k.slice(8);if(pc.act)return 'Action already used';const L=f3Links(c).find(x=>x.k==='hpatMe13'&&x.to===id);pc.act=true;if(L){f3Unlink(c,L,'shaken awake');cb.links=f3Links(c).filter(x=>x!==L)}else pbWith(c,id,()=>{delete c.combat.fx.hpatMe13;c.state.cond=c.state.cond.filter(x=>x!=='charmed'&&x!=='incapacitated')});cbLog(c,'You shake '+pbName(c,id)+' awake: the Hypnotic Pattern ends for them.');return ''}
    return bu.apply(this,arguments)};
  /* the Haste action is fresh each turn */
  const fr=cbFresh;cbFresh=function(c){const o=fr.apply(this,arguments);if(c.combat&&c.combat.fx.haste13)o.h13=false;return o};
})();

/* ---------- the cast card: choices; the 3rd-level group in the cast list; the Spells tab; the Prepare screen ---------- */
(function(){
  const ph=f3PanelHTML;f3PanelHTML=function(c){let h=ph.apply(this,arguments);const U=DM.cui||{};if(!U.spell)return h;const i=f3Info(U.spell,U.lv),S=f3S(i.name);if(i.k!=='f13')return h;let x='';
    if(S.opts)x+='<div class="chips f4opt" role="group" aria-label="Choose"><span class="small muted">'+(i.name==='Protection from Energy'?'Damage type:':i.name==='Bestow Curse'?'Curse:':'Target:')+'</span>'+S.opts.map(o=>'<button type="button" class="chip" data-act="popxf4opt" data-v="'+o[0]+'" aria-pressed="'+(U.opt===o[0])+'">'+esc(o[1])+'</button>').join('')+'</div>';
    if(i.name==='Revivify'){const dead=f13All(c).filter(id=>id!==f3Me(c)&&pbDead(f13HSt(c,id)));x+='<div class="chips" role="group" aria-label="Fallen allies"><span class="small muted">Fallen:</span>'+(dead.length?dead.map(id=>{const w=f13RevWhy(c,id);return '<button type="button" class="chip" data-act="popxf13rev" data-id="'+esc(id)+'" aria-pressed="'+((U.aids||[]).includes(id))+'"'+(w?' disabled title="'+esc(w)+'"':'')+'>'+esc(pbName(c,id))+(w?' <span class="muted">('+esc(w)+')</span>':'')+'</button>'}).join(''):'<span class="small muted">No ally has died.</span>')+'</div>'}
    if(i.name==='Dispel Magic'&&U.opt==='zone')x+='<p class="small muted">Tap a square with a spell area or token on the map.</p>';
    return x?h.replace('<div class="chips"><button type="button" class="btn primary" data-act="cbgo"',x+'<div class="chips"><button type="button" class="btn primary" data-act="cbgo"'):h};
  const px=pxsAct;pxsAct=function(a,ds){const c=DM.cur,U=DM.cui||{};
    if(a==='popxf13rev'){U.aids=[ds.id];render(false);return}
    if(a==='popxf4opt'&&U.spell&&['Dispel Magic','Remove Curse'].includes(f3Base(U.spell))){U.opt=ds.v;U.targets=[];U.aids=ds.v==='ally'?[f3Me(c)]:[];U.area=null;render(false);return}
    if(a==='popxlvcast3'){if(!c||c.combat||DM.busy)return;DM.draft='I cast '+ds.s+' (3rd level).';VIS.focusIn=true;VIS.drawer=false;popClose({now:true});render(false);return}
    if(a==='popxf13revout'){const e=f13ReviveOut(c,ds.by,ds.id);if(e)DM.err=e;popClose({now:true});dmSave();render(false);return}
    return px.apply(this,arguments)};
  /* default target choice for the "choose" spells */
  const pk=f3Pick;f3Pick=function(c,raw){pk.apply(this,arguments);const U=DM.cui,n=dmSpellInfo(raw).name;if(n==='Revivify')U.aids=[];if(n==='Dispel Magic')U.opt='foe';if(n==='Remove Curse'){U.opt='ally';U.aids=[f3Me(c)]}};
  /* the cast list: a 3rd-level group */
  const cp=f3CastPop;f3CastPop=function(c){const r=cp.apply(this,arguments);try{const sp=c.character.spellcasting,list=(sp&&sp.thirdLevelSpells)||[];if(!list.length)return r;const box=document.querySelector('#ddpop .f3castpop .f3pop');if(!box||box.querySelector('.f13grp'))return r;
      const cb=c.combat,row=s=>{const i=dmSpellInfo(s.name),S=f3S(i.name),cat=S.cat||'utility';if(F3V.flt!=='all'&&cat!==F3V.flt)return '';let why=s.prepared===false?'Not prepared today':f3Why(c,s.name);const note=!why&&(i.conc||S.conc)&&cb.conc?'Ends your concentration on '+cb.conc.spell+'.':'';
        return '<button type="button" class="pxqp f3sp'+(cat==='utility'?' util':'')+'" data-act="popxf3pick" data-s="'+esc(s.name)+'"'+(why?' disabled':'')+'><b>'+esc(i.name)+(S.st==='narr'?' <em class="f3nar">story</em>':S.st==='no'?' <em class="f3nar">not yet</em>':'')+'</b><span class="f3meta">'+esc(f3Meta(c,s.name))+'</span><span>'+esc(why||S.sum||'')+'</span>'+(note?'<span class="f3warn">'+esc(note)+'</span>':'')+'</button>'};
      const rows=list.map(row).join('');if(!rows)return r;const html='<h4 class="f2h f13grp">3rd level</h4><div class="pxqps">'+rows+'</div>';
      const empty=box.querySelector('p.small.muted:last-child');const grp=box.querySelectorAll('.pxqps');if(grp.length)grp[grp.length-1].insertAdjacentHTML('afterend',html);else box.insertAdjacentHTML('beforeend',html);
      if(empty&&/No .*spells/.test(empty.textContent))empty.remove()}catch(e){console.error(e)}return r};
  /* the Spells tab: 3rd-level spells */
  const bsp=visSpellsBody;visSpellsBody=function(c){let h=bsp.apply(this,arguments);try{const sp=c.character.spellcasting,st=c.state;const list=(sp&&sp.thirdLevelSpells)||[];if(!list.length)return h;
      const ok3=(st.slots3&&st.slots3.used<st.slots3.max)||(st.slots&&st.slots.pact&&(st.slots.lvl||1)>=3&&st.slots.used<st.slots.max);
      const row=s=>{const S=f3S(s.name),d=LV_SPD[s.name];let why=c.combat?(s.prepared===false?'Not prepared today':f3Why(c,s.name)):s.prepared===false?'Not prepared today':!ok3?'No 3rd-level slots left':s.name==='Revivify'?'':DM.busy||DM.ai!=='on'?'The Dungeon Master is busy':'';
        const act=c.combat?'cbcast':s.name==='Revivify'?'popxf13revpick':'popxlvcast3';
        return visRow('sp3:'+s.name,'<span class="rn"><b>'+esc(s.name)+'</b>'+(s.always?' <span class="lvtag">always prepared</span>':'')+(S.st==='no'?' <span class="lvtag">not yet in fights</span>':S.st==='narr'?' <span class="lvtag">story</span>':'')+'</span><span class="vv">3rd level</span>',esc(S.sum||(d?d[1]:''))+(why?' <span class="warn small">('+esc(why)+')</span>':''),'<button type="button" class="btn sm cast" data-act="'+act+'" data-s="'+esc(s.name)+'"'+(why?' disabled':'')+'>Cast</button>')};
      const inv=[['Mire the Mind','Slow','mire'],['Sign of Ill Omen','Bestow Curse','omen']].filter(x=>list.some(s=>s.inv===x[0])).map(x=>visRow('f13'+x[2],'<span class="rn"><b>'+x[0]+'</b></span><span class="vv">'+(dmFeat(c)[x[2]]===false?'used':'ready')+'</span>',x[1]+' once with a warlock slot, then not again until a long rest.',''));
      return h+'<h4>3rd-level spells</h4>'+list.map(row).join('')+inv.join('')}catch(e){return h}};
  const px2=pxsAct;pxsAct=function(a,ds){const c=DM.cur;if(a==='popxf13revpick'&&c&&!c.combat){f13RevPop(c);return}return px2.apply(this,arguments)};
})();
/* Revivify outside a fight (right after it, before time passes) */
function f13ReviveOut(c,by,id){return pbWith(c,by,()=>{const st=c.state;if(!(st.slots3&&st.slots3.used<st.slots3.max)&&!(st.slots&&st.slots.pact&&(st.slots.lvl||1)>=3&&st.slots.used<st.slots.max))return 'No 3rd-level slot left.';
  const w=f13RevWhy(c,id);if(w)return w;if((st.gp||0)<300)return 'Revivify needs diamonds worth 300 gp (the app takes 300 gp in their place); there is only '+(st.gp||0)+' gp.';
  if(st.slots&&st.slots.pact)st.slots.used++;else st.slots3.used++;st.gp-=300;const s=pbSt(c,id);s.death={s:0,f:0,stable:false,dead:false};s.hp=1;s.cond=s.cond.filter(x=>x!=='unconscious');delete s.diedR;delete s.diedFresh;
  dmLog('sys',pbName(c,by)+' casts Revivify (3rd-level slot) on '+pbName(c,id)+': they come back to life with 1 HP. The diamonds (300 gp) are used up.');return ''})}
function f13RevPop(c){const by=pbOn(c)?pbCurMount(c):'_';const dead=(pbOn(c)?pbIds(c):[]).filter(id=>pbDead(pbSt(c,id)));
  const b=dead.length?dead.map(id=>{const w=f13RevWhy(c,id);return '<button type="button" class="pxqp" data-act="popxf13revout" data-by="'+esc(by)+'" data-id="'+esc(id)+'"'+(w?' disabled':'')+'><b>'+esc(pbName(c,id))+'</b><span>'+esc(w||'Died '+(pbSt(c,id).diedLeft||0)+' rounds before the fight ended')+'</span></button>'}).join(''):'<p class="small muted">No ally has died.</p>';
  popOpen({title:'Revivify',body:'<div class="ddtext"><p class="small">Only right after a fight, before any time passes, for an ally who died in its last minute (10 rounds). Uses 300 gp in place of diamonds.</p><div class="pxqps">'+b+'</div></div>',foot:'',cls:'pxqpop'})}

/* ---------- Auto with rules / Auto with AI ---------- */
function f13Ready(c,n){return f4Ready(c,n)}
(function(){
  const near=(c,id,ft)=>mapDist(mapTok(c,'pc'),f3HeroPos(c,id))<=ft;
  const ar=pbAutoRules;pbAutoRules=function(c){const cb=c.combat;
    if(cb&&cb.map&&cbCanAct(c)){
      /* Revivify a fallen ally within reach (action), when the gold is there */
      const rv=f13Ready(c,'Revivify');if(rv&&!cb.pc.act&&(c.state.gp||0)>=300){const id=f13All(c).find(h=>h!==f3Me(c)&&!f13RevWhy(c,h)&&near(c,h,5));if(id)pbExec(c,{steps:[{t:'f4',raw:rv,lv:3,aids:[id]}]})}
      /* Mass Healing Word when two or more allies within 60 ft are down or under half (bonus action) */
      const mh=f13Ready(c,'Mass Healing Word');if(mh&&!cb.pc.bonus){const hurt=f3HeroIds(c).filter(h=>{const s=f13HSt(c,h);return s&&!pbDead(s)&&(s.hp===0||s.hp<s.hpMax/2)&&near(c,h,60)});if(hurt.length>=2)pbExec(c,{steps:[{t:'f4',raw:mh,lv:3,aids:hurt.slice(0,6)}]})}
      /* area spells: Fireball / Lightning Bolt on two or more enemies, no ally inside; Hypnotic Pattern or Slow on three or more (when not concentrating) */
      if(c.combat&&!cb.pc.act&&cbCanAct(c)&&!f3Trivial(c)&&f4SlotOk(c)){let done=false;
        if(!cb.conc){const hp=f13Ready(c,'Hypnotic Pattern'),b=hp&&f3BestArea(c,hp,3);if(b&&!b.heroes&&b.n>=3){pbExec(c,{steps:[{t:'f4',raw:hp,lv:3,area:b.a}]});done=true}
          if(!done){const sl=f13Ready(c,'Slow'),b2=sl&&f3BestArea(c,sl,3);if(b2&&b2.n>=3){pbExec(c,{steps:[{t:'f4',raw:sl,lv:3,area:b2.a}]});done=true}}}
        if(!done)for(const n of ['Fireball','Lightning Bolt']){const r=f13Ready(c,n),b=r&&f3BestArea(c,r,3);if(b&&!b.heroes&&b.n>=2){pbExec(c,{steps:[{t:'f4',raw:r,lv:3,area:b.a}]});break}}}
      /* shake an entranced ally awake */
      if(c.combat&&!cb.pc.act&&cbCanAct(c)&&pbCb(c)){const id=pbFighters(c).find(h=>h!==cb.mount&&(cb.hs[h].fx||{}).hpatMe13&&near(c,h,5));if(id)f2Do(c,'shake13:'+id)}
    }
    return ar.apply(this,arguments)};
  const po=pbOptions;pbOptions=function(c){let out=po.apply(this,arguments);const cb=c.combat;if(!c.character.spellcasting)return out;
    const add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};
    if(!cb.pc.act){
      [['Fireball','Dexterity save, 8d6 fire'],['Lightning Bolt','Dexterity save, 8d6 lightning'],['Hypnotic Pattern','Wisdom save or entranced'],['Slow','Wisdom save or slowed'],['Fear','Wisdom save or frightened']].forEach(([n,w])=>{const r=f13Ready(c,n);if(!r)return;const b=f3BestArea(c,r,3);if(!b||!b.n)return;
        add([{t:'f4',raw:r,lv:3,area:b.a}],'Cast '+n+': '+b.foes.map(f=>f.name).join(', ')+' ('+w+')'+(b.heroes?' and '+b.heroes+' of your allies (friendly fire!)':''))});
      const vt=f13Ready(c,'Vampiric Touch');if(vt)cb.foes.filter(f=>cbActive(f)&&cb.map&&mapD(c,'pc',f.id)<=5).slice(0,2).forEach(f=>add([{t:'f4',raw:vt,lv:3,tids:[f.id]}],'Cast Vampiric Touch on '+f.name+' (melee spell attack, heal half)'));
      const bc=f13Ready(c,'Bestow Curse');if(bc)cb.foes.filter(f=>cbActive(f)&&cb.map&&mapD(c,'pc',f.id)<=5).slice(0,1).forEach(f=>add([{t:'f4',raw:bc,lv:3,tids:[f.id],opt:'dmg'}],'Cast Bestow Curse on '+f.name+' (your attacks and spells deal +1d8 necrotic to it)'));
      const hs=f13Ready(c,'Haste');if(hs)f3HeroIds(c).filter(id=>near(c,id,30)&&!f13HFxAny(c,id,'haste13')).slice(0,2).forEach(id=>add([{t:'f4',raw:hs,lv:3,aids:[id]}],'Cast Haste on '+f13Nm(c,id)+' (when it ends they lose a turn)'));
      const bh=f13Ready(c,'Beacon of Hope');if(bh){const ids=f3HeroIds(c).filter(id=>near(c,id,30));add([{t:'f4',raw:bh,lv:3,aids:ids}],'Cast Beacon of Hope on '+ids.map(id=>f13Nm(c,id)).join(', '))}
      const rv=f13Ready(c,'Revivify');if(rv&&(c.state.gp||0)>=300)f13All(c).filter(id=>id!==f3Me(c)&&!f13RevWhy(c,id)&&near(c,id,5)).forEach(id=>add([{t:'f4',raw:rv,lv:3,aids:[id]}],'Cast Revivify on '+f3HeroName(c,id)+' (back to life with 1 HP; 300 gp)'));
      const bl=f13Ready(c,'Blink');if(bl&&!cb.fx.blink13)add([{t:'f4',raw:bl,lv:3}],'Cast Blink (half the time you vanish between your turns)');
    }
    if(!cb.pc.bonus){const mh=f13Ready(c,'Mass Healing Word');if(mh){const ids=f3HeroIds(c).filter(h=>{const s=f13HSt(c,h);return s&&!pbDead(s)&&s.hp<s.hpMax&&near(c,h,60)}).slice(0,6);if(ids.length)add([{t:'f4',raw:mh,lv:3,aids:ids}],'Cast Mass Healing Word (bonus action) on '+ids.map(id=>f13Nm(c,id)).join(', '))}}
    out=out.slice(0,44);out.forEach((o,k)=>{o.id='A'+(k+1)});return out};
})();
HELP.pbauto.h+='<p><b>3rd-level spells (Auto with rules)</b>, never in trivial fights and with a slot to spare: Revivify a fallen ally within reach who died within 1 minute (if the caster has 300 gp); Mass Healing Word (bonus action) when two or more allies within 60 ft are down or under half HP; when not concentrating, Hypnotic Pattern on three or more enemies with no ally inside, otherwise Slow on three or more; otherwise Fireball or Lightning Bolt on two or more enemies with no ally inside. An Auto hero shakes an entranced ally awake. Not used by Auto with rules: Fear, Vampiric Touch, Bestow Curse, Haste, Blink, Beacon of Hope, Protection from Energy, Remove Curse, Dispel Magic. Auto with AI can choose most of them.</p>';

/* ---------- the Dungeon Master is told ---------- */
function f13DMText(c){const cb=c.combat;if(!cb)return '';const L=[];
  cb.foes.filter(cbActive).forEach(f=>{if(f.fx.feared13)L.push(f.name+' is frightened by Fear and must flee');if(f.fx.slowed13)L.push(f.name+' is slowed');if(f.fx.hpat13)L.push(f.name+' is entranced by Hypnotic Pattern and cannot act');if(f.fx.curse13)L.push(f.name+' is cursed ('+f.fx.curse13.opt+')')});
  f13All(c).forEach(id=>{const fx=f3HFx(c,id),nm=f3HeroName(c,id);if(fx.haste13)L.push(nm+' is hasted');if(fx.leth13)L.push(nm+' is lethargic after Haste (loses the next turn)');if(fx.beacon13)L.push(nm+' has Beacon of Hope');if(fx.pfe13)L.push(nm+' resists '+fx.pfe13.t);if(fx.blink13)L.push(nm+' is blinking'+(fx.ethereal13?' (on the Ethereal Plane now)':''));if(fx.hpatMe13)L.push(nm+' is entranced (Hypnotic Pattern)');
    const s=f13HSt(c,id);if(s&&pbDead(s)&&s.diedR!=null)L.push(nm+' died in round '+s.diedR+' (Revivify works until round '+(s.diedR+10)+')')});
  return L.length?'\n3RD-LEVEL SPELL EFFECTS (tracked by the app; never change them): '+L.join('; '):''}
(function(){const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);const x=f13DMText(c);return x?(t||'')+x:t}})();
