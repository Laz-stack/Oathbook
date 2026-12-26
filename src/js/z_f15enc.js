/* ===== ENCOUNTERS: more SRD 5.1 monsters (challenge 1/2 to 3), fights sized by the app, XP by challenge rating =====
   The Dungeon Master asks for a difficulty and a theme; the app picks the monsters from a budget (party size and level) and says what it chose.
   New monster rules: Multiattack (several attacks in one action), Martial Advantage, Reckless, a ghoul's paralysing claws. */
const F15={extra:null,after:null};
const F15_NEW=['hobgoblin','gnoll','thug','lizardfolk','worg','scout','bugbear','ghoul','direwolf','brownbear','giantspider','animatedarmor','gianteagle','ogre','banditcaptain','berserker','griffon','owlbear','veteran'];
Object.assign(MON,{
 hobgoblin:{name:'Hobgoblin',cr:'1/2',xp:100,ac:18,hp:11,speed:30,type:'humanoid',ab:{str:1,dex:1,con:1,int:0,wis:0,cha:-1},
  atk:[{n:'Longsword',b:3,d:'1d8+1',t:'slashing',r:'melee'},{n:'Longbow',b:3,d:'1d8+1',t:'piercing',r:'ranged',rng:[150,600]}],ma:true,traits:'Martial Advantage (once per turn, 2d6 extra damage when an ally of the hobgoblin is next to the target); darkvision 60 ft'},
 gnoll:{name:'Gnoll',cr:'1/2',xp:100,ac:15,hp:22,speed:30,type:'humanoid',ab:{str:2,dex:1,con:0,int:-2,wis:0,cha:-2},
  atk:[{n:'Spear',b:4,d:'1d6+2',t:'piercing',r:'melee'},{n:'Bite',b:4,d:'1d4+2',t:'piercing',r:'melee'},{n:'Longbow',b:3,d:'1d8+1',t:'piercing',r:'ranged',rng:[150,600]}],traits:'Rampage (a bonus bite after dropping a creature: not used by the app yet); darkvision 60 ft'},
 thug:{name:'Thug',cr:'1/2',xp:100,ac:11,hp:32,speed:30,type:'humanoid',pack:true,ab:{str:2,dex:0,con:2,int:0,wis:0,cha:0},
  atk:[{n:'Mace',b:4,d:'1d6+2',t:'bludgeoning',r:'melee'},{n:'Heavy crossbow',b:2,d:'1d10',t:'piercing',r:'ranged',rng:[100,400]}],multi:[['Mace','Mace']],traits:'Multiattack (two mace attacks); Pack Tactics'},
 lizardfolk:{name:'Lizardfolk',cr:'1/2',xp:100,ac:15,hp:22,speed:30,swim:30,type:'humanoid',ab:{str:2,dex:0,con:1,int:-2,wis:1,cha:-2},
  atk:[{n:'Bite',b:4,d:'1d6+2',t:'piercing',r:'melee'},{n:'Heavy club',b:4,d:'1d6+2',t:'bludgeoning',r:'melee'},{n:'Javelin',b:4,d:'1d6+2',t:'piercing',r:'ranged',rng:[30,120]}],multi:[['Bite','Heavy club']],traits:'Multiattack (bite and heavy club); swims 30 ft; holds its breath for 15 minutes'},
 worg:{name:'Worg',cr:'1/2',xp:100,ac:13,hp:26,speed:50,type:'monstrosity',ab:{str:3,dex:1,con:1,int:-2,wis:0,cha:-1},
  atk:[{n:'Bite',b:5,d:'2d6+3',t:'piercing',r:'melee',rider:{save:'str',dc:13,cond:'prone'}}],traits:'Bite can knock prone (DC 13 Strength save); Keen Hearing and Smell; darkvision 60 ft; Large'},
 scout:{name:'Scout',cr:'1/2',xp:100,ac:13,hp:16,speed:30,type:'humanoid',ab:{str:0,dex:2,con:1,int:0,wis:1,cha:0},
  atk:[{n:'Longbow',b:4,d:'1d8+2',t:'piercing',r:'ranged',rng:[150,600]},{n:'Shortsword',b:4,d:'1d6+2',t:'piercing',r:'melee'}],multi:[['Longbow','Longbow'],['Shortsword','Shortsword']],traits:'Multiattack (two longbow or two shortsword attacks); Keen Hearing and Sight'},
 bugbear:{name:'Bugbear',cr:'1',xp:200,ac:16,hp:27,speed:30,type:'humanoid',ab:{str:2,dex:2,con:1,int:-1,wis:0,cha:-1},
  atk:[{n:'Morningstar',b:4,d:'2d8+2',t:'piercing',r:'melee'},{n:'Javelin',b:4,d:'1d6+2',t:'piercing',r:'ranged',rng:[30,120]}],traits:'Brute (already counted in its damage); Surprise Attack (not used: the app has no surprise rounds); darkvision 60 ft'},
 ghoul:{name:'Ghoul',cr:'1',xp:200,ac:12,hp:22,speed:30,type:'undead',imm:['poison'],cimm:['charmed','exhaustion','poisoned'],ab:{str:1,dex:2,con:0,int:-2,wis:0,cha:-2},
  atk:[{n:'Claws',b:4,d:'2d4+2',t:'slashing',r:'melee',para:{dc:10}},{n:'Bite',b:2,d:'2d6+2',t:'piercing',r:'melee'}],traits:'Claws: Constitution save DC 10 or paralyzed for up to 1 minute (a new save at the end of each of the target’s turns; elves and undead are immune); immune to poison; darkvision 60 ft'},
 direwolf:{name:'Dire wolf',cr:'1',xp:200,ac:14,hp:37,speed:50,type:'beast',pack:true,ab:{str:3,dex:2,con:2,int:-4,wis:1,cha:-2},
  atk:[{n:'Bite',b:5,d:'2d6+3',t:'piercing',r:'melee',rider:{save:'str',dc:13,cond:'prone'}}],traits:'Bite can knock prone (DC 13 Strength save); Pack Tactics; Keen Hearing and Smell; Large'},
 brownbear:{name:'Brown bear',cr:'1',xp:200,ac:11,hp:34,speed:40,type:'beast',ab:{str:4,dex:0,con:3,int:-4,wis:1,cha:-2},
  atk:[{n:'Claws',b:6,d:'2d6+4',t:'slashing',r:'melee'},{n:'Bite',b:6,d:'1d8+4',t:'piercing',r:'melee'}],multi:[['Claws','Bite']],traits:'Multiattack (bite and claws); climbs 30 ft; Keen Smell; Large'},
 giantspider:{name:'Giant spider',cr:'1',xp:200,ac:14,hp:26,speed:30,type:'beast',ab:{str:2,dex:3,con:1,int:-4,wis:0,cha:-3},
  atk:[{n:'Bite',b:5,d:'1d8+3',t:'piercing',r:'melee',rider:{save:'con',dc:11,dmg:'2d8',dt:'poison',half:true}}],traits:'Poisonous bite (DC 11 Constitution save); Spider Climb; blindsight 10 ft, darkvision 60 ft; Web (recharge 5–6) is not used by the app yet; Large'},
 animatedarmor:{name:'Animated armor',cr:'1',xp:200,ac:18,hp:33,speed:25,type:'construct',imm:['poison','psychic'],cimm:['blinded','charmed','deafened','exhaustion','frightened','paralyzed','petrified','poisoned'],ab:{str:2,dex:0,con:1,int:-5,wis:-4,cha:-5},
  atk:[{n:'Slam',b:4,d:'1d6+2',t:'bludgeoning',r:'melee'}],multi:[['Slam','Slam']],traits:'Multiattack (two slams); immune to poison and psychic; cannot be charmed, frightened, paralyzed or poisoned; blindsight 60 ft'},
 gianteagle:{name:'Giant eagle',cr:'1',xp:200,ac:13,hp:26,speed:10,fly:80,type:'beast',ab:{str:3,dex:3,con:1,int:-1,wis:2,cha:0},
  atk:[{n:'Talons',b:5,d:'2d6+3',t:'slashing',r:'melee'},{n:'Beak',b:5,d:'1d6+3',t:'piercing',r:'melee'}],multi:[['Talons','Beak']],traits:'Multiattack (beak and talons); flies 80 ft; Keen Sight; Large'},
 ogre:{name:'Ogre',cr:'2',xp:450,ac:11,hp:59,speed:40,type:'giant',ab:{str:4,dex:-1,con:3,int:-3,wis:-2,cha:-2},
  atk:[{n:'Greatclub',b:6,d:'2d8+4',t:'bludgeoning',r:'melee'},{n:'Javelin',b:6,d:'2d6+4',t:'piercing',r:'ranged',rng:[30,120]}],traits:'Darkvision 60 ft; Large'},
 banditcaptain:{name:'Bandit captain',cr:'2',xp:450,ac:15,hp:65,speed:30,type:'humanoid',ab:{str:2,dex:3,con:2,int:2,wis:0,cha:2},saves:{str:4,dex:5,wis:2},
  atk:[{n:'Scimitar',b:5,d:'1d6+3',t:'slashing',r:'melee'},{n:'Dagger',b:5,d:'1d4+3',t:'piercing',r:'melee'},{n:'Thrown dagger',b:5,d:'1d4+3',t:'piercing',r:'ranged',rng:[20,60]}],multi:[['Scimitar','Scimitar','Dagger'],['Thrown dagger','Thrown dagger']],traits:'Multiattack (two scimitars and a dagger, or two thrown daggers); Parry (a reaction: not used by the app yet)'},
 berserker:{name:'Berserker',cr:'2',xp:450,ac:13,hp:67,speed:30,type:'humanoid',reckless:true,ab:{str:3,dex:1,con:3,int:-1,wis:0,cha:-1},
  atk:[{n:'Greataxe',b:5,d:'1d12+3',t:'slashing',r:'melee'}],traits:'Reckless (its melee attacks have advantage, and attacks against it have advantage too)'},
 griffon:{name:'Griffon',cr:'2',xp:450,ac:12,hp:59,speed:30,fly:80,type:'monstrosity',ab:{str:4,dex:2,con:3,int:-4,wis:1,cha:-1},
  atk:[{n:'Claws',b:6,d:'2d6+4',t:'slashing',r:'melee'},{n:'Beak',b:6,d:'1d8+4',t:'piercing',r:'melee'}],multi:[['Claws','Beak']],traits:'Multiattack (beak and claws); flies 80 ft; Keen Sight; darkvision 60 ft; Large'},
 owlbear:{name:'Owlbear',cr:'3',xp:700,ac:13,hp:59,speed:40,type:'monstrosity',ab:{str:5,dex:1,con:3,int:-4,wis:1,cha:-2},
  atk:[{n:'Claws',b:7,d:'2d8+5',t:'slashing',r:'melee'},{n:'Beak',b:7,d:'1d10+5',t:'piercing',r:'melee'}],multi:[['Claws','Beak']],traits:'Multiattack (beak and claws); Keen Sight and Smell; darkvision 60 ft; Large'},
 veteran:{name:'Veteran',cr:'3',xp:700,ac:17,hp:58,speed:30,type:'humanoid',ab:{str:3,dex:1,con:2,int:0,wis:0,cha:0},
  atk:[{n:'Longsword',b:5,d:'1d8+3',t:'slashing',r:'melee'},{n:'Shortsword',b:5,d:'1d6+3',t:'piercing',r:'melee'},{n:'Heavy crossbow',b:3,d:'1d10+1',t:'piercing',r:'ranged',rng:[100,400]}],multi:[['Longsword','Longsword','Shortsword']],traits:'Multiattack (two longsword attacks and a shortsword attack)'}
});
Object.assign(F2_PP,{hobgoblin:10,gnoll:10,thug:10,lizardfolk:13,worg:14,scout:15,bugbear:10,ghoul:10,direwolf:13,brownbear:13,giantspider:10,animatedarmor:6,gianteagle:14,ogre:8,banditcaptain:10,berserker:10,griffon:15,owlbear:13,veteran:12});
Object.assign(F2_SIZE,{worg:'Large',direwolf:'Large',brownbear:'Large',giantspider:'Large',gianteagle:'Large',ogre:'Large',griffon:'Large',owlbear:'Large'});
F14_SIZE.gianteagle='large';F14_SIZE.griffon='large';

