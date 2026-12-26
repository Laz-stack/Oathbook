/* ===== PORTRAIT CLASS OUTFITS (look only) =====
   POR_CLS[class] = {back(g,acc,skin) gear behind, out(g,acc,skin) outfit, face(g) face paint, hat(g,acc,skin) headgear, front(g,acc,skin) gear in front}.
   Every shape is placed from the race body numbers in g (cx, shY, shL, shR, neck, head size) so it lines up on every body type.
   Fighter and Wizard are drawn in o_portrait.js. */
const POR_GOLD='#d9b24a',POR_WOOD='#5a3a22',POR_STEEL='#aeb7bf',POR_STEELD='#4b535c';
const porMir=cx=>'transform="matrix(-1 0 0 1 '+(2*cx)+' 0)"';
function porHandle(x1,y1,x2,y2,w){return '<path d="M'+n1(x1)+' '+n1(y1)+'L'+n1(x2)+' '+n1(y2)+'" stroke="'+POR_WOOD+'" stroke-width="'+(w||3.2)+'" stroke-linecap="round"/>'}
/* cloak or mantle over the shoulders with a V-shaped opening at the front */
function porMantle(g,col,hem){
  const {cx,shY,shL,shR}=g;
  return '<path d="M'+(cx-13)+' '+(shY-4)+'Q'+(shL-1)+' '+(shY-2)+' '+(shL-1)+' '+(shY+16)+'L'+(shL+8)+' '+(shY+22)+'L'+(cx-5)+' '+(shY+14)+'L'+(cx+5)+' '+(shY+14)+'L'+(shR-8)+' '+(shY+22)+'L'+(shR+1)+' '+(shY+16)+'Q'+(shR+1)+' '+(shY-2)+' '+(cx+13)+' '+(shY-4)+'Z" fill="'+col+'" stroke="'+(hem||porDk(col,.35))+'" stroke-width="1"/>';
}
const POR_CLS={
barbarian:{
  back:(g,acc)=>{const {cx,shY}=g,hx=cx+30,hy=shY-22;
    return porHandle(cx+15,101,hx,hy,3.2)+'<path d="M'+hx+' '+(hy-9)+'Q'+(hx+13)+' '+(hy-7)+' '+(hx+11)+' '+hy+'Q'+(hx+13)+' '+(hy+8)+' '+hx+' '+(hy+8)+'Z" fill="'+POR_STEEL+'" stroke="'+POR_STEELD+'" stroke-width=".9"/><path d="M'+hx+' '+(hy-7)+'Q'+(hx-9)+' '+(hy-5)+' '+(hx-8)+' '+hy+'Q'+(hx-9)+' '+(hy+5)+' '+hx+' '+(hy+6)+'Z" fill="#8f99a3" stroke="'+POR_STEELD+'" stroke-width=".9"/><circle cx="'+hx+'" cy="'+hy+'" r="2" fill="'+POR_GOLD+'"/>';},
  out:(g,acc,sk)=>{const {cx,shY,shL,shR}=g,fur='#8b6a43',furd='#5b4228';
    let h='<path d="'+porTorso(g)+'" fill="'+sk+'"/>';
    h+='<path d="M'+(cx-11)+' '+(shY+9)+'Q'+(cx-5)+' '+(shY+15)+' '+cx+' '+(shY+10)+'Q'+(cx+5)+' '+(shY+15)+' '+(cx+11)+' '+(shY+9)+'M'+cx+' '+(shY+10)+'V'+(shY+27)+'" stroke="'+porDk(sk,.28)+'" stroke-width="1.1" fill="none" stroke-linecap="round"/>';
    h+='<path d="M'+(cx-17)+' '+(shY-1)+'L'+(cx+24)+' 101" stroke="#4a2f1b" stroke-width="5.4"/><path d="M'+(cx-17)+' '+(shY-1)+'L'+(cx+24)+' 101" stroke="'+acc+'" stroke-width="1.6" stroke-dasharray="3 2.4"/>';
    const n=8,w=(shR-shL+2)/n;let p='M'+(shL-1)+' '+(shY+15)+'Q'+shL+' '+(shY-1)+' '+(cx-13)+' '+(shY-4)+'L'+(cx+13)+' '+(shY-4)+'Q'+shR+' '+(shY-1)+' '+(shR+1)+' '+(shY+15);
    for(let i=1;i<=n;i++){p+='L'+n1(shR+1-w*(i-.5))+' '+(shY+21)+'L'+n1(shR+1-w*i)+' '+(shY+15)}
    h+='<path d="'+p+'Z" fill="'+fur+'" stroke="'+furd+'" stroke-width="1" stroke-linejoin="round"/>';
    for(let i=0;i<7;i++){const x=shL+4+i*(shR-shL-8)/6;h+='<path d="M'+n1(x)+' '+(shY+7+(i%2)*3)+'L'+n1(x+1)+' '+(shY+12+(i%2)*3)+'" stroke="'+furd+'" stroke-width="1.1" stroke-linecap="round"/>'}
    return h;},
  face:(g)=>{const {cx,cy,eye}=g;return [-1,1].map(s=>'<path d="M'+n1(cx+s*(eye+5))+' '+(cy+3)+'L'+n1(cx+s*(eye+1.5))+' '+(cy+8.5)+'M'+n1(cx+s*(eye+8))+' '+(cy+4)+'L'+n1(cx+s*(eye+4.5))+' '+(cy+9.5)+'" stroke="#b8372c" stroke-width="1.7" stroke-linecap="round" opacity=".9"/>').join('')}
},
bard:{
  out:(g,acc)=>{const {cx,shY,shL,shR}=g,lt=porLt(acc,.16);
    let h='';
    [shL+5,shR-5].forEach(x=>{h+='<circle cx="'+x+'" cy="'+(shY+8)+'" r="9.5" fill="'+lt+'"/><path d="M'+(x-6)+' '+(shY+4)+'L'+(x+6)+' '+(shY+12)+'M'+(x-6)+' '+(shY+9)+'L'+(x+6)+' '+(shY+17)+'" stroke="'+porDk(acc,.3)+'" stroke-width="1.1"/>'});
    h+='<path d="'+porTorso(g)+'" fill="'+acc+'"/>';
    h+='<path d="M'+(cx-10)+' '+(shY-3)+'L'+cx+' '+(shY+6)+'L'+(cx+10)+' '+(shY-3)+'Z" fill="#f1ead8"/>';
    for(let i=0;i<4;i++)h+='<circle cx="'+cx+'" cy="'+(shY+9+i*5.5)+'" r="1.25" fill="'+POR_GOLD+'"/>';
    h+='<path d="M'+(cx-14)+' '+(shY-1)+'L'+(cx+22)+' 101" stroke="#6b4423" stroke-width="3" opacity=".9"/><path d="M'+(cx-14)+' '+(shY-1)+'L'+(cx+22)+' 101" stroke="'+POR_GOLD+'" stroke-width=".8" stroke-dasharray="2 2"/>';
    for(let i=-3;i<=3;i++)h+='<circle cx="'+(cx+i*4.1)+'" cy="'+n1(shY-3.4+Math.abs(i)*.9)+'" r="2.7" fill="#f6f0e0" stroke="#c9bfa3" stroke-width=".5"/>';
    return h;},
  hat:(g,acc)=>{const {cx,cy,rx,ry}=g,T=cy-ry,ad=porDk(acc,.32);
    return '<path d="M'+n1(cx+rx-1)+' '+n1(T+1)+'Q'+n1(cx+rx+5)+' '+n1(T-14)+' '+n1(cx+rx+17)+' '+n1(T-17)+'Q'+n1(cx+rx+14)+' '+n1(T-6)+' '+n1(cx+rx+2)+' '+n1(T+3)+'Z" fill="#efe9d9" stroke="#bdb293" stroke-width=".7"/><path d="M'+n1(cx+rx)+' '+n1(T+1.5)+'Q'+n1(cx+rx+8)+' '+n1(T-8)+' '+n1(cx+rx+16)+' '+n1(T-16)+'" stroke="#bdb293" stroke-width=".6" fill="none"/>'+
      '<ellipse cx="'+n1(cx+2)+'" cy="'+n1(T+1.5)+'" rx="'+n1(rx+4.5)+'" ry="6.4" fill="'+acc+'" transform="rotate(-10 '+cx+' '+n1(T+2)+')"/>'+
      '<path d="M'+n1(cx-rx-2.2)+' '+n1(T+5.6)+'Q'+cx+' '+n1(T+9.4)+' '+n1(cx+rx+2.2)+' '+n1(T+3)+'L'+n1(cx+rx+2.4)+' '+n1(T+6.4)+'Q'+cx+' '+n1(T+12)+' '+n1(cx-rx-2.4)+' '+n1(T+8.4)+'Z" fill="'+ad+'"/>'+
      '<circle cx="'+n1(cx+rx+.2)+'" cy="'+n1(T+3.8)+'" r="1.5" fill="'+POR_GOLD+'"/>';},
  front:(g,acc)=>{const bx=g.cx-20,by=93;
    return '<g transform="translate('+bx+' '+by+') rotate(-40)"><rect x="8" y="-2.1" width="31" height="4.2" rx="1" fill="#6b4423"/><rect x="36" y="-3.2" width="8" height="6.4" rx="1.6" fill="#4a2f1b"/><circle cx="40" cy="-4" r="1" fill="'+POR_GOLD+'"/><circle cx="40" cy="4" r="1" fill="'+POR_GOLD+'"/>'+
      '<ellipse cx="0" cy="0" rx="12" ry="9.4" fill="#b36f32" stroke="#5e3716" stroke-width="1"/><ellipse cx="0" cy="0" rx="8.6" ry="6.4" fill="#c58540"/><circle cx="1" cy="0" r="3.2" fill="#2b1a0e"/><circle cx="1" cy="0" r="4.2" fill="none" stroke="'+POR_GOLD+'" stroke-width=".7"/>'+
      '<rect x="6.2" y="-3.6" width="1.6" height="7.2" fill="#3a2410"/><path d="M-3 -.8H40M-3 .8H40" stroke="#efe6cb" stroke-width=".4"/></g>';}
},
cleric:{
  back:(g)=>{const x=g.cx+22,y=g.shY+2,hx=x+8,hy=y-23;
    return porHandle(x-3,101,hx,hy+2,3.2)+'<circle cx="'+hx+'" cy="'+hy+'" r="4.8" fill="#b8c0c8" stroke="'+POR_STEELD+'" stroke-width=".9"/>'+[0,60,120].map(a=>'<rect x="'+n1(hx-1)+'" y="'+n1(hy-7.6)+'" width="2" height="15.2" rx=".6" fill="#8f99a3" stroke="'+POR_STEELD+'" stroke-width=".5" transform="rotate('+a+' '+hx+' '+hy+')"/>').join('')+'<circle cx="'+hx+'" cy="'+hy+'" r="1.7" fill="'+POR_GOLD+'"/>';},
  out:(g,acc)=>{const {cx,shY,shL,shR}=g;
    let h='<path d="'+porTorso(g)+'" fill="#7a838d"/>';
    for(let y=shY+6;y<100;y+=4.5)h+='<path d="M'+(shL+2)+' '+y+'H'+(shR-2)+'" stroke="#59616a" stroke-width="1.1" stroke-dasharray="2 1.6"/>';
    h+='<path d="M'+(cx-12)+' '+(shY-3)+'H'+(cx+12)+'L'+(cx+14)+' 101H'+(cx-14)+'Z" fill="#efe9d8"/><path d="M'+(cx-11)+' '+(shY)+'L'+(cx-13)+' 101M'+(cx+11)+' '+(shY)+'L'+(cx+13)+' 101" stroke="'+acc+'" stroke-width="2.4"/>';
    const sy=shY+14;
    h+='<g stroke="'+POR_GOLD+'" stroke-width="1.5" stroke-linecap="round">'+[0,45,90,135].map(a=>'<path d="M'+cx+' '+(sy-8)+'V'+(sy+8)+'" transform="rotate('+a+' '+cx+' '+sy+')"/>').join('')+'</g><circle cx="'+cx+'" cy="'+sy+'" r="4.3" fill="'+POR_GOLD+'" stroke="#9a7620" stroke-width=".7"/><circle cx="'+cx+'" cy="'+sy+'" r="1.6" fill="#fff4c6"/>';
    h+='<path d="M'+(cx-g.neck/2-3)+' '+(shY-3)+'Q'+cx+' '+(shY+3)+' '+(cx+g.neck/2+3)+' '+(shY-3)+'L'+(cx+g.neck/2+1)+' '+(shY-7)+'Q'+cx+' '+(shY-2)+' '+(cx-g.neck/2-1)+' '+(shY-7)+'Z" fill="#9aa3ac" stroke="'+POR_STEELD+'" stroke-width=".8"/>';
    return h;}
},
druid:{
  back:(g)=>{const x=g.shR-10,top=g.shY-32;
    return '<path d="M'+(x+3)+' 101L'+x+' '+(top+8)+'" stroke="#6b4a2b" stroke-width="3.2" stroke-linecap="round"/><path d="M'+x+' '+(top+8)+'Q'+(x-8)+' '+(top+2)+' '+(x-5)+' '+(top-6)+'M'+x+' '+(top+8)+'Q'+(x+8)+' '+(top+2)+' '+(x+5)+' '+(top-6)+'" stroke="#6b4a2b" stroke-width="2.4" fill="none" stroke-linecap="round"/>'+
      '<ellipse cx="'+(x-5)+'" cy="'+(top-8)+'" rx="3.6" ry="2" fill="#5fa04a" transform="rotate(-60 '+(x-5)+' '+(top-8)+')"/><ellipse cx="'+(x+5)+'" cy="'+(top-8)+'" rx="3.6" ry="2" fill="#7bb85a" transform="rotate(60 '+(x+5)+' '+(top-8)+')"/><circle cx="'+x+'" cy="'+(top-1)+'" r="3.2" fill="#9cf0a0" opacity=".85"/>';},
  out:(g,acc)=>{const {cx,shY,shL,shR}=g,tc=porMix(acc,'#566d3a',.62),hw=(shR-shL)/2;
    let h='<path d="'+porTorso(g)+'" fill="'+tc+'"/>';
    h+='<path d="M'+(cx-10)+' '+(shY-3)+'L'+cx+' '+(shY+14)+'L'+(cx+10)+' '+(shY-3)+'Z" fill="'+porDk(tc,.3)+'"/>';
    h+='<path d="M'+(shL+1)+' '+(shY+26)+'H'+(shR-1)+'" stroke="#cdb67e" stroke-width="2.4" stroke-dasharray="3 1.4"/>';
    const gr=['#4f8a3f','#6aa24a','#3d7035'];
    [-1,1].forEach(s=>{for(let i=0;i<5;i++){const t=i/4,x=cx+s*(13+t*(hw-13)),y=shY-3+t*t*13+t*3;h+='<ellipse cx="'+n1(x)+'" cy="'+n1(y+2)+'" rx="6.6" ry="3.3" fill="'+gr[(i+(s>0?1:0))%3]+'" stroke="#2c5226" stroke-width=".5" transform="rotate('+n1(s*(18+t*58))+' '+n1(x)+' '+n1(y+2)+')"/>'}});
    h+='<circle cx="'+cx+'" cy="'+(shY+16)+'" r="3.8" fill="'+POR_GOLD+'"/><circle cx="'+(cx+1.5)+'" cy="'+(shY+15.4)+'" r="3.1" fill="'+tc+'"/>';
    return h;},
  hat:(g)=>{const {cx,cy,rx,ry}=g;let h='';const N=9;
    for(let i=0;i<N;i++){const th=Math.PI-.28-i*(Math.PI-.56)/(N-1),x=cx+Math.cos(th)*(rx+1.3),y=cy-1-Math.sin(th)*(ry+.8),ang=-th*180/Math.PI+90;
      h+='<ellipse cx="'+n1(x)+'" cy="'+n1(y)+'" rx="3.8" ry="1.9" fill="'+['#4f8a3f','#6fae50','#3d7035'][i%3]+'" stroke="#2c5226" stroke-width=".4" transform="rotate('+n1(ang)+' '+n1(x)+' '+n1(y)+')"/>';
      if(i===2||i===6)h+='<circle cx="'+n1(x)+'" cy="'+n1(y-.6)+'" r="1.4" fill="#d44a3a"/>';}
    return h;}
},
monk:{
  out:(g,acc,sk)=>{const {cx,shY,shL,shR}=g,rb=porMix(acc,'#dccfa8',.74);
    let h='<path d="'+porTorso(g)+'" fill="'+rb+'"/>';
    h+='<path d="M'+(cx-11)+' '+(shY-3)+'L'+cx+' '+(shY+19)+'L'+(cx+11)+' '+(shY-3)+'Z" fill="'+sk+'"/>';
    h+='<path d="M'+(cx-12.5)+' '+(shY-3)+'L'+n1(cx+1)+' '+(shY+21)+'M'+(cx+12.5)+' '+(shY-3)+'L'+n1(cx-1)+' '+(shY+21)+'" stroke="'+acc+'" stroke-width="2.4" stroke-linecap="round"/>';
    h+='<path d="M'+(cx-6)+' '+(shY+8)+'L'+(cx+6)+' '+(shY+8)+'" stroke="'+porDk(sk,.2)+'" stroke-width=".8" opacity=".6"/>';
    h+='<rect x="'+shL+'" y="'+(shY+23)+'" width="'+(shR-shL)+'" height="6" fill="'+acc+'"/><rect x="'+(cx+4)+'" y="'+(shY+22)+'" width="6" height="9" rx="1.4" fill="'+porDk(acc,.25)+'"/><path d="M'+(cx+6)+' '+(shY+31)+'L'+(cx+4)+' 100M'+(cx+8)+' '+(shY+31)+'L'+(cx+10)+' 100" stroke="'+porDk(acc,.25)+'" stroke-width="1.6"/>';
    for(let i=0;i<=10;i++){const u=-1+i/5,x=cx+u*11.5,y=shY-3.5+15*(1-u*u),r=i===5?2.2:1.35;h+='<circle cx="'+n1(x)+'" cy="'+n1(y)+'" r="'+r+'" fill="'+(i===5?'#a8402f':'#5a3a22')+'" stroke="#2a1a0e" stroke-width=".3"/>'}
    return h;},
  hat:(g,acc)=>{const {cx,cy,rx}=g;
    return '<path d="M'+n1(cx+rx-1)+' '+(cy-4)+'Q'+n1(cx+rx+8)+' '+(cy-2)+' '+n1(cx+rx+13)+' '+(cy+5)+'L'+n1(cx+rx+9.6)+' '+(cy+6.4)+'Q'+n1(cx+rx+6)+' '+(cy+1)+' '+n1(cx+rx-1)+' '+(cy-1.4)+'ZM'+n1(cx+rx-1)+' '+(cy-3)+'Q'+n1(cx+rx+7)+' '+(cy-5)+' '+n1(cx+rx+12.5)+' '+(cy-9)+'L'+n1(cx+rx+9.4)+' '+(cy-10)+'Q'+n1(cx+rx+5)+' '+(cy-7)+' '+n1(cx+rx-1)+' '+(cy-5)+'Z" fill="'+acc+'"/>'+
      '<path d="M'+n1(cx-rx-.4)+' '+(cy-4.4)+'Q'+cx+' '+(cy-12.6)+' '+n1(cx+rx+.4)+' '+(cy-4.4)+'L'+n1(cx+rx+.4)+' '+(cy-1)+'Q'+cx+' '+(cy-9.2)+' '+n1(cx-rx-.4)+' '+(cy-1)+'Z" fill="'+acc+'"/><circle cx="'+cx+'" cy="'+(cy-6.3)+'" r="1.9" fill="#f1ead8"/><circle cx="'+cx+'" cy="'+(cy-6.3)+'" r=".8" fill="'+porDk(acc,.3)+'"/>';}
},
paladin:{
  back:(g,acc)=>{const {cx,shY,shL,shR}=g;
    return '<path d="M'+(cx-14)+' '+(shY-3)+'L'+(shL-6)+' '+(shY+14)+'L'+(shL-9)+' 101H'+(shR+9)+'L'+(shR+6)+' '+(shY+14)+'L'+(cx+14)+' '+(shY-3)+'Z" fill="'+porDk(acc,.28)+'"/><path d="M'+(shL-5)+' '+(shY+20)+'L'+(shL-7)+' 101M'+(shR+5)+' '+(shY+20)+'L'+(shR+7)+' 101" stroke="'+POR_GOLD+'" stroke-width="1.1" opacity=".8"/>';},
  out:(g,acc)=>{const {cx,shY,shL,shR}=g;
    let h='<path d="'+porTorso(g)+'" fill="#cfd5dc"/><path d="M'+(shL+3)+' '+(shY+10)+'Q'+cx+' '+(shY+3)+' '+(shR-3)+' '+(shY+10)+'M'+(shL+2)+' '+(shY+24)+'Q'+cx+' '+(shY+17)+' '+(shR-2)+' '+(shY+24)+'M'+(shL+1)+' '+(shY+38)+'Q'+cx+' '+(shY+31)+' '+(shR-1)+' '+(shY+38)+'" stroke="#9aa3ad" stroke-width="1.1" fill="none"/>';
    h+='<path d="M'+(cx-11)+' '+(shY-3)+'H'+(cx+11)+'L'+(cx+13)+' 101H'+(cx-13)+'Z" fill="'+acc+'" stroke="'+POR_GOLD+'" stroke-width="1.3"/>';
    h+='<path d="M'+(cx-1.7)+' '+(shY+4)+'h3.4v6h6v3.4h-6v13h-3.4v-13h-6v-3.4h6z" fill="'+POR_GOLD+'" stroke="#8a6a1c" stroke-width=".5"/>';
    const pl='M'+(shL-1)+' '+(shY+18)+'C'+(shL-1)+' '+(shY+3)+' '+(cx-26)+' '+(shY-4)+' '+(cx-13)+' '+(shY-2)+'L'+(cx-14)+' '+(shY+7)+'C'+(cx-24)+' '+(shY+6)+' '+(shL+7)+' '+(shY+11)+' '+(shL+6)+' '+(shY+21)+'Z';
    h+='<path d="'+pl+'" fill="#e2e7ec" stroke="'+POR_GOLD+'" stroke-width="1.4"/><path d="'+pl+'" fill="#e2e7ec" stroke="'+POR_GOLD+'" stroke-width="1.4" '+porMir(cx)+'/>';
    h+='<circle cx="'+(cx-22)+'" cy="'+(shY+3)+'" r="1.3" fill="'+POR_GOLD+'"/><circle cx="'+(cx+22)+'" cy="'+(shY+3)+'" r="1.3" fill="'+POR_GOLD+'"/>';
    h+='<path d="M'+(cx-g.neck/2-3)+' '+(shY-3)+'Q'+cx+' '+(shY+3)+' '+(cx+g.neck/2+3)+' '+(shY-3)+'L'+(cx+g.neck/2+1)+' '+(shY-8)+'Q'+cx+' '+(shY-3)+' '+(cx-g.neck/2-1)+' '+(shY-8)+'Z" fill="#e2e7ec" stroke="'+POR_GOLD+'" stroke-width=".9"/>';
    return h;},
  hat:(g)=>{const {cx,cy,rx}=g;let h='';
    [-1,1].forEach(s=>{h+='<path d="M'+n1(cx+s*rx)+' '+(cy-4)+'L'+n1(cx+s*(rx+8.5))+' '+(cy-13)+'L'+n1(cx+s*(rx+5.8))+' '+(cy-7.4)+'L'+n1(cx+s*(rx+10))+' '+(cy-8)+'L'+n1(cx+s*(rx+5))+' '+(cy-2.6)+'L'+n1(cx+s*(rx+8))+' '+(cy-1.8)+'L'+n1(cx+s*rx)+' '+(cy-.4)+'Z" fill="#f5f1e6" stroke="#b9ae92" stroke-width=".6" stroke-linejoin="round"/>'});
    return h+'<path d="M'+n1(cx-rx-.3)+' '+(cy-4.4)+'Q'+cx+' '+(cy-12)+' '+n1(cx+rx+.3)+' '+(cy-4.4)+'" stroke="'+POR_GOLD+'" stroke-width="2.2" fill="none"/><path d="M'+cx+' '+(cy-10.6)+'l2.2 2.7-2.2 2.7-2.2-2.7z" fill="#6fd3e6" stroke="#2c8a98" stroke-width=".5"/>';}
},
ranger:{
  back:(g)=>{const {cx,shY}=g,qx=cx+20,qy=shY+10;
    let h='<path d="M'+(cx-27)+' '+(shY-26)+'Q'+(cx-42)+' '+(shY+4)+' '+(cx-27)+' '+(shY+34)+'" stroke="#6b4423" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M'+(cx-27)+' '+(shY-26)+'L'+(cx-27)+' '+(shY+34)+'" stroke="#e6dcc0" stroke-width=".45"/>';
    h+='<g transform="rotate(16 '+qx+' '+qy+')"><rect x="'+(qx-4.4)+'" y="'+(qy-32)+'" width="8.8" height="34" rx="2" fill="#6b4a2b" stroke="#3d2a17" stroke-width=".8"/><rect x="'+(qx-4.4)+'" y="'+(qy-20)+'" width="8.8" height="2" fill="#a88a56"/>';
    [-2.6,0,2.6].forEach((dx,i)=>{h+='<path d="M'+(qx+dx)+' '+(qy-31)+'v-8" stroke="#cdbb92" stroke-width=".9"/><path d="M'+(qx+dx)+' '+(qy-40)+'l-1.9 4.6h3.8z" fill="'+['#d9503f','#efe9d9','#d9503f'][i]+'"/>'});
    return h+'</g>';},
  out:(g,acc)=>{const {cx,shY,shL,shR}=g,gc=porMix(acc,'#33603a',.62);
    let h='<path d="'+porTorso(g)+'" fill="#6b5535"/><path d="M'+(cx-14)+' '+(shY-1)+'L'+(cx+22)+' 101" stroke="#3d2a17" stroke-width="3.6"/><rect x="'+(cx+5)+'" y="'+(shY+19)+'" width="4.4" height="4.4" rx=".8" fill="'+POR_GOLD+'" transform="rotate(20 '+(cx+7)+' '+(shY+21)+')"/>';
    h+=porMantle(g,gc);
    h+='<ellipse cx="'+cx+'" cy="'+(shY-2)+'" rx="15.5" ry="5.2" fill="'+porDk(gc,.22)+'" stroke="'+porDk(gc,.45)+'" stroke-width=".8"/>';
    h+='<circle cx="'+cx+'" cy="'+(shY+4.5)+'" r="2.1" fill="'+POR_GOLD+'" stroke="#8a6a1c" stroke-width=".5"/>';
    return h;}
},
rogue:{
  back:(g)=>{const {cx,shY}=g;let h='';
    [-1,1].forEach(s=>{const x=cx+s*(24+Math.max(0,(g.shR-g.shL-70)/4)),y=shY-1;h+='<path d="M'+n1(x)+' '+y+'L'+n1(x+s*3)+' '+(y-13)+'" stroke="#2a2a30" stroke-width="3" stroke-linecap="round"/><path d="M'+n1(x-3.8)+' '+(y-9)+'L'+n1(x+s*3+3.8)+' '+(y-10)+'" stroke="'+POR_STEEL+'" stroke-width="2.2" stroke-linecap="round"/><circle cx="'+n1(x+s*3.4)+'" cy="'+(y-14.6)+'" r="1.9" fill="#8f99a3"/>'});
    return h;},
  out:(g,acc)=>{const {cx,cy,rx,ry,shY,shL,shR}=g,T=cy-ry,ck=porMix(acc,'#202229',.74),cd=porDk(ck,.35);
    let h='<path d="M'+(shL+5)+' '+(shY+10)+'Q'+(shL+1)+' '+(shY-8)+' '+n1(cx-rx-6)+' '+(cy-6)+'Q'+n1(cx-rx-5)+' '+n1(T-9)+' '+cx+' '+n1(T-10)+'Q'+n1(cx+rx+5)+' '+n1(T-9)+' '+n1(cx+rx+6)+' '+(cy-6)+'Q'+(shR-1)+' '+(shY-8)+' '+(shR-5)+' '+(shY+10)+'Z" fill="'+cd+'" stroke="'+porDk(ck,.5)+'" stroke-width=".8"/>';
    h+='<path d="'+porTorso(g)+'" fill="#3c2f26"/><path d="M'+(cx-14)+' '+(shY+2)+'L'+(cx+14)+' '+(shY+30)+'M'+(cx+14)+' '+(shY+2)+'L'+(cx-14)+' '+(shY+30)+'" stroke="#241a14" stroke-width="3.4"/><rect x="'+(cx-2)+'" y="'+(shY+14)+'" width="4" height="4" rx=".8" fill="'+POR_STEEL+'"/>';
    h+=porMantle(g,ck);
    h+='<ellipse cx="'+cx+'" cy="'+(shY-2.4)+'" rx="14.5" ry="5" fill="'+cd+'"/><circle cx="'+cx+'" cy="'+(shY+4.5)+'" r="1.9" fill="'+POR_STEEL+'"/>';
    return h;},
  hat:(g,acc)=>{const {cx,cy,rx,ry}=g,T=cy-ry,ck=porMix(acc,'#202229',.74);
    return '<path d="M'+n1(cx-rx-3)+' '+(cy+6)+'C'+n1(cx-rx-6)+' '+n1(T-6)+' '+n1(cx-6)+' '+n1(T-11)+' '+cx+' '+n1(T-11)+'C'+n1(cx+6)+' '+n1(T-11)+' '+n1(cx+rx+6)+' '+n1(T-6)+' '+n1(cx+rx+3)+' '+(cy+6)+'L'+n1(cx+rx-1.4)+' '+(cy+1)+'C'+n1(cx+rx-2.6)+' '+n1(T+3)+' '+n1(cx+4)+' '+n1(T+2)+' '+cx+' '+n1(T+2.4)+'C'+n1(cx-4)+' '+n1(T+2)+' '+n1(cx-rx+2.6)+' '+n1(T+3)+' '+n1(cx-rx+1.4)+' '+(cy+1)+'Z" fill="'+ck+'" stroke="'+porDk(ck,.5)+'" stroke-width=".7"/><path d="M'+n1(cx-rx+2)+' '+n1(T+4)+'Q'+cx+' '+n1(T+1)+' '+n1(cx+rx-2)+' '+n1(T+4)+'L'+n1(cx+rx-2.6)+' '+n1(T+7.6)+'Q'+cx+' '+n1(T+5)+' '+n1(cx-rx+2.6)+' '+n1(T+7.6)+'Z" fill="#000" opacity=".28"/>';}
},
sorcerer:{
  out:(g,acc)=>{const {cx,shY,shL,shR}=g,lt=porLt(acc,.2),ad=porDk(acc,.3);
    let h='';
    [-1,1].forEach(s=>{h+='<path d="M'+(cx+s*7)+' '+(shY-3)+'L'+(cx+s*21)+' '+(shY-20)+'L'+(cx+s*19)+' '+(shY+4)+'Z" fill="'+lt+'" stroke="'+POR_GOLD+'" stroke-width="1"/>'});
    h+='<path d="'+porTorso(g)+'" fill="'+acc+'"/>';
    h+='<path d="M'+(shL+4)+' '+(shY+7)+'L'+(cx-8)+' '+(shY+14)+'L'+(shL+8)+' '+(shY+21)+'M'+(shR-4)+' '+(shY+7)+'L'+(cx+8)+' '+(shY+14)+'L'+(shR-8)+' '+(shY+21)+'" stroke="'+POR_GOLD+'" stroke-width="1.2" fill="none" stroke-linejoin="round"/>';
    h+='<path d="M'+(cx-9)+' '+(shY-3)+'L'+cx+' '+(shY+10)+'L'+(cx+9)+' '+(shY-3)+'Z" fill="'+ad+'"/><path d="M'+cx+' '+(shY+9)+'l5 6-5 6-5-6z" fill="#ff6fb0" stroke="'+POR_GOLD+'" stroke-width="1"/><path d="M'+cx+' '+(shY+11.5)+'l1.6 3.5-1.6 1" fill="#fff" opacity=".7"/>';
    return h;},
  hat:(g)=>{const {cx,cy,rx}=g;
    return '<path d="M'+n1(cx-rx-.3)+' '+(cy-4)+'Q'+cx+' '+(cy-9.6)+' '+n1(cx+rx+.3)+' '+(cy-4)+'" stroke="'+POR_GOLD+'" stroke-width="1.7" fill="none"/><path d="M'+cx+' '+(cy-9.6)+'l2.4 2.7-2.4 2.7-2.4-2.7z" fill="#ff6fb0" stroke="'+POR_GOLD+'" stroke-width=".6"/>';},
  front:(g)=>{const x=g.shR-11,y=88;
    return '<circle cx="'+x+'" cy="'+y+'" r="11" fill="#ff6fb0" opacity=".18"/><circle cx="'+x+'" cy="'+y+'" r="6.2" fill="#ff8cc2" stroke="#ffd0e6" stroke-width=".8"/><path d="M'+(x-4)+' '+(y+1)+'Q'+x+' '+(y-5)+' '+(x+4)+' '+(y-1)+'M'+(x-3)+' '+(y+3.4)+'Q'+(x+1)+' '+(y-1)+' '+(x+3.6)+' '+(y+2.4)+'" stroke="#fff" stroke-width=".9" fill="none" opacity=".85" stroke-linecap="round"/>'+
      [[x-10,y-8,1.7],[x+9,y-11,1.4],[x+12,y+3,1.1]].map(p=>'<path d="M'+p[0]+' '+(p[1]-p[2]*2)+'L'+(p[0]+p[2]*.6)+' '+(p[1]-p[2]*.6)+'L'+(p[0]+p[2]*2)+' '+p[1]+'L'+(p[0]+p[2]*.6)+' '+(p[1]+p[2]*.6)+'L'+p[0]+' '+(p[1]+p[2]*2)+'L'+(p[0]-p[2]*.6)+' '+(p[1]+p[2]*.6)+'L'+(p[0]-p[2]*2)+' '+p[1]+'L'+(p[0]-p[2]*.6)+' '+(p[1]-p[2]*.6)+'Z" fill="#fff4c6"/>').join('');}
},
warlock:{
  back:(g)=>{const {cx,cy,rx}=g,r=rx+12;
    return '<circle cx="'+cx+'" cy="'+cy+'" r="'+(r+1)+'" fill="#9d6bff" opacity=".14"/><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="#b58bff" stroke-width="1.5"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(r-3.6)+'" fill="none" stroke="#d4b8ff" stroke-width=".9" stroke-dasharray="1.6 2.6"/>'+
      [0,60,120,180,240,300].map(a=>'<circle cx="'+n1(cx+Math.cos(a*Math.PI/180)*r)+'" cy="'+n1(cy+Math.sin(a*Math.PI/180)*r)+'" r="1.3" fill="#e4d2ff"/>').join('');},
  out:(g,acc)=>{const {cx,shY,shL,shR}=g,wc=porDk(porMix(acc,'#3a2257',.55),.42);
    let h='';
    [-1,1].forEach(s=>{h+='<path d="M'+(cx+s*7)+' '+(shY-2)+'L'+(cx+s*22)+' '+(shY-19)+'L'+(cx+s*15)+' '+(shY-6)+'L'+(cx+s*20)+' '+(shY+1)+'L'+(cx+s*12)+' '+(shY+3)+'Z" fill="'+porDk(wc,.15)+'" stroke="#9d6bff" stroke-width=".8" stroke-linejoin="round"/>'});
    h+='<path d="'+porTorso(g)+'" fill="'+wc+'"/><path d="M'+(cx-10)+' '+(shY-3)+'L'+cx+' '+(shY+9)+'L'+(cx+10)+' '+(shY-3)+'Z" fill="'+porDk(wc,.35)+'"/>';
    h+='<path d="M'+(cx-15)+' '+(shY+8)+'Q'+cx+' '+(shY+18)+' '+(cx+15)+' '+(shY+8)+'" stroke="'+POR_GOLD+'" stroke-width="1.5" stroke-dasharray="1.6 2.2" fill="none"/>';
    h+='<circle cx="'+cx+'" cy="'+(shY+17)+'" r="6.2" fill="#1c1030" stroke="#9d6bff" stroke-width="1"/><path d="M'+(cx-5)+' '+(shY+17)+'Q'+cx+' '+(shY+12)+' '+(cx+5)+' '+(shY+17)+'Q'+cx+' '+(shY+22)+' '+(cx-5)+' '+(shY+17)+'Z" fill="#8cf0a8"/><circle cx="'+cx+'" cy="'+(shY+17)+'" r="1.7" fill="#14301f"/>';
    h+='<path d="M'+(shL+4)+' '+(shY+34)+'Q'+(shL+9)+' 92 '+(shL+7)+' 101M'+(shR-4)+' '+(shY+34)+'Q'+(shR-9)+' 92 '+(shR-7)+' 101" stroke="'+porDk(wc,.3)+'" stroke-width="1.3" fill="none"/>';
    return h;},
  front:(g)=>{const bx=g.shR-14,by=91;
    return '<circle cx="'+bx+'" cy="'+by+'" r="14" fill="#8cf0a8" opacity=".14"/><g transform="rotate(10 '+bx+' '+by+')"><rect x="'+(bx-10)+'" y="'+(by-12)+'" width="21" height="25" rx="2" fill="#3a2418" stroke="#1c120b" stroke-width=".9"/><rect x="'+(bx+9.4)+'" y="'+(by-11)+'" width="3" height="23" fill="#e8dcc0" stroke="#a89a78" stroke-width=".5"/><rect x="'+(bx-10)+'" y="'+(by-12)+'" width="3.4" height="25" fill="#24150c"/>'+
      '<path d="M'+(bx-6)+' '+(by-8)+'h4M'+(bx-6)+' '+(by-8)+'v4M'+(bx+7)+' '+(by+10)+'h-4M'+(bx+7)+' '+(by+10)+'v-4" stroke="'+POR_GOLD+'" stroke-width="1"/>'+
      '<path d="M'+(bx-5)+' '+by+'Q'+(bx+1)+' '+(by-5)+' '+(bx+7)+' '+by+'Q'+(bx+1)+' '+(by+5)+' '+(bx-5)+' '+by+'Z" fill="#8cf0a8" stroke="#2c8a50" stroke-width=".6"/><circle cx="'+(bx+1)+'" cy="'+by+'" r="1.7" fill="#14301f"/></g>';}
}
};
