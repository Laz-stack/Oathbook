/* ===== LEVELING part 1: SRD 5.1 data for levels 2 and 3 (one subclass per class) =====
   status of a feature: 'auto' = the app applies it; 'listed' = rules text only, nothing for the app to track (the DM uses it in the story);
   'next' = needs a new combat action or a rules-engine change, coming in the next part (shown with a "manual for now" tag) */
const LV_XP=[0,0,300,900,2700,6500];
const LV_MAX=5;
const LV_FULL={1:[2,0],2:[3,0],3:[4,2],4:[4,3],5:[4,3,2]},LV_HALF={1:[0,0],2:[2,0],3:[3,0],4:[3,0],5:[4,2]},LV_PACT={1:{n:1,lv:1},2:{n:2,lv:1},3:{n:2,lv:2},4:{n:2,lv:2},5:{n:2,lv:3}};
const LV_KIND={bard:'full',cleric:'full',druid:'full',sorcerer:'full',wizard:'full',paladin:'half',ranger:'half',warlock:'pact'};
const LV_KNOWN={bard:{1:4,2:5,3:6,4:7,5:8},sorcerer:{1:2,2:3,3:4,4:5,5:6},warlock:{1:2,2:3,3:4,4:5,5:6},ranger:{1:0,2:2,3:3,4:3,5:4}};
const LV_SUB={barbarian:[3,'Path of the Berserker','Primal Path'],bard:[3,'College of Lore','Bard College'],cleric:[1,'Life Domain','Divine Domain'],druid:[2,'Circle of the Land','Druid Circle'],
  fighter:[3,'Champion','Martial Archetype'],monk:[3,'Way of the Open Hand','Monastic Tradition'],paladin:[3,'Oath of Devotion','Sacred Oath'],ranger:[3,'Hunter','Ranger Archetype'],
  rogue:[3,'Thief','Roguish Archetype'],sorcerer:[1,'Draconic Bloodline','Sorcerous Origin'],warlock:[1,'The Fiend','Otherworldly Patron'],wizard:[2,'School of Evocation','Arcane Tradition']};
