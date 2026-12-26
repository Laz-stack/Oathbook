/* ===== LEVELING part 4: Druid Wild Shape (SRD 5.1, levels 2 and 3) =====
   Two uses per short or long rest (already counted in st.feat.ws). Becoming a beast is an action, leaving early a bonus action.
   The beast's HP, AC, speed, attacks and Strength / Dexterity / Constitution replace the hero's; the hero keeps the rest.
   The normal form is kept in state.ws.n (and the normal HP in state.ws.hp0 / max0) and comes back when the form ends.
   At 0 HP the beast form ends and the extra damage carries over. The app rolls every die. */

/* ---------- beasts: SRD 5.1 stat blocks the app did not have yet (they can also appear as enemies) ---------- */
Object.assign(MON,{
 panther:{name:'Panther',cr:'1/4',xp:50,ac:12,hp:13,speed:50,climb:40,type:'beast',ab:{str:2,dex:2,con:0,int:-4,wis:2,cha:-2},
  atk:[{n:'Bite',b:4,d:'1d6+2',t:'piercing',r:'melee'},{n:'Claw',b:4,d:'1d4+2',t:'slashing',r:'melee'}],traits:'Keen Smell; Pounce (not tracked by this app)'},
 cat:{name:'Cat',cr:'0',xp:10,ac:12,hp:2,speed:40,climb:30,type:'beast',ab:{str:-4,dex:2,con:0,int:-4,wis:1,cha:-2},
  atk:[{n:'Claws',b:0,d:'1',t:'slashing',r:'melee'}],traits:'Keen Smell'},
 mastiff:{name:'Mastiff',cr:'1/8',xp:25,ac:12,hp:5,speed:40,type:'beast',ab:{str:1,dex:2,con:1,int:-4,wis:1,cha:-2},
  atk:[{n:'Bite',b:3,d:'1d6+1',t:'piercing',r:'melee',rider:{save:'str',dc:11,cond:'prone'}}],traits:'Keen Hearing and Smell; bite can knock prone (DC 11 Strength save)'},
 giantbadger:{name:'Giant badger',cr:'1/4',xp:50,ac:10,hp:13,speed:30,burrow:10,type:'beast',ab:{str:1,dex:0,con:2,int:-4,wis:1,cha:-3},
  atk:[{n:'Bite',b:3,d:'1d6+1',t:'piercing',r:'melee'},{n:'Claws',b:3,d:'2d4+1',t:'slashing',r:'melee'}],traits:'Keen Smell; Multiattack (bite and claws)'},
 blackbear:{name:'Black bear',cr:'1/2',xp:100,ac:11,hp:19,speed:40,climb:30,type:'beast',ab:{str:2,dex:0,con:2,int:-4,wis:1,cha:-2},
  atk:[{n:'Bite',b:3,d:'1d6+2',t:'piercing',r:'melee'},{n:'Claws',b:3,d:'2d4+2',t:'slashing',r:'melee'}],traits:'Keen Smell; Multiattack (bite and claws)'}
});
MON.poisonoussnake.swim=30;
Object.assign(F2_PP,{panther:14,cat:13,mastiff:13,giantbadger:11,blackbear:13});
Object.assign(F2_SIZE,{cat:'Tiny',blackbear:'Medium'});
/* what the stat blocks add for a druid in that shape: scores, skill proficiencies, Multiattack, senses (story only) */
const F9_X={
 wolf:{sc:{str:12,dex:15,con:12},sk:['Perception','Stealth'],pack:true,note:'Pack Tactics: advantage when an ally is next to the target. Bite: Strength save DC 11 or prone. Keen Hearing and Smell (story only).'},
 panther:{sc:{str:14,dex:15,con:10},sk:['Perception','Stealth'],note:'Climb 40 ft and Pounce are not tracked in fights (story only). Keen Smell (story only).'},
 giantbadger:{sc:{str:13,dex:10,con:15},sk:[],multi:['Bite','Claws'],note:'Multiattack: bite and claws with one Attack action. Burrow 10 ft and darkvision are story only.'},
 mastiff:{sc:{str:13,dex:14,con:12},sk:['Perception'],note:'Bite: Strength save DC 11 or prone. Keen Hearing and Smell (story only).'},
 giantwolfspider:{sc:{str:12,dex:16,con:13},sk:['Perception','Stealth'],note:'Bite: Constitution save DC 11, 2d6 poison (half on a success). Spider Climb and web senses are story only.'},
 giantrat:{sc:{str:7,dex:15,con:11},sk:[],pack:true,note:'Pack Tactics: advantage when an ally is next to the target. Darkvision and Keen Smell (story only).'},
 cat:{sc:{str:3,dex:15,con:10},sk:['Perception','Stealth'],note:'Climb 30 ft is not tracked in fights. Keen Smell (story only).'},
 blackbear:{sc:{str:15,dex:10,con:14},sk:['Perception'],multi:['Bite','Claws']},
 giantbat:{},stirge:{},poisonoussnake:{}
};
const F9_ORDER=['wolf','panther','giantbadger','mastiff','giantwolfspider','giantrat','cat','blackbear','giantbat','stirge','poisonoussnake'];
const F9={pickId:''};
/* map pictures for the new beasts (same flat style as the other monsters) */
Object.assign(MON_ART,{
 panther:()=>'<rect width="100" height="100" fill="#2a2433"/><path d="M22 44L16 12 42 30ZM78 44L84 12 58 30Z" fill="#26222c" stroke="'+MON_OUT+'" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="56" rx="31" ry="29" fill="#2f2a36" stroke="'+MON_OUT+'" stroke-width="3"/><ellipse cx="38" cy="50" rx="6" ry="4.5" fill="#f2c94c"/><ellipse cx="62" cy="50" rx="6" ry="4.5" fill="#f2c94c"/><path d="M37 50h2M61 50h2" stroke="'+MON_OUT+'" stroke-width="3"/><path d="M44 66L50 71 56 66Z" fill="#8a6f8a" stroke="'+MON_OUT+'" stroke-width="2"/><path d="M50 71V76M40 78Q50 84 60 78" stroke="'+MON_OUT+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
 cat:()=>'<rect width="100" height="100" fill="#3a2e22"/><path d="M24 46L20 14 44 32ZM76 46L80 14 56 32Z" fill="#e0913a" stroke="'+MON_OUT+'" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="58" rx="29" ry="26" fill="#e9a04a" stroke="'+MON_OUT+'" stroke-width="3"/><path d="M40 36L44 46M50 34V44M60 36L56 46" stroke="#b86a22" stroke-width="3" stroke-linecap="round"/><ellipse cx="39" cy="55" rx="5" ry="6" fill="#7fc35a" stroke="'+MON_OUT+'" stroke-width="2"/><ellipse cx="61" cy="55" rx="5" ry="6" fill="#7fc35a" stroke="'+MON_OUT+'" stroke-width="2"/><path d="M46 66L50 70 54 66Z" fill="#e7849a" stroke="'+MON_OUT+'" stroke-width="2"/><path d="M14 66H34M14 72H34M66 66H86M66 72H86" stroke="#fff3df" stroke-width="2" stroke-linecap="round"/>',
 mastiff:()=>'<rect width="100" height="100" fill="#2e2a22"/><path d="M20 30Q10 40 16 66L30 60 28 34Z" fill="#6b4a2c" stroke="'+MON_OUT+'" stroke-width="3" stroke-linejoin="round"/><path d="M80 30Q90 40 84 66L70 60 72 34Z" fill="#6b4a2c" stroke="'+MON_OUT+'" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="50" rx="25" ry="28" fill="#a8763f" stroke="'+MON_OUT+'" stroke-width="3"/><ellipse cx="50" cy="68" rx="16" ry="12" fill="#5a3e26" stroke="'+MON_OUT+'" stroke-width="3"/><circle cx="40" cy="44" r="4" fill="'+MON_OUT+'"/><circle cx="60" cy="44" r="4" fill="'+MON_OUT+'"/><ellipse cx="50" cy="62" rx="6" ry="4" fill="'+MON_OUT+'"/>',
 giantbadger:()=>'<rect width="100" height="100" fill="#26302a"/><circle cx="24" cy="30" r="9" fill="#55585c" stroke="'+MON_OUT+'" stroke-width="3"/><circle cx="76" cy="30" r="9" fill="#55585c" stroke="'+MON_OUT+'" stroke-width="3"/><path d="M50 90Q16 84 18 48Q22 20 50 18Q78 20 82 48Q84 84 50 90Z" fill="#eceae4" stroke="'+MON_OUT+'" stroke-width="3"/><path d="M30 34Q34 60 44 84L36 84Q22 64 22 44ZM70 34Q66 60 56 84L64 84Q78 64 78 44Z" fill="#2f3136"/><circle cx="38" cy="52" r="4" fill="'+MON_OUT+'"/><circle cx="62" cy="52" r="4" fill="'+MON_OUT+'"/><ellipse cx="50" cy="76" rx="7" ry="5" fill="'+MON_OUT+'"/>',
 blackbear:()=>'<rect width="100" height="100" fill="#2b2620"/><circle cx="24" cy="28" r="12" fill="#3b2c22" stroke="'+MON_OUT+'" stroke-width="3"/><circle cx="76" cy="28" r="12" fill="#3b2c22" stroke="'+MON_OUT+'" stroke-width="3"/><ellipse cx="50" cy="54" rx="32" ry="30" fill="#45342a" stroke="'+MON_OUT+'" stroke-width="3"/><ellipse cx="50" cy="68" rx="15" ry="12" fill="#b48a5c" stroke="'+MON_OUT+'" stroke-width="3"/><circle cx="38" cy="48" r="4" fill="#f0e6d0"/><circle cx="62" cy="48" r="4" fill="#f0e6d0"/><ellipse cx="50" cy="62" rx="6" ry="4" fill="'+MON_OUT+'"/>'
});
PX_ICO.fx_paw=['.##...##.','.##...##.','.........','##.....##','##.###.##','..#####..','.#######.','.#######.','..#####..'];

