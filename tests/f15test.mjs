/* Encounters: the app sizes fights; new SRD monsters; XP by challenge rating; 4 heroes against 8 enemies */
import {f13Open} from './f13_head.mjs';
const H=[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['elf','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['halfling','rogue',{str:8,dex:15,con:14,int:12,wis:10,cha:13},'Pip']];
const {b,p,errs,URL}=await f13Open(+(process.argv[2]||7),H);
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2400):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);

/* ===== 1. the budget: party sizes 1 to 4, levels 1 to 5, each difficulty ===== */
let r=await E(()=>{const c=DM.cur,out={bad:[],tab:{},fall:0,n:0,max:0,themes:{}};const was=c.settings.difficulty;c.settings.difficulty='hard';
  for(let n=1;n<=4;n++)for(let L=1;L<=5;L++)for(const d of F15_DIFF){const row=[];for(let t=0;t<12;t++){const th=Object.keys(F15_THEMES)[(n*7+L*3+t)%Object.keys(F15_THEMES).length];
      const s=f15Build(c,{difficulty:d,theme:th},{n,L}),e=s.enc;out.n++;const cap=8;
      if(e.keys.length>cap||e.adj>e.hi)out.bad.push([n,L,d,th,e.keys.join('+'),e.adj,e.hi]);if(e.adj<e.lo)out.fall++;out.max=Math.max(out.max,e.keys.length);row.push(e.keys.length)}
    out.tab[n+'/'+L+'/'+d]=row.join(',')}
  /* the campaign difficulty caps it */
  c.settings.difficulty='easy';out.clamp=f15Build(c,{difficulty:'deadly',theme:'goblins'},{n:4,L:3}).enc;c.settings.difficulty='normal';out.def=f15Build(c,{theme:'undead'},{n:2,L:2}).enc.diff;
  out.unknown=f15Build(c,{difficulty:'easy',theme:'dragons'},{n:2,L:1}).enc;c.settings.difficulty='hard';out.named=f15Build(c,{difficulty:'deadly',enemies:[{type:'orc'},{type:'orc'},{type:'orc'},{type:'orc'},{type:'orc'},{type:'orc'}]},{n:1,L:1}).enc;
  c.settings.difficulty=was;return out});
