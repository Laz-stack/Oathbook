/* ===================== PARTY COMBAT, PHASE B (V37): the engine =====================
   Single-hero campaigns keep the old engine: every wrapper below hands over to it unchanged.
   In a party, the hero who acts (or is attacked, or reacts) is "mounted": their sheet, state and turn resources
   are put where the existing rules code reads them (c.character, c.state, cb.pc, cb.fx, cb.conc, cb.react, cb.map.pc).
   So every existing rule (attacks, spells, cover, Rage, concentration, death saves, opportunity attacks)
   runs unchanged for every hero. The app rolls every die; the AI only narrates and states intentions. */

const PBX={inRest:false,healTo:null,timer:null,noPace:false,aiReq:0};
const PB_CAMP=['day','time','loc','quests','npcs','choices','clocks'];
function pbOn(c){return !!(c&&c.party&&Array.isArray(c.party.members)&&c.party.members.length>1)}
function pbCb(c){return c&&c.combat&&c.combat.party?c.combat:null}
function pbMem(c,id){return c.party.members.find(m=>m.id===id)}
function pbIds(c){return c.party.members.map(m=>m.id)}
function pbHide(o,k,v){if(v==null){delete o[k];return}Object.defineProperty(o,k,{value:v,configurable:true,enumerable:false,writable:true})}
function pbCapState(c){const P=c.party;return P._cap?P._cap.state:c.state}
function pbCS(c,id){const P=c.party;if(id===P.captain)return P._cap?P._cap:{character:c.character,state:c.state};const m=pbMem(c,id);return m&&m.character?{character:m.character,state:m.state}:null}
function pbName(c,id){const x=pbCS(c,id);return (x&&x.character&&x.character.name)||'Hero'}
function pbSt(c,id){const x=pbCS(c,id);return x?x.state:null}
function pbIdx(c,id){return Math.max(0,c.party.members.findIndex(m=>m.id===id))}
function pbCtrl(c,id){const m=pbMem(c,id);return m&&PY_CTRL.includes(m.control)?m.control:'manual'}
/* the control mode a hero's current turn started with (a change applies from the next turn) */
function pbTurnCtl(c,id){const cb=pbCb(c);if(cb&&cb.cur==='pc'&&cb.hero===id&&cb.tctl)return cb.tctl;return pbCtrl(c,id)}
function pbDead(st){return !!(st&&st.death&&st.death.dead)}
function pbConscious(st){return !!(st&&st.hp>0&&!pbDead(st)&&!st.cond.some(x=>['unconscious','incapacitated','stunned','paralyzed','petrified'].includes(x)))}
function pbLiving(c){return pbIds(c).filter(id=>{const s=pbSt(c,id);return s&&!pbDead(s)})}
function pbFighters(c){const cb=pbCb(c);return cb&&cb.hs?Object.keys(cb.hs):[]}
function pbCrownId(c){const P=c.party;return P.acting&&!pbDead(pbSt(c,P.acting))?P.acting:P.captain}
function pbCurMount(c){const P=c.party;return P._mnt||P.captain}
/* campaign-wide fields (day, time, place, quests, NPCs) are read from the captain while a teammate is mounted */
function pbProxy(c,st){
  PB_CAMP.forEach(k=>{if(Object.prototype.hasOwnProperty.call(st,k))return;
    Object.defineProperty(st,k,{configurable:true,enumerable:false,get(){const s=pbCapState(c);return s===st?undefined:s[k]},set(v){const s=pbCapState(c);if(s!==st)s[k]=v}})});
}
function pbUnproxy(st){PB_CAMP.forEach(k=>{const d=Object.getOwnPropertyDescriptor(st,k);if(d&&d.get)delete st[k]})}
function pbMount(c,id){
  const P=c&&c.party;if(!P||!id)return;
  const cur=pbCurMount(c),cb=pbCb(c);
  if(cur===id&&(!cb||cb.mount===id))return;
  if(cb&&cb.hs&&cb.mount){const H=cb.hs[cb.mount];if(H){H.pc=cb.pc;H.fx=cb.fx;H.conc=cb.conc;H.react=!!cb.react;H.rageHit=!!cb.rageHit;if(cb.map)H.pos=cb.map.pc}}
  if(id===P.captain){if(P._cap){c.character=P._cap.character;c.state=P._cap.state;pbHide(P,'_cap',null)}}
  else{const m=pbMem(c,id);if(!m||!m.character)return;if(!P._cap)pbHide(P,'_cap',{character:c.character,state:c.state});c.character=m.character;c.state=m.state;pbProxy(c,m.state)}
  pbHide(P,'_mnt',id);
  if(cb&&cb.hs){const H=cb.hs[id];if(H){cb.pc=H.pc;cb.fx=H.fx;cb.conc=H.conc;cb.react=!!H.react;cb.rageHit=!!H.rageHit;if(cb.map&&H.pos)cb.map.pc=H.pos}cb.mount=id}
}
function pbWith(c,id,fn){const was=pbCurMount(c);pbMount(c,id);try{return fn()}finally{pbMount(c,was)}}
function pbCtl(c){return c&&c.combat}

/* ---------- the new permanent captain (the old one died): the sheets swap places ---------- */
function pbSetCaptain(c,nid){
  const P=c.party;if(!P||nid===P.captain||!pbMem(c,nid))return;
  const want=pbCurMount(c);pbMount(c,P.captain);
  const cb=pbCb(c),old=P.captain,oM=pbMem(c,old),nM=pbMem(c,nid),cs=c.state,nst=nM.state;
  if(cb&&cb.hs&&cb.hs[old]&&cb.mount===old){const H=cb.hs[old];H.pc=cb.pc;H.fx=cb.fx;H.conc=cb.conc;H.react=!!cb.react;H.rageHit=!!cb.rageHit;if(cb.map)H.pos=cb.map.pc}
  pbUnproxy(nst);PB_CAMP.forEach(k=>{nst[k]=cs[k];delete cs[k]});
  oM.character=c.character;oM.state=cs;oM.cap=false;
  c.character=nM.character;c.state=nst;delete nM.character;delete nM.state;nM.cap=true;
  P.captain=nid;P.acting=null;P.actAsk=false;P.newCapAsk=false;
  c.charId=nM.libId||'';c.charName=c.character.name;c.charLabel=c.character.race+' '+c.character.class+' '+c.character.level;
  c.title=(c.character.name||'Unnamed')+' · '+((DM_SETTINGS[c.settings.setting]||['Adventure'])[0]);
  pbHide(P,'_mnt',nid);pbHide(P,'_cap',null);
  if(cb&&cb.hs){cb.mount=nid;const H=cb.hs[nid];if(H){cb.pc=H.pc;cb.fx=H.fx;cb.conc=H.conc;cb.react=!!H.react;cb.rageHit=!!H.rageHit;if(cb.map&&H.pos)cb.map.pc=H.pos}}
  pbProxy(c,oM.state);
  P.dm='';
  pbMount(c,want);
}

/* ---------- saving: always in the plain form (captain mounted), then the active hero again ---------- */
(function(){
  const bs=dmSave;
  dmSave=function(){
    const c=DM.cur;if(!pbOn(c))return bs.apply(this,arguments);
    pbUpgradeB(c);const want=pbCurMount(c);pbMount(c,c.party.captain);const cb=pbCb(c);if(cb)cb.view=want;
    try{return bs.apply(this,arguments)}finally{pbMount(c,want)}
  };
  const br=dmResume;
  dmResume=function(id){
    const r=br.apply(this,arguments);const c=DM.cur;
    try{if(pbOn(c)){pbUpgradeB(c);const cb=pbCb(c);if(cb&&cb.view)pbMount(c,cb.view);render(false)}}catch(e){console.error(e)}
    return r;
  };
})();
/* Phase A campaigns: teammates that were never set by the player become Auto with rules */
function pbUpgradeB(c){
  const P=c.party;if(!P)return;
  if(P.ctrlV!==2){P.members.forEach(m=>{if(!(m.cap||m.id===P.captain)&&m.control==='manual')m.control='auto_rules'});P.ctrlV=2}
  P.members.forEach(m=>{if(!(m.cap||m.id===P.captain)&&m.state){if(!m.state.feat)m.state.feat={rage:2,secondWind:true,loh:5,arcane:true};if(m.state.xp==null)m.state.xp=0;if(!m.state.efx)m.state.efx={}}});
}

