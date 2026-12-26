/* ===== Preparing spells after a long rest (SRD 5.1): wizards from their spellbook; clerics, druids and paladins from their class list.
   Bards, sorcerers, warlocks and rangers know their spells and do not prepare. Cantrips never count.
   The choice can be changed after a long rest, until the next fight or the next rest. Every long rest goes through one flow (f5LongRest). ===== */
const F5={view:''};
HELP.f5prep={t:'Preparing spells',h:'<p>Wizards, clerics, druids and paladins choose which spells are ready each day. Only prepared spells can be cast (cantrips are always ready and do not count).</p><ul><li><b>Wizard</b>: from the spellbook. Number: Intelligence modifier + wizard level.</li><li><b>Cleric</b> and <b>Druid</b>: from the whole class list. Number: Wisdom modifier + level.</li><li><b>Paladin</b> (from level 2): from the paladin list. Number: Charisma modifier + half the level, rounded down.</li></ul><p>The number is never below 1. Spells your class always has prepared (domain, oath or circle spells) are locked on and do not count.</p><p>After a long rest this screen opens by itself. If you close it without saving, nothing changes, and you can open it again from the Spells tab until your next fight or rest. Not during a fight.</p>'};
function f5Prepares(ch){const sp=ch&&ch.spellcasting,cls=lvCls(ch);return !!sp&&['wizard','cleric','druid','paladin'].includes(cls)&&lvPrepN(ch,ch.level||1)>0}
function f5Ids(c){return pbOn(c)?pbLiving(c):['_']}
function f5On(c,id,fn){return id==='_'?fn():pbWith(c,id,fn)}
function f5Name(c,id){return id==='_'?(c.character.name||'You'):pbName(c,id)}
/* what one hero can prepare: count, locked spells, the pool, and what is prepared now */
function f5Info(c,id){return f5On(c,id,()=>{
  const ch=c.character,sp=ch.spellcasting,cls=lvCls(ch),L=ch.level||1,maxLv=lvMaxSpell(cls,L),n=lvPrepN(ch,L);
  const all=(sp.firstLevelSpells||[]).concat(sp.secondLevelSpells||[]);
  const lock=[...new Set(lvAlways(ch,L).concat(all.filter(s=>s.always).map(s=>s.name)))];
  const pool=(cls==='wizard'?all.map(s=>s.name):lvClassList(ch,maxLv)).filter((v,i,a)=>a.indexOf(v)===i&&!lock.includes(v)&&!all.some(s=>s.name===v&&s.extra));
  const cur=all.filter(s=>s.prepared!==false&&pool.includes(s.name)).map(s=>s.name);
  const why=n+' = '+(cls==='wizard'?'Intelligence '+sg(ch.abilityScores.int.modifier)+' + level '+L:cls==='paladin'?'Charisma '+sg(ch.abilityScores.cha.modifier)+' + half of level '+L:'Wisdom '+sg(ch.abilityScores.wis.modifier)+' + level '+L)+(n===1?' (at least 1)':'');
  return {cls,L,n,maxLv,lock,pool:pool.sort((a,b)=>lvSpellLevel(a)-lvSpellLevel(b)||a.localeCompare(b)),cur,why,open:!!c.state.prepOpen};
})}
/* can this hero change the list now? */
function f5Why(c,id){if(c.combat)return 'Not during a fight.';if(!f5On(c,id,()=>f5Prepares(c.character)))return f5Name(c,id)+' knows a fixed set of spells and does not prepare them.';if(!f5On(c,id,()=>c.state.prepOpen))return 'Only after a long rest (until the next fight or rest).';return ''}
/* write a new list onto the sheet */
function f5Apply(c,id,list){return f5On(c,id,()=>{
  const ch=c.character,sp=ch.spellcasting,I=f5Info(c,id),set=new Set(list.filter(x=>I.pool.includes(x)&&lvSpellLevel(x)<=I.maxLv).slice(0,I.n));
  const put=(nm,extra)=>{const arr=lvSpellLevel(nm)===2?sp.secondLevelSpells:sp.firstLevelSpells;const e=arr.find(s=>s.name===nm);if(e){e.prepared=true;if(extra)e.always=true}else arr.push(Object.assign({name:nm,prepared:true},extra?{always:true}:{}))};
  sp.firstLevelSpells=sp.firstLevelSpells||[];sp.secondLevelSpells=sp.secondLevelSpells||[];
  if(I.cls==='wizard'){sp.firstLevelSpells.concat(sp.secondLevelSpells).forEach(s=>{if(!s.always&&!I.lock.includes(s.name))s.prepared=set.has(s.name)})}
  else{const keep=s=>s.extra||s.always||I.lock.includes(s.name);sp.firstLevelSpells=sp.firstLevelSpells.filter(keep);sp.secondLevelSpells=sp.secondLevelSpells.filter(keep);set.forEach(x=>put(x));I.lock.forEach(x=>put(x,true))}
  return [...set];
})}
function f5Line(c,id,list,auto){const I=f5Info(c,id);return f5Name(c,id)+(auto?' (Auto)':'')+' prepares '+list.length+' of '+I.n+' spells: '+(list.join(', ')||'none')+(I.lock.length?' (always prepared: '+I.lock.join(', ')+')':'')+'.'}
/* Auto heroes: keep what is prepared, fill free places with the most useful spells, drop the least useful if the number went down */
function f5AutoList(c,id){const I=f5Info(c,id),ok=I.pool.filter(x=>lvSpellLevel(x)<=I.maxLv);let L=I.cur.filter(x=>ok.includes(x));
  L.sort((a,b)=>lvRank(a)-lvRank(b));if(L.length>I.n)L=L.slice(0,I.n);
  ok.filter(x=>!L.includes(x)).sort((a,b)=>lvRank(a)-lvRank(b)||lvSpellLevel(b)-lvSpellLevel(a)||a.localeCompare(b)).forEach(x=>{if(L.length<I.n)L.push(x)});
  return L}

