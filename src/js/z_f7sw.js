/* ===== LEVELING part 3a: Sorcerer and Wizard features, levels 1 to 3 =====
   Sorcerer: Font of Magic (sorcery points = level, from level 2), Flexible Casting, Metamagic (level 3), Draconic Bloodline (ancestor, HP, AC).
   Wizard: Arcane Recovery (a choice after a short rest), School of Evocation: Sculpt Spells (Evocation Savant stays a rules text).
   The app rolls every die and keeps every count. */
const F7={next:null,cast:null,twinning:false,emp:0,flexId:null,arcId:null,arcPick:null};
const F7_COST={'Careful Spell':1,'Distant Spell':1,'Empowered Spell':1,'Extended Spell':1,'Heightened Spell':3,'Quickened Spell':2,'Subtle Spell':1,'Twinned Spell':0};
const F7_NOW_LATER=['Moonbeam','Spike Growth','Flaming Sphere','Flame Blade','Heat Metal','Spiritual Weapon'];
/* our own short descriptions for the level-up picks */
Object.assign(LV_META,{'Careful Spell':'1 point: when your spell forces a save, up to your Charisma modifier creatures you choose (at least one) succeed automatically.',
 'Distant Spell':'1 point: double the spell’s range; a touch spell reaches 30 ft.','Empowered Spell':'1 point: reroll up to your Charisma modifier damage dice (at least one) and keep the new rolls. It can be added to another Metamagic option.',
 'Extended Spell':'1 point: a spell that lasts 1 minute or longer lasts twice as long (24 hours at most).','Heightened Spell':'3 points: one target of the spell has disadvantage on its first save against it.',
 'Quickened Spell':'2 points: a spell that takes an action is cast as a bonus action instead.','Subtle Spell':'1 point: cast without speaking or gesturing (in fights here: casting inside Silence).',
 'Twinned Spell':'Points equal to the spell’s level (1 for a cantrip): a spell that targets one creature (not yourself) targets a second creature too.'});
LV_FEAT.sorcerer[2][0][2]='auto';LV_FEAT.sorcerer[3][0][2]='auto';LV_FEAT.wizard[2][2][2]='auto';
function f7Me(c){return pbOn(c)?pbCurMount(c):'_'}
function f7On(c,id,fn){return id==='_'||!pbOn(c)?fn():pbWith(c,id,fn)}
function f7Name(c,id){return id==='_'||!pbOn(c)?(c.character.name||'You'):pbName(c,id)}
function f7Sorc(c){return cbCls(c)==='Sorcerer'}
function f7Wiz(c){return cbCls(c)==='Wizard'}
function f7SPMax(c){const L=f2Lv(c);return f7Sorc(c)&&L>=2?L:0}
function f7SP(c){return f7SPMax(c)?f2Res(c,'sp'):0}
function f7Known(c){return Object.keys(F7_COST).filter(k=>f2Has(c,'Metamagic: '+k))}
function f7Cha(c){return Math.max(1,cbMod(c,'cha'))}
function f7School(n){return SCH[n]||(LV_SPD[n]&&LV_SPD[n][0])||''}
function f7Sculptor(c){return f7Wiz(c)&&f2Has(c,'Sculpt Spells')}
function f7Ctl(c){if(c.combat&&c.combat.tctl)return c.combat.tctl;const id=f7Me(c);return pbOn(c)?pbCtrl(c,id):'manual'}

/* ---------- Font of Magic and Flexible Casting ---------- */
const F7_MAKE={1:2,2:3,3:5};
function f7Pool(st,lv){return lv===3?st.slots3:lv===2?st.slots2:st.slots}
function f7FlexWhy(c,v){
  const st=c.state,sp=f7SP(c),max=f7SPMax(c),cb=c.combat;if(!max)return 'Font of Magic starts at sorcerer level 2.';
  if(cb){if(!cbCanAct(c))return 'You cannot act right now.';if(cb.pc.bonus)return 'Bonus action already used.'}
  const lv=+v.slice(-1),pool=f7Pool(st,lv);
  if(v[0]==='s'){if(!pool||pool.used>=pool.max)return 'No '+F3_ORD[lv]+'-level slot left.';if(sp+lv>max)return 'You can hold at most '+max+' sorcery points.';return ''}
  if(!pool&&!(lv===1&&st.slots))return 'You have no '+F3_ORD[lv]+'-level slots at your level.';if(lv>=2&&!pool)return 'You have no '+F3_ORD[lv]+'-level slots at your level.';
  if(sp<F7_MAKE[lv])return 'Needs '+F7_MAKE[lv]+' sorcery points.';return '';
}
function f7Flex(c,v){
  const e=f7FlexWhy(c,v);if(e)return e;const st=c.state,F=dmFeat(c),lv=+v.slice(-1),pool=f7Pool(st,lv),cb=c.combat;let t;
  if(v[0]==='s'){pool.used++;F.sp=f7SP(c)+lv;t='Flexible Casting'+(cb?' (bonus action)':'')+': you turn a '+F3_ORD[lv]+'-level slot into '+lv+' sorcery point'+(lv>1?'s':'')+' ('+F.sp+'/'+f7SPMax(c)+' points, '+(pool.max-pool.used)+' '+F3_ORD[lv]+'-level slot'+(pool.max-pool.used===1?'':'s')+' left).'}
  else{F.sp=f7SP(c)-F7_MAKE[lv];if(pool.used>0)pool.used--;else{pool.max++;pool.flex=(pool.flex||0)+1}t='Flexible Casting'+(cb?' (bonus action)':'')+': '+F7_MAKE[lv]+' sorcery points become a '+F3_ORD[lv]+'-level slot ('+F.sp+'/'+f7SPMax(c)+' points, '+(pool.max-pool.used)+' '+F3_ORD[lv]+'-level slot'+(pool.max-pool.used===1?'':'s')+' left'+(pool.flex?'; a slot made this way above your normal number vanishes after a long rest':'')+').'}
  if(cb){cb.pc.bonus=true;cbLog(c,t);f2Ev(c,'Flexible Casting')}else dmLog('sys',t);
  return '';
}
function f7FlexHTML(c,id){
  return f7On(c,id,()=>{const st=c.state,sp=f7SP(c),max=f7SPMax(c),s1=st.slots?(st.slots.max-st.slots.used)+'/'+st.slots.max:'0',s2=st.slots2?(st.slots2.max-st.slots2.used)+'/'+st.slots2.max:'',s3=st.slots3?(st.slots3.max-st.slots3.used)+'/'+st.slots3.max:'';
    const b=(v,t,s)=>{const w=f7FlexWhy(c,v);return '<button type="button" class="pxqp f7fx" data-act="popxf7flex" data-v="'+v+'"'+(w?' disabled':'')+'><b>'+t+'</b><span>'+esc(w||s)+'</span></button>'};
    return '<div class="ddtext f7pop"><p><b>'+esc(f7Name(c,id))+'</b> · sorcery points <b>'+sp+'/'+max+'</b> · slots: 1st '+s1+(s2?' · 2nd '+s2:'')+(s3?' · 3rd '+s3:'')+'</p>'+
      (c.combat?'<p class="small muted">In a fight each conversion takes your bonus action.</p>':'<p class="small muted">Outside a fight a conversion takes no action.</p>')+
      '<h4 class="f2h">Spell slot → sorcery points</h4><div class="pxqps">'+b('s1','1st-level slot → 1 point','Spend a 1st-level slot.')+(st.slots2?b('s2','2nd-level slot → 2 points','Spend a 2nd-level slot.'):'')+(st.slots3?b('s3','3rd-level slot → 3 points','Spend a 3rd-level slot.'):'')+'</div>'+
      '<h4 class="f2h">Sorcery points → spell slot</h4><div class="pxqps">'+b('p1','2 points → 1st-level slot','A slot above your normal number vanishes after a long rest.')+(st.slots2?b('p2','3 points → 2nd-level slot','A slot above your normal number vanishes after a long rest.'):'')+(st.slots3?b('p3','5 points → 3rd-level slot','A slot above your normal number vanishes after a long rest.'):'')+'</div>'+helpBtn('f7flex','How Flexible Casting works')+'</div>'});
}
function f7FlexOpen(c,id){F7.flexId=id||f7Me(c);const el=document.querySelector('#ddpop .f7flexpop');if(el){el.querySelector('#ddbody').innerHTML=f7FlexHTML(c,F7.flexId);return}popOpen({title:'Flexible Casting',body:f7FlexHTML(c,F7.flexId),foot:'',cls:'pxqpop f7flexpop'})}
HELP.f7flex={t:'Flexible Casting',h:'<p>Sorcery points come from Font of Magic: as many as your sorcerer level, and they all come back after a long rest.</p><p>Turn a spell slot into points equal to its level, or spend points to make a slot: 2 points for a 1st-level slot, 3 for a 2nd-level slot, 5 for a 3rd-level slot (at level 5). You can never hold more points than your level.</p><p>A slot you make above your normal number is gone after your next long rest. In a fight, each conversion is a bonus action; it is not casting a spell.</p>'};