/* ---------- feature text (our own words) ---------- */
(function(){const t='Action: turn into a beast (challenge 1/4 or lower, no flying or swimming speed) for up to 1 hour. You use its HP, AC, speed, attacks and physical scores; you cannot cast spells. Leave early as a bonus action. At 0 HP you change back and the extra damage carries over. Twice per short or long rest. In fights: Features → Wild Shape.';
  F2_AUTO['Wild Shape (2 per rest)']=t;const f=((LV_FEAT.druid||{})[2]||[]).find(x=>/^Wild Shape/.test(x[0]));if(f){f[1]=t;f[2]='auto'}})();

/* ---------- rules helpers ---------- */
function f9Lv(c){return (c.character&&c.character.level)||1}
function f9Druid(c){return cbCls(c)==='Druid'&&f9Lv(c)>=2}
function f9CR(s){s=String(s);if(s.indexOf('/')>0){const p=s.split('/');return +p[0]/+p[1]}return +s||0}
function f9Lim(L){return L>=8?{cr:1,fly:true,swim:true}:L>=4?{cr:0.5,fly:false,swim:true}:{cr:0.25,fly:false,swim:false}}
function f9Hours(c){return Math.max(1,Math.floor(f9Lv(c)/2))}
function f9Why(c,k){const M=MON[k];if(!M)return 'Unknown creature.';if(M.type!=='beast')return 'Not a beast.';const L=f9Lim(f9Lv(c));
  if(f9CR(M.cr)>L.cr)return 'Challenge '+M.cr+': needs druid level '+(f9CR(M.cr)<=0.5?4:8)+'.';
  if(M.fly&&!L.fly)return 'It can fly: needs druid level 8.';if(M.swim&&!L.swim)return 'It can swim: needs druid level 4.';return ''}
