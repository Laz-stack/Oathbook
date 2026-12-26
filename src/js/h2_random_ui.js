/* ===== RANDOMIZER SCREENS (display only) ===== */
const ICO_DICE='<svg class="ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2.5 20.5 7.2v9.6L12 21.5 3.5 16.8V7.2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 8.2 16 15.3H8zM12 2.5v5.7M3.5 7.2l8.5 1M20.5 7.2l-8.5 1M8 15.3l-4.5 1.5M16 15.3l4.5 1.5M12 21.5v-6.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';
const ICO_LOCK='<svg class="ico" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';

function stepTools(i){ /* small icon buttons on the step title line: same rndstep / rndlock actions as before */
  if(i===6&&!(K()&&K().spell))return '';
  const lk=!!RND.locks[i],bus=RND.working||AI.busy;
  return '<button type="button" class="pxib" data-act="rndstep" data-s="'+i+'"'+((lk||bus)?' disabled':'')+' aria-label="Randomize this step" title="'+(lk?'Unlock this step first':'Randomize this step')+'">'+pxIco('dice')+'</button>'+
    '<button type="button" class="pxib" data-act="rndlock" data-s="'+i+'" aria-pressed="'+lk+'" aria-label="'+(lk?'Locked: tap to unlock this step':'Lock this step')+'" title="'+(lk?'Locked':'Lock')+'">'+pxIco(lk?'lock':'unlock')+'</button>';
}
function rndRowText(i){
  const r=R(),k=K(),b=B(),x=[];
  if(i===0){
    if(!r)return '';
    x.push(r.name);
    if(S.asiPick.length)x.push(S.asiPick.map(a=>'+1 '+a.toUpperCase()).join(', '));
    if(S.dragon)x.push(S.dragon+' dragon');
    if(S.raceCantrip)x.push('cantrip '+S.raceCantrip);
    const l=S.raceLangs.filter(Boolean);if(l.length)x.push('language '+l.join(', '));
    if(S.raceTool[0])x.push(S.raceTool[0]);
    return x.join(' · ');
  }
  if(i===1){
    if(!k)return '';
    x.push(k.name);if(S.fstyle)x.push(S.fstyle);
    const t=S.clsTools.filter(Boolean);if(t.length)x.push(t.join(', '));
    return x.join(' · ');
  }
  if(i===2){
    if(!b)return '';
    x.push(S.bg==='custom'?(S.bgName||'Custom background'):b.name);
    const l=S.bgLangs.filter(Boolean);if(l.length)x.push('languages '+l.join(', '));
    return x.join(' · ');
  }
  if(i===3){
    if(stepErr(3))return '';
    const F=finalScores();
    return ABIL.map(a=>a.toUpperCase()+' '+F[a].score+' ('+sg(F[a].mod)+')').join(' · ')+(S.mode==='std'?'  (standard array)':'  (point buy)');
  }
  if(i===4){
    if(!k)return '';
    const p=allSkillProfs();
    return p.join(', ')+(S.expertise.length?'  (expertise: '+S.expertise.join(', ')+')':'');
  }
  if(i===5){
    if(!k||!equipComplete())return '';
    return buildInventory().map(it=>(it.qty>1?it.qty+' × ':'')+it.name).join(', ');
  }
  if(i===6){
    if(!k||!k.spell)return '';
    const sp=k.spell;
    const pr=sp.mode==='known'?S.spells:S.prepared;
    return 'Cantrips: '+(S.cantrips.concat(S.race==='elf'&&S.raceCantrip?[S.raceCantrip+' (elf)']:[]).join(', ')||'-')+'. '+(sp.mode==='book'?'Spellbook: '+S.spells.join(', ')+'. Prepared: '+S.prepared.join(', ')+'.':(sp.mode==='known'?'Spells known: ':'Prepared: ')+(pr.join(', ')||'-')+'.');
  }
  if(i===7){
    const d=S.d,story=['traits','ideals','bonds','flaws','appearance','backstory'].filter(f=>d[f].trim()).length;
    return [d.name.trim()||'(no name yet)',d.alignment||'(no alignment)',story+' of 6 story boxes filled'].join(' · ');
  }
  return '';
}
function rndPendHTML(){
  return Object.keys(AI.pending).map(k=>'<div class="aipend"><span class="lbl">'+AI_LABEL[k]+': suggested text (you already wrote something here)</span><p class="pre small">'+esc(AI.pending[k])+'</p><div class="chips"><button type="button" class="btn sm" data-act="aireplace" data-k="'+k+'">Replace mine</button><button type="button" class="btn sm" data-act="akeep" data-k="'+k+'">Keep mine</button></div></div>').join('');
}
function renderRnd(){
  const bar=document.getElementById('rndbar'),box=document.getElementById('rndsum');
  const bus=RND.working||AI.busy,nl=Object.keys(RND.locks).filter(i=>RND.locks[i]);
  if(bar){
    HELP.general={t:'How the creator works',h:'<p>Go through the steps from left to right. Everything on the sheet calculates as you go.</p><p><b>Random</b> fills in a whole character for you. '+(RND.keep?'With <b>Keep picks</b> on, only empty parts get randomized.':'With <b>Keep picks</b> off, everything that is not locked gets re-rolled.')+'</p><p>Use the dice button next to a step title to randomize just that step, and the lock button to protect a step from being randomized.</p><p>Tap <b>i</b> on a choice to read all about it, and <b>?</b> for help with a step.</p>'};
    bar.innerHTML='<button type="button" class="btn primary" data-act="rndall"'+(bus?' disabled':'')+' aria-label="Randomize character">'+pxIco('dice')+'<span>Random</span></button>'+
      '<button type="button" class="chip" data-act="rndkeep" aria-pressed="'+RND.keep+'" aria-label="Keep my choices">'+pxIco('keep')+'<span>Keep picks</span></button>'+
      (nl.length?'<button type="button" class="btn sm" data-act="rndunlock" aria-label="Unlock all ('+nl.length+')">'+pxIco('unlock')+'<span><span class="pxhide-s">Unlock </span>'+nl.length+'</span></button>':'')+
      helpBtn('general','How the creator works');
  }
  if(!box)return;
  if(!RND.shown){box.innerHTML='';return}
  let h='<section class="rndcard" aria-label="What was picked"><div class="rndtop"><h3>What was picked</h3><button type="button" class="btn sm" data-act="rndhide">Hide</button></div>';
  if(RND.working)h+='<p class="small pxthink" role="status">Thinking...<i class="px-caret" aria-hidden="true"></i> the story is being written. <button type="button" class="btn sm" data-act="aistop">Stop</button></p>';
  else if(RND.msg)h+='<p class="small" role="status">'+esc(RND.msg)+'</p>';
  h+='<div class="rndrows">';
  STEPS.forEach((n,i)=>{
    if(!stepVisible(i)||(i===6&&!(K()&&K().spell)))return;
    const t=rndRowText(i),lk=!!RND.locks[i];
    h+='<div class="rndrow"><div class="rl">'+n+'</div><div class="rv">'+(t?esc(t):'<span class="muted">not chosen yet</span>')+'</div><div class="rb">'+
      '<button type="button" class="btn sm" data-act="rndstep" data-s="'+i+'"'+((lk||bus)?' disabled':'')+' aria-label="Re-roll '+n+'" title="'+(lk?'Unlock first':'Re-roll '+n)+'">'+ICO_DICE+'<span>Re-roll</span></button>'+
      '<button type="button" class="chip" data-act="rndlock" data-s="'+i+'" aria-pressed="'+lk+'" aria-label="Lock '+n+'">'+ICO_LOCK+'<span>'+(lk?'Locked':'Lock')+'</span></button>'+
      '<button type="button" class="btn sm" data-act="step" data-v="'+i+'">Edit</button></div></div>';
  });
  h+='</div>';
  if(!(AI.fn&&S.step===7))h+=rndPendHTML();
  if(allValid())h+='<div class="nav"><span class="small ok">All steps are complete.</span><button type="button" class="btn primary" data-act="view" data-v="sheet">Open my sheet</button></div>';
  box.innerHTML=h+'</section>';
}
