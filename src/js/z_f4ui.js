/* ===== LEVELING part 2c: the spell card for 2nd-level spells (options, weapon, rays, Misty Step on the map) and follow-up actions ===== */
HELP.f4rays={t:'Aiming the rays',h:'<p>Tap one enemy to send every ray at it. Tap two to split them: the first enemy you tap gets two rays, the second gets one. Tap three for one ray each.</p><p>If a target falls before its ray, that ray goes to another target you chose, then to the nearest enemy in range.</p>'};
HELP.f4misty={t:'Misty Step',h:'<p>Tap an empty square up to 30 ft away that you can see (walls and fog block the view). The squares beyond 30 ft are darkened.</p><p>Teleporting is not moving: it uses none of your speed and no enemy gets an opportunity attack.</p>'};
/* Enlarge/Reduce targets an ally (Enlarge) or an enemy (Reduce), as chosen on the card */
Object.defineProperty(F3_SP['Enlarge/Reduce'],'tgt',{get(){const U=DM.cui||{};return U.spell&&f3Base(U.spell)==='Enlarge/Reduce'&&U.opt==='reduce'?'enemy':'ally'},enumerable:true});
(function(){
  const mt=f3Meta;f3Meta=function(c,raw){let t=mt.apply(this,arguments);const S=f3S(dmSpellInfo(raw).name);if(S.att)t=t.replace(/( · Concentration)?$/,' · Spell attack$1');return t};
  const why=f3Why;f3Why=function(c,raw){const w=why.apply(this,arguments);if(w)return w;const cb=c.combat,i=dmSpellInfo(raw),N=i.name;
    const inR=f=>cbActive(f)&&!(cbSpellEx(c,f,f4Pseudo(N,'save'))||{}).err;
    if(N==='Hold Person'&&!cb.foes.some(f=>inR(f)&&MON[f.key].type==='humanoid'))return 'No humanoid enemy in range (60 ft)';
    if(N==='Heat Metal'&&!cb.foes.some(f=>inR(f)&&f4MetalOf(f)))return 'No enemy in range carries metal (60 ft)';
    if(N==='Lesser Restoration'&&!f3HeroIds(c).some(id=>f4On(c,id,()=>f4Restore(c,true))))return 'Nobody has a condition it can end';
    if(N==='Warding Bond'&&f3HeroIds(c).length<2)return 'It needs another creature';
    return ''};
  const mx=f3MaxT;f3MaxT=function(c,U){const i=f3Info(U.spell,U.lv);if(i.name==='Scorching Ray')return i.rays||3;return mx.apply(this,arguments)};
  const pk=f3Pick;f3Pick=function(c,raw){pk.apply(this,arguments);const U=DM.cui,i=dmSpellInfo(raw),S=f3S(i.name),me=f3Me(c),P=mapTok(c,'pc');
    if(S.opts)U.opt=S.opts[0][0];U.pt=null;
    const near=ids=>ids.filter(id=>id!==me&&mapDist(P,f3HeroPos(c,id))<=(S.rg||5)&&!f3AllyBlocked(c,id)).sort((a,b)=>mapDist(P,f3HeroPos(c,a))-mapDist(P,f3HeroPos(c,b)));
    if(i.name==='Warding Bond')U.aids=near(f3HeroIds(c)).slice(0,1);
    if(i.name==='Lesser Restoration'){const sick=f3HeroIds(c).filter(id=>f4On(c,id,()=>f4Restore(c,true))&&(id===me||mapDist(P,f3HeroPos(c,id))<=5));if(sick.length)U.aids=[sick[0]]}
    if(i.name==='Magic Weapon')U.wpn=f4On(c,U.aids[0]||me,()=>f4Wpn(c,''))};
  const ph=f3PanelHTML;f3PanelHTML=function(c){
    let h=ph.apply(this,arguments);const U=DM.cui,i=f3Info(U.spell,U.lv),S=f3S(i.name),me=f3Me(c);if(!(i.k==='f4'))return h;
    let x='';
    if(S.opts)x+='<div class="chips f4opt" role="group" aria-label="Choose the effect"><span class="small muted">Effect:</span>'+S.opts.map(o=>'<button type="button" class="chip" data-act="popxf4opt" data-v="'+o[0]+'" aria-pressed="'+(U.opt===o[0])+'">'+esc(o[1])+'</button>').join('')+'</div>';
    if(i.name==='Magic Weapon'){const id=U.aids[0]||me,ws=f4On(c,id,()=>(c.character.attacks||[]).map(a=>a.name).filter(n=>n!=='Unarmed Strike'&&cbWeapon(c,n)));if(!ws.includes(U.wpn))U.wpn=ws[0]||'';
      x+='<div class="chips" role="group" aria-label="Weapon"><span class="small muted">Weapon:</span>'+(ws.length?ws.map(w=>'<button type="button" class="chip" data-act="popxf4wpn" data-v="'+esc(w)+'" aria-pressed="'+(U.wpn===w)+'">'+esc(w)+'</button>').join(''):'<span class="small warn">No weapon</span>')+'</div>'}
    if(i.name==='Scorching Ray'){const n=i.rays||3,ts=U.targets||[];h=h.replace(/<span class="small">Targets? \(up to \d+\)[^<]*<\/span>/,'<span class="small">Rays ('+n+'): tap enemies '+helpBtn('f4rays','How to aim the rays')+(ts.length?' · '+esc(f4RaySplit(c,ts,n)):'')+'</span>')}
    if(S.tgt==='point'){const e=f4MistyCheck(c,U.pt);x+='<span class="small">Tap an empty square up to 30 ft away. '+helpBtn('f4misty','How Misty Step works')+'</span><p class="f3hits">'+(U.pt?'<span>Destination: <b>'+mapName(U.pt.x,U.pt.y)+'</b> ('+mapDist(mapTok(c,'pc'),{x:U.pt.x,y:U.pt.y,alt:0})+' ft)</span>':'')+(U.pt&&e?'<span class="warn">'+esc(e)+'</span>':'')+'</p>';if(!U.pt||e)h=h.replace('data-act="cbgo"','data-act="cbgo" disabled')}
    if(S.tgt==='ally'&&!(U.aids||[]).length)h=h.replace('data-act="cbgo"','data-act="cbgo" disabled');
    return h.replace('<div class="chips"><button type="button" class="btn primary" data-act="cbgo"',x+'<div class="chips"><button type="button" class="btn primary" data-act="cbgo"')};
  /* the map: Misty Step's destination */
  const bm=pxCbMapHTML;pxCbMapHTML=function(c){let h=bm.apply(this,arguments);const cb=c.combat,M=cb&&cb.map,U=DM.cui||{};
    if(!M||!(U.mode==='spell'&&U.f3&&visCanAct(c)))return h;const S=f3S(dmSpellInfo(U.spell).name);if(S.tgt!=='point')return h;
    if(U.pt)h=h.replace(new RegExp('class="(mc [^"]*)" data-act="mapcell" data-x="'+U.pt.x+'" data-y="'+U.pt.y+'"'),(m,cl)=>'class="'+cl+' f3o" data-act="mapcell" data-x="'+U.pt.x+'" data-y="'+U.pt.y+'"');
    return h.replace(/<p class="pxmaphint">[^]*?<\/p>/,'<p class="pxmaphint">Tap an empty square up to 30 ft away for Misty Step</p>')};
  const bt=visMapTap;visMapTap=function(c,x,y){const U=DM.cui||{},cb=c&&c.combat;
    if(cb&&U.mode==='spell'&&U.f3&&visCanAct(c)&&f3S(dmSpellInfo(U.spell).name).tgt==='point'){U.pt={x,y};render(false);return}
    if(cb&&U.mode==='spell'&&U.f3&&visCanAct(c)&&dmSpellInfo(U.spell).name==='Magic Weapon'){const r=bt.apply(this,arguments);U.wpn=f4On(c,(U.aids||[])[0]||f3Me(c),()=>f4Wpn(c,''));render(false);return r}
    return bt.apply(this,arguments)};
  const ui=cbUi;cbUi=function(a,ds){const c=DM.cur,U=DM.cui||{};
    if(c&&c.combat&&a==='cbgo'&&U.mode==='spell'&&U.f3){F4.o={pt:U.pt,opt:U.opt,wpn:U.wpn};try{return ui.apply(this,arguments)}finally{F4.o=null}}
    return ui.apply(this,arguments)};
  const px=pxsAct;pxsAct=function(a,ds){const c=DM.cur,U=DM.cui||{};
    if(a==='popxf4opt'){U.opt=ds.v;if(dmSpellInfo(U.spell).name==='Enlarge/Reduce'){U.targets=[];U.aids=U.opt==='reduce'?[]:[f3Me(c)]}render(false);return}
    if(a==='popxf4wpn'){U.wpn=ds.v;render(false);return}
    if(a==='popxf3ally'){const r=px.apply(this,arguments);if(dmSpellInfo(U.spell||'').name==='Magic Weapon'){U.wpn=f4On(c,(U.aids||[])[0]||f3Me(c),()=>f4Wpn(c,''));render(false)}return r}
    return px.apply(this,arguments)};
})();
/* how the rays are split among the chosen targets */
function f4RaySplit(c,ts,n){const cnt={};for(let k=0;k<n;k++){const id=ts[k%ts.length];cnt[id]=(cnt[id]||0)+1}return ts.map(id=>{const f=cbFoe(c,id);return (f?f.name:id)+' ×'+cnt[id]}).join(', ')}

