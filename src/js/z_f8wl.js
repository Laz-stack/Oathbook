/* ===== LEVELING part 3b: Warlock features, levels 1 to 3 (Fiend patron), and Disciple of Life (Life cleric) =====
   Pact Magic (slots back on a short rest, all the same level) was already in place; this file adds:
   Dark One's Blessing at every level, the Eldritch Invocations that work in fights, the Pact Boons, and Disciple of Life. The app rolls every die. */
const F8={agon:0,rb:true,ds:false,disc:0};
const F8_PACT_FORMS=['Battleaxe','Flail','Greataxe','Greatsword','Longsword','Mace','Maul','Morningstar','Rapier','Scimitar','Shortsword','Spear','Trident','War pick','Warhammer'];
/* what each invocation does in the app (our own words) and its status */
Object.assign(LV_INV,{
 'Agonizing Blast':['Your Eldritch Blast adds your Charisma modifier to its damage.','auto','Eldritch Blast cantrip',LV_INV['Agonizing Blast'][3]],
 'Armor of Shadows':['Put Mage Armor on yourself whenever you like, with no spell slot (an action in a fight).','auto','',null],
 'Eldritch Spear':['Your Eldritch Blast reaches 300 ft.','auto','Eldritch Blast cantrip',LV_INV['Eldritch Spear'][3]],
 'Fiendish Vigor':['Cast False Life on yourself whenever you like, with no spell slot: 1d4 + 4 temporary hit points (an action in a fight).','auto','',null],
 'Repelling Blast':['When your Eldritch Blast hits, you can push the target 10 ft straight away from you.','auto','Eldritch Blast cantrip',LV_INV['Repelling Blast'][3]],
 'Devil\'s Sight':['You see normally in darkness, even magical darkness, up to 120 ft. In fights: the Darkness spell does not blind you.','auto','',null],
 'Thief of Five Fates':['Cast Bane once with a warlock spell slot; then not again until a long rest.','auto','',null],
 'Mask of Many Faces':['Cast Disguise Self whenever you like, with no spell slot (tell the Dungeon Master).','listed','',null],
 'Book of Ancient Secrets':['Write ritual spells into your Book of Shadows. Not yet in the app: it needs swapping an invocation at level 3, which the app does not offer yet.','next','Pact of the Tome',()=>false],
 'Voice of the Chain Master':['Talk to your familiar and use its senses. Not yet in the app: it needs swapping an invocation at level 3 and a familiar token.','next','Pact of the Chain',()=>false]});
LV_PACTB.blade=['Pact of the Blade','Summon a pact weapon in any melee form you like (an action in a fight). You are proficient with it, and it counts as magical.','auto'];
LV_PACTB.chain=['Pact of the Chain','You learn Find Familiar (a ritual). The familiar is told to the Dungeon Master; it has no token in fights yet.','listed'];
LV_PACTB.tome[2]='auto';
function f8Wl(c){return cbCls(c)==='Warlock'}
function f8Inv(c,n){return f2Has(c,'Eldritch Invocation: '+n)}
function f8Me(c){return pbOn(c)?pbCurMount(c):'_'}
function f8On(c,id,fn){return id==='_'||!pbOn(c)?fn():pbWith(c,id,fn)}
function f8Name(c,id){return id==='_'||!pbOn(c)?(c.character.name||'You'):pbName(c,id)}
function f8Ctl(c){if(c.combat&&c.combat.tctl)return c.combat.tctl;return pbOn(c)?pbCtrl(c,f8Me(c)):'manual'}