function f9Me(c){return pbOn(c)?pbCurMount(c):'_'}
function f9On(c,id,fn){return id==='_'||!pbOn(c)?fn():pbWith(c,id,fn)}
function f9Name(c,id){return id==='_'||!pbOn(c)?(c.character.name||'You'):pbName(c,id)}
function f9Ids(c){return pbOn(c)?pbIds(c):['_']}
function f9Beast(st){return st&&st.ws?MON[st.ws.k]:null}
function f9AtkList(k){const M=MON[k],X=F9_X[k]||{},L=M.atk.map(a=>({name:a.n,attackBonus:a.b,damage:a.d+' '+a.t,beast:k,rider:a.rider||null}));
  if(X.multi)L.unshift({name:(X.mname||X.multi.join(' and '))+' (Multiattack)',attackBonus:M.atk[0].b,damage:M.atk[0].d+' '+M.atk[0].t,beast:k,multi:X.multi.slice()});return L}
function f9AtkText(k){return f9AtkList(k).filter(a=>!a.multi).map(a=>a.name+' '+sg(a.attackBonus)+' ('+a.damage+')').join(', ')+((F9_X[k]||{}).multi?'; Multiattack: both':'')}
/* the normal form's sheet numbers that the beast replaces */
function f9Snap(c){const ch=c.character,J=o=>o==null?o:JSON.parse(JSON.stringify(o));
  return {ab:J({str:ch.abilityScores.str,dex:ch.abilityScores.dex,con:ch.abilityScores.con}),sv:J({str:ch.savingThrows.str,dex:ch.savingThrows.dex,con:ch.savingThrows.con}),skills:J(ch.skills),atk:J(ch.attacks||[]),sp:ch.speed,slow:!!ch.armorSlow,pp:ch.passivePerception,ini:ch.initiative,ac:c.state.ac}}
function f9Apply(c){const st=c.state,W=st.ws,ch=c.character,M=MON[W.k],X=F9_X[W.k]||{},PB=ch.proficiencyBonus||2,n=W.n;
  ['str','dex','con'].forEach(a=>{const sc=(X.sc||{})[a]!=null?X.sc[a]:10+2*M.ab[a];ch.abilityScores[a]={score:sc,modifier:Math.floor((sc-10)/2)};
    const s=ch.savingThrows[a];if(s)ch.savingThrows[a]=Object.assign({},s,{bonus:ch.abilityScores[a].modifier+(s.proficient?PB:0)})});
  Object.keys(ch.skills||{}).forEach(k=>{const s=ch.skills[k];const prof=s.proficient||(X.sk||[]).includes(k);const ab=s.ability||((SKILLS.find(x=>x[0]===k)||[])[1]);
    ch.skills[k]=Object.assign({},s,{proficient:prof,bonus:ch.abilityScores[ab].modifier+(s.expertise?2*PB:prof?PB:0)})});
  if(ch.skills&&ch.skills.Perception)ch.passivePerception=10+ch.skills.Perception.bonus;
  ch.initiative=(n.ini||0)-n.ab.dex.modifier+ch.abilityScores.dex.modifier;
  ch.attacks=f9AtkList(W.k);ch.speed=M.speed;ch.armorSlow=false;st.ac=M.ac}
function f9Unapply(c){const st=c.state,W=st.ws,ch=c.character,n=W.n;
  Object.assign(ch.abilityScores,n.ab);Object.assign(ch.savingThrows,n.sv);ch.skills=n.skills;ch.attacks=n.atk;ch.speed=n.sp;ch.armorSlow=n.slow;ch.passivePerception=n.pp;ch.initiative=n.ini;st.ac=n.ac}
/* run code on the normal form's sheet (gear changes, saving to the library), then take the beast shape again */
function f9Normal(c,fn){const st=c.state;if(!st||!st.ws)return fn();f9Unapply(c);let r;try{r=fn()}finally{st.ws.n=f9Snap(c);f9Apply(c)}return r}
function f9StartWhy(c,k){const st=c.state;if(!f9Druid(c))return 'Only druids of level 2 or higher.';if(st.ws)return 'Already in Wild Shape.';if(st.hp<=0)return 'You are down.';
  if(f2Res(c,'ws')<1)return 'No Wild Shape uses left (they come back on a short or long rest).';
  if(c.combat){if(!cbCanAct(c))return 'You cannot act right now.';if(c.combat.pc.act)return 'Action already used.'}
  return k?f9Why(c,k):''}
