/* ===== PARTY PHASE C, part 3: loot, party pouch, quick commands, transfer, chemistry events, settings ===== */
/* ---------- loot proposed by the DM, checked by the app ---------- */
function pcLootFrom(c,L,src){
  if(!L||typeof L!=='object')return;
  const P=pcP(c),items=[],bad=[];
  (Array.isArray(L.items)?L.items:[]).slice(0,12).forEach(x=>{const nm=typeof x==='string'?x:x&&x.name;const it=pcItem(nm);
    let q=Math.max(1,Math.min(20,parseInt(x&&x.qty,10)||1));if(!it){if(nm)bad.push(dmClean(nm,40));return}
    if(it.kind==='ammo')q=1;
    const units=['weapon','armor','shield','potion'].includes(it.kind)&&q<=4?q:1,per=units>1?1:q;
    for(let u=0;u<units;u++)items.push({k:'i'+Date.now().toString(36)+items.length+u,name:it.name,key:it.key,kind:it.kind,gp:it.gp,qty:per,to:'',eq:false})});
  const gold=Math.max(0,Math.min(1000,parseInt(L.gold,10)||0));
  if(bad.length)dmLog('sys','Not added to the loot (not an SRD item the app knows): '+bad.join(', ')+'.');
  if(!items.length&&!gold)return;
  if(P.loot){P.loot.items=P.loot.items.concat(items);P.loot.gold+=gold;pcSplit(c,P.loot)}
  else{P.loot={from:dmClean(L.from,60),src,items,gold,split:{},t:Date.now()};pcSplit(c,P.loot)}
  dmLog('sys','Loot found'+(P.loot.from?' ('+P.loot.from+')':'')+': '+[items.map(i=>i.name+(i.qty>1?' x'+i.qty:'')).join(', '),gold?gold+' gp':''].filter(Boolean).join(', ')+'.',{pcloot:1});
  VIS.pcLootOpen=true;
}
function pcSplit(c,L){const ids=pbLiving(c),n=ids.length||1,each=Math.floor(L.gold/n);L.split={};ids.forEach(id=>L.split[id]=each)}
function pcLootLeft(c,L){const s=Object.values(L.split||{}).reduce((a,b)=>a+(+b||0),0);return L.gold-s}
function pcAssign(c,L,k,to){const it=L.items.find(x=>x.k===k);if(!it)return;it.to=to;it.eq=false;
  if(to&&to!=='pouch'&&['armor','shield','weapon'].includes(it.kind)){const p=pcPreview(c,to,it);it.eq=!!(p&&p.prof&&p.gain>0)}}
