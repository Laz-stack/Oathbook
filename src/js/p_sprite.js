/* ===== PIXEL HERO SPRITE (look only): the hero sitting by the home campfire =====
   Drawn with code, pixel by pixel, in layers: race body → class outfit → head → hair → beard → hat → gear.
   Side view, facing right (towards the fire). Origin (0,0) = where the hips sit on the log.
   Uses the same look options as the portrait (skin, hair style and colour, beard, outfit colour).
   Phase 1 of the sprites: Human and Dwarf, Fighter and Wizard. Anything else gets a labelled silhouette. */
const PXS_ART={race:['human','dwarf'],cls:['fighter','wizard']};
const PXS_RIM='#ff86e3',PXS_OUT='#140a20';
function pxsRaster(){
  const m=new Map();
  return {m,
    px(x,y,c){const k=x+','+y;if(c)m.set(k,c);else m.delete(k)},
    rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.px(x+i,y+j,c)},
    get(x,y){return m.get(x+','+y)},
    each(fn){m.forEach((c,k)=>{const i=k.indexOf(',');fn(+k.slice(0,i),+k.slice(i+1),c)})}
  };
}
function pxsKnown(p){return PXS_ART.race.includes(p.race)&&PXS_ART.cls.includes(p.cls)}
function pxsLabel(p){
  const r=RACES[p.race],k=CLASSES[p.cls];
  return (r?r.name.replace(/ \(.*\)/,''):'Unknown')+' '+(k?k.name:'')+' · sprite coming soon';
}
/* body measurements per race (pixels) */
const PXS_GEO={
  human:{torso:[-3,-11,6,10],head:[-3,-20,7,8],neck:-12,shin:13,boot:15,thigh:8,arm:-10},
  dwarf:{torso:[-4,-9,8,8],head:[-4,-17,8,8],neck:-10,shin:10,boot:12,thigh:7,arm:-8}
};
/* builds one frame. breath 0|1 lifts the upper body one pixel, turn 0|1 turns the head towards you */
/* a clean hooded traveller silhouette for races and classes that have no sprite yet */
function pxsSilBody(b,turn){
  const A=['....DCCC.........','...DCCCCC........','..DCCCCCCC.......','..DCCCCCLLC......','..DCCCCLSSSC.....','..DCCCCLSSEC.....','..DCCCCLSSSC.....','..DCCCCCLSSC.....',
    '...DCCCCCCC......','...DDCCCCGC......','..DCCCCCCCC......','..DCCLCCCCCC.....','.DCCCLCCCCCCCC...','.DCCCLCCCCDDDLL..','.DCCCLCCCCC......','DCCCCLCCCCC......','DCCCCLCCCCC......',
    'DCCCCCLCCCC......','DDCCCCLCCCC......','DDCCCCCLCCCC.....','DDDCCCCCCCCCC....','.DDDCCCCCCCCCCC..','..DDDDCCCCCCCCCC.','.....DDDDDDDDDD..'];
  for(let i=0;i<13;i++)A.push('............CCD..');
  A.push('............BBBB.','............BBBBB','............BBBBB');
  const K={C:'#4a3480',D:'#2e1f52',L:'#6b4fa6',S:'#120a1e',E:'#e9d4ff',G:'#e2b84a',B:'#1c1230'};
  A.forEach((row,r)=>{for(let c=0;c<row.length;c++){let k=row[c];if(k==='.')continue;const x=c-7,y=r-22;
    if(turn&&y===-17){if(x===3)k='S';if(x===2)k='E'}
    b.px(x,y,K[k])}});
}
function pxsBuild(p,breath,turn){
  const known=pxsKnown(p),race=known?p.race:'human',cls=known?p.cls:'',G=PXS_GEO[race],L=lookClean(p.look);
  const sil=!known;
  const skin=sil?'#3a2a56':porCol(LOOK_SKIN,L.skin),skd=sil?'#30234a':porDk(skin,.2);
  const hc=sil?'#2e2046':porCol(LOOK_HAIRC,L.hairColor),hcd=sil?'#2a1d40':porDk(hc,.25);
  const acc=sil?'#3a2a56':porCol(LOOK_ACC,L.accent),acd=sil?'#30234a':porDk(acc,.3);
  const C={skin,skd,hc,hcd,acc,acd,metal:'#9aa4b0',metd:'#646d78',leather:'#6b4a2e',leathd:'#4a321f',boot:'#3a2618',pants:'#4a3b52',gold:'#e2b84a',wood:'#7a5230',woodd:'#4f341e',eye:'#140a20',crys:'#8cecf6'};
  if(sil)Object.keys(C).forEach(k=>{if(!['skin','skd','hc','hcd','acc','acd'].includes(k))C[k]=k.endsWith('d')?'#30234a':'#3a2a56'});
  const back=pxsRaster(),body=pxsRaster();
  if(sil)pxsSilBody(body,turn);
  else{
  const [tx,ty,tw,th]=G.torso,[hx,hy,hw,hh]=G.head;
  /* ---- gear behind the body (does not move when breathing) ---- */
  if(cls==='fighter'){ /* round shield leaning on the log, behind */
    const sx=tx-4,sy=1,r=4;
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=x*x+y*y;if(d<=r*r+1)back.px(sx+x,sy+y,d>=(r-1)*(r-1)?C.metal:(y===0||y===1?C.acc:C.wood))}
    back.px(sx,sy,C.metal);back.px(sx,sy+1,C.metd);
  }
  if(cls==='wizard'){ /* staff standing behind, with a crystal */
    const x=tx-3;for(let y=-26;y<=17;y++)back.px(x,y,y%5===0?C.woodd:C.wood);
    back.rect(x-1,-29,3,3,C.crys);back.px(x,-30,C.crys);back.px(x,-29,'#e8fdff');
  }
  /* ---- legs (on the log) ---- */
  const pants=cls==='fighter'?C.leathd:C.pants;
  body.rect(-1,-1,G.thigh,3,pants);body.rect(-1,1,G.thigh,1,porDk(pants,.2));
  const kx=G.thigh-3;body.rect(kx,2,3,G.shin,pants);body.rect(kx+2,2,1,G.shin,porDk(pants,.2));
  body.rect(kx,G.boot,4,3,C.boot);body.px(kx+4,G.boot+1,C.boot);body.px(kx+4,G.boot+2,C.boot);
  /* ---- torso and arms ---- */
  if(cls==='wizard'){
    body.rect(tx,ty,tw,th+1,C.acc);body.rect(tx,ty,1,th+1,C.acd);
    body.rect(-2,-1,G.thigh+2,3,C.acc);body.rect(-2,1,G.thigh+2,1,C.acd);         /* robe over the lap */
    body.rect(kx-1,2,5,G.shin-1,C.acc);body.rect(kx-1,2,1,G.shin-1,C.acd);body.rect(kx-1,G.shin+1,5,1,C.acd); /* robe hanging down */
    body.rect(tx+1,ty+th-3,tw-1,1,C.gold);                                          /* belt */
    body.px(tx+tw-2,ty+1,C.gold);body.px(tx+tw-3,ty+2,C.gold);                      /* collar trim */
  }else if(cls==='fighter'){
    body.rect(tx,ty,tw,th,C.metal);
    for(let y=ty+1;y<ty+th;y+=2)for(let x=tx+(y%4?0:1);x<tx+tw;x+=2)body.px(x,y,C.metd); /* chain mail rings */
    body.rect(tx+tw-3,ty+1,3,th-1,C.acc);body.rect(tx+tw-3,ty+1,1,th-1,C.acd);      /* tabard */
    body.rect(tx,ty+th-3,tw,1,C.leather);body.px(tx+tw-2,ty+th-3,C.gold);           /* belt */
    body.rect(tx-1,ty,4,2,'#c3ccd6');body.rect(tx-1,ty+1,4,1,C.metal);              /* pauldron */
  }else{ /* silhouette tunic */
    body.rect(tx,ty,tw,th,C.acc);
  }
  /* near arm: shoulder → forearm forward → hands held out to the fire */
  const ax=tx+2,ay=G.arm;
  const sleeve=cls==='wizard'?C.acc:cls==='fighter'?C.metal:C.acc,sleeved=cls==='wizard'?C.acd:cls==='fighter'?C.metd:C.acd;
  body.rect(ax-1,ay,2,4,sleeve);body.px(ax-1,ay+3,sleeved);
  body.rect(ax+1,ay+3,4,2,cls==='fighter'?C.leather:sleeve);body.rect(ax+1,ay+4,4,1,cls==='fighter'?C.leathd:sleeved);
  if(cls==='wizard'){body.px(ax+1,ay+5,C.acd);body.px(ax+2,ay+5,C.acd)}            /* wide sleeve */
  body.rect(ax+5,ay+2,2,2,C.skin);body.px(ax+5,ay+3,C.skd);                       /* hands */
  if(cls==='fighter'){ /* sword hilt at the hip */
    body.px(tx-1,-3,C.gold);body.px(tx-1,-4,C.leathd);body.px(tx-1,-5,C.gold);body.rect(tx-2,-3,1,1,C.gold);
  }
  /* ---- neck and head ---- */
  body.rect(-1,G.neck,2,1,C.skd);
  const head=(x,y,c)=>body.px(x,y,c);
  for(let y=hy;y<hy+hh;y++)for(let x=hx;x<hx+hw;x++){
    const top=y===hy,bot=y===hy+hh-1;
    if((top||bot)&&(x===hx||x===hx+hw-1))continue; /* rounded corners */
    head(x,y,C.skin);
  }
  const fx=hx+hw-1,ey=hy+3;                        /* face is on the right side */
  if(!turn){
    head(fx+1,ey+1,C.skin);head(fx+1,ey+2,C.skd);   /* nose */
    head(fx-1,ey,C.eye);                            /* eye */
    head(hx+2,ey+1,C.skd);head(hx+2,ey+2,C.skd);    /* ear */
    head(fx-1,hy+hh-2,C.skd);                       /* mouth */
  }else{                                            /* glancing towards you */
    head(fx-1,ey,C.eye);head(fx-3,ey,C.eye);
    head(fx-2,ey+2,C.skd);
    head(hx+1,ey+1,C.skd);
  }
  if(race==='dwarf'&&!sil){head(fx,ey+2,porDk(skin,.12));head(fx+1,ey+2,porDk(skin,.12))} /* broad nose */
  /* brow */
  const bc=sil?'#2a1d40':porDk(hc,.15);head(fx-1,ey-1,bc);head(fx-2,ey-1,bc);if(race==='dwarf'){head(fx,ey-1,bc);head(fx-3,ey-1,bc)}
  /* ---- hair ---- */
  const hat=cls==='wizard',style=sil?'short':L.hair;
  const H=(x,y,c)=>body.px(x,y,c||C.hc);
  if(style!=='bald'){
    for(let x=hx+1;x<hx+hw-1;x++)H(x,hy-1);          /* top */
    for(let x=hx;x<hx+hw-2;x++)H(x,hy);
    for(let y=hy;y<hy+4;y++){H(hx,y);H(hx+1,y,y>hy+1?C.hcd:C.hc)}  /* back of the head */
    H(hx+2,hy+1,C.hcd);
    if(style==='long'){for(let y=hy+3;y<hy+hh+3;y++){H(hx-1,y,C.hcd);H(hx,y);H(hx+1,y,y>hy+hh?C.hcd:C.hc)}}
    if(style==='braid'){for(let y=hy+hh-1;y<hy+hh+6;y++)H(hx-1,y,y%2?C.hc:C.hcd);H(hx-1,hy+hh+6,C.gold)}
    if(style==='topknot'&&!hat){body.rect(hx+2,hy-3,3,2,C.hc);body.px(hx+3,hy-1,C.gold)}
    if(style==='wild'&&!hat){H(hx,hy-2);H(hx+2,hy-2);H(hx+4,hy-2);H(hx-1,hy);H(hx-1,hy+2);H(hx+hw-2,hy-1)}
  }else if(!hat){body.px(hx+2,hy,porLt(skin,.25))}
  /* ---- beard ---- */
  const bd=sil?'none':(L.beard==='auto'?(race==='dwarf'?'long':'none'):L.beard);
  if(bd==='stubble'){for(let x=fx-3;x<=fx;x++)head(x,hy+hh-1,porMix(C.skin,C.hc,.45));head(fx,hy+hh-2,porMix(C.skin,C.hc,.45))}
  if(bd==='short'||bd==='long'||bd==='braided'){
    for(let x=fx-3;x<=fx;x++){head(x,hy+hh-1,C.hc);head(x,hy+hh-2,x===fx-1?C.skd:C.hc)}
    head(fx,hy+hh-3,C.hc);head(fx-1,hy+hh,C.hc);head(fx-2,hy+hh,C.hc);
    if(bd!=='short'){const n=race==='dwarf'?6:4;for(let i=1;i<=n;i++){head(fx-1,hy+hh+i,i%2?C.hc:C.hcd);head(fx-2,hy+hh+i,C.hc);if(i<n-1)head(fx-3,hy+hh+i,C.hcd)}
      if(bd==='braided'){head(fx-1,hy+hh+2,C.gold);head(fx-2,hy+hh+2,C.gold);head(fx-2,hy+hh+n,C.gold)}}
  }
  /* ---- wizard hat, leaning back ---- */
  if(hat){
    body.rect(hx-2,hy,hw+3,1,C.acd);                 /* brim */
    const rows=[[hx,hx+hw-2],[hx,hx+hw-3],[hx-1,hx+hw-4],[hx-2,hx+hw-6],[hx-3,hx+hw-8],[hx-4,hx+hw-9]];
    rows.forEach((r,i)=>{for(let x=r[0];x<=r[1];x++)body.px(x,hy-1-i,i===0?C.gold:C.acc)});
    body.px(hx-5,hy-7,C.acc);body.px(hx-6,hy-7,C.acc);body.px(hx-1,hy-3,C.gold);
  }
  }
  /* ---- breathing: stretch the waist one pixel ---- */
  let fig=body;
  if(breath){
    fig=pxsRaster();
    body.each((x,y,c)=>{if(y<=-2){fig.px(x,y-1,c);if(y===-2)fig.px(x,y,c)}else fig.px(x,y,c)});
  }
  /* ---- combine, outline, light from the fire ---- */
  const all=pxsRaster();back.each((x,y,c)=>all.px(x,y,c));fig.each((x,y,c)=>all.px(x,y,c));
  let x0=1e9,x1=-1e9;all.each(x=>{x0=Math.min(x0,x);x1=Math.max(x1,x)});
  const lit=pxsRaster();
  all.each((x,y,c)=>{
    const f=(x-x0)/Math.max(1,x1-x0);
    let k=porMix(c,'#1a0f2e',.38*(1-f));            /* away from the fire: darker */
    k=porMix(k,'#ff7ae0',.14*f);                    /* towards the fire: warm pink */
    if(!all.get(x+1,y))k=porMix(k,'#ff9ae8',.5);    /* edge facing the fire */
    lit.px(x,y,k);
  });
  const out=pxsRaster();
  all.each((x,y)=>{[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{const X=x+d[0],Y=y+d[1];if(!all.get(X,Y)&&!out.get(X,Y))out.px(X,Y,d[0]===1?PXS_RIM:PXS_OUT)})});
  out.each((x,y,c)=>lit.px(x,y,c));
  return lit;
}
/* renders a frame into a small canvas; returns {cv,x0,y0} so it can be drawn with drawImage */
function pxsCanvas(r){
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  r.each((x,y)=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)});
  const cv=document.createElement('canvas');cv.width=x1-x0+1;cv.height=y1-y0+1;
  const g=cv.getContext('2d');
  if(g)r.each((x,y,c)=>{g.fillStyle=c;g.fillRect(x-x0,y-y0,1,1)});
  return {cv,x0,y0,w:cv.width,h:cv.height};
}
const PXS_CACHE={key:'',frames:null};
function pxsFrames(p){
  const key=JSON.stringify([p.race,p.cls,lookClean(p.look)]);
  if(PXS_CACHE.key===key&&PXS_CACHE.frames)return PXS_CACHE.frames;
  const f=[[0,0],[1,0],[0,1],[1,1]].map(b=>pxsCanvas(pxsBuild(p,b[0],b[1])));
  PXS_CACHE.key=key;PXS_CACHE.frames=f;
  return f;
}
