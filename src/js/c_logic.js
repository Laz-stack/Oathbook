/* ===== STATE ===== */
const S={view:'create',step:0,race:'',cls:'',bg:'',mode:'std',std:{},pb:{str:8,dex:8,con:8,int:8,wis:8,cha:8},
 asiPick:[],dragon:'',raceCantrip:'',raceLangs:[],raceTool:[],extraSkills:[],
 fstyle:'',sdragon:'',clsTools:[],clsSkills:[],expertise:[],
 bgName:'',bgFeature:'',bgSkills:[],bgLangs:[],
 eq:{},pk:{},cantrips:[],spells:[],prepared:[],look:Object.assign({},LOOK_DEF),
 d:{name:'',player:'',alignment:'',traits:'',ideals:'',bonds:'',flaws:'',appearance:'',backstory:''}};
const R=()=>RACES[S.race], K=()=>CLASSES[S.cls], B=()=>BGS[S.bg];
const mod=n=>Math.floor((n-10)/2);
const sg=n=>(n>=0?'+':'-')+Math.abs(n);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PB=2;

function baseScores(){const o={};ABIL.forEach(a=>o[a]=S.mode==='std'?S.std[a]:S.pb[a]);return o}
function pbSpent(){return ABIL.reduce((t,a)=>t+PBCOST[S.pb[a]],0)}
function finalScores(){
  const b=baseScores(),r=R(),o={};
  ABIL.forEach(a=>{const racial=(r?(r.asi[a]||0):0)+((r&&r.pick&&S.asiPick.includes(a))?1:0);const base=b[a]==null?10:b[a];o[a]={base,racial,score:base+racial,mod:mod(base+racial)}});
  return o;
}
function bgSkillList(){return S.bg==='acolyte'?BGS.acolyte.skills:(S.bg==='custom'?S.bgSkills:[])}
function fixedSkills(){const f=[];if(R())f.push(...R().skills);f.push(...bgSkillList());return f}
function allSkillProfs(){return [...new Set([...fixedSkills(),...S.clsSkills,...S.extraSkills])]}
function spellCounts(){
  const k=K();if(!k||!k.spell)return null;const sp=k.spell,m=finalScores()[sp.ab].mod;
  const prep=Math.max(1,m+1);
  return {cantrips:sp.cantrips,mode:sp.mode,known:sp.mode==='known'?sp.n:0,book:sp.mode==='book'?sp.n:0,prepared:sp.mode==='book'||sp.mode==='prepared'?prep:0};
}
/* remove picks that no longer fit after an earlier choice changed */
function sanitize(){
  const k=K(),r=R();
  const fx=fixedSkills();
  if(k)S.clsSkills=S.clsSkills.filter(s=>k.skillList.includes(s)&&!fx.includes(s)).slice(0,k.skillN);
  const ex=(r&&r.extraSkills)||0;
  S.extraSkills=S.extraSkills.filter(s=>!fx.includes(s)&&!S.clsSkills.includes(s)).slice(0,ex);
  const pr=allSkillProfs();
  S.expertise=S.expertise.filter(s=>pr.includes(s)||s==="Thieves' tools").slice(0,2);
  if(r&&r.pick)S.asiPick=S.asiPick.filter(a=>r.asi[a]===undefined).slice(0,2);
  const c=spellCounts();
  if(c){S.cantrips=S.cantrips.slice(0,c.cantrips);S.spells=S.spells.slice(0,c.known||c.book);S.prepared=S.prepared.filter(s=>c.mode==='book'?S.spells.includes(s):true).slice(0,c.prepared)}
}

/* ===== EQUIPMENT ===== */
const ANY={simple:()=>WL.filter(w=>w[1]==='S').map(w=>w[0]),martial:()=>WL.filter(w=>w[1]==='M').map(w=>w[0]),
 simpleMelee:()=>WL.filter(w=>w[1]==='S'&&w[2]==='M').map(w=>w[0]),martialMelee:()=>WL.filter(w=>w[1]==='M'&&w[2]==='M').map(w=>w[0]),instrument:()=>INSTR.map(s=>s.toLowerCase())};
