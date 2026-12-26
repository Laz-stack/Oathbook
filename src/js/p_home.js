/* ===== PIXEL HOME SCREEN (revamp step 1, look only) =====
   The campfire scene, the title, the battle-menu buttons and the hero by the fire.
   Same buttons and actions as before (navcont, navnew, navcreate, navlib, navsettings, navhelp). */
const PX_SCENE={src:'home-scene.jpg',w:2400,h:1792,gw:400,gh:299,
  F:{x0:.345,x1:.605,y0:.56,y1:.84},      /* the part that must stay visible: hero + fire */
  fire:{x:200,y:210},hero:{x:154,y:204},seat:{x:150,y:199}};
const PX_AR=PX_SCENE.w/PX_SCENE.h;

/* ---------- small pixel icons (9 x 9) ---------- */
const PX_ICO={
  play:['.#.......','.##......','.###.....','.####....','.#####...','.####....','.###.....','.##......','.#.......'],
  sword:['.......##','......###','.....###.','#...###..','.#.###...','..###....','..##.....','.#..#....','#....#...'],
  hero:['...###...','..#####..','..#####..','...###...','....#....','.#######.','#.#####.#','..#####..','..##.##..'],
  book:['.###.###.','#...#...#','#.#.#.#.#','#...#...#','#.#.#.#.#','#...#...#','#.#.#.#.#','#...#...#','.###.###.'],
  gear:['...#.#...','.#.###.#.','..#####..','###...###','.##...##.','###...###','..#####..','.#.###.#.','...#.#...'],
  help:['..#####..','.##...##.','.......##','......##.','....##...','....##...','.........','....##...','....##...']
};
function pxIco(n){
  let d='';(PX_ICO[n]||[]).forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]==='#')d+='M'+x+' '+y+'h1v1h-1z'});
  return '<svg class="px-ico" viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="'+d+'"/></svg>';
}
/* ---------- the Oathbook mark: an open book with a flame (original pixel icon) ---------- */
const PX_LOGO=['.......F........','......FfF.......','.....FffF..F....','....FfwfF.FfF...','....FfwwfFfF....','.....FfwffF.....','......FffF......',
  '.cc...gggg...cc.','.cpppppggpppppc.','.cpPPPPggPPPPpc.','.cpppppggpppppc.','.cpPPPPggPPPPpc.','.cpppppggpppppc.','.ccccccggcccccc.','..CCCCCCCCCCCC..'];
const PX_LOGO_COL={F:'#b45cff',f:'#ff9ae8',w:'#fff0fb',p:'#efe6ff',P:'#c9b8ec',c:'#6a3fc4',C:'#3d2378',g:'#e2b84a'};
function pxLogoSVG(){
  const by={};PX_LOGO.forEach((r,y)=>{for(let x=0;x<r.length;x++){const k=r[x];if(k!=='.')(by[k]=by[k]||[]).push('M'+x+' '+y+'h1v1h-1z')}});
  return '<svg class="pxmark" viewBox="0 0 16 15" shape-rendering="crispEdges" aria-hidden="true">'+Object.keys(by).map(k=>'<path fill="'+PX_LOGO_COL[k]+'" d="'+by[k].join('')+'"/>').join('')+'</svg>';
}
function pxHpBar(hp,mx){
  const n=10,on=hp<=0||!mx?0:Math.max(1,Math.min(n,Math.round(n*hp/mx)));
  return '<span class="px-hp" aria-hidden="true">'+Array.from({length:n},(x,i)=>'<i'+(i<on?'':' class="off"')+'></i>').join('')+'</span>';
}

