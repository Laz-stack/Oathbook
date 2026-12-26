/* ===== THE HELP ACTION IN FIGHTS (V69), SRD 5.1. Party fights only (a solo hero has nobody to help).
   Help an attack: an ally's next attack roll against one enemy within 5 ft of the helper has advantage.
   Help a check: an ally within 5 ft gets advantage on their next ability check.
   Either way it ends unused at the start of the helper's next turn. Stored on the helped hero: fx.help25 = {by, kind, tid}. ===== */
function g25Allies(c){const me=f2Me(c);return pbFighters(c).filter(id=>id!==me&&pbWith(c,id,()=>f2Up(c.state)))}
function g25Why(c){if(!pbCb(c))return 'No allies in this fight';if(!cbCanAct(c))return 'You cannot act right now';if(c.combat.pc.act)return 'Action already used';if(!g25Allies(c).length)return 'No ally can be helped';return ''}
function g25Near(c){const cb=c.combat;return cb.foes.filter(f=>cbActive(f)&&(!cb.map||mapD(c,'pc',f.id)<=5))}
function g25Text(c,id,H){return H.kind==='atk'?pbName(c,id)+'’s next attack roll against '+H.tname+' has advantage':pbName(c,id)+'’s next ability check has advantage'}
function g25Help(c,ds){
  const e=g25Why(c);if(e)return e+'.';const cb=c.combat,me=f2Me(c),id=ds.id;
  if(!g25Allies(c).includes(id))return 'Pick an ally who can act.';
  let H;
  if(ds.mode==='atk'){const f=cbFoe(c,ds.tid);if(!f||!g25Near(c).includes(f))return 'The enemy must be within 5 ft of you.';H={by:me,kind:'atk',tid:f.id,tname:f.name}}
  else{if(cb.map&&mapD(c,'pc',id)>5)return pbName(c,id)+' must be within 5 ft of you.';H={by:me,kind:'chk'}}
  cb.pc.act=true;f3HFx(c,id).help25=H;
  cbLog(c,'You take the Help action: '+g25Text(c,id,H)+' (until the start of your next turn).');cbEv(c,'Helped: '+g25Text(c,id,H));return '';
}
/* the bonus is used up (rec.why shows in the effect's end line) */
function g25Use(c,why){const cb=c.combat;if(!cb||!cb.fx.help25)return;delete cb.fx.help25;const R=fxRecs(c.state);if(R.help25)R.help25.silent=true}
function g25Expire(c,helper){
  const cb=c.combat;if(!cb||!cb.hs)return;
  pbFighters(c).forEach(id=>{const fx=f3HFx(c,id);if(!fx||!fx.help25||fx.help25.by!==helper)return;const H=fx.help25;delete fx.help25;
    const R=fxRecs(pbSt(c,id));if(R.help25)R.help25.silent=true;cbLog(c,'Help from '+pbName(c,helper)+' was not used and ends ('+g25Text(c,id,H).replace(/ has advantage$/,'')+').')});
}
(function(){
  /* advantage on the attack roll, used up by the roll */
  const am=cbPcAtkMods;cbPcAtkMods=function(c,f){const m=am.apply(this,arguments);try{const H=c.combat&&c.combat.fx.help25;if(H&&H.kind==='atk'&&f&&H.tid===f.id)m.adv.push('Help from '+pbName(c,H.by))}catch(e){}return m};
  const ph=cbPcHit;cbPcHit=function(c,f){const cb=c&&c.combat,H=cb&&cb.fx.help25;const r=ph.apply(this,arguments);if(H&&H.kind==='atk'&&f&&H.tid===f.id&&c.combat&&c.combat.fx.help25===H)g25Use(c,'used on the attack roll');return r};
  /* advantage on an ability check, used up by the check */
  const rm=dmRollMath;dmRollMath=function(c,q){const m=rm.apply(this,arguments);try{const H=c.combat&&c.combat.fx.help25;if(H&&H.kind==='chk'&&q.kind==='check'){m.adv.push('Help from '+pbName(c,H.by));m.mode=m.adv.length&&m.dis.length?'normal':m.adv.length?'adv':m.dis.length?'dis':'normal'}}catch(e){}return m};
  const dr=dmDoRoll;dmDoRoll=function(c,q){const H=c&&c.combat&&c.combat.fx.help25;const r=dr.apply(this,arguments);if(H&&H.kind==='chk'&&q.kind==='check'&&c.combat.fx.help25===H)g25Use(c,'used on the check');return r};
  /* ends at the start of the helper's next turn, and when the fight ends */
  const ht=pbHeroTurn;pbHeroTurn=function(c,id){try{if(c.combat)g25Expire(c,id)}catch(e){console.error(e)}return ht.apply(this,arguments)};
  const fin=cbFinish;cbFinish=function(c){try{if(pbCb(c))pbFighters(c).forEach(id=>{const fx=f3HFx(c,id);if(fx&&fx.help25){delete fx.help25;const R=fxRecs(pbSt(c,id));if(R.help25)R.help25.silent=true}})}catch(e){}return fin.apply(this,arguments)};
  /* the DM is told */
  const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);try{if(pbCb(c)){const L=[];pbFighters(c).forEach(id=>{const H=(f3HFx(c,id)||{}).help25;if(H)L.push(g25Text(c,id,H)+' (Help from '+pbName(c,H.by)+', until '+pbName(c,H.by)+'’s next turn)')});if(L.length)t=(t?t+'\n':'')+L.join('\n')}}catch(e){}return t};
})();
Object.assign(EFX,{help25:{n:'Helped',k:'help',ico:'star',sum:'An ally is helping you.',chg:c=>{const H=c.combat&&c.combat.fx.help25;return H?[H.kind==='atk'?'Advantage on your next attack roll against '+H.tname:'Advantage on your next ability check','From '+pbName(c,H.by)]:[]},d:{t:'removed'},end:'You use it, or the helper’s next turn starts.',rule:'Help (SRD 5.1): an action. The helper distracts an enemy within 5 ft of them (an ally’s next attack roll against it has advantage) or assists an ally’s next ability check.'}});
FX_PC_FX.push('help25');