function f9Start(c,k){
  const e=f9StartWhy(c,k);if(e)return e;const st=c.state,M=MON[k],F=dmFeat(c),cb=c.combat,H=f9Hours(c);
  F.ws=f2Res(c,'ws')-1;st.ws={k,name:M.name,hp0:st.hp,max0:st.hpMax,rd:H*600,max:H*600,n:f9Snap(c)};st.hp=M.hp;st.hpMax=M.hp;f9Apply(c);
  const ch=c.character,A=ch.abilityScores;
  const t='Wild Shape'+(cb?' (action)':'')+': you turn into a '+M.name.toLowerCase()+' for up to '+H+' hour'+(H>1?'s':'')+'. Beast form: HP '+M.hp+', AC '+M.ac+', speed '+M.speed+' ft; '+f9AtkText(k)+'. Strength '+A.str.score+', Dexterity '+A.dex.score+', Constitution '+A.con.score+'; you keep your mind, proficiencies and class features. You cannot cast spells'+(cb&&cb.conc?' (your concentration on '+cb.conc.spell+' continues)':'')+'. Wild Shape uses left: '+F.ws+'.';
  if(cb){cb.pc.act=true;cbLog(c,t);cbEv(c,'Wild Shape: '+M.name)}else dmLog('sys',t);fxSync(c);return ''}
/* the form ends: give back the normal form; extra damage (over) carries over */
function f9End(c,why,over){
  const st=c.state,W=st.ws;if(!W)return '';const nm=W.name;f9Unapply(c);st.hp=W.hp0;st.hpMax=W.max0;delete st.ws;
  const R=fxRecs(st);if(R.wildShape)R.wildShape.why=why;let t=' You return to your normal form ('+nm.toLowerCase()+' form ends: '+why+').';
  if(over>0){const left=st.hp-over;t+=' The extra '+over+' damage carries over';
    if(left<=0){const o2=-left;dmDrop(st);if(!st.cond.includes('prone'))st.cond.push('prone');const cb=c.combat;if(cb){cb.fx.rage=0;if(cb.conc)t+=cbEndConc(c,'you fell unconscious')}
      if(o2>=st.hpMax){st.death.dead=true;t+=': the damage beyond 0 HP equals your maximum: instant death.'}else t+=': you drop to 0 HP and fall unconscious!'}
    else{st.hp=left;t+=' (you: '+st.hp+'/'+st.hpMax+' HP).'}}
  else t+=' HP '+st.hp+'/'+st.hpMax+'.';
  fxSync(c);return t}
function f9EndWhy(c){if(!c.state.ws)return 'Not in Wild Shape.';if(c.combat){if(!cbCanAct(c))return 'You cannot act right now.';if(c.combat.pc.bonus)return 'Bonus action already used.'}return ''}
function f9Leave(c){const e=f9EndWhy(c);if(e)return e;const cb=c.combat;if(cb)cb.pc.bonus=true;const t='Wild Shape'+(cb?' (bonus action)':'')+':'+f9End(c,'you ended it',0);if(cb){cbLog(c,t);cbEv(c,'Left Wild Shape')}else dmLog('sys',t);return ''}
function f9EndAll(c,why){const out=[];f9Ids(c).forEach(id=>f9On(c,id,()=>{if(c.state.ws)out.push(f9Name(c,id)+':'+f9End(c,why,0))}));return out}

/* ---------- the effect record (status strip, popups, battle log "begins / ends" lines) ---------- */
EFX.wildShape={n:'Wild Shape',k:'help',ico:'fx_paw',sum:'You have taken the shape of a beast.',
  chg:c=>{const W=c.state.ws;if(!W)return [];const M=MON[W.k];return ['You are a '+M.name.toLowerCase()+': HP '+c.state.hp+'/'+c.state.hpMax+', AC '+M.ac+', speed '+M.speed+' ft','Attacks: '+f9AtkText(W.k),'Your normal form waits with '+W.hp0+'/'+W.max0+' HP','You cannot cast spells; concentration you already have continues','At 0 HP you change back and the extra damage carries over']},
  d:{t:'ws'},end:'You end it (bonus action), the form drops to 0 HP, the time runs out, or you rest.',
  rule:'Wild Shape, druid level 2 (SRD 5.1): twice per short or long rest, as an action, you take the shape of a beast you have seen (at levels 2 and 3: challenge 1/4 or lower, no flying or swimming speed) for up to half your druid level in hours. The beast\'s hit points, AC, speeds, attacks and physical ability scores replace yours; you keep your mental scores, proficiencies and features. You cannot cast spells. At 0 HP you revert and any extra damage carries over.'};
(function(){
  const pk=fxPcKeys;fxPcKeys=function(c){const o=pk.apply(this,arguments);if(c.state.ws)o.push('wildShape');return o};
  const nr=fxNewRec;fxNewRec=function(c,who,k){const r=nr.apply(this,arguments);if(k==='wildShape'){r.src='You';r.t='ws'}return r};
  const dt=fxDurText;fxDurText=function(c,who,k,rec,short){if(k==='wildShape'&&c.state.ws){const rd=c.state.ws.rd,m=Math.ceil(rd/10);return short?(m>=60?Math.round(m/60)+' h':m+' min'):m+' minute'+(m===1?'':'s')+' left'+(c.combat?' ('+rd+' rounds)':'')}return dt.apply(this,arguments)};
  const fn=fxName;fxName=function(k,c){if(k==='wildShape'&&c&&c.state&&c.state.ws)return 'Wild Shape: '+c.state.ws.name;return fn.apply(this,arguments)};
  const ep=fxEndPc;fxEndPc=function(c,k,why){if(k==='wildShape'){if(c.state.ws){const t='Wild Shape:'+f9End(c,why||'it ended',0);if(c.combat)cbLog(c,t);else dmLog('sys',t)}return}return ep.apply(this,arguments)};
  /* time: one round on each of your turns in a fight */
  const ts=fxPcTurnStart;fxPcTurnStart=function(c){const st=c.state;if(c.combat&&st.ws){st.ws.rd--;if(st.ws.rd<=0)cbLog(c,'Wild Shape:'+f9End(c,'its time ran out',0))}return ts.apply(this,arguments)};
})();

