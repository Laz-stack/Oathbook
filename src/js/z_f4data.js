/* ===================== LEVELING part 2c: 2nd-level spells in fights (no new map systems). Data =====================
   Same fields as F3_SP. st: auto | narr | no (not yet in fights: the reason is in F4_NOTYET).
   Every 2nd-level spell the app knows (the class lists in LV_L2). Summaries are in our own words. */
Object.assign(F3_SP,{
 /* ----- automatic ----- */
 'Acid Arrow':{st:'auto',cat:'combat',rg:90,tgt:'enemy',att:true,up:{d:'1d4',later:'1d4'},sum:'A green arrow of acid: spell attack, 4d4 acid now and 2d4 more at the end of its next turn. A miss still splashes for half the first damage.'},
 'Aid':{st:'auto',cat:'combat',rg:30,tgt:'ally',n:3,up:{hp:5},sum:'Up to three allies gain 5 hit points and 5 maximum hit points for 8 hours. It can bring a fallen ally back to 5 HP.'},
 'Barkskin':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,conc:true,sum:'An ally’s skin turns as hard as bark: their AC is at least 16. Concentration, 1 hour.'},
 'Blindness/Deafness':{st:'auto',cat:'combat',rg:30,tgt:'enemy',up:{n:1},opts:[['blind','Blinded'],['deaf','Deafened']],sum:'Constitution save or the target is blinded (or deafened) for 1 minute. It repeats the save at the end of each of its turns.'},
 'Blur':{st:'auto',cat:'combat',rg:0,tgt:'self',conc:true,sum:'Your outline wavers: attacks against you have disadvantage (not from creatures that sense you without sight). Concentration, 1 minute.'},
 'Enhance Ability':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,up:{n:1},conc:true,opts:[['con','Bear’s Endurance'],['str','Bull’s Strength'],['dex','Cat’s Grace'],['cha','Eagle’s Splendor'],['int','Fox’s Cunning'],['wis','Owl’s Wisdom']],sum:'Allies gain advantage on checks with one ability. Bear’s Endurance also gives 2d6 temporary HP. Concentration, 1 hour.'},
 'Enlarge/Reduce':{st:'auto',cat:'combat',rg:30,tgt:'ally',n:1,conc:true,opts:[['enlarge','Enlarge an ally'],['reduce','Reduce an enemy']],sum:'Enlarge an ally (+1d4 weapon damage, advantage on Strength checks and saves) or shrink an enemy (Constitution save: 1d4 less weapon damage, disadvantage on Strength checks and saves). Concentration, 1 minute.'},
 'Flame Blade':{st:'auto',cat:'combat',rg:0,tgt:'self',conc:true,up:{d2:'1d6'},sum:'Bonus action: a fiery blade forms in your hand. On later turns your action can swing it: melee spell attack, 3d6 fire. Concentration, 10 minutes.'},
 'Heat Metal':{st:'auto',cat:'combat',rg:60,tgt:'enemy',up:{d:'1d8'},conc:true,sum:'Metal the target carries glows red-hot: 2d8 fire. A held weapon: Constitution save or it is dropped; if it is kept, the target has disadvantage on attacks until your next turn. Worn armor cannot be dropped. Bonus action later: burn it again. Concentration, 1 minute.'},
 'Hold Person':{st:'auto',cat:'combat',rg:60,tgt:'enemy',up:{n:1},conc:true,sum:'A humanoid makes a Wisdom save or is paralyzed. It repeats the save at the end of each of its turns. Concentration, 1 minute.'},
 'Invisibility':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,up:{n:1},conc:true,sum:'An ally you touch turns invisible until it attacks or casts a spell. Concentration, 1 hour.'},
 'Lesser Restoration':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,sum:'Touch an ally to end one condition: paralyzed, blinded, poisoned or deafened (or a disease).'},
 'Magic Weapon':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,conc:true,sum:'Bonus action: a weapon you touch becomes magical, +1 to attack and damage rolls. Concentration, 1 hour.'},
 'Misty Step':{st:'auto',cat:'combat',rg:30,tgt:'point',sum:'Bonus action: silver mist carries you up to 30 ft to an empty space you can see. Teleporting does not provoke opportunity attacks.'},
 'Pass without Trace':{st:'auto',cat:'combat',rg:0,tgt:'self',conc:true,sum:'A veil of shadow: you and allies within 30 ft of you get +10 to Stealth checks. Concentration, 1 hour.'},
 'Ray of Enfeeblement':{st:'auto',cat:'combat',rg:60,tgt:'enemy',att:true,conc:true,sum:'A black beam: spell attack. On a hit, the target’s weapon attacks that use Strength deal half damage. It makes a Constitution save at the end of each of its turns to end it. Concentration, 1 minute.'},
 'Scorching Ray':{st:'auto',cat:'combat',rg:120,tgt:'enemy',att:true,up:{rays:1},sum:'Three rays of fire, each a spell attack for 2d6 fire. Aim all of them at one target or spread them out.'},
 'Shatter':{st:'auto',cat:'combat',rg:60,tgt:'area',area:{s:'sphere',n:10,o:'point'},up:{d:'1d8'},sum:'A painful ringing bursts in a 10-ft radius: Constitution save, 3d8 thunder, half on a success.'},
 'Warding Bond':{st:'auto',cat:'combat',rg:5,tgt:'ally',n:1,sum:'Bond with another creature you touch: it gets +1 AC and saving throws and takes half damage from everything, but you take the same damage it takes. Ends if you drop to 0 HP or are more than 60 ft apart.'},
 /* ----- story spells (the slot is spent, the Dungeon Master describes it) ----- */
 'Alter Self':{st:'narr',cat:'utility',rg:0,conc:true,sum:'Change your looks, adapt to water, or grow claws or fangs. Concentration, 1 hour.'},
 'Animal Messenger':{st:'narr',cat:'utility',rg:30,sum:'A tiny animal carries a short message to someone you describe.'},
 'Arcane Lock':{st:'narr',cat:'utility',rg:5,sum:'Magically lock a door, window, gate or chest.'},
 'Augury':{st:'narr',cat:'utility',rg:0,ct:'1 minute',sum:'Ask about a plan for the next half hour and receive an omen: good, bad, both or nothing.'},
 'Continual Flame':{st:'narr',cat:'utility',rg:5,sum:'A flame as bright as a torch that gives no heat and never goes out.'},
 'Darkvision':{st:'narr',cat:'utility',rg:5,sum:'A willing creature sees in the dark up to 60 ft for 8 hours.'},
 'Detect Thoughts':{st:'narr',cat:'utility',rg:0,conc:true,sum:'Read the surface thoughts of creatures near you. Concentration, 1 minute.'},
 'Find Traps':{st:'narr',cat:'utility',rg:120,sum:'Sense whether there is a trap in sight, but not exactly where.'},
 'Gentle Repose':{st:'narr',cat:'utility',rg:5,sum:'Keep a body from decaying or rising as undead for 10 days.'},
 'Knock':{st:'narr',cat:'utility',rg:60,sum:'A loud knock opens a locked or stuck door, chest or lock.'},
 'Locate Animals or Plants':{st:'narr',cat:'utility',rg:0,sum:'Learn the direction and distance of a kind of animal or plant within 5 miles.'},
 'Locate Object':{st:'narr',cat:'utility',rg:0,conc:true,sum:'Sense the direction of an object you know within 1,000 ft. Concentration, 10 minutes.'},
 'Magic Mouth':{st:'narr',cat:'utility',rg:30,ct:'1 minute',sum:'An object speaks a message when something you choose happens.'},
 'Prayer of Healing':{st:'narr',cat:'utility',rg:30,ct:'10 minutes',sum:'Up to six creatures regain 2d8 + your spell modifier hit points.'},
 'Protection from Poison':{st:'narr',cat:'utility',rg:5,sum:'Neutralize a poison in a creature and protect it from poison for 1 hour.'},
 'Rope Trick':{st:'narr',cat:'utility',rg:5,sum:'A rope leads up to a hidden pocket space where eight creatures can rest for an hour.'},
 'See Invisibility':{st:'narr',cat:'utility',rg:0,sum:'See invisible creatures and objects for 1 hour.'},
 'Spider Climb':{st:'narr',cat:'utility',rg:5,conc:true,sum:'A creature can climb walls and ceilings with free hands. Concentration, 1 hour.'},
 /* ----- not yet in fights ----- */
 'Calm Emotions':{st:'no',cat:'utility',rg:60,conc:true,sum:'Charisma save: calm a group, ending fear and charm or making them indifferent. Concentration, 1 minute.'},
 'Darkness':{st:'no',cat:'combat',rg:60,conc:true,sum:'A 15-ft sphere of magical darkness that normal sight cannot pierce. Concentration, 10 minutes.'},
 'Enthrall':{st:'no',cat:'utility',rg:60,sum:'Wisdom save: listeners have trouble noticing anyone but you for 1 minute.'},
 'Flaming Sphere':{st:'no',cat:'combat',rg:60,conc:true,sum:'A rolling ball of fire you steer: Dexterity save, 2d6 fire. Concentration, 1 minute.'},
 'Gust of Wind':{st:'no',cat:'combat',rg:0,conc:true,sum:'A 60-ft line of strong wind pushes creatures away and blows out flames. Concentration, 1 minute.'},
 'Levitate':{st:'no',cat:'utility',rg:60,conc:true,sum:'A creature or object floats up to 20 ft (an unwilling one makes a Constitution save). Concentration, 10 minutes.'},
 'Mirror Image':{st:'no',cat:'combat',rg:0,sum:'Three illusory copies of you make attacks likely to hit them instead. 1 minute.'},
 'Moonbeam':{st:'no',cat:'combat',rg:120,conc:true,sum:'A beam of moonlight you can move: Constitution save, 2d10 radiant. Concentration, 1 minute.'},
 'Silence':{st:'no',cat:'utility',rg:120,conc:true,sum:'A 20-ft sphere where no sound exists. Concentration, 10 minutes.'},
 'Spike Growth':{st:'no',cat:'combat',rg:150,conc:true,sum:'A 20-ft radius of hidden spikes: 2d4 piercing for every 5 ft moved through it. Concentration, 10 minutes.'},
 'Spiritual Weapon':{st:'no',cat:'combat',rg:60,sum:'Bonus action: a floating weapon that strikes for 1d8 + your spell modifier each turn. 1 minute.'},
 'Suggestion':{st:'no',cat:'utility',rg:30,conc:true,sum:'Wisdom save: the target follows a reasonable-sounding suggestion. Concentration, up to 8 hours.'},
 'Web':{st:'no',cat:'combat',rg:60,conc:true,sum:'Sticky webs fill a 20-ft cube: Dexterity save or restrained. Concentration, 1 hour.'},
 'Zone of Truth':{st:'no',cat:'utility',rg:60,sum:'Charisma save: creatures in a 15-ft radius cannot knowingly lie for 10 minutes.'}
});
/* why a spell is not ready in fights yet (outside fights, Cast still writes it into the message box) */
const F4_NOTYET={
 'Darkness':'needs darkness areas on the map','Flaming Sphere':'needs a fire token on the map','Gust of Wind':'needs a lasting wind line on the map',
 'Mirror Image':'needs illusory copies the app can track','Moonbeam':'needs a moving beam on the map','Silence':'needs silence areas on the map',
 'Spike Growth':'needs spike areas on the map','Spiritual Weapon':'needs a weapon token on the map','Web':'needs web areas on the map',
 'Calm Emotions':'enemies would need an app-rolled save first','Enthrall':'enemies would need an app-rolled save first','Levitate':'enemies would need an app-rolled save first',
 'Suggestion':'enemies would need an app-rolled save first','Zone of Truth':'enemies would need an app-rolled save first'};
