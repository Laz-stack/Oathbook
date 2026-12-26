/* ===== SRD 5.1 DATA ===== */
const ABIL=['str','dex','con','int','wis','cha'];
const ABN={str:'Strength',dex:'Dexterity',con:'Constitution',int:'Intelligence',wis:'Wisdom',cha:'Charisma'};
const SKILLS=[['Acrobatics','dex'],['Animal Handling','wis'],['Arcana','int'],['Athletics','str'],['Deception','cha'],['History','int'],['Insight','wis'],['Intimidation','cha'],['Investigation','int'],['Medicine','wis'],['Nature','int'],['Perception','wis'],['Performance','cha'],['Persuasion','cha'],['Religion','int'],['Sleight of Hand','dex'],['Stealth','dex'],['Survival','wis']];
const LANGS=['Abyssal','Celestial','Common','Deep Speech','Draconic','Dwarvish','Elvish','Giant','Gnomish','Goblin','Halfling','Infernal','Orc','Primordial','Sylvan','Undercommon'];
const ARTISAN=["Alchemist's supplies","Brewer's supplies","Calligrapher's supplies","Carpenter's tools","Cartographer's tools","Cobbler's tools","Cook's utensils","Glassblower's tools","Jeweler's tools","Leatherworker's tools","Mason's tools","Painter's supplies","Potter's tools","Smith's tools","Tinker's tools","Weaver's tools","Woodcarver's tools"];
const INSTR=['Bagpipes','Drum','Dulcimer','Flute','Horn','Lute','Lyre','Pan flute','Shawm','Viol'];
const ALIGN=['Lawful Good','Neutral Good','Chaotic Good','Lawful Neutral','True Neutral','Chaotic Neutral','Lawful Evil','Neutral Evil','Chaotic Evil'];
const STD=[15,14,13,12,10,8];
const PBCOST={8:0,9:1,10:2,11:3,12:4,13:5,14:7,15:9};
const DRAGON={Black:['acid','line','dex'],Blue:['lightning','line','dex'],Brass:['fire','line','dex'],Bronze:['lightning','line','dex'],Copper:['acid','line','dex'],Gold:['fire','cone','con'],Green:['poison','cone','con'],Red:['fire','cone','con'],Silver:['cold','cone','con'],White:['cold','cone','con']};