/* ---------- damage in beast form: the beast's HP take it; at 0 the form ends and the rest carries over ---------- */
(function(){
  const P=1000000;
  const pd=cbPcDamage;cbPcDamage=function(c,n,type,crit){const st=c.state;if(!st||!st.ws||st.death.dead||!(n>0))return pd.apply(this,arguments);
    const hp=st.hp,mx=st.hpMax;st.hp+=P;st.hpMax+=P;let t;
    try{t=pd.apply(this,arguments)}finally{st.hpMax=mx;st.hp-=P}
    t=String(t||'');if(st.hp>0){t=t.replace(/\d{6,}/g,x=>String(+x-P));return t}
    const over=-st.hp;st.hp=0;t=t.replace(/ \(you: -?\d+\/\d+ HP\)/,'');
    return t+'. The '+st.ws.name.toLowerCase()+' form drops to 0 HP ('+hp+' HP left in it).'+f9End(c,'the beast form dropped to 0 HP',over)};
  /* AC: the beast's (Mage Armor does not apply to it) */
  const ac=cbAC;cbAC=function(c){const st=c.state;if(!st.ws||!st.mageArmor)return ac.apply(this,arguments);st.mageArmor=false;try{return ac.apply(this,arguments)}finally{st.mageArmor=true}};
})();

/* ---------- no spells in beast form; concentration goes on ---------- */
const F9_NOSP='You cannot cast spells in Wild Shape (your concentration on a spell continues).';
(function(){
  const ck=cbCastCheck;cbCastCheck=function(c){if(c&&c.state&&c.state.ws)return {err:F9_NOSP};return ck.apply(this,arguments)};
  const kn=cbKnows;cbKnows=function(c){if(c&&c.state&&c.state.ws)return false;return kn.apply(this,arguments)};
  const pcn=pcCastNow;pcCastNow=function(c,o){if(pbWith(c,o.id,()=>!!c.state.ws))return {text:pbName(c,o.id)+' cannot cast '+o.name+' while in Wild Shape.',narr:false};return pcn.apply(this,arguments)};
  const va=visAct;visAct=function(a,ds){const c=DM.cur;if(a==='cbcast'&&c&&!c.combat&&c.state.ws){DM.err=F9_NOSP;render(false);return}return va.apply(this,arguments)};
  const dsp=pbDamageSpells;pbDamageSpells=function(c){if(c.state.ws)return [];return dsp.apply(this,arguments)};
  const rl=pbRole;pbRole=function(c){const r=rl.apply(this,arguments);if(c.state.ws){r.caster=false;r.isRanged=false}return r};
  const hp=pbHealPlan;pbHealPlan=function(c){if(c.state.ws)return null;return hp.apply(this,arguments)};
})();

/* ---------- beast attacks: Multiattack, bite riders, Pack Tactics ---------- */
(function(){
  const bw=cbWeapon;cbWeapon=function(c,name){const o=bw.apply(this,arguments);if(!o)return o;const a=(c.character.attacks||[]).find(x=>x.name===name);
    if(a&&a.beast){o.ranged=false;o.finesse=false;o.light=false;o.twoH=false;o.heavy=false;o.monk=false;o.beast=a.beast;if(a.multi)o.multi=a.multi.slice();if(a.rider)o.rider=a.rider}return o};
  const ed=pbEd;pbEd=function(w){if(w&&w.multi){const c=DM.cur;return w.multi.reduce((s,n)=>{const x=c&&cbWeapon(c,n);return s+(x?pbAvg(x.dice):0)},0)}return ed.apply(this,arguments)};
  const rider=(c,f,w)=>{const R=w&&w.rider,H=F2.hit;if(!R||!H||!H.hit||H.fid!==f.id||!cbActive(f))return '';
    const s=cbFoeSave(c,f,R.save,R.dc);let t=' '+w.name+': '+s.text;
    if(R.cond==='prone'){if(s.ok)t+='.';else if(f.cond.includes('prone'))t+=' (already prone).';else{f.cond.push('prone');t+=': '+f.name+' is knocked prone.'}}
    if(R.dmg){const d=cbRoll(R.dmg,false),n=s.ok&&R.half?Math.floor(d.total/2):s.ok?0:d.total;t+=' → '+d.text+' = '+d.total+(s.ok?' (half: '+n+')':'')+' '+R.dt+cbFoeDamage(c,f,n,R.dt,{byPc:true})}
    return t};
  const at=cbAttack;cbAttack=function(c,name,tid,sit,kind){const cb=c&&c.combat;if(!cb||!c.state.ws)return at.apply(this,arguments);const w=cbWeapon(c,name),f=cbFoe(c,tid);
    if(w&&w.multi&&kind==='action'){F2.hit=null;const e=at.call(this,c,w.multi[0],tid,sit,kind);if(e)return e;const w1=cbWeapon(c,w.multi[0]),r1=rider(c,f,w1);if(r1)cbLog(c,r1.trim());
      if(f&&cbActive(f)&&cbCanAct(c)){cb.pc.act=false;F2.hit=null;try{at.call(this,c,w.multi[1],tid,sit,kind)}finally{cb.pc.act=true}const w2=cbWeapon(c,w.multi[1]),r2=rider(c,f,w2);if(r2)cbLog(c,r2.trim())}
      else cbLog(c,'Multiattack: the '+w.multi[1].toLowerCase()+' attack has no target left.');
      return ''}
    F2.hit=null;const e=at.apply(this,arguments);if(!e&&f&&w&&w.rider){const r=rider(c,f,w);if(r)cbLog(c,r.trim())}return e};
  const ms=cbMapPcStrike;cbMapPcStrike=function(c,f,w){if(!c.state.ws||!w)return ms.apply(this,arguments);let ww=w;if(w.multi)ww=cbWeapon(c,w.multi[0])||w;F2.hit=null;const r=ms.call(this,c,f,ww);const x=rider(c,f,ww);return x?(r||'')+x:r};
  const am=cbPcAtkMods;cbPcAtkMods=function(c,f,ranged){const m=am.apply(this,arguments),W=c.state.ws;if(W&&(F9_X[W.k]||{}).pack&&!ranged&&c.combat&&c.combat.map&&pbOn(c)&&pbAllyNear(c,f))m.adv.push('Pack Tactics (an ally is next to it)');return m};
})();

