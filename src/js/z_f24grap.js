/* ===== GRAPPLE, SHOVE, READY AND THE GRAPPLER FEAT (V68), SRD 5.1. The app rolls every die.
   Grapple and Shove replace one attack of the Attack action (so they work with Extra Attack): the hero's Strength (Athletics)
   against the target's Strength (Athletics) or Dexterity (Acrobatics), whichever is better for the target. Ties keep things as they are.
   Ready: an action now, a reaction later, when the chosen trigger happens. Heroes only: enemies do not grapple, shove or ready. ===== */
const F24={busy:0,chk:0,pend:[],fire:0};
const F24_SZ=['Tiny','Small','Medium','Large','Huge','Gargantuan'];
/* SRD skill totals that matter here (everyone else uses the plain ability modifier) */
const F24_SK={ape:{ath:5},gladiator:{ath:10},veteran:{ath:5},banditcaptain:{ath:4}};
const F24_MARTIAL=['Fighter','Barbarian','Monk','Paladin'];
const F24_TRIG={reach:'an enemy enters your reach',range:'an enemy comes within range',attack:'an enemy starts an attack',ally:'an ally is hurt',turn:'an enemy’s turn starts'};

/* ---------- who, where, how big ---------- */
function g24Nm(c,id){return pbCb(c)?pbName(c,id):'you'}
function g24Held(c,id){const cb=c.combat;if(!cb)return null;return cb.foes.find(f=>cbActive(f)&&f.fx.grap24&&f.fx.grap24.by===id)||null}
function g24HeroSize(c){const st=c.state;let s=st.ws?(F2_SIZE[st.ws.k]||'Medium'):(/^(halfling|gnome)/i.test(String(c.character.race||''))?'Small':'Medium');let i=F24_SZ.indexOf(s);if(c.combat&&c.combat.fx.enl)i++;return i}
function g24FoeSize(f){let i=F24_SZ.indexOf(f2Size(f));if(f.fx.reduced)i--;return i}
function g24Dist(c,f){const cb=c.combat;return cb&&cb.map?mapD(c,'pc',f.id):5}
/* the target's best way to resist: Athletics or Acrobatics (the app picks the better one for it) */
function g24FoeBest(c,f){
  const M=MON[f.key],S=F24_SK[f.key]||{};
  const o=[{ab:'str',sk:'Athletics',b:S.ath!=null?S.ath:M.ab.str},{ab:'dex',sk:'Acrobatics',b:S.acr!=null?S.acr:M.ab.dex}].map(x=>{
    const m=cbFoeCheckMods(c,f,x.ab)||{adv:[],dis:[]};const adv=(m.adv||[]).slice(),dis=(m.dis||[]).slice();
    if(f.cond.includes('poisoned'))dis.push('poisoned');if(f.cond.includes('frightened'))dis.push('frightened');
    const mode=cbMode(adv,dis);return Object.assign(x,{adv,dis,score:x.b+(mode==='adv'?5:mode==='dis'?-5:0)})});
  return o[1].score>o[0].score?o[1]:o[0];
}
function g24FoeRoll(c,f,B){
  B=B||g24FoeBest(c,f);const rr=cbD20(cbMode(B.adv,B.dis),false),tot=rr.kept+B.b;
  return {tot,B,text:f.name+'’s '+ABN[B.ab]+' ('+B.sk+'): '+(rr.dice.length>1||B.adv.length||B.dis.length?cbD20Text(rr,B.adv,B.dis):'d20 ['+rr.kept+']')+' '+sg(B.b)+' = '+tot};
}
/* the hero's Strength (Athletics) check; "need" is the total that wins (Bardic Inspiration and Guidance help only when they would) */
function g24HeroRoll(c,need){
  const r=dmDoRoll(c,{kind:'check',skill:'Athletics',ab:'str',dc:need});
  const t=String(dmRollText(r)).replace(/ vs DC -?\d+ → (SUCCESS|FAILURE).*$/,'');
  return {tot:r.total,ok:r.success,text:t.replace(/^Strength \(Athletics\)( check)?/,'Strength (Athletics)')};
}
function g24HeroBonus(c){const m=dmRollMath(c,{kind:'check',skill:'Athletics',ab:'str',dc:10});return {b:m.bonus,mode:m.mode}}
/* can this hero still swing (first attack, or one left from Extra Attack)? */
function g24AtkWhy(c){const cb=c.combat,pc=cb.pc;if(!cbCanAct(c))return 'You cannot act right now';if(!pc.act)return '';if(pc.attackAction&&pc.xa>0)return '';return pc.attackAction?'No attacks left this turn':'Action already used'}
function g24TgtWhy(c,f,k){
  if(!f||!cbActive(f))return 'Not in the fight';
  const d=g24Dist(c,f);if(d>5)return d+' ft away'+(f.alt?' ('+f.alt+' ft up)':'')+': it must be within 5 ft';
  if(g24FoeSize(f)>g24HeroSize(c)+1)return 'Too big ('+f2Size(f)+'): at most one size larger than you';
  if(k==='grapple'){if(f.fx.grap24)return 'Already grappled by '+g24Nm(c,f.fx.grap24.by);const h=g24Held(c,f2Me(c));if(h)return 'You already hold '+h.name+' (one at a time)'}
  return '';
}
function g24PushTo(c,f){
  const cb=c.combat,M=cb.map;if(!M)return null;const me=f2Tok(c,f2Me(c)),n=f18Big(f)?2:1;
  const cx=f.x+(n-1)/2,cy=f.y+(n-1)/2,dx=Math.sign(cx-me.x),dy=Math.sign(cy-me.y);if(!dx&&!dy)return null;
  const x=f.x+dx,y=f.y+dy;if(x<0||y<0||x+n-1>=M.w||y+n-1>=M.h)return null;
  for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(!mapPass(M,x+a,y+b,!!MON[f.key].fly&&(f.alt||0)>0))return null;
  if(!mapEndOk(c,f.id,x,y))return null;return {x,y};
}
/* spending one attack of the Attack action */
function g24TakeAtk(c){const pc=c.combat.pc;if(!pc.act){pc.act=true;pc.attackAction=true;pc.attackWith='';pc.xa=f11XA(c);return 'first'}pc.xa--;return 'extra'}
function g24AsAttack(c){
  const cb=c.combat;cb.rageHit=true;let t=cbEndSanctuary(c);
  if(cb.fx.hidden){const R=fxRecs(c.state);if(R.hidden)R.hidden.why='you attacked';delete cb.fx.hidden}
  if(cb.fx.invis4&&typeof f4InvisEnd==='function')f4InvisEnd(c,f3Me(c),'you attacked',true);
  return t;
}
function g24XaNote(c,how){const pc=c.combat.pc;return how==='first'&&pc.xa>0&&!f2Auto(c)?' Extra Attack: one more attack with this Attack action.':''}