/* ---------- Metamagic: which options fit a spell ---------- */
function f7DmgNow(i){return (!!i.dt||i.k==='missile')&&i.k!=='heal'&&!F7_NOW_LATER.includes(i.name)&&(!!i.d||i.k==='missile')}
function f7SaveSpell(i,S){return !!i.save||(S.area&&['Burning Hands','Thunderwave','Shatter','Web','Gust of Wind','Entangle','Faerie Fire','Grease'].includes(i.name))}
function f7TwinOk(c,i,S,U){if(S.st==='narr'||S.st==='no')return false;const one=(S.tgt==='enemy'||(['atk','save','mark'].includes(i.k)&&!S.tgt&&!S.area))&&f3MaxT(c,U)===1&&i.k!=='missile'&&i.name!=='Scorching Ray';
  const ally=S.tgt==='ally'&&(i.n||S.n||1)===1&&i.k!=='heal'&&(S.rg||0)>0;return one||ally}
function f7Opts(c,raw,U){F7.noUI=true;try{return f7Opts0(c,raw,U)}finally{F7.noUI=false}}
function f7Opts0(c,raw,U){
  if(!f7Sorc(c)||f2Lv(c)<3)return [];U=U||{};const i=f3Info(raw,U.lv),S=f3S(i.name),lv=U.lv||i.l||0,known=f7Known(c),out=[];if(S.st==='narr'||S.st==='no')return [];
  const add=(k,cost,extra)=>{if(known.includes(k))out.push(Object.assign({k,cost},extra||{}))};
  if(f7SaveSpell(i,S)&&S.tgt==='area')add('Careful Spell',1);
  if((S.rg||0)>=5&&S.tgt!=='self'&&S.tgt!=='point'&&!(S.area&&S.area.o==='self'))add('Distant Spell',1);
  if(f7DmgNow(i))add('Empowered Spell',1);
  if(i.conc||S.conc||['Mirror Image','Spiritual Weapon'].includes(i.name))add('Extended Spell',1);
  if(f7SaveSpell(i,S))add('Heightened Spell',3);
  if(i.t==='action'&&!S.ct)add('Quickened Spell',2);
  if(c.combat&&c.combat.map&&!F6_NOV.includes(i.name)&&f6At(c,mapTok(c,'pc'),'silence').length)add('Subtle Spell',1);
  if(f7TwinOk(c,i,S,U))add('Twinned Spell',Math.max(1,lv));
  return out;
}
/* the second target Twinned Spell can take, and the creatures in an area */
function f7TwinChoices(c,raw,U){const i=f3Info(raw,U.lv),S=f3S(i.name),me=f3Me(c);
  if(S.tgt==='ally'){const rg=S.rg||5,P=mapTok(c,'pc');return f3HeroIds(c).filter(id=>!(U.aids||[me]).includes(id)&&(id===me||(mapDist(P,f3HeroPos(c,id))<=rg&&!f3AllyBlocked(c,id)))).map(id=>({id,name:id===me?'You':f3HeroName(c,id)}))}
  const pi=Object.assign({},dmSpellInfo(raw),{k:i.k==='mark'?'atk':i.k});
  return c.combat.foes.filter(f=>cbActive(f)&&!(U.targets||[]).includes(f.id)&&!(cbSpellEx(c,f,pi)||{}).err).map(f=>({id:f.id,name:f.name}))}
function f7AreaOf(c,raw,U){const i=f3Info(raw,U.lv),S=f3S(i.name);if(S.tgt!=='area'||!U.area)return null;return f3AreaHits(c,i,U.area)}
function f7SculptN(i,lv){return 1+(lv||i.l||0)}
function f7SculptOk(c,i,S){return f7Sculptor(c)&&f7School(i.name)==='Evocation'&&S.tgt==='area'&&f7SaveSpell(i,S)}

