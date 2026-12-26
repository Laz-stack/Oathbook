/* ===== LEVELING part 2e: 2nd-level spells that needed an app-rolled save from enemies =====
   Calm Emotions, Enthrall, Levitate, Suggestion, Zone of Truth. In a fight the app rolls every enemy's saving throw
   (its own bonus; advantage and disadvantage by the usual rules) and applies the outcome. The Dungeon Master never decides the result.
   Outside a fight these spells still go to the Dungeon Master through the message box, as before. */
const F10={sug:''};
const F10_SPELLS=['Calm Emotions','Enthrall','Levitate','Suggestion','Zone of Truth'];
Object.assign(F3_ZN,{truth:'Zone of Truth'});
Object.assign(F3_SP,{
 'Calm Emotions':{st:'auto',cat:'utility',rg:60,tgt:'area',area:{s:'sphere',n:20,o:'point',lbl:'20-ft radius'},conc:true,opts:[['calm','Make enemies indifferent'],['free','End fear and charm on allies']],sum:'A wave of calm in a 20-ft radius. Choose one: humanoid enemies inside make a Charisma save or become indifferent (they stop attacking until they or their friends are harmed), or allies inside are freed from being charmed or frightened. Concentration, 1 minute.'},
 'Enthrall':{st:'auto',cat:'utility',rg:60,tgt:'enemy',sum:'Your words hold the attention of enemies that can hear you: Wisdom save (with advantage, since they are fighting you) or, for 1 minute, they have disadvantage on Perception to notice anyone but you.'},
 'Levitate':{st:'auto',cat:'utility',rg:60,tgt:'enemy',conc:true,sum:'An enemy makes a Constitution save or rises 20 ft into the air and hangs there: it cannot walk anywhere, and it cannot reach anyone on the ground with melee attacks. It floats gently down when the spell ends. Concentration, 10 minutes.'},
 'Suggestion':{st:'auto',cat:'utility',rg:30,tgt:'enemy',conc:true,sum:'You suggest a course of action in a sentence or two. The target makes a Wisdom save; on a failure it follows the suggestion as best it can (the Dungeon Master plays it out). It ends if you or your allies harm it. Concentration, up to 8 hours.'},
 'Zone of Truth':{st:'auto',cat:'utility',rg:60,tgt:'area',area:{s:'sphere',n:15,o:'point',lbl:'15-ft radius'},sum:'A 15-ft-radius zone where lies fail. Each creature in it makes a Charisma save when it appears and whenever it starts its turn there; on a failure it cannot knowingly lie while inside. You know who saved. 10 minutes.'}
});
F10_SPELLS.forEach(n=>delete F4_NOTYET[n]);
Object.assign(SPX,{
 'Calm Emotions':{l:2,t:'action',k:'f10',save:'cha',conc:true},
 'Enthrall':{l:2,t:'action',k:'f10',save:'wis',multi:8},
 'Levitate':{l:2,t:'action',k:'f10',save:'con',conc:true},
 'Suggestion':{l:2,t:'action',k:'f10',save:'wis',conc:true},
 'Zone of Truth':{l:2,t:'action',k:'f10',save:'cha'}
});
Object.assign(SPX_RG,{'Enthrall':60,'Levitate':60,'Suggestion':30});
Object.assign(FX_CONC_R,{'Calm Emotions':10,'Levitate':100,'Suggestion':4800});

/* ---------- helpers ---------- */
function f10Hears(c,f){if(f.fx.deaf2)return false;if(c.combat.map&&f.x!=null&&f6At(c,f,'silence').length)return false;return true}
function f10Understands(f){const M=MON[f.key];return M.type!=='beast'&&(M.ab.int||0)>-4}
function f10CharmImm(f){return (MON[f.key].cimm||[]).includes('charmed')}
function f10Truth(c){return f6Zs(c,'truth')}
function f10In(c,f,z){return f.x!=null&&f18InKs(c.combat.map,f,new Set(z.cells))}
function f10HeroIn(c,id,z){const p=f3HeroPos(c,id);return z.cells.includes(p.y*c.combat.map.w+p.x)}
function f10Off(c,f,k,why){const FR=fxRecs(f);if(FR[k]&&why)FR[k].why=why;const v=f.fx[k];delete f.fx[k];
  if(k==='levit'&&v&&!MON[f.key].fly&&(f.alt||0)>0&&cbActive(f)){f.alt=0;delete f.fall;return f.name+' floats gently down to the ground.'}return ''}