/* ---------- the grapple ends ---------- */
function g24End(c,f,why,quiet){
  const G=f.fx.grap24;if(!G)return;delete f.fx.grap24;
  const FR=fxRecs(f);if(FR.c_grappled){FR.c_grappled.why=why;if(!quiet)FR.c_grappled.silent=true}
  cbDelCond(f,'grappled');
  if(G.pin){if(G.pinAdd&&!f.fx.entangled&&!f.fx.webbed&&!f.fx.sweb16){cbDelCond(f,'restrained');if(FR.c_restrained){FR.c_restrained.why='the pin ended';FR.c_restrained.silent=true}}}
  const free=()=>{const cb=c.combat,fx=cb.fx,st=c.state;
    if(fx.hold24===f.id){delete fx.hold24;const R=fxRecs(st);if(R.hold24)R.hold24.silent=true}
    if(fx.pin24===f.id){if(fx.pin24add&&!fx.sweb16)st.cond=st.cond.filter(x=>x!=='restrained');const R=fxRecs(st);if(R.c_restrained)R.c_restrained.silent=true;delete fx.pin24;delete fx.pin24add}};
  try{if(pbCb(c)&&G.by!=='_'&&c.combat.hs&&c.combat.hs[G.by])f2With(c,G.by,free);else free()}catch(e){console.error(e)}
  if(!quiet)cbLog(c,f.name+' is no longer grappled ('+why+')'+(G.pin?'; the pin ends too':'')+'.');
}
/* checked often: the grappler is down or incapacitated, or the target was moved out of reach (a push, a teleport, Levitate) */
function g24Check(c){
  const cb=c&&c.combat;if(!cb||F24.busy||F24.chk||!cb.foes.some(f=>f.fx&&f.fx.grap24))return;
  F24.chk++;
  try{cb.foes.forEach(f=>{const G=f.fx.grap24;if(!G)return;
    if(!cbActive(f)){g24End(c,f,'it is out of the fight',true);return}
    if(pbCb(c)&&G.by!=='_'&&!(cb.hs&&cb.hs[G.by])){g24End(c,f,'the grappler is gone',true);return}
    const r=f2With(c,G.by,()=>{const st=c.state;if(!f2Up(st))return 'the grappler is '+(st.hp<=0?'down':'incapacitated');if(cb.map&&mapD(c,'pc',f.id)>5)return 'moved out of reach';return ''});
    if(r)g24End(c,f,r)})}finally{F24.chk--}
}

/* ---------- Grapple, Shove, Pin, Release ---------- */
function g24Grapple(c,fid){
  const cb=c.combat,f=cbFoe(c,fid);let e=g24AtkWhy(c);if(e)return e+'.';e=g24TgtWhy(c,f,'grapple');if(e)return f?f.name+': '+e+'.':'Pick a target.';
  const how=g24TakeAtk(c);let t='';F24.busy++;
  try{
    const F=g24FoeRoll(c,f),H=g24HeroRoll(c,F.tot+1),win=H.tot>F.tot;
    t=(how==='extra'?'Extra Attack: grapple':'Grapple (replaces one attack)')+' on '+f.name+': your '+H.text+' vs '+F.text+' → '+(win?'you win. '+f.name+' is grappled (speed 0).':(H.tot===F.tot?'a tie, so the target wins: ':'the target wins: ')+f.name+' slips your grip.');
    if(win){f.fx.grap24={by:f2Me(c),r:cb.round};cbAddCond(f,'grappled');cb.fx.hold24=f.id;if(f.fall)t+=' It is flying and falls.'}
    t+=g24AsAttack(c)+g24XaNote(c,how);cbLog(c,t);cbEv(c,'Grapple on '+f.name+': '+(win?'grappled':'failed'));
  }finally{F24.busy--}
  return '';
}
function g24Shove(c,fid,mode){
  const cb=c.combat,f=cbFoe(c,fid);let e=g24AtkWhy(c);if(e)return e+'.';e=g24TgtWhy(c,f,'shove');if(e)return f?f.name+': '+e+'.':'Pick a target.';
  mode=mode==='push'?'push':'prone';
  if(mode==='prone'&&f.cond.includes('prone'))return f.name+' is already prone.';
  if(mode==='push'&&cb.map&&!g24PushTo(c,f))return 'There is no room behind '+f.name+' (a wall, a creature or the edge of the map).';
  const how=g24TakeAtk(c);let t='';F24.busy++;
  try{
    const F=g24FoeRoll(c,f),H=g24HeroRoll(c,F.tot+1),win=H.tot>F.tot;
    t=(how==='extra'?'Extra Attack: shove':'Shove (replaces one attack)')+' '+f.name+(mode==='prone'?' to knock it prone':' 5 ft away')+': your '+H.text+' vs '+F.text+' → ';
    if(!win)t+=(H.tot===F.tot?'a tie, so the target wins: ':'the target wins: ')+f.name+' keeps its footing.';
    else if(mode==='prone'){cbAddCond(f,'prone');t+='you win. '+f.name+' falls prone.'+(f.fall?' It was flying and falls.':'')}
    else{const to=g24PushTo(c,f);if(to){f.x=to.x;f.y=to.y;t+='you win. '+f.name+' is pushed 5 ft to '+mapName(f.x,f.y)+'.'}else t+='you win, but there is no room to push it.'}
    t+=g24AsAttack(c)+g24XaNote(c,how);cbLog(c,t);cbEv(c,'Shove on '+f.name+': '+(win?(mode==='prone'?'knocked prone':'pushed 5 ft'):'failed'));
  }finally{F24.busy--}
  g24Check(c);return '';
}
function g24Release(c,fid){const f=cbFoe(c,fid);if(!f||!f.fx.grap24||f.fx.grap24.by!==f2Me(c))return 'You are not holding it.';g24End(c,f,'you let go');cbEv(c,'Let go of '+f.name);return ''}
function g24Pin(c,fid){
  const cb=c.combat,pc=cb.pc,f=cbFoe(c,fid);if(!cbCanAct(c))return 'You cannot act right now.';if(!cbHasFeat(c,'Grappler'))return 'Pin needs the Grappler feat.';
  if(!f||!f.fx.grap24||f.fx.grap24.by!==f2Me(c))return 'You can pin only a creature you are grappling.';if(f.fx.grap24.pin)return f.name+' is already pinned.';if(pc.act)return 'You already used your action.';
  pc.act=true;let t='';F24.busy++;
  try{const F=g24FoeRoll(c,f),H=g24HeroRoll(c,F.tot+1),win=H.tot>F.tot;
    t='Pin (Grappler, action) on '+f.name+': your '+H.text+' vs '+F.text+' → '+(win?'you win. You and '+f.name+' are both restrained until the grapple ends.':(H.tot===F.tot?'a tie, so the target wins: ':'the target wins: ')+'it squirms free of the pin (it is still grappled).');
    if(win){const G=f.fx.grap24;G.pin=true;G.pinAdd=!f.cond.includes('restrained');cbAddCond(f,'restrained');cb.fx.pin24=f.id;cb.fx.pin24add=!c.state.cond.includes('restrained');if(cb.fx.pin24add)c.state.cond.push('restrained')}
    t+=g24AsAttack(c);cbLog(c,t);cbEv(c,'Pin on '+f.name+': '+(win?'pinned':'failed'));
  }finally{F24.busy--}
  return '';
}
/* the target's turn: it may use its action to break free */
function g24WantsOut(c,f,plan){
  const G=f.fx.grap24;if(!G)return false;if(G.pin)return true;
  const a=String((plan&&plan.action)||'').toLowerCase();if(/flee|escape|break/.test(a))return true;
  const M=MON[f.key];if(M.atk.some(x=>x.r!=='melee'))return false;
  const reach=Math.max(5,...M.atk.filter(x=>x.r==='melee').map(x=>x.reach||5));
  const ids=f3HeroIds(c);return !ids.some(id=>f2With(c,id,()=>f2Up(c.state)&&(!c.combat.map||mapD(c,'pc',f.id)<=reach)));
}
function g24Escape(c,f){
  const G=f.fx.grap24;F24.busy++;let ok=false,t='';
  try{const F=g24FoeRoll(c,f),H=f2With(c,G.by,()=>g24HeroRoll(c,F.tot));ok=F.tot>H.tot;
    t=f.name+' uses its action to break free'+(G.pin?' of the pin':'')+': '+F.text+' vs '+(pbCb(c)?pbName(c,G.by)+'’s':'your')+' '+H.text+' → '+(ok?'it wins and breaks free.':(H.tot===F.tot?'a tie, so the grappler wins: ':'the grappler wins: ')+'it is still held.');
    cbLog(c,t);if(ok){F24.busy--;try{g24End(c,f,'it broke free',true)}finally{F24.busy++}}}finally{F24.busy--}
  return ok;
}