/* ---------- map pictures (the same flat style) ---------- */
(function(){const O=MON_OUT,s=(w)=>'stroke="'+O+'" stroke-width="'+(w||3)+'"';
  const face=(bg,skin,o)=>{o=o||{};let h='<rect width="100" height="100" fill="'+bg+'"/>';
    if(o.ears)h+='<path d="M22 46L'+o.ears[0]+' 36 24 58ZM78 46L'+(100-o.ears[0])+' 36 76 58Z" fill="'+skin+'" '+s(2.6)+' stroke-linejoin="round"/>';
    h+='<path d="M20 48Q18 16 50 15Q82 16 80 48Q82 76 64 86Q50 92 36 86Q18 76 20 48Z" fill="'+skin+'" '+s()+' stroke-linejoin="round"/>';
    if(o.hair)h+='<path d="M20 48Q16 14 50 12Q84 14 80 48Q74 30 50 28Q26 30 20 48Z" fill="'+o.hair+'" '+s(2.6)+' stroke-linejoin="round"/>';
    if(o.helm)h+='<path d="M18 50Q16 12 50 10Q84 12 82 50L74 50Q72 26 50 24Q28 26 26 50Z" fill="'+o.helm+'" '+s(2.6)+' stroke-linejoin="round"/><path d="M50 10V34" stroke="'+O+'" stroke-width="2.4"/>';
    if(o.snout)h+='<ellipse cx="50" cy="68" rx="16" ry="12" fill="'+o.snout+'" '+s(2.4)+'/><ellipse cx="50" cy="62" rx="6" ry="4" fill="'+O+'"/>';
    const ey=o.ey||'#f2c94c';h+='<ellipse cx="38" cy="50" rx="5.5" ry="4.5" fill="'+ey+'" '+s(2)+'/><ellipse cx="62" cy="50" rx="5.5" ry="4.5" fill="'+ey+'" '+s(2)+'/><circle cx="38" cy="50.5" r="2" fill="'+O+'"/><circle cx="62" cy="50.5" r="2" fill="'+O+'"/>';
    if(o.brow)h+='<path d="M29 42L45 46M71 42L55 46" stroke="'+O+'" stroke-width="3.4" stroke-linecap="round"/>';
    if(o.tusk)h+='<path d="M38 78L35 64 44 76ZM62 78L65 64 56 76Z" fill="#f4eed6" '+s(2)+' stroke-linejoin="round"/>';
    if(!o.snout)h+='<path d="M41 70Q50 '+(o.grin?78:73)+' 59 70" stroke="'+O+'" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    if(o.beard)h+='<path d="M30 70Q50 98 70 70Q66 88 50 92Q34 88 30 70Z" fill="'+o.beard+'" '+s(2.2)+'/>';
    if(o.scar)h+='<path d="M60 30L70 46" stroke="#b8372c" stroke-width="3" stroke-linecap="round"/>';
    return h};
  const bird=(bg,body,beak,o)=>{o=o||{};return '<rect width="100" height="100" fill="'+bg+'"/>'+(o.wings?'<path d="M12 70Q4 36 30 30L36 64ZM88 70Q96 36 70 30L64 64Z" fill="'+o.wings+'" '+s(2.6)+' stroke-linejoin="round"/>':'')+
    '<ellipse cx="50" cy="52" rx="28" ry="32" fill="'+body+'" '+s()+'/>'+(o.mask?'<path d="M24 40Q50 26 76 40L72 56Q50 46 28 56Z" fill="'+o.mask+'"/>':'')+
    '<circle cx="38" cy="46" r="7" fill="#f6d55c" '+s(2.2)+'/><circle cx="62" cy="46" r="7" fill="#f6d55c" '+s(2.2)+'/><circle cx="38" cy="46" r="3" fill="'+O+'"/><circle cx="62" cy="46" r="3" fill="'+O+'"/>'+
    '<path d="M42 56L58 56 50 76Z" fill="'+beak+'" '+s(2.4)+' stroke-linejoin="round"/>'+(o.ears?'<path d="M26 26L22 8 38 20ZM74 26L78 8 62 20Z" fill="'+body+'" '+s(2.4)+' stroke-linejoin="round"/>':'')};
  const beast=(bg,fur,o)=>{o=o||{};return '<rect width="100" height="100" fill="'+bg+'"/>'+(o.round?'<circle cx="24" cy="28" r="11" fill="'+fur+'" '+s()+'/><circle cx="76" cy="28" r="11" fill="'+fur+'" '+s()+'/>':'<path d="M22 44L16 10 42 28ZM78 44L84 10 58 28Z" fill="'+fur+'" '+s()+' stroke-linejoin="round"/>')+
    '<ellipse cx="50" cy="54" rx="31" ry="30" fill="'+fur+'" '+s()+'/><ellipse cx="50" cy="70" rx="17" ry="13" fill="'+(o.muzzle||'#c9b08a')+'" '+s(2.6)+'/><ellipse cx="50" cy="63" rx="6.5" ry="4.5" fill="'+O+'"/>'+
    '<ellipse cx="38" cy="48" rx="5" ry="4.2" fill="'+(o.ey||'#f2c94c')+'" '+s(2)+'/><ellipse cx="62" cy="48" rx="5" ry="4.2" fill="'+(o.ey||'#f2c94c')+'" '+s(2)+'/><circle cx="38" cy="48.5" r="1.9" fill="'+O+'"/><circle cx="62" cy="48.5" r="1.9" fill="'+O+'"/>'+
    (o.fangs?'<path d="M42 78L44 86 46 78ZM54 78L56 86 58 78Z" fill="#f4eed6" '+s(1.6)+'/>':'')};
  Object.assign(MON_ART,{
   hobgoblin:()=>face('#3a2622','#c4542e',{ears:[8],helm:'#5d5f6a',brow:true,ey:'#f6e05c'}),
   gnoll:()=>beast('#3a3020','#b49250',{muzzle:'#7a5f36',ey:'#e8573a',fangs:true})+'<path d="M36 26Q50 14 64 26" stroke="#4a3418" stroke-width="5" fill="none"/>',
   thug:()=>face('#2e2a28','#d39b72',{hair:'#2a2420',brow:true,scar:true,ey:'#fff'}),
   lizardfolk:()=>face('#1f3326','#4f9a5a',{snout:'#3c7a46',ey:'#f2d64c'})+'<path d="M30 30L36 20 42 30 48 18 54 30 60 20 66 30" fill="#2f6a38" '+s(2)+'/>',
   worg:()=>beast('#232028','#4c4652',{muzzle:'#3a343e',ey:'#ff6a3d',fangs:true}),
   scout:()=>face('#24312a','#e0b48a',{hair:'#3e6a3a',ey:'#fff'})+'<path d="M20 36L80 36 74 26 26 26Z" fill="#3e6a3a" '+s(2.4)+'/>',
   bugbear:()=>face('#2f241a','#a8703a',{ears:[6],hair:'#6a4422',brow:true,tusk:true,ey:'#f7e46a'}),
   ghoul:()=>face('#232a2a','#9fb0a4',{ey:'#e9f26a',brow:true,grin:true})+'<path d="M40 74L44 80 48 74 52 80 56 74 60 80" stroke="'+O+'" stroke-width="2" fill="none"/>',
   direwolf:()=>beast('#26282e','#6e737c',{muzzle:'#a8adb4',ey:'#9fd2ff',fangs:true}),
   brownbear:()=>beast('#2a2218','#7a5232',{round:true,muzzle:'#c7a074'}),
   giantspider:()=>'<rect width="100" height="100" fill="#221d24"/><path d="M8 30L30 46M6 54L28 54M10 78L30 62M92 30L70 46M94 54L72 54M90 78L70 62" stroke="'+O+'" stroke-width="5" stroke-linecap="round"/><path d="M8 30L30 46M6 54L28 54M10 78L30 62M92 30L70 46M94 54L72 54M90 78L70 62" stroke="#4a3a52" stroke-width="3" stroke-linecap="round"/><ellipse cx="50" cy="56" rx="24" ry="26" fill="#3d3045" '+s()+'/><circle cx="42" cy="46" r="4" fill="#e5412e"/><circle cx="58" cy="46" r="4" fill="#e5412e"/><circle cx="46" cy="38" r="2.6" fill="#e5412e"/><circle cx="54" cy="38" r="2.6" fill="#e5412e"/><path d="M44 66L42 76M56 66L58 76" stroke="'+O+'" stroke-width="3" stroke-linecap="round"/>',
   animatedarmor:()=>'<rect width="100" height="100" fill="#2a2c34"/><path d="M22 54Q20 14 50 12Q80 14 78 54L72 86H28Z" fill="#8e96a6" '+s()+' stroke-linejoin="round"/><path d="M28 44H72V54H28Z" fill="'+O+'"/><path d="M34 47H66" stroke="#7fd8ff" stroke-width="3"/><path d="M50 14V40M36 62H64M40 72H60" stroke="'+O+'" stroke-width="2.4"/>',
   gianteagle:()=>bird('#2a3446','#7a5230','#f2c34c',{wings:'#5a3c22',mask:'#f2ede4'}),
   ogre:()=>face('#2e3022','#b9a86a',{hair:'#3a2e1e',brow:true,tusk:true,ey:'#f0f0f0'})+'<path d="M40 60Q50 66 60 60" stroke="'+O+'" stroke-width="2"/>',
   banditcaptain:()=>face('#3a2224','#dcab7e',{hair:'#2a1e18',beard:'#2a1e18',ey:'#fff'})+'<path d="M14 34Q50 4 86 34L80 38Q50 18 20 38Z" fill="#1d1d24" '+s(2.4)+'/><circle cx="50" cy="24" r="4" fill="#e8c35a"/>',
   berserker:()=>face('#3a1f1c','#d9a07a',{hair:'#c0502c',beard:'#c0502c',brow:true,ey:'#fff'})+'<path d="M30 56L44 54M56 54L70 56" stroke="#2c5aa8" stroke-width="3"/>',
   griffon:()=>bird('#2e3a2c','#d9b45a','#e0a030',{wings:'#8a6a32',ears:true}),
   owlbear:()=>bird('#2a2620','#7a5a3a','#d8c07a',{mask:'#c9a878',ears:true})+'<path d="M24 74Q50 92 76 74" stroke="'+O+'" stroke-width="2.4" fill="none"/>',
   veteran:()=>face('#2a2c30','#d8a882',{helm:'#9aa2b0',beard:'#8a8a8a',scar:true,ey:'#fff'})
  })})();

