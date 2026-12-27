// Cantrips and spells of level 1 to 3 (2024 rules), told in our own words. One line per spell:
// name | level | school | classes | time | range | parts | how long | what it does | what the app does | how it looks
//  classes: B bard, C cleric, D druid, P paladin, R ranger, S sorcerer, K warlock, W wizard
//  time: A action, B bonus action, R reaction, else a time; * = also a ritual.  range: feet, S self, T touch
//  how long: 0 at once; c = needs concentration
//  app: atk, save:dex, half, dmg:2d6fire, up:1d6 (per slot level), sphere4/cone3/line12/cube3/em2 (squares), n:3 targets, cond:X, end (new save each turn), heal:, buff:, zone:, push:, story (told by the Dungeon Master)
//  looks: see spellfx.js
export default `
Acid Splash|0|V|SW|A|60|VS|0|A bubble of acid bursts and splashes everyone next to each other.|save:dex dmg:1d6acid sphere1|bolt:#b6f04a:bubble+burst:#b6f04a:drop
Blade Ward|0|A|BSKW|A|S|VS|c1m|Attacks against you are weaker by a d4.|self buff:bladeward|runes:#cfd6e6:blade+orbit:#cfd6e6:blade
Chill Touch|0|N|SKW|A|T|VS|0|A ghostly grave hand. The target cannot heal for a turn.|atk melee dmg:1d10necrotic cond:NoHeal|hand:#7ee0b0+mark:#7ee0b0:skull
Dancing Lights|0|I|BSW|A|120|VSM|c1m|Four floating lights that you can move around.|story light|orbit:#ffe7a0:star
Druidcraft|0|T|D|A|30|VS|0|A small wonder of nature: a flower opens, a leaf dances.|story|bloom:#ff9ad0:petal
Eldritch Blast|0|V|K|A|120|VS|0|A beam of crackling force. More beams as you grow.|atk dmg:1d10force beams|ray:#8a5cff:spark
Elementalism|0|T|DSW|A|30|VS|0|Play with a little air, earth, fire or water.|story|orbit:#8fd0ff:drop+orbit:#ff9a4a:flame
Fire Bolt|0|V|SW|A|120|VS|0|A streak of fire.|atk dmg:1d10fire|bolt:#ff8a2a:flame
Friends|0|E|BSKW|A|10|SM|c1m|Someone likes you for a minute, but notices afterwards.|save:wis cond:Charmed story|hearts:#ff8ab8
Guidance|0|D|CD|A|T|VS|c1m|A friend adds a d4 to checks with one skill.|ally buff:guidance|mark:#ffe58a:star
Light|0|V|BCSW|A|T|VM|1h|An object shines like a torch.|ally buff:light light|glow:#fff2b0
Mage Hand|0|C|BSKW|A|30|VS|1m|A floating hand that carries small things.|story|floathand:#9ac8ff
Mending|0|T|BCDSW|1m|T|VSM|0|Repairs a single break or tear.|story|sparkle:#ffd98a:spark
Message|0|T|BDSW|A|120|SM|1r|Whisper to someone far away; only they hear it.|story|notes:#cfe4ff:bubble
Mind Sliver|0|E|SKW|A|60|V|1r|A spike in the mind; the next save is worse by a d4.|save:int dmg:1d6psychic cond:Slivered|ray:#ff7ad0:spike+mark:#ff7ad0:eye
Minor Illusion|0|I|BSKW|A|30|SM|1m|A small picture or a sound that is not real.|story|shimmer:#c8b0ff:mask
Poison Spray|0|N|DSKW|A|30|VS|0|A puff of poison mist.|atk dmg:1d12poison|spray:#8fd05a
Prestidigitation|0|T|BSKW|A|10|VS|1h|Tiny tricks: clean, warm, color, light a candle.|story|sparkle:#ffb8f0:star
Produce Flame|0|C|D|B|S|VS|10m|A flame in your hand that you can throw.|atk dmg:1d8fire range60|palmflame:#ffa53a+bolt:#ffb04a:flame
Ray of Frost|0|V|SW|A|60|VS|0|A cold beam that slows the target by 10 ft.|atk dmg:1d8cold slow:2|ray:#9fe4ff:snow
Resistance|0|A|CD|A|T|VS|c1m|A friend lowers one kind of damage by a d4 each turn.|ally buff:resistance|orbit:#ffd98a:shield
Sacred Flame|0|V|C|A|60|VS|0|Holy fire falls from above. Cover does not help.|save:dex nocover dmg:1d8radiant|pillar:#fff0a0:flame
Shillelagh|0|T|D|B|S|VSM|1m|Your club or staff becomes magic: Wisdom to hit, 1d8 damage.|self buff:shillelagh|wrap:#8fe07a:leaf
Shocking Grasp|0|V|SW|A|T|VS|0|A lightning touch; the target cannot make opportunity attacks.|atk melee dmg:1d8lightning cond:NoReact|arc:#9fd0ff
Sorcerous Burst|0|V|S|A|120|VS|0|Raw magic of an element you choose; an 8 explodes into one more die.|atk dmg:1d8pick explode|bolt:#ff6ad0:star+burst:#ff6ad0:star
Spare the Dying|0|N|CD|A|15|VS|0|A dying creature is stable.|ally buff:stable|hearts:#c8ffe0
Starry Wisp|0|V|BD|A|60|VS|0|A mote of starlight; the target glows and cannot be invisible.|atk dmg:1d8radiant cond:Lit|bolt:#cfd8ff:star+glow:#cfd8ff
Thaumaturgy|0|T|C|A|30|V|1m|A small sign of power: booming voice, trembling ground, wild flames.|story|quake:#ffb04a+eyes:#ff5a3a
Thorn Whip|0|T|D|A|30|VSM|0|A thorny vine that pulls the target 10 ft closer.|atk dmg:1d6piercing pull:2|whip:#6fb04a:thorn
Thunderclap|0|V|BDSKW|A|S|S|0|A clap of thunder all around you.|save:con dmg:1d6thunder em1|wave:#cfe0ff
Toll the Dead|0|N|CKW|A|60|VS|0|A funeral bell. Worse for those already hurt (d12).|save:wis dmg:1d8necrotic toll|bell:#a88aff
True Strike|0|D|BSKW|A|S|SM|0|Attack with your weapon using your magic ability.|weapon|mark:#ffe58a:eye+weaponglow:#ffe58a
Vicious Mockery|0|E|B|A|60|V|0|An insult that hurts and ruins the target's next attack.|save:wis dmg:1d6psychic cond:Mocked|notes:#ff8ad0:mask
Word of Radiance|0|V|C|A|S|VM|0|Holy light burns the enemies of your choice next to you.|save:con dmg:1d6radiant em1 foes|sunburst:#fff0a0
Alarm|1|A|RW|1m*|30|VSM|8h|A bell warns you when someone enters.|story|runes:#ffd98a:bell
Animal Friendship|1|E|BDR|A|30|VSM|24h|A beast trusts you.|save:wis cond:Charmed beast|hearts:#ffb86a
Armor of Agathys|1|A|K|B|S|VSM|1h|Frost armor: 5 temporary hit points, and 5 cold damage to those who hit you.|self buff:agathys|shell:#9fe4ff:snow
Arms of Hadar|1|C|K|A|S|VS|0|Dark tentacles beat everyone around you.|save:str half dmg:2d6necrotic up:1d6 em2 cond:NoReact|tentacles:#5a3a9a
Bane|1|E|BCK|A|30|VSM|c1m|Up to three enemies lose a d4 on attacks and saves.|save:cha n:3 nup:1 buff:bane|mark:#b04a6a:skull+rain:#b04a6a:drop
Bless|1|E|CP|A|30|VSM|c1m|Up to three friends add a d4 to attacks and saves.|ally n:3 nup:1 buff:bless|pillar:#ffe9a0:star+mark:#ffe9a0:halo
Burning Hands|1|V|SW|A|S|VS|0|A sheet of fire from your fingers.|save:dex half dmg:3d6fire up:1d6 cone3|cone:#ff8a2a:flame
Charm Person|1|E|BDSKW|A|30|VS|1h|A humanoid sees you as a friend. Easier to resist in a fight.|save:wis n:1 nup:1 cond:Charmed humanoid|hearts:#ff7ab0+orbit:#ff7ab0:heart
Chromatic Orb|1|V|SW|A|90|VSM|0|A ball of the element you choose. On a double it leaps to one more target.|atk dmg:3d8pick up:1d8 leap|bolt:#ffd24a:orb+burst:#7ae0ff:star
Color Spray|1|I|BSW|A|S|VSM|0|Flashing colors blind everyone in front of you.|save:con cond:Blinded cone3 oneturn|cone:#ff6ad0:star+cone:#6ad0ff:star
Command|1|E|BCP|A|60|V|0|One word: come, drop, flee, kneel or stop.|save:wis n:1 nup:1 cond:Commanded|crown:#ffd24a
Compelled Duel|1|E|P|B|30|V|c1m|The enemy must fight you and struggles against others.|save:wis cond:Dueled|chain:#ffb04a
Comprehend Languages|1|D|BSKW|A*|S|VSM|1h|Understand any spoken or written language.|story|book:#cfe0a0
Create or Destroy Water|1|T|CD|A|30|VSM|0|Up to 10 gallons of clean water appear or vanish.|story|rain:#6ab8ff:drop
Cure Wounds|1|A|BCDPR|A|T|VS|0|Your touch heals.|ally heal:2d8 up:2d8|bloom:#7af0a0:heart+pillar:#7af0a0:spark
Detect Evil and Good|1|D|CP|A|S|VS|c10m|Feel celestials, fiends, fey, undead and more nearby.|story|wave:#ffe9a0+eyes:#ffe9a0
Detect Magic|1|D|BCDPRSKW|A*|S|VS|c10m|See the glow of magic around you.|story|wave:#8ad0ff+orbit:#8ad0ff:rune
Detect Poison and Disease|1|D|CDPR|A*|S|VSM|c10m|Sense poison and sickness nearby.|story|wave:#8fd05a
Disguise Self|1|I|BSKW|A|S|VS|1h|You look like someone else.|story|shimmer:#d0b0ff:mask+smoke:#d0b0ff
Dissonant Whispers|1|E|B|A|60|V|0|A terrible melody; the target runs from you.|save:wis half dmg:3d6psychic up:1d6 flee|notes:#c06aff:note
Divine Favor|1|T|P|B|S|VS|1m|Your weapon deals 1d4 radiant more.|self buff:favor|weaponglow:#ffe9a0
Divine Smite|1|V|P|B|S|V|0|Right after a hit: 2d8 radiant more, 3d8 against fiends and undead.|smite dmg:2d8radiant up:1d8|smite:#fff0a0:sun
Ensnaring Strike|1|C|R|B|S|V|c1m|Right after a hit: vines hold the target and hurt it every turn.|smite save:str cond:Restrained tick:1d6piercing|vines:#5aa83a
Entangle|1|C|DR|A|90|VS|c1m|Grasping plants hold everyone in a square.|save:str cond:Restrained cube4 zone:plants|vines:#6fb04a+rise:#4a8a3a:thorn
Expeditious Retreat|1|T|SKW|B|S|VS|c10m|Dash as a bonus action each turn.|self buff:retreat|wind:#cfe8ff
Faerie Fire|1|V|BD|A|60|V|c1m|Creatures glow: everyone has advantage against them.|save:dex cond:Outlined cube4|glowmany:#b06aff+sparkle:#6ad0ff:star
False Life|1|N|SW|A|S|VSM|0|2d4 + 4 temporary hit points.|self temp:2d4+4 tup:5|shell:#8a6ad0:skull
Feather Fall|1|T|BSW|R|60|VM|1m|Up to five friends fall softly.|story|rain:#ffffff:feather
Find Familiar|1|C|W|1h*|10|VSM|0|A small spirit animal helps you.|story|summon:#8ad0ff:owl
Fog Cloud|1|C|DRSW|A|120|VS|c1h|Thick fog hides everything inside.|sphere4 zone:fog rup:4|mist:#d0d8e0
Goodberry|1|C|DR|A|S|VSM|24h|Ten berries; each heals 1 hit point.|self buff:berries|bloom:#ff5a7a:berry
Grease|1|C|SW|A|60|VSM|1m|Slippery ground makes creatures fall.|save:dex cond:Prone cube2 zone:grease|puddle:#6a5a3a
Guiding Bolt|1|V|C|A|120|VS|1r|A flash of light; the next attack on the target has advantage.|atk dmg:4d6radiant up:1d6 cond:Guided|bolt:#fff0a0:sun+glow:#fff0a0
Hail of Thorns|1|C|R|B|S|V|0|Right after a ranged hit: thorns burst around the target.|smite save:dex half dmg:1d10piercing up:1d10 sphere1|burst:#7aa84a:thorn
Healing Word|1|A|BCD|B|60|V|0|A quick word that heals from afar.|ally heal:2d4 up:2d4|notes:#7af0a0:heart
Hellish Rebuke|1|V|K|R|60|VS|0|Fire strikes back at the one who hurt you.|save:dex half dmg:2d10fire up:1d10 react|pillar:#ff5a2a:flame
Heroism|1|E|BP|A|T|VS|c1m|A friend knows no fear and gains temporary hit points every turn.|ally n:1 nup:1 buff:heroism|crown:#ffd24a+pillar:#ffd24a:star
Hex|1|E|K|B|90|VSM|c1h|A curse: your hits deal 1d6 necrotic more, and one ability gets worse.|curse buff:hex|mark:#9a4aff:hexeye+smoke:#5a2a9a
Hunter's Mark|1|D|R|B|90|V|c1h|Your hits on the marked target deal 1d6 force more.|curse buff:mark|mark:#ff6a3a:target
Ice Knife|1|C|DSW|A|60|SM|0|A shard of ice that bursts into cold.|atk dmg:1d10piercing save2:dex dmg2:2d6cold up2:1d6 sphere1|bolt:#bfeaff:icicle+burst:#9fe4ff:snow
Identify|1|D|BW|1m*|T|VSM|0|Learn what a magic item does.|story|book:#ffd98a+runes:#ffd98a:rune
Illusory Script|1|I|BKW|1m*|T|SM|10d|Writing only your friends can read.|story|book:#c8b0ff
Inflict Wounds|1|N|C|A|T|VS|0|A touch that rots.|save:con half dmg:2d10necrotic up:1d10|hand:#7a3a5a+burst:#7a3a5a:skull
Jump|1|T|DRSW|B|T|VSM|1m|Once a turn, leap 30 ft for 10 ft of movement.|ally buff:jump|wind:#b0ffb0
Longstrider|1|T|BDRW|A|T|VSM|1h|+10 ft speed.|ally n:1 nup:1 buff:longstrider|wind:#8ad0a0
Mage Armor|1|A|SW|A|T|VSM|8h|Without armor, armor becomes 13 + Dexterity.|ally buff:magearmor|shell:#59b8ff:shield
Magic Missile|1|V|SW|A|120|VS|0|Three darts that never miss.|auto dmg:1d4+1force darts:3|darts:#c06aff
Protection from Evil and Good|1|A|CDPKW|A|T|VSM|c10m|Fiends, fey, undead and others attack the friend badly and cannot charm or scare them.|ally buff:evilgood|dome:#ffe9a0+runes:#ffe9a0:star
Purify Food and Drink|1|T|CDP|A*|10|VS|0|Food and water become safe.|story|sparkle:#a0ffd0:drop
Ray of Sickness|1|N|SW|A|60|VS|0|A green ray that poisons.|atk dmg:2d8poison up:1d8 cond:Poisoned oneturn|ray:#8fd05a:bubble
Sanctuary|1|A|C|B|30|VSM|1m|Attackers must pass a Wisdom save or choose someone else.|ally buff:sanctuary|dome:#ffffff+rain:#ffffff:feather
Searing Smite|1|V|P|B|S|V|1m|Right after a hit: 1d6 fire, and more every turn until it is put out.|smite dmg:1d6fire up:1d6 burn:1d6fire save:con|smite:#ff7a2a:flame
Shield|1|A|SW|R|S|VS|1r|+5 armor until your next turn; stops Magic Missile.|react self buff:shield|hexshield:#6ab8ff
Shield of Faith|1|A|CP|B|60|VSM|c10m|+2 armor for a friend.|ally buff:faith|orbit:#ffe9a0:shield
Silent Image|1|I|BSW|A|60|VSM|c10m|A picture up to 15 ft big, without sound.|story|shimmer:#b0c8ff:rune
Sleep|1|E|BSW|A|60|VSM|c1m|Creatures get drowsy, then fall asleep.|save:wis cond:Drowsy sphere1|mist:#8a7ae0+rain:#c8c0ff:zed
Speak with Animals|1|D|BDRK|A*|S|VS|10m|Talk with beasts.|story|notes:#ffb86a:paw
Tasha's Hideous Laughter|1|E|BKW|A|30|VSM|c1m|The target falls down laughing.|save:wis n:1 nup:1 cond:Laughing end|notes:#ffd24a:laugh
Tenser's Floating Disk|1|C|W|A*|30|VSM|1h|A floating disk carries up to 500 pounds.|story|disk:#8ad0ff
Thunderous Smite|1|V|P|B|S|V|0|Right after a hit: 2d6 thunder, push 10 ft and knock down.|smite dmg:2d6thunder up:1d6 save:str push:2 cond:Prone|smite:#cfe0ff:bolt+wave:#cfe0ff
Thunderwave|1|V|BDSW|A|S|VS|0|A wave of thunder throws everyone back 10 ft.|save:con half dmg:2d8thunder up:1d8 cubeself3 push:2|wave:#b8d4ff+quake:#b8d4ff
Unseen Servant|1|C|BKW|A*|60|VSM|1h|An invisible helper does simple work.|story|floathand:#e0e8ff+sparkle:#e0e8ff:spark
Witch Bolt|1|V|SKW|A|60|VSM|c1m|A lightning link; each turn a bonus action for 1d12 more.|atk dmg:2d12lightning up:1d12 link:1d12lightning|arc:#8a9aff
Wrathful Smite|1|N|P|B|S|V|1m|Right after a hit: 1d6 necrotic and fear.|smite dmg:1d6necrotic up:1d6 save:wis cond:Frightened end|smite:#7a4ab0:skull
Aid|2|A|BCDPR|A|30|VSM|8h|Three friends gain 5 more hit points and maximum.|ally n:3 buff:aid|pillar:#a0ffd0:shield+hearts:#a0ffd0
Alter Self|2|T|SW|A|S|VS|c1h|Grow claws, breathe water or change your face.|self buff:alter|shimmer:#7ad0a0:claw
Animal Messenger|2|E|BDR|A*|30|VSM|24h|A small animal carries your message.|story|summon:#ffd98a:bird
Arcane Lock|2|A|W|A|T|VSM|d|A door only opens for those you choose.|story|runes:#ffd24a:lock
Arcane Vigor|2|A|SW|B|S|VS|0|Spend hit dice to heal, plus your magic ability.|self vigor:2|bloom:#8a9aff:star
Augury|2|D|CDW|1m*|S|VSM|0|Ask if a plan will bring good or bad.|story|cards:#ffd98a
Barkskin|2|T|DR|B|T|VSM|1h|Armor is never lower than 17.|ally buff:barkskin|shell:#8a6a3a:leaf
Beast Sense|2|D|DR|A*|T|S|c1h|See through the eyes of a beast.|story|eyes:#ffb04a
Blindness/Deafness|2|T|BCSW|A|120|V|1m|The target cannot see or cannot hear.|save:con n:1 nup:1 cond:Blinded end|smoke:#2a2030+mark:#6a5a7a:eye
Blur|2|I|SW|A|S|V|c1m|Attacks against you have disadvantage.|self buff:blur|blur:#b0c8ff
Calm Emotions|2|E|BC|A|60|VS|c1m|End fear and charm, or calm angry people.|save:cha sphere4 calm|wave:#a0d8ff+hearts:#a0d8ff
Cloud of Daggers|2|C|BSKW|A|60|VSM|c1m|Spinning daggers fill a small space.|zone:daggers cube1 zdmg:4d4slashing zup:2d4|daggers:#cfd6e6
Continual Flame|2|V|CDW|A|T|VSM|d|A flame without heat that never dies.|story|palmflame:#8ad0ff+glow:#ffe0a0
Cordon of Arrows|2|T|R|A|T|VSM|8h|Four arrows in the ground shoot at those who come close.|zone:arrows sphere6 zdmg:2d4piercing|rise:#c8a06a:arrow
Crown of Madness|2|E|BSKW|A|120|VS|c1m|The target attacks its own friends.|save:wis cond:Mad end humanoid|crown:#b04a4a+smoke:#6a1a2a
Darkness|2|V|SKW|A|60|VM|c10m|Magic darkness that normal eyes cannot see through.|sphere3 zone:dark|mist:#0a0614
Darkvision|2|T|DRSW|A|T|VSM|8h|See 150 ft in the dark.|ally buff:darkvision|eyes:#8a6aff
Detect Thoughts|2|D|BSKW|A|S|VSM|c1m|Read what others think.|story|wave:#ff9ad8+mark:#ff9ad8:bubble
Dragon's Breath|2|T|SW|B|T|VSM|c1m|A friend breathes an element in a cone every turn.|ally buff:breath|cone:#ffb04a:flame+eyes:#ffb04a
Enhance Ability|2|T|BCDRSW|A|T|VSM|c1h|Advantage on checks with one ability.|ally n:1 nup:1 buff:enhance|mark:#ffd24a:paw+pillar:#ffd24a:spark
Enlarge/Reduce|2|T|BDSW|A|30|VSM|c1m|Make someone bigger (+1d4 damage) or smaller (−1d4).|ally buff:enlarge|size:#ffb0e0
Enthrall|2|E|BK|A|60|VS|c1m|Listeners stop noticing other things.|save:wis story|notes:#ffd98a:eye
Find Steed|2|C|P|A|30|VS|0|A loyal spirit horse.|summon:steed|summon:#cfe0ff:horse
Find Traps|2|D|CDR|A|120|VS|0|Feel if a trap is near.|story|wave:#ff8a5a+mark:#ff8a5a:target
Flame Blade|2|V|DS|B|S|VSM|c10m|A blade of fire in your hand: 3d6 + your magic ability.|self buff:flameblade|weaponglow:#ff7a2a+palmflame:#ff7a2a
Flaming Sphere|2|C|DSW|A|60|VSM|c1m|A rolling ball of fire you command each turn.|summon:sphere save:dex half dmg:2d6fire up:1d6|ball:#ff7a2a
Gentle Repose|2|N|CPW|A*|T|VSM|10d|A body stays safe from decay and undeath.|story|rain:#ffffff:petal+hearts:#d0d0ff
Gust of Wind|2|V|DRSW|A|S|VSM|c1m|A strong wind pushes everyone back 15 ft.|save:str push:3 line12 zone:wind|wind:#dff0ff+line:#dff0ff
Heat Metal|2|T|BD|A|60|VSM|c1m|Metal glows red hot; hurt it again each turn.|auto dmg:2d8fire up:1d8 link:2d8fire metal|smite:#ff4a1a:flame+glow:#ff4a1a
Hold Person|2|E|BCDSKW|A|60|VSM|c1m|A humanoid is paralyzed.|save:wis n:1 nup:1 cond:Paralyzed end humanoid|chain:#9ac8ff+runes:#9ac8ff:rune
Invisibility|2|I|BSKW|A|T|VSM|c1h|Invisible until the target attacks or casts.|ally n:1 nup:1 buff:invisible|fade:#cfe0ff
Knock|2|T|BSW|A|60|V|0|Opens a lock, loudly.|story|mark:#ffd24a:key+wave:#ffd24a
Lesser Restoration|2|A|BCDPR|B|T|VS|0|Ends blinded, deafened, paralyzed or poisoned.|ally cure|bloom:#ffffff:petal+pillar:#c8fff0:drop
Levitate|2|T|SW|A|60|VSM|c10m|Lift something up to 20 ft into the air.|save:con cond:Lifted|lift:#c8b0ff
Locate Animals or Plants|2|D|BDR|A*|S|VSM|0|Find the nearest one of a kind.|story|wave:#8fe07a+mark:#8fe07a:paw
Locate Object|2|D|BCDPRW|A|S|VSM|c10m|Feel where an object is.|story|wave:#ffd98a+mark:#ffd98a:key
Magic Mouth|2|I|BW|1m*|30|VSM|d|An object speaks your message later.|story|mark:#ffb0c8:mouth
Magic Weapon|2|T|PRSW|B|T|VS|1h|A weapon becomes +1.|ally buff:magicweapon|weaponglow:#6ab8ff+runes:#6ab8ff:blade
Melf's Acid Arrow|2|V|W|A|90|VSM|0|Acid now and acid at the end of the next turn.|atk dmg:4d4acid up:1d4 later:2d4acid miss|bolt:#9af03a:arrow+spray:#9af03a
Mind Spike|2|D|SKW|A|120|S|c1h|Hurts the mind; you always know where the target is.|save:wis half dmg:3d8psychic up:1d8|ray:#ff6ab8:spike+mark:#ff6ab8:target
Mirror Image|2|I|BSKW|A|S|VS|1m|Three copies of you confuse attackers.|self buff:mirror|images:#b0d0ff
Misty Step|2|C|SKW|B|S|V|0|Vanish in silver mist and appear up to 30 ft away.|teleport:6|blink:#c8d8ff
Moonbeam|2|V|D|A|120|VSM|c1m|A beam of pale light you can move.|zone:moon sphere1 save:con half zdmg:2d10radiant zup:1d10|moonbeam:#cfe0ff
Nystul's Magic Aura|2|I|W|A|T|VSM|24h|Hide or fake the magic of an item.|story|shimmer:#8ad0ff:rune
Pass without Trace|2|A|DR|A|S|VSM|c1h|You and your friends gain +10 to Stealth.|allies em6 buff:trace|smoke:#3a4a3a+rain:#6a9a5a:leaf
Phantasmal Force|2|I|BSW|A|60|VSM|c1m|A fear made real in the target's mind.|save:int cond:Phantasm tick:2d8psychic|shimmer:#9a4ad0:claw+eyes:#9a4ad0
Phantasmal Killer|4|I|BW|A|120|VSM|c1m|A nightmare only the target sees.|save:wis half dmg:4d10psychic up:1d10 cond:Frightened tick:4d10psychic|eyes:#c02a6a+smoke:#2a0a2a+mark:#c02a6a:skull
Prayer of Healing|2|A|CP|10m|30|V|0|Up to five friends get a short rest and 2d8 healing.|ally heal:2d8 n:5 slow story|pillar:#ffe9a0:heart
Protection from Poison|2|A|CDPR|A|T|VS|1h|Ends poison; poison damage is halved.|ally buff:antidote|shell:#8fd05a:drop
Ray of Enfeeblement|2|N|KW|A|60|VS|c1m|The target becomes weak: less damage, bad at strength.|save:con cond:Weak end|ray:#5a4a6a:smoke
Rope Trick|2|T|W|A|T|VSM|1h|A rope leads to a safe hidden room.|story|rope:#d0b080
Scorching Ray|2|V|SW|A|120|VS|0|Three rays of fire.|atk dmg:2d6fire rays:3|rays:#ff6a2a
See Invisibility|2|D|BSW|A|S|VSM|1h|See the invisible.|self buff:seeinvisible|eyes:#8affff
Shatter|2|V|BSW|A|60|VSM|0|A painful ringing noise that breaks things.|save:con half dmg:3d8thunder up:1d8 sphere2|burst:#cfe0ff:shard+wave:#cfe0ff
Shining Smite|2|T|P|B|S|V|c1m|Right after a hit: 2d6 radiant, and the target shines.|smite dmg:2d6radiant up:1d6 cond:Outlined|smite:#ffffff:star+glow:#ffffff
Silence|2|I|BCR|A*|120|VS|c10m|No sound at all inside a sphere.|sphere4 zone:silence|dome:#8a90b0
Spider Climb|2|T|SKW|A|T|VSM|c1h|Walk on walls and ceilings.|ally buff:spider|mark:#8a8aa0:spider
Spike Growth|2|T|DR|A|150|VSM|c10m|Hidden thorns: 2d4 damage for every 5 ft walked.|sphere4 zone:spikes|rise:#5a8a3a:thorn
Spiritual Weapon|2|V|C|B|60|VS|c1m|A floating weapon that attacks each turn as a bonus action.|summon:weapon dmg:1d8force up:1d8|floatblade:#ffe9a0
Suggestion|2|E|BSKW|A|30|VM|c8h|A reasonable idea the target follows.|save:wis cond:Charmed|notes:#e0b0ff:bubble+eyes:#e0b0ff
Summon Beast|2|C|DR|A|90|VSM|c1h|A spirit beast fights for you.|summon:beast|summon:#ffb86a:wolf
Warding Bond|2|A|CP|A|T|VSM|1h|A friend gains +1 armor and saves and halves damage; you feel it too.|ally buff:bond|chain:#ffe9a0+orbit:#ffe9a0:shield
Web|2|C|SW|A|60|VSM|c1h|Sticky webs hold creatures. They burn.|zone:web cube4 save:dex cond:Restrained|web:#ffffff
Zone of Truth|2|E|BCP|A|60|VS|10m|Nobody inside can lie on purpose.|save:cha sphere3 story|dome:#ffe9a0+runes:#ffe9a0:eye
Animate Dead|3|N|CW|1m|10|VSM|0|Bones or a corpse rise and serve you.|summon:skeleton|rise:#cfe0b0:bone+smoke:#3a5a3a
Aura of Vitality|3|A|CDP|A|S|V|c1m|Each turn heal someone near you 2d6.|self buff:vitality|dome:#7af0a0+hearts:#7af0a0
Beacon of Hope|3|A|C|A|30|VS|c1m|Friends heal the most possible and have advantage on Wisdom and death saves.|allies em6 buff:hope|sunburst:#ffe9a0+hearts:#ffe9a0
Bestow Curse|3|N|BCW|A|T|VS|c1m|A lasting curse of your choice.|save:wis cond:Cursed up3|mark:#6a2a8a:hexeye+chain:#6a2a8a
Blinding Smite|3|V|P|B|S|V|1m|Right after a hit: 3d8 radiant and blindness.|smite dmg:3d8radiant up:1d8 save:con cond:Blinded end|smite:#fffbe0:sun+sunburst:#fffbe0
Blink|3|T|SW|A|S|VS|1m|You may vanish to another plane between your turns.|self buff:blink|blink:#a08aff
Call Lightning|3|C|D|A|120|VS|c10m|A storm cloud; call a bolt every turn.|save:dex half dmg:3d10lightning up:1d10 sphere1 again|stormbolt:#9fc4ff
Clairvoyance|3|D|BCSW|10m|1mi|VSM|c10m|See or hear a faraway place.|story|eyes:#8ad0ff+shimmer:#8ad0ff:eye
Conjure Animals|3|C|DR|A|60|VS|c10m|A pack of spirit animals tears at enemies near it.|summon:pack save:dex dmg:3d10slashing up:1d10|pack:#a0d0ff
Conjure Barrage|3|C|R|A|S|VSM|0|Copies of your weapon fly out in a cone.|save:dex half dmg:5d8force up:1d8 cone12|cone:#cfd6e6:arrow
Counterspell|3|A|SKW|R|60|S|0|Stop a spell that is being cast.|react counter|hexshield:#ff6a8a+shatter:#ff6a8a
Create Food and Water|3|C|CP|A|30|VS|0|Plain food and water for fifteen.|story|bloom:#ffd98a:berry+rain:#6ab8ff:drop
Crusader's Mantle|3|V|P|A|S|V|c1m|You and nearby friends deal 1d4 radiant more.|allies em6 buff:mantle|dome:#ffd98a+weaponglow:#ffd98a
Daylight|3|V|CDPRS|A|60|VS|1h|A huge ball of sunlight.|story light|sunburst:#fff6c8+glow:#fff6c8
Dispel Magic|3|A|BCDPRSKW|A|120|VS|0|End magic on a creature or thing.|dispel|shatter:#8ad0ff+wave:#8ad0ff
Elemental Weapon|3|T|DPR|A|T|VS|c1h|A weapon is +1 and deals 1d4 of an element.|ally buff:elemental|weaponglow:#ff8a4a+orbit:#8ad0ff:spark
Fear|3|I|BSKW|A|S|VSM|c1m|Everyone in front of you drops things and runs.|save:wis cond:Frightened cone6 end flee|cone:#6a3a8a:skull+eyes:#c02a4a
Feign Death|3|N|BCDW|A*|T|VSM|1h|A willing friend seems dead.|story|mark:#8a90a0:skull+rain:#8a90a0:petal
Fireball|3|V|SW|A|150|VSM|0|A streak of light, then a roaring ball of fire.|save:dex half dmg:8d6fire up:1d6 sphere4|fireball:#ff7a2a
Flame Arrows|3|T|DRSW|A|T|VS|c1h|Twelve arrows deal 1d6 fire more.|ally buff:flamearrows|weaponglow:#ff9a3a+orbit:#ff9a3a:arrow
Fly|3|T|SKW|A|T|VSM|c10m|A friend flies 60 ft per turn.|ally n:1 nup:1 buff:fly|wings:#ffffff
Gaseous Form|3|T|SKW|A|T|VSM|c1h|Become a cloud of mist.|ally buff:gas|smoke:#d0e0e8
Glyph of Warding|3|A|BCW|1h|T|VSM|d|A hidden rune explodes when someone comes near.|zone:glyph sphere1 save:dex half zdmg:5d8fire|runes:#ff8a4a:rune+burst:#ff8a4a:spark
Haste|3|T|SW|A|30|VSM|c1m|Double speed, +2 armor and one more action.|ally buff:haste|wind:#ffe07a+images:#ffe07a
Hunger of Hadar|3|C|K|A|150|VSM|c1m|A black void of cold, acid and whispers.|sphere4 zone:hadar|mist:#05020c+tentacles:#4a2a8a+eyes:#7af0d0
Hypnotic Pattern|3|I|BSKW|A|120|SM|c1m|Twisting colors; creatures stand and stare.|save:wis cond:Hypnotized cube6|pattern:#ff7ae0
Leomund's Tiny Hut|3|V|BW|1m*|S|VSM|8h|A safe dome for the night.|story|dome:#ffb86a
Lightning Arrow|3|T|R|B|S|VS|0|Your arrow becomes lightning.|smite dmg:4d8lightning up:1d8 save:dex half sphere2|bolt:#9fc4ff:bolt+arc:#9fc4ff
Lightning Bolt|3|V|SW|A|S|VSM|0|A line of lightning, 100 ft long.|save:dex half dmg:8d6lightning up:1d6 line20|beamline:#8ab8ff
Magic Circle|3|A|CPKW|1m|10|VSM|1h|A circle that keeps fiends, fey or undead out.|zone:circle sphere2 story|runes:#ffe9a0:rune+dome:#ffe9a0
Major Image|3|I|BSKW|A|120|VSM|c10m|A real-looking picture with sound and smell.|story|shimmer:#ffc0e0:dragon
Mass Healing Word|3|A|BC|B|60|V|0|Up to six friends heal 2d4 plus your magic ability.|ally heal:2d4 up:1d4 n:6|notes:#7af0a0:heart+wave:#7af0a0
Meld into Stone|3|T|CDR|A*|T|VS|8h|Step into rock and rest.|story|rise:#8a8a90:stone
Nondetection|3|A|BRW|A|T|VSM|8h|Hidden from magic searching.|story|smoke:#4a4a6a+mark:#4a4a6a:eye
Phantom Steed|3|I|W|1m*|30|VS|1h|A fast ghost horse.|story|summon:#b0a0e0:horse
Plant Growth|3|T|BDR|A|150|VS|0|Plants grow wild: 5 ft costs 20 ft.|sphere20 zone:growth|rise:#4a9a3a:leaf+bloom:#ff9ad0:petal
Protection from Energy|3|A|CDRSW|A|T|VS|c1h|Halve damage of one element.|ally buff:energy|dome:#8affc8
Remove Curse|3|A|CPKW|A|T|VS|0|Ends all curses on a target.|ally cure|shatter:#8a5ab0+pillar:#ffffff:petal
Revivify|3|N|CDPR|A|T|VSM|0|Bring back someone who died in the last minute.|ally revive|pillar:#fff0a0:feather+bloom:#fff0a0:heart
Sending|3|D|BCW|A|U|VSM|1r|25 words to anyone, anywhere.|story|notes:#cfe4ff:bird
Sleet Storm|3|C|DSW|A|150|VSM|c1m|Ice and sleet: falling, slipping, no sight.|sphere4 zone:sleet|storm:#cfe8ff:snow
Slow|3|T|BSW|A|120|VSM|c1m|Up to six enemies move and fight at half speed.|save:wis n:6 cond:Slowed end|clock:#b0a0ff
Speak with Dead|3|N|BCW|A|10|VSM|10m|Ask a corpse five questions.|story|eyes:#7af0b0+smoke:#3a6a5a
Speak with Plants|3|T|BDR|A|S|VS|10m|Plants tell you what they saw.|story|notes:#8fe07a:leaf
Spirit Guardians|3|C|C|A|S|VSM|c10m|Spirits circle you and strike those who come near.|self aura:3 save:wis half zdmg:3d8radiant zup:1d8 slowhalf|spirits:#ffe9a0
Spirit Shroud|3|N|CPKW|B|S|VS|c1m|Your close hits deal 1d8 more and slow the target.|self buff:shroud|orbit:#a0d0ff:skull
Stinking Cloud|3|C|BSW|A|90|VSM|c1m|Yellow gas that makes creatures sick.|sphere4 zone:stink save:con|mist:#b0c04a
Summon Fey|3|C|DRKW|A|90|VSM|c1h|A fey spirit fights for you.|summon:fey|summon:#ff9ad8:fairy
Summon Undead|3|N|KW|A|90|VSM|c1h|An undead spirit fights for you.|summon:undead|summon:#8af0c0:skull
Tongues|3|D|BCSKW|A|T|VM|1h|Understand and be understood in every language.|story|notes:#ffd98a:rune
Vampiric Touch|3|N|SKW|A|S|VS|c1m|Steal life with a touch, every turn.|atk melee dmg:3d6necrotic up:1d6 drain again|hand:#c02a4a+hearts:#c02a4a
Water Breathing|3|T|DRSW|A*|30|VSM|24h|Up to ten friends breathe under water.|story|orbit:#6ab8ff:bubble
Water Walk|3|T|CDRS|A*|30|VSM|1h|Up to ten friends walk on water.|story|puddle:#6ab8ff+wind:#6ab8ff
Wind Wall|3|V|DR|A|120|VSM|c1m|A wall of wind that stops arrows and hurts.|save:str half dmg:4d8bludgeoning wall10 zone:windwall|wallfx:#dff0ff
`;
