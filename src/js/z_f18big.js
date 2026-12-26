/* ===== LARGE ENEMIES: 2 by 2 squares on the map (SRD 5.1 sizes) =====
   A Large enemy's position (f.x, f.y) is its top-left square; it fills that square and the three to the right and below.
   Distances, reach and range count from the nearest square of each creature; cover and sight use its best square;
   areas, auras and zones catch it if any of its squares is inside. Heroes always stay one square. */
const F18={walker:null};
/* ---------- size ---------- */
function f18Big(o){if(!o)return false;if(o.sz)return o.sz>1;return !!(o.id&&o.key&&MON[o.key]&&F2_SIZE[o.key]==='Large'&&o.x!=null)}
function f18N(o){return f18Big(o)?2:1}
function f18Sqs(o){const n=f18N(o),out=[];for(let dy=0;dy<n;dy++)for(let dx=0;dx<n;dx++)out.push({x:o.x+dx,y:o.y+dy,alt:o.alt||0});return out}
function f18InKs(M,o,ks){return f18Sqs(o).some(q=>ks.has(q.y*M.w+q.x))}
function f18Cap(c){return pbOn(c)?4:3}
function f18Span(f){return mapName(f.x,f.y)+'–'+mapName(f.x+1,f.y+1)}
function f18Covers(f,x,y){return x>=f.x&&x<=f.x+1&&y>=f.y&&y<=f.y+1}
const F18_LARGE=()=>Object.keys(MON).filter(k=>F2_SIZE[k]==='Large'&&F15_ALLOWED(k));