/* ---------- Ready ---------- */
function g24RText(c,R){
  const what=R.resp==='atk'?'Attack with '+R.w:R.resp==='sp'?'Cast '+R.sname:R.dir==='near'?'Move next to the enemy':'Move away from the enemy';
  const when=R.trig==='turn'?'when '+R.tname+'’s turn starts':R.trig==='reach'?'when an enemy enters your reach ('+R.reach+' ft)':R.trig==='range'?'when an enemy comes within '+R.rg+' ft':'when '+F24_TRIG[R.trig];
  return what+' '+when;
}
function g24Resps(c){
  const cb=c.combat,out=[];
  (c.character.attacks||[]).forEach(a=>{if(a.multi)return;const w=cbWeapon(c,a.name);if(!w)return;const W=WEAP[String(w.name).toLowerCase()],rg=mapRange(W?W.props:'');
    out.push({r:'atk:'+a.name,label:'Attack with '+a.name,sub:w.ranged?'Ranged, '+(rg?rg[0]:80)+' ft':'Melee, reach '+cbWReach(w)+' ft'+(rg?' (or throw '+rg[0]+' ft)':'')})});
  if(c.character.spellcasting&&!c.state.ws)pbDamageSpells(c).filter(x=>x.i.t!=='bonus').forEach(x=>{const lv=x.i.l!=null?x.i.l:x.s.lv;
    out.push({r:'sp:'+x.s.raw,label:'Cast '+x.i.name,sub:(lv>0?(lv===1?'1st':lv===2?'2nd':'3rd')+'-level slot, spent now':'Cantrip')+' · '+cbSpellRange(x.i)+' ft · needs concentration while you wait'})});
  out.push({r:'mv:away',label:'Move away',sub:'Up to your speed, away from the enemy, without provoking'});
  out.push({r:'mv:near',label:'Move next to the enemy',sub:'Up to your speed, without provoking'});
  return out;
}
function g24RespInfo(c,r){
  const m=String(r||'').match(/^(atk|sp|mv):(.+)$/);if(!m)return null;
  if(m[1]==='atk'){const w=cbWeapon(c,m[2]);if(!w)return null;const W=WEAP[String(w.name).toLowerCase()],rg=mapRange(W?W.props:'');return {resp:'atk',w:m[2],reach:w.ranged?5:cbWReach(w),rg:w.ranged?(rg?rg[0]:80):(rg?rg[0]:cbWReach(w))}}
  if(m[1]==='sp'){const i=dmSpellInfo(m[2]);return {resp:'sp',raw:m[2],sname:i.name,reach:5,rg:cbSpellRange(i)}}
  return {resp:'mv',dir:m[2]==='near'?'near':'away',reach:5,rg:30};
}
function g24Ready(c,ds){
  const cb=c.combat,pc=cb.pc;if(!cbCanAct(c))return 'You cannot act right now.';if(pc.act)return 'You already used your action.';
  const R=g24RespInfo(c,ds.r);if(!R)return 'Pick what you will do.';const trig=F24_TRIG[ds.trig]?ds.trig:'';if(!trig)return 'Pick a trigger.';
  if(trig==='ally'&&!pbCb(c))return 'You have no allies in this fight.';
  R.trig=trig;R.r=cb.round;
  if(trig==='turn'){const f=cbFoe(c,ds.tid);if(!f||!cbActive(f))return 'Pick an enemy.';R.tid=f.id;R.tname=f.name}
  let t='';
  if(R.resp==='sp'){const chk=cbCastCheck(c,R.raw);if(chk.err)return chk.err;const info=chk.info;R.lv=info.l||0;
    if(cb.conc)t+=cbEndConc(c,'you hold a readied spell');t=' You cast it into your hands now'+cbSpendSlot(c,info)+' and hold it with concentration.'+t;cb.conc={spell:'Readied '+info.name,ready24:true}}
  pc.act=true;cb.fx.ready24=R;
  cbLog(c,'You Ready (action): '+g24RText(c,R)+'. It uses your reaction when it happens; if it does not happen before your next turn, it is lost.'+t);
  cbEv(c,'Readied: '+g24RText(c,R));return '';
}
function g24ReadyIds(c){return f3HeroIds(c).filter(id=>{const fx=f3HFx(c,id);return fx&&fx.ready24})}
function g24Lost(c,why){
  const cb=c.combat,R=cb.fx.ready24;if(!R)return;delete cb.fx.ready24;const Rc=fxRecs(c.state);if(Rc.ready24)Rc.ready24.silent=true;
  let t='Your readied action ('+g24RText(c,R)+') '+why;
  if(cb.conc&&cb.conc.ready24){cb.conc=null;t+='; the spell is gone'+(R.lv>0?' and its slot stays spent':'')}
  cbLog(c,t+'.');
}
/* a square for "move away" / "move next to it" that provokes no opportunity attack */
function g24MoveDest(c,f,dir){
  const cb=c.combat;if(!cb.map||cbSpeed(c)<=0)return null;const o=cbMapPcOptions(c),M=cb.map;let best=null;
  Object.keys(o).forEach(k=>{k=+k;const q=o[k];if(q.prov.length)return;const x=mapKX(k,M.w),y=mapKY(k,M.w),d=mapDist({x,y,alt:0},mapTok(c,f.id));
    if(dir==='near'){if(d>5)return;if(!best||q.cost<best.cost)best={x,y,cost:q.cost,d}}
    else{if(!best||d>best.d||(d===best.d&&q.cost<best.cost))best={x,y,cost:q.cost,d}}});
  if(!best)return null;const here=mapDist(mapTok(c,'pc'),mapTok(c,f.id));if(dir!=='near'&&best.d<=here)return null;if(dir==='near'&&here<=5)return null;return best;
}
/* run hero code as if it were the hero's own turn (a reaction), then put everything back */
function g24AsTurn(c,id,fn){
  const cb=c.combat,pc=cb.pc,keep=Object.assign({},pc),cur=cb.cur,hero=cb.hero,fa=f2Auto,iy=F2.inspYes;
  cb.cur='pc';if(pbCb(c))cb.hero=id;Object.assign(pc,{act:false,attackAction:false,attackWith:'',xa:0,bonus:true,move:0,dash:0,disengage:false,bonusSpell:false,leveledAction:false});
  f2Auto=function(){return true};F2.inspYes=false;
  try{return fn()}finally{f2Auto=fa;F2.inspYes=iy;if(c.combat){Object.keys(pc).forEach(k=>{if(!(k in keep))delete pc[k]});Object.assign(pc,keep);cb.cur=cur;if(pbCb(c))cb.hero=hero}}
}
function g24Relabel(pre,fn){const L=cbLog;cbLog=function(c,t){return L(c,String(t).replace(/^Opportunity attack \(your reaction\) on /,pre+' attack on ').replace(/^You attack /,pre+' you attack ').replace(/^You cast /,pre+' you cast ').replace(/^You move /,pre+' you move '))};try{return fn()}finally{cbLog=L}}
function g24Fire(c,id,f,why){
  if(F24.fire)return false;
  return f2With(c,id,()=>{
    const cb=c.combat,R=cb&&cb.fx.ready24,st=c.state;if(!R||!f||!cbActive(f))return false;
    if(cb.react||!f2Up(st))return false;
    let ok='';
    if(R.resp==='atk'){const w=cbWeapon(c,R.w);if(!w)return false;const ex=cbAtkEx(c,f,w);if(ex&&ex.err)return false;ok=w.ranged||(ex&&ex.ranged)?'shot':'melee'}
    else if(R.resp==='sp'){if(cb.fx.rage)return false;const info=dmSpellInfo(R.raw);info.l=R.lv;const ex=cbSpellEx(c,f,info);if(ex&&ex.err)return false;ok='spell'}
    else{const d=g24AsTurn(c,id,()=>g24MoveDest(c,f,R.dir));if(!d)return false;ok=d}
    F24.fire++;cb.react=true;delete cb.fx.ready24;const Rc=fxRecs(st);if(Rc.ready24)Rc.ready24.silent=true;
    const pre='Readied action ('+why+', your reaction):';
    try{
      if(ok==='melee'){g24Relabel(pre,()=>cbMapPcStrike(c,f,cbWeapon(c,R.w)))}
      else if(ok==='shot'){const e=g24AsTurn(c,id,()=>g24Relabel(pre,()=>cbAttack(c,R.w,f.id,'normal','action')));if(e)cbLog(c,pre+' the attack fails: '+e)}
      else if(ok==='spell'){if(cb.conc&&cb.conc.ready24)cb.conc=null;
        const sp=cbSpendSlot,so=typeof cbSlotOk==='function'?cbSlotOk:null;cbSpendSlot=function(){return ' (the slot was spent when you readied it)'};if(so)cbSlotOk=function(){return true};
        try{const e=g24AsTurn(c,id,()=>g24Relabel(pre,()=>cbCast(c,R.raw,[f.id])));if(e)cbLog(c,pre+' the spell fails: '+e)}finally{cbSpendSlot=sp;if(so)cbSlotOk=so}}
      else{const d=ok;g24AsTurn(c,id,()=>g24Relabel(pre,()=>cbMapPcMove(c,d.x,d.y)))}
      if(c.combat)cbEv(c,'Readied action used: '+g24RText(c,R));
    }finally{F24.fire--}
    if(c.combat&&c.combat.map)cbMapFalls(c);
    return true;
  });
}
function g24Trig(c,kind,f,test){
  const cb=c.combat;if(!cb||F24.fire||!f||!cbActive(f))return;
  g24ReadyIds(c).forEach(id=>{const R=f3HFx(c,id).ready24;if(!R||R.trig!==kind)return;if(test&&!f2With(c,id,()=>test(R)))return;
    if(!c.combat||!cbActive(f))return;g24Fire(c,id,f,kind==='turn'?f.name+'’s turn starts':kind==='attack'?f.name+' starts an attack':kind==='reach'?f.name+' enters your reach':kind==='range'?f.name+' comes within range':'an ally is hurt')});
}

