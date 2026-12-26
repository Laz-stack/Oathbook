/* Party phase C tests (a)-(j) */
import {pbOpen,pcSetup} from './pc_head.mjs';
const {b,p,errs,URL}=await pbOpen({seed:+(process.argv[2]||31)});
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+extra:''));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);
await pcSetup(p,{});
/* test setup: Mira knows Detect Magic, Mage Armor and Comprehend Languages; Hilda knows Cure Wounds */
await E(()=>{const c=DM.cur;
  pbWith(c,nm('Mira'),()=>{const sp=c.character.spellcasting;sp.firstLevelSpells=[{name:'Detect Magic',prepared:true},{name:'Mage Armor',prepared:true},{name:'Magic Missile',prepared:true},{name:'Comprehend Languages',prepared:false}];c.state.slots.used=0});
  pbWith(c,nm('Hilda'),()=>{const sp=c.character.spellcasting;if(!sp.firstLevelSpells.some(s=>s.name==='Cure Wounds'))sp.firstLevelSpells.push({name:'Cure Wounds',prepared:true});c.state.slots.used=0});
  dmSave();render(false)});
const openParty=async()=>{await E(()=>{popClose({now:true});if(pxRailOn(DM.cur)){VIS.rtab='party';VIS.pin=true}else{VIS.tab='party';VIS.drawer=true;VIS.drawerAnim=false}render(false)});await p.waitForTimeout(50)};
const tapMember=async n=>{await openParty();await E(n=>{const id=nm(n);document.querySelector('.pyptab [data-act=popxpcmem][data-id="'+id+'"]').click()},n);await p.waitForTimeout(60)};

/* ===== (a) a command by tapping a member, and a typed order, with that member's own modifiers ===== */
await tapMember('Mira');
const a1=await E(()=>({pop:!!document.querySelector('#ddpop .pcmempop'),title:document.getElementById('ddt').textContent,cmds:[...document.querySelectorAll('#ddpop .pccmd')].map(b=>b.textContent+(b.disabled?'(off)':''))}));
ck(a1.pop&&a1.title==='Mira'&&a1.cmds.join(',')==='Check,Cast,Help,Use item,Say','tapping Mira in the Party panel opens her quick commands',JSON.stringify(a1));
await E(()=>{document.querySelector('[data-act=popxpcview][data-v=check]').click()});await p.waitForTimeout(40);
await E(()=>{document.getElementById('pcwhat').value='search the desk';
  REPLIES.push(pr=>({narration:'Mira leans over the desk.',orders:[{member:'Mira',action:'check',skill:'Investigation',dc:13,text:'search the desk'}],suggestions:[],summary:'s'}));
  document.querySelector('[data-act=popxpcchk][data-v=Investigation]').click()});
await E(()=>idle());await E(()=>render(false));
const a2=await E(()=>{const c=DM.cur,q=c.pending,card=document.querySelector('.pxrollreq');const pl=c.log.filter(e=>e.role==='player').pop();
  return {sent:pl&&pl.text,who:q&&pbName(c,q.who),card:card&&card.textContent,want:sg(pbCS(c,nm('Mira')).character.skills.Investigation.bonus)}});
ck(a2.sent==='Mira, make an Investigation check: search the desk.','the command becomes an order to the DM',a2.sent);
ck(a2.who==='Mira'&&/Roll needed · Mira/.test(a2.card)&&a2.card.indexOf('Bonus '+a2.want)>=0,'the roll card names Mira and uses her own Investigation bonus ('+a2.want+')',a2.card);
await E(async()=>{document.querySelector('[data-act=dmroll]').click();await idle();render(false)});
const a3=await E(()=>{const c=DM.cur,e=c.log.filter(x=>x.role==='roll').pop(),pr=PROMPTS[PROMPTS.length-1];return {hero:e&&pbName(c,e.hero),bonus:e&&e.roll.bonus,want:pbCS(c,nm('Mira')).character.skills.Investigation.bonus,prompt:/Mira: Intelligence \(Investigation\) check/.test(pr),chat:!!document.querySelector('.dme.roll .pcrw')}});
ck(a3.hero==='Mira'&&a3.bonus===a3.want&&a3.prompt&&a3.chat,'the app rolls with Mira’s bonus, shows her name and portrait in the chat, and tells the DM',JSON.stringify(a3));
await E(()=>say('Pip, check the door for traps',{narration:'Pip crouches by the door.',orders:[{member:'Pip',action:'check',skill:'Perception',dc:14,text:'check the door for traps'}],suggestions:[],summary:'s'}));
const a4=await E(()=>{const c=DM.cur,q=c.pending,m=q&&pbWith(c,q.who,()=>dmRollMath(c,q));return {who:q&&pbName(c,q.who),bonus:m&&m.bonus,want:pbCS(c,nm('Pip')).character.skills.Perception.bonus,cap:pbCS(c,c.party.captain).character.skills.Perception.bonus}});
ck(a4.who==='Pip'&&a4.bonus===a4.want,'a typed order "Pip, check the door" rolls with Pip’s Perception ('+a4.want+'), not the captain’s ('+a4.cap+')',JSON.stringify(a4));
await E(async()=>{dmRollNow();await idle()});