/* ---------- buttons: More → Help, the popup ---------- */
HELP.g25help={t:'Help',h:'<p><b>Help</b> uses your action. Choose one:</p><ul><li><b>Help an attack</b>: pick an enemy within 5 ft of you and an ally. That ally’s next attack roll against that enemy has advantage. The ally can be anywhere.</li><li><b>Help a check</b>: an ally within 5 ft of you gets advantage on their next ability check (for example breaking free of a web, or a grapple).</li></ul><p>If it is not used before the start of your next turn, it ends. A star badge shows on the helped hero’s picture. There is nobody to help in a solo fight.</p><p><b>Auto with rules</b> helps only when its own attack or cantrip is weak (about 4 damage or less on average) and a rogue ally (Sneak Attack) is next to an enemy that is also next to the helper: it helps the rogue’s attack on that enemy. <b>Auto with AI</b> can choose Help as an option.</p>'};
HELP.pbauto=HELP.pbauto||{t:'What Auto does',h:''};
HELP.pbauto.h+='<p><b>Help (Auto with rules)</b>: a hero whose own attack or cantrip is weak (about 4 damage or less on average) helps a rogue ally’s attack when both stand next to the same enemy. Auto with AI can choose Help as an option.</p>';
function g25Pop(c){
  const cb=c.combat;if(!cb)return;const near=g25Near(c),al=g25Allies(c);let b='';
  al.forEach(id=>{const n=pbName(c,id),d=cb.map?mapD(c,'pc',id):5;
    if(!near.length)b+='<button type="button" class="pxqp" disabled><b>'+esc('Help '+n+' attack')+'</b><span>No enemy within 5 ft of you</span></button>';
    near.forEach(f=>{b+='<button type="button" class="pxqp" data-act="popxg25go" data-mode="atk" data-id="'+esc(id)+'" data-tid="'+esc(f.id)+'"><b>'+esc('Help '+n+' attack '+f.name)+'</b><span>'+esc('Advantage on '+n+'’s next attack roll against it')+'</span></button>'});
    const w=d>5?n+' is '+d+' ft away: must be within 5 ft':'';
    b+='<button type="button" class="pxqp" data-act="popxg25go" data-mode="chk" data-id="'+esc(id)+'"'+(w?' disabled':'')+'><b>'+esc('Help '+n+' with a check')+'</b><span>'+esc(w||'Advantage on '+n+'’s next ability check')+'</span></button>'});
  const el=popOpen({title:'Help',body:'<div class="ddtext"><p class="pxsmall g24lead">Uses your action. Ends at the start of your next turn if unused.'+helpBtn('g25help','How Help works')+'</p><div class="pxqps">'+(b||'<p class="pxsmall">Nobody to help.</p>')+'</div></div>',foot:'',cls:'pxqpop g24pop'});el.dataset.autoclose='1';
}
(function(){
  const ml=pxCbMoreList;pxCbMoreList=function(c){let h=ml.apply(this,arguments);try{if(!c.combat)return h;const w=g25Why(c);
    const x='<button type="button" class="pxqp" data-act="popxg25"'+(w?' disabled':'')+'><b>Help</b><span>'+esc(w||'Action: an ally’s next attack or check has advantage')+'</span></button>';
    const at=h.indexOf('<button type="button" class="pxqp" data-act="popxcbtalk"');h=at<0?h+x:h.slice(0,at)+x+h.slice(at)}catch(e){console.error(e)}return h};
  const ui=cbUi;cbUi=function(a,ds){const c=DM.cur,cb=c&&c.combat;
    if(cb&&a==='cb'&&ds&&ds.v==='g25'){const was=FX.src;FX.src='You';let err;try{if(cb.pc.ask&&typeof f2AskDecline==='function')f2AskDecline(c);err=g25Help(c,ds)}finally{FX.src=was;if(c.combat)fxSync(c)}
      DM.cuiErr=typeof err==='string'?err:'';if(!err)DM.cui={};dmSave();render(false);return}
    return ui.apply(this,arguments)};
  const px=pxsAct;pxsAct=function(a,ds){const c=DM.cur;if(!c||a.indexOf('popxg25')!==0)return px.apply(this,arguments);if(!c.combat)return;
    if(a==='popxg25')return g25Pop(c);if(a==='popxg25go'){popClose({now:true});return cbUi('cb',{v:'g25',mode:ds.mode,id:ds.id,tid:ds.tid})}};
})();

