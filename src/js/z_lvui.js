/* ===== LEVELING part 1: the Level Up screen, cards, Party badge, settings, testing tools, sheets and library copies ===== */
const LVS={aiFor:null,msg:''};
function lvTag(s){return s==='next'?'<span class="lvtag next">manual for now</span>':s==='auto'?'<span class="lvtag auto">automatic</span>':'<span class="lvtag">rules text</span>'}
HELP.lvtags={t:'Feature tags',h:'<p><b>Automatic</b>: the app applies it (numbers, lists, rolls it already handles).</p><p><b>Manual for now</b>: it needs a new action in fights or a rules-engine change. It is listed with its rules so you and the Dungeon Master can use it by hand; it will be automated in the next part.</p><p><b>Rules text</b>: nothing for the app to track (story, travel, senses). The Dungeon Master uses it in the story.</p>'};
HELP.lvlevel={t:'Leveling',h:'<p>The whole party shares one level and levels up together. Level 2 needs 300 XP, level 3 needs 900 XP (level 4: 2,700, level 5: 6,500). For now the maximum level is 3; XP keeps counting.</p><p><b>XP</b> (default): fights give XP, and the Dungeon Master can award 10 to 150 XP for quests, clever ideas or roleplay (at most 300 XP per in-game day outside fights).</p><p><b>Milestone</b>: the Dungeon Master proposes a milestone with a reason; you confirm it with a tap and the party can level up.</p><p>Level up outside fights from the card in the story, the Party panel or after a rest.</p>'};

/* ---------- the level-up session (saved with the campaign, so it can be finished later) ---------- */
function lvStart(c){
  if(!lvReady(c)||lvWhyNot(c))return;const P=lvP(c);
  if(!P.lvl){const to=lvLevel(c)+1,order=[P.captain].concat(lvIds(c).filter(id=>id!==P.captain)).filter(id=>{const s=pbSt(c,id);return s&&!pbDead(s)&&(pbCS(c,id).character.level||1)<to});
    P.lvl={to,order,i:0,step:0,hpMode:'avg',plans:{},t:Date.now()};}
  LVS.msg='';lvEnter(c);lvOpen(c,true);
}
function lvCur(c){const L=c.party.lvl;return L?L.order[L.i]:null}
function lvSteps(c,id){const L=c.party.lvl,ch=lvChoices(c,id,L.to,lvPlan(c,id).picks);return ['hp','feat'].concat(ch.length?['choice']:[]).concat(['sum'])}
function lvPlan(c,id){const L=c.party.lvl;if(!L.plans[id])L.plans[id]={hp:null,picks:{},auto:false};return L.plans[id]}
/* entering a member: auto-controlled members take Auto-level by default */
function lvEnter(c){
  const L=c.party.lvl,id=lvCur(c);if(!id)return;const pl=lvPlan(c,id),ch=pbCS(c,id).character;
  if(!pl.hp||(pl.hp.mode==='avg'&&L.hpMode==='avg'))pl.hp={mode:'avg',gain:lvHpAvg(ch)};
  const ctl=pbOn(c)?pbCtrl(c,id):'manual';
  if(!pl.seen&&ctl!=='manual'){pl.seen=1;pl.picks=lvAuto(c,id,L.to);pl.auto=true;L.step=lvSteps(c,id).length-1;
    if(ctl==='auto_ai'&&lvChoices(c,id,L.to,pl.picks).length&&DM.fn&&DM.ai==='on')lvAiPick(c,id)}
  pl.seen=1;
}
async function lvAiPick(c,id){
  const L=c.party.lvl,ch=pbCS(c,id).character,cs=lvChoices(c,id,L.to,{});LVS.aiFor=id;lvOpen(c);
  const p='You choose level-up options in a D&D 5E (SRD 5.1) game for '+ch.name+', a '+ch.race+' '+ch.class+' going from level '+(L.to-1)+' to '+L.to+'. Personality: '+String((ch.personality||{}).traits||'').slice(0,160)+'.\nPick ONLY from the valid options below, exactly the number asked for each choice.\n'+
    cs.map(x=>'- '+x.key+' ('+x.title+', choose '+x.n+'): '+x.opts.filter(o=>!o.dis).map(o=>o.v).join(' | ')).join('\n')+'\nReply with ONLY a JSON object: {"picks":{"<key>":["option", ...]},"reason":"one short line"}';
  let picks=null,why='';
  try{const o=await DM.fn.json(p,{cache:false});if(o&&o.picks&&typeof o.picks==='object'){picks={};Object.keys(o.picks).forEach(k=>{if(Array.isArray(o.picks[k]))picks[k]=o.picks[k].map(String)});why=dmClean(o.reason,120)}}catch(e){picks=null}
  LVS.aiFor=null;if(DM.cur!==c||!c.party.lvl||lvCur(c)!==id)return;
  const pl=lvPlan(c,id);
  if(picks){const full=lvAuto(c,id,L.to);Object.keys(full).forEach(k=>{if(!picks[k])picks[k]=full[k]});const chk=lvChoices(c,id,L.to,picks);if(lvChoiceOk(chk,picks)){pl.picks=picks;pl.ai=why||'chosen by the AI'}else pl.ai='the AI picked something invalid, so Auto with rules decided'}
  else pl.ai='the AI did not answer, so Auto with rules decided';
  dmSave();lvOpen(c);
}
function lvConfirm(c){
  const L=c.party.lvl,id=lvCur(c);if(!id)return;const pl=lvPlan(c,id),cs=lvChoices(c,id,L.to,pl.picks);
  if(!lvChoiceOk(cs,pl.picks)){LVS.msg='Finish the choices first.';lvOpen(c);return}
  pl.sum=lvApply(c,id,L.to,{hp:pl.hp,picks:pl.picks});pl.done=true;
  L.i++;L.step=0;LVS.msg='';
  if(L.i>=L.order.length){lvFinish(c);return}
  lvEnter(c);dmSave();lvOpen(c);
}
function lvFinish(c){
  const P=c.party,L=P.lvl,day=pbCapState(c).day||1;
  P.lvHist=(P.lvHist||[]).concat([{to:L.to,day,t:Date.now(),members:L.order.map(id=>({id,name:pbName(c,id),hp:L.plans[id].hp,picks:L.plans[id].picks,auto:!!L.plans[id].auto}))}]);
  if(lvMode(c)==='milestone')P.msOk=Math.max(0,(P.msOk||0)-1);
  const news=L.order.map(id=>{const ch=pbCS(c,id).character;return pbName(c,id)+': '+(ch.features||[]).filter(f=>f.lvl===L.to).map(f=>f.name).join(', ')}).join('; ');
  P.lvl=null;popClose({now:true});
  dmLog('sys','Level up! The party is now level '+L.to+'. '+news+'.',{lvup:L.to});pcToast('The party is now level '+L.to+'!');
  dmSave();render(false);
  if(DM.fn&&DM.ai==='on'&&!DM.busy&&!c.combat&&!c.pending){c.suggestions=[];dmAsk({type:'event',text:'THE PARTY REACHED LEVEL '+L.to+' (the app applied every number). New features: '+news+'. Narrate this moment briefly (one or two sentences), then continue the scene.'})}
}