/* Suggest: simple rules, the player can change any of them */
function pcSuggest(c){
  const P=c.party,L=P.loot;if(!L)return;const ids=pbLiving(c),cap=P.captain,ch=id=>pbCS(c,id).character,st=id=>pbSt(c,id);
  const healer=ids.find(id=>['Cleric','Druid','Paladin','Bard'].includes(ch(id).class))||'';
  const load={};ids.forEach(id=>load[id]=(st(id).inv||[]).reduce((a,i)=>a+(i.qty||1),0));
  const took={};
  L.items.slice().sort((a,b)=>b.gp-a.gp).forEach(it=>{
    let pick='';
    if(it.kind==='armor'||it.kind==='shield'||it.kind==='weapon'){
      let best=null;ids.forEach(id=>{if(it.kind!=='weapon'&&took[id+it.kind])return;const p=pcPreview(c,id,it);if(!p||!p.prof||p.gain<=0)return;
        const sc=p.gain-(it.kind==='weapon'?5*(took[id+'weapon']||0):0);if(sc<=0)return;if(!best||sc>best.sc)best={id,sc}});
      pick=best?best.id:'';if(pick)took[pick+it.kind]=(took[pick+it.kind]||0)+1;
    }else if(it.kind==='potion'){const hurt=ids.filter(id=>st(id).hp<st(id).hpMax/2).sort((a,b)=>st(a).hp/st(a).hpMax-st(b).hp/st(b).hpMax)[0];pick=hurt||healer||cap}
    else if(it.kind==='ammo'){const w=/arrow/i.test(it.name)?/bow$/:/bolt/i.test(it.name)?/crossbow/:/sling/;pick=ids.find(id=>(ch(id).attacks||[]).some(a=>w.test(pcNormName(a.name))))||''}
    else if(it.kind==='tool'){pick=/thieves/i.test(it.name)?(ids.find(id=>dmProfHas(ch(id).proficiencies&&ch(id).proficiencies.tools,"Thieves' tools"))||''):(healer||ids.slice().sort((a,b)=>((ch(b).skills||{}).Medicine||{bonus:0}).bonus-((ch(a).skills||{}).Medicine||{bonus:0}).bonus)[0])}
    else if(it.kind==='focus'){const cls={Spellbook:['Wizard'],'Component pouch':['Wizard','Sorcerer','Warlock','Bard'],'Arcane focus':['Wizard','Sorcerer','Warlock'],'Holy symbol':['Cleric','Paladin'],'Druidic focus':['Druid','Ranger']}[it.name]||[];pick=ids.find(id=>cls.includes(ch(id).class))||''}
    else if(it.kind==='gem')pick='pouch';
    else{pick=ids.slice().sort((a,b)=>load[a]-load[b])[0]||'pouch'}
    pcAssign(c,L,it.k,pick||'pouch');if(pick&&pick!=='pouch')load[pick]+=it.qty;
  });
}
/* fairness of a loot split, judged against each teammate's personality (story flavor only) */
function pcTraits(c,id){const ch=pbCS(c,id).character,p=ch.personality||{},P=c.party;return [p.traits,p.ideals,p.bonds,p.flaws,P.persona&&P.persona[id]].filter(Boolean).join(' ')}
function pcFair(c,got){
  const P=c.party,cap=P.captain,ids=Object.keys(got);if(ids.length<2)return;
  const tot=ids.reduce((a,id)=>a+got[id],0);if(tot<=0)return;
  const avg=tot/ids.length,vals=ids.map(id=>got[id]),spread=(Math.max(...vals)-Math.min(...vals))/avg;
  ids.forEach(id=>{if(id===cap)return;const t=pcTraits(c,id),r=got[id]/avg,nm=pbName(c,id);
    const greedy=/greed|gold|coin|wealth|rich|money|treasure|profit|valuabl|riches|fortune/i.test(t),self=/selfless|generous|charit|shar(e|ing)|giv(e|ing)|the poor|those in need|humble|kindness|help (others|people)/i.test(t);
    let d=0,why='';
    if(greedy){if(r<0.5){d=-6;why=nm+' wanted a bigger share of the loot'}else if(r<0.85){d=-3;why=nm+' grumbled about a small share of the loot'}else if(r>1.3){d=3;why=nm+' was pleased with a generous share of the loot'}}
    else if(self){if(spread>0.9){d=-3;why=nm+' disliked how unevenly the loot was split'}else if(spread<0.3){d=2;why=nm+' approved of a fair split'}}
    else{if(r<0.4){d=-3;why=nm+' felt left out of the loot'}else if(spread<0.3&&r>=0.85){d=1;why=nm+' thought the split was fair'}}
    if(d)pcChem(c,id,cap,d,why);
  });
}
function pcLootDone(c){
  const P=c.party,L=P.loot;if(!L)return;
  const left=pcLootLeft(c,L);if(left<0){PC.msg='That is '+(-left)+' gp more than the loot holds.';pcLootOpen(c);return}
  const got={},lines={},eqs=[];pbLiving(c).forEach(id=>{got[id]=0;lines[id]=[]});
  L.items.forEach(it=>{const to=it.to&&it.to!=='pouch'&&pbMem(c,it.to)&&!pbDead(pbSt(c,it.to))?it.to:'';
    if(to){pcInvAdd(pbSt(c,to),it.name,it.qty);got[to]+=it.gp*it.qty;let t=it.name+(it.qty>1?' x'+it.qty:'');
      if(it.eq&&['armor','shield','weapon'].includes(it.kind)){const e=pcEquip(c,to,it);if(e){t+=' (equipped)';eqs.push(pbName(c,to)+' '+e)}}lines[to].push(t)}
    else{pcInvAdd({inv:P.pouch},it.name,it.qty)}});
  Object.keys(L.split||{}).forEach(id=>{const n=Math.max(0,parseInt(L.split[id],10)||0);if(!n||!pbMem(c,id)||pbDead(pbSt(c,id)))return;pbSt(c,id).gp=(pbSt(c,id).gp||0)+n;got[id]+=n;lines[id].push(n+' gp')});
  const restGp=Math.max(0,pcLootLeft(c,L));P.pouchGp+=restGp;
  const pouch=L.items.filter(it=>!(it.to&&it.to!=='pouch'&&pbMem(c,it.to))).map(it=>it.name);
  dmLog('sys','Loot shared. '+Object.keys(lines).filter(id=>lines[id].length).map(id=>pbName(c,id)+': '+lines[id].join(', ')).join('. ')+(pouch.length||restGp?'. Party pouch: '+pouch.concat(restGp?[restGp+' gp']:[]).join(', '):'')+'.'+(eqs.length?' '+eqs.join('; ')+'.':''),{pcloot:2});
  P.loot=null;PC.msg='';pcFair(c,got);
  popClose({now:true});dmSave();render(false);
}
function pcLootHTML(c){
  const P=c.party,L=P.loot,ids=pbLiving(c),sel=PC.sel&&L.items.find(i=>i.k===PC.sel)?PC.sel:'';
  let h='<div class="pcloot">'+(PC.msg?'<p class="warn pcmsg" role="alert">'+esc(PC.msg)+'</p>':'')+
    '<p class="small">'+(L.from?'From '+esc(L.from)+'. ':'')+'Tap an item, then tap who gets it. Items you leave unassigned go to the party pouch.</p>';
  h+='<div class="pcwho" role="group" aria-label="Give the selected item to">'+ids.map(id=>'<button type="button" class="pcwb hc'+pbIdx(c,id)+'" data-act="popxpcto" data-id="'+esc(id)+'"'+(sel?'':' disabled')+'>'+pbAv(c,id)+'<span>'+esc(pbName(c,id))+'</span></button>').join('')+
    '<button type="button" class="pcwb pouch" data-act="popxpcto" data-id="pouch"'+(sel?'':' disabled')+'><span class="pxav pcbag">'+pxIco('bag')+'</span><span>Pouch</span></button></div>';
  h+='<ul class="pcitems">'+L.items.map(it=>{const to=it.to&&it.to!=='pouch'?it.to:'',p=to?pcPreview(c,to,it):null;
    return '<li class="pcit'+(it.k===sel?' sel':'')+'"><button type="button" class="pcib" data-act="popxpcsel" data-k="'+it.k+'" aria-pressed="'+(it.k===sel)+'"><span class="pcin"><b>'+esc(it.name)+(it.qty>1?' x'+it.qty:'')+'</b><span class="pxsmall">'+esc(pcKindName(it))+' · '+pcGp(it.gp*it.qty)+'</span></span>'+
      '<span class="pcto">'+(to?pbAv(c,to)+'<span>'+esc(pbName(c,to))+'</span>':'<span class="pxsmall">'+(it.to==='pouch'?'Pouch':'Not assigned')+'</span>')+'</span></button>'+
      (p?'<div class="pcprev'+(p.prof?'':' np')+'"><span>'+esc(p.text)+'</span>'+(p.gain!==0||p.prof?'<button type="button" class="btn sm pceq" data-act="popxpceq" data-k="'+it.k+'" aria-pressed="'+!!it.eq+'">'+(it.eq?pxIco('check')+'<span>Equip now</span>':'<span>Equip now?</span>')+'</button>':'')+'</div>':'')+'</li>'}).join('')+'</ul>';
  if(L.gold){const left=pcLootLeft(c,L);
    h+='<div class="pcgold"><div class="pcgh"><b>Gold: <span class="pxnum">'+L.gold+'</span> gp</b><button type="button" class="btn sm" data-act="popxpceven">Split evenly</button></div>'+
      ids.map(id=>'<label class="pcgr">'+pbAv(c,id)+'<span>'+esc(pbName(c,id))+'</span><input type="number" inputmode="numeric" min="0" max="'+L.gold+'" step="1" data-pcg="'+esc(id)+'" value="'+(+L.split[id]||0)+'" aria-label="Gold for '+esc(pbName(c,id))+'"><span class="pxsmall">gp</span></label>').join('')+
      '<p class="small pcgl2" id="pcgleft">'+pcLeftText(left)+'</p></div>'}
  return h+'</div>';
}
function pcLeftText(left){return left>0?left+' gp left over goes to the party pouch.':left<0?'<span class="warn">'+(-left)+' gp more than the loot holds.</span>':'All the gold is shared out.'}
function pcGp(v){return v>=1?Math.round(v)+' gp':v>=0.1?Math.round(v*10)+' sp':Math.max(1,Math.round(v*100))+' cp'}
function pcKindName(it){return {weapon:(WEAP[it.key]?WEAP[it.key].cat+' '+(WEAP[it.key].rng==='R'?'ranged':'melee')+' weapon':'weapon'),armor:(ARMOR[it.key]?ARMOR[it.key].kind+' armor':'armor'),shield:'shield (+2 AC)',potion:/heal/i.test(it.name)?'potion, heals '+(pcItemHeal(it.name)||''):'potion',ammo:'ammunition',tool:'tool',focus:'spellcasting focus',gem:'treasure',gear:'gear'}[it.kind]||'gear'}
function pcLootOpen(c){
  const P=c.party;if(!P.loot)return;
  const el=document.querySelector('#ddpop .pclootpop');
  if(el){const b=el.querySelector('#ddbody'),y=b?b.scrollTop:0;if(b){b.innerHTML=pcLootHTML(c);b.scrollTop=y}return}
  popOpen({title:'Loot to share',body:pcLootHTML(c),foot:'<button type="button" class="btn" data-act="popxpcsuggest">'+pxIco('star')+'<span>Suggest</span></button><button type="button" class="btn primary" data-act="popxpcdone">Done</button>',cls:'pxvpop pclootpop'});
}
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.pcg)return;const c=DM.cur,L=c&&c.party&&c.party.loot;if(!L)return;
  L.split[t.dataset.pcg]=Math.max(0,parseInt(t.value,10)||0);const p=document.getElementById('pcgleft');if(p)p.innerHTML=pcLeftText(pcLootLeft(c,L))});

