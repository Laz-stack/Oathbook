/* ===== BATTLE MAP (stage 5): grid, positions, movement, range, cover, flying, opportunity attacks.
   The app owns every coordinate, altitude and cover value. The AI only says what each enemy wants to do. ===== */
const MAP_W=10,MAP_H=8;
/* cover objects block ground movement; max = the best cover they can give (1 half, 2 three-quarters) */
const MAP_OBJ={L:{n:'low wall',max:1},B:{n:'barrel',max:1},C:{n:'crate',max:1},P:{n:'pillar',max:2},T:{n:'tree',max:2}};
const MAP_CEIL={cave:20,dungeon:20,tavern:10,forest:40,street:60,open:60};
const MAP_KINDS=['cave','forest','tavern','dungeon','street','open'];
const MAP_MOVES=['advance','retreat','cover','keep_distance','hold','fly_up','fly_down'];
const COVER_NAME=['no cover','half cover','three-quarters cover','total cover'],COVER_BONUS=[0,2,5,0];
const COVER_NOTE='How the app decides cover: it picks the corner of the attacker’s square with the clearest view and draws 4 lines to the corners of the target’s square. 1 or 2 blocked lines = half cover (+2 AC and Dexterity saves), 3 or 4 = three-quarters cover (+5). If all 4 lines go through full walls, the target has total cover and cannot be targeted. Low walls, barrels and crates give at most half cover; pillars, trees and walls can give three-quarters. If either creature is flying 10 ft or higher, only full walls block. Creatures do not give cover on this map.';
/* spell ranges in feet (SRD 5.1). Self-area spells use the area size. */
const SPX_RG={'Acid Splash':60,'Chill Touch':120,'Eldritch Blast':120,'Fire Bolt':120,'Poison Spray':10,'Produce Flame':30,'Ray of Frost':60,'Sacred Flame':60,'Shocking Grasp':5,'Vicious Mockery':60,'True Strike':30,
 'Bane':30,'Burning Hands':15,'Charm Person':30,'Animal Friendship':30,'Command':60,'Entangle':90,'Faerie Fire':60,'Grease':60,'Guiding Bolt':120,'Inflict Wounds':5,'Witch Bolt':30,'Hex':90,'Magic Missile':120,'Sleep':90,"Tasha's Hideous Laughter":30,'Thunderwave':15,'Hellish Rebuke':60};

function mapKind(v){
  v=String(v||'').toLowerCase();if(MAP_KINDS.includes(v))return v;
  const m={cave:'cave',cavern:'cave',mine:'cave',grotto:'cave',wood:'forest',forest:'forest',jungle:'forest',swamp:'forest',grove:'forest',marsh:'forest',inn:'tavern',tavern:'tavern',bar:'tavern',hall:'tavern',crypt:'dungeon',tomb:'dungeon',ruin:'dungeon',sewer:'dungeon',temple:'dungeon',dungeon:'dungeon',cellar:'dungeon',keep:'dungeon',street:'street',city:'street',town:'street',alley:'street',village:'street',market:'street',dock:'street',harbor:'street',port:'street'};
  for(const k in m)if(v.includes(k))return m[k];
  return 'open';
}
const mapR=n=>rndInt(n);
function mapName(x,y){return String.fromCharCode(65+x)+(y+1)}
function mapAt(M,x,y){return x<0||y<0||x>=M.w||y>=M.h?'#':M.g[y*M.w+x]}

