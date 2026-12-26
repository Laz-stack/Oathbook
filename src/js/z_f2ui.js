/* ===== LEVELING part 2a: Features button, popup, bonus chips, prompts, Party panel ===== */
HELP.f2feat={t:'Class features',h:'<p>This list shows what the active hero can use right now: the cost (<b>action</b>, <b>bonus action</b>, <b>reaction</b> or <b>free</b>), the uses left, and why a feature is not available.</p><p>Tap a feature to use it. The app rolls every die and writes the numbers in the battle log.</p><p><b>Reactions</b> (Cutting Words, Deflect Missiles, Protection, Giant Killer) and choices after a hit (Divine Smite, Open Hand Technique) are offered by the app when they can happen.</p><p>Bonus-action features also appear as small buttons above the action bar.</p>'};
function f2Short(n){return String(n).replace(/^Cunning Action: /,'Cunning: ').replace(/^Step of the Wind: /,'Step: ').replace(/^Bardic Inspiration$/,'Inspire')}
function f2Bonus(c){if(!c.combat||c.combat.cur!=='pc'||!cbCanAct(c))return [];return f2List(c).filter(x=>!x.info&&!x.why&&x.cost==='Bonus action')}
function f2PopHTML(c){
  const L=f2List(c),use=L.filter(x=>!x.info),inf=L.filter(x=>x.info);
  const row=x=>'<button type="button" class="pxqp f2q" data-act="popxf2go" data-k="'+esc(x.k)+'"'+(x.why?' disabled':'')+'><b>'+esc(x.name)+'</b><span class="f2meta"><em>'+esc(x.cost)+'</em>'+(x.uses?' · '+esc(x.uses):'')+'</span><span>'+esc(x.why||x.sub)+'</span></button>';
  let h='<div class="ddtext f2pop"><div class="pbctlh"><h4>'+esc(c.character.name||'Hero')+'</h4>'+helpBtn('f2feat','About class features')+'</div>';
  h+=use.length?'<div class="pxqps">'+use.map(row).join('')+'</div>':'<p class="small muted">No class features to use on this turn.</p>';
  if(inf.length)h+='<h4 class="f2h">Automatic and reactions</h4><ul class="f2inf">'+inf.map(x=>'<li><b>'+esc(x.name)+'</b> <span class="f2meta"><em>'+esc(x.cost)+'</em>'+(x.uses?' · '+esc(x.uses):'')+'</span><br><span class="small">'+esc(x.sub)+'</span></li>').join('')+'</ul>';
  return h+'</div>';
}
function f2Open(c){const el=popOpen({title:'Class features',body:f2PopHTML(c),foot:'',cls:'pxqpop f2feat'});el.dataset.autoclose='1'}
function f2PickPop(c,k){
  const x=f2List(c).find(e=>e.k===k);if(!x)return;let b='';
  if(x.pick==='ally'){const me=c.combat.mount,mp=mapTok(c,'pc');
    b=pbFighters(c).filter(id=>id!==me&&!pbDead(pbSt(c,id))).map(id=>{const s=pbSt(c,id),d=mapDist(mp,mapTok(c,id)),why=s.insp?'Already has a die':d>60?d+' ft away (60 ft range)':'';
      return '<button type="button" class="pxqp" data-act="popxf2do" data-k="insp" data-id="'+esc(id)+'"'+(why?' disabled':'')+'><b>'+esc(pbName(c,id))+'</b><span>'+esc(why||(s.hp+'/'+s.hpMax+' HP · '+d+' ft'))+'</span></button>'}).join('')}
  if(x.pick==='item')b=c.state.inv.map(i=>{const ok=f2FastOk(i);return '<button type="button" class="pxqp" data-act="popxf2do" data-k="fast" data-item="'+esc(i.name)+'"'+(ok?'':' disabled')+'><b>'+esc(i.name)+'</b><span>'+(ok?'Use it as a bonus action':'Magic item: takes your action')+'</span></button>'}).join('');
  if(x.confirm){const P=f2PlPlan(c);b='<p>Preserve Life shares up to <b class="pxnum">'+P.pool+'</b> HP, the most hurt first, and nobody goes above half their hit points:</p><ul class="f2inf">'+P.out.map(o=>{const s=o.id==='_'?c.state:pbSt(c,o.id);return '<li>'+esc(o.id==='_'?'You':pbName(c,o.id))+': +<b class="pxnum">'+o.n+'</b> → '+(s.hp+o.n)+'/'+s.hpMax+'</li>'}).join('')+'</ul><div class="pxnbtns"><button type="button" class="btn primary" data-act="popxf2do" data-k="plife">Use Preserve Life</button></div>'}
  const el=popOpen({title:x.name,body:'<div class="ddtext"><div class="pxqps">'+b+'</div></div>',foot:'',cls:'pxqpop'});el.dataset.autoclose='1';
}
/* ---------- footer: the Features button, the chips, choices after a hit, reaction prompts (one hero) ---------- */
function f2AskHTML(c){
  const cb=c.combat,p=cb.pc.ask,f=p.tid?cbFoe(c,p.tid):null,B=(v,l,pri)=>'<button type="button" class="btn'+(pri?' primary':'')+'" data-act="popxf2ans" data-v="'+v+'">'+l+'</button>';
  let t='',b='',h='';
  if(p.kind==='insp'){const i=p.info||{};h='Bardic Inspiration?';t='Your roll against '+esc(i.foe||'the target')+': <span class="pxnum">'+i.total+'</span> vs AC <span class="pxnum">'+i.ac+'</span>, a miss. Add your d'+(i.d||6)+'? It could turn it into a hit.';b=B('yes','Add the d'+(i.d||6),1)+B('no','Keep the roll')}
  else if(p.kind==='smite'){h='Divine Smite?';const sl=f2Slots(c);t='You hit '+esc(f?f.name:'it')+'. Spend a spell slot for radiant damage'+(p.crit?' (critical hit: dice doubled)':'')+'.';b=sl.map((lv,i)=>B(String(lv),(lv===2?'2nd':'1st')+'-level: '+(f?f2SmiteDice(c,f,lv):lv+1)*(p.crit?2:1)+'d8',i===0)).join('')+B('no','No')}
  else if(p.kind==='oh'){h='Open Hand Technique';t='Your Flurry hit '+esc(f?f.name:'it')+'. Save DC <span class="pxnum">'+f2KiDc(c)+'</span>.';b=B('prone','Knock prone (Dex)',1)+B('push','Push 15 ft (Str)')+B('noreact','No reactions')+B('no','None')}
  return '<div class="dmroll pxnote f2ask" role="alertdialog" aria-label="'+esc(h)+'"><div class="pxnoteh"><b>'+h+'</b></div><p class="pxrline">'+t+'</p><div class="pxnbtns">'+b+'</div></div>';
}
function f2PromptText(c,p){
  const f=cbFoe(c,p.foe),cb=c.combat,tn=pbCb(c)?pbName(c,p.tgt):'you',hn=pbCb(c)?pbName(c,p.hero):'you',o={yes:'Use Reaction',no:'No',more:''};
  const MB=(v,l,pri)=>'<button type="button" class="btn'+(pri?' primary':'')+'" data-act="popxf2rv" data-v="'+v+'">'+l+'</button>';
  if(p.kind==='f2prot'){o.t=esc(f.name)+' attacks '+esc(tn)+', who is within 5 ft of '+esc(hn)+'. Raise the shield: Protection gives the attack disadvantage.';o.yes='Protect'}
  else if(p.kind==='f2cut'){o.t=esc(f.name)+'’s '+esc(p.atk)+' would hit '+esc(tn)+': <span class="pxnum">'+p.roll.total+'</span> vs AC <span class="pxnum">'+p.ac+'</span>. Cutting Words: subtract a d'+p.die+' from its roll or its damage (uses an Inspiration die).';o.yes='';o.three=true;o.more=MB('atk','Cut roll',1)+MB('dmg','Cut damage')}
  else if(p.kind==='f2defl'){const L=pbWith?f2With(c,p.hero,()=>cbMod(c,'dex')+f2Lv(c)):0;o.t=esc(f.name)+'’s '+esc(p.atk)+' hits '+esc(tn)+'. Deflect Missiles: reduce the damage by 1d10 + <span class="pxnum">'+L+'</span>.';o.yes='Deflect'}
  else if(p.kind==='f2throw'){o.t=esc(hn)+' caught the missile! Throw it back at '+esc(f.name)+' for 1 ki point (<span class="pxnum">'+f2With(c,p.hero,()=>f2Res(c,'ki'))+'</span> left)?';o.yes='Throw it back'}
  else if(p.kind==='f2gk'){o.t=esc(f.name)+' ('+f2Size(f)+') attacked '+esc(tn)+'. Giant Killer: attack it right back.';o.yes='Attack'}
  o.t=o.t.charAt(0).toUpperCase()+o.t.slice(1);
  return o;
}
(function(){
  const bf=pxCbFootHTML;
  pxCbFootHTML=function(c){
    const cb=c.combat;
    if(cb&&!pxCbRevCur()){
      if(cb.prompt&&/^f2/.test(cb.prompt.kind)&&!pbCb(c)){const o=f2PromptText(c,cb.prompt);
        return '<footer class="dmfoot pxfoot pxcbfoot"><div class="cbt"><div class="dmroll pxnote" role="alertdialog" aria-label="Reaction"><div class="pxnoteh"><b>Reaction</b></div><p class="pxrline">'+o.t+'</p><div class="pxnbtns">'+(o.yes?'<button type="button" class="btn primary" data-act="cbyes">'+o.yes+'</button>':'')+o.more+'<button type="button" class="btn" data-act="cbno">'+o.no+'</button></div></div></div></footer>'}
      if(cb.cur==='pc'&&cb.pc.ask&&!cb.prompt&&!DM.busy&&!(pbCb(c)&&pbTurnCtl(c,cb.mount)!=='manual'))return '<footer class="dmfoot pxfoot pxcbfoot"><div class="cbt">'+f2AskHTML(c)+'</div></footer>';
    }
    let h=bf.apply(this,arguments);
    if(cb&&h.indexOf('q-end')>0&&h.indexOf('pxcbrow1')>0){
      const L=f2List(c),any=L.some(x=>!x.info),use=L.some(x=>!x.info&&!x.why);
      const btn=any?'<button type="button" class="pxq pxcbq q-feat'+(use?' f2on':'')+'" data-act="popxf2" aria-haspopup="dialog">'+pxIco('rs_feat')+'<span>Features</span></button>'
        :'<button type="button" class="pxq pxcbq q-feat" data-act="popxcbwhy" data-why="'+esc(L.length?'Only automatic features right now: open More for other actions.':'This hero has no class features to use in a fight.')+'" aria-disabled="true">'+pxIco('rs_feat')+'<span>Features</span></button>';
      h=h.replace('<button type="button" class="pxq pxcbq q-end"',btn+'<button type="button" class="pxq pxcbq q-end"');
    }
    return h;
  };
  /* small chips above the action bar for bonus-action features (inside the log panel, so the bar stays thin) */
  const bl=pxCbLogHTML;
  pxCbLogHTML=function(c){
    let h=bl.apply(this,arguments);const cb=c.combat;
    if(!cb||cb.cur!=='pc'||cb.prompt||cb.pc.ask||DM.busy||pxCbRevCur()||(pbCb(c)&&pbTurnCtl(c,cb.mount)!=='manual'))return h;
    const B=f2Bonus(c);if(!B.length)return h;
    const chips='<div class="f2chips" role="group" aria-label="Bonus actions you can take now"><span class="f2cl">Bonus</span>'+B.map(x=>'<button type="button" class="f2chip" data-act="popxf2go" data-k="'+esc(x.k)+'">'+esc(f2Short(x.name))+(/ki/.test(x.uses||'')?' <span class="pxsmall">1 ki</span>':'')+'</button>').join('')+'</div>';
    const at=h.lastIndexOf('</section>');return at<0?h:h.slice(0,at)+chips+h.slice(at);
  };
  /* party fights: the reaction popup on the map */
  const br=pbReactHTML;
  pbReactHTML=function(c){
    const cb=c.combat,p=cb.prompt;if(!p||!/^f2/.test(p.kind))return br.apply(this,arguments);
    const h=pbPromptHero(c),nm=pbName(c,h),pos=mapTok(c,h),o=f2PromptText(c,p);
    return '<div class="pxoapop react pbreact pxanch'+(o.three?' f2three':'')+'" data-ax="'+pos.x+'" data-ay="'+pos.y+'" role="alertdialog" aria-labelledby="pxoar"><b id="pxoar">Use Reaction? · '+esc(nm)+'</b><p>'+o.t+'</p><p class="pxsmall">This uses '+esc(nm)+'’s reaction until their next turn.</p>'+
      '<div class="pxnbtns">'+(o.yes?'<button type="button" class="btn primary" data-act="cbyes">'+o.yes+'</button>':'')+o.more+'<button type="button" class="btn" data-act="cbno">'+o.no+'</button></div></div>';
  };
  /* the More list: Hide for everyone */
  const ml=pxCbMoreList;
  pxCbMoreList=function(c){F2.ui=true;let h;try{h=ml.apply(this,arguments)}finally{F2.ui=false}
    h=h.replace(/<button type="button" class="pxqp" data-act="cb" data-v="bonusatk" data-k="(flurry|horde)"[^]*?<\/button>/g,'');
    const hw=f2HideWhy(c),why=c.combat.pc.act?'Action already used':hw?'You need cover from every enemy':'';
    const hide='<button type="button" class="pxqp" data-act="cb" data-v="f2" data-k="hide"'+(why?' disabled':'')+'><b>Hide</b><span>'+esc(why||'Action: Stealth against the enemies’ passive Perception')+'</span></button>';
    const at=h.indexOf('<button type="button" class="pxqp" data-act="popxcbtalk"');return at<0?h+hide:h.slice(0,at)+hide+h.slice(at);
  };
  /* the bonus attack panel: titles for Frenzy, Flurry and Horde Breaker */
  const bp=cbPanelHTML;
  cbPanelHTML=function(c){F2.ui=true;let h;try{h=bp.apply(this,arguments)}finally{F2.ui=false}const U=DM.cui||{};
    const T={frenzy:'Frenzy attack (bonus action)',flurry:'Flurry of Blows (bonus action, 1 ki): two unarmed strikes',horde:'Horde Breaker: one more attack against a different enemy within 5 ft of your last target'};
    if(U.mode==='bonus'&&T[U.kind])h=h.replace('<b>Off-hand attack (bonus action)</b>','<b>'+esc(T[U.kind])+'</b>');
    return h};
  /* button routing */
  const ui=cbUi;
  cbUi=function(a,ds){
    const c=DM.cur,cb=c&&c.combat;
    if(cb&&a==='cb'&&ds&&ds.v==='f2'){
      const was=FX.src;FX.src='You';let err;try{if(cb.pc.ask)f2AskDecline(c);err=f2Use(c,ds.k,ds)}finally{FX.src=was;if(c.combat)fxSync(c)}
      DM.cuiErr=typeof err==='string'?err:'';if(!err)DM.cui={};
      if(c.combat&&c.combat.map)cbMapFalls(c);
      if(c.combat&&c.state.death.dead){cbFinish(c,'dead')}else if(!err&&c.combat&&!c.combat.foes.some(cbActive))cbFinish(c,'victory');
      dmSave();render(false);return;
    }
    if(cb&&cb.pc.ask&&(a==='cbgo'||(a==='cb'&&ds&&['dodge','dash','disengage','dashbonus','rage','secondwind','loh','stand','end','endrage'].includes(ds.v)))){const was=FX.src;FX.src='You';try{f2AskDecline(c)}finally{FX.src=was;fxSync(c)}}
    return ui.apply(this,arguments);
  };
  const mt=visMapTap;visMapTap=function(c){if(c&&c.combat&&c.combat.pc.ask){const was=FX.src;FX.src='You';try{f2AskDecline(c)}finally{FX.src=was;fxSync(c)}}return mt.apply(this,arguments)};
  /* actions */
  const px=pxsAct;
  pxsAct=function(a,ds){
    const c=DM.cur;if(!c||a.indexOf('popxf2')!==0)return px.apply(this,arguments);const cb=c.combat;
    switch(a){
      case 'popxf2':if(cb)f2Open(c);return;
      case 'popxf2go':{if(!cb)return;const x=f2List(c).find(e=>e.k===ds.k);if(!x||x.why){if(x)VIS.cbmsg=x.why;render(false);return}
        if(x.v)return cbUi('cb',{v:x.v});
        if(x.bonusatk)return cbUi('cb',{v:'bonusatk',k:x.bonusatk});
        if(x.pick||x.confirm){f2PickPop(c,x.k);return}
        return cbUi('cb',{v:'f2',k:x.k})}
      case 'popxf2do':popClose({now:true});if(cb)return cbUi('cb',{v:'f2',k:ds.k,id:ds.id,item:ds.item});return;
      case 'popxf2ans':{if(!cb)return;const was=FX.src;FX.src='You';let e;try{e=f2AskAnswer(c,ds.v)}finally{FX.src=was;if(c.combat)fxSync(c)}DM.cuiErr=e||'';if(c.combat&&c.combat.map)cbMapFalls(c);
        if(c.combat&&c.state.death.dead)cbFinish(c,'dead');else if(c.combat&&!c.combat.foes.some(cbActive))cbFinish(c,'victory');dmSave();render(false);return}
      case 'popxf2rv':if(!cb)return;F2.ansV=ds.v;return cbUi('cbyes',{});
      case 'popxf2iy':case 'popxf2in':f2InspAnswer(c,a==='popxf2iy');return;
      case 'popxf2out':{popClose({now:true});const r=f2Out(c,ds);if(r&&r.err)VIS.qmsg=r.err;dmSave();render(false);if(r&&r.send&&typeof dmSend==='function'){DM.draft='';dmSend(r.send)}return}
      case 'popxf2lohp':f2LohPop(c,ds.id);return;
      case 'popxf2ip':f2InspPop(c,ds.id);return;
      case 'popxf2pl':f2PlPop(c,ds.id);return;
    }
  };
  /* the roll card outside a fight: add the Inspiration die? */
  const rc=dmRollCard;
  dmRollCard=function(c){
    const a=c.f2insp;if(!a||!c.pending)return rc.apply(this,arguments);
    const nm=a.who&&pbOn(c)?pbName(c,a.who):'You';
    return '<div class="dmroll pxrollreq pxnote f2ask" role="alertdialog" aria-label="Bardic Inspiration"><div class="pxnoteh"><span class="pxrqt">Bardic Inspiration</span><b>'+esc(a.label)+'</b></div>'+
      '<p class="pxrline">'+esc(nm)+' rolled d20 [<span class="pxnum">'+a.kept+'</span>] for a total of <span class="pxnum">'+a.total+'</span> vs DC <span class="pxnum">'+a.dc+'</span>: a failure. Add the Bardic Inspiration d'+a.d+'? It could turn it into a success.</p>'+
      '<div class="pxnbtns"><button type="button" class="btn primary" data-act="popxf2iy"'+(DM.busy?' disabled':'')+'>Add the d'+a.d+'</button><button type="button" class="btn" data-act="popxf2in"'+(DM.busy?' disabled':'')+'>Keep the roll</button></div></div>';
  };
})();

