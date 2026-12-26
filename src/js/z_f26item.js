/* ===== MAGIC ITEMS (V70), SRD 5.1: a small item set, equipment slots, attunement, charges, and treasure rolled by the app.
   A magic item is an inventory entry with "mi": {k (kind), u (id), base (weapon/armor), eq, att, pend, ch (charges), dawn, prev}.
   The item layer is applied to the hero's sheet numbers (scores, saves, AC, attack entries) and recorded in character.mag26,
   so it can be taken off cleanly before anything recalculates the sheet (level up, saving to the library, Wild Shape). ===== */
const F26={busy:0,pend:null,q:null};
const G26_SLOTS={armor:1,shield:1,weapon:99,cloak:1,ring:2,boots:1,gloves:1,belt:1,amulet:1,head:1};
const G26_SLOTN={armor:'armor',shield:'shield',weapon:'weapon',cloak:'cloak',ring:'ring',boots:'boots',gloves:'gloves',belt:'belt',amulet:'amulet',head:'head'};
const G26={
 w1:{n:'Weapon +1',r:'uncommon',slot:'weapon',d:'A finely made magic weapon. +1 to attack rolls and damage rolls with it, and it counts as magical.',fx:{wb:1}},
 a1:{n:'Armor +1',r:'rare',slot:'armor',d:'Magic armor of a normal kind: +1 AC while you wear it.',fx:{acArmor:1}},
 s1:{n:'Shield +1',r:'uncommon',slot:'shield',d:'A magic shield: +1 AC on top of the usual +2 while you carry it.',fx:{acShield:1}},
 cloak:{n:'Cloak of Protection',r:'uncommon',slot:'cloak',att:1,d:'A plain cloak that turns blows aside: +1 AC and +1 to every saving throw.',fx:{ac:1,save:1}},
 ring:{n:'Ring of Protection',r:'rare',slot:'ring',att:1,d:'A band that wards its wearer: +1 AC and +1 to every saving throw.',fx:{ac:1,save:1}},
 bracers:{n:'Bracers of Defense',r:'rare',slot:'gloves',att:1,d:'Wrist guards that protect a lightly clad fighter: +2 AC while you wear no armor and carry no shield.',fx:{acBare:2}},
 gaunt:{n:'Gauntlets of Ogre Power',r:'uncommon',slot:'gloves',att:1,d:'Heavy gloves that make your Strength 19 (no effect if it is already 19 or more).',fx:{set:{str:19}}},
 head:{n:'Headband of Intellect',r:'uncommon',slot:'head',att:1,d:'A thin band that makes your Intelligence 19 (no effect if it is already 19 or more).',fx:{set:{int:19}}},
 amulet:{n:'Amulet of Health',r:'rare',slot:'amulet',att:1,d:'A pendant that makes your Constitution 19 (no effect if it is already 19 or more). Hit points rise with it.',fx:{set:{con:19}}},
 belt:{n:'Belt of Hill Giant Strength',r:'rare',slot:'belt',att:1,d:'A wide belt that makes your Strength 21 (no effect if it is already 21 or more).',fx:{set:{str:21}}},
 boots:{n:'Boots of Elvenkind',r:'uncommon',slot:'boots',d:'Soft boots that make no sound: advantage on Dexterity (Stealth) checks.',fx:{stealth:1}},
 bag:{n:'Bag of Holding',r:'uncommon',slot:'',d:'A bag much bigger inside than out. Narrative: the app does not track weight, so it changes no numbers; the Dungeon Master uses it in the story.',narr:1},
 wand:{n:'Wand of Magic Missiles',r:'uncommon',slot:'',d:'7 charges. Action: spend 1 charge for three glowing darts at one creature within 120 ft (each 1d4 + 1 force, they always hit). It regains 1d6 + 1 charges each dawn. If you spend the last charge, roll a d20: on a 1 it crumbles.',charges:7}
};
const G26_POT={'Potion of greater healing':{r:'uncommon',heal:'4d4+4',d:'Drink it to regain 4d4 + 4 hit points.'},'Potion of superior healing':{r:'rare',heal:'8d4+8',d:'Drink it to regain 8d4 + 8 hit points.'},'Potion of heroism':{r:'rare',d:'In a fight: 10 temporary hit points and Bless (+1d4 to attack rolls and saving throws) for the rest of the fight, without concentration. Outside a fight the Dungeon Master handles it (Narrative).'},'Potion of healing':{r:'common',heal:'2d4+2',d:'Drink it to regain 2d4 + 2 hit points.'}};
const G26_MAGIC_RE=/\+\d|\b(ring|cloak|wand|amulet|bracers|gauntlets|headband|belt|boots|bag) of\b|potion of (greater|superior|supreme) healing|potion of heroism|potion of speed|magic (sword|weapon|armor|ring|item)/i;

/* ---------- dice for treasure: the browser's crypto random numbers (tests may force them) ---------- */
function g26Die(n){if(F26.q&&F26.q.length)return F26.q.shift();const a=new Uint16Array(1),lim=65536-65536%n;let v;do{crypto.getRandomValues(a);v=a[0]}while(v>=lim);return 1+v%n}
function g26Roll(expr){const m=String(expr).match(/^(\d+)d(\d+)$/);let t=0;const r=[];for(let i=0;i<+m[1];i++){const x=g26Die(+m[2]);r.push(x);t+=x}return {t,r}}

/* ---------- heroes, items ---------- */
function g26Heroes(c){return pbOn(c)?pbIds(c):['_']}
function g26With(c,id,fn){return id==='_'||!c.party?fn():pbWith(c,id,fn)}
function g26Items(st){return ((st&&st.inv)||[]).filter(i=>i&&i.mi&&G26[i.mi.k])}
function g26Def(i){return i&&i.mi?G26[i.mi.k]:null}
function g26On(i){const D=g26Def(i);return !!(D&&i.mi.eq&&(!D.att||i.mi.att))}
function g26Find(st,u){return g26Items(st).find(i=>i.mi.u===u)||null}
function g26Uid(){return 'm'+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36)}
function g26Make(k,base){const D=G26[k];let name=D.n;
  if(k==='w1')name=pcCap(base)+' +1';if(k==='a1')name=pcCap(base)+' +1';
  const mi={k,u:g26Uid(),eq:false,att:false,pend:false};if(base)mi.base=base;if(D.charges){mi.ch=D.charges;mi.dawn=0}
  return {name,qty:1,mi}}
function g26Rar(i){if(i&&i.mi)return g26Def(i).r;const p=G26_POT[i&&i.name];return p?p.r:''}
function g26AttN(st){return g26Items(st).filter(i=>i.mi.att||i.mi.pend).length}
function g26DmgPlus(d,n){const m=String(d).match(/^(\d+d\d+)([+-]\d+)?(.*)$/);if(!m)return d;const v=(m[2]?+m[2]:0)+n;return m[1]+(v?sg(v):'')+m[3]}