function f10Sug(t){return String(t||'').replace(/[<>]/g,'').replace(/\s+/g,' ').trim().slice(0,140)}

/* ---------- the resolver ---------- */
function f10Resolve(c,raw,tids){
  const chk=cbCastCheck(c,raw);if(chk.err)return chk.err;
  const info=chk.info,cb=c.combat,pc=cb.pc,N=info.name,S2=cbSpellStats(c,info),dc=S2.dc,me=f3Me(c),o=Object.assign({},F3.o||{},F4.o||{}),M=cb.map;
  if(!M)return N+' needs the battle map.';
  let foes=[],A=null,ar=null;
  if(N==='Calm Emotions'||N==='Zone of Truth'){ar=o.area;if(!ar){const b=f3BestArea(c,raw,F3.lv);ar=b&&b.a}if(!ar)return 'Choose where '+N+' goes on the map.';A=f3AreaHits(c,info,ar);if(A.err)return A.err}
  else{
    foes=(tids||[]).map(id=>cbFoe(c,id)).filter(f=>f&&cbActive(f));if(!foes.length)return 'Pick a target.';
    const max=N==='Enthrall'?8:1;if(foes.length>max)return N+' takes '+(max===1?'one target':'up to '+max+' targets')+'.';
    for(const f of foes){const e=cbSpellEx(c,f,info);if(e&&e.err)return e.err;
      if((N==='Enthrall'||N==='Suggestion')&&!f10Hears(c,f))return f.name+' cannot hear you ('+(f.fx.deaf2?'it is deafened':'it is inside Silence')+').';
      if(N==='Suggestion'&&!f10Understands(f))return f.name+' cannot understand you (a beast, or too little Intelligence): Suggestion needs words it understands.';
      if(N==='Suggestion'&&f10CharmImm(f))return f.name+' cannot be charmed, so Suggestion does not work on it.'}
    const sugT=f10Sug(o.sug||F10.sug);if(N==='Suggestion'&&!sugT)return 'Type your suggestion first (a sentence or two).';
  }
  /* spend */
  pc.act=true;pc.leveledAction=true;
  let t='You cast '+N+cbSpendSlot(c,info),concEnd='';const conc=!!(SPX[N]||{}).conc;
  if(conc){if(cb.conc)concEnd=cbEndConc(c,'you started concentrating on '+N);cb.conc={spell:N}}
  const parts=[],ev=[],hn=id=>id===me?'you':f3HeroName(c,id);
  switch(N){
    case 'Calm Emotions':{
      const opt=o.opt==='free'?'free':'calm',where=' ('+A.cells.length+' squares, '+f6Range(M,A.cells.map(q=>q.y*M.w+q.x))+')';
      if(opt==='calm'){
        A.foes.forEach(f=>{if(MON[f.key].type!=='humanoid'){parts.push(f.name+': not a humanoid, no effect');return}
          const s=cbFoeSave(c,f,'cha',dc,null);let x=s.text;if(!s.ok&&cbActive(f)){f.fx.calmed={by:me};x+=': indifferent'}parts.push(x)});
        t+=where+', to make enemies indifferent'+(parts.length?': '+parts.join('; '):': no enemy is inside')+'.'+(A.heroes.length?' '+f6Cap(A.heroes.map(hn).join(', '))+' (inside) choose to resist, so nothing changes for them.':'')+
          ' An indifferent enemy stops attacking; it wakes up if it is attacked, harmed by a spell, or sees one of its friends harmed.';
        const n=A.foes.filter(f=>f.fx.calmed).length;ev.push('Calm Emotions: '+n+' enem'+(n===1?'y':'ies')+' indifferent');
        if(!n)concEnd+=cbEndConc(c,'no enemy was calmed');
      }else{
        A.heroes.forEach(id=>{const x=f3HeroArea(c,id,()=>{const st=c.state,had=st.cond.filter(k=>k==='charmed'||k==='frightened');st.cond=st.cond.filter(k=>k!=='charmed'&&k!=='frightened');return had});parts.push(f6Cap(hn(id))+(x.length?': no longer '+x.join(' or '):': nothing to end'))});
        t+=where+', to free allies from fear and charm (they choose to fail the save)'+(parts.length?': '+parts.join('; '):': no ally is inside')+'.';ev.push('Calm Emotions on allies');
      }
      break;
    }
    case 'Enthrall':{
      foes.forEach(f=>{const s=cbFoeSave(c,f,'wis',dc,{adv:'it is fighting you'});let x=s.text;if(!s.ok){f.fx.enthr={by:me,r:10};x+=': enthralled'}parts.push(x)});
      t+=': '+parts.join('; ')+'. An enthralled enemy has disadvantage on Perception to notice anyone but you (in fights: −5 to its passive Perception against other heroes who hide) for 1 minute, while it can hear you.';
      ev.push('Enthrall: '+(foes.filter(f=>f.fx.enthr).map(f=>f.name).join(', ')||'nobody'));break;
    }
    case 'Levitate':{
      const f=foes[0],s=cbFoeSave(c,f,'con',dc,null);t+=' on '+f.name+': '+s.text;
      if(!s.ok){f.fx.levit={by:me};delete f.fall;f.alt=Math.max(f.alt||0,20);t+=': it rises 20 ft into the air and hangs there (now '+f.alt+' ft up). It cannot walk anywhere, and its melee attacks cannot reach anyone on the ground.';ev.push('Levitate: '+f.name+' floats 20 ft up')}
      else{t+=': it stays on the ground.';concEnd+=cbEndConc(c,'the target resisted');ev.push('Levitate: '+f.name+' resisted')}
      break;
    }
    case 'Suggestion':{
      const f=foes[0],txt=f10Sug(o.sug||F10.sug),s=cbFoeSave(c,f,'wis',dc,null);t+=' on '+f.name+': “'+txt+'”. '+s.text;
      if(!s.ok){f.fx.sugg={by:me,text:txt};t+=': it will follow the suggestion as best it can (the Dungeon Master plays it out). It ends if you or your allies harm it.';ev.push('Suggestion: '+f.name+' accepts “'+txt+'”')}
      else{t+=': it ignores you.';concEnd+=cbEndConc(c,'the target resisted');ev.push('Suggestion: '+f.name+' resisted')}
      break;
    }
    case 'Zone of Truth':{
      const z={id:'z'+Math.floor(Math.random()*1e6),k:'truth',cells:A.cells.map(q=>q.y*M.w+q.x),by:me,conc:false,dc,left:100,pt:ar.pt||null,org:{x:A.org.x,y:A.org.y},res:{}};f3Zones(c).push(z);
      A.foes.forEach(f=>{const s=cbFoeSave(c,f,'cha',dc,null);z.res[f.id]=s.ok?'ok':'fail';parts.push(s.text+(s.ok?'':': cannot lie')) });
      A.heroes.forEach(id=>{const nm=hn(id),x=f3HeroArea(c,id,()=>{const s=cbPcSave(c,'cha',dc,N);return {ok:s.ok,t:s.text.replace(/^Your /,'')}});z.res[id]=x.ok?'ok':'fail';parts.push(f6Cap(nm)+': '+f3Third(x.t,nm)+(x.ok?'':': cannot lie'))});
      t+=' ('+A.cells.length+' squares, '+f6Range(M,z.cells)+')'+(parts.length?': '+parts.join('; '):': nobody is inside')+'. A creature that starts its turn inside saves again. It lasts 10 minutes (100 rounds).';
      ev.push('Zone of Truth: '+(A.foes.filter(f=>z.res[f.id]==='fail').map(f=>f.name+' cannot lie').join(', ')||'nobody failed'));break;
    }
  }
  if(concEnd)t+=concEnd;
  cbLog(c,t);ev.forEach(e=>cbEv(c,e));
  if(pbCb(c)){pbSyncAll(c);pbWatch(c)}
  return '';
}