/* ===== (b) a typed order with two members ===== */
await E(()=>say('Bram, stand guard while Mira picks the lock',{narration:'Bram watches the hall.',orders:[{member:'Bram',action:'other',text:'stand guard'},{member:'Mira',action:'tool',tool:"Thieves' tools",ability:'dex',dc:15,text:'pick the lock'}],suggestions:[],summary:'s'}));
const b1=await E(()=>{const c=DM.cur,q=c.pending,m=q&&pbWith(c,q.who,()=>dmRollMath(c,q));return {who:q&&pbName(c,q.who),kind:q&&q.kind,bonus:m&&m.bonus,dex:pbCS(c,nm('Mira')).character.abilityScores.dex.modifier,notes:m&&m.notes.join(';')}});
ck(b1.who==='Mira'&&b1.kind==='tool'&&b1.bonus===b1.dex&&/not proficient/.test(b1.notes),'two members: Bram stands guard (no roll), Mira rolls Thieves’ tools with her own Dexterity, not proficient',JSON.stringify(b1));
await E(async()=>{dmRollNow();await idle()});
await E(()=>say('Pip, pick the lock. Hilda, search the shelves',{narration:'They split up.',orders:[{member:'Pip',action:'tool',tool:"Thieves' tools",ability:'dex',dc:15,text:'pick the lock'},{member:'Hilda',action:'check',skill:'Investigation',dc:12,text:'search the shelves'}],suggestions:[],summary:'s'}));
const b2=await E(()=>{const c=DM.cur;return {first:pbName(c,c.pending.who),then:(c.oq||[]).map(q=>pbName(c,q.who)),card:(document.querySelector('.pcthen')||{}).textContent,n:PROMPTS.length}});
await E(async()=>{dmRollNow();await idle();render(false)});
const b3=await E(()=>{const c=DM.cur;return {next:c.pending&&pbName(c,c.pending.who),n:PROMPTS.length}});
await E(async()=>{dmRollNow();await idle()});
const b4=await E(()=>({n:PROMPTS.length,pr:PROMPTS[PROMPTS.length-1]}));
ck(b2.first==='Pip'&&b2.then[0]==='Hilda'&&/Then: .*Hilda/.test(b2.card)&&b3.next==='Hilda'&&b3.n===b2.n&&b4.n===b2.n+1&&/Pip: .*Thieves/.test(b4.pr)&&/Hilda: .*Investigation/.test(b4.pr)&&/carried out the orders/.test(b4.pr),'two rolls in one message: handled one after the other, then one DM call with both results',JSON.stringify({b2,b3,n:b4.n}));
await E(()=>say('Zed, open the door',{narration:'Hm.',orders:[{member:'Zed',action:'other',text:'open the door'}],suggestions:[],summary:'s'}));
const b5=await E(()=>{const c=DM.cur,e=c.log[c.log.length-1];return {t:e.text,role:e.role,pending:!!c.pending}});
ck(b5.role==='dm'&&/no one called "Zed"/.test(b5.t)&&/\?$/.test(b5.t)&&!b5.pending,'an invalid order gets a short clarifying question instead of a guess',b5.t);
await E(()=>say('Do it',{narration:'Who should do it?',orders:[],clarify:'Who should open the door: Bram or Pip?',suggestions:[],summary:'s'}));
ck(await E(()=>/Who should open the door/.test(DM.cur.log[DM.cur.log.length-1].text)),'the DM can also ask a clarifying question');
await E(async()=>{const c=DM.cur;pbSt(c,nm('Pip')).hp=0;if(!pbSt(c,nm('Pip')).cond.includes('unconscious'))pbSt(c,nm('Pip')).cond.push('unconscious')});
await E(()=>say('Pip, climb the wall',{narration:'.',orders:[{member:'Pip',action:'check',skill:'Athletics',dc:12}],suggestions:[],summary:'s'}));
ck(await E(()=>/Pip is unconscious and cannot act/.test(DM.cur.log[DM.cur.log.length-1].text)&&!DM.cur.pending),'an order for an unconscious member is refused with a question');
await E(()=>{const s=pbSt(DM.cur,nm('Pip'));s.hp=s.hpMax;dmRevive(s);s.cond=[]});

/* ===== (c) a group check ===== */
await E(()=>say('We sneak past the camp together',{narration:'You creep forward.',roll:{type:'skill',skill:'Stealth',dc:12,group:true,reason:'sneak past the camp'},suggestions:[],summary:'s'}));
const c1=await E(()=>({group:!!DM.cur.pending.group,card:(document.querySelector('.pcgroupc')||{}).textContent,rows:document.querySelectorAll('.pcgroupc .pcgl li').length}));
await E(async()=>{document.querySelector('[data-act=dmroll]').click();await idle()});
const c2=await E(()=>{const c=DM.cur,rolls=c.log.filter(e=>e.group),sys=c.log.find(e=>e.pcgroup),pr=PROMPTS[PROMPTS.length-1];const ok=rolls.slice(-4).filter(e=>e.roll.success).length;
  return {n:rolls.length,heroes:rolls.slice(-4).map(e=>pbName(c,e.hero)),ok,sys:sys&&sys.text,pr:/GROUP Dexterity \(Stealth\) check vs DC 12/.test(pr),bon:rolls.slice(-4).every(e=>e.roll.bonus===pbWith(c,e.hero,()=>dmRollMath(c,{kind:'check',skill:'Stealth',ab:'dex',dc:12})).bonus)}});
