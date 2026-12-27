// Spells of level 4 to 9, one per line, in our own words. The columns are explained at the top of spells_a.js. Rules of their own: fight/high.js.
export default `
Arcane Eye|4|D|W|A|30|VSM|c1h|An unseen eye floats ahead and shows you what is there.|story|eyes:#8ad0ff+shimmer:#8ad0ff:eye
Aura of Life|4|A|CP|A|S|V|c10m|Friends within 30 ft halve necrotic damage; a fallen friend wakes on its turn.|self allies em6|dome:#fff0a0+hearts:#fff0a0
Aura of Purity|4|A|CP|A|S|V|c10m|Friends within 30 ft halve poison and shake off most bad conditions with advantage.|self allies em6|dome:#a8f0ff+rain:#a8f0ff:drop
Banishment|4|A|CPSKW|A|30|VSM|c1m|Send a creature to another plane. Visitors from other planes may never return.|save:cha cond:Banished nup:1|runes:#c8a0ff:star+pillar:#c8a0ff
Blight|4|N|DSKW|A|30|VS|0|A creature withers: 8d8 necrotic. Plants cannot resist.|save:con half dmg:8d8necrotic up:1d8|wrap:#6a5a3a:leaf+smoke:#3a2a3a
Charm Monster|4|E|BDSKW|A|30|VS|1h|Any creature sees you as a friend until you hurt it.|save:wis cond:Charmed nup:1|hearts:#ff8ac8+eyes:#ff8ac8
Compulsion|4|E|B|A|30|VS|c1m|Creatures of your choice must walk where you point.|save:wis cond:Compelled em6 foes end|notes:#ffb0e0:note+wave:#ffb0e0
Confusion|4|E|BDSW|A|90|VSM|c1m|Minds in the area spin: nobody knows what they will do next.|save:wis cond:Confused sphere2 rup:1 end|pattern:#b8ff8a+mark:#b8ff8a:hex
Conjure Minor Elementals|4|C|DW|A|S|VS|c10m|Small elementals swirl around you: your hits within 15 ft deal 2d8 more.|self em3|orbit:#ffa05a:flame+orbit:#8ad0ff:drop
Conjure Woodland Beings|4|C|DR|A|S|VS|c10m|Forest spirits fly around you: 5d8 force to those who come near.|self em2|spirits:#a0f08a+wind:#a0f08a
Control Water|4|T|CDW|A|300|VSM|c10m|Raise, part or turn a large body of water.|story|wave:#4a9aff+rain:#4a9aff:drop
Death Ward|4|A|CP|A|T|VS|8h|The first time a friend would fall, it stays at 1 hit point.|ally buff:deathward|dome:#fff6d0+mark:#fff6d0:heart
Dimension Door|4|C|BSKW|A|500|V|0|Step through space with one friend beside you.|teleport:100|blink:#a08aff+runes:#a08aff:rune
Divination|4|D|CDW|A*|S|VSM|0|Ask a god one question about the next seven days.|story|book:#ffe9a0+eyes:#ffe9a0
Dominate Beast|4|E|DRS|A|60|VS|c1m|A beast fights for you. Pain may wake it.|save:wis cond:Dominated beast|chain:#8fe07a+eyes:#8fe07a
Evard's Black Tentacles|4|C|W|A|90|VSM|c1m|Black tentacles crush and hold everyone in the area.|zone:tentacles cube4 save:str zdmg:3d6bludgeoning|tentacles:#2a1a3a
Fabricate|4|T|W|10m|120|VS|0|Turn raw material into finished things.|story|orbit:#d8b07a:stone+sparkle:#ffe9a0
Fire Shield|4|V|DSW|A|S|VSM|10m|Flames guard you: halve cold or fire, and burn those who hit you.|self|orbit:#ff8a3a:flame+dome:#ff8a3a
Fount of Moonlight|4|V|BD|A|S|VS|c10m|You shine like the moon: melee hits deal 2d6 radiant more, and you may blind those who hurt you.|self|moonbeam:#cfe0ff+weaponglow:#cfe0ff
Freedom of Movement|4|A|BCDR|A|T|VSM|1h|Nothing slows or holds a friend.|ally buff:freedom nup:1|wind:#a8f0c8+shatter:#a8f0c8
Giant Insect|4|C|D|A|60|VS|c10m|A giant spider, wasp or centipede fights for you.|summon:insect|summon:#a8c04a:spider
Grasping Vine|4|C|DR|B|60|VS|c1m|A vine lashes out, pulls an enemy close and holds it. Again every turn.|summon:vine dmg:4d8bludgeoning up:1d8|vines:#5a9a3a
Greater Invisibility|4|I|BSW|A|T|VS|c1m|A friend stays unseen even while attacking.|ally buff:unseen|fade:#cfe0ff+shimmer:#cfe0ff
Guardian of Faith|4|C|C|A|30|V|8h|A holy guardian burns enemies that come near: 20 radiant.|summon:guardian|summon:#ffe9a0:shield+pillar:#ffe9a0
Hallucinatory Terrain|4|I|BDKW|10m|300|VSM|24h|Make land look like other land.|story|shimmer:#8fe0a0:leaf
Ice Storm|4|V|DSW|A|300|VSM|0|Hail batters a wide area and leaves the ground rough.|save:dex half dmg:2d10bludgeoning up:1d10 dmg2:4d6cold sphere4|storm:#cfe8ff:icicle+burst:#cfe8ff:snow
Leomund's Secret Chest|4|C|W|A|T|VSM|d|Hide a chest on another plane and call it back.|story|disk:#d8b07a+blink:#a08aff
Locate Creature|4|D|BCDPRW|A|S|VSM|c1h|Feel where a creature you know is, within 1,000 ft.|story|wave:#8ad0ff+eyes:#8ad0ff
Mordenkainen's Faithful Hound|4|C|W|A|30|VSM|8h|An unseen watchdog barks at strangers and bites for 4d8.|summon:hound|summon:#a0b0ff:wolf
Mordenkainen's Private Sanctum|4|A|W|10m|120|VSM|24h|Nobody can look or listen into a place.|story|dome:#8a8ab0+runes:#8a8ab0:lock
Otiluke's Resilient Sphere|4|A|W|A|30|VSM|c1m|A shining ball closes around a creature: nothing goes in or out.|save:dex cond:Sphered any|dome:#a0e0ff+orbit:#a0e0ff:bubble
Polymorph|4|T|BDSW|A|60|VSM|c1h|Turn a creature into a beast: a friend into a strong one, an enemy into a weak one.|poly any|size:#8fe07a+blur:#8fe07a
Staggering Smite|4|E|P|B|S|V|0|Right after a hit: 4d6 psychic, and the target may be stunned.|smite dmg:4d6psychic up:1d6 save:wis cond:Stunned oneturn|smite:#c08aff:star+wave:#c08aff
Stone Shape|4|T|CDW|A|T|VSM|0|Form stone like clay.|story|rise:#8a8a90:stone
Stoneskin|4|T|DRSW|A|T|VSM|c1h|A friend halves weapon damage.|ally buff:stoneskin|shell:#a8a8b0:stone
Summon Aberration|4|C|KW|A|90|VSM|c1h|A strange spirit fights for you: eye, mind or claw.|summon:aberration|summon:#c08aff:eye+tentacles:#5a2a7a
Summon Construct|4|C|W|A|90|VSM|c1h|A walking statue of clay, metal or stone fights for you.|summon:construct|summon:#c0a080:stone+runes:#ffd98a:rune
Summon Elemental|4|C|DRW|A|90|VSM|c1h|An air, earth, fire or water spirit fights for you.|summon:elemental|summon:#ff9a5a:flame+wind:#8ad0ff
Vitriolic Sphere|4|V|SW|A|150|VSM|0|A ball of acid bursts and keeps burning.|save:dex half dmg:10d4acid up:2d4 later:5d4acid sphere4|bolt:#b8e04a:bubble+burst:#b8e04a:drop
Wall of Fire|4|V|DSW|A|120|VSM|c1m|A 60 ft wall of flames burns those inside and those close to its far side.|wall12 zone:firewall save:dex half zdmg:5d8fire zup:1d8|rise:#ff7a2a:flame+burst:#ff7a2a:flame
Animate Objects|5|T|BSW|A|120|VS|c1m|Things around you come alive and fight for you.|summon:objects|summon:#ffd98a:blade+sparkle:#ffd98a
Antilife Shell|5|A|D|A|S|VS|c1h|Living creatures cannot come within 10 ft of you.|self em2|dome:#c8ffb0+runes:#c8ffb0:leaf
Awaken|5|T|BD|8h|T|VSM|0|Give a beast or a plant a mind and a voice.|story|bloom:#8fe07a:leaf+book:#8fe07a
Banishing Smite|5|C|P|B|S|V|c1m|Right after a hit: 5d10 force; a badly hurt target may vanish.|smite dmg:5d10force save:cha cond:Banished|smite:#c8a0ff:blade+runes:#c8a0ff:star
Bigby's Hand|5|V|SW|A|120|VSM|c1m|A giant hand of force punches, grabs or pushes every turn.|summon:hand dmg:5d8force up:2d8|hand:#8ad0ff+wave:#8ad0ff
Circle of Power|5|A|CPW|A|S|V|c10m|Friends within 30 ft resist magic better; a passed save means no damage.|self allies em6|dome:#ffe9a0+runes:#ffe9a0:star
Cloudkill|5|C|SW|A|120|VS|c10m|A green poison cloud creeps away from you.|zone:cloudkill sphere4 save:con half zdmg:5d8poison zup:1d8|mist:#a8b83a+smoke:#6a7a2a
Commune|5|D|C|1m*|S|VSM|1m|Ask your god three yes-or-no questions.|story|pillar:#fff0a0:feather+book:#fff0a0
Commune with Nature|5|D|DR|1m*|S|VS|0|The land tells you three facts about itself.|story|bloom:#8fe07a:leaf+notes:#8fe07a:leaf
Cone of Cold|5|V|DSW|A|S|VSM|0|A 60 ft cone of killing cold.|save:con half dmg:8d8cold up:1d8 cone12|cone:#a8e0ff:snow+burst:#a8e0ff:icicle
Conjure Elemental|5|C|DW|A|60|VS|c10m|A large elemental spirit grabs and crushes enemies that come near.|summon:grabber|summon:#8ad0ff:drop+wind:#ffa05a
Conjure Volley|5|C|R|A|150|VSM|0|Hundreds of copies of your weapon rain down on your enemies.|save:dex half dmg:8d8force sphere8 foes|storm:#cfd6e6:arrow+rise:#cfd6e6:arrow
Contact Other Plane|5|D|KW|1m*|S|V|1m|Ask a strange mind five questions. It can hurt yours.|story|eyes:#c08aff+runes:#c08aff:eye
Contagion|5|N|CD|A|T|VS|7d|A terrible sickness: 11d8 necrotic, poisoned and weak.|save:con dmg:11d8necrotic cond:Sickness|hand:#7a8a2a+smoke:#4a5a1a
Creation|5|I|SW|1m|30|VSM|1h|Make a thing out of shadow.|story|sparkle:#b0a0e0+shimmer:#b0a0e0:stone
Destructive Wave|5|V|P|A|S|V|0|A wave of divine power hits every enemy within 30 ft and throws them down.|save:con half dmg:5d6thunder dmg2:5d6pick em6 foes cond:Prone|wave:#ffe07a+quake:#ffe07a
Dispel Evil and Good|5|A|CP|A|S|VSM|c1m|Otherworldly creatures attack you badly, and you can send one home.|self|dome:#fffbe0+runes:#fffbe0:sun
Dominate Person|5|E|BSW|A|60|VS|c1m|A person fights for you. Pain may wake it.|save:wis cond:Dominated humanoid|chain:#ff8ac8+eyes:#ff8ac8
Dream|5|I|BKW|1m|U|VSM|8h|Visit someone's dream, kindly or cruelly.|story|notes:#b0a0ff:zed+shimmer:#b0a0ff
Flame Strike|5|V|C|A|60|VSM|0|A pillar of holy fire falls from the sky.|save:dex half dmg:5d6fire up:1d6 dmg2:5d6radiant up2:1d6 sphere2|pillar:#ffb04a:flame+burst:#ffe07a:flame
Geas|5|E|BCDPW|1m|60|V|30d|A command that hurts whoever breaks it.|story|chain:#c8a0ff+book:#c8a0ff
Greater Restoration|5|A|BCDPR|A|T|VSM|0|Undo a great harm: charm, stone, a curse, tiredness or lost life.|ally cure strong|pillar:#fffbe0:petal+bloom:#fffbe0:heart
Hallow|5|A|C|24h|T|VSM|d|Bless or curse a place for good.|story|runes:#ffe9a0:sun+dome:#ffe9a0
Hold Monster|5|E|BSKW|A|90|VSM|c1m|A creature freezes and cannot act.|save:wis cond:Paralyzed end nup:1|chain:#e0c0ff+glow:#e0c0ff
Insect Plague|5|C|CDS|A|300|VSM|c10m|Biting locusts fill a wide area.|zone:plague sphere4 save:con half zdmg:4d10piercing zup:1d10|mist:#6a6a3a+rain:#8a8a3a:dot
Jallarzi's Storm of Radiance|5|V|KW|A|120|VSM|c1m|Light and thunder rage in a small area: no sight, no spoken spells.|zone:radstorm sphere2 save:con half zdmg:2d10radiant zup:1d10|moonbeam:#fff6c0+storm:#fff6c0:bolt
Legend Lore|5|D|BCW|10m|S|VSM|0|Learn the stories told about something famous.|story|book:#ffd98a+notes:#ffd98a:rune
Mass Cure Wounds|5|A|BCD|A|60|VS|0|Up to six friends heal 5d8 plus your magic ability.|ally heal:5d8 up:1d8 n:6|wave:#7af0a0+bloom:#7af0a0:heart
Mislead|5|I|BKW|A|S|S|c1h|You vanish while a false you stays behind.|self|images:#cfe0ff+fade:#cfe0ff
Modify Memory|5|E|BW|A|30|VS|c1m|Rewrite ten minutes of someone's past.|save:wis cond:Hypnotized|book:#c8a0ff+eyes:#c8a0ff
Passwall|5|T|W|A|30|VSM|1h|Open a tunnel through a wall.|story|blink:#d8b07a+disk:#d8b07a
Planar Binding|5|A|BCDKW|1h|60|VSM|24h|Bind a visitor from another plane to your service.|story|chain:#ffb04a+runes:#ffb04a:rune
Raise Dead|5|N|BCP|1h|T|VSM|0|Bring back someone who died in the last ten days.|story revive|pillar:#fff0a0:feather+bloom:#fff0a0:heart
Rary's Telepathic Bond|5|D|BW|A*|30|VSM|1h|Up to eight friends share their thoughts.|story|chain:#a0d0ff+notes:#a0d0ff:star
Reincarnate|5|N|D|1h|T|VSM|0|A dead person returns in a new body.|story revive|rise:#8fe07a:leaf+bloom:#8fe07a:petal
Scrying|5|D|BCDKW|10m|S|VSM|c10m|Watch someone far away.|story|eyes:#8ad0ff+puddle:#8ad0ff
Seeming|5|I|BSW|A|30|VS|8h|Change how everyone in your group looks.|story|cards:#ffc0e0+shimmer:#ffc0e0:mask
Steel Wind Strike|5|C|RW|A|30|SM|0|Vanish and strike up to five enemies like the wind.|atk nocover dmg:6d10force n:5|blink:#dfe8ff+burst:#dfe8ff:blade
Summon Celestial|5|C|CP|A|90|VSM|c1h|A heavenly spirit fights for you or protects friends.|summon:celestial|summon:#fff0a0:feather+pillar:#fff0a0
Summon Dragon|5|C|W|A|60|VSM|c1h|A dragon spirit fights for you with claws and breath.|summon:dragon|summon:#ff7a5a:dragon+wind:#ff7a5a
Swift Quiver|5|T|R|B|T|VSM|c1m|Your quiver never empties: two more shots each turn.|self|weaponglow:#ffe9a0+orbit:#ffe9a0:arrow
Synaptic Static|5|E|BSKW|A|120|VS|0|A blast in the mind: 8d6 psychic and muddled thoughts.|save:int half dmg:8d6psychic sphere4 cond:Muddled end|pattern:#c08aff+burst:#c08aff:star
Telekinesis|5|T|SW|A|60|VS|c10m|Move a creature or a thing with your mind, every turn.|save:str cond:Restrained|lift:#a0b8ff+floathand:#a0b8ff
Teleportation Circle|5|C|BSKW|1m|10|VM|1r|Open a way to a magic circle you know.|story|runes:#8ad0ff:rune+pillar:#8ad0ff
Tree Stride|5|C|DR|A|S|VS|c1m|Walk into one tree and out of another.|story|rise:#5a9a3a:leaf+blink:#8fe07a
Wall of Force|5|V|W|A|120|VSM|c10m|A clear wall that nothing can pass or break.|wall12 zone:forcewall|hexshield:#a0e0ff+wave:#a0e0ff
Wall of Stone|5|V|DSW|A|120|VSM|c10m|A wall of real stone. It can be broken.|wall12 zone:stonewall|rise:#8a8a90:stone+quake:#8a8a90
Yolande's Regal Presence|5|E|BW|A|S|VSM|c1m|Enemies within 10 ft kneel before your majesty: 4d6 psychic and pushed away.|self em2|crown:#ffe07a+wave:#ffe07a
Arcane Gate|6|C|SKW|A|500|VS|c10m|Two linked doors: step in here, come out there.|summon:gate|runes:#a08aff:rune+blink:#a08aff
Blade Barrier|6|V|C|A|90|VS|c10m|A wall of whirling blades.|wall12 zone:blades save:dex half zdmg:6d10force|daggers:#dfe8ff+wind:#dfe8ff
Chain Lightning|6|V|SW|A|150|VSM|0|Lightning leaps from one enemy to three more.|save:dex half dmg:10d8lightning|arc:#9fc4ff+stormbolt:#9fc4ff
Circle of Death|6|N|SKW|A|150|VSM|0|A 60 ft ball of dark energy.|save:con half dmg:8d8necrotic up:2d8 sphere12|wave:#8a4aa0+smoke:#2a1a2a+burst:#8a4aa0:skull
Conjure Fey|6|C|D|A|60|VS|c10m|A fey spirit strikes, frightens and jumps around the field.|summon:feystriker dmg:3d12psychic up:2d12|summon:#ff9ad8:fairy
Contingency|6|A|W|10m|S|VSM|10d|Store a spell that wakes when something happens.|story|clock:#ffd98a+runes:#ffd98a:star
Create Undead|6|N|CKW|1m|10|VSM|0|Turn bodies into ghouls that obey you.|story|rise:#8ab06a:bone+smoke:#2a3a2a
Disintegrate|6|T|SW|A|60|VSM|0|A green ray turns its target to dust.|save:dex dmg:10d6+40force up:3d6|ray:#6af06a+shatter:#6af06a
Drawmij's Instant Summons|6|C|W|1m*|T|VSM|d|Call a marked thing into your hand from anywhere.|story|hand:#8ad0ff+runes:#8ad0ff:star
Eyebite|6|N|BSKW|A|S|VS|c1m|Your black eyes put enemies to sleep, scare or sicken them, one each turn.|range60 save:wis|eyes:#2a0a3a+mark:#8a4aa0:eye
Find the Path|6|D|BCD|1m|S|VSM|24h|Know the shortest way to a place.|story|sparkle:#ffe9a0+wind:#ffe9a0
Flesh to Stone|6|T|DSW|A|60|VSM|c1m|A creature slowly turns to stone.|save:con cond:Stoning|rise:#a8a8b0:stone+wrap:#a8a8b0:stone
Forbiddance|6|A|C|10m*|T|VSM|24h|No magic travel into a place; unwelcome visitors are hurt.|story|dome:#ffe9a0+runes:#ffe9a0:lock
Globe of Invulnerability|6|A|SW|A|S|VSM|c1m|Weaker spells from outside cannot reach into your globe.|self em2|dome:#b8f0ff+hexshield:#b8f0ff
Guards and Wards|6|A|BW|1h|T|VSM|24h|Fill a building with fog, locks and tricks.|story|runes:#8a8ab0:lock+mist:#c0c8d8
Harm|6|N|C|A|60|VS|0|A sickness of 14d6 necrotic that also lowers the most hit points it can have.|save:con half dmg:14d6necrotic|hand:#5a1a3a+smoke:#2a0a1a+mark:#8a2a4a:skull
Heal|6|A|CD|A|60|VS|0|70 hit points at once. Also ends blindness, deafness and poison.|ally heal:70 up:10 flat cleanse|pillar:#a0ffc0:heart+bloom:#a0ffc0:heart
Heroes' Feast|6|C|BCD|10m|S|VSM|24h|A great meal: no fear or poison, and more hit points for a day.|story|bloom:#ffd98a:berry+hearts:#ffd98a
Magic Jar|6|N|W|1m|S|VSM|d|Your soul leaves your body and may take another.|story|orbit:#a0f0e0:orb+smoke:#a0f0e0
Mass Suggestion|6|E|BSW|A|60|VM|24h|Up to twelve creatures follow a reasonable idea.|save:wis cond:Charmed n:12|notes:#e0b0ff:bubble+wave:#e0b0ff
Move Earth|6|T|DSW|A|120|VSM|c2h|Reshape a piece of land.|story|quake:#a08a5a+rise:#a08a5a:stone
Otiluke's Freezing Sphere|6|V|SW|A|300|VSM|0|A ball of cold explodes over a huge area.|save:con half dmg:10d6cold up:1d6 sphere12|bolt:#a8e0ff:orb+burst:#a8e0ff:snow+wave:#a8e0ff
Otto's Irresistible Dance|6|E|BW|A|30|V|c1m|A creature must dance and cannot stop.|save:wis cond:Dancing|notes:#ff9ad8:note+orbit:#ff9ad8:note
Planar Ally|6|C|C|10m|60|VS|0|Ask a power for a helper from another plane.|story|pillar:#fff0a0:feather+summon:#fff0a0:star
Programmed Illusion|6|I|BW|A|120|VSM|d|A picture that plays when something sets it off.|story|shimmer:#ffc0e0:mask+clock:#ffc0e0
Summon Fiend|6|C|KW|A|90|VSM|c1h|A demon, devil or yugoloth spirit fights for you.|summon:fiend|summon:#ff4a2a:skull+smoke:#3a0a0a
Sunbeam|6|V|CDSW|A|S|VSM|c1m|A 60 ft line of sunlight burns and blinds. Again every turn.|save:con half dmg:6d8radiant line12 cond:Blinded tostart again|beamline:#fff0a0+sunburst:#fff0a0
Tasha's Bubbling Cauldron|6|C|KW|A|5|VSM|10m|A cauldron full of potions for you and your friends.|self|bloom:#8fe07a:bubble+smoke:#8fe07a
Transport via Plants|6|C|D|A|10|VS|1m|Walk through one great plant and out of another far away.|story|rise:#5a9a3a:leaf+wind:#8fe07a
True Seeing|6|D|BCSKW|A|T|VSM|1h|A friend sees everything as it truly is.|ally buff:truesight|eyes:#fff0a0+sparkle:#fff0a0
Wall of Ice|6|V|W|A|120|VSM|c10m|A wall of ice cuts those it hits. It can be broken and leaves cold air behind.|wall12 zone:icewall save:dex half dmg:10d6cold up:2d6|rise:#a8e0ff:icicle+burst:#a8e0ff:shard
Wall of Thorns|6|C|D|A|120|VSM|c10m|A thick wall of thorns tears those who enter.|wall12 zone:thornwall save:dex half zdmg:7d8piercing zup:1d8|rise:#4a7a2a:thorn+vines:#4a7a2a
Wind Walk|6|T|D|1m|30|VSM|8h|Your group flies as clouds, 300 ft a turn.|story|smoke:#e8f0f8+wind:#e8f0f8
Word of Recall|6|C|C|A|5|V|0|You and five friends return to your sanctuary at once.|story|pillar:#fff0a0:star+blink:#fff0a0
Conjure Celestial|7|C|C|A|90|VS|c10m|A pillar of heavenly light heals friends and burns enemies. It follows your will.|zone:celestial sphere2|moonbeam:#fff0a0+pillar:#fff0a0:feather
Delayed Blast Fireball|7|V|SW|A|150|VSM|c1m|A bead of fire that grows every turn until it explodes.|zone:bead sphere4 save:dex half zdmg:12d6fire zup:1d6|bolt:#ffd04a:orb+glow:#ffd04a
Divine Word|7|V|C|B|30|V|0|One word: weak enemies are struck down, and visitors go home.|save:cha em6 foes|sunburst:#fffbe0+wave:#fffbe0+bell:#fffbe0
Etherealness|7|C|BCSKW|A|S|VS|8h|Step into the grey world beside ours. Nothing touches you there.|self|fade:#b0c0e0+smoke:#b0c0e0
Finger of Death|7|N|SKW|A|60|VS|0|7d8 + 30 necrotic. A person it kills rises as your zombie.|save:con half dmg:7d8+30necrotic|ray:#6a2a8a:skull+smoke:#1a0a1a
Fire Storm|7|V|CDS|A|150|VS|0|Sheets of fire fall wherever you want, around your friends.|save:dex half dmg:7d10fire cube6 foes|storm:#ff8a3a:flame+burst:#ff6a2a:flame
Forcecage|7|V|BKW|A|100|VSM|c1h|A cage of force that cannot be broken.|zone:cage cube4|hexshield:#a0d0ff+runes:#a0d0ff:lock
Mirage Arcane|7|I|BDW|10m|U|VS|10d|Change how a whole mile looks, sounds and feels.|story|pattern:#8fe0a0+shimmer:#8fe0a0
Mordenkainen's Magnificent Mansion|7|C|BW|1m|300|VSM|24h|A door to a grand house with food and servants.|story|runes:#ffd98a:key+shimmer:#ffd98a
Mordenkainen's Sword|7|V|BW|A|90|VSM|c1m|A great sword of force strikes each turn: 4d12.|summon:msword dmg:4d12force|floatblade:#8ad0ff+runes:#8ad0ff:blade
Plane Shift|7|C|CDSKW|A|T|VSM|0|Take up to eight friends to another plane.|story|blink:#c08aff+pillar:#c08aff:star
Power Word Fortify|7|E|BC|A|60|V|0|Share 120 temporary hit points among up to six friends.|ally n:6 fortify|bell:#ffe07a+shell:#ffe07a
Prismatic Spray|7|V|BSW|A|S|VS|0|Eight colored rays, each with its own doom.|save:dex cone12 prism|cone:#ff8ad8:star+pattern:#ff8ad8
Project Image|7|I|BW|A|U|VSM|c24h|A copy of you appears far away and speaks for you.|story|images:#cfe0ff+shimmer:#cfe0ff
Regenerate|7|T|BCD|1m|T|VSM|1h|Heal 4d8 + 15, then a little every turn; lost limbs grow back.|ally heal:4d8+15 flat|bloom:#7af0a0:leaf+hearts:#7af0a0
Resurrection|7|N|BC|1h|T|VSM|0|Bring back someone who died within a hundred years.|story revive|pillar:#fff0a0:feather+sunburst:#fff0a0
Reverse Gravity|7|T|DSW|A|100|VSM|c1m|Everyone in a huge area falls upward.|save:dex sphere10 cond:Lifted|lift:#c0c8ff+rise:#c0c8ff:stone
Sequester|7|T|W|A|T|VSM|d|Hide a thing or a sleeping friend from all magic.|story|fade:#8a8ab0+runes:#8a8ab0:lock
Simulacrum|7|I|W|12h|T|VSM|d|A copy made of snow that serves you.|story|images:#dff0ff+rain:#dff0ff:snow
Symbol|7|A|BCDW|1m|T|VSM|d|A deadly rune that waits.|story|runes:#ff5a4a:hexeye+glow:#ff5a4a
Teleport|7|C|BSW|A|10|V|0|Take your group to a place you know. You may land a little off.|story|blink:#8ad0ff+pillar:#8ad0ff:star
Animal Shapes|8|T|D|A|30|VS|24h|Your friends turn into strong beasts.|allies em6 poly|size:#8fe07a+pack:#8fe07a
Antimagic Field|8|A|CW|A|S|VSM|c1h|No spell works within 10 ft of you.|self em2|dome:#9098a8+shatter:#9098a8
Antipathy/Sympathy|8|E|BDW|1h|60|VSM|10d|A thing or place that a kind of creature fears or longs for.|story|hearts:#ff8ac8+mark:#8a2a4a:hexeye
Befuddlement|8|E|BDKW|A|150|VSM|0|A mind breaks: 10d12 psychic, and no more spells.|save:int half dmg:10d12psychic cond:Befuddled|shatter:#c08aff+mark:#c08aff:hex
Clone|8|N|W|1h|T|VSM|0|A second body waits in case you die.|story|images:#a0f0c0+bloom:#a0f0c0:drop
Control Weather|8|T|CDW|10m|S|VSM|c8h|Choose the weather for miles around.|story|storm:#cfe0ff:drop+wind:#cfe0ff
Demiplane|8|C|SKW|A|60|S|1h|A shadow door to your own hidden room.|story|disk:#3a2a4a+runes:#8a6ab0:key
Dominate Monster|8|E|BSKW|A|60|VS|c1h|Any creature fights for you. Pain may wake it.|save:wis cond:Dominated|chain:#c08aff+eyes:#c08aff+crown:#c08aff
Earthquake|8|T|CDS|A|500|VSM|c1m|The ground shakes and tears: nobody can stand or concentrate.|sphere20 zone:earthquake|quake:#a08a5a+rise:#a08a5a:stone
Glibness|8|E|BK|A|S|V|1h|Your words cannot fail: a Charisma roll below 15 counts as 15.|self buff:glib|notes:#ffd98a:bubble+crown:#ffd98a
Holy Aura|8|A|C|A|S|VSM|c1m|Friends within 30 ft save with advantage and are hard to hit. Fiends and undead that strike them may go blind.|self allies em6|dome:#fffbe0+crown:#fffbe0+rain:#fffbe0:feather
Incendiary Cloud|8|C|DSW|A|150|VS|c1m|A cloud of embers burns for 10d8 and drifts away from you.|zone:embers sphere4 save:dex half zdmg:10d8fire|mist:#ff7a3a+burst:#ff7a3a:spark
Maze|8|C|W|A|60|VS|c10m|A creature is lost in a maze on another plane until it finds the way out.|maze auto|runes:#c0a0ff:key+blink:#c0a0ff
Mind Blank|8|A|BW|A|T|VS|24h|Nothing can read, charm or hurt a friend's mind.|ally buff:mindblank|shell:#c8d8ff:star
Power Word Stun|8|E|BSKW|A|60|V|0|One word stuns a creature with 150 hit points or fewer.|word auto|bell:#ffe07a+chain:#ffe07a
Sunburst|8|V|CDSW|A|150|VSM|0|Sunlight burns and blinds everyone in a huge area.|save:con half dmg:12d6radiant sphere12 cond:Blinded end|sunburst:#fff6c0+wave:#fff6c0+burst:#fff6c0:sun
Telepathy|8|D|W|A|U|VSM|24h|Speak mind to mind with a friend anywhere.|story|chain:#a0d0ff+eyes:#a0d0ff
Tsunami|8|C|D|1m|1mi|VS|c1m|A wall of water 300 ft high rolls over everything.|story|wave:#3a8aff+rain:#3a8aff:drop
Astral Projection|9|N|CKW|1h|10|VSM|d|Your group travels the astral sea as spirits.|story|fade:#c0b0ff+chain:#dfe8ff
Foresight|9|D|BDKW|1m|T|VSM|8h|A friend sees the next moment: advantage on everything, and hard to hit.|ally buff:foresight|eyes:#ffe9a0+clock:#ffe9a0
Gate|9|C|CSKW|A|60|VSM|c1m|Open a door to another plane, and call someone through by name.|story|runes:#ffb04a:rune+disk:#ffb04a
Imprisonment|9|A|KW|1m|30|VSM|d|Lock a creature away for ever.|story|chain:#8a8ab0+dome:#8a8ab0
Mass Heal|9|A|C|A|60|VS|0|700 hit points to share among your friends.|ally n:99 massheal|sunburst:#a0ffc0+bloom:#a0ffc0:heart+wave:#a0ffc0
Meteor Swarm|9|V|SW|A|1mi|VS|0|Four blazing meteors crash down.|save:dex half dmg:20d6fire dmg2:20d6bludgeoning sphere8|fireball:#ff6a1a+storm:#ff8a3a:stone+quake:#ff6a1a
Power Word Heal|9|E|BC|A|60|V|0|One word heals a friend completely and lets it stand up.|ally wordheal|bell:#a0ffc0+pillar:#a0ffc0:heart
Power Word Kill|9|E|BSKW|A|60|V|0|One word kills a creature with 100 hit points or fewer. Others take 12d12.|word auto|bell:#8a2a4a+mark:#8a2a4a:skull+smoke:#1a0a10
Prismatic Wall|9|A|BW|A|60|VS|10m|A shining wall of seven colors. Each one hurts in its own way.|wall12 zone:prismwall|pattern:#ff8ad8+dome:#ff8ad8
Shapechange|9|T|DW|A|S|VSM|c1h|Turn into almost any creature you have seen, and change again when you like.|self poly|size:#ffd98a+blur:#ffd98a+orbit:#ffd98a:paw
Storm of Vengeance|9|C|D|A|1mi|VS|c1m|A terrible storm: thunder, acid rain, lightning, hail and ice, turn after turn.|zone:vengeance sphere20|storm:#8a9ac8:drop+stormbolt:#9fc4ff
Time Stop|9|T|SW|A|S|V|0|Time stands still for everyone else: you take 2 to 5 turns in a row.|self|clock:#ffd98a+wave:#ffd98a
True Polymorph|9|T|BKW|A|30|VSM|c1h|Turn a creature into any other kind of creature.|poly any|size:#c08aff+blur:#c08aff+pillar:#c08aff
True Resurrection|9|N|CD|1h|T|VSM|0|Bring back anyone who died in the last 200 years, whole and well.|story revive|pillar:#fffbe0:feather+sunburst:#fffbe0+bloom:#fffbe0:heart
Weird|9|I|KW|A|120|VS|c1m|Everyone's worst fears come alive: 10d10 psychic and terror.|save:wis half dmg:10d10psychic sphere6 foes cond:Terror|eyes:#c02a4a+smoke:#1a0a1a+tentacles:#4a1a3a
Wish|9|C|SW|A|S|V|0|The mightiest spell: copy any spell of level 8 or lower at once, or ask the Dungeon Master for more.|self|sunburst:#ffe9a0+orbit:#ffe9a0:star+wave:#ffe9a0
`;