/* ---------- Eldritch Blast: Agonizing Blast, Eldritch Spear, Repelling Blast ---------- */
(function(){
  const sr=cbSpellRange;cbSpellRange=function(info){const r=sr.apply(this,arguments),c=DM.cur;if(info&&info.name==='Eldritch Blast'&&c&&f8Wl(c)&&f8Inv(c,'Eldritch Spear'))return Math.max(r,300);return r};
  const fs=f3S;f3S=function(name){const S=fs.apply(this,arguments),c=DM.cur;if(f3Base(name)==='Eldritch Blast'&&c&&c.character&&f8Wl(c)&&f8Inv(c,'Eldritch Spear')&&S&&S.rg!=null)return Object.assign({},S,{rg:300});return S};
  const rl=cbRoll;cbRoll=function(expr,crit,opt){const d=rl.apply(this,arguments);if(F8.agon&&String(expr).replace(/\s+/g,'')==='1d10'){const a=F8.agon;F8.agon=0;return {total:d.total+a,text:d.text+' + '+a+' Agonizing Blast'}}return d};
  const core=cbCastCore;cbCastCore=function(c,raw,tids){
    const i=dmSpellInfo(raw);if(!c||!c.combat||i.name!=='Eldritch Blast'||!f8Wl(c))return core.apply(this,arguments);
    const rb=f8Inv(c,'Repelling Blast')&&F8.rb!==false;F8.agon=f8Inv(c,'Agonizing Blast')?cbMod(c,'cha'):0;F2.hit=null;let r;
    try{r=core.apply(this,arguments)}finally{F8.agon=0}
    if(!r&&rb&&c.combat){const H=F2.hit,f=H&&cbFoe(c,H.fid);if(H&&H.hit&&f&&cbActive(f)){const m=f2Push(c,f,10);cbLog(c,'Repelling Blast: '+f.name+(m?' is pushed '+m+' ft straight away from you (now at '+mapName(f.x,f.y)+').':' cannot be pushed (something blocks it).'))}}
    return r};
  /* the card: a switch for Repelling Blast */
  const ph=f3PanelHTML;f3PanelHTML=function(c){let h=ph.apply(this,arguments);const U=DM.cui;if(!U||!U.spell||f3Base(U.spell)!=='Eldritch Blast'||!f8Wl(c)||!f8Inv(c,'Repelling Blast'))return h;
    const on=U.rb!==false,x='<div class="chips" role="group" aria-label="Repelling Blast"><button type="button" class="chip" data-act="popxf8rb" aria-pressed="'+on+'">Repelling Blast: push 10 ft on a hit</button></div>';
    return h.replace('<div class="chips"><button type="button" class="btn primary" data-act="cbgo"',x+'<div class="chips"><button type="button" class="btn primary" data-act="cbgo"')};
  const ui=cbUi;cbUi=function(a,ds){const c=DM.cur,U=DM.cui||{};if(c&&c.combat&&a==='cbgo'&&U.mode==='spell'){F8.rb=U.rb!==false;try{return ui.apply(this,arguments)}finally{F8.rb=true}}return ui.apply(this,arguments)};
})();

/* ---------- Devil's Sight: magical darkness does not blind the warlock ---------- */
function f8DS(c){return f8Wl(c)&&f8Inv(c,'Devil\'s Sight')}
(function(){
  const inf=f3InFog;f3InFog=function(c,p){if(F8.ds)return !!f3ZoneAt(c.combat.map,p.x,p.y,'fog');return inf.apply(this,arguments)};
  const am=cbPcAtkMods;cbPcAtkMods=function(c){const m=am.apply(this,arguments);if(c.combat&&f8DS(c)){const i=m.dis.indexOf('you cannot see it (darkness)');if(i>=0)m.dis.splice(i,1)}return m};
  const ap=cbMapFoeAtkPick;cbMapFoeAtkPick=function(c){const r=ap.apply(this,arguments);if(r&&!r.err&&c.combat&&f8DS(c)){const i=r.adv.indexOf('you cannot see it (darkness)');if(i>=0)r.adv.splice(i,1)}return r};
  const se=cbSpellEx;cbSpellEx=function(c){if(c&&c.combat&&f8DS(c)){F8.ds=true;try{return se.apply(this,arguments)}finally{F8.ds=false}}return se.apply(this,arguments)};
  const mc=f4MistyCheck;f4MistyCheck=function(c){if(c&&c.combat&&f8DS(c)){F8.ds=true;try{return mc.apply(this,arguments)}finally{F8.ds=false}}return mc.apply(this,arguments)};
})();