/* ---------- monster rules: Multiattack, Martial Advantage, Reckless, the ghoul's claws ---------- */
function f15Group(M,name){if(!M.multi)return null;return M.multi.find(g=>g[0]===name)||M.multi.find(g=>g.includes(name))||null}
function f15Elf(c){const r=String(c.character.race||'');return /elf/i.test(r)&&!/half/i.test(r)}
(function(){
  /* one Attack action can be several attacks: they go one after another at the same hero */
  const fa=cbFoeAttack;cbFoeAttack=function(c,f,plan){const M=MON[f.key];
    if(c.combat&&M.multi&&!f._ma){const want=(M.atk.find(a=>a.n.toLowerCase()===String(plan&&plan.attack||'').toLowerCase())||M.atk[0]).n,g=f15Group(M,want);
      if(g){const rest=g.slice();rest.splice(rest.indexOf(want),1);f._ma={left:rest,plan:Object.assign({},plan||{}),n:g.length};cbLog(c,f.name+' uses Multiattack: '+g.join(', ')+'.')}}
    if(f._ma)f._maDid=false;
    return fa.apply(this,arguments)};
  const fr=cbFoeResolve;cbFoeResolve=function(c,f,atk,roll,hit){f._maDid=true;const cb=c.combat,M=MON[f.key];
    if(hit&&cb){
      if(M.ma&&f._maR!==cb.round&&cb.foes.some(o=>o!==f&&cbActive(o)&&!cbHelpless(o)&&(!cb.map||mapD(c,o.id,'pc')<=5))){f._maR=cb.round;F15.extra={d:'2d6',why:'Martial Advantage (an ally is next to you)',crit:roll.crit}}
      if(atk.para)F15.after={f,dc:atk.para.dc,n:atk.n}}
    try{return fr.apply(this,arguments)}finally{F15.extra=null;F15.after=null}};
  const pd=cbPcDamage;cbPcDamage=function(c,n,type,crit){
    const X=F15.extra;if(X){F15.extra=null;const x=cbRoll(X.d,X.crit);n+=x.total;return ' + '+X.why+' '+x.text+' = '+x.total+' ('+n+' in all)'+pd.call(this,c,n,type,crit)+f15After(c)}
    const r=pd.apply(this,arguments);return r+f15After(c)};
  function f15After(c){const A=F15.after;if(!A)return '';F15.after=null;const st=c.state;if(st.hp<=0||st.death.dead)return '';
    const nm=pbCb(c)?pbName(c,c.combat.mount):'you';
    if(f15Elf(c))return ' ('+f15Cap(nm)+' '+(pbCb(c)?'is an elf':'are an elf')+': the ghoul’s paralysis does not work.)';
    const s=cbPcSave(c,'con',A.dc,A.n);if(s.ok)return '. '+s.text+'.';
    if(!st.cond.includes('paralyzed'))st.cond.push('paralyzed');c.combat.fx.gpara15={dc:A.dc,left:10,by:A.f.id};
    return '. '+s.text+': '+(pbCb(c)?nm+' is':'you are')+' PARALYZED (a new Constitution save at the end of each of '+(pbCb(c)?'their':'your')+' turns, up to 1 minute).'}
  /* the end of a hero's turn: a save against the ghoul's paralysis */
  const et=cbEndTurn;cbEndTurn=function(c){const cb=c&&c.combat;if(cb&&cb.fx.gpara15){const P=cb.fx.gpara15,st=c.state;
      if(!st.cond.includes('paralyzed')||st.death.dead)delete cb.fx.gpara15;
      else{P.left--;const s=cbPcSave(c,'con',P.dc,'ghoul paralysis');let t='End of '+(pbCb(c)?pbName(c,cb.mount)+'’s':'your')+' turn, ghoul paralysis: '+s.text;
        if(s.ok||P.left<=0){st.cond=st.cond.filter(x=>x!=='paralyzed');delete cb.fx.gpara15;t+=s.ok?'. The paralysis ends.':'. A minute has passed: the paralysis ends.'}cbLog(c,t+(s.ok||P.left<=0?'':'.'))}}
    return et.apply(this,arguments)};
  /* the rest of a Multiattack: the next attack instead of ending the turn */
  const fe=cbFoeEnd;cbFoeEnd=function(c,f){const A=f._ma,cb=c.combat;
    if(A){const st=c.state;if(A.left.length&&f._maDid&&cbActive(f)&&!cbHelpless(f)&&cb&&st.hp>0&&!st.death.dead){const next=A.left.shift();return cbFoeAttack(c,f,Object.assign({},A.plan,{attack:next,hit:'',miss:''}))}
      if(A.left.length&&cb&&(st.hp<=0||st.death.dead))cbLog(c,f.name+' stops its Multiattack: its target is down.');delete f._ma;delete f._maDid}
    return fe.apply(this,arguments)};
  /* a new turn never continues an old Multiattack */
  const ft=cbFoeTurn;cbFoeTurn=function(c,f){delete f._ma;delete f._maDid;return ft.apply(this,arguments)};
  /* Reckless: advantage on its attacks and on attacks against it */
  const ap=cbMapFoeAtkPick;cbMapFoeAtkPick=function(c,f){const r=ap.apply(this,arguments);if(r&&!r.err&&MON[f.key].reckless&&r.atk&&r.atk.r==='melee')r.adv.push('Reckless');return r};
  const am=cbPcAtkMods;cbPcAtkMods=function(c,f){const m=am.apply(this,arguments);if(f&&MON[f.key]&&MON[f.key].reckless)m.adv.push('it attacks recklessly');return m};
  /* a fight ends: paralysis from a ghoul ends too */
  const fin=cbFinish;cbFinish=function(c){const cb=c.combat;if(cb){(pbCb(c)?pbFighters(c):['_']).forEach(id=>{const fx=f3HFx(c,id);if(fx&&fx.gpara15){const run=()=>{c.state.cond=c.state.cond.filter(x=>x!=='paralyzed')};delete fx.gpara15;if(pbCb(c)&&id!==cb.mount)pbWith(c,id,run);else run()}})}return fin.apply(this,arguments)};
})();
function f15Cap(s){s=String(s);return s.charAt(0).toUpperCase()+s.slice(1)}
EFX.gpara15={n:'Paralyzed (ghoul)',k:'cond',ico:'fx_chain',sum:'The ghoul’s claws locked your muscles.',chg:()=>['Paralyzed: you cannot move or act; attacks from within 5 ft that hit are critical','A Constitution save at the end of each of your turns ends it'],d:{t:'removed'},end:'A successful save, or 1 minute.',rule:'Ghoul claws (SRD 5.1).'};
FX_PC_FX.push('gpara15');