/* ---------- the battle map: dragging, triggers on movement ---------- */
(function(){
  /* dragging: every foot costs two while you hold a creature */
  const dj=mapDij;mapDij=function(c,id,budget,opt){const cb=c&&c.combat;if(id==='pc'&&cb&&cb.foes&&g24Held(c,f2Me(c))){opt=Object.assign({},opt||{});opt.mult=(opt.mult||1)+1}return dj.call(this,c,id,budget,opt)};
  const oa=cbMapFoeCanOA;cbMapFoeCanOA=function(c,f){if(F24.drag&&F24.drag===f.id)return false;return oa.apply(this,arguments)};
  const pm=cbMapPcMove;cbMapPcMove=function(c,x,y){
    const cb=c&&c.combat;if(!cb||!cb.map)return pm.apply(this,arguments);const f=g24Held(c,f2Me(c));if(!f)return pm.apply(this,arguments);
    const P0={x:cb.map.pc.x,y:cb.map.pc.y},wasD=F24.drag;F24.busy++;F24.drag=f.id;let r;
    try{r=pm.apply(this,arguments)}finally{F24.busy--;F24.drag=wasD}
    if(r||!c.combat)return r;const P1={x:cb.map.pc.x,y:cb.map.pc.y,alt:0};
    if(P1.x===P0.x&&P1.y===P0.y)return r;
    if(mapDist(P1,mapTok(c,f.id))>5){
      const M=cb.map,n=f18Big(f)?2:1,old={x:f.x,y:f.y};let best=null;
      for(let yy=P1.y-n;yy<=P1.y+1;yy++)for(let xx=P1.x-n;xx<=P1.x+1;xx++){if(xx<0||yy<0||xx+n-1>=M.w||yy+n-1>=M.h)continue;
        const q={x:xx,y:yy,alt:f.alt||0,sz:n};if(mapDist(P1,q)>5||!mapEndOk(c,f.id,xx,yy))continue;
        const s=Math.max(Math.abs(xx-old.x),Math.abs(yy-old.y))*10+Math.max(Math.abs(xx-P0.x),Math.abs(yy-P0.y));if(!best||s<best.s)best={x:xx,y:yy,s}}
      if(best){f.x=best.x;f.y=best.y;cbLog(c,'You drag '+f.name+' along to '+(n>1?f18Span(f):mapName(f.x,f.y))+' (dragging a creature costs double movement).')}
      else g24End(c,f,'there was no room to drag it');
    }
    g24Check(c);return r;
  };
  /* "an enemy enters your reach" / "comes within range": checked when its move ends */
  const mw=cbMapWalk;cbMapWalk=function(c,f){
    const cb=c&&c.combat,S=cb&&cb.fstate;if(!cb||!cb.map)return mw.apply(this,arguments);
    const from={x:f.x,y:f.y,alt:f.alt||0,sz:f18Big(f)?2:1};if(S&&S.id===f.id&&!S.g24from)S.g24from=from;
    const r=mw.apply(this,arguments);if(r!=='done'||!c.combat)return r;
    const a=(S&&S.g24from)||from;if(S)delete S.g24from;
    if(a.x===f.x&&a.y===f.y&&a.alt===(f.alt||0))return r;
    try{['reach','range'].forEach(k=>g24Trig(c,k,f,R=>{const thr=k==='reach'?R.reach:R.rg,P=mapTok(c,'pc');return mapDist(P,a)>thr&&mapD(c,'pc',f.id)<=thr}))}catch(e){console.error(e)}
    return r;
  };
  /* a creature that broke free uses its movement but no action */
  const fs=cbMapFoeStep;cbMapFoeStep=function(c,f){const S=c.combat&&c.combat.fstate;
    if(S&&S.id===f.id&&S.act==='g24esc'&&(S.phase==='pre'||S.phase==='act')){
      if(S.phase==='pre'){if(cbMapWalk(c,f)==='paused')return 'paused';cbMapFalls(c);if(!cbActive(f)||c.state.death.dead){S.phase='done';return cbFoeEnd(c,f)}S.phase='act'}
      S.phase='acted';cbFoeLine(c,S.plan.text);return cbFoeEnd(c,f)}
    return fs.apply(this,arguments)};
})();