/* ---------- layout ---------- */
function mapGenGrid(kind){
  const w=MAP_W,h=MAP_H,g=Array(w*h).fill('.');
  const put=(x,y,ch)=>{if(x>=0&&y>=0&&x<w&&y<h)g[y*w+x]=ch};
  const scatter=(ch,n,x0,x1)=>{x0=x0==null?1:x0;x1=x1==null?w-2:x1;for(let i=0;i<n;i++)put(x0+mapR(x1-x0+1),mapR(h),ch)};
  switch(kind){
    case 'cave':
      for(let x=0;x<w;x++){if(mapR(3))put(x,0,'#');if(mapR(3))put(x,h-1,'#')}
      for(let i=0;i<2;i++){const cx=2+mapR(6),cy=2+mapR(4);put(cx,cy,'#');put(cx+mapR(2),cy+1,'#')}
      scatter('~',8);scatter('P',2,2,7);break;
    case 'forest':
      scatter('T',9);scatter('~',10);put(3+mapR(4),1+mapR(6),'L');break;
    case 'tavern':
      for(let x=0;x<w;x++)put(x,0,'#');
      for(let x=2;x<6;x++)put(x,1,'L');put(8,1,'B');put(9,1,'B');
      for(let i=0;i<3;i++){const tx=2+mapR(6),ty=3+mapR(4);put(tx,ty,'C')}
      scatter('~',3);break;
    case 'dungeon':{
      for(let x=0;x<w;x++){put(x,0,'#');put(x,h-1,'#')}
      const wx=4+mapR(2),g1=1+mapR(3),g2=4+mapR(3);
      for(let y=1;y<h-1;y++)if(y!==g1&&y!==g2)put(wx,y,'#');
      put(2,2,'P');put(2,5,'P');put(7,2,'P');put(7,5,'P');scatter('~',5);break;
    }
    case 'street':
      for(let x=0;x<w;x++){if(x%4!==2)put(x,0,'#');if(x%5!==1)put(x,h-1,'#')}
      put(3+mapR(4),3,'L');put(4+mapR(3),4,'L');
      for(let i=0;i<3;i++)put(1+mapR(8),mapR(2)?1:h-2,mapR(2)?'C':'B');
      scatter('~',4);break;
    default:
      scatter('L',3,2,7);scatter('~',6);scatter('T',2);scatter('B',1,2,7);
  }
  return g;
}
function cbMapMake(c,spec){
  const cb=c.combat,given=spec&&(spec.terrain||spec.scene||spec.map);
  const kind=mapKind(given||c.state.loc||'');
  for(let t=0;t<40;t++){
    const k=t<30?kind:'open',g=mapGenGrid(k);
    const M={w:MAP_W,h:MAP_H,kind:k,g:g.join(''),ceil:MAP_CEIL[k]||60,pc:{x:0,y:0}};
    const free=(x0,x1)=>{const out=[];for(let y=0;y<MAP_H;y++)for(let x=x0;x<=x1;x++)if(g[y*MAP_W+x]==='.')out.push([x,y]);return out};
    const L=free(0,2),R=free(6,9);if(!L.length||R.length<cb.foes.length)continue;
    const p=L[mapR(L.length)];M.pc={x:p[0],y:p[1]};
    cb.foes.forEach(f=>{const i=mapR(R.length),q=R.splice(i,1)[0];f.x=q[0];f.y=q[1];f.alt=MON[f.key].fly?Math.min(10,M.ceil):0;f.react=false});
    cb.map=M;
    const ok=cb.foes.every(f=>mapDij(c,f.id,Infinity,{ignoreCreatures:true}).cost[M.pc.y*M.w+M.pc.x]<Infinity);
    if(ok)break;
  }
}
function cbMapIntro(c){
  const cb=c.combat,M=cb.map;if(!M)return;
  dmLog('sys','Battle map ('+M.kind+', 10 by 8 squares of 5 ft): you start at '+mapName(M.pc.x,M.pc.y)+'. '+cb.foes.map(f=>f.name+' at '+mapName(f.x,f.y)+(f.alt?', flying '+f.alt+' ft up':'')+', '+mapD(c,'pc',f.id)+' ft away').join('; ')+'.');
}

/* ---------- positions and distance (3D: the larger of the grid distance and the height difference) ---------- */
function mapTok(c,id){const cb=c.combat;if(id==='pc')return {x:cb.map.pc.x,y:cb.map.pc.y,alt:0};const f=cbFoe(c,id);return {x:f.x,y:f.y,alt:f.alt||0}}
function mapDist(a,b){return Math.max(5*Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y)),Math.abs((a.alt||0)-(b.alt||0)))}
function mapD(c,a,b){return mapDist(mapTok(c,a),mapTok(c,b))}
function mapWho(c,x,y){
  const cb=c.combat;if(cb.map.pc.x===x&&cb.map.pc.y===y)return 'pc';
  const f=cb.foes.find(f=>(f.status==='active'||f.status==='surrendered')&&f.x===x&&f.y===y);return f?f.id:'';
}
function mapFly(c,id){return id!=='pc'&&!!MON[cbFoe(c,id).key].fly}
/* the cost of stepping onto one square (spells can change it: see the zone files) */
function mapStepCost(M,x,y,fly,who){return (!fly&&mapAt(M,x,y)==='~')?10:5}
function mapPass(M,x,y,fly){const ch=mapAt(M,x,y);if(ch==='#')return false;if(!fly&&MAP_OBJ[ch])return false;return true}
function mapHostileAt(c,id,x,y){const cb=c.combat;if(id==='pc')return cb.foes.some(f=>f.status==='active'&&f.x===x&&f.y===y);return cb.map.pc.x===x&&cb.map.pc.y===y}
function mapEndOk(c,id,x,y){const M=c.combat.map,ch=mapAt(M,x,y);if(ch==='#'||MAP_OBJ[ch])return false;const o=mapWho(c,x,y);return !o||o===id}
/* cheapest paths for one creature (5 ft per square, diagonals 5 ft, difficult terrain 10 ft unless flying) */
function mapDij(c,id,budget,opt){
  opt=opt||{};const M=c.combat.map,from=opt.from||mapTok(c,id),fly=opt.fly!=null?opt.fly:mapFly(c,id),mult=opt.mult||1;
  const N=M.w*M.h,cost=new Array(N).fill(Infinity),pen=new Array(N).fill(0),prev=new Array(N).fill(-1),done=new Array(N).fill(false),s=from.y*M.w+from.x;
  cost[s]=0;
  /* among equally short paths, prefer the one that spends the fewest steps inside enemy reach (fewer opportunity attacks) */
  const threat=new Array(N).fill(0);
  if(!opt.ignoreCreatures){const cb=c.combat,src=id==='pc'?cb.foes.filter(f=>cbActive(f)&&!cbHelpless(f)).map(f=>({x:f.x,y:f.y,alt:f.alt||0})):[mapTok(c,'pc')];
    for(let i=0;i<N;i++){const t={x:i%M.w,y:(i/M.w)|0,alt:id==='pc'?0:(cbFoe(c,id).alt||0)};threat[i]=src.some(q=>mapDist(q,t)<=5)?1:0}}
  for(;;){
    let u=-1,b=Infinity,bp=Infinity;for(let i=0;i<N;i++)if(!done[i]&&(cost[i]<b||(cost[i]===b&&pen[i]<bp))){b=cost[i];bp=pen[i];u=i}
    if(u<0)break;done[u]=true;const ux=u%M.w,uy=(u/M.w)|0;
    for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
      if(!dx&&!dy)continue;const x=ux+dx,y=uy+dy;if(x<0||y<0||x>=M.w||y>=M.h)continue;
      if(!mapPass(M,x,y,fly))continue;
      if(dx&&dy&&mapAt(M,ux+dx,uy)==='#'&&mapAt(M,ux,uy+dy)==='#')continue;
      if(!opt.ignoreCreatures&&mapHostileAt(c,id,x,y))continue;
      const k=y*M.w+x,nc=cost[u]+mapStepCost(M,x,y,fly,id)*mult;
      const np=pen[u]+threat[k];
      if(nc<=budget&&(nc<cost[k]||(nc===cost[k]&&np<pen[k]))){cost[k]=nc;pen[k]=np;prev[k]=u}
    }
  }
  return {cost,prev,start:s,w:M.w};
}
function mapPathKeys(D,k){const p=[];let g=0;while(k!==D.start&&k>=0&&g++<200){p.unshift(k);k=D.prev[k]}return p}
const mapKX=(k,w)=>k%w,mapKY=(k,w)=>(k/w)|0;