/* ---------- at-will invocations: Armor of Shadows, Fiendish Vigor ---------- */
function f8AosWhy(c){if(!f8Inv(c,'Armor of Shadows'))return 'Not available.';if(cbWornArmor(c))return 'Mage Armor only works without armor.';if(c.state.mageArmor)return 'Mage Armor is already on.';
  if(c.combat){if(!cbCanAct(c))return 'You cannot act right now.';if(c.combat.pc.act)return 'Action already used.'}return ''}
function f8Aos(c){const e=f8AosWhy(c);if(e)return e;const st=c.state,cb=c.combat;st.mageArmor=true;const t='Armor of Shadows'+(cb?' (action)':'')+': you put Mage Armor on yourself, no spell slot needed. AC '+cbAC(c)+' (13 + Dexterity) for 8 hours while you wear no armor.';
  if(cb){cb.pc.act=true;cbLog(c,t);cbEv(c,'Armor of Shadows (Mage Armor)')}else dmLog('sys',t);fxSync(c);return ''}
function f8VigWhy(c){if(!f8Inv(c,'Fiendish Vigor'))return 'Not available.';if(c.combat){if(!cbCanAct(c))return 'You cannot act right now.';if(c.combat.pc.act)return 'Action already used.'}if(c.state.hp<=0)return 'You are down.';return ''}
function f8Vig(c){const e=f8VigWhy(c);if(e)return e;const st=c.state,cb=c.combat,d=cbRoll('1d4+4',false),was=st.temp;let t='Fiendish Vigor'+(cb?' (action)':'')+': False Life with no spell slot, '+d.text+' = '+d.total+' temporary HP';
  if(d.total>was){st.temp=d.total;t+=' (you now have '+d.total+').'}else t+=', but you already have '+was+' (temporary HP do not add up), so nothing changes.';
  if(cb){cb.pc.act=true;cbLog(c,t);cbEv(c,'Fiendish Vigor ('+st.temp+' temporary HP)')}else dmLog('roll',t);return ''}

/* ---------- Pact of the Blade: summon the pact weapon ---------- */
function f8Pact(c){return c.character.pact||''}
function f8PactAtk(c){return (c.character.attacks||[]).find(a=>a.pact)}
function f8SumWhy(c){if(f8Pact(c)!=='blade')return 'Needs Pact of the Blade.';if(c.combat){if(!cbCanAct(c))return 'You cannot act right now.';if(c.combat.pc.act)return 'Action already used.'}return ''}
function f8Summon(c,form){
  const e=f8SumWhy(c);if(e)return e;const k=String(form||'').toLowerCase(),w=WEAP[k];if(!w||w.rng!=='M'||!F8_PACT_FORMS.map(x=>x.toLowerCase()).includes(k))return 'Choose a melee weapon form.';
  const ch=c.character,F=ch.abilityScores,am=/finesse/.test(w.props)?Math.max(F.str.modifier,F.dex.modifier):F.str.modifier,pb=ch.proficiencyBonus||2;
  ch.attacks=(ch.attacks||[]).filter(a=>!a.pact);const name=pcCap(k)+' (pact)';
  ch.attacks.push({name,attackBonus:am+pb,damage:w.die+(am?sg(am):'')+' '+w.dtype,pact:true,form:k});
  const t='Pact of the Blade'+(c.combat?' (action)':'')+': your pact weapon appears in your hand as a '+pcCap(k).toLowerCase()+' (attack '+sg(am+pb)+', '+w.die+(am?sg(am):'')+' '+w.dtype+', magical, proficient).';
  if(c.combat){c.combat.pc.act=true;cbLog(c,t);cbEv(c,'Summoned a pact weapon ('+pcCap(k)+')')}else dmLog('sys',t);return ''}