function mkItem(key,qty){
  qty=qty||1;
  if(WEAP[key])return {type:'weapon',key,name:cap(key),qty};
  if(ARMOR[key])return {type:'armor',key,name:cap(key),qty};
  if(key==='shield'||key==='wooden shield')return {type:'shield',key,name:cap(key),qty};
  return {type:'gear',key,name:cap(key),qty,note:GEAR[key]||''};
}
function groupChoice(g){return S.eq[g]}
function buildInventory(){
  const k=K(),inv=[];if(!k)return inv;
  const add=(key,q)=>{const e=inv.find(x=>x.key===key);if(e)e.qty+=(q||1);else inv.push(mkItem(key,q))};
  const tok=t=>typeof t==='string'?[t,1]:(Array.isArray(t)?[t[0],t[1]]:null);
  k.fixed.forEach(t=>{const x=tok(t);add(x[0],x[1])});
  k.equip.forEach((g,gi)=>{
    const oi=S.eq[gi];if(oi==null||!g.o[oi])return;
    g.o[oi].i.forEach((t,ti)=>{
      if(t&&t.any){const p=S.pk[gi+'.'+ti];if(p)add(t.any==='instrument'?p:p,1)}
      else{const x=tok(t);add(x[0],x[1])}
    });
  });
  if(B())B().gear.forEach(t=>{const x=tok(t);add(x[0],x[1])});
  return inv;
}
function equipComplete(){
  const k=K();if(!k)return false;
  return k.equip.every((g,gi)=>{const oi=S.eq[gi];if(oi==null||!g.o[oi])return false;return g.o[oi].i.every((t,ti)=>!(t&&t.any)||!!S.pk[gi+'.'+ti])});
}