/* ---------- cover: lines from the attacker's best corner to the 4 corners of the target's square ---------- */
function mapSegHits(p,q,x0,y0,x1,y1){
  let t0=0,t1=1;const dx=q[0]-p[0],dy=q[1]-p[1],P=[-dx,dx,-dy,dy],Q=[p[0]-x0,x1-p[0],p[1]-y0,y1-p[1]];
  for(let i=0;i<4;i++){if(P[i]===0){if(Q[i]<0)return false}else{const r=Q[i]/P[i];if(P[i]<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}}}
  return t0<t1-1e-9;
}
function mapCoverAt(M,a,b){
  const air=(a.alt||0)>=10||(b.alt||0)>=10,cells=[];
  for(let y=Math.min(a.y,b.y)-1;y<=Math.max(a.y,b.y)+1;y++)for(let x=Math.min(a.x,b.x)-1;x<=Math.max(a.x,b.x)+1;x++){
    if(x<0||y<0||x>=M.w||y>=M.h||(x===a.x&&y===a.y)||(x===b.x&&y===b.y))continue;const ch=mapAt(M,x,y);
    if(ch==='#')cells.push({x,y,wall:true,cap:2,n:'wall'});else if(!air&&MAP_OBJ[ch])cells.push({x,y,wall:false,cap:MAP_OBJ[ch].max,n:MAP_OBJ[ch].n});
  }
  /* a line counts as blocked only if it stays blocked when nudged slightly to either side,
     so a line that only grazes an edge or corner is clear, but one squeezed between two blockers is not */
  const hit=(A,B)=>{let wall=false,cap=0,n='';for(const cl of cells)if(mapSegHits(A,B,cl.x+1e-6,cl.y+1e-6,cl.x+1-1e-6,cl.y+1-1e-6)){if(cl.wall)wall=true;if(cl.cap>cap||(cl.wall&&!n)){cap=Math.max(cap,cl.cap);n=cl.n}}return {wall,cap,n,any:wall||cap>0}};
  const line=(A,B)=>{
    const dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);if(L<1e-9)return {any:false};
    const ox=-dy/L*0.03,oy=dx/L*0.03,p=hit([A[0]+ox,A[1]+oy],[B[0]+ox,B[1]+oy]),q=hit([A[0]-ox,A[1]-oy],[B[0]-ox,B[1]-oy]);
    if(!p.any||!q.any)return {any:false};
    return {any:true,wall:p.wall&&q.wall,cap:Math.min(p.wall?2:p.cap,q.wall?2:q.cap),n:p.cap>=q.cap?p.n:q.n};
  };
  const corners=(x,y)=>[[x,y],[x+1,y],[x,y+1],[x+1,y+1]];
  let best=null;
  for(const A of corners(a.x,a.y)){
    let blocked=0,walls=0,cap=0;const by=new Set();
    for(const B of corners(b.x,b.y)){const r=line(A,B);if(!r.any)continue;blocked++;if(r.wall)walls++;cap=Math.max(cap,r.cap);by.add(r.wall?'wall':r.n)}
    const lvl=walls===4?3:Math.min(blocked===0?0:blocked<=2?1:2,cap);
    if(!best||lvl<best.lvl)best={lvl,blocked,by:[...by]};
    if(lvl===0)break;
  }
  return {lvl:best.lvl,bonus:COVER_BONUS[best.lvl],label:COVER_NAME[best.lvl],lines:best.blocked,by:best.by};
}
function mapCover(c,atk,tgt){return mapCoverAt(c.combat.map,mapTok(c,atk),mapTok(c,tgt))}
function mapCoverTxt(cv){return cv.lvl===0?'no cover':cv.label+(cv.bonus?' (+'+cv.bonus+' AC)':'')+(cv.by.length?' from '+cv.by.join(' and '):'')}