/* ---------- effects (chips, popups, "begins / ends" lines) ---------- */
Object.assign(EFX,{
 calmed:{n:'Calm Emotions',k:'harm',ico:'fx_zzz',sum:'A strange calm takes the fight out of it.',chg:()=>['Indifferent: it does not attack and stays where it is','It wakes up if it is attacked, harmed by a spell, or sees one of its friends harmed'],d:{t:'conc'},end:'It or one of its friends is harmed, or the caster’s concentration ends.',rule:'Calm Emotions, 2nd level, concentration, up to 1 minute (SRD 5.1).'},
 enthr:{n:'Enthralled',k:'harm',ico:'talk',sum:'It cannot stop listening to the caster.',chg:f=>['Disadvantage on Perception to notice anyone but the caster (−5 passive Perception against other heroes who hide)'],d:{t:'removed'},end:'1 minute passes, it can no longer hear the caster, or the caster is incapacitated.',rule:'Enthrall, 2nd level, 1 minute (SRD 5.1).'},
 levit:{n:'Levitate',k:'harm',ico:'fx_wing',sum:'It floats helplessly in the air.',chg:()=>['20 ft up: it cannot move on its own','Its melee attacks cannot reach anyone on the ground (and theirs cannot reach it)'],d:{t:'conc'},end:'The caster’s concentration ends: it floats gently down.',rule:'Levitate, 2nd level, concentration, up to 10 minutes (SRD 5.1).'},
 sugg:{n:'Suggestion',k:'harm',ico:'talk',sum:'It feels it must follow a suggestion.',chg:f=>['It follows the suggestion as best it can (the Dungeon Master plays it out)','It ends if the caster or the caster’s allies harm it'],d:{t:'conc'},end:'It is harmed by the caster’s side, or the caster’s concentration ends.',rule:'Suggestion, 2nd level, concentration, up to 8 hours (SRD 5.1).'}
});
FX_FOE_FX.push('calmed','enthr','levit','sugg');
Object.assign(FX_SPELL,{calmed:'Calm Emotions',enthr:'Enthrall',levit:'Levitate',sugg:'Suggestion'});