/* ---------- the long rest opens the window; auto heroes prepare, the others get the screen ---------- */
(function(){
  const rf=cbRestFeat;
  cbRestFeat=function(c,kind){const r=rf.apply(this,arguments);if(kind==='long'&&!c.combat&&f5Prepares(c.character)&&c.state.hp>0){c.state.prepOpen=true;F5.rested=true}if(kind!=='long'&&c.state.prepOpen)delete c.state.prepOpen;return r};
  const ap=dmApply;
  dmApply=function(c,changes){F5.rested=false;
    /* the app already applied this rest: the Dungeon Master's answer may not apply it again */
    let strip=[];if(c&&c.restLock&&Array.isArray(changes)){strip=changes.filter(x=>/^(long|short)_rest$/i.test(String(x&&x.op||'')));if(strip.length)changes=changes.filter(x=>!strip.includes(x))}
    const r=ap.call(this,c,changes);strip.forEach(()=>r.rejected.push('rest: the app already applied it'));
    if(F5.rested&&!(typeof PBX!=='undefined'&&PBX.inRest)){F5.rested=false;const man=[];
      f5Ids(c).forEach(id=>{if(!f5On(c,id,()=>c.state.prepOpen))return;const ctl=pbOn(c)?pbCtrl(c,id):'manual';
        if(ctl==='auto_rules'||ctl==='auto_ai'){const L=f5AutoList(c,id),was=f5Info(c,id).cur;f5Apply(c,id,L);r.applied.push(f5Line(c,id,L,true)+(was.join()===L.join()?' (no change)':''))}else man.push(id)});
      if(man.length){F5.view=man[0];VIS.f5Pop=true}}
    return r};
  /* the window closes when a fight starts (and with the next rest, above) */
  const close=c=>{f5Ids(c).forEach(id=>f5On(c,id,()=>{if(c.state.prepOpen)delete c.state.prepOpen}))};
  const ar=dmAfterRender;dmAfterRender=function(){const r=ar.apply(this,arguments);try{const c=DM.cur;if(!c)return r;
    if(c.combat){if(f5Ids(c).some(id=>f5On(c,id,()=>c.state.prepOpen)))close(c);VIS.f5Pop=false;return r}
    if(VIS.f5Pop&&!DM.busy&&!document.querySelector('#ddpop')){VIS.f5Pop=false;f5Open(c,F5.view)}}catch(e){}return r};
  const as=dmAfterState;dmAfterState=function(c){if(c&&c.restLock)delete c.restLock;return as.apply(this,arguments)};
})();