/* ---------- home markup ---------- */
function pxHomeHTML(){
  const c=navLatest(),loading=DM.mode==='loading',nChars=LIB.items.length;
  let cont;
  if(c){
    const st=c.state||{},pp=porFromCampaign(c),nm=navCName(c),hp=st.hp||0,mx=st.hpMax||0;
    cont='<button type="button" class="px-btn pxcont" data-act="navcont" aria-label="Continue: '+esc(nm)+', level '+navCLevel(c)+', '+hp+' of '+mx+' hit points, last scene '+esc(st.loc||'just starting')+'">'+
      '<span class="px-label pxcl">Continue'+(c.ended?' · ended':'')+'</span>'+
      '<span class="px-dlg"><span class="px-slot">'+portraitSVG(pp,'head',nm)+'</span><span class="pxwho"><span class="pxrow1"><b>'+esc(nm)+'</b><span class="pxlv"><span class="k">LV</span> '+navCLevel(c)+'</span></span>'+
      '<span class="px-stat"><span class="k">HP</span> '+pxHpBar(hp,mx)+' '+hp+'/'+mx+'</span>'+
      '<span class="pxwhere">Last scene: '+esc(st.loc||'just starting')+'</span></span></span></button>';
  }else{
    cont='<button type="button" class="px-btn pxcont" disabled><span class="px-label pxcl">Continue</span><span class="px-dlg"><span class="px-slot pxslotempty">'+pxLogoSVG()+'</span><span class="pxwho"><span class="pxrow1"><b>No hero yet</b></span><span class="pxwhere">'+(loading?'Looking for your campaigns...':'Start a new campaign below.')+'</span></span></span></button>';
  }
  return '<div class="pxhome" data-scr="home">'+
    '<header class="pxhead"><div class="pxlogo">'+pxLogoSVG()+'<h1 class="pxname">Oath<em>book</em></h1></div>'+
    '<p class="pxtagline">Sit by the fire, swear your oath, and let the dice tell the tale.</p><span class="pxsub">5E · SRD 5.1 · real dice</span></header>'+
    '<div class="pxstage" aria-hidden="true"></div>'+
    '<nav class="pxmenu" aria-label="Main menu"><div class="px-panel pxmenuin" style="display:grid">'+cont+
    '<div class="pxgrid"><button type="button" class="px-btn pxbtn c-new wide" data-act="navnew">'+pxIco('sword')+'<span>New Campaign</span></button>'+
    '<div class="pair p1"><button type="button" class="px-btn pxbtn c-make" data-act="navcreate">'+pxIco('hero')+'<span>Create Hero</span></button>'+
    '<button type="button" class="px-btn pxbtn c-lib" data-act="navlib">'+pxIco('book')+'<span>Library</span><small class="pxcount">'+(loading||LIB.mode==='loading'?'Loading':nChars+' saved')+'</small></button></div>'+
    '<div class="pair"><button type="button" class="px-btn pxbtn c-set" data-act="navsettings">'+pxIco('gear')+'<span>Settings</span></button>'+
    '<button type="button" class="px-btn pxbtn c-help" data-act="navhelp">'+pxIco('help')+'<span>Help</span></button></div></div></div></nav></div>';
}

