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
await p.goto('file://'+process.cwd()+'/oathbook.html');await p.waitForTimeout(300);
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

const res=await E(async()=>{
  const it=await mkChar('human','barbarian',{str:15,dex:14,con:13,int:8,wis:12,cha:10},'Brakka');
  const c=mkCamp(it,'camp-bl');c.state.hpMax=c.state.hp=40;await start(c,[{type:'goblin'},{type:'goblin'}],'forest');
  const cb=c.combat;const out={log:[]};
  cbUi('cb',{v:'rage'});
  for(let t=0;t<6&&DM.cur.combat;t++){
    const c2=DM.cur,cb2=c2.combat;const fo=cb2.foes.filter(cbActive);if(!fo.length)break;
    adj(c2,fo[0]);const w=c2.character.attacks.find(a=>/greataxe/i.test(a.name))||c2.character.attacks[0];
    if(!cb2.pc.act){cbUi('cb',{v:'attack'});cbUi('cbpick',{k:'weapon',v:w.name});cbUi('cbpick',{k:'tgt',v:fo[0].id});cbUi('cbgo',{})}
    if(!DM.cur.combat)break;PLAN='attack';await endTurn();
  }
  const b=c.blog;out.hasCur=!!b.cur;out.past=b.past.length;
  const all=(b.cur?b.cur.ents:[]).concat(b.past.length?b.past[b.past.length-1].ents:[]);
  out.ents=all.map(e=>[e.b,e.k,e.r,e.t,e.w,e.f||'',e.x]);
  out.sum=(b.past[b.past.length-1]||b.cur).sum;
  out.sumText=b.past.length?blSumText(b.past[b.past.length-1]):'';
  out.shorts=all.map(e=>blShort(e).replace(/<[^>]+>/g,''));
  out.breaks=all.filter(e=>e.k==='atk').slice(0,5).map(e=>blBreak(e).replace(/<\/p>/g,' | ').replace(/<[^>]+>/g,''));
  return out;
});
console.log('past',res.past,'cur',res.hasCur,JSON.stringify(res.sum));
res.ents.forEach((e,i)=>console.log(e.slice(0,6).join(' | ')+'\n    RAW:  '+e[6].slice(0,330)+'\n    SHORT:'+res.shorts[i]));
console.log('---- breakdowns');res.breaks.forEach(x=>console.log(x));console.log(res.sumText);
console.log('errors',errs);
await b.close();