const RACES={
dwarf:{name:'Dwarf (Hill)',size:'Medium',speed:25,asi:{con:2,wis:1},langs:['Common','Dwarvish'],skills:[],weapons:['battleaxe','handaxe','light hammer','warhammer'],hpPer:1,tool:true,
 sum:'+2 Con, +1 Wis · Speed 25',
 traits:[['Darkvision','See in dim light within 60 ft as if it were bright, and in darkness as if it were dim (grey only).'],['Dwarven Resilience','Advantage on saves against poison, and resistance to poison damage.'],['Dwarven Combat Training','Proficient with battleaxe, handaxe, light hammer and warhammer.'],['Stonecunning','Double proficiency bonus on History checks about the origin of stonework.'],['Dwarven Toughness','Your hit point maximum goes up by 1 at each level.']]},
elf:{name:'Elf (High)',size:'Medium',speed:30,asi:{dex:2,int:1},langs:['Common','Elvish'],skills:['Perception'],weapons:['longsword','shortsword','shortbow','longbow'],extraLangs:1,cantrip:true,
 sum:'+2 Dex, +1 Int · Speed 30',
 traits:[['Darkvision','60 ft.'],['Keen Senses','Proficient in Perception.'],['Fey Ancestry','Advantage on saves against being charmed; magic cannot put you to sleep.'],['Trance','Meditate 4 hours instead of sleeping 8.'],['Elf Weapon Training','Proficient with longsword, shortsword, shortbow and longbow.'],['Cantrip','You know one wizard cantrip (Intelligence is your spellcasting ability for it).']]},
halfling:{name:'Halfling (Lightfoot)',size:'Small',speed:25,asi:{dex:2,cha:1},langs:['Common','Halfling'],skills:[],weapons:[],
 sum:'+2 Dex, +1 Cha · Speed 25',
 traits:[['Lucky','When you roll a 1 on an attack roll, ability check or saving throw, reroll it and use the new roll.'],['Brave','Advantage on saves against being frightened.'],['Halfling Nimbleness','You can move through the space of any creature larger than you.'],['Naturally Stealthy','You can try to hide when only obscured by a creature at least one size larger than you.']]},
human:{name:'Human',size:'Medium',speed:30,asi:{str:1,dex:1,con:1,int:1,wis:1,cha:1},langs:['Common'],skills:[],weapons:[],extraLangs:1,
 sum:'+1 to every ability · Speed 30',
 traits:[['Extra Language','You speak, read and write one extra language of your choice.']]},
dragonborn:{name:'Dragonborn',size:'Medium',speed:30,asi:{str:2,cha:1},langs:['Common','Draconic'],skills:[],weapons:[],dragon:true,
 sum:'+2 Str, +1 Cha · Speed 30',
 traits:[['Draconic Ancestry','Choose a dragon type; it sets your breath weapon and damage resistance.']]},
gnome:{name:'Gnome (Rock)',size:'Small',speed:25,asi:{int:2,con:1},langs:['Common','Gnomish'],skills:[],weapons:[],
 sum:'+2 Int, +1 Con · Speed 25',
 traits:[['Darkvision','60 ft.'],['Gnome Cunning','Advantage on Intelligence, Wisdom and Charisma saves against magic.'],["Artificer's Lore",'Double proficiency bonus on History checks about magic items, alchemical objects or technological devices.'],['Tinker','Proficient with tinker\'s tools; you can build tiny clockwork devices.']]},
halfelf:{name:'Half-Elf',size:'Medium',speed:30,asi:{cha:2},langs:['Common','Elvish'],skills:[],weapons:[],pick:true,extraLangs:1,extraSkills:2,
 sum:'+2 Cha, +1 to two others · Speed 30',
 traits:[['Darkvision','60 ft.'],['Fey Ancestry','Advantage on saves against being charmed; magic cannot put you to sleep.'],['Skill Versatility','Proficiency in two skills of your choice.']]},
halforc:{name:'Half-Orc',size:'Medium',speed:30,asi:{str:2,con:1},langs:['Common','Orc'],skills:['Intimidation'],weapons:[],
 sum:'+2 Str, +1 Con · Speed 30',
 traits:[['Darkvision','60 ft.'],['Menacing','Proficient in Intimidation.'],['Relentless Endurance','When reduced to 0 HP but not killed outright, drop to 1 HP instead. Once per long rest.'],['Savage Attacks','On a critical hit with a melee weapon, roll one extra weapon damage die.']]},
tiefling:{name:'Tiefling',size:'Medium',speed:30,asi:{cha:2,int:1},langs:['Common','Infernal'],skills:[],weapons:[],
 sum:'+2 Cha, +1 Int · Speed 30',
 traits:[['Darkvision','60 ft.'],['Hellish Resistance','Resistance to fire damage.'],['Infernal Legacy','You know the thaumaturgy cantrip. At character level 3 you can cast hellish rebuke once per long rest; at level 5, darkness once per long rest. Charisma is the ability.']]}
};