/* ---------- rests, time, level-up, gear and the library: the normal form comes back first ---------- */
(function(){
  const sr=cbShortRest;cbShortRest=function(c){const L=f9EndAll(c,'a short rest takes an hour');if(L.length)dmLog('sys','Wild Shape ends. '+L.join(' '));return sr.apply(this,arguments)};
  const lr=cbLongRest;cbLongRest=function(c){const L=f9EndAll(c,'a long rest');if(L.length)dmLog('sys','Wild Shape ends. '+L.join(' '));return lr.apply(this,arguments)};
  const fl=f5LongRest;f5LongRest=function(c){const L=f9EndAll(c,'a long rest');if(L.length)dmLog('sys','Wild Shape ends. '+L.join(' '));return fl.apply(this,arguments)};
  const ap=dmApply;dmApply=function(c,changes){
    const st=c.state,ops=(Array.isArray(changes)?changes:[]).map(x=>String(x&&x.op||'').toLowerCase());
    let pre=[];if(!c.combat&&(ops.includes('short_rest')||ops.includes('long_rest')))pre=f9EndAll(c,ops.includes('long_rest')?'a long rest':'a short rest takes an hour');
    const day=st.day,ti=DM_TIMES.indexOf(st.time);let rej=[];
    if(st.ws&&Array.isArray(changes)&&ops.includes('use_slot')){changes=changes.filter(x=>String(x&&x.op||'').toLowerCase()!=='use_slot');rej.push('use_slot: '+F9_NOSP)}
    let res;
    if(st.ws&&ops.includes('damage')){const hp=st.hp,mx=st.hpMax,P=1000000;st.hp+=P;st.hpMax+=P;try{res=ap.call(this,c,changes)}finally{st.hpMax=mx;st.hp-=P}
      if(st.hp<=0){const over=-st.hp;st.hp=0;res.applied.push('The '+st.ws.name.toLowerCase()+' form drops to 0 HP.'+f9End(c,'the beast form dropped to 0 HP',over))}}
    else res=ap.call(this,c,changes);
    pre.forEach(t=>res.applied.unshift('Wild Shape ends for '+t));rej.forEach(t=>res.rejected.push(t));
    /* time that passed outside a fight */
    let mins=0;const ti2=DM_TIMES.indexOf(st.time);if(st.day!==day||ti2!==ti)mins=((st.day-day)*DM_TIMES.length+(ti2-ti))*180;
    if(mins>0&&!c.combat)f9Ids(c).forEach(id=>f9On(c,id,()=>{const W=c.state.ws;if(!W)return;W.rd-=mins*10;if(W.rd<=0)res.applied.push('Wild Shape ends for '+f9Name(c,id)+':'+f9End(c,'its time ran out',0))}));
    return res};
  const la=lvApply;lvApply=function(c,id){f9On(c,id,()=>{if(c.state.ws){const t=f9End(c,'leveling up',0);dmLog('sys','Wild Shape:'+t)}});return la.apply(this,arguments)};
  const eq=pcEquip;pcEquip=function(c,id){const a=arguments,t=this;return pbWith(c,id,()=>f9Normal(c,()=>eq.apply(t,a)))};
  const ue=pcUnequip;pcUnequip=function(c,id){const a=arguments,t=this;return pbWith(c,id,()=>f9Normal(c,()=>ue.apply(t,a)))};
  const ls=lvLibSave;lvLibSave=function(c,id){const a=arguments,t=this;return pbWith(c,id,()=>f9Normal(c,()=>ls.apply(t,a)))};
})();

/* ---------- Features list, popup, Spells / Status tabs ---------- */
function f9Forms(c){return F9_ORDER.filter(k=>MON[k]).map(k=>({k,M:MON[k],why:f9Why(c,k)}))}
function f9Score(c,k){const M=MON[k];return M.hp+3*f9AtkList(k).filter(a=>!a.multi).reduce((a,x)=>(F9_X[k]||{}).multi?a+pbAvg(String(x.damage).split(' ')[0]):Math.max(a,pbAvg(String(x.damage).split(' ')[0])),0)+4*(M.ac-10)+((F9_X[k]||{}).pack&&pbOn(c)?4:0)}
function f9Best(c){const s=k=>f9Score(c,k);
  return f9Forms(c).filter(x=>!x.why).sort((a,b)=>s(b.k)-s(a.k)).map(x=>x.k)}