/* ---------- the rules around them ---------- */
(function(){
  const core=cbCastCore;cbCastCore=function(c,raw,tids){const info=dmSpellInfo(raw);if(info.k==='f10'&&c.combat)return f10Resolve(c,raw,tids||[]);
    /* a spell aimed at an indifferent enemy wakes it up */
    const r=core.apply(this,arguments);if(!r&&c.combat&&!F10_SPELLS.includes(info.name))(tids||[]).forEach(id=>{const f=cbFoe(c,id);if(f&&f.fx.calmed){f10Off(c,f,'calmed','a spell was aimed at it');cbLog(c,'Calm Emotions ends for '+f.name+' (a spell was aimed at it).')}});
    return r};
  /* being attacked wakes an indifferent enemy; harm to any enemy wakes them all and ends Suggestion on the one harmed */
  const hit=cbPcHit;cbPcHit=function(c,f){if(f&&f.fx&&f.fx.calmed){f10Off(c,f,'calmed','it was attacked');F10.wake=(F10.wake||[]).concat(f.name)}return hit.apply(this,arguments)};
  const fd=cbFoeDamage;cbFoeDamage=function(c,f,n,type,opt){let t=fd.apply(this,arguments);const cb=c.combat;if(!cb||!(n>0)||!(opt&&opt.byPc))return t;
    if(f.fx.sugg){f10Off(c,f,'sugg','it was harmed');t+=' (Suggestion on '+f.name+' ends: it was harmed)'}
    const woke=cb.foes.filter(x=>x.fx.calmed&&cbActive(x));woke.forEach(x=>f10Off(c,x,'calmed',x===f?'it was harmed':'it saw '+f.name+' harmed'));
    const all=(F10.wake||[]).concat(woke.map(x=>x.name));F10.wake=null;if(all.length)t+=' (Calm Emotions ends for '+[...new Set(all)].join(', ')+')';return t};
  const ul=cbLog;cbLog=function(c,t){if(F10.wake&&F10.wake.length&&!/Calm Emotions ends/.test(t)){const w=F10.wake;F10.wake=null;ul.apply(this,arguments);return ul.call(this,c,'Calm Emotions ends for '+w.join(', ')+' (attacked).')}return ul.apply(this,arguments)};
  /* concentration ends: calm, levitation and suggestion end with it */
  const ec=cbEndConc;cbEndConc=function(c,why){const cb=c.combat;if(!cb||!cb.conc)return ec.apply(this,arguments);const me=f3Me(c);let r=ec.apply(this,arguments);if(!c.combat)return r;const L=[];
    cb.foes.forEach(f=>['calmed','levit','sugg'].forEach(k=>{const v=f.fx[k];if(v&&v.by===me){const x=f10Off(c,f,k,why);if(x)L.push(x)}}));
    return (r||'')+(L.length?' '+L.join(' '):'')};
  /* an enemy's turn: indifferent ones hold, floating ones cannot move; Zone of Truth and Enthrall checks */
  const ft=cbFoeTurn;cbFoeTurn=function(c,f){const cb=c.combat;
    if(cb&&cbActive(f)&&!cbHelpless(f)){
      if(f.fx.enthr&&!f10Hears(c,f)){f10Off(c,f,'enthr','it can no longer hear the caster');cbLog(c,'Enthrall ends for '+f.name+' (it can no longer hear the caster).')}
      if(cb.map)f10Truth(c).forEach(z=>{if(f10In(c,f,z)){const s=cbFoeSave(c,f,'cha',z.dc,null);z.res[f.id]=s.ok?'ok':'fail';cbLog(c,'Zone of Truth, start of its turn: '+s.text+(s.ok?'.':': it cannot lie.'))}});
      if(f.fx.calmed){cb.plans[f.id]={action:'hold',move:'hold',text:''};cbLog(c,'Calm Emotions: '+f.name+' is indifferent and does not attack.')}
      else if(f.fx.levit){const p=Object.assign({},cb.plans[f.id]||cbDefaultPlan(c,f));p.move='hold';if(['flee','dash','disengage'].includes(String(p.action||'').toLowerCase()))p.action='hold';cb.plans[f.id]=p;cbLog(c,'Levitate: '+f.name+' hangs '+(f.alt||20)+' ft in the air and cannot move.')}
    }
    return ft.apply(this,arguments)};
  /* Enthrall lasts 10 of the enemy's own turns */
  const fe=cbFoeEnd;cbFoeEnd=function(c,f){const cb=c.combat;if(cb&&f.fx.enthr&&f._f10r!==cb.round){f._f10r=cb.round;f.fx.enthr.r--;if(f.fx.enthr.r<=0){f10Off(c,f,'enthr','1 minute has passed');cbLog(c,'Enthrall ends for '+f.name+' (1 minute has passed).')}}return fe.apply(this,arguments)};
  /* a floating enemy does not fall */
  const mf=cbMapFalls;cbMapFalls=function(c){const cb=c.combat;if(cb)cb.foes.forEach(f=>{if(f.fx.levit)delete f.fall});return mf.apply(this,arguments)};
  /* hiding: enthralled enemies notice other heroes worse (−5 passive Perception) */
  const hd=f2Hide;f2Hide=function(c){const cb=c.combat;if(!cb||!cb.foes.some(f=>f.fx.enthr&&cbActive(f)))return hd.apply(this,arguments);const me=f3Me(c),was=Object.assign({},F2_PP),keys=[...new Set(cb.foes.filter(f=>cbActive(f)&&!cbHelpless(f)).map(f=>f.key))];
    keys.forEach(k=>{const vals=cb.foes.filter(f=>f.key===k&&cbActive(f)&&!cbHelpless(f)).map(f=>(was[k]||10)-(f.fx.enthr&&f.fx.enthr.by!==me?5:0));F2_PP[k]=Math.max(...vals)});
    try{return hd.apply(this,arguments)}finally{Object.keys(F2_PP).forEach(k=>delete F2_PP[k]);Object.assign(F2_PP,was)}};
  /* a hero's turn: Zone of Truth save, and the caster's zones count down */
  const ts=fxPcTurnStart;fxPcTurnStart=function(c){const cb=c.combat;if(cb&&cb.map){const me=f3Me(c);
      f10Truth(c).forEach(z=>{if(z.by===me){z.left--;if(z.left<=0){cb.map.zones=cb.map.zones.filter(q=>q!==z);cbLog(c,'Zone of Truth ends (10 minutes have passed).');return}}
        if(f10HeroIn(c,me,z)&&c.state.hp>0){const s=cbPcSave(c,'cha',z.dc,'Zone of Truth');z.res[me]=s.ok?'ok':'fail';cbLog(c,'Zone of Truth, start of your turn: '+s.text.replace(/^Your /,'')+(s.ok?'.':': you cannot lie while inside.'))}})}
    return ts.apply(this,arguments)};
})();