/* class features gained at levels 2 and 3: [name, text, status] */
const LV_FEAT={
 barbarian:{2:[['Reckless Attack','When you make your first attack on your turn, you can attack recklessly: advantage on Strength melee attack rolls this turn, but attack rolls against you have advantage until your next turn.','next'],
   ['Danger Sense','Advantage on Dexterity saving throws against effects you can see, such as traps and spells, while you are not blinded, deafened or incapacitated.','auto']],
  3:[['Primal Path: Path of the Berserker','You follow the path of untamed fury.','listed'],['Frenzy','While raging you can go into a frenzy: for the rage, make one melee weapon attack as a bonus action on each of your turns. When the rage ends you suffer one level of exhaustion.','next'],
   ['Rage (3 per long rest)','You can now rage 3 times per long rest. The rage damage bonus stays +2.','auto']]},
 bard:{2:[['Jack of All Trades','Add half your proficiency bonus (rounded down, so +1) to any ability check that does not already include your proficiency bonus, initiative included.','auto'],
   ['Song of Rest (d6)','During a short rest, if you perform, friendly creatures who spend hit dice regain an extra 1d6 hit points.','next']],
  3:[['Bard College: College of Lore','You collect knowledge from every source.','listed'],['Bonus Proficiencies (Lore)','You gain proficiency with three skills of your choice.','auto'],
   ['Cutting Words','Reaction: when a creature you can see within 60 ft makes an attack roll, ability check or damage roll, spend a Bardic Inspiration die and subtract the roll from the result.','next'],
   ['Expertise','Choose two skills you are proficient in. Your proficiency bonus is doubled for checks with them.','auto']]},
 cleric:{2:[['Channel Divinity (1 per rest)','You can channel divine energy once per short or long rest.','auto'],['Channel Divinity: Turn Undead','Action: each undead that can see or hear you within 30 ft makes a Wisdom save; on a failure it is turned for 1 minute or until it takes damage.','next'],
   ['Channel Divinity: Preserve Life','Action: restore hit points equal to five times your cleric level, divided among creatures within 30 ft, no creature above half its maximum.','next']],
  3:[['Life Domain spells (3rd level)','Lesser Restoration and Spiritual Weapon are always prepared and do not count against your prepared spells.','auto']]},
 druid:{2:[['Wild Shape (2 per rest)','Action: magically turn into a beast you have seen (challenge rating 1/4 or lower, no flying or swimming speed) for up to 1 hour. Twice per short or long rest.','next'],
   ['Druid Circle: Circle of the Land','You are a keeper of ancient knowledge and rites, tied to one kind of land.','listed'],['Bonus Cantrip (Land)','You learn one more druid cantrip.','auto'],
   ['Natural Recovery','Once per long rest, during a short rest, you recover spell slots with a combined level up to half your druid level (rounded up).','auto']],
  3:[['Circle Spells','Your land grants two always-prepared 2nd-level spells that do not count against your prepared spells.','auto']]},
 fighter:{2:[['Action Surge (1 per rest)','On your turn, take one additional action. Once per short or long rest.','next']],
  3:[['Martial Archetype: Champion','You hone raw physical power to deadly perfection.','listed'],['Improved Critical','Your weapon attacks score a critical hit on a roll of 19 or 20.','next']]},
 monk:{2:[['Ki (2 points per rest)','You have ki points equal to your monk level, regained on a short or long rest. Ki save DC = 8 + proficiency bonus + Wisdom modifier.','auto'],
   ['Flurry of Blows','After you take the Attack action, spend 1 ki point to make two unarmed strikes as a bonus action.','next'],['Patient Defense','Spend 1 ki point to take the Dodge action as a bonus action.','next'],
   ['Step of the Wind','Spend 1 ki point to take the Disengage or Dash action as a bonus action; your jump distance doubles this turn.','next'],
   ['Unarmored Movement','Your speed increases by 10 ft while you wear no armor and carry no shield.','auto']],
  3:[['Monastic Tradition: Way of the Open Hand','You master martial arts techniques that push, trip and shut down foes.','listed'],
   ['Open Hand Technique','When you hit with a Flurry of Blows attack, the target must make a Dexterity save or fall prone, a Strength save or be pushed 15 ft, or lose its reactions until your next turn.','next'],
   ['Deflect Missiles','Reaction: when hit by a ranged weapon attack, reduce the damage by 1d10 + Dexterity modifier + monk level; at 0 you can catch it and spend 1 ki point to throw it back.','next'],
   ['Ki (3 points per rest)','You now have 3 ki points.','auto']]},
 paladin:{2:[['Fighting Style','You adopt a style of fighting as your specialty.','auto'],['Spellcasting (Paladin)','Charisma-based. You prepare Charisma modifier + half your paladin level (rounded down, minimum 1) paladin spells after a long rest, and have 1st-level spell slots.','auto'],
   ['Divine Smite','When you hit with a melee weapon attack, spend a spell slot to deal 2d8 extra radiant damage for a 1st-level slot (+1d8 per slot level above 1st, +1d8 against undead or fiends).','next']],
  3:[['Divine Health','You are immune to disease.','listed'],['Sacred Oath: Oath of Devotion','You swear to be honest, brave, compassionate, honorable and dutiful.','listed'],
   ['Oath Spells (Devotion)','Protection from Evil and Good and Sanctuary are always prepared and do not count against your prepared spells.','auto'],
   ['Channel Divinity (1 per rest)','You can channel divine energy once per short or long rest.','auto'],
   ['Channel Divinity: Sacred Weapon','Action: for 1 minute your weapon adds your Charisma modifier (minimum +1) to attack rolls and sheds bright light.','next'],
   ['Channel Divinity: Turn the Unholy','Action: each fiend or undead within 30 ft that can see or hear you makes a Wisdom save or is turned for 1 minute.','next'],
   ['Lay on Hands (15)','Your Lay on Hands pool is now five times your paladin level.','auto']]},
 ranger:{2:[['Fighting Style','You adopt a style of fighting as your specialty.','auto'],['Spellcasting (Ranger)','Wisdom-based. You know a number of ranger spells (2 at level 2, 3 at level 3) and have 1st-level spell slots.','auto']],
  3:[['Ranger Archetype: Hunter','You stand as a bulwark between civilization and the terrors of the wilderness.','listed'],["Hunter's Prey",'Choose Colossus Slayer, Giant Killer or Horde Breaker.','next'],
   ['Primeval Awareness','Spend a spell slot to sense for 1 minute per slot level whether aberrations, celestials, dragons, elementals, fey, fiends or undead are within 1 mile (6 in your favored terrain).','listed']]},
 rogue:{2:[['Cunning Action','Bonus action on each of your turns: Dash, Disengage or Hide.','next']],
  3:[['Sneak Attack (2d6)','Your Sneak Attack now deals 2d6 extra damage.','auto'],['Roguish Archetype: Thief','You hone your skills in larceny, agility and stealth.','listed'],
   ['Fast Hands','Bonus action: make a Dexterity (Sleight of Hand) check, use thieves\' tools on a trap or lock, or take the Use an Object action.','next'],
   ['Second-Story Work','Climbing costs you no extra movement, and your running long jump grows by your Dexterity modifier in feet.','listed']]},
 sorcerer:{2:[['Font of Magic','You have sorcery points equal to your sorcerer level (regained on a long rest). Flexible Casting: as a bonus action, turn sorcery points into a spell slot (2 points for 1st level, 3 for 2nd), or a spell slot into points equal to its level.','next']],
  3:[['Metamagic','You learn two Metamagic options that let you twist your spells using sorcery points.','next']]},
 warlock:{2:[['Eldritch Invocations','You learn two eldritch invocations, fragments of forbidden knowledge.','auto']],
  3:[['Pact Boon','Your patron grants you a gift for your service: the Pact of the Chain, the Blade or the Tome.','auto'],['Pact Magic (2nd-level slots)','Your two pact slots are now 2nd level; they return on a short or long rest.','auto']]},
 wizard:{2:[['Arcane Tradition: School of Evocation','You focus on magic that creates powerful elemental effects.','listed'],
   ['Evocation Savant','The gold and time you must spend to copy an evocation spell into your spellbook is halved.','listed'],
   ['Sculpt Spells','When you cast an evocation spell that affects others you can see, choose up to 1 + the spell\'s level of them: they automatically succeed on their saves and take no damage if they would take half.','next']],
  3:[]}
};
/* the 2nd-level hit of the warlock pact and spells: */
const LV_LAND={arctic:['Arctic',['Hold Person','Spike Growth']],coast:['Coast',['Mirror Image','Misty Step']],desert:['Desert',['Blur','Silence']],forest:['Forest',['Barkskin','Spider Climb']],
  grassland:['Grassland',['Invisibility','Pass without Trace']],mountain:['Mountain',['Spider Climb','Spike Growth']],swamp:['Swamp',['Darkness','Acid Arrow']],underdark:['Underdark',['Spider Climb','Web']]};
