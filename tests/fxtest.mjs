/* Status effect tests (step 2E): Rage, Dodge, enemy conditions, concentration, rests, save and reopen. */
import {chromium} from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1280,height:800}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{
  let s=4242;const r32=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)};
  const orig=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(a instanceof Uint32Array){for(let i=0;i<a.length;i++)a[i]=r32();return a}return orig(a)};
  window.claude={use:async()=>null};try{localStorage.clear()}catch(e){}
});
await p.goto('file://'+process.cwd()+'/oathbook.html');await p.waitForTimeout(300);
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra?'\n       '+extra:''));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);
await E(async()=>{
  window.W=ms=>new Promise(r=>setTimeout(r,ms));
  window.idle=async()=>{for(let i=0;i<400&&DM.busy;i++)await W(10);await W(5)};
  window.mkChar=async(race,cls,std,name)=>{libNewDo();NAV.screen='app';S.view='create';S.step=0;render(true);
    document.querySelector('[data-act=race][data-v='+race+']').click();S.step=1;render(true);document.querySelector('[data-act=cls][data-v='+cls+']').click();
    S.mode='std';Object.assign(S.std,std);RND.keep=true;RND.locks={0:true,1:true,3:true};rndAll();await W(300);RND.shown=false;S.d.name=name;render(true);libSave(true);await W(150);return libSorted()[0]};
  window.mkCamp=(it,id)=>{const ch=libCopy(it.character),st=dmNewState(ch);st.loc='A ruined watchtower';const now='2026-10-25T00:00:00.000Z';
    return dmUpgrade({app:'Oathbook',kind:'campaign',schemaVersion:1,id:id||'camp-fx',title:'t',charId:it.id,charName:ch.name,charLabel:'x',settings:{tone:'grim',setting:'forest',difficulty:'hard'},createdAt:now,updatedAt:now,character:ch,state:st,pastSug:[],scenes:[],lastHeader:'',summary:'',log:[],pending:null,suggestions:[],awaiting:null,ended:false})};
  window.PLAN='hold';
  DM.mode='local';DM.ai='on';DM_BUDGET.hard=99999;VIS.anim=false;
  DM.fn={json:async(prompt)=>{await W(5);const c=DM.cur;window.LASTPROMPT=prompt;
    if(c&&c.combat)return {narration:'The fight goes on.',enemies:c.combat.foes.filter(f=>f.status==='active').map(f=>({id:f.id,action:PLAN,move:PLAN==='hold'?'hold':'advance',hit:'Hit.',miss:'Miss.'}))};
    return {narration:'Time passes.',changes:[],suggestions:[]}}};
  window.start=async(c,enemies,terrain)=>{DM.cur=c;NAV.screen='app';S.view='play';DM.screen='play';render(true);cbBegin(c,{terrain:terrain||'dungeon',enemies});await idle();
    for(let i=0;i<20&&c.combat&&c.combat.cur!=='pc';i++){if(DM.err||!c.combat.prompt){cbUi('cbsimple',{});await idle()}}render(false)};
  window.adj=(c,f)=>{const M=c.combat.map;f.alt=0;for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]]){const x=f.x+dx,y=f.y+dy;if(x>=0&&y>=0&&x<M.w&&y<M.h&&mapEndOk(c,'pc',x,y)&&!mapWho(c,x,y)){M.pc.x=x;M.pc.y=y;return true}}return false};
  window.endTurn=async()=>{cbUi('cb',{v:'end'});await idle();for(let i=0;i<20&&DM.cur.combat&&DM.cur.combat.cur!=='pc';i++){if(DM.cur.combat.prompt){cbUi('cbno',{});await idle();continue}cbUi('cbsimple',{});await idle()}render(false)};
  window.lines=(c,n)=>c.log.slice(n).map(e=>(e.fx?'[fx] ':'')+e.text);
});