function f9PickHTML(c,id){return f9On(c,id,()=>{const why=f9StartWhy(c,''),L=f9Lv(c);
  return '<div class="ddtext f9pop"><p><b>'+esc(f9Name(c,id))+'</b> · Wild Shape uses left: <b>'+f2Res(c,'ws')+'</b> · lasts up to '+f9Hours(c)+' hour'+(f9Hours(c)>1?'s':'')+'</p><p class="small muted">'+(c.combat?'Changing shape takes your action.':'Outside a fight it takes no action.')+' At druid level '+L+': challenge '+(f9Lim(L).cr===1?'1':f9Lim(L).cr===0.5?'1/2':'1/4')+' or lower, no flying'+(f9Lim(L).swim?'':' or swimming')+' speed.</p>'+(why?'<p class="warn">'+esc(why)+'</p>':'')+
    '<div class="f9forms">'+f9Forms(c).map(x=>{const M=x.M,dis=why||x.why;return '<button type="button" class="pxqp f9form" data-act="popxf9form" data-v="'+x.k+'"'+(dis?' disabled':'')+'><b>'+esc(M.name)+' <span class="muted">· challenge '+M.cr+'</span></b><span>HP '+M.hp+' · AC '+M.ac+' · '+M.speed+' ft'+(M.fly?' · flies':'')+(M.swim?' · swims':'')+'</span><span>'+esc(f9AtkText(x.k))+'</span>'+(x.why?'<span class="warn">'+esc(x.why)+'</span>':'')+'</button>'}).join('')+'</div></div>'})}
function f9PickOpen(c,id){F9.pickId=id;const el=document.querySelector('#ddpop .f9pickpop');if(el){el.querySelector('#ddbody').innerHTML=f9PickHTML(c,id);return}popOpen({title:'Wild Shape',body:f9PickHTML(c,id),foot:'',cls:'pxqpop f9pickpop'})}
function f9Banner(c){const st=c.state,W=st.ws;if(!W)return '';const M=MON[W.k],m=Math.ceil(W.rd/10),cant=f9EndWhy(c);
  return '<div class="f9ban" role="status"><span class="f9bpor">'+monsterSVG(W.k,M.name)+'</span><div class="f9binfo"><b>Wild Shape: '+esc(M.name)+'</b><span class="small">Beast HP <b>'+st.hp+'/'+st.hpMax+'</b> · AC '+M.ac+' · '+M.speed+' ft · '+m+' min left</span><span class="small muted">Normal form: '+W.hp0+'/'+W.max0+' HP. No spells; concentration continues.</span></div>'+
    '<button type="button" class="btn sm" data-act="popxf9end" data-id="'+esc(f9Me(c))+'"'+(cant?' disabled title="'+esc(cant)+'"':'')+'>Return to normal form</button></div>'}
(function(){
  const px=pxsAct;pxsAct=function(a,ds){const c=DM.cur;if(!c||a.indexOf('popxf9')!==0)return px.apply(this,arguments);const id=ds.id||F9.pickId||f9Me(c);
    switch(a){
      case 'popxf9pick':f9PickOpen(c,id);return;
      case 'popxf9form':{const e=f9On(c,F9.pickId||id,()=>f9Start(c,ds.v));if(e)DM.err=e;else popClose({now:true});if(pbOn(c))pbSyncAll(c);dmSave();render(false);return}
      case 'popxf9end':{const e=f9On(c,id,()=>f9Leave(c));if(e)DM.err=e;popClose({now:true});if(pbOn(c))pbSyncAll(c);dmSave();render(false);return}
    }return px.apply(this,arguments)};
  const bl=f2List;f2List=function(c){const L=bl.apply(this,arguments),can=cbCanAct(c);if(!f9Druid(c))return L;
    const add=(k,name,cost,uses,sub,why)=>L.push({k,name,cost,uses,sub,why:can?why:(why||'You cannot act right now')});
    if(c.state.ws)add('wsend','Leave Wild Shape','Bonus action',c.state.ws.name+' form','Return to your normal form ('+c.state.ws.hp0+'/'+c.state.ws.max0+' HP).',f9EndWhy(c));
    else add('wshape','Wild Shape','Action',f2Res(c,'ws')+' left','Turn into a beast (challenge '+(f9Lim(f9Lv(c)).cr===0.5?'1/2':'1/4')+' or lower, no flying'+(f9Lim(f9Lv(c)).swim?'':' or swimming')+').',f9StartWhy(c,''));
    return L};
  const bu=f2Use;f2Use=function(c,k,ds){
    if(k==='wshape'){if(ds&&ds.v)return f9Start(c,ds.v);const e=f9StartWhy(c,'');if(e)return e;popClose({now:true});f9PickOpen(c,f9Me(c));return ''}
    if(k==='wsend')return f9Leave(c);
    return bu.apply(this,arguments)};
  const bsp=visSpellsBody;visSpellsBody=function(c){let h=bsp.apply(this,arguments);try{if(!f9Druid(c))return h;const id=f9Me(c),W=c.state.ws,w=W?'':f9StartWhy(c,'');
    const row=W?visRow('f9ws','<span class="rn"><b>Wild Shape</b></span><span class="vv">'+esc(W.name)+'</span>','You are in beast form and cannot cast spells. Concentration you already have continues.','<button type="button" class="btn sm" data-act="popxf9end" data-id="'+esc(id)+'"'+(f9EndWhy(c)?' disabled':'')+'>Return</button>')
      :visRow('f9ws','<span class="rn"><b>Wild Shape</b></span><span class="vv">'+f2Res(c,'ws')+' left</span>','Turn into a beast'+(c.combat?' (action)':'')+'. Two uses per short or long rest.'+(w?' ('+w+')':''),'<button type="button" class="btn sm" data-act="popxf9pick" data-id="'+esc(id)+'"'+(w?' disabled':'')+'>Change shape</button>');
    return (W?f9Banner(c):'')+row+h}catch(e){return h}};
  const sb=visStatusBody;visStatusBody=function(c){const h=sb.apply(this,arguments);try{return f9Banner(c)+h}catch(e){return h}};
})();