const LV_STYLE={Archery:['+2 to attack rolls with ranged weapons.','auto'],Defense:['+1 AC while you wear armor.','auto'],Dueling:['+2 damage with a melee weapon held in one hand and no other weapon.','auto'],
  'Great Weapon Fighting':['Reroll 1s and 2s on damage dice for two-handed or versatile melee weapons used with two hands.','auto'],
  Protection:['Reaction: when a creature attacks someone else within 5 ft of you, impose disadvantage on the roll (needs a shield).','next'],'Two-Weapon Fighting':['Add your ability modifier to the damage of your off-hand attack.','auto']};
const LV_STYLES={paladin:['Defense','Dueling','Great Weapon Fighting','Protection'],ranger:['Archery','Defense','Dueling','Two-Weapon Fighting']};
const LV_PREY={'Colossus Slayer':'Once per turn, a weapon hit deals an extra 1d8 damage to a creature that is below its hit point maximum.','Giant Killer':'Reaction: when a Large or larger creature within 5 ft hits or misses you, attack it.','Horde Breaker':'Once on each of your turns, when you attack, make another attack against a different creature within 5 ft of the first target.'};
const LV_META={'Careful Spell':'1 point: up to your Charisma modifier creatures automatically succeed on the spell\'s save.','Distant Spell':'1 point: double the spell\'s range (touch becomes 30 ft).','Empowered Spell':'1 point: reroll up to your Charisma modifier damage dice.',
  'Extended Spell':'1 point: double a spell\'s duration (up to 24 hours).','Heightened Spell':'3 points: one target has disadvantage on its first save against the spell.','Quickened Spell':'2 points: cast an action spell as a bonus action.',
  'Subtle Spell':'1 point: cast without verbal or somatic components.','Twinned Spell':'Points equal to the spell level (1 for a cantrip): target a second creature with a single-target spell.'};