/* ---------- the cast card: a Metamagic section (sorcerers) and Sculpt Spells (evocation wizards) ---------- */
(function(){
  const pk=f3Pick;f3Pick=function(c,raw){pk.apply(this,arguments);const U=DM.cui;U.mm={};
    /* the Cast list let this spell through only thanks to Quickened or Subtle: start with it chosen */
    const cb=c.combat,os=f7Opts(c,raw,U).map(o=>o.k);if(cb&&cb.pc.act&&os.includes('Quickened Spell'))U.mm.k='Quickened Spell';
    if(os.includes('Subtle Spell'))U.mm.k='Subtle Spell'};
  const why=f3Why;f3Why=function(c,raw){const w=why.apply(this,arguments);if(!w||!c.combat)return w;const os=f7Opts(c,raw,{}),sp=f7SP(c);
    if(w==='Action already used.'&&os.some(o=>o.k==='Quickened Spell')&&sp>=2&&!c.combat.pc.bonus&&!c.combat.pc.leveledAction)return '';
    if(/inside Silence/.test(w)&&os.some(o=>o.k==='Subtle Spell')&&sp>=1)return '';return w};
  const ph=f3PanelHTML;f3PanelHTML=function(c){
    let h=ph.apply(this,arguments);const U=DM.cui;if(!U||!U.spell||U.f6mv)return h;U.mm=U.mm||{};
    const raw=U.spell,i=f3Info(raw,U.lv),S=f3S(i.name),lv=U.lv||i.l||0,os=f7Opts(c,raw,U),A=f7AreaOf(c,raw,U),me=f3Me(c),M=U.mm;let x='';
    if(os.length){const sp=f7SP(c),cost=f7Cost(c,raw,U,M);
      x+='<div class="f7mm"><span class="small"><b>Metamagic</b> · '+sp+' sorcery point'+(sp===1?'':'s')+' '+helpBtn('f7mm','How Metamagic works')+'</span><div class="chips" role="group" aria-label="Metamagic">'+
        os.map(o=>{const on=o.k==='Empowered Spell'?!!M.emp:M.k===o.k;return '<button type="button" class="chip" data-act="popxf7mm" data-v="'+esc(o.k)+'" aria-pressed="'+on+'">'+esc(o.k.replace(' Spell',''))+' <span class="muted">'+o.cost+' pt'+(o.cost>1?'s':'')+'</span></button>'}).join('')+'</div>';
      if(M.k==='Twinned Spell'){const ch=f7TwinChoices(c,raw,U);x+='<div class="chips" role="group" aria-label="Second target"><span class="small muted">Second target:</span>'+(ch.length?ch.map(o=>'<button type="button" class="chip" data-act="popxf7tw" data-v="'+esc(o.id)+'" aria-pressed="'+(M.twin===o.id)+'">'+esc(o.name)+'</button>').join(''):'<span class="small warn">nobody else in range</span>')+'</div>'}
      if(M.k==='Heightened Spell'){const fs=A?A.foes:(U.targets||[]).map(id=>cbFoe(c,id)).filter(Boolean);if(fs.length&&!fs.some(f=>f.id===M.height))M.height=fs[0].id;
        x+='<div class="chips" role="group" aria-label="Heightened target"><span class="small muted">Disadvantage on its save:</span>'+(fs.length?fs.map(f=>'<button type="button" class="chip" data-act="popxf7hi" data-v="'+f.id+'" aria-pressed="'+(M.height===f.id)+'">'+esc(f.name)+'</button>').join(''):'<span class="small warn">choose a target first</span>')+'</div>'}
      if(M.k==='Careful Spell'){const hs=A?A.heroes:[],n=f7Cha(c);if(!M.careful)M.careful=hs.slice(0,n);M.careful=M.careful.filter(id=>hs.includes(id));
        x+='<div class="chips" role="group" aria-label="Careful"><span class="small muted">Succeed on the save (up to '+n+'):</span>'+(hs.length?hs.map(id=>'<button type="button" class="chip" data-act="popxf7ca" data-v="'+esc(id)+'" aria-pressed="'+M.careful.includes(id)+'">'+esc(id===me?'You':f3HeroName(c,id))+'</button>').join(''):'<span class="small muted">no ally in the area</span>')+'</div>'}
      const err=f7MMErr(c,raw,U,M);x+=(cost?'<span class="small">Cost: '+cost+' sorcery point'+(cost>1?'s':'')+(M.k==='Quickened Spell'?' · cast as a bonus action':'')+'</span>':'')+(err?'<span class="small warn">'+esc(err)+'</span>':'')+'</div>';
      if(err)h=h.replace('data-act="cbgo"','data-act="cbgo" disabled')}
    if(A&&f7SculptOk(c,i,S)){const n=f7SculptN(i,lv),hs=A.heroes;if(!M.sculpt)M.sculpt=hs.slice(0,n);M.sculpt=M.sculpt.filter(id=>hs.includes(id));
      x+='<div class="f7mm"><span class="small"><b>Sculpt Spells</b> · protect up to '+n+' '+helpBtn('f7sculpt','How Sculpt Spells works')+'</span><div class="chips" role="group" aria-label="Sculpt Spells">'+(hs.length?hs.map(id=>'<button type="button" class="chip" data-act="popxf7sc" data-v="'+esc(id)+'" aria-pressed="'+M.sculpt.includes(id)+'">'+esc(id===me?'You':f3HeroName(c,id))+'</button>').join(''):'<span class="small muted">no ally in the area</span>')+'</div></div>'}
    if(!x)return h;
    if(M.k==='Quickened Spell')h=h.replace(/(data-act="cbgo"[^>]*>Cast [^<]*)/,'$1 · bonus action');
    return h.replace('<div class="chips"><button type="button" class="btn primary" data-act="cbgo"',x+'<div class="chips"><button type="button" class="btn primary" data-act="cbgo"')};
  const px=pxsAct;pxsAct=function(a,ds){const c=DM.cur,U=DM.cui||{};if(!c||a.indexOf('popxf7')!==0)return px.apply(this,arguments);const M=U.mm=U.mm||{};
    const tog=(arr,v,max)=>{arr=arr||[];if(arr.includes(v))return arr.filter(x=>x!==v);if(arr.length<max)return arr.concat(v);return arr};
    switch(a){
      case 'popxf7mm':if(ds.v==='Empowered Spell')M.emp=!M.emp;else{M.k=M.k===ds.v?'':ds.v;if(M.k==='Twinned Spell'){const ch=f7TwinChoices(c,U.spell,U);M.twin=ch.length?ch[0].id:''}}render(false);return;
      case 'popxf7tw':M.twin=ds.v;render(false);return;
      case 'popxf7hi':M.height=ds.v;render(false);return;
      case 'popxf7ca':M.careful=tog(M.careful,ds.v,f7Cha(c));render(false);return;
      case 'popxf7sc':{const i=f3Info(U.spell,U.lv);M.sculpt=tog(M.sculpt,ds.v,f7SculptN(i,U.lv));render(false);return}
      case 'popxf7flex':{const id=F7.flexId||f7Me(c);const e=f7On(c,id,()=>f7Flex(c,ds.v));if(e){DM.err=e}if(pbOn(c))pbSyncAll(c);dmSave();render(false);f7FlexOpen(c,id);return}
      case 'popxf7flexopen':f7FlexOpen(c,ds.id||f7Me(c));return;
      case 'popxf7arcopen':f7ArcOpen(c,ds.id||f7Me(c));return;
      case 'popxf7arc':{const P=F7.arcPick=F7.arcPick||{1:0,2:0,3:0},k=+ds.k,nv=Math.max(0,(P[k]||0)+(+ds.v));f7On(c,F7.arcId,()=>{const st=c.state,pl=f7Pool(st,k),used=pl?pl.used:0,tot=(k===1?nv:(P[1]||0))+2*(k===2?nv:(P[2]||0))+3*(k===3?nv:(P[3]||0));if(nv<=used&&tot<=f7ArcBudget(c))P[k]=nv});f7ArcOpen(c,F7.arcId,true);return}
      case 'popxf7arcgo':{const e=f7ArcApply(c,F7.arcId,F7.arcPick||{});if(e){const el=document.querySelector('#ddpop .f7warn');if(el)el.textContent=e;return}popClose({now:true});f7ArcNext(c);dmSave();render(false);return}
    }
    return px.apply(this,arguments)};
  /* the Cast button carries the card's choices */
  const ui=cbUi;cbUi=function(a,ds){const c=DM.cur,U=DM.cui||{};
    if(c&&c.combat&&a==='cbgo'&&U.mode==='spell'&&U.f3&&!U.f6mv){F7.next=Object.assign({},U.mm||{},{raw:U.spell,ui:true});try{return ui.apply(this,arguments)}finally{F7.next=null}}
    return ui.apply(this,arguments)};
})();
function f7Cost(c,raw,U,M){if(!M)return 0;const os=f7Opts(c,raw,U);let n=0;if(M.k){const o=os.find(x=>x.k===M.k);if(o)n+=o.cost}if(M.emp){const o=os.find(x=>x.k==='Empowered Spell');if(o)n+=o.cost}return n}
function f7MMErr(c,raw,U,M){
  if(!M||(!M.k&&!M.emp))return '';const os=f7Opts(c,raw,U).map(o=>o.k);if(M.k&&!os.includes(M.k))return M.k+' does not fit this spell.';if(M.emp&&!os.includes('Empowered Spell'))return 'Empowered Spell does not fit this spell.';
  const cost=f7Cost(c,raw,U,M),sp=f7SP(c);if(cost>sp)return 'Needs '+cost+' sorcery point'+(cost>1?'s':'')+'; you have '+sp+'.';
  const cb=c.combat;if(M.k==='Quickened Spell'&&cb){if(cb.pc.bonus)return 'Quickened Spell needs your bonus action, and it is used.';if(cb.pc.leveledAction&&(U.lv||f3Info(raw,U.lv).l)>0)return 'After a leveled spell with your action, a bonus-action spell is not allowed.'}
  if(M.k==='Twinned Spell'&&!M.twin)return 'Choose the second target.';
  if(M.k==='Heightened Spell'&&!M.height)return 'Choose the creature for Heightened Spell.';
  return '';
}
HELP.f7mm={t:'Metamagic',h:'<p>Spend sorcery points to change a spell as you cast it. Only the options that fit the chosen spell are shown, with their cost. You can use one option per spell; Empowered Spell can be added to another one.</p><ul><li><b>Careful</b>: allies you pick in the area succeed on the save (they still take half damage).</li><li><b>Distant</b>: double range; touch becomes 30 ft.</li><li><b>Empowered</b>: the app rerolls your lowest damage dice (only dice at or below half the die), up to your Charisma modifier dice, and keeps the new rolls.</li><li><b>Extended</b>: twice the duration (concentration, Mirror Image).</li><li><b>Heightened</b>: one creature has disadvantage on its first save.</li><li><b>Quickened</b>: an action spell becomes a bonus action (the bonus-action spell rule still applies).</li><li><b>Subtle</b>: lets you cast inside Silence; no other effect in fights here.</li><li><b>Twinned</b>: a one-target spell also targets a second creature in range (cost = spell level, 1 for a cantrip). Each target gets its own rolls.</li></ul><p>The app rolls every die and refuses an option you cannot pay for.</p>'};
HELP.f7sculpt={t:'Sculpt Spells',h:'<p>When you cast an evocation spell with an area and a saving throw, choose up to 1 + the spell’s level creatures in the area. They succeed on the save automatically, and where a success means half damage they take none.</p><p>The card picks every ally in the area first (up to the limit); tap to change.</p>'};