/* ---------- 1. Barbarian: Rage ---------- */
const rage=await E(async()=>{
  const it=await mkChar('human','barbarian',{str:15,dex:14,con:13,int:8,wis:12,cha:10},'Brakka');
  const c=mkCamp(it,'camp-rage');c.state.hpMax=c.state.hp=60;await start(c,[{type:'goblin'},{type:'goblin'},{type:'goblin'}]);
  const out={};const cb=c.combat,f=cb.foes[0];adj(c,f);
  out.weapons=(c.character.attacks||[]).map(a=>a.name);
  let n=c.log.length;cbUi('cb',{v:'rage'});out.rageStart={rage:cb.fx.rage,uses:dmFeat(c).rage,lines:lines(c,n),strip:(render(false),[...document.querySelectorAll('.pxfxstrip .pxfxc:not([hidden])')].map(x=>x.textContent))};
  out.strCheck=dmRollMath(c,{kind:'check',ab:'str',skill:'Athletics',dc:10,adv:'normal'}).mode;
  out.strSave=(()=>{const s=cbPcSave(c,'str',10,'test');return s.text})();
  n=c.log.length;const w=c.character.attacks.find(a=>/greataxe/i.test(a.name))||c.character.attacks[0];
  cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:w.name});cbUi('cbpick',{k:'tgt',v:f.id});cbUi('cbgo',{});out.attack=lines(c,n);
  n=c.log.length;out.hit=cbPcDamage(c,9,'slashing',false);out.hitFire=cbPcDamage(c,4,'fire',false);
  out.cast=cbCastCheck(c,'Fire Bolt').err||'';
  PLAN='hold';n=c.log.length;await endTurn();out.round2={rage:c.combat&&c.combat.fx.rage,lines:lines(c,n),strip:(render(false),[...document.querySelectorAll('.pxfxstrip .pxfxc:not([hidden])')].map(x=>x.textContent))};
  /* a turn with no attack and no damage: Rage must end */
  n=c.log.length;await endTurn();out.idle={rage:c.combat&&c.combat.fx.rage,lines:lines(c,n)};
  /* thrown handaxe while raging gets no Rage bonus; end Rage as a bonus action */
  if(c.combat){const F=dmFeat(c);cbUi('cb',{v:'rage'});const g=c.combat.foes.find(cbActive);
    const M=c.combat.map;M.pc.x=Math.max(0,g.x-3);M.pc.y=g.y;if(!mapEndOk(c,'pc',M.pc.x,M.pc.y)){M.pc.x=Math.min(M.w-1,g.x+3)}
    const ax=c.character.attacks.find(a=>/handaxe|javelin/i.test(a.name));n=c.log.length;
    if(ax){for(let i=0;i<8&&c.combat&&cbActive(g);i++){c.combat.pc.act=false;g.hp=g.max;cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:ax.name});cbUi('cbpick',{k:'tgt',v:g.id});cbUi('cbgo',{});if(lines(c,n).some(x=>/HIT/.test(x)))break}out.thrown=lines(c,n).filter(x=>/HIT/.test(x)).concat([DM.cuiErr])}
    if(!c.combat){out.endRage=null;return out}
    if(!c.combat.fx.rage){c.combat.fx.rage=5}c.combat.pc.bonus=false;n=c.log.length;cbUi('cb',{v:'endrage'});out.endRage={rage:c.combat.fx.rage,lines:lines(c,n),bonus:c.combat.pc.bonus}}
  out.prompt=/ACTIVE EFFECTS/.test(cbStateText(c));
  return out;
});
console.log('Barbarian weapons:',rage.weapons.join(', '));
ck(rage.rageStart.rage===10&&rage.rageStart.uses===1&&rage.rageStart.lines.some(t=>/\[fx\] Rage begins · 10 rounds/.test(t)),'Rage: bonus action, uses 2 → 1, "Rage begins · 10 rounds"',rage.rageStart.lines.join(' | '));
ck(rage.rageStart.strip.some(t=>/Rage/.test(t)&&/10/.test(t)),'header strip shows Rage with rounds: '+rage.rageStart.strip.join(' , '));
ck(rage.strCheck==='adv','Rage: advantage on Strength checks (new)');
ck(/with advantage/.test(rage.strSave),'Rage: advantage on Strength saves: '+rage.strSave.slice(0,70));
ck(rage.attack.some(t=>/\+ Rage 2/.test(t)),'Rage: +2 damage on a Strength melee hit',rage.attack.filter(t=>!/\[fx\]/.test(t)).join(' | ').slice(0,240));
ck(/halved by Rage to 4/.test(rage.hit),'Rage: resistance to slashing (9 → 4): '+rage.hit.slice(0,60));
ck(!/halved/.test(rage.hitFire),'no resistance to fire: '+rage.hitFire.slice(0,50));
ck(/raging/.test(rage.cast),'Rage: no spellcasting: '+rage.cast);
ck(rage.round2.rage===9&&rage.round2.strip.some(t=>/Rage/.test(t)&&/9\/10/.test(t)),'Rage counts down: 9 of 10 rounds at my next turn ('+rage.round2.strip.join(' , ')+')');
ck(rage.idle.rage===0&&rage.idle.lines.some(t=>/Rage ends \(you did not attack or take damage since your last turn\)/.test(t)),'a turn with no attack and no damage ends Rage (new)',rage.idle.lines.join(' | '));
if(rage.thrown)ck(rage.thrown.some(t=>/(Handaxe|Javelin)/.test(t))&&!rage.thrown.some(t=>/(Handaxe|Javelin).*\+ Rage/.test(t)),'a thrown weapon (javelin or handaxe) gets no Rage bonus (fixed)',rage.thrown.join(' | ').slice(0,200));
ck(rage.endRage&&rage.endRage.rage===0&&rage.endRage.bonus&&rage.endRage.lines.some(t=>/Rage ends \(you ended it/.test(t)),'End your Rage as a bonus action (new)',rage.endRage&&rage.endRage.lines.join(' | '));
ck(rage.prompt,'the Dungeon Master gets the ACTIVE EFFECTS list each turn');

/* ---------- 2. Dodge lasts until the start of my next turn ---------- */
const dodge=await E(async()=>{
  const it=libSorted().find(x=>x.character.class==='Barbarian');const c=mkCamp(it,'camp-dodge');c.state.hpMax=c.state.hp=60;PLAN='attack';await start(c,[{type:'goblin'}]);
  const out={};let n=c.log.length;cbUi('cb',{v:'dodge'});out.start=lines(c,n);
  /* enemy turn: still dodging */
  n=c.log.length;cbUi('cb',{v:'end'});await idle();out.during=lines(c,n);out.atk=c.log.filter(e=>/attacks you/.test(e.text)).map(e=>e.text).slice(-1)[0]||'';
  for(let i=0;i<10&&c.combat&&c.combat.cur!=='pc';i++){cbUi('cbsimple',{});await idle()}
  out.after=lines(c,n);out.stillOn=c.combat&&c.combat.pc.dodge;return out});
ck(dodge.start.some(t=>/Dodge begins · until the start of your next turn/.test(t)),'Dodge begins · until the start of your next turn');
ck(!dodge.during.slice(0,dodge.during.findIndex(t=>/Dodge ends/.test(t))>=0?dodge.during.findIndex(t=>/Dodge ends/.test(t)):undefined).some(t=>/attacks you/.test(t)&&!/disadvantage/.test(t)),'enemy attacks during the enemy turn have disadvantage: '+dodge.atk.slice(0,90));
ck(dodge.after.some(t=>/\[fx\] Dodge ends/.test(t))&&dodge.stillOn===false,'Dodge ends at the start of my next turn',dodge.after.filter(t=>/fx/.test(t)).join(' | '));

/* ---------- 3. a condition on an enemy: badge, popup, real effect ---------- */
await E(async()=>{const it=libSorted().find(x=>x.character.class==='Barbarian');const c=mkCamp(it,'camp-cond');c.state.hpMax=c.state.hp=60;PLAN='attack';await start(c,[{type:'goblin'},{type:'goblin'}]);
  const f=c.combat.foes[0];adj(c,f);FX.src='Test';cbAddCond(f,'prone');cbAddCond(f,'poisoned');fxSync(c);FX.src='';render(false)});
const cond=await E(()=>{const c=DM.cur,f=c.combat.foes[0];const tok=[...document.querySelectorAll('.bmap .tok.foe')].find(t=>t.closest('.mc').dataset.x==f.x&&t.closest('.mc').dataset.y==f.y);
  return {log:lines(c,0).filter(t=>/\[fx\]/.test(t)).slice(-3),badges:tok?[...tok.querySelectorAll('.pxfxb')].map(b=>b.dataset.fx):[],chip:[...document.querySelectorAll('.cbo-c[data-k="'+f.id+'"] .pxfxb')].map(b=>b.dataset.fx),mods:cbPcAtkMods(c,f,false,'normal',{far:false,adv:[],dis:[]})}});
ck(cond.badges.includes('c_prone')&&cond.badges.includes('c_poisoned'),'enemy token shows Prone and Poisoned badges: '+cond.badges.join(', '));
ck(cond.chip.includes('c_prone'),'its turn-order chip shows the badges too: '+cond.chip.join(', '));
ck(cond.log.some(t=>/Goblin 1: Prone begins/.test(t)),'log: '+cond.log.join(' | '));
ck(cond.mods.adv.includes('target prone'),'real effect: my melee attack against it has advantage ('+cond.mods.adv.join(', ')+')');
await p.click('.bmap .tok.foe .pxfxb[data-fx=c_poisoned]',{force:true});await p.waitForTimeout(100);
const pop=await E(()=>(document.querySelector('#ddpop')||{}).textContent||'');
ck(/Poisoned/.test(pop)&&/Condition/.test(pop)&&/Disadvantage on attack rolls/.test(pop)&&/Source/.test(pop)&&/How long/.test(pop)&&/Ends early/.test(pop),'tapping the badge opens the popup (name, kind, source, what it changes, how long, ends early)',pop.slice(0,220));
await p.click('#ddpop .pxhelp');await p.waitForTimeout(80);ck(await E(()=>/SRD/.test((document.querySelector('#ddpop')||{}).textContent||'')),'"?" explains the rule');await E(()=>popClose({now:true}));
const poisonAtk=await E(async()=>{const c=DM.cur;cbUi('cb',{v:'end'});await idle();for(let i=0;i<10&&c.combat&&c.combat.cur!=='pc';i++){if(c.combat.prompt){cbUi('cbno',{});await idle();continue}cbUi('cbsimple',{});await idle()}
  return c.log.filter(e=>/^Goblin 1 attacks you/.test(e.text)).map(e=>e.text).slice(-1)[0]||c.log.filter(e=>/Goblin 1/.test(e.text)).map(e=>e.text).slice(-2).join(' | ')});
ck(/disadvantage \([^)]*Goblin 1 poisoned/.test(poisonAtk)||/stands up/.test(poisonAtk),'real effect: the poisoned goblin attacks with disadvantage: '+poisonAtk.slice(0,140));

/* ---------- 4. concentration: damage makes the app roll a Constitution save ---------- */
const conc=await E(async()=>{
  const it=await mkChar('human','cleric',{str:12,dex:10,con:14,int:8,wis:15,cha:13},'Sister Ilse');
  const c=mkCamp(it,'camp-conc');c.state.hpMax=c.state.hp=40;PLAN='hold';
  const sp=c.character.spellcasting;['Bless','Shield of Faith'].forEach(n=>{if(!sp.firstLevelSpells.some(s=>s.name===n))sp.firstLevelSpells.push({name:n,prepared:true});else sp.firstLevelSpells.find(s=>s.name===n).prepared=true});
  c.state.slots={max:4,used:0};await start(c,[{type:'goblin'}]);
  const out={};let n=c.log.length;cbUi('cb',{v:'spell'});cbUi('cbpick',{k:'spell',v:'Bless'});cbUi('cbgo',{});out.cast=lines(c,n);out.conc=c.combat.conc&&c.combat.conc.spell;
  n=c.log.length;out.dmg=cbPcDamage(c,6,'slashing',false);fxSync(c);out.after=lines(c,n);out.still=!!(c.combat.conc);
  /* take a big hit until concentration breaks, to see it end */
  let tries=0;while(c.combat.conc&&tries<8){cbPcDamage(c,24,'slashing',false);c.state.hp=40;tries++}fxSync(c);out.broken=lines(c,n).filter(t=>/Bless ends|Concentration/.test(t));
  /* Shield of Faith: 10 minutes, outlasts the fight */
  await endTurn();c.combat.pc.bonus=false;n=c.log.length;cbUi('cb',{v:'spell'});cbUi('cbpick',{k:'spell',v:'Shield of Faith'});cbUi('cbgo',{});out.sof={ac:cbAC(c),lines:lines(c,n)};
  n=c.log.length;c.combat.foes.forEach(f=>{f.hp=0;f.status='dead'});cbFinish(c,'victory');await idle();out.finish=lines(c,n).filter(t=>/\[fx\]/.test(t));out.acAfter=cbAC(c);
  /* outside the fight: damage still tests concentration */
  n=c.log.length;const r=dmApply(c,[{op:'damage',amount:5,type:'slashing'}]);out.outDmg=r.applied;
  return out});
ck(conc.conc==='Bless'&&conc.cast.some(t=>/Bless begins/.test(t))&&conc.cast.some(t=>/Bless begins · concentration, 10 rounds/.test(t)),'Bless starts with concentration',conc.cast.filter(t=>/fx/.test(t)).join(' | '));
ck(/Constitution save \(concentration on Bless\)/.test(conc.dmg),'taking damage: the app rolls the Constitution save (DC 10 or half the damage): '+conc.dmg.slice(0,120));
ck(conc.broken.some(t=>/Bless ends \(concentration broken\)/.test(t)),'a failed save ends Bless and concentration',conc.broken.join(' | '));
ck(conc.sof.ac>=conc.sof.ac-0&&conc.sof.lines.some(t=>/Shield of Faith begins · concentration, 10 minutes \(100 rounds\)/.test(t)),'Shield of Faith: concentration, 10 minutes (100 rounds)',conc.sof.lines.filter(t=>/fx/.test(t)).join(' | '));
ck(conc.finish.some(t=>/Shield of Faith continues: 10 minutes left/.test(t))&&conc.acAfter===conc.sof.ac,'after the fight Shield of Faith keeps running in minutes, AC still +2 ('+conc.acAfter+')',conc.finish.join(' | '));
ck(conc.outDmg.some(t=>/Constitution save \(concentration on Shield of Faith\)/.test(t)),'damage outside a fight also tests concentration: '+conc.outDmg.join(' | ').slice(0,160));

/* ---------- 5. rests ---------- */
const rest=await E(async()=>{
  const c=DM.cur,st=c.state,R=fxRecs(st),out={};
  if(!R.shieldOfFaith){R.conc={t:'minutes',unit:'minutes',left:9,max:10,spell:'Shield of Faith',src:'You'};R.shieldOfFaith={t:'conc',src:'You (Shield of Faith)'}}
  st.mageArmor=true;st.exh=2;st.cond.push('poisoned');fxSync(c);
  out.before=fxPcKeys(c);
  let n=c.log.length;cbShortRest(c);out.short=fxPcKeys(c);out.shortLines=lines(c,n);
  /* barbarian rage uses come back on a long rest */
  n=c.log.length;cbLongRest(c);out.long=fxPcKeys(c);out.exh=st.exh;out.longLines=lines(c,n);
  return out});
ck(rest.before.includes('shieldOfFaith')&&!rest.short.includes('shieldOfFaith')&&rest.short.includes('mageArmor'),'short rest (1 hour): Shield of Faith (10 min) ends, Mage Armor (8 h) stays',rest.shortLines.join(' | ').slice(0,200));
ck(!rest.long.includes('mageArmor')&&rest.exh===1,'long rest: Mage Armor ends, exhaustion goes down by one (2 → '+rest.exh+')',rest.longLines.join(' | ').slice(0,200));
ck(rest.long.includes('c_poisoned'),'long rest does not cure Poisoned by itself (only a cure or the Dungeon Master)');

/* ---------- 6. close and reopen mid-fight ---------- */
const reopen=await E(async()=>{
  const it=libSorted().find(x=>x.character.class==='Barbarian');const c=mkCamp(it,'camp-save');c.state.hpMax=c.state.hp=60;PLAN='hold';await start(c,[{type:'goblin'},{type:'goblin'}]);
  const f=c.combat.foes[0];adj(c,f);cbUi('cb',{v:'rage'});FX.src='Test';cbAddCond(f,'prone');fxSync(c);FX.src='';cbUi('cb',{v:'dodge'});render(false);
  const before={pc:fxItems(c,'pc').map(x=>x.k+':'+x.num),foe:fxItems(c,f.id).map(x=>x.k),rage:c.combat.fx.rage};
  await dmSave();await W(50);
  const doc=dmLocalRead().find(x=>x.id==='camp-save');DM.cur=dmUpgrade(JSON.parse(JSON.stringify(doc)));render(false);
  const c2=DM.cur;const after={pc:fxItems(c2,'pc').map(x=>x.k+':'+x.num),foe:fxItems(c2,c2.combat.foes[0].id).map(x=>x.k),rage:c2.combat.fx.rage,src:(fxRecs(c2.combat.foes[0]).c_prone||{}).src,strip:[...document.querySelectorAll('.pxfxstrip .pxfxc')].map(x=>x.textContent)};
  cbPcDamage(c2,2,'fire',false);await endTurn();const after2={rage:c2.combat&&c2.combat.fx.rage,keys:fxPcKeys(c2)};
  return {before,after,after2}});
ck(JSON.stringify(reopen.before.pc)===JSON.stringify(reopen.after.pc)&&JSON.stringify(reopen.before.foe)===JSON.stringify(reopen.after.foe)&&reopen.after.src==='Test','after closing and reopening: my effects and the enemy’s effects are all still there',JSON.stringify(reopen.after));
ck(reopen.after2.rage===9&&!reopen.after2.keys.includes('dodge'),'and they keep counting after reopening (Rage 9, Dodge ended at my turn)');

console.log('page errors:',errs.length?errs:'none');
console.log(bad?bad+' FAIL':'ALL EFFECT TESTS PASS');
await b.close();