ck(c1.group&&/Group check/.test(c1.card)&&/at least 2 of 4 must succeed/.test(c1.card)&&c1.rows===4,'the group check card lists all four heroes and the rule (at least 2 of 4)',JSON.stringify(c1));
ck(c2.n===4&&c2.bon&&new RegExp(c2.ok+' of 4 succeeded, so the group '+(c2.ok>=2?'succeeds':'fails')).test(c2.sys)&&c2.pr,'everyone rolls with their own Stealth bonus and the group result follows the 5E half rule',JSON.stringify(c2));
await tapMember('Bram');
await E(()=>{popClose({now:true});document.querySelector('[data-act=popxpcgroup]').click()});await p.waitForTimeout(40);
await E(async()=>{REPLIES.push({narration:'You all start climbing.',roll:{type:'skill',skill:'Athletics',dc:10,group:true},suggestions:[],summary:'s'});document.getElementById('pcwhat').value='climb the cliff';document.querySelector('[data-act=popxpcgsk][data-v=Athletics]').click();await idle()});
ck(await E(()=>/Everyone, make a group Athletics check: climb the cliff\./.test(DM.cur.log.filter(e=>e.role==='player').pop().text)&&DM.cur.pending&&DM.cur.pending.group),'the Group check command in the Party panel asks the DM for a group check');
await E(async()=>{dmRollNow();await idle()});

/* ===== (d) a utility spell outside combat, using the member's own slot ===== */
await tapMember('Mira');
await E(()=>{document.querySelector('[data-act=popxpcview][data-v=cast]').click()});await p.waitForTimeout(40);
const d0=await E(()=>({list:[...document.querySelectorAll('#ddpop .pcsp li b')].map(x=>x.textContent),slots:pbSt(DM.cur,nm('Mira')).slots.used,cap:DM.cur.state.slots?DM.cur.state.slots.used:null}));
await E(async()=>{REPLIES.push({narration:'A faint glow outlines the chest.',suggestions:[],summary:'s'});[...document.querySelectorAll('#ddpop .pcsp li')].find(l=>/Detect Magic/.test(l.textContent)).querySelector('[data-act=popxpccast]:not([data-r])').click();await idle()});
const d1=await E(()=>{const c=DM.cur,s=c.log.filter(e=>e.pcord).pop(),pr=PROMPTS[PROMPTS.length-1];return {slots:pbSt(c,nm('Mira')).slots.used,cap:c.state.slots?c.state.slots.used:null,line:s&&s.text,pr:/Mira cast Detect Magic/.test(pr)}});
ck(d0.list.includes('Detect Magic')&&!d0.list.includes('Magic Missile')&&d0.list.includes('Mage Armor'),'Cast lists Mira’s utility spells only (no Magic Missile)',JSON.stringify(d0.list));
ck(d1.slots===d0.slots+1&&d1.cap===d0.cap&&/Mira casts Detect Magic \(1st-level slot, 1 left\)/.test(d1.line)&&d1.pr,'Detect Magic spends Mira’s own slot (not the captain’s) and the DM narrates the effect',JSON.stringify(d1));
await E(async()=>{const c=DM.cur;pbSt(c,c.party.captain).hp=4;});
await tapMember('Hilda');
await E(()=>{document.querySelector('[data-act=popxpcview][data-v=cast]').click()});await p.waitForTimeout(30);
await E(()=>{[...document.querySelectorAll('#ddpop .pcsp li')].find(l=>/Cure Wounds/.test(l.textContent)).querySelector('[data-act=popxpccast]').click()});await p.waitForTimeout(30);
const n0=await E(()=>PROMPTS.length);
await E(()=>{document.querySelector('#ddpop [data-act=popxpctgt][data-id="'+DM.cur.party.captain+'"]').click()});await p.waitForTimeout(40);
const d2=await E(()=>{const c=DM.cur;return {hp:c.state.hp,line:c.log.filter(e=>e.pcord).pop().text,slots:pbSt(c,nm('Hilda')).slots.used}});
ck(d2.hp>4&&/Hilda casts Cure Wounds \(1st-level slot, \d left\) on Bram: 1d8 \[\d\] \+ 3 Disciple of Life \+\d = \d+ → \+\d+ HP/.test(d2.line)&&(await E(()=>PROMPTS.length))===n0,'Cure Wounds from the panel: the app rolls the healing on the chosen ally (no AI call needed)',JSON.stringify(d2));