/* ---------- the cast itself: costs, the one-option rule, Twinned, Empowered, Heightened, Careful, Sculpt, Distant, Quickened, Subtle, Extended ---------- */
function f7Active(name,k){const C=F7.cast;if(C&&C.name===name&&C.k===k)return true;const U=DM.cui;return !C&&!F7.noUI&&U&&U.mode==='spell'&&U.spell&&f3Base(U.spell)===name&&U.mm&&U.mm.k===k}
(function(){
  const sr=cbSpellRange;cbSpellRange=function(info){const r=sr.apply(this,arguments);return info&&f7Active(info.name,'Distant Spell')?(r<=5?30:r*2):r};
  const fs=f3S;f3S=function(name){const S=fs.apply(this,arguments);const n=f3Base(name);if(S&&S.rg!=null&&f7Active(n,'Distant Spell'))return Object.assign({},S,{rg:S.rg<=5?30:S.rg*2});return S};
  const si=dmSpellInfo;dmSpellInfo=function(raw){const i=si.apply(this,arguments);if(i&&i.t==='action'&&f7Active(i.name,'Quickened Spell'))i.t='bonus';return i};
  const ck=cbCastCheck;cbCastCheck=function(c,raw){
    const C=F7.cast;if(C&&C.k==='Subtle Spell'&&C.name===dmSpellInfo(raw).name){F6_NOV.push(C.name);try{return ck.apply(this,arguments)}finally{F6_NOV.pop()}}
    return ck.apply(this,arguments)};
  const so=cbSlotOk;cbSlotOk=function(){if(F7.twinning)return true;return so.apply(this,arguments)};
  const ss=cbSpendSlot;cbSpendSlot=function(c,info){if(F7.twinning)return ' (Twinned Spell: the same casting, no extra slot)';return ss.apply(this,arguments)};
  /* Empowered: reroll the lowest damage dice (at or below half the die), up to the Charisma modifier in all */
  const rl=cbRoll;cbRoll=function(expr,crit,opt){
    if(!(F7.emp>0)||opt)return rl.apply(this,arguments);const s=String(expr).replace(/\s+/g,''),m=s.match(/^(\d+)d(\d+)([+-]\d+)?$/);if(!m)return rl.apply(this,arguments);
    const n=+m[1]*(crit?2:1),die=+m[2],mod=m[3]?+m[3]:0,rolls=[];for(let i=0;i<n;i++)rolls.push(dmDie(die));
    const idx=rolls.map((v,i)=>[v,i]).filter(x=>x[0]<=die/2).sort((a,b)=>a[0]-b[0]).slice(0,F7.emp).map(x=>x[1]),shown=rolls.map(String);
    idx.forEach(i=>{const nv=dmDie(die);shown[i]=rolls[i]+'→'+nv;rolls[i]=nv});F7.emp-=idx.length;if(idx.length)F7.empUsed=(F7.empUsed||0)+idx.length;
    const total=Math.max(0,rolls.reduce((a,b)=>a+b,0)+mod);
    return {total,text:n+'d'+die+' ['+shown.join(', ')+']'+(mod?(mod>0?' + ':' - ')+Math.abs(mod):'')+(idx.length?' (Empowered Spell: '+idx.length+' rerolled)':'')}};
  /* Heightened: the chosen creature's first save has disadvantage */
  const fsv=cbFoeSave;cbFoeSave=function(c,f,ab,dc,opt){const C=F7.cast;if(C&&C.height===f.id&&!C.hUsed){C.hUsed=true;opt=Object.assign({},opt||{},{dis:'Heightened Spell'})}return fsv.call(this,c,f,ab,dc,opt)};
  /* Careful and Sculpt: chosen heroes succeed on the save; sculpted heroes take no damage instead of half */
  const psv=cbPcSave;cbPcSave=function(c,ab,dc,why){const C=F7.cast;if(C&&c.combat){const me=f3Me(c),w=(C.sculpt||[]).includes(me)?'Sculpt Spells':(C.careful||[]).includes(me)?'Careful Spell':'';
      if(w)return {ok:true,text:'Your '+ABN[ab]+' save ('+(why||C.name)+'): automatic success ('+w+')'}}return psv.apply(this,arguments)};
  const pd=cbPcDamage;cbPcDamage=function(c,n){const C=F7.cast;if(C&&c.combat&&(C.sculpt||[]).includes(f3Me(c))&&n>0)return ' (Sculpt Spells: no damage)';return pd.apply(this,arguments)};
  /* the casting entry point */
  const cast=cbCast;cbCast=function(c,raw,tids){
    if(F7.twinning||!c||!c.combat||F7.cast)return cast.apply(this,arguments);
    let M=F7.next;F7.next=null;const cb=c.combat,i0=dmSpellInfo(raw),S=f3S(i0.name),opt0=Object.assign({},F3.opt||{}),U={spell:raw,lv:opt0.lv,targets:tids||[],aids:opt0.aids||[],area:opt0.area};
    if(!M&&(f7Ctl(c)==='auto_rules'||f7Ctl(c)==='auto_ai'))M=f7AutoMM(c,raw,U);
    M=M||{};
    /* Sculpt Spells: when the card did not say, protect every hero in the area (up to the limit) */
    let sculpt=null;if(f7SculptOk(c,i0,S)){const A=U.area?f3AreaHits(c,i0,U.area):null,n=f7SculptN(i0,U.lv);sculpt=(M.sculpt||(A?A.heroes:[])).slice(0,n)}
    const mm=[];if(M.k)mm.push(M.k);if(M.emp)mm.push('Empowered Spell');
    if(!mm.length&&!sculpt)return cast.apply(this,arguments);
    if(mm.length){if(!f7Sorc(c))return 'Only sorcerers can use Metamagic.';const kn=f7Known(c);const miss=mm.find(k=>!kn.includes(k));if(miss)return 'You do not know '+miss+'.';
      const e=f7MMErr(c,raw,U,M);if(e)return e}
    const cost=f7Cost(c,raw,U,M),lvUsed=U.lv||f3Lv(c,i0);
    if(M.k==='Twinned Spell'){const ch=f7TwinChoices(c,raw,U);if(!ch.some(o=>o.id===M.twin))return 'The second target for Twinned Spell is not in range.'}
    F7.cast={name:i0.name,k:M.k||'',height:M.k==='Heightened Spell'?M.height:null,careful:M.k==='Careful Spell'?(M.careful||[]):[],sculpt:sculpt||[]};F7.emp=M.emp?f7Cha(c):0;F7.empUsed=0;
    let r,twin='';
    try{
      r=cast.apply(this,arguments);
      if(!r&&mm.length){const F=dmFeat(c);F.sp=f7SP(c)-cost;
        if(M.k==='Twinned Spell'&&c.combat){const pc=cb.pc,keep={act:pc.act,bonus:pc.bonus,bonusSpell:pc.bonusSpell,leveledAction:pc.leveledAction},conc=cb.conc,inv=cb.fx.invis4;
          Object.assign(pc,{act:false,bonus:false,bonusSpell:false,leveledAction:false});cb.conc=null;if(inv)delete cb.fx.invis4;F7.twinning=true;
          const ally=S.tgt==='ally';try{F3.opt=Object.assign({},opt0,{lv:lvUsed,aids:ally?[M.twin]:opt0.aids});twin=cast.call(this,c,raw,ally?[]:[M.twin])}finally{F7.twinning=false;F3.opt=null;Object.assign(pc,keep);if(conc)cb.conc=conc;if(inv&&c.combat)cb.fx.invis4=inv}
          if(twin){F.sp+=cost;cbLog(c,'Twinned Spell could not reach the second target ('+twin+'); the sorcery points are refunded.')}}
      }
    }finally{F7.cast=null;F7.emp=0}
    if(r)return r;
    if(mm.length&&c.combat){const F=dmFeat(c),txt={'Careful Spell':'chosen allies succeed on the save','Distant Spell':'double range','Empowered Spell':F7.empUsed?F7.empUsed+' damage di'+(F7.empUsed>1?'ce':'e')+' rerolled':'no die low enough to reroll','Extended Spell':'twice the duration','Heightened Spell':'disadvantage on the first save','Quickened Spell':'cast as a bonus action','Subtle Spell':'no words or gestures','Twinned Spell':twin?'the second target was out of reach':'a second target'};
      if(M.k==='Extended Spell'){fxSync(c);const R=fxRecs(c.state),k=R.conc&&cb.conc&&cb.conc.spell===i0.name?'conc':i0.name==='Mirror Image'?'mirror':'';if(k&&R[k]&&R[k].left!=null){R[k].left*=2;R[k].max=(R[k].max||R[k].left/2)*2}
        if(i0.name==='Spiritual Weapon'){const z=(cb.map.zones||[]).find(z=>z.k==='sweapon'&&z.by===f3Me(c));if(z)z.left*=2}}
      cbLog(c,'Metamagic: '+mm.map(k=>k+' ('+txt[k]+')').join(' + ')+' · '+cost+' sorcery point'+(cost>1?'s':'')+', '+F.sp+'/'+f7SPMax(c)+' left.');
      cbEv(c,'Metamagic: '+mm.join(' + ')+' on '+i0.name)}
    if(sculpt&&sculpt.length&&c.combat)cbEv(c,'Sculpt Spells protected '+sculpt.map(id=>f3HeroName(c,id)).join(', '));
    if(pbCb(c)){pbSyncAll(c)}
    return r};
})();

