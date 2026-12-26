import {f2Open} from './f2_head.mjs';
const {b,p,errs}=await f2Open({seed:5,heroes:[['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda']]});
const r=await p.evaluate(async()=>{const c=DM.cur;DM.ai='on';window.PR=[];DM.fn={json:async q=>{PR.push(String(q));await W(5);return {narration:'You sleep.',changes:[{op:'long_rest'}],suggestions:['Go'],summary:'s'}}};
  c.state.slots.used=2;dmSend('I rest for the night at the inn.');await idle();render(false);await W(40);
  const pop=!!document.querySelector('#ddpop .f5pp'),txt=(document.querySelector('#ddpop .f5pp')||{}).textContent||'';popClose({now:true});
  return {pop,txt:txt.slice(0,120),slots:c.state.slots.used,rests:c.log.filter(e=>/^Long rest/.test(e.text)).length,applied:/ALREADY APPLIED/.test(PR.join(' ')),solo:!pbOn(c)}});
console.log(JSON.stringify(r),errs);const ok=r.pop&&r.slots===0&&r.rests===1&&r.applied&&r.solo;console.log(ok?'ok   solo cleric: a typed long rest opens the Prepare screen':'FAIL solo');await b.close();process.exit(ok?0:1);
