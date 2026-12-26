/* ===== TOUGHER MONSTERS AND BOSS FIGHTS (V67): SRD 5.1 monsters of challenge 4 to 6, Troll regeneration, attack reach,
   and a "boss fight" encounter type. Heroes' rules are untouched. Parties of level 1 to 3 never meet the new monsters in
   ordinary fights, so those fights come out exactly as before. ===== */
const F21={L:0};
const F21_NEW=['ettin','gladiator','troll','wyvern'];
Object.assign(MON,{
 ettin:{name:'Ettin',cr:'4',xp:1100,ac:12,hp:85,speed:40,type:'giant',ab:{str:5,dex:-1,con:3,int:-2,wis:0,cha:-1},
  atk:[{n:'Battleaxe',b:7,d:'2d8+5',t:'slashing',r:'melee'},{n:'Morningstar',b:7,d:'2d8+5',t:'piercing',r:'melee'}],multi:[['Battleaxe','Morningstar']],
  traits:'Multiattack (battleaxe and morningstar); Two Heads (advantage on Perception and on saves against several conditions: not used by the app yet); Wakeful (one head is always awake); darkvision 60 ft; Large'},
 gladiator:{name:'Gladiator',cr:'5',xp:1800,ac:16,hp:112,speed:30,type:'humanoid',parry:3,ab:{str:4,dex:2,con:3,int:0,wis:1,cha:2},saves:{str:7,dex:5,con:6},
  atk:[{n:'Spear',b:7,d:'2d6+4',t:'piercing',r:'melee'},{n:'Shield Bash',b:7,d:'2d4+4',t:'bludgeoning',r:'melee',rider:{save:'str',dc:15,cond:'prone'}},{n:'Thrown spear',b:7,d:'2d6+4',t:'piercing',r:'ranged',rng:[20,60]}],
  multi:[['Spear','Spear','Spear'],['Shield Bash','Spear','Spear'],['Thrown spear','Thrown spear']],
  traits:'Multiattack (three melee attacks, or two thrown spears); Shield Bash can knock a target prone (DC 15 Strength save); Parry (+3 AC against one melee attack, as a reaction); Brute (already counted in its damage); Brave (advantage on saves against being frightened: not used by the app yet)'},
 troll:{name:'Troll',cr:'5',xp:1800,ac:15,hp:84,speed:30,type:'giant',regen:10,ab:{str:4,dex:1,con:5,int:-2,wis:-1,cha:-2},
  atk:[{n:'Claw',b:7,d:'2d6+4',t:'slashing',r:'melee'},{n:'Bite',b:7,d:'1d6+4',t:'piercing',r:'melee'}],multi:[['Claw','Claw','Bite'],['Bite','Claw','Claw']],
  traits:'Multiattack (a bite and two claws); Regeneration (10 HP at the start of its turn, but not after it took fire or acid damage since its last turn); Keen Smell; darkvision 60 ft; Large'},
 wyvern:{name:'Wyvern',cr:'6',xp:2300,ac:13,hp:110,speed:20,fly:80,type:'dragon',ab:{str:4,dex:0,con:3,int:-3,wis:1,cha:-2},
  atk:[{n:'Stinger',b:7,d:'2d6+4',t:'piercing',r:'melee',reach:10,rider:{save:'con',dc:15,dmg:'7d6',dt:'poison',half:true}},{n:'Bite',b:7,d:'2d6+4',t:'piercing',r:'melee',reach:10},{n:'Claws',b:7,d:'2d8+4',t:'slashing',r:'melee'}],
  multi:[['Bite','Stinger'],['Claws','Stinger'],['Stinger','Bite']],
  traits:'Multiattack (bite or claws, and its stinger); bite and stinger reach 10 ft; the stinger’s poison deals 7d6 (DC 15 Constitution save for half); flies 80 ft; darkvision 60 ft; Large'}
});
Object.assign(F2_PP,{ettin:14,gladiator:11,troll:12,wyvern:14});
Object.assign(F2_SIZE,{ettin:'Large',troll:'Large',wyvern:'Large'});
if(typeof F14_SIZE!=='undefined')F14_SIZE.wyvern='large';
/* SRD 5.1 experience by challenge rating, now up to challenge 6 */
const F21_XP={'0':10,'1/8':25,'1/4':50,'1/2':100,'1':200,'2':450,'3':700,'4':1100,'5':1800,'6':2300};
/* themes: the new monsters join the themes that fit them */
F15_THEMES.giants.push('ettin','troll');F15_THEMES.orcs.push('ettin');F15_THEMES.bandits.push('gladiator');F15_THEMES.guards.push('gladiator');
F15_THEMES.sky.push('wyvern');F15_THEMES.beasts.push('wyvern');F15_THEMES.arena=['gladiator','berserker','veteran','thug','banditcaptain'];
/* tokens */
(function(){const O=MON_OUT,s=w=>'stroke="'+O+'" stroke-width="'+(w||3)+'"';
  const eyes=(x1,x2,y,c)=>'<ellipse cx="'+x1+'" cy="'+y+'" rx="5" ry="4" fill="'+(c||'#f2c94c')+'" '+s(2)+'/><ellipse cx="'+x2+'" cy="'+y+'" rx="5" ry="4" fill="'+(c||'#f2c94c')+'" '+s(2)+'/><circle cx="'+x1+'" cy="'+(y+0.5)+'" r="1.9" fill="'+O+'"/><circle cx="'+x2+'" cy="'+(y+0.5)+'" r="1.9" fill="'+O+'"/>';
  Object.assign(MON_ART,{
   ettin:()=>'<rect width="100" height="100" fill="#2f2a22"/><path d="M6 52Q4 22 28 20Q50 22 48 52Q48 76 27 80Q8 76 6 52Z" fill="#b08a62" '+s()+'/><path d="M52 52Q50 22 72 20Q96 22 94 52Q92 76 73 80Q54 76 52 52Z" fill="#a57f58" '+s()+'/>'+eyes(19,35,46,'#f6e05c')+eyes(65,81,46,'#f6e05c')+'<path d="M14 40L24 43M40 40L30 43M60 40L70 43M86 40L76 43" stroke="'+O+'" stroke-width="3" stroke-linecap="round"/><path d="M18 64Q27 70 36 64M64 64Q73 70 82 64" stroke="'+O+'" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M10 30Q28 12 46 30M54 30Q72 12 90 30" stroke="#5a3e24" stroke-width="5" fill="none"/>',
   gladiator:()=>'<rect width="100" height="100" fill="#3a2a1e"/><path d="M20 48Q18 16 50 15Q82 16 80 48Q82 76 64 86Q50 92 36 86Q18 76 20 48Z" fill="#d8a072" '+s()+'/><path d="M16 52Q14 10 50 8Q86 10 84 52L74 52Q72 24 50 22Q28 24 26 52Z" fill="#c9a24a" '+s(2.6)+'/><path d="M44 8L50 0 56 8Z" fill="#b8372c" '+s(2)+'/><path d="M30 38H70V46H30Z" fill="#7a6a3a" '+s(2)+'/>'+eyes(40,60,52,'#fff')+'<path d="M42 72Q50 76 58 72" stroke="'+O+'" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
   troll:()=>'<rect width="100" height="100" fill="#1d2b22"/><path d="M18 50Q14 18 50 16Q86 18 82 50Q82 80 62 88Q50 92 38 88Q18 80 18 50Z" fill="#5f8f5a" '+s()+'/><path d="M20 30Q30 8 50 12Q70 8 80 30Q66 22 50 24Q34 22 20 30Z" fill="#2e4a2c" '+s(2.4)+'/>'+eyes(38,62,44,'#e8f05c')+'<path d="M50 46L44 66 56 66Z" fill="#4f7a4a" '+s(2.2)+' stroke-linejoin="round"/><path d="M34 74Q50 84 66 74" stroke="'+O+'" stroke-width="2.8" fill="none"/><path d="M38 75L40 82 43 76M57 76L60 82 62 75" fill="#f4eed6" '+s(1.6)+'/>',
   wyvern:()=>'<rect width="100" height="100" fill="#22283a"/><path d="M8 66Q4 26 34 30L40 60ZM92 66Q96 26 66 30L60 60Z" fill="#6a4e8a" '+s(2.6)+' stroke-linejoin="round"/><path d="M30 56Q30 24 50 22Q70 24 70 56Q68 80 50 84Q32 80 30 56Z" fill="#8a6ab0" '+s()+'/><path d="M36 26L30 10 44 22ZM64 26L70 10 56 22Z" fill="#c9b8e0" '+s(2.2)+' stroke-linejoin="round"/>'+eyes(42,58,46,'#f6a83a')+'<path d="M40 66Q50 74 60 66" stroke="'+O+'" stroke-width="2.6" fill="none"/><path d="M44 68L46 74 48 68M52 68L54 74 56 68" fill="#f4eed6" '+s(1.4)+'/>'
  });
})();

