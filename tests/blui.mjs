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
await p.goto('file://'+(process.env.BUILD||process.cwd())+'/oathbook.html');await p.waitForTimeout(300);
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

await E(async()=>{
  const it=await mkChar('human','barbarian',{str:15,dex:14,con:13,int:8,wis:12,cha:10},'Brakka');
  const c=mkCamp(it,'camp-bl');c.state.hpMax=c.state.hp=40;await start(c,[{type:'goblin'},{type:'goblin'},{type:'goblin'}],'forest');
  window.C=c;window.stepTurn=async()=>{const c2=DM.cur,cb2=c2.combat;if(!cb2)return;const fo=cb2.foes.filter(cbActive);if(!fo.length)return;
    adj(c2,fo[0]);const w=c2.character.attacks.find(a=>/greataxe/i.test(a.name))||c2.character.attacks[0];
    if(!cb2.pc.act){cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:w.name});cbUi('cbpick',{k:'tgt',v:fo[0].id});cbUi('cbgo',{})}
    if(!DM.cur.combat)return;PLAN='attack';await endTurn()};
  VIS.anim=false;render(false);
});
const q=s=>p.$(s), qa=s=>p.$$(s);
ck(!!await q('.pxbtabs'),'tabs row present');
ck(await p.$eval('.pxbtab.on',e=>e.textContent.trim())==='Chat','Chat tab selected by default');
ck(!!await q('.pxcblog [data-act=popxcbtalk], .pxcblog [data-act=popxcbwhy]'),'Talk button still there on Chat');
ck(!!await q('[data-act=popxcbexpand]'),'Full log button still there on Chat');
/* a new battle entry while on Chat -> dot on Battle */
await E(async()=>{cbUi('cb',{v:'rage'});render(false)});
ck(!!await q('.pxbtab:not(.on) .pxbdot'),'dot on the Battle tab while viewing Chat');
/* switch to Battle with a real click */
await p.click('.pxbtab[data-v=battle]');await p.waitForTimeout(80);
ck(!!await q('.pxcblog.pxbl'),'Battle view shows');
ck(!await q('.pxbtab.on .pxbdot'),'no dot on the tab being viewed');
ck(await E(()=>DM.cur.blog.tab)==='battle','tab remembered in the campaign data');
ck(!!await q('[data-act=popxbfull]'),'Full battle log button in Battle tab');
ck(!await q('.pxcblog.pxbl [data-act=popxcbexpand]'),'(Chat Full log button is only on Chat)');
const n0=(await qa('.pxbe')).length;
ck(n0>=2,'battle entries listed ('+n0+')');
ck((await qa('.pxbh')).length>=1,'round/turn headers');
const hdrs=await p.$$eval('.pxbh',h=>h.map(x=>x.textContent));console.log('       headers:',hdrs.join(' / '));
/* expand a line */
const firstAtk=await p.$('.pxbe .pxbeb');
await firstAtk.click();await p.waitForTimeout(40);
const bd=await p.$eval('.pxbe.open .pxbd',e=>({hidden:e.hidden,t:e.textContent}));
ck(!bd.hidden&&/Order/.test(bd.t),'tap expands the breakdown',bd.t);
await firstAtk.click();ck(await p.$eval('.pxbe .pxbd',e=>e.hidden),'tap again collapses');
/* a new entry while on Battle -> dot on Chat; and new-entry pill when scrolled up */
await E(async()=>{await stepTurn();render(false)});
await p.waitForTimeout(80);
ck(!!await q('.pxbtab:not(.on) .pxbdot'),'dot on the Chat tab while viewing Battle');
/* scroll: small window so the list scrolls; scroll to the top, add entries */
await p.setViewportSize({width:915,height:412});await p.waitForTimeout(100);
await p.evaluate(()=>{document.getElementById('dmlog').scrollTop=0});await p.waitForTimeout(80);
const top0=await E(()=>document.getElementById('dmlog').scrollTop);
await E(async()=>{await stepTurn();render(false)});await p.waitForTimeout(100);
const top1=await E(()=>document.getElementById('dmlog').scrollTop);
console.log('       scrollTop before/after new entries:',top0,top1);
ck(top1===top0,'reading position does not jump');
ck(await E(()=>{const e=document.querySelector('.pxnewpill'),b=document.querySelector('.pxtobottom');return !!(e&&b&&(!e.hidden||!b.hidden))}),'"New entry" pill or scroll-to-bottom shows');
ck(/New entry/.test(await p.$eval('.pxnewpill',e=>e.textContent)),'pill says New entry');
await p.evaluate(()=>{const b=document.querySelector('.pxtobottom');if(b&&!b.hidden)b.click();else document.querySelector('.pxnewpill').click()});await p.waitForTimeout(150);
ck(await E(()=>{const l=document.getElementById('dmlog');return l.scrollHeight-l.clientHeight-l.scrollTop<60}),'scroll-to-bottom works');
await p.setViewportSize({width:1280,height:800});
/* full battle log sheet */
await p.click('[data-act=popxbfull]');await p.waitForTimeout(100);
ck(!!await q('#pxblfull'),'full battle log sheet opens');
const chips=await p.$$eval('.pxblchip',x=>x.map(y=>y.textContent));ck(chips.join()==='All,Mine,Enemies,Effects','filter chips: '+chips.join());
const cnt=async()=>(await qa('#pxblfull .pxbe')).length;
const all=await cnt();
await p.click('.pxblchip[data-v=you]');const mine=await cnt();
await p.click('.pxblchip[data-v=foe]');const foe=await cnt();
await p.click('.pxblchip[data-v=fx]');const fx=await cnt();
await p.click('.pxblchip[data-v=all]');
console.log('       All/Mine/Enemies/Effects =',all,mine,foe,fx);
ck(mine>0&&foe>0&&fx>0&&mine<all&&foe<all,'filters change the list');
ck(await E(()=>[...document.querySelectorAll('#pxblfull .pxbe.w-foe')].length>0&&[...document.querySelectorAll('#pxblfull .pxbe.k-fx')].every(e=>e.querySelector('.pxfxb'))),'effect lines use the effect badges');
await p.keyboard.press('Escape');await p.waitForTimeout(100);
ck(!await q('#pxblfull'),'sheet closes');
/* finish the fight; old combats kept as collapsed sections */
await E(async()=>{for(let i=0;i<10&&DM.cur.combat;i++)await stepTurn()});
const st1=await E(()=>({combat:!!DM.cur.combat,past:DM.cur.blog.past.length,cur:!!DM.cur.blog.cur,sum:DM.cur.blog.past.length?blSumText(DM.cur.blog.past[0]):'',last:DM.cur.blog.past.length?DM.cur.blog.past[0].ents.slice(-1)[0].x:''}));
console.log('       after fight:',JSON.stringify(st1));
ck(!st1.combat&&st1.past===1&&!st1.cur,'finished fight moved to past combats');
ck(/rounds? · you dealt \d+ damage · you took \d+ damage · /.test(st1.sum),'one-line summary: '+st1.sum);
/* second fight, then look at both in the sheet */
await E(async()=>{const c=DM.cur;c.state.hp=c.state.hpMax;c.state.loc='Old mill';await start(c,[{type:'goblin'}],'forest');render(false)});
await p.waitForTimeout(80);
ck(await p.$eval('.pxbtab.on',e=>e.textContent.trim().startsWith('Battle')),'selected tab survives into the next fight');
await p.click('[data-act=popxbfull]');await p.waitForTimeout(100);
const secs=await p.$$eval('.pxbsec',s=>s.map(x=>[x.querySelector('.pxbsech').textContent.trim(),x.classList.contains('open')]));
console.log('       sections:',JSON.stringify(secs));
ck(secs.length===2&&!secs[0][1]&&secs[1][1],'old combat collapsed, current open');
ck(/^Combat 1, /.test(secs[0][0]),'old combat header is "Combat 1, <place>"');
await p.click('.pxbsech[data-n="1"]');await p.waitForTimeout(40);
ck(await E(()=>!!document.querySelector('#pxblfull .pxbsum')),'summary line shows at the end of the old combat');
await p.keyboard.press('Escape');
/* save, then close and reopen mid-fight */
const before=await E(async()=>{await dmSave();await W(200);return JSON.stringify(DM.cur.blog)});
const after=await E(async()=>{const all=dmLocalRead();const doc=all.find(x=>x.id===DM.cur.id);const d2=dmUpgrade(JSON.parse(JSON.stringify(doc)));DM.cur=d2;render(true);return JSON.stringify(DM.cur.blog)});
ck(before===after,'battle log, past combats and selected tab restored exactly after reload');
await p.waitForTimeout(100);
ck(await p.$eval('.pxbtab.on',e=>e.textContent.trim().startsWith('Battle')),'Battle tab still selected after reload');
console.log('errors',errs);console.log(bad?bad+' FAILED':'ALL BATTLE LOG UI TESTS PASS');
await b.close();
