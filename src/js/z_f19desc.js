/* ===== SPELL DESCRIPTIONS: every spell in the app, in plain words (SRD 5.1, paraphrased) =====
   [casting time, range, duration, concentration (1) or not (0), what it does, how it gets stronger (optional)]
   Shown in the spell popup, on the cast card and in the level-up and Prepare pickers. They describe the spell; how the app runs it is unchanged. */
const F19_CANT='At character levels 5, 11 and 17 the damage grows: ';
const F19={
/* ---------- cantrips ---------- */
 'Acid Splash':['Action','60 ft','Instantaneous',0,'Throw a bubble of acid at one creature, or at two creatures standing within 5 ft of each other. Each makes a Dexterity save or takes 1d6 acid damage.',F19_CANT+'2d6, 3d6, 4d6.'],
 'Chill Touch':['Action','120 ft','1 round',0,'A ghostly hand grips a creature: ranged spell attack, 1d8 necrotic damage. Until your next turn it cannot regain hit points, and an undead target has disadvantage attacking you.',F19_CANT+'2d8, 3d8, 4d8.'],
 'Dancing Lights':['Action','120 ft','Up to 1 minute',1,'Up to four floating lights, like torches, that you can move around with a bonus action. Each lights a small area with dim light.'],
 'Druidcraft':['Action','30 ft','Instantaneous',0,'Small nature tricks: predict tomorrow’s weather, make a flower bloom, light or put out a candle, or make a harmless sight, sound or smell.'],
 'Eldritch Blast':['Action','120 ft','Instantaneous',0,'A beam of crackling energy: ranged spell attack, 1d10 force damage.','More beams at character levels 5, 11 and 17 (2, 3, then 4); each beam is a separate attack.'],
 'Fire Bolt':['Action','120 ft','Instantaneous',0,'Hurl a mote of fire: ranged spell attack, 1d10 fire damage. It can set loose flammable things alight.',F19_CANT+'2d10, 3d10, 4d10.'],
 'Guidance':['Action','Touch','Up to 1 minute',1,'Touch a willing creature. Once before the spell ends, it can add 1d4 to one ability check.'],
 'Light':['Action','Touch','1 hour',0,'An object you touch shines like a torch: bright light around it and dim light a little further.'],
 'Mage Hand':['Action','30 ft','1 minute',0,'A floating spectral hand that can carry, open or handle light things (up to 10 pounds). It cannot attack or use magic items.'],
 'Mending':['1 minute','Touch','Instantaneous',0,'Repair one break or tear in an object, such as a snapped chain link, a ripped cloak or a cracked key.'],
 'Message':['Action','120 ft','1 round',0,'Whisper a message to a creature you point at. Only it hears you, and it can whisper back.'],
 'Minor Illusion':['Action','30 ft','1 minute',0,'Create a sound, or the still image of an object no bigger than a 5-ft cube. A creature that studies it carefully can see it is fake.'],
 'Poison Spray':['Action','10 ft','Instantaneous',0,'A puff of toxic gas at one creature: Constitution save or 1d12 poison damage.',F19_CANT+'2d12, 3d12, 4d12.'],
 'Prestidigitation':['Action','10 ft','Up to 1 hour',0,'Small magic tricks: a harmless spark, cleaning or soiling something small, warming or chilling food, a little mark, or a tiny trinket that lasts a moment.'],
 'Produce Flame':['Action','Self','10 minutes',0,'A flame dances in your hand and gives light. You can throw it at a creature within 30 ft: ranged spell attack, 1d8 fire damage.',F19_CANT+'2d8, 3d8, 4d8.'],
 'Ray of Frost':['Action','60 ft','Instantaneous',0,'A freezing beam: ranged spell attack, 1d8 cold damage, and the target’s speed drops by 10 ft until your next turn.',F19_CANT+'2d8, 3d8, 4d8.'],
 'Resistance':['Action','Touch','Up to 1 minute',1,'Touch a willing creature. Once before the spell ends, it can add 1d4 to one saving throw.'],
 'Sacred Flame':['Action','60 ft','Instantaneous',0,'Holy fire falls on a creature you can see: Dexterity save or 1d8 radiant damage. Cover does not help against it.',F19_CANT+'2d8, 3d8, 4d8.'],
 'Shillelagh':['Bonus action','Touch','1 minute',0,'Your club or quarterstaff fills with nature’s power: attacks with it use your spellcasting ability and deal 1d8 damage.'],
 'Shocking Grasp':['Action','Touch','Instantaneous',0,'Lightning jumps from your hand: melee spell attack (advantage against metal armor), 1d8 lightning damage, and the target cannot take reactions until its next turn.',F19_CANT+'2d8, 3d8, 4d8.'],
 'Spare the Dying':['Action','Touch','Instantaneous',0,'Touch a creature at 0 hit points: it becomes stable and stops making death saves. It does not heal it.'],
 'Thaumaturgy':['Action','30 ft','Up to 1 minute',0,'A small sign of divine power: your voice booms, flames flicker, the ground shakes, doors fly open or your eyes change.'],
 'True Strike':['Action','30 ft','Up to 1 round',1,'You glimpse a target’s defenses: your first attack roll against it on your next turn has advantage.'],
 'Vicious Mockery':['Action','60 ft','Instantaneous',0,'A stream of magical insults: Wisdom save or 1d4 psychic damage, and the target has disadvantage on its next attack roll.',F19_CANT+'2d4, 3d4, 4d4.'],
/* ---------- 1st level ---------- */
 'Alarm':['1 minute','30 ft','8 hours',0,'Guard a door, window or small area. When a creature you did not exclude enters it, you hear a mental ping or a bell rings.'],
 'Animal Friendship':['Action','30 ft','24 hours',0,'Show a beast you mean no harm: if it fails a Wisdom save it is charmed by you. Clever beasts are not affected.','One more beast for each slot level above 1st.'],
 'Bane':['Action','30 ft','Up to 1 minute',1,'Up to three creatures make a Charisma save. Each that fails subtracts 1d4 from its attack rolls and saving throws.','One more creature for each slot level above 1st.'],
 'Bless':['Action','30 ft','Up to 1 minute',1,'Up to three creatures add 1d4 to their attack rolls and saving throws.','One more creature for each slot level above 1st.'],
 'Burning Hands':['Action','Self (15-ft cone)','Instantaneous',0,'A sheet of flame shoots from your hands. Each creature in the cone makes a Dexterity save: 3d6 fire damage, half on a success.','1d6 more damage for each slot level above 1st.'],
 'Charm Person':['Action','30 ft','1 hour',0,'A humanoid makes a Wisdom save (easier if you are fighting it) or sees you as a friendly acquaintance. It knows it was charmed afterward.','One more creature for each slot level above 1st.'],
 'Color Spray':['Action','Self (15-ft cone)','1 round',0,'A dazzling flash of colors. Roll 6d10: creatures in the cone are blinded until your next turn, weakest first, until the total runs out.','2d10 more for each slot level above 1st.'],
 'Command':['Action','60 ft','1 round',0,'Speak a one-word command such as “drop”, “flee” or “grovel”. The target makes a Wisdom save or obeys on its next turn.','One more creature for each slot level above 1st.'],
 'Comprehend Languages':['Action','Self','1 hour',0,'You understand the literal meaning of any spoken language you hear, and of writing you touch.'],
 'Create or Destroy Water':['Action','30 ft','Instantaneous',0,'Create up to 10 gallons of clean water, or a light rain, or destroy the same amount of water or fog.','10 more gallons for each slot level above 1st.'],
 'Cure Wounds':['Action','Touch','Instantaneous',0,'A creature you touch regains 1d8 + your spellcasting modifier hit points. It does not work on undead or constructs.','1d8 more healing for each slot level above 1st.'],
 'Detect Evil and Good':['Action','Self','Up to 10 minutes',1,'You sense aberrations, celestials, elementals, fey, fiends and undead within 30 ft, and places that are blessed or cursed.'],
 'Detect Magic':['Action','Self','Up to 10 minutes',1,'You sense magic within 30 ft and can see a faint aura around magical creatures and things, and learn what kind of magic it is.'],
 'Detect Poison and Disease':['Action','Self','Up to 10 minutes',1,'You sense poisons, poisonous creatures and diseases within 30 ft, and what kind they are.'],
 'Disguise Self':['Action','Self','1 hour',0,'Change how you look, clothes and gear included. It is only an illusion: touching it or a careful look can reveal it.'],
 'Divine Favor':['Bonus action','Self','Up to 1 minute',1,'Your weapon glows with holy power: your weapon hits deal 1d4 extra radiant damage.'],
 'Entangle':['Action','90 ft','Up to 1 minute',1,'Grasping weeds fill a 20-ft square and make it difficult terrain. Creatures there when it appears make a Strength save or are restrained; they can use an action to pull free.'],
 'Expeditious Retreat':['Bonus action','Self','Up to 10 minutes',1,'You can take the Dash action as a bonus action now and on each of your turns.'],
 'Faerie Fire':['Action','60 ft','Up to 1 minute',1,'Creatures in a 20-ft cube make a Dexterity save or glow with light. Attacks against glowing creatures have advantage, and they cannot hide by being invisible.'],
 'False Life':['Action','Self','1 hour',0,'You gain 1d4 + 4 temporary hit points.','5 more temporary hit points for each slot level above 1st.'],
 'Feather Fall':['Reaction','60 ft','1 minute',0,'When you or others nearby fall, up to five falling creatures drift down slowly and take no falling damage.'],
 'Find Familiar':['1 hour','10 ft','Instantaneous',0,'A spirit takes the shape of a small animal (a cat, an owl, a raven…) that serves you, scouts for you and lets you see through its senses.'],
 'Fog Cloud':['Action','120 ft','Up to 1 hour',1,'A 20-ft-radius sphere of thick fog. Nobody can see into it or through it.','The radius grows by 20 ft for each slot level above 1st.'],
 'Goodberry':['Action','Touch','Instantaneous',0,'Up to ten magic berries appear. Eating one heals 1 hit point and feeds a creature for a day. They lose their magic after 24 hours.'],
 'Grease':['Action','60 ft','1 minute',0,'Slippery grease covers a 10-ft square and makes it difficult terrain. A creature there, or one that enters or ends its turn there, makes a Dexterity save or falls prone.'],
 'Guiding Bolt':['Action','120 ft','1 round',0,'A flash of light streaks toward a creature: ranged spell attack, 4d6 radiant damage. The next attack against it before your next turn ends has advantage.','1d6 more damage for each slot level above 1st.'],
 'Healing Word':['Bonus action','60 ft','Instantaneous',0,'A creature you can see regains 1d4 + your spellcasting modifier hit points. Quick to cast, even on someone far away.','1d4 more healing for each slot level above 1st.'],
 'Hellish Rebuke':['Reaction','60 ft','Instantaneous',0,'When a creature you can see hurts you, flames engulf it: Dexterity save, 2d10 fire damage, half on a success.','1d10 more damage for each slot level above 1st.'],
 'Heroism':['Action','Touch','Up to 1 minute',1,'A willing creature is filled with courage: it cannot be frightened and gains temporary hit points equal to your spellcasting modifier at the start of each of its turns.','One more creature for each slot level above 1st.'],
 'Hex':['Bonus action','90 ft','Up to 1 hour',1,'Curse a creature: your hits deal it 1d6 extra necrotic damage, and it has disadvantage on checks with one ability you pick. If it drops to 0 HP you can move the curse.','A higher slot makes it last longer (up to 24 hours).'],
 "Hunter's Mark":['Bonus action','90 ft','Up to 1 hour',1,'Mark a creature as your quarry: your weapon hits deal it 1d6 extra damage, and you track it more easily. If it drops to 0 HP you can move the mark.','A higher slot makes it last longer (up to 24 hours).'],
 'Identify':['1 minute','Touch','Instantaneous',0,'Learn what a magic item you touch does and how to use it, and whether spells are affecting it.'],
 'Illusory Script':['1 minute','Touch','10 days',0,'Write a message that only the creatures you choose can read. Everyone else sees gibberish or a fake message.'],
 'Inflict Wounds':['Action','Touch','Instantaneous',0,'A touch of rot and decay: melee spell attack, 3d10 necrotic damage.','1d10 more damage for each slot level above 1st.'],
 'Jump':['Action','Touch','1 minute',0,'A creature you touch can jump three times as far as normal.'],
 'Longstrider':['Action','Touch','1 hour',0,'A creature you touch moves 10 ft faster.','One more creature for each slot level above 1st.'],
 'Mage Armor':['Action','Touch','8 hours',0,'A willing creature without armor is wrapped in magical force: its AC becomes 13 + its Dexterity modifier.'],
 'Magic Missile':['Action','120 ft','Instantaneous',0,'Three glowing darts that never miss strike creatures you choose: each deals 1d4 + 1 force damage.','One more dart for each slot level above 1st.'],
 'Protection from Evil and Good':['Action','Touch','Up to 10 minutes',1,'A willing creature is warded against aberrations, celestials, elementals, fey, fiends and undead: they attack it with disadvantage and cannot charm, frighten or possess it.'],
 'Purify Food and Drink':['Action','10 ft','Instantaneous',0,'Food and drink in a small area become free of poison and disease.'],
 'Sanctuary':['Bonus action','30 ft','1 minute',0,'Ward a creature: anyone who wants to attack it or hit it with a harmful spell must first pass a Wisdom save. The ward ends if the creature attacks or casts a harmful spell.'],
 'Shield':['Reaction','Self','1 round',0,'When an attack would hit you, an invisible barrier appears: +5 AC until your next turn, even against that attack. It also stops Magic Missile.'],
 'Shield of Faith':['Bonus action','60 ft','Up to 10 minutes',1,'A shimmering field surrounds a creature and gives it +2 AC.'],
 'Silent Image':['Action','60 ft','Up to 10 minutes',1,'Create a silent illusion of a thing or creature (up to a 15-ft cube) that you can move around. A careful look reveals it is fake.'],
 'Sleep':['Action','90 ft','1 minute',0,'Roll 5d8: creatures near a point fall asleep, weakest first, until the total runs out. Undead and creatures that cannot be charmed are not affected.','2d8 more for each slot level above 1st.'],
 'Speak with Animals':['Action','Self','10 minutes',0,'You can understand and talk with beasts. Most know little, but they can tell you about places and creatures nearby.'],
 "Tasha's Hideous Laughter":['Action','30 ft','Up to 1 minute',1,'A creature makes a Wisdom save or falls prone, laughing helplessly, and cannot act. It saves again at the end of each of its turns and when it takes damage.'],
 "Tenser's Floating Disk":['Action','30 ft','1 hour',0,'A flat disk of force floats behind you and carries up to 500 pounds.'],
 'Thunderwave':['Action','Self (15-ft cube)','Instantaneous',0,'A wave of thunder bursts from you. Each creature in the cube makes a Constitution save: 2d8 thunder damage and pushed 10 ft away, or half damage and no push on a success.','1d8 more damage for each slot level above 1st.'],
 'Unseen Servant':['Action','60 ft','1 hour',0,'An invisible, mindless helper does simple chores for you, like fetching, cleaning or carrying.'],
 'Witch Bolt':['Action','30 ft','Up to 1 minute',1,'A crackling beam links you to a creature: ranged spell attack, 1d12 lightning damage. On later turns your action deals 1d12 again automatically while the link holds.','1d12 more first-hit damage for each slot level above 1st.'],
/* ---------- 2nd level ---------- */
 'Acid Arrow':['Action','90 ft','Instantaneous',0,'A shimmering green arrow: ranged spell attack, 4d4 acid damage now and 2d4 more at the end of the target’s next turn. A miss still splashes half the first damage.','1d4 more (both parts) for each slot level above 2nd.'],
 'Aid':['Action','30 ft','8 hours',0,'Up to three creatures gain 5 maximum hit points and 5 current hit points.','5 more hit points for each slot level above 2nd.'],
 'Alter Self':['Action','Self','Up to 1 hour',1,'Change your body: breathe and swim underwater, change your looks, or grow claws or fangs that make your unarmed strikes magical.'],
 'Animal Messenger':['Action','30 ft','24 hours',0,'A tiny beast carries a short message to a place you name and delivers it to the person you describe.','It travels 48 hours longer for each slot level above 2nd.'],
 'Arcane Lock':['Action','Touch','Until dispelled',0,'Magically lock a door, window, chest or gate. You and the creatures you name can open it; for others it is much harder to force.'],
 'Augury':['1 minute','Self','Instantaneous',0,'Ask the spirits about a plan for the next half hour. You get an omen: good, bad, both, or nothing.'],
 'Barkskin':['Action','Touch','Up to 1 hour',1,'A willing creature’s skin turns rough as bark: its AC cannot be lower than 16.'],
 'Blindness/Deafness':['Action','30 ft','1 minute',0,'A creature makes a Constitution save or is blinded or deafened (you choose). It saves again at the end of each of its turns.','One more creature for each slot level above 2nd.'],
 'Blur':['Action','Self','Up to 1 minute',1,'Your body shimmers and blurs: attacks against you have disadvantage, unless the attacker does not rely on sight.'],
 'Calm Emotions':['Action','60 ft','Up to 1 minute',1,'Creatures in a 20-ft sphere make a Charisma save. On a failure you can end their fear or charm, or make them stop being hostile for a while.'],
 'Continual Flame':['Action','Touch','Until dispelled',0,'A flame as bright as a torch appears on an object. It gives no heat and never goes out.'],
 'Darkness':['Action','60 ft','Up to 10 minutes',1,'Magical darkness fills a 15-ft-radius sphere. Even darkvision cannot see through it, and ordinary light cannot brighten it.'],
 'Darkvision':['Action','Touch','8 hours',0,'A willing creature can see in the dark up to 60 ft.'],
 'Detect Thoughts':['Action','Self','Up to 1 minute',1,'Read the surface thoughts of a creature you can see nearby. You can probe deeper if it fails a Wisdom save.'],
 'Enhance Ability':['Action','Touch','Up to 1 hour',1,'Grant a creature one boon, such as advantage on Strength, Dexterity, Constitution, Intelligence, Wisdom or Charisma checks, or some temporary hit points.','One more creature for each slot level above 2nd.'],
 'Enlarge/Reduce':['Action','30 ft','Up to 1 minute',1,'Make a creature or object bigger or smaller. Enlarged: stronger, and weapon hits deal 1d4 more. Reduced: weaker, and weapon hits deal 1d4 less.'],
 'Enthrall':['Action','60 ft','1 minute',0,'Your words capture attention: creatures that can hear you make a Wisdom save or have disadvantage noticing anyone but you.'],
 'Find Traps':['Action','Self','Instantaneous',0,'You sense whether any trap is within your sight nearby, but not where it is.'],
 'Flame Blade':['Bonus action','Self','Up to 10 minutes',1,'A fiery blade forms in your hand. Your action can swing it: melee spell attack, 3d6 fire damage. It also sheds light.','1d6 more damage for every two slot levels above 2nd.'],
 'Flaming Sphere':['Action','60 ft','Up to 1 minute',1,'A 5-ft ball of fire appears. A creature that ends its turn next to it makes a Dexterity save: 2d6 fire damage, half on a success. A bonus action rolls it up to 30 ft and rams a creature.','1d6 more damage for each slot level above 2nd.'],
 'Gentle Repose':['Action','Touch','10 days',0,'A body does not decay and cannot become undead, and the time limit for bringing it back to life is extended.'],
 'Gust of Wind':['Action','Self (60-ft line)','Up to 1 minute',1,'A strong wind blows from you in a long line. A creature that starts its turn there makes a Strength save or is pushed 15 ft away; walking against it costs double.'],
 'Heat Metal':['Bonus action','60 ft','Up to 1 minute',1,'A metal object glows red-hot: whoever touches it takes 2d8 fire damage and may drop it. A bonus action repeats the damage on later turns.','1d8 more damage for each slot level above 2nd.'],
 'Hold Person':['Action','60 ft','Up to 1 minute',1,'A humanoid makes a Wisdom save or is paralyzed. It saves again at the end of each of its turns.','One more humanoid for each slot level above 2nd.'],
 'Invisibility':['Action','Touch','Up to 1 hour',1,'A creature you touch turns invisible until the spell ends, or until it attacks or casts a spell.','One more creature for each slot level above 2nd.'],
 'Knock':['Action','60 ft','Instantaneous',0,'Something locked, stuck or barred springs open, with a loud knock heard far away.'],
 'Lesser Restoration':['Action','Touch','Instantaneous',0,'End one disease or one condition on a creature: blinded, deafened, paralyzed or poisoned.'],
 'Levitate':['Action','60 ft','Up to 10 minutes',1,'A creature or object rises up to 20 ft and floats there. An unwilling creature can resist with a Constitution save. It can only move by pushing or pulling on things.'],
 'Locate Animals or Plants':['Action','Self','Instantaneous',0,'Name a kind of beast or plant: you learn the direction and distance to the closest one within a few miles.'],
 'Locate Object':['Action','Self','Up to 10 minutes',1,'Sense the direction to an object you know, or to the closest object of a kind you name, if it is not too far.'],
 'Magic Mouth':['1 minute','30 ft','Until dispelled',0,'Hide a spoken message in an object. A magic mouth speaks it when something you choose happens.'],
 'Magic Weapon':['Bonus action','Touch','Up to 1 hour',1,'An ordinary weapon becomes magical: +1 to attack and damage rolls.','+2 with a 4th-level slot, +3 with a 6th-level slot.'],
 'Mirror Image':['Action','Self','1 minute',0,'Three illusory copies of you appear. An attack against you may hit a copy instead and destroy it.'],
 'Misty Step':['Bonus action','Self','Instantaneous',0,'Wrapped in silver mist, you teleport up to 30 ft to a free space you can see.'],
 'Moonbeam':['Action','120 ft','Up to 1 minute',1,'A pillar of moonlight shines down. A creature that enters it or starts its turn there makes a Constitution save: 2d10 radiant damage, half on a success. Your action can move the beam.','1d10 more damage for each slot level above 2nd.'],
 'Pass without Trace':['Action','Self','Up to 1 hour',1,'Shadows and silence cloak you and your allies nearby: +10 to Stealth checks, and you leave no tracks.'],
 'Prayer of Healing':['10 minutes','30 ft','Instantaneous',0,'Up to six creatures regain 2d8 + your spellcasting modifier hit points. It takes too long to cast in a fight.','1d8 more healing for each slot level above 2nd.'],
 'Protection from Poison':['Action','Touch','1 hour',0,'End one poison on a creature. For the duration it resists poison damage and has advantage on saves against being poisoned.'],
 'Ray of Enfeeblement':['Action','60 ft','Up to 1 minute',1,'A black beam saps strength: on a ranged spell attack hit, the target’s Strength-based weapon attacks deal only half damage. It saves again at the end of each of its turns.'],
 'Rope Trick':['Action','Touch','1 hour',0,'A rope rises into the air and opens a hidden space at its top where up to eight creatures can rest unseen.'],
 'Scorching Ray':['Action','120 ft','Instantaneous',0,'Three rays of fire: make a ranged spell attack for each, 2d6 fire damage on a hit. Aim them at one creature or several.','One more ray for each slot level above 2nd.'],
 'See Invisibility':['Action','Self','1 hour',0,'You can see invisible creatures and objects, and into the Ethereal Plane.'],
 'Shatter':['Action','60 ft','Instantaneous',0,'A painfully loud ringing bursts in a 10-ft-radius sphere: Constitution save, 3d8 thunder damage, half on a success.','1d8 more damage for each slot level above 2nd.'],
 'Silence':['Action','120 ft','Up to 10 minutes',1,'No sound can be made inside a 20-ft-radius sphere. Creatures inside are deafened and cannot cast spells that need spoken words.'],
 'Spider Climb':['Action','Touch','Up to 1 hour',1,'A creature can walk up walls and along ceilings, with its hands free.'],
 'Spike Growth':['Action','150 ft','Up to 10 minutes',1,'The ground in a 20-ft radius sprouts hidden thorns. It is difficult terrain, and a creature takes 2d4 piercing damage for every 5 ft it moves there.'],
 'Spiritual Weapon':['Bonus action','60 ft','1 minute',0,'A floating spectral weapon strikes a creature next to it: melee spell attack, 1d8 + your spellcasting modifier force damage. On later turns a bonus action moves it and attacks again.','1d8 more damage for every two slot levels above 2nd.'],
 'Suggestion':['Action','30 ft','Up to 8 hours',1,'Suggest a reasonable course of action. A creature that fails a Wisdom save follows it as best it can.'],
 'Warding Bond':['Action','Touch','1 hour',0,'A willing creature gets +1 AC, +1 to saving throws and resistance to all damage, but you take the same damage it does.'],
 'Web':['Action','60 ft','Up to 1 hour',1,'Thick sticky webs fill a 20-ft cube and make it difficult terrain. A creature caught in them makes a Dexterity save or is stuck (restrained) until it pulls free with a Strength check.'],
 'Zone of Truth':['Action','60 ft','10 minutes',0,'In a 15-ft-radius sphere, a creature that fails a Charisma save cannot tell a deliberate lie. You know who passed or failed.'],
/* ---------- 3rd level ---------- */
 'Animate Dead':['1 minute','10 ft','Instantaneous',0,'Raise a pile of bones or a corpse as a skeleton or zombie that obeys you for a day. Cast it again to keep control.','Two more undead for each slot level above 3rd.'],
 'Beacon of Hope':['Action','30 ft','Up to 1 minute',1,'Any number of creatures you choose gain advantage on Wisdom saves and death saves, and every healing they receive gives the most hit points possible.'],
 'Bestow Curse':['Action','Touch','Up to 1 minute',1,'A creature makes a Wisdom save or is cursed: weaker at one ability, worse at attacking you, losing turns, or taking extra necrotic damage from you.','A higher slot makes it last longer (4th: 10 minutes; 5th: 8 hours, no concentration).'],
 'Blink':['Action','Self','1 minute',0,'At the end of each of your turns, roll a d20: on 11 or more you vanish into the Ethereal Plane until your next turn, out of reach.'],
 'Call Lightning':['Action','120 ft','Up to 10 minutes',1,'A storm cloud forms above. Your action calls a bolt onto a point below it: creatures within 5 ft make a Dexterity save, 3d10 lightning damage, half on a success.','1d10 more damage for each slot level above 3rd.'],
 'Clairvoyance':['10 minutes','1 mile','Up to 10 minutes',1,'Create an invisible sensor at a place you know, and see or hear through it.'],
 'Conjure Animals':['Action','60 ft','Up to 1 hour',1,'Fey spirits appear as beasts (one big beast or a pack of small ones) and fight for you.','More beasts with a 5th-, 7th- or 9th-level slot.'],
 'Counterspell':['Reaction','60 ft','Instantaneous',0,'When a creature you can see casts a spell, interrupt it. A spell of 3rd level or lower fails; a higher one fails only if you pass an ability check.','A higher slot stops spells up to that slot’s level without a check.'],
 'Create Food and Water':['Action','30 ft','Instantaneous',0,'Create enough simple food and clean water for 15 people or 5 horses for a day.'],
 'Daylight':['Action','60 ft','1 hour',0,'Bright daylight fills a 60-ft-radius sphere. It ends magical darkness of 3rd level or lower that it touches.'],
 'Dispel Magic':['Action','120 ft','Instantaneous',0,'End the spells on a creature, object or area. Spells of 3rd level or lower end; stronger ones only if you pass an ability check.','A higher slot ends spells up to that slot’s level without a check.'],
 'Fear':['Action','Self (30-ft cone)','Up to 1 minute',1,'A vision of terror: creatures in the cone make a Wisdom save or drop what they hold, become frightened of you and run away.'],
 'Fireball':['Action','150 ft','Instantaneous',0,'A bead of fire explodes in a 20-ft-radius sphere: Dexterity save, 8d6 fire damage, half on a success. Allies in the blast are hurt too.','1d6 more damage for each slot level above 3rd.'],
 'Fly':['Action','Touch','Up to 10 minutes',1,'A willing creature can fly at 60 ft.','One more creature for each slot level above 3rd.'],
 'Gaseous Form':['Action','Touch','Up to 1 hour',1,'A willing creature turns into a misty cloud: it can float slowly, slip through cracks and shrug off ordinary damage, but cannot attack or cast spells.'],
 'Glyph of Warding':['1 hour','Touch','Until dispelled or triggered',0,'Draw a hidden magic glyph. When triggered it explodes (5d8 damage, Dexterity save for half) or releases a spell you stored in it.','1d8 more explosion damage for each slot level above 3rd.'],
 'Haste':['Action','30 ft','Up to 1 minute',1,'A willing creature moves twice as fast, gets +2 AC and advantage on Dexterity saves, and one extra simple action each turn. When it ends, the creature loses a turn to tiredness.'],
 'Hypnotic Pattern':['Action','120 ft','Up to 1 minute',1,'A swirling pattern of colors fills a 30-ft cube. Creatures that see it make a Wisdom save or stand dazed and helpless. Damage or a shake from an ally wakes them.'],
 'Lightning Bolt':['Action','Self (100-ft line)','Instantaneous',0,'A bolt of lightning shoots out in a long line: Dexterity save, 8d6 lightning damage, half on a success.','1d6 more damage for each slot level above 3rd.'],
 'Magic Circle':['1 minute','10 ft','1 hour',0,'Draw a 10-ft-radius circle that one kind of creature (celestials, elementals, fey, fiends or undead) cannot willingly enter, and they attack those inside with disadvantage.','It lasts 1 hour longer for each slot level above 3rd.'],
 'Major Image':['Action','120 ft','Up to 10 minutes',1,'Create a convincing illusion up to a 20-ft cube, with sound, smell and heat. A careful look reveals it is fake.','With a 6th-level slot it lasts until dispelled, no concentration.'],
 'Mass Healing Word':['Bonus action','60 ft','Instantaneous',0,'Up to six creatures you can see regain 1d4 + your spellcasting modifier hit points.','1d4 more healing for each slot level above 3rd.'],
 'Meld into Stone':['Action','Touch','8 hours',0,'Step into a stone wall or boulder big enough to hold you, and hide inside it.'],
 'Nondetection':['Action','Touch','8 hours',0,'Hide a creature, place or object from divination magic and magical spying.'],
 'Phantom Steed':['1 minute','30 ft','1 hour',0,'A quiet, horse-like creature of shadow appears that you can ride very fast.'],
 'Plant Growth':['Action','150 ft','Instantaneous',0,'Plants in a 100-ft radius grow thick and tangled: moving through costs four times as much. A slower version makes crops grow richer for a year.'],
 'Protection from Energy':['Action','Touch','Up to 1 hour',1,'A willing creature resists one kind of damage you choose: acid, cold, fire, lightning or thunder.'],
 'Remove Curse':['Action','Touch','Instantaneous',0,'End every curse on a creature or object.'],
 'Revivify':['Action','Touch','Instantaneous',0,'Bring back a creature that died within the last minute, with 1 hit point. It uses up a diamond worth 300 gp.'],
 'Sending':['Action','Unlimited','1 round',0,'Send a short message (25 words) to a creature you know, however far away. It hears it in its mind and can answer at once.'],
 'Sleet Storm':['Action','150 ft','Up to 1 minute',1,'Freezing sleet falls in a 40-ft radius: nobody can see through it, the ground is slippery difficult terrain, creatures may fall prone, and concentrating there is hard.'],
 'Slow':['Action','120 ft','Up to 1 minute',1,'Up to six creatures make a Wisdom save or are slowed: half speed, −2 AC and Dexterity saves, no reactions, and only one action or bonus action per turn.'],
 'Speak with Dead':['Action','10 ft','10 minutes',0,'A corpse answers up to five questions with what it knew in life.'],
 'Speak with Plants':['Action','Self','10 minutes',0,'Plants nearby can talk with you, and may move to help or block a path.'],
 'Spirit Guardians':['Action','Self (15-ft radius)','Up to 10 minutes',1,'Spirits circle you. Enemies near you move at half speed, and one that enters the area or starts its turn there makes a Wisdom save: 3d8 radiant damage (necrotic if you are evil), half on a success.','1d8 more damage for each slot level above 3rd.'],
 'Stinking Cloud':['Action','90 ft','Up to 1 minute',1,'A 20-ft-radius cloud of foul gas. A creature that starts its turn inside makes a Constitution save or spends its action retching.'],
 'Tiny Hut':['1 minute','Self (10-ft dome)','8 hours',0,'A dome of force forms around you: weather and creatures stay outside, and those inside can see out.'],
 'Tongues':['Action','Touch','1 hour',0,'A creature understands every spoken language, and everyone understands it.'],
 'Vampiric Touch':['Action','Self','Up to 1 minute',1,'Your touch drains life: melee spell attack, 3d6 necrotic damage, and you regain half of it as hit points. Your action can repeat it on later turns.','1d6 more damage for each slot level above 3rd.'],
 'Water Breathing':['Action','30 ft','24 hours',0,'Up to ten creatures can breathe underwater.'],
 'Water Walk':['Action','30 ft','1 hour',0,'Up to ten creatures can walk on water and other liquids as if on solid ground.'],
 'Wind Wall':['Action','120 ft','Up to 1 minute',1,'A wall of howling wind, 50 ft long and 15 ft high. Creatures in it when it appears take 3d8 bludgeoning (Strength save for half). Arrows and small fliers cannot get through.']
};
/* ---------- showing it ---------- */
function f19Name(raw){try{return dmSpellInfo(raw).name}catch(e){return String(raw)}}
function f19Get(raw){return F19[f19Name(raw)]||F19[raw]||null}
function f19MetaText(D){return D[0]+' · '+D[1]+' · '+D[2]}
/* the full block: meta line, description, stronger line */
function f19HTML(raw){const D=f19Get(raw);if(!D)return '';
  return '<div class="f19"><p class="f19m">'+esc(f19MetaText(D))+(D[3]?' <span class="f19c">Concentration</span>':'')+'</p><p class="f19d">'+esc(D[4])+'</p>'+(D[5]?'<p class="f19u">'+esc(/^At character/.test(D[5])?D[5]:'Stronger: '+D[5])+'</p>':'')+'</div>'}