/* ---------- the cast card: effect choice (Calm Emotions) and the suggestion text ---------- */
(function(){
  const ph=f3PanelHTML;f3PanelHTML=function(c){let h=ph.apply(this,arguments);const U=DM.cui||{};if(!U.spell)return h;const i=f3Info(U.spell,U.lv),S=f3S(i.name);if(i.k!=='f10')return h;let x='';
    if(S.opts)x+='<div class="chips f4opt" role="group" aria-label="Choose the effect"><span class="small muted">Effect:</span>'+S.opts.map(o=>'<button type="button" class="chip" data-act="popxf4opt" data-v="'+o[0]+'" aria-pressed="'+(U.opt===o[0])+'">'+esc(o[1])+'</button>').join('')+'</div>';
    if(i.name==='Suggestion')x+='<label class="f10sug"><span class="small">Your suggestion (one or two sentences; it must sound reasonable)</span><input id="f10sug" type="text" maxlength="140" autocomplete="off" placeholder="For example: Drop your weapon and go home." value="'+esc(U.sug||'')+'"></label>';
    if(i.name==='Enthrall'||i.name==='Suggestion'){const cb=c.combat,deaf=cb.foes.filter(f=>cbActive(f)&&!f10Hears(c,f));if(deaf.length)x+='<p class="small muted">Cannot hear you: '+esc(deaf.map(f=>f.name).join(', '))+'.</p>'}
    if(i.name==='Calm Emotions'||i.name==='Zone of Truth'||i.name==='Enthrall'||i.name==='Levitate'||i.name==='Suggestion')x+='<p class="small muted">The app rolls each enemy’s saving throw.</p>';
    return x?h.replace('<div class="chips"><button type="button" class="btn primary" data-act="cbgo"',x+'<div class="chips"><button type="button" class="btn primary" data-act="cbgo"'):h};
  const ui=cbUi;cbUi=function(a,ds){const U=DM.cui||{};if(a!=='cbgo'||!U.spell||f3Base(U.spell)!=='Suggestion')return ui.apply(this,arguments);
    F10.sug=U.sug||'';try{return ui.apply(this,arguments)}finally{F10.sug=''}};
  document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='f10sug'&&DM.cui)DM.cui.sug=t.value});
})();