/* SRD invocations: [text, status, prerequisite note, test] */
const LV_INV={
 'Agonizing Blast':['Add your Charisma modifier to the damage of Eldritch Blast.','next','Eldritch Blast cantrip',ch=>lvKnowsCantrip(ch,'Eldritch Blast')],
 'Armor of Shadows':['Cast Mage Armor on yourself at will, without a spell slot.','next','',null],
 'Beast Speech':['Cast Speak with Animals at will, without a spell slot.','listed','',null],
 'Beguiling Influence':['You gain proficiency in Deception and Persuasion.','auto','',null],
 'Devil\'s Sight':['You see normally in darkness, magical and nonmagical, to 120 ft.','listed','',null],
 'Eldritch Sight':['Cast Detect Magic at will, without a spell slot.','listed','',null],
 'Eldritch Spear':['Eldritch Blast reaches 300 ft.','next','Eldritch Blast cantrip',ch=>lvKnowsCantrip(ch,'Eldritch Blast')],
 'Eyes of the Rune Keeper':['You can read all writing.','listed','',null],
 'Fiendish Vigor':['Cast False Life on yourself at will as a 1st-level spell, without a spell slot.','next','',null],
 'Gaze of Two Minds':['Action: touch a willing humanoid and perceive through its senses until the end of your next turn.','listed','',null],
 'Mask of Many Faces':['Cast Disguise Self at will, without a spell slot.','listed','',null],
 'Misty Visions':['Cast Silent Image at will, without a spell slot.','listed','',null],
 'Repelling Blast':['When Eldritch Blast hits a creature, push it up to 10 ft away from you.','next','Eldritch Blast cantrip',ch=>lvKnowsCantrip(ch,'Eldritch Blast')],
 'Thief of Five Fates':['Cast Bane once using a warlock spell slot; then not again until a long rest.','listed','',null],
 'Book of Ancient Secrets':['Inscribe rituals in your Book of Shadows.','next','Pact of the Tome',()=>false],
 'Voice of the Chain Master':['Communicate telepathically with your familiar and perceive through its senses.','next','Pact of the Chain',()=>false],
 'Mire the Mind':['Cast Slow once per long rest.','next','5th level',()=>false],
 'One with Shadows':['In dim light or darkness, become invisible until you move or act.','next','5th level',()=>false],
 'Sign of Ill Omen':['Cast Bestow Curse once per long rest.','next','5th level',()=>false],
 'Thirsting Blade':['Attack twice with your pact weapon.','next','5th level, Pact of the Blade',()=>false]
};
const LV_PACTB={chain:['Pact of the Chain','You learn Find Familiar and can cast it as a ritual; your familiar can be an imp, pseudodragon, quasit or sprite, and can attack with its reaction when you give up one of your attacks.','auto'],
  blade:['Pact of the Blade','Action: create a pact weapon in your empty hand (any melee weapon form); you are proficient with it and it counts as magical.','next'],
  tome:['Pact of the Tome','Your patron gives you a Book of Shadows: choose three cantrips from any class\'s spell list. They count as warlock cantrips for you.','auto']};
/* spell lists the app did not have yet: paladin and ranger 1st level, and every 2nd-level list */
const LV_L1={paladin:['Bless','Command','Cure Wounds','Detect Evil and Good','Detect Magic','Detect Poison and Disease','Divine Favor','Heroism','Protection from Evil and Good','Purify Food and Drink','Shield of Faith'],
  ranger:['Alarm','Animal Friendship','Cure Wounds','Detect Magic','Detect Poison and Disease','Fog Cloud','Goodberry',"Hunter's Mark",'Jump','Longstrider','Speak with Animals'],
  warlockFiend:['Burning Hands','Command']};
