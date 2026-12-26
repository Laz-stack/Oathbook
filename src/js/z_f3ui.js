/* ===== LEVELING part 2b: the Cast popup, the spell card, area preview and zones on the map ===== */
HELP.f3area={t:'Areas on the grid',h:'<p>The app uses the 5-foot grid. A square is in the area when its centre is inside the shape:</p><ul><li><b>Cone</b> (Burning Hands, Color Spray): starts at the edge of your square and widens as it goes; a 15-ft cone is 1, 3 and 3 squares deep.</li><li><b>Cube from you</b> (Thunderwave): a 15-ft cube is the 3 × 3 block next to you, in the direction you choose.</li><li><b>Cube or square at a point</b> (Faerie Fire, Entangle, Grease): a block of 20 ft (4 × 4) or 10 ft (2 × 2) around the square you tap.</li><li><b>Sphere</b> (Sleep, Fog Cloud): a circle around the corner at the top left of the square you tap.</li></ul><p>Tap the map to move the area; for cones and cubes from you, tap a square in the direction you want, or use Rotate. Walls block the area (total cover from its origin). Cover from the origin helps Dexterity saves.</p><p><b>Friendly fire</b>: heroes inside the area are affected too. They are listed in orange before you confirm.</p>'};
HELP.f3cast={t:'Casting spells',h:'<p>Spells are grouped by level. Each row shows the casting time, the slot it uses, range, area and the save or attack. Dimmed spells show why they cannot be cast right now.</p><p><b>Slots</b>: a 1st-level spell can use a 2nd-level slot for a stronger effect (more dice, more targets, more darts). Pick the slot on the spell card.</p><p><b>Bonus action rule</b>: if you cast a spell as a bonus action, the only other spell you can cast that turn is a cantrip that takes an action (and the other way round).</p><p><b>Concentration</b>: one spell at a time. Starting a new one ends the old one. Taking damage means a Constitution save (DC 10 or half the damage). Falling unconscious or being incapacitated ends it.</p><p><b>Utility</b> spells spend the slot and the Dungeon Master describes what happens. Spells that take a minute or longer are cast outside fights.</p>'};
const F3V={flt:'combat'};
function f3Ab(a){return ABN[a]?ABN[a].slice(0,3)+'.':a}
function f3Meta(c,raw){
  const i=dmSpellInfo(raw),S=f3S(i.name),p=[];
  p.push(i.t==='bonus'?'Bonus action':i.t==='reaction'?'Reaction':S.ct||'Action');
  p.push(i.l>0?F3_ORD[i.l]+'-level slot':'Cantrip');
  if(S.rg!=null)p.push(S.rg===0?'Self':S.rg<=5?'Touch':S.rg+' ft');
  if(S.area)p.push(S.area.n+'-ft '+S.area.s);
  if(i.k==='atk')p.push('Spell attack');else if(i.save)p.push(f3Ab(i.save)+' save');
  if(i.conc||S.conc)p.push('Concentration');
  return p.join(' · ');
}
function f3Why(c,raw){
  const cb=c.combat;if(!cb)return '';if(!visCanAct(c))return 'Only on your turn';
  const i=dmSpellInfo(raw),S=f3S(i.name);
  if(S.st==='no')return 'Not yet in fights: '+(F4_NOTYET[i.name]||'coming later')+'. Outside fights it works as a story spell.';
  if(i.t==='reaction')return i.name==='Shield'?'Reaction: the app asks when an attack would hit you':'Reaction: the app asks when an enemy hurts you';
  const k=cbCastCheck(c,raw);if(k.err)return k.err;
  if(S.tgt==='enemy'&&!cb.foes.some(f=>cbActive(f)&&!(cbSpellEx(c,f,i)||{}).err))return 'No enemy in range ('+(S.rg||60)+' ft)';
  if(i.name==='Spare the Dying'&&!f3HeroIds(c).some(id=>{const s=id==='_'?c.state:pbSt(c,id);return s.hp===0&&!s.death.stable}))return 'Nobody is dying';
  return '';
}
function f3CastPop(c){
  const sp=c.character.spellcasting;if(!sp)return;const cb=c.combat;
  const row=(raw,lv,prep)=>{const i=dmSpellInfo(raw),S=f3S(i.name),cat=S.cat||'utility';if(F3V.flt!=='all'&&cat!==F3V.flt)return '';
    let why=prep===false?'Not prepared today':f3Why(c,raw);const note=!why&&(i.conc||S.conc)&&cb.conc?'Ends your concentration on '+cb.conc.spell+'.':'';
    return '<button type="button" class="pxqp f3sp'+(cat==='utility'?' util':'')+'" data-act="popxf3pick" data-s="'+esc(raw)+'"'+(why?' disabled':'')+'><b>'+esc(i.name)+(S.st==='narr'?' <em class="f3nar">story</em>':S.st==='no'?' <em class="f3nar">not yet</em>':'')+'</b><span class="f3meta">'+esc(f3Meta(c,raw))+'</span><span>'+esc(why||S.sum||visSpellText(raw))+'</span>'+(note?'<span class="f3warn">'+esc(note)+'</span>':'')+'</button>'};
  const st=c.state,s1=st.slots?(st.slots.max-st.slots.used)+'/'+st.slots.max:'0',s2=st.slots2?(st.slots2.max-st.slots2.used)+'/'+st.slots2.max:'';
  const grp=(t,list)=>{const h=list.join('');return h?'<h4 class="f2h">'+t+'</h4><div class="pxqps">'+h+'</div>':''};
  let b='<div class="ddtext f3pop"><div class="f3fl" role="group" aria-label="Filter">'+[['combat','Combat'],['utility','Utility'],['all','All']].map(o=>'<button type="button" class="chip" data-act="popxf3flt" data-v="'+o[0]+'" aria-pressed="'+(F3V.flt===o[0])+'">'+o[1]+'</button>').join('')+helpBtn('f3cast','How casting works')+'</div>';
  b+='<p class="small muted">Slots: 1st level '+s1+(s2?' · 2nd level '+s2:'')+(st.slots3?' · 3rd level '+(st.slots3.max-st.slots3.used)+'/'+st.slots3.max:'')+(st.slots&&st.slots.pact?' (pact slots are level '+(st.slots.lvl||1)+')':'')+'.'+(cb.conc?' Concentrating on '+esc(cb.conc.spell)+'.':'')+'</p>';
  b+=grp('Cantrips',(sp.cantrips||[]).map(n=>row(n,0)));
  b+=grp('1st level',(sp.firstLevelSpells||[]).map(s=>row(s.name,1,s.prepared)));
  b+=grp('2nd level',(sp.secondLevelSpells||[]).map(s=>row(s.name,2,s.prepared)));
  if(!/pxqp/.test(b.split('</p>').slice(1).join('')))b+='<p class="small muted">No '+(F3V.flt==='all'?'':F3V.flt+' ')+'spells. Try another filter.</p>';
  const el=document.querySelector('#ddpop .f3castpop');
  if(el){el.querySelector('#ddbody').innerHTML=b+'</div>';return}
  popOpen({title:'Cast a spell · '+(c.character.name||''),body:b+'</div>',foot:'',cls:'pxqpop f3castpop'});
}
/* picking a spell: set up the card and a sensible first target or area */
function f3Pick(c,raw){
  const i=dmSpellInfo(raw),S=f3S(i.name),cb=c.combat,me=f3Me(c),U={mode:'spell',spell:raw,f3:true,lv:f3Lv(c,i),targets:[],aids:[],area:null,sit:'normal'};
  const P=mapTok(c,'pc'),near=cb.foes.filter(cbActive).sort((a,b)=>mapDist(P,a)-mapDist(P,b))[0];
  if(S.tgt==='area'&&cb.map){if(S.area.o==='self'){const d=near?[Math.sign(near.x-P.x),Math.sign(near.y-P.y)]:[1,0];U.area={dir:d[0]||d[1]?d:[1,0]}}else U.area={pt:near?{x:near.x+(S.area.s==='sphere'?1:0),y:near.y+(S.area.s==='sphere'?1:0)}:{x:P.x+2,y:P.y}}}
  if(S.tgt==='ally')U.aids=[me];
  if(i.k==='heal'){U.ally=me}
  DM.cui=U;DM.cuiErr='';VIS.mapMode='';VIS.drawer=false;VIS.scrollSub=true;
}
function f3MaxT(c,U){const i=f3Info(U.spell,U.lv);return i.k==='missile'?(i.darts||3):(i.multi||i.n||1)}
function f3PanelHTML(c){
  const U=DM.cui,cb=c.combat,i=f3Info(U.spell,U.lv),S=f3S(i.name),me=f3Me(c),st=c.state;
  HELP.f3spell={t:i.name,h:'<p>'+esc(S.sum||visSpellText(U.spell))+'</p><p class="small">'+esc(f3Meta(c,U.spell))+'</p>'+(f3UpText(i.name)?'<p>With a higher slot: '+esc(f3UpText(i.name))+'.</p>':'')+(S.st==='narr'?'<p>Story spell: the slot is spent and the Dungeon Master describes the effect.</p>':'')};
  let h='<div class="cbsub f3card"><div class="f3ch"><b>'+esc(i.name)+'</b>'+helpBtn('f3spell','About '+i.name)+'<span class="f3meta">'+esc(f3Meta(c,U.spell))+'</span></div>';
  const L=f3Levels(c,i);
  if(i.l>0&&L.length>1)h+='<div class="chips f3lv" role="group" aria-label="Spell slot"><span class="small muted">Slot:</span>'+L.map(lv=>'<button type="button" class="chip" data-act="popxf3lv" data-v="'+lv+'" aria-pressed="'+(U.lv===lv)+'">'+F3_ORD[lv]+' level'+(lv>i.l&&f3UpText(i.name)?' (stronger)':'')+'</button>').join('')+'</div>';
  if(i.l>0&&U.lv>i.l){const u=f3UpText(i.name);h+='<span class="small">'+(u?'Upcast: '+esc(u)+(i.d?' → '+esc(i.d):'')+(i.darts?' → '+i.darts+' darts':'')+((i.multi||i.n)&&f3S(i.name).up&&f3S(i.name).up.n?' → up to '+(i.multi||i.n)+' targets':'')+(i.radius?' → '+i.radius+'-ft radius':''):'No extra effect at this level.')+'</span>'}
  if(S.tgt==='enemy'||(['atk','save','mark','missile'].includes(i.k)&&!S.tgt)){const m=f3MaxT(c,U);h+='<span class="small">'+(i.k==='missile'?'Darts: tap enemies (the darts are shared among the chosen targets, up to '+m+')':'Target'+(m>1?'s (up to '+m+')':'')+': tap an enemy on the map or here')+'</span>'+cbTargetChips(c,1).replace(/<span class="small muted">Choose up to \d+\.<\/span>/,'')}
  if(S.tgt==='ally'){const n=i.n||S.n||1,rg=S.rg||5;
    h+='<span class="small">'+(n>1?'Choose up to '+n+' heroes (tap tokens or chips)':'Choose a hero')+' · '+(rg<=5?'touch (5 ft)':rg+' ft')+'</span><div class="chips">'+f3HeroIds(c).map(id=>{const s=id==='_'?st:pbSt(c,id),d=id===me?0:mapDist(mapTok(c,'pc'),f3HeroPos(c,id)),far=d>rg;
      return '<button type="button" class="chip" data-act="popxf3ally" data-id="'+esc(id)+'" aria-pressed="'+U.aids.includes(id)+'"'+(far?' disabled':'')+'>'+esc(id===me?(pbCb(c)?pbName(c,id)+' (self)':'You'):pbName(c,id))+' <span class="muted">'+(s.hp===0?'down':s.hp+'/'+s.hpMax)+(id===me?'':' · '+d+' ft'+(far?' (too far)':''))+'</span></button>'}).join('')+'</div>'}
  if(i.k==='heal'&&S.tgt==='ally'){/* the existing heal chips (party) live below; keep U.ally in step */U.ally=U.aids[0]||me}
  if(S.tgt==='area'){const A=f3AreaHits(c,i,U.area);
    h+='<span class="small">'+(S.area.o==='self'?'Tap a square in the direction you want, or Rotate.':'Tap the map to place the '+(S.area.s==='sphere'?'centre':'area')+' (range '+(S.rg||60)+' ft).')+' '+helpBtn('f3area','How areas work')+'</span>';
    if(S.area.o==='self')h+='<div class="chips"><button type="button" class="btn sm" data-act="popxf3rot">'+pxIco('rs_dash')+'<span>Rotate</span></button></div>';
    h+='<p class="f3hits"><span>In the area: <b>'+(A.foes.length?esc(A.foes.map(f=>f.name).join(', ')):'no enemies')+'</b></span>'+(A.heroes.length?'<span class="f3ff">Friendly fire: '+esc(A.heroes.map(id=>id===me?'you':f3HeroName(c,id)).join(', '))+'</span>':'')+(A.err?'<span class="warn">'+esc(A.err)+'</span>':'')+'</p>'}
  const ok=S.tgt==='area'?!f3AreaHits(c,i,U.area).err:S.tgt==='enemy'?(U.targets||[]).length>0:true;
  h+='<div class="chips"><button type="button" class="btn primary" data-act="cbgo"'+(ok?'':' disabled')+'>Cast '+esc(i.name)+(i.l>0?' ('+F3_ORD[U.lv||i.l]+')':'')+'</button><button type="button" class="btn sm" data-act="cb" data-v="close">Cancel</button></div></div>';
  return h;
}
(function(){
  const bp=cbPanelHTML;
  cbPanelHTML=function(c){const U=DM.cui||{};if(U.mode==='spell'&&U.f3&&c.combat){let h=f3PanelHTML(c);return h}return bp.apply(this,arguments)};
  /* map: range, area preview, friendly fire and zones */
  const bm=pxCbMapHTML;
  pxCbMapHTML=function(c){
    let h=bm.apply(this,arguments);const cb=c.combat,M=cb&&cb.map;if(!M)return h;
    const U=DM.cui||{},cls={};
    (M.zones||[]).forEach(z=>z.cells.forEach(k=>{cls[k]=(cls[k]||'')+' f3z f3z-'+z.k}));
    if(U.mode==='spell'&&U.f3&&visCanAct(c)){const i=f3Info(U.spell,U.lv),S=f3S(i.name),P=mapTok(c,'pc');
      if(S.tgt==='area'&&U.area){const A=f3AreaHits(c,i,U.area);A.cells.forEach(q=>{cls[q.y*M.w+q.x]=(cls[q.y*M.w+q.x]||'')+' f3a'});
        A.heroes.forEach(id=>{const p=f3HeroPos(c,id);cls[p.y*M.w+p.x]+=' f3ffc'});A.foes.forEach(f=>{cls[f.y*M.w+f.x]+=' f3hit'});
        if(U.area.pt)cls[U.area.pt.y*M.w+U.area.pt.x]=(cls[U.area.pt.y*M.w+U.area.pt.x]||'')+' f3o'}
      else if(S.rg>5&&S.tgt!=='self'){for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){if(mapDist(P,{x,y,alt:0})>S.rg)cls[y*M.w+x]=(cls[y*M.w+x]||'')+' f3far'}}}
    h=h.replace(/class="(mc [^"]*)" data-act="mapcell" data-x="(\d+)" data-y="(\d+)"/g,(m,cl,x,y)=>{const k=+y*M.w+(+x);return cls[k]?'class="'+cl+cls[k]+'" data-act="mapcell" data-x="'+x+'" data-y="'+y+'"':m});
    if(U.mode==='spell'&&U.f3&&visCanAct(c)){const S=f3S(dmSpellInfo(U.spell).name);if(S.tgt==='area')h=h.replace(/<p class="pxmaphint">[^]*?<\/p>/,'<p class="pxmaphint">'+(S.area.o==='self'?'Tap a square to aim '+esc(dmSpellInfo(U.spell).name):'Tap the map to place '+esc(dmSpellInfo(U.spell).name))+' · orange = friendly fire</p>');
      else if(S.tgt==='ally')h=h.replace(/<p class="pxmaphint">[^]*?<\/p>/,'<p class="pxmaphint">Tap a hero to choose who gets '+esc(dmSpellInfo(U.spell).name)+'</p>')}
    return h;
  };
  const bt=visMapTap;
  visMapTap=function(c,x,y){
    const U=DM.cui||{},cb=c&&c.combat;
    if(cb&&U.mode==='spell'&&U.f3&&visCanAct(c)){
      const i=f3Info(U.spell,U.lv),S=f3S(i.name),who=mapWho(c,x,y),P=mapTok(c,'pc');
      if(S.tgt==='area'){if(S.area.o==='self'){const d=[Math.sign(x-P.x),Math.sign(y-P.y)];if(d[0]||d[1])U.area={dir:d}}else U.area={pt:{x,y}};render(false);return}
      if(S.tgt==='ally'){const id=who==='pc'?f3Me(c):(pbCb(c)&&cb.hs[who]?who:null);if(id){f3ToggleAlly(c,id);render(false);return}}
      if(S.tgt==='enemy'||['atk','save','mark','missile'].includes(i.k)){if(who&&who!=='pc'&&cbFoe(c,who)&&cbActive(cbFoe(c,who))){f3ToggleTgt(c,who);render(false);return}}
    }
    return bt.apply(this,arguments);
  };
  const ui=cbUi;
  cbUi=function(a,ds){
    const c=DM.cur,cb=c&&c.combat,U=DM.cui||{};
    if(cb&&a==='cb'&&ds&&ds.v==='spell'){if(U.mode==='spell'){DM.cui={};render(false);return}if(!visCanAct(c))return ui.apply(this,arguments);f3CastPop(c);return}
    if(cb&&a==='cbpick'&&ds&&ds.k==='tgt'&&U.mode==='spell'&&U.f3){f3ToggleTgt(c,ds.v);render(false);return}
    if(cb&&a==='cbpick'&&ds&&ds.k==='spell'){if(!visCanAct(c)&&!(cb.cur==='pc'&&cbCanAct(c)))return;popClose({now:true});f3Pick(c,ds.v);render(false);return}
    if(cb&&a==='cbgo'&&U.mode==='spell'&&U.f3){const i=dmSpellInfo(U.spell);F3.opt={lv:U.lv,aids:U.aids,area:U.area};if(i.k==='heal')U.ally=U.aids&&U.aids[0]||f3Me(c);
      try{return ui.apply(this,arguments)}finally{F3.opt=null}}
    return ui.apply(this,arguments);
  };
  const va=visAct;
  visAct=function(a,ds){const c=DM.cur;if(a==='cbcast'&&c&&c.combat){if(!visCanAct(c))return;f3Pick(c,ds.s);render(false);return}return va.apply(this,arguments)};
  const px=pxsAct;
  pxsAct=function(a,ds){
    const c=DM.cur;if(!c||a.indexOf('popxf3')!==0)return px.apply(this,arguments);const U=DM.cui||{};
    switch(a){
      case 'popxf3flt':F3V.flt=ds.v;f3CastPop(c);return;
      case 'popxf3pick':{if(!c.combat)return;const w=f3Why(c,ds.s);if(w)return;popClose({now:true});f3Pick(c,ds.s);const S=f3S(dmSpellInfo(ds.s).name);render(false);return}
      case 'popxf3lv':U.lv=+ds.v;const m=f3MaxT(c,U);if(U.targets&&U.targets.length>m)U.targets=U.targets.slice(0,m);render(false);return;
      case 'popxf3ally':f3ToggleAlly(c,ds.id);render(false);return;
      case 'popxf3rot':{const d=(U.area&&U.area.dir)||[1,0],i=F3_DIRS.findIndex(x=>x[0]===d[0]&&x[1]===d[1]);U.area={dir:F3_DIRS[(i+1)%8]};render(false);return}
      case 'popxf3rl':F3.ansLv=+ds.v;cbUi('cbyes',{});return;
    }
  };
})();
function f3ToggleTgt(c,id){
  const U=DM.cui,i=f3Info(U.spell,U.lv),m=f3MaxT(c,U);U.targets=U.targets||[];
  if(U.targets.includes(id))U.targets=U.targets.filter(x=>x!==id);else if(m===1)U.targets=[id];else if(U.targets.length<m)U.targets.push(id);
}
function f3ToggleAlly(c,id){
  const U=DM.cui,i=f3Info(U.spell,U.lv),n=i.n||f3S(i.name).n||1;U.aids=U.aids||[];
  if(U.aids.includes(id)){if(n>1)U.aids=U.aids.filter(x=>x!==id)}else if(n===1)U.aids=[id];else if(U.aids.length<n)U.aids.push(id);
  if(i.k==='heal')U.ally=U.aids[0];
}
/* reaction prompts: Hellish Rebuke can use a 2nd-level slot */
(function(){
  const lvBtns=c=>{const L=f3Levels(c,{l:1});if(L.length<2)return '';return L.map((lv,k)=>'<button type="button" class="btn'+(k===0?' primary':'')+'" data-act="popxf3rl" data-v="'+lv+'">'+F3_ORD[lv]+'-level: '+(lv+1)+'d10</button>').join('')};
  const fix=(c,h)=>{const p=c.combat&&c.combat.prompt;if(!p||p.kind!=='rebuke')return h;const b=pbCb(c)?pbWith(c,pbPromptHero(c),()=>lvBtns(c)):lvBtns(c);if(!b)return h;return h.replace(/<button type="button" class="btn primary" data-act="cbyes">[^<]*<\/button>/,b)};
  const rf=pxCbFootHTML;pxCbFootHTML=function(c){return fix(c,rf.apply(this,arguments))};
  if(typeof pbReactHTML==='function'){const rr=pbReactHTML;pbReactHTML=function(c){return fix(c,rr.apply(this,arguments))}}
})();
(function(){const bt=pxCbTargeting;pxCbTargeting=function(c){const U=DM.cui||{};if(U.mode==='spell'&&U.f3){const S=f3S(dmSpellInfo(U.spell).name);if(S.tgt&&S.tgt!=='enemy')return false}return bt.apply(this,arguments)}})();