/* ---------- one long rest flow for every start: the choice bar after a fight, the Rest button, a typed request ---------- */
const F5_REST=/\b(long rest|rest for the night|camp for the night|make camp|set up camp|sleep (for )?the night|rest until (morning|dawn)|sleep until (morning|dawn)|turn in for the night)\b/i;
const F5_NOREST=/\b(no|not|don'?t|won'?t|without|skip|instead of)\b[^.!?]{0,24}\b(long rest|rest|camp|sleep)/i;
function f5IsLongRest(t){t=String(t||'');return F5_REST.test(t)&&!F5_NOREST.test(t)&&!/\bshort rest\b/i.test(t)}
function f5LongRest(c,how,said){
  if(!c)return '';if(c.combat)return 'You cannot rest during a fight.';if(DM.busy)return 'The Dungeon Master is still answering.';
  const st=c.state;if(st.hp===0&&!st.death.stable)return 'You cannot rest while dying.';
  c.pending=null;c.suggestions=[];DM.draft='';if(said)dmLog('player',String(said).slice(0,1500));
  const n0=c.log.length,ev=cbLongRest(c),done=c.log.slice(n0).map(e=>e.text).join(' ');
  if(!/Long rest/.test(done)){dmSave();render(false);return ''}
  c.restLock=true;dmSave();
  if(DM.fn&&DM.ai==='on')dmAsk({type:'event',text:'The '+(pbOn(c)?'party takes':'hero takes')+' a long rest (8 hours)'+(said?'; the player wrote: "'+String(said).slice(0,300)+'"':'')+'. THE APP HAS ALREADY APPLIED THE REST: '+done.slice(0,700)+' Narrate the rest in a few sentences. Do not send long_rest or short_rest changes and do not change hit points, spell slots or hit dice. Heroes who prepare spells choose them in the app.'+(ev?' Then this happens: '+ev:'')});
  else render(false);
  return '';
}
(function(){
  /* the choice bar after a fight */
  const ui=cbUi;cbUi=function(a,ds){const c=DM.cur;
    if(a==='cbrest'&&ds&&ds.v==='long'&&c&&!DM.busy){const e=f5LongRest(c,'bar','');if(e){DM.err=e;render(false)}return}
    /* a rest asked for during a fight (Talk) */
    if(a==='cbgo'&&c&&c.combat&&(DM.cui||{}).mode==='other'){const t=(document.getElementById('cbother')||{}).value||'';if(f5IsLongRest(t)){DM.cuiErr='You cannot rest during a fight.';render(false);return}}
    return ui.apply(this,arguments)};
  /* a typed message asking for a long rest */
  const sd=dmSend;dmSend=function(text){const c=DM.cur,t=String(text||'').trim();
    if(c&&t&&f5IsLongRest(t)&&!DM.busy&&!c.ended&&!(c.pending&&c.pending.kind==='death')){if(c.combat){dmLog('sys','You cannot rest during a fight.');render(false);return}const e=f5LongRest(c,'typed',t);if(e){dmLog('sys',e);render(false)}return}
    return sd.apply(this,arguments)};
  /* the Rest button: Long rest starts the same flow (Short rest is unchanged) */
  const qp=pxQuickPop;pxQuickPop=function(k){const r=qp.apply(this,arguments);if(k==='rest'){const b=[...document.querySelectorAll('#ddpop [data-act=popxqpick]')].find(x=>/long rest/i.test(x.dataset.t||''));if(b){b.dataset.act='popxrestlong'}}return r};
  const px=pxsAct;pxsAct=function(a,ds){if(a==='popxrestlong'){const c=DM.cur;popClose({now:true});const e=f5LongRest(c,'button',ds.t||'I make camp and take a long rest (8 hours).');if(e){DM.err=e;render(false)}return}return px.apply(this,arguments)};
})();