/* ---------- enemy turns: escape attempts and the Ready triggers ---------- */
(function(){
  const ft=cbFoeTurn;cbFoeTurn=function(c,f){
    const cb=c&&c.combat;if(!cb)return ft.apply(this,arguments);
    try{g24Check(c);g24Trig(c,'turn',f,R=>R.tid===f.id)}catch(e){console.error(e)}
    if(!c.combat||!cbActive(f))return 'done';
    if(f.fx.grap24&&!f.fx.commanded&&!f.fx.asleep&&!cbHelpless(f)&&!f.fx.entangled){
      const plan=cb.plans[f.id];
      if(g24WantsOut(c,f,plan)){
        const ok=g24Escape(c,f);const away=/flee|escape|retreat/.test(String((plan&&plan.action)||'')+' '+String((plan&&plan.move)||''));
        if(!cb.map){cbFoeLine(c,plan&&plan.text);return cbFoeEnd(c,f)}
        cb.plans[f.id]={action:'g24esc',move:ok&&away?'retreat':'hold',text:plan&&plan.text,auto:true};
        return ft.apply(this,arguments);
      }
    }
    return ft.apply(this,arguments);
  };
  const fa=cbFoeAttack;cbFoeAttack=function(c,f,plan){
    const cb=c&&c.combat;if(cb&&!F24.fire){try{g24Trig(c,'attack',f)}catch(e){console.error(e)}
      if(!c.combat)return 'done';if(!cbActive(f)||cbHelpless(f)||c.state.death.dead)return cbFoeEnd(c,f)}
    return fa.apply(this,arguments)};
  const fe=cbFoeEnd;cbFoeEnd=function(c,f){
    const cb=c&&c.combat;if(cb&&F24.pend.length&&!F24.fire){const P=F24.pend.splice(0);
      try{P.forEach(p=>g24Trig(c,'ally',f,R=>f2Me(c)!==p))}catch(e){console.error(e)}}
    const r=fe.apply(this,arguments);try{g24Check(c)}catch(e){}return r};
  const pd=cbPcDamage;cbPcDamage=function(c,n){
    const cb=c&&c.combat,st=c&&c.state,h0=st?st.hp+(st.temp||0):0;const r=pd.apply(this,arguments);
    try{if(cb&&c.combat&&pbCb(c)&&cb.cur!=='pc'&&st.hp+(st.temp||0)<h0){const me=f2Me(c);if(!F24.pend.includes(me))F24.pend.push(me)}}catch(e){}
    return r};
  /* the readied action is lost when the hero's next turn starts */
  const ts=cbPcTurnStart;cbPcTurnStart=function(c){try{if(c.combat&&!pbCb(c)){F24.pend=[];g24Lost(c,'was not used before your turn, so it is lost')}}catch(e){console.error(e)}return ts.apply(this,arguments)};
  const ht=pbHeroTurn;pbHeroTurn=function(c,id){try{if(c.combat){F24.pend=[];pbWith(c,id,()=>g24Lost(c,'was not used before your turn, so it is lost'))}}catch(e){console.error(e)}return ht.apply(this,arguments)};
  /* concentration on a readied spell breaks: the spell is lost */
  const ec=cbEndConc;cbEndConc=function(c,why){const cb=c&&c.combat,was=cb&&cb.conc;const r=ec.apply(this,arguments);
    if(was&&was.ready24&&cb.fx.ready24){const R=cb.fx.ready24;delete cb.fx.ready24;const Rc=fxRecs(c.state);if(Rc.ready24)Rc.ready24.silent=true;return r+' The readied '+R.sname+' is lost'+(R.lv>0?' (its slot stays spent)':'')+'.'}
    return r};
  const fin=cbFinish;cbFinish=function(c){const cb=c&&c.combat;
    if(cb){try{cb.foes.forEach(f=>{if(f.fx.grap24)g24End(c,f,'the fight is over',true)});f3HeroIds(c).forEach(id=>f2With(c,id,()=>{const x=c.combat;if(x.fx.ready24){delete x.fx.ready24;const Rc=fxRecs(c.state);if(Rc.ready24)Rc.ready24.silent=true;if(x.conc&&x.conc.ready24)x.conc=null}}))}catch(e){console.error(e)}}
    return fin.apply(this,arguments)};
  /* the grapple can end at any moment (a teleport, a push, a fall): keep it honest */
  const lg=cbLog;cbLog=function(c){const r=lg.apply(this,arguments);try{if(!F24.busy&&!F24.chk)g24Check(c)}catch(e){}return r};
  const sy=fxSync;fxSync=function(c){try{g24Check(c)}catch(e){}return sy.apply(this,arguments)};
})();

/* ---------- the Grappler feat ---------- */
(function(){
  const am=cbPcAtkMods;cbPcAtkMods=function(c,f){const m=am.apply(this,arguments);try{if(c.combat&&f&&f.fx&&f.fx.grap24&&f.fx.grap24.by===f2Me(c)&&cbHasFeat(c,'Grappler'))m.adv.push('Grappler: you are grappling it')}catch(e){}return m};
  const lc=lvChoices;lvChoices=function(c,id,L){const out=lc.apply(this,arguments);
    try{const a=out.find(x=>x.key==='asi');if(a){const ch=pbCS(c,id).character,s=ch.abilityScores.str.score;
      a.help='Raise one score by 2, or two scores by 1 each (20 at most), or take the Grappler feat instead (Strength 13 or more).';
      if(!a.opts.some(o=>o.v==='feat:grappler'))a.opts.push({v:'feat:grappler',label:'Grappler (feat)',sub:'Advantage on attacks against a creature you are grappling; your action can pin it',dis:s<13?'Needs Strength 13 or more (yours is '+s+')':''})}}catch(e){console.error(e)}
    return out};
  const la=lvApply;lvApply=function(c,id,L,plan){const P=(plan&&plan.picks)||{};const g=L===4&&P.asi&&P.asi[0]==='feat:grappler';let sum=la.apply(this,arguments);
    if(g)try{pbWith(c,id,()=>{const ch=c.character;ch.features=(ch.features||[]).filter(x=>!(x.name==='Ability Score Improvement (level 4)'&&/You raised \.$/.test(x.text||'')));
      lvPushFeat(ch,'Feat','Grappler','Feat taken at level 4 instead of an Ability Score Improvement. You have advantage on attack rolls against a creature you are grappling, and your action can try to pin it (another grapple check): if it works, you and it are both restrained until the grapple ends.','auto',L)});
      sum=(sum||[]).filter(t=>!/^Ability scores: ?$/.test(t));sum.push('Feat: Grappler')}catch(e){console.error(e)}
    return sum};
})();