/* ===== DERIVED SHEET ===== */
function isProf(w,profs){return profs.includes(w.cat)||profs.includes(w.key)}
function derive(){
  const r=R(),k=K();if(!r||!k)return null;
  const F=finalScores(),md={};ABIL.forEach(a=>md[a]=F[a].mod);
  const profSkills=allSkillProfs();
  const skills=SKILLS.map(([n,a])=>{const p=profSkills.includes(n),e=S.expertise.includes(n);return {name:n,ab:a,prof:p,exp:e,bonus:md[a]+(p?PB:0)+(e?PB:0)}});
  const saves=ABIL.map(a=>{const p=k.saves.includes(a);return {ab:a,prof:p,bonus:md[a]+(p?PB:0)}});
  const inv=buildInventory();
  /* HP */
  const hp=Math.max(1,k.hd+md.con+(r.hpPer||0)+(S.cls==='sorcerer'?1:0));
  /* armor class */
  const armors=inv.filter(i=>i.type==='armor').map(i=>ARMOR[i.key]);
  const shield=inv.some(i=>i.type==='shield');
  const armor=armors.sort((x,y)=>y.base-x.base)[0];
  let ac,acNote='';
  if(armor){ac=armor.base+(armor.dex==='full'?md.dex:armor.dex==='max2'?Math.min(2,md.dex):0);acNote=armor.kind+' armor'}
  else if(S.cls==='barbarian'){ac=10+md.dex+md.con;acNote='Unarmored Defense'}
  else if(S.cls==='monk'&&!shield){ac=10+md.dex+md.wis;acNote='Unarmored Defense'}
  else if(S.cls==='sorcerer'){ac=13+md.dex;acNote='Draconic Resilience'}
  else{ac=10+md.dex;acNote='no armor'}
  if(shield){ac+=2;acNote+=' + shield'}
  if(armor&&S.fstyle==='Defense'){ac+=1;acNote+=' + Defense'}
  /* proficiencies */
  const armorProf=k.armor.slice();
  const weaponProf=k.weapons.concat(r.weapons||[]);
  const toolProf=[...k.tools,...S.clsTools.filter(Boolean),...S.raceTool.filter(Boolean)];
  if(S.race==='gnome')toolProf.push("Tinker's tools");
  if(S.bg==='custom'){/* custom background tools not modelled */}
  const langs=[...r.langs,...S.raceLangs.filter(Boolean),...S.bgLangs.filter(Boolean)];
  if(S.cls==='druid')langs.push('Druidic');
  if(S.cls==='rogue')langs.push("Thieves' Cant");
  if(S.cls==='sorcerer')langs.push('Draconic');
  const langsU=[...new Set(langs)];
  /* attacks */
  const attacks=[];
  const defStyle=S.fstyle;
  inv.filter(i=>i.type==='weapon').forEach(i=>{
    const w=WEAP[i.key];
    const monkW=S.cls==='monk'&&w.rng==='M'&&((w.cat==='simple'&&!/two-handed|heavy/.test(w.props))||i.key==='shortsword');
    const fin=/finesse/.test(w.props)||monkW;
    const ranged=w.rng==='R';
    let am=ranged?md.dex:fin?Math.max(md.str,md.dex):md.str;
    const prof=isProf(w,weaponProf);
    let bonus=am+(prof?PB:0)+((defStyle==='Archery'&&ranged)?2:0);
    let dm=am;let note=w.props;
    if(defStyle==='Dueling'&&!ranged&&!/two-handed|heavy/.test(w.props)){dm+=2;note=(note?note+'; ':'')+'Dueling +2 incl.'}
    attacks.push({name:i.name,bonus,dmg:w.die+(dm?sg(dm):''),type:w.dtype,note,prof});
  });
  const unarmDie=S.cls==='monk'?'1d4':null;
  const um=S.cls==='monk'?Math.max(md.str,md.dex):md.str;
  attacks.push({name:'Unarmed Strike',bonus:um+PB,dmg:unarmDie?unarmDie+(um?sg(um):''):String(Math.max(1,1+um)),type:'bludgeoning',note:S.cls==='monk'?'Martial Arts':'',prof:true});
  /* spells */
  let spell=null;
  const sp=k.spell;
  if(sp){
    const m=md[sp.ab];
    const cantrips=[...S.cantrips];
    if(S.race==='elf'&&S.raceCantrip)cantrips.push(S.raceCantrip+' (high elf)');
    if(S.race==='tiefling')cantrips.push('Thaumaturgy (tiefling)');
    const lvl1=[];
    S.spells.forEach(s=>lvl1.push({name:s,prepared:sp.mode==='known'?true:(sp.mode==='book'?S.prepared.includes(s):true),book:sp.mode==='book'}));
    if(sp.mode==='prepared')S.prepared.forEach(s=>lvl1.push({name:s,prepared:true}));
    if(sp.domain)sp.domain.forEach(s=>lvl1.push({name:s,prepared:true,domain:true}));
    spell={ab:sp.ab,dc:8+PB+m,atk:PB+m,slots:sp.slots,pact:!!sp.pact,cantrips,lvl1,mode:sp.mode};
  }else if(S.race==='elf'&&S.raceCantrip||S.race==='tiefling'){
    const m=md[S.race==='elf'?'int':'cha'];
    spell={ab:S.race==='elf'?'int':'cha',dc:8+PB+m,atk:PB+m,slots:0,cantrips:[S.race==='elf'?S.raceCantrip+' (high elf)':'Thaumaturgy (tiefling)'],lvl1:[],mode:'racial'};
  }
  /* features */
  const feats=[];
  r.traits.forEach(t=>{
    if(t[0]==='Draconic Ancestry'&&S.dragon){const d=DRAGON[S.dragon];feats.push(['Race',t[0],S.dragon+' dragon ('+d[0]+' damage).']);
      feats.push(['Race','Breath Weapon','Action: exhale in a '+(d[1]==='line'?'5 ft by 30 ft line':'15 ft cone')+'. Each creature makes a '+ABN[d[2]]+' save, DC '+(8+md.con+PB)+', taking 2d6 '+d[0]+' damage on a failure, half on a success. Once per short or long rest.']);
      feats.push(['Race','Damage Resistance','Resistance to '+d[0]+' damage.']);}
    else if(t[0]!=='Draconic Ancestry')feats.push(['Race',t[0],t[1]]);
  });
  k.feat.forEach(t=>{if(t[0]==='Dragon Ancestor'&&S.cls==='sorcerer'&&S.sdragon&&DRAGON[S.sdragon]){feats.push(['Class','Dragon Ancestor: '+S.sdragon,'Your ancestor is a '+S.sdragon.toLowerCase()+' dragon ('+DRAGON[S.sdragon][0]+' damage, used by later sorcerer features). You speak Draconic, and your proficiency bonus is doubled on Charisma checks with dragons.']);return}feats.push(['Class',t[0],t[1]])});
  if(S.fstyle)feats.push(['Class','Fighting Style: '+S.fstyle,STYLES[S.fstyle]]);
  if(S.bg==='acolyte')feats.push(['Background',BGS.acolyte.feat[0],BGS.acolyte.feat[1]]);
  if(S.bg==='custom'&&S.bgFeature)feats.push(['Background',S.bgName||'Background feature',S.bgFeature]);
  const warnings=[];
  inv.filter(i=>i.type==='armor').forEach(i=>{const a=ARMOR[i.key];if(!armorProf.includes(a.kind))warnings.push('Not proficient with '+i.name.toLowerCase()+': disadvantage on Str/Dex checks, attacks and saves, and no spellcasting.');if(a.str&&F.str.score<a.str)warnings.push(i.name+' needs Strength '+a.str+'; your speed drops by 10 ft.');if(a.stealth)warnings.push(i.name+' gives disadvantage on Stealth checks.')});
  if(inv.some(i=>i.type==='shield')&&!armorProf.includes('shields'))warnings.push('Not proficient with shields.');
  return {F,md,skills,saves,inv,hp,ac,acNote,armorProf,weaponProf,toolProf,langs:langsU,attacks,spell,feats,warnings,
    init:md.dex,speed:r.speed,passive:10+skills.find(s=>s.name==='Perception').bonus,hd:'1d'+k.hd,
    gp:B()?B().gp:0};
}