/* ---------- the battle map for a party: 10 x 8 for one or two heroes, 12 x 10 for three or four ---------- */
function pbGrid(kind,w,h){
  const g=Array(w*h).fill('.'),sx=v=>Math.round(v*w/10),sy=v=>Math.round(v*h/8);
  const put=(x,y,ch)=>{if(x>=0&&y>=0&&x<w&&y<h)g[y*w+x]=ch};
  const scatter=(ch,n,x0,x1)=>{x0=x0==null?1:x0;x1=x1==null?w-2:x1;for(let i=0;i<n;i++)put(x0+mapR(x1-x0+1),mapR(h),ch)};
  const k=w*h/80;
  switch(kind){
    case 'cave':for(let x=0;x<w;x++){if(mapR(3))put(x,0,'#');if(mapR(3))put(x,h-1,'#')}
      for(let i=0;i<Math.round(2*k);i++){const cx=sx(2)+mapR(sx(6)),cy=sy(2)+mapR(sy(4));put(cx,cy,'#');put(cx+mapR(2),cy+1,'#')}
      scatter('~',Math.round(8*k));scatter('P',2,sx(2),sx(7));break;
    case 'forest':scatter('T',Math.round(9*k));scatter('~',Math.round(10*k));put(sx(3)+mapR(sx(4)),1+mapR(h-2),'L');break;
    case 'tavern':for(let x=0;x<w;x++)put(x,0,'#');
      for(let x=sx(2);x<sx(6);x++)put(x,1,'L');put(w-2,1,'B');put(w-1,1,'B');
      for(let i=0;i<Math.round(3*k);i++)put(sx(2)+mapR(sx(6)),sy(3)+mapR(sy(4)),'C');scatter('~',3);break;
    case 'dungeon':{for(let x=0;x<w;x++){put(x,0,'#');put(x,h-1,'#')}
      const wx=Math.floor(w/2)-1+mapR(2),g1=1+mapR(3),g2=Math.floor(h/2)+mapR(3);
      for(let y=1;y<h-1;y++)if(y!==g1&&y!==g2)put(wx,y,'#');
      put(sx(2),sy(2),'P');put(sx(2),sy(5),'P');put(sx(7),sy(2),'P');put(sx(7),sy(5),'P');scatter('~',5);break}
    case 'street':for(let x=0;x<w;x++){if(x%4!==2)put(x,0,'#');if(x%5!==1)put(x,h-1,'#')}
      put(sx(3)+mapR(sx(4)),sy(3),'L');put(sx(4)+mapR(sx(3)),sy(4),'L');
      for(let i=0;i<Math.round(3*k);i++)put(1+mapR(w-2),mapR(2)?1:h-2,mapR(2)?'C':'B');scatter('~',4);break;
    default:scatter('L',Math.round(3*k),sx(2),sx(7));scatter('~',Math.round(6*k));scatter('T',2);scatter('B',1,sx(2),sx(7));
  }
  return g;
}
function pbMapMake(c,spec){
  const cb=c.combat,ids=Object.keys(cb.hs),n=ids.length,w=n<=2?10:12,h=n<=2?8:10;
  const kind=mapKind((spec&&(spec.terrain||spec.scene||spec.map))||pbCapState(c).loc||'');
  const D8=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  for(let t=0;t<80;t++){
    const k=t<50?kind:'open',g=pbGrid(k,w,h);
    const M={w,h,kind:k,g:g.join(''),ceil:MAP_CEIL[k]||60,pc:{x:0,y:0}};
    const free=(x0,x1)=>{const o=[];for(let y=0;y<h;y++)for(let x=x0;x<=x1;x++)if(g[y*w+x]==='.')o.push([x,y]);return o};
    const L=free(0,w===10?2:3),R=free(w-4,w-1);if(L.length<n||R.length<cb.foes.length)continue;
    const inL=new Set(L.map(p=>p[1]*w+p[0])),start=L[mapR(L.length)],pos=[start],seen=new Set([start[1]*w+start[0]]),q=[start];
    while(q.length&&pos.length<n){const [x,y]=q.shift();for(const [dx,dy] of D8){const nx=x+dx,ny=y+dy,kk=ny*w+nx;if(seen.has(kk)||!inL.has(kk))continue;seen.add(kk);pos.push([nx,ny]);q.push([nx,ny]);if(pos.length>=n)break}}
    if(pos.length<n)continue;
    ids.forEach((id,i)=>{cb.hs[id].pos={x:pos[i][0],y:pos[i][1]}});
    const RR=R.slice();cb.foes.forEach(f=>{const i=mapR(RR.length),p=RR.splice(i,1)[0];f.x=p[0];f.y=p[1];f.alt=MON[f.key].fly?Math.min(10,M.ceil):0;f.react=false});
    cb.map=M;M.pc=cb.hs[cb.mount].pos;
    const ok=cb.foes.every(f=>{const Dj=mapDij(c,f.id,Infinity,{ignoreCreatures:true});return pos.some(p=>Dj.cost[p[1]*w+p[0]]<Infinity)});
    if(ok)return;
  }
}
function pbMapIntro(c){
  const cb=c.combat,M=cb.map;if(!M)return;
  const near=f=>Math.min(...pbFighters(c).map(id=>mapDist({x:f.x,y:f.y,alt:f.alt||0,sz:F2_SIZE[f.key]==='Large'?2:1},mapTok(c,id))));
  dmLog('sys','Battle map ('+M.kind+', '+M.w+' by '+M.h+' squares of 5 ft): '+pbFighters(c).map(id=>pbName(c,id)+' at '+mapName(mapTok(c,id).x,mapTok(c,id).y)).join(', ')+'. '+
    cb.foes.map(f=>f.name+' at '+mapName(f.x,f.y)+(f.alt?', flying '+f.alt+' ft up':'')+', '+near(f)+' ft from the nearest hero').join('; ')+'.');
}
(function(){
  const bt=mapTok;mapTok=function(c,id){const cb=pbCb(c);if(cb&&cb.hs&&cb.hs[id]){if(id===cb.mount&&cb.map)return {x:cb.map.pc.x,y:cb.map.pc.y,alt:0};const p=cb.hs[id].pos;return {x:p.x,y:p.y,alt:0}}return bt.apply(this,arguments)};
  const bw=mapWho;mapWho=function(c,x,y){const r=bw.apply(this,arguments);if(r)return r;const cb=pbCb(c);if(!cb||!cb.hs)return r;for(const id in cb.hs){if(id===cb.mount)continue;const p=cb.hs[id].pos;if(p&&p.x===x&&p.y===y&&!pbDead(pbSt(c,id)))return id}return ''};
  const bh=mapHostileAt;mapHostileAt=function(c,id,x,y){const r=bh.apply(this,arguments);if(r)return r;const cb=pbCb(c);if(!cb||id==='pc'||!cb.hs)return r;for(const h in cb.hs){if(h===cb.mount)continue;const p=cb.hs[h].pos;if(p&&p.x===x&&p.y===y&&!pbDead(pbSt(c,h)))return true}return false};
})();