/* ---------- Arcane Recovery: a choice after a short rest ---------- */
function f7ArcBudget(c){return Math.ceil(f2Lv(c)/2)}
function f7ArcWhy(c){const F=dmFeat(c),st=c.state;if(!f7Wiz(c))return 'Only wizards.';if(c.combat)return 'Not during a fight.';if(!F.arcane)return 'Already used today (it comes back after a long rest).';
  if(!st.arcOpen)return 'Only right after a short rest (until your next fight or rest).';if(!((st.slots&&st.slots.used)||(st.slots2&&st.slots2.used)||(st.slots3&&st.slots3.used)))return 'No spent spell slots to recover.';return ''}
function f7ArcApply(c,id,P){return f7On(c,id,()=>{const e=f7ArcWhy(c);if(e)return e;const st=c.state,n1=P[1]||0,n2=P[2]||0,n3=P[3]||0,b=f7ArcBudget(c);
  if(!n1&&!n2&&!n3)return 'Choose at least one slot.';if(n1+2*n2+3*n3>b)return 'That is '+(n1+2*n2+3*n3)+' slot levels; Arcane Recovery allows '+b+'.';
  if(n1>(st.slots?st.slots.used:0)||n2>(st.slots2?st.slots2.used:0)||n3>(st.slots3?st.slots3.used:0))return 'You have not spent that many slots.';
  if(n1)st.slots.used-=n1;if(n2)st.slots2.used-=n2;if(n3)st.slots3.used-=n3;const F=dmFeat(c);F.arcane=false;delete st.arcOpen;
  dmLog('sys',f7Name(c,id)+': Arcane Recovery regains '+[n3?n3+' 3rd-level slot'+(n3>1?'s':''):'',n2?n2+' 2nd-level slot'+(n2>1?'s':''):'',n1?n1+' 1st-level slot'+(n1>1?'s':''):''].filter(Boolean).join(' and ')+' ('+(n1+2*n2+3*n3)+' of '+b+' slot levels). It comes back after a long rest.');return ''})}
