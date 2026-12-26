/* ===== LEVELING part 1: shared XP and level, the rules engine for levels 2-3, rests, DM prompt ===== */
function lvSneak(c){return Math.ceil(((c&&c.character&&c.character.level)||1)/2)+'d6'}
function lvIds(c){return c.party&&Array.isArray(c.party.members)?c.party.members.map(m=>m.id):[]}
function lvCS(c,id){return pbCS(c,id)}
function lvLevel(c){const ids=lvIds(c);if(!ids.length)return (c.character&&c.character.level)||1;return Math.max(...ids.map(id=>{const x=lvCS(c,id);return (x&&x.character&&x.character.level)||1}))}
function lvXp(c){const ids=lvIds(c);if(!ids.length)return (c.state&&c.state.xp)||0;return Math.max(0,...ids.map(id=>{const s=pbSt(c,id);return (s&&s.xp)||0}))}
function lvMode(c){return c&&c.settings&&c.settings.leveling==='milestone'?'milestone':'xp'}
function lvNextXp(c){const L=lvLevel(c);return L<LV_XP.length-1?LV_XP[L+1]:null}
function lvP(c){const P=c.party;if(!P)return {};if(!Array.isArray(P.lvHist))P.lvHist=[];return P}
/* a level up is waiting (XP mode: enough XP; Milestone mode: a confirmed milestone) */
function lvReady(c){
  if(!c||!c.party||c.ended)return false;const P=c.party;if(P.lvl)return true;
  const L=lvLevel(c);if(L>=LV_MAX)return false;
  return lvMode(c)==='milestone'?(P.msOk||0)>0:lvXp(c)>=LV_XP[L+1];
}
function lvWhyNot(c){return c.combat?'Level up after the fight.':DM.busy?'Wait for the Dungeon Master.':c.pending?'Finish the roll that is waiting first.':''}
/* XP for every living member (5E: each character has the same XP track in a shared party) */
function lvGiveXp(c,n,why,extra){
  n=Math.max(0,Math.floor(n));if(!n)return 0;
  lvIds(c).forEach(id=>{const s=pbSt(c,id);if(s&&!(s.death&&s.death.dead))s.xp=(s.xp||0)+n});
  dmLog('sys','+'+n+' XP'+(why?' ('+why+')':'')+'.',Object.assign({lvxp:1},extra||{}));
  return n;
}
const LV_DAYCAP=300;
function lvDmAward(c,a){
  if(!a||typeof a!=='object')return;
  const n=Math.round(+a.amount),why=dmClean(a.reason,120);
  if(!Number.isFinite(n)||n<10||n>150||!why){dmLog('sys','An XP award from the Dungeon Master was not applied (it must be 10 to 150 XP with a reason).',{lvxp:1});return}
  const P=lvP(c),day=pbCapState(c).day||1;if(!P.xpDay||P.xpDay.day!==day)P.xpDay={day,used:0};
  const room=Math.max(0,LV_DAYCAP-P.xpDay.used),g=Math.min(n,room);
  if(!g){dmLog('sys','XP award not applied: the party already got '+LV_DAYCAP+' XP outside fights today.',{lvxp:1});return}
  P.xpDay.used+=g;lvGiveXp(c,g,why+(g<n?'; capped at '+LV_DAYCAP+' XP per day outside fights':''));
}

/* ---------- what a member gets at a new level ---------- */
function lvHasFeat(ch,n){return (ch.features||[]).some(f=>f.name===n)}
function lvSpellLevel(n){return Object.keys(LV_L2).some(k=>LV_L2[k].includes(n))||(LV_SPD[n]&&!LV_L1.paladin.includes(n)&&!LV_L1.ranger.includes(n))?2:1}
function lvAlways(ch,L){const cls=lvCls(ch),o=[];
  if(cls==='cleric'){o.push('Bless','Cure Wounds');if(L>=3)o.push('Lesser Restoration','Spiritual Weapon')}
  if(cls==='paladin'&&L>=3)o.push('Protection from Evil and Good','Sanctuary');
  if(cls==='druid'&&L>=3&&ch.landType&&LV_LAND[ch.landType])o.push(...LV_LAND[ch.landType][1]);
  return o}
function lvClassList(ch,maxLv){const cls=lvCls(ch),K=CLASSES[cls];let a=[];
  if(maxLv>=1)a=a.concat(LV_L1[cls]||((K.spell&&K.spell.list)||[])).concat(cls==='warlock'?LV_L1.warlockFiend:[]);
  if(maxLv>=2)a=a.concat(LV_L2[cls]||[]);
  return [...new Set(a)]}