/* ---------- the scene layer (lives outside #main so screen slides never move it) ---------- */
function pxSceneEl(){
  let el=document.getElementById('pxscene');
  if(!el){
    el=document.createElement('div');el.id='pxscene';
    el.innerHTML='<div class="pxbox"><img alt="" draggable="false" decoding="async"><canvas class="pxspr" width="'+PX_SCENE.gw+'" height="'+PX_SCENE.gh+'"></canvas><canvas class="pxfx" width="'+PX_SCENE.gw+'" height="'+PX_SCENE.gh+'"></canvas><div class="pxfade"></div><div class="pxfadet"></div><div class="pxlay"></div></div><div class="pxvig"></div>';
    const img=el.querySelector('img');
    img.onload=()=>{PXA.img='ok';pxLayout()};
    img.onerror=()=>{PXA.img='missing';el.querySelector('.pxbox').classList.add('noimg')};
    img.src=PX_SCENE.src;
    document.body.insertBefore(el,document.body.firstChild);
  }
  return el;
}
function pxPct(v,of){return (Math.round(v/of*10000)/100)+'%'}
function pxSceneShow(){
  document.body.classList.add('pxonhome');
  const el=pxSceneEl(),c=navLatest(),lay=el.querySelector('.pxlay');
  const G=PX_SCENE,p=c?porFromCampaign(c):null;
  PXA.hero=null;
  let h='';
  if(p){
    const f=pxsFrames(p)[0],x0=G.hero.x+f.x0-2,y0=G.hero.y+f.y0-2,w=f.w+4,hh=f.h+4,nm=navCName(c);
    PXA.hero={p,known:pxsKnown(p)};
    const kn=pxsKnown(p),pos='left:'+pxPct(x0,G.gw)+';top:'+pxPct(y0,G.gh)+';width:'+pxPct(w,G.gw)+';height:'+pxPct(hh,G.gh);
    h+=kn?'<button type="button" class="pxhot" data-act="navcont" aria-label="Continue with '+esc(nm)+'" style="'+pos+'"><span>▶ Continue</span></button>'
      :'<button type="button" class="pxhot sil" data-act="navpxhero" aria-label="'+esc(nm)+': '+esc(pxsLabel(p))+'. Tap again to continue." style="'+pos+'"><span>'+esc(pxsLabel(p))+'<br><i>Tap again to continue</i></span></button>';
  }else{
    h+='<div class="pxtag" style="left:'+pxPct(G.seat.x,G.gw)+';top:'+pxPct(G.seat.y-6,G.gh)+'">Your story begins here</div>';
  }
  lay.innerHTML=h;
  el.classList.add('on');
  pxLayout();
  /* re-place the scene whenever the title or menu changes size (fonts loading, text size, rotation) */
  try{
    if(!PXA.ro&&window.ResizeObserver)PXA.ro=new ResizeObserver(()=>{if(pxLayoutQ)return;pxLayoutQ=requestAnimationFrame(()=>{pxLayoutQ=0;pxLayout()})});
    if(PXA.ro){PXA.ro.disconnect();document.querySelectorAll('.pxhead,.pxmenu').forEach(e=>PXA.ro.observe(e))}
  }catch(e){}
  pxAnimStart(true);
}
/* silhouette hero: the first tap shows a small tooltip, a second tap continues */
function pxHeroTap(){
  const b=document.querySelector('#pxscene .pxhot.sil');if(!b)return;
  if(b.classList.contains('tip')){b.classList.remove('tip');navAct('navcont',{});return}
  b.classList.add('tip');clearTimeout(PXA.tipT);PXA.tipT=setTimeout(()=>b.classList.remove('tip'),3200);
}
function pxSceneHide(){
  document.body.classList.remove('pxonhome');
  const el=document.getElementById('pxscene');
  if(el)el.classList.remove('on');
  pxAnimStop();
}
/* place the scene: fill the screen, keep the fire and the hero inside the free space between the title and the menu */
function pxLayout(){
  const el=document.getElementById('pxscene');if(!el||!el.classList.contains('on'))return;
  const box=el.querySelector('.pxbox'),vw=document.documentElement.clientWidth||innerWidth,vh=innerHeight;
  const hd=document.querySelector('.pxhead'),mn=document.querySelector('.pxmenu');
  /* measure as if the screen slide animation had finished (ignore the slide offset) */
  let ox=0,oy=0;
  try{const mt=getComputedStyle(document.getElementById('main')).transform;if(mt&&mt!=='none'){const M=new DOMMatrixReadOnly(mt);ox=M.e;oy=M.f}}catch(e){}
  const fix=r=>r?{left:r.left-ox,right:r.right-ox,top:r.top-oy,bottom:r.bottom-oy,width:r.width,height:r.height}:null;
  const sy=window.scrollY||0,hr=fix(hd?hd.getBoundingClientRect():null),mr=fix(mn?mn.getBoundingClientRect():null);
  const stacked=!mr||mr.width>vw*.6;
  const headB=hr?hr.bottom+sy+8:0,menuT=mr?mr.top+sy:vh,colR=Math.max(mr?mr.right:0,hr?hr.right:0);
  let T=stacked?{x0:0,x1:vw,y0:headB,y1:Math.min(vh,menuT-8)}
    :(mr.left<vw/2?{x0:Math.min(vw-110,colR+12),x1:vw,y0:0,y1:vh}:{x0:0,x1:Math.max(80,mr.left-12),y0:headB,y1:vh});
  if(T.y1-T.y0<110||T.x1-T.x0<110)T={x0:0,x1:vw,y0:0,y1:vh};
  const F=PX_SCENE.F,W0=stacked?vw:Math.max(vw,vh*PX_AR);
  let pick=null,firstOk=null,lastFit=null;
  for(let z=1;z<=3.5;z+=.05){
    const W=W0*z,H=W/PX_AR;
    let left=(T.x0+T.x1)/2-(F.x0+F.x1)/2*W;left=Math.max(vw-W,Math.min(0,left));
    const lower=stacked?Math.min(menuT+60,vh)-H:vh-H;
    if(lower>0.5)continue;
    let top=(T.y0+T.y1)/2-(F.y0+F.y1)/2*H;top=Math.max(lower,Math.min(0,top));
    const c={W,H,left,top};if(!firstOk)firstOk=c;
    const fx0=left+F.x0*W,fx1=left+F.x1*W,fy0=top+F.y0*H,fy1=top+F.y1*H;
    const fit=fx0>=T.x0-2&&fx1<=T.x1+2&&fy0>=T.y0-2&&fy1<=T.y1+2;
    const big=(fx1-fx0)>=.42*(T.x1-T.x0)||(fy1-fy0)>=.5*(T.y1-T.y0);
    const mid=Math.abs((fx0+fx1)/2-(T.x0+T.x1)/2)<=.12*(T.x1-T.x0);   /* fire and hero near the middle of the free space */
    if(fit){lastFit=c;if(big&&mid){pick=c;break}}
  }
  let s=pick||lastFit;
  if(!s){ /* the free space is too narrow to fill the whole screen and still show the fire: shrink the scene and fade its edges */
    const W=Math.max(vw,Math.min((T.x1-T.x0)/(F.x1-F.x0),(T.y1-T.y0)/(F.y1-F.y0)*PX_AR)*.98),H=W/PX_AR;
    let left=(T.x0+T.x1)/2-(F.x0+F.x1)/2*W;left=Math.max(vw-W,Math.min(0,left));
    let top=(T.y0+T.y1)/2-(F.y0+F.y1)/2*H;top=Math.max(Math.min(0,vh-H),Math.min(Math.max(0,vh-H),top));
    s={W,H,left,top};
  }
  box.style.width=Math.round(s.W)+'px';box.style.height=Math.round(s.H)+'px';
  box.style.left=Math.round(s.left)+'px';box.style.top=Math.round(s.top)+'px';
  box.classList.toggle('gap',s.top+s.H<vh-1);
  box.classList.toggle('gapt',s.top>1);
  box.classList.toggle('pixelated',s.W*(window.devicePixelRatio||1)>=PX_SCENE.w*.98);
  PXA.layout={W:s.W,H:s.H,left:s.left,top:s.top,T,stacked};
  /* keep the "Your story begins here" label on screen */
  const tag=el.querySelector('.pxtag');
  if(tag){const hw=tag.offsetWidth/2,want=s.left+PX_SCENE.seat.x/PX_SCENE.gw*s.W,x=Math.max(T.x0+hw+8,Math.min(T.x1-hw-8,want));tag.style.left=Math.round(x-s.left)+'px'}
}
let pxLayoutQ=0;
document.addEventListener('animationend',e=>{if(e.target&&e.target.id==='main')pxLayout()});
window.addEventListener('resize',()=>{if(pxLayoutQ)return;pxLayoutQ=requestAnimationFrame(()=>{pxLayoutQ=0;pxLayout()})});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>pxLayout());