function f8Dismiss(c){const ch=c.character;if(!f8PactAtk(c))return 'No pact weapon.';ch.attacks=ch.attacks.filter(a=>!a.pact);const t='You dismiss your pact weapon.';if(c.combat)cbLog(c,t);else dmLog('sys',t);return ''}
(function(){
  /* the pact weapon uses the weapon's own properties, counts as magical, and is always proficient */
  const bw=cbWeapon;cbWeapon=function(c,name){const o=bw.apply(this,arguments);if(!o)return o;const a=(c.character.attacks||[]).find(x=>x.name===name);if(a&&a.pact&&WEAP[a.form]){const p=WEAP[a.form].props;o.finesse=/finesse/.test(p);o.light=/light/.test(p);o.twoH=/two-handed/.test(p);o.heavy=/heavy/.test(p);o.ranged=false;o.magic=true;o.pact=true}return o};
})();

/* ---------- Thief of Five Fates: Bane once per long rest with a warlock slot ---------- */
function f8T5(c){return f8Wl(c)&&f8Inv(c,'Thief of Five Fates')}
function f8FixSheet(c){const ch=c.character,sp=ch.spellcasting;if(!sp||ch.f8v===1)return;ch.f8v=1;
  if(f8T5(c)&&!(sp.firstLevelSpells||[]).some(s=>s.name==='Bane'))(sp.firstLevelSpells=sp.firstLevelSpells||[]).push({name:'Bane',prepared:true,extra:true,inv:'Thief of Five Fates'});
  (ch.features||[]).forEach(f=>{const n=f.name.replace(/^Eldritch Invocation: /,'');if(/^Eldritch Invocation: /.test(f.name)&&LV_INV[n]){f.status=LV_INV[n][1];f.text=LV_INV[n][0]}
    Object.keys(LV_PACTB).forEach(k=>{if(f.name===LV_PACTB[k][0]){f.status=LV_PACTB[k][2];f.text=LV_PACTB[k][1]}});if(f.name==='Disciple of Life')f.status='auto'})}
(function(){
  const ck=cbCastCheck;cbCastCheck=function(c,raw){const r=ck.apply(this,arguments);if(r.err||!c.combat)return r;const i=dmSpellInfo(raw);
    if(i.name==='Bane'&&f8T5(c)&&dmFeat(c).t5f===false)return {err:'Thief of Five Fates: Bane is used until your next long rest.'};return r};
  const cast=cbCast;cbCast=function(c,raw){const i=dmSpellInfo(raw),t5=c&&c.combat&&i.name==='Bane'&&f8T5(c);const r=cast.apply(this,arguments);if(!r&&t5&&c.combat){dmFeat(c).t5f=false;cbLog(c,'Thief of Five Fates: Bane is used until your next long rest.')}return r};
  const rf=cbRestFeat;cbRestFeat=function(c,kind){const r=rf.apply(this,arguments);if(kind==='long'&&f8Wl(c))dmFeat(c).t5f=true;return r};
  /* sheets made before this version: statuses, texts and the Bane entry */
  const ar=dmAfterRender;dmAfterRender=function(){const r=ar.apply(this,arguments);try{const c=DM.cur;if(c)(pbOn(c)?pbIds(c):['_']).forEach(id=>f8On(c,id,()=>f8FixSheet(c)))}catch(e){}return r};
  const ap=lvApply;lvApply=function(c,id,L,plan){const r=ap.apply(this,arguments);try{f8On(c,id,()=>{delete c.character.f8v;f8FixSheet(c)})}catch(e){}return r};
})();

/* ---------- Disciple of Life: healing spells of 1st level or higher heal 2 + the spell's level more ---------- */
function f8Disc(c){return cbCls(c)==='Cleric'&&(c.character.features||[]).some(f=>f.name==='Disciple of Life'||/Divine Domain: Life/.test(f.name))}
(function(){
  const go=(n,fn)=>{F8.disc=n;try{return fn()}finally{F8.disc=0}};
  const lvOf=(c,i)=>F3.lv||f3Lv(c,i)||i.l;
  const core=cbCastCore;cbCastCore=function(c,raw){const i=dmSpellInfo(raw),a=arguments,t=this;if(c&&c.combat&&i.k==='heal'&&i.l>0&&f8Disc(c))return go(2+lvOf(c,i),()=>core.apply(t,a));return core.apply(this,arguments)};
  const ha=pbHealAlly;pbHealAlly=function(c,raw){const i=dmSpellInfo(raw),a=arguments,t=this;if(c&&c.combat&&i.k==='heal'&&i.l>0&&f8Disc(c))return go(2+lvOf(c,i),()=>ha.apply(t,a));return ha.apply(this,arguments)};
  const pn=pcCastNow;pcCastNow=function(c,o){const i=dmSpellInfo(o.raw),a=arguments,t=this;if(i.k==='heal'&&o.lv>0&&!o.ritual&&pbWith(c,o.id,()=>f8Disc(c)))return go(2+o.lv,()=>pn.apply(t,a));return pn.apply(this,arguments)};
  /* the first dice roll of the spell is the healing roll */
  const rl=cbRoll;cbRoll=function(expr,crit,opt){const d=rl.apply(this,arguments);if(F8.disc&&/^\d+d\d+$/.test(String(expr).replace(/\s+/g,''))){const a=F8.disc;F8.disc=0;return {total:d.total+a,text:d.text+' + '+a+' Disciple of Life'}}return d};
})();