/* ---------- outside a fight: Lay on Hands, Preserve Life, Divine Sense, Bardic Inspiration, Song of Rest ---------- */
function f2OutRows(c,id){
  return f2With(c,id,()=>{
    const cls=cbCls(c),st=c.state,F=dmFeat(c),out=[],nm=pbOn(c)?pbName(c,id):'You',dead=pbDead(st),up=f2Up(st);
    const B=(act,lab,why,extra)=>out.push('<button type="button" class="btn sm" data-act="'+act+'" data-id="'+esc(id)+'"'+(extra||'')+(why?' disabled title="'+esc(why)+'"':'')+'>'+esc(lab)+(why?' <span class="pxsmall">('+esc(why)+')</span>':'')+'</button>');
    if(dead)return '';
    if(cls==='Paladin'){B('popxf2lohp','Lay on Hands ('+F.loh+' HP)',!up?'Unconscious':F.loh<=0?'Pool empty':'');B('popxf2out','Divine Sense ('+f2Res(c,'ds')+')',!up?'Unconscious':f2Res(c,'ds')<1?'None left':DM.busy?'Wait':'',' data-k="dsense"')}
    if(cls==='Cleric'&&f2Has(c,'Channel Divinity: Preserve Life')){const P=f2PlPlan(c);B('popxf2pl','Preserve Life (Channel Divinity '+f2Res(c,'cd')+')',!up?'Unconscious':f2Res(c,'cd')<1?'Used until you rest':!P.out.length?'Nobody is below half HP':'')}
    if(cls==='Bard'){B('popxf2ip','Bardic Inspiration ('+f2Res(c,'bi')+')',!up?'Unconscious':f2Res(c,'bi')<1?'None left':!pbOn(c)?'No ally':'');
      if(f2Has(c,'Song of Rest')){const P=c.party,on=P&&P.song&&P.song.by===id,rest=pbCapState(c).rest;B('popxf2out',on?'Song of Rest: performing':'Song of Rest',!up?'Unconscious':!rest?'Only during a short rest':on?'Already performing':'',' data-k="song"')}}
    return out.length?'<div class="f2orow"><b>'+esc(nm)+'</b><span class="f2obtns">'+out.join('')+'</span></div>':'';
  });
}
function f2OutHTML(c){
  if(c.combat)return '';const ids=pbOn(c)?pbLiving(c):[c.party?c.party.captain:'_'];
  const rows=ids.map(id=>f2OutRows(c,id)).join('');if(!rows)return '';
  HELP.f2out={t:'Class features outside a fight',h:'<p><b>Lay on Hands</b>: heal a hero from the paladin’s pool, or spend 5 points to cure poison. <b>Preserve Life</b>: the cleric shares healing (nobody above half HP). <b>Divine Sense</b>: the Dungeon Master describes what the paladin senses. <b>Bardic Inspiration</b>: an ally keeps a die for 10 minutes. <b>Song of Rest</b>: during a short rest, every hero who spends hit dice heals 1d6 more (once per rest).</p>'};
  return '<section class="pcpanel f2out" aria-label="Class features"><div class="pbctlh"><h4>Class features</h4>'+helpBtn('f2out','Class features outside a fight')+'</div>'+rows+'</section>';
}
function f2Out(c,ds){
  const id=ds.id&&ds.id!=='_'?ds.id:null,run=fn=>id&&pbOn(c)?pbWith(c,id,fn):fn();
  if(ds.k==='dsense'){const r=run(()=>f2Sense(c));if(typeof r==='string')return {err:r};return r}
  if(ds.k==='song'){const P=c.party;if(!P||!pbCapState(c).rest)return {err:'Song of Rest works during a short rest.'};P.song={by:id||P.captain,got:[]};dmLog('sys',pbName(c,id||P.captain)+' performs a Song of Rest: every hero who spends hit dice during this rest heals 1d6 more (once each).');if(document.querySelector('#ddpop .pbrestpop'))pbOpenRest(c);return {}}
  if(ds.k==='insp'){const e=run(()=>f2Inspire(c,ds.to));return e?{err:e}:{}}
  if(ds.k==='plife'){const e=run(()=>f2Plife(c));return e?{err:e}:{}}
  if(ds.k==='loh'||ds.k==='cure'){const to=ds.to;return run(()=>{const F=dmFeat(c),ts=pbOn(c)?pbSt(c,to):c.state,tn=pbOn(c)?pbName(c,to):'yourself';if(!ts||pbDead(ts))return {err:'Beyond healing.'};
    if(ds.k==='cure'){if(F.loh<5)return {err:'You need 5 points in the pool.'};if(!ts.cond.includes('poisoned'))return {err:'Not poisoned.'};F.loh-=5;ts.cond=ts.cond.filter(x=>x!=='poisoned');dmLog('roll','Lay on Hands ('+f2Nm(c,f2Me(c))+'): 5 points cure the poison on '+tn+' ('+F.loh+' left in the pool).');return {}}
    if(F.loh<=0)return {err:'The pool is empty.'};if(ts.hp>=ts.hpMax)return {err:'Already at full HP.'};
    const n=Math.min(F.loh,ts.hpMax-ts.hp),was=ts.hp;F.loh-=n;const h=()=>cbHealPc(c,n);pbOn(c)&&to?pbWith(c,to,h):h();
    dmLog('roll','Lay on Hands ('+f2Nm(c,f2Me(c))+'): '+n+' HP to '+tn+' ('+ts.hp+'/'+ts.hpMax+'; '+F.loh+' left in the pool)'+(was===0?'. '+tn+' wakes up.':'.'));return {}})}
  return {};
}
function f2Who(c){return pbOn(c)?pbLiving(c):[c.party?c.party.captain:'_']}
function f2LohPop(c,id){
  const F=f2With(c,id,()=>dmFeat(c)),rows=f2Who(c).map(t=>{const s=pbOn(c)?pbSt(c,t):c.state,n=pbOn(c)?pbName(c,t):'You',miss=s.hpMax-s.hp;
    return '<div class="f2orow"><b>'+esc(n)+'</b> <span class="pxsmall">'+s.hp+'/'+s.hpMax+' HP</span><span class="f2obtns"><button type="button" class="btn sm" data-act="popxf2out" data-k="loh" data-id="'+esc(id)+'" data-to="'+esc(t)+'"'+(miss<=0||F.loh<=0?' disabled':'')+'>Heal '+Math.min(F.loh,miss)+'</button>'+(s.cond.includes('poisoned')?'<button type="button" class="btn sm" data-act="popxf2out" data-k="cure" data-id="'+esc(id)+'" data-to="'+esc(t)+'"'+(F.loh<5?' disabled':'')+'>Cure poison (5)</button>':'')+'</span></div>'}).join('');
  popOpen({title:'Lay on Hands ('+F.loh+' HP in the pool)',body:'<div class="ddtext"><p class="small">The paladin heals the missing HP, up to what is left in the pool.</p>'+rows+'</div>',foot:'',cls:'pxqpop'});
}
function f2InspPop(c,id){
  const rows=pbLiving(c).filter(t=>t!==id).map(t=>{const s=pbSt(c,t);return '<button type="button" class="pxqp" data-act="popxf2out" data-k="insp" data-id="'+esc(id)+'" data-to="'+esc(t)+'"'+(s.insp?' disabled':'')+'><b>'+esc(pbName(c,t))+'</b><span>'+(s.insp?'Already has a die':'Keeps a d'+f2With(c,id,()=>f2BiDie(c))+' for 10 minutes')+'</span></button>'}).join('');
  popOpen({title:'Bardic Inspiration',body:'<div class="ddtext"><div class="pxqps">'+rows+'</div></div>',foot:'',cls:'pxqpop'});
}
function f2PlPop(c,id){
  const P=f2With(c,id,()=>f2PlPlan(c));
  popOpen({title:'Preserve Life',body:'<div class="ddtext"><p>Shares up to <b class="pxnum">'+P.pool+'</b> HP, the most hurt first, nobody above half:</p><ul class="f2inf">'+P.out.map(o=>{const s=pbOn(c)?pbSt(c,o.id):c.state;return '<li>'+esc(pbOn(c)?pbName(c,o.id):'You')+': +<b class="pxnum">'+o.n+'</b> → '+(s.hp+o.n)+'/'+s.hpMax+'</li>'}).join('')+'</ul><div class="pxnbtns"><button type="button" class="btn primary" data-act="popxf2out" data-k="plife" data-id="'+esc(id)+'">Use Preserve Life</button></div></div>',foot:'',cls:'pxqpop'});
}
(function(){
  const bt=pyTabHTML;
  pyTabHTML=function(c){let h=bt.apply(this,arguments);if(!pbOn(c)||c.combat)return h;const x=f2OutHTML(c);if(!x)return h;const at=h.indexOf('<section class="pcpouch"');return at<0?h+x:h.slice(0,at)+x+h.slice(at)};
  const bs=visStatusBody;
  visStatusBody=function(c){let h=bs.apply(this,arguments);if(c.combat||pbOn(c))return h;return h+f2OutHTML(c)};
  const rh=pbRestHTML;
  pbRestHTML=function(c){let h=rh.apply(this,arguments);const P=c.party,bard=pbLiving(c).find(id=>pbWith(c,id,()=>cbCls(c)==='Bard'&&f2Has(c,'Song of Rest')&&f2Up(c.state)));
    if(!bard||!c.state.rest)return h;const on=P.song&&P.song.by===bard;
    const row='<div class="pbrr f2song"><span class="pbrn">'+pbAv(c,bard)+'<span><b>Song of Rest</b><span class="pxsmall">'+(on?esc(pbName(c,bard))+' is performing: +1d6 for each hero’s first hit die':'Heroes who spend hit dice heal 1d6 more (once each)')+'</span></span></span>'+
      (on?'':'<button type="button" class="btn sm" data-act="popxf2out" data-k="song" data-id="'+esc(bard)+'">Perform</button>')+'</div>';
    const at=h.lastIndexOf('</div>');return h.slice(0,at)+row+h.slice(at)};
  /* migrate stored feature tags whenever a sheet is shown */
  const vf=visFeatBody;visFeatBody=function(c){try{f2Mig(c.character)}catch(e){}return vf.apply(this,arguments)};
  if(typeof libOpen==='function'){const lo=libOpen;libOpen=function(){try{(LIB.items||[]).forEach(it=>f2Mig(it.character))}catch(e){}return lo.apply(this,arguments)}}
})();
