/* shared setup for phase C tests: the 4-hero party from pb_head plus a scriptable stand-in DM */
import {pbOpen,pbSetup} from './pb_head.mjs';
export {pbOpen};
export async function pcSetup(p,opt){
  await pbSetup(p,opt||{});
  await p.evaluate(()=>{
    window.REPLIES=[];window.PROMPTS=[];
    const def=(prompt)=>{const c=DM.cur;if(/You choose ONE action for/.test(prompt))return {choice:'A1',reason:'ok'};
      if(c&&c.combat)return {narration:'Steel rings.',enemies:c.combat.foes.filter(f=>f.status==='active').map(f=>({id:f.id,action:'attack',move:'advance',hit:'Hit.',miss:'Miss.'}))};
      return {narration:'The road is quiet.',changes:[],suggestions:['Look around'],summary:'s'}};
    DM.fn={json:async(prompt)=>{await W(5);PROMPTS.push(prompt);const r=REPLIES.length?REPLIES.shift():null;const o=typeof r==='function'?r(prompt):r;return o||def(prompt)}};
    window.say=async(t,reply)=>{if(reply)REPLIES.push(reply);dmSend(t);await idle();render(false);await W(20)};
    window.nm=n=>DM.cur.party.members.find(m=>pbName(DM.cur,m.id)===n).id;
    window.last=k=>DM.cur.log.slice(-(k||1)).map(e=>e.text);
    VIS.anim=false;
  });
}