/* ---------- popups, the Spells tab and the Features list ---------- */
function f8BladeHTML(c,id){return f8On(c,id,()=>{const cur=f8PactAtk(c),why=f8SumWhy(c);
  return '<div class="ddtext f8pop"><p><b>'+esc(f8Name(c,id))+'</b> · '+(cur?'pact weapon now: <b>'+esc(cur.name)+'</b>':'no pact weapon out')+'</p><p class="small muted">'+(c.combat?'Summoning takes your action.':'Outside a fight it takes no action.')+' It replaces any pact weapon you have out.</p>'+(why?'<p class="warn">'+esc(why)+'</p>':'')+
    '<div class="chips" role="group" aria-label="Weapon form">'+F8_PACT_FORMS.map(n=>{const w=WEAP[n.toLowerCase()];return '<button type="button" class="chip" data-act="popxf8form" data-v="'+esc(n)+'"'+(why?' disabled':'')+'>'+esc(n)+' <span class="muted">'+(w?w.die+' '+w.dtype:'')+'</span></button>'}).join('')+'</div>'+
    (cur?'<div class="chips"><button type="button" class="btn sm" data-act="popxf8dis">Dismiss it</button></div>':'')+'</div>'})}
function f8BladeOpen(c,id){F8.bladeId=id;const el=document.querySelector('#ddpop .f8bladepop');if(el){el.querySelector('#ddbody').innerHTML=f8BladeHTML(c,id);return}popOpen({title:'Pact weapon',body:f8BladeHTML(c,id),foot:'',cls:'pxqpop f8bladepop'})}
(function(){
  const px=pxsAct;pxsAct=function(a,ds){const c=DM.cur;if(!c||a.indexOf('popxf8')!==0)return px.apply(this,arguments);const id=ds.id||F8.bladeId||f8Me(c);
    switch(a){
      case 'popxf8rb':{const U=DM.cui||{};U.rb=U.rb===false;render(false);return}
      case 'popxf8blade':f8BladeOpen(c,id);return;
      case 'popxf8form':{const e=f8On(c,F8.bladeId||id,()=>f8Summon(c,ds.v));if(e)DM.err=e;else popClose({now:true});if(pbOn(c))pbSyncAll(c);dmSave();render(false);return}
      case 'popxf8dis':{f8On(c,F8.bladeId||id,()=>f8Dismiss(c));popClose({now:true});dmSave();render(false);return}
      case 'popxf8aos':{const e=f8On(c,id,()=>f8Aos(c));if(e)DM.err=e;if(pbOn(c))pbSyncAll(c);dmSave();render(false);return}
      case 'popxf8vig':{const e=f8On(c,id,()=>f8Vig(c));if(e)DM.err=e;if(pbOn(c))pbSyncAll(c);dmSave();render(false);return}
    }return px.apply(this,arguments)};
  const bsp=visSpellsBody;visSpellsBody=function(c){let h=bsp.apply(this,arguments);try{if(!f8Wl(c))return h;const id=f8Me(c),rows=[];
    if(f8Inv(c,'Armor of Shadows')){const w=f8AosWhy(c);rows.push(visRow('f8aos','<span class="rn"><b>Armor of Shadows</b></span><span class="vv">'+(c.state.mageArmor?'on':'at will')+'</span>','Mage Armor on yourself with no slot'+(c.combat?' (action)':'')+'.'+(w?' ('+w+')':''),'<button type="button" class="btn sm" data-act="popxf8aos" data-id="'+esc(id)+'"'+(w?' disabled':'')+'>Put it on</button>'))}
    if(f8Inv(c,'Fiendish Vigor')){const w=f8VigWhy(c);rows.push(visRow('f8vig','<span class="rn"><b>Fiendish Vigor</b></span><span class="vv">at will</span>','False Life with no slot: 1d4 + 4 temporary HP'+(c.combat?' (action)':'')+'.'+(w?' ('+w+')':''),'<button type="button" class="btn sm" data-act="popxf8vig" data-id="'+esc(id)+'"'+(w?' disabled':'')+'>Cast it</button>'))}
    if(f8Pact(c)==='blade'){const a=f8PactAtk(c),w=f8SumWhy(c);rows.push(visRow('f8blade','<span class="rn"><b>Pact weapon</b></span><span class="vv">'+(a?esc(a.name):'not out')+'</span>','Pact of the Blade: summon your pact weapon in any melee form'+(c.combat?' (action)':'')+'. You are proficient with it and it is magical.','<button type="button" class="btn sm" data-act="popxf8blade" data-id="'+esc(id)+'"'+(w?' disabled':'')+'>Summon</button>'))}
    if(f8T5(c))rows.push(visRow('f8t5','<span class="rn"><b>Thief of Five Fates</b></span><span class="vv">'+(dmFeat(c).t5f===false?'used':'ready')+'</span>','Bane once with a warlock slot, then not again until a long rest. It is in your 1st-level spells.',''));
    return rows.join('')+h}catch(e){return h}};
  const bl=f2List;f2List=function(c){const L=bl.apply(this,arguments),cb=c.combat,can=cbCanAct(c);if(!f8Wl(c))return L;
    const add=(k,name,cost,uses,sub,why)=>L.push({k,name,cost,uses,sub,why:can?why:(why||'You cannot act right now')});
    const info=(name,cost,uses,sub)=>L.push({k:'',name,cost,uses,sub,why:'',info:true});
    if(f8Inv(c,'Armor of Shadows'))add('aos','Armor of Shadows','Action','at will','Mage Armor on yourself, no slot.',f8AosWhy(c));
    if(f8Inv(c,'Fiendish Vigor'))add('vig','Fiendish Vigor','Action','at will','False Life on yourself, no slot: 1d4 + 4 temporary HP.',f8VigWhy(c));
    if(f8Pact(c)==='blade')add('blade','Pact of the Blade: summon','Action',f8PactAtk(c)?f8PactAtk(c).name+' out':'','Your pact weapon in any melee form.',f8SumWhy(c));
    const L2=[];if(f8Inv(c,'Agonizing Blast'))L2.push('Agonizing');if(f8Inv(c,'Eldritch Spear'))L2.push('Spear (300 ft)');if(f8Inv(c,'Repelling Blast'))L2.push('Repelling');
    if(L2.length)info('Eldritch Blast: '+L2.join(', '),'With the cantrip','','Applied by the app when you cast Eldritch Blast.');
    if(f8DS(c))info('Devil\'s Sight','Always on','','Magical darkness does not blind you (120 ft).');
    info('Dark One\'s Blessing','When you drop a foe','','Temporary HP = Charisma '+sg(cbMod(c,'cha'))+' + level '+f2Lv(c)+' = '+Math.max(1,cbMod(c,'cha')+f2Lv(c))+'.');
    return L};
  const bu=f2Use;f2Use=function(c,k,ds){
    if(k==='aos')return f8Aos(c);if(k==='vig')return f8Vig(c);
    if(k==='blade'){if(ds&&ds.v)return f8Summon(c,ds.v);if(!c.combat||!cbCanAct(c))return 'You cannot act right now.';popClose({now:true});f8BladeOpen(c,f8Me(c));return ''}
    return bu.apply(this,arguments)};
})();

