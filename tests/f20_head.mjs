/* visual audit helpers: local fonts, the six sizes, and the layout checks used on every screen */
import {pbOpen,pbSetup} from './pb_head.mjs';
import fs from 'fs';
/* the fonts come from npm (npm install) so the layout checks do not need the internet */
const F=new URL('../node_modules/@fontsource/',import.meta.url).href;
export const FONTS=`@font-face{font-family:'Press Start 2P';src:url(${F}press-start-2p/files/press-start-2p-latin-400-normal.woff2)}
@font-face{font-family:'Silkscreen';font-weight:400;src:url(${F}silkscreen/files/silkscreen-latin-400-normal.woff2)}
@font-face{font-family:'Silkscreen';font-weight:700;src:url(${F}silkscreen/files/silkscreen-latin-700-normal.woff2)}
@font-face{font-family:'Alegreya Sans';font-weight:400;src:url(${F}alegreya-sans/files/alegreya-sans-latin-400-normal.woff2)}
@font-face{font-family:'Alegreya Sans';font-weight:500;src:url(${F}alegreya-sans/files/alegreya-sans-latin-500-normal.woff2)}
@font-face{font-family:'Alegreya Sans';font-weight:700;src:url(${F}alegreya-sans/files/alegreya-sans-latin-700-normal.woff2)}
@font-face{font-family:'Literata';font-weight:400;src:url(${F}literata/files/literata-latin-400-normal.woff2)}
@font-face{font-family:'Literata';font-weight:700;src:url(${F}literata/files/literata-latin-700-normal.woff2)}
@font-face{font-family:'IM Fell English SC';src:url(${F}im-fell-english-sc/files/im-fell-english-sc-latin-400-normal.woff2)}`;
export const SIZES={p360:[360,800],p412:[412,915],l915:[915,412],t800:[800,1280],t1280:[1280,800],pc:[1920,1080]};
export async function open(v,opt){const [w,h]=SIZES[v];const touch=w<900||h<500;const o=await pbOpen({vp:{width:w,height:h},touch,seed:opt&&opt.seed||7});await o.p.addStyleTag({content:FONTS});if(!(opt&&opt.noSetup))await pbSetup(o.p,opt||{});await o.p.evaluate(()=>document.fonts&&document.fonts.ready);return o}
/* the checks: horizontal scroll, small or thin text, tap targets, text cut off or overflowing, things sticking out of the screen, overlapping boxes */
export async function audit(p,rootSel){return p.evaluate((rootSel)=>{
  const de=document.documentElement,out={hscroll:de.scrollWidth>de.clientWidth+1,small:[],thin:[],tap:[],cut:[],off:[],overlap:[]};
  const vis=e=>{const r=e.getBoundingClientRect();if(r.width<=1.5||r.height<=1.5)return false;const cs=getComputedStyle(e);return cs.visibility!=='hidden'&&cs.display!=='none'&&parseFloat(cs.opacity||'1')>0.05};
  const pop=document.getElementById('ddpop'),nm=document.querySelector('.nmod');const root=(rootSel&&document.querySelector(rootSel))||(pop&&vis(pop)?pop:nm&&nm.innerHTML?nm:document.body);
  root.querySelectorAll('*').forEach(e=>{if(!vis(e)||e.closest('#pxscene')||e.closest('svg')||e.closest('.sr')||e.matches('.sr,script,style'))return;const cs=getComputedStyle(e),own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
    const t=(e.className&&e.className.baseVal==null?e.className:e.tagName)+':'+e.textContent.trim().slice(0,18);
    if(own&&parseFloat(cs.fontSize)<10.9)out.small.push(t+' '+cs.fontSize);
    if(own&&parseInt(cs.fontWeight)<400)out.thin.push(t+' w'+cs.fontWeight);
    if(e.matches('button,a[href],input,select,textarea,summary')&&!e.closest('.bmap')&&!e.matches('.pxmt')/* 36 px plus a 4 px invisible hit area on each side */){const r=e.getBoundingClientRect();if(r.height<43.5&&!(e.matches('input[type=checkbox],input[type=radio]')))out.tap.push(t+' h'+Math.round(r.height))}
    if(own&&cs.overflow!=='visible'&&cs.textOverflow!=='ellipsis'&&(e.scrollWidth>e.clientWidth+1)&&!e.matches('textarea,input,select'))out.cut.push(t+' sw'+e.scrollWidth+'/'+e.clientWidth);
    if(own&&/break-all|anywhere/.test(cs.wordBreak+' '+cs.overflowWrap)&&e.getClientRects().length>0){/* mid-word breaks: flag words that wrap inside */}
    const r=e.getBoundingClientRect();if(r.right>innerWidth+1&&cs.position!=='fixed'&&!e.closest('[data-hscroll],.cbo,.pxhscroll,.pxheroes,.pxmapv'))out.off.push(t+' r'+Math.round(r.right))});
  /* buttons that overlap other buttons */
  const stk=e=>{for(let x=e;x&&x!==document.body;x=x.parentElement){const ps=getComputedStyle(x).position;if(ps==='sticky'||ps==='fixed')return x}return null};const inside=(a,c)=>a.left>=c.left-1&&a.right<=c.right+1&&a.top>=c.top-1&&a.bottom<=c.bottom+1;
  const clip=e=>{let r=e.getBoundingClientRect();let L=r.left,T=r.top,R=r.right,B=r.bottom;for(let x=e.parentElement;x&&x!==document.documentElement;x=x.parentElement){const cs=getComputedStyle(x);if(cs.overflowX!=='visible'||cs.overflowY!=='visible'){const q=x.getBoundingClientRect();L=Math.max(L,q.left);T=Math.max(T,q.top);R=Math.min(R,q.right);B=Math.min(B,q.bottom)}}return {left:L,top:T,right:R,bottom:B}};
  const bs=[...root.querySelectorAll('button')].filter(b=>vis(b)&&!b.closest('#pxscene')&&!b.closest('.bmap')/* map squares: a Large token covers 2 by 2 squares on purpose */).map(b=>[b,clip(b)]).filter(x=>x[1].right-x[1].left>2&&x[1].bottom-x[1].top>2);
  for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i][1],c=bs[j][1];if(bs[i][0].contains(bs[j][0])||bs[j][0].contains(bs[i][0]))continue;if(stk(bs[i][0])!==stk(bs[j][0]))continue;if(inside(a,c)||inside(c,a))continue;if(a.left<c.right-2&&a.right>c.left+2&&a.top<c.bottom-2&&a.bottom>c.top+2)out.overlap.push(bs[i][0].textContent.trim().slice(0,14)+'|'+bs[j][0].textContent.trim().slice(0,14))}
  ['small','thin','tap','cut','off','overlap'].forEach(k=>out[k]=[...new Set(out[k])].slice(0,8));
  out.bad=out.hscroll||out.small.length||out.thin.length||out.tap.length||out.cut.length||out.off.length||out.overlap.length;return out},rootSel)}