/* ---------- the item layer on the sheet ---------- */
function g26Strip(c){
  const ch=c.character,st=c.state,m=ch&&ch.mag26;if(!m)return;delete ch.mag26;
  if(m.save)Object.values(ch.savingThrows||{}).forEach(s=>{s.bonus-=m.save});
  if(m.ac){ch.armorClass-=m.ac;st.ac-=m.ac}
  ch.attacks=(ch.attacks||[]).filter(a=>!a.m26);
  const ks=Object.keys(m.ab||{});if(ks.length){const b0={pb:ch.proficiencyBonus||2,ab:JSON.parse(JSON.stringify(ch.abilityScores))};ks.forEach(a=>{ch.abilityScores[a].score=m.ab[a]});f11Recalc(c,b0)}
}
function g26Apply(c){
  const ch=c.character,st=c.state;if(!ch||!st)return;const m={save:0,ac:0,ab:{},src:{ac:[],save:[]}};
  const w=pcWorn(ch),eqA=(ch.equipment||[]).find(e=>e.type==='armor'&&ARMOR[pcNormName(e.name)]),eqS=(ch.equipment||[]).find(e=>e.type==='shield');
  g26Items(st).forEach(i=>{const k=i.mi.k;if(!i.mi.eq)return;
    if(k==='a1'&&!(eqA&&eqA.m26===i.mi.u))i.mi.eq=false;if(k==='s1'&&!(eqS&&eqS.m26===i.mi.u))i.mi.eq=false});
  const on=g26Items(st).filter(g26On);
  /* ability scores ("becomes 19") */
  const want={};on.forEach(i=>{const s=g26Def(i).fx.set;if(s)Object.keys(s).forEach(a=>{want[a]=Math.max(want[a]||0,s[a])})});
  const up=Object.keys(want).filter(a=>ch.abilityScores[a].score<want[a]);
  if(up.length){const b0={pb:ch.proficiencyBonus||2,ab:JSON.parse(JSON.stringify(ch.abilityScores))};up.forEach(a=>{m.ab[a]=ch.abilityScores[a].score;ch.abilityScores[a].score=want[a]});f11Recalc(c,b0)}
  on.forEach(i=>{const f=g26Def(i).fx,nm=i.name;
    if(f.save){m.save+=f.save;m.src.save.push(nm)}
    if(f.ac){m.ac+=f.ac;m.src.ac.push(nm)}
    if(f.acArmor){m.ac+=f.acArmor;m.src.ac.push(nm)}
    if(f.acShield){m.ac+=f.acShield;m.src.ac.push(nm)}
    if(f.acBare&&!w.armor&&!w.shield){m.ac+=f.acBare;m.src.ac.push(nm)}
    if(f.wb&&WEAP[i.mi.base]){const a=pcWeaponAtk(ch,i.mi.base),u=(ch.attacks||[]).findIndex(x=>x.name==='Unarmed Strike');ch.attacks=ch.attacks||[];
      ch.attacks.splice(u<0?ch.attacks.length:u,0,{name:i.name,attackBonus:a.attackBonus+f.wb,damage:g26DmgPlus(a.damage,f.wb),m26:f.wb,magic:true,item:i.mi.u})}});
  if(m.save)Object.values(ch.savingThrows||{}).forEach(s=>{s.bonus+=m.save});
  if(m.ac){ch.armorClass+=m.ac;st.ac+=m.ac}
  if(m.save||m.ac||Object.keys(m.ab).length||on.length)ch.mag26=m;
}
function g26Sync(c){if(!c||!c.character||F26.busy)return;F26.busy++;try{f9Normal(c,()=>{g26Strip(c);g26Apply(c)})}finally{F26.busy--}}
function g26SyncAll(c){g26Heroes(c).forEach(id=>g26With(c,id,()=>g26Sync(c)))}
/* run code on the sheet without the item layer, then put it back */
function g26Bare(c,fn){if(F26.busy)return fn();F26.busy++;let r;try{r=f9Normal(c,()=>{g26Strip(c);try{return fn()}finally{g26Apply(c)}})}finally{F26.busy--}return r}

/* ---------- equip, unequip, attune ---------- */
function g26SlotUsed(st,slot,except){return g26Items(st).filter(i=>i.mi.eq&&i.mi.u!==except&&g26Def(i).slot===slot)}
function g26EquipWhy(c,i){if(c.combat)return 'Not during a fight';const D=g26Def(i);if(!D||!D.slot)return 'This item is not worn';if(i.mi.eq)return 'Already equipped';
  if(D.slot==='weapon'&&!WEAP[i.mi.base])return 'Unknown weapon';
  const used=g26SlotUsed(c.state,D.slot,i.mi.u);if(G26_SLOTS[D.slot]>1&&used.length>=G26_SLOTS[D.slot])return 'Both '+D.slot+' slots are in use: take one off first';return ''}
function g26Equip(c,u){
  const st=c.state,ch=c.character,i=g26Find(st,u);if(!i)return 'Item not found.';const e=g26EquipWhy(c,i);if(e)return e+'.';const D=g26Def(i);let t='';
  g26Bare(c,()=>{
    if(G26_SLOTS[D.slot]===1)g26SlotUsed(st,D.slot,u).forEach(o=>{g26Off(c,o);t+=' (takes off '+o.name+')'});
    if(D.slot==='armor'){const w=pcWorn(ch),na=pcACNew(ch,i.mi.base,w.shield),old=(ch.equipment||[]).find(x=>x.type==='armor');i.mi.prev=old&&!old.m26?old.name:'';
      ch.equipment=(ch.equipment||[]).filter(x=>x.type!=='armor');ch.equipment.push({name:pcCap(i.mi.base),quantity:1,type:'armor',m26:u});ch.armorClass=na;st.ac=na;pcSlow(ch)}
    if(D.slot==='shield'){const w=pcWorn(ch),old=(ch.equipment||[]).find(x=>x.type==='shield');i.mi.prev=old&&!old.m26?'Shield':'';const na=w.shield?ch.armorClass:pcACNew(ch,w.armor,true);
      ch.equipment=(ch.equipment||[]).filter(x=>x.type!=='shield');ch.equipment.push({name:'Shield',quantity:1,type:'shield',m26:u});ch.armorClass=na;st.ac=na}
    i.mi.eq=true});
  return {ok:'equips the '+i.name+t}}
function g26Off(c,i){const ch=c.character,st=c.state,D=g26Def(i);i.mi.eq=false;
  if(D.slot==='armor'){const w=pcWorn(ch),back=i.mi.prev&&dmFindItem(st,i.mi.prev)&&ARMOR[pcNormName(i.mi.prev)]?pcNormName(i.mi.prev):'',na=pcACNew(ch,back,w.shield);
    ch.equipment=(ch.equipment||[]).filter(x=>!(x.type==='armor'));if(back)ch.equipment.push({name:pcCap(back),quantity:1,type:'armor'});ch.armorClass=na;st.ac=na;pcSlow(ch)}
  if(D.slot==='shield'){const w=pcWorn(ch),keep=i.mi.prev&&dmFindItem(st,'Shield'),na=keep?ch.armorClass:pcACNew(ch,w.armor,false);
    ch.equipment=(ch.equipment||[]).filter(x=>x.type!=='shield');if(keep)ch.equipment.push({name:'Shield',quantity:1,type:'shield'});ch.armorClass=na;st.ac=na}}