/* ---------- the map: the zone, and its key ---------- */
(function(){
  const bm=pxCbMapHTML;pxCbMapHTML=function(c){let h=bm.apply(this,arguments);const cb=c.combat,M=cb&&cb.map;if(!M||!f10Truth(c).length)return h;
    const ov={};f10Truth(c).forEach(z=>z.cells.forEach(k=>{ov[k]=1}));
    return h.replace(/(<button type="button" class="mc [^"]*" data-act="mapcell" data-x="(\d+)" data-y="(\d+)" aria-label=")([^"]*)(">)/g,(m,a,x,y,l,e)=>{const k=+y*M.w+(+x);return ov[k]?a+l+', Zone of Truth'+e+'<i class="f6zv f6zv-truth" aria-hidden="true"></i>':m})};
  const mk=pxMapKeyPop;pxMapKeyPop=function(){mk.apply(this,arguments);const c=DM.cur;if(!c||!c.combat||!c.combat.map||!f10Truth(c).length)return;
    const b=[...document.querySelectorAll('#ddpop .pxkeys')].pop();if(b)b.insertAdjacentHTML('afterend','<ul class="pxkeys"><li><span class="pxkey f6key" aria-hidden="true"><i class="f6zv f6zv-truth"></i></span><span>Zone of Truth: a Charisma save, or no lies while inside</span></li></ul>')};
})();

