/* ===== PORTRAIT EXPRESSIONS + PNG EXPORT (look only: nothing here changes HP, dice or rules) =====
   The app picks the expression from the game state with porMoodFor(campaign). It only reads HP and the fight result. */
const POR_MOODS=[['normal','Normal'],['hurt','Hurt'],['bad','Badly wounded'],['down','Unconscious'],['win','Victorious']];
function porMoodClean(m){return POR_MOODS.some(x=>x[0]===m)?m:'normal'}
function porMoodFor(c){
  const st=c&&c.state;
  if(!st||!(st.hpMax>0))return 'normal';
  if(st.hp<=0)return 'down';                    /* 0 HP: unconscious or defeated */
  if(st.hp*4<st.hpMax)return 'bad';             /* below a quarter */
  if(st.hp*2<st.hpMax)return 'hurt';            /* below half */
  if(c.postCombat&&c.postCombat.why==='victory'&&!c.combat)return 'win';
  return 'normal';
}
function porMoodLabel(m){return (POR_MOODS.find(x=>x[0]===m)||POR_MOODS[0])[1]}
function porStar(x,y,r,fill){return '<path d="M'+n1(x)+' '+n1(y-r*2)+'L'+n1(x+r*.6)+' '+n1(y-r*.6)+'L'+n1(x+r*2)+' '+n1(y)+'L'+n1(x+r*.6)+' '+n1(y+r*.6)+'L'+n1(x)+' '+n1(y+r*2)+'L'+n1(x-r*.6)+' '+n1(y+r*.6)+'L'+n1(x-r*2)+' '+n1(y)+'L'+n1(x-r*.6)+' '+n1(y-r*.6)+'Z" fill="'+fill+'"/>'}
/* brow ends [inner y offset, outer y offset] above the eye line */
function porMoodBrow(mood,dflt){
  if(mood==='hurt'||mood==='bad')return [5.8,3.2];
  if(mood==='win')return [5.2,5.6];
  if(mood==='down')return [3.4,3.4];
  return dflt;
}
/* replacement eyes for the expressions that change them; null keeps the normal eye */
function porMoodEye(mood,x,ey,w){
  if(mood==='down')return '<path d="M'+n1(x-w-.8)+' '+ey+'Q'+x+' '+n1(ey+2.4)+' '+n1(x+w+.8)+' '+ey+'" stroke="#1b1410" stroke-width="1.3" fill="none" stroke-linecap="round"/>';
  if(mood==='win')return '<path d="M'+n1(x-w-.8)+' '+n1(ey+1)+'Q'+x+' '+n1(ey-2.6)+' '+n1(x+w+.8)+' '+n1(ey+1)+'" stroke="#1b1410" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
  return null;
}
/* half-closed eyelid drawn over a normal eye (badly wounded) */
function porMoodLid(mood,x,ey,rx,ry,skin){
  if(mood!=='bad')return '';
  return '<ellipse cx="'+x+'" cy="'+n1(ey-1.3)+'" rx="'+n1(rx+.9)+'" ry="'+n1(ry*.95)+'" fill="'+skin+'"/><path d="M'+n1(x-rx-.6)+' '+n1(ey+.6)+'H'+n1(x+rx+.6)+'" stroke="#1b1410" stroke-width=".9" stroke-linecap="round"/>';
}
/* the mouth; null keeps the normal smile */
function porMoodMouth(mood,cx,cy,col){
  if(mood==='hurt')return '<path d="M'+n1(cx-2.8)+' '+n1(cy+12.7)+'Q'+cx+' '+n1(cy+10.8)+' '+n1(cx+2.8)+' '+n1(cy+12.7)+'" stroke="'+col+'" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
  if(mood==='bad')return '<ellipse cx="'+cx+'" cy="'+n1(cy+12.6)+'" rx="2.4" ry="1.7" fill="#3a1a1a"/><path d="M'+n1(cx-1.6)+' '+n1(cy+11.7)+'H'+n1(cx+1.6)+'" stroke="#f1ead8" stroke-width=".9"/>';
  if(mood==='down')return '<ellipse cx="'+cx+'" cy="'+n1(cy+12.4)+'" rx="1.9" ry="1.2" fill="#3a1a1a"/>';
  if(mood==='win')return '<path d="M'+n1(cx-4.6)+' '+n1(cy+11)+'Q'+cx+' '+n1(cy+17.4)+' '+n1(cx+4.6)+' '+n1(cy+11)+'Z" fill="#3a1a1a"/><path d="M'+n1(cx-4)+' '+n1(cy+11.3)+'Q'+cx+' '+n1(cy+13.4)+' '+n1(cx+4)+' '+n1(cy+11.3)+'Q'+cx+' '+n1(cy+12.2)+' '+n1(cx-4)+' '+n1(cy+11.3)+'Z" fill="#fff"/>';
  return null;
}
/* bandages, sweat, bruises, sparkles drawn over the finished head */
function porMoodExtra(mood,g,skin){
  const {cx,cy,rx,ry,eye}=g;let h='';
  if(mood==='hurt'){
    h+='<path d="M'+n1(cx+rx-1)+' '+n1(cy-12)+'Q'+n1(cx+rx+2.6)+' '+n1(cy-7)+' '+n1(cx+rx-1)+' '+n1(cy-4.6)+'Q'+n1(cx+rx-4.6)+' '+n1(cy-7)+' '+n1(cx+rx-1)+' '+n1(cy-12)+'Z" fill="#bfe9ff" stroke="#4f9fc4" stroke-width=".7"/>';
    h+='<path d="M'+n1(cx-eye-3)+' '+(cy+5)+'l3 2.4M'+n1(cx-eye-4.4)+' '+(cy+7.6)+'l3 2.2" stroke="#b3262a" stroke-width="1" stroke-linecap="round" opacity=".85"/>';
  }
  if(mood==='bad'){
    h+='<path d="M'+n1(cx-rx-.4)+' '+n1(cy-6.4)+'Q'+cx+' '+n1(cy-13.6)+' '+n1(cx+rx+.4)+' '+n1(cy-6.4)+'L'+n1(cx+rx+.4)+' '+n1(cy-2.6)+'Q'+cx+' '+n1(cy-9.8)+' '+n1(cx-rx-.4)+' '+n1(cy-2.6)+'Z" fill="#efe6d2" stroke="#b9ad8f" stroke-width=".7"/><circle cx="'+n1(cx+4.4)+'" cy="'+n1(cy-8.6)+'" r="2.1" fill="#b3262a" opacity=".85"/>';
    h+='<path d="M'+n1(cx-eye+1.6)+' '+n1(cy-2.4)+'Q'+n1(cx-eye+3)+' '+(cy+2)+' '+n1(cx-eye+2.2)+' '+(cy+7)+'" stroke="#b3262a" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
    h+='<rect x="'+n1(cx+eye-1.5)+'" y="'+(cy+6)+'" width="7" height="3" rx="1" fill="#e8d9bd" stroke="#b9ad8f" stroke-width=".5" transform="rotate(-20 '+n1(cx+eye+2)+' '+(cy+7.5)+')"/>';
  }
  if(mood==='down'){
    h+='<ellipse cx="'+n1(cx+eye)+'" cy="'+(cy+4.6)+'" rx="3.4" ry="1.7" fill="#7b5a8a" opacity=".5"/>';
    const zx=cx+rx+3,zy=cy-rx-2;
    h+='<path d="M'+zx+' '+zy+'h5l-5 5h5M'+(zx+7)+' '+(zy-7)+'h3.6l-3.6 3.6h3.6" stroke="#dfe8ff" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  if(mood==='win'){
    h+=porStar(cx-rx-6,cy-12,1.9,'#ffd75a')+porStar(cx+rx+7,cy-9,1.5,'#fff1b0')+porStar(cx+rx+4,cy+12,1.1,'#ffd75a')+porStar(cx-rx-4,cy+9,1,'#fff1b0');
  }
  return h;
}
/* ---------- save the portrait as a PNG ---------- */
function porSvgStandalone(p,size){
  const s=portraitSVG(p,'bust','Portrait');
  return s.replace('<svg class="por','<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" class="por');
}
function porPngBlob(p,size){
  size=size||512;
  return new Promise((res,rej)=>{
    const guard=setTimeout(()=>rej(new Error('timeout')),POR_IMG.timeout);
    const done=(fn,v)=>{clearTimeout(guard);fn(v)};
    try{
      const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(porSvgStandalone(p,size)),img=new Image();
      img.onload=()=>{try{
        const cv=document.createElement('canvas');cv.width=cv.height=size;
        const cx=cv.getContext('2d');if(!cx){done(rej,new Error('no canvas'));return}
        cx.drawImage(img,0,0,size,size);
        cv.toBlob(b=>b?done(res,b):done(rej,new Error('no png')),'image/png');
      }catch(e){done(rej,e)}};
      img.onerror=()=>done(rej,new Error('image failed'));
      img.src=url;
    }catch(e){done(rej,e)}
  });
}
const POR_IMG={msg:'',kind:'',timeout:8000};
function porImgSay(t,kind){
  POR_IMG.msg=t;POR_IMG.kind=kind||'';
  document.querySelectorAll('.porimgmsg').forEach(e=>{e.textContent=t;e.className='small porimgmsg '+(kind==='bad'?'warn':kind==='ok'?'ok':'muted')});
  const s=document.getElementById('status');if(s)s.textContent=t;
}
async function porSaveImage(p,nm){
  const slug=String(nm||'portrait').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'portrait',file=slug+'-portrait.png';
  let dl=null;
  try{dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null}catch(e){dl=null}
  if(!dl){porImgSay('Saving an image is not available in this view or on this device. You can still take a screenshot of the portrait.','bad');return}
  let blob;
  try{blob=await porPngBlob(p,512)}catch(e){porImgSay('The portrait could not be turned into an image on this device. Try a screenshot instead.','bad');return}
  try{
    await dl.save({filename:file,data:blob});
    porImgSay('Saved '+file+'.','ok');
  }catch(e){
    const c=e&&e.code;
    porImgSay(c==='declined'?'Save cancelled. Nothing was saved.':c==='rate_limited'?'Another save is already waiting. Answer it, then try again.':'The image could not be saved here ('+(c||'unknown problem')+'). Try a screenshot instead.','bad');
  }
}
function porSaveBtn(extra){return '<button type="button" class="btn sm" data-act="porsave"'+(extra||'')+'>Save portrait as image</button><span class="small porimgmsg '+(POR_IMG.kind==='bad'?'warn':POR_IMG.kind==='ok'?'ok':'muted')+'" role="status">'+esc(POR_IMG.msg)+'</span>'}