/* ---------- start: every living hero rolls initiative ---------- */
function pbCombatStart(c,spec){
  const P=c.party,ids=pbLiving(c);if(!ids.length)return false;
  ids.forEach(id=>pbWith(c,id,()=>{dmFeat(c)}));
  const list=Array.isArray(spec&&spec.enemies)?spec.enemies:[],keys=[],bad=[];
  list.slice(0,8).forEach(e=>{const k=dmMonKey(e&&(e.type||e.monster||e.key));if(!k){bad.push(String(e&&(e.type||e.name)||'?').slice(0,30));return}keys.push({k,name:dmClean(e.name,40).replace(/[<>]/g,'')})});
  if(!keys.length){dmLog('sys','The Dungeon Master tried to start a fight with enemies the app does not know ('+(bad.join(', ')||'none')+'), so no combat started.');return false}
  const cut=Math.max(0,list.length-8); /* a party fight takes the enemies the DM chose, at most 8 (scaling by party size comes later) */
  const seen={};keys.forEach(x=>{const n=x.name||MON[x.k].name;seen[n]=(seen[n]||0)+1});
  const cnt={};
  const foes=keys.map((x,i)=>{const M=MON[x.k];let n=x.name||M.name;if(seen[n]>1){cnt[n]=(cnt[n]||0)+1;n+=' '+cnt[n]}return {id:'e'+(i+1),key:x.k,name:n,hp:M.hp,max:M.hp,ac:M.ac,cond:[],fx:{},status:'active',dodge:false}});
  const order=[],parts=[];
  ids.forEach(id=>pbWith(c,id,()=>{const r=dmDoRoll(c,{kind:'check',ab:'dex',dc:10,adv:'normal'}),nm=pbName(c,id);
    order.push({id,hero:true,name:nm,init:r.total,tb:cbMod(c,'dex')+0.5-pbIdx(c,id)*0.01});parts.push(nm+' '+r.total+' (d20 ['+r.dice.join(', ')+']'+(r.lucky?' Lucky':'')+' '+sg(r.bonus)+')')}));
  foes.forEach(f=>{const d=dmDie(20),m=MON[f.key].ab.dex;order.push({id:f.id,name:f.name,init:d+m,tb:m});parts.push(f.name+' '+(d+m)+' (d20 ['+d+'] '+sg(m)+')')});
  order.sort((a,b)=>b.init-a.init||b.tb-a.tb);
  const first=ids.includes(P.captain)?P.captain:ids[0];
  pbMount(c,P.captain);
  const cb={round:0,turn:order.length-1,order,foes,fx:{},conc:null,pc:cbFresh(c),react:false,events:[],plans:{},prompt:null,cur:null,
    party:true,hs:{},mount:null,pevents:[],asked:-1,targets:{},intents:{}};
  ids.forEach(id=>{cb.hs[id]={pc:cbFresh(c),fx:{},conc:null,react:false,rageHit:false,pos:{x:0,y:0}}});
  c.combat=cb;cb.mount=first;
  /* lasting buffs and concentration come along (same rule as for a single hero) */
  ids.forEach(id=>{const H=cb.hs[id],R=fxRecs(pbSt(c,id));
    FX_CARRY.forEach(k=>{if(R[k]){H.fx[k]=true;if(R[k].left!=null){R[k].left=R[k].left*10;R[k].max=R[k].max?R[k].max*10:R[k].left;R[k].unit='rounds';R[k].t=R[k].t==='minutes'?'rounds':R[k].t}}});
    if(R.conc){H.conc={spell:R.conc.spell};R.conc.left=R.conc.left*10;R.conc.max=(R.conc.max||R.conc.left)*1;R.conc.unit='rounds'}});
  if(cb.hs[P.captain]){cb.mount=P.captain;const H=cb.hs[P.captain];cb.pc=H.pc;cb.fx=H.fx;cb.conc=H.conc;cb.react=false;cb.rageHit=false;pbHide(P,'_mnt',P.captain)}
  else{cb.mount=null;pbMount(c,first)}
  pbMapMake(c,spec);
  ids.forEach(id=>pbWith(c,id,()=>{const was=FX.quiet;FX.quiet=true;fxSync(c);FX.quiet=was;c.state.rest=false}));
  c.pending=null;c.suggestions=[];c.postCombat=null;P.acting=null;P.actAsk=false;
  dmLog('sys','Combat begins! '+foes.map(f=>f.name).join(', ')+(cut?' (the app keeps at most 8 enemies, so '+cut+' did not join)':'')+(bad.length?' (unknown enemies ignored: '+bad.join(', ')+')':''));
  cbLog(c,'Initiative: '+parts.join(', ')+'. Turn order: '+order.map(o=>o.name).join(' → '));
  pbMapIntro(c);
  return true;
}
/* the checkpoint for "Retry fight": the whole fight as it was when it began */
function pbCheckpoint(c,next){
  const want=pbCurMount(c);pbMount(c,c.party.captain);
  const states={};pbIds(c).forEach(id=>{states[id]=libCopy(pbSt(c,id))});
  c.pbCheck={next,logLen:c.log.length,states,combat:libCopy(c.combat),blog:c.blog?libCopy(c.blog):null,summary:c.summary||'',captain:c.party.captain,view:want};
  pbMount(c,want);
}
function pbRetry(c){
  const K=c.pbCheck;if(!K)return;
  const P=c.party;pbMount(c,P.captain);
  if(P.captain!==K.captain&&pbMem(c,K.captain)){pbSetCaptain(c,K.captain);pbMount(c,P.captain)}
  pbIds(c).forEach(id=>{const s=libCopy(K.states[id]);if(!s)return;if(id===P.captain){c.state=s}else{const m=pbMem(c,id);m.state=s}});
  c.combat=libCopy(K.combat);c.combat.mount=P.captain;pbHide(P,'_mnt',P.captain);
  c.log=c.log.slice(0,K.logLen);if(K.blog)c.blog=libCopy(K.blog);c.summary=K.summary;
  P.acting=null;P.actAsk=false;P.newCapAsk=false;delete c.pbWipe;c.postCombat=null;c.awaiting=null;
  const H=c.combat.hs[P.captain];if(H){c.combat.pc=H.pc;c.combat.fx=H.fx;c.combat.conc=H.conc;c.combat.react=!!H.react;if(c.combat.map&&H.pos)c.combat.map.pc=H.pos}
  pbMount(c,K.view||P.captain);
  dmLog('sys','Retry: the fight starts again from the beginning (the checkpoint saved when it began).');
  VIS.cbRev=null;VIS.cbMarks=[];DM.err='';
  if(K.next==='ask')cbAsk(c,{type:'combat',phase:'start',text:'Combat begins'});else pbRun(c);
}