/* ---------- reach and range ---------- */
function mapRange(props){const m=String(props||'').match(/\((\d+)\/(\d+)\)/);return m?[+m[1],+m[2]]:null}
function cbWReach(w){const W=WEAP[String(w.name).toLowerCase()];return W&&/\breach\b/.test(W.props)?10:5}
function cbMapPcMelee(c){
  const ws=(c.character.attacks||[]).map(a=>cbWeapon(c,a.name)).filter(w=>w&&!w.ranged);
  if(!ws.length)return null;ws.sort((a,b)=>cbWReach(b)-cbWReach(a)||b.bonus-a.bonus);return ws[0];
}
function cbMapNextToPc(c){const cb=c.combat;return cb.foes.filter(f=>cbActive(f)&&!cbHelpless(f)&&mapD(c,'pc',f.id)<=5)}
/* the player's weapon attack: in reach, in range, cover. Returns null without a map */
function cbAtkEx(c,f,w){
  const cb=c.combat;if(!cb||!cb.map||!f||!w)return null;
  const d=mapD(c,'pc',f.id),W=WEAP[String(w.name).toLowerCase()],props=W?W.props:'',rg=mapRange(props);let ex;
  if(!w.ranged){
    const reach=cbWReach(w);
    if(d<=reach)ex={ranged:false,far:d>5,dis:[],adv:[],d};
    else if(/thrown/.test(props)&&rg){if(d>rg[1])return {err:f.name+' is '+d+' ft away: too far to throw your '+w.name+' ('+rg[0]+'/'+rg[1]+' ft).'};ex={ranged:true,thrown:true,dis:d>rg[0]?['long range']:[],adv:[],d}}
    else return {err:f.name+' is '+d+' ft away'+(f.alt?' ('+f.alt+' ft up)':'')+': your '+w.name+' reaches only '+reach+' ft.'};
  }else{
    const r=rg||[80,320];if(d>r[1])return {err:f.name+' is '+d+' ft away: beyond your '+w.name+'’s long range ('+r[1]+' ft).'};
    ex={ranged:true,dis:d>r[0]?['long range']:[],adv:[],d};
  }
  if(ex.ranged&&cbMapNextToPc(c).length)ex.dis.push('enemy next to you');
  const cv=mapCover(c,'pc',f.id);if(cv.lvl===3)return {err:f.name+' has total cover (full walls block every line), so you cannot target it.'};
  ex.cov=cv;return ex;
}
function cbSpellRange(info){return SPX_RG[info.name]!=null?SPX_RG[info.name]:60}
function cbSpellEx(c,f,info){
  const cb=c.combat;if(!cb||!cb.map)return null;
  const d=mapD(c,'pc',f.id),rg=cbSpellRange(info);
  if(d>rg)return {err:f.name+' is '+d+' ft away: '+info.name+' reaches '+(rg<=5?'only by touch (5 ft)':rg+' ft')+'.'};
  const cv=mapCover(c,'pc',f.id);if(cv.lvl===3)return {err:f.name+' has total cover, so '+info.name+' cannot target it.'};
  const ex={ranged:info.r==='ranged',far:false,dis:[],adv:[],cov:cv,d};
  if(info.k==='atk'&&info.r==='ranged'&&cbMapNextToPc(c).length)ex.dis.push('enemy next to you');
  return ex;
}
function cbMapSpellCheck(c,info,targets){
  if(!['atk','save','mark','missile'].includes(info.k))return '';
  for(const f of targets){const e=cbSpellEx(c,f,info);if(e&&e.err)return e.err}
  return '';
}
function cbMapInSpell(c,f,info){const e=cbSpellEx(c,f,info);return !!(e&&!e.err)}
/* an enemy's attack on the player: pick a usable attack, range, adjacency, cover */
function cbMapFoeAtkCheck(c,f,atk){
  const d=mapD(c,f.id,'pc'),cv=mapCover(c,f.id,'pc'),out={atk,adv:[],dis:[],cov:cv,d};
  if(cv.lvl===3)return {err:'total cover'};
  if(atk.r==='melee'){if(d>5)return {err:'out of reach ('+d+' ft)'}}
  else{const r=atk.rng||[80,320];if(d>r[1])return {err:'out of range ('+d+' ft)'};if(d>r[0])out.dis.push('long range');if(d<=5&&c.state.hp>0&&!c.state.cond.some(x=>['incapacitated','stunned','paralyzed','unconscious'].includes(x)))out.dis.push('you are next to it (ranged)')}
  return out;
}
function cbMapFoeAtkPick(c,f,atk){
  const M=MON[f.key],first=cbMapFoeAtkCheck(c,f,atk);if(!first.err)return first;
  for(const a of M.atk){if(a===atk)continue;const r=cbMapFoeAtkCheck(c,f,a);if(!r.err){r.note=f.name+' cannot use its '+atk.n+' from there ('+first.err+'), so it uses its '+a.n+'.';return r}}
  return {err:f.name+' cannot attack you from where it is ('+atk.n+': '+first.err+').'};
}

/* ---------- falling: a flier that is knocked prone, unconscious or to speed 0 falls ---------- */
function cbMapFalls(c){
  const cb=c.combat;if(!cb||!cb.map)return;
  cb.foes.forEach(f=>{
    if(f.status!=='active'){if(f.alt){f.alt=0}delete f.fall;return}
    if(!f.fall)return;delete f.fall;const h=f.alt||0;if(!h)return;
    f.alt=0;if(!f.cond.includes('prone'))f.cond.push('prone');
    const n=Math.floor(h/10);
    if(!n){cbLog(c,f.name+' drops '+h+' ft to the ground (too short a fall to hurt) and lands prone.');return}
    const d=cbRoll(n+'d6',false);
    cbLog(c,f.name+' falls '+h+' ft and lands prone: '+d.text+' = '+d.total+' bludgeoning'+cbFoeDamage(c,f,d.total,'bludgeoning',{}));
  });
}

