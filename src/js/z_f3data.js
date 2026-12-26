/* ===================== LEVELING part 2b: spells in combat. Data: every SRD cantrip and 1st-level spell =====================
   st: auto (the app resolves it) | narr (spends the slot, the Dungeon Master narrates it)
   cat: combat | utility.  rg: range in ft (0 = self, 5 = touch).  area: {s:shape, n:size in ft, o:'self'|'point'}
   tgt: enemy | ally | self | area | none.  up: what a higher slot adds.  ct: casting time when longer than an action.
   sum: one short line in our own words. */
const F3_SP={
 /* ----- cantrips ----- */
 'Acid Splash':{st:'auto',cat:'combat',rg:60,tgt:'enemy',sum:'A bubble of acid: one or two creatures next to each other make a Dexterity save or take 1d6 acid.'},
 'Chill Touch':{st:'auto',cat:'combat',rg:120,tgt:'enemy',sum:'A ghostly hand: 1d8 necrotic. The target cannot heal until your next turn; undead it hits attack you with disadvantage.'},
 'Dancing Lights':{st:'narr',cat:'utility',rg:120,conc:true,sum:'Up to four floating lights you can move around.'},
 'Druidcraft':{st:'narr',cat:'utility',rg:30,sum:'Small nature tricks: predict weather, make a flower bloom, light a candle.'},
 'Eldritch Blast':{st:'auto',cat:'combat',rg:120,tgt:'enemy',sum:'A beam of crackling force: spell attack, 1d10 force.'},
 'Fire Bolt':{st:'auto',cat:'combat',rg:120,tgt:'enemy',sum:'A mote of fire: spell attack, 1d10 fire.'},
 'Guidance':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,conc:true,dur:10,sum:'Touch an ally: they add 1d4 to their next ability check (the app adds it). Concentration, 1 minute.'},
 'Light':{st:'narr',cat:'utility',rg:5,sum:'Make an object shine like a torch for an hour.'},
 'Mage Hand':{st:'narr',cat:'utility',rg:30,sum:'A floating spectral hand that handles light objects.'},
 'Mending':{st:'narr',cat:'utility',rg:5,ct:'1 minute',sum:'Fix a single break or tear in an object.'},
 'Message':{st:'narr',cat:'utility',rg:120,sum:'Whisper a message that only the target hears; it can whisper back.'},
 'Minor Illusion':{st:'narr',cat:'utility',rg:30,sum:'A small illusory sound or image for 1 minute.'},
 'Poison Spray':{st:'auto',cat:'combat',rg:10,tgt:'enemy',sum:'A puff of poison gas: Constitution save or 1d12 poison.'},
 'Prestidigitation':{st:'narr',cat:'utility',rg:10,sum:'Tiny magic tricks: clean, chill, warm, flavor or a harmless spark.'},
 'Produce Flame':{st:'auto',cat:'combat',rg:30,tgt:'enemy',sum:'A flame in your hand that you can throw: spell attack, 1d8 fire.'},
 'Ray of Frost':{st:'auto',cat:'combat',rg:60,tgt:'enemy',sum:'A freezing beam: spell attack, 1d8 cold, and the target is 10 ft slower until your next turn.'},
 'Resistance':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,conc:true,dur:10,sum:'Touch an ally: they add 1d4 to their next saving throw (the app adds it). Concentration, 1 minute.'},
 'Sacred Flame':{st:'auto',cat:'combat',rg:60,tgt:'enemy',sum:'Radiant fire falls on a creature: Dexterity save or 1d8 radiant. Cover does not help it.'},
 'Shillelagh':{st:'auto',cat:'combat',rg:0,tgt:'self',sum:'Your club or staff uses your spell ability and deals 1d8 for 1 minute.'},
 'Shocking Grasp':{st:'auto',cat:'combat',rg:5,tgt:'enemy',sum:'Lightning from your hand: spell attack (advantage against metal armor), 1d8 lightning, and it cannot take reactions until its next turn.'},
 'Spare the Dying':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,sum:'Touch a dying ally: they become stable.'},
 'Thaumaturgy':{st:'narr',cat:'utility',rg:30,sum:'A minor wonder: a booming voice, tremors, flickering flames.'},
 'True Strike':{st:'auto',cat:'combat',rg:30,tgt:'enemy',sum:'You read a creature’s defenses: advantage on your first attack against it next turn. Concentration.'},
 'Vicious Mockery':{st:'auto',cat:'combat',rg:60,tgt:'enemy',sum:'A magical insult: Wisdom save or 1d4 psychic and disadvantage on its next attack.'},
 /* ----- 1st level ----- */
 'Alarm':{st:'narr',cat:'utility',rg:30,ct:'1 minute',sum:'A magical alarm guards an area for 8 hours.'},
 'Animal Friendship':{st:'auto',cat:'combat',rg:30,tgt:'enemy',up:{n:1},sum:'Charm a simple beast for 24 hours: Wisdom save.'},
 'Bane':{st:'auto',cat:'combat',rg:30,tgt:'enemy',up:{n:1},sum:'Up to three creatures: Charisma save or −1d4 on attacks and saves. Concentration.'},
 'Bless':{st:'auto',cat:'combat',rg:30,tgt:'ally',n:3,up:{n:1},conc:true,sum:'Up to three allies (you can include yourself) add 1d4 to attacks and saves. Concentration, 1 minute.'},
 'Burning Hands':{st:'auto',cat:'combat',rg:0,tgt:'area',area:{s:'cone',n:15,o:'self'},up:{d:'1d6'},sum:'A 15-ft cone of flame: Dexterity save, 3d6 fire, half on a success.'},
 'Charm Person':{st:'auto',cat:'combat',rg:30,tgt:'enemy',up:{n:1},sum:'Charm a humanoid: Wisdom save (with advantage if you are fighting it).'},
 'Color Spray':{st:'auto',cat:'combat',rg:0,tgt:'area',area:{s:'cone',n:15,o:'self'},up:{d:'2d10'},sum:'Dazzling colors in a 15-ft cone: 6d10 hit points of creatures are blinded, weakest first, until the end of your next turn.'},
 'Command':{st:'auto',cat:'combat',rg:60,tgt:'enemy',up:{n:1},sum:'A one-word command (the app uses “Grovel”): Wisdom save or it falls prone and loses its turn.'},
 'Comprehend Languages':{st:'narr',cat:'utility',rg:0,sum:'Understand any spoken or written language for 1 hour.'},
 'Create or Destroy Water':{st:'narr',cat:'utility',rg:30,sum:'Create or destroy up to 10 gallons of water.'},
 'Cure Wounds':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,up:{d:'1d8'},sum:'Touch a creature: it heals 1d8 + your spell modifier.'},
 'Detect Evil and Good':{st:'narr',cat:'utility',rg:0,conc:true,sum:'Sense aberrations, celestials, fiends, undead and hallowed places within 30 ft.'},
 'Detect Magic':{st:'narr',cat:'utility',rg:0,conc:true,sum:'Sense magic within 30 ft and see its aura.'},
 'Detect Poison and Disease':{st:'narr',cat:'utility',rg:0,conc:true,sum:'Sense poisons, poisonous creatures and diseases within 30 ft.'},
 'Disguise Self':{st:'narr',cat:'utility',rg:0,sum:'Change how you look for 1 hour.'},
 'Divine Favor':{st:'auto',cat:'combat',rg:0,tgt:'self',conc:true,dur:10,sum:'Your weapon hits deal 1d4 extra radiant damage. Concentration, 1 minute.'},
 'Entangle':{st:'auto',cat:'combat',rg:90,tgt:'area',area:{s:'square',n:20,o:'point'},conc:true,dur:10,zone:'entangle',sum:'Vines fill a 20-ft square: Strength save or restrained. The square is hard to cross. Concentration.'},
 'Expeditious Retreat':{st:'auto',cat:'combat',rg:0,tgt:'self',sum:'Dash now, and as a bonus action on each later turn. Concentration.'},
 'Faerie Fire':{st:'auto',cat:'combat',rg:60,tgt:'area',area:{s:'cube',n:20,o:'point'},conc:true,sum:'Light outlines everything in a 20-ft cube: Dexterity save or attacks against it have advantage. Concentration.'},
 'False Life':{st:'auto',cat:'combat',rg:0,tgt:'self',up:{temp:5},sum:'You gain 1d4 + 4 temporary hit points.'},
 'Feather Fall':{st:'narr',cat:'utility',rg:60,ct:'reaction when someone falls',sum:'Up to five falling creatures drift down safely.'},
 'Find Familiar':{st:'narr',cat:'utility',rg:10,ct:'1 hour',sum:'A spirit companion in the form of a small animal (the Dungeon Master plays it).'},
 'Fog Cloud':{st:'auto',cat:'combat',rg:120,tgt:'area',area:{s:'sphere',n:20,o:'point'},up:{r:20},conc:true,dur:600,zone:'fog',sum:'A 20-ft-radius cloud of fog: nobody can see in it. Concentration.'},
 'Goodberry':{st:'auto',cat:'combat',rg:5,tgt:'self',sum:'Ten magic berries: eating one (an action) heals 1 HP.'},
 'Grease':{st:'auto',cat:'combat',rg:60,tgt:'area',area:{s:'square',n:10,o:'point'},dur:10,zone:'grease',sum:'Slick grease covers a 10-ft square: Dexterity save or fall prone, also at the end of a turn there.'},
 'Guiding Bolt':{st:'auto',cat:'combat',rg:120,tgt:'enemy',up:{d:'1d6'},sum:'A flash of light: spell attack, 4d6 radiant, and the next attack against it has advantage.'},
 'Healing Word':{st:'auto',cat:'combat',rg:60,tgt:'ally',n:1,up:{d:'1d4'},sum:'Bonus action: a creature you can see within 60 ft heals 1d4 + your spell modifier.'},
 'Hellish Rebuke':{st:'auto',cat:'combat',rg:60,tgt:'none',up:{d:'1d10'},sum:'Reaction when hurt: the attacker makes a Dexterity save or takes 2d10 fire (half on a success).'},
 'Heroism':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,up:{n:1},conc:true,sum:'An ally you touch is brave: no fear and temporary HP each turn. Concentration.'},
 'Hex':{st:'auto',cat:'combat',rg:90,tgt:'enemy',sum:'Curse a creature: your hits deal 1d6 extra necrotic. Concentration.'},
 "Hunter's Mark":{st:'auto',cat:'combat',rg:90,tgt:'enemy',conc:true,sum:'Bonus action: mark a creature; your weapon hits deal 1d6 extra. Concentration.'},
 'Identify':{st:'narr',cat:'utility',rg:5,ct:'1 minute',sum:'Learn the properties of a magic item.'},
 'Illusory Script':{st:'narr',cat:'utility',rg:5,ct:'1 minute',sum:'Write a message only chosen readers can understand.'},
 'Inflict Wounds':{st:'auto',cat:'combat',rg:5,tgt:'enemy',up:{d:'1d10'},sum:'Touch: melee spell attack, 3d10 necrotic.'},
 'Jump':{st:'narr',cat:'utility',rg:5,sum:'A creature’s jumps are three times as long for 1 minute.'},
 'Longstrider':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,up:{n:1},sum:'An ally you touch gets +10 ft speed for 1 hour.'},
 'Mage Armor':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,sum:'An ally without armor gets AC 13 + Dexterity for 8 hours.'},
 'Magic Missile':{st:'auto',cat:'combat',rg:120,tgt:'enemy',up:{darts:1},sum:'Three darts of force that never miss, 1d4 + 1 each.'},
 'Protection from Evil and Good':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,conc:true,sum:'An ally you touch is warded: undead and fiends attack it with disadvantage. Concentration.'},
 'Purify Food and Drink':{st:'narr',cat:'utility',rg:10,sum:'Make food and drink safe to eat.'},
 'Sanctuary':{st:'auto',cat:'combat',rg:30,tgt:'ally',n:1,sum:'Bonus action: enemies must pass a Wisdom save to attack the warded ally.'},
 'Shield':{st:'auto',cat:'combat',rg:0,tgt:'none',sum:'Reaction when hit: +5 AC until your next turn.'},
 'Shield of Faith':{st:'auto',cat:'combat',rg:60,tgt:'ally',n:1,conc:true,sum:'Bonus action: an ally gets +2 AC. Concentration.'},
 'Silent Image':{st:'narr',cat:'utility',rg:60,conc:true,sum:'A silent illusion of an object or creature, up to a 15-ft cube.'},
 'Sleep':{st:'auto',cat:'combat',rg:90,tgt:'area',area:{s:'sphere',n:20,o:'point'},up:{d:'2d8'},sum:'5d8 hit points of creatures in a 20-ft radius fall asleep, weakest first. Undead and elves are immune.'},
 'Speak with Animals':{st:'narr',cat:'utility',rg:0,sum:'Talk with beasts for 10 minutes.'},
 "Tasha's Hideous Laughter":{st:'auto',cat:'combat',rg:30,tgt:'enemy',sum:'Wisdom save or it falls prone laughing, unable to act. A new save each turn. Concentration.'},
 "Tenser's Floating Disk":{st:'narr',cat:'utility',rg:30,sum:'A floating disk carries up to 500 pounds behind you.'},
 'Thunderwave':{st:'auto',cat:'combat',rg:0,tgt:'area',area:{s:'cube',n:15,o:'self'},up:{d:'1d8'},sum:'A 15-ft cube of thunder from you: Constitution save, 2d8 thunder and pushed 10 ft (half and no push on a success).'},
 'Unseen Servant':{st:'narr',cat:'utility',rg:60,sum:'An invisible helper does simple chores for an hour.'},
 'Witch Bolt':{st:'auto',cat:'combat',rg:30,tgt:'enemy',up:{d:'1d12'},conc:true,sum:'A beam of lightning: spell attack, 1d12. While you concentrate, your action can deal 1d12 again automatically.'},
 'Divine Smite':null
};
delete F3_SP['Divine Smite'];
/* new rules entries for spells the engine did not know yet, and a few corrections */
Object.assign(SPX,{
 'Guidance':{l:0,t:'action',k:'f3buff',fx:'guid',conc:true},
 'Resistance':{l:0,t:'action',k:'f3buff',fx:'resist',conc:true},
 'Spare the Dying':{l:0,t:'action',k:'f3stab'},
 'Color Spray':{l:1,t:'action',k:'f3area'},
 'Divine Favor':{l:1,t:'bonus',k:'f3self',fx:'dfavor',conc:true},
 "Hunter's Mark":{l:1,t:'bonus',k:'mark',fx:'hmark',conc:true},
 'Fog Cloud':{l:1,t:'action',k:'f3area',conc:true},
 'Goodberry':{l:1,t:'action',k:'f3self'},
 'Longstrider':{l:1,t:'action',k:'f3buff',fx:'longstr'}
});
['Burning Hands','Thunderwave','Faerie Fire','Entangle','Grease','Sleep'].forEach(n=>{SPX[n].f3area=true});
SPX['Sacred Flame'].nocover=true;
SPX['Witch Bolt'].conc=true;
['Bless','Shield of Faith','Heroism','Protection from Evil and Good','Sanctuary','Mage Armor'].forEach(n=>{SPX[n].f3ally=true});
Object.assign(SPX_RG,{'Bless':30,'Cure Wounds':5,'Healing Word':60,'Heroism':5,'Shield of Faith':60,'Sanctuary':30,'Protection from Evil and Good':5,'Mage Armor':5,'Guidance':5,'Resistance':5,'Spare the Dying':5,'Longstrider':5,"Hunter's Mark":90,'Fog Cloud':120,'Color Spray':15});
/* the two SRD spells the class lists were missing */
SCH['Color Spray']='Illusion';SCH["Tenser's Floating Disk"]='Conjuration';
(function(){const s=CLASSES.sorcerer.spell.list,w=CLASSES.wizard.spell.list;if(!s.includes('Color Spray'))s.splice(s.indexOf('Comprehend Languages'),0,'Color Spray');if(!w.includes('Color Spray'))w.splice(w.indexOf('Comprehend Languages'),0,'Color Spray');if(!w.includes("Tenser's Floating Disk"))w.splice(w.indexOf('Thunderwave')+1,0,"Tenser's Floating Disk")})();
/* story spells: the engine needs their level and casting time too */
const F3_CANTRIPS=['Acid Splash','Chill Touch','Dancing Lights','Druidcraft','Eldritch Blast','Fire Bolt','Guidance','Light','Mage Hand','Mending','Message','Minor Illusion','Poison Spray','Prestidigitation','Produce Flame','Ray of Frost','Resistance','Sacred Flame','Shillelagh','Shocking Grasp','Spare the Dying','Thaumaturgy','True Strike','Vicious Mockery'];
Object.keys(F3_SP).forEach(n=>{if(!SPX[n])SPX[n]={l:F3_CANTRIPS.includes(n)?0:1,t:n==='Feather Fall'?'reaction':'action',k:'narr'};if(F3_SP[n].conc&&SPX[n].k==='narr')SPX[n].conc=true});
/* a spell's numbers at a given slot level */
function f3Base(raw){return String(raw).replace(/\s*\((high elf|tiefling)\)$/i,'')}
function f3Up(info,lv){
  const S=F3_SP[info.name]||{},u=S.up,base=info.l||0,x=Math.max(0,lv-base);info.slot=lv;if(!u||!x||!base)return info;
  const add=(d,k)=>{const m=String(d||'').match(/^(\d+)d(\d+)([+-]\d+)?$/),a=String(k).match(/^(\d+)d(\d+)$/);if(!m||!a||m[2]!==a[2])return d;return (+m[1]+(+a[1])*x)+'d'+m[2]+(m[3]||'')};
  if(u.d){info.d=add(info.d,u.d);info.upTxt='+'+u.d.replace(/^1/,'')+' per level'}
  if(u.n){info.multi=(info.multi||S.n||1)+u.n*x;info.n=(S.n||1)+u.n*x}
  if(u.darts)info.darts=3+u.darts*x;
  if(u.temp)info.d=info.d.replace(/\+(\d+)$/,(m,n)=>'+'+(+n+u.temp*x));
  if(u.r)info.radius=(S.area?S.area.n:0)+u.r*x;
  return info;
}
function f3UpText(name){const u=(F3_SP[name]||{}).up;if(!u)return '';return u.d?'+'+u.d+' per slot level above 1st':u.n?'+'+u.n+' target per slot level above 1st':u.darts?'+1 dart per slot level above 1st':u.temp?'+5 temporary HP per slot level above 1st':u.r?'+20 ft radius per slot level above 1st':''}