/* ---------- the turn loop ---------- */
function pbPace(){return !PBX.noPace&&typeof pxPaceOn==='function'&&pxPaceOn()}
function pbAllOut(c){const ids=pbFighters(c).filter(id=>!pbDead(pbSt(c,id)));return ids.length>0&&ids.every(id=>{const s=pbSt(c,id);return s.hp===0&&s.death.stable})}
function pbPromptHero(c){const cb=c.combat,p=cb.prompt;return (p&&p.hero)||cb.ftarget||cb.mount}
/* captain watch: acting captain while the captain is down, a new captain if the captain dies, game over if everyone dies */
function pbWatch(c){
  const P=c.party,cb=pbCb(c);
  if(cb&&pbFighters(c).every(id=>pbDead(pbSt(c,id)))){
    if(!c.pbWipe){c.pbWipe={t:Date.now()};pbMount(c,P.captain);dmLog('sys','Every hero has fallen. The party is wiped out.')}
    return true;
  }
  const cs=pbSt(c,P.captain);
  if(pbDead(cs)){P.actAsk=false;if(!P.newCapAsk&&pbLiving(c).length)P.newCapAsk=true}
  else if(cs&&cs.hp===0){if(!P.acting&&!P.actAsk&&pbLiving(c).some(id=>id!==P.captain&&pbConscious(pbSt(c,id))))P.actAsk=true}
  else if(P.acting||P.actAsk){const had=P.acting;P.acting=null;P.actAsk=false;if(had)dmLog('sys',pbName(c,P.captain)+' is conscious again, so the captain’s crown returns to '+pbName(c,P.captain)+'.')}
  return false;
}
function pbRun(c){
  let guard=0;
  while(guard++<120){
    const cb=c.combat;if(!cb||!cb.party)return;
    if(pbWatch(c))return;
    if(cb.prompt){const h=pbPromptHero(c);pbMount(c,h);if(pbCtrl(c,h)!=='manual'){pbAutoReact(c);return}return}
    if(cb.cur==='pc'||cb.autoHold||cb.aiWait)return;
    if(!cb.foes.some(cbActive)){cbFinish(c,'victory');return}
    if(pbAllOut(c)){cbFinish(c,'down');return}
    const n=cb.order.length,nt=(cb.turn+1)%n,no=cb.order[nt],rnd=nt===0?cb.round+1:cb.round;
    if(!no.hero){const f=cbFoe(c,no.id);if(f&&cbActive(f)&&!cb.plans[f.id]&&cb.asked!==rnd&&DM.fn&&DM.ai==='on'){cb.asked=rnd;pbAsk(c);return}}
    cb.turn=nt;if(nt===0)cb.round++;
    if(no.hero){
      const id=no.id;if(!cb.hs[id]||pbDead(pbSt(c,id)))continue;
      const r=pbHeroTurn(c,id);
      if(r==='skip'){pbEndTurn(c,true);continue}
      if(r==='manual')return;
      if(r==='dsave'){cb.dsave=true;return}
      if(pbPace()){cb.autoHold={id};return}
      if(pbAutoGo(c,true)==='wait')return;
      continue;
    }
    const f=cbFoe(c,no.id);if(!f||!cbActive(f))continue;
    cb.cur=f.id;cb.hero=null;
    if(pbFoeTurn(c,f)==='paused')continue;
  }
}
function pbAsk(c){
  const cb=c.combat,text=cb.pevents.join(' | ')||'The heroes did nothing notable.';cb.pevents=[];
  cbAsk(c,{type:'combat',phase:'turn',text});
}
function pbHeroTurn(c,id){
  const cb=c.combat;pbMount(c,id);const st=c.state;
  cb.cur='pc';cb.hero=id;cb.dsave=false;cb.tctl=pbCtrl(c,id);
  fxPcTurnStart(c);FX.src='';
  cb.pc=cbFresh(c);cb.react=false;cb.events=[];
  if(cb.fx.shield)delete cb.fx.shield;
  if(cb.fx.rage){cb.fx.rage--;if(cb.fx.rage<=0){cb.fx.rage=0;cbLog(c,'Your Rage ends.')}}
  if(cb.fx.heroism&&st.hp>0){const m=typeof cb.fx.heroism==='number'?cb.fx.heroism:cbSpellStats(c,{}).mod;if(m>st.temp){st.temp=m;cbLog(c,'Heroism: you gain '+m+' temporary HP.')}}
  fxSync(c);
  if(st.hp===0&&!st.death.dead){
    if(st.death.stable){cbLog(c,'Your turn: you are unconscious but stable.');cbEv(c,'Unconscious and stable');return 'skip'}
    return cb.tctl==='manual'?'dsave':'auto';
  }
  return cb.tctl==='manual'?'manual':'auto';
}
/* a death saving throw for the mounted hero, rolled by the app (standard 5E) */
function pbDeathSave(c){
  const cb=c.combat,st=c.state,r=dmDoRoll(c,{kind:'death'}),d=st.death;
  let t='Your turn, round '+cb.round+': death saving throw (rolled by the app) d20 ['+r.dice.join(', ')+']'+(r.lucky?' (Lucky)':'')+' = '+r.kept;
  if(r.nat20){st.hp=1;dmRevive(st);t+=' → natural 20! You regain 1 HP and wake up (still prone).';cbLog(c,t);cbEv(c,'Death save: natural 20, back up with 1 HP');cb.dsave=false;fxSync(c);pbWatch(c);return 'up'}
  if(r.success)d.s++;else d.f+=r.nat1?2:1;
  t+=r.success?' → success':r.nat1?' → natural 1: two failures':' → failure';
  t+=' ('+d.s+' successes, '+Math.min(3,d.f)+' failures)';
  if(d.f>=3){d.dead=true;t+='. You die.'}else if(d.s>=3){d.stable=true;d.s=0;d.f=0;t+='. You are stable, but still unconscious.'}
  cbLog(c,t);cbEv(c,'Death save: '+(d.dead?'third failure, dies':d.stable?'third success, stable':r.success?'success':'failure'));
  fxSync(c);
  return d.dead?'dead':'done';
}
function pbEndTurn(c,noRun){
  const cb=c.combat;if(!cb)return;
  if(cb.cur==='pc'){fxPcTurnEnd(c);fxSync(c)}
  const id=cb.hero;if(id&&cb.events.length)cb.pevents.push(pbName(c,id)+': '+cb.events.join('; '));
  cb.events=[];cb.cur=null;cb.dsave=false;cb.hero=null;
  pbSyncAll(c);
  if(!noRun)pbRun(c);
}
/* effect records follow the rules switches for every hero, not only the one acting */
function pbSyncAll(c){
  const cb=pbCb(c);if(!cb)return;const was=FX.quiet;
  pbFighters(c).forEach(id=>{if(id!==cb.mount)pbWith(c,id,()=>{fxSync(c)})});
  FX.quiet=was;
}
/* enemies: the AI's intent names a hero; the app checks it and falls back to the nearest, then weakest, standing hero */
function pbPickTarget(c,f,plan){
  const cb=c.combat,ids=pbFighters(c).filter(id=>!pbDead(pbSt(c,id)));if(!ids.length)return null;
  const charmBy=f.fx.charmed&&f.fxBy?f.fxBy.charmed:null;
  const want=String(cb.targets[f.id]||'').toLowerCase().trim(),intent=String(cb.intents[f.id]||'').toLowerCase(),words=want+' '+intent;
  let pick=null;
  if(want)pick=ids.find(id=>pbName(c,id).toLowerCase()===want)||ids.find(id=>pbName(c,id).toLowerCase().split(/\s+/)[0]===want.split(/\s+/)[0]);
  if(!pick&&words.trim())pick=ids.find(id=>{const cl=String(pbCS(c,id).character.class||'').toLowerCase();return cl&&new RegExp('\\b'+cl+'\\b').test(words)})||
    ids.find(id=>{const nm=pbName(c,id).toLowerCase().split(/\s+/)[0];return nm.length>2&&words.indexOf(nm)>=0});
  if(pick&&pick===charmBy)pick=null;
  delete cb.targets[f.id];delete cb.intents[f.id];
  if(pick){cb.tpick='intent';return pick}
  const ok=ids.filter(id=>id!==charmBy),stand=ok.filter(id=>pbSt(c,id).hp>0),pool=(stand.length?stand:ok.length?ok:ids).slice();
  const me={x:f.x,y:f.y,alt:f.alt||0},dist=id=>cb.map?mapDist(me,mapTok(c,id)):0;
  pool.sort((a,b)=>dist(a)-dist(b)||pbSt(c,a).hp-pbSt(c,b).hp);
  cb.tpick='fallback';
  return pool[0];
}
function pbFoeTurn(c,f){
  const cb=c.combat,tgt=pbPickTarget(c,f,cb.plans[f.id]);if(!tgt)return 'done';
  cb.ftarget=tgt;pbMount(c,tgt);
  const charm=f.fx.charmed&&f.fxBy&&f.fxBy.charmed&&f.fxBy.charmed!==tgt;if(charm)delete f.fx.charmed;
  try{return cbFoeTurn(c,f)}finally{if(charm&&cbActive(f))f.fx.charmed=true}
}

/* ---------- reactions: any hero whose reach an enemy leaves can make an opportunity attack ---------- */
function pbOACheck(c,h,f,nx){
  return pbWith(c,h,()=>{const o=cbMapPcCanOA(c,f);if(!o)return null;const p=mapTok(c,'pc');return mapDist(f,p)<=o.reach&&mapDist(nx,p)>o.reach?o:null});
}
function pbAutoOA(c,h,f,o){pbWith(c,h,()=>{FX.src='You';try{c.combat.react=true;cbMapPcStrike(c,f,o.w)}finally{FX.src=''}});cbMapFalls(c)}
(function(){
  const bw=cbMapWalk;
  cbMapWalk=function(c,f){
    if(!pbCb(c))return bw.apply(this,arguments);
    const cb=c.combat,S=cb.fstate;S.oaDone=S.oaDone||[];
    if(!S.from&&S.steps.length)S.from={x:f.x,y:f.y,alt:f.alt||0};
    while(S.steps.length){
      if(!cbActive(f)||cbHelpless(f)){S.steps=[];break}
      const nx=S.steps[0];
      if(!S.disengage){
        for(const h of pbFighters(c)){
          if(S.oaDone.includes(h))continue;const o=pbOACheck(c,h,f,nx);if(!o)continue;S.oaDone.push(h);
          if(pbCtrl(c,h)==='manual'){cb.prompt={kind:'oa',foe:f.id,why:'move',hero:h};return 'paused'}
          pbAutoOA(c,h,f,o);if(!cbActive(f)||cbHelpless(f)){S.steps=[];break}
        }
        if(!S.steps.length)break;
      }
      S.steps.shift();S.spent+=(nx.alt!==(f.alt||0))?5:mapStepCost(cb.map,nx.x,nx.y,!!MON[f.key].fly,f.id);
      f.x=nx.x;f.y=nx.y;f.alt=nx.alt;
    }
    if(S.from){
      const a=S.from,moved=a.x!==f.x||a.y!==f.y||a.alt!==(f.alt||0);
      if(moved)cbLog(c,f.name+' moves from '+mapName(a.x,a.y)+(a.alt?' ('+a.alt+' ft up)':'')+' to '+mapName(f.x,f.y)+(f.alt?' ('+f.alt+' ft up)':'')+(S.disengage?' after disengaging':'')+': '+S.spent+' ft, now '+mapD(c,f.id,'pc')+' ft from you.');
      S.from=null;S.spent=0;
    }
    return 'done';
  };
  const bt=cbMapFoeTurn;
  cbMapFoeTurn=function(c,f,plan,act){
    if(pbCb(c)&&act==='flee'){c.combat.fstate={id:f.id,phase:'flee',plan,oaDone:[]};return pbFleeStep(c,f)}
    return bt.apply(this,arguments);
  };
  const br=cbMapResume;
  cbMapResume=function(c,f){const cb=pbCb(c);if(cb&&cb.fstate&&cb.fstate.id===f.id&&cb.fstate.phase==='flee')return pbFleeStep(c,f);return br.apply(this,arguments)};
  const bo=cbMapOAAnswer;
  cbMapOAAnswer=function(c,p,yes){
    const cb=pbCb(c);if(!cb)return bo.apply(this,arguments);
    const f=cbFoe(c,p.foe),tgt=cb.ftarget||cb.mount;
    pbMount(c,p.hero||tgt);const o=cbMapPcCanOA(c,f);
    if(yes&&o&&cbActive(f)){cb.react=true;cbMapPcStrike(c,f,o.w)}else cbLog(c,'You let '+f.name+' go without an opportunity attack.');
    cbMapFalls(c);pbMount(c,tgt);
    return cbMapResume(c,f);
  };
})();
function pbFleeStep(c,f){
  const cb=c.combat,S=cb.fstate;
  for(const h of pbFighters(c)){
    if(S.oaDone.includes(h)||!cbActive(f)||cbHelpless(f))continue;
    const o=pbWith(c,h,()=>{const x=cbMapPcCanOA(c,f);return x&&mapD(c,'pc',f.id)<=x.reach?x:null});if(!o)continue;S.oaDone.push(h);
    if(pbCtrl(c,h)==='manual'){cb.prompt={kind:'oa',foe:f.id,why:'flee',hero:h};return 'paused'}
    pbAutoOA(c,h,f,o);
  }
  cb.fstate=null;if(cbActive(f)&&!cbHelpless(f)){f.status='fled';cbLog(c,f.name+' flees the fight.');cbFoeLine(c,S.plan&&S.plan.text)}
  return 'done';
}
/* an auto hero answers its own reaction prompt: Shield when it turns a hit into a miss, Hellish Rebuke, opportunity attacks */
function pbAutoReact(c){
  const cb=c.combat,p=cb.prompt,f=p&&cbFoe(c,p.foe);let yes=false;
  if(p.kind==='shield')yes=true;
  else if(p.kind==='rebuke')yes=!!(f&&cbActive(f));
  else if(p.kind==='oa')yes=true;
  cbAnswer(c,yes);
}
(function(){
  const ba=cbAnswer;
  cbAnswer=function(c,yes){const cb=pbCb(c);if(cb&&cb.prompt){const p=cb.prompt;if(!(p.kind==='oa'&&p.hero))pbMount(c,pbPromptHero(c))}return ba.apply(this,arguments)};
})();