/* ---------- encounter budgets (SRD 5.1 / basic rules XP thresholds per character) ---------- */
const F15_THR={1:[25,50,75,100],2:[50,100,150,200],3:[75,150,225,400],4:[125,250,375,500],5:[250,500,750,1100]};
const F15_DIFF=['easy','medium','hard','deadly'];
const F15_MULT=[0.5,1,1.5,2,2.5,3,4,5];
const F15_THEMES={
 bandits:['bandit','thug','scout','banditcaptain','berserker','veteran'],
 goblins:['goblin','hobgoblin','bugbear','wolf','worg'],
 orcs:['orc','worg','ogre'],
 undead:['skeleton','zombie','ghoul'],
 cult:['cultist','thug','berserker','animatedarmor'],
 beasts:['wolf','direwolf','brownbear','giantwolfspider','giantspider','owlbear','poisonoussnake'],
 vermin:['giantrat','giantbat','stirge','giantwolfspider','giantspider','poisonoussnake'],
 gnolls:['gnoll','wolf','worg'],
 lizardfolk:['lizardfolk','poisonoussnake','stirge'],
 kobolds:['kobold','giantwolfspider','giantrat'],
 guards:['guard','scout','veteran','thug'],
 sky:['giantbat','stirge','gianteagle','griffon'],
 giants:['ogre','orc','gnoll'],
 constructs:['animatedarmor','skeleton','zombie']};