/* ---------- quick commands for one member (outside fights) ---------- */
function pcMemOpen(c,id){PC.mem=id;PC.view='main';PC.item='';PC.msg='';pcMemRender(c,true)}
function pcMemRender(c,fresh){
  const id=PC.mem;if(!pbMem(c,id))return;
  const el=document.querySelector('#ddpop .pcmempop');
  if(el&&!fresh){const b=el.querySelector('#ddbody');if(b){b.innerHTML=pcMemHTML(c,id);b.scrollTop=0}const t=el.querySelector('#ddt');if(t)t.textContent=pbName(c,id);return}
  popOpen({title:pbName(c,id),body:pcMemHTML(c,id),cls:'pxvpop pcmempop'});
}
function pcBack(){return '<button type="button" class="btn sm pcback" data-act="popxpcview" data-v="main">'+pxIco('left')+'<span>Back</span></button>'}
function pcMemHTML(c,id){
  const P=c.party,ch=pbCS(c,id).character,st=pbSt(c,id),nm=ch.name,cap=id===P.captain,awake=pbConscious(st),why=pcWhy(c),can=!why&&awake;
  let h='<div class="pcmem">';
  h+='<div class="pcmh">'+pbAv(c,id)+'<span><b>'+esc(nm)+'</b>'+(cap?' <span class="pycrown">'+pxIco('crown')+'<span class="sr">Captain</span></span>':'')+'<span class="pxsmall">'+esc(ch.race+' '+ch.class)+' · HP <span class="pxnum">'+st.hp+'/'+st.hpMax+'</span> · AC <span class="pxnum">'+(st.mageArmor?Math.max(st.ac,13+ch.abilityScores.dex.modifier):st.ac)+'</span>'+(st.slots?' · slots <span class="pxnum">'+(st.slots.max-st.slots.used)+'/'+st.slots.max+'</span>':'')+'</span></span></div>';
  if(PC.msg)h+='<p class="warn pcmsg" role="alert">'+esc(PC.msg)+'</p>';
  const v=PC.view;
  if(v==='main'){
    if(why)h+='<p class="small muted">'+esc(why)+'</p>';else if(!awake)h+='<p class="small muted">'+esc(nm)+' is '+(pbDead(st)?'dead':'unconscious')+' and cannot act.</p>';
    const B=(k,ico,lab,dis)=>'<button type="button" class="pccmd" data-act="popxpcview" data-v="'+k+'"'+(dis?' disabled':'')+'>'+pxIco(ico)+'<span>'+lab+'</span></button>';
    const spells=pbWith(c,id,()=>pcSpells(c).concat(pcBookRituals(c)).filter(s=>pcUtility(s.info)));
    h+='<div class="pccmds">'+B('check','eye','Check',!can)+B('cast','spark','Cast',!can||!spells.length)+B('help','rs_hand','Help',!can||pbLiving(c).filter(x=>x!==id&&pbConscious(pbSt(c,x))).length===0)+B('item','bag','Use item',!can||!st.inv.length)+(cap?'':B('say','talk','Say',!!why))+'</div>';
    h+='<h4 class="pch4">Inventory</h4><p class="pccoins"><span class="coin" aria-hidden="true"></span><b class="pxnum">'+(st.gp||0)+'</b> gp</p>';
    h+=st.inv.length?'<ul class="pcinv">'+st.inv.map(i=>'<li><span>'+esc(i.name)+(i.qty>1?' <span class="pxsmall">x'+i.qty+'</span>':'')+pcEqTag(ch,i.name)+'</span><button type="button" class="btn sm" data-act="popxpcgive" data-id="'+esc(id)+'" data-n="'+esc(i.name)+'"'+(c.combat||DM.busy?' disabled':'')+'>Transfer</button></li>').join('')+'</ul>':'<p class="small muted">Nothing in the pack.</p>';
    h+='<div class="pyacts"><button type="button" class="btn sm" data-act="popxpcsheet" data-id="'+esc(id)+'">'+pxIco('book')+'<span>Full sheet</span></button></div>';
  }else if(v==='check'){
    h+=pcBack()+'<label class="pclab">What is it for? <span class="pxsmall">(optional)</span><input type="text" id="pcwhat" maxlength="80" placeholder="for example: search the desk"></label><p class="small">Choose the skill. The Dungeon Master sets the DC and the app rolls with '+esc(nm)+'’s bonus.</p><div class="pcsk">'+
      SKILLS.map(s=>{const k=ch.skills[s[0]];return '<button type="button" class="pcskb'+(k&&k.proficient?' prof':'')+'" data-act="popxpcchk" data-v="'+esc(s[0])+'"><span>'+esc(s[0])+'</span><b class="pxnum">'+sg(k?k.bonus:0)+'</b></button>'}).join('')+'</div>';
  }else if(v==='cast'){
    const sp=pbWith(c,id,()=>pcSpells(c).concat(pcBookRituals(c)).filter(s=>pcUtility(s.info)));
    h+=pcBack()+'<p class="small">Utility and healing spells. The app spends '+esc(nm)+'’s own spell slot.</p><ul class="pcsp">'+sp.map(s=>{const slot=st.slots&&st.slots.used<st.slots.max,rit=pbWith(c,id,()=>pcRitualOk(c,s.name))||s.book,need=s.info.k==='heal'||s.info.fx==='mageArmor';
      return '<li><span><b>'+esc(s.name)+'</b><span class="pxsmall">'+(s.lv?'1st level':'cantrip')+(s.info.k==='heal'?' · heals '+esc(s.info.d)+' + modifier':'')+(rit?' · ritual':'')+'</span></span><span class="pcspb">'+
        (s.book?'':'<button type="button" class="btn sm" data-act="popxpccast" data-v="'+esc(s.raw)+'"'+(s.lv&&!slot?' disabled':'')+'>'+(need?'Cast on…':'Cast')+'</button>')+(rit&&s.lv?'<button type="button" class="btn sm" data-act="popxpccast" data-v="'+esc(s.raw)+'" data-r="1">Ritual</button>':'')+'</span></li>'}).join('')+'</ul>';
  }else if(v==='target'){
    const o=PC.item;h+=pcBack()+'<p class="small">Who should '+esc(nm)+' '+(o.kind==='cast'?'cast '+esc(dmSpellInfo(o.raw).name)+' on':'give the '+esc(o.item)+' to')+'?</p><div class="pxqps">'+
      pbLiving(c).map(x=>{const s=pbSt(c,x);return '<button type="button" class="pxqp" data-act="popxpctgt" data-id="'+esc(x)+'"><b>'+esc(pbName(c,x))+(x===id?' (self)':'')+'</b><span>'+(s.hp===0?'Down':s.hp+'/'+s.hpMax+' HP')+'</span></button>'}).join('')+'</div>';
  }else if(v==='help'){
    h+=pcBack()+'<p class="small">The Help action: the ally you choose has advantage on their next ability check.</p><div class="pxqps">'+pbLiving(c).filter(x=>x!==id&&pbConscious(pbSt(c,x))).map(x=>'<button type="button" class="pxqp" data-act="popxpchelp" data-id="'+esc(x)+'"><b>'+esc(pbName(c,x))+'</b><span>'+esc(pbCS(c,x).character.class)+'</span></button>').join('')+'</div>';
  }else if(v==='item'){
    h+=pcBack()+'<label class="pclab">What for? <span class="pxsmall">(optional, for items without a fixed effect)</span><input type="text" id="pcwhat" maxlength="80" placeholder="for example: tie the rope to the tree"></label><ul class="pcinv">'+st.inv.map(i=>{const heal=pcItemHeal(i.name);
      return '<li><span>'+esc(i.name)+(i.qty>1?' <span class="pxsmall">x'+i.qty+'</span>':'')+(heal?'<span class="pxsmall"> · heals '+heal+'</span>':'')+'</span><button type="button" class="btn sm" data-act="popxpcuse" data-n="'+esc(i.name)+'">'+(heal?'Use on…':'Use')+'</button></li>'}).join('')+'</ul>';
  }else if(v==='say'){
    h+=pcBack()+'<label class="pclab">What do you say to '+esc(nm)+'?<textarea id="pcsay" maxlength="400" rows="3"></textarea></label><div class="pxnbtns"><button type="button" class="btn primary" data-act="popxpcsay">'+pxIco('send')+'<span>Say it</span></button></div>'+
      (pcDlg(c)==='off'?'<p class="small muted">Teammate dialogue is Off in Settings, so '+esc(nm)+' answers in the narration without spoken lines.</p>':'');
  }
  return h+'</div>';
}
function pcEqTag(ch,name){const k=pcNormName(name),w=pcWorn(ch);if(w.armor===k||(k==='shield'&&w.shield))return ' <span class="pctag">worn</span>';if((ch.attacks||[]).some(a=>pcNormName(a.name)===k)&&WEAP[k])return ' <span class="pctag">ready</span>';return ''}
/* moves one item from a member (or the pouch) to a member (or the pouch) */
function pcTransfer(c,from,to,name){
  const P=pcP(c),src=from==='pouch'?{inv:P.pouch}:pbSt(c,from),dst=to==='pouch'?{inv:P.pouch}:pbSt(c,to);
  const it=dmFindItem(src,name);if(!it||!dst||from===to)return false;const real=it.name;
  pcInvTake(src,real,1);pcInvAdd(dst,real,1);
  const un=from==='pouch'?'':pcUnequip(c,from,real);
  dmLog('sys',(from==='pouch'?'From the party pouch: ':pbName(c,from)+' gives ')+(from==='pouch'?real+' goes to '+(to==='pouch'?'the pouch':pbName(c,to)):'a '+real+' to '+(to==='pouch'?'the party pouch':pbName(c,to)))+(un?' ('+pbName(c,from)+' '+un+')':'')+'.');
  return true;
}
function pcOrderText(c,id,t){return id===c.party.captain?t.me:pbName(c,id)+', '+t.you}
function pcSendFrom(c,text){popClose({now:true});PC.mem=null;dmSend(text)}