/* ---------- concentration and spell effects belong to the hero who cast them ---------- */
(function(){
  const ec=cbEndConc;
  cbEndConc=function(c,why){
    const cb=pbCb(c);if(!cb||!cb.conc)return ec.apply(this,arguments);
    const me=cb.mount,keep=[];
    cb.foes.forEach(f=>{const by=f.fxBy||{};['bane','faerie','hexed','trueStrike','entangled','laugh'].forEach(k=>{if(f.fx[k]&&by[k]&&by[k]!==me){keep.push([f,k,f.fx[k]]);delete f.fx[k]}})});
    try{return ec.apply(this,arguments)}finally{keep.forEach(([f,k,v])=>{f.fx[k]=v})}
  };
  const cast=cbCast;
  cbCast=function(c,raw,tids){
    const cb=pbCb(c);if(!cb)return cast.apply(this,arguments);
    const info=dmSpellInfo(raw);
    if(info.k==='heal'&&PBX.healTo&&PBX.healTo!==cb.mount){const to=PBX.healTo;PBX.healTo=null;return pbHealAlly(c,raw,to)}
    PBX.healTo=null;
    const before=cb.foes.map(f=>Object.keys(f.fx));
    const r=cast.apply(this,arguments);
    if(!r)cb.foes.forEach((f,i)=>{Object.keys(f.fx).forEach(k=>{if(!before[i].includes(k)){f.fxBy=f.fxBy||{};f.fxBy[k]=cb.mount}})});
    return r;
  };
  const nr=fxNewRec;
  fxNewRec=function(c,who,k){const r=nr.apply(this,arguments);const cb=pbCb(c);if(cb&&who!=='pc'&&/^You/.test(r.src||''))r.hero=cb.mount;return r};
  /* foe effect clocks tick on the turn of the hero who caused them (enemy-caused ones on the round's first hero turn) */
  const filt=(c,fn)=>{
    const cb=pbCb(c);if(!cb)return fn();
    const me=cb.mount,first=pbFirstHero(c)===me,keep=[];
    cb.foes.forEach(f=>{const R=fxRecs(f),sub={};Object.keys(R).forEach(k=>{const r=R[k];if(r.hero?r.hero===me:first)sub[k]=r});keep.push([f,R,Object.keys(sub)]);f.efx=sub});
    try{return fn()}finally{keep.forEach(([f,R,ks])=>{const sub=f.efx;ks.forEach(k=>{if(sub[k])R[k]=sub[k];else delete R[k]});f.efx=R})}
  };
  const ts=fxPcTurnStart;fxPcTurnStart=function(c){return filt(c,()=>ts.apply(this,[c]))};
  const te=fxPcTurnEnd;fxPcTurnEnd=function(c){return filt(c,()=>te.apply(this,[c]))};
})();
function pbFirstHero(c){const cb=c.combat;const o=cb.order.find(x=>x.hero&&cb.hs[x.id]&&!pbDead(pbSt(c,x.id)));return o?o.id:null}

/* ---------- healing an ally (Cure Wounds, Healing Word, Lay on Hands) ---------- */
const PB_HEAL_RG={'Cure Wounds':5,'Healing Word':60};
function pbHealRange(c,to,ft){const cb=c.combat;if(!cb.map)return 0;return mapDist(mapTok(c,'pc'),mapTok(c,to))}
function pbHealAlly(c,raw,to){
  const chk=cbCastCheck(c,raw);if(chk.err)return chk.err;
  const info=chk.info,cb=c.combat,pc=cb.pc,st=c.state,S2=cbSpellStats(c,info),ts=pbSt(c,to),nm=pbName(c,to);
  if(!ts||pbDead(ts))return nm+' is beyond healing.';
  const rg=PB_HEAL_RG[info.name]||5,d=pbHealRange(c,to);if(d>rg)return nm+' is '+d+' ft away: '+info.name+' reaches '+(rg<=5?'only by touch (5 ft)':rg+' ft')+'.';
  if(info.t==='bonus'){pc.bonus=true;pc.bonusSpell=true}else{pc.act=true;if(info.l>0)pc.leveledAction=true}
  const slotTxt=info.l>0?cbSpendSlot(c,info):'';
  const dr=cbRoll(info.d,false),n=Math.max(0,dr.total+S2.mod),was=ts.hp;
  const got=pbWith(c,to,()=>cbHealPc(c,n));
  cbLog(c,'You cast '+info.name+' on '+nm+slotTxt+': '+dr.text+' '+sg(S2.mod)+' = '+n+' → +'+got+' HP ('+nm+': '+ts.hp+'/'+ts.hpMax+')'+(was===0&&ts.hp>0?'. '+nm+' wakes up.':'.'));
  cbEv(c,info.name+' on '+nm+': healed '+got+' HP'+(was===0&&ts.hp>0?', back on their feet':''));
  pbSyncAll(c);pbWatch(c);
  return '';
}
function pbLayOnHands(c,to){
  const cb=c.combat,pc=cb.pc,F=dmFeat(c);if(!cbCanAct(c))return 'You cannot act right now.';
  if(cbCls(c)!=='Paladin')return 'Not available.';if(pc.act)return 'You already used your action.';if(F.loh<=0)return 'Your Lay on Hands pool is empty.';
  if(!to||to===cb.mount)return cbFeature(c,'loh');
  const ts=pbSt(c,to),nm=pbName(c,to);if(!ts||pbDead(ts))return nm+' is beyond healing.';if(ts.hp>=ts.hpMax)return nm+' is at full HP.';
  const d=pbHealRange(c,to);if(d>5)return nm+' is '+d+' ft away: Lay on Hands needs a touch (5 ft).';
  const n=Math.min(F.loh,ts.hpMax-ts.hp),was=ts.hp;pc.act=true;F.loh-=n;pbWith(c,to,()=>cbHealPc(c,n));
  cbLog(c,'Lay on Hands: you restore '+n+' HP to '+nm+' ('+ts.hp+'/'+ts.hpMax+'; '+F.loh+' left in the pool)'+(was===0?'. '+nm+' wakes up.':'.'));cbEv(c,'Lay on Hands on '+nm+' (+'+n+' HP)');
  pbSyncAll(c);pbWatch(c);return '';
}

