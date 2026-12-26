/* ===== LEVELING part 5b: the spellcasting classes' own features at levels 4 and 5 (SRD 5.1) =====
   Font of Inspiration, Destroy Undead, Wild Shape at levels 4-5 (bigger beasts), the third Eldritch Invocation (Thirsting Blade),
   plus the circle spells text for druids. Flexible Casting and Arcane Recovery with 3rd-level slots live in z_f7sw.js and lvRecover. */
const F12_LAND5={arctic:['Sleet Storm','Slow'],coast:['Water Breathing','Water Walk'],desert:['Create Food and Water','Protection from Energy'],forest:['Call Lightning','Plant Growth'],
  grassland:['Daylight','Haste'],mountain:['Lightning Bolt','Meld into Stone'],swamp:['Water Walk','Stinking Cloud'],underdark:['Gaseous Form','Stinking Cloud']};
/* statuses of the level 4-5 features that this round automates */
(function(){
  const set=(cls,L,name,text,status)=>{const f=((LV_FEAT[cls]||{})[L]||[]).find(x=>x[0]===name);if(f){f[1]=text;f[2]=status}if(status==='auto')F2_AUTO[name]=text};
  set('bard',5,'Font of Inspiration','You regain all your Bardic Inspiration uses after a short rest as well as a long rest.','auto');
  set('cleric',5,'Destroy Undead (CR 1/2)','When an undead of challenge 1/2 or lower fails its save against your Turn Undead, it is destroyed at once.','auto');
  set('warlock',5,'Eldritch Invocations (3 known)','You learn a third invocation (chosen on the Level Up screen).','auto');
  set('druid',4,'Wild Shape improvement','You can take the shape of beasts of challenge 1/2 or lower, including ones that swim (not ones that fly). A shape now lasts up to 2 hours.','auto');
  set('druid',5,'Circle Spells (5th level)','Your land adds two 3rd-level spells, always prepared. Not yet: 3rd-level spells come in a later round.','next');
  set('cleric',5,'Life Domain spells (5th level)','Beacon of Hope and Revivify, always prepared. Not yet: 3rd-level spells come in a later round.','next');
})();
/* invocations that open at level 5 */
Object.assign(LV_INV,{
 'Thirsting Blade':['When you take the Attack action with your pact weapon, you attack twice. The app rolls each attack.','auto','5th level, Pact of the Blade',ch=>ch.pact==='blade'&&(ch.level||1)>=4],
 'One with Shadows':['In dim light or darkness you can become invisible until you move or act. Story only: the app does not track light levels in fights.','listed','5th level',ch=>(ch.level||1)>=4],
 'Mire the Mind':['Cast Slow once per long rest. Not yet: Slow is a 3rd-level spell (later round).','next','5th level',()=>false],
 'Sign of Ill Omen':['Cast Bestow Curse once per long rest. Not yet: Bestow Curse is a 3rd-level spell (later round).','next','5th level',()=>false],
 'Book of Ancient Secrets':['Write ritual spells into your Book of Shadows and cast them as rituals. Story only: rituals happen outside fights.','listed','Pact of the Tome',ch=>ch.pact==='tome'],
 'Voice of the Chain Master':['Talk to your familiar telepathically and use its senses. Story only: the familiar has no token in fights.','listed','Pact of the Chain',ch=>ch.pact==='chain']});
const F12_L5INV=['Thirsting Blade','One with Shadows','Mire the Mind','Sign of Ill Omen'];
/* Wild Shape: beasts of challenge 1/2 for levels 4-5 (SRD 5.1; no flying or swimming speed) */
Object.assign(MON,{
 ape:{name:'Ape',cr:'1/2',xp:100,ac:12,hp:19,speed:30,climb:30,type:'beast',ab:{str:3,dex:2,con:2,int:-2,wis:1,cha:-2},
  atk:[{n:'Fist',b:5,d:'1d6+3',t:'bludgeoning',r:'melee'}],traits:'Multiattack (two fists); its thrown rock is not used by this app'},
 warhorse:{name:'Warhorse',cr:'1/2',xp:100,ac:11,hp:19,speed:60,type:'beast',ab:{str:4,dex:1,con:1,int:-4,wis:1,cha:-2},
  atk:[{n:'Hooves',b:6,d:'2d6+4',t:'bludgeoning',r:'melee'}],traits:'Trampling Charge (not tracked by this app)'},
 giantgoat:{name:'Giant goat',cr:'1/2',xp:100,ac:11,hp:19,speed:40,type:'beast',ab:{str:3,dex:0,con:1,int:-4,wis:1,cha:-2},
  atk:[{n:'Ram',b:5,d:'2d4+3',t:'bludgeoning',r:'melee'}],traits:'Charge and Sure-Footed (not tracked by this app)'}
});
Object.assign(F2_PP,{ape:13,warhorse:11,giantgoat:11});Object.assign(F2_SIZE,{warhorse:'Large',giantgoat:'Large'});
Object.assign(F9_X,{
 ape:{sc:{str:16,dex:14,con:14},sk:['Athletics','Perception'],multi:['Fist','Fist'],mname:'Two fists',note:'Multiattack: two fist attacks with one Attack action. Climb 30 ft is story only; the thrown rock is not offered.'},
 warhorse:{sc:{str:18,dex:12,con:13},sk:[],note:'Speed 60 ft. Trampling Charge is story only.'},
 giantgoat:{sc:{str:17,dex:11,con:12},sk:[],note:'Charge and Sure-Footed are story only.'}});