function f15CR(k){const c=String(MON[k].cr);return c.includes('/')?1/+c.split('/')[1]:+c}
function f15Mult(n,heroes){let i=n<=1?1:n===2?2:n<=6?3:n<=10?4:n<=14?5:6;if(heroes<3)i++;else if(heroes>=6)i--;return F15_MULT[Math.max(0,Math.min(F15_MULT.length-1,i))]}
function f15Adj(keys,heroes){const base=keys.reduce((a,k)=>a+MON[k].xp,0);return {base,mult:f15Mult(keys.length,heroes),adj:base*f15Mult(keys.length,heroes)}}
function f15Party(c){if(pbOn(c)){const ids=pbLiving(c);return {n:ids.length,L:lvLevel(c)}}return {n:1,L:c.character.level||1}}
function f15Thr(n,L){const t=F15_THR[Math.max(1,Math.min(5,L))];return t.map(x=>x*n)}
/* the campaign difficulty limits how hard a fight can be */
function f15Max(c){return {easy:'medium',normal:'hard',hard:'deadly'}[c.settings.difficulty]||'hard'}
function f15Default(c){return {easy:'easy',normal:'medium',hard:'hard'}[c.settings.difficulty]||'medium'}
/* pick monsters: random tries (the app's dice), keep one whose adjusted XP falls in the band for the difficulty */
function f15Build(c,spec,P0){
  const P=P0||f15Party(c),thr=f15Thr(P.n,P.L),cap=pbOn(c)?8:6;
  let asked=String(spec&&spec.difficulty||'').toLowerCase().trim();if(asked==='normal')asked='medium';
  let diff=F15_DIFF.includes(asked)?asked:f15Default(c);const mx=f15Max(c),notes=[];if(F15_DIFF.indexOf(diff)>F15_DIFF.indexOf(mx)){notes.push('the campaign difficulty allows at most '+mx+', so '+diff+' became '+mx);diff=mx}
  const di=F15_DIFF.indexOf(diff),lo=thr[di],hi=di<3?thr[di+1]:Math.round(thr[3]*1.5);
  /* the pool: the theme, or the monster types the Dungeon Master named, or every monster */
  let theme=String(spec&&spec.theme||'').toLowerCase().trim().replace(/[^a-z]/g,'');let pool=F15_THEMES[theme]||null;
  const named=(Array.isArray(spec&&spec.enemies)?spec.enemies:[]).map(e=>dmMonKey(e&&(e.type||e.monster||e.key||e.name))).filter(Boolean);
  if(!pool&&named.length){pool=[...new Set(named)];theme='the creatures the Dungeon Master described'}
  if(!pool&&theme){const hit=Object.keys(F15_THEMES).find(t=>theme.includes(t)||t.includes(theme));if(hit){pool=F15_THEMES[hit];theme=hit}}
  if(!pool){pool=Object.keys(MON).filter(k=>F15_ALLOWED(k));if(theme)notes.push('unknown theme "'+theme+'", so any monster could appear');theme='any'}
  pool=pool.filter(k=>MON[k]&&F15_ALLOWED(k));
  const tryPool=pl=>{const ins=[];let best=null;
    for(let t=0;t<260;t++){const L=[];
      for(let g=0;g<cap;g++){const ok=pl.filter(k=>f15Adj(L.concat(k),P.n).adj<=hi&&(F2_SIZE[k]!=='Large'||L.filter(x=>F2_SIZE[x]==='Large').length<f18Cap(c)));if(!ok.length)break;const k=ok[Math.floor(Math.random()*ok.length)];L.push(k);const a=f15Adj(L,P.n).adj;if(a>=lo&&Math.random()<0.45)break}
      if(!L.length)continue;const a=f15Adj(L,P.n).adj;if(a>=lo&&a<=hi)ins.push(L);if(a<=hi&&(!best||a>f15Adj(best,P.n).adj))best=L}
    return ins.length?{L:ins[Math.floor(Math.random()*ins.length)],ok:true}:best?{L:best,ok:false}:null};
  let r=tryPool(pool);
  if(!r||!r.ok){const wide=Object.keys(MON).filter(k=>F15_ALLOWED(k)&&f15CR(k)<=Math.max(...pool.map(f15CR)));const r2=tryPool(wide);
    if(r2&&(r2.ok||!r||f15Adj(r2.L,P.n).adj>f15Adj(r.L,P.n).adj)){if(!r||!r.ok)notes.push('nothing in the theme fitted the budget well, so the app added other monsters');r=r2}}
  if(!r){const k=pool.slice().sort((a,b)=>MON[a].xp-MON[b].xp)[0]||'bandit';r={L:[k],ok:false};notes.push('even the weakest monster is over the budget')}
  const keys=r.L.slice().sort((a,b)=>MON[b].xp-MON[a].xp),A=f15Adj(keys,P.n);
  const got=A.adj>=thr[3]?'deadly':A.adj>=thr[2]?'hard':A.adj>=thr[1]?'medium':A.adj>=thr[0]?'easy':'trivial';
  if(!r.ok&&got!==diff)notes.push('it came out '+got+' instead of '+diff);
  const enc={asked:asked||'(none)',diff,got,theme,n:P.n,L:P.L,thr,lo,hi,keys,base:A.base,mult:A.mult,adj:A.adj,notes};
  return {terrain:spec&&spec.terrain,scene:spec&&spec.scene,surprise:spec&&spec.surprise,enemies:keys.map(k=>({type:k})),app:true,enc};
}
/* every monster can appear, except the beasts that exist only for Wild Shape */
function F15_ALLOWED(k){return !['panther','cat','mastiff','giantbadger','blackbear','ape','warhorse','giantgoat'].includes(k)}
function f15CRText(k){return 'CR '+MON[k].cr}
function f15EncText(e){const cnt={};e.keys.forEach(k=>{cnt[k]=(cnt[k]||0)+1});
  return f15Cap(e.diff)+' fight for '+e.n+' hero'+(e.n>1?'es':'')+' of level '+e.L+' (theme: '+e.theme+'): '+Object.keys(cnt).map(k=>cnt[k]+' × '+MON[k].name+' ('+f15CRText(k)+', '+MON[k].xp+' XP)').join(', ')+
    '. '+e.base+' XP × '+e.mult+' for '+e.keys.length+' enem'+(e.keys.length>1?'ies':'y')+' = '+Math.round(e.adj)+' adjusted XP (this difficulty: '+e.lo+' to '+e.hi+').'+(e.notes.length?' Note: '+e.notes.join('; ')+'.':'')}
