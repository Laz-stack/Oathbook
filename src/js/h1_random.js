/* ===== RANDOMIZER: picks only legal choices, using the same lists and rules the steps use ===== */
const RND={keep:true,locks:{},working:false,shown:false,msg:''};
function rndInt(n){
  try{const a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;let x;do{crypto.getRandomValues(a);x=a[0]}while(x>=lim);return x%n}
  catch(e){return Math.floor(Math.random()*n)}
}
const rndPick=a=>a[rndInt(a.length)];
function rndShuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=rndInt(i+1);const t=b[i];b[i]=b[j];b[j]=t}return b}

function rndFixLangs(){
  const r=R();if(!r)return;
  const seen=new Set(r.langs);
  S.raceLangs=S.raceLangs.slice(0,r.extraLangs||0);
  for(let i=0;i<(r.extraLangs||0);i++){const l=S.raceLangs[i];if(l&&seen.has(l))S.raceLangs[i]='';else if(l)seen.add(l)}
  for(let i=0;i<2;i++){const l=S.bgLangs[i];if(l&&seen.has(l))S.bgLangs[i]='';else if(l)seen.add(l)}
}
/* each function: force=true re-rolls the whole step; force=false only fills what is missing */
function rndRace(force){
  if(force||!S.race){S.race=rndPick(Object.keys(RACES));resetRace()}
  const r=R();
  if(r.pick){const pool=ABIL.filter(a=>a!=='cha'&&!S.asiPick.includes(a));while(S.asiPick.length<2&&pool.length)S.asiPick.push(pool.splice(rndInt(pool.length),1)[0])}
  if(r.dragon&&!S.dragon)S.dragon=rndPick(Object.keys(DRAGON));
  if(r.cantrip&&!S.raceCantrip)S.raceCantrip=rndPick(WIZC.filter(c=>!S.cantrips.includes(c)));
  rndFixLangs();
  for(let i=0;i<(r.extraLangs||0);i++)if(!S.raceLangs[i]){const o=langOpts('');if(o.length)S.raceLangs[i]=rndPick(o)}
  if(r.tool&&!S.raceTool[0])S.raceTool[0]=rndPick(["Smith's tools","Brewer's supplies","Mason's tools"].filter(t=>!S.clsTools.includes(t)));
}
function rndClass(force){
  if(force||!S.cls){S.cls=rndPick(Object.keys(CLASSES));resetClass()}
  const k=K();
  if(k.style&&!S.fstyle)S.fstyle=rndPick(Object.keys(STYLES));
  if(S.cls==='sorcerer'&&!S.sdragon)S.sdragon=rndPick(Object.keys(DRAGON));
  if(k.toolPick)for(let i=0;i<k.toolPick.n;i++)if(!S.clsTools[i])S.clsTools[i]=rndPick(k.toolPick.list.filter(t=>!S.clsTools.includes(t)&&!S.raceTool.includes(t)));
}
function rndBg(force){
  if(force||!S.bg){S.bg=rndPick(Object.keys(BGS).filter(k=>k!=='custom'));if(force)S.bgLangs=[]}
  const b=B();
  rndFixLangs();
  for(let i=0;i<b.langs;i++)if(!S.bgLangs[i]){const o=langOpts('');if(o.length)S.bgLangs[i]=rndPick(o)}
  if(S.bg==='custom'){
    if(!S.bgName.trim())S.bgName=rndPick(['Wanderer','Sailor','Guild Clerk','Hermit','Caravan Guard','Village Healer']);
    const fx=R()?R().skills:[];
    while(S.bgSkills.length<2){const o=SKILLS.map(s=>s[0]).filter(s=>!fx.includes(s)&&!S.bgSkills.includes(s));if(!o.length)break;S.bgSkills.push(rndPick(o))}
  }
}
function rndAbilities(force){
  if(!force&&S.mode==='pb'&&pbSpent()>0)return;           /* a real point-buy build stays */
  if(force||S.mode==='pb'){S.mode='std';S.std={}}
  const have=ABIL.map(a=>S.std[a]).filter(v=>v!=null);
  const rest=rndShuffle(STD.filter(v=>!have.includes(v)));
  ABIL.forEach(a=>{if(S.std[a]==null)S.std[a]=rest.pop()});
}
function rndSkills(force){
  sanitize();
  const k=K(),r=R();if(!k||!r)return;
  if(force){S.clsSkills=[];S.extraSkills=[];S.expertise=[]}
  const fx=fixedSkills();
  while(S.clsSkills.length<k.skillN){
    let o=k.skillList.filter(s=>!fx.includes(s)&&!S.clsSkills.includes(s)&&!S.extraSkills.includes(s));
    if(!o.length)o=k.skillList.filter(s=>!fx.includes(s)&&!S.clsSkills.includes(s));
    if(!o.length)break;S.clsSkills.push(rndPick(o));
  }
  sanitize();   /* class picks win over a clashing half-elf pick; the extras are refilled just below */
  if(r.extraSkills)while(S.extraSkills.length<r.extraSkills){const o=SKILLS.map(s=>s[0]).filter(s=>!fx.includes(s)&&!S.clsSkills.includes(s)&&!S.extraSkills.includes(s));if(!o.length)break;S.extraSkills.push(rndPick(o))}
  if(k.expertise)while(S.expertise.length<2){const o=allSkillProfs().concat(["Thieves' tools"]).filter(s=>!S.expertise.includes(s));if(!o.length)break;S.expertise.push(rndPick(o))}
}
function rndEquip(force){
  const k=K();if(!k)return;
  if(force){S.eq={};S.pk={}}
  k.equip.forEach((g,gi)=>{
    if(S.eq[gi]==null||!g.o[S.eq[gi]])S.eq[gi]=rndInt(g.o.length);
    g.o[S.eq[gi]].i.forEach((t,ti)=>{if(t&&t.any&&!S.pk[gi+'.'+ti])S.pk[gi+'.'+ti]=rndPick(ANY[t.any]())});
  });
}
function rndSpells(force){
  const k=K();if(!k||!k.spell)return;
  sanitize();
  const sp=k.spell,c=spellCounts();
  if(force){S.cantrips=[];S.spells=[];S.prepared=[]}
  const avoid=(S.race==='elf'&&S.raceCantrip)?[S.raceCantrip]:[];
  while(S.cantrips.length<c.cantrips){const o=sp.cants.filter(x=>!S.cantrips.includes(x)&&!avoid.includes(x));if(!o.length)break;S.cantrips.push(rndPick(o))}
  const n=c.known||c.book;
  while(S.spells.length<n){const o=sp.list.filter(x=>!S.spells.includes(x));if(!o.length)break;S.spells.push(rndPick(o))}
  const pool=c.mode==='book'?S.spells:(c.mode==='prepared'?sp.list:[]);
  while(S.prepared.length<c.prepared){const o=pool.filter(x=>!S.prepared.includes(x));if(!o.length)break;S.prepared.push(rndPick(o))}
}
/* after any roll: fill anything the new choices made missing (locks protect chosen values, not empty gaps) */
function rndRepair(){
  rndRace(false);rndClass(false);rndBg(false);rndAbilities(false);sanitize();
  rndSkills(false);rndEquip(false);rndSpells(false);sanitize();
}