F9_ORDER.splice(F9_ORDER.indexOf('blackbear')+1,0,'ape','warhorse','giantgoat');
Object.assign(MON_ART,{
 ape:()=>'<rect width="100" height="100" fill="#2c2a24"/><circle cx="20" cy="50" r="10" fill="#4a3b30" stroke="'+MON_OUT+'" stroke-width="3"/><circle cx="80" cy="50" r="10" fill="#4a3b30" stroke="'+MON_OUT+'" stroke-width="3"/><ellipse cx="50" cy="50" rx="30" ry="34" fill="#4a3b30" stroke="'+MON_OUT+'" stroke-width="3"/><ellipse cx="50" cy="58" rx="20" ry="20" fill="#b8916a" stroke="'+MON_OUT+'" stroke-width="2.6"/><path d="M30 40Q50 32 70 40" stroke="'+MON_OUT+'" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="41" cy="48" r="3.5" fill="'+MON_OUT+'"/><circle cx="59" cy="48" r="3.5" fill="'+MON_OUT+'"/><path d="M44 62h12M42 70Q50 75 58 70" stroke="'+MON_OUT+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
 warhorse:()=>'<rect width="100" height="100" fill="#2a2e36"/><path d="M34 24L30 8 44 20ZM60 22L68 8 70 26Z" fill="#6e4b2e" stroke="'+MON_OUT+'" stroke-width="3" stroke-linejoin="round"/><path d="M34 20Q60 14 68 30L74 76Q66 92 50 92Q36 92 34 78L28 40Q28 26 34 20Z" fill="#7a5434" stroke="'+MON_OUT+'" stroke-width="3" stroke-linejoin="round"/><path d="M36 22Q22 40 26 70" stroke="#2b1d12" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="58" cy="42" r="3.5" fill="'+MON_OUT+'"/><ellipse cx="58" cy="82" rx="10" ry="7" fill="#c9a27c" stroke="'+MON_OUT+'" stroke-width="2.4"/><circle cx="54" cy="82" r="1.8" fill="'+MON_OUT+'"/><circle cx="62" cy="82" r="1.8" fill="'+MON_OUT+'"/>',
 giantgoat:()=>'<rect width="100" height="100" fill="#2e3326"/><path d="M38 28Q20 8 10 30Q16 22 28 34ZM62 28Q80 8 90 30Q84 22 72 34Z" fill="#cfc4a8" stroke="'+MON_OUT+'" stroke-width="3" stroke-linejoin="round"/><path d="M32 32Q50 22 68 32L64 74Q58 88 50 88Q42 88 36 74Z" fill="#e8e1cf" stroke="'+MON_OUT+'" stroke-width="3" stroke-linejoin="round"/><path d="M24 44L34 48M76 44L66 48" stroke="'+MON_OUT+'" stroke-width="3" stroke-linecap="round"/><rect x="38" y="46" width="8" height="5" rx="2" fill="#c8a032" stroke="'+MON_OUT+'" stroke-width="1.8"/><rect x="54" y="46" width="8" height="5" rx="2" fill="#c8a032" stroke="'+MON_OUT+'" stroke-width="1.8"/><path d="M46 88L50 98 54 88" fill="#b8ae95" stroke="'+MON_OUT+'" stroke-width="2"/>'
});
function f12L(c){return (c&&c.character&&c.character.level)||1}

/* ---------- Bard: Font of Inspiration ---------- */
(function(){
  const rf=cbRestFeat;cbRestFeat=function(c,kind){const out=rf.apply(this,arguments);try{const ch=c.character;
    if(kind==='short'&&lvCls(ch)==='bard'&&f12L(c)>=5){const F=dmFeat(c),R=lvRes(ch,f12L(c));if(R.bi!=null&&(F.bi==null||F.bi<R.bi)){F.bi=R.bi;out.push('Bardic Inspiration restored (Font of Inspiration: '+R.bi+' uses)')}}}catch(e){}return out};
})();