function g26Unequip(c,u){const i=g26Find(c.state,u);if(!i)return 'Item not found.';if(c.combat)return 'Not during a fight.';if(!i.mi.eq)return 'It is not equipped.';g26Bare(c,()=>g26Off(c,i));return {ok:'takes off the '+i.name}}
function g26AttWhy(c,i){const D=g26Def(i);if(!D||!D.att)return 'This item does not need attunement';if(i.mi.att)return 'Already attuned';if(i.mi.pend)return 'Attunes at the next short rest';if(g26AttN(c.state)>=3)return 'Already attuned to 3 items (the most a hero can have): end one first';return ''}
function g26Attune(c,u){const i=g26Find(c.state,u);if(!i)return 'Item not found.';const e=g26AttWhy(c,i);if(e)return e+'.';i.mi.pend=true;return {ok:'will attune to the '+i.name+' during the next short rest (an hour spent with the item)'}}
function g26Unattune(c,u){const i=g26Find(c.state,u);if(!i)return 'Item not found.';if(!i.mi.att&&!i.mi.pend)return 'Not attuned.';const was=i.mi.att;i.mi.att=false;i.mi.pend=false;g26Sync(c);return {ok:was?'ends attunement to the '+i.name+' (free)':'cancels the planned attunement to the '+i.name}}
/* a short or long rest finishes the planned attunements */
function g26RestAttune(c){const out=[];g26Heroes(c).forEach(id=>g26With(c,id,()=>{const st=c.state;if(st.hp<=0)return;g26Items(st).filter(i=>i.mi.pend).forEach(i=>{if(g26AttN(st)-1>=3&&!i.mi.att){i.mi.pend=false;return}i.mi.pend=false;i.mi.att=true;out.push(c.character.name+' is now attuned to the '+i.name)});g26Sync(c)}));
  if(out.length)dmLog('sys','Attunement (short rest): '+out.join('; ')+'.');return out}
/* wand charges at dawn */
function g26Dawn(c){const out=[];g26Heroes(c).forEach(id=>g26With(c,id,()=>{const st=c.state,day=st.day||1;g26Items(st).filter(i=>i.mi.k==='wand').forEach(i=>{if(!i.mi.dawn){i.mi.dawn=day;return}if(day>i.mi.dawn){const r=g26Roll('1d6');const n=Math.min(7-i.mi.ch,r.t+1);i.mi.ch+=n;i.mi.dawn=day;out.push(c.character.name+'’s Wand of Magic Missiles regains 1d6 ['+r.r[0]+'] + 1 = '+(r.t+1)+' charges at dawn ('+i.mi.ch+'/7)')}})}));
  if(out.length)dmLog('sys',out.join('. ')+'.');return out}

/* ---------- what an item changes, for this hero ---------- */
function g26Change(c,i){
  const D=g26Def(i),ch=c.character,f=D.fx||{},L=[],w=pcWorn(ch);
  if(f.wb&&WEAP[i.mi.base]){const a=pcWeaponAtk(ch,i.mi.base);L.push(i.name+': '+sg(a.attackBonus+1)+' to hit, '+g26DmgPlus(a.damage,1)+(a.prof?'':' (not proficient)'))}
  if(f.acArmor){const a=ARMOR[i.mi.base];L.push('AC '+(pcACCalc(ch,i.mi.base,w.shield)+1)+' with '+i.name+(a&&!pcArmorProf(ch,a.kind)?' (NOT proficient: no spellcasting, disadvantage on Strength and Dexterity rolls)':''))}
  if(f.acShield)L.push('+3 AC in all while carried'+(pcArmorProf(ch,'shields')?'':' (NOT proficient with shields)'));
  if(f.ac)L.push('+'+f.ac+' AC');if(f.save)L.push('+'+f.save+' to every saving throw');
  if(f.acBare)L.push(!w.armor&&!w.shield?'+2 AC (no armor, no shield)':'No effect now: you wear armor or carry a shield');
  if(f.set)Object.keys(f.set).forEach(a=>{const base=ch.mag26&&ch.mag26.ab&&ch.mag26.ab[a]!=null?ch.mag26.ab[a]:ch.abilityScores[a].score;L.push(base<f.set[a]?ABN[a]+' '+base+' → '+f.set[a]:'No effect: your '+ABN[a]+' is already '+base)});
  if(f.stealth)L.push('Advantage on Stealth checks');
  if(D.charges)L.push((i.mi.ch||0)+' of 7 charges');
  return L;
}
function g26Tags(i){if(!i||!i.mi)return '';const D=g26Def(i);let t='';if(i.mi.eq)t+=' <span class="pctag m26eq">equipped</span>';if(i.mi.att)t+=' <span class="pctag m26att">attuned</span>';else if(i.mi.pend)t+=' <span class="pctag">attunes at rest</span>';if(D.charges)t+=' <span class="pctag">'+(i.mi.ch||0)+'/7</span>';return t}
function g26Card(c,id,i){
  const D=g26Def(i),on=g26On(i),ch=g26With(c,id,()=>g26Change(c,i)),B=(op,lab,why,pri)=>'<button type="button" class="btn'+(pri?' primary':'')+'" data-act="popxm26" data-op="'+op+'" data-id="'+esc(id)+'" data-u="'+esc(i.mi.u)+'"'+(why?' disabled title="'+esc(why)+'"':'')+'>'+lab+'</button>';
  const eqWhy=g26With(c,id,()=>g26EquipWhy(c,i)),atWhy=g26With(c,id,()=>g26AttWhy(c,i));
  let h='<div class="m26card"><p class="m26meta"><span class="m26r r-'+D.r+'">'+cap(D.r)+'</span>'+(D.slot?' · '+G26_SLOTN[D.slot]:'')+(D.att?' · needs attunement':'')+(D.narr?' · Narrative':'')+'</p><p>'+esc(D.d)+'</p>';
  if(ch.length)h+='<h3 class="pxh3">For '+esc(id==='_'?c.character.name:pbName(c,id))+'</h3><ul class="pxfxchg">'+ch.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
  h+='<p class="pxsmall m26state">'+(on?'Working now.':D.slot&&!i.mi.eq?'Not equipped.':D.att&&!i.mi.att?(i.mi.pend?'Equipped; attunes at the next short rest.':'Needs attunement before it works.'):D.slot?'':'Carried.')+(D.att?' Attuned items: '+g26With(c,id,()=>g26AttN(c.state))+' of 3.':'')+'</p>';
  let b='';
  if(D.slot)b+=i.mi.eq?B('off','Unequip',c.combat?'Not during a fight':''):B('on','Equip',eqWhy,!eqWhy);
  if(D.att)b+=i.mi.att||i.mi.pend?B('unatt',i.mi.att?'End attunement':'Cancel attunement',''):B('att','Attune',atWhy,!atWhy&&i.mi.eq);
  return h+(b?'<div class="pxnbtns m26btns">'+b+'</div>':'')+'</div>';
}
function g26Pop(c,id,u){const st=g26With(c,id,()=>c.state),i=g26Find(st,u);if(!i)return;
  const el=popOpen({title:i.name,body:'<div class="ddtext"><div class="m26lead">'+helpBtn('m26help','How magic items work')+'</div>'+g26Card(c,id,i)+'</div>',foot:'',cls:'pxvpop m26pop'});el.dataset.autoclose='1'}