const LV_L2={
 bard:['Animal Messenger','Blindness/Deafness','Calm Emotions','Detect Thoughts','Enhance Ability','Enthrall','Heat Metal','Hold Person','Invisibility','Knock','Lesser Restoration','Locate Animals or Plants','Locate Object','Magic Mouth','See Invisibility','Shatter','Silence','Suggestion','Zone of Truth'],
 cleric:['Aid','Augury','Blindness/Deafness','Calm Emotions','Continual Flame','Enhance Ability','Find Traps','Gentle Repose','Hold Person','Lesser Restoration','Locate Object','Prayer of Healing','Protection from Poison','Silence','Spiritual Weapon','Warding Bond','Zone of Truth'],
 druid:['Animal Messenger','Barkskin','Darkvision','Enhance Ability','Find Traps','Flame Blade','Flaming Sphere','Gust of Wind','Heat Metal','Hold Person','Lesser Restoration','Locate Animals or Plants','Locate Object','Moonbeam','Pass without Trace','Protection from Poison','Spike Growth'],
 sorcerer:['Alter Self','Blindness/Deafness','Blur','Darkness','Darkvision','Detect Thoughts','Enhance Ability','Enlarge/Reduce','Gust of Wind','Hold Person','Invisibility','Knock','Levitate','Mirror Image','Misty Step','Scorching Ray','See Invisibility','Shatter','Spider Climb','Suggestion','Web'],
 warlock:['Darkness','Enthrall','Hold Person','Invisibility','Mirror Image','Misty Step','Ray of Enfeeblement','Shatter','Spider Climb','Suggestion','Blindness/Deafness','Scorching Ray'],
 wizard:['Acid Arrow','Alter Self','Arcane Lock','Blindness/Deafness','Blur','Continual Flame','Darkness','Darkvision','Detect Thoughts','Enlarge/Reduce','Flaming Sphere','Gentle Repose','Gust of Wind','Hold Person','Invisibility','Knock','Levitate','Locate Object','Magic Mouth','Magic Weapon','Mirror Image','Misty Step','Ray of Enfeeblement','Rope Trick','Scorching Ray','See Invisibility','Shatter','Spider Climb','Suggestion','Web']
};
/* short spell notes (in plain words) for spells the app did not describe yet */
const LV_SPD={
 'Divine Favor':['Evocation','Bonus action: your weapon attacks deal an extra 1d4 radiant damage. Concentration, 1 minute.'],
 "Hunter's Mark":['Divination','Bonus action: mark a creature; your weapon hits deal an extra 1d6 damage to it and you have advantage to find it. Concentration, 1 hour.'],
 'Acid Arrow':['Evocation','Ranged spell attack: 4d4 acid damage now and 2d4 at the end of the target\'s next turn (half on a miss).'],
 'Aid':['Abjuration','Up to three creatures gain 5 extra current and maximum hit points for 8 hours.'],
 'Alter Self':['Transmutation','Change your appearance, grow natural weapons, or adapt to breathe and swim under water. Concentration, 1 hour.'],
 'Animal Messenger':['Enchantment','Ritual. A Tiny beast carries a short message to someone you describe.'],
 'Arcane Lock':['Abjuration','Magically lock a door, window, gate or chest.'],
 'Augury':['Divination','Ritual. Receive an omen (weal, woe, both or nothing) about a course of action in the next 30 minutes.'],
 'Barkskin':['Transmutation','A willing creature\'s AC cannot be lower than 16. Concentration, 1 hour.'],
 'Blindness/Deafness':['Necromancy','Constitution save or the target is blinded or deafened for 1 minute.'],
 'Blur':['Illusion','Attackers have disadvantage against you. Concentration, 1 minute.'],
 'Calm Emotions':['Enchantment','Charisma save: suppress charm and fear, or make hostile creatures indifferent. Concentration, 1 minute.'],
 'Continual Flame':['Evocation','A torch-bright flame that never goes out.'],
 'Darkness':['Evocation','A 15-ft sphere of magical darkness. Concentration, 10 minutes.'],
 'Darkvision':['Transmutation','A willing creature sees in darkness up to 60 ft for 8 hours.'],
 'Detect Thoughts':['Divination','Read the surface thoughts of creatures near you. Concentration, 1 minute.'],
 'Enhance Ability':['Transmutation','A creature has advantage on checks with one ability. Concentration, 1 hour.'],
 'Enlarge/Reduce':['Transmutation','Make a creature or object bigger or smaller. Concentration, 1 minute.'],
 'Enthrall':['Enchantment','Wisdom save: listeners have disadvantage on Perception checks to notice anyone but you for 1 minute.'],
 'Find Traps':['Divination','Sense whether a trap is within sight (not where it is).'],
 'Flame Blade':['Evocation','A fiery blade in your hand: melee spell attack for 3d6 fire. Concentration, 10 minutes.'],
 'Flaming Sphere':['Conjuration','A 5-ft ball of fire: Dexterity save, 2d6 fire; move it as a bonus action. Concentration, 1 minute.'],
 'Gentle Repose':['Necromancy','Ritual. Protect a body from decay and from becoming undead for 10 days.'],
 'Gust of Wind':['Evocation','A 60-ft line of strong wind pushes creatures away. Concentration, 1 minute.'],
 'Heat Metal':['Transmutation','A metal object glows red-hot: 2d8 fire to whoever holds or wears it. Concentration, 1 minute.'],
 'Hold Person':['Enchantment','Wisdom save or a humanoid is paralyzed. Concentration, 1 minute.'],
 'Invisibility':['Illusion','A creature becomes invisible until it attacks or casts a spell. Concentration, 1 hour.'],
 'Knock':['Transmutation','Open a locked or stuck door, chest or lock; it makes a loud knock.'],
 'Lesser Restoration':['Abjuration','End one disease or the blinded, deafened, paralyzed or poisoned condition.'],
 'Levitate':['Transmutation','A creature or object rises up to 20 ft and floats. Concentration, 10 minutes.'],
 'Locate Animals or Plants':['Divination','Ritual. Learn the direction and distance of a kind of beast or plant within 5 miles.'],
 'Locate Object':['Divination','Sense the direction of a familiar object within 1,000 ft. Concentration, 10 minutes.'],
 'Magic Mouth':['Illusion','Ritual. An object speaks a message when a trigger you set happens.'],
 'Magic Weapon':['Transmutation','A weapon becomes magical: +1 to attack and damage rolls. Concentration, 1 hour.'],
 'Mirror Image':['Illusion','Three illusory copies make attacks against you likely to miss. 1 minute.'],
 'Misty Step':['Conjuration','Bonus action: teleport up to 30 ft to a space you can see.'],
 'Moonbeam':['Evocation','A beam of moonlight: Constitution save, 2d10 radiant. Concentration, 1 minute.'],
 'Pass without Trace':['Abjuration','You and nearby allies get +10 to Stealth and leave no tracks. Concentration, 1 hour.'],
 'Prayer of Healing':['Evocation','Up to six creatures regain 2d8 + your spellcasting modifier hit points (takes 10 minutes; not in a fight).'],
 'Protection from Poison':['Abjuration','Neutralize one poison and give advantage on saves against poison for 1 hour.'],
 'Ray of Enfeeblement':['Necromancy','Ranged spell attack: the target deals half damage with Strength weapon attacks. Concentration, 1 minute.'],
 'Rope Trick':['Transmutation','A rope leads to a hidden extra-dimensional space for up to eight creatures, 1 hour.'],
 'Scorching Ray':['Evocation','Three rays, each a ranged spell attack for 2d6 fire.'],
 'See Invisibility':['Divination','See invisible creatures and objects for 1 hour.'],
 'Shatter':['Evocation','A painful ringing: Constitution save, 3d8 thunder in a 10-ft sphere.'],
 'Silence':['Illusion','Ritual. A 20-ft sphere of total silence. Concentration, 10 minutes.'],
 'Spider Climb':['Transmutation','A creature can climb walls and ceilings. Concentration, 1 hour.'],
 'Spike Growth':['Transmutation','Spiky ground in a 20-ft radius: 2d4 piercing for every 5 ft moved. Concentration, 10 minutes.'],
 'Spiritual Weapon':['Evocation','Bonus action: a floating weapon makes melee spell attacks for 1d8 + your modifier force damage for 1 minute.'],
 'Suggestion':['Enchantment','Wisdom save: the target follows a reasonable suggestion. Concentration, up to 8 hours.'],
 'Warding Bond':['Abjuration','An ally gets +1 AC and saves and resistance to all damage, and you take the same damage. 1 hour.'],
 'Web':['Conjuration','Sticky webs fill a 20-ft cube: Dexterity save or restrained. Concentration, 1 hour.'],
 'Zone of Truth':['Enchantment','Charisma save: creatures in a 15-ft sphere cannot knowingly lie for 10 minutes.']
};
const LV_RITUAL2=['Animal Messenger','Augury','Gentle Repose','Locate Animals or Plants','Magic Mouth','Silence'];
Object.keys(LV_SPD).forEach(k=>{if(typeof SCH==='object'&&!SCH[k])SCH[k]=LV_SPD[k][0]});
/* a rough order of usefulness for Auto-level (best first) */
const LV_GOOD=['Healing Word','Cure Wounds','Shield','Magic Missile','Sleep','Bless','Faerie Fire',"Hunter's Mark",'Hex','Divine Favor','Guiding Bolt','Thunderwave','Burning Hands','Mage Armor','Shield of Faith','Heroism','Command','Charm Person','Detect Magic','Goodberry',
  'Spiritual Weapon','Hold Person','Misty Step','Scorching Ray','Shatter','Moonbeam','Flaming Sphere','Lesser Restoration','Aid','Web','Invisibility','Mirror Image','Blur','Pass without Trace','Barkskin','Prayer of Healing','Heat Metal','Spike Growth','Suggestion','Enhance Ability',
  'Find Familiar','Identify','Feather Fall','Fog Cloud','Silent Image','Disguise Self','Expeditious Retreat','Longstrider','Jump','Speak with Animals','Comprehend Languages','Protection from Evil and Good','Sanctuary','Inflict Wounds','Witch Bolt','Entangle','Bane','Grease','False Life','Animal Friendship',
  'Detect Thoughts','Darkness','Darkvision','Knock','See Invisibility','Silence','Calm Emotions','Zone of Truth','Levitate','Alter Self','Gust of Wind','Spider Climb','Locate Object','Augury','Warding Bond','Protection from Poison','Enlarge/Reduce','Ray of Enfeeblement','Acid Arrow','Magic Weapon','Flame Blade'];