/* ---------- the player's movement on the map ---------- */
function cbMapFoeCanOA(c,f){return cbActive(f)&&!f.react&&!cbHelpless(f)&&!f.fx.asleep&&!f.fx.charmed&&MON[f.key].atk.some(a=>a.r==='melee')}
function cbMapProvokers(c,keys){
  const cb=c.combat,w=cb.map.w,res=[];
  cb.foes.forEach(f=>{if(!cbMapFoeCanOA(c,f))return;
    for(let i=0;i+1<keys.length;i++){const a=keys[i],b=keys[i+1],da=mapDist(f,{x:mapKX(a,w),y:mapKY(a,w),alt:0}),db=mapDist(f,{x:mapKX(b,w),y:mapKY(b,w),alt:0});if(da<=5&&db>5){res.push(f);break}}});
  return res;
}
function cbMapPcOptions(c){
  const cb=c.combat,st=c.state,budget=cbMoveLeft(c),D=mapDij(c,'pc',budget,{mult:st.cond.includes('prone')?2:1}),out={};
  for(let k=0;k<D.cost.length;k++){
    if(k===D.start||D.cost[k]>budget)continue;const x=mapKX(k,D.w),y=mapKY(k,D.w);if(!mapEndOk(c,'pc',x,y))continue;
    out[k]={cost:D.cost[k],prov:cb.pc.disengage?[]:cbMapProvokers(c,[D.start].concat(mapPathKeys(D,k))).map(f=>f.name)};
  }
  return out;
}
/* an enemy's opportunity attack on the player (rolled by the app) */
function cbMapFoeOA(c,f){
  const cb=c.combat,st=c.state,M=MON[f.key],atk=M.atk.find(a=>a.r==='melee')||M.atk[0],adv=[],dis=[],pcC=st.cond;
  f.react=true;
  ['poisoned','prone','restrained','blinded','frightened'].forEach(x=>{if(f.cond.includes(x))dis.push(f.name+' '+x)});
  if(f.fx.mocked){dis.push('Vicious Mockery');delete f.fx.mocked}
  if(cb.pc.dodge)dis.push('you are dodging');
  if(pcC.includes('prone'))adv.push('you are prone');if(pcC.includes('restrained'))adv.push('you are restrained');if(pcC.includes('invisible'))dis.push('you are invisible');
  if(M.pack&&cb.foes.some(o=>o!==f&&cbActive(o)&&!cbHelpless(o)&&mapD(c,o.id,'pc')<=5))adv.push('Pack Tactics');
  if(cb.fx.protEvil&&M.type==='undead')dis.push('Protection from Evil and Good');
  const r=cbD20(cbMode(adv,dis),false);let bane=0;if(f.fx.bane)bane=dmDie(4);
  const cv=mapCover(c,f.id,'pc'),ac=cbAC(c)+cv.bonus,total=r.kept+atk.b-bane,hit=r.kept!==1&&(r.kept===20||total>=ac),crit=hit&&r.kept===20;
  let t='Opportunity attack! You leave '+f.name+'’s reach and it uses its reaction: '+atk.n+' '+cbD20Text(r,adv,dis)+' '+sg(atk.b)+(bane?' - Bane '+bane:'')+' = '+total+' vs your AC '+ac+(cv.bonus?' ('+cv.label+')':'')+' → ';
  if(!hit){cbLog(c,t+(r.kept===1?'natural 1, MISS.':'MISS.'));cbEv(c,f.name+' made an opportunity attack as you moved away: missed');return}
  const d=cbRoll(atk.d,crit);t+=(crit?'CRITICAL HIT! ':'HIT. ')+'Damage '+d.text+' = '+d.total+' '+atk.t+cbPcDamage(c,d.total,atk.t,crit);
  if(atk.rider&&st.hp>0&&!st.death.dead){
    const R=atk.rider,s=cbPcSave(c,R.save,R.dc,atk.n);t+=' '+s.text+'.';
    if(R.cond&&!s.ok){if(!st.cond.includes(R.cond))st.cond.push(R.cond);t+=' You are knocked '+R.cond+'!'}
    if(R.dmg){const x=cbRoll(R.dmg,false),n=s.ok?(R.half?Math.floor(x.total/2):0):x.total;if(n>0)t+=' Poison '+x.text+(s.ok?' halved':'')+' = '+n+' '+R.dt+cbPcDamage(c,n,R.dt,false)}
  }
  cbLog(c,t);cbEv(c,f.name+' made an opportunity attack as you moved away: hit');
}
function cbMapPcMove(c,x,y){
  const cb=c.combat,pc=cb.pc,st=c.state,M=cb.map;if(!cbCanAct(c))return 'You cannot act right now.';
  const opts=cbMapPcOptions(c),k=y*M.w+x;if(!opts[k])return 'You cannot reach that square with your remaining movement.';
  const D=mapDij(c,'pc',cbMoveLeft(c),{mult:st.cond.includes('prone')?2:1}),keys=[D.start].concat(mapPathKeys(D,k)),wasProne=st.cond.includes('prone'),start=mapName(M.pc.x,M.pc.y);
  let at=0;const oa=[];
  for(let i=0;i+1<keys.length;i++){
    const a=keys[i],b=keys[i+1];
    if(!pc.disengage)cb.foes.forEach(f=>{if(!cbMapFoeCanOA(c,f)||st.hp===0)return;const da=mapDist(f,{x:mapKX(a,M.w),y:mapKY(a,M.w),alt:0}),db=mapDist(f,{x:mapKX(b,M.w),y:mapKY(b,M.w),alt:0});if(da<=5&&db>5){oa.push(f.name);cbMapFoeOA(c,f)}});
    if(st.hp===0||st.death.dead||(!wasProne&&st.cond.includes('prone')))break;
    at=i+1;M.pc={x:mapKX(b,M.w),y:mapKY(b,M.w)};
  }
  const spent=D.cost[keys[at]];pc.move+=spent;
  const stop=at<keys.length-1;
  cbLog(c,'You move from '+start+' to '+mapName(M.pc.x,M.pc.y)+(wasProne?' (crawling, double cost)':'')+': '+spent+' ft ('+cbMoveLeft(c)+' ft left)'+(stop?'. Your movement stops here.':'.'));
  cbEv(c,'Moved '+spent+' ft to '+mapName(M.pc.x,M.pc.y)+(oa.length?' (provoked opportunity attacks from '+oa.join(', ')+')':''));
  return '';
}

