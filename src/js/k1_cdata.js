/* ===== COMBAT DATA (stage 3b): SRD 5.1 monsters and spell effects. The app owns every number. ===== */
/* ab = ability modifiers; atk: n name, b attack bonus, d damage dice, t damage type, r melee|ranged, rider = extra effect on hit */
const MON={
 goblin:{name:'Goblin',cr:'1/4',xp:50,ac:15,hp:7,speed:30,type:'humanoid',ab:{str:-1,dex:2,con:0,int:0,wis:-1,cha:-1},
  atk:[{n:'Scimitar',b:4,d:'1d6+2',t:'slashing',r:'melee'},{n:'Shortbow',b:4,d:'1d6+2',t:'piercing',r:'ranged',rng:[80,320]}],traits:'Nimble Escape (Disengage or Hide as a bonus action)'},
 wolf:{name:'Wolf',cr:'1/4',xp:50,ac:13,hp:11,speed:40,type:'beast',pack:true,ab:{str:1,dex:2,con:1,int:-4,wis:1,cha:-2},
  atk:[{n:'Bite',b:4,d:'2d4+2',t:'piercing',r:'melee',rider:{save:'str',dc:11,cond:'prone'}}],traits:'Keen Hearing and Smell; Pack Tactics; bite can knock prone (DC 11 Strength save)'},
 skeleton:{name:'Skeleton',cr:'1/4',xp:50,ac:13,hp:13,speed:30,type:'undead',vuln:['bludgeoning'],imm:['poison'],cimm:['poisoned','exhaustion'],ab:{str:0,dex:2,con:2,int:-2,wis:-1,cha:-3},
  atk:[{n:'Shortsword',b:4,d:'1d6+2',t:'piercing',r:'melee'},{n:'Shortbow',b:4,d:'1d6+2',t:'piercing',r:'ranged',rng:[80,320]}],traits:'Vulnerable to bludgeoning; immune to poison'},
 bandit:{name:'Bandit',cr:'1/8',xp:25,ac:12,hp:11,speed:30,type:'humanoid',ab:{str:0,dex:1,con:1,int:0,wis:0,cha:0},
  atk:[{n:'Scimitar',b:3,d:'1d6+1',t:'slashing',r:'melee'},{n:'Light crossbow',b:3,d:'1d8+1',t:'piercing',r:'ranged',rng:[80,320]}],traits:''},
 giantrat:{name:'Giant rat',cr:'1/8',xp:25,ac:12,hp:7,speed:30,type:'beast',pack:true,ab:{str:-2,dex:2,con:0,int:-4,wis:0,cha:-3},
  atk:[{n:'Bite',b:4,d:'1d4+2',t:'piercing',r:'melee'}],traits:'Keen Smell; Pack Tactics'},
 zombie:{name:'Zombie',cr:'1/4',xp:50,ac:8,hp:22,speed:20,type:'undead',fort:true,imm:['poison'],cimm:['poisoned'],ab:{str:1,dex:-2,con:3,int:-4,wis:-2,cha:-3},saves:{wis:0},
  atk:[{n:'Slam',b:3,d:'1d6+1',t:'bludgeoning',r:'melee'}],traits:'Undead Fortitude (may stay at 1 HP instead of dropping); immune to poison'},
 kobold:{name:'Kobold',cr:'1/8',xp:25,ac:12,hp:5,speed:30,type:'humanoid',pack:true,ab:{str:-2,dex:2,con:-1,int:-1,wis:-2,cha:-1},
  atk:[{n:'Dagger',b:4,d:'1d4+2',t:'piercing',r:'melee'},{n:'Sling',b:4,d:'1d4+2',t:'bludgeoning',r:'ranged',rng:[30,120]}],traits:'Pack Tactics; Sunlight Sensitivity'},
 cultist:{name:'Cultist',cr:'1/8',xp:25,ac:12,hp:9,speed:30,type:'humanoid',ab:{str:0,dex:1,con:0,int:0,wis:0,cha:0},
  atk:[{n:'Scimitar',b:3,d:'1d6+1',t:'slashing',r:'melee'}],traits:'Dark Devotion (advantage on saves against being charmed or frightened)'},
 guard:{name:'Guard',cr:'1/8',xp:25,ac:16,hp:11,speed:30,type:'humanoid',ab:{str:1,dex:1,con:1,int:0,wis:0,cha:0},
  atk:[{n:'Spear',b:3,d:'1d6+1',t:'piercing',r:'melee'}],traits:''},
 orc:{name:'Orc',cr:'1/2',xp:100,ac:13,hp:15,speed:30,type:'humanoid',ab:{str:3,dex:1,con:3,int:-2,wis:0,cha:0},
  atk:[{n:'Greataxe',b:5,d:'1d12+3',t:'slashing',r:'melee'},{n:'Javelin',b:5,d:'1d6+3',t:'piercing',r:'ranged',rng:[30,120]}],traits:'Aggressive (bonus action move toward an enemy)'},
 giantwolfspider:{name:'Giant wolf spider',cr:'1/4',xp:50,ac:13,hp:11,speed:40,type:'beast',ab:{str:1,dex:3,con:1,int:-4,wis:1,cha:-3},
  atk:[{n:'Bite',b:3,d:'1d6+1',t:'piercing',r:'melee',rider:{save:'con',dc:11,dmg:'2d6',dt:'poison',half:true}}],traits:'Spider Climb; poisonous bite (DC 11 Constitution save)'},
 giantbat:{name:'Giant bat',cr:'1/4',xp:50,ac:13,hp:22,speed:10,fly:60,type:'beast',ab:{str:2,dex:3,con:0,int:-4,wis:1,cha:-2},
  atk:[{n:'Bite',b:4,d:'1d6+2',t:'piercing',r:'melee'}],traits:'Flies (60 ft); Echolocation; Keen Hearing. Shown on one square.'},
 stirge:{name:'Stirge',cr:'1/8',xp:25,ac:14,hp:2,speed:10,fly:40,type:'beast',ab:{str:-3,dex:3,con:0,int:-4,wis:-1,cha:-2},
  atk:[{n:'Blood Drain',b:5,d:'1d4+3',t:'piercing',r:'melee'}],traits:'Flies (40 ft). Blood Drain (attaching to drain more blood is not tracked by this app).'},
 poisonoussnake:{name:'Poisonous snake',cr:'1/8',xp:25,ac:13,hp:2,speed:30,type:'beast',ab:{str:-4,dex:3,con:0,int:-5,wis:0,cha:-4},
  atk:[{n:'Bite',b:5,d:'1',t:'piercing',r:'melee',rider:{save:'con',dc:10,dmg:'2d4',dt:'poison',half:true}}],traits:'Poisonous bite (DC 10 Constitution save)'}
};
/* how much danger one level 1 character may face (adjusted XP, DMG solo multipliers) */
const DM_BUDGET={easy:75,normal:100,hard:150};
function dmEncounterXP(keys){const n=keys.length,base=keys.reduce((a,k)=>a+MON[k].xp,0),mult=n<=1?1.5:n===2?2:n<=6?2.5:3;return base*mult}
function dmMonKey(v){
  const s=String(v||'').toLowerCase().replace(/[^a-z]/g,'');
  if(MON[s])return s;
  return Object.keys(MON).find(k=>MON[k].name.toLowerCase().replace(/[^a-z]/g,'')===s)||'';
}