/* weapons: key,name-cat(S/M),M/R,die,type,props */
const WL=[
['club','S','M','1d4','bludgeoning','light'],['dagger','S','M','1d4','piercing','finesse, light, thrown (20/60)'],['greatclub','S','M','1d8','bludgeoning','two-handed'],['handaxe','S','M','1d6','slashing','light, thrown (20/60)'],['javelin','S','M','1d6','piercing','thrown (30/120)'],['light hammer','S','M','1d4','bludgeoning','light, thrown (20/60)'],['mace','S','M','1d6','bludgeoning',''],['quarterstaff','S','M','1d6','bludgeoning','versatile (1d8)'],['sickle','S','M','1d4','slashing','light'],['spear','S','M','1d6','piercing','thrown (20/60), versatile (1d8)'],
['light crossbow','S','R','1d8','piercing','ammunition (80/320), loading, two-handed'],['dart','S','R','1d4','piercing','finesse, thrown (20/60)'],['shortbow','S','R','1d6','piercing','ammunition (80/320), two-handed'],['sling','S','R','1d4','bludgeoning','ammunition (30/120)'],
['battleaxe','M','M','1d8','slashing','versatile (1d10)'],['flail','M','M','1d8','bludgeoning',''],['glaive','M','M','1d10','slashing','heavy, reach, two-handed'],['greataxe','M','M','1d12','slashing','heavy, two-handed'],['greatsword','M','M','2d6','slashing','heavy, two-handed'],['halberd','M','M','1d10','slashing','heavy, reach, two-handed'],['lance','M','M','1d12','piercing','reach, special'],['longsword','M','M','1d8','slashing','versatile (1d10)'],['maul','M','M','2d6','bludgeoning','heavy, two-handed'],['morningstar','M','M','1d8','piercing',''],['pike','M','M','1d10','piercing','heavy, reach, two-handed'],['rapier','M','M','1d8','piercing','finesse'],['scimitar','M','M','1d6','slashing','finesse, light'],['shortsword','M','M','1d6','piercing','finesse, light'],['trident','M','M','1d6','piercing','thrown (20/60), versatile (1d8)'],['war pick','M','M','1d8','piercing',''],['warhammer','M','M','1d8','bludgeoning','versatile (1d10)'],['whip','M','M','1d4','slashing','finesse, reach'],
['hand crossbow','M','R','1d6','piercing','ammunition (30/120), light, loading'],['heavy crossbow','M','R','1d10','piercing','ammunition (100/400), heavy, loading, two-handed'],['longbow','M','R','1d8','piercing','ammunition (150/600), heavy, two-handed']];
const WEAP={};WL.forEach(w=>WEAP[w[0]]={key:w[0],cat:w[1]==='S'?'simple':'martial',rng:w[2],die:w[3],dtype:w[4],props:w[5]});

/* armor: base AC, dex rule, kind */
const ARMOR={
'leather armor':{base:11,dex:'full',kind:'light'},'padded armor':{base:11,dex:'full',kind:'light',stealth:1},'studded leather armor':{base:12,dex:'full',kind:'light'},
'hide armor':{base:12,dex:'max2',kind:'medium'},'chain shirt':{base:13,dex:'max2',kind:'medium'},'scale mail':{base:14,dex:'max2',kind:'medium',stealth:1},'breastplate':{base:14,dex:'max2',kind:'medium'},'half plate':{base:15,dex:'max2',kind:'medium',stealth:1},
'ring mail':{base:14,dex:'none',kind:'heavy',stealth:1},'chain mail':{base:16,dex:'none',kind:'heavy',str:13,stealth:1},'splint armor':{base:17,dex:'none',kind:'heavy',str:15,stealth:1},'plate armor':{base:18,dex:'none',kind:'heavy',str:15,stealth:1}};

/* gear and packs */
const GEAR={
'explorer\'s pack':'Backpack, bedroll, mess kit, tinderbox, 10 torches, 10 days of rations, waterskin, 50 ft of hempen rope.',
'dungeoneer\'s pack':'Backpack, crowbar, hammer, 10 pitons, 10 torches, tinderbox, 10 days of rations, waterskin, 50 ft of hempen rope.',
'burglar\'s pack':'Backpack, 1,000 ball bearings, 10 ft of string, bell, 5 candles, crowbar, hammer, 10 pitons, hooded lantern, 2 flasks of oil, 5 days of rations, tinderbox, waterskin, 50 ft of hempen rope.',
'entertainer\'s pack':'Backpack, bedroll, 2 costumes, 5 candles, 5 days of rations, waterskin, disguise kit.',
'diplomat\'s pack':'Chest, 2 map or scroll cases, fine clothes, bottle of ink, ink pen, lamp, 2 flasks of oil, 5 sheets of paper, vial of perfume, sealing wax, soap.',
'priest\'s pack':'Backpack, blanket, 10 candles, tinderbox, alms box, 2 blocks of incense, censer, vestments, 2 days of rations, waterskin.',
'scholar\'s pack':'Backpack, book of lore, bottle of ink, ink pen, 10 sheets of parchment, little bag of sand, small knife.',
'holy symbol':'','component pouch':'','arcane focus':'','druidic focus':'','spellbook':'','thieves\' tools':'','lute':'','wooden shield':'',
'arrows (20)':'','crossbow bolts (20)':'','prayer book':'','stick of incense':'','vestments':'','common clothes':'','belt pouch':''};
const SHIELD={name:'shield',ac:2};