function f7ArcHTML(c,id){return f7On(c,id,()=>{const st=c.state,b=f7ArcBudget(c),P=F7.arcPick||{1:0,2:0,3:0},u1=st.slots?st.slots.used:0,u2=st.slots2?st.slots2.used:0,u3=st.slots3?st.slots3.used:0,tot=(P[1]||0)+2*(P[2]||0)+3*(P[3]||0),why=f7ArcWhy(c);
  const row=(k,lbl,used)=>used?'<div class="f7row"><span>'+lbl+' spent: '+used+'</span><span class="f7step"><button type="button" class="btn sm" data-act="popxf7arc" data-k="'+k+'" data-v="-1" aria-label="One fewer '+lbl+'"'+((P[k]||0)<=0?' disabled':'')+'>−</button><b class="pxnum">'+(P[k]||0)+'</b><button type="button" class="btn sm" data-act="popxf7arc" data-k="'+k+'" data-v="1" aria-label="One more '+lbl+'"'+((P[k]||0)>=used||tot+(+k)>b?' disabled':'')+'>+</button></span></div>':'';
  return '<div class="ddtext f7pop"><p><b>'+esc(f7Name(c,id))+'</b> may recover spent slots with a combined level of up to <b>'+b+'</b> (half the wizard level, rounded up; never above 5th level). Once per day.</p>'+(why?'<p class="warn">'+esc(why)+'</p>':row(1,'1st-level slots',u1)+row(2,'2nd-level slots',u2)+row(3,'3rd-level slots',u3)+'<p class="small">Chosen: '+tot+' of '+b+' slot levels.</p>')+'<p class="small warn f7warn" role="status"></p></div>'})}
function f7ArcOpen(c,id,keep){F7.arcId=id;if(!keep)F7.arcPick={1:0,2:0,3:0};
  const b=f7On(c,id,()=>{const st=c.state,bud=f7ArcBudget(c);if(keep)return;const P=F7.arcPick;let left=bud;while(left>=3&&st.slots3&&P[3]<st.slots3.used){P[3]++;left-=3}while(left>=2&&st.slots2&&P[2]<st.slots2.used){P[2]++;left-=2}while(left>=1&&st.slots&&P[1]<st.slots.used){P[1]++;left--}});
  const why=f7On(c,id,()=>f7ArcWhy(c)),foot=why?'<button type="button" class="btn primary" data-popclose>Close</button>':'<button type="button" class="btn" data-popclose>Not now</button><button type="button" class="btn primary" data-act="popxf7arcgo">Recover</button>';
  const el=document.querySelector('#ddpop .f7arcpop');if(el){el.querySelector('#ddbody').innerHTML=f7ArcHTML(c,id);el.querySelector('.ddfoot').innerHTML=foot;return}
  popOpen({title:'Arcane Recovery',body:f7ArcHTML(c,id),foot,cls:'pxqpop f7arcpop'})}