/* ---------- the token and the turn-order pictures show the beast ---------- */
(function(){
  const swap=(h,k,nm)=>{const i=h.indexOf('<span class="tpor">');if(i<0)return h;const j=h.indexOf('</svg></span>',i);if(j<0)return h;return h.slice(0,i)+'<span class="tpor f9tp">'+monsterSVG(k,nm)+'</span>'+h.slice(j+13)};
  const tk=visTokHTML;visTokHTML=function(c,id){let h=tk.apply(this,arguments);const W=c.state.ws;if(id!=='pc'||!W)return h;return swap(h,W.k,(c.character.name||'You')+' (Wild Shape: '+W.name+')').replace('class="tok ','class="tok f9ws ')};
  const pt=pbTok;pbTok=function(c,id){let h=pt.apply(this,arguments);const s=pbSt(c,id),W=s&&s.ws;if(!W)return h;return swap(h,W.k,pbName(c,id)+' (Wild Shape: '+W.name+')').replace('class="tok ','class="tok f9ws ').replace(/title="([^"]*)"/,(m,x)=>'title="'+x+' · Wild Shape: '+esc(W.name)+'"')};
  const av=pbAv;pbAv=function(c,id){const h=av.apply(this,arguments),s=pbSt(c,id),W=s&&s.ws;if(!W)return h;return h.replace(/<svg[\s\S]*<\/svg>/,monsterSVG(W.k,pbName(c,id)+' (Wild Shape: '+W.name+')'))};
  const ca=pxCbAv;pxCbAv=function(c,id){const h=ca.apply(this,arguments),W=c.state.ws;if(id!=='pc'||!W)return h;return h.replace(/<svg[\s\S]*<\/svg>/,monsterSVG(W.k,(c.character.name||'You')+' (Wild Shape: '+W.name+')'))};
})();

/* ---------- Auto with rules / Auto with AI ---------- */
(function(){
  const near=(c,ft)=>{const P=mapTok(c,'pc');return c.combat.foes.some(f=>cbActive(f)&&f.x!=null&&mapDist(P,{x:f.x,y:f.y,alt:f.alt||0})<=ft)};
  const ar=pbAutoRules;pbAutoRules=function(c){const cb=c.combat;
    if(cb&&cb.map&&cbCanAct(c)&&f9Druid(c)&&!c.state.ws&&!cb.pc.act&&!f3Trivial(c)&&!f9StartWhy(c,'')&&near(c,40)&&(cb.conc||f3SlotsLeft(c)===0)){const b=f9Best(c)[0];if(b)f2Do(c,'wshape',{v:b})}
    return ar.apply(this,arguments)};
  const po=pbOptions;pbOptions=function(c){let out=po.apply(this,arguments);const cb=c.combat;if(!f9Druid(c))return out;
    const add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};
    if(!c.state.ws&&!f9StartWhy(c,''))f9Best(c).slice(0,2).forEach(k=>add([{t:'f2',k:'wshape',v:k}],'Wild Shape into a '+MON[k].name.toLowerCase()+' (action; HP '+MON[k].hp+', AC '+MON[k].ac+'; '+f9AtkText(k)+')'));
    if(c.state.ws&&!f9EndWhy(c))add([{t:'f2',k:'wsend'}],'Leave Wild Shape (bonus action) and return to your normal form ('+c.state.ws.hp0+'/'+c.state.ws.max0+' HP)');
    out=out.slice(0,36);out.forEach((o,k)=>{o.id='A'+(k+1)});return out};
  const ex=pbExec;pbExec=function(c,plan){if(!plan||!(plan.steps||[]).some(s=>s.t==='f2'&&s.k==='wshape'&&s.v))return ex.apply(this,arguments);
    for(const s of plan.steps){if(!c.combat||c.state.death.dead||!cbCanAct(c))break;if(s.t==='f2'&&s.k==='wshape'&&s.v){f2Do(c,'wshape',{v:s.v});continue}ex.call(this,c,{steps:[s]})}};
})();
HELP.pbauto.h+='<p><b>Druids (Auto with rules)</b>: in a real fight (not a trivial one) with an enemy within 40 ft, a druid who has a Wild Shape use left changes shape when it is already concentrating on a spell or has no spell slots left. It picks the toughest allowed beast: HP + 3 × its average damage per turn + 4 × (AC − 10), plus 4 for Pack Tactics in a party (so usually the wolf, alone sometimes the giant badger) and then fights with the beast\'s attacks. Auto never leaves the form early; it ends at 0 HP (the extra damage carries over). Auto with AI can choose Wild Shape (the two best beasts) or leaving the form.</p>';

/* ---------- the Dungeon Master is told ---------- */
function f9DMText(c){const L=[];(pbOn(c)?pbLiving(c):['_']).forEach(id=>f9On(c,id,()=>{const W=c.state.ws;if(W)L.push(f9Name(c,id)+' is in Wild Shape as a '+W.name.toLowerCase()+' (beast HP '+c.state.hp+'/'+c.state.hpMax+', AC '+MON[W.k].ac+', '+Math.ceil(W.rd/10)+' minutes left; normal form '+W.hp0+'/'+W.max0+' HP; cannot cast spells or talk; uses left '+f2Res(c,'ws')+')');
  else if(f9Druid(c))L.push(f9Name(c,id)+': Wild Shape uses left '+f2Res(c,'ws')+'/2')}));
  return L.length?'\nWILD SHAPE (tracked by the app; never change it yourself): '+L.join('; '):''}
(function(){
  const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);const x=f9DMText(c);return x?(t||'')+x:t};
  const ds=dmStateText;dmStateText=function(st){let t=ds.apply(this,arguments);try{const c=DM.cur;if(c&&c.state===st&&!c.combat)t+=f9DMText(c)}catch(e){}return t};
})();