/* ---------- rules the new monsters need ---------- */
(function(){
  /* reach: an attack with "reach" (the wyvern's bite and stinger) hits targets up to that far away */
  const ck=cbMapFoeAtkCheck;cbMapFoeAtkCheck=function(c,f,atk){const r=ck.apply(this,arguments);
    if(r&&r.err&&atk&&atk.reach&&atk.r==='melee'&&/^out of reach/.test(r.err)&&c.combat&&c.combat.map){const d=mapD(c,f.id,'pc'),cv=mapCover(c,f.id,'pc');if(d<=atk.reach&&cv.lvl!==3)return {atk,adv:[],dis:[],cov:cv,d}}
    return r};
  /* Troll: fire or acid stops the next regeneration */
  const fd=cbFoeDamage;cbFoeDamage=function(c,f,n,type){const r=fd.apply(this,arguments);try{const M=MON[f.key];if(M&&M.regen&&(type==='fire'||type==='acid')&&n>0&&f.status==='active'){f.fx.noregen21=true;return r+' (fire and acid stop its regeneration next turn)'}}catch(e){}return r};
  /* Troll: 10 HP at the start of its turn */
  const ft=cbFoeTurn;cbFoeTurn=function(c,f){try{const M=MON[f.key];if(M&&M.regen&&c.combat&&f.status==='active'&&f.hp>0){
      if(f.fx.noregen21){delete f.fx.noregen21;cbLog(c,f.name+' does not regenerate this turn (it took fire or acid damage).')}
      else if(f.hp<f.max){const was=f.hp;f.hp=Math.min(f.max,f.hp+M.regen);cbLog(c,f.name+' regenerates '+(f.hp-was)+' HP ('+f.hp+'/'+f.max+').')}}}catch(e){console.error(e)}
    return ft.apply(this,arguments)};
  /* a fight ends: nothing carries over */
  const fin=cbFinish;cbFinish=function(c){const cb=c.combat;if(cb)cb.foes.forEach(f=>{if(f.fx)delete f.fx.noregen21});return fin.apply(this,arguments)};
})();