function f7ArcIds(c){return (pbOn(c)?pbLiving(c):['_']).filter(id=>f7On(c,id,()=>f7Wiz(c)&&!!c.state.arcOpen&&!f7ArcWhy(c)&&(pbOn(c)?pbCtrl(c,id):'manual')==='manual'))}
function f7ArcNext(c){const ids=f7ArcIds(c).filter(id=>!(F7.arcSeen||[]).includes(id));if(ids.length)VIS.f7Arc=ids[0]}
(function(){
  /* after a short rest a manual wizard chooses; an auto wizard recovers at once (2nd-level slots first) */
  const rf=cbRestFeat;cbRestFeat=function(c,kind){
    const st=c.state;if(st.arcOpen)delete st.arcOpen;
    if(kind!=='long'&&f7Wiz(c)&&f7Ctl(c)==='manual'&&f2Lv(c)>=1&&!c.combat){const F=dmFeat(c),had=F.arcane;F.arcane=false;let r;try{r=rf.apply(this,arguments)}finally{F.arcane=had}
      if(had&&((st.slots&&st.slots.used)||(st.slots2&&st.slots2.used)||(st.slots3&&st.slots3.used))){st.arcOpen=true;F7.arcSeen=[];const id=f7Me(c);if(!VIS.f7Arc)VIS.f7Arc=id;r.push('Arcane Recovery: choose which spent slots to recover (once per day)')}return r}
    const r=rf.apply(this,arguments);
    if(kind==='long'){[st.slots,st.slots2,st.slots3].forEach(p=>{if(p&&p.flex){p.max-=p.flex;delete p.flex;if(p.used>p.max)p.used=p.max}})}
    return r};
  const ar=dmAfterRender;dmAfterRender=function(){const r=ar.apply(this,arguments);try{const c=DM.cur;if(!c)return r;
    (pbOn(c)?pbIds(c):['_']).forEach(id=>f7On(c,id,()=>{(c.character.features||[]).forEach(f=>{if((/^Metamagic/.test(f.name)||f.name==='Font of Magic'||f.name==='Sculpt Spells')&&f.status==='next')f.status='auto'})}));
    if(c.combat){(pbOn(c)?pbLiving(c):['_']).forEach(id=>f7On(c,id,()=>{if(c.state.arcOpen)delete c.state.arcOpen}));VIS.f7Arc=null;return r}
    if(VIS.f7Arc&&!DM.busy&&!document.querySelector('#ddpop')&&!VIS.f5Pop){const id=VIS.f7Arc;VIS.f7Arc=null;F7.arcSeen=(F7.arcSeen||[]).concat(id);if(f7On(c,id,()=>!f7ArcWhy(c)))f7ArcOpen(c,id)}}catch(e){}return r};
  const pc=popClose;popClose=function(){const was=document.querySelector('#ddpop .f7arcpop');const r=pc.apply(this,arguments);try{const c=DM.cur;if(c&&!c.combat){if(was)f7ArcNext(c);if(VIS.f7Arc)setTimeout(()=>{try{if(!document.querySelector('#ddpop'))render(false)}catch(e){}},0)}}catch(e){}return r};
})();

/* ---------- the Spells tab and the Features list ---------- */
(function(){
  const bsp=visSpellsBody;visSpellsBody=function(c){let h=bsp.apply(this,arguments);try{const id=f7Me(c);
    if(f7SPMax(c)){const kn=f7Known(c);h=visRow('f7sp','<span class="rn"><b>Sorcery points</b></span><span class="vv pxnum">'+f7SP(c)+'/'+f7SPMax(c)+'</span>','Font of Magic: as many points as your sorcerer level; all come back after a long rest. Flexible Casting turns slots into points and points into slots'+(c.combat?' (a bonus action in a fight)':'')+'.'+(kn.length?' Metamagic: '+kn.join(', ')+'.':''),'<button type="button" class="btn sm" data-act="popxf7flexopen" data-id="'+esc(id)+'">Flexible Casting</button>')+h}
    if(f7Wiz(c)){const F=dmFeat(c),w=f7ArcWhy(c);h=visRow('f7arc','<span class="rn"><b>Arcane Recovery</b></span><span class="vv">'+(F.arcane?'ready':'used today')+'</span>','After a short rest, once per day: recover spent slots with a combined level up to '+f7ArcBudget(c)+'.'+(w&&F.arcane?' ('+w+')':''),'<button type="button" class="btn sm" data-act="popxf7arcopen" data-id="'+esc(id)+'"'+(w?' disabled':'')+'>Recover slots</button>')+h}
  }catch(e){}return h};
  const bl=f2List;f2List=function(c){const L=bl.apply(this,arguments),cb=c.combat,pc=cb.pc,can=cbCanAct(c);
    const add=(k,name,cost,uses,sub,why)=>L.push({k,name,cost,uses,sub,why:can?why:(why||'You cannot act right now')});
    const info=(name,cost,uses,sub)=>L.push({k:'',name,cost,uses,sub,why:'',info:true});
    if(f7SPMax(c)){const sp=f7SP(c);add('flex','Flexible Casting','Bonus action',sp+'/'+f7SPMax(c)+' points','Turn a slot into sorcery points, or points into a slot.',pc.bonus?'Bonus action already used':'');
      const kn=f7Known(c);if(kn.length)info('Metamagic: '+kn.map(k=>k.replace(' Spell','')).join(', '),'With a spell',sp+' points','Choose it on the spell card when you cast.')}
    if(f7Sculptor(c))info('Sculpt Spells','With a spell','','Area evocation spells: up to 1 + the spell’s level creatures you pick succeed on the save and take no damage instead of half.');
    if(f7Wiz(c))info('Arcane Recovery','After a short rest',dmFeat(c).arcane?'ready':'used today','Recover spent slots with a combined level up to '+f7ArcBudget(c)+'.');
    return L};
  const bu=f2Use;f2Use=function(c,k,ds){if(k==='flex'){if(ds&&ds.v)return f7Flex(c,ds.v);if(!c.combat||!cbCanAct(c))return 'You cannot act right now.';popClose({now:true});f7FlexOpen(c,f7Me(c));return ''}return bu.apply(this,arguments)};
})();