HELP.m26help={t:'Magic items',h:'<p><b>Equip</b> puts an item in its slot: armor, shield, weapons, cloak, two rings, boots, gloves, belt, amulet and head. One item per slot (rings: two). Changing gear is not possible during a fight.</p><p><b>Attunement</b>: some items only work once you are attuned to them. Tap Attune: it happens during your next short rest. A hero can be attuned to at most 3 items. Ending attunement is free.</p><p>Bonuses go straight into your numbers: attack and damage, AC, saving throws, ability scores (and everything that uses them, such as spell save DC and hit points). Battle log lines say when an item is part of a number.</p><p><b>Charges</b>: the Wand of Magic Missiles has 7 and regains 1d6 + 1 at dawn. <b>Potions</b> are used with Use item.</p><p><b>Treasure</b> is rolled by the app (gold, sometimes a potion or a magic item). The Dungeon Master only says what kind of treasure it is and describes it.</p><p><b>Auto heroes</b> equip and attune by simple rules: magic weapons they are trained with; magic armor and shields that raise their AC and that they are trained with; cloaks, rings and boots always; Bracers only with no armor and no shield; strength items when Strength is their attack ability and would go up; the Headband for wizards; the Amulet when Constitution would go up. Attunement order: Ring, Cloak, Amulet, Bracers, Belt, Gauntlets, Headband, up to 3. They drink a healing potion when at a third of their hit points or less, and use the Wand when their own attack is weak.</p><p><b>Simplified</b>: in Wild Shape the beast’s numbers replace yours (items are not merged into the beast form). Spreading the wand’s darts over several targets and spending extra charges are Not yet: one charge, all three darts at one target.</p>'};

/* ---------- combat: magic weapons, saves and AC in the log, potions, the wand ---------- */
function g26Wand(c,u,tid){
  const cb=c.combat,pc=cb.pc,st=c.state,i=g26Find(st,u),f=cbFoe(c,tid);if(!cbCanAct(c))return 'You cannot act right now.';if(!i)return 'Item not found.';if(pc.act)return 'You already used your action.';
  if(!(i.mi.ch>0))return 'The wand has no charges left.';if(!f||!cbActive(f))return 'Pick a target.';
  if(cb.map){const d=mapD(c,'pc',f.id);if(d>120)return f.name+' is '+d+' ft away: the wand reaches 120 ft.';if(mapCover(c,'pc',f.id).lvl===3)return f.name+' has total cover.'}
  pc.act=true;i.mi.ch--;let tot=0;const parts=[];for(let k=0;k<3;k++){const r=cbRoll('1d4+1',false);tot+=r.total;parts.push(r.text)}
  let t='You use the Wand of Magic Missiles (1 charge, '+i.mi.ch+' left): three darts at '+f.name+', '+parts.join(', ')+' = '+tot+' force'+cbFoeDamage(c,f,tot,'force',{byPc:true});
  if(i.mi.ch===0){const d=dmDie(20);t+='. Last charge: d20 ['+d+']'+(d===1?' → the wand crumbles to ash':' → it keeps its magic');if(d===1)st.inv.splice(st.inv.indexOf(i),1)}
  t+=cbEndSanctuary(c);cbLog(c,t+'.');cbEv(c,'Used the Wand of Magic Missiles on '+f.name);return '';
}
function g26WandPop(c,u){const cb=c.combat,fs=cb.foes.filter(cbActive);
  const el=popOpen({title:'Wand of Magic Missiles',body:'<div class="ddtext"><p class="pxsmall">Action, 1 charge: three darts (1d4 + 1 force each, they always hit) at one creature within 120 ft.</p><div class="pxqps">'+fs.map(f=>{const d=cb.map?mapD(c,'pc',f.id):0,w=d>120?d+' ft away (120 ft range)':'';
    return '<button type="button" class="pxqp" data-act="popxm26wand" data-u="'+esc(u)+'" data-tid="'+esc(f.id)+'"'+(w?' disabled':'')+'><b>'+esc(f.name)+'</b><span>'+esc(w||(f.hp+'/'+f.max+' HP · '+d+' ft'))+'</span></button>'}).join('')+'</div></div>',foot:'',cls:'pxqpop'});el.dataset.autoclose='1'}