/* ---------- geometry: distance, positions, who stands where ---------- */
(function(){
  const md=mapDist;mapDist=function(a,b){const na=f18N(a),nb=f18N(b);if(na===1&&nb===1)return md(a,b);
    const gx=Math.max(0,a.x-(b.x+nb-1),b.x-(a.x+na-1)),gy=Math.max(0,a.y-(b.y+nb-1),b.y-(a.y+na-1));return Math.max(5*Math.max(gx,gy),Math.abs((a.alt||0)-(b.alt||0)))};
  const mt=mapTok;mapTok=function(c,id){const r=mt.apply(this,arguments);if(id!=='pc'&&c.combat){const f=cbFoe(c,id);if(f&&f18Big(f))r.sz=2}return r};
  const mw=mapWho;mapWho=function(c,x,y){const r=mw.apply(this,arguments);if(r)return r;const f=c.combat.foes.find(o=>(o.status==='active'||o.status==='surrendered')&&o.x!=null&&f18Big(o)&&f18Covers(o,x,y));return f?f.id:r};
  const mh=mapHostileAt;mapHostileAt=function(c,id,x,y){if(mh.apply(this,arguments))return true;if(id!=='pc')return false;return c.combat.foes.some(o=>o.status==='active'&&o.x!=null&&f18Big(o)&&f18Covers(o,x,y))};
  /* a Large creature can stop only where all four squares are open and free */
  const eo=mapEndOk;mapEndOk=function(c,id,x,y){const f=id!=='pc'&&c.combat?cbFoe(c,id):null;if(!f||!F2_SIZE[f.key]||F2_SIZE[f.key]!=='Large')return eo.apply(this,arguments);
    const M=c.combat.map;if(x<0||y<0||x+1>=M.w||y+1>=M.h)return false;
    for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const ch=mapAt(M,x+dx,y+dy);if(ch==='#'||MAP_OBJ[ch])return false;const o=mapWho(c,x+dx,y+dy);if(o&&o!==id)return false}return true};
  /* paths for a Large creature: every square of the 2 by 2 must be passable; difficult terrain under any of them costs extra */
  const dj=mapDij;mapDij=function(c,id,budget,opt){const f=id!=='pc'&&c.combat?cbFoe(c,id):null;if(!f||F2_SIZE[f.key]!=='Large')return dj.apply(this,arguments);
    opt=opt||{};const M=c.combat.map,from=opt.from||mapTok(c,id),fly=opt.fly!=null?opt.fly:mapFly(c,id),mult=opt.mult||1;
    const N=M.w*M.h,cost=new Array(N).fill(Infinity),pen=new Array(N).fill(0),prev=new Array(N).fill(-1),done=new Array(N).fill(false),s=from.y*M.w+from.x;cost[s]=0;
    const threat=new Array(N).fill(0);
    if(!opt.ignoreCreatures){const src=f16Heroes(c).map(h=>f3HeroPos(c,h));for(let i=0;i<N;i++){const t={x:i%M.w,y:(i/M.w)|0,alt:f.alt||0,sz:2};threat[i]=src.some(q=>mapDist(q,t)<=5)?1:0}}
    const okAt=(x,y)=>{if(x<0||y<0||x+1>=M.w||y+1>=M.h)return false;for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){if(!mapPass(M,x+dx,y+dy,fly))return false;if(!opt.ignoreCreatures&&(mapHostileAt(c,id,x+dx,y+dy)))return false}return true};
    const step=(x,y)=>{let n=0;for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)n=Math.max(n,mapStepCost(M,x+dx,y+dy,fly,id));return n};
    for(;;){let u=-1,b=Infinity,bp=Infinity;for(let i=0;i<N;i++)if(!done[i]&&(cost[i]<b||(cost[i]===b&&pen[i]<bp))){b=cost[i];bp=pen[i];u=i}
      if(u<0)break;done[u]=true;const ux=u%M.w,uy=(u/M.w)|0;
      for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;const x=ux+dx,y=uy+dy;if(!okAt(x,y))continue;
        const k=y*M.w+x,nc=cost[u]+step(x,y)*mult,np=pen[u]+threat[k];
        if(nc<=budget&&(nc<cost[k]||(nc===cost[k]&&np<pen[k]))){cost[k]=nc;pen[k]=np;prev[k]=u}}}
    return {cost,prev,start:s,w:M.w}};
  /* cover and sight: the best square of each creature */
  const mc=mapCoverAt;mapCoverAt=function(M,a,b){const na=f18N(a),nb=f18N(b);if(na===1&&nb===1)return mc.apply(this,arguments);let best=null;
    for(const p of f18Sqs(Object.assign({},a,{sz:na})))for(const q of f18Sqs(Object.assign({},b,{sz:nb}))){const r=mc.call(this,M,{x:p.x,y:p.y,alt:a.alt||0},{x:q.x,y:q.y,alt:b.alt||0});if(!best||r.lvl<best.lvl)best=r;if(best.lvl===0)return best}
    return best};
  const inf=f3InFog;f3InFog=function(c,p){if(!f18Big(p))return inf.apply(this,arguments);return f18Sqs(p).every(q=>inf.call(this,c,q))};
  /* zones: a Large creature is in a zone when any of its squares is */
  const at=f6At;f6At=function(c,p,k,walker){const big=f18Big(p)||(F18.walker&&!p.key&&!p.sz&&f18Big(F18.walker));if(!big)return at.apply(this,arguments);const seen={},out=[];
    f18Sqs(Object.assign({},p,{sz:2})).forEach(q=>at.call(this,c,q,k,walker).forEach(z=>{if(!seen[z.id]){seen[z.id]=1;out.push(z)}}));return out};
  const ftg=f6FoeTrig;f6FoeTrig=function(c,f){const w=F18.walker;F18.walker=f;try{return ftg.apply(this,arguments)}finally{F18.walker=w}};
  const fen=f6FoeEnter;f6FoeEnter=function(c,f){const w=F18.walker;F18.walker=f;try{return fen.apply(this,arguments)}finally{F18.walker=w}};
  /* each step of a Large creature's walk knows its size (opportunity attacks are measured from its nearest square) */
  const bw=cbMapWalk;cbMapWalk=function(c,f){const S=c.combat&&c.combat.fstate;if(S&&S.steps&&f18Big(f))S.steps.forEach(q=>{q.sz=2});return bw.apply(this,arguments)};
  /* the token covers its four squares */
  const vt=visTokHTML;visTokHTML=function(c,id){let h=vt.apply(this,arguments);if(id!=='pc'&&c.combat){const f=cbFoe(c,id);if(f&&f18Big(f))h=h.replace('class="tok ','class="tok big18 ')}return h};
  /* starting positions: room for every Large enemy */
  /* (a new map is drawn up to 12 times when a Large enemy finds no room; after that, the one that does not fit stays out) */
  const mk2=base=>function(c){let r;for(let t=0;t<12;t++){r=base.apply(this,arguments);try{if(!f18Place(c,t===11).length)break}catch(e){console.error(e);break}}return r};
  const cm=cbMapMake;cbMapMake=mk2(cm);const pm=pbMapMake;pbMapMake=mk2(pm);
  /* the Dungeon Master is told */
  const ci=cbMapIntro;cbMapIntro=function(c){const r=ci.apply(this,arguments);f18Intro(c);return r};
  const pi=pbMapIntro;pbMapIntro=function(c){const r=pi.apply(this,arguments);f18Intro(c);return r};
  const su=f3Summary;f3Summary=function(c){let t=su.apply(this,arguments);const cb=c.combat;if(!cb||!cb.map)return t;const L=cb.foes.filter(f=>cbActive(f)&&f.x!=null&&f18Big(f)).map(f=>f.name+' fills '+f18Span(f));
    if(!L.length)return t;const x='LARGE ENEMIES (2 by 2 squares; distances count from their nearest square): '+L.join('; ');return t?t+'\n'+x:x};
  /* the map key mentions it */
  const mk=pxMapKeyPop;pxMapKeyPop=function(){mk.apply(this,arguments);const c=DM.cur;if(!c||!c.combat||!c.combat.map||!c.combat.foes.some(f=>cbActive(f)&&f18Big(f)))return;const b=[...document.querySelectorAll('#ddpop .pxkeys')].pop();
    if(b)b.insertAdjacentHTML('afterend','<p class="small">Large enemies fill 2 by 2 squares. '+helpBtn('f18big','Large creatures')+'</p>')};
})();
function f18Intro(c){const cb=c.combat;if(!cb||!cb.map)return;const L=cb.foes.filter(f=>cbActive(f)&&f.x!=null&&f18Big(f));if(L.length)dmLog('sys','Large enemies fill 2 by 2 squares: '+L.map(f=>f.name+' at '+f18Span(f)).join(', ')+'.')}
/* place the Large enemies first (each needs a free 2 by 2 block on its side of the map), then the others; one that cannot fit stays out of the fight */
function f18Place(c,commit){if(commit==null)commit=true;const cb=c.combat,M=cb&&cb.map;if(!M)return [];const big=cb.foes.filter(f=>cbActive(f)&&F2_SIZE[f.key]==='Large');if(!big.length)return [];
  const heroes=f16Heroes(c).map(id=>f3HeroPos(c,id)),small=cb.foes.filter(f=>!big.includes(f)&&f.x!=null),taken=new Set();
  heroes.forEach(p=>taken.add(p.y*M.w+p.x));const x0=M.w-4,half=Math.floor(M.w/2);
  const fits=(x,y)=>{if(x<0||y<0||x+1>=M.w||y+1>=M.h)return false;for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){if(!'.~'.includes(mapAt(M,x+dx,y+dy))||taken.has((y+dy)*M.w+x+dx))return false}return true};
  const reach=f=>{const D=mapDij(c,f.id,Infinity,{ignoreCreatures:true});for(let k=0;k<D.cost.length;k++){if(D.cost[k]===Infinity)continue;const q={x:k%M.w,y:(k/M.w)|0,sz:2};if(heroes.some(p=>mapDist(q,p)<=5))return true}return false};
  big.forEach(f=>{f.x=null});const out=[];
  for(const f of big){let cands=[];for(const lo of [x0,half]){cands=[];for(let y=0;y<M.h;y++)for(let x=lo;x<M.w;x++)if(fits(x,y))cands.push([x,y]);if(cands.length)break}
    let put=false;while(cands.length&&!put){const i=mapR(cands.length),q=cands.splice(i,1)[0];f.x=q[0];f.y=q[1];if(reach(f)){put=true;break}}
    if(!put){f.x=null;out.push(f);continue}
    f.alt=MON[f.key].fly?Math.min(10,M.ceil):0;f18Sqs(f).forEach(q=>taken.add(q.y*M.w+q.x))}
  /* the others: keep their square unless a Large enemy now stands there */
  small.forEach(f=>{const k=f.y*M.w+f.x;if(!taken.has(k)){taken.add(k);return}const free=[];for(let y=0;y<M.h;y++)for(let x=half;x<M.w;x++){const kk=y*M.w+x;if(mapAt(M,x,y)==='.'&&!taken.has(kk))free.push(kk)}
    const kk=free.length?free[mapR(free.length)]:null;if(kk==null){out.push(f);f.x=null;return}f.x=kk%M.w;f.y=(kk/M.w)|0;taken.add(kk)});
  if(out.length&&!commit)return out;
  if(out.length){cb.foes=cb.foes.filter(f=>!out.includes(f));cb.order=cb.order.filter(o=>!out.some(f=>f.id===o.id));
    dmLog('sys','No room on the map for '+out.map(f=>f.name).join(', ')+': '+(out.length>1?'they stay':'it stays')+' out of this fight.')}return out}