/* ---------- the screen ---------- */
function lvOpen(c,fresh){
  const L=c.party.lvl;if(!L)return;const el=document.querySelector('#ddpop .lvpop');
  const body=lvBodyHTML(c),foot=lvFootHTML(c),title='Level '+(L.to-1)+' → '+L.to;
  if(el&&!fresh){const b=el.querySelector('#ddbody'),f=el.querySelector('.ddfoot'),y=b?b.scrollTop:0;if(b){b.innerHTML=body;b.scrollTop=LVS.keepY?y:0}if(f)f.innerHTML=foot;LVS.keepY=false;return}
  popOpen({title,body,foot,cls:'pxvpop lvpop'});
}
function lvBodyHTML(c){
  const L=c.party.lvl,id=lvCur(c);if(!id)return '';
  const ch=pbCS(c,id).character,st=pbSt(c,id),pl=lvPlan(c,id),steps=lvSteps(c,id),k=steps[Math.min(L.step,steps.length-1)],nm=ch.name;
  let h='<div class="lvbody">';
  h+='<div class="lvprog" role="group" aria-label="Progress">'+L.order.map((x,i)=>'<span class="lvdot'+(i<L.i?' done':i===L.i?' cur':'')+'" title="'+esc(pbName(c,x))+'">'+pbAv(c,x)+'<span class="sr">'+esc(pbName(c,x))+(i<L.i?' (done)':i===L.i?' (now)':'')+'</span></span>').join('')+'<span class="lvpt pxsmall">Hero '+(L.i+1)+' of '+L.order.length+' · Step '+(steps.indexOf(k)+1)+' of '+steps.length+'</span></div>';
  h+='<div class="lvwho">'+pbAv(c,id)+'<span><b>'+esc(nm)+'</b><span class="pxsmall">'+esc(ch.race+' '+ch.class)+' · Level '+(L.to-1)+' → '+L.to+(pbOn(c)?' · '+({manual:'Manual',auto_rules:'Auto with rules',auto_ai:'Auto with AI'}[pbCtrl(c,id)]):'')+'</span></span></div>';
  if(LVS.msg)h+='<p class="warn lvmsg" role="alert">'+esc(LVS.msg)+'</p>';
  if(LVS.aiFor===id)h+='<p class="small pxthink">The AI is choosing for '+esc(nm)+'<span class="px-caret" aria-hidden="true"></span></p>';
  if(pl.auto&&k==='sum')h+='<p class="small muted">Auto-level picked these'+(pl.ai?' ('+esc(pl.ai)+')':'')+'. Go back to change anything.</p>';
  const K=CLASSES[lvCls(ch)];
  if(k==='hp'){
    const avg=lvHpAvg(ch),b=lvHpBonus(ch);
    h+='<h3 class="lvh">Hit points</h3><p>Hit die d'+K.hd+'. Average: '+(K.hd/2+1)+' '+(b<0?'− '+(-b):'+ '+b)+' ('+esc(['Constitution'].concat(lvHasFeat(ch,'Draconic Resilience')?['Draconic Resilience']:[]).concat(lvHasFeat(ch,'Dwarven Toughness')?['Dwarven Toughness']:[]).join(', '))+') = <b class="pxnum">+'+avg+'</b> (at least +1).</p>'+
      '<div class="seg lvhps" role="group" aria-label="How to get hit points this level up">'+[['avg','Take the average'],['roll','Roll with the app’s dice']].map(o=>'<button type="button" class="segb" data-act="popxlvhpm" data-v="'+o[0]+'" aria-pressed="'+(L.hpMode===o[0])+'">'+o[1]+'</button>').join('')+'</div>'+
      '<p class="small muted">This choice is for this whole level up.</p>';
    if(L.hpMode==='roll')h+=pl.hp.mode==='roll'?'<p class="lvroll">Rolled d'+K.hd+': <b class="pxnum">'+pl.hp.roll+'</b> '+(b<0?'− '+(-b):'+ '+b)+' = <b class="pxnum">+'+pl.hp.gain+'</b> HP</p>':'<div class="pxnbtns"><button type="button" class="btn primary" data-act="popxlvroll">'+pxIco('dice')+'<span>Roll d'+K.hd+'</span></button></div>';
    h+='<p>Maximum HP: <b class="pxnum">'+ch.hitPointMax+'</b> → <b class="pxnum">'+(ch.hitPointMax+pl.hp.gain)+'</b>. Hit dice: '+(L.to-1)+'d'+K.hd+' → '+L.to+'d'+K.hd+'.</p>';
  }
  if(k==='feat'){
    const fs=(LV_FEAT[lvCls(ch)][L.to]||[]).filter(f=>!(f[0]==='Lay on Hands (15)'&&L.to!==3));
    h+='<div class="lvfh"><h3 class="lvh">New features</h3>'+helpBtnInline()+'</div>';
    h+=fs.length?fs.map(f=>lvFeatCard(f[0],f[1],f[2])).join(''):'<p class="small muted">No new class features at this level, only the numbers below.</p>';
    const r0=lvRes(ch,L.to-1),r1=lvRes(ch,L.to),rs=Object.keys(r1).filter(x=>r1[x]!==r0[x]).map(x=>LV_RESN[x]+' '+(r0[x]||0)+' → '+r1[x]);
    const s0=lvSlots(lvCls(ch),L.to-1),s1=lvSlots(lvCls(ch),L.to);
    h+='<ul class="lvnums">'+(rs.length?'<li>'+esc(rs.join(' · '))+'</li>':'')+(LV_KIND[lvCls(ch)]?'<li>Spell slots: '+lvSlotWords(lvCls(ch),L.to-1)+' → '+lvSlotWords(lvCls(ch),L.to)+'</li>':'')+(lvCls(ch)==='rogue'&&L.to===3?'<li>Sneak Attack 1d6 → 2d6</li>':'')+'<li>Proficiency bonus stays +2 (it becomes +3 at level 5).</li></ul>';
  }
  if(k==='choice'){
    const cs=lvChoices(c,id,L.to,pl.picks);
    h+='<h3 class="lvh">Choices</h3>'+cs.map(x=>lvChoiceHTML(x,pl.picks[x.key]||[])).join('');
  }
  if(k==='sum')h+=lvSummaryHTML(c,id);
  return h+'</div>';
}
function helpBtnInline(){return '<details class="lvq"><summary aria-label="What the tags mean">?</summary><div class="small">'+HELP.lvtags.h+'</div></details>'}
function lvFeatCard(n,t,s){return '<div class="lvfeat"><div class="lvfn"><b>'+esc(n)+'</b>'+lvTag(s)+'<details class="lvq"><summary aria-label="About '+esc(n)+'">?</summary><div class="small">'+(s==='next'?'This needs a new action in fights or a rules change. Use it by telling the Dungeon Master; the app will automate it in the next part.':s==='auto'?'The app applies this for you.':'Nothing for the app to track; the Dungeon Master uses it in the story.')+'</div></details></div><p class="lvft">'+esc(t)+'</p></div>'}
function lvSlotWords(cls,L){const s=lvSlots(cls,L);if(LV_KIND[cls]==='pact'){const p=LV_PACT[L];return p.n+' pact slot'+(p.n>1?'s':'')+' ('+(p.lv===2?'2nd':'1st')+' level)'}return (s[0]||s[1])?[s[0]?s[0]+' × 1st':'',s[1]?s[1]+' × 2nd':''].filter(Boolean).join(', '):'none'}
function lvChoiceHTML(x,sel){
  const ok=sel.length===x.n;
  return '<section class="lvch'+(ok?' ok':'')+'" aria-label="'+esc(x.title)+'"><div class="lvchh"><b>'+esc(x.title)+'</b><span class="pxsmall'+(ok?' ok':'')+'">'+sel.length+' of '+x.n+' chosen</span></div>'+(x.help?'<p class="small muted">'+esc(x.help)+'</p>':'')+
    '<div class="lvopts">'+x.opts.map(o=>{const on=sel.includes(o.v);return '<button type="button" class="lvopt'+(on?' on':'')+'" data-act="popxlvpick" data-k="'+esc(x.key)+'" data-v="'+esc(o.v)+'" aria-pressed="'+on+'"'+(o.dis?' disabled':'')+'><b>'+esc(o.label)+'</b>'+(o.sub?'<span class="pxsmall">'+esc(o.sub)+'</span>':'')+(o.dis?'<span class="pxsmall lvwhy">'+esc(o.dis)+'</span>':'')+'</button>'}).join('')+'</div></section>';
}
function lvSummaryHTML(c,id){
  const L=c.party.lvl,ch=pbCS(c,id).character,st=pbSt(c,id),pl=lvPlan(c,id),cls=lvCls(ch),K=CLASSES[cls];
  const sp=ch.spellcasting,known=lvKnownNames(ch).length,cant=sp?(sp.cantrips||[]).length:0,p=pl.picks;
  const addCant=(p.dcan||[]).length+(p.tome||[]).length,addSp=(p.spells||[]).length+(p.book||[]).length+((p.pact||[])[0]==='chain'&&!lvKnownNames(ch).includes('Find Familiar')?1:0);
  const r0=lvRes(ch,L.to-1),r1=lvRes(ch,L.to);
  const rows=[['Level',L.to-1,L.to],['Max HP',ch.hitPointMax,ch.hitPointMax+pl.hp.gain],['Hit dice',(L.to-1)+'d'+K.hd,L.to+'d'+K.hd],['Proficiency','+2','+2']];
  if(LV_KIND[cls])rows.push(['Spell slots',lvSlotWords(cls,L.to-1),lvSlotWords(cls,L.to)]);
  if(sp||LV_KIND[cls]){if(cant||addCant)rows.push(['Cantrips',cant,cant+addCant]);if(cls==='wizard')rows.push(['Spellbook',known,known+addSp]);else if(LV_KNOWN[cls])rows.push(['Spells known',known,known+addSp]);
    const pn=lvPrepN(ch,L.to);if(pn)rows.push(['Prepared spells',cls==='paladin'&&L.to===2?0:lvPrepN(ch,L.to-1),pn+(lvAlways(ch,L.to).length?' + '+lvAlways(ch,L.to).length+' always':'')])}
  Object.keys(r1).forEach(k=>{if(r1[k]!==r0[k])rows.push([LV_RESN[k],r0[k]||0,r1[k]])});
  if(cls==='rogue'&&L.to===3)rows.push(['Sneak Attack','1d6','2d6']);if(cls==='monk'&&L.to===2)rows.push(['Speed',ch.speed+' ft',(ch.speed+10)+' ft']);
  let h='<h3 class="lvh">Before and after</h3><table class="lvtab"><thead><tr><th scope="col">What</th><th scope="col">Now</th><th scope="col">After</th></tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+esc(r[0])+'</th><td>'+esc(String(r[1]))+'</td><td><b>'+esc(String(r[2]))+'</b></td></tr>').join('')+'</tbody></table>';
  const fs=(LV_FEAT[cls][L.to]||[]).filter(f=>!(f[0]==='Lay on Hands (15)'&&L.to!==3)).map(f=>f[0]);
  const chosen=lvChoices(c,id,L.to,p).map(x=>x.title+': '+(p[x.key]||[]).map(v=>{const o=x.opts.find(o=>o.v===v);return o?o.label:v}).join(', '));
  h+='<p class="small"><b>New features:</b> '+esc(fs.join(', ')||'none')+'</p>'+(chosen.length?'<p class="small"><b>Choices:</b> '+esc(chosen.join(' · '))+'</p>':'')+
    '<p class="small"><b>HP:</b> +'+pl.hp.gain+' ('+(pl.hp.mode==='roll'?'rolled '+pl.hp.roll:'average')+'). Current HP '+st.hp+' → '+(st.hp>0?Math.min(st.hpMax+pl.hp.gain,st.hp+pl.hp.gain):0)+'.</p>';
  return h;
}
function lvFootHTML(c){
  const L=c.party.lvl,id=lvCur(c);if(!id)return '';const steps=lvSteps(c,id),k=steps[Math.min(L.step,steps.length-1)],pl=lvPlan(c,id);
  const canNext=k==='hp'?!(L.hpMode==='roll'&&pl.hp.mode!=='roll'):k==='choice'?lvChoiceOk(lvChoices(c,id,L.to,pl.picks),pl.picks):true;
  return (L.step>0?'<button type="button" class="btn" data-act="popxlvback">'+pxIco('left')+'<span>Back</span></button>':'')+
    (k!=='sum'?'<button type="button" class="btn" data-act="popxlvauto"'+(LVS.aiFor?' disabled':'')+'>'+pxIco('star')+'<span>Auto-level</span></button>':'')+
    (k==='sum'?'<button type="button" class="btn primary" data-act="popxlvok"'+(LVS.aiFor?' disabled':'')+'>'+pxIco('check')+'<span>Confirm '+esc(pbName(c,id))+'</span></button>':'<button type="button" class="btn primary" data-act="popxlvnext"'+(canNext?'':' disabled')+'><span>Next</span>'+pxIco('right')+'</button>');
}