function lvRank(n){const i=LV_GOOD.indexOf(n);return i<0?999:i}
function lvKnowsCantrip(ch,n){const sp=ch.spellcasting;return !!(sp&&(sp.cantrips||[]).some(x=>String(x).replace(/\s*\(.*\)$/,'')===n))}
function lvCls(ch){return String(ch.class||'').toLowerCase()}
function lvSlots(cls,L){const k=LV_KIND[cls];if(k==='full')return LV_FULL[L]||[0,0];if(k==='half')return LV_HALF[L]||[0,0];if(k==='pact'){const p=LV_PACT[L];return p.lv===3?[0,0,p.n]:p.lv===2?[0,p.n]:[p.n,0]}return [0,0]}
function lvMaxSpell(cls,L){const s=lvSlots(cls,L);return s[2]?3:s[1]?2:s[0]?1:0}
function lvPrepN(ch,L){const cls=lvCls(ch),F=ch.abilityScores;
  if(cls==='cleric'||cls==='druid')return Math.max(1,F.wis.modifier+L);if(cls==='wizard')return Math.max(1,F.int.modifier+L);if(cls==='paladin')return L<2?0:Math.max(1,F.cha.modifier+Math.floor(L/2));return 0}
function lvRes(ch,L){const cls=lvCls(ch),F=ch.abilityScores,r={};
  if(cls==='barbarian')r.rage=L>=3?3:2;if(cls==='paladin')r.loh=5*L;if(cls==='monk'&&L>=2)r.ki=L;if(cls==='sorcerer'&&L>=2)r.sp=L;
  if(cls==='cleric'&&L>=2)r.cd=1;if(cls==='paladin'&&L>=3)r.cd=1;if(cls==='fighter'&&L>=2)r.surge=1;if(cls==='druid'&&L>=2)r.ws=2;if(cls==='bard')r.bi=Math.max(1,F.cha.modifier);
  return r}
const LV_RESN={rage:'Rage',loh:'Lay on Hands',ki:'Ki points',sp:'Sorcery points',cd:'Channel Divinity',surge:'Action Surge',ws:'Wild Shape',bi:'Bardic Inspiration'};