/* ===== (e) loot after a fight ===== */
await E(async()=>{const c=DM.cur;c.state.hp=c.state.hpMax;PBX.noPace=true;c.party.members.forEach(m=>m.control='auto_rules');
  window.LOOTR=pr=>/THE COMBAT HAS ENDED/.test(pr)?{narration:'The goblins lie still. Their packs hold a few things.',loot:{from:'the goblins',items:[{name:'Splint armor',qty:1},{name:'Chain mail',qty:1},{name:'Shortsword',qty:2},{name:'Potion of healing',qty:1},{name:'Shield',qty:1},{name:'Glowing orb of doom',qty:1}],gold:25},suggestions:[],summary:'s'}:null;
  const ob=DM.fn.json;DM.fn={json:async(pr,o)=>{const r=LOOTR(pr);if(r){await W(5);PROMPTS.push(pr);return r}return ob(pr,o)}};
  cbBegin(c,{terrain:'forest',enemies:[{type:'goblin'},{type:'goblin'}]});c.combat&&c.combat.foes.forEach(f=>{f.hp=1});
  for(let i=0;i<200&&c.combat;i++){if(c.combat.autoHold)pbAutoGo(c,false);else if(c.combat.dsave){pbDeathSave(c);pbEndTurn(c)}else if(c.combat.prompt)cbAnswer(c,true);else if(!DM.busy&&!c.combat.aiWait)cbRun(c);await idle()}
  c.party.members.forEach(m=>m.control=m.id===c.party.captain?'manual':'auto_rules');await idle();render(false);await W(80)});