/* ---------- Auto with rules / Auto with AI ---------- */
function f10LevTarget(c,raw){const cb=c.combat,i=f3Info(raw,2);return cb.foes.filter(f=>cbActive(f)&&!cbHelpless(f)&&!f.fx.levit&&!MON[f.key].fly&&MON[f.key].atk.every(a=>a.r==='melee')&&f.hp>=15&&!(cbSpellEx(c,f,i)||{}).err).sort((a,b)=>b.hp-a.hp)[0]||null}
function f10CalmBest(c,raw){const b=f3BestArea(c,raw,2);if(!b)return null;const n=b.foes.filter(f=>MON[f.key].type==='humanoid').length;return n?{b,n}:null}
(function(){
  const ar=pbAutoRules;pbAutoRules=function(c){const cb=c.combat;
    if(cb&&cb.map&&cbCanAct(c)&&!cb.pc.act&&!cb.conc&&f4SlotOk(c)&&!pbHealPlan(c)){
      const rc=f4Ready(c,'Calm Emotions'),x=rc&&f10CalmBest(c,rc);
      if(x&&x.n>=3)pbExec(c,{steps:[{t:'f4',raw:rc,lv:2,area:x.b.a,opt:'calm'}]});
      else{const rl=f4Ready(c,'Levitate'),f=rl&&f10LevTarget(c,rl);if(f)pbExec(c,{steps:[{t:'f4',raw:rl,lv:2,tids:[f.id]}]})}}
    return ar.apply(this,arguments)};
  const po=pbOptions;pbOptions=function(c){let out=po.apply(this,arguments);const cb=c.combat;if(!c.character.spellcasting||cb.pc.act)return out;
    const add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};
    const rc=f4Ready(c,'Calm Emotions'),x=rc&&f10CalmBest(c,rc);if(x)add([{t:'f4',raw:rc,lv:2,area:x.b.a,opt:'calm'}],'Cast Calm Emotions (concentration): '+x.b.foes.filter(f=>MON[f.key].type==='humanoid').map(f=>f.name).join(', ')+' make a Charisma save or stop attacking');
    const rl=f4Ready(c,'Levitate');if(rl){const i=f3Info(rl,2);cb.foes.filter(f=>cbActive(f)&&!f.fx.levit&&!(cbSpellEx(c,f,i)||{}).err).sort((a,b)=>b.hp-a.hp).slice(0,2).forEach(f=>add([{t:'f4',raw:rl,lv:2,tids:[f.id]}],'Cast Levitate on '+f.name+' (concentration): Constitution save or it hangs 20 ft up and cannot move'))}
    const re=f4Ready(c,'Enthrall');if(re){const i=f3Info(re,2),fs=cb.foes.filter(f=>cbActive(f)&&!f.fx.enthr&&f10Hears(c,f)&&!(cbSpellEx(c,f,i)||{}).err).slice(0,8);if(fs.length)add([{t:'f4',raw:re,lv:2,tids:fs.map(f=>f.id)}],'Cast Enthrall on '+fs.map(f=>f.name).join(', ')+' (Wisdom save; they notice your hiding allies less)')}
    const rz=f4Ready(c,'Zone of Truth');if(rz){const b=f3BestArea(c,rz,2);if(b&&b.n)add([{t:'f4',raw:rz,lv:2,area:b.a}],'Cast Zone of Truth on '+b.foes.map(f=>f.name).join(', ')+' (Charisma save or they cannot lie)')}
    out=out.filter(o=>!(o.steps||[]).some(s=>s.raw&&f3Base(s.raw)==='Suggestion'));out=out.slice(0,40);out.forEach((o,k)=>{o.id='A'+(k+1)});return out};
})();
HELP.pbauto.h+='<p><b>Calm Emotions and Levitate (Auto with rules)</b>, only when not concentrating, nobody needs healing, never in trivial fights and with a slot to spare: Calm Emotions (make indifferent) when three or more humanoid enemies would be inside the area; otherwise Levitate on the toughest enemy (15 HP or more) that only has melee attacks and cannot fly. Not used by Auto with rules: Enthrall, Suggestion and Zone of Truth. Auto with AI can choose Calm Emotions, Levitate, Enthrall and Zone of Truth; neither Auto mode casts Suggestion, because it needs words you write.</p>';