/* ---------- animation: flame glow, sparks, stars, fireflies, hero idle ---------- */
const PXA={raf:0,last:0,fps:24,sparks:[],flies:[],stars:[],spawn:0,cost:0,n:0,nextTurn:0,turnUntil:0,hero:null,img:'',layout:null,frames:0};
(function(){try{const hc=navigator.hardwareConcurrency||4,dm=navigator.deviceMemory||4;if(hc<=2||dm<=2)PXA.fps=15}catch(e){}})();
function pxInitParts(){
  if(PXA.stars.length)return;
  const R=(a,b)=>a+Math.random()*(b-a);
  for(let i=0;i<16;i++)PXA.stars.push({x:Math.round(R(150,262)),y:Math.round(R(6,92)),ph:R(0,6.3),sp:R(1.2,3.4),big:i<3});
  for(let i=0;i<4;i++)PXA.stars.push({x:Math.round(R(60,140)),y:Math.round(R(10,60)),ph:R(0,6.3),sp:R(1,2.5),big:false});
  const boxes=[[40,140,128,212],[250,372,112,212],[150,260,110,170]];
  for(let i=0;i<7;i++){const b=boxes[i%3];PXA.flies.push({b,x:R(b[0],b[1]),y:R(b[2],b[3]),ph:R(0,6.3),sp:R(.25,.6),r:R(6,14)})}
}
function pxAnimStart(fresh){
  pxInitParts();
  if(fresh)PXA.nextTurn=performance.now()+6000+Math.random()*6000;
  if(!VIS.anim||document.hidden){pxAnimStop();pxDraw(performance.now(),true,0);return}
  if(!PXA.raf){PXA.last=0;PXA.raf=requestAnimationFrame(pxTick)}
}
function pxAnimStop(){if(PXA.raf)cancelAnimationFrame(PXA.raf);PXA.raf=0}
function pxTick(now){
  PXA.raf=0;
  const el=document.getElementById('pxscene');
  if(!el||!el.classList.contains('on')||document.hidden)return;
  if(!VIS.anim){pxDraw(now,true,0);return}
  PXA.raf=requestAnimationFrame(pxTick);
  if(PXA.last&&now-PXA.last<1000/PXA.fps-3)return;   /* frame-rate cap */
  const dt=PXA.last?Math.min(.15,(now-PXA.last)/1000):1/PXA.fps;PXA.last=now;
  const a=performance.now();pxDraw(now,false,dt);PXA.cost+=performance.now()-a;PXA.frames++;
  if(++PXA.n>=40){if(PXA.cost/PXA.n>8&&PXA.fps>12)PXA.fps=12;PXA.n=0;PXA.cost=0}  /* slow device: fewer frames */
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pxAnimStop();else{const el=document.getElementById('pxscene');if(el&&el.classList.contains('on'))pxAnimStart(false)}});
function pxGlow(g,x,y,r,rgb,a,sy){
  if(a<=0)return;
  g.save();g.translate(x,y);if(sy)g.scale(1,sy);
  const gr=g.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,'rgba('+rgb+','+a.toFixed(3)+')');gr.addColorStop(.55,'rgba('+rgb+','+(a*.42).toFixed(3)+')');gr.addColorStop(1,'rgba('+rgb+',0)');
  g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,6.2832);g.fill();g.restore();
}
function pxDraw(now,still,dt){
  const el=document.getElementById('pxscene');if(!el)return;
  const fc=el.querySelector('canvas.pxfx'),sc=el.querySelector('canvas.pxspr');
  const g=fc&&fc.getContext?fc.getContext('2d'):null,s=sc&&sc.getContext?sc.getContext('2d'):null;
  if(!g||!s)return;
  const t=now/1000,G=PX_SCENE;
  const fl=still?.5:Math.max(0,Math.min(1,.5+.2*Math.sin(t*7.3)+.13*Math.sin(t*13.1+1.3)+.09*Math.sin(t*2.1)+(Math.random()-.5)*.14));
  g.clearRect(0,0,G.gw,G.gh);
  /* flame glow and light on the ground and logs */
  pxGlow(g,G.fire.x,G.fire.y,96,'176,72,255',.15+.09*fl);
  pxGlow(g,G.fire.x,G.fire.y+26,78,'255,110,232',.13+.08*fl,.28);
  pxGlow(g,G.fire.x,G.fire.y-4,30,'255,150,245',.18+.12*fl);
  pxGlow(g,158,210,22,'255,120,230',.06+.07*fl);
  pxGlow(g,246,214,20,'255,120,230',.05+.06*fl);
  /* stars */
  PXA.stars.forEach(st=>{
    const a=still?.7:.3+.7*(.5+.5*Math.sin(t*st.sp+st.ph));
    g.fillStyle='rgba(236,226,255,'+a.toFixed(2)+')';g.fillRect(st.x,st.y,1,1);
    if(st.big&&a>.75){g.fillStyle='rgba(236,226,255,'+(a*.45).toFixed(2)+')';g.fillRect(st.x-1,st.y,1,1);g.fillRect(st.x+1,st.y,1,1);g.fillRect(st.x,st.y-1,1,1);g.fillRect(st.x,st.y+1,1,1)}
  });
  /* sparks rising from the fire */
  if(!still){
    PXA.spawn+=dt*10;
    while(PXA.spawn>=1&&PXA.sparks.length<34){PXA.spawn--;PXA.sparks.push({x:G.fire.x-10+Math.random()*20,y:G.fire.y-8+Math.random()*8,vx:(Math.random()-.5)*6,vy:-(14+Math.random()*18),life:0,max:1.2+Math.random()*1.6,ph:Math.random()*6.3})}
    PXA.sparks=PXA.sparks.filter(p=>{p.life+=dt;p.x+=(p.vx+Math.sin(t*3+p.ph)*5)*dt;p.y+=p.vy*dt;return p.life<p.max});
  }
  PXA.sparks.forEach(p=>{
    const k=1-p.life/p.max;
    g.fillStyle=k>.6?'rgba(255,236,252,'+k.toFixed(2)+')':'rgba(220,120,255,'+(k*1.2).toFixed(2)+')';
    g.fillRect(Math.round(p.x),Math.round(p.y),1,1);
  });
  /* fireflies */
  PXA.flies.forEach(f=>{
    const x=still?f.x:f.x+Math.sin(t*f.sp+f.ph)*f.r,y=still?f.y:f.y+Math.cos(t*f.sp*1.3+f.ph)*f.r*.6;
    const a=still?.7:.35+.65*(.5+.5*Math.sin(t*2.2+f.ph*2));
    const X=Math.round(x),Y=Math.round(y);
    g.fillStyle='rgba(190,150,255,'+(a*.35).toFixed(2)+')';g.fillRect(X-1,Y,3,1);g.fillRect(X,Y-1,1,3);
    g.fillStyle='rgba(235,215,255,'+a.toFixed(2)+')';g.fillRect(X,Y,1,1);
  });
  /* the hero, or the glowing star on the empty log */
  s.clearRect(0,0,G.gw,G.gh);
  if(PXA.hero){
    const fr=pxsFrames(PXA.hero.p);
    let breath=still?0:Math.floor(t/1.8)%2,turn=0;
    if(!still){const n=performance.now();if(n>PXA.nextTurn){PXA.turnUntil=n+1500;PXA.nextTurn=n+9000+Math.random()*9000}turn=n<PXA.turnUntil?1:0}
    const f=fr[breath+2*turn];
    if(f&&f.cv.width)s.drawImage(f.cv,G.hero.x+f.x0,G.hero.y+f.y0);
  }else{
    const a=still?.8:.55+.45*(.5+.5*Math.sin(t*2.4));
    pxGlow(g,G.seat.x,G.seat.y,10,'255,214,120',.35*a);
    const x=G.seat.x,y=G.seat.y;
    s.fillStyle='rgba(255,214,120,'+(a*.6).toFixed(2)+')';s.fillRect(x-1,y-1,3,3);
    s.fillStyle='rgba(255,236,170,'+a.toFixed(2)+')';s.fillRect(x,y-3,1,7);s.fillRect(x-3,y,7,1);
    s.fillStyle='#fff8dc';s.fillRect(x,y,1,1);
  }
}