function g26Potion(c,name){
  const cb=c.combat,st=c.state,P=G26_POT[name],it=dmFindItem(st,name);if(!P||!it)return null;
  if(P.heal){const d=cbRoll(P.heal,false),got=cbHealPc(c,d.total);pcInvTake(st,it.name,1);cbLog(c,'You drink a '+name+': '+d.text+' = '+d.total+' → +'+got+' HP ('+st.hp+'/'+st.hpMax+').');cbEv(c,'Drank a '+name+' (+'+got+' HP)');return ''}
  pcInvTake(st,it.name,1);st.temp=Math.max(st.temp||0,10);cb.fx.bless=true;cb.fx.hero26=true;cbLog(c,'You drink a Potion of heroism: 10 temporary hit points and Bless (+1d4 to attack rolls and saving throws) for the rest of the fight.');cbEv(c,'Drank a potion of heroism');return '';
}
(function(){
  const cw=cbWeapon;cbWeapon=function(c,name){const o=cw.apply(this,arguments);if(!o)return o;try{const a=(c.character.attacks||[]).find(x=>x.name===name),cb=c.combat;
    o.magic=!!(a&&(a.m26||a.magic||a.pact))||!!(cb&&cb.fx.mweap&&(!cb.fx.mweap.w||cb.fx.mweap.w===name));if(a&&a.m26)o.m26=a.m26}catch(e){}return o};
  const at=cbAttack;cbAttack=function(c,name){const a=c&&c.combat&&(c.character.attacks||[]).find(x=>x.name===name);if(!a||!a.m26)return at.apply(this,arguments);
    const L=cbLog;let done=false;cbLog=function(cc,t){t=String(t);if(!done&&t.indexOf(' with '+name+': ')>0){done=true;t=t.replace(' with '+name+': ',' with '+name+' (magic weapon: +'+a.m26+' to hit and damage, already counted): ')}return L.call(this,cc,t)};
    try{return at.apply(this,arguments)}finally{cbLog=L}};
  const ps=cbPcSave;cbPcSave=function(c){const s=ps.apply(this,arguments);try{const m=c.character.mag26;if(m&&m.save&&s&&s.text&&!/automatic FAILURE/.test(s.text))s.text+=' (includes +'+m.save+' from '+m.src.save.join(' and ')+')'}catch(e){}return s};
  const lg=cbLog;cbLog=function(c,t){try{const m=c&&c.character&&c.character.mag26;if(m&&m.ac&&typeof t==='string'&&/ vs your AC \d+/.test(t))t=t.replace(/ vs your AC (\d+)/,' vs your AC $1 (includes +'+m.ac+' from '+m.src.ac.join(' and ')+')')}catch(e){}return lg.call(this,c,t)};
  const ac=cbAC;cbAC=function(c){let v=ac.apply(this,arguments);try{const st=c.state,m=c.character.mag26;if(st.mageArmor&&m&&m.ac){const ma=13+cbMod(c,'dex')+m.ac;const base=Math.max(st.ac,13+cbMod(c,'dex'));if(ma>base)v+=ma-base}}catch(e){}return v};
  const rm=dmRollMath;dmRollMath=function(c,q){const m=rm.apply(this,arguments);try{if(q.kind==='check'&&q.skill==='Stealth'&&g26Items(c.state).some(i=>g26On(i)&&g26Def(i).fx.stealth)){m.adv.push('Boots of Elvenkind');m.mode=m.adv.length&&m.dis.length?'normal':m.adv.length?'adv':m.dis.length?'dis':'normal'}}catch(e){}return m};
  const ec=cbEndConc;cbEndConc=function(c){const r=ec.apply(this,arguments);try{if(c.combat&&c.combat.fx.hero26)c.combat.fx.bless=true}catch(e){}return r};
  const ui=cbUseItem;cbUseItem=function(c,name){const cb=c.combat,it=dmFindItem(c.state,name);
    if(it&&G26_POT[it.name]&&it.name!=='Potion of healing'){if(!cbCanAct(c))return 'You cannot act right now.';if(cb.pc.act)return 'You already used your action.';cb.pc.act=true;return g26Potion(c,it.name)}
    if(it&&it.mi&&it.mi.k==='wand')return 'Pick the wand’s target in the popup.';
    if(it&&it.mi&&!G26[it.mi.k].charges)return it.name+' works by itself while equipped; it is not used with an action.';
    return ui.apply(this,arguments)};
  const cu=cbUi;cbUi=function(a,ds){const c=DM.cur,cb=c&&c.combat,U=DM.cui||{};
    if(cb&&a==='cbgo'&&U.mode==='item'){const it=dmFindItem(c.state,U.item);if(it&&it.mi&&it.mi.k==='wand'){g26WandPop(c,it.mi.u);return}}
    if(cb&&a==='cb'&&ds&&ds.v==='g26'){const was=FX.src;FX.src='You';let err;try{err=ds.k==='wand'?g26Wand(c,ds.u,ds.tid):''}finally{FX.src=was;if(c.combat)fxSync(c)}
      DM.cuiErr=err||'';if(!err)DM.cui={};if(c.combat&&!c.combat.foes.some(cbActive))cbFinish(c,'victory');dmSave();render(false);return}
    return cu.apply(this,arguments)};
  const ih=pcItemHeal;pcItemHeal=function(name){const p=G26_POT[String(name)];if(p&&p.heal)return p.heal;return ih.apply(this,arguments)};
})();
Object.assign(EFX,{hero26:{n:'Heroism (potion)',k:'help',ico:'star',sum:'Courage from a potion.',chg:()=>['Bless: +1d4 to attack rolls and saving throws','10 temporary hit points when drunk'],d:{t:'removed'},end:'The fight ends.',rule:'Potion of Heroism (SRD 5.1): 10 temporary hit points and the effect of Bless for 1 hour, no concentration. The app keeps it for the rest of the fight.'}});
FX_PC_FX.push('hero26');

/* ---------- inventory screens: rows with markers and the item card ---------- */
(function(){
  const vi=visInvBody;visInvBody=function(c){const st=c.state;if(!g26Items(st).length&&!st.inv.some(i=>G26_POT[i.name]&&i.name!=='Potion of healing'))return vi.apply(this,arguments);
    const id=pbOn(c)?c.party.captain:'_',party=pbOn(c)&&!c.combat;
    return '<div class="coins"><span class="coin" aria-hidden="true"></span><b>'+st.gp+'</b> gp</div><div class="m26lead">'+helpBtn('m26help','How magic items work')+'</div>'+st.inv.map(i=>{
      const tr=party?'<button type="button" class="btn sm" data-act="popxpcgive" data-id="'+esc(id)+'" data-n="'+esc(i.name)+'"'+(DM.busy?' disabled':'')+'>Transfer</button>':'';
      if(i.mi&&G26[i.mi.k])return visRow('inv:'+i.mi.u,'<span class="rn">'+esc(i.name)+g26Tags(i)+'</span><span class="vv m26r r-'+g26Def(i).r+'">'+cap(g26Def(i).r)+'</span>',g26Card(c,id,i),tr);
      const P=G26_POT[i.name];if(P)return visRow('inv:'+i.name,'<span class="rn">'+esc(i.name)+'</span><span class="vv">'+(i.qty>1?'x'+i.qty:'')+'</span>','<p class="m26meta"><span class="m26r r-'+P.r+'">'+cap(P.r)+'</span> · potion</p><p>'+esc(P.d)+'</p>'+(i.qty>1?'<p class="pxsmall">You have '+i.qty+'.</p>':''),tr);
      return visRow('inv:'+i.name,'<span class="rn">'+esc(i.name)+'</span><span class="vv">'+(i.qty>1?'x'+i.qty:'')+'</span>',esc(visItemInfo(c,i.name))+(i.qty>1?' You have '+i.qty+'.':''),tr)}).join('')};
  /* a teammate's quick-command popup: markers and a button for each magic item */
  const mh=typeof pcMemHTML==='function'?pcMemHTML:null;
  if(mh)pcMemHTML=function(c,id){let h=mh.apply(this,arguments);try{const st=pbSt(c,id);g26Items(st).forEach(i=>{const k='data-n="'+esc(i.name)+'"';const at=h.indexOf(k);if(at<0)return;
      const li=h.lastIndexOf('<li><span>',at);if(li<0)return;const sp=h.indexOf('</span><button',li);if(sp<0||sp>at)return;
      h=h.slice(0,sp)+g26Tags(i)+'</span><button type="button" class="btn sm" data-act="popxm26card" data-id="'+esc(id)+'" data-u="'+esc(i.mi.u)+'">Item</button><button'+h.slice(sp+'</span><button'.length)})}catch(e){console.error(e)}return h};
  const px=pxsAct;pxsAct=function(a,ds){const c=DM.cur;if(!c||a.indexOf('popxm26')!==0)return px.apply(this,arguments);
    if(a==='popxm26card')return g26Pop(c,ds.id||'_',ds.u);
    if(a==='popxm26wand'){popClose({now:true});return cbUi('cb',{v:'g26',k:'wand',u:ds.u,tid:ds.tid})}
    if(a==='popxm26'){const id=ds.id||'_';let r=g26With(c,id,()=>ds.op==='on'?g26Equip(c,ds.u):ds.op==='off'?g26Unequip(c,ds.u):ds.op==='att'?g26Attune(c,ds.u):ds.op==='unatt'?g26Unattune(c,ds.u):'?');
      if(r&&r.ok){g26With(c,id,()=>g26Sync(c));dmLog('sys',(id==='_'?c.character.name:pbName(c,id))+' '+r.ok+'.');r=''}
      VIS.qmsg=r||'';dmSave();popClose({now:true});render(false);if(!r){const st=g26With(c,id,()=>c.state);if(g26Find(st,ds.u))g26Pop(c,id,ds.u)}return}
  };
})();