/* ---------- Sneak Attack in a party: also when another hero is within 5 ft of the target (SRD) ---------- */
(function(){
  const at=cbAttack;
  cbAttack=function(c,name,tid,sit,kind){
    const cb=pbCb(c);if(!cb)return at.apply(this,arguments);
    const r=pbAttack(c,name,tid,sit,kind);if(!r&&c.combat)c.combat.rageHit=true;return r;
  };
})();
function pbAllyNear(c,f){const cb=c.combat;if(!cb.map)return false;const t={x:f.x,y:f.y,alt:f.alt||0};return pbFighters(c).some(h=>h!==cb.mount&&pbConscious(pbSt(c,h))&&mapDist(mapTok(c,h),t)<=5)}
function pbAttack(c,name,tid,sit,kind){
  const cb=c.combat,pc=cb.pc,f=cbFoe(c,tid),w=cbWeapon(c,name);
  if(!cbCanAct(c)||!f||!cbActive(f)||!w)return 'Pick a weapon and a target.';
  const ex=cbAtkEx(c,f,w);if(ex&&ex.err)return ex.err;
  if(kind==='action'){if(pc.act)return 'You already used your action.';pc.act=true;pc.attackAction=true;pc.attackWith=name}
  else{if(pc.bonus)return 'You already used your bonus action.';if(!cbBonusAttacks(c).some(b=>b.kind===kind&&b.weapons.includes(name)))return 'That bonus attack is not available.';pc.bonus=true}
  const ally=pbAllyNear(c,f);
  const h=cbPcHit(c,f,w.bonus,ex?ex.ranged:w.ranged,sit,ex);
  let t=(kind==='offhand'?'Off-hand attack':kind==='martial'?'Martial Arts bonus strike':'You attack')+' '+f.name+' with '+name+': '+h.txt;
  if(h.hit){
    let dice=w.dice;
    if(kind==='offhand'&&!cbHasFeat(c,'Fighting Style: Two-Weapon Fighting')){const m=dice.match(/^(\d+d\d+)([+-]\d+)?$/);if(m&&m[2]&&+m[2]>0)dice=m[1]}
    const gwf=cbHasFeat(c,'Fighting Style: Great Weapon Fighting')&&!w.ranged&&(w.twoH||/versatile/.test((WEAP[name.toLowerCase()]||{}).props||''));
    const d=cbRoll(dice,h.crit,{gwf});let total=d.total,extra='';
    const strMelee=!(ex?ex.ranged:w.ranged)&&(!w.finesse||cbMod(c,'str')>=cbMod(c,'dex'));
    if(cb.fx.rage&&strMelee){const rb=cbRageDmg(c);total+=rb;extra+=' + Rage '+rb}
    if(cbCls(c)==='Rogue'&&!pc.sneak&&(h.mode==='adv'||(ally&&h.mode!=='dis'))&&(w.finesse||w.ranged)){const s=cbRoll(lvSneak(c),h.crit);total+=s.total;pc.sneak=true;extra+=' + Sneak Attack '+s.text+(h.mode!=='adv'?' (an ally is next to it)':'')}
    t+='. Damage '+d.text+extra+' = '+total+' '+w.type+cbFoeDamage(c,f,total,w.type,{crit:h.crit,byPc:true});
    if(f.fx.hexed&&f.hp>0&&cbActive(f)&&(!f.fxBy||!f.fxBy.hexed||f.fxBy.hexed===cb.mount)){const x=cbRoll('1d6',h.crit);t+='. Hex '+x.text+' = '+x.total+' necrotic'+cbFoeDamage(c,f,x.total,'necrotic',{byPc:true})}
    cbEv(c,(kind==='action'?'Attacked ':'Bonus attack on ')+f.name+' with '+name+': '+(h.crit?'critical hit':'hit')+', '+(f.status==='dead'?f.name+' is defeated':f.name+' wounded'));
  }else cbEv(c,(kind==='action'?'Attacked ':'Bonus attack on ')+f.name+' with '+name+': missed');
  t+=cbEndSanctuary(c);
  cbLog(c,t);return '';
}

/* ---------- the turn loop takes over from the single-hero one ---------- */
(function(){
  const bb=cbBegin;
  cbBegin=function(c,spec){
    if(!pbOn(c))return bb.apply(this,arguments);
    if(!pbCombatStart(c,spec))return;
    c.followUp=null;c.queuedEvent=null;DM.cui={};
    const first=c.combat.order[0];
    pbCheckpoint(c,first.hero?'run':'ask');
    if(first.hero)pbRun(c);else{c.combat.asked=1;cbAsk(c,{type:'combat',phase:'start',text:'Combat begins'})}
  };
  const br=cbRun;cbRun=function(c){if(pbCb(c))return pbRun(c);return br.apply(this,arguments)};
  const be=cbEndTurn;cbEndTurn=function(c){if(pbCb(c))return pbEndTurn(c);return be.apply(this,arguments)};
  const bf=cbFinish;cbFinish=function(c,why){if(pbCb(c))return pbFinish(c,why);return bf.apply(this,arguments)};
  const bh=dmCombatHandle;
  dmCombatHandle=function(c,o,input){
    const cb=pbCb(c);
    if(cb){cb.targets={};cb.intents={};(Array.isArray(o&&o.enemies)?o.enemies:[]).forEach(p=>{if(p&&typeof p==='object'&&cb.foes.some(f=>f.id===p.id)){cb.targets[p.id]=dmClean(p.target,60);cb.intents[p.id]=dmClean(p.intent,80)}})}
    return bh.apply(this,arguments);
  };
  const ba=dmAfterState;
  dmAfterState=function(c){
    if(pbOn(c)&&!c.combat&&c.state.death.dead&&pbLiving(c).length){c.party.newCapAsk=true;c.pending=null;return}
    return ba.apply(this,arguments);
  };
})();

/* ---------- the end of a fight ---------- */
function pbFxFinish(c){
  const cb=c.combat,R=fxRecs(c.state),carry={},lines=[];
  const concSp=cb.conc&&cb.conc.spell,concKey=concSp&&FX_CONC_KEY[concSp],concLeft=R.conc?R.conc.left:0;
  FX_CARRY.forEach(k=>{if(!cb.fx[k])return;const isConc=concKey===k,left=isConc?concLeft:(R[k]&&R[k].left)||0;
    if(left>10)carry[k]={left:Math.ceil(left/10),max:Math.ceil(((isConc?(R.conc&&R.conc.max):(R[k]&&R[k].max))||left)/10),conc:isConc};
    else lines.push(FX_SPELL[k]+' ends (the fight is over and its minute has passed).')});
  if(cb.fx.rage)lines.push('Rage ends (the fight is over).');
  if(concSp&&!(concKey&&carry[concKey]))lines.push('Concentration on '+concSp+' ends (the fight is over).');
  return {carry,lines};
}
function pbFxAfter(c,x,name){
  const R=fxRecs(c.state);
  Object.keys(R).forEach(k=>{if(FX_PC_FX.includes(k)||['dodge','disengage','conc'].includes(k))delete R[k]});
  Object.keys(x.carry).forEach(k=>{const y=x.carry[k];R[k]=y.conc?{t:'conc',src:'You ('+FX_SPELL[k]+')'}:{t:'minutes',left:y.left,max:y.max,src:'You ('+FX_SPELL[k]+')',unit:'minutes'};if(y.conc)R.conc={t:'minutes',unit:'minutes',left:y.left,max:y.max,spell:FX_SPELL[k],src:'You'};x.lines.push(FX_SPELL[k]+' continues: '+y.left+' minute'+(y.left===1?'':'s')+' left.')});
  x.lines.forEach(t=>dmLog('sys',name+': '+t,{fx:true}));
  FX.quiet=true;fxSync(c);FX.quiet=false;
}
function pbFinish(c,why){
  const cb=c.combat,P=c.party;
  if(why==='dead'){
    if(pbWatch(c))return;
    if(cb.cur==='pc'&&pbDead(c.state))pbEndTurn(c);
    return;
  }
  const ids=pbFighters(c),living=ids.filter(id=>!pbDead(pbSt(c,id)));
  const counts=f=>why==='escaped'||why==='down'?(f.status==='dead'||f.status==='surrendered'):true;
  const xp=cb.foes.filter(counts).reduce((a,f)=>a+MON[f.key].xp,0);
  const fxs={};
  ids.forEach(id=>pbWith(c,id,()=>{dmFeat(c);fxs[id]=pbFxFinish(c);cbEndConc(c,'the fight is over');if(c.state.hp>0)c.state.cond=c.state.cond.filter(x=>x!=='prone')}));
  const outcome=cb.foes.map(f=>f.name+': '+({dead:'defeated',fled:'fled',surrendered:'surrendered',active:why==='peace'?'stood down':'still there'}[f.status])).join(', ');
  const events=cb.pevents.concat(cb.events.length&&cb.hero?[pbName(c,cb.hero)+': '+cb.events.join('; ')]:[]).join(' | ');
  pbMount(c,P.captain);
  c.combat=null;
  ids.forEach(id=>pbWith(c,id,()=>pbFxAfter(c,fxs[id],pbName(c,id))));
  /* allies tend the dying: a DC 10 Wisdom (Medicine) check, rolled by the app, until each is stable (or dies) */
  const lines=[];
  const helpers=living.filter(id=>pbSt(c,id).hp>0);
  living.filter(id=>{const s=pbSt(c,id);return s.hp===0&&!s.death.stable&&!s.death.dead}).forEach(id=>{
    if(!helpers.length)return;const nm=pbName(c,id);
    const hb=helpers.slice().sort((a,b)=>((pbCS(c,b).character.skills||{}).Medicine||{bonus:0}).bonus-((pbCS(c,a).character.skills||{}).Medicine||{bonus:0}).bonus)[0];
    for(let g=0;g<12;g++){
      const r=pbWith(c,hb,()=>dmDoRoll(c,{kind:'check',skill:'Medicine',ab:'wis',dc:10,adv:'normal'}));
      lines.push(pbName(c,hb)+' tends '+nm+': '+dmRollText(r));
      if(r.success){const D0=pbSt(c,id).death;D0.stable=true;D0.s=0;D0.f=0;lines.push(nm+' is stable.');break}
      const s=pbSt(c,id),d=pbWith(c,id,()=>dmDoRoll(c,{kind:'death'}));
      if(d.nat20){s.hp=1;dmRevive(s);lines.push(nm+' rolls a death save: natural 20, back up with 1 HP.');break}
      if(d.success)s.death.s++;else s.death.f+=d.nat1?2:1;
      lines.push(nm+' rolls a death save: d20 ['+d.kept+'] → '+(d.success?'success':'failure')+' ('+s.death.s+'/3 successes, '+Math.min(3,s.death.f)+'/3 failures).');
      if(s.death.f>=3){s.death.dead=true;lines.push(nm+' dies.');break}
      if(s.death.s>=3){s.death.stable=true;s.death.s=0;s.death.f=0;lines.push(nm+' is stable.');break}
    }
  });
  let wake='';
  living.forEach(id=>{const s=pbSt(c,id);if(s.hp===0&&s.death.stable&&!s.death.dead){const h=dmDie(4);s.hp=1;dmRevive(s);s.cond=s.cond.filter(x=>x!=='prone');wake+=' After '+h+' hour'+(h>1?'s':'')+' (1d4 rolled: '+h+') '+pbName(c,id)+' regains 1 HP and wakes up.'}});
  lines.forEach(t=>dmLog('roll',t));
  if(pbWatch(c)){return}
  /* XP is split evenly among the heroes still alive once the dying have been tended */
  const alive=pbLiving(c),nLiving=alive.length,share=nLiving?Math.floor(xp/nLiving):0;
  alive.forEach(id=>{const s=pbSt(c,id);s.xp=(s.xp||0)+share});
  dmLog('sys','Combat over ('+({victory:'victory',escaped:'the party escaped',peace:'the fight ended peacefully',down:'the party was knocked out'}[why]||why)+'). '+outcome+'. +'+xp+' XP'+(nLiving===1?' for '+pbName(c,pbLiving(c)[0])+'.':', split between '+nLiving+' heroes: '+share+' each.')+wake);
  try{const b=c.blog;if(b&&b.past.length){const p=b.past[b.past.length-1];p.xp=xp}}catch(e){}
  c.postCombat={xp,why,share};
  if(P.captain&&pbSt(c,P.captain).hp>0){P.acting=null;P.actAsk=false}
  cbAsk(c,{type:'event',noCombat:true,text:'THE COMBAT HAS ENDED ('+why+'). Last actions: '+(events||'none')+'. Enemy outcomes: '+outcome+'. The app awarded '+xp+' XP, split evenly between the living heroes.'+(lines.length?' After the fight: '+lines.join(' '):'')+(wake?' '+wake.trim():'')+(why==='down'?' The enemies did not finish the party off: decide fairly what they did instead (left, robbed, captured or dragged them somewhere) and fail forward.':'')+' Narrate the aftermath in under 90 words in the usual style. Teammates do not speak. If defeated or surrendered enemies plausibly carried something, you may add modest loot with add_item or gold. Do not start another combat in this reply, and do not add short_rest or long_rest changes: the app offers rests itself.'});
}