/* ---------- cards in the story, the Party panel badge, the status tab ---------- */
function lvCardHTML(c){
  const P=c.party;if(!P||c.combat||c.ended)return '';let h='';
  if(P.msProp&&lvMode(c)==='milestone')h+='<div class="dme pxnote lvcard" role="group" aria-label="Milestone"><div class="pxnoteh">'+pxIco('star')+'<b>Milestone reached?</b></div><p class="small">'+esc(P.msProp.reason)+'</p><div class="pxnbtns"><button type="button" class="btn primary" data-act="popxlvms" data-v="yes">Confirm milestone</button><button type="button" class="btn" data-act="popxlvms" data-v="no">Not yet</button></div></div>';
  if(lvReady(c)){const w=lvWhyNot(c),L=lvLevel(c);
    h+='<div class="dme pxnote lvcard" role="group" aria-label="Level up available"><div class="pxnoteh">'+pxIco('star')+'<b>'+(P.lvl?'Level up in progress: '+P.lvl.i+' of '+P.lvl.order.length+' heroes done':'Level up available: level '+L+' → '+(L+1))+'</b>'+helpBtn('lvlevel','Leveling')+'</div>'+
      '<div class="pxnbtns"><button type="button" class="btn primary" data-act="popxlvgo"'+(w?' disabled':'')+'>'+(P.lvl?'Continue level up':'Level up')+'</button></div>'+(w?'<p class="small muted">'+esc(w)+'</p>':'')+'</div>'}
  return h;
}
(function(){
  const bp=dmPlayHTML;
  dmPlayHTML=function(){let h=bp.apply(this,arguments);const c=DM.cur;if(!c||!c.party)return h;const card=lvCardHTML(c);if(!card)return h;
    const at=h.indexOf('</div><button type="button" class="pxnewpill"');return at<0?h:h.slice(0,at)+card+h.slice(at)};
  const bt=pyTabHTML;
  pyTabHTML=function(c){let h=bt.apply(this,arguments);if(!c.party)return h;const L=lvLevel(c),x=lvXp(c),nx=lvNextXp(c);
    const top='<section class="lvpanel" aria-label="Party level"><div class="pbctlh"><h4>Party level '+L+'</h4>'+helpBtn('lvlevel','Leveling')+(lvReady(c)?'<span class="lvbadge">Level up available</span>':'')+'</div>'+
      '<p class="small">'+x+' XP'+(L>=LV_MAX?' · Maximum level for now':lvMode(c)==='milestone'?' · Milestone leveling'+(c.party.msOk?': milestone confirmed':''):nx?' · level '+(L+1)+' at '+nx+' XP':'')+'</p>'+
      (lvReady(c)?'<div class="pyacts"><button type="button" class="btn sm primary" data-act="popxlvgo"'+(lvWhyNot(c)?' disabled':'')+'>'+pxIco('star')+'<span>'+(c.party.lvl?'Continue level up':'Level up')+'</span></button></div>'+(lvWhyNot(c)?'<p class="small muted">'+esc(lvWhyNot(c))+'</p>':''):'')+'</section>';
    const at=h.indexOf('<div class="pycards">');return at<0?top+h:h.slice(0,at)+top+h.slice(at)};
  const bs=cbStatusHTML;
  cbStatusHTML=function(c){let h=bs.apply(this,arguments);if(!c.party)return h;const ch=c.character,L=lvLevel(c);
    h=h.replace('<p class="small muted">You have enough XP for level 2 (leveling up comes later).</p>','');
    const F=dmFeat(c),R=lvRes(ch,ch.level||1);
    h=h.replace(/Rage (\d+)\/2/,'Rage $1/'+(R.rage||2)).replace(/Lay on Hands (\d+)\/5/,'Lay on Hands $1/'+(R.loh||5));
    const more=Object.keys(R).filter(k=>!['rage','loh'].includes(k)).map(k=>LV_RESN[k]+' '+(F[k]!=null?F[k]:R[k])+'/'+R[k]);
    if(more.length)h+='<div class="dmrow"><span class="lbl">Class resources</span><span>'+esc(more.join(' · '))+'</span></div>';
    const lv='<div class="dmrow lvrow"><span class="lbl">Level</span><span>Level '+L+' · '+lvXp(c)+' XP'+(L>=LV_MAX?' · Maximum level for now':lvNextXp(c)&&lvMode(c)==='xp'?' · next at '+lvNextXp(c):'')+(lvReady(c)&&!c.combat?' <button type="button" class="btn sm" data-act="popxlvgo"'+(lvWhyNot(c)?' disabled':'')+'>Level up</button>':'')+'</span></div>';
    return lv+h};
  /* Features tab: tags for new features */
  const bf=visFeatBody;
  visFeatBody=function(c){let h=bf.apply(this,arguments);try{(c.character.features||[]).forEach(f=>{if(!f.status)return;const k='<span class="rn"><b>'+esc(f.name)+'</b></span>';h=h.replace(k,'<span class="rn"><b>'+esc(f.name)+'</b> '+lvTag(f.status)+'</span>')})}catch(e){}return h};
  /* Spells tab: 2nd-level spells and slots */
  const bsp=visSpellsBody;
  visSpellsBody=function(c){let h=bsp.apply(this,arguments);const sp=c.character.spellcasting,st=c.state;if(!sp||!(sp.secondLevelSpells&&sp.secondLevelSpells.length||st.slots2))return h;
    const orbs=st.slots2?'<span class="orbs" role="img" aria-label="'+(st.slots2.max-st.slots2.used)+' of '+st.slots2.max+' 2nd-level slots left">'+Array.from({length:st.slots2.max},(x,i)=>'<i class="orb'+(i<st.slots2.max-st.slots2.used?' on':'')+'"></i>').join('')+'</span>':'';
    const row=s=>{const d=LV_SPD[s.name];let why=c.combat?(s.prepared===false?'Not prepared today':typeof f3Why==='function'?f3Why(c,s.name):''):DM.busy||DM.ai!=='on'?'The Dungeon Master is busy':s.prepared===false?'Not prepared today':!(st.slots2&&st.slots2.used<st.slots2.max)&&!(st.slots3&&st.slots3.used<st.slots3.max)&&!(st.slots&&st.slots.lvl>=2&&st.slots.used<st.slots.max)?'No 2nd-level slots left':'';
      return visRow('sp2:'+s.name,'<span class="rn"><b>'+esc(s.name)+'</b>'+(s.always?' <span class="lvtag">always prepared</span>':'')+'</span><span class="vv">2nd level</span>',esc(d?d[1]:'A 2nd-level spell.')+(why?' <span class="warn small">('+esc(why)+')</span>':c.combat?'':' <span class="small muted">Outside a fight, Cast writes the spell into your message box.</span>'),'<button type="button" class="btn sm cast" data-act="'+(c.combat?'cbcast':'popxlvcast2')+'" data-s="'+esc(s.name)+'"'+(why?' disabled':'')+'>Cast</button>')};
    return h+'<h4>2nd level</h4>'+orbs+((sp.secondLevelSpells||[]).length?sp.secondLevelSpells.map(row).join(''):'<p class="small muted">No 2nd-level spells.</p>')};
  /* Party cards: 2nd-level slots too */
  const bc=pyCardHTML;
  pyCardHTML=function(o){let h=bc.apply(this,arguments);const s=o.st&&o.st.slots2;if(!s)return h;const left=s.max-s.used;
    const add='<span class="orbs sm lv2" role="img" aria-label="'+left+' of '+s.max+' 2nd-level spell slots left" title="2nd-level slots">'+Array.from({length:s.max},(x,i)=>'<i class="orb'+(i<left?' on':'')+'"></i>').join('')+'</span>';
    const end=o.sub?h.indexOf('<span class="pysub">'):h.lastIndexOf('</span></button>');if(end<7)return h;const at=end-7;
    return h.slice(0,at)+add+h.slice(at)};
  /* Settings: leveling mode and testing tools */
  const bset=pxSetRows;
  pxSetRows=function(){let h=bset.apply(this,arguments);const c=DM.cur;
    if(c&&c.party&&S.view==='play'&&DM.screen==='play'){
      h+=pxsRow('Leveling',navSeg('popxlvmode',[['xp','XP'],['milestone','Milestone']],lvMode(c)),'This campaign only. XP: fights and DM awards. Milestone: the DM proposes a milestone and you confirm it.');
      h+='<details class="lvtools"><summary>Testing tools</summary><p class="small muted">For testing only: these change your campaign right away.</p><div class="lvtrow"><label class="pclab">XP to give<input type="number" id="lvxpn" inputmode="numeric" min="1" max="10000" value="100"></label><button type="button" class="btn" data-act="popxlvgive">Give XP</button><button type="button" class="btn" data-act="popxlvgive" data-v="next">Reach next level</button></div>'+(LVS.tmsg?'<p class="small ok" role="status">'+esc(LVS.tmsg)+'</p>':'')+'</details>';
    }
    return h};
})();