/* ---------- the player's opportunity attack when an enemy leaves reach ---------- */
function cbMapPcCanOA(c,f){
  const cb=c.combat,st=c.state;if(!cb.map||cb.react||st.hp===0||st.death.dead)return null;
  if(st.cond.some(x=>['incapacitated','stunned','paralyzed','unconscious'].includes(x)))return null;
  const w=cbMapPcMelee(c);if(!w)return null;return {w,reach:cbWReach(w)};
}
function cbMapPcStrike(c,f,w){
  const cb=c.combat,ex=cbAtkEx(c,f,w)||{dis:[],adv:[],cov:{bonus:0,lvl:0}};
  if(ex.err){cbLog(c,'You cannot make the opportunity attack: '+ex.err);return}
  const h=cbPcHit(c,f,w.bonus,false,'normal',ex);let t='Opportunity attack (your reaction) on '+f.name+' with '+w.name+': '+h.txt;
  if(h.hit){
    const gwf=cbHasFeat(c,'Fighting Style: Great Weapon Fighting')&&(w.twoH||/versatile/.test((WEAP[w.name.toLowerCase()]||{}).props||''));
    const d=cbRoll(w.dice,h.crit,{gwf});let total=d.total,extra='';
    if(cb.fx.rage&&(!w.finesse||cbMod(c,'str')>=cbMod(c,'dex'))){const rb=cbRageDmg(c);total+=rb;extra+=' + Rage '+rb}
    t+='. Damage '+d.text+extra+' = '+total+' '+w.type+cbFoeDamage(c,f,total,w.type,{crit:h.crit,byPc:true});
    if(f.fx.hexed&&f.hp>0&&cbActive(f)){const x=cbRoll('1d6',h.crit);t+='. Hex '+x.text+' = '+x.total+' necrotic'+cbFoeDamage(c,f,x.total,'necrotic',{byPc:true})}
  }
  t+=cbEndSanctuary(c);cbLog(c,t);
}
function cbMapOAPromptHTML(c,p){
  const f=cbFoe(c,p.foe),o=cbMapPcCanOA(c,f),w=o&&o.w;
  return '<div class="dmroll"><b>Reaction: opportunity attack?</b><span class="small">'+esc(f.name)+(p.why==='flee'?' is fleeing and':' is')+' moving out of your reach'+(w?'. Use your reaction to attack it once with '+esc(w.name)+' ('+sg(w.bonus)+', '+esc(w.dice+' '+w.type)+')? Your reaction then stays used until your next turn.':'.')+'</span><div class="chips"><button type="button" class="btn primary" data-act="cbyes"'+(w?'':' disabled')+'>Use Reaction</button><button type="button" class="btn" data-act="cbno">Let it go</button></div></div>';
}
function cbMapOAAnswer(c,p,yes){
  const cb=c.combat,f=cbFoe(c,p.foe),o=cbMapPcCanOA(c,f);
  if(yes&&o&&cbActive(f)){cb.react=true;cbMapPcStrike(c,f,o.w)}
  else cbLog(c,'You let '+f.name+' go without an opportunity attack.');
  cbMapFalls(c);
  return cbMapResume(c,f);
}