function lvKnownNames(ch){const sp=ch.spellcasting;if(!sp)return [];return (sp.firstLevelSpells||[]).concat(sp.secondLevelSpells||[]).map(s=>s.name)}
function lvSkillKnown(ch,n){const s=ch.skills[n];return !!(s&&s.proficient)}
/* every choice a member must make for one level (each choice: key, title, n, options with a reason when not allowed) */
function lvChoices(c,id,L,picks){
  picks=picks||{};
  return pbWith(c,id,()=>{const ch=c.character,cls=lvCls(ch),K=CLASSES[cls],out=[],F=ch.abilityScores;
    const sub=LV_SUB[cls];
    if(sub&&sub[0]===L)out.push({key:'sub',title:sub[2],help:'SRD 5.1 includes one '+sub[2].toLowerCase()+' for the '+K.name+'.',n:1,opts:[{v:sub[1],label:sub[1],sub:'The SRD option for this class'}]});
    if(cls==='druid'&&L===2){
      out.push({key:'land',title:'Land of your circle',help:'Your land gives you two always-prepared spells at level 3.',n:1,opts:Object.keys(LV_LAND).map(k=>({v:k,label:LV_LAND[k][0],sub:'Level 3 spells: '+LV_LAND[k][1].join(', ')}))});
      const known=(ch.spellcasting.cantrips||[]).map(x=>String(x).replace(/\s*\(.*\)$/,''));
      out.push({key:'dcan',title:'Bonus cantrip',help:'One more druid cantrip.',n:1,opts:K.spell.cants.map(n=>({v:n,label:n,dis:known.includes(n)?'Already known':''}))});
    }
    if((cls==='paladin'||cls==='ranger')&&L===2)out.push({key:'style',title:'Fighting Style',n:1,opts:LV_STYLES[cls].map(s=>({v:s,label:s,sub:LV_STYLE[s][0],dis:lvHasFeat(ch,'Fighting Style: '+s)?'Already known':(s==='Protection'&&!pcArmorProf(ch,'shields')?'Needs shield proficiency':'')}))});
    if(cls==='ranger'&&L===3)out.push({key:'prey',title:"Hunter's Prey",n:1,opts:Object.keys(LV_PREY).map(k=>({v:k,label:k,sub:LV_PREY[k]}))});
    if(cls==='bard'&&L===3){
      out.push({key:'lore',title:'Bonus Proficiencies (College of Lore)',help:'Three skills you are not yet proficient in.',n:3,opts:SKILLS.map(s=>({v:s[0],label:s[0],sub:ABN[s[1]],dis:lvSkillKnown(ch,s[0])?'Already proficient':''}))});
      out.push({key:'exp',title:'Expertise',help:'Two skills you are already proficient in (your Lore picks count too). Your proficiency bonus is doubled for them.',n:2,opts:SKILLS.map(s=>{const k=ch.skills[s[0]],lore=(picks.lore||[]).includes(s[0]);
        return {v:s[0],label:s[0],sub:ABN[s[1]],dis:k&&k.expertise?'Already has Expertise':(k&&k.proficient)||lore?'':'Not proficient'}})});
    }
    if(cls==='sorcerer'&&L===3)out.push({key:'meta',title:'Metamagic',help:'Two options. Using them needs sorcery points.',n:2,opts:Object.keys(LV_META).map(k=>({v:k,label:k,sub:LV_META[k]}))});
    if(cls==='warlock'&&L===2)out.push({key:'inv',title:'Eldritch Invocations',help:'Two invocations. Some need a cantrip, a pact or a higher level.',n:2,opts:Object.keys(LV_INV).map(k=>{const x=LV_INV[k],ok=!x[3]||x[3](ch);return {v:k,label:k,sub:x[0],dis:ok?'':'Needs '+x[2]}})});
    if(cls==='warlock'&&L===3){
      out.push({key:'pact',title:'Pact Boon',n:1,opts:Object.keys(LV_PACTB).map(k=>({v:k,label:LV_PACTB[k][0],sub:LV_PACTB[k][1]}))});
      if((picks.pact||[])[0]==='tome'){const known=(ch.spellcasting.cantrips||[]).map(x=>String(x).replace(/\s*\(.*\)$/,''));
        const all=[...new Set(Object.keys(CLASSES).flatMap(k=>(CLASSES[k].spell&&CLASSES[k].spell.cants)||[]))].sort();
        out.push({key:'tome',title:'Book of Shadows cantrips',help:'Three cantrips from any class list.',n:3,opts:all.map(n=>({v:n,label:n,dis:known.includes(n)?'Already known':''}))})}
    }
    /* spells */
    const maxLv=lvMaxSpell(cls,L),known=lvKnownNames(ch),lab=n=>{const l=lvSpellLevel(n);return l===2?'2nd level':'1st level'};
    const sOpt=(n,extra)=>{const l=lvSpellLevel(n);return {v:n,label:n,sub:lab(n)+' · '+(LV_SPD[n]?LV_SPD[n][1]:visSpellText(n)),dis:known.includes(n)?'Already known':l>maxLv?'Needs 2nd-level slots (level 3)':(extra||'')}};
    if(LV_KNOWN[cls]){const add=(LV_KNOWN[cls][L]||0)-(LV_KNOWN[cls][L-1]||0);
      if(add>0){const list=lvClassList(ch,2);out.push({key:'spells',title:cls==='ranger'&&L===2?'Ranger spells':'New spell'+(add>1?'s':''),help:'Spells you learn from the '+K.name+' list'+(maxLv>=2?' (up to 2nd level)':' (1st level)')+'.',n:add,opts:list.map(n=>sOpt(n)).sort((a,b)=>(!!a.dis)-(!!b.dis)||lvSpellLevel(b.v)-lvSpellLevel(a.v)||a.v.localeCompare(b.v))})}}
    if(cls==='wizard'){const list=lvClassList(ch,2);out.push({key:'book',title:'Spellbook: two new spells',help:'Copy two wizard spells into your spellbook'+(maxLv>=2?' (up to 2nd level)':' (1st level)')+'.',n:2,opts:list.map(n=>sOpt(n)).sort((a,b)=>(!!a.dis)-(!!b.dis)||lvSpellLevel(b.v)-lvSpellLevel(a.v)||a.v.localeCompare(b.v))})}
    const pn=lvPrepN(ch,L);
    if(pn>0){const al=lvAlways(ch,L).concat(cls==='druid'&&(picks.land||[])[0]&&L>=3?LV_LAND[picks.land[0]][1]:[]);
      let pool;if(cls==='wizard')pool=[...new Set(known.concat(picks.book||[]))];else pool=lvClassList(ch,maxLv);
      pool=pool.filter(n=>!al.includes(n));
      const cur=(ch.spellcasting?(ch.spellcasting.firstLevelSpells||[]).concat(ch.spellcasting.secondLevelSpells||[]):[]).filter(s=>s.prepared!==false&&!al.includes(s.name)).map(s=>s.name);
      out.push({key:'prep',title:'Prepared spells',help:'Choose '+pn+' spell'+(pn===1?'':'s')+' to have ready ('+(cls==='paladin'?'Charisma modifier + half your level':cls==='wizard'?'Intelligence modifier + level':'Wisdom modifier + level')+'). '+(al.length?'Always prepared, not counted: '+al.join(', ')+'.':'')+' You can change them after each long rest.',n:pn,def:cur,
        opts:pool.map(n=>{const l=lvSpellLevel(n);return {v:n,label:n,sub:lab(n)+' · '+(LV_SPD[n]?LV_SPD[n][1]:visSpellText(n)),dis:l>maxLv?'Needs 2nd-level slots (level 3)':''}}).sort((a,b)=>(!!a.dis)-(!!b.dis)||a.v.localeCompare(b.v))})}
    out.forEach(x=>{x.opts.forEach(o=>{o.dis=o.dis||''});const ok=x.opts.filter(o=>!o.dis);if(x.n>ok.length)x.n=ok.length});
    return out.filter(x=>x.n>0);
  });
}
function lvChoiceOk(ch,picks){return ch.every(x=>{const v=picks[x.key]||[];return v.length===x.n&&v.every(p=>x.opts.some(o=>o.v===p&&!o.dis))&&new Set(v).size===v.length})}
/* Auto-level: simple, sensible picks */
function lvAuto(c,id,L){
  const picks={};let ch=lvChoices(c,id,L,picks);
  const C=pbCS(c,id).character,F=C.abilityScores;
  for(let pass=0;pass<3;pass++){
    ch.forEach(x=>{if(picks[x.key]&&picks[x.key].length===x.n)return;const ok=x.opts.filter(o=>!o.dis).map(o=>o.v);let pick=[];
      const top=(arr,n)=>arr.slice(0,n);
      switch(x.key){
        case 'sub':case 'pact':pick=[x.key==='pact'?'tome':ok[0]];break;
        case 'land':pick=['forest'];break;
        case 'dcan':pick=top(['Produce Flame','Shillelagh','Poison Spray','Guidance','Resistance'].filter(n=>ok.includes(n)).concat(ok),1);break;
        case 'style':{const rng=(C.attacks||[]).some(a=>WEAP[pcNormName(a.name)]&&WEAP[pcNormName(a.name)].rng==='R'&&F.dex.modifier>=F.str.modifier);pick=[rng&&ok.includes('Archery')?'Archery':'Defense'];break}
        case 'prey':pick=['Colossus Slayer'];break;
        case 'lore':pick=top(ok.slice().sort((a,b)=>F[SKILLS.find(s=>s[0]===b)[1]].modifier-F[SKILLS.find(s=>s[0]===a)[1]].modifier||['Perception','Insight','Stealth','Persuasion','Arcana'].indexOf(b)-['Perception','Insight','Stealth','Persuasion','Arcana'].indexOf(a)),3);break;
        case 'exp':pick=top(ok.slice().sort((a,b)=>(['Perception','Persuasion','Stealth','Deception','Insight'].indexOf(a)+1||9)-(['Perception','Persuasion','Stealth','Deception','Insight'].indexOf(b)+1||9)),2);break;
        case 'meta':pick=['Quickened Spell','Twinned Spell'];break;
        case 'inv':pick=top(['Agonizing Blast','Armor of Shadows','Devil\'s Sight','Beguiling Influence'].filter(n=>ok.includes(n)),2);break;
        case 'tome':pick=top(['Guidance','Fire Bolt','Sacred Flame','Light','Vicious Mockery','Mage Hand'].filter(n=>ok.includes(n)).concat(ok),3);break;
        case 'spells':case 'book':{const r=ok.slice().sort((a,b)=>lvRank(a)-lvRank(b));const two=r.filter(n=>lvSpellLevel(n)===2);pick=(two.length&&x.n>0?[two[0]]:[]).concat(r.filter(n=>!two.length||n!==two[0])).slice(0,x.n);break}
        case 'prep':{const keep=(x.def||[]).filter(n=>ok.includes(n));const rest=ok.filter(n=>!keep.includes(n)).sort((a,b)=>lvRank(a)-lvRank(b));pick=keep.concat(rest).slice(0,x.n);break}
        default:pick=top(ok,x.n);
      }
      picks[x.key]=[...new Set(pick.filter(v=>ok.includes(v)))].slice(0,x.n);
      if(picks[x.key].length<x.n)picks[x.key]=picks[x.key].concat(ok.filter(v=>!picks[x.key].includes(v))).slice(0,x.n);
    });
    ch=lvChoices(c,id,L,picks);
  }
  ch.forEach(x=>{const v=picks[x.key]||[];if(!(v.length===x.n&&v.every(p=>x.opts.some(o=>o.v===p&&!o.dis)))){const ok=x.opts.filter(o=>!o.dis).map(o=>o.v);picks[x.key]=(v.filter(p=>ok.includes(p)).concat(ok.filter(p=>!v.includes(p)))).slice(0,x.n)}});
  Object.keys(picks).forEach(k=>{if(!ch.some(x=>x.key===k))delete picks[k]});
  return picks;
}
/* HP gained at a level: average (half the die + 1) or a roll by the app, plus Constitution, plus Draconic Resilience / Dwarven Toughness */
function lvHpBonus(ch){return ch.abilityScores.con.modifier+(lvHasFeat(ch,'Draconic Resilience')?1:0)+(lvHasFeat(ch,'Dwarven Toughness')?1:0)}
function lvHpAvg(ch){const hd=CLASSES[lvCls(ch)].hd;return Math.max(1,hd/2+1+lvHpBonus(ch))}
function lvHpRoll(ch){const hd=CLASSES[lvCls(ch)].hd,d=dmDie(hd);return {die:hd,roll:d,gain:Math.max(1,d+lvHpBonus(ch))}}
function lvSkillSet(ch,name,prof,exp){
  const s=ch.skills[name];if(!s)return;const pb=ch.proficiencyBonus||2,j=ch.jack?Math.floor(pb/2):0;
  const was=s.expertise?2*pb:s.proficient?pb:j;if(prof)s.proficient=true;if(exp){s.proficient=true;s.expertise=true}
  const now=s.expertise?2*pb:s.proficient?pb:j;s.bonus+=now-was;if(name==='Perception')ch.passivePerception+=now-was;
}
function lvPushFeat(ch,src,name,text,status,L){ch.features=ch.features||[];if(ch.features.some(f=>f.name===name))return;ch.features.push({source:src,name,text,lvl:L,status})}
/* applies one level to one member; returns a short summary */
function lvApply(c,id,L,plan){
  return pbWith(c,id,()=>{
    const ch=c.character,st=c.state,cls=lvCls(ch),K=CLASSES[cls],from=ch.level||1,F=dmFeat(c),P=plan.picks||{},sum=[];
    const gain=plan.hp.gain;
    ch.level=L;ch.hitPointMax+=gain;st.hpMax+=gain;if(st.hp>0)st.hp=Math.min(st.hpMax,st.hp+gain);
    ch.hitDice=L+'d'+K.hd;st.hd.max=L;st.hd.die='d'+K.hd;ch.proficiencyBonus=2;
    sum.push('+'+gain+' HP ('+(plan.hp.mode==='roll'?'rolled d'+K.hd+' ['+plan.hp.roll+']':'average')+')');
    /* spellcasting: new for paladins and rangers at level 2 */
    if(LV_KIND[cls]){
      if(!ch.spellcasting&&(cls==='paladin'||cls==='ranger')){const ab=cls==='paladin'?'cha':'wis',m=ch.abilityScores[ab].modifier;ch.spellcasting={ability:ab,saveDC:8+2+m,attackBonus:2+m,firstLevelSlots:0,cantrips:[],firstLevelSpells:[]}}
      const sp=ch.spellcasting,s=lvSlots(cls,L);
      if(LV_KIND[cls]==='pact'){const p=LV_PACT[L];sp.firstLevelSlots=p.n;sp.pactSlotLevel=p.lv;st.slots=Object.assign(st.slots||{used:0},{max:p.n,pact:true,lvl:p.lv});st.slots.used=Math.min(st.slots.used,p.n)}
      else{sp.firstLevelSlots=s[0];if(s[0]){st.slots=st.slots||{max:0,used:0};st.slots.max=s[0];st.slots.used=Math.min(st.slots.used,s[0])}
        sp.secondLevelSlots=s[1];if(s[1]){st.slots2=st.slots2||{max:0,used:0};st.slots2.max=s[1]}}
      sp.firstLevelSpells=sp.firstLevelSpells||[];sp.secondLevelSpells=sp.secondLevelSpells||[];
    }
    /* features of the level */
    (LV_FEAT[cls][L]||[]).forEach(f=>{if(f[0]==='Lay on Hands (15)'&&L!==3)return;lvPushFeat(ch,/^(Primal Path|Bard College|Druid Circle|Martial Archetype|Monastic Tradition|Sacred Oath|Ranger Archetype|Roguish Archetype|Arcane Tradition)/.test(f[0])?'Subclass':'Class',f[0],f[1],f[2],L)});
    if(P.sub&&P.sub[0])ch.subclass=P.sub[0];
    /* numbers that change with the level */
    if(cls==='monk'&&L===2){ch.speed+=10;sum.push('speed +10 ft')}
    if(cls==='bard'&&L===2&&!ch.jack){ch.jack=true;const pb=ch.proficiencyBonus||2,j=Math.floor(pb/2);SKILLS.forEach(s=>{const k=ch.skills[s[0]];if(k&&!k.proficient){k.bonus+=j;if(s[0]==='Perception')ch.passivePerception+=j}});ch.initiative+=j;sum.push('Jack of All Trades: +'+j+' to checks without proficiency and initiative')}
    if(P.lore)P.lore.forEach(n=>lvSkillSet(ch,n,true,false));
    if(P.exp)P.exp.forEach(n=>lvSkillSet(ch,n,false,true));
    if(P.style&&P.style[0]){const s=P.style[0];lvPushFeat(ch,'Class','Fighting Style: '+s,LV_STYLE[s][0],LV_STYLE[s][1],L);
      if(s==='Defense'&&pcWorn(ch).armor){ch.armorClass+=1;st.ac+=1;sum.push('AC +1 (Defense)')}
      if(s==='Archery'||s==='Dueling')(ch.attacks||[]).forEach(a=>{const k=pcNormName(a.name);if(!WEAP[k])return;const n=pcWeaponAtk(ch,k);a.attackBonus=n.attackBonus;a.damage=n.damage})}
    if(P.prey&&P.prey[0])lvPushFeat(ch,'Subclass',"Hunter's Prey: "+P.prey[0],LV_PREY[P.prey[0]],'auto',L);
    if(P.meta)P.meta.forEach(k=>lvPushFeat(ch,'Class','Metamagic: '+k,LV_META[k],'next',L));
    if(P.inv)P.inv.forEach(k=>{lvPushFeat(ch,'Class','Eldritch Invocation: '+k,LV_INV[k][0],LV_INV[k][1],L);if(k==='Beguiling Influence'){lvSkillSet(ch,'Deception',true,false);lvSkillSet(ch,'Persuasion',true,false)}});
    if(P.pact&&P.pact[0]){const b=LV_PACTB[P.pact[0]];lvPushFeat(ch,'Class',b[0],b[1],b[2],L);ch.pact=P.pact[0];
      if(P.pact[0]==='chain'&&!lvKnownNames(ch).includes('Find Familiar'))ch.spellcasting.firstLevelSpells.push({name:'Find Familiar',prepared:true,extra:true});
      if(P.pact[0]==='tome'&&P.tome)P.tome.forEach(n=>ch.spellcasting.cantrips.push(n))}
    if(P.land&&P.land[0]){ch.landType=P.land[0];lvPushFeat(ch,'Subclass','Circle of the Land: '+LV_LAND[P.land[0]][0],'Your circle draws power from the '+LV_LAND[P.land[0]][0].toLowerCase()+'. At level 3 you always have '+LV_LAND[P.land[0]][1].join(' and ')+' prepared.','listed',L)}
    if(P.dcan)P.dcan.forEach(n=>ch.spellcasting.cantrips.push(n));
    /* spells */
    const sp=ch.spellcasting;
    if(sp){
      const put=(n,prep,extra)=>{const l=lvSpellLevel(n),arr=l===2?sp.secondLevelSpells:sp.firstLevelSpells;const e=arr.find(s=>s.name===n);if(e){e.prepared=prep;if(extra)e.always=true}else arr.push(Object.assign({name:n,prepared:prep},extra?{always:true}:{}))};
      if(P.spells)P.spells.forEach(n=>put(n,true));
      if(P.book)P.book.forEach(n=>put(n,false));
      if(P.prep){const al=lvAlways(ch,L),set=new Set(P.prep);
        if(cls==='wizard'){sp.firstLevelSpells.concat(sp.secondLevelSpells).forEach(s=>{s.prepared=set.has(s.name)})}
        else{sp.firstLevelSpells=sp.firstLevelSpells.filter(s=>s.extra);sp.secondLevelSpells=sp.secondLevelSpells.filter(s=>s.extra);P.prep.forEach(n=>put(n,true));al.forEach(n=>put(n,true,true))}}
      else lvAlways(ch,L).forEach(n=>put(n,true,true));
    }
    /* class resources */
    const r0=lvRes(ch,from),r1=lvRes(ch,L);
    Object.keys(r1).forEach(k=>{const was=F[k]==null?(r0[k]!=null?r0[k]:0):F[k];F[k]=Math.min(r1[k],was+(r1[k]-(r0[k]||0)));if(r1[k]!==(r0[k]||0))sum.push(LV_RESN[k]+' '+(r0[k]||0)+' → '+r1[k])});
    if(cls==='druid'&&L>=2&&F.natrec==null)F.natrec=true;
    ch.levelUps=(ch.levelUps||[]).concat([{to:L,hp:gain,mode:plan.hp.mode,picks:libCopy(P),t:Date.now()}]);
    return sum;
  });
}

