/* ===== PARTY PHASE C, part 2: what the DM receives and returns, orders, rolls by member, group checks ===== */
const PC_RITUAL=['Alarm','Comprehend Languages','Detect Magic','Detect Poison and Disease','Find Familiar','Identify','Illusory Script','Purify Food and Drink','Speak with Animals','Unseen Servant'];
const PC={mem:null,view:'main',item:'',to:'',msg:''};
function pcP(c){const P=c.party;if(!Array.isArray(P.pouch))P.pouch=[];if(P.pouchGp==null)P.pouchGp=0;if(!Array.isArray(P.chemLog))P.chemLog=[];
  /* every pair has a bond (a party without a written story starts at Friendly) */
  if(!Array.isArray(P.chem))P.chem=[];const ids=P.members.map(m=>m.id);for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)if(!pyPair(P,ids[i],ids[j]))P.chem.push({a:ids[i],b:ids[j],v:PY_MID[2],why:''});
  return P}
function pcCanCmd(c){return pbOn(c)&&!c.combat&&!c.ended&&!DM.busy&&!c.pending&&!(c.party.loot)}
function pcWhy(c){return c.combat?'Commands work outside fights.':DM.busy?'Wait for the Dungeon Master.':c.pending?'Finish the roll that is waiting first.':c.party.loot?'Share the loot first.':''}

