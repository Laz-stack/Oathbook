/* Tougher monsters (challenge 4 to 6) and boss fights */
import {f13Open} from './f13_head.mjs';
const H=[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['elf','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['halfling','rogue',{str:8,dex:15,con:14,int:12,wis:10,cha:13},'Pip']];
const {b,p,errs,URL}=await f13Open(+(process.argv[2]||7),H);
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2400):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);

/* ===== the data ===== */
let r=await E(()=>({x:F21_NEW.map(k=>{const M=MON[k];return [k,M.cr,M.xp,F21_XP[M.cr],F2_SIZE[k]||'Medium',monHasArt(k),F2_PP[k],M.fly||0,M.hp,M.ac]}),allXp:Object.keys(MON).filter(k=>MON[k].xp!==F21_XP[String(MON[k].cr)]).map(k=>k+':'+MON[k].cr+':'+MON[k].xp)}));
ck(r.x.every(a=>a[2]===a[3]&&a[5]&&a[6]>0)&&r.x.map(a=>a[4]).join()==='Large,Medium,Large,Large'&&r.x[3][7]===80&&!r.allXp.length,'New monsters: Ettin (CR 4), Gladiator (5), Troll (5), Wyvern (6): XP matches the challenge (1,100 / 1,800 / 1,800 / 2,300), tokens, passive Perception, sizes; the wyvern flies 80 ft; every monster’s XP matches the extended table',JSON.stringify(r),'data');

/* ===== budgets: levels 1 to 3 never meet them; levels 4 and 5 can ===== */
r=await E(()=>{const c=DM.cur,out={low:0,high:0,over:[],n:0,hiSeen:{}};const was=c.settings.difficulty;c.settings.difficulty='hard';const th=Object.keys(F15_THEMES).concat(['any']);
  for(let n=1;n<=4;n++)for(let L=1;L<=5;L++)for(const d of F15_DIFF)for(const t of th)for(let i=0;i<3;i++){const e=f15Build(c,{difficulty:d,theme:t},{n,L}).enc;out.n++;if(e.adj>e.hi)out.over.push([n,L,d,t,e.keys.join('+')]);
      const nw=e.keys.filter(k=>F21_NEW.includes(k));if(L<=3&&nw.length)out.low++;if(L>=4&&nw.length){out.high++;nw.forEach(k=>out.hiSeen[k]=(out.hiSeen[k]||0)+1)}}
  c.settings.difficulty=was;return out});
ck(!r.low&&!r.over.length,'Budget ('+r.n+' encounters, 1–4 heroes, levels 1–5, every difficulty and theme): never over the limit; heroes of level 1 to 3 never meet a challenge 4–6 monster',JSON.stringify(r).slice(0,600),'budget');
ck(r.high>0&&Object.keys(r.hiSeen).length===4,'Heroes of level 4 and 5 meet the new monsters in ordinary fights ('+r.high+' encounters: '+JSON.stringify(r.hiSeen)+')',JSON.stringify(r.hiSeen),'budget');

/* ===== boss fights: levels 3, 4 and 5, 1 to 4 heroes ===== */
r=await E(()=>{const c=DM.cur,out={bad:[],tab:{},n:0};const was=c.settings.difficulty;c.settings.difficulty='hard';
  for(const L of [3,4,5])for(let n=1;n<=4;n++)for(const d of F15_DIFF){const seen={};for(let i=0;i<8;i++){const th=['giants','bandits','beasts','sky','arena','undead','any'][i%7];const e=f15Build(c,{difficulty:d,theme:th,boss:true},{n,L}).enc;out.n++;
      const helpers=e.keys.slice(1);const ok=e.boss&&e.keys[0]===e.boss&&helpers.length<=3&&helpers.every(k=>MON[k].xp*4<=MON[e.boss].xp)&&e.adj<=e.hi&&(L>=4||!F21_NEW.includes(e.boss));
      if(!ok)out.bad.push([L,n,d,th,e.keys.join('+'),e.adj,e.hi]);seen[e.boss]=(seen[e.boss]||0)+1}
    out.tab[L+'/'+n+'/'+d]=Object.keys(seen).map(k=>MON[k].name+'×'+seen[k]).join(' ')}
  c.settings.difficulty=was;return out});