/* ---------- rests: class resources, Arcane Recovery and Natural Recovery by level ---------- */
function lvRecover(c,budget){
  const st=c.state,got=[];
  if(budget>=3&&st.slots3&&st.slots3.used>0){st.slots3.used--;budget-=3;got.push('one 3rd-level slot')}
  if(budget>=2&&st.slots2&&st.slots2.used>0){st.slots2.used--;budget-=2;got.push('one 2nd-level slot')}
  let n=0;while(budget>0&&st.slots&&!st.slots.pact&&st.slots.used>0){st.slots.used--;budget--;n++}
  if(n)got.push(n+' 1st-level slot'+(n>1?'s':''));
  return got.join(' and ');
}
(function(){
  const base=cbRestFeat;
  cbRestFeat=function(c,kind){
    const ch=c.character,L=(ch&&ch.level)||1;if(L<2)return base.apply(this,arguments);
    const st=c.state,F=dmFeat(c),R=lvRes(ch,L),wiz=cbCls(c)==='Wizard',arc=F.arcane;
    if(wiz)F.arcane=false;
    const out=base.apply(this,arguments);
    if(wiz&&kind!=='long')F.arcane=arc;
    if(kind==='long'){Object.keys(R).forEach(k=>F[k]=R[k]);F.natrec=true;F.arcane=true;if(st.slots2)st.slots2.used=0}
    else{
      ['ki','cd','surge','ws'].forEach(k=>{if(R[k]!=null&&(F[k]==null||F[k]<R[k])){F[k]=R[k];out.push(LV_RESN[k]+' restored')}});
      const bud=Math.ceil(L/2);
      if(wiz&&F.arcane&&((st.slots&&st.slots.used)||(st.slots2&&st.slots2.used)||(st.slots3&&st.slots3.used))){const g=lvRecover(c,bud);if(g){F.arcane=false;out.push('Arcane Recovery: '+g+' regained')}}
      if(lvHasFeat(ch,'Natural Recovery')&&F.natrec!==false&&((st.slots&&st.slots.used)||(st.slots2&&st.slots2.used)||(st.slots3&&st.slots3.used))){const g=lvRecover(c,bud);if(g){F.natrec=false;out.push('Natural Recovery: '+g+' regained')}}
    }
    return out;
  };
  /* leveled characters (a new campaign, or a teammate) start with their level's dice, slots and resources */
  const bn=dmNewState;
  dmNewState=function(ch){const st=bn.apply(this,arguments);try{const L=ch.level||1;if(L>1){st.hd.max=L;const cls=lvCls(ch);
    if(LV_KIND[cls]==='pact'){const p=LV_PACT[L];st.slots={max:p.n,used:0,pact:true,lvl:p.lv}}
    else if(ch.spellcasting){const s=lvSlots(cls,L);st.slots=s[0]?{max:s[0],used:0,pact:false}:null;st.slots2=s[1]?{max:s[1],used:0}:null}
    st.feat=Object.assign({rage:2,secondWind:true,loh:5,arcane:true,natrec:true},lvRes(ch,L));st.xp=LV_XP[L]}}catch(e){console.error(e)}return st};
  const bm=pyMemState;
  pyMemState=function(ch){const r=bm.apply(this,arguments);try{if((ch.level||1)>1){const s=dmNewState(ch);r.slots2=s.slots2||null;r.feat=s.feat;r.xp=s.xp}}catch(e){}return r};
  /* DM-requested rolls: Danger Sense, Jack of All Trades on plain checks */
  const bm2=dmRollMath;
  dmRollMath=function(c,q){const m=bm2.apply(this,arguments);try{const ch=c.character,st=c.state;
    if(q.kind==='save'&&q.ab==='dex'&&lvHasFeat(ch,'Danger Sense')&&!st.cond.some(x=>['blinded','deafened','incapacitated'].includes(x)))m.adv.push('Danger Sense');
    if(ch.jack&&((q.kind==='check'&&!q.skill)||(q.kind==='tool'&&!dmProfHas(ch.proficiencies&&ch.proficiencies.tools,q.tool)))){const j=Math.floor((ch.proficiencyBonus||2)/2);m.bonus+=j;m.notes.push(sg(j)+' Jack of All Trades')}
    m.mode=m.adv.length&&m.dis.length?'normal':m.adv.length?'adv':m.dis.length?'dis':'normal'}catch(e){}return m};
  /* the DM's use_slot change for 2nd-level slots, and for characters above level 1 */
  const ba=dmApply;
  dmApply=function(c,changes){
    const ch=c&&c.character;if(!ch||(ch.level||1)<2||!Array.isArray(changes))return ba.apply(this,arguments);
    const mine=[],rest=[];changes.forEach(x=>{if(x&&String(x.op||'').toLowerCase()==='use_slot')mine.push(x);else rest.push(x)});
    const r=ba.call(this,c,rest);if(!mine.length)return r;
    mine.forEach(x=>{const st=c.state,lv=Number(x.level)||1,why=x.reason?' ('+dmClean(x.reason,60)+')':'';
      if(st.slots&&st.slots.pact){if(lv>(st.slots.lvl||1)){r.rejected.push('use_slot: pact slots are level '+(st.slots.lvl||1));return}if(st.slots.used>=st.slots.max){r.rejected.push('use_slot: no pact slots left');return}st.slots.used++;r.applied.push('Used a pact slot'+why+' ('+(st.slots.max-st.slots.used)+' left)');return}
      const pool=lv===2?st.slots2:lv===1?st.slots:null;
      if(!pool){r.rejected.push('use_slot: no '+(lv===2?'2nd':'1st')+'-level slots');return}
      if(pool.used>=pool.max){r.rejected.push('use_slot: no '+(lv===2?'2nd':'1st')+'-level slots left');return}
      pool.used++;r.applied.push('Used a '+(lv===2?'2nd':'1st')+'-level spell slot'+why+' ('+(pool.max-pool.used)+' left)')});
    return r;
  };
})();

