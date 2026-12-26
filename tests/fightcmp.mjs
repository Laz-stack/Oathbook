/* Runs the same scripted fights in two builds with the same seeded dice, and compares every log line and the game state.
   usage: node fightcmp.mjs <dirA> <dirB>   (each dir holds oathbook.html) */
import {chromium} from 'playwright';
import fs from 'fs';
const [A,B]=process.argv.slice(2);
const b=await chromium.launch();
async function run(dir,label){
  const ctx=await b.newContext({viewport:{width:1280,height:800}});const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{
    let s=123456789;const r32=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)};
    Math.random=()=>r32()/4294967296;
    const orig=crypto.getRandomValues.bind(crypto);
    /* treasure has its own seeded dice, so both builds find the same loot and the fight dice stay untouched */
    let ts=987654321;const t16=()=>{ts=(Math.imul(ts,1103515245)+12345)&0x7fffffff;return (ts>>>8)&0xffff};
    crypto.getRandomValues=a=>{if(a instanceof Uint16Array){for(let i=0;i<a.length;i++)a[i]=t16();return a}if(a instanceof Uint32Array){for(let i=0;i<a.length;i++)a[i]=r32();return a}return orig(a)};
    window.claude={use:async n=>null};
    try{localStorage.clear()}catch(e){}
  });
  await p.goto('file://'+dir+'/oathbook.html');await p.waitForTimeout(300);
  if(!process.env.ANIM)await p.evaluate(()=>{try{VIS.anim=false;localStorage.setItem('oathbook.anim','off')}catch(e){}});
  else await p.evaluate(()=>{VIS.anim=true;VIS.foeSpeed='fast'});
  const out=await p.evaluate(async()=>{
    const W=ms=>new Promise(r=>setTimeout(r,ms));
    const idle=async()=>{for(let i=0;i<400&&DM.busy;i++)await W(10);await W(5)};
    /* character: Human Fighter made with the real creator code */
    libNewDo();NAV.screen='app';S.view='create';S.step=0;render(true);
    const clk=s=>{const e=document.querySelector(s);if(!e)throw new Error('no '+s);e.click()};
    clk('[data-act=race][data-v=human]');S.step=1;render(true);clk('[data-act=cls][data-v=fighter]');
    S.mode='std';Object.assign(S.std,{str:15,dex:13,con:14,int:10,wis:12,cha:8});RND.keep=true;RND.locks={0:true,1:true,3:true};
    rndAll();await W(300);RND.shown=false;S.d.name='Test Hero';render(true);libSave(true);await W(150);
    const it=libSorted()[0];
    const mkCamp=()=>{const ch=libCopy(it.character),st=dmNewState(ch);st.loc='Thornwood forest road';const now='2026-10-25T00:00:00.000Z';
      return dmUpgrade({app:'Oathbook',kind:'campaign',schemaVersion:1,id:'camp-test',title:'t',charId:it.id,charName:ch.name,charLabel:'x',settings:{tone:'grim',setting:'forest',difficulty:'normal'},createdAt:now,updatedAt:now,character:ch,state:st,pastSug:[],scenes:[],lastHeader:'',summary:'',log:[],pending:null,suggestions:[],awaiting:null,ended:false})};
    /* the AI is a fixed stand-in: every enemy advances and attacks */
    DM.mode='local';DM.ai='on';
    DM.fn={json:async(prompt)=>{const c=DM.cur;await W(5);
      if(c&&c.combat&&/ENEMIES|enemies/.test(prompt)&&c.combat.foes)return {narration:'Steel rings in the trees.',enemies:c.combat.foes.filter(f=>f.status==='active').map(f=>({id:f.id,action:'attack',move:'advance',hit:f.name+' lands a blow.',miss:f.name+' misses.'}))};
      return {narration:'The road is quiet again.',changes:[],suggestions:['Look around']}}};
    const trace=[];const snap=(tag)=>{const c=DM.cur,cb=c.combat;trace.push(tag+' | hp '+c.state.hp+'/'+c.state.hpMax+' temp '+c.state.temp+' cond '+c.state.cond.join(',')+' death '+JSON.stringify(c.state.death)+(cb?' | round '+cb.round+' cur '+cb.cur+' pc '+(cb.map?cb.map.pc.x+','+cb.map.pc.y:'')+' foes '+cb.foes.map(f=>f.id+':'+f.hp+':'+f.status+':'+f.x+','+f.y+':'+(f.alt||0)+':'+f.cond.join('+')).join(' ')+' cover '+cb.foes.filter(f=>f.status==='active'&&cb.map).map(f=>mapCover(c,'pc',f.id).label+'/'+mapCover(c,f.id,'pc').label).join(',')+' react '+cb.react+' eco '+JSON.stringify(cb.pc):' | no combat')+' | post '+JSON.stringify(c.postCombat))};
    async function fight(name,spec,setup,maxTurns){
      DM.cur=mkCamp();const c=DM.cur;if(setup)setup(c);
      NAV.screen='app';S.view='play';DM.screen='play';render(true);
      cbBegin(c,spec);await idle();render(false);snap(name+' start');
      let turn=0,saved=false;
      for(let g=0;g<80&&DM.cur.combat;g++){
        const c2=DM.cur,cb=c2.combat;
        if(DM.err&&!DM.busy){cbUi('cbsimple',{});await idle();snap(name+' simple');continue}
        if(cb.prompt){cbUi('cbyes',{});await idle();snap(name+' prompt '+(cb.prompt?cb.prompt.kind:''));continue}
        if(cb.cur!=='pc'){await idle();if(DM.cur.combat&&DM.cur.combat.cur!=='pc'&&!DM.cur.combat.prompt&&!DM.busy){cbUi('cbsimple',{});await idle()}continue}
        turn++;if(turn>maxTurns)break;
        if(!cbCanAct(c2)){cbUi('cb',{v:'end'});await idle();snap(name+' t'+turn+' cannot act');continue}
        const foes=cb.foes.filter(cbActive);
        const near=()=>foes.filter(cbActive).map(f=>[f,mapD(c2,'pc',f.id)]).sort((a,b)=>a[1]-b[1]);
        /* mid-fight save and reload on turn 2 */
        if(turn===2&&!saved){saved=true;await dmSave();const all=dmLocalRead();const doc=all.find(x=>x.id===c2.id);DM.cur=dmUpgrade(JSON.parse(JSON.stringify(doc)));render(false);snap(name+' reloaded');}
        const c3=DM.cur,cb3=c3.combat;
        if(cbCls(c3)==='Fighter'&&c3.state.hp<c3.state.hpMax&&dmFeat(c3).secondWind){cbUi('cb',{v:'secondwind'});snap(name+' second wind')}
        if(turn===4){cbUi('cb',{v:'dodge'});snap(name+' dodge');cbUi('cb',{v:'end'});await idle();snap(name+' end t'+turn);continue}
        if(turn===3){ /* walk away without disengaging: provokes opportunity attacks */
          VIS.mapMode='move';const opt=cbMapPcOptions(c3);const ks=Object.keys(opt).filter(k=>opt[k].prov.length);
          if(ks.length){const k=+ks[0];visMapTap(c3,k%c3.combat.map.w,Math.floor(k/c3.combat.map.w));await idle();snap(name+' provoke move')}
          VIS.mapMode='';
          if(DM.cur.combat&&DM.cur.combat.prompt){cbUi('cbyes',{});await idle()}
          if(DM.cur.combat&&DM.cur.combat.cur==='pc'){cbUi('cb',{v:'end'});await idle()}snap(name+' end t'+turn);continue;
        }
        let n=near();if(!n.length)break;
        const w=(c3.character.attacks||[])[0].name;
        if(n[0][1]>5&&cbMoveLeft(c3)>0){
          VIS.mapMode='move';const opt=cbMapPcOptions(c3),M=c3.combat.map,tg=n[0][0];
          let best=null;Object.keys(opt).forEach(k=>{k=+k;const x=k%M.w,y=Math.floor(k/M.w),d=Math.max(Math.abs(x-tg.x),Math.abs(y-tg.y));const sc=d*100+opt[k].cost;if(best==null||sc<best[0])best=[sc,x,y]});
          if(best){visMapTap(c3,best[1],best[2]);await idle();snap(name+' move')}
          VIS.mapMode='';
        }
        if(!DM.cur.combat)break;
        n=near();
        if(n.length&&cbCanAct(DM.cur)&&!DM.cur.combat.pc.act){cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:w});cbUi('cbpick',{k:'tgt',v:n[0][0].id});cbUi('cbgo',{});snap(name+' attack '+(DM.cuiErr||'ok'))}
        if(DM.cur.combat&&DM.cur.combat.cur==='pc'){cbUi('cb',{v:'end'});await idle();snap(name+' end t'+turn)}
      }
      await idle();
      const c4=DM.cur;snap(name+' over');
      if(c4.postCombat){cbUi('cbrest',{v:'short'});await idle();snap(name+' short rest')}
      return c4.log.filter(e=>!e.fx).map(e=>e.role+': '+e.text+(e.applied?' {'+e.applied.join('|')+'}':''));
    }
    const logs={};
    DM_BUDGET.hard=99999; /* test only: lets three goblins through at level 1 */
    logs.goblins=await fight('goblins',{terrain:'forest',enemies:[{type:'goblin'},{type:'goblin'},{type:'goblin'}]},c=>{c.settings.difficulty='hard'},12);
    logs.tavern=await fight('tavern',{terrain:'tavern',enemies:[{type:'bandit'},{type:'goblin'}]},c=>{c.settings.difficulty='hard'},10);
    logs.fliers=await fight('fliers',{terrain:'cave',enemies:[{type:'giant bat'},{type:'wolf'}]},null,10);
    logs.dying=await fight('dying',{terrain:'dungeon',enemies:[{type:'goblin'},{type:'goblin'}]},c=>{c.state.hp=2},10);
    return {logs,trace,state:JSON.stringify(Object.assign({},DM.cur.state,{efx:undefined}))};
  });
  await ctx.close();
  return Object.assign(out,{errs,label});
}
const ra=await run(A,'A'),rb=await run(B,'B');
/* a busy test browser can read a file without an early charset tag as Latin-1 ("â†’" for "→"): repair that before comparing */
const fixEnc=t=>typeof t==='string'&&/[ÂÃâ]/.test(t)?(()=>{try{const u=Buffer.from(t,'latin1').toString('utf8');return /\uFFFD/.test(u)?t:u}catch(e){return t}})():t;
const fixWin=t=>typeof t!=='string'?t:t.replace(/â€”/g,'—').replace(/â€™/g,'’').replace(/â†’/g,'→').replace(/â€“/g,'–').replace(/Ã—/g,'×');
for(const R of [ra,rb])for(const k of Object.keys(R.logs))R.logs[k]=R.logs[k].map(t=>fixWin(fixEnc(t)));
let diff=0;
for(const k of Object.keys(ra.logs)){
  const a=ra.logs[k],bb=rb.logs[k];const n=Math.max(a.length,bb.length);let first=-1;
  for(let i=0;i<n;i++)if(a[i]!==bb[i]){first=i;break}
  console.log(k+': '+a.length+' log lines in A, '+bb.length+' in B'+(first<0?' — identical':' — FIRST DIFFERENCE at line '+first+'\n  A: '+a[first]+'\n  B: '+bb[first]));
  if(first>=0)diff++;
}
const ta=ra.trace,tb=rb.trace;let tf=-1;for(let i=0;i<Math.max(ta.length,tb.length);i++)if(ta[i]!==tb[i]){tf=i;break}
console.log('state trace: '+ta.length+' snapshots — '+(tf<0?'identical':'DIFFERENT at '+tf+'\n  A: '+ta[tf]+'\n  B: '+tb[tf]));if(tf>=0)diff++;
console.log('final state identical:',ra.state===rb.state);if(ra.state!==rb.state)diff++;
console.log('page errors A:',ra.errs.length,ra.errs.slice(0,3),' B:',rb.errs.length,rb.errs.slice(0,3));
fs.writeFileSync('fight_trace.txt',ta.join('\n')+'\n\n'+Object.entries(ra.logs).map(([k,v])=>'== '+k+'\n'+v.join('\n')).join('\n'));
const cov=t=>({initiative:/Initiative:/.test(t),attack:/attack/i.test(t),damage:/Damage/.test(t),move:/move/i.test(t),cover:/cover/i.test(t),flying:/flying|ft up/i.test(t),opportunity:/opportunity/i.test(t),deathSave:/death saving throw/i.test(t),condition:/prone|knocked/i.test(t),secondWind:/Second Wind/.test(t),dodge:/Dodge/.test(t),rest:/Short rest|short rest|hit di/i.test(t),saved:/reloaded/.test(t)});
console.log('covered in the run:',JSON.stringify(cov(fs.readFileSync('fight_trace.txt','utf8'))));
console.log(diff?diff+' DIFFERENCES':'NO DIFFERENCES: same dice, same results');
await b.close();