/* ---------- effects (badges on the hero's chip and token, the effects strip) ---------- */
Object.assign(EFX,{
 ready24:{n:'Readied action',k:'help',ico:'rs_target',sum:'You are waiting for a trigger.',chg:c=>{const R=c.combat&&c.combat.fx.ready24;return R?[g24RText(c,R),'It uses your reaction when the trigger happens'+(R.resp==='sp'?'; you hold the spell with concentration':'')]:[]},d:{t:'startNext'},end:'It happens, your concentration breaks (a readied spell), or your next turn starts (then it is lost).',rule:'Ready (SRD 5.1): an action. You pick a trigger and a response; when the trigger happens you can use your reaction for it. A readied spell is cast now (its slot is spent) and held with concentration.'},
 hold24:{n:'Grappling',k:'help',ico:'rs_hand',sum:'You hold an enemy.',chg:c=>{const cb=c.combat,f=cb&&cb.fx.hold24?cbFoe(c,cb.fx.hold24):null;return [(f?f.name:'It')+': speed 0 while you hold it','Moving drags it along: each foot costs two','Letting go is free']},d:{t:'removed'},end:'You let go, you are incapacitated, it breaks free, or it is moved out of your reach.',rule:'Grappling (SRD 5.1): it replaces one attack. Strength (Athletics) against the target’s Strength (Athletics) or Dexterity (Acrobatics). The target must be within your reach and no more than one size larger than you.'}
});
FX_PC_FX.push('ready24','hold24');
(function(){const pk=fxPcKeys;fxPcKeys=function(c){const o=pk.apply(this,arguments);try{const cb=c.combat;if(cb&&cb.fx.hold24){const f=cbFoe(c,cb.fx.hold24);if(!f||!f.fx.grap24)delete cb.fx.hold24}}catch(e){}return o.filter(k=>k!=='hold24'||(c.combat&&c.combat.fx.hold24))}})();

/* ---------- the DM is told ---------- */
(function(){
  const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);const cb=c.combat;if(!cb)return t;const L=[];
    try{cb.foes.filter(f=>cbActive(f)&&f.fx.grap24).forEach(f=>{const G=f.fx.grap24;L.push(f.name+' is grappled by '+f3HeroName(c,G.by)+(G.pin?' and pinned (both are restrained)':'')+': its speed is 0; on its turn the app may spend its action on breaking free')});
      g24ReadyIds(c).forEach(id=>{const R=f3HFx(c,id).ready24;L.push(f3HeroName(c,id)+' has a readied action: '+f2With(c,id,()=>g24RText(c,R))+' (uses the reaction)')})}catch(e){console.error(e)}
    return L.length?(t?t+'\n':'')+L.join('\n'):t};
})();

/* ---------- the buttons: More actions, Features, popups ---------- */
HELP.g24grap={t:'Grapple',h:'<p><b>Grapple</b> replaces one attack of your Attack action, so with Extra Attack you can grapple and still attack. The app rolls your Strength (Athletics) against the target’s Strength (Athletics) or Dexterity (Acrobatics), whichever is better for it. You must beat its total: a tie goes to the target.</p><p>The target must be within 5 ft and no more than one size larger than you (Enlarge makes you one size bigger; Reduce makes it one size smaller). A flying enemy can be grappled only when it is within your reach, and then it falls.</p><p>While you hold it, its speed is 0. If you move, you drag it with you: each foot costs two. Letting go is free.</p><p>It ends if you are incapacitated, if it is moved out of your reach (a push, Misty Step, Levitate), or if it breaks free: on its turn it can use its action for its own Athletics or Acrobatics check against your Athletics (a tie goes to you). The app makes it try when it is pinned, when it wants to flee, or when it cannot reach anyone.</p><p><b>Grappler feat</b>: advantage on attacks against the creature you hold, and Pin (an action, another grapple check): you are both restrained until the grapple ends.</p><p>Simplified: the app assumes you can free a hand; you can hold one creature at a time.</p>'};
HELP.g24shove={t:'Shove',h:'<p><b>Shove</b> replaces one attack of your Attack action. The same contest as a grapple, the same size and reach limits. If you win you choose: knock it prone (melee attacks against it get advantage, and it spends half its movement to stand), or push it 5 ft straight away from you. The app never pushes into a wall, another creature or off the map. A flying creature knocked prone falls.</p>'};
HELP.g24ready={t:'Ready',h:'<p><b>Ready</b> uses your action now. Choose what you will do (one attack, one spell or a move) and when (the trigger). When the trigger happens, the app uses your reaction for it straight away. If you have already used your reaction, nothing happens.</p><p>A readied spell is cast into your hands now: its slot is spent at once, and you hold it with concentration. If your concentration breaks, the spell is lost.</p><p>If the trigger does not happen before your next turn starts, the readied action is lost.</p><p>Simplified: “enters your reach” and “comes within range” are checked when the enemy’s move ends, not in the middle of it. A readied move only goes to squares where no enemy gets an opportunity attack.</p>'};
HELP.pbauto=HELP.pbauto||{t:'What Auto does',h:''};
HELP.pbauto.h+='<p><b>Grapple and Shove (Auto with rules)</b>: only fighters, barbarians, monks and paladins, and only when the hero’s Athletics bonus is at least as good as the target’s best: shove an enemy spellcaster next to them prone; grapple an enemy next to them that is badly hurt (a quarter of its hit points or less, so it may flee) or that can fly. The hero holds one creature at a time and lets go before moving somewhere else. Auto with rules never uses Ready. <b>Auto with AI</b> may also choose Grapple, Shove, or Ready (an attack when an enemy comes within reach or range).</p>';