/* ---------- the DM: levels, XP, resources; XP awards and milestones ---------- */
function lvResText(c,id){return pbWith(c,id,()=>{const ch=c.character,F=dmFeat(c),R=lvRes(ch,ch.level||1);return Object.keys(R).map(k=>LV_RESN[k]+' '+(F[k]!=null?F[k]:R[k])+'/'+R[k]).join(', ')})}
function lvSlotText(st){const a=[];if(st.slots)a.push((st.slots.max-st.slots.used)+' of '+st.slots.max+' '+(st.slots.pact?(['','1st','2nd','3rd'][st.slots.lvl||1]||'1st')+'-level pact slots (back on a short rest)':'1st-level'));if(st.slots2)a.push((st.slots2.max-st.slots2.used)+' of '+st.slots2.max+' 2nd-level');if(st.slots3)a.push((st.slots3.max-st.slots3.used)+' of '+st.slots3.max+' 3rd-level');return a.join(', ')||'none'}
(function(){
  const bt=dmStateText;
  dmStateText=function(st){let t=bt.apply(this,arguments);const c=DM.cur;try{if(!c||!c.party)return t;
    if(st.slots2||st.slots3||(st.slots&&st.slots.lvl>=2))t=t.replace(/Spell slots: [^\n]*/,'Spell slots: '+lvSlotText(st));
    const L=lvLevel(c),nx=lvNextXp(c);
    t=t.replace(/; experience \d+ XP/,'; party level '+L+', '+lvXp(c)+' XP'+(L>=LV_MAX?' (maximum level for now)':nx?' (next level at '+nx+' XP'+(lvMode(c)==='milestone'?'; milestone leveling':'')+')':''));
    const rs=lvResText(c,pbCurMount(c));if(rs)t+='\nClass resources: '+rs;
  }catch(e){}return t};
  const bs=dmSheetText;
  dmSheetText=function(ch){let t=bs.apply(this,arguments);try{const sp=ch.spellcasting;if(sp&&sp.secondLevelSpells&&sp.secondLevelSpells.length)t=t.replace(/(Spellcasting \([^\n]*)/,'$1; 2nd-level spells '+sp.secondLevelSpells.map(s=>s.name+(s.prepared===false?' (not prepared)':'')).join(', '));
    if(ch.subclass)t=t.replace(/^([^\n]*)/,'$1; subclass '+ch.subclass)}catch(e){}return t};
  const bp=dmPrompt;
  dmPrompt=function(c,input){let t=bp.apply(this,arguments);try{if(!c||!c.party)return t;
    const L=lvLevel(c),ms=lvMode(c)==='milestone';
    const rule='\nLEVELS (owned by the app): the party is level '+L+(L>=LV_MAX?' (the maximum for now)':'')+' with '+lvXp(c)+' XP'+(L<LV_MAX?' (level '+(L+1)+' at '+LV_XP[L+1]+' XP)':'')+'. Leveling: '+(ms?'MILESTONE':'XP')+'. Never change levels, hit points, slots or other numbers yourself; the app does it. '+
      'You may award XP outside fights for a completed quest, a clever solution or great roleplay with "xp_award": {"amount": 10 to 150, "reason": "short"} (the app allows at most '+LV_DAYCAP+' XP per in-game day outside fights; fights give XP automatically).'+
      (ms?' When the party reaches an important story milestone (a quest done, a turning point), propose it with "milestone": {"reason": "short"}; the player confirms it and the party levels up.':'')+
      (input&&input.type==='event'&&/^THE PARTY REACHED LEVEL/.test(String(input.text))?'':'');
    const fi=t.lastIndexOf('\n'+DM_FORMAT);if(fi>=0)t=t.slice(0,fi)+rule+t.slice(fi);else t+=rule;
    t+='\nLEVEL KEYS: also add "xp_award": null OR {"amount":50,"reason":"..."}'+(ms?' and "milestone": null OR {"reason":"..."}':'')+' to the JSON object.';
  }catch(e){console.error(e)}return t};
  const bh=dmHandle;
  dmHandle=function(c,o,input){const r=bh.apply(this,arguments);try{if(c.party&&o&&typeof o==='object'){
    if(o.xp_award&&!c.combat)lvDmAward(c,o.xp_award);
    if(o.milestone&&typeof o.milestone==='object'&&lvMode(c)==='milestone'&&lvLevel(c)<LV_MAX&&!c.party.msProp){const why=dmClean(o.milestone.reason,140);if(why){c.party.msProp={reason:why,t:Date.now()};dmLog('sys','Milestone proposed by the Dungeon Master: '+why+'.',{lvxp:1})}}
  }}catch(e){console.error(e)}return r};
})();
/* party-level teammates' resources in the party block */
(function(){
  const bn=pyNowText;
  pyNowText=function(c){let t=bn.apply(this,arguments);try{pyMembers(c).filter(m=>!m.cap).forEach(m=>{const st=m.state||{},extra=[];if(st.slots2)extra.push('2nd-level slots '+(st.slots2.max-st.slots2.used)+'/'+st.slots2.max);const rs=lvResText(c,m.id);if(rs)extra.push(rs);
    const nm=m.character.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');t=t.replace(new RegExp(nm+' HP (\\d+/\\d+)'),m.character.name+' HP $1 (level '+(m.character.level||1)+(m.character.subclass?', '+m.character.subclass:'')+(extra.length?'; '+extra.join(', '):'')+')')})}catch(e){}return t};
})();

/* ---------- a new campaign: everyone at the same level (generated teammates are raised with Auto-level) ---------- */
(function(){
  const bs=dmSave;
  dmSave=function(){let r=bs.apply(this,arguments);const c=DM.cur;
    try{if(c&&c.party&&!c.lvInit){pbHide(c,'lvInit',1);const L=lvLevel(c);
      if(L>1){const low=lvIds(c).filter(id=>(pbCS(c,id).character.level||1)<L);
        low.forEach(id=>{for(let l=(pbCS(c,id).character.level||1)+1;l<=L;l++){const picks=lvAuto(c,id,l);lvApply(c,id,l,{hp:{gain:lvHpAvg(pbCS(c,id).character),mode:'avg'},picks})}pbSt(c,id).hp=pbSt(c,id).hpMax});
        lvIds(c).forEach(id=>{const s=pbSt(c,id);if((s.xp||0)<LV_XP[L])s.xp=LV_XP[L]});
        if(low.length)dmLog('sys',low.map(id=>pbName(c,id)).join(', ')+' joined at level 1 and '+(low.length>1?'were':'was')+' raised to level '+L+' with Auto-level, to match the party.');
        r=bs.apply(this,arguments)}}}catch(e){console.error(e)}
    return r};
})();