/* ---------- the screen ---------- */
function f5HTML(c){
  const ids=f5Ids(c).filter(id=>f5On(c,id,()=>f5Prepares(c.character)));if(!ids.length)return '<p>Nobody in the party prepares spells.</p>';
  if(!ids.includes(F5.view))F5.view=ids[0];const id=F5.view,I=f5Info(c,id),why=f5Why(c,id),D=F5.draft&&F5.draft.id===id?F5.draft.list:I.cur;
  let h='<div class="ddtext f5pop">';
  if(ids.length>1)h+='<div class="chips" role="group" aria-label="Hero">'+ids.map(x=>'<button type="button" class="chip" data-act="popxf5hero" data-id="'+esc(x)+'" aria-pressed="'+(x===id)+'">'+esc(f5Name(c,x))+(pbOn(c)&&pbCtrl(c,x)!=='manual'?' <span class="muted">(Auto)</span>':'')+'</button>').join('')+'</div>';
  h+='<p><b>'+esc(f5Name(c,id))+'</b> · '+esc(I.cls.charAt(0).toUpperCase()+I.cls.slice(1))+' '+I.L+' · '+helpBtn('f5prep','How preparing works')+'</p>';
  h+='<p class="small">Prepared: <b class="f5n">'+D.length+' of '+I.n+'</b> ('+esc(I.why)+')'+(I.cls==='wizard'?' · from the spellbook ('+I.pool.length+' spells)':' · from the '+I.cls+' list')+'.</p>';
  if(why)h+='<p class="small warn">'+esc(why)+'</p>';
  if(I.lock.length)h+='<p class="small">Always prepared (locked, not counted):</p><div class="chips">'+I.lock.map(x=>'<button type="button" class="chip" aria-pressed="true" disabled>'+esc(x)+' <span class="muted">· always</span></button>').join('')+'</div>';
  [1,2].forEach(l=>{const g=I.pool.filter(x=>lvSpellLevel(x)===l);if(!g.length)return;
    h+='<h4 class="f2h">'+(l===1?'1st level':'2nd level')+'</h4><div class="chips">'+g.map(x=>{const on=D.includes(x),dis=why?why:l>I.maxLv?'Needs 2nd-level slots':!on&&D.length>=I.n?'':'';
      return '<button type="button" class="chip" data-act="popxf5tog" data-v="'+esc(x)+'" aria-pressed="'+on+'"'+(why||l>I.maxLv?' disabled title="'+esc(dis)+'"':'')+'>'+esc(x)+'</button>'}).join('')+'</div>'});
  if(!why&&D.length<I.n)h+='<p class="small muted">'+(I.n-D.length)+' place'+(I.n-D.length>1?'s':'')+' left. Tap a prepared spell to swap it out.</p>';
  return h+'</div>';
}
function f5Foot(c){const id=F5.view,why=id?f5Why(c,id):'x';return why?'<button type="button" class="btn primary" data-popclose>Close</button>':'<button type="button" class="btn" data-popclose>Cancel</button><button type="button" class="btn primary" data-act="popxf5save">Save</button>'}
function f5Open(c,id){if(id)F5.view=id;F5.draft=null;const el=document.querySelector('#ddpop .f5pp');
  if(el){el.querySelector('#ddbody').innerHTML=f5HTML(c);const f=el.querySelector('.ddfoot');if(f)f.innerHTML=f5Foot(c);return}
  f5HTML(c);popOpen({title:'Prepare spells',body:f5HTML(c),foot:f5Foot(c),cls:'pxvpop f5pp'})}