/* ---------- the sheet keeps its numbers honest ---------- */
(function(){
  const la=lvApply;lvApply=function(c,id){const a=arguments,t=this;return g26With(c,id,()=>g26Bare(c,()=>la.apply(t,a)))};
  const ls=lvLibSave;lvLibSave=function(c,id){const a=arguments,t=this;return g26With(c,id,()=>g26Bare(c,()=>ls.apply(t,a)))};
  const eq=pcEquip;pcEquip=function(c,id){const r=eq.apply(this,arguments);try{g26With(c,id,()=>g26Sync(c))}catch(e){}return r};
  const ue=pcUnequip;pcUnequip=function(c,id){const r=ue.apply(this,arguments);try{g26With(c,id,()=>g26Sync(c))}catch(e){}return r};
  const sr=cbShortRest;cbShortRest=function(c){const r=sr.apply(this,arguments);try{g26RestAttune(c)}catch(e){console.error(e)}return r};
  const lr=cbLongRest;cbLongRest=function(c){const r=lr.apply(this,arguments);try{g26RestAttune(c);g26Dawn(c)}catch(e){console.error(e)}return r};
  /* moving a magic item moves that exact item (with its charges); the giver takes it off first */
  const tr=pcTransfer;pcTransfer=function(c,from,to,name){
    const P=pcP(c),src=from==='pouch'?{inv:P.pouch}:pbSt(c,from),dst=to==='pouch'?{inv:P.pouch}:pbSt(c,to),it=src&&dmFindItem(src,name);
    if(!it||!it.mi||!dst||from===to)return tr.apply(this,arguments);
    let off='';if(from!=='pouch')pbWith(c,from,()=>{if(it.mi.eq){g26Bare(c,()=>g26Off(c,it));off=' (takes it off first)'}if(it.mi.att||it.mi.pend){it.mi.att=false;it.mi.pend=false;off+=' (attunement ends)'}g26Sync(c)});
    src.inv.splice(src.inv.indexOf(it),1);dst.inv.push(it);
    dmLog('sys',(from==='pouch'?'From the party pouch: '+it.name+' goes to '+(to==='pouch'?'the pouch':pbName(c,to)):pbName(c,from)+' gives the '+it.name+' to '+(to==='pouch'?'the party pouch':pbName(c,to)))+off+'.');
    if(to!=='pouch')g26AutoGear(c,to);return true};
})();

/* ---------- treasure rolled by the app ---------- */
const G26_FIGHT={easy:{g:1,p:10,m:0},medium:{g:2,p:20,m:5},hard:{g:3,p:30,m:10},deadly:{g:4,p:40,m:15}};
const G26_KIND={minor:{g:2,p:25,m:5,np:1},major:{g:4,p:50,m:25,np:1},hoard:{g:8,p:75,m:50,np:2}};
const G26_UNC=['w1','s1','cloak','gaunt','head','boots','bag','wand','pgh'],G26_RARE=['a1','ring','bracers','amulet','belt','psh','pher'];
const G26_WPN=['longsword','shortsword','rapier','mace','warhammer','battleaxe','greataxe','spear','dagger','quarterstaff','shortbow','longbow','light crossbow'];
function g26Lv(c){return Math.max(1,Math.min(5,lvLevel(c)||1))}
function g26N(c){return pbOn(c)?Math.max(1,pbLiving(c).length):1}
function g26PotTable(L){return L>=5?[['Potion of healing',40],['Potion of greater healing',40],['Potion of superior healing',10],['Potion of heroism',10]]:L>=3?[['Potion of healing',60],['Potion of greater healing',40]]:[['Potion of healing',100]]}
function g26Pick(tab){const r=g26Die(100);let s=0;for(const x of tab){s+=x[1];if(r<=s)return x[0]}return tab[tab.length-1][0]}
function g26BaseFor(c,kind){const used=[];g26Heroes(c).forEach(id=>g26With(c,id,()=>{const ch=c.character;
    if(kind==='w')(ch.attacks||[]).forEach(a=>{const k=pcNormName(a.name);if(WEAP[k]&&!a.m26)used.push(k)});
    if(kind==='a'){const w=pcWorn(ch);if(w.armor)used.push(w.armor)}}));
  const pool=used.length?used:(kind==='w'?G26_WPN:['chain mail','scale mail','leather','studded leather']);return pool[g26Die(pool.length)-1]}
function g26MakeLoot(c,k){if(k==='pgh')return {pot:'Potion of greater healing'};if(k==='psh')return {pot:'Potion of superior healing'};if(k==='pher')return {pot:'Potion of heroism'};
  return {item:g26Make(k,k==='w1'?g26BaseFor(c,'w'):k==='a1'?g26BaseFor(c,'a'):'')}}