/* ---------- sheets for leveled heroes, and Save a copy to library ---------- */
function lvSheetHTML(ch,st,extra){
  const F=ch.abilityScores,sp=ch.spellcasting,pb=ch.proficiencyBonus||2;
  let h='<div class="ddtext lvsheet"><p class="lvsub">'+esc([ch.race,ch.class+(ch.subclass?' ('+ch.subclass+')':''),'Level '+(ch.level||1),ch.background].filter(Boolean).join(' · '))+'</p>';
  h+='<div class="lvstats">'+[['HP',st?st.hp+'/'+st.hpMax:ch.hitPointMax],['AC',st?st.ac:ch.armorClass],['Speed',ch.speed+' ft'],['Init',sg(ch.initiative)],['Prof',sg(pb)],['Hit dice',ch.hitDice||'']].map(x=>'<span><span class="pxsmall">'+x[0]+'</span><b class="pxnum">'+esc(String(x[1]))+'</b></span>').join('')+'</div>';
  h+='<h3 class="pxh3">Abilities and saves</h3><ul class="lvab">'+ABIL.map(a=>'<li><b>'+ABN[a].slice(0,3)+'</b> '+F[a].score+' ('+sg(F[a].modifier)+') · save '+sg(ch.savingThrows[a].bonus)+(ch.savingThrows[a].proficient?' ●':'')+'</li>').join('')+'</ul>';
  h+='<h3 class="pxh3">Skills</h3><p class="small">'+SKILLS.map(s=>{const k=ch.skills[s[0]];return esc(s[0])+' '+sg(k.bonus)+(k.expertise?' ●●':k.proficient?' ●':'')}).join(' · ')+'</p>';
  h+='<h3 class="pxh3">Attacks</h3><p class="small">'+(ch.attacks||[]).map(a=>esc(a.name)+' '+sg(a.attackBonus)+', '+esc(a.damage)).join(' · ')+'</p>';
  if(sp){h+='<h3 class="pxh3">Spells</h3><p class="small">DC '+sp.saveDC+', attack '+sg(sp.attackBonus)+'. Cantrips: '+esc((sp.cantrips||[]).join(', ')||'none')+'.</p><p class="small">1st level ('+(st&&st.slots?st.slots.max+(st.slots.pact?' pact slots, '+(['','1st','2nd','3rd'][st.slots.lvl||1]||'1st')+' level':' slots'):sp.firstLevelSlots+' slots')+'): '+esc((sp.firstLevelSpells||[]).map(s=>s.name+(s.prepared===false?' (in book)':'')).join(', ')||'none')+'.</p>'+
    ((sp.secondLevelSpells||[]).length||sp.secondLevelSlots?'<p class="small">2nd level ('+(sp.secondLevelSlots||0)+' slots): '+esc((sp.secondLevelSpells||[]).map(s=>s.name+(s.prepared===false?' (in book)':'')).join(', ')||'none')+'.</p>':'')}
  h+='<h3 class="pxh3">Features and traits</h3><ul class="lvfl">'+(ch.features||[]).map(f=>'<li><b>'+esc(f.name)+'</b>'+(f.status?' '+lvTag(f.status):'')+'<br><span class="small">'+esc(f.text||'')+'</span></li>').join('')+'</ul>';
  return h+(extra||'')+'</div>';
}
function lvSaveBtn(id){return '<div class="pyacts"><button type="button" class="btn sm" data-act="popxlvlib" data-id="'+esc(id)+'">'+pxIco('book')+'<span>Save a copy to library</span></button></div>'}
(function(){
  const bp=pySheet;
  pySheet=function(ch,choices,st){if(!ch||(ch.level||1)<2){bp.apply(this,arguments);
      try{const c=DM.cur,id=c&&c.party&&c.party.members.find(m=>m.character===ch||pbCS(c,m.id).character===ch);const b=document.querySelector('#ddpop .ddbody');if(id&&b)b.insertAdjacentHTML('beforeend',lvSaveBtn(id.id))}catch(e){}return}
    const c=DM.cur,m=c&&c.party&&c.party.members.find(x=>pbCS(c,x.id).character===ch);
    popOpen({title:ch.name||'Hero',cls:'pxvpop lvsheetpop',body:lvSheetHTML(ch,st,m?lvSaveBtn(m.id):'')})};
  const bs=visStatusBody;
  visStatusBody=function(c){let h=bs.apply(this,arguments);if(c.party&&!c.combat)h+=lvSaveBtn(c.party.captain);return h};
  const bm=pcMemHTML;
  pcMemHTML=function(c,id){let h=bm.apply(this,arguments);if(PC.view==='main')h=h.replace('<span>Full sheet</span></button></div>','<span>Full sheet</span></button><button type="button" class="btn sm" data-act="popxlvlib" data-id="'+esc(id)+'">'+pxIco('book')+'<span>Save a copy to library</span></button></div>');return h};
  /* the library: a leveled hero opens as a read-only sheet (the creator builds level 1 heroes) */
  const bo=libOpen;
  libOpen=function(id){const it=LIB.items.find(x=>x.id===id);if(it&&it.character&&(it.character.level||1)>1){LIB.confirm=null;popOpen({title:it.name||'Hero',cls:'pxvpop lvsheetpop',body:lvSheetHTML(it.character,null,'<p class="small muted">This level '+it.character.level+' hero was saved from a campaign. The creator builds level 1 heroes, so it opens here as a sheet. You can start a new campaign with it (everyone in the party must be the same level).</p>')});return}return bo.apply(this,arguments)};
})();
function lvLibPop(c,id){
  const m=pbMem(c,id),P=c.party,libId=(m&&m.libId)||(id===P.captain?c.charId:''),orig=libId&&LIB.items.find(x=>x.id===libId),ch=pbCS(c,id).character;
  popOpen({title:'Save '+ch.name+' to the library',cls:'pxvpop pcgivepop',body:'<div class="pcmem"><p class="small">Stores '+esc(ch.name)+' as they are now (level '+(ch.level||1)+', with their campaign gear) as a library character. The campaign does not change.</p><div class="pxqps">'+
    '<button type="button" class="pxqp" data-act="popxlvlibgo" data-id="'+esc(id)+'" data-v="new"><b>Save as a new character</b><span>Your other library characters stay as they are</span></button>'+
    (orig?'<button type="button" class="pxqp" data-act="popxlvlibgo" data-id="'+esc(id)+'" data-v="update"><b>Update the original</b><span>Replaces “'+esc(orig.name)+'” (level '+(orig.level||1)+') in the library</span></button>':'')+'</div>'+(LVS.libmsg?'<p class="small" role="status">'+esc(LVS.libmsg)+'</p>':'')+'</div>'});
}
async function lvLibSave(c,id,mode){
  const m=pbMem(c,id),P=c.party,x=pbCS(c,id),ch=libCopy(x.character),st=x.state;
  const libId=(m&&m.libId)||(id===P.captain?c.charId:''),orig=libId&&LIB.items.find(i=>i.id===libId);
  ch.equipment=(ch.equipment||[]).filter(e=>e.type==='armor'||e.type==='shield'||e.type==='weapon').concat((st.inv||[]).filter(i=>!(ch.equipment||[]).some(e=>pcNormName(e.name)===pcNormName(i.name))).map(i=>({name:i.name,quantity:i.qty||1,type:'gear'})));
  ch.currency={gp:st.gp||0};
  const choices=(m&&m.choices)||(orig&&orig.choices)||null;
  const docId=mode==='update'&&orig?orig.id:libNewId();
  const doc=libDocFrom({character:ch,choices},docId,mode==='update'?orig:null,'campaign');
  try{await libStoreSave(doc);LVS.libmsg=(mode==='update'?'Updated “':'Saved “')+ch.name+'” (level '+(ch.level||1)+') in the library.'}catch(e){LVS.libmsg=libErrText(e)}
  lvLibPop(c,id);
}