/* ===== STORY: AI when available, built-in lists otherwise ===== */
const RT_KEYS=['name','traits','ideals','bonds','flaws','appearance','backstory'];
const RT={
 first:{dwarf:['Brundar','Kethra','Dolgrin','Hjalma','Orsik','Vessa','Torgan','Ilda','Bromm','Sigrun'],elf:['Aelindra','Faelar','Ilyrian','Lethariel','Caelynn','Eryndor','Naelis','Sylvaren','Ithiel','Merivael'],halfling:['Merrin','Tolly','Bramwell','Posy','Corwin','Lilla','Dunstan','Wendel','Marigold','Perrin'],human:['Aldric','Maren','Cedric','Lysa','Brannock','Isolde','Garrick','Wenna','Tobias','Elara'],dragonborn:['Zharek','Ixara','Torvash','Neskra','Ghesh','Rhaxis','Vael','Kriva','Balkor','Syrrin'],gnome:['Bimble','Orryn','Zanna','Fonkin','Tiwa','Wrenzik','Nissa','Gimbal','Pipsa','Doddle'],halfelf:['Kaelen','Rowan','Sylvie','Daveth','Elowen','Joren','Maelis','Corin','Tamsin','Evander'],halforc:['Grosh','Mogra','Dorn','Urzul','Shelka','Thokk','Brakka','Yurg','Gorrim','Hulda'],tiefling:['Veyra','Zadrian','Lucien','Calanthe','Moros','Isarel','Taurin','Mirelle','Sorrow','Kestrel']},
 last:{dwarf:['Ironvein','Stoneback','Deepdelver','Coalbeard','Anvilhand','Rockhammer'],elf:['Moonwhisper','Silverleaf','Dawnstrider','Starbloom','Nightbreeze','Goldenbough'],halfling:['Goodbarrel','Underbough','Tealeaf','Brushgather','Hollowbrook','Greenbottle'],human:['Hawthorne','Blackwood','Ashford','Stormgate','Marsh','Thatcher'],dragonborn:['Kelmorak','Draxthyr','Vornaal','Ishkandar','Emberclaw','Ashscale'],gnome:['Cogspinner','Thistlewhistle','Brightgear','Fiddlesprocket','Tumblewick','Quillspark'],halfelf:['Willowmere','Fairweather','Greywater','Dawnhollow','Stagbrook','Ravenwood'],halforc:['Ironjaw','Redtusk','Stonefist','Gravelvoice','Blackfang','Oakbreaker'],tiefling:['Ashgrave','Nightbloom','Emberveil','Duskmantle','Cinderfell','Hollowrose']},
 cls:{barbarian:'I would rather face a storm head-on than wait for it to pass.',bard:'I turn every hardship into a story, and every story into a song.',cleric:'I speak gently, but I do not bend on matters of faith.',druid:'I listen to the wind and the roots before I listen to people.',fighter:'I judge others by how they stand when things go wrong.',monk:'I find calm in discipline, and strength in patience.',paladin:'I hold myself to a higher standard than anyone holds me.',ranger:'I would rather camp under the stars than sleep in a crowded inn.',rogue:'I notice exits, locks and liars before I notice anything else.',sorcerer:'My power surprises me as much as it surprises anyone else.',warlock:'I keep my bargains, and I never say whom I made them with.',wizard:'I cannot walk past a locked door or an unread book.'},
 traits:['I speak plainly and expect others to do the same.','I collect small keepsakes from every place I visit.','I laugh easily, even when I should not.','I never forget a kindness, or a slight.','I am slow to trust but fiercely loyal once I do.','I always have a plan, and a second plan.','I treat every stranger as a friend I have not met yet.','I keep my promises, even the foolish ones.','I stay calm when everyone else panics.','I hum old songs when I am nervous.'],
 ideals:['Tradition. The old ways have kept us alive, and I will not abandon them.','Freedom. No chain, crown or creed should bind the free.','Charity. I help those in need, whatever it costs me.','Knowledge. Understanding the world is the surest road to peace.','Honor. I do what is right, even when no one is watching.','Glory. I will earn a name that outlives me.','Community. We rise or fall together.','Redemption. Every wrong can be answered with a better deed.'],
 acIdeals:['Faith. I trust my deity to guide me; doubt is a test, not a defeat.','Service. The temple taught me that a life is measured by whom it helps.'],
 bonds:['I owe my life to someone I have not yet repaid.','I carry a keepsake from home and mean to see it returned.','A rival wronged my family, and I have not forgotten.','I protect a younger sibling who does not know where I am.','I swore an oath to a dying friend and mean to keep it.','I seek the one who taught me my craft and then vanished.','The village I came from needs me, though it does not know it.'],
 acBonds:['I would risk everything to recover a relic of my faith that was lost.','The temple that raised me is in danger, and I will defend it.'],
 flaws:['I judge too quickly and apologize too slowly.','I cannot turn down a dare.','I hoard secrets, even from friends.','I trust authority more than I should.','I speak before I think.','Pride keeps me from asking for help.','I take risks that endanger others.','I hold a grudge for years.'],
 acFlaws:['I am quick to anger when my faith or my friends are mocked.'],
 build:['lean','stocky','tall and broad','slight','wiry','sturdy'],hair:['black','chestnut','silver-streaked','copper','braided white','close-cropped brown','dark and unruly'],eyes:['grey','amber','green','deep brown','pale blue','hazel'],
 mark:['a scar across one eyebrow','ink-stained fingers','a worn travelling cloak','a chipped tooth','a faded tattoo on one forearm','a small silver ring on a cord'],
 home:{dwarf:'in a hall carved deep into the mountain, where the forge was never allowed to cool',elf:'among old trees, where songs outlast the people who sing them',halfling:'in a quiet hillside village with a full pantry and a long memory',human:'in a busy market town where every road led somewhere else',dragonborn:'in a proud clan that counted honor before coin',gnome:'in a crowded workshop town full of half-finished inventions',halfelf:'between two worlds, never quite at home in either',halforc:'in a rough border camp where strength earned respect and kindness earned suspicion',tiefling:'in the poorer streets of a city that never quite trusted them'},
 call:{barbarian:'A fury they could not explain led them to the wild frontier.',bard:'A traveling troupe taught them that a good tale opens more doors than a sword.',cleric:'A vision in a quiet hour called them to serve something greater.',druid:'The wild places raised them, and they swore to guard them.',fighter:'Years of drill and hard lessons made steel their native language.',monk:'Long years of discipline in a remote cloister shaped body and mind.',paladin:'An oath sworn on a dark night bound them to a higher cause.',ranger:'Long days alone on the trails taught them to read the land like a book.',rogue:'Hard streets taught them that quick hands and a quiet step are worth more than a name.',sorcerer:'A strange power woke in them one night, and nothing has been quiet since.',warlock:'A desperate bargain, made in a moment of need, still echoes in their dreams.',wizard:'A battered book, found by chance, began a lifelong hunger for the arcane.'},
 bgLine:{acolyte:'Years of service in a temple gave them patience, ritual, and a deep sense of what belief costs.',custom:'A life outside the great halls taught them to trust their own judgement.'},
 event:['Then word came of a danger no one else would face.','Then a stranger arrived with a map and a warning.','Then home was lost, and the road was all that remained.','Then an old debt came due.'],
 hook:['Now they walk the road, looking for a reason worth the risk.','Now they seek allies, and answers.','Now they take any task that might set things right.','Now they travel under a new name, hoping to earn it.']
};
function rndFallback(force){
  const r=R(),k=K(),rid=S.race,cid=S.cls,ac=S.bg==='acolyte';
  const name=rndPick(RT.first[rid])+' '+rndPick(RT.last[rid]);
  const who=(!force&&S.d.name.trim())||name;
  const raceWord=r.name.replace(/\s*\(.*\)/,'').toLowerCase();
  const t2=rndPick(RT.traits);
  return {name,
    traits:RT.cls[cid]+' '+t2,
    ideals:rndPick(ac?RT.ideals.concat(RT.acIdeals):RT.ideals),
    bonds:rndPick(ac?RT.bonds.concat(RT.acBonds):RT.bonds),
    flaws:rndPick(ac?RT.flaws.concat(RT.acFlaws):RT.flaws),
    appearance:'A '+rndPick(RT.build)+' '+raceWord+' with '+rndPick(RT.hair)+' hair and '+rndPick(RT.eyes)+' eyes, marked by '+rndPick(RT.mark)+'.',
    backstory:who+' grew up '+RT.home[rid]+'. '+RT.call[cid]+'\n\n'+RT.bgLine[ac?'acolyte':'custom']+' '+rndPick(RT.event)+' '+rndPick(RT.hook)};
}
function rndPrompt(){
  return AI_RULES+'\nTask: write the story entries for this randomly generated character.\n- "name": if the brief already has a name, return that same name. Otherwise invent a fitting fantasy name for the character\'s race (a given name and, where it suits the race, a family or clan name).\n- "traits": two short personality traits, first person.\n- "ideals", "bonds", "flaws": one short first-person sentence each, at most 35 words.\n- "appearance": one or two short sentences, at most 40 words.\n- "backstory": two short paragraphs, about 120 to 160 words in total, third person, plain text.\nPlain text only, no markdown.\nReply with ONLY a JSON object with the keys name, traits, ideals, bonds, flaws, appearance, backstory.\n\nCharacter brief:\n'+aiBrief();
}
async function rndStory(force){
  if(!R()||!K()||RND.working||AI.busy)return;
  if(force||!S.d.alignment)S.d.alignment=rndPick(ALIGN);
  RND.working=true;RND.msg='';AI.pending={};
  let map=null,how='built-in',stopped=false;
  if(AI.fn){
    AI.busy=true;AI.ctl=new AbortController();renderAI();renderChrome();
    try{map=await AI.fn.json(rndPrompt(),{signal:AI.ctl.signal,cache:false});how='ai'}
    catch(e){if(e&&e.code==='cancelled')stopped=true;else aiFail(e)}
    AI.busy=false;AI.ctl=null;
  }
  if(!map||typeof map!=='object'){map=null;if(!stopped){map=rndFallback(force);how='built-in'}}
  if(map){
    const out={};
    RT_KEYS.forEach(k=>{if(typeof map[k]==='string'&&map[k].trim()&&(force||!S.d[k].trim()))out[k]=map[k]});
    if(Object.keys(out).length)aiApply(out);
    RND.msg=(how==='ai'?'The AI helper wrote the story.':'The AI helper was not available, so I used the built-in name and trait lists.')+' You can edit or re-roll anything.';
    AI.msg='';
  }else RND.msg='Story writing was stopped. Your mechanics are kept.';
  RND.working=false;
  const al=document.getElementById('name');if(al)al.value=S.d.name;
  renderAI();renderChrome();
  if(S.view==='create'&&S.step===7)render();
}