(function(){
  /* the spell popup (Spells tab rows): title is the spell name; the app's note goes below, smaller */
  const pa=pxsAct;pxsAct=function(a,ds){
    if(a==='popxvis'&&ds&&/^sp[23]?:/.test(ds.k||'')){const d=VIS.dmap[ds.k];const raw=ds.k.replace(/^sp[23]?:/,'');if(d&&f19Get(raw)){
      const t=document.createElement('div');t.innerHTML=d.main;const nb=t.querySelector('.rn b'),vv=t.querySelector('.vv');const ttl=(nb&&nb.textContent.trim())||f19Name(raw);
      const lab=vv?'<p class="small muted pxvcost">'+esc(vv.textContent.trim())+'</p>':'';
      const det=/^\s*</.test(d.detail)?d.detail:'<p>'+d.detail+'</p>';
      const el=popOpen({title:ttl,body:'<div class="ddtext pxvdet">'+lab+f19HTML(raw)+'<div class="f19app">'+det+'</div></div>',foot:d.extra,cls:'pxvpop'});
      el.dataset.autoclose='1';const x=el.querySelector('#ddx');if(x)try{x.focus({preventScroll:true})}catch(e){}return}}
    return pa.apply(this,arguments)};
  /* the cast card: the description (two lines; the "?" shows all of it) */
  const pp=f3PanelHTML;f3PanelHTML=function(c){let h=pp.apply(this,arguments);const U=DM.cui||{},D=f19Get(U.spell);if(!D)return h;const n=f19Name(U.spell),S=f3S(n);
    const app=(S.sum||visSpellText(U.spell));
    HELP.f3spell={t:n,h:f19HTML(U.spell)+'<div class="f19app"><p>In this app: '+esc(app)+'</p>'+(S.st==='narr'?'<p>Story spell: the slot is spent and the Dungeon Master describes the effect.</p>':'')+'</div>'};
    return h.replace(/(<div class="f3ch">[^]*?<\/div>)/,'$1<p class="f19card">'+esc(D[4])+(D[3]?' <span class="f19c">Concentration</span>':'')+'</p>')};
  /* the cast list: each spell shows its description */
  const fill=()=>{document.querySelectorAll('#ddpop .f3castpop .f3sp').forEach(b=>{if(b.disabled)return;const D=f19Get(b.dataset.s);if(!D)return;const sp=[...b.children].find(e=>e.tagName==='SPAN'&&!e.className);if(sp){sp.textContent=D[4];sp.classList.add('f19ld')}})};
  const cp=f3CastPop;f3CastPop=function(c){const r=cp.apply(this,arguments);try{fill()}catch(e){}return r};
  /* the level-up picker: meta line and description under each spell */
  const lc=lvChoiceHTML;lvChoiceHTML=function(x,sel){let h=lc.apply(this,arguments);if(!x||!x.opts||!x.opts.some(o=>F19[o.v]))return h;
    x.opts.forEach(o=>{const D=F19[o.v];if(!D)return;const m=String(o.sub||'').match(/^(1st|2nd|3rd) level/);const lvl=m?m[0]:(SPX[o.v]&&SPX[o.v].l===0)||x.key==='cant'?'Cantrip':'';
      const re=new RegExp('(data-v="'+esc(o.v).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'"[^>]*><b>[^<]*</b>)(<span class="pxsmall">[^<]*</span>)?');
      h=h.replace(re,'$1<span class="pxsmall f19lm">'+esc((lvl?lvl+' · ':'')+f19MetaText(D))+(D[3]?' · Concentration':'')+'</span><span class="pxsmall f19ld">'+esc(D[4])+'</span>')});
    return h};
  /* the Prepare spells picker: each spell is a row with its description */
  const fh=f5HTML;f5HTML=function(c){let h=fh.apply(this,arguments);
    return h.replace(/<button type="button" class="chip" data-act="popxf5tog" data-v="([^"]*)"([^>]*)>([^<]*)<\/button>/g,(m,v,attr,txt)=>{const n=v.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"');const D=F19[n];if(!D)return m;
      return '<button type="button" class="chip f19pc" data-act="popxf5tog" data-v="'+v+'"'+attr+'><b>'+txt+'</b><span class="f19lm">'+esc(f19MetaText(D))+(D[3]?' · Concentration':'')+'</span><span class="f19ld">'+esc(D[4])+'</span></button>'})};
})();