function g26RollTreasure(c,T,L,n){
  const out={gold:0,pots:[],items:[],dice:''};const g=g26Roll(T.g+'d6');out.gold=g.t*L*n;out.dice=T.g+'d6 ['+g.r.join(', ')+'] × level '+L+' × '+n+' hero'+(n>1?'es':'');
  for(let k=0;k<(T.np||1);k++)if(g26Die(100)<=T.p)out.pots.push(g26Pick(g26PotTable(L)));
  if(T.m&&g26Die(100)<=T.m){const rare=L>=5&&g26Die(100)<=20,list=rare?G26_RARE:G26_UNC;const x=g26MakeLoot(c,list[g26Die(list.length)-1]);if(x.pot)out.pots.push(x.pot);else out.items.push(x.item)}
  if(T.np===2&&T.m&&g26Die(100)<=15){const x=g26MakeLoot(c,G26_UNC[g26Die(G26_UNC.length)-1]);if(x.pot)out.pots.push(x.pot);else out.items.push(x.item)}
  return out;
}
function g26Treasure(c,src,kind,from){
  const L=g26Lv(c),n=g26N(c),T=src==='fight'?(kind==='boss'?G26_KIND.major:G26_FIGHT[kind]||G26_FIGHT.medium):(G26_KIND[kind]||G26_KIND.minor);
  const r=g26RollTreasure(c,T,L,n);
  const what=[r.gold+' gp ('+r.dice+')'].concat(r.pots).concat(r.items.map(i=>i.name+' ('+g26Def(i).r+')'));
  const label=(src==='fight'?'after the fight ('+kind+')':src==='quest'?'quest reward':src==='chapter'?'end of the chapter':kind+' treasure')+(from?', '+dmClean(from,60):'');
  if(pbOn(c)){const P=pcP(c),items=[];
    r.pots.forEach((p,k)=>items.push({k:'t'+Date.now().toString(36)+k,name:p,key:pcNormName(p),kind:'potion',gp:p==='Potion of healing'?50:p==='Potion of greater healing'?150:500,qty:1,to:'',eq:false}));
    r.items.forEach((it,k)=>items.push({k:'m'+Date.now().toString(36)+k,name:it.name,key:it.mi.u,kind:'magic',gp:g26Def(it).r==='rare'?2000:400,qty:1,to:'',eq:false,mi:it.mi}));
    if(P.loot){P.loot.items=P.loot.items.concat(items);P.loot.gold+=r.gold;pcSplit(c,P.loot)}else{P.loot={from:'Treasure: '+label,src:'app',items,gold:r.gold,split:{},t:Date.now()};pcSplit(c,P.loot)}
    VIS.pcLootOpen=true;
  }else{const st=c.state;st.gp=(st.gp||0)+r.gold;r.pots.forEach(p=>pcInvAdd(st,p,1));r.items.forEach(i=>st.inv.push(i))}
  const txt='Treasure (rolled by the app, '+label+'): '+what.join(', ')+'.';dmLog('sys',txt,{t26:1});
  const S=pbOn(c)?pbCapState(c):c.state;S.t26=(S.t26?S.t26+' ':'')+txt;return r;
}
(function(){
  /* after a won fight */
  const fin=cbFinish;cbFinish=function(c,why){const cb=c.combat,e=cb&&cb.enc,kind=e?(e.boss?'boss':e.diff):'medium';F26.fin=true;let r;try{r=fin.apply(this,arguments)}finally{F26.fin=false}
    try{if(cb&&why==='victory'&&!c.combat)g26Treasure(c,'fight',kind)}catch(err){console.error(err)}return r};
  /* the end of a chapter */
  const mc=memClose;memClose=function(c,why){const n=c&&c.mem&&c.mem.chapters?c.mem.chapters.length:0;const r=mc.apply(this,arguments);
    try{if(c.mem&&c.mem.chapters&&c.mem.chapters.length>n&&!F26.fin&&!c.combat&&!/quest|final|fell/.test(String(why||'')))g26Treasure(c,'chapter','minor')}catch(e){console.error(e)}return r};
  /* the DM's changes: no invented magic items; "treasure" asks the app; a finished quest pays out */
  const ap=dmApply;dmApply=function(c,changes){
    const st=c.state,pre=(st.quests||[]).map(q=>q.title+'|'+q.status),want=[],keep=[],rej=[];
    (Array.isArray(changes)?changes:[]).forEach(x=>{const op=String(x&&x.op||'').toLowerCase();
      if(op==='treasure'){want.push(x);return}
      if(op==='add_item'&&G26_MAGIC_RE.test(String(x.name||''))){rej.push('Not added: '+dmClean(x.name,40)+' (magic items come only from the app’s treasure rolls; ask for "treasure" instead)');return}
      keep.push(x)});
    const r=ap.call(this,c,keep);
    try{if(r&&rej.length)r.rejected=(r.rejected||[]).concat(rej);
      const fresh=(st.quests||[]).filter(q=>q.status==='done'&&!pre.includes(q.title+'|done'));
      const day=st.day||1;
      want.slice(0,1).forEach(x=>{let k=String(x.kind||'minor').toLowerCase();if(!G26_KIND[k])k='minor';const S=pbOn(c)?pbCapState(c):st;
        if(k==='hoard'&&S.h26&&day-S.h26<3){k='major';if(r)r.applied=(r.applied||[]).concat(['A hoard was found recently, so this is a major treasure'])}if(k==='hoard')S.h26=day;
        g26Treasure(c,'dm',k,x.from)});
      if(fresh.length&&!c.combat)fresh.slice(0,1).forEach(q=>g26Treasure(c,'quest','major',q.title));
      g26Dawn(c);g26SyncAll(c)}catch(e){console.error(e)}
    return r};
  /* the DM proposes party loot: never magic items, never coins after a fight */
  const lf=pcLootFrom;pcLootFrom=function(c,L,src){try{if(L&&typeof L==='object'){const bad=[];L=Object.assign({},L);
      if(Array.isArray(L.items))L.items=L.items.filter(x=>{const nm=typeof x==='string'?x:x&&x.name;if(nm&&G26_MAGIC_RE.test(nm)){bad.push(dmClean(nm,40));return false}return true});
      if(src==='fight')L.gold=0;if(bad.length)dmLog('sys','Not added to the loot: '+bad.join(', ')+' (magic items come only from the app’s treasure rolls).')}}catch(e){}return lf.call(this,c,L,src)};
  /* sharing: a magic item goes to its new owner as itself */
  const ia=pcInvAdd;pcInvAdd=function(st,name,qty){const P=F26.pend;if(P){const k=P.findIndex(x=>x.name===name);if(k>=0){const x=P.splice(k,1)[0];for(let n=0;n<(qty||1);n++)st.inv.push({name,qty:1,mi:JSON.parse(JSON.stringify(x.mi))});return}}return ia.apply(this,arguments)};
  const ld=pcLootDone;pcLootDone=function(c){const L=c.party&&c.party.loot;F26.pend=L?L.items.filter(i=>i.mi).map(i=>({name:i.name,mi:i.mi})):null;
    const who=L?L.items.filter(i=>i.mi&&i.to&&i.to!=='pouch').map(i=>i.to):[];let r;try{r=ld.apply(this,arguments)}finally{F26.pend=null}
    try{if(!(c.party&&c.party.loot))[...new Set(who)].forEach(id=>g26AutoGear(c,id))}catch(e){console.error(e)}return r};
  const ps=pcSuggest;pcSuggest=function(c){ps.apply(this,arguments);try{const L=c.party.loot;if(!L)return;L.items.filter(i=>i.mi).forEach(i=>{const it={name:i.name,mi:i.mi};
      let best=null;pbLiving(c).forEach(id=>{const s=pbWith(c,id,()=>g26Want(c,it));if(s>0&&(!best||s>best.s))best={id,s}});pcAssign(c,L,i.k,best?best.id:'pouch')})}catch(e){console.error(e)}};
})();