function g24TgtRows(c,k){
  const cb=c.combat,fs=cb.foes.filter(cbActive).sort((a,b)=>g24Dist(c,a)-g24Dist(c,b)),hb=g24HeroBonus(c);
  return fs.map(f=>{const why=g24TgtWhy(c,f,k),B=g24FoeBest(c,f);
    const sub=why||('Your Athletics '+sg(hb.b)+(hb.mode==='adv'?' (advantage)':hb.mode==='dis'?' (disadvantage)':'')+' vs its '+B.sk+' '+sg(B.b)+(B.adv.length?' (advantage)':B.dis.length?' (disadvantage)':'')+' · '+g24Dist(c,f)+' ft');
    return '<button type="button" class="pxqp" data-act="'+(k==='shove'?'popxg24sh':'popxg24go')+'" data-k="'+k+'" data-id="'+esc(f.id)+'"'+(why?' disabled':'')+'><b>'+esc(f.name)+'</b><span>'+esc(sub)+'</span></button>'}).join('');
}
function g24Pop(c,k){
  const cb=c.combat;if(!cb)return;let title='',lead='',b='';
  if(k==='grapple'){title='Grapple';lead='Replaces one attack. Pick an enemy within 5 ft.'+helpBtn('g24grap','How grappling works');b=g24TgtRows(c,'grapple')}
  if(k==='shove'){title='Shove';lead='Replaces one attack. Pick an enemy within 5 ft.'+helpBtn('g24shove','How shoving works');b=g24TgtRows(c,'shove')}
  if(k==='ready'){title='Ready: what will you do?';lead='Uses your action now and your reaction later.'+helpBtn('g24ready','How Ready works');
    b=g24Resps(c).map(o=>'<button type="button" class="pxqp" data-act="popxg24rt" data-r="'+esc(o.r)+'"><b>'+esc(o.label)+'</b><span>'+esc(o.sub)+'</span></button>').join('')}
  if(k==='pin'){const f=g24Held(c,f2Me(c));title='Pin (Grappler)';lead='Action: another grapple check. If you win, you and it are both restrained until the grapple ends.'+helpBtn('g24grap','How grappling works');
    b=f?'<button type="button" class="pxqp" data-act="popxg24go" data-k="pin" data-id="'+esc(f.id)+'"><b>'+esc(f.name)+'</b><span>'+esc('Your Athletics '+sg(g24HeroBonus(c).b)+' vs its '+g24FoeBest(c,f).sk+' '+sg(g24FoeBest(c,f).b))+'</span></button>':''}
  const el=popOpen({title,body:'<div class="ddtext"><p class="pxsmall g24lead">'+lead+'</p><div class="pxqps">'+(b||'<p class="pxsmall">No enemies in the fight.</p>')+'</div></div>',foot:'',cls:'pxqpop g24pop'});el.dataset.autoclose='1';
}
function g24ShovePop(c,id){
  const f=cbFoe(c,id);if(!f)return;const pr=f.cond.includes('prone')?'Already prone':'',pu=c.combat.map&&!g24PushTo(c,f)?'No room behind it (a wall, a creature or the map edge)':'';
  const B=(m,l,s,w)=>'<button type="button" class="pxqp" data-act="popxg24go" data-k="shove" data-how="'+m+'" data-id="'+esc(id)+'"'+(w?' disabled':'')+'><b>'+l+'</b><span>'+esc(w||s)+'</span></button>';
  const el=popOpen({title:'Shove '+f.name,body:'<div class="ddtext"><p class="pxsmall g24lead">If you win the contest:'+helpBtn('g24shove','How shoving works')+'</p><div class="pxqps">'+B('prone','Knock it prone','Melee attacks against it get advantage; standing costs it half its movement',pr)+B('push','Push it 5 ft away','Straight away from you',pu)+'</div></div>',foot:'',cls:'pxqpop g24pop'});el.dataset.autoclose='1';
}
function g24TrigPop(c,r){
  const R=g24RespInfo(c,r);if(!R)return;const cb=c.combat;
  const B=(t,l,s,w,tid)=>'<button type="button" class="pxqp" data-act="popxg24go" data-k="ready" data-r="'+esc(r)+'" data-trig="'+t+'"'+(tid?' data-tid="'+esc(tid)+'"':'')+(w?' disabled':'')+'><b>'+esc(l)+'</b><span>'+esc(w||s)+'</span></button>';
  let b=B('reach','An enemy enters your reach','Within '+R.reach+' ft of you')+B('range','An enemy comes within range','Within '+R.rg+' ft of you')+B('attack','An enemy starts an attack','Any enemy, against anyone')+
    B('ally','An ally is hurt','When an enemy’s turn hurts another hero',pbCb(c)?'':'No allies in this fight (solo hero)');
  cb.foes.filter(cbActive).forEach(f=>{b+=B('turn','When '+f.name+'’s turn starts','Before it acts','',f.id)});
  const el=popOpen({title:'Ready: when?',body:'<div class="ddtext"><p class="pxsmall g24lead">'+esc((r.indexOf('sp:')===0?'Cast ':'')+(g24RespInfo(c,r).resp==='atk'?'Attack with '+R.w:R.resp==='sp'?R.sname:R.dir==='near'?'Move next to the enemy':'Move away from the enemy'))+helpBtn('g24ready','How Ready works')+'</p><div class="pxqps">'+b+'</div></div>',foot:'',cls:'pxqpop g24pop'});el.dataset.autoclose='1';
}
function g24Do(c,ds){
  switch(ds.k){
    case 'grapple':return g24Grapple(c,ds.id);
    case 'shove':return g24Shove(c,ds.id,ds.how);
    case 'ready':return g24Ready(c,ds);
    case 'pin':return g24Pin(c,ds.id);
    case 'release':return g24Release(c,ds.id);
  }
  return 'Not available.';
}
(function(){
  const ml=pxCbMoreList;pxCbMoreList=function(c){let h=ml.apply(this,arguments);const cb=c.combat;if(!cb)return h;
    try{const pc=cb.pc,aw=g24AtkWhy(c),me=f2Me(c),held=g24Held(c,me);
      const B=(k,l,s,w,id)=>'<button type="button" class="pxqp" data-act="'+(id?'popxg24go':'popxg24')+'" data-k="'+k+'"'+(id?' data-id="'+esc(id)+'"':'')+(w?' disabled':'')+'><b>'+esc(l)+'</b><span>'+esc(w||s)+'</span></button>';
      let x=B('grapple','Grapple','Replaces one attack: hold an enemy in place',aw)+B('shove','Shove','Replaces one attack: knock prone or push 5 ft',aw)+
        B('ready','Ready','Action: pick a trigger and what you do; uses your reaction',!cbCanAct(c)?'You cannot act right now':pc.act?'Action already used':'');
      if(held){x+=B('release','Let go of '+held.name,'Free: end the grapple','',held.id);if(cbHasFeat(c,'Grappler')&&!held.fx.grap24.pin)x+=B('pin','Pin '+held.name+' (Grappler)','Action: you are both restrained until the grapple ends',pc.act?'Action already used':'')}
      const at=h.indexOf('<button type="button" class="pxqp" data-act="popxcbtalk"');h=at<0?h+x:h.slice(0,at)+x+h.slice(at)}catch(e){console.error(e)}
    return h};
  const fl=f2List;f2List=function(c){const L=fl.apply(this,arguments);try{const cb=c.combat;if(cb&&cbHasFeat(c,'Grappler')){const held=g24Held(c,f2Me(c));
      L.push({k:'g24pin',name:'Pin (Grappler)',cost:'Action',uses:'',sub:held?'Pin '+held.name+': you are both restrained until the grapple ends':'Grapple an enemy first (More → Grapple)',why:!cbCanAct(c)?'You cannot act right now':!held?'You are not grappling anyone':held.fx.grap24.pin?'Already pinned':cb.pc.act?'Action already used':''})}}catch(e){console.error(e)}return L};
  const fu=f2Use;f2Use=function(c,k,ds){if(k==='g24pin'){const h=g24Held(c,f2Me(c));return h?g24Pin(c,h.id):'You are not grappling anyone.'}return fu.apply(this,arguments)};
  const ui=cbUi;cbUi=function(a,ds){
    const c=DM.cur,cb=c&&c.combat;
    if(cb&&a==='cb'&&ds&&ds.v==='g24'){
      const was=FX.src;FX.src='You';let err;try{if(cb.pc.ask&&typeof f2AskDecline==='function')f2AskDecline(c);err=g24Do(c,ds)}finally{FX.src=was;if(c.combat)fxSync(c)}
      DM.cuiErr=typeof err==='string'?err:'';if(!err)DM.cui={};
      if(c.combat&&c.combat.map)cbMapFalls(c);
      if(c.combat&&c.state.death.dead){cbFinish(c,'dead')}else if(!err&&c.combat&&!c.combat.foes.some(cbActive))cbFinish(c,'victory');
      dmSave();render(false);return;
    }
    return ui.apply(this,arguments)};
  const px=pxsAct;pxsAct=function(a,ds){
    const c=DM.cur;if(!c||a.indexOf('popxg24')!==0)return px.apply(this,arguments);const cb=c.combat;if(!cb)return;
    switch(a){
      case 'popxg24':return g24Pop(c,ds.k);
      case 'popxg24sh':return g24ShovePop(c,ds.id);
      case 'popxg24rt':return g24TrigPop(c,ds.r);
      case 'popxg24go':popClose({now:true});return cbUi('cb',{v:'g24',k:ds.k,id:ds.id,how:ds.how,r:ds.r,trig:ds.trig,tid:ds.tid});
    }};
})();