ck(!r.bad.length,'Boss fights: '+r.n+' built at levels 3, 4 and 5 with 1 to 4 heroes: always one boss first, at most 3 helpers (each at most a quarter of the boss’s XP), never over the limit; no challenge 4–6 boss below level 4',JSON.stringify(r.bad.slice(0,5)),'boss');
console.log('       bosses picked (level/heroes/difficulty):',JSON.stringify(Object.fromEntries(Object.entries(r.tab).filter(([k])=>/\/(1|4)\/(medium|deadly)$/.test(k)))));

/* ===== attacks and defences in a fight (level 5 party) ===== */
await E(async()=>{const c=DM.cur;await lvTo(5);c.settings.difficulty='hard';await fight([{type:'ettin'},{type:'gladiator'},{type:'troll'},{type:'wyvern'}]);foes(200);park();
  ['Bram','Mira','Hilda','Pip'].forEach((n,k)=>place(n,0,2+2*k));window.only=(ids)=>{DM.cur.combat.foes.forEach(f=>{if(!ids.includes(f.id))f.status='dead';else f.status='active'})};
  window.clean=()=>{const c=DM.cur;pbIds(c).forEach(id=>pbWith(c,id,()=>{const s=c.state;s.hp=s.hpMax;s.temp=60;s.cond=[];s.death={s:0,f:0,stable:false,dead:false}}))}});
r=await E(async()=>{const c=DM.cur,cb=c.combat,a={};
  /* Ettin */
  clean();only(['e1']);place('Bram',5,6);foeAt('e1',3,6);let i=LL();Q(18,18);foeGo('e1','Bram','Battleaxe','hold');await idle();a.ettin=lines(i);
  /* Gladiator: shield bash knocks prone, then two spears */
  clean();only(['e2']);foeAt('e2',4,6);i=LL();Q(18,2,2,2,18,3,3,18,3,3);foeGo('e2','Bram','Shield Bash','hold');await idle();a.glad=lines(i);a.prone=pbSt(c,nm('Bram')).cond.includes('prone');
  /* Gladiator: Parry turns a hit of 17 against AC 16 into a miss */
  clean();const g=fo('e2');g.react=false;Q(15);const h=cbPcHit(c,g,2,false);a.parry={hit:h.hit,txt:h.txt};
  return a});
ck(r.ettin.some(t=>/Ettin uses Multiattack: Battleaxe, Morningstar/.test(t))&&r.ettin.some(t=>/Ettin attacks .*Battleaxe/.test(t))&&r.ettin.some(t=>/Ettin attacks .*Morningstar/.test(t)),'Ettin: Multiattack with its battleaxe and its morningstar',r.ettin.join(' | '),'attacks');
ck(r.glad.some(t=>/Gladiator uses Multiattack: Shield Bash, Spear, Spear/.test(t))&&r.glad.some(t=>/Shield Bash.*Strength save.*DC 15|Strength save \(Shield Bash\).*vs DC 15.*FAILURE/.test(t))&&r.prone&&r.glad.filter(t=>/Gladiator attacks .* Spear/.test(t)).length===2,'Gladiator: Shield Bash (DC 15 Strength save or prone) and two spear attacks',r.glad.join(' | '),'attacks');
ck(!r.parry.hit&&/[Pp]arr/.test(r.parry.txt),'Gladiator: Parry turns a hit by 3 or less into a miss',JSON.stringify(r.parry),'defences');
r=await E(async()=>{const c=DM.cur,cb=c.combat,a={};const t=fo('e3');
  clean();only(['e3']);foeAt('e3',3,6);t.hp=50;t.max=200;let i=LL();Q(1,1,1);foeGo('e3','Bram','Claw','hold');await idle();a.l1=lines(i);a.hp1=t.hp;
  a.multi=a.l1.some(x=>/Troll uses Multiattack: Claw, Claw, Bite/.test(x));
  a.fire=cbFoeDamage(c,t,5,'fire',{byPc:true});i=LL();Q(1,1,1);foeGo('e3','Bram','Claw','hold');await idle();a.l2=lines(i);a.hp2=t.hp;
  i=LL();Q(1,1,1);foeGo('e3','Bram','Claw','hold');await idle();a.l3=lines(i);a.hp3=t.hp;
  a.acid=cbFoeDamage(c,t,4,'acid',{byPc:true});i=LL();Q(1,1,1);foeGo('e3','Bram','Claw','hold');await idle();a.l4=lines(i);a.hp4=t.hp;
  cbFoeDamage(c,t,4,'cold',{byPc:true});i=LL();Q(1,1,1);foeGo('e3','Bram','Claw','hold');await idle();a.l5=lines(i);a.hp5=t.hp;
  /* save and reopen in the middle of the fight with the stop flag set */
  cbFoeDamage(c,t,3,'fire',{byPc:true});a.flag=!!t.fx.noregen21;a.hpSave=t.hp;await dmSave();await DM.chain;window.CID=c.id;return a});
