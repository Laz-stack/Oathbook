/* ===== PARTY PHASE C, part 1: SRD item list for loot, equipment math, chemistry, dialogue rules ===== */
/* SRD 5.1 costs in gp */
const PC_WCOST={club:0.1,dagger:2,greatclub:0.2,handaxe:5,javelin:0.5,'light hammer':2,mace:5,quarterstaff:0.2,sickle:1,spear:1,'light crossbow':25,dart:0.05,shortbow:25,sling:0.1,
  battleaxe:10,flail:10,glaive:20,greataxe:30,greatsword:50,halberd:20,lance:10,longsword:15,maul:10,morningstar:15,pike:5,rapier:25,scimitar:25,shortsword:10,trident:5,'war pick':5,warhammer:15,whip:2,
  'hand crossbow':75,'heavy crossbow':50,longbow:50};
const PC_ACOST={'padded armor':5,'leather armor':10,'studded leather armor':45,'hide armor':10,'chain shirt':50,'scale mail':50,'breastplate':400,'half plate':750,'ring mail':30,'chain mail':75,'splint armor':200,'plate armor':1500};
/* adventuring gear: [display name, kind, gp, other names] */
const PC_GEAR=[
  ['Potion of healing','potion',50,['healing potion','potion of healing','potions of healing']],
  ['Potion of greater healing','potion',150,['greater healing potion']],
  ["Healer's kit",'tool',5,["healers kit","healer kit"]],
  ["Thieves' tools",'tool',25,["thieves tools","thief tools","lockpicks","lock picks"]],
  ['Arrows (20)','ammo',1,['arrows','arrow','quiver of arrows']],
  ['Crossbow bolts (20)','ammo',1,['crossbow bolts','bolts','crossbow bolt']],
  ['Sling bullets (20)','ammo',0.04,['sling bullets','sling bullet']],
  ['Hempen rope (50 feet)','gear',1,['rope','hempen rope','rope (50 ft)','50 feet of rope']],
  ['Silk rope (50 feet)','gear',10,['silk rope']],
  ['Torch','gear',0.01,['torches']],
  ['Rations (1 day)','gear',0.5,['rations','ration','trail rations']],
  ['Crowbar','gear',2,[]],['Hooded lantern','gear',5,['lantern']],['Oil (flask)','gear',0.1,['oil','flask of oil','oil flask']],
  ['Caltrops (bag of 20)','gear',1,['caltrops']],['Ball bearings (bag of 1,000)','gear',1,['ball bearings']],
  ['Antitoxin (vial)','potion',50,['antitoxin']],['Holy water (flask)','gear',25,['holy water']],["Alchemist's fire (flask)",'gear',50,["alchemists fire","alchemist fire"]],
  ['Acid (vial)','gear',25,['acid','vial of acid']],['Tinderbox','gear',0.5,[]],['Bedroll','gear',1,[]],['Blanket','gear',0.5,[]],['Waterskin','gear',0.2,[]],
  ['Backpack','gear',2,[]],['Spellbook','focus',50,[]],['Component pouch','focus',25,[]],['Arcane focus','focus',10,['crystal','orb','wand','rod','arcane focus (crystal)']],
  ['Holy symbol','focus',5,['amulet','emblem','reliquary']],['Druidic focus','focus',1,['sprig of mistletoe','totem','yew wand']],
  ["Climber's kit",'gear',25,['climbers kit']],['Grappling hook','gear',2,[]],['Manacles','gear',2,[]],['Steel mirror','gear',5,['mirror']],['Piton','gear',0.05,['pitons']],
  ['Candle','gear',0.01,['candles']],['Chalk (1 piece)','gear',0.01,['chalk']],['Ink (1 ounce bottle)','gear',10,['ink','bottle of ink']],['Parchment (one sheet)','gear',0.1,['parchment']],
  ['Map or scroll case','gear',1,['map case','scroll case']],['Hunting trap','gear',5,[]],['Lock','gear',10,[]],['Magnifying glass','gear',100,[]],['Spyglass','gear',1000,[]],
  ['Basic poison (vial)','gear',100,['poison','basic poison']],['Net','gear',1,[]],['Common clothes','gear',0.5,[]],['Fine clothes','gear',15,[]],['Traveler\'s clothes','gear',2,['travelers clothes']],
  ['Hammer','gear',1,[]],['Shovel','gear',2,[]],['Whistle','gear',0.05,['signal whistle']],['Bell','gear',1,[]],['Chain (10 feet)','gear',5,['chain']],['Pouch','gear',0.5,['belt pouch','coin pouch']],['Sack','gear',0.01,[]]
];
const PC_GEMV=[10,50,100,500],PC_ARTV=[25,250];
function pcNormName(s){return String(s||'').toLowerCase().replace(/[’`]/g,"'").replace(/\s*[x×]\s*\d+\s*$/,'').replace(/[^a-z0-9' (),]+/g,' ').replace(/\s+/g,' ').trim()}
function pcCap(s){s=String(s);return s.charAt(0).toUpperCase()+s.slice(1)}
/* looks an item name up in the SRD lists; returns its real name and properties (never the AI's numbers) */
function pcItem(name){
  const raw=pcNormName(name);if(!raw)return null;
  const n=raw.replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+/g,' ').trim(),sing=x=>x.replace(/ies$/,'y').replace(/(es|s)$/,'');
  const forms=[raw,n,sing(n)];
  for(const f of forms){
    if(WEAP[f])return {name:pcCap(f),key:f,kind:'weapon',gp:PC_WCOST[f]||1};
    if(ARMOR[f])return {name:pcCap(f),key:f,kind:'armor',gp:PC_ACOST[f]||10};
    if(f==='shield'||f==='wooden shield')return {name:'Shield',key:'shield',kind:'shield',gp:10};
  }
  for(const g of PC_GEAR){const keys=[pcNormName(g[0])].concat(g[3].map(pcNormName));
    if(keys.some(k=>forms.includes(k)||forms.includes(k.replace(/\s*\(.*?\)\s*/g,' ').trim())||sing(k)===sing(n)))return {name:g[0],key:pcNormName(g[0]),kind:g[1],gp:g[2]}}
  const gm=raw.match(/^(gem|gemstone|jewel)s?\b.*?(\d+)\s*gp/);if(gm&&PC_GEMV.includes(+gm[2]))return {name:'Gemstone ('+gm[2]+' gp)',key:'gem'+gm[2],kind:'gem',gp:+gm[2]};
  const am=raw.match(/^art object\b.*?(\d+)\s*gp/);if(am&&PC_ARTV.includes(+am[1]))return {name:'Art object ('+am[1]+' gp)',key:'art'+am[1],kind:'gem',gp:+am[1]};
  return null;
}
function pcItemHeal(name){const it=pcItem(name);if(!it||it.kind!=='potion')return '';return /greater/.test(it.key)?'4d4+4':/healing/.test(it.key)?'2d4+2':''}

/* ---------- equipment math (the same rules the character creator uses) ---------- */
function pcFeat(ch,n){return (ch.features||[]).some(f=>String(f.name||'').indexOf(n)>=0)}
function pcWorn(ch){const eq=ch.equipment||[],ar=eq.find(i=>i.type==='armor'&&ARMOR[pcNormName(i.name)]);return {armor:ar?pcNormName(ar.name):'',shield:eq.some(i=>i.type==='shield')}}
function pcACCalc(ch,armor,shield){
  const F=ch.abilityScores,dx=F.dex.modifier;let ac;
  if(armor){const a=ARMOR[armor];ac=a.base+(a.dex==='full'?dx:a.dex==='max2'?Math.min(2,dx):0);if(pcFeat(ch,'Fighting Style: Defense'))ac+=1}
  else if(ch.class==='Barbarian')ac=10+dx+F.con.modifier;
  else if(ch.class==='Monk'&&!shield)ac=10+dx+F.wis.modifier;
  else if(pcFeat(ch,'Draconic Resilience'))ac=13+dx;
  else ac=10+dx;
  return ac+(shield?2:0);
}
/* new AC after a change, measured against the sheet's own AC so every other bonus stays */
function pcACNew(ch,armor,shield){const w=pcWorn(ch);return ch.armorClass+pcACCalc(ch,armor,shield)-pcACCalc(ch,w.armor,w.shield)}
function pcArmorProf(ch,kind){return ((ch.proficiencies&&ch.proficiencies.armor)||[]).includes(kind)}
function pcWeaponProf(ch,key){const w=WEAP[key];return !!w&&isProf(w,(ch.proficiencies&&ch.proficiencies.weapons)||[])}
function pcWeaponAtk(ch,key){
  const w=WEAP[key],F=ch.abilityScores,str=F.str.modifier,dex=F.dex.modifier;
  const monkW=ch.class==='Monk'&&w.rng==='M'&&((w.cat==='simple'&&!/two-handed|heavy/.test(w.props))||key==='shortsword');
  const ranged=w.rng==='R',fin=/finesse/.test(w.props)||monkW,am=ranged?dex:fin?Math.max(str,dex):str,prof=pcWeaponProf(ch,key);
  let bonus=am+(prof?(ch.proficiencyBonus||2):0)+(ranged&&pcFeat(ch,'Fighting Style: Archery')?2:0),dm=am;
  if(!ranged&&!/two-handed|heavy/.test(w.props)&&pcFeat(ch,'Fighting Style: Dueling'))dm+=2;
  return {name:pcCap(key),attackBonus:bonus,damage:w.die+(dm?sg(dm):'')+' '+w.dtype,prof,avg:(+w.die.split('d')[0])*((+w.die.split('d')[1])+1)/2+dm,ranged};
}
function pcAtkAvg(a){const m=String(a.damage||'').match(/^(\d+)d(\d+)([+-]\d+)?/);return m?(+m[1])*((+m[2])+1)/2+(m[3]?+m[3]:0):0}
/* armor the hero wears without proficiency (SRD: disadvantage on Strength and Dexterity checks, saves and attacks, and no spellcasting) */
function pcArmorNP(ch){if(!ch)return '';const eq=ch.equipment||[];
  const a=eq.find(i=>i.type==='armor'&&ARMOR[pcNormName(i.name)]&&!pcArmorProf(ch,ARMOR[pcNormName(i.name)].kind));if(a)return a.name;
  if(eq.some(i=>i.type==='shield')&&!pcArmorProf(ch,'shields'))return 'Shield';return ''}
/* a short preview of what an item would change for one hero */
function pcPreview(c,id,it){
  return pbWith(c,id,()=>{const ch=c.character,nm=ch.name,w=pcWorn(ch);
    if(it.kind==='armor'){const a=ARMOR[it.key],prof=pcArmorProf(ch,a.kind),na=pcACNew(ch,it.key,w.shield);
      return {prof,text:'AC '+ch.armorClass+' → '+na+' · '+a.kind+' armor · '+(prof?'proficient':'NOT proficient: disadvantage on Strength and Dexterity checks, saves and attacks, and '+nm+' cannot cast spells while wearing it')+(a.str&&ch.abilityScores.str.score<a.str?' · needs Strength '+a.str+' (speed −10 ft)':'')+(a.stealth?' · disadvantage on Stealth':''),gain:na-ch.armorClass}}
    if(it.kind==='shield'){const prof=pcArmorProf(ch,'shields');if(w.shield)return {prof,text:'Already carries a shield',gain:0};const na=pcACNew(ch,w.armor,true);
      return {prof,text:'AC '+ch.armorClass+' → '+na+' · '+(prof?'proficient':'NOT proficient: disadvantage on Strength and Dexterity checks, saves and attacks, and no spellcasting'),gain:na-ch.armorClass}}
    if(it.kind==='weapon'){const a=pcWeaponAtk(ch,it.key),best=(ch.attacks||[]).filter(x=>x.name!=='Unarmed Strike'&&!!WEAP[pcNormName(x.name)]===true&&(WEAP[pcNormName(x.name)].rng==='R')===a.ranged).map(pcAtkAvg).sort((x,y)=>y-x)[0]||0;
      const has=(ch.attacks||[]).some(x=>pcNormName(x.name)===it.key);
      return {prof:a.prof,text:a.name+' '+sg(a.attackBonus)+' to hit, '+a.damage+' · '+(a.prof?'proficient':'not proficient (no proficiency bonus)')+(has?' · already in the attack list':''),gain:has?0:a.avg-best+(a.prof?0:-2)}}
    return null});
}
function pcEquip(c,id,it){
  return pbWith(c,id,()=>{const ch=c.character,st=c.state;ch.equipment=ch.equipment||[];ch.attacks=ch.attacks||[];
    if(it.kind==='armor'){const w=pcWorn(ch),na=pcACNew(ch,it.key,w.shield);ch.equipment=ch.equipment.filter(i=>i.type!=='armor');ch.equipment.push({name:it.name,quantity:1,type:'armor'});ch.armorClass=na;st.ac=na;pcSlow(ch);return 'wears the '+it.name+' (AC '+na+')'}
    if(it.kind==='shield'){const w=pcWorn(ch);if(w.shield)return '';const na=pcACNew(ch,w.armor,true);ch.equipment.push({name:'Shield',quantity:1,type:'shield'});ch.armorClass=na;st.ac=na;return 'takes up the shield (AC '+na+')'}
    if(it.kind==='weapon'){if(ch.attacks.some(x=>pcNormName(x.name)===it.key))return '';const a=pcWeaponAtk(ch,it.key),u=ch.attacks.findIndex(x=>x.name==='Unarmed Strike');
      ch.attacks.splice(u<0?ch.attacks.length:u,0,{name:a.name,attackBonus:a.attackBonus,damage:a.damage});return 'readies the '+a.name+' ('+sg(a.attackBonus)+', '+a.damage+')'}
    return ''});
}
/* heavy armor without the Strength it needs: speed -10 ft (SRD) */
function pcSlow(ch){const w=pcWorn(ch),a=w.armor?ARMOR[w.armor]:null,need=!!(a&&a.str&&ch.abilityScores.str.score<a.str);if(need&&!ch.armorSlow){ch.speed-=10;ch.armorSlow=true}else if(!need&&ch.armorSlow){ch.speed+=10;ch.armorSlow=false}}
/* stops using an item that just left the hero's pack */
function pcUnequip(c,id,name){
  return pbWith(c,id,()=>{const ch=c.character,st=c.state,k=pcNormName(name);if(dmFindItem(st,name))return '';
    const eq=ch.equipment||[],w=pcWorn(ch);
    if(w.armor===k){const na=pcACNew(ch,'',w.shield);ch.equipment=eq.filter(i=>!(i.type==='armor'&&pcNormName(i.name)===k));ch.armorClass=na;st.ac=na;pcSlow(ch);return 'takes off the '+name}
    if(k==='shield'&&w.shield){const na=pcACNew(ch,w.armor,false);ch.equipment=eq.filter(i=>i.type!=='shield');ch.armorClass=na;st.ac=na;return 'puts down the shield'}
    const i=(ch.attacks||[]).findIndex(x=>pcNormName(x.name)===k);if(i>=0){ch.attacks.splice(i,1);return 'no longer carries the '+name}
    return ''});
}
function pcInvAdd(st,name,qty){const f=dmFindItem(st,name);if(f)f.qty=(f.qty||1)+qty;else st.inv.push({name,qty})}
function pcInvTake(st,name,qty){const f=dmFindItem(st,name);if(!f)return false;f.qty=(f.qty||1)-qty;if(f.qty<=0)st.inv.splice(st.inv.indexOf(f),1);return true}

/* ---------- chemistry changes (story flavor only: no game numbers change) ---------- */
const PC_CHEM_CAP=15;
function pcKey(a,b){return [a,b].sort().join('|')}
function pcChem(c,a,b,d,why){
  if(!pbOn(c)||!a||!b||a===b||!d)return 0;
  const P=pcP(c),x=pyPair(P,a,b);if(!x)return 0;
  const day=pbCapState(c).day||1;if(!P.chemDay||P.chemDay.day!==day)P.chemDay={day,used:{}};
  const k=pcKey(a,b),used=P.chemDay.used[k]||0,room=Math.max(0,PC_CHEM_CAP-used);
  const n=Math.sign(d)*Math.min(Math.abs(d),room);
  P.chemLog=P.chemLog||[];
  if(!n){P.chemLog.push({t:Date.now(),day,a,b,d:0,why:String(why).slice(0,120),capped:true});if(P.chemLog.length>40)P.chemLog.shift();return 0}
  const from=pyLvName(x.v);x.v=Math.max(0,Math.min(100,x.v+n));P.chemDay.used[k]=used+Math.abs(n);
  const to=pyLvName(x.v),rec={t:Date.now(),day,a,b,d:n,why:String(why).slice(0,120)};if(to!==from){rec.from=from;rec.to=to}
  P.chemLog.push(rec);if(P.chemLog.length>40)P.chemLog.shift();
  if(to!==from){const line=pbName(c,a)+' and '+pbName(c,b)+' are now '+to+' ('+rec.why+')';dmLog('sys',line+'.',{chem:1});pcToast(line)}
  return n;
}
function pcToast(t){
  try{let el=document.getElementById('pctoast');if(!el){el=document.createElement('div');el.id='pctoast';el.className='pctoast';el.setAttribute('role','status');el.setAttribute('aria-live','polite');document.body.appendChild(el)}
    el.innerHTML='<span>'+pxIco('heart')+'</span><span>'+esc(t)+'</span>';el.classList.add('on');clearTimeout(pcToast.tm);pcToast.tm=setTimeout(()=>{el.classList.remove('on')},4500)}catch(e){}
}

/* ---------- teammate dialogue (Off, Light, Full) ---------- */
const PC_DLG=[['off','Off'],['light','Light'],['full','Full']];
function pcDlg(c){const v=c&&c.settings&&c.settings.tdlg;return v==='off'||v==='full'?v:'light'}
/* a member by name (full name or first name); the captain too when allowed */
function pcFind(c,name,mates){
  const n=String(name||'').toLowerCase().replace(/[^a-z' -]/g,'').trim();if(!n)return '';
  const P=c.party,ids=pbIds(c).filter(id=>!mates||id!==P.captain);
  if(!mates&&/^(you|me|myself|captain|the captain|i)$/.test(n))return P.captain;
  return ids.find(id=>pbName(c,id).toLowerCase()===n)||ids.find(id=>pbName(c,id).toLowerCase().split(/\s+/)[0]===n.split(/\s+/)[0])||'';
}
const PC_STOP=new Set('that this with from have they them their there what when where which will would could should about into your just like been were some more than then over only very also know knows here does said says tell told think thing things never always maybe because still even much want wants under over secretly really truly being'.split(' '));
function pcWords(t){return String(t||'').toLowerCase().replace(/[^a-z' ]+/g,' ').split(/\s+/).map(w=>w.replace(/'s$/,'').replace(/^'+|'+$/g,'')).filter(w=>w.length>=4&&!PC_STOP.has(w)).map(w=>w.slice(0,4))}
/* DM-only knowledge: hidden story entries, unrevealed NPC secrets, secrets the DM recorded for NPCs */
function pcSecrets(c){
  const out=[];
  try{const S2=c.story,B=S2&&S2.bible,rv=(S2&&S2.prog&&S2.prog.revealed)||[];
    if(B)Object.keys(B).forEach(k=>{if(!Array.isArray(B[k]))return;B[k].forEach(it=>{if(!it||typeof it!=='object')return;
      if(it.dm&&!rv.includes(it.id))out.push([it.name,it.t,it.role,it.secret].filter(Boolean).join(' '));
      else if(it.secret&&!rv.includes(it.id+'.secret'))out.push(it.secret)})})}catch(e){}
  try{(pbCapState(c).npcs||[]).forEach(n=>{if(n&&n.secret)out.push(n.secret)})}catch(e){}
  return out.filter(Boolean);
}
function pcLeak(line,secrets,skip){
  const lw=new Set(pcWords(line).filter(w=>!skip.has(w)));if(!lw.size)return false;
  return secrets.some(s=>{const sw=[...new Set(pcWords(s).filter(w=>!skip.has(w)))];if(sw.length<2)return false;const hit=sw.filter(w=>lw.has(w)).length;return hit>=3||(hit>=2&&hit/sw.length>=0.4)});
}
/* keeps only the teammate lines the setting allows: conscious speakers, at most N lines, short, no secrets */
function pcCleanDlg(c,text,inCombat){
  const mode=pcDlg(c),max=inCombat?(mode==='full'?1:0):({off:0,light:1,full:2}[mode]);
  let n=0,cut=0,leak=0;const sec=pcSecrets(c),skip=new Set(pbIds(c).map(id=>pbName(c,id).toLowerCase().split(/\s+/)[0].slice(0,4)));
  const out=String(text||'').split('\n').filter(line=>{
    const m=line.trim().match(/^([A-Z][A-Za-z'.\- ]{0,38}):\s*(["“].*)$/);if(!m)return true;
    const id=pcFind(c,m[1],true);if(!id)return true;
    if(!pbConscious(pbSt(c,id))||n>=max){cut++;return false}
    if(sec.length&&pcLeak(m[2],sec,skip)){cut++;leak++;return false}
    n++;return true;
  }).map(line=>{const m=line.trim().match(/^([A-Z][A-Za-z'.\- ]{0,38}):\s*(["“])(.*)$/);if(!m||!pcFind(c,m[1],true))return line;
    const w=m[3].split(/\s+/);if(w.length<=30)return line;return m[1]+': '+m[2]+w.slice(0,25).join(' ').replace(/["”,;:.]+$/,'')+'…'+(m[2]==='"'?'"':'”')});
  return {text:out.join('\n').replace(/\n{3,}/g,'\n\n'),cut,leak};
}