ck(!r.bad.length,'Budget: '+r.n+' encounters (party sizes 1–4, levels 1–5, 4 difficulties, 12 themes): never over the difficulty’s upper limit, never more than 8 enemies; largest group '+r.max,JSON.stringify(r.bad.slice(0,6)),'budget');
ck(r.fall<r.n*0.25,'Most land inside the band ('+(r.n-r.fall)+' of '+r.n+'); the rest are a little weaker and say so',String(r.fall),'budget');
ck(r.clamp.diff==='medium'&&r.clamp.notes.some(x=>/at most medium/.test(x))&&r.def==='medium','An Easy campaign turns a deadly request into medium; with no difficulty given, a Normal campaign uses medium',JSON.stringify([r.clamp.diff,r.clamp.notes,r.def]),'budget');
ck(r.unknown.theme==='any'&&r.unknown.notes.some(x=>/unknown theme/.test(x))&&r.named.keys.length===1&&r.named.keys[0]==='orc','An unknown theme uses any monster; six orcs asked for one level 1 hero (deadly) become one orc',JSON.stringify([r.unknown.theme,r.named.keys,r.named.adj]),'budget');
console.log('  sample sizes (party/level/difficulty: enemies in 12 tries):',JSON.stringify(Object.fromEntries(Object.entries(r.tab).filter(([k])=>/^(1|4)\/(1|5)\//.test(k)))));

/* ===== 2. the Dungeon Master asks, the app chooses ===== */
r=await E(async()=>{const c=DM.cur;await lvTo(3);c.settings.difficulty='normal';const old=DM.fn.json;
  DM.fn.json=async prompt=>{PROMPTS.push(prompt);if(DM.cur.combat)return old(prompt);return {narration:'Goblins burst from the trees!',roll:null,combat:{terrain:'forest',difficulty:'hard',theme:'goblins',enemies:[{type:'goblin'},{type:'goblin'},{type:'goblin'},{type:'goblin'},{type:'goblin'},{type:'goblin'},{type:'goblin'},{type:'goblin'}]},changes:[],suggestions:[],summary:'s'}};
  const i=LL();PROMPTS.length=0;dmSend('We walk into the woods.');await idle();DM.fn.json=old;const cb=c.combat,e=cb&&cb.enc;
  const pop=document.querySelector('#ddpop');const a={e,foes:cb&&cb.foes.map(f=>f.key),pop:pop?pop.innerText:'',L:lines(i,/Encounter|Combat begins/),p0:PROMPTS[0]||'',p1:PROMPTS.slice(1).join('\n')};popClose({now:true});return a});
ck(r.e&&r.e.diff==='hard'&&r.e.n===4&&r.e.L===3&&r.foes.length===r.e.keys.length&&r.foes.every(k=>['goblin','hobgoblin','bugbear','wolf','worg'].includes(k))&&r.e.adj>=r.e.lo&&r.e.adj<=r.e.hi,'The Dungeon Master asks for a hard goblin fight: the app picks '+(r.foes||[]).join(', ')+' for 4 heroes of level 3 (its eight goblins are ignored)',JSON.stringify(r.e),'dm');
ck(/Encounter/.test(r.pop)&&/Hard/.test(r.pop)&&/adjusted XP/.test(r.pop)&&r.L.some(t=>/^Encounter \(chosen by the app\): Hard fight for 4 heroes of level 3/.test(t)),'An encounter summary opens before the fight (and goes into the log)',r.pop.slice(0,400)+' | '+r.L.join(' | '),'dm');
ck(/Never choose the enemies yourself: give the fight’s "difficulty"/.test(r.p0)&&/"difficulty":"medium","theme":"goblins"/.test(r.p0)&&!/Choose enemies ONLY/.test(r.p0)&&/ENCOUNTER \(chosen by the app; never add or change enemies\)/.test(r.p1),'The Dungeon Master is told to give only a difficulty and a theme, and during the fight what the app chose',r.p0.slice(0,200),'dm');

/* ===== 3. XP by challenge rating, shared by the living heroes ===== */
r=await E(async()=>{const c=DM.cur,cb=c.combat;const xp0=pbIds(c).map(id=>pbSt(c,id).xp||0);pbWith(c,nm('Pip'),()=>{c.state.hp=0;c.state.death={s:0,f:3,stable:false,dead:true}});
  cb.foes.forEach(f=>{f.status='dead';f.hp=0});const i=LL();cbFinish(c,'victory');await idle();popClose({now:true});
  const want=cb.foes.reduce((a,f)=>a+MON[f.key].xp,0);return {L:lines(i,/XP/),want,d:pbIds(c).map((id,k)=>(pbSt(c,id).xp||0)-xp0[k]),names:pbIds(c).map(id=>pbName(c,id))}});
const share=Math.floor(r.want/3);
ck(r.L.some(t=>new RegExp('XP by enemy: .*= '+r.want+' XP, '+share+' for each living hero').test(t))&&r.d.filter(x=>x===share).length===3&&r.d[r.names.indexOf('Pip')]===0,'XP: each defeated enemy gives its challenge rating’s XP ('+r.want+' in all); the three living heroes get '+share+' each, the dead hero none',r.L.join(' | ')+' '+JSON.stringify(r.d),'xp');
await E(()=>{const c=DM.cur;pbWith(c,nm('Pip'),()=>{c.state.hp=c.state.hpMax;c.state.death={s:0,f:0,stable:false,dead:false}})});

/* ===== 4. new monsters: attacks and defences ===== */
await E(async()=>{const c=DM.cur;c.settings.difficulty='hard';await fight([{type:'owlbear'},{type:'hobgoblin'},{type:'ghoul'},{type:'berserker'},{type:'veteran'},{type:'worg'},{type:'giantspider'},{type:'animatedarmor'}]);foes(80);park();
  ['Bram','Mira','Hilda','Pip'].forEach((n,k)=>place(n,0,2+2*k));window.only=(ids)=>{DM.cur.combat.foes.forEach(f=>{if(!ids.includes(f.id))f.status='dead'})};window.heal=()=>{const c=DM.cur;pbIds(c).forEach(id=>pbWith(c,id,()=>{const s=c.state;s.hp=s.hpMax;s.cond=[];s.death={s:0,f:0,stable:false,dead:false};if(c.combat){delete c.combat.fx.gpara15}}))}});
r=await E(async()=>{const c=DM.cur,cb=c.combat;heal();foes(80);only(['e1']);foeAt('e1',1,6);pbWith(c,nm('Hilda'),()=>{c.state.hp=c.state.hpMax});const i=LL();Q(15,3,3,15,4,4,4);foeGo('e1',nm('Hilda'),'Claws','hold');await idle();
  const a={L:lines(i)};pbWith(c,nm('Hilda'),()=>{c.state.hp=2});const j=LL();Q(15,6,6,15);foeGo('e1',nm('Hilda'),'Claws','hold');await idle();a.L2=lines(j);pbWith(c,nm('Hilda'),()=>{c.state.hp=c.state.hpMax;c.state.cond=[];c.state.death={s:0,f:0,stable:false,dead:false}});return a});
ck(r.L.some(t=>/Owlbear uses Multiattack: Claws, Beak/.test(t))&&r.L.filter(t=>/Owlbear attacks .* with (Claws|Beak)/.test(t)).length===2,'Owlbear: Multiattack, claws then beak, each attack rolled by the app',r.L.join(' | '),'monsters');
ck(r.L2.some(t=>/stops its Multiattack: its target is down/.test(t))&&r.L2.filter(t=>/Owlbear attacks/.test(t)).length===1,'When its target drops, the rest of the Multiattack stops',r.L2.join(' | '),'monsters');
r=await E(async()=>{const c=DM.cur,cb=c.combat;heal();foes(80);only(['e2','e5']);foeAt('e2',1,6);foeAt('e5',1,7);const i=LL();Q(15,3,4,4);foeGo('e2',nm('Hilda'),'Longsword','hold');await idle();const a={L:lines(i)};
  only(['e2']);const j=LL();Q(15,3,6,6);cbFoeTurn(c,fo('e2'));a.x=1;fo('e2')._maR=-1;cb.plans.e2={action:'attack',attack:'Longsword',move:'hold'};foeGo('e2',nm('Hilda'),'Longsword','hold');await idle();a.L2=lines(j);
  foes(80);only(['e5']);foeAt('e5',1,7);const k=LL();Q(15,3,15,3,15,3);foeGo('e5',nm('Hilda'),'Longsword','hold');await idle();a.L3=lines(k);pbWith(c,nm('Hilda'),()=>{c.state.hp=c.state.hpMax});return a});
ck(r.L.some(t=>/Hobgoblin attacks .*Longsword.*\+ Martial Advantage \(an ally is next to you\) 2d6 \[4, 4\] = 8/.test(t)),'Hobgoblin: Martial Advantage adds 2d6 when the Veteran stands next to Hilda',r.L.join(' | '),'monsters');
ck(!r.L2.some(t=>/Martial Advantage/.test(t)),'Alone, the Hobgoblin gets no Martial Advantage',r.L2.join(' | '),'monsters');
ck(r.L3.filter(t=>/Veteran attacks .* with (Longsword|Shortsword)/.test(t)).length===3,'Veteran: two longsword attacks and a shortsword attack',r.L3.join(' | '),'monsters');
r=await E(async()=>{const c=DM.cur,cb=c.combat;heal();foes(80);only(['e3']);foeAt('e3',1,6);const i=LL();Q(15,3,3,2);foeGo('e3',nm('Hilda'),'Claws','hold');await idle();const a={L:lines(i),cond:pbSt(c,nm('Hilda')).cond.slice()};
  /* Hilda's turn ends: a new Constitution save */
  /* the ghoul holds on the way to Hilda's turn (without a plan for this round an enemy attacks by default and could paralyze her again) */
  cb.plans.e3={action:'hold',move:'hold'};
  const j=LL();await toTurn('Hilda');Q(15);cbUi('cb',{v:'end'});await idle();a.L2=lines(j,/ghoul paralysis/);a.cond2=pbSt(c,nm('Hilda')).cond.slice();
  /* Mira is an elf */
  const k=LL();Q(15,3,3);foeAt('e3',1,4);foeGo('e3',nm('Mira'),'Claws','hold');await idle();a.L3=lines(k);a.mc=pbSt(c,nm('Mira')).cond.slice();return a});
ck(r.L.some(t=>/Ghoul attacks .*Claws.*Constitution save \(Claws\): d20 \[2\].*FAILURE: Hilda is PARALYZED/.test(t))&&r.cond.includes('paralyzed'),'Ghoul claws: Hilda fails her Constitution save (2) and is paralyzed',r.L.join(' | '),'monsters');
ck(r.L2.some(t=>/End of Hilda’s turn, ghoul paralysis: .*\[15\].*SUCCESS. The paralysis ends/.test(t))&&!r.cond2.includes('paralyzed'),'At the end of her turn she saves again (15) and the paralysis ends',r.L2.join(' | '),'monsters');
ck(r.L3.some(t=>/Mira is an elf: the ghoul’s paralysis does not work/.test(t))&&!r.mc.includes('paralyzed'),'Mira is an elf: immune to the ghoul’s paralysis',r.L3.join(' | '),'monsters');
r=await E(async()=>{const c=DM.cur,cb=c.combat;heal();foes(80);only(['e4','e6','e7','e8']);foeAt('e4',1,6);foeAt('e6',1,8);foeAt('e7',1,9);foeAt('e8',5,0);
  const i=LL();Q(8,9);foeGo('e4',nm('Hilda'),'Greataxe','hold');await idle();const a={L:lines(i,/Berserker attacks/)};
  /* the worg and the spider act during the turns before Bram's: without a plan for this round an enemy attacks by default,
     so they hold, and they go back to their squares before their own test */
  ['e6','e7','e8'].forEach(id=>{cb.plans[id]={action:'hold',move:'hold'}});
  await toTurn('Bram');Object.assign(cb.pc,cbFresh(c));place('Bram',0,6);foeAt('e6',3,7);foeAt('e7',5,4);foeAt('e8',5,0);const j=LL();Q(5,6,3,3);cbAttack(c,c.character.attacks[0].name,'e4','normal','action');a.L2=lines(j,/You attack Berserker/);
  place('Pip',4,6);/* next to both the worg and the spider (they are Large: 2 by 2 squares) */
  const k=LL();Q(15,3,3,2);foeGo('e6',nm('Pip'),'Bite','hold');await idle();a.L3=lines(k);a.pip=pbSt(c,nm('Pip')).cond.slice();
  /* the worg's bite left Pip hurt; random level-up HP could let the 18-damage bite drop him before the poison save: give him a cushion. The first die (1) keeps the web from recharging */
  pbWith(c,nm('Pip'),()=>{c.state.hp=c.state.hpMax;c.state.temp=30});
  const l=LL();Q(1,15,15,4,1);foeGo('e7',nm('Pip'),'Bite','hold');await idle();a.L4=lines(l);
  a.t=cbFoeDamage(c,fo('e8'),10,'poison',{byPc:true});a.hp8=fo('e8').hp;pbWith(c,nm('Pip'),()=>{c.state.cond=[];c.state.hp=c.state.hpMax;c.state.temp=0});return a});
ck(r.L.some(t=>/with advantage \(Reckless\) \[8, 9\]/.test(t))&&r.L2.some(t=>/with advantage \(it attacks recklessly\)/.test(t)),'Berserker: Reckless gives advantage to its attacks and to attacks against it',r.L.join(' | ')+' || '+r.L2.join(' | '),'monsters');
ck(r.L3.some(t=>/Worg attacks .*Bite.*Strength save.*FAILURE.*knocked prone/.test(t))&&r.pip.includes('prone'),'Worg: its bite knocks Pip prone (Strength save DC 13)',r.L3.join(' | '),'monsters');
ck(r.L4.some(t=>/Giant spider attacks .*Bite.*Constitution save.*Poison 2d8/.test(t)),'Giant spider: bite plus 2d8 poison (Constitution save, half on a success)',r.L4.join(' | '),'monsters');
ck(/immune to poison/.test(r.t)&&r.hp8===80,'Animated armor is immune to poison',r.t,'monsters');
r=await E(()=>({ea:MON.gianteagle.fly,size:[F2_SIZE.ogre,F2_SIZE.owlbear,F2_SIZE.hobgoblin||'Medium'],xp:F15_NEW.map(k=>MON[k].cr+':'+MON[k].xp),art:F15_NEW.every(k=>monHasArt(k)),pp:F15_NEW.every(k=>F2_PP[k]>0)}));
const xpOk=r.xp.every(x=>({'1/4':50,'1/2':100,'1':200,'2':450,'3':700})[x.split(':')[0]]===+x.split(':')[1]);
ck(r.ea===80&&r.size.join()==='Large,Large,Medium'&&xpOk&&r.art&&r.pp,'All 19 new monsters: XP matches their challenge rating, each has a token and passive Perception; sizes and fliers set (giant eagle flies 80 ft)',JSON.stringify(r),'monsters');

/* ===== 5. four heroes against eight enemies, all on Auto with rules ===== */
r=await E(async()=>{const c=DM.cur;if(c.combat){c.combat.foes.forEach(f=>{f.status='dead'});cbFinish(c,'victory');await idle();popClose({now:true})}
  pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax;s.cond=[];s.death={s:0,f:0,stable:false,dead:false}});c.party.members.forEach(m=>m.control='manual');pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hpBase0=s.hpMax;s.hpMax=s.hp=300});
  PLAN=null;const spec=f15Build(c,{difficulty:'deadly',theme:'bandits'},{n:4,L:3});spec.enemies=[{type:'bandit'},{type:'bandit'},{type:'thug'},{type:'thug'},{type:'scout'},{type:'scout'},{type:'bandit'},{type:'banditcaptain'}];
  const i=LL();window.DBG={liv:pbLiving(c).length,ended:c.ended,comb:!!c.combat,pend:c.pending&&c.pending.kind};cbBegin(c,spec);await idle();popClose({now:true});const cb=c.combat;if(!cb)return {dbg:window.DBG,L:lines(i)};const a={n:cb.foes.length,order:cb.order.length,init:lines(i,/Initiative/)[0]||''};c.party.members.forEach(m=>m.control='auto_rules');
  const acted={},tg={};for(let g=0;g<400&&c.combat&&c.combat.round<4;g++){const cb2=c.combat;if(cb2.prompt){cbUi('cbno',{});await idle();continue}if(cb2.cur==='pc'&&!cb2.autoHold){cbUi('cb',{v:'end'});await idle();continue}if(cb2.autoHold){pbAutoGo(c,false);await idle();continue}pbRun(c);await idle();await W(5)}
  const L=lines(i);cb.foes.forEach(f=>{acted[f.name]=L.some(t=>t.startsWith(f.name+' ')||t.includes(f.name+' attacks')||t.includes(f.name+' moves'))});
  L.filter(t=>/^(Bram|Mira|Hilda|Pip|You) .*attack|You attack|casts? /.test(t)).forEach(t=>{const m=t.match(/attack (\w+( \w+)?( \d)?) with/);if(m)tg[m[1]]=(tg[m[1]]||0)+1});
  a.round=c.combat?c.combat.round:'over';pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hpMax=s.hpBase0;s.hp=Math.min(s.hp,s.hpMax)||s.hpMax;delete s.hpBase0});a.acted=acted;a.tg=tg;c.party.members.forEach(m=>m.control='manual');return a});