function f5Redraw(c){const el=document.querySelector('#ddpop .f5pp');if(!el)return;el.querySelector('#ddbody').innerHTML=f5HTML(c);const f=el.querySelector('.ddfoot');if(f)f.innerHTML=f5Foot(c)}
(function(){
  const px=pxsAct;
  pxsAct=function(a,ds){const c=DM.cur;if(!c||a.indexOf('popxf5')!==0)return px.apply(this,arguments);
    switch(a){
      case 'popxf5open':f5Open(c,ds.id||'');return;
      case 'popxf5hero':F5.view=ds.id;F5.draft=null;f5Redraw(c);return;
      case 'popxf5tog':{const id=F5.view;if(f5Why(c,id))return;const I=f5Info(c,id);if(!F5.draft||F5.draft.id!==id)F5.draft={id,list:I.cur.slice()};const L=F5.draft.list,v=ds.v;
        if(L.includes(v))F5.draft.list=L.filter(x=>x!==v);else if(L.length<I.n)L.push(v);f5Redraw(c);return}
      case 'popxf5save':{const id=F5.view,e=f5Why(c,id);if(e)return;const list=F5.draft&&F5.draft.id===id?F5.draft.list:f5Info(c,id).cur;const was=f5Info(c,id).cur;const L=f5Apply(c,id,list);F5.draft=null;
        if(was.slice().sort().join()!==L.slice().sort().join())dmLog('sys',f5Line(c,id,L,false));dmSave();
        const next=f5Ids(c).find(x=>x!==id&&f5On(c,x,()=>c.state.prepOpen&&f5Prepares(c.character))&&(!pbOn(c)||pbCtrl(c,x)==='manual')&&!(F5.seen||[]).includes(x));F5.seen=(F5.seen||[]).concat(id);
        if(next){F5.view=next;f5Redraw(c)}else{F5.seen=[];popClose({now:true})}render(false);return}
    }
  };
  /* the Spells tab: a Prepare spells button outside fights */
  const bsp=visSpellsBody;
  visSpellsBody=function(c){let h=bsp.apply(this,arguments);try{if(!f5Prepares(c.character))return h;const id=pbOn(c)?pbCurMount(c):'_',why=f5Why(c,id),I=f5Info(c,id);
    h='<div class="f5row"><button type="button" class="btn sm" data-act="popxf5open" data-id="'+esc(id)+'"'+(why?' disabled':'')+'>'+pxIco('book')+'<span>Prepare spells</span></button><span class="small muted">'+I.cur.length+' of '+I.n+' prepared'+(why?' · '+esc(why):' · you can change them now')+'</span></div>'+h}catch(e){}return h};
})();
/* the Dungeon Master: who prepares and whether the list can change right now */
function f5DMText(c){const L=f5Ids(c).filter(id=>f5On(c,id,()=>f5Prepares(c.character))).map(id=>{const I=f5Info(c,id);return f5Name(c,id)+' '+I.cur.length+'/'+I.n+' prepared'+(I.lock.length?' + always '+I.lock.join(', '):'')+(I.open?' (may still change them: until the next fight or rest)':'')});
  return L.length?'\nPREPARED SPELLS (owned by the app; heroes change them only after a long rest, never in a fight): '+L.join('; '):''}
(function(){
  const ds=dmStateText;dmStateText=function(st){let t=ds.apply(this,arguments);try{const c=DM.cur;if(c&&c.state===st&&!c.combat)t+=f5DMText(c)}catch(e){}return t};
})();
HELP.pbauto.h+='<p><b>Preparing spells</b> (Auto with rules and Auto with AI) after a long rest: keep the spells already prepared, fill any free places with the most useful spells (healing first), and drop the least useful ones if the number went down. The log says what each Auto hero prepared.</p>';