/* ---------- Cleric: Destroy Undead ---------- */
(function(){
  const tu=f2Turn;f2Turn=function(c,kind){const cb=c.combat,before=cb?cb.foes.filter(f=>f.fx.turned).map(f=>f.id):[];const r=tu.apply(this,arguments);
    if(r||!c.combat||kind!=='turn'||lvCls(c.character)!=='cleric'||f12L(c)<5)return r;
    const lim=f12L(c)>=8?1:0.5,L=[];
    c.combat.foes.forEach(f=>{if(!f.fx.turned||before.includes(f.id)||!cbActive(f)||MON[f.key].type!=='undead')return;if(f9CR(MON[f.key].cr)>lim)return;
      delete f.fx.turned;f.hp=0;f.status='dead';L.push(f.name+' (challenge '+MON[f.key].cr+')')});
    if(L.length){cbLog(c,'Destroy Undead: '+L.join(', ')+(L.length>1?' are':' is')+' destroyed at once (challenge 1/2 or lower).');f2Ev(c,'Destroy Undead: '+L.join(', '))}
    return r};
})();

/* ---------- Warlock: the third invocation at level 5; Thirsting Blade ---------- */
(function(){
  const lc=lvChoices;lvChoices=function(c,id,L,picks){const out=lc.apply(this,arguments);try{const ch=pbCS(c,id).character;
    if(lvCls(ch)==='warlock'&&L===5){const known=(ch.features||[]).filter(f=>/^Eldritch Invocation: /.test(f.name)).map(f=>f.name.slice(21));
      const opts=Object.keys(LV_INV).filter(k=>!['Agonizing Blast','Eldritch Spear','Repelling Blast'].includes(k)||lvKnowsCantrip(ch,'Eldritch Blast')).map(k=>{const x=LV_INV[k];let dis='';
        if(known.includes(k))dis='Already known';else if(x[1]==='next')dis=/3rd-level/.test(x[0])?'Not yet: needs 3rd-level spells':'Not available yet';else if(x[3]&&!x[3](ch))dis='Needs '+x[2];
        return {v:k,label:k,sub:x[0],dis}}).filter(o=>!/7th level|9th level|12th level|15th level/.test((LV_INV[o.v]||[])[2]||''));
      const ok=opts.filter(o=>!o.dis);if(ok.length)out.push({key:'inv5',title:'Eldritch Invocation (your third)',help:'One more invocation. Some open at level 5.',n:1,opts})}
  }catch(e){console.error(e)}return out};
  const la=lvAuto;lvAuto=function(c,id,L){const p=la.apply(this,arguments);try{const x=lvChoices(c,id,L,p).find(q=>q.key==='inv5');if(x){const ok=x.opts.filter(o=>!o.dis).map(o=>o.v);
    p.inv5=[['Thirsting Blade','Agonizing Blast','Repelling Blast','Eldritch Spear','Armor of Shadows','Fiendish Vigor','Devil\'s Sight'].find(n=>ok.includes(n))||ok[0]]}}catch(e){}return p};
  const ap=lvApply;lvApply=function(c,id,L,plan){const sum=ap.apply(this,arguments);try{const P=(plan&&plan.picks)||{};pbWith(c,id,()=>{const ch=c.character;
    if(P.inv5&&P.inv5[0]&&LV_INV[P.inv5[0]]){const k=P.inv5[0];lvPushFeat(ch,'Class','Eldritch Invocation: '+k,LV_INV[k][0],LV_INV[k][1],L);if(k==='Beguiling Influence'){lvSkillSet(ch,'Deception',true,false);lvSkillSet(ch,'Persuasion',true,false)}
      delete ch.f8v;if(typeof f8FixSheet==='function')f8FixSheet(c);sum.push('Invocation: '+k)}
    if(lvCls(ch)==='druid'&&L===5&&ch.landType&&F12_LAND5[ch.landType]){const f=(ch.features||[]).find(x=>x.name==='Circle Spells (5th level)');if(f)f.text='Your land adds '+F12_LAND5[ch.landType].join(' and ')+' (3rd level), always prepared. Not yet: 3rd-level spells come in a later round.'}
  })}catch(e){console.error(e)}return sum};
  /* Thirsting Blade: Extra Attack with the pact weapon */
  const xa=f11XA;f11XA=function(c){const n=xa.apply(this,arguments);if(n)return n;const cb=c.combat;
    if(lvCls(c.character)==='warlock'&&f12L(c)>=5&&f2Has(c,'Eldritch Invocation: Thirsting Blade')&&cb&&cb.pc.attackWith){const a=(c.character.attacks||[]).find(x=>x.name===cb.pc.attackWith);if(a&&a.pact)return 1}return 0};
})();

HELP.pbauto.h+='<p><b>Casters at levels 4 and 5 (Auto with rules and Auto with AI)</b>: Flexible Casting can now make a 3rd-level slot from 5 sorcery points (an Auto sorcerer with no slots left makes the highest slot it can). Arcane Recovery and Natural Recovery after a short rest take the highest spent slots first, 3rd-level ones included. Font of Inspiration and Destroy Undead work by themselves (Turn Undead is used with the same rule as before). A warlock with Thirsting Blade attacks twice with its pact weapon, like Extra Attack. Wild Shape at levels 4-5 picks among the bigger beasts with the same scoring.</p>';