/* ---------- Auto with rules / Auto with AI ---------- */
function f7AutoMM(c,raw,U){
  if(!f7Sorc(c)||f2Lv(c)<3||f3Trivial(c))return null;const os=f7Opts(c,raw,U),sp=f7SP(c),has=k=>os.find(o=>o.k===k&&o.cost<=sp);
  const tw=has('Twinned Spell');if(tw&&(U.targets||[]).length===1){const ch=f7TwinChoices(c,raw,U).map(o=>cbFoe(c,o.id)).filter(Boolean).sort((a,b)=>a.hp-b.hp);if(ch.length)return {k:'Twinned Spell',twin:ch[0].id}}
  const A=U.area?f3AreaHits(c,f3Info(raw,U.lv),U.area):null;if(A&&A.heroes.length&&has('Careful Spell'))return {k:'Careful Spell',careful:A.heroes.slice(0,f7Cha(c))};
  const i=f3Info(raw,U.lv);if(has('Empowered Spell')&&(U.lv||i.l)>0)return {emp:true};
  return null;
}
(function(){
  /* Flexible Casting: with no slot left in a real fight, make one (the bonus action) */
  const ar=pbAutoRules;pbAutoRules=function(c){const cb=c.combat;
    if(cb&&cbCanAct(c)&&f7SPMax(c)&&!cb.pc.bonus&&!f3Trivial(c)&&f3SlotsLeft(c)===0){const v=!f7FlexWhy(c,'p3')?'p3':!f7FlexWhy(c,'p2')?'p2':!f7FlexWhy(c,'p1')?'p1':'';if(v)f2Do(c,'flex',{v})}
    return ar.apply(this,arguments)};
  /* evocation wizards: allies they can protect do not count against an area spell's spot */
  const ba=f3BestArea;f3BestArea=function(c,raw,lv){const i=f3Info(raw,lv),S=f3S(i.name);if(!f7SculptOk(c,i,S))return ba.apply(this,arguments);
    const M=c.combat.map;if(!M||!S.area)return null;let best=null;const n=f7SculptN(i,lv);
    const cands=S.area.o==='self'?F3_DIRS.map(d=>({dir:d})):(()=>{const o=[],P=mapTok(c,'pc');for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){if(mapDist(P,{x,y,alt:0})<=(S.rg||60))o.push({pt:{x,y}})}return o})();
    cands.forEach(a=>{const A=f3AreaHits(c,i,a);if(A.err)return;const k=A.foes.filter(f=>!cbHelpless(f)).length,h=Math.max(0,A.heroes.length-n);if(!best||k-h*3>best.score)best={a,n:k,heroes:h,score:k-h*3,foes:A.foes,sculpted:Math.min(n,A.heroes.length)}});
    return best};
  const po=pbOptions;pbOptions=function(c){let out=po.apply(this,arguments);const cb=c.combat;
    if(f7SPMax(c)&&!cb.pc.bonus){const add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};
      ['p1','p2','p3','s1','s2','s3'].forEach(v=>{if(!f7FlexWhy(c,v))add([{t:'f2',k:'flex',v}],'Flexible Casting (bonus action): '+{p1:'2 sorcery points → a 1st-level slot',p2:'3 sorcery points → a 2nd-level slot',p3:'5 sorcery points → a 3rd-level slot',s1:'a 1st-level slot → 1 sorcery point',s2:'a 2nd-level slot → 2 sorcery points',s3:'a 3rd-level slot → 3 sorcery points'}[v])});
      out=out.slice(0,32);out.forEach((o,k)=>{o.id='A'+(k+1)})}
    return out};
  /* feature steps with a value (the conversion) */
  const ex=pbExec;pbExec=function(c,plan){if(!plan||!(plan.steps||[]).some(s=>s.t==='f2'&&s.k==='flex'))return ex.apply(this,arguments);
    for(const s of plan.steps){if(!c.combat||c.state.death.dead||!cbCanAct(c))break;if(s.t==='f2'&&s.k==='flex'){f2Do(c,'flex',{v:s.v});continue}ex.call(this,c,{steps:[s]})}};
})();
HELP.pbauto.h+='<p><b>Sorcerers and wizards (Auto with rules and Auto with AI)</b>:</p><ul><li>With no spell slot left in a real fight, a sorcerer turns sorcery points into the highest slot it can (bonus action).</li><li>Metamagic, in this order: Twinned Spell on a one-target spell when a second enemy is in range; Careful Spell when an area spell would catch an ally; otherwise Empowered Spell on a leveled damage spell. Never in trivial fights, and only with enough points.</li><li>An evocation wizard protects every ally in an evocation area with Sculpt Spells (up to the limit), so such allies do not stop an area spell.</li><li>Auto wizards use Arcane Recovery right after a short rest (2nd-level slots first).</li><li>Auto with AI also gets Flexible Casting in its list.</li></ul>';

/* ---------- the Dungeon Master is told ---------- */
function f7DMText(c){const ids=pbOn(c)?pbLiving(c):['_'],L=[];ids.forEach(id=>f7On(c,id,()=>{const nm=f7Name(c,id);
  if(f7SPMax(c))L.push(nm+': '+f7SP(c)+'/'+f7SPMax(c)+' sorcery points'+(f7Known(c).length?', Metamagic '+f7Known(c).join(', '):''));
  if(f7Wiz(c))L.push(nm+': Arcane Recovery '+(dmFeat(c).arcane?'available after a short rest':'used today')+(f7Sculptor(c)?', Sculpt Spells':''));
  if(c.character.dragonAncestor)L.push(nm+': dragon ancestor '+c.character.dragonAncestor)}));
  return L.length?'\nSORCERER AND WIZARD FEATURES (tracked by the app): '+L.join('; '):''}
(function(){
  const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);const x=f7DMText(c);if(!x)return t;return (t?t:'')+x};
  const ds=dmStateText;dmStateText=function(st){let t=ds.apply(this,arguments);try{const c=DM.cur;if(c&&c.state===st&&!c.combat)t+=f7DMText(c)}catch(e){}return t};
})();

/* ---------- Draconic Bloodline: the dragon ancestor ---------- */
function f7Anc(ch){return ch.dragonAncestor||''}
function f7AncFeat(ch,a){const d=DRAGON[a];const f=(ch.features||[]).find(x=>x.name==='Dragon Ancestor'||/^Dragon Ancestor/.test(x.name));const txt='Your ancestor is a '+a.toLowerCase()+' dragon ('+d[0]+' damage, used by later sorcerer features). You speak Draconic, and your proficiency bonus is doubled on Charisma checks with dragons.';
  if(f){f.name='Dragon Ancestor: '+a;f.text=txt}else{ch.features=ch.features||[];ch.features.push({source:'Class',name:'Dragon Ancestor: '+a,text:txt})}}
(function(){
  /* level-up: a sorcerer made before this version picks an ancestor at the next level */
  const lc=lvChoices;lvChoices=function(c,id,L,picks){const out=lc.apply(this,arguments);try{pbWith(c,id,()=>{const ch=c.character;if(lvCls(ch)==='sorcerer'&&!f7Anc(ch))out.unshift({key:'anc',title:'Dragon ancestor',help:'Your Draconic Bloodline comes from one kind of dragon. It sets a damage type for later sorcerer features.',n:1,opts:Object.keys(DRAGON).map(k=>({v:k,label:k+' dragon',sub:DRAGON[k][0]+' damage'}))})})}catch(e){}return out};
  const ap=lvApply;lvApply=function(c,id,L,plan){const r=ap.apply(this,arguments);try{pbWith(c,id,()=>{const ch=c.character,P=plan&&plan.picks||{};if(P.anc&&P.anc[0]&&DRAGON[P.anc[0]]){ch.dragonAncestor=P.anc[0];f7AncFeat(ch,P.anc[0])}
    (ch.features||[]).forEach(f=>{if(/^Metamagic/.test(f.name)||f.name==='Font of Magic'||f.name==='Sculpt Spells')f.status='auto'})})}catch(e){}return r};
  const aa=lvAuto;lvAuto=function(c,id,L){const p=aa.apply(this,arguments)||{};try{pbWith(c,id,()=>{const ch=c.character;if(lvCls(ch)==='sorcerer'&&!f7Anc(ch)&&!p.anc)p.anc=['Red']})}catch(e){}return p};
})();
/* the "Bonus" chip strip floats over the bottom of the log panel: hide it while an action card is open, so it never covers the card's buttons */
(function(){const bl=pxCbLogHTML;pxCbLogHTML=function(c){let h=bl.apply(this,arguments);const U=DM.cui||{};if(U.mode&&h.indexOf('class="f2chips"')>=0)h=h.replace(/<div class="f2chips"[^]*?<\/button><\/div>(?=<\/section>)/,'');return h}})();