/* ---------- the Party panel: tap a member for commands, the pouch, group check ---------- */
(function(){
  const bt=pyTabHTML;
  pyTabHTML=function(c){
    let h=bt.apply(this,arguments);if(!pbOn(c))return h;
    const P=pcP(c);
    if(!c.combat)h=h.replace(/data-act="popxpysheet"/g,'data-act="popxpcmem"').replace(/\. Open the sheet"/g,'. Open quick commands"');
    h=h.replace('Teammates travel with you and fight beside you. They do not speak yet.',c.combat?'In a fight, tap a hero to see their sheet.':'Tap a hero for quick commands: Check, Cast, Help, Use item'+(pbIds(c).length>1?', Say':'')+'. You can also type orders, like “Mira, check the door”.');
    HELP.pccmd={t:'Party commands',h:'<p><b>Tap a hero</b> to give a quick command: <b>Check</b> (choose a skill; the Dungeon Master sets the DC), <b>Cast</b> (a utility or healing spell, using that hero’s own slot), <b>Help</b> (the 5E Help action: an ally gets advantage on their next check), <b>Use item</b> and <b>Say</b>.</p><p><b>Typed orders</b>: write things like “Mira, check the door” or “Bram, stand guard while Mira picks the lock”. Up to three orders in one message. The app checks each order and rolls with that hero’s own bonus. If an order is unclear, you get a short question.</p><p><b>Group check</b>: everyone rolls the same skill; the group succeeds if at least half succeed.</p><p><b>Party pouch</b>: loot nobody took. Give it to someone at any time.</p>'};
    let x='';
    if(!c.combat){
      x+='<section class="pcpanel" aria-label="Party actions"><div class="pbctlh"><h4>Party actions</h4>'+helpBtn('pccmd','Party commands')+'</div><div class="pyacts">'+
        '<button type="button" class="btn sm" data-act="popxpcgroup"'+(pcCanCmd(c)?'':' disabled')+'>'+pxIco('party')+'<span>Group check</span></button>'+
        (P.loot?'<button type="button" class="btn sm primary" data-act="popxpcloot">'+pxIco('chest')+'<span>Share the loot</span></button>':'')+'</div>'+
        (pcWhy(c)&&!P.loot?'<p class="small muted">'+esc(pcWhy(c))+'</p>':'')+'</section>';
      x+='<section class="pcpouch" aria-label="Party pouch"><div class="pbctlh"><h4>Party pouch</h4></div>'+
        (P.pouch.length||P.pouchGp?'<ul class="pcinv">'+P.pouch.map(i=>'<li><span>'+esc(i.name)+(i.qty>1?' <span class="pxsmall">x'+i.qty+'</span>':'')+'</span><button type="button" class="btn sm" data-act="popxpcgive" data-id="pouch" data-n="'+esc(i.name)+'"'+(DM.busy?' disabled':'')+'>Give</button></li>').join('')+
          (P.pouchGp?'<li><span><span class="coin" aria-hidden="true"></span> <b class="pxnum">'+P.pouchGp+'</b> gp</span><button type="button" class="btn sm" data-act="popxpcpgold">Share evenly</button></li>':'')+'</ul>':'<p class="small muted">Empty. Loot that nobody takes goes here.</p>')+'</section>';
    }
    const at=h.indexOf('<section class="pbctls"');
    return at<0?h+x:h.slice(0,at)+x+h.slice(at);
  };
  /* the party story popup lists recent chemistry changes with their reasons (no numbers) */
  const bs=pyPlayStory;
  pyPlayStory=function(c){
    bs.apply(this,arguments);
    try{const P=pcP(c),L=P.chemLog.filter(x=>x.d).slice(-8).reverse(),b=document.querySelector('#ddpop .pyread');if(!b)return;
      b.insertAdjacentHTML('beforeend','<h3 class="pxh3">Recent changes</h3>'+(L.length?'<ul class="pylist pcchem">'+L.map(x=>'<li><b>'+esc(pbName(c,x.a))+' &amp; '+esc(pbName(c,x.b))+'</b> <span class="pcd '+(x.d>0?'up':'down')+'">'+(x.d>0?'▲ warmer':'▼ cooler')+'</span>'+(x.to?' · now <b>'+esc(x.to)+'</b>':'')+'<br>'+esc(x.why)+' <span class="pxsmall">(day '+x.day+')</span></li>').join('')+'</ul>':'<p class="small muted">No changes yet. Fights, rescues, loot and big story moments change how the heroes feel about each other.</p>'))}catch(e){}
  };
  /* the captain's own Inventory tab: Transfer buttons */
  const bi=visInvBody;
  visInvBody=function(c){
    if(!pbOn(c)||c.combat)return bi.apply(this,arguments);
    const st=c.state,id=c.party.captain;
    return '<div class="coins"><span class="coin" aria-hidden="true"></span><b>'+st.gp+'</b> gp</div>'+(st.inv.length?st.inv.map(i=>visRow('inv:'+i.name,'<span class="rn">'+esc(i.name)+'</span><span class="vv">'+(i.qty>1?'x'+i.qty:'')+'</span>',esc(visItemInfo(c,i.name))+(i.qty>1?' You have '+i.qty+'.':''),'<button type="button" class="btn sm" data-act="popxpcgive" data-id="'+esc(id)+'" data-n="'+esc(i.name)+'"'+(DM.busy?' disabled':'')+'>Transfer</button>')).join(''):'<p class="small muted">Your pack is empty.</p>');
  };
  /* Settings: teammate dialogue (per campaign) */
  const bp=pxSetRows;
  pxSetRows=function(){let h=bp.apply(this,arguments);const c=DM.cur;
    if(c&&pbOn(c)&&S.view==='play'&&DM.screen==='play'){
h+=pxsRow('Teammate dialogue',navSeg('popxpcdlg',PC_DLG,pcDlg(c)),'This campaign only. Off: teammates never speak (least AI use). Light: at most one short line per message. Full: up to two, plus one per round in fights.')}
    return h};
})();

/* ---------- chemistry events: fighting together and rescues ---------- */
(function(){
  const bf=pbFinish;
  pbFinish=function(c,why){
    const cb=c.combat;
    if(!cb||!pbOn(c)||why==='dead')return bf.apply(this,arguments);
    const fought=Object.keys(cb.hs||{}),down=fought.filter(id=>{const s=pbSt(c,id);return s&&s.hp===0&&!s.death.stable&&!s.death.dead}),n0=c.log.length;
    const r=bf.apply(this,arguments);
    try{
      if(!c.pbWipe){
        down.forEach(id=>{const s=pbSt(c,id);if(pbDead(s)||!(s.death.stable||s.hp>0))return;const nm=pbName(c,id);
          const ln=c.log.slice(n0).map(e=>e.text).find(t=>new RegExp('^(.+) tends '+nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+':').test(t));
          const hn=ln&&ln.match(/^(.+?) tends /)[1],hid=hn&&pcFind(c,hn,false);if(hid&&hid!==id)pcChem(c,hid,id,6,pbName(c,hid)+' tended '+nm+'’s wounds after the fight')});
        if(why==='victory'||why==='escaped'||why==='peace'){const alive=fought.filter(id=>!pbDead(pbSt(c,id)));
          for(let i=0;i<alive.length;i++)for(let j=i+1;j<alive.length;j++)pcChem(c,alive[i],alive[j],3,'they fought side by side')}
      }
    }catch(e){console.error(e)}
    return r;
  };
  const bh=pbHealAlly;
  pbHealAlly=function(c,raw,to){const me=c.combat&&c.combat.mount,ts=pbSt(c,to),was=ts?ts.hp:1;const r=bh.apply(this,arguments);
    try{if(!r&&me&&to!==me&&was===0&&ts.hp>0)pcChem(c,me,to,6,pbName(c,me)+' healed '+pbName(c,to)+' when they were down')}catch(e){}return r};
  const bl=pbLayOnHands;
  pbLayOnHands=function(c,to){const me=c.combat&&c.combat.mount,ts=to?pbSt(c,to):null,was=ts?ts.hp:1;const r=bl.apply(this,arguments);
    try{if(!r&&ts&&me&&to!==me&&was===0&&ts.hp>0)pcChem(c,me,to,6,pbName(c,me)+' laid hands on '+pbName(c,to)+' when they were down')}catch(e){}return r};
})();

/* ---------- the chat: a loot card while loot waits; the loot popup opens by itself ---------- */
(function(){
  const bp=dmPlayHTML;
  dmPlayHTML=function(){let h=bp.apply(this,arguments);const c=DM.cur;
    if(!pbOn(c)||c.combat||!c.party.loot)return h;const L=c.party.loot;
    const card='<div class="dme pxnote pcln" role="group" aria-label="Loot to share"><div class="pxnoteh">'+pxIco('chest')+'<b>Loot to share: '+L.items.length+' item'+(L.items.length===1?'':'s')+(L.gold?', '+L.gold+' gp':'')+'</b></div><div class="pxnbtns"><button type="button" class="btn primary" data-act="popxpcloot">Share the loot</button></div></div>';
    const at=h.indexOf('</div><button type="button" class="pxnewpill"');return at<0?h:h.slice(0,at)+card+h.slice(at)};
  const ba=dmAfterRender;
  dmAfterRender=function(){const r=ba.apply(this,arguments);
    try{const c=DM.cur;if(pbOn(c)&&VIS.pcLootOpen&&c.party.loot&&!c.combat&&!DM.busy&&!document.querySelector('#ddpop')&&DM.screen==='play'){VIS.pcLootOpen=false;pcLootOpen(c)}}catch(e){console.error(e)}
    return r};
})();

/* ---------- actions ---------- */
(function(){
  const base=pxsAct;
  pxsAct=function(a,ds){
    if(a.indexOf('popxpc')!==0)return base.apply(this,arguments);
    const c=DM.cur;if(!c||!pbOn(c))return;const P=pcP(c),id=PC.mem;
    switch(a){
      case 'popxpcdlg':if(PC_DLG.some(x=>x[0]===ds.v)){c.settings.tdlg=ds.v;dmSave();render(false)}return;
      case 'popxpcmem':if(c.combat){pxsAct('popxpysheet',ds);return}pcMemOpen(c,ds.id);return;
      case 'popxpcsheet':{const m=pyMembers(c).find(x=>x.id===ds.id);if(m)pySheet(m.character,m.choices,m.state);return}
      case 'popxpcview':PC.view=ds.v;PC.msg='';pcMemRender(c);return;
      case 'popxpcchk':{if(!pcCanCmd(c))return;const w=(document.getElementById('pcwhat')||{}).value||'',what=dmClean(w,80);
        const an=/^[AEIOU]/.test(ds.v)?'an ':'a ';pcSendFrom(c,pcOrderText(c,id,{me:'I make '+an+ds.v+' check'+(what?': '+what:'')+'.',you:'make '+an+ds.v+' check'+(what?': '+what:'')+'.'}));return}
      case 'popxpccast':{if(!pcCanCmd(c))return;const raw=ds.v,i=dmSpellInfo(raw),ritual=!!ds.r;
        if(i.k==='heal'||i.fx==='mageArmor'){PC.item={kind:'cast',raw,ritual};PC.view='target';pcMemRender(c);return}
        pcDoCast(c,id,raw,'',ritual);return}
      case 'popxpctgt':{const o=PC.item;if(!o)return;if(o.kind==='cast')pcDoCast(c,id,o.raw,ds.id,o.ritual);else pcDoUse(c,id,o.item,ds.id);return}
      case 'popxpchelp':{if(!pcCanCmd(c))return;const r=pcHelpNow(c,{id,to:ds.id});dmLog('sys',r.text,{hero:id});popClose({now:true});dmSave();render(false);return}
      case 'popxpcuse':{if(!pcCanCmd(c))return;if(pcItemHeal(ds.n)){PC.item={kind:'item',item:ds.n};PC.view='target';pcMemRender(c);return}pcDoUse(c,id,ds.n,'');return}
      case 'popxpcsay':{const t=dmClean((document.getElementById('pcsay')||{}).value||'',400);if(!t||DM.busy||c.pending)return;pcSendFrom(c,'To '+pbName(c,id)+': "'+t.replace(/"/g,'”')+'"');return}
      case 'popxpcgive':{if(c.combat||DM.busy)return;const from=ds.id;if(from!=='pouch'&&!pbMem(c,from))return;
        PC.give={from,n:ds.n,back:!!document.querySelector('#ddpop .pcmempop')&&PC.mem===from};pcGivePop(c);return}
      case 'popxpcgiveto':{const g=PC.give;if(!g||!g.n)return;if(pcTransfer(c,g.from,ds.id,g.n)){dmSave();PC.give=null;if(g.back){pcMemOpen(c,g.from)}else popClose({now:true});render(false)}return}
      case 'popxpcpgold':{const ids=pbLiving(c),n=ids.length;if(!n||!P.pouchGp)return;const each=Math.floor(P.pouchGp/n);if(!each)return;ids.forEach(x=>pbSt(c,x).gp=(pbSt(c,x).gp||0)+each);P.pouchGp-=each*n;dmLog('sys','Gold from the party pouch: '+each+' gp each.');dmSave();render(false);return}
      case 'popxpcgroup':{if(!pcCanCmd(c))return;pcGroupPop(c);return}
      case 'popxpcgsk':{if(!pcCanCmd(c))return;const w=dmClean((document.getElementById('pcwhat')||{}).value||'',80);popClose({now:true});dmSend('Everyone, make a group '+ds.v+' check'+(w?': '+w:'')+'.');return}
      case 'popxpcoffer':{const q=c.pending;if(!q||!q.offer||DM.busy)return;const w=q.offer.who;if(!pbMem(c,w)||!pbConscious(pbSt(c,w)))return;dmLog('sys',pbName(c,w)+' takes the roll instead.');q.who=w;delete q.offer;dmSave();render(false);return}
      case 'popxpcloot':PC.msg='';pcLootOpen(c);return;
      case 'popxpcsel':{if(!P.loot)return;PC.sel=ds.k;pcLootOpen(c);return}
      case 'popxpcto':{const L=P.loot;if(!L||!PC.sel)return;pcAssign(c,L,PC.sel,ds.id);const nx=L.items.find(i=>!i.to&&i.k!==PC.sel);PC.sel=nx?nx.k:'';pcLootOpen(c);return}
      case 'popxpceq':{const L=P.loot,it=L&&L.items.find(i=>i.k===ds.k);if(!it)return;it.eq=!it.eq;pcLootOpen(c);return}
      case 'popxpceven':{const L=P.loot;if(!L)return;pcSplit(c,L);pcLootOpen(c);return}
      case 'popxpcsuggest':{const L=P.loot;if(!L)return;L.items.forEach(i=>{i.to='';i.eq=false});pcSuggest(c);PC.sel='';pcLootOpen(c);return}
      case 'popxpcdone':pcLootDone(c);return;
    }
  };
})();
function pcDoCast(c,id,raw,to,ritual){
  const s=pbWith(c,id,()=>pcSpells(c).concat(pcBookRituals(c)).find(x=>x.raw===raw));if(!s)return;
  const chk=pcCheckOrder(c,{member:pbName(c,id),action:'cast',spell:s.name,target:to?pbName(c,to):''});
  if(chk.err){PC.msg=chk.err;PC.view='main';pcMemRender(c);return}
  if(ritual)chk.ritual=true;
  const r=pcCastNow(c,chk);popClose({now:true});PC.mem=null;
  dmLog('sys',r.text,{hero:id,pcord:1});
  if(r.narr){c.suggestions=[];dmAsk({type:'event',text:'The player had '+pbName(c,id)+' cast '+s.name+(to&&to!==id?' on '+pbName(c,to):'')+' outside combat. The app already handled it: '+r.text+' Narrate the effect briefly and what the party notices.'});return}
  dmSave();render(false);
}
function pcDoUse(c,id,name,to){
  const r=pcUseNow(c,{id,item:name,to:to||id,text:dmClean((document.getElementById('pcwhat')||{}).value||'',80)});
  popClose({now:true});PC.mem=null;
  if(r.narr){dmSend(pcOrderText(c,id,{me:'I use the '+name+(r.text.match(/\((.*)\)\.$/)?': '+r.text.match(/\((.*)\)\.$/)[1]:'')+'.',you:'use your '+name+(r.text.match(/\((.*)\)\.$/)?': '+r.text.match(/\((.*)\)\.$/)[1]:'')+'.'}));return}
  dmLog('sys',r.text,{hero:id,pcord:1});dmSave();render(false);
}
function pcGivePop(c){
  const g=PC.give,from=g.from;
  popOpen({title:'Transfer: '+g.n,cls:'pxvpop pcgivepop',body:'<div class="pcmem"><p class="small">'+(from==='pouch'?'From the party pouch. ':esc(pbName(c,from))+' gives one '+esc(g.n)+'. ')+'Who gets it?</p><div class="pxqps">'+
    pbLiving(c).filter(x=>x!==from).map(x=>'<button type="button" class="pxqp" data-act="popxpcgiveto" data-id="'+esc(x)+'"><b>'+esc(pbName(c,x))+'</b><span>'+esc(pbCS(c,x).character.class)+'</span></button>').join('')+
    (from==='pouch'?'':'<button type="button" class="pxqp" data-act="popxpcgiveto" data-id="pouch"><b>Party pouch</b><span>Shared by everyone</span></button>')+'</div></div>'});
}
function pcGroupPop(c){
  const ids=pbLiving(c).filter(id=>pbConscious(pbSt(c,id)));
  popOpen({title:'Group check',cls:'pxvpop pcmempop',body:'<div class="pcmem"><p class="small">Everyone who is awake ('+ids.length+') rolls the same skill. The group succeeds if at least half succeed.</p><label class="pclab">What is it for? <span class="pxsmall">(optional)</span><input type="text" id="pcwhat" maxlength="80" placeholder="for example: sneak past the camp"></label><div class="pcsk">'+
    SKILLS.map(s=>'<button type="button" class="pcskb" data-act="popxpcgsk" data-v="'+esc(s[0])+'"><span>'+esc(s[0])+'</span><b class="pxsmall">'+esc(ABN[s[1]].slice(0,3))+'</b></button>').join('')+'</div></div>'});
}
