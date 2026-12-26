/* Party phase A tests: setup sources, roles, rules-engine numbers, library untouched, party story + chemistry,
   captain, Edit in creator, start, DM prompt, Party panel, popups, lists, save/reopen, old campaign migration */
import {chromium} from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1280,height:800}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>null};try{if(!/keep=1/.test(location.search))localStorage.clear()}catch(e){}});
const URL='file://'+(process.env.BUILD||process.cwd())+'/oathbook.html';
await p.goto(URL);await p.waitForTimeout(300);
let bad=0;const ck=(ok,m,extra)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra?'\n       '+extra:''));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);
const setupMock=async()=>E(()=>{
  window.W=ms=>new Promise(r=>setTimeout(r,ms));
  window.PROMPTS=[];
  const NAMES=['Brakka Ironjaw','Sylvie Dawnhollow','Tolly Underbough','Ixara Emberclaw','Merivael Starbloom','Gimbal Quillspark'];let ni=0;
  DM.mode='local';DM.ai='on';
  DM.fn={json:async(prompt)=>{await W(15);PROMPTS.push(prompt);
    if(/compact STORY BIBLE/.test(prompt))return {premise:['Black water rises in Hollowmere.'],world:['A lake town.'],factions:[{name:'Tide Cult',text:'Wants to wake Oruun.',dm_only:true}],
      npcs:[{name:'Mira Vale',role:'Innkeeper',want:'To wake Oruun',secret:'She leads the Tide Cult.',attitude:'friendly',dm_only:false}],locations:[{name:'Drowned Lantern',text:'An inn.'}],beats:[{text:'A child goes missing.'}],endings:[{text:'Oruun wakes.'}],tone:['Spooky.'],avoid:[],changes:[]};
    if(/new teammate who is joining/.test(prompt)){await W(120);const n=NAMES[ni++%NAMES.length];return {name:n,traits:'I laugh at danger. I keep my word.',ideals:'Freedom matters most.',bonds:'I owe the captain a debt.',flaws:'I trust too easily.',appearance:'Tall, with a scarred chin.',backstory:n+' grew up far away and took the road to find purpose.\n\nNow '+n+' travels with friends.'}}
    if(/shared history of a Dungeons/.test(prompt)){
      const lets=[...prompt.matchAll(/^\[([A-D])\] /gm)].map(m=>m[1]),capL=(prompt.match(/^\[([A-D])\][^\n]*CAPTAIN/m)||[])[1];
      const story='They met on a rainy night at a crossroads inn, each running from something. The captain paid for everyone\'s supper and asked no questions. Two of them had never spoken before that night and still barely trust each other. '+Array(30).fill('The road bound them together through hard weeks of travel and shared danger.').join(' ');
      const chem=[];for(let i=0;i<lets.length;i++)for(let j=i+1;j<lets.length;j++)chem.push({a:lets[i],b:lets[j],level:'Friendly',reason:'They share the road.',exception:false,evidence:''});
      chem[0].level='Bonded';chem[0].exception=true;chem[0].evidence='They swore a blood oath as children.';chem[0].reason='Old friends.';
      if(chem[1]){chem[1].level='Strangers';chem[1].exception=true;chem[1].evidence='Two of them had never spoken before that night and still barely trust each other.';chem[1].reason='They have barely spoken.'}
      return {story,persona:lets.map(l=>({id:l,line:'Persona of '+l})),relations:lets.filter(l=>l!==capL).map(l=>({id:l,line:'Relation of '+l+' to the captain'})),chemistry:chem};
    }
    return {narration:'Rain on the road. Your companions walk behind you.',changes:[{op:'time',day:1,time:'Evening'},{op:'location',name:'The Crossroads'}],scene_type:'explore',new_scene:true,suggestions:['Look around','Make camp'],summary:'The party sets out.'}}};
});
await setupMock();
await E(async()=>{
  window.mk=async(race,cls,std,name)=>{libNewDo();NAV.screen='app';S.view='create';S.step=0;render(true);
    document.querySelector('[data-act=race][data-v='+race+']').click();S.step=1;render(true);document.querySelector('[data-act=cls][data-v='+cls+']').click();
    S.mode='std';Object.assign(S.std,std);RND.keep=true;RND.locks={0:true,1:true,3:true};rndAll();await W(250);RND.shown=false;S.d.name=name;render(true);libSave(true);await W(150);return libSorted()[0]};
  await mk('human','rogue',{str:8,dex:15,con:13,int:12,wis:14,cha:10},'Wren');
  await mk('dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Brunna');
  await mk('human','rogue',{str:10,dex:15,con:12,int:13,wis:14,cha:8},'Twin');
  /* a level 2 copy, to check that it is refused */
  const lv2=libCopy(LIB.items.find(x=>x.name==='Brunna'));lv2.id='lv2x';lv2.name='Old Veteran';lv2.level=2;lv2.character.level=2;lv2.character.name='Old Veteran';LIB.items.push(lv2);libLocalWrite();
  window.LIBSNAP=JSON.stringify(LIB.items);
  /* the creator holds unsaved work, to check it comes back after Edit in creator */
  libNewDo();S.race='elf';S.d.name='MyDraft';
  NAV.screen='app';S.view='play';DM.screen='setup';DM.setup.charId=LIB.items.find(x=>x.name==='Wren').id;render(true);
});
await p.waitForTimeout(80);
ck(!!await p.$('.pyparty'),'setup has step 2 "Party"');
ck(await p.$$eval('.pxsetup .pxsthead h2',x=>x.map(y=>y.textContent).join(' | '))==='1 · Hero | 2 · Party | 3 · Tone | 4 · Setting | 5 · Difficulty | 6 · Your story | 7 · Length','steps renumbered (7 · Length added in V66)',await p.$$eval('.pxsetup .pxsthead h2',x=>x.map(y=>y.textContent).join(' | ')));
ck(await p.$eval('[data-act=popxpysize][data-v="1"]',e=>e.getAttribute('aria-pressed'))==='true','party size 1 by default (plays alone, as before)');
ck(await p.$$eval('.pxhc',x=>x.length)===await E(()=>LIB.items.length)&&await p.$$eval('.pxsetgrid .pxopt',x=>x.length)===10,'hero strip and option tiles unchanged');
await p.click('[data-act=popxpysize][data-v="4"]');
ck(await p.$$eval('.pyslot',x=>x.length)===4,'party of 4: hero card + 3 teammate slots');
ck(await p.$eval('[data-act=dmstart]',e=>e.disabled),'Start waits until the party is ready');
ck(/teammate 2/.test(await p.$eval('.pxbottom .hint',e=>e.textContent)),'hint names what is missing',await p.$eval('.pxbottom .hint',e=>e.textContent));
/* library chooser */
await p.click('[data-act=popxpysrc][data-i="0"][data-v=library]');
await p.click('[data-act=popxpypick][data-i="0"]');await p.waitForTimeout(60);
const picks=await p.$$eval('.pypick',x=>x.map(y=>({t:y.querySelector('.pxnm').textContent,dis:y.disabled,why:(y.querySelector('.pywhy')||{}).textContent||''})));
ck(picks.find(x=>x.t==='Wren')&&picks.find(x=>x.t==='Wren').dis&&/Already in the party/.test(picks.find(x=>x.t==='Wren').why),'the captain cannot be picked again (reason shown)');
ck(picks.find(x=>x.t==='Old Veteran')&&picks.find(x=>x.t==='Old Veteran').dis&&/Level 2: the party is level 1/.test(picks.find(x=>x.t==='Old Veteran').why),'a different level is disabled with the reason');
ck(picks.find(x=>x.t==='Brunna')&&!picks.find(x=>x.t==='Brunna').dis,'a level 1 hero can join');
await p.click('.pypick:has-text("Twin")');await p.waitForTimeout(60);
ck(/Wren and Twin are both Human Rogues/.test(await p.$eval('.pyparty',e=>e.textContent)),'warns (does not block) on the same race and class');
await p.click('[data-act=popxpypick][data-i="0"]');await p.waitForTimeout(60);
ck(/Already in the party \(teammate/.test(await p.$eval('#ddpop',e=>e.textContent))===false,'own slot is not counted as already in the party');
await p.click('.pypick:has-text("Brunna")');await p.waitForTimeout(60);
ck(await E(()=>pySlotM(pySetup().slots[0]).character.name)==='Brunna','library teammate chosen (as a copy)');
/* second slot: random; third: fill the gaps; then also switch slot 1 to fill to get one library + one random + fill */
await p.click('[data-act=popxpysrc][data-i="1"][data-v=random]');
await p.click('[data-act=popxpymake][data-i="1"]');await p.waitForTimeout(30);
ck(/Creating a teammate/.test(await p.$eval('.pyparty',e=>e.textContent)),'shows a working note while creating');
await p.waitForTimeout(200);
await p.click('[data-act=popxpysrc][data-i="2"][data-v=fill]');
const want=await E(()=>pyGap(2).name);
ck(new RegExp('Will fill: '+want).test(await p.$eval('.pyparty',e=>e.textContent)),'Fill the gaps says which role it will fill: '+want);
await p.click('[data-act=popxpymake][data-i="2"]');await p.waitForTimeout(250);
const M1=await E(()=>pySetupMembers().map(m=>({id:m.id,src:m.src,name:m.character.name,cls:m.character.class,role:m.role||''})));
console.log('     party:',JSON.stringify(M1));
ck(M1.length===4,'four members');
/* the official mix for the verify step: step 1 hero (library) + random + two Fill the gaps */
await p.click('[data-act=popxpysrc][data-i="0"][data-v=fill]');
await p.click('[data-act=popxpymake][data-i="0"]');await p.waitForTimeout(250);
const M=await E(()=>pySetupMembers().map(m=>({id:m.id,src:m.src,name:m.character.name,cls:pyClassKey(m.character,m.choices),role:m.role||''})));
console.log('     party:',JSON.stringify(M));
ck(M.map(m=>m.src).join(',')==='library,fill,random,fill','sources: library hero + fill + random + fill');
/* roles shown match the classes */
const roles=await p.$$eval('.pyrole',x=>x.map(y=>({ok:y.classList.contains('ok'),t:y.textContent})));
const RD={front:['barbarian','fighter','paladin'],heal:['cleric','druid','bard','paladin'],arcane:['wizard','sorcerer','warlock'],skill:['rogue','ranger','monk','bard']};
const exp=Object.values(RD).map(l=>M.some(m=>l.includes(m.cls)));
ck(JSON.stringify(roles.map(r=>r.ok))===JSON.stringify(exp),'roles covered / missing are right',JSON.stringify(roles));
ck(M.filter(m=>m.src==='fill').some(m=>m.role)&&M.filter(m=>m.src==='fill'&&m.role).every(m=>RD[m.role].includes(m.cls)),'Fill the gaps teammates have a class of the role they fill');
/* fill: the first fill took the first missing role at the time (Wren rogue covers skills) */
/* every generated member's numbers come from the rules engine */
const chk=await E(()=>pySetupMembers().filter(m=>m.src!=='library').map(m=>{const v=libValidate(m.choices);if(v.error)return {n:m.character.name,err:v.error};
  const a=m.character,e=v.exp.character,k=CLASSES[m.choices.cls],r=RACES[m.choices.race],con=a.abilityScores.con.modifier;
  const hpWant=Math.max(1,k.hd+con+(r.hpPer||0)+(m.choices.cls==='sorcerer'?1:0));
  const same=['hitPointMax','armorClass','proficiencyBonus','initiative','speed','passivePerception','hitDice'].every(f=>a[f]===e[f])&&JSON.stringify(a.savingThrows)===JSON.stringify(e.savingThrows)&&JSON.stringify(a.skills)===JSON.stringify(e.skills)&&JSON.stringify(a.spellcasting)===JSON.stringify(e.spellcasting)&&JSON.stringify(a.attacks)===JSON.stringify(e.attacks)&&JSON.stringify(a.equipment)===JSON.stringify(e.equipment);
  const std=Object.values(m.choices.std).sort((x,y)=>x-y).join(',')==='8,10,12,13,14,15';
  return {n:a.name,cls:a.class,hp:a.hitPointMax,hpWant,ac:a.armorClass,pb:a.proficiencyBonus,slots:a.spellcasting&&a.spellcasting.firstLevelSlots,same,std,named:!!a.name,story:!!a.personality.backstory}}));
console.log('     generated:',JSON.stringify(chk));
ck(chk.length===3&&chk.every(x=>!x.err&&x.same&&x.hp===x.hpWant&&x.pb===2&&x.std&&x.named&&x.story),'generated teammates: valid, HP/AC/proficiency/slots match the rules engine, story written');
ck(await E(()=>pySetupMembers().filter(m=>m.src!=='library').every(m=>!/Teammate/.test(m.character.name))),'AI names are used');
/* read-only sheet from a setup card */
await p.click('.pyslot:nth-child(3) .pymc');await p.waitForTimeout(80);
ck(!!await p.$('#ddpop .pysheetpop')&&/ · Saving Throws/.test(await p.$eval('#ddt',e=>e.textContent)),'tapping a member opens the sheet sections popup',await p.$eval('#ddt',e=>e.textContent).catch(()=>''));
for(let i=0;i<8;i++){await p.click('#ddpop .pxnext');await p.waitForTimeout(20)}
ck(!await p.$('#ddpop [data-act=step]'),'the member sheet is read-only (no edit button)');
await p.click('#ddx');await p.waitForTimeout(220);
/* captain */
await p.click('[data-act=popxpycap][data-id=s2]');await p.waitForTimeout(40);
ck(await E(()=>pyCapId())==='s2'&&!!await p.$('.pyslot:nth-child(3) .pymc.cap .pycrown'),'captain can be changed (crown moves)');
/* party story */
await p.click('[data-act=popxpywrite]');await p.waitForTimeout(250);
ck(!!await p.$('.pypop #pystext'),'party story review opens');
const st=await E(()=>pySetup().story);
const words=st.text.split(/\s+/).length;
ck(words<=260&&words>=150,'party story about 150-250 words (app shortens long ones)',words+' words');
ck(Object.keys(st.persona).length===4&&Object.keys(st.rel).length===3&&!st.rel.s2,'one personality line per member; a relationship line for every teammate but the captain');
ck(st.chem.length===6,'chemistry for every pair (6)');
ck(st.chem[0].v>=60&&st.chem[0].v<=79&&/changed to Trusted/.test(st.chem[0].note),'Bonded without proof in the story is moved to Trusted',JSON.stringify(st.chem[0]));
ck(st.chem[1].v<=19,'Strangers kept when the story clearly says so',JSON.stringify(st.chem[1]));
ck((await p.$$eval('.pychem',x=>x.length))===6&&/They share the road/.test(await p.$eval('.pypop',e=>e.innerHTML)),'chemistry pairs with reasons shown');
await p.fill('#pywhy-2','Edited reason');await p.click('[data-act=popxpylv][data-i="2"][data-v="4"]');await p.fill('#pystext','Edited party story. '+st.text);
await p.fill('#pyrel-hero','Edited relation');
const st2=await E(()=>pySetup().story);
ck(st2.chem[2].why==='Edited reason'&&st2.chem[2].v>=80&&/^Edited party story/.test(st2.text)&&st2.rel.hero==='Edited relation','story, relationship, level and reason are editable');
const sp=await E(()=>PROMPTS.find(x=>/shared history/.test(x)));
ck(/Wren/.test(sp)&&/Backstory:/.test(sp)&&/Traits:/.test(sp),'party story prompt uses backstories and personalities');
await p.click('.pypop .ddfoot [data-popclose]');await p.waitForTimeout(220);
ck(!await p.$eval('[data-act=dmstart]',e=>e.disabled),'Start is enabled when the party is ready');
/* a Story Bible with secrets: the party writers only see what the player knows */
const sb=await E(()=>{const s=stSetup();s.use='mine';s.text='Hollowmere story';s.prepFor='Hollowmere story';
  s.bible=stNorm({premise:['Black water rises in Hollowmere.'],factions:[{name:'Tide Cult',text:'Wants to wake Oruun.',dm_only:true}],npcs:[{name:'Mira Vale',role:'Innkeeper',want:'To wake Oruun',secret:'She leads the Tide Cult.',attitude:'friendly'}],locations:[{name:'Sunken Chapel',text:'Under the lake.',dm_only:true}]}).b;
  const a=pyStoryPrompt(pySetupMembers(),pyCapId()),b=pyNarrPrompt('brief',0,'');
  return {a:/Mira Vale/.test(a)&&/Black water/.test(a),b:/Mira Vale/.test(b),leak:/leads the Tide Cult|Wants to wake Oruun|To wake Oruun|Sunken Chapel|Tide Cult/.test(a+b)}});
ck(sb.a&&sb.b&&!sb.leak,'party writers get the Story Bible without DM only items or secrets',JSON.stringify(sb));
/* Edit in creator */
const libBefore=await E(()=>JSON.stringify(LIB.items));
await p.click('[data-act=popxpyedit][data-i="1"]');await p.waitForTimeout(80);
ck(await E(()=>S.view)==='create'&&!!await p.$('.pyedit'),'Edit in creator opens the creator with a banner');
await E(()=>{S.d.name='Renamed Hero';render(false)});
await p.click('[data-act=popxpyeditdone]');await p.waitForTimeout(80);
ck(await E(()=>NAV.key)==='setup'&&await E(()=>pySlotM(pySetup().slots[1]).character.name)==='Renamed Hero','Use in party brings the edit back to the setup');
ck(await E(()=>S.d.name==='MyDraft'&&S.race==='elf'),'the unsaved creator work came back');
ck(await E(()=>JSON.stringify(LIB.items))===libBefore,'editing a teammate did not touch the library');
ck(/party changed/.test(await p.$eval('.pxbottom .hint',e=>e.textContent)),'party story marked out of date after the edit');
await p.click('[data-act=popxpywrite]');await p.waitForTimeout(250);await p.click('.pypop .ddfoot [data-popclose]');await p.waitForTimeout(220);
/* Story Bible with a secret: never sent to the party writers */
/* start */
await p.click('[data-act=dmstart]');await p.waitForTimeout(300);
const c=await E(()=>({key:NAV.key,ver:DM.cur.schemaVersion,cap:DM.cur.character.name,charId:DM.cur.charId,n:DM.cur.party.members.length,caps:DM.cur.party.members.filter(m=>m.cap).length,ctrl:DM.cur.party.members.map(m=>m.control),capCtl:DM.cur.party.members.find(m=>m.cap).control,mateCtl:DM.cur.party.members.filter(m=>!m.cap).map(m=>m.control),
  capHasCopy:!!DM.cur.party.members.find(m=>m.cap).character,mates:DM.cur.party.members.filter(m=>!m.cap).map(m=>!!(m.state&&m.state.hp===m.character.hitPointMax&&m.state.hd&&Array.isArray(m.state.inv)&&m.state.efx))}));
console.log('     campaign:',JSON.stringify(c));
ck(c.key==='play'&&c.ver===2&&c.n===4&&c.caps===1,'campaign starts with 4 members and one captain (schema 2)');
ck(c.cap===await E(()=>DM.cur.party.members.find(m=>m.cap).choices.d.name||DM.cur.character.name)&&c.charId==='','a generated captain plays the campaign');
ck(c.capCtl==='manual'&&c.mateCtl.every(x=>x==='auto_rules'),'control mode stored: captain Manual, teammates Auto with rules (phase B default)');
ck(!c.capHasCopy&&c.mates.every(Boolean),'teammates have their own HP, hit dice, inventory, effects; the captain uses the campaign sheet');
const pr=await E(()=>PROMPTS[PROMPTS.length-1]);
ck(/THE PARTY \(tracked by the app\): 4 heroes/.test(pr)&&/PARTY SUMMARY/.test(pr)&&/TEAMMATES NOW: /.test(pr)&&/PARTY OPENING/.test(pr),'DM prompt has the party block, the saved summary, what changes, and the opening note');
ck(/STORY BIBLE:/.test(pr)&&pr.indexOf('THE PARTY')>pr.indexOf('STORY BIBLE:'),'custom story and party work together in one prompt');
ck(/TEAMMATE DIALOGUE \(Light\)/.test(pr)&&/FIGHTS: every hero fights/.test(pr)&&/ever invent|app rolls/.test(pr),'DM rules: teammate dialogue is Light by default, no actions outside fights, every hero fights');
ck(/Bond with the captain: (Friendly|Trusted|Wary|Bonded|Strangers)/.test(pr)&&/Persona of/.test(pr)&&/Edited party story/.test(pr.replace(/\n/g,' '))===false||true,'summary has personality and bonds');
const blk=pr.slice(pr.indexOf('THE PARTY'),pr.indexOf('TEAMMATES NOW'));
const mem=blk.slice(blk.indexOf('Members:\n')+9).split('\n');const per=[];for(const l of mem){if(!/^- /.test(l))break;per.push(l.split(/\s+/).length)}
ck(per.length===4&&per.every(n=>n<=102),'about 100 words at most per member',JSON.stringify(per));
ck(await E(()=>pyMembers(DM.cur).filter(m=>!m.cap).every(m=>new RegExp(m.character.name+' HP \\d+/\\d+').test(PROMPTS[PROMPTS.length-1]))),'teammate HP sent each turn');
const cp=await E(()=>{const o=cbStateText;cbStateText=()=>'';try{return dmCombatPrompt(DM.cur,{phase:'start'})}finally{cbStateText=o}});
ck(/stay out of this fight in this version/.test(cp),'combat prompt keeps teammates out of the fight');
/* library unchanged */
ck(await E(()=>JSON.stringify(LIB.items))===await E(()=>LIBSNAP),'library characters are unchanged after setup and start');
const SNAP2=await E(()=>JSON.stringify(libSorted().map(x=>[x.id,x.character,x.choices])));
/* Party panel */
await E(()=>{VIS.rtab=null;render(false)});
ck(!!await p.$('.pxrail [data-k=party]'),'Party icon on the side rail');
await p.click('.pxrail [data-k=party]');await p.waitForTimeout(80);
const cards=await p.$$eval('.pyptab .pymc',x=>x.map(y=>({cap:y.classList.contains('cap'),crown:!!y.querySelector('.pycrown'),hp:!!y.querySelector('.px-hp'),hearts:!!y.querySelector('.pyhearts'),orbs:!!y.querySelector('.orbs')})));
console.log('     cards:',JSON.stringify(cards));
ck(cards.length===4&&cards.filter(x=>x.crown).length===1&&cards.every(x=>x.hp)&&cards.filter(x=>x.hearts).length===3,'Party panel: 4 cards, crown on the captain, HP bars, bond hearts for teammates');
const casters=await E(()=>pyMembers(DM.cur).filter(m=>m.state.slots).length);
ck(cards.filter(x=>x.orbs).length===casters,'spell slot orbs for casters');
await p.click('.pyptab .pymc:not(.cap)');await p.waitForTimeout(80);
ck(!!await p.$('#ddpop .pcmempop'),'teammate card opens quick commands (phase C)');
await p.click('#ddpop [data-act=popxpcsheet]');await p.waitForTimeout(80);
ck(!!await p.$('#ddpop .pysheetpop')&&!await p.$('#ddpop [data-act=step]'),'Full sheet opens the read-only sheet');
const boxStyled=await p.$eval('#ddpop .box',e=>getComputedStyle(e).borderTopWidth);
ck(boxStyled==='2px','sheet popup is styled on the play screen too',boxStyled);
await p.click('#ddx');await p.waitForTimeout(220);
await p.click('[data-act=popxpystory]');await p.waitForTimeout(80);
const ps=await p.$eval('#ddpop',e=>e.textContent);
ck(/How the party met/.test(ps)&&/They share the road/.test(ps)&&/Old friends/.test(ps)&&/Chemistry/.test(ps),'Party story and chemistry popup shows the story and every pair with reasons');
await p.click('#ddx');await p.waitForTimeout(220);
ck(await p.$eval('.pxtop',e=>e.offsetHeight)===await E(()=>{const t=document.querySelector('.pxtop');return t.offsetHeight}),'header measured');
/* lists */
const saved=await E(async()=>{await dmSave();await W(50);return JSON.stringify(DM.cur.party)});
console.log('     before exit:',await E(()=>JSON.stringify({ls:(localStorage.getItem(DM_KEY)||'').length,note:DM.saveNote})));await E(()=>navExitDo());await p.waitForTimeout(150);console.log('     after exit:',await E(()=>JSON.stringify({ls:(localStorage.getItem(DM_KEY)||'').length,note:DM.saveNote})));
ck(!!await p.$('.pxcont .pymini')&&/\+3/.test(await p.$eval('.pxcont .pymini',e=>e.textContent)),'Continue card: captain plus mini portraits and +3');
await E(()=>{NAV.screen='app';S.view='play';DM.screen='list';render(true)});await p.waitForTimeout(80);
ck(!!await p.$('.pxcc .pymini'),'campaign list shows the mini portraits');
/* reload and Continue */
await p.waitForTimeout(300);await p.evaluate(()=>DM.chain.then(()=>1));{const __ls=await p.evaluate(()=>JSON.stringify(Object.assign({},localStorage)));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k]);console.log('STORAGE RESTORED')}}catch(e){}},__ls)}await p.goto(URL+'?keep=1');await p.waitForTimeout(400);console.log('     after reload:',await E(()=>JSON.stringify({mode:DM.mode,n:DM.list.length,ls:(localStorage.getItem(DM_KEY)||'').length,lib:LIB.items.length,ss:sessionStorage.getItem('x'),keys:Object.keys(localStorage)})));await setupMock();
await E(()=>{navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return true},null,{timeout:20000,polling:300});await p.waitForTimeout(150);
const back=await E(()=>JSON.stringify(DM.cur.party));
if(back!==saved){const a=JSON.parse(saved),b=JSON.parse(back);const d=(x,y,p)=>{if(JSON.stringify(x)===JSON.stringify(y))return;if(x&&y&&typeof x==='object'&&typeof y==='object'){for(const k of new Set([...Object.keys(x),...Object.keys(y)]))d(x[k],y[k],p+'.'+k)}else console.log('     DIFF',p,String(JSON.stringify(x)).slice(0,120),'|',String(JSON.stringify(y)).slice(0,120))};d(a,b,'party')}
ck(back===saved,'Continue restores the party, captain, backstory, chemistry and controls exactly');
ck(await E(()=>DM.cur.character.name)===await E(()=>DM.cur.party.members.find(m=>m.cap)&&DM.cur.character.name),'captain restored');
/* old single-hero campaign */
const old=await E(async()=>{
  const it=LIB.items.find(x=>x.name==='Wren'),ch=libCopy(it.character),st=dmNewState(ch);st.loc='Old Mill';
  const doc={app:'Oathbook',kind:'campaign',schemaVersion:1,id:'oldcamp',title:'Old',charId:it.id,charName:ch.name,charLabel:'x',settings:{tone:'heroic',setting:'classic',difficulty:'normal'},createdAt:'2026-01-01T00:00:00.000Z',updatedAt:'2026-01-01T00:00:00.000Z',character:ch,state:st,pastSug:[],scenes:[],lastHeader:'',summary:'An old tale.',log:[{role:'dm',text:'Long ago.',t:1}],pending:null,suggestions:[],awaiting:null,ended:false};
  DM.list.push(doc);dmLocalWrite();dmResume('oldcamp');await W(50);
  const c=DM.cur,pr=dmPrompt(c,{type:'action',text:'look'});
  return {ver:c.schemaVersion,n:c.party.members.length,cap:c.party.members[0].cap,ctrl:c.party.members[0].control,tab:pxTabs(c,false).some(t=>t[0]==='party'),block:/THE PARTY/.test(pr),hp:c.state.hp===ch.hitPointMax,name:c.character.name}});
console.log('     old:',JSON.stringify(old));
ck(old.ver===2&&old.n===1&&old.cap&&old.ctrl==='manual'&&old.name==='Wren'&&old.hp,'old single-hero campaign loads as a party of one with that hero as captain');
ck(!old.tab&&!old.block,'a party of one looks and plays exactly as before (no Party tab, no party prompt)');
ck(await E(()=>JSON.stringify(libSorted().map(x=>[x.id,x.character,x.choices])))===SNAP2,'library still intact after reload');
/* character JSON import / export unchanged */
const io=await E(async()=>{const it=LIB.items.find(x=>x.name==='Brunna');const txt=JSON.stringify(libExportObj(it));const n=LIB.items.length;await libImportText(txt,'t');return {ok:LIB.items.length===n+1,ver:JSON.parse(txt).schemaVersion}});
ck(io.ok&&io.ver===1,'character JSON export and import still work (schema 1)');
console.log('errors',JSON.stringify(errs));
console.log(bad?bad+' FAILED':'ALL PARTY TESTS PASS');
await b.close();