ck(r.multi&&r.l1.some(t=>/Troll regenerates 10 HP \(60\/200\)/.test(t))&&r.hp1===60,'Troll: a bite and two claws; at the start of its turn it regenerates 10 HP (50 → 60)',r.l1.join(' | '),'troll');
ck(/stop its regeneration/.test(r.fire)&&r.l2.some(t=>/does not regenerate this turn \(it took fire or acid damage\)/.test(t))&&r.hp2===55,'Troll: fire damage stops the next regeneration (55 HP stays 55)',r.fire+' || '+r.l2.join(' | '),'troll');
ck(r.l3.some(t=>/regenerates 10 HP/.test(t))&&r.hp3===65&&r.l4.some(t=>/does not regenerate/.test(t))&&r.hp4===61&&r.l5.some(t=>/regenerates 10 HP/.test(t))&&r.hp5===67,'Troll: the turn after, it regenerates again; acid stops it too; other damage (cold) does not',JSON.stringify([r.hp3,r.hp4,r.hp5]),'troll');
r=await E(async()=>{const c=DM.cur,a={};const w=fo('e4');
  clean();only(['e4']);place('Bram',5,6);foeAt('e4',7,6);w.alt=0;a.d=mapD(c,w.id,nm('Bram'));
  let i=LL();Q(18,3,3,2,1,1,1,1,1,1,1,18,3,3);foeGo('e4','Bram','Stinger','hold');await idle();a.l1=lines(i);a.x=[w.x,w.y];
  clean();i=LL();Q(18,18);foeGo('e4','Bram','Claws','hold');await idle();a.l2=lines(i);return a});
ck(r.d===10&&r.x.join()==='7,6'&&r.l1.some(t=>/Wyvern attacks .*Stinger/.test(t))&&r.l1.some(t=>/Constitution save.*DC 15.*FAILURE.*Poison 7d6/.test(t)),'Wyvern: its stinger reaches 10 ft (it does not move) and its poison deals 7d6 on a failed DC 15 Constitution save',r.l1.join(' | '),'attacks');
ck(r.l2.some(t=>/cannot use its Claws from there .*out of reach \(10 ft\).*so it uses its (Stinger|Bite)/.test(t)),'Wyvern: from 10 ft its claws (reach 5 ft) cannot reach, so it uses its bite or stinger instead',r.l2.join(' | '),'attacks');

/* ===== close and reopen mid-fight ===== */
await p.goto(URL+'?keep=1');await p.waitForTimeout(600);
r=await E(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));navAct('navcont');await W(400);const c=DM.cur,cb=c.combat;const t=cb&&cb.foes.find(f=>f.key==='troll');
  return {fight:!!cb,troll:t&&t.hp,flag:!!(t&&t.fx.noregen21),keys:cb&&cb.foes.map(f=>f.key).join()}});
ck(r.fight&&r.flag&&r.keys==='ettin,gladiator,troll,wyvern','Close and reopen in the middle of the fight: the same four monsters, and the troll still remembers the fire (no regeneration next turn)',JSON.stringify(r),'save');
await b.close();