/* ---------- enemy movement: the AI gives an intention, the app finds a legal path ---------- */
function cbMapDefaultMove(c,f,act,atk){
  if(act==='hold')return 'hold';if(act==='disengage')return 'retreat';if(act==='dodge')return 'cover';
  if(atk&&atk.r==='ranged')return 'keep_distance';
  return 'advance';
}
function cbMapPlanSteps(c,f,intent,atk,budget){
  const cb=c.combat,M=cb.map,Mo=MON[f.key],fly=!!Mo.fly,P=M.pc,alt0=f.alt||0;
  if(intent==='hold'||budget<=0)return [];
  let tAlt=alt0;
  if(fly){if(intent==='fly_up')tAlt=Math.min(M.ceil,alt0+20);else if(intent==='fly_down')tAlt=0;else if(intent==='advance'&&atk&&atk.r==='melee')tAlt=Math.min(alt0,5)}
  else if(intent==='fly_up'||intent==='fly_down')return [];
  let altCost=Math.abs(tAlt-alt0);if(altCost>budget){tAlt=alt0+Math.sign(tAlt-alt0)*Math.floor(budget/5)*5;altCost=Math.abs(tAlt-alt0)}
  const hb=budget-altCost,D=mapDij(c,f.id,hb,{}),F=mapDij(c,f.id,Infinity,{from:{x:P.x,y:P.y},ignoreCreatures:true});
  const pcT={x:P.x,y:P.y,alt:0};let best=-1,bs=Infinity;
  for(let k=0;k<D.cost.length;k++){
    if(D.cost[k]>hb)continue;const x=mapKX(k,M.w),y=mapKY(k,M.w);if(!mapEndOk(c,f.id,x,y))continue;
    const me={x,y,alt:tAlt},dist=mapDist(me,pcT),field=F.cost[k]<Infinity?F.cost[k]:500+dist,cost=D.cost[k];
    const shoot=atk&&atk.r==='ranged'?(dist<=(atk.rng||[80])[0]&&mapCoverAt(M,me,pcT).lvl<3):false;
    let s;
    switch(intent){
      case 'advance':
        if(atk&&atk.r==='ranged')s=(shoot?0:300)+(dist<=5?40:0)+cost*0.05;
        else s=(dist<=5?0:1000+field)+cost*0.05;break;
      case 'keep_distance':s=(atk&&atk.r==='ranged'?(shoot?0:300):(dist<=5?0:50))+(dist<=5?100:0)+mapCoverAt(M,me,pcT).lvl*15+cost*0.05;break;
      case 'cover':{const my=mapCoverAt(M,pcT,me).lvl;s=-my*100+(atk&&atk.r==='ranged'&&!shoot?40:0)+(dist<=5?30:0)+cost*0.05;break}
      case 'retreat':{const my=mapCoverAt(M,pcT,me).lvl;s=-field-my*10+cost*0.01;break}
      default:s=cost;
    }
    if(s<bs){bs=s;best=k}
  }
  const steps=[],up=tAlt>alt0;let a=alt0;
  const altSteps=(x,y)=>{while(a!==tAlt){a+=a<tAlt?5:-5;steps.push({x,y,alt:a})}};
  if(up)altSteps(f.x,f.y);
  if(best>=0&&best!==D.start)mapPathKeys(D,best).forEach(k=>steps.push({x:mapKX(k,M.w),y:mapKY(k,M.w),alt:a}));
  if(!up){const last=steps.length?steps[steps.length-1]:{x:f.x,y:f.y};altSteps(last.x,last.y)}
  return steps;
}
function cbMapFoeTurn(c,f,plan,act){
  const cb=c.combat,Mo=MON[f.key];
  if(act==='surrender')return null;
  if(act==='flee'){
    const o=cbMapPcCanOA(c,f);
    if(o&&mapD(c,'pc',f.id)<=o.reach){cb.fstate={id:f.id,phase:'flee',plan};cb.prompt={kind:'oa',foe:f.id,why:'flee'};return 'paused'}
    return null;
  }
  let speed=Mo.fly||Mo.speed;if(f.stood)speed-=Math.ceil(speed/2);
  if(f.cond.some(x=>['grappled','restrained'].includes(x)))speed=0;
  if(act==='dash')speed*=2;
  const atk=Mo.atk.find(a=>a.n.toLowerCase()===String(plan.attack||'').toLowerCase())||Mo.atk[0];
  let intent=MAP_MOVES.includes(plan.move)?plan.move:cbMapDefaultMove(c,f,act,act==='attack'?atk:null);
  if(act==='hold')intent='hold';
  const attackFirst=act==='attack'&&['retreat','cover','fly_up'].includes(intent)&&!cbMapFoeAtkCheck(c,f,atk).err;
  cb.fstate={id:f.id,plan,act,intent,speed,disengage:act==='disengage',phase:attackFirst?'act':'pre',post:attackFirst?intent:null,steps:attackFirst?[]:cbMapPlanSteps(c,f,intent,act==='attack'?atk:null,speed),spent:0};
  return cbMapFoeStep(c,f);
}
function cbMapWalk(c,f){
  const cb=c.combat,S=cb.fstate;
  if(!S.from&&S.steps.length)S.from={x:f.x,y:f.y,alt:f.alt||0};
  while(S.steps.length){
    if(!cbActive(f)||cbHelpless(f)){S.steps=[];break}
    const nx=S.steps[0],o=!S.disengage&&!S.noOA?cbMapPcCanOA(c,f):null;
    if(o){const pcT=mapTok(c,'pc');if(mapDist(f,pcT)<=o.reach&&mapDist(nx,pcT)>o.reach){S.noOA=true;cb.prompt={kind:'oa',foe:f.id,why:'move'};return 'paused'}}
    S.steps.shift();S.spent+=(nx.alt!==(f.alt||0))?5:mapStepCost(cb.map,nx.x,nx.y,!!MON[f.key].fly,f.id);
    f.x=nx.x;f.y=nx.y;f.alt=nx.alt;
  }
  if(S.from){
    const a=S.from,moved=a.x!==f.x||a.y!==f.y||a.alt!==(f.alt||0);
    if(moved)cbLog(c,f.name+' moves from '+mapName(a.x,a.y)+(a.alt?' ('+a.alt+' ft up)':'')+' to '+mapName(f.x,f.y)+(f.alt?' ('+f.alt+' ft up)':'')+(S.disengage?' after disengaging':'')+': '+S.spent+' ft, now '+mapD(c,f.id,'pc')+' ft from you.');
    S.from=null;S.spent=0;
  }
  return 'done';
}
function cbMapFoeStep(c,f){
  const cb=c.combat,S=cb.fstate;
  if(S.phase==='pre'){
    if(cbMapWalk(c,f)==='paused')return 'paused';
    cbMapFalls(c);
    if(!cbActive(f)||c.state.death.dead){S.phase='done';return cbFoeEnd(c,f)}
    S.phase='act';
  }
  if(S.phase==='act'){
    S.phase='acted';const plan=S.plan,act=S.act;
    if(act==='attack')return cbFoeAttack(c,f,plan);
    if(act==='dodge'){f.dodge=true;cbLog(c,f.name+' takes the Dodge action.')}
    else cbLog(c,f.name+' '+(act==='dash'?'dashes':act==='disengage'?'disengages':'holds its ground')+'.');
    cbFoeLine(c,plan.text);return cbFoeEnd(c,f);
  }
  return 'done';
}
/* runs inside cbFoeEnd: movement after the attack (retreat, take cover, fly up) */
function cbMapEndHook(c,f){
  const cb=c.combat,S=cb&&cb.fstate;if(!S||S.id!==f.id)return '';
  if(S.phase==='acted'&&S.post&&cbActive(f)&&!cbHelpless(f)&&!c.state.death.dead){S.phase='post';const atk=MON[f.key].atk[0];S.steps=cbMapPlanSteps(c,f,S.post,null,S.speed);S.post=null}
  if(S.phase==='post'){if(cbMapWalk(c,f)==='paused')return 'paused'}
  S.phase='done';return '';
}
function cbMapResume(c,f){
  const cb=c.combat,S=cb.fstate;if(!S||S.id!==f.id)return 'done';
  if(S.phase==='flee'){cb.fstate=null;if(cbActive(f)&&!cbHelpless(f)){f.status='fled';cbLog(c,f.name+' flees the fight.');cbFoeLine(c,S.plan.text)}return 'done'}
  if(S.phase==='pre'||S.phase==='act')return cbMapFoeStep(c,f);
  if(S.phase==='post')return cbFoeEnd(c,f);
  return 'done';
}