ck(r.n===8&&r.order===12&&/Turn order: .*(→.*){11}/.test(r.init),'4 heroes against 8 enemies: initiative for all 12, one turn order',r.init.slice(0,500),'group');
ck(Object.values(r.acted).filter(Boolean).length>=6,'Over three rounds on Auto, the enemies act in turn ('+Object.values(r.acted).filter(Boolean).length+' of 8 seen acting) and the heroes pick targets ('+JSON.stringify(r.tg)+')',JSON.stringify(r),'group');

/* ===== 6. close and reopen mid-fight ===== */
r=await E(async()=>{const c=DM.cur;pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax;s.cond=[];s.death={s:0,f:0,stable:false,dead:false}});if(!c.combat){const s=f15Build(c,{difficulty:'hard',theme:'beasts'},{n:4,L:3});cbBegin(c,s);await idle();popClose({now:true})}
  const cb=c.combat;cb.foes[0].fx.x=1;dmSave();return JSON.stringify({enc:cb.enc,foes:cb.foes.map(f=>[f.key,f.hp,f.x,f.y]),order:cb.order.map(o=>o.id)})});
const snap=r;
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(200);
r=await E(()=>{const c=DM.cur,cb=c.combat;return {s:JSON.stringify({enc:cb.enc,foes:cb.foes.map(f=>[f.key,f.hp,f.x,f.y]),order:cb.order.map(o=>o.id)}),dm:/ENCOUNTER \(chosen by the app/.test(pbCb(c)?pbStateText(c):cbStateText(c))}});
ck(r.s===snap&&r.dm,'Close and reopen mid-fight: the enemies, the turn order and the encounter summary come back; the Dungeon Master still sees it',r.s===snap?'':snap.slice(0,400)+'\n       '+r.s.slice(0,400),'save');
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');
await b.close();process.exit(bad?1:0);