function f15EncHTML(e){const cnt={};e.keys.forEach(k=>{cnt[k]=(cnt[k]||0)+1});
  return '<div class="ddtext f15enc"><p><b>'+esc(f15Cap(e.diff))+'</b> fight for '+e.n+' hero'+(e.n>1?'es':'')+' of level '+e.L+'. Theme: '+esc(e.theme)+'. '+helpBtn('f15enc','How the app sizes fights')+'</p>'+
    '<ul class="f15mons">'+Object.keys(cnt).map(k=>'<li><b>'+cnt[k]+' × '+esc(MON[k].name)+'</b> <span class="muted">'+esc(f15CRText(k))+' · '+MON[k].xp+' XP · AC '+MON[k].ac+' · '+MON[k].hp+' HP</span></li>').join('')+'</ul>'+
    '<p class="small">'+e.base+' XP × '+e.mult+' (for '+e.keys.length+' enem'+(e.keys.length>1?'ies':'y')+(e.n<3?' and a small party':'')+') = <b>'+Math.round(e.adj)+'</b> adjusted XP. '+esc(f15Cap(e.diff))+' for this party: '+e.lo+' to '+e.hi+'.</p>'+
    (e.notes.length?'<p class="small warn">'+esc(e.notes.join('; '))+'.</p>':'')+'</div>'}