/* ---------- encounters: the new monsters only for parties of level 4 and up; boss fights ---------- */
(function(){
  const al=F15_ALLOWED;F15_ALLOWED=function(k){if(!al.apply(this,arguments))return false;if(F21_NEW.includes(k)&&F21.L<4)return false;return true};
  function bossBuild(c,spec,P){
    const thr=f15Thr(P.n,P.L);let asked=String(spec&&spec.difficulty||'').toLowerCase().trim();if(asked==='normal')asked='medium';
    let diff=F15_DIFF.includes(asked)?asked:f15Default(c);const mx=f15Max(c),notes=[];if(F15_DIFF.indexOf(diff)>F15_DIFF.indexOf(mx)){notes.push('the campaign difficulty allows at most '+mx+', so '+diff+' became '+mx);diff=mx}
    const di=F15_DIFF.indexOf(diff),lo=thr[di],hi=di<3?thr[di+1]:Math.round(thr[3]*1.5);
    let theme=String(spec&&spec.theme||'').toLowerCase().trim().replace(/[^a-z]/g,'');let pool=F15_THEMES[theme]||null;
    if(!pool&&theme){const hit=Object.keys(F15_THEMES).find(t=>theme.includes(t)||t.includes(theme));if(hit){pool=F15_THEMES[hit];theme=hit}}
    if(!pool){pool=Object.keys(MON);if(theme)notes.push('unknown theme "'+theme+'", so any monster could appear');theme='any'}
    pool=[...new Set(pool)].filter(k=>MON[k]&&F15_ALLOWED(k));
    const all=Object.keys(MON).filter(k=>F15_ALLOWED(k));
    /* the boss: the strongest monster that fits the budget on its own (the theme first, then any monster) */
    const fits=L=>L.filter(k=>f15Adj([k],P.n).adj<=hi).sort((a,b)=>MON[b].xp-MON[a].xp);
    let cand=fits(pool);if(!cand.length||f15Adj([cand[0]],P.n).adj<lo*0.35){const w=fits(all);if(w.length&&(!cand.length||MON[w[0]].xp>MON[cand[0]].xp)){if(cand.length)notes.push('the theme had no monster strong enough to lead, so the boss comes from outside it');cand=w}}
    if(!cand.length){const k=all.slice().sort((a,b)=>MON[a].xp-MON[b].xp)[0];cand=[k];notes.push('even the weakest monster is over the budget')}
    const topXp=MON[cand[0]].xp,tops=cand.filter(k=>MON[k].xp===topXp),boss=tops[Math.floor(Math.random()*tops.length)];
    /* helpers: up to 3 much weaker monsters, while the total stays within the difficulty */
    const weak=(pool.filter(k=>k!==boss&&MON[k].xp*4<=MON[boss].xp).length?pool:all).filter(k=>k!==boss&&MON[k].xp*4<=MON[boss].xp);
    let best=[boss],bestOk=f15Adj([boss],P.n).adj>=lo;
    for(let t=0;t<200;t++){const L=[boss];const want=1+Math.floor(Math.random()*3);
      for(let g=0;g<want;g++){const ok=weak.filter(k=>f15Adj(L.concat(k),P.n).adj<=hi&&(F2_SIZE[k]!=='Large'||L.filter(x=>F2_SIZE[x]==='Large').length<f18Cap(c)));if(!ok.length)break;L.push(ok[Math.floor(Math.random()*ok.length)])}
      const a=f15Adj(L,P.n).adj;const ok=a>=lo&&a<=hi;
      if(L.length>1&&ok&&(!bestOk||best.length===1||Math.random()<0.3)){best=L;bestOk=true;if(Math.random()<0.5)break}}
    if(best.length===1)notes.push(weak.length?'no helpers fitted the budget, so the boss fights alone':'no weaker monsters to help, so the boss fights alone');
    const keys=best.slice(),A=f15Adj(keys,P.n);
    const got=A.adj>=thr[3]?'deadly':A.adj>=thr[2]?'hard':A.adj>=thr[1]?'medium':A.adj>=thr[0]?'easy':'trivial';
    if(got!==diff)notes.push('it came out '+got+' instead of '+diff);
    const enc={asked:asked||'(none)',diff,got,theme,n:P.n,L:P.L,thr,lo,hi,keys,base:A.base,mult:A.mult,adj:A.adj,notes,boss};
    return {terrain:spec&&spec.terrain,scene:spec&&spec.scene,surprise:spec&&spec.surprise,enemies:keys.map((k,i)=>i===0?{type:k,boss:true}:{type:k}),app:true,enc};
  }
  const bb=f15Build;f15Build=function(c,spec,P0){const P=P0||f15Party(c);F21.L=P.L;try{
      const isBoss=spec&&(spec.boss===true||String(spec.type||spec.kind||'').toLowerCase()==='boss');
      return isBoss?bossBuild(c,spec,P):bb.apply(this,arguments)}finally{F21.L=0}};
  /* the boss is marked on the map and in the summary */
  const beg=cbBegin;cbBegin=function(c,spec){const r=beg.apply(this,arguments);try{const e=spec&&spec.enc;if(e&&e.boss&&c.combat){const f=c.combat.foes.find(x=>x.key===e.boss);if(f){f.boss=true;c.combat.boss=f.id}}}catch(x){console.error(x)}return r};
  const vt=visTokHTML;visTokHTML=function(c,id){let h=vt.apply(this,arguments);if(id!=='pc'&&c.combat){const f=cbFoe(c,id);if(f&&f.boss)h=h.replace('class="tok ','class="tok boss21 ')}return h};
  const et=f15EncText;f15EncText=function(e){const t=et.apply(this,arguments);return e&&e.boss?'Boss fight: '+MON[e.boss].name+' leads'+(e.keys.length>1?', with '+(e.keys.length-1)+' helper'+(e.keys.length>2?'s':''):', alone')+'. '+t:t};
  const eh=f15EncHTML;f15EncHTML=function(e){let h=eh.apply(this,arguments);if(e&&e.boss)h=h.replace('<div class="ddtext f15enc">','<div class="ddtext f15enc"><p class="f21boss"><b>Boss fight</b>: '+esc(MON[e.boss].name)+' ('+esc(f15CRText(e.boss))+') leads'+(e.keys.length>1?', with '+(e.keys.length-1)+' weaker helper'+(e.keys.length>2?'s':''):', alone')+'.</p>');return h};
  /* the Dungeon Master is told it may ask for a boss fight */
  const pr=dmPrompt;dmPrompt=function(c,input){let t=pr.apply(this,arguments);try{
    t=t.replace(/("combat": null OR \{[^}]*"theme":"goblins"[^}]*\})/,'$1 (add "boss": true for a boss fight: the app picks one strong enemy of that difficulty with a few weaker helpers; good for a climax)');
  }catch(e){console.error(e)}return t};
  /* help: the XP table up to challenge 6, and boss fights */
  HELP.f15enc.h=HELP.f15enc.h.replace('<p>The campaign difficulty caps it','<p><b>Boss fight</b>: the Dungeon Master can ask for one. The app picks the strongest monster that fits the difficulty on its own, then adds up to three much weaker helpers while the total still fits.</p><p>Monster XP by challenge: '+Object.keys(F21_XP).map(k=>k+': '+F21_XP[k]).join(', ')+'. Monsters of challenge 4 to 6 appear only for heroes of level 4 or higher.</p><p>The campaign difficulty caps it');
})();