/* ---------- Auto heroes ---------- */
function g25AutoPlan(c,base){
  const cb=c.combat;if(!pbCb(c)||!cb.map||g25Why(c))return null;
  const s=base&&base.steps&&base.steps[0];
  if(s&&s.t==='spell'){const i=dmSpellInfo(s.raw);const lv=i.l!=null?i.l:((cbSpellList(c).find(x=>x.raw===s.raw)||{}).lv||1);if(lv>0||!(pbAvg(i.d)<=4.5))return null}
  else if(s&&s.t!=='atk'&&!(s.t==='simple'&&s.v==='dodge'))return null;
  const ws=(c.character.attacks||[]).filter(a=>!a.multi).map(a=>cbWeapon(c,a.name)).filter(Boolean);const best=ws.reduce((m,w)=>Math.max(m,pbAvg(w.dice)),0);if(best>4.5)return null;
  for(const id of g25Allies(c)){if(pbWith(c,id,()=>cbCls(c))!=='Rogue'||(f3HFx(c,id)||{}).help25)continue;
    const f=g25Near(c).find(x=>!cbHelpless(x)&&mapD(c,id,x.id)<=5);if(f)return {steps:[{t:'g25',mode:'atk',id,tid:f.id}],label:'Help '+pbName(c,id)+' attack '+f.name+' (advantage for Sneak Attack)'}}
  return null;
}
(function(){
  const ap=pbActPlan;pbActPlan=function(c,onlyFoe){const p=ap.apply(this,arguments);try{if(!onlyFoe&&c.combat&&!c.combat.pc.act&&!c.combat.pc.attackAction){const q=g25AutoPlan(c,p);if(q)return q}}catch(e){console.error(e)}return p};
  const po=pbOptions;pbOptions=function(c){let out=po.apply(this,arguments);try{const cb=c.combat;if(!cb||!cb.map||g25Why(c))return out;
    const add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};let n=0;
    g25Allies(c).forEach(id=>g25Near(c).forEach(f=>{if(n<2&&mapD(c,id,f.id)<=5){n++;add([{t:'g25',mode:'atk',id,tid:f.id}],'Help '+pbName(c,id)+' attack '+f.name+' (advantage on their next attack roll)')}}));
    out.forEach((o,i)=>{o.id='A'+(i+1)})}catch(e){console.error(e)}return out};
  const ex=pbExec;pbExec=function(c,plan){const cb=c&&c.combat;if(!cb||!plan||!(plan.steps||[]).some(s=>s.t==='g25'))return ex.apply(this,arguments);
    const was=FX.src;FX.src='You';
    try{for(const s of plan.steps){if(!c.combat||c.state.death.dead||!cbCanAct(c))break;if(s.t!=='g25'){ex.call(this,c,{steps:[s]});continue}const err=g25Help(c,s);if(err){cb.events.push('could not: '+err);break}}}
    finally{FX.src=was;if(c.combat)fxSync(c)}
    if(c.combat)return ex.call(this,c,{steps:[]})};
})();