/* ===== a boss fight the DM asks for, XP, and Auto heroes ===== */
for(const mode of ['auto_rules','auto_ai']){const o=await f13Open(mode==='auto_rules'?7:11,H);const E2=(f,a)=>o.p.evaluate(f,a);
  r=await E2(async(mode)=>{const c=DM.cur;await lvTo(5);c.settings.difficulty='hard';window.CAPL=window.CAPL||[];pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hpMax=s.hp=300});
    const old=DM.fn.json;DM.fn.json=async prompt=>{PROMPTS.push(prompt);if(DM.cur.combat)return old(prompt);return {narration:'A troll bursts from the bridge!',roll:null,combat:{terrain:'forest',difficulty:'deadly',theme:'giants',boss:true},changes:[],suggestions:[],summary:'s'}};
    const i=LL();PROMPTS.length=0;dmSend('We cross the old bridge.');await idle();DM.fn.json=old;const cb=c.combat,e=cb&&cb.enc;const pop=document.querySelector('#ddpop');const a={e,pop:pop?pop.innerText:'',p0:PROMPTS[0]||''};popClose({now:true});
    render(false);await W(50);a.ring=document.querySelectorAll('.bmap .tok.boss21').length;a.boss=cb.foes.filter(f=>f.boss).map(f=>f.key);
    cb.foes.forEach(f=>{f.hp=f.max=f.max*3});c.party.members.forEach(m=>m.control=mode);PLAN=null;const bads=[];
    for(let g=0;g<700&&c.combat&&c.combat.round<5;g++){const cb2=c.combat;if(cb2.prompt){cbUi('cbno',{});await idle();continue}if(cb2.cur==='pc'&&!cb2.autoHold&&pbTurnCtl(c,cb2.mount)==='manual'){cbUi('cb',{v:'end'});await idle();continue}if(cb2.autoHold){pbAutoGo(c,false);await idle();continue}pbRun(c);await idle();await W(5)}
    const L=lines(i);a.n=L.length;a.bossActs=L.filter(t=>new RegExp('^'+MON[e.boss].name+' (attacks|uses Multiattack|moves|regenerates)').test(t)).length;a.heroActs=L.filter(t=>/^(Bram|Mira|Hilda|Pip)\b|^You |^Extra Attack/.test(t)).length;
    /* end the fight: XP by challenge rating */
    a.want=e.keys.reduce((s,k)=>s+MON[k].xp,0);if(c.combat){c.combat.foes.forEach(f=>{f.status='dead';f.hp=0});cbFinish(c,'victory');await idle();popClose({now:true})}a.xpL=lines(i,/XP by enemy/);
    return a},mode);
  if(mode==='auto_rules'){
    ck(r.e&&r.e.boss&&r.e.keys[0]===r.e.boss&&/Boss fight/.test(r.pop)&&r.ring===1&&r.boss.length===1,'The DM asks for a deadly boss fight (giants) at level 5: the app picks '+(r.e?r.e.keys.map(k=>k).join(', '):'')+'; the encounter summary says "Boss fight" and the boss wears a ring on the map',JSON.stringify(r.e).slice(0,500)+' '+r.pop.slice(0,200),'boss');
    ck(/"boss": true for a boss fight/.test(r.p0)||(console.log('P0',r.p0.slice(r.p0.indexOf('"combat": null'),r.p0.indexOf('"combat": null')+260)),false),'The DM is told how to ask for a boss fight (it only gives a difficulty, a theme and "boss")',r.p0.slice(0,200),'boss');
  }
  ck(r.n>30&&r.bossActs>=2&&r.heroActs>=4,'Auto heroes ('+mode+') against the boss and helpers for four rounds: no errors; the boss acted '+r.bossActs+' times, the heroes '+r.heroActs,JSON.stringify({n:r.n,b:r.bossActs,h:r.heroActs}),'auto');
  ck(r.xpL&&r.xpL.some(t=>new RegExp('= '+r.want+' XP').test(t)),'XP after the boss fight ('+mode+'): '+r.want+' XP by challenge rating',JSON.stringify(r.xpL),'xp');
  console.log('errors',JSON.stringify(o.errs));if(o.errs.length)bad++;await o.b.close();
}
console.log('errors',JSON.stringify(errs));if(errs.length)bad++;
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log(bad?'FAILS '+bad:'ALL OK');process.exit(bad?1:0);