/* ===== BUTTON ACTIONS ===== */
async function rndAll(){
  if(RND.working||AI.busy)return;
  const keep=RND.keep,L=i=>!!RND.locks[i];
  if(!L(0))rndRace(!keep);
  if(!L(1))rndClass(!keep);
  if(!L(2))rndBg(!keep);
  if(!L(3))rndAbilities(!keep);
  sanitize();
  if(!L(4))rndSkills(!keep);
  if(!L(5))rndEquip(!keep);
  if(!L(6))rndSpells(!keep);
  rndRepair();
  RND.shown=true;RND.msg='';render();
  if(!L(7))await rndStory(!keep);
}
async function rndStepOne(i){
  if(RND.working||AI.busy||RND.locks[i])return;
  const fns=[()=>rndRace(true),()=>rndClass(true),()=>rndBg(true),()=>rndAbilities(true),()=>rndSkills(true),()=>rndEquip(true),()=>rndSpells(true)];
  RND.shown=true;RND.msg='';
  if(i<7){
    if(i===4||i===5||i===6){if(!R())rndRace(false);if(!B())rndBg(false);if(!K())rndClass(false)}
    fns[i]();rndRepair();render();
  }else{
    if(!R()||!K()){rndRace(false);rndClass(false);rndBg(false);rndAbilities(false);rndRepair()}
    render();await rndStory(true);
  }
}
function rndAct(a,ds){
  if(a==='rndall')rndAll();
  else if(a==='rndstep')rndStepOne(+ds.s);
  else if(a==='rndlock'){const i=+ds.s;RND.locks[i]=!RND.locks[i];render()}
  else if(a==='rndkeep'){RND.keep=!RND.keep;renderChrome()}
  else if(a==='rndhide'){RND.shown=false;renderChrome()}
  else if(a==='rndunlock'){RND.locks={};render()}
}