/* ---------- follow-ups in the Features list: Flame Blade strikes, Heat Metal again ---------- */
(function(){
  const bl=f2List;
  f2List=function(c){
    const L=bl.apply(this,arguments),cb=c.combat,pc=cb.pc,me=f3Me(c),can=cbCanAct(c),noA=pc.act?'Action already used':'',noB=pc.bonus?'Bonus action already used':'';
    const add=(k,name,cost,sub,why)=>L.push({k,name,cost,uses:'',sub,why:can?why:(why||'You cannot act right now')});
    if(cb.fx.fblade){const pi=f4Pseudo('Flame Blade','atk','melee'),near=cb.foes.filter(f=>cbActive(f)&&!(cbSpellEx(c,f,pi)||{}).err);
      if(near.length)near.forEach(f=>add('fblade:'+f.id,'Flame Blade: strike '+f.name,'Action','Melee spell attack, '+cb.fx.fblade+' fire.',noA));
      else add('fblade:','Flame Blade: strike','Action','Melee spell attack, '+cb.fx.fblade+' fire.','No enemy within 5 ft')}
    const H=cb.foes.find(f=>cbActive(f)&&f.fx.heated&&f.fx.heated.by===me);
    if(cb.conc&&cb.conc.spell==='Heat Metal'){const ok=H&&(H.fx.heated.armor||H.fx.heated.held);add('heat','Heat Metal: burn again','Bonus action',(H?H.fx.heated.d+' fire to '+H.name+(ok?'':' (it dropped the '+H.fx.heated.obj+')'):'The target is gone')+'.',!H?'The target is gone':!ok?'Nobody holds the metal now':pc.heatCast?'Only on your later turns':noB)}
    return L;
  };
  const bu=f2Use;
  f2Use=function(c,k,ds){
    const cb=c.combat;if(!cb)return bu.apply(this,arguments);const pc=cb.pc,me=f3Me(c);
    if(/^fblade:/.test(k)){if(!cbCanAct(c))return 'You cannot act right now.';if(!cb.fx.fblade)return 'Flame Blade is gone.';if(pc.act)return 'You already used your action.';
      const f=cbFoe(c,k.slice(7));if(!f||!cbActive(f))return 'Choose an enemy within 5 ft.';const pi=f4Pseudo('Flame Blade','atk','melee'),ex=cb.map?cbSpellEx(c,f,pi):null;if(ex&&ex.err)return ex.err;
      pc.act=true;const S2=cbSpellStats(c,{}),h=cbPcHit(c,f,S2.atk,false,'normal',ex);let t='Flame Blade (action) at '+f.name+': melee spell attack '+h.txt;
      if(h.hit){const d=cbRoll(cb.fx.fblade||'3d6',h.crit);t+='. Damage '+d.text+' = '+d.total+' fire'+cbFoeDamage(c,f,d.total,'fire',{crit:h.crit,byPc:true})}
      t+=cbEndSanctuary(c);cbLog(c,t);cbEv(c,'Flame Blade at '+f.name+': '+(h.hit?'hit':'missed')+(f.status==='dead'?', defeated':''));return ''}
    if(k==='heat'){if(!cbCanAct(c))return 'You cannot act right now.';if(pc.bonus)return 'You already used your bonus action.';if(pc.heatCast)return 'You can burn it again on your later turns.';
      const f=cb.foes.find(x=>cbActive(x)&&x.fx.heated&&x.fx.heated.by===me);if(!f)return 'The target is gone.';const H=f.fx.heated;if(!H.armor&&!H.held)return 'Nobody holds the metal now.';
      pc.bonus=true;const d=cbRoll(H.d||'2d8',false);let t='Heat Metal (bonus action): '+f.name+'’s '+H.obj+' burns again: '+d.text+' = '+d.total+' fire'+cbFoeDamage(c,f,d.total,'fire',{byPc:true});
      if(cbActive(f))t+='. '+f4HeatGrip(c,f);t+=cbEndSanctuary(c);cbLog(c,t);cbEv(c,'Heat Metal on '+f.name+' again');return ''}
    return bu.apply(this,arguments);
  };
})();