/* ===== VALIDATION ===== */
function langIncomplete(n,arr){for(let i=0;i<n;i++)if(!arr[i])return true;return false}
function stepErr(i){
  const r=R(),k=K(),b=B();
  if(i===0){
    if(!r)return 'Pick a race.';
    if(r.pick&&S.asiPick.length!==2)return 'Choose two abilities for your +1 bonuses.';
    if(r.dragon&&!S.dragon)return 'Choose a draconic ancestry.';
    if(r.cantrip&&!S.raceCantrip)return 'Choose your high elf wizard cantrip.';
    if(r.extraLangs&&langIncomplete(r.extraLangs,S.raceLangs))return 'Choose your extra language.';
    if(r.tool&&!S.raceTool[0])return 'Choose a tool proficiency.';
    return '';
  }
  if(i===1){
    if(!k)return 'Pick a class.';
    if(k.style&&!S.fstyle)return 'Choose a fighting style.';
    if(S.cls==='sorcerer'&&!S.sdragon)return 'Choose your dragon ancestor.';
    if(k.toolPick&&S.clsTools.filter(Boolean).length!==k.toolPick.n)return 'Choose '+k.toolPick.l.toLowerCase()+'.';
    return '';
  }
  if(i===2){
    if(!b)return 'Pick a background.';
    if(langIncomplete(b.langs,S.bgLangs))return 'Choose your two languages.';
    if(S.bg==='custom'){if(!S.bgName.trim())return 'Name your background.';if(S.bgSkills.length!==2)return 'Choose two skills for your background.'}
    return '';
  }
  if(i===3){
    if(S.mode==='std'){if(ABIL.some(a=>S.std[a]==null))return 'Assign every number of the standard array.';return ''}
    if(pbSpent()>27)return 'You have spent more than 27 points.';
    return '';
  }
  if(i===4){
    if(!k)return 'Pick a class first.';
    if(S.clsSkills.length!==k.skillN)return 'Choose '+k.skillN+' class skills.';
    if(r&&r.extraSkills&&S.extraSkills.length!==r.extraSkills)return 'Choose '+r.extraSkills+' extra half-elf skills.';
    if(k.expertise&&S.expertise.length!==2)return 'Choose two expertise picks.';
    return '';
  }
  if(i===5){if(!k)return 'Pick a class first.';return equipComplete()?'':'Make every equipment choice.'}
  if(i===6){
    const c=spellCounts();if(!c)return '';
    if(S.cantrips.length!==c.cantrips)return 'Choose '+c.cantrips+' cantrips.';
    if(c.mode==='known'&&S.spells.length!==c.known)return 'Choose '+c.known+' 1st-level spells.';
    if(c.mode==='book'&&S.spells.length!==c.book)return 'Choose '+c.book+' spells for your spellbook.';
    if(c.mode==='book'&&S.prepared.length!==c.prepared)return 'Prepare '+c.prepared+' spell'+(c.prepared>1?'s':'')+' from your spellbook.';
    if(c.mode==='prepared'&&S.prepared.length!==c.prepared)return 'Prepare '+c.prepared+' spell'+(c.prepared>1?'s':'')+'.';
    return '';
  }
  if(i===7)return S.d.name.trim()?'':'Give your character a name.';
  return '';
}
const STEPS=['Race','Class','Background','Abilities','Skills','Equipment','Spells','Details'];
function stepVisible(i){return i!==6||!!(K()&&K().spell)||!K()}
function allValid(){return STEPS.every((_,i)=>!stepVisible(i)||!stepErr(i))}