HELP.f15enc={t:'How the app sizes fights',h:'<p>The Dungeon Master only asks for a <b>difficulty</b> (easy, medium, hard or deadly) and a <b>theme</b> (for example goblins or undead). The app picks the monsters; the Dungeon Master cannot add monsters or change their numbers.</p>'+
 '<p>Each hero adds to the budget by level (XP per hero):</p><table class="f15t"><tr><th>Level</th><th>Easy</th><th>Medium</th><th>Hard</th><th>Deadly</th></tr>'+Object.keys(F15_THR).map(L=>'<tr><td>'+L+'</td>'+F15_THR[L].map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table>'+
 '<p>The monsters’ XP is added up and multiplied for their number: ×1 for one, ×1.5 for two, ×2 for three to six, ×2.5 for seven or more. With fewer than three heroes the next step up is used (one monster counts ×1.5). The app tries random groups from the theme and keeps one whose total lands between the chosen difficulty and the next one (deadly: up to 1.5 times the deadly budget). At most 8 enemies with a party, 6 with one hero.</p>'+
 '<p>The campaign difficulty caps it: Easy campaigns allow up to medium fights, Normal up to hard, Hard up to deadly.</p><p>XP: every enemy that is defeated (or that flees or gives up when you win) gives its XP, shared evenly by the heroes still alive.</p>'};

/* ---------- the Dungeon Master asks; the app chooses ---------- */
(function(){
  /* (automatic tests can keep a fixed enemy list with window.OATH_TEST_FIXED_ENEMIES; the Dungeon Master cannot) */
  const dh=dmHandle;dmHandle=function(c,o,input){
    try{if(o&&o.combat&&typeof o.combat==='object'&&!c.combat&&!c.ended&&!(input&&input.noCombat)&&!(typeof window!=='undefined'&&window.OATH_TEST_FIXED_ENEMIES&&Array.isArray(o.combat.enemies))){o.combat=f15Build(c,o.combat)}}catch(e){console.error(e)}
    return dh.apply(this,arguments)};
  /* the app's own choice is not cut again by the old single-hero budget */
  const cs=dmCombatStart;dmCombatStart=function(c,spec){if(!(spec&&spec.app))return cs.apply(this,arguments);const keep=Object.assign({},DM_BUDGET);Object.keys(DM_BUDGET).forEach(k=>{DM_BUDGET[k]=1e9});try{return cs.apply(this,arguments)}finally{Object.assign(DM_BUDGET,keep)}};
  const beg=cbBegin;cbBegin=function(c,spec){const r=beg.apply(this,arguments);try{if(spec&&spec.enc&&c.combat){c.combat.enc=spec.enc;dmLog('sys','Encounter (chosen by the app): '+f15EncText(spec.enc));
      if(typeof document!=='undefined'&&!DM.noPop)popOpen({title:'Encounter',body:f15EncHTML(spec.enc),foot:'<button type="button" class="btn primary" data-act="popclose">To battle</button>',cls:'pxqpop'})}}catch(e){console.error(e)}return r};
  /* the rules text the Dungeon Master reads */
  const pr=dmPrompt;dmPrompt=function(c,input){let t=pr.apply(this,arguments);try{
    const themes=Object.keys(F15_THEMES).join(', ');
    t=t.replace(/Choose enemies ONLY from this SRD list[^]*?The app removes enemies that would make a fight too deadly\./,'Never choose the enemies yourself: give the fight’s "difficulty" (easy, medium, hard or deadly) and a "theme" from this list: '+themes+'. The app picks the monsters from its SRD list with a budget based on the number of heroes and their level, and tells you what appeared. Then describe exactly those creatures: never add monsters, never change their numbers or stats.');
    t=t.replace(/"combat": null OR \{"terrain":"forest","enemies":\[\{"type":"goblin","name":"Goblin lookout"\}\]\}/,'"combat": null OR {"terrain":"forest","difficulty":"medium","theme":"goblins"}');
    t=t.replace('With a party you may use up to 8 enemies; choose a fair fight for the number of heroes and the difficulty setting.','The app chooses the enemies and sizes every fight for the number of heroes and their level; you only give the difficulty and the theme.');
  }catch(e){console.error(e)}return t};
  const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);const e=c.combat&&c.combat.enc;if(!e)return t;const x='ENCOUNTER (chosen by the app; never add or change enemies): '+f15EncText(e);return t?t+'\n'+x:x};
  /* XP: one line with each enemy's share */
  const fin=cbFinish;cbFinish=function(c,why){const cb=c.combat;const foes=cb?cb.foes.map(f=>({name:f.name,key:f.key,status:f.status})):[];const r=fin.apply(this,arguments);
    try{const pc=c.postCombat;if(pc&&pc.xp>0&&!c.combat&&foes.length){const counts=f=>why==='escaped'||why==='down'?(f.status==='dead'||f.status==='surrendered'):true;
      dmLog('sys','XP by enemy: '+foes.filter(counts).map(f=>f.name+' ('+f15CRText(f.key)+') '+MON[f.key].xp).join(', ')+' = '+pc.xp+' XP'+(pbOn(c)&&pc.share!=null?', '+pc.share+' for each living hero':'')+'.')}}catch(e){console.error(e)}return r};
})();
