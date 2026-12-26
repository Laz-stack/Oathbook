/* ===== PORTRAIT RACE EXTRAS (look only): ears, tail, horns, tusks, dragon scales ===== */
const DRAGON_COL={none:'#7d8c86',Black:'#3c424b',Blue:'#3b72bd',Brass:'#c19b3b',Bronze:'#a96f37',Copper:'#b8643b',Gold:'#dcb43f',Green:'#4a9a52',Red:'#b8372e',Silver:'#bcc6cf',White:'#e4edf1'};
/* tiefling tail: behind the body, curling up beside the left shoulder */
function porRaceBack(g,skin,sd){
  if(!g.tail)return '';
  const x=g.shL,c=porDk(skin,.12);
  return '<path d="M'+(x+12)+' 101C'+(x-2)+' 98 '+(x-10)+' 84 '+(x-4)+' 74C'+(x-1)+' 69 '+(x-3)+' 65 '+(x-2)+' 61" stroke="'+c+'" stroke-width="3.2" stroke-linecap="round" fill="none"/>'+
    '<path d="M'+(x-2)+' 52L'+(x+2.6)+' 58.5L'+(x-2)+' 62.5L'+(x-6.6)+' 58.5Z" fill="'+c+'"/>';
}
/* ears (humans and dwarves keep their round ears); dragonborn have side fins instead */
function porEars(g,sd,dw){
  const {cx,cy,rx}=g;
  if(g.scales){
    let h='';
    [-1,1].forEach(s=>{[cy-7,cy-1,cy+5].forEach((y,i)=>{const x=cx+s*(rx-.5),L=7.5-i*1.4;h+='<path d="M'+n1(x)+' '+n1(y-2.7)+'L'+n1(x+s*L)+' '+n1(y+.6)+'L'+n1(x)+' '+n1(y+2.9)+'Z" fill="'+sd+'"/>'});});
    return h;
  }
  if(!g.ear)return '<ellipse cx="'+n1(cx-rx+.3)+'" cy="'+(cy+2)+'" rx="3" ry="'+(dw?4.6:5)+'" fill="'+sd+'"/><ellipse cx="'+n1(cx+rx-.3)+'" cy="'+(cy+2)+'" rx="3" ry="'+(dw?4.6:5)+'" fill="'+sd+'"/>';
  const d={long:[12.5,-11],mid:[6.8,-4.6],small:[4.8,-1.8]}[g.ear]||[5,-2];
  let h='';
  [-1,1].forEach(s=>{
    const x0=cx+s*(rx-1.6),tx=x0+s*d[0],ty=cy+d[1];
    h+='<path d="M'+n1(x0)+' '+(cy-3.5)+'Q'+n1(x0+s*d[0]*.55)+' '+n1(cy-3.5+d[1]*.35)+' '+n1(tx)+' '+n1(ty)+'Q'+n1(x0+s*d[0]*.5)+' '+(cy+6.5)+' '+n1(x0)+' '+(cy+7.2)+'Z" fill="'+sd+'"/>'+
      '<path d="M'+n1(x0+s*1.2)+' '+(cy+3)+'Q'+n1(x0+s*d[0]*.5)+' '+n1(cy+d[1]*.2+2)+' '+n1(tx-s*d[0]*.18)+' '+n1(ty+d[1]*-.12+1.6)+'" stroke="'+porDk(sd,.25)+'" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".7"/>';
  });
  return h;
}
function porHorns(g){
  const {cx,cy,rx,ry}=g,T=cy-ry;let h='';
  [-1,1].forEach(s=>{
    const bx=cx+s*rx*.55,by=T+4,tx=cx+s*(rx+6),ty=T-14;
    h+='<path d="M'+n1(bx-s*3.4)+' '+n1(by+1)+'C'+n1(bx-s*2.2)+' '+n1(T-6)+' '+n1(tx-s*8)+' '+n1(T-6)+' '+n1(tx)+' '+n1(ty)+'C'+n1(tx-s*2.4)+' '+n1(T-7)+' '+n1(bx+s*4)+' '+n1(T-3)+' '+n1(bx+s*3.2)+' '+n1(by+2)+'Z" fill="#d9cdb2" stroke="#5d4c3a" stroke-width=".8" stroke-linejoin="round"/>'+
      '<path d="M'+n1(bx-s*1.4)+' '+n1(by-1)+'C'+n1(bx-s*.4)+' '+n1(T-4)+' '+n1(tx-s*7)+' '+n1(T-5)+' '+n1(tx-s*.6)+' '+n1(ty+4)+'" stroke="#f5efe0" stroke-width=".9" fill="none" opacity=".7" stroke-linecap="round"/>';
  });
  return h;
}
function porTusks(g){
  const {cx,cy}=g;let h='';
  [-1,1].forEach(s=>{const x=cx+s*5.6;h+='<path d="M'+n1(x-1.9)+' '+(cy+12.6)+'L'+n1(x-.6*s)+' '+(cy+7.2)+'L'+n1(x+1.9)+' '+(cy+12.6)+'Z" fill="#f3ecd4" stroke="#a89c78" stroke-width=".6" stroke-linejoin="round"/>'});
  return h;
}
/* dragonborn face: scaly head, brow ridges, slit eyes and a snout */
function porDragonFace(g,skin,mood){
  mood=mood||'normal';
  const {cx,cy,rx,ry,eye}=g,lt=porLt(skin,.3),dk=porDk(skin,.3);
  let h='';
  [[-7,-11],[0,-14],[7,-11],[-11,-5],[11,-5],[-4,-7.5],[4,-7.5]].forEach(p=>{h+='<path d="M'+(cx+p[0]-2)+' '+n1(cy+p[1]+.8)+'Q'+(cx+p[0])+' '+n1(cy+p[1]-1.6)+' '+(cx+p[0]+2)+' '+n1(cy+p[1]+.8)+'" stroke="'+dk+'" stroke-width=".8" fill="none" opacity=".5" stroke-linecap="round"/>'});
  [-1,1].forEach(s=>{
    const wb=mood==='hurt'||mood==='bad';
    h+='<path d="M'+n1(cx+s*2.2)+' '+(wb?cy-5.6:cy-3.2)+'L'+n1(cx+s*(eye+4))+' '+(wb?cy-3.2:cy-5.8)+'" stroke="'+dk+'" stroke-width="3.2" stroke-linecap="round"/>';
    const x=cx+s*eye;
    h+=porMoodEye(mood,x,cy+.4,2.3)||'<ellipse cx="'+x+'" cy="'+(cy+.4)+'" rx="2.3" ry="2" fill="#f2bd2a"/><rect x="'+n1(x-.45)+'" y="'+(cy-1.5)+'" width=".9" height="3.8" rx=".4" fill="#1b1410"/><circle cx="'+n1(x+.8)+'" cy="'+n1(cy-.5)+'" r=".5" fill="#fff"/>';
    h+=porMoodLid(mood,x,cy+.4,2.3,2,skin);
  });
  h+='<ellipse cx="'+cx+'" cy="'+(cy+8.4)+'" rx="9.8" ry="7.8" fill="'+lt+'"/>';
  h+='<ellipse cx="'+n1(cx-3.3)+'" cy="'+(cy+5.8)+'" rx=".9" ry="1.3" fill="'+dk+'"/><ellipse cx="'+n1(cx+3.3)+'" cy="'+(cy+5.8)+'" rx=".9" ry="1.3" fill="'+dk+'"/>';
  const mq={hurt:10.2,bad:10.2,down:12.4,win:17.4}[mood]||15;
  h+='<path d="M'+(cx-8.2)+' '+(cy+12.2)+'Q'+cx+' '+(cy+mq)+' '+(cx+8.2)+' '+(cy+12.2)+'" stroke="'+dk+'" stroke-width="1.1" fill="none" stroke-linecap="round"/>';
  if(mood==='bad'||mood==='win')h+='<ellipse cx="'+cx+'" cy="'+(cy+(mood==='win'?14.2:12.6))+'" rx="'+(mood==='win'?4.4:2.6)+'" ry="'+(mood==='win'?2:1.5)+'" fill="#3a1a1a"/>';
  h+='<path d="M'+(cx-5)+' '+(cy+15.4)+'Q'+cx+' '+(cy+17)+' '+(cx+5)+' '+(cy+15.4)+'" stroke="'+dk+'" stroke-width=".8" fill="none" opacity=".6" stroke-linecap="round"/>';
  return h;
}
function porCrest(g,skin){
  const {cx,cy,rx,ry}=g,dk=porDk(skin,.3);let h='';
  [-8,-4,0,4,8].forEach(dx=>{
    const yb=cy-ry*Math.sqrt(Math.max(0,1-(dx/rx)*(dx/rx)))+1.8,hh=dx===0?9:(Math.abs(dx)===4?7.6:6);
    h+='<path d="M'+n1(cx+dx-2.5)+' '+n1(yb)+'L'+(cx+dx)+' '+n1(yb-hh)+'L'+n1(cx+dx+2.5)+' '+n1(yb)+'Z" fill="'+dk+'"/>';
  });
  return h;
}