/* ---------- Auto heroes ---------- */
function g24Edge(c,f){return g24HeroBonus(c).b>=g24FoeBest(c,f).b}
function g24AutoPlan(c,onlyFoe){
  const cb=c.combat;if(!cb||!cb.map||!F24_MARTIAL.includes(cbCls(c))||c.state.ws)return null;
  if(g24AtkWhy(c)&&!(cb.pc.act===false))return null;
  const near=cb.foes.filter(f=>cbActive(f)&&(!onlyFoe||f===onlyFoe)&&!cbHelpless(f)&&mapD(c,'pc',f.id)<=5);if(!near.length)return null;
  const me=f2Me(c);
  if(!g24Held(c,me)){const g=near.filter(f=>!g24TgtWhy(c,f,'grapple')&&g24Edge(c,f)&&(f.hp<=f.max/4||MON[f.key].fly)).sort((a,b)=>a.hp-b.hp)[0];
    if(g)return {steps:[{t:'g24',k:'grapple',tid:g.id}],label:'Grapple '+g.name+(MON[g.key].fly?' (it can fly away)':' (badly hurt: it may flee)')}}
  const s=near.filter(f=>MON[f.key].sp17&&!f.cond.includes('prone')&&!(f.alt>0)&&!g24TgtWhy(c,f,'shove')&&g24Edge(c,f))[0];
  if(s)return {steps:[{t:'g24',k:'shove',tid:s.id,how:'prone'}],label:'Shove '+s.name+' prone (a spellcaster: melee attacks against it get advantage)'};
  return null;
}
(function(){
  const ap=pbActPlan;pbActPlan=function(c,onlyFoe){const p=ap.apply(this,arguments);try{if(p&&!c.combat.pc.act){const q=g24AutoPlan(c,onlyFoe);if(q)return q}}catch(e){console.error(e)}return p};
  const po=pbOptions;pbOptions=function(c){let out=po.apply(this,arguments);const cb=c.combat;if(!cb||!cb.map||cb.pc.act||c.state.ws)return out;
    try{const add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};
      const hb=g24HeroBonus(c).b;
      cb.foes.filter(f=>cbActive(f)&&!cbHelpless(f)&&mapD(c,'pc',f.id)<=5).sort((a,b)=>a.hp-b.hp).slice(0,2).forEach(f=>{const B=g24FoeBest(c,f),vs=' (Athletics '+sg(hb)+' vs its '+B.sk+' '+sg(B.b)+')';
        if(!g24TgtWhy(c,f,'grapple'))add([{t:'g24',k:'grapple',tid:f.id}],'Grapple '+f.name+vs+': its speed becomes 0');
        if(!g24TgtWhy(c,f,'shove')){if(!f.cond.includes('prone'))add([{t:'g24',k:'shove',tid:f.id,how:'prone'}],'Shove '+f.name+' prone'+vs);if(g24PushTo(c,f))add([{t:'g24',k:'shove',tid:f.id,how:'push'}],'Shove '+f.name+' 5 ft away'+vs)}});
      const ws=(c.character.attacks||[]).filter(a=>!a.multi).map(a=>cbWeapon(c,a.name)).filter(Boolean),m=ws.find(w=>!w.ranged),rw=ws.find(w=>w.ranged);
      const live=cb.foes.filter(f=>cbActive(f)&&!cbHelpless(f));
      if(m&&!live.some(f=>mapD(c,'pc',f.id)<=cbWReach(m)))add([{t:'g24',k:'ready',r:'atk:'+m.name,trig:'reach'}],'Ready: attack with '+m.name+' when an enemy enters your reach');
      if(rw&&!live.some(f=>{const e=cbAtkEx(c,f,rw);return !(e&&e.err)}))add([{t:'g24',k:'ready',r:'atk:'+rw.name,trig:'range'}],'Ready: shoot with '+rw.name+' when an enemy comes within range');
      out.forEach((o,i)=>{o.id='A'+(i+1)})}catch(e){console.error(e)}
    return out};
  const ex=pbExec;pbExec=function(c,plan){
    const cb=c&&c.combat;if(!cb||!plan||!(plan.steps||[]).length)return ex.apply(this,arguments);
    try{const me=f2Me(c),held=g24Held(c,me);
      if(held&&plan.steps.some(s=>s.t==='move'||s.t==='dashTo')&&!plan.steps.some(s=>s.tid===held.id)){g24End(c,held,'it let go to move');}}catch(e){console.error(e)}
    if(!plan.steps.some(s=>s.t==='g24'))return ex.apply(this,arguments);
    const was=FX.src;FX.src='You';
    try{for(const s of plan.steps){
      if(!c.combat||c.state.death.dead||!cbCanAct(c))break;
      if(s.t!=='g24'){ex.call(this,c,{steps:[s]});continue}
      const err=g24Do(c,{k:s.k,id:s.tid,how:s.how,r:s.r,trig:s.trig,tid:s.tid});
      if(c.combat&&c.combat.map)cbMapFalls(c);
      if(err){cb.events.push('could not: '+err);break}
      if(!c.combat||!c.combat.foes.some(cbActive))break}
    }finally{FX.src=was;if(c.combat)fxSync(c)}
    if(c.combat)return ex.call(this,c,{steps:[]});
  };
})();