/* ---------- Auto with rules / Auto with AI ---------- */
(function(){
  const near=(c,ft)=>{const P=mapTok(c,'pc');return c.combat.foes.some(f=>cbActive(f)&&f.x!=null&&mapDist(P,{x:f.x,y:f.y,alt:f.alt||0})<=ft)};
  const ar=pbAutoRules;pbAutoRules=function(c){const cb=c.combat;
    if(cb&&cbCanAct(c)&&f8Wl(c)&&!cb.pc.act&&!f3Trivial(c)&&cb.map&&!near(c,30)){if(!f8AosWhy(c))f2Do(c,'aos');else if(!f8VigWhy(c)&&!c.state.temp)f2Do(c,'vig')}
    return ar.apply(this,arguments)};
  const po=pbOptions;pbOptions=function(c){let out=po.apply(this,arguments);const cb=c.combat;if(!f8Wl(c)||cb.pc.act)return out;
    const add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};
    if(!f8AosWhy(c))add([{t:'f2',k:'aos'}],'Armor of Shadows: Mage Armor on yourself (action, no slot)');
    if(!f8VigWhy(c))add([{t:'f2',k:'vig'}],'Fiendish Vigor: 1d4 + 4 temporary HP (action, no slot)');
    if(!f8SumWhy(c)&&!f8PactAtk(c))add([{t:'f2',k:'blade',v:'Longsword'}],'Summon your pact weapon as a longsword (action)');
    out=out.slice(0,34);out.forEach((o,k)=>{o.id='A'+(k+1)});return out};
  const ex=pbExec;pbExec=function(c,plan){if(!plan||!(plan.steps||[]).some(s=>s.t==='f2'&&s.k==='blade'&&s.v))return ex.apply(this,arguments);
    for(const s of plan.steps){if(!c.combat||c.state.death.dead||!cbCanAct(c))break;if(s.t==='f2'&&s.k==='blade'&&s.v){f2Do(c,'blade',{v:s.v});continue}ex.call(this,c,{steps:[s]})}};
})();
HELP.pbauto.h+='<p><b>Warlocks (Auto with rules)</b>: Agonizing Blast, Eldritch Spear and Repelling Blast work by themselves on every Eldritch Blast (Repelling Blast always pushes). In a real fight with no enemy within 30 ft, the warlock first puts on Armor of Shadows if it has no armor, or casts Fiendish Vigor if it has no temporary HP. Auto heroes do not summon a pact weapon or cast Bane through Thief of Five Fates on their own; Auto with AI can choose to (and also Armor of Shadows and Fiendish Vigor). A summoned pact weapon is used like any other weapon.</p>';