/* ===== EXPORT ===== */
function buildJSON(){
  const C=derive();
  const ch={app:'Oathbook',schemaVersion:1,rules:'D&D 5E SRD 5.1',exportedAt:new Date().toISOString(),
    character:{name:S.d.name.trim(),level:1,race:R().name,class:K().name,background:S.bg==='custom'?(S.bgName||'Custom'):B().name,alignment:S.d.alignment,
      abilityScores:Object.fromEntries(ABIL.map(a=>[a,{base:C.F[a].base,racialBonus:C.F[a].racial,score:C.F[a].score,modifier:C.F[a].mod}])),
      proficiencyBonus:PB,hitPointMax:C.hp,hitDice:C.hd,armorClass:C.ac,initiative:C.init,speed:C.speed,passivePerception:C.passive,
      savingThrows:Object.fromEntries(C.saves.map(s=>[s.ab,{proficient:s.prof,bonus:s.bonus}])),
      skills:Object.fromEntries(C.skills.map(s=>[s.name,{ability:s.ab,proficient:s.prof,expertise:s.exp,bonus:s.bonus}])),
      proficiencies:{armor:C.armorProf,weapons:C.weaponProf,tools:C.toolProf,languages:C.langs},
      attacks:C.attacks.map(a=>({name:a.name,attackBonus:a.bonus,damage:a.dmg+' '+a.type})),
      equipment:C.inv.map(i=>({name:i.name,quantity:i.qty,type:i.type})),currency:{gp:C.gp},
      spellcasting:C.spell?{ability:C.spell.ab,saveDC:C.spell.dc,attackBonus:C.spell.atk,firstLevelSlots:C.spell.slots,cantrips:C.spell.cantrips,firstLevelSpells:C.spell.lvl1.map(s=>({name:s.name,prepared:s.prepared}))}:null,
      features:C.feats.map(f=>({source:f[0],name:f[1],text:f[2]})),
      personality:{traits:S.d.traits,ideals:S.d.ideals,bonds:S.d.bonds,flaws:S.d.flaws,appearance:S.d.appearance,backstory:S.d.backstory},
      dragonAncestor:S.cls==='sorcerer'&&S.sdragon?S.sdragon:undefined,
      portrait:Object.assign({race:S.race,cls:S.cls,dragon:S.race==='dragonborn'?S.dragon:''},lookClean(S.look))},
    /* the picks the creator needs to reopen this character later */
    choices:JSON.parse(JSON.stringify(S,(k,v)=>(k==='view'||k==='step')?undefined:v))};
  return JSON.stringify(ch,null,2);
}