/* ---------- the party block in the DM prompt ---------- */
function pcDlgRule(c,inCombat){
  const m=pcDlg(c);if(m==='off')return '';
  const n=inCombat?'at most ONE short line from one conscious teammate in this reply':m==='full'?'up to TWO short lines in total from conscious teammates per reply':'at most ONE short line from one conscious teammate per reply';
  return '- TEAMMATE DIALOGUE ('+(m==='full'?'Full':'Light')+'): teammates may speak: '+n+', each on its own line as Name: "line" and under 25 words. Base what they say on their personality, background, bonds and flaws, and on their chemistry with the others (warm when close, cool or teasing when distant). Unconscious teammates never speak. A teammate never decides or speaks for the captain, never invents a roll result, and says only what they would know. If an order clashes with their ideals or their chemistry with the captain is low, they may object briefly, but they still do it.\n';
}
function pcKnowRule(){return '- KNOWLEDGE: teammates know only what the party has seen and heard, plus their own backstory. They never reveal, hint at or confirm anything marked DM ONLY, any hidden story secret or any NPC secret.\n'}
function pcChemNow(c){const P=c.party;return (P.chem||[]).map(x=>pbName(c,x.a)+' & '+pbName(c,x.b)+': '+pyLvName(x.v)).join('; ')}
pyNowText=function(c){
  return pyMembers(c).filter(m=>!m.cap).map(m=>{const st=m.state||{},R=st.efx?Object.keys(st.efx):[],inv=(st.inv||[]).slice(0,8).map(i=>i.name+(i.qty>1?' x'+i.qty:''));
    return m.character.name+' HP '+st.hp+'/'+st.hpMax+(st.slots?', spell slots '+(st.slots.max-st.slots.used)+'/'+st.slots.max:'')+', conditions '+((st.cond||[]).join(', ')||'none')+', effects '+(R.join(', ')||'none')+', carries '+(inv.join(', ')||'nothing')+(st.inv&&st.inv.length>8?' and more':'')+', '+(st.gp||0)+' gp'}).join('; ');
};
pyPromptBlock=function(c,input){
  const P=pcP(c),M=pyMembers(c),cap=M.find(m=>m.cap);
  if(!P.dm)P.dm=pyDmSummary(c);
  const names=M.filter(m=>!m.cap).map(m=>m.character.name).join(', '),dl=pcDlg(c);
  const help=P.help?'\nHELP ACTION ACTIVE: '+pbName(c,P.help.by)+' is helping '+pbName(c,P.help.to)+': '+pbName(c,P.help.to)+'\'s next ability check has advantage (the app applies it).':'';
  const pouch=P.pouch.length||P.pouchGp?'\nPARTY POUCH (shared, not carried by anyone in particular): '+(P.pouch.map(i=>i.name+(i.qty>1?' x'+i.qty:'')).join(', ')||'no items')+(P.pouchGp?', '+P.pouchGp+' gp':'')+'.':'';
  return 'THE PARTY (tracked by the app): '+M.length+' heroes travel together. The CAPTAIN is '+cap.character.name+', the player character above. Teammates: '+names+'.\n'+
    '- "You" is always the captain. The player plays the captain and can give ORDERS to teammates, for example "Mira, check the door" or "Bram, stand guard while Mira picks the lock". Put every order you understand in "orders" (at most 3, in the order given). For an order that needs a check, give the skill or tool and a fair DC: the app checks that the member can do it, rolls with that member\'s own bonus and tells you the results. In that reply, narrate only up to the moment each ordered action begins. If you cannot tell who should act or what they should do, set "clarify" to one short question and leave "orders" empty.\n'+
    '- Without an order, teammates take no mechanical actions on their own: no rolls, spells, items, damage or healing for them. When you ask for a roll, say who rolls with "member": the captain by default; a teammate only when the player ordered them or the action clearly belongs to that teammate (for example a spell only they know). You may add "offer" to suggest a better-suited member ("Let Mira try, she is trained in Arcana").\n'+
    '- GROUP CHECKS: when the whole party tries something together (sneaking past guards, climbing a cliff), ask for one roll with "group": true. Everyone rolls and the group succeeds if at least half succeed.\n'+
    '- "changes" only ever apply to the captain. Treasure for the party (coins and SRD gear such as weapons, armor, potions, tools) goes in "loot", never in add_item or gold; the app lets the player share it out. Use add_item only for unique story items such as keys or letters.\n'+
    (dl==='off'?'- Teammates NEVER speak: no dialogue lines, no quoted words from them. Show them reacting, following and keeping watch in plain narration.\n':pcDlgRule(c,false))+pcKnowRule()+
    '- CHEMISTRY: the bond between two members has a named level (Strangers, Wary, Friendly, Trusted, Bonded). Use it for tone and banter only; it changes no game numbers. For a notable story moment between two members, you may propose a change in "chemistry" (+3 or -3, with a one-line reason). Never mention numbers.\n'+
    '- FIGHTS: every hero fights. When you start a combat, the app runs every hero\'s turn and rolls everything. With a party you may use up to 8 enemies; choose a fair fight for the number of heroes and the difficulty setting.\n'+
    'PARTY SUMMARY (saved when the campaign began; the chemistry below is newer):\n'+P.dm+'\n'+
    'CHEMISTRY NOW (levels only): '+pcChemNow(c)+'.\n'+
    'TEAMMATES NOW: '+pyNowText(c)+'.'+help+pouch;
};
const PC_FORMAT='PARTY KEYS: also add these keys to the JSON object:\n'+
' "orders": [] OR up to 3 of {"member":"Mira","action":"check" | "tool" | "cast" | "help" | "item" | "other","skill":"Investigation","ability":"int","tool":"Thieves\' tools","dc":13,"spell":"Detect Magic","item":"Potion of healing","target":"Bram","text":"what they do, a few words","clash":null OR "why this order goes against their ideals"}  (check: give skill or ability and dc; tool: tool, ability and dc; cast: spell, and target when it affects someone; help: target is the member they help; item: item and target; other: anything with no roll),\n'+
' "clarify": null OR "one short question when an order is unclear",\n'+
' in "roll" you may also give "member": "Mira" (who rolls), "group": true (everyone rolls), and "offer": {"member":"Pip","text":"Let Pip try, he is trained in Stealth"},\n'+
' "loot": null OR {"items":[{"name":"Shortsword","qty":1}],"gold":12,"from":"the goblins"}  (SRD item names only),\n'+
' "chemistry": [] OR up to 2 of {"a":"Mira","b":"Bram","change":3,"reason":"one short line"}  (change is 3 or -3).';
(function(){
  const base=dmPrompt;
  dmPrompt=function(c,input){
    let t=base.apply(this,arguments);
    try{
      if(!pbOn(c))return t;
      t=t.replace('The teammates stay silent and the captain is the one the scene speaks to.',pcDlg(c)==='off'?'The teammates stay silent and the captain is the one the scene speaks to.':'The captain is the one the scene speaks to; a teammate may add one short line.');
      if(input&&input.type==='event'&&/^THE COMBAT HAS ENDED \((victory|peace)/.test(String(input.text)))t=t.replace(/\n\nTHIS TURN:/,'\n\nLOOT AFTER THE FIGHT: if the defeated enemies carried weapons, armor, coins or other SRD gear worth taking, list it in "loot" (their typical gear and a few coins; nothing magical).\n\nTHIS TURN:');
      if(input&&input.type==='roll'&&/\n/.test(String(input.text)))t=t.replace('The app rolled the roll you asked for:','The app carried out the orders and rolled every roll (results are final):');
      t+='\n'+PC_FORMAT;
    }catch(e){console.error(e)}
    return t;
  };
  /* party fights: Full lets one conscious teammate say one short line per round */
  const bc=dmCombatPrompt;
  dmCombatPrompt=function(c,input){
    let t=bc.apply(this,arguments);
    try{if(pbCb(c)&&pcDlg(c)==='full'){
      t=t.replace('The heroes never speak: no dialogue lines for any hero (enemies may speak, each spoken line on its own line as Name: "line").','The captain never speaks. At most ONE short line (under 25 words) from one conscious teammate in this reply, on its own line as Name: "line"; enemies may speak too, each spoken line on its own line as Name: "line". Teammates say only what they would know and never reveal DM-only secrets.')
        .replace('(no dialogue for the heroes)','(at most one short teammate line, never the captain)');
    }}catch(e){}
    return t;
  };
})();

/* ---------- teammate lines: the app keeps only what the setting allows ---------- */
(function(){
  const bl=dmLog;
  dmLog=function(role,text,extra){
    const c=DM.cur;
    if(role==='dm'&&pbOn(c)&&!(extra&&extra.pcq)&&typeof text==='string'){const r=pcCleanDlg(c,text,!!c.combat);if(r.cut){text=r.text;extra=Object.assign({},extra||{},{dlgCut:r.cut,dlgLeak:r.leak})}}
    return bl.call(this,role,text,extra);
  };
  const bn=dmNarrHTML;
  dmNarrHTML=function(t){let h=bn.apply(this,arguments);const c=DM.cur;if(!pbOn(c))return h;
    return h.replace(/<p class="say spk(\d)"><b>([^<]*)<\/b>/g,(all,k,nm)=>{const id=pcFind(c,nm.replace(/&#39;/g,"'").replace(/&amp;/g,'&'),true);return id?'<p class="say spk'+k+' pbsay hc'+pbIdx(c,id)+'"><b>'+nm+'</b>':all});};
})();

/* ---------- what the DM returns: orders, who rolls, loot, chemistry ---------- */
function pcAsk(c,q){dmLog('dm',q,{pcq:1});c.suggestions=[]}
function pcSpells(c){return cbSpellList(c).map(s=>{const i=dmSpellInfo(s.raw);return {raw:s.raw,name:i.name,lv:i.l!=null?i.l:s.lv,info:i}})}
function pcBookRituals(c){const sp=c.character.spellcasting;if(!sp||c.character.class!=='Wizard')return [];return (sp.firstLevelSpells||[]).filter(s=>s.prepared===false&&PC_RITUAL.includes(s.name)).map(s=>({raw:s.name,name:s.name,lv:1,info:dmSpellInfo(s.name),book:true}))}
function pcRitualOk(c,name){return PC_RITUAL.includes(name)&&['Wizard','Cleric','Druid','Bard'].includes(c.character.class)}
/* a spell a hero may cast outside a fight: no attack or damage, no saving throws for others, not a reaction */
function pcUtility(i){if(i.t==='reaction')return false;if(i.k==='narr'||i.k==='heal'||i.k==='temp'||(i.k==='buff'&&i.fx==='mageArmor'))return true;return false}
function pcCheckOrder(c,x){
  if(!x||typeof x!=='object')return {err:'One order was not clear.'};
  const id=pcFind(c,x.member,false),txt=dmClean(x.text,120);
  if(!id)return {err:'There is no one called "'+dmClean(x.member,40)+'" in the party.'};
  const nm=pbName(c,id),st=pbSt(c,id);
  if(!pbConscious(st))return {err:nm+' is '+(pbDead(st)?'dead':'unconscious')+' and cannot act.'};
  const act=String(x.action||'other').toLowerCase(),clash=dmClean(x.clash,140);
  const base={id,nm,text:txt,clash};
  if(act==='check'||act==='tool'||act==='skill'){
    const q=dmNormRoll(act==='tool'?{type:'tool',tool:x.tool,ability:x.ability,dc:x.dc}:{type:'skill',skill:x.skill,ability:x.ability,dc:x.dc});
    if(!q||q.err)return {err:'The check for '+nm+' is unclear ('+((q&&q.err)||'no skill')+').'};
    q.who=id;q.reason=txt||'';return Object.assign(base,{kind:'roll',q});
  }
  if(act==='cast'){
    const want=String(x.spell||'').toLowerCase().trim();
    const s=pbWith(c,id,()=>pcSpells(c).concat(pcBookRituals(c)).find(s=>s.name.toLowerCase()===want));
    if(!s)return {err:nm+' does not know '+(x.spell?dmClean(x.spell,40):'that spell')+'.'};
    if(!pcUtility(s.info))return {err:s.name+' is a combat spell: outside a fight '+nm+' only casts utility and healing spells.'};
    if(pcArmorNP(pbCS(c,id).character))return {err:nm+' cannot cast spells while wearing armor without proficiency.'};
    const ritual=s.book||(s.lv>0&&!(st.slots&&st.slots.used<st.slots.max)&&pbWith(c,id,()=>pcRitualOk(c,s.name)));
    if(s.lv>0&&!ritual&&!(st.slots&&st.slots.used<st.slots.max))return {err:nm+' has no spell slots left for '+s.name+'.'};
    let to=x.target?pcFind(c,x.target,false):'';
    if((s.info.k==='heal'||s.info.fx==='mageArmor')&&!to)to=id;
    if(x.target&&!to)return {err:'Who should '+nm+' cast '+s.name+' on?'};
    if(s.info.k==='heal'&&to&&pbDead(pbSt(c,to)))return {err:pbName(c,to)+' is beyond healing.'};
    return Object.assign(base,{kind:'cast',raw:s.raw,name:s.name,lv:s.lv,to,ritual:!!ritual});
  }
  if(act==='help'){
    const to=pcFind(c,x.target,false);if(!to||to===id)return {err:'Who should '+nm+' help?'};
    if(!pbConscious(pbSt(c,to)))return {err:pbName(c,to)+' cannot act right now, so there is no check to help with.'};
    return Object.assign(base,{kind:'help',to});
  }
  if(act==='item'){
    const it=dmFindItem(st,x.item);if(!it)return {err:nm+' does not have '+(x.item?dmClean(x.item,40):'that item')+'.'};
    let to=x.target?pcFind(c,x.target,false):id;if(!to)return {err:'Who should get the '+it.name+'?'};
    return Object.assign(base,{kind:'item',item:it.name,to});
  }
  return Object.assign(base,{kind:'other'});
}
/* a spell cast outside a fight, by the app: slot, healing and other numbers */
function pcCastNow(c,o){
  const id=o.id,nm=pbName(c,id);
  return pbWith(c,id,()=>{const st=c.state,info=dmSpellInfo(o.raw);let t=nm+' casts '+o.name;
    if(o.ritual)t+=' as a ritual (10 extra minutes, no spell slot)';else if(o.lv>0){st.slots.used++;t+=' (1st-level slot, '+(st.slots.max-st.slots.used)+' left)'}else t+=' (cantrip)';
    const to=o.to||id,tn=pbName(c,to);
    if(info.k==='heal'){const S2=cbSpellStats(c,info),dr=cbRoll(info.d,false),n=Math.max(0,dr.total+S2.mod),ts=pbSt(c,to),was=ts.hp;
      const got=pbWith(c,to,()=>cbHealPc(c,n));t+=' on '+(to===id?'themself':tn)+': '+dr.text+' '+sg(S2.mod)+' = '+n+' → +'+got+' HP ('+tn+': '+ts.hp+'/'+ts.hpMax+')'+(was===0&&ts.hp>0?'. '+tn+' wakes up':'');
      if(was===0&&ts.hp>0&&to!==id)pcChem(c,id,to,6,nm+' brought '+tn+' back from the brink');return {text:t+'.',narr:false}}
    if(info.k==='temp'){const dr=cbRoll(info.d,false);st.temp=Math.max(st.temp||0,dr.total);return {text:t+': '+dr.text+' = '+dr.total+' temporary HP.',narr:false}}
    if(info.fx==='mageArmor'){pbSt(c,to).mageArmor=true;return {text:t+' on '+(to===id?'themself':tn)+': AC becomes 13 + Dexterity modifier while unarmored, until a long rest.',narr:false}}
    return {text:t+(o.to&&o.to!==id?' on '+tn:'')+'.',narr:true};
  });
}
function pcUseNow(c,o){
  const id=o.id,nm=pbName(c,id),st=pbSt(c,id),it=dmFindItem(st,o.item);if(!it)return {text:nm+' no longer has the '+o.item+'.',narr:false};
  const heal=pcItemHeal(it.name);
  if(heal){const to=o.to||id,tn=pbName(c,to),ts=pbSt(c,to);if(pbDead(ts))return {text:tn+' is beyond healing.',narr:false};
    pcInvTake(st,it.name,1);const dr=cbRoll(heal,false),was=ts.hp,got=pbWith(c,to,()=>cbHealPc(c,dr.total));
    if(was===0&&ts.hp>0&&to!==id)pcChem(c,id,to,6,nm+' got '+tn+' back on their feet');
    return {text:(to===id?nm+' drinks':nm+' gives '+tn)+' a '+it.name+': '+dr.text+' = '+dr.total+' → +'+got+' HP ('+tn+': '+ts.hp+'/'+ts.hpMax+')'+(was===0&&ts.hp>0?'. '+tn+' wakes up':'')+'.',narr:false};
  }
  return {text:nm+' uses the '+it.name+(o.text?' ('+o.text+')':'')+'.',narr:true};
}
function pcHelpNow(c,o){const P=c.party;P.help={by:o.id,to:o.to};return {text:pbName(c,o.id)+' helps '+pbName(c,o.to)+' (the Help action): '+pbName(c,o.to)+'\'s next ability check has advantage.',narr:false}}
function pcRunOrders(c,list){
  const rolls=[],res=[];let narr=false;
  list.forEach(o=>{
    if(o.clash)pcChem(c,o.id,c.party.captain,-3,'an order went against '+o.nm+'\'s ideals: '+o.clash);
    if(o.kind==='roll'){rolls.push(o.q);return}
    let r=null;
    if(o.kind==='cast')r=pcCastNow(c,o);else if(o.kind==='item')r=pcUseNow(c,o);else if(o.kind==='help')r=pcHelpNow(c,o);
    if(r){dmLog('sys',r.text,{hero:o.id,pcord:1});res.push(r.text);if(r.narr)narr=true}
  });
  return {rolls,res,narr};
}
(function(){
  const base=dmHandle;
  dmHandle=function(c,o,input){
    if(!pbOn(c)||!o||typeof o!=='object')return base.apply(this,arguments);
    base.apply(this,arguments);
    try{
      const P=pcP(c);
      /* who rolls the DM's roll, a group check, a better-suited member */
      if(c.pending&&o.roll&&typeof o.roll==='object'&&c.pending.kind!=='death'){
        const q=c.pending;
        if(o.roll.group===true)q.group=true;
        else{const w=pcFind(c,o.roll.member,false);if(w&&pbConscious(pbSt(c,w)))q.who=w;else if(w)dmLog('sys',pbName(c,w)+' cannot act right now, so '+pbName(c,P.captain)+' rolls instead.');}
        const of=o.roll.offer&&typeof o.roll.offer==='object'?o.roll.offer:null;
        if(of&&!q.group){const w=pcFind(c,of.member,false);if(w&&w!==(q.who||P.captain)&&pbConscious(pbSt(c,w)))q.offer={who:w,text:dmClean(of.text,80)||('Let '+pbName(c,w)+' try')}}
      }
      if(!c.combat&&!c.ended){
        const raw=Array.isArray(o.orders)?o.orders.slice(0,3):[],clar=dmClean(o.clarify,200);
        if(raw.length){
          const chk=raw.map(x=>pcCheckOrder(c,x)),bad=chk.filter(x=>x.err);
          if(bad.length){c.pending=null;c.oq=[];c.ores=[];pcAsk(c,bad.map(x=>x.err).join(' ')+' '+(clar||'What should happen instead?'))}
          else{
            const r=pcRunOrders(c,chk),q=r.rolls.concat(c.pending?[c.pending]:[]);
            c.ores=r.res.slice();c.oq=q.slice(1);c.pending=q[0]||null;
            if(!c.pending&&r.narr){const ev='THE PLAYER\'S ORDERS WERE CARRIED OUT by the app (final): '+r.res.join(' ')+' Narrate the outcome briefly.';c.followUp=c.followUp?ev+' ALSO: '+c.followUp:ev;c.ores=[]}
            if(!c.pending)c.ores=[];
          }
        }else if(clar&&!c.pending)pcAsk(c,clar);
      }
      if(o.loot&&!c.combat)pcLootFrom(c,o.loot,input&&input.type==='event'&&/^THE COMBAT HAS ENDED/.test(String(input.text))?'fight':'story');
      if(Array.isArray(o.chemistry))o.chemistry.slice(0,2).forEach(x=>{if(!x||typeof x!=='object')return;const a=pcFind(c,x.a,false),b=pcFind(c,x.b,false),d=+x.change,why=dmClean(x.reason,120);
        if(a&&b&&a!==b&&why&&(d===3||d===-3))pcChem(c,a,b,d,why)});
    }catch(e){console.error(e)}
  };
})();

/* ---------- rolls by any member, the Help action, group checks ---------- */
function pcWho(c,q){const P=c.party,w=q&&q.who;return w&&pbMem(c,w)&&pbConscious(pbSt(c,w))?w:P.captain}
(function(){
  const bm=dmRollMath;
  dmRollMath=function(c,q){
    const m=bm.apply(this,arguments);
    try{if(pbOn(c)){
      const P=c.party,me=pbCurMount(c),np=pcArmorNP(c.character);
      if(P.help&&P.help.to===me&&(q.kind==='check'||q.kind==='tool'))m.adv.push('Help from '+pbName(c,P.help.by));
      if(np&&(q.ab==='str'||q.ab==='dex')&&q.kind!=='death')m.dis.push(np+' without proficiency');
      m.mode=m.adv.length&&m.dis.length?'normal':m.adv.length?'adv':m.dis.length?'dis':'normal';
    }}catch(e){}
    return m;
  };
  const ba=cbPcAtkMods;
  cbPcAtkMods=function(c){const r=ba.apply(this,arguments);try{if(pbOn(c)){const np=pcArmorNP(c.character);if(np)r.dis.push(np+' without proficiency')}}catch(e){}return r};
  const bk=cbCastCheck;
  cbCastCheck=function(c){try{if(pbOn(c)&&pcArmorNP(c.character))return {err:'You cannot cast spells while wearing armor you are not proficient with.'}}catch(e){}return bk.apply(this,arguments)};
  if(typeof pbDamageSpells==='function'){const bd=pbDamageSpells;pbDamageSpells=function(c){if(pbOn(c)&&pcArmorNP(c.character))return [];return bd.apply(this,arguments)}}
  if(typeof pbHealPlan==='function'){const bh=pbHealPlan;pbHealPlan=function(c){if(pbOn(c)&&pcArmorNP(c.character))return null;return bh.apply(this,arguments)}}

  const br=dmRollNow;
  dmRollNow=function(){
    const c=DM.cur,q=c&&c.pending;
    if(!pbOn(c)||!q||q.kind==='death'||DM.busy||c.ended)return br.apply(this,arguments);
    const P=c.party;let text;
    if(q.group){
      const ids=pbLiving(c).filter(id=>pbConscious(pbSt(c,id))),parts=[];let ok=0;
      ids.forEach(id=>{const r=pbWith(c,id,()=>dmDoRoll(c,q));if(r.success)ok++;pcHelpUse(c,id,q);
        const t=dmRollText(r);dmLog('roll',(id===P.captain?'':pbName(c,id)+': ')+t,{roll:r,hero:id,group:1});parts.push(pbName(c,id)+' '+r.total+(r.success?' success':' failure'))});
      const need=Math.ceil(ids.length/2),win=ids.length>0&&ok>=need;
      dmLog('sys','Group check ('+dmRollLabel(q)+', DC '+q.dc+'): '+ok+' of '+ids.length+' succeeded, so the group '+(win?'succeeds':'fails')+(q.reason?' (for: '+q.reason+')':'')+'.',{pcgroup:1});
      text='GROUP '+dmRollLabel(q)+' vs DC '+q.dc+': '+parts.join(', ')+' → '+ok+' of '+ids.length+' succeeded (at least '+need+' needed): the group '+(win?'SUCCEEDS':'FAILS')+(q.reason?' (for: '+q.reason+')':'');
    }else{
      const who=pcWho(c,q),r=pbWith(c,who,()=>dmDoRoll(c,q)),nm=pbName(c,who);pcHelpUse(c,who,q);
      const t=dmRollText(r)+(q.reason?' (for: '+q.reason+')':'');
      dmLog('roll',(who===P.captain?'':nm+': ')+t,{roll:r,hero:who});text=nm+': '+t;
    }
    c.pending=null;c.ores=(c.ores||[]).concat([text]);
    if(c.oq&&c.oq.length){c.pending=c.oq.shift();dmSave();render(false);return}
    const all=c.ores;c.ores=[];c.oq=[];
    const ex=c.queuedEvent||'';c.queuedEvent=null;
    dmAsk({type:'roll',text:all.join('\n'),extra:ex});
  };
})();
function pcHelpUse(c,id,q){const P=c.party;if(P.help&&P.help.to===id&&(q.kind==='check'||q.kind==='tool'))P.help=null}
(function(){
  const ba=dmAct;
  dmAct=function(a,ds){if(a==='dmskip'&&DM.cur&&pbOn(DM.cur)){DM.cur.oq=[];DM.cur.ores=[]}return ba.apply(this,arguments)};
  const bs=dmSend;
  dmSend=function(){const c=DM.cur;if(pbOn(c)&&!c.combat&&!DM.busy){c.oq=[];c.ores=[]}return bs.apply(this,arguments)};
})();
/* the roll card names the member who rolls; group checks list everyone */
(function(){
  const base=dmRollCard;
  dmRollCard=function(c){
    const q=c.pending;if(!pbOn(c)||!q||q.kind==='death')return base.apply(this,arguments);
    if(q.group)return pcGroupCard(c,q);
    const who=pcWho(c,q),nm=pbName(c,who);
    let h=pbWith(c,who,()=>base.call(this,c));
    h=h.replace('<div class="pxnoteh">','<div class="pxnoteh">'+pbAv(c,who)).replace('<span class="pxrqt">Roll needed</span>','<span class="pxrqt">Roll needed · '+esc(nm)+'</span>');
    const more=c.oq&&c.oq.length?'<p class="pxrwhy pcthen">Then: '+esc(c.oq.map(x=>(x.group?'group ':'')+dmRollLabel(x)+(x.group?'':' for '+pbName(c,pcWho(c,x)))).join(', '))+'</p>':'';
    const of=q.offer&&pbMem(c,q.offer.who)&&pbConscious(pbSt(c,q.offer.who))?'<button type="button" class="btn pcoffer" data-act="popxpcoffer"'+(DM.busy?' disabled':'')+'>'+esc(q.offer.text)+'</button>':'';
    const at=h.lastIndexOf('</div></div>');
    return at<0?h:h.slice(0,at)+of+'</div>'+more+'</div>';
  };
})();
function pcGroupCard(c,q){
  const ids=pbLiving(c).filter(id=>pbConscious(pbSt(c,id))),need=Math.ceil(ids.length/2);
  HELP.pcgroup={t:'Group check',h:'<p>Everyone who is awake rolls the same check. The group succeeds if at least half of them succeed (5E group checks).</p><p>The app rolls every die with each hero\'s own bonus.</p>'};
  const rows=ids.map(id=>{const m=pbWith(c,id,()=>dmRollMath(c,q));return '<li>'+pbAv(c,id)+'<span>'+esc(pbName(c,id))+'</span><b class="pxnum">'+sg(m.bonus)+'</b>'+(m.mode!=='normal'?'<i class="'+m.mode+'">'+(m.mode==='adv'?'Adv.':'Dis.')+'</i>':'')+'</li>'}).join('');
  return '<div class="dmroll pxrollreq pxnote pcgroupc" role="group" aria-label="Group check"><div class="pxnoteh"><span class="pxrqt">Group check</span><b>'+esc(dmRollLabel(q))+'</b>'+helpBtn('pcgroup','How a group check works')+'</div>'+
    '<p class="pxrline">DC <span class="pxnum">'+q.dc+'</span> · at least <span class="pxnum">'+need+'</span> of <span class="pxnum">'+ids.length+'</span> must succeed</p><ul class="pcgl">'+rows+'</ul>'+
    (q.reason?'<p class="pxrwhy">'+esc(q.reason)+'</p>':'')+
    '<div class="pxnbtns"><button type="button" class="btn primary" data-act="dmroll"'+(DM.busy?' disabled':'')+'>'+pxIco('dice')+'Roll for everyone</button><button type="button" class="btn" data-act="dmskip"'+(DM.busy?' disabled':'')+'>Do something else</button></div></div>';
}
/* the chat line of a roll shows who rolled */
(function(){
  const base=visRollEntry;
  visRollEntry=function(e,i){let h=base.apply(this,arguments);const c=DM.cur;
    if(!pbOn(c)||!e||!e.hero||!pbMem(c,e.hero)||c.combat)return h;
    return h.replace('<span class="dform pxrs">','<span class="dform pxrs"><span class="pcrw">'+pbAv(c,e.hero)+'<b>'+esc(pbName(c,e.hero))+'</b></span>');
  };
})();