/* ---------- rests: every living hero ---------- */
(function(){
  const ap=dmApply;
  dmApply=function(c,changes){
    const r=ap.apply(this,arguments);
    if(!pbOn(c)||PBX.inRest||c.combat)return r;
    const ops=(Array.isArray(changes)?changes:[]).map(x=>String(x&&x.op||'').toLowerCase()),P=c.party;
    const kind=ops.includes('long_rest')&&r.applied.some(t=>/^Long rest/.test(t))?'long':ops.includes('short_rest')&&r.applied.some(t=>/^Short rest/.test(t))?'short':'';
    if(!kind)return r;
    PBX.inRest=true;const done=[];
    try{pbLiving(c).forEach(id=>{if(id===P.captain)return;const x=pbWith(c,id,()=>{dmFeat(c);return ap.call(this,c,[{op:kind+'_rest'}])});if(x.applied.length)done.push(pbName(c,id))})}finally{PBX.inRest=false}
    if(done.length)r.applied.push((kind==='long'?'Long':'Short')+' rest for '+done.join(', ')+' too'+(kind==='long'?': HP, spell slots and half their hit dice restored':': they can spend hit dice'));
    if(kind==='short')VIS.pbRestPop=true;
    return r;
  };
  const sr=cbShortRest;
  cbShortRest=function(c){
    const r=sr.apply(this,arguments);
    if(pbOn(c)&&c.state.rest){const P=c.party,out=[];
      pbLiving(c).forEach(id=>{if(id===P.captain)return;pbWith(c,id,()=>{const st=c.state;if(st.hp===0)return;st.rest=true;if(st.slots&&st.slots.pact&&st.slots.used){st.slots.used=0;out.push(pbName(c,id)+': Pact Magic slots restored')}cbRestFeat(c,'short').forEach(t=>out.push(pbName(c,id)+': '+t));if(typeof fxPass==='function')fxPass(c,60,'a short rest')})});
      if(out.length)dmLog('sys',out.join('. ')+'.');VIS.pbRestPop=true}
    return r;
  };
  const sd=dmSend;
  dmSend=function(){const c=DM.cur;if(pbOn(c)&&!c.combat)pbLiving(c).forEach(id=>{const s=pbSt(c,id);if(s)s.rest=false});return sd.apply(this,arguments)};
})();
/* spending a hit die during a short rest, for any living hero (rolled by the app) */
function pbSpendHD(c,id){
  const cap=c.state;if(!cap.rest)return 'Hit dice can only be spent during a short rest.';
  return pbWith(c,id,()=>{
    const st=c.state,nm=pbName(c,id);if(pbDead(st))return nm+' is dead.';if(st.hd.used>=st.hd.max)return nm+' has no hit dice left.';if(st.hp>=st.hpMax)return nm+' is at full HP.';if(st.hp===0)return nm+' is unconscious.';
    const die=+String(st.hd.die).replace('d',''),r=dmDie(die),con=c.character.abilityScores.con.modifier,heal=Math.max(0,r+con),was=st.hp;
    st.hd.used++;st.hp=Math.min(st.hpMax,st.hp+heal);
    dmLog('roll','Hit die for '+nm+': '+st.hd.die+' ['+r+'] '+(con<0?'- '+(-con):'+ '+con)+' Constitution = '+heal+' → +'+(st.hp-was)+' HP ('+st.hp+'/'+st.hpMax+')');
    return '';
  });
}
function pbAutoSpend(c){let n=0;pbLiving(c).forEach(id=>{for(let g=0;g<20;g++){const s=pbSt(c,id);if(!s||s.hp>=s.hpMax||s.hd.used>=s.hd.max||s.hp===0)break;if(pbSpendHD(c,id))break;n++}});return n}

/* ---------- what the log and the AI say: hero names instead of "you" ---------- */
function pbVerb(w){
  const sp={are:'is',were:'was',have:'has',do:'does',go:'goes',can:'can',cannot:'cannot',could:'could',must:'must',will:'will',would:'would',may:'may',might:'might'};
  const lw=w.toLowerCase();if(sp[lw]!=null){const r=sp[lw];return w.length>1&&w===w.toUpperCase()?r.toUpperCase():r}
  if(/^[a-z]+ed$/.test(lw)||/^(fell|got|let|hit|took|made|went|came)$/.test(lw))return w;
  if(w.length>1&&w===w.toUpperCase())return w+(/(S|SH|CH|X|Z)$/.test(w)?'ES':'S');
  if(/(s|sh|ch|x|z|o)$/.test(w))return w+'es';if(/[^aeiou]y$/.test(w))return w.slice(0,-1)+'ies';return w+'s';
}
const PB_SUBJ=/^(die|regain|gain|are|have|can|cannot|drop|fall|leave|move|wake|stand|take|attack|cast|use|let|lose|start|need)$/i;
function pbYou(t,n){
  if(!n)return String(t);
  let s=String(t).replace(/\bYou: /g,n+': ').replace(/\byou: /g,n+': ')
    .replace(/\bYou (\w+)/g,(m,w)=>n+' '+pbVerb(w))
    .replace(/\byou (\w+)/g,(m,w)=>PB_SUBJ.test(w)?n+' '+pbVerb(w):n+' '+w)
    .replace(/\bYour\b/g,n+'’s').replace(/\byour\b/g,n+'’s').replace(/\byou\b/g,n).replace(/\bYou\b/g,n)
    .replace(/ and (fall|wake|stand) /g,(m,w)=>' and '+pbVerb(w)+' ');
  s=s.split(n+' uses '+n+'’s').join(n+' uses their');
  return s;
}
function pbLogName(c,e){const P=c&&c.party;if(!P||!e||!e.hero)return '';const x=pbCS(c,e.hero);return x&&x.character?x.character.name:''}
(function(){
  const bl=dmLog;
  dmLog=function(role,text,extra){const c=DM.cur,cb=pbCb(c);if(cb&&cb.mount&&(role==='roll'||role==='sys'))extra=Object.assign({},extra||{},{hero:cb.mount});return bl.call(this,role,text,extra)};
  const lt=dmLogText;
  dmLogText=function(log,n){const c=DM.cur;if(!pbOn(c))return lt.apply(this,arguments);
    return lt.call(this,log.map(e=>{if(!e||!e.hero||(e.role!=='roll'&&e.role!=='sys'))return e;const nm=pbLogName(c,e);return nm?Object.assign({},e,{text:pbFxTxt(c,e,pbYou(e.text,nm),nm)}):e}),n)};
})();
function pbFxTxt(c,e,t,nm){if(!e.fx)return t;const cb=c.combat;if(cb&&cb.foes.some(f=>t.indexOf(f.name+': ')===0))return t;if(t.indexOf(nm+': ')===0||t.indexOf(nm+' ')===0)return t;return nm+': '+t}