HELP.f18big={t:'Large creatures',h:'<p>Large enemies (like an ogre, an owlbear or a griffon) fill 2 by 2 squares. Their picture covers all four squares, and tapping any of them selects the creature.</p><ul>'+
 '<li><b>Moving.</b> A Large enemy needs a free 2 by 2 space to stop in and to pass through. If any of its squares crosses difficult terrain, the step costs extra. It cannot squeeze through a gap one square wide (squeezing is not in the app yet).</li>'+
 '<li><b>Reach and range</b> count from its nearest square to the nearest square of its target, so a Large enemy reaches every square around its 2 by 2 block. Moving away from any of those squares can provoke its opportunity attack, and yours.</li>'+
 '<li><b>Cover and sight</b> use the best square: you can see and target it if any of its squares is in sight, and its cover is the cover of its most exposed square.</li>'+
 '<li><b>Areas, auras and zones</b> (Fireball, Spirit Guardians, Web, Moonbeam and the rest) catch it if any of its squares is inside.</li>'+
 '<li><b>Pushes</b> move all four squares together; the push stops early if the 2 by 2 block would hit a wall, an object, another creature or the edge of the map.</li>'+
 '<li><b>Starting positions.</b> The app places Large enemies first, each in a free 2 by 2 block on the enemies’ side. A fight has at most 3 Large enemies with one hero, or 4 with a party; if the map still has no room for one, it stays out of the fight and the log says so.</li>'+
 '<li><b>Heroes</b> always take one square, even in a Large Wild Shape form or when Enlarge makes them Large.</li></ul>'};
HELP.h_combat.h+='<p><b>Large creatures:</b> '+helpBtn('f18big','Large creatures')+' 2 by 2 squares, reach, cover and areas.</p>';