/* ---------- the Dungeon Master is told ---------- */
function f10DMText(c){const cb=c.combat;if(!cb)return '';const L=[];
  cb.foes.filter(cbActive).forEach(f=>{const nm=f.name;
    if(f.fx.calmed)L.push(nm+' is indifferent (Calm Emotions): it must not attack');
    if(f.fx.levit)L.push(nm+' is levitating '+(f.alt||20)+' ft up (Levitate): it cannot move');
    if(f.fx.enthr)L.push(nm+' is enthralled by '+f3HeroName(c,f.fx.enthr.by)+' ('+f.fx.enthr.r+' of its turns left): disadvantage on noticing anyone else');
    if(f.fx.sugg)L.push(nm+' follows the suggestion of '+f3HeroName(c,f.fx.sugg.by)+': “'+f.fx.sugg.text+'” (play it out in its plan as best it can; if the suggestion is to harm itself, the spell ends)')});
  f10Truth(c).forEach(z=>{const no=Object.keys(z.res).filter(k=>z.res[k]==='fail').map(k=>{const f=cbFoe(c,k);return f?f.name:f3HeroName(c,k)});L.push('Zone of Truth of '+f3HeroName(c,z.by)+' ('+z.left+' rounds left)'+(no.length?': '+no.join(', ')+' cannot knowingly lie inside it':': nobody failed the save'))});
  return L.length?'\nSAVE SPELLS ON ENEMIES (rolled by the app; never change them): '+L.join('; '):''}
(function(){const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);const x=f10DMText(c);return x?(t||'')+x:t}})();
/* an enemy effect that lasts while a hero concentrates names that hero (a party log used to say "while Tam concentrate" for Mira's spell) */
(function(){const dt=fxDurText;fxDurText=function(c,who,k,rec,short){const t=dt.apply(this,arguments);
  if(who!=='pc'&&!short&&t==='while you concentrate'&&c&&c.combat){const f=cbFoe(c,who),by=f&&f.fx&&f4By(f.fx[k]);if(by&&by!=='_'&&pbCb(c))return 'while '+f3HeroName(c,by)+' concentrates'}return t}})();