/* the rules engine: level, casting time and kind */
Object.assign(SPX,{
 'Acid Arrow':{l:2,t:'action',k:'f4',d:'4d4',dt:'acid',later:'2d4'},
 'Aid':{l:2,t:'action',k:'f4',hp:5},
 'Barkskin':{l:2,t:'action',k:'f4',conc:true},
 'Blindness/Deafness':{l:2,t:'action',k:'f4',save:'con'},
 'Blur':{l:2,t:'action',k:'f4',conc:true},
 'Enhance Ability':{l:2,t:'action',k:'f4',conc:true},
 'Enlarge/Reduce':{l:2,t:'action',k:'f4',save:'con',conc:true},
 'Flame Blade':{l:2,t:'bonus',k:'f4',d:'3d6',dt:'fire',conc:true},
 'Heat Metal':{l:2,t:'action',k:'f4',d:'2d8',dt:'fire',save:'con',conc:true},
 'Hold Person':{l:2,t:'action',k:'f4',save:'wis',conc:true},
 'Invisibility':{l:2,t:'action',k:'f4',conc:true},
 'Lesser Restoration':{l:2,t:'action',k:'f4'},
 'Magic Weapon':{l:2,t:'bonus',k:'f4',conc:true},
 'Misty Step':{l:2,t:'bonus',k:'f4'},
 'Pass without Trace':{l:2,t:'action',k:'f4',conc:true},
 'Ray of Enfeeblement':{l:2,t:'action',k:'f4',conc:true},
 'Scorching Ray':{l:2,t:'action',k:'f4',d:'2d6',dt:'fire',rays:3},
 'Shatter':{l:2,t:'action',k:'f4',d:'3d8',dt:'thunder',save:'con'},
 'Warding Bond':{l:2,t:'action',k:'f4'}
});
Object.keys(F3_SP).forEach(n=>{if(!SPX[n]&&F3_SP[n].st!=='auto'&&(LV_SPD[n]||F4_NOTYET[n]))SPX[n]={l:2,t:'action',k:'narr',conc:!!F3_SP[n].conc}});
Object.assign(SPX_RG,{'Acid Arrow':90,'Scorching Ray':120,'Blindness/Deafness':30,'Enlarge/Reduce':30,'Hold Person':60,'Heat Metal':60,'Ray of Enfeeblement':60,'Flame Blade':5,'Shatter':60});
const F4_ATK=['Acid Arrow','Ray of Enfeeblement','Scorching Ray'];
/* concentration: how long (rounds) and the key on the caster when it is on themself */
Object.assign(FX_CONC_R,{'Barkskin':600,'Blur':10,'Enhance Ability':600,'Enlarge/Reduce':10,'Flame Blade':100,'Heat Metal':10,'Hold Person':10,'Invisibility':600,'Magic Weapon':600,'Pass without Trace':600,'Ray of Enfeeblement':10});
Object.assign(FX_CONC_KEY,{'Blur':'blur','Flame Blade':'fblade','Pass without Trace':'pwt'});
/* creatures that sense without sight (SRD 5.1 stat blocks): blindsight range in ft */
const F4_BLINDSIGHT={giantbat:60,giantwolfspider:10,poisonoussnake:10};
/* the metal each creature carries (SRD 5.1 stat blocks): a: medium or heavy metal armor, w: metal weapon */
const F4_METAL={goblin:{w:'Scimitar'},skeleton:{w:'Shortsword'},bandit:{w:'Scimitar'},kobold:{w:'Dagger'},cultist:{w:'Scimitar'},guard:{a:'chain shirt',w:'Spear'},orc:{w:'Greataxe'}};
/* a higher slot: more rays, more Aid, Flame Blade every two levels, the acid's later damage */
(function(){
  const up=f3Up;f3Up=function(info,lv){const r=up.apply(this,arguments);const S=F3_SP[info.name]||{},u=S.up,base=info.l||0,x=Math.max(0,lv-base);if(!u||!x||!base)return r;
    if(u.rays)info.rays=3+u.rays*x;if(u.hp)info.hp=5+u.hp*x;
    if(u.d2){const k=Math.floor(x/2);if(k)info.d=info.d.replace(/^(\d+)d6/,(m,n)=>(+n+k)+'d6')}
    if(u.later&&info.later)info.later=info.later.replace(/^(\d+)d4/,(m,n)=>(+n+x)+'d4');return r};
  f3UpText=function(name){const S=F3_SP[name]||{},u=S.up;if(!u)return '';const L=(SPX[name]||{}).l||1,ab='above '+F3_ORD[L];
    return u.d&&u.later?'+'+u.d+' to both hits per slot level '+ab:u.d?'+'+u.d+' per slot level '+ab:u.n?'+'+u.n+' target per slot level '+ab:u.darts?'+1 dart per slot level '+ab:u.rays?'+1 ray per slot level '+ab:u.temp?'+5 temporary HP per slot level '+ab:u.hp?'+5 hit points per slot level '+ab:u.r?'+20 ft radius per slot level '+ab:u.d2?'+1d6 for every two slot levels '+ab:''};
})();