/* spell effects. l level, t action|bonus|reaction, k kind; unknown spells are cast for story only */
const SPX={
 'Acid Splash':{l:0,t:'action',k:'save',save:'dex',d:'1d6',dt:'acid',multi:2},
 'Chill Touch':{l:0,t:'action',k:'atk',r:'ranged',d:'1d8',dt:'necrotic'},
 'Eldritch Blast':{l:0,t:'action',k:'atk',r:'ranged',d:'1d10',dt:'force'},
 'Fire Bolt':{l:0,t:'action',k:'atk',r:'ranged',d:'1d10',dt:'fire'},
 'Poison Spray':{l:0,t:'action',k:'save',save:'con',d:'1d12',dt:'poison'},
 'Produce Flame':{l:0,t:'action',k:'atk',r:'ranged',d:'1d8',dt:'fire'},
 'Ray of Frost':{l:0,t:'action',k:'atk',r:'ranged',d:'1d8',dt:'cold'},
 'Sacred Flame':{l:0,t:'action',k:'save',save:'dex',d:'1d8',dt:'radiant'},
 'Shocking Grasp':{l:0,t:'action',k:'atk',r:'melee',d:'1d8',dt:'lightning'},
 'Vicious Mockery':{l:0,t:'action',k:'save',save:'wis',d:'1d4',dt:'psychic',fx:'mocked'},
 'True Strike':{l:0,t:'action',k:'mark',fx:'trueStrike',conc:true},
 'Shillelagh':{l:0,t:'bonus',k:'buff',fx:'shillelagh'},
 'Bane':{l:1,t:'action',k:'save',save:'cha',fx:'bane',multi:3,conc:true},
 'Bless':{l:1,t:'action',k:'buff',fx:'bless',conc:true},
 'Burning Hands':{l:1,t:'action',k:'save',save:'dex',d:'3d6',dt:'fire',half:true,multi:4},
 'Charm Person':{l:1,t:'action',k:'save',save:'wis',fx:'charmed',adv:true,only:'humanoid'},
 'Animal Friendship':{l:1,t:'action',k:'save',save:'wis',fx:'charmed',only:'beast',dumb:true},
 'Command':{l:1,t:'action',k:'save',save:'wis',fx:'commanded'},
 'Cure Wounds':{l:1,t:'action',k:'heal',d:'1d8'},
 'Healing Word':{l:1,t:'bonus',k:'heal',d:'1d4'},
 'Entangle':{l:1,t:'action',k:'save',save:'str',fx:'entangled',multi:4,conc:true},
 'Faerie Fire':{l:1,t:'action',k:'save',save:'dex',fx:'faerie',multi:4,conc:true},
 'Grease':{l:1,t:'action',k:'save',save:'dex',fx:'prone',multi:4},
 'False Life':{l:1,t:'action',k:'temp',d:'1d4+4'},
 'Guiding Bolt':{l:1,t:'action',k:'atk',r:'ranged',d:'4d6',dt:'radiant',fx:'guided'},
 'Inflict Wounds':{l:1,t:'action',k:'atk',r:'melee',d:'3d10',dt:'necrotic'},
 'Witch Bolt':{l:1,t:'action',k:'atk',r:'ranged',d:'1d12',dt:'lightning'},
 'Hex':{l:1,t:'bonus',k:'mark',fx:'hexed',conc:true},
 'Magic Missile':{l:1,t:'action',k:'missile'},
 'Mage Armor':{l:1,t:'action',k:'buff',fx:'mageArmor'},
 'Shield of Faith':{l:1,t:'bonus',k:'buff',fx:'shieldOfFaith',conc:true},
 'Sanctuary':{l:1,t:'bonus',k:'buff',fx:'sanctuary'},
 'Heroism':{l:1,t:'action',k:'buff',fx:'heroism',conc:true},
 'Protection from Evil and Good':{l:1,t:'action',k:'buff',fx:'protEvil',conc:true},
 'Expeditious Retreat':{l:1,t:'bonus',k:'buff',fx:'expRetreat',conc:true},
 'Sleep':{l:1,t:'action',k:'sleep'},
 "Tasha's Hideous Laughter":{l:1,t:'action',k:'save',save:'wis',fx:'laugh',conc:true,notDumb:true},
 'Thunderwave':{l:1,t:'action',k:'save',save:'con',d:'2d8',dt:'thunder',half:true,multi:4},
 'Shield':{l:1,t:'reaction',k:'react'},
 'Hellish Rebuke':{l:1,t:'reaction',k:'react'}
};
const SPX_NOTE={mocked:'disadvantage on its next attack',bane:'-1d4 on attacks and saves',charmed:'charmed: will not attack you',commanded:'grovels: falls prone and loses its next turn',entangled:'restrained by vines',faerie:'outlined: attacks against it have advantage',prone:'knocked prone',laugh:'prone and helpless with laughter',guided:'next attack against it has advantage',hexed:'takes +1d6 necrotic from your hits',trueStrike:'your next attack against it has advantage'};
const SPX_BUFF={bless:'Bless: +1d4 to your attack rolls and saving throws',shieldOfFaith:'Shield of Faith: +2 AC',sanctuary:'Sanctuary: enemies must pass a Wisdom save to attack you (ends if you attack or cast at an enemy)',heroism:'Heroism: temporary HP each turn, immune to frightened',protEvil:'Protection from Evil and Good: undead attack you with disadvantage',expRetreat:'Expeditious Retreat: Dash as a bonus action',mageArmor:'Mage Armor: AC 13 + Dexterity',shillelagh:'Shillelagh: club or quarterstaff uses your spell ability and a d8'};
function dmSpellInfo(name){
  const base=String(name).replace(/\s*\((high elf|tiefling)\)$/i,'');
  return Object.assign({name:base,racial:/\((high elf|tiefling)\)$/i.test(name)},SPX[base]||{k:'narr',t:'action'});
}