/* ---------- Auto heroes: what they wear, what they drink ---------- */
const G26_PRI={ring:9,cloak:8,amulet:7,bracers:6,belt:5,gaunt:4,head:3};
function g26StrUser(ch){return ch.abilityScores.str.score>=ch.abilityScores.dex.score||['Fighter','Barbarian','Paladin'].includes(ch.class)&&ch.abilityScores.str.score>=13}
function g26Want(c,i){
  const ch=c.character,D=G26[i.mi.k],f=D.fx||{},w=pcWorn(ch);if(D.charges)return ['Wizard','Sorcerer','Warlock','Bard','Druid','Cleric'].includes(ch.class)?3:1;if(D.narr)return 1;
  if(f.wb)return pcWeaponProf(ch,i.mi.base)?3:0;
  if(f.acArmor){const a=ARMOR[i.mi.base];if(!a||!pcArmorProf(ch,a.kind))return 0;return pcACCalc(ch,i.mi.base,w.shield)+1>pcACCalc(ch,w.armor,w.shield)+(g26Items(c.state).some(x=>x.mi.eq&&x.mi.k==='a1')?1:0)?5:0}
  if(f.acShield){if(!pcArmorProf(ch,'shields'))return 0;if(w.shield)return 4;return (ch.attacks||[]).some(a=>{const W=WEAP[pcNormName(a.name)];return W&&/two-handed/.test(W.props)})||ch.spellcasting&&!['Cleric','Paladin'].includes(ch.class)?0:4}
  if(f.acBare)return !w.armor&&!w.shield?G26_PRI.bracers:0;
  if(f.set){const a=Object.keys(f.set)[0],base=ch.mag26&&ch.mag26.ab&&ch.mag26.ab[a]!=null?ch.mag26.ab[a]:ch.abilityScores[a].score;if(base>=f.set[a])return 0;
    if(a==='str'&&!g26StrUser(ch))return 0;if(a==='int'&&ch.class!=='Wizard')return 0;return G26_PRI[i.mi.k]}
  return G26_PRI[i.mi.k]||2;
}
function g26AutoGear(c,id){
  if(!pbOn(c)||c.combat||pbCtrl(c,id)==='manual')return;
  pbWith(c,id,()=>{const st=c.state,log=[];
    g26Items(st).filter(i=>!i.mi.eq&&g26Def(i).slot).map(i=>({i,s:g26Want(c,i)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).forEach(({i})=>{
      const D=g26Def(i);if(G26_SLOTS[D.slot]===1&&g26SlotUsed(st,D.slot,i.mi.u).length&&D.slot!=='armor'&&D.slot!=='shield')return;
      const r=g26Equip(c,i.mi.u);if(r&&r.ok)log.push(r.ok)});
    g26Items(st).filter(i=>i.mi.eq&&g26Def(i).att&&!i.mi.att&&!i.mi.pend).sort((a,b)=>(G26_PRI[b.mi.k]||0)-(G26_PRI[a.mi.k]||0)).forEach(i=>{if(g26AttN(st)<3){i.mi.pend=true;log.push('will attune to the '+i.name+' at the next short rest')}});
    g26Sync(c);if(log.length)dmLog('sys',c.character.name+' (Auto) '+log.join('; ')+'.')});
}
function g26PotFor(st){const o=['Potion of superior healing','Potion of greater healing','Potion of healing'];return o.find(n=>dmFindItem(st,n))||''}
function g26Weak(c,p){const s=p&&p.steps&&p.steps[0];if(!s)return true;if(s.t==='simple'||s.t==='move'||s.t==='dashTo')return true;if(s.t!=='atk')return false;const w=cbWeapon(c,s.w);return !!w&&pbAvg(w.dice)<=4.5}
(function(){
  const ap=pbActPlan;pbActPlan=function(c,onlyFoe){const p=ap.apply(this,arguments);try{const cb=c.combat,st=c.state;if(!cb||cb.pc.act||cb.pc.attackAction||onlyFoe)return p;
      if(st.hp>0&&st.hp<=st.hpMax/3){const n=g26PotFor(st);if(n)return {steps:[{t:'g26',k:'potion',n}],label:'Drink a '+n+' ('+st.hp+'/'+st.hpMax+' HP)'}}
      const wd=g26Items(st).find(i=>i.mi.k==='wand'&&i.mi.ch>0);if(wd&&g26Weak(c,p)){const f=cb.foes.filter(x=>cbActive(x)&&(!cb.map||mapD(c,'pc',x.id)<=120&&mapCover(c,'pc',x.id).lvl<3)).sort((a,b)=>a.hp-b.hp)[0];
        if(f)return {steps:[{t:'g26',k:'wand',u:wd.mi.u,tid:f.id}],label:'Wand of Magic Missiles at '+f.name}}}catch(e){console.error(e)}return p};
  const po=pbOptions;pbOptions=function(c){let out=po.apply(this,arguments);try{const cb=c.combat,st=c.state;if(!cb||cb.pc.act)return out;const add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};
      const n=g26PotFor(st);if(n&&st.hp<st.hpMax/2)add([{t:'g26',k:'potion',n}],'Drink a '+n+' ('+st.hp+'/'+st.hpMax+' HP)');
      const wd=g26Items(st).find(i=>i.mi.k==='wand'&&i.mi.ch>0);if(wd)cb.foes.filter(x=>cbActive(x)&&(!cb.map||mapD(c,'pc',x.id)<=120)).sort((a,b)=>a.hp-b.hp).slice(0,2).forEach(f=>add([{t:'g26',k:'wand',u:wd.mi.u,tid:f.id}],'Wand of Magic Missiles at '+f.name+' (3 darts, '+wd.mi.ch+' charges left)'));
      out.forEach((o,i)=>{o.id='A'+(i+1)})}catch(e){console.error(e)}return out};
  const ex=pbExec;pbExec=function(c,plan){const cb=c&&c.combat;if(!cb||!plan||!(plan.steps||[]).some(s=>s.t==='g26'))return ex.apply(this,arguments);
    const was=FX.src;FX.src='You';try{for(const s of plan.steps){if(!c.combat||!cbCanAct(c))break;if(s.t!=='g26'){ex.call(this,c,{steps:[s]});continue}
      let err='';if(s.k==='potion'){if(cb.pc.act)err='action used';else{cb.pc.act=true;err=g26Potion(c,s.n)||''}}else err=g26Wand(c,s.u,s.tid);if(err){cb.events.push('could not: '+err);break}}}
    finally{FX.src=was;if(c.combat)fxSync(c)}if(c.combat)return ex.call(this,c,{steps:[]})};
})();

/* ---------- the Dungeon Master is told ---------- */
function g26Wear(c){const L=[];g26Heroes(c).forEach(id=>g26With(c,id,()=>{const st=c.state,its=g26Items(st);const pot=st.inv.filter(i=>G26_POT[i.name]).map(i=>i.name+(i.qty>1?' x'+i.qty:''));if(!its.length&&!pot.length)return;
    L.push(c.character.name+': '+its.map(i=>i.name+(i.mi.eq?' (worn'+(g26Def(i).att?(i.mi.att?', attuned':', not attuned: no effect'):'')+')':' (carried)')+(i.mi.k==='wand'?' '+i.mi.ch+'/7 charges':'')).concat(pot).join(', '))}));return L}
(function(){
  const dp=dmPrompt;dmPrompt=function(c,input){let t=dp.apply(this,arguments);try{const L=g26Wear(c);
      t=t.replace(/(\{"op":"quest_update"[^\n]*\n)/,'$1   {"op":"treasure","kind":"minor" | "major" | "hoard","from":"the bandit chief’s chest"}  (asks the APP to roll treasure: you may only choose the kind and describe it; at most one per reply; a hoard at most once every 3 days)\n');
      const S=pbOn(c)?pbCapState(c):c.state;
      t+='\n\nMAGIC ITEMS (tracked by the app): '+(L.length?L.join('; '):'none')+'.\nRules: never invent a magic item, its bonus or its charges, and never add one with add_item or loot. Treasure is rolled by the app: after a won fight, a finished quest and the end of a chapter it rolls by itself; otherwise use the "treasure" change. Never give coins in "loot" after a fight. Describe the treasure the app reports.'+(S.t26?'\nTREASURE JUST FOUND (rolled by the app; describe it, never change it): '+S.t26:'');
      if(S.t26&&input&&input.type!=='start')delete S.t26}catch(e){console.error(e)}return t};
  const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);try{const L=g26Wear(c);if(L.length)t=(t?t+'\n':'')+'MAGIC ITEMS: '+L.join('; ')}catch(e){}return t};
})();

(function(){const kn=pcKindName;pcKindName=function(it){if(it&&it.mi&&G26[it.mi.k])return G26[it.mi.k].r+' magic item'+(G26[it.mi.k].att?', needs attunement':'');const P=it&&G26_POT[it.name];if(P&&P.heal)return 'potion ('+P.r+'), heals '+P.heal;if(P)return 'potion ('+P.r+')';return kn.apply(this,arguments)}})();