/* ---------- the AI prompt during a party fight ---------- */
const PB_RULES=CB_RULES.replace('in a solo Dungeons & Dragons 5th Edition game','in a Dungeons & Dragons 5th Edition game played by a PARTY of heroes')
  .replace('Second person ("you"), short lines, any spoken line on its own line as Name: "line", one sound word in single asterisks (*CLANG!*). You may skip the numbers. Never decide what the player character does next.',
    'Third person: name the heroes who acted and describe their actions in short prose. The heroes never speak: no dialogue lines for any hero (enemies may speak, each spoken line on its own line as Name: "line"). One sound word in single asterisks (*CLANG!*). You may skip the numbers. Never decide what any hero does next.')
  .replace('Do not keep attacking a character who is unconscious','Do not keep attacking a hero who is unconscious')
  .replace('"escaped" only if the player clearly got away from every enemy','"escaped" only if the whole party clearly got away from every enemy')
  .replace('Treat the player\'s free-text actions','Treat the players\' free-text actions')+
  '\nPARTY FIGHTS: the app runs every hero\'s turn (some heroes are controlled by the player, some by the app). For each enemy also give "target": the NAME of the hero it goes after, and "intent": a short phrase such as "charge the fighter" or "shoot the wizard". The app checks the target and may pick another (nearest or weakest standing hero) if the intent is impossible.';
const PB_FORMAT='Reply with ONLY a JSON object:\n{"narration":"...","enemies":[{"id":"e1","target":"<hero name>","intent":"charge the fighter","action":"attack","attack":"Scimitar","move":"advance","hit":"...","miss":"..."},{"id":"e2","target":"<hero name>","intent":"run away","action":"flee","move":"retreat","text":"..."}],"end_combat":null,"summary":"the updated running summary, at most 150 words"}\nInclude every active enemy id exactly once.';
function pbFxShort(c,id){return pbWith(c,id,()=>fxPcKeys(c).filter(k=>k!=='disengage'&&k!=='dying'&&k!=='stable').map(k=>fxName(k,c)).join(', '))}
function pbStateText(c,input){
  const cb=c.combat,P=c.party,L=[],cur=cb.cur==='pc'?pbName(c,cb.hero||cb.mount):cb.cur?((cbFoe(c,cb.cur)||{}).name||''):'';
  L.push('Round '+Math.max(1,cb.round)+'. Turn order: '+cb.order.map(o=>(o.hero?pbName(c,o.id):(cbFoe(c,o.id)||{name:o.name}).name)+' ('+o.init+')').join(' → ')+'.'+(cur?' Acting now or last: '+cur+'.':(()=>{const n=cb.order.length,o=cb.turn==null||cb.turn<0?cb.order[0]:cb.order[(cb.turn+1)%n];return o?' Next to act: '+(o.hero?pbName(c,o.id):(cbFoe(c,o.id)||{name:o.name}).name)+'.':''})()));
  L.push('HEROES (the party; the crown is the captain):');
  pbFighters(c).forEach(id=>{const s=pbSt(c,id),ch=pbCS(c,id).character,p=mapTok(c,id);
    L.push('- '+ch.name+(id===pbCrownId(c)?' (captain'+(P.acting===id?', acting':'')+')':'')+', '+ch.race+' '+ch.class+': '+(pbDead(s)?'DEAD':'HP '+s.hp+'/'+s.hpMax+(s.temp?' +'+s.temp+' temp':'')+', AC '+pbWith(c,id,()=>cbAC(c))+(s.hp===0?(s.death.stable?', unconscious and stable':', dying ('+s.death.s+' successes, '+s.death.f+' failures)'):'')+
      (cb.map?', at '+mapName(p.x,p.y):'')+', conditions '+(s.cond.filter(x=>!(x==='unconscious'&&s.hp===0)).join(', ')||'none')+', effects '+(pbFxShort(c,id)||'none'))+', controlled by '+(pbCtrl(c,id)==='manual'?'the player':'the app')+'.')});
  L.push('ENEMIES:');
  cb.foes.forEach(f=>{const M=MON[f.key];L.push('- '+f.id+': '+f.name+' ('+M.name+', '+M.type+') '+cbHpWord(f)+(f.status==='active'?', HP '+f.hp+'/'+f.max+', AC '+f.ac+(cb.map&&f.x!=null?', at '+mapName(f.x,f.y)+(f.alt?', flying '+f.alt+' ft up':''):'')+', conditions '+(f.cond.join(', ')||'none')+(Object.keys(f.fx).length?', effects '+Object.keys(f.fx).join(', '):'')+', attacks: '+M.atk.map(a=>a.n+' ('+a.r+')').join(', ')+(M.traits?', traits: '+M.traits:''):''))});
  if(cb.map&&input&&input.phase==='start'){const M=cb.map,rows=[];
    for(let y=0;y<M.h;y++){let r='';for(let x=0;x<M.w;x++){const w=mapWho(c,x,y),hi=pbFighters(c).indexOf(w===('pc')?cb.mount:w);r+=hi>=0?String.fromCharCode(97+hi):w?String(cb.foes.findIndex(f=>f.id===w)+1):M.g[y*M.w+x]}rows.push((y+1)+' '+r)}
    L.push('BATTLE MAP (owned by the app; '+M.w+' x '+M.h+' squares of 5 ft, columns A-'+String.fromCharCode(64+M.w)+'; legend: lowercase letters = heroes in the order listed, digits = enemies in order, # wall, ~ difficult terrain, L low wall, P pillar, B barrel, C crate, T tree, . open). Terrain does not change during the fight; later turns only list positions.');
    rows.forEach(r=>L.push('  '+r));
  }
  L.push('Never invent positions, distances or cover: the app works them out.');
  return L.join('\n');
}
(function(){
  const bp=dmCombatPrompt;
  dmCombatPrompt=function(c,input){
    if(!pbCb(c))return bp.apply(this,arguments);
    const s=c.settings,P=[PB_RULES],st=pbCapState(c);
    P.push('\nSettings: tone '+DM_TONES[s.tone][0]+', setting '+DM_SETTINGS[s.setting][0]+', difficulty '+DM_DIFF[s.difficulty][0]+'. Scene: Day '+st.day+', '+st.time+' - '+(st.loc||'unknown')+'.');
    P.push('\nCOMBAT STATE (owned by the app):\n'+pbStateText(c,input));
    P.push('\nRUNNING SUMMARY:\n'+(c.summary||'(none)'));
    P.push('\nRECENT EVENTS (oldest first):\n'+dmLogText(c.log,12));
    if(input.phase==='start')P.push('\nTHIS TURN: The fight has just begun and initiative is rolled. Narration: one or two short lines setting the moment. Then plan every active enemy, with its target hero.');
    else P.push('\nTHIS TURN: The heroes\' turns since your last reply (already rolled and applied by the app; trust it exactly): '+String(input.text).slice(0,2000)+'\nNarrate them briefly by name (no dialogue for the heroes), then plan every active enemy\'s next turn, with its target hero.');
    P.push('\n'+PB_FORMAT);
    return P.join('\n');
  };
})();

/* the Party panel and the DM's party summary read the captain through the mounting layer */
(function(){const b=pyMembers;pyMembers=function(c){const r=b.apply(this,arguments);if(!pbOn(c))return r;return r.map(m=>{if(!m.cap)return m;const x=pbCS(c,m.id);return x?Object.assign({},m,{character:x.character,state:x.state}):m})}})();