/* ---------- what the AI is told each turn ---------- */
function cbMapText(c){
  const cb=c.combat,M=cb.map;if(!M)return '';
  const rows=[];for(let y=0;y<M.h;y++){let r='';for(let x=0;x<M.w;x++){const w=mapWho(c,x,y);r+=w==='pc'?'@':w?String(cb.foes.findIndex(f=>f.id===w)+1):M.g[y*M.w+x]}rows.push((y+1)+' '+r)}
  const pw=cbMapPcMelee(c),L=['BATTLE MAP (owned by the app; 10 x 8 squares of 5 ft, columns A-J, rows 1-8; terrain: '+M.kind+'; legend: @ player, digits = enemies in the order listed, # wall, ~ difficult terrain, L low wall, P pillar, B barrel, C crate, T tree, . open):','  ABCDEFGHIJ'].concat(rows.map(r=>(r.length<12?' ':'')+r));
  L.push('Player at '+mapName(M.pc.x,M.pc.y)+' on the ground, melee reach '+(pw?cbWReach(pw):5)+' ft, reaction '+(cb.react?'used':'available')+'.');
  cb.foes.forEach((f,i)=>{if(f.status==='fled')return;const d=mapD(c,'pc',f.id),a=mapCover(c,'pc',f.id),b=mapCover(c,f.id,'pc'),Mo=MON[f.key];
    L.push((i+1)+'. '+f.id+' '+f.name+' at '+mapName(f.x,f.y)+(f.alt?', flying '+f.alt+' ft up':', on the ground')+(Mo.fly?' (flies '+Mo.fly+' ft)':'')+', '+d+' ft from the player'+(f.status!=='active'?' ('+f.status+')':', reach 5 ft, reaction '+(f.react?'used':'available'))+'. Cover against the player’s attacks: '+a.label+'; cover for the player against its attacks: '+b.label+'.')});
  L.push('Opportunity attacks and movement that already happened are in RECENT EVENTS. Never invent positions, distances, altitude or cover: use these.');
  return L.join('\n');
}
function cbMapTgtNote(c,f){
  const cb=c.combat;if(!cb||!cb.map)return {txt:'',err:''};const U=DM.cui||{};let ex=null;
  if(U.mode==='attack'||U.mode==='bonus'){const w=cbWeapon(c,U.weapon);ex=w?cbAtkEx(c,f,w):null}
  else if(U.mode==='spell'&&U.spell){const i=dmSpellInfo(U.spell);if(['atk','save','mark','missile'].includes(i.k))ex=cbSpellEx(c,f,i)}
  const d=mapD(c,'pc',f.id),cv=mapCover(c,'pc',f.id);
  return {txt:' · '+d+' ft'+(f.alt?' · '+f.alt+' ft up':'')+(cv.lvl?' · '+cv.label:''),err:ex&&ex.err?ex.err:''};
}