/* ---------- actions ---------- */
(function(){
  const base=pxsAct;
  pxsAct=function(a,ds){
    if(a.indexOf('popxlv')!==0)return base.apply(this,arguments);
    const c=DM.cur;if(!c||!c.party)return;const P=lvP(c),L=P.lvl,id=L?lvCur(c):null;
    switch(a){
      case 'popxlvgo':lvStart(c);return;
      case 'popxlvms':{if(ds.v==='yes'&&P.msProp){P.msOk=(P.msOk||0)+1;dmLog('sys','Milestone confirmed: '+P.msProp.reason+'. The party can level up.',{lvxp:1})}else if(P.msProp)dmLog('sys','Milestone not confirmed for now.',{lvxp:1});P.msProp=null;dmSave();render(false);return}
      case 'popxlvmode':if(ds.v==='xp'||ds.v==='milestone'){c.settings.leveling=ds.v;dmSave();render(false)}return;
      case 'popxlvgive':{const L0=lvLevel(c);let n=ds.v==='next'?(L0<LV_XP.length-1?LV_XP[L0+1]-lvXp(c):0):Math.min(10000,Math.max(0,parseInt((document.getElementById('lvxpn')||{}).value,10)||0));
        if(n<=0){LVS.tmsg=ds.v==='next'?'The party already has enough XP for the next level.':'Enter an amount.';render(false);return}
        lvGiveXp(c,n,'testing tools');LVS.tmsg='Gave '+n+' XP. The party has '+lvXp(c)+' XP.';dmSave();render(false);return}
      case 'popxlvhpm':{if(!L)return;L.hpMode=ds.v==='roll'?'roll':'avg';const pl=lvPlan(c,id),ch=pbCS(c,id).character;if(L.hpMode==='avg')pl.hp={mode:'avg',gain:lvHpAvg(ch)};dmSave();lvOpen(c);return}
      case 'popxlvroll':{if(!L||L.hpMode!=='roll')return;const pl=lvPlan(c,id);if(pl.hp.mode==='roll')return;const r=lvHpRoll(pbCS(c,id).character);pl.hp={mode:'roll',roll:r.roll,gain:r.gain};
        dmLog('roll',pbName(c,id)+': hit points for level '+L.to+' (rolled by the app) d'+r.die+' ['+r.roll+'] '+(lvHpBonus(pbCS(c,id).character)<0?'- '+(-lvHpBonus(pbCS(c,id).character)):'+ '+lvHpBonus(pbCS(c,id).character))+' = +'+r.gain+' HP',{hero:id});dmSave();lvOpen(c);return}
      case 'popxlvnext':{if(!L)return;const st=lvSteps(c,id);L.step=Math.min(st.length-1,L.step+1);LVS.msg='';dmSave();lvOpen(c);return}
      case 'popxlvback':{if(!L)return;L.step=Math.max(0,L.step-1);LVS.msg='';lvOpen(c);return}
      case 'popxlvauto':{if(!L)return;const pl=lvPlan(c,id);pl.picks=lvAuto(c,id,L.to);pl.auto=true;pl.ai='';L.step=lvSteps(c,id).length-1;dmSave();lvOpen(c);return}
      case 'popxlvpick':{if(!L)return;const pl=lvPlan(c,id),cs=lvChoices(c,id,L.to,pl.picks),x=cs.find(z=>z.key===ds.k);if(!x)return;const o=x.opts.find(z=>z.v===ds.v);if(!o||o.dis)return;
        let v=(pl.picks[x.key]||[]).slice();if(v.includes(ds.v))v=v.filter(z=>z!==ds.v);else if(x.n===1)v=[ds.v];else if(v.length<x.n)v.push(ds.v);else{LVS.msg='You can choose '+x.n+' for '+x.title+'. Tap one to remove it first.';LVS.keepY=true;lvOpen(c);return}
        pl.picks[x.key]=v;pl.auto=false;
        /* a change can make later picks invalid (Lore picks for Expertise, the Pact for Tome cantrips) */
        lvChoices(c,id,L.to,pl.picks).forEach(z=>{if(pl.picks[z.key])pl.picks[z.key]=pl.picks[z.key].filter(p=>z.opts.some(q=>q.v===p&&!q.dis))});
        Object.keys(pl.picks).forEach(k=>{if(!lvChoices(c,id,L.to,pl.picks).some(z=>z.key===k))delete pl.picks[k]});
        LVS.msg='';LVS.keepY=true;dmSave();lvOpen(c);return}
      case 'popxlvok':lvConfirm(c);return;
      case 'popxlvlib':LVS.libmsg='';lvLibPop(c,ds.id);return;
      case 'popxlvlibgo':lvLibSave(c,ds.id,ds.v);return;
      case 'popxlvcast2':{if(c.combat||DM.busy)return;DM.draft='I cast '+ds.s+' (2nd level).';VIS.focusIn=true;VIS.drawer=false;popClose({now:true});render(false);return}
    }
  };
})();
