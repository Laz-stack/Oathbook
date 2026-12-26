/* shared setup for party combat tests: 4 library heroes, a party campaign, a stand-in AI */
import {chromium} from 'playwright';
export async function pbOpen(opt){
  opt=opt||{};
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:opt.vp||{width:1280,height:800},deviceScaleFactor:opt.dpr||1,hasTouch:!!opt.touch});
  const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript((seed)=>{
    if(seed){let s=seed;const r32=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)};
      const orig=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(a instanceof Uint32Array){for(let i=0;i<a.length;i++)a[i]=r32();return a}return orig(a)}}
    window.claude={use:async()=>null};try{if(!/keep=1/.test(location.search))localStorage.clear()}catch(e){}
  },opt.seed||0);
  const URL='file://'+(process.env.BUILD||process.cwd())+'/'+(opt.file||'oathbook.html');
  await p.goto(URL);await p.waitForTimeout(300);
  return {b,ctx,p,errs,URL};
}
/* defines window helpers in the page */
export async function pbSetup(p,opt){
  opt=opt||{};
  await p.evaluate(async(opt)=>{
    window.W=ms=>new Promise(r=>setTimeout(r,ms));
    window.PROMPTS=[];window.PLAN=null;window.AICHOICE=null;
    window.idle=async()=>{for(let i=0;i<600&&(DM.busy||(DM.cur&&DM.cur.combat&&DM.cur.combat.aiWait));i++)await W(10);await W(5)};
    window.mk=async(race,cls,std,name)=>{libNewDo();NAV.screen='app';S.view='create';S.step=0;render(true);
      document.querySelector('[data-act=race][data-v='+race+']').click();S.step=1;render(true);document.querySelector('[data-act=cls][data-v='+cls+']').click();
      S.mode='std';Object.assign(S.std,std);RND.keep=true;RND.locks={0:true,1:true,3:true};rndAll();await W(250);RND.shown=false;S.d.name=name;render(true);libSave(true);await W(150);return libSorted()[0]};
    DM.mode='local';DM.ai='on';VIS.anim=opt.anim===true;
    DM.fn={json:async(prompt)=>{await W(opt.lag||5);PROMPTS.push(prompt);const c=DM.cur;
      if(/You choose ONE action for/.test(prompt)){if(AICHOICE)return AICHOICE(prompt);return {choice:'A1',reason:'Best option.'}}
      if(c&&c.combat){const cb=c.combat;
        return {narration:'Steel rings out.',enemies:cb.foes.filter(f=>f.status==='active').map(f=>Object.assign({id:f.id,action:'attack',move:'advance',hit:'It hits.',miss:'It misses.'},PLAN?PLAN(f,c):{}))}}
      return {narration:'The road is quiet.',changes:[{op:'time',day:1,time:'Evening'},{op:'location',name:'The Old Road'}],scene_type:'explore',new_scene:true,suggestions:['Look around'],summary:'s'}}};
    const H=[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['elf','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['halfling','rogue',{str:8,dex:15,con:14,int:12,wis:10,cha:13},'Pip']];
    const its=[];for(const h of (opt.heroes||H))its.push(await mk(h[0],h[1],h[2],h[3]));
    window.HEROES=its.map(i=>i.id);
    NAV.screen='app';S.view='play';DM.screen='setup';DM.setup.charId=its[0].id;
    const P=pySetup();P.size=its.length;
    its.slice(1).forEach((it,i)=>{const sl=P.slots[i];sl.src='library';sl.ms.library={id:'s'+(i+1),src:'library',role:'',libId:it.id,character:libCopy(it.character),choices:libCopy(it.choices),how:'library'}});
    if(its.length>1)P.story={text:'They met on the road.',persona:{},rel:{},chem:[],sig:pySig(),cap:'hero'};
    render(true);
    dmStart();await idle();
  },opt);
}