/* ---------- the Dungeon Master is told ---------- */
function f8DMText(c){const L=[];(pbOn(c)?pbLiving(c):['_']).forEach(id=>f8On(c,id,()=>{if(!f8Wl(c))return;const nm=f8Name(c,id),inv=(c.character.features||[]).filter(f=>/^Eldritch Invocation: /.test(f.name)).map(f=>f.name.slice(21)),a=f8PactAtk(c);
  L.push(nm+': Fiend patron (Dark One\'s Blessing '+Math.max(1,cbMod(c,'cha')+f2Lv(c))+' temp HP)'+(inv.length?', invocations '+inv.join(', '):'')+(f8Pact(c)?', '+(LV_PACTB[f8Pact(c)]||[''])[0]:'')+(a?', pact weapon out: '+a.name:'')+(f8T5(c)?', Thief of Five Fates '+(dmFeat(c).t5f===false?'used':'ready'):'')+(c.state.mageArmor?', Mage Armor on':''))}));
  return L.length?'\nWARLOCK FEATURES (tracked by the app): '+L.join('; '):''}
(function(){
  const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);const x=f8DMText(c);return x?(t||'')+x:t};
  const ds=dmStateText;dmStateText=function(st){let t=ds.apply(this,arguments);try{const c=DM.cur;if(c&&c.state===st&&!c.combat)t+=f8DMText(c)}catch(e){}return t};
})();