const e0=await E(()=>{const c=DM.cur,L=c.party.loot;const tl=c.log.filter(e=>/^Treasure \(rolled by the app, after the fight/.test(e.text)).pop();return {tls:c.log.filter(e=>/^Treasure/.test(e.text)).map(e=>e.text),tg:tl?+tl.text.match(/: (\d+) gp/)[1]:-1,pop:!!document.querySelector('#ddpop .pclootpop'),src:L&&L.src,items:L&&L.items.map(i=>i.name),gold:L&&L.gold,rej:c.log.some(e=>/Not added to the loot .*Glowing orb of doom/.test(e.text)),split:L&&L.split}});
ck(e0.pop&&e0.src==='app'&&e0.items.slice(-6).join(',')==='Splint armor,Chain mail,Shortsword,Shortsword,Potion of healing,Shield'&&e0.gold===e0.tg&&e0.tg>0&&e0.rej,'after the fight the Loot screen opens with the app’s treasure (V70: the gold the app rolled; the DM’s 25 gp is not used after a fight) and the DM’s checked SRD items; an unknown item is rejected',JSON.stringify(e0));
ck(Object.values(e0.split).every(v=>v===e0.tg/4)&&Object.keys(e0.split).length===4,'gold is split evenly by default (a quarter each)',JSON.stringify(e0.split));
const sel=async(name,who)=>E(([name,who])=>{const L=DM.cur.party.loot,it=L.items.find(i=>i.name===name);document.querySelector('[data-act=popxpcsel][data-k="'+it.k+'"]').click();document.querySelector('#ddpop [data-act=popxpcto][data-id="'+(who==='pouch'?'pouch':nm(who))+'"]').click();return it.k},[name,who]);
/* Suggest first */
await E(()=>{document.querySelector('#ddpop [data-act=popxpcsuggest]').click()});await p.waitForTimeout(40);
const e2=await E(()=>{const c=DM.cur,L=c.party.loot;return L.items.map(i=>{const to=i.to&&i.to!=='pouch'?i.to:'';const pv=to?pcPreview(c,to,i):null;return {n:i.name,to:to?pbName(c,to):i.to,prof:pv?pv.prof:null,gain:pv?pv.gain:null}})});
const arm=e2.filter(x=>x.n==='Splint armor'||x.n==='Chain mail').filter(x=>x.to!=='pouch');
const okSug=e2.every(x=>['Splint armor','Chain mail','Shortsword','Shield'].includes(x.n)?(x.to==='pouch'||(x.prof===true&&x.gain>0)):true)&&new Set(arm.map(x=>x.to)).size===arm.length&&e2.find(x=>x.n==='Potion of healing').to!=='pouch'&&e2.filter(x=>x.n==='Shortsword'&&x.to!=='pouch').map(x=>x.to).filter((v,i,a)=>a.indexOf(v)!==i).length===0;
ck(okSug,'Suggest: armor and weapons only go to proficient heroes who gain from them (one armor each, no doubled swords), the potion to the healer or the most hurt',JSON.stringify(e2));
/* then manual assignment overrides it */
const bramAC=await E(()=>DM.cur.state.ac),bramNew=await E(()=>pcACNew(DM.cur.character,'splint armor',pcWorn(DM.cur.character).shield));
const kSplint=await sel('Splint armor','Bram');const kChain=await sel('Chain mail','Mira');
const e1=await E(([a,b])=>{const L=DM.cur.party.loot,s=L.items.find(i=>i.k===a),m=L.items.find(i=>i.k===b);const pv=[...document.querySelectorAll('#ddpop .pcprev')].map(x=>x.textContent);
  return {bram:s.to===nm('Bram'),beq:s.eq,mira:m.to===nm('Mira'),meq:m.eq,pv}},[kSplint,kChain]);
ck(e1.bram&&e1.beq&&e1.pv.some(t=>t.indexOf('AC '+bramAC+' → '+bramNew+' · heavy armor · proficient')===0),'tap Splint armor then Bram: preview shows AC '+bramAC+' → '+bramNew+', proficient, Equip now on',JSON.stringify(e1.pv));
ck(e1.mira&&!e1.meq&&e1.pv.some(t=>/AC \d+ → 16 · heavy armor · NOT proficient: disadvantage on Strength and Dexterity checks, saves and attacks, and Mira cannot cast spells/.test(t)),'tap Chain mail then Mira: preview warns she is NOT proficient and Equip is off by default',JSON.stringify(e1.pv));
await E(()=>{const L=DM.cur.party.loot,m=L.items.find(i=>i.name==='Chain mail');document.querySelector('[data-act=popxpceq][data-k="'+m.k+'"]').click()});await p.waitForTimeout(30);
const before=await E(()=>{const c=DM.cur;return {gp:pbIds(c).map(id=>pbSt(c,id).gp),bac:c.state.ac,mac:pbSt(c,nm('Mira')).ac}});
await E(()=>{document.querySelector('#ddpop [data-act=popxpcdone]').click()});await p.waitForTimeout(60);
const e3=await E(()=>{const c=DM.cur,P=c.party,mi=nm('Mira');const m=pbCS(c,mi);
  return {loot:!!P.loot,gp:pbIds(c).map(id=>pbSt(c,id).gp),pouchGp:P.pouchGp,bac:c.state.ac,bwear:pcWorn(c.character).armor,mac:m.state.ac,mwear:pcWorn(m.character).armor,np:pcArmorNP(m.character),
    dex:pbWith(c,mi,()=>dmRollMath(c,{kind:'check',skill:'Stealth',ab:'dex',dc:10})).dis.join(','),cast:pbWith(c,mi,()=>pcCheckOrder(c,{member:'Mira',action:'cast',spell:'Detect Magic'}).err||''),line:c.log.filter(e=>e.pcloot===2).pop().text}});
ck(!e3.loot&&e3.gp.every((g,i)=>g===before.gp[i]+e0.tg/4)&&e3.pouchGp>=0,'Done: every living hero gets their share',JSON.stringify({b:before.gp,a:e3.gp,pouch:e3.pouchGp}));
ck(e3.bwear==='splint armor'&&e3.bac===bramNew,'Bram (proficient) now wears the splint armor: AC '+before.bac+' → '+e3.bac);
ck(e3.mwear==='chain mail'&&e3.mac===16&&e3.np==='Chain mail'&&/Chain mail without proficiency/.test(e3.dex)&&/cannot cast spells while wearing armor/.test(e3.cast),'Mira (not proficient) wears chain mail: AC 16, disadvantage on Dexterity checks and no spellcasting (5E)',JSON.stringify({mac:e3.mac,dex:e3.dex,cast:e3.cast}));

/* ===== (f) the Transfer button ===== */
await tapMember('Mira');
const f0=await E(()=>({btn:[...document.querySelectorAll('#ddpop .pcinv li')].filter(l=>l.querySelector('[data-act=popxpcgive]')).length,tag:/worn/.test(document.querySelector('#ddpop .pcinv').textContent)}));
await E(()=>{[...document.querySelectorAll('#ddpop .pcinv li')].find(l=>/^Chain mail/.test(l.textContent)).querySelector('[data-act=popxpcgive]').click()});await p.waitForTimeout(40);
await E(()=>{document.querySelector('#ddpop [data-act=popxpcgiveto][data-id="'+nm('Pip')+'"]').click()});await p.waitForTimeout(40);
const f1=await E(()=>{const c=DM.cur,m=pbSt(c,nm('Mira')),pp=pbSt(c,nm('Pip'));return {mHas:!!dmFindItem(m,'Chain mail'),pHas:!!dmFindItem(pp,'Chain mail'),mac:m.ac,mwear:pcWorn(pbCS(c,nm('Mira')).character).armor,line:c.log[c.log.length-1].text,back:!!document.querySelector('#ddpop .pcmempop')}});
ck(f0.btn>0&&f0.tag&&!f1.mHas&&f1.pHas&&f1.mwear===''&&f1.mac<16&&/Mira gives a Chain mail to Pip \(Mira takes off the Chain mail\)/.test(f1.line)&&f1.back,'Transfer: Mira gives the chain mail to Pip, takes it off first (AC back to '+f1.mac+')',JSON.stringify(f1));
await openParty();
const f2=await E(()=>{const c=DM.cur,P=c.party;return {pouch:[...document.querySelectorAll('.pcpouch .pcinv li')].map(l=>l.textContent)}});
await E(()=>{if(pxRailOn(DM.cur)){VIS.rtab='inv'}else{VIS.tab='inv'}render(false)});await p.waitForTimeout(40);
const f3=await E(()=>document.querySelectorAll('#dbody [data-act=popxpcgive]').length);
ck(f3>0,'the captain’s own Inventory tab has Transfer buttons too');

/* ===== (g) chemistry after a rescue and after an unfair loot split ===== */
await E(()=>{const c=DM.cur,P=c.party,x=pyPair(P,nm('Hilda'),nm('Pip'));x.v=36;P.chemDay=null;const s=pbSt(c,nm('Pip'));s.hp=0;if(!s.cond.includes('unconscious'))s.cond.push('unconscious');pbSt(c,nm('Hilda')).slots.used=0});
await tapMember('Hilda');
await E(()=>{document.querySelector('[data-act=popxpcview][data-v=cast]').click()});await p.waitForTimeout(30);
await E(()=>{[...document.querySelectorAll('#ddpop .pcsp li')].find(l=>/Cure Wounds/.test(l.textContent)).querySelector('[data-act=popxpccast]').click()});await p.waitForTimeout(30);
await E(()=>{document.querySelector('#ddpop [data-act=popxpctgt][data-id="'+nm('Pip')+'"]').click()});await p.waitForTimeout(60);
const g1=await E(()=>{const c=DM.cur,P=c.party,x=pyPair(P,nm('Hilda'),nm('Pip')),L=P.chemLog[P.chemLog.length-1],t=document.getElementById('pctoast');return {v:x.v,lv:pyLvName(x.v),why:L.why,to:L.to,toast:t&&t.classList.contains('on')?t.textContent:'',sys:c.log.filter(e=>e.chem).pop().text,pip:pbSt(c,nm('Pip')).hp}});
ck(g1.pip>0&&g1.v===42&&g1.lv==='Friendly'&&/Hilda brought Pip back from the brink/.test(g1.why)&&/Hilda and Pip are now Friendly \(Hilda brought Pip back from the brink\)/.test(g1.toast)&&/are now Friendly/.test(g1.sys),'a rescue: +6 for Hilda and Pip, crossing into Friendly with a toast and a chat line',JSON.stringify(g1));
await E(()=>{const c=DM.cur,P=c.party;pbCS(c,nm('Pip')).character.personality.flaws='Greed rules me: I can never resist a shiny coin.';const x=pyPair(P,nm('Pip'),P.captain);x.v=50;P.chemDay=null;
  pcLootFrom(c,{from:'a chest',items:[{name:'Rapier'},{name:'Potion of healing',qty:2}],gold:40},'story');popClose({now:true})});
await E(()=>{pxsAct('popxpcloot',{})});await p.waitForTimeout(40);
await E(()=>{const c=DM.cur,L=c.party.loot,cap=c.party.captain;L.items.forEach(i=>{i.to=cap});pbLiving(c).forEach(id=>L.split[id]=0);L.split[cap]=40;document.querySelector('#ddpop [data-act=popxpcdone]').click()});await p.waitForTimeout(40);
const g2=await E(()=>{const c=DM.cur,P=c.party,x=pyPair(P,nm('Pip'),P.captain),L=P.chemLog.filter(e=>e.a===nm('Pip')||e.b===nm('Pip')).pop();return {v:x.v,why:L&&L.why,d:L&&L.d}});
ck(g2.v===44&&g2.d===-6&&/Pip wanted a bigger share of the loot/.test(g2.why),'an unfair split: greedy Pip got nothing, so Pip and the captain drop by 6 (Friendly stays Friendly)',JSON.stringify(g2));
await openParty();await E(()=>{document.querySelector('[data-act=popxpystory]').click()});await p.waitForTimeout(40);
const g3=await E(()=>[...document.querySelectorAll('#ddpop .pcchem li')].map(l=>l.textContent));
ck(g3.length>=2&&g3.some(t=>/Pip wanted a bigger share/.test(t)&&/cooler/.test(t))&&g3.some(t=>/brought Pip back/.test(t)&&/now Friendly/.test(t))&&!g3.some(t=>/\b(36|42|44|50)\b/.test(t)),'the Party story popup lists recent changes with reasons, without numbers',JSON.stringify(g3.slice(0,3)));
const g4=await E(()=>{const c=DM.cur,P=c.party,a=nm('Bram'),b=nm('Hilda'),x=pyPair(P,a,b);x.v=40;P.chemDay=null;let s=0;for(let i=0;i<5;i++)s+=pcChem(c,a,b,6,'test');return {s,v:x.v}});
ck(g4.s===15&&g4.v===55,'a pair changes by at most 15 points in one in-game day',JSON.stringify(g4));
const g5=await E(()=>{const c=DM.cur,pr=dmPrompt(c,{type:'action',text:'x'});const m=pr.match(/CHEMISTRY NOW \(levels only\): ([^\n]*)/);return {line:m&&m[1],nums:m&&/\d/.test(m[1])}});
ck(g5.line&&!g5.nums&&/Friendly|Wary|Trusted/.test(g5.line),'the DM gets only the level names',g5.line);
await E(()=>{popClose({now:true})});
await E(async()=>{REPLIES.push({narration:'Bram shares his last ration with Mira.',chemistry:[{a:'Bram',b:'Mira',change:3,reason:'Bram shared his last ration'},{a:'Bram',b:'Mira',change:9,reason:'too big'}],suggestions:[],summary:'s'});dmSend('I share my food with Mira');await idle()});
ck(await E(()=>{const P=DM.cur.party;return P.chemLog.filter(e=>/ration/.test(e.why)).length===1&&!P.chemLog.some(e=>e.why==='too big')}),'a story moment proposed by the AI: +3 is applied, an out-of-range change is ignored');

/* ===== (h) the dialogue setting: Off, Light and Full ===== */
await E(()=>{popClose({now:true});pxsAct('popxset',{})});await p.waitForTimeout(80);
const h0=await E(()=>({row:!!document.querySelector('[data-act=popxpcdlg]'),on:(document.querySelector('[data-act=popxpcdlg][aria-pressed=true]')||{}).textContent}));
ck(h0.row&&h0.on==='Light','Settings has "Teammate dialogue" with Light as the default',JSON.stringify(h0));
const lines='Mira: "We should be careful here."\nPip: "Careful is boring."\nHilda: "Hush, both of you."';
await E(()=>{document.querySelector('[data-act=popxpcdlg][data-v=off]').click()});
const h1=await E(async(lines)=>{const c=DM.cur,pr=dmPrompt(c,{type:'action',text:'x'});REPLIES.push({narration:'The wind howls.\n'+lines,suggestions:[],summary:'s'});dmSend('We walk on');await idle();const e=c.log.filter(x=>x.role==='dm').pop();
  return {set:c.settings.tdlg,noRule:!/TEAMMATE DIALOGUE/.test(pr),never:/Teammates NEVER speak/.test(pr),kept:(e.text.match(/^(Mira|Pip|Hilda): /gm)||[]).length}},lines);
ck(h1.set==='off'&&h1.noRule&&h1.never&&h1.kept===0,'Off: no dialogue instructions are sent, and teammate lines are removed',JSON.stringify(h1));
await E(()=>{document.querySelector('[data-act=popxpcdlg][data-v=light]').click()});
const h2=await E(async(lines)=>{const c=DM.cur,pr=dmPrompt(c,{type:'action',text:'x'});REPLIES.push({narration:'The wind howls.\n'+lines,suggestions:[],summary:'s'});dmSend('We walk on');await idle();render(false);const e=c.log.filter(x=>x.role==='dm').pop();
  return {rule:/TEAMMATE DIALOGUE \(Light\)/.test(pr),kept:(e.text.match(/^(Mira|Pip|Hilda): /gm)||[]).length,col:!!document.querySelector('.dme.dm .say.pbsay.hc'+pbIdx(c,nm('Mira')))}},lines);
ck(h2.rule&&h2.kept===1&&h2.col,'Light: at most one teammate line per DM message, shown in that hero’s muted colour',JSON.stringify(h2));
await E(()=>{document.querySelector('[data-act=popxpcdlg][data-v=full]').click()});
const h3=await E(async(lines)=>{const c=DM.cur,pr=dmPrompt(c,{type:'action',text:'x'});const s=pbSt(c,nm('Hilda'));s.hp=0;s.cond.push('unconscious');
  REPLIES.push({narration:'The wind howls.\n'+lines,suggestions:[],summary:'s'});dmSend('We walk on');await idle();const e=c.log.filter(x=>x.role==='dm').pop();s.hp=s.hpMax;dmRevive(s);s.cond=[];
  return {rule:/TEAMMATE DIALOGUE \(Full\)/.test(pr)&&/up to TWO/.test(pr),kept:(e.text.match(/^(Mira|Pip|Hilda): /gm)||[]).map(x=>x.slice(0,-2)),cut:e.dlgCut}},lines);
ck(h3.rule&&h3.kept.join(',')==='Mira,Pip'&&h3.cut===1,'Full: up to two lines; the unconscious Hilda does not speak',JSON.stringify(h3));
const h4=await E(async()=>{const c=DM.cur;c.party.members.forEach(m=>m.control='auto_rules');PBX.noPace=true;let pr='';const ob=DM.fn.json;DM.fn={json:async(x,o)=>{if(/COMBAT STATE/.test(x)&&!pr)pr=x;return ob(x,o)}};
  return (async()=>{let res=x=>x;popClose({now:true});cbBegin(c,{terrain:'open',enemies:[{type:'goblin'}]});const pr2=c.combat?dmCombatPrompt(c,{type:'combat',phase:'turn',text:'Bram attacks.'}):'';if(c.combat)c.combat.foes.forEach(f=>{f.hp=1});await idle();
    pr=pr2;const full=/At most ONE short line \(under 25 words\) from one conscious teammate/.test(pr);
    const t=pcCleanDlg(c,'Steel!\nMira: "Down you go."\nPip: "Got him!"',true);
    c.settings.tdlg='light';const t2=pcCleanDlg(c,'Steel!\nMira: "Down you go."',true);c.settings.tdlg='full';
    for(let i=0;i<200&&c.combat;i++){if(c.combat.autoHold)pbAutoGo(c,false);else if(c.combat.prompt)cbAnswer(c,true);else if(!DM.busy&&!c.combat.aiWait)cbRun(c);await idle()}
    c.party.members.forEach(m=>m.control=m.id===c.party.captain?'manual':'auto_rules');DM.fn={json:ob};if(c.party.loot)c.party.loot=null;popClose({now:true});
    return {full,combat:(t.text.match(/^(Mira|Pip): /gm)||[]).length,light:(t2.text.match(/^Mira: /gm)||[]).length,pr:pr.slice(0,80)}})()});
ck(h4.full&&h4.combat===1&&h4.light===0,'Full in a fight: the combat prompt allows one short teammate line per round, and only one is kept (Light keeps none in fights)',JSON.stringify(h4));
await E(()=>{document.querySelector('[data-act=popxpcdlg][data-v=light]')&&document.querySelector('[data-act=popxpcdlg][data-v=light]').click();DM.cur.settings.tdlg='light';dmSave()});

/* ===== (i) teammates never reveal DM-only secrets ===== */
const i1=await E(async()=>{const c=DM.cur;pbCapState(c).npcs.push({name:'Hollin',attitude:'friendly',secret:'Mayor Hollin is secretly the leader of the Ash Cult'});
  const pr=dmPrompt(c,{type:'action',text:'x'});
  REPLIES.push({narration:'The mayor smiles warmly.\nMira: "I bet the mayor leads that Ash Cult."',suggestions:[],summary:'s'});dmSend('We greet the mayor');await idle();const e=c.log.filter(x=>x.role==='dm').pop();
  REPLIES.push({narration:'The square is busy.\nMira: "Lovely market. Let us buy bread."',suggestions:[],summary:'s'});dmSend('We look around');await idle();const e2=c.log.filter(x=>x.role==='dm').pop();
  const fake={party:c.party,state:c.state,story:{bible:{npcs:[{id:'N1',name:'Vera',secret:'Vera poisoned the old king with nightshade',dm:false}],endings:[{id:'E1',t:'The dragon under the lake wakes and drowns the valley',dm:true}]},prog:{revealed:[]}}};
  const s=pcSecrets(fake),sk=new Set();
  return {rule:/never reveal, hint at or confirm anything marked DM ONLY/.test(pr),leakCut:!/Ash Cult/.test(e.text)&&e.dlgLeak===1,safe:/Lovely market/.test(e2.text),bible:s.length>=2&&pcLeak('Vera poisoned the king, I am sure of it',s,sk)&&pcLeak('A dragon sleeps under the lake',s,sk)&&!pcLeak('Nice weather for a walk by the lake',s,sk)}});
ck(i1.rule,'the DM is told teammates never reveal DM-only or NPC secrets');
ck(i1.leakCut&&i1.safe,'a teammate line that gives away an NPC secret is removed by the app; ordinary lines stay',JSON.stringify(i1));
ck(i1.bible,'story-bible secrets (DM only, NPC secrets) are checked the same way');

/* ===== (j) close and reopen: everything restored ===== */
await E(async()=>{const c=DM.cur;REPLIES.push({narration:'They get to work.',orders:[{member:'Pip',action:'check',skill:'Sleight of Hand',dc:13},{member:'Mira',action:'check',skill:'Arcana',dc:12}],suggestions:[],summary:'s'});dmSend('Pip, palm the key. Mira, study the runes');await idle();
  pcLootFrom(c,{items:[{name:'Dagger'}],gold:3},'story');c.party.help={by:nm('Bram'),to:nm('Mira')};c.settings.tdlg='full';popClose({now:true});dmSave();await W(50)});
const snap=await E(()=>{const c=DM.cur;return JSON.stringify({party:c.party,pending:c.pending,oq:c.oq,ores:c.ores,set:c.settings,inv:pbIds(c).map(id=>pbSt(c,id).inv),ac:pbIds(c).map(id=>pbSt(c,id).ac),gp:pbIds(c).map(id=>pbSt(c,id).gp)})});
await p.waitForTimeout(300);await p.evaluate(()=>DM.chain.then(()=>1));{const __ls=await p.evaluate(()=>JSON.stringify(Object.assign({},localStorage)));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k]);console.log('STORAGE RESTORED')}}catch(e){}},__ls)}await p.goto(URL+'?keep=1');await p.waitForTimeout(400);
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return true},null,{timeout:20000,polling:300});await p.waitForTimeout(250);
const back=await E(()=>{const c=DM.cur;return JSON.stringify({party:c.party,pending:c.pending,oq:c.oq,ores:c.ores,set:c.settings,inv:pbIds(c).map(id=>pbSt(c,id).inv),ac:pbIds(c).map(id=>pbSt(c,id).ac),gp:pbIds(c).map(id=>pbSt(c,id).gp)})});
const j1=await E(()=>({card:(document.querySelector('.pxrollreq')||{}).textContent||'',loot:!!document.querySelector('.pcln'),lootPop:!!document.querySelector('#ddpop .pclootpop')}));
ck(back===snap,'(j) reopen: the order queue, the roll waiting for Pip, the loot and pouch, Help, the dialogue setting, inventories and chemistry history are restored exactly',back===snap?'':snap.slice(0,300)+'\n       '+back.slice(0,300));
ck(/Roll needed · Pip/.test(j1.card)&&/Then: .*Mira/.test(j1.card)&&j1.loot,'after reopening, Pip’s roll card (then Mira’s) and the loot card are back',JSON.stringify(j1));

console.log('errors',JSON.stringify(errs));
console.log(bad?bad+' FAILED':'ALL PHASE C TESTS PASS');
await b.close();
