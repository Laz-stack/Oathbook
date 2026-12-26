/* one-hero campaign: features work without a party (monk: Deflect Missiles in the footer; paladin smite) */
import {f2Open} from './f2_head.mjs';
const {b,p,errs}=await f2Open({seed:7,heroes:[['human','monk',{str:10,dex:15,con:13,int:8,wis:14,cha:12},'Lin']]});
let bad=0;const ck=(ok,m,x)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(x&&!ok?'\n       '+x:''));if(!ok)bad++};
const r=await p.evaluate(async()=>{await lv3();const c=DM.cur;const lvl=c.character.level;
  cbBegin(c,{terrain:'open',enemies:[{type:'goblin'}]});await idle();const cb=c.combat;
  for(let g=0;g<10&&cb.cur!=='pc';g++){cbRun(c);await idle()}
  const feat=!!document.querySelector('[data-act=popxf2]');
  const f=cb.foes[0];f.hp=f.max=40;cbUi('cb',{v:'end'});await idle();cb.map.g='.'.repeat(cb.map.w*cb.map.h);cb.map.pc={x:1,y:1};f.x=6;f.y=1;f.alt=0;
  cb.plans[f.id]={action:'attack',attack:'Shortbow',move:'hold'};cb.cur=f.id;F2.q=[18];const res=cbFoeTurn(c,f);render(false);
  const foot=(document.querySelector('.pxcbfoot')||{}).textContent;F2.q=[9,2];cbUi('cbyes',{});await idle();
  const foot2=(document.querySelector('.pxcbfoot')||{}).textContent;const pk=cb.prompt&&cb.prompt.kind;if(pk)cbUi('cbyes',{});await idle();
  const prompt=PROMPTS.filter(x=>/CLASS FEATURES/.test(x)).length;
  return {lvl,feat,res,foot,foot2,pk,lines:c.log.slice(-6).map(e=>e.text),prompt,ki:f2Res(c,'ki')}});
console.log(JSON.stringify(r,null,1));
ck(r.lvl===3&&r.feat,'one-hero campaign: level 3 monk, Features button in the footer');
ck(/Deflect Missiles: reduce the damage by 1d10/.test(r.foot)&&r.lines.some(t=>/Deflect Missiles: 1d10 \[9\]/.test(t)),'one hero: the Deflect Missiles prompt appears in the footer and works',r.foot);
console.log('errors',JSON.stringify(errs));await b.close();process.exit(bad?1:0);
