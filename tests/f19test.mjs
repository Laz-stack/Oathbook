/* Spell descriptions: every spell has one; the popup, the cast card, the cast list, the level-up and Prepare pickers show it */
import {f13Open} from './f13_head.mjs';
const {b,p,errs}=await f13Open(+(process.argv[2]||7));
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2400):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
/* ===== every spell in the app ===== */
let r=await E(()=>{const S=new Set();const add=n=>{if(n&&typeof n==='string')S.add(n)};
  Object.keys(SPX).forEach(add);Object.keys(F3_SP).forEach(add);Object.keys(LV_SPD).forEach(add);Object.keys(SCH).forEach(add);
  Object.values(LV_L2).flat().forEach(add);Object.values(LV_L3).flat().forEach(add);Object.values(F11_L3).flat().forEach(add);
  Object.values(CLASSES).forEach(c=>{if(c.spell){(c.spell.list||[]).forEach(add);(c.spell.cants||[]).forEach(add)}});Object.keys(F17_SP).filter(n=>n[0]!=='_').forEach(add);
  const all=[...S].sort(),miss=all.filter(n=>!F19[n]);
  const badF=Object.keys(F19).filter(n=>{const D=F19[n];return !(D.length>=5&&D[0]&&D[1]&&D[2]&&(D[3]===0||D[3]===1)&&D[4].length>20)});
  const long=Object.keys(F19).filter(n=>{const s=F19[n][4].split(/(?<=[.!?])\s+(?=[A-Z])/).length;return s<1||s>3||F19[n][4].length>260});
  const lv=n=>{const x=SPX[n];return x&&x.l!=null?x.l:Object.values(LV_L3).flat().includes(n)?3:2};const by=[0,1,2,3].map(l=>all.filter(n=>lv(n)===l).length);
  const conc=Object.keys(F19).filter(n=>F19[n][3]).length,up=Object.keys(F19).filter(n=>F19[n][5]).length,extra=Object.keys(F19).filter(n=>!S.has(n));
  /* the concentration tag agrees with the app's own data where the app has it */
  const disagree=Object.keys(F19).filter(n=>{const a=(SPX[n]&&SPX[n].conc)||(F3_SP[n]&&F3_SP[n].conc);return a&&!F19[n][3]});
  return {n:all.length,miss,badF,long,by,conc,up,extra,disagree}});
ck(!r.miss.length&&!r.badF.length&&!r.extra.length,'Every spell in the app has a description: '+r.n+' spells (cantrips '+r.by[0]+', 1st '+r.by[1]+', 2nd '+r.by[2]+', 3rd '+r.by[3]+'); missing: '+(r.miss.join(', ')||'none'),JSON.stringify(r),'all');
ck(!r.long.length,'Each description is 1 to 3 short sentences',JSON.stringify(r.long),'all');
ck(!r.disagree.length,'The Concentration tag matches the app’s own data ('+r.conc+' concentration spells; '+r.up+' have a "stronger" line)',JSON.stringify(r.disagree),'all');

/* ===== the spell popup ===== */
await E(async()=>{await lvTo(4);set3('Mira',['Fireball']);});
r=await E(async()=>{const c=DM.cur;pbMount(c,nm('Mira'));c.character.spellcasting.firstLevelSpells.push({name:'Comprehend Languages',prepared:true});render(false);VIS.rtab='spl';render(false);const out=[];
  for(const k of ['sp:Fire Bolt','sp:Magic Missile','sp:Comprehend Languages','sp2:'+(c.character.spellcasting.secondLevelSpells[0]||{}).name]){const btn=document.querySelector('[data-act=popxvis][data-k="'+k+'"]');if(!btn){out.push({k,missing:true});continue}
    btn.click();await W(60);const pop=document.querySelector('#ddpop');out.push({k,title:(pop.querySelector('#ddt,h2,.ddtitle')||{}).textContent,meta:!!pop.querySelector('.f19m'),desc:(pop.querySelector('.f19d')||{}).textContent,app:(pop.querySelector('.f19app')||{}).textContent||'',appSmall:pop.querySelector('.f19app')?parseFloat(getComputedStyle(pop.querySelector('.f19app p,.f19app')).fontSize):0,descSize:pop.querySelector('.f19d')?parseFloat(getComputedStyle(pop.querySelector('.f19d')).fontSize):0,up:(pop.querySelector('.f19u')||{}).textContent||'',order:pop.innerHTML.indexOf('f19d')<pop.innerHTML.indexOf('f19app'),cast:!!pop.querySelector('[data-act=cbcast]')});popClose({now:true});await W(20)}
  return out});
const nm2=r[3]&&r[3].k.slice(4);
ck(r.every(x=>!x.missing&&x.meta&&x.desc&&x.title===x.k.replace(/^sp[23]?:/,'')),'Spell popup: the title is only the spell name; a small line with casting time, range and duration; the description ('+r.map(x=>x.title).join(', ')+')',JSON.stringify(r).slice(0,1500),'popup');
ck(/levels 5, 11 and 17/.test(r[0].up)&&/One more dart/.test(r[1].up),'The "stronger" line: Fire Bolt grows at character levels 5, 11 and 17; Magic Missile gets one more dart per slot level',JSON.stringify([r[0].up,r[1].up]),'popup');
ck(/Story effect only|tracks no numbers/.test(r[2].app)&&r[2].order&&r[2].appSmall<r[2].descSize,'A story-only spell (Comprehend Languages): the "app tracks no numbers" note sits below the description, in smaller text',JSON.stringify(r[2]),'popup');
r=await E(async()=>{const c=DM.cur;const sp=c.character.spellcasting;const n=(sp.thirdLevelSpells||[])[0];render(false);const btn=document.querySelector('[data-act=popxvis][data-k="sp3:'+(n&&n.name)+'"]');if(!btn)return {n:n&&n.name,missing:true};btn.click();await W(60);const pop=document.querySelector('#ddpop');
  const a={n:n.name,title:(pop.querySelector('#ddt,h2,.ddtitle')||{}).textContent,desc:!!pop.querySelector('.f19d'),conc:!!pop.querySelector('.f19c')};popClose({now:true});return a});
ck(!r.missing&&r.title===r.n&&r.desc,'3rd-level rows too: the popup title is only "'+r.n+'" (the "always prepared" tag no longer leaks into it)',JSON.stringify(r),'popup');

/* ===== the cast card and the cast list in a fight ===== */
r=await E(async()=>{const c=DM.cur;PLAN=()=>({action:'hold',move:'hold'});await fight([{type:'bandit'},{type:'goblin'}]);await toTurn('Mira');const cb=c.combat;
  f3CastPop(c);await W(40);const rows=[...document.querySelectorAll('#ddpop .f3castpop .f3sp')].map(b=>({s:b.dataset.s,dis:b.disabled,d:(b.querySelector('.f19ld')||{}).textContent||''}));popClose({now:true});
  f3Pick(c,'Fireball');render(false);await W(30);const card=document.querySelector('.f3card');const a={rows,card:!!card,desc:(card&&card.querySelector('.f19card')||{}).textContent||'',lines:card&&card.querySelector('.f19card')?Math.round(card.querySelector('.f19card').getBoundingClientRect().height/parseFloat(getComputedStyle(card.querySelector('.f19card')).lineHeight)):0};
  pxsAct('pophelp',{k:'f3spell'});document.querySelectorAll('[data-act=pophelp][data-k=f3spell]').forEach(x=>x.click());await W(40);const pop=document.querySelector('#ddpop');a.help={title:pop&&(pop.querySelector('#ddt,h2,.ddtitle')||{}).textContent,full:!!(pop&&pop.querySelector('.f19d')),app:!!(pop&&pop.querySelector('.f19app'))};popClose({now:true});DM.cui={};render(false);return a});
ck(r.rows.filter(x=>!x.dis).every(x=>x.d.length>20)&&r.rows.some(x=>x.s==='Fireball'),'Cast list in a fight: every castable spell shows its description',JSON.stringify(r.rows).slice(0,800),'card');
ck(r.card&&/bead of fire/.test(r.desc)&&r.lines<=2,'Cast card: Fireball’s description sits under its name (at most two lines)',JSON.stringify(r).slice(0,600),'card');
ck(r.help.title==='Fireball'&&r.help.full&&r.help.app,'The card’s "?" shows the full description, then how the app runs it in smaller text',JSON.stringify(r.help),'card');

/* ===== the level-up picker and the Prepare spells picker ===== */
r=await E(async()=>{const c=DM.cur;if(c.combat){c.combat.foes.forEach(f=>{f.status='dead'});cbFinish(c,'victory');await idle();popClose({now:true})}
  lvGiveXp(c,LV_XP[5]-lvXp(c),'test');lvStart(c);await W(80);c.party.lvl.step=lvSteps(c,lvCur(c)).indexOf('choice');lvOpen(c);await W(60);const opts=[...document.querySelectorAll('.lvopt')].map(b=>({v:b.dataset.v,lm:(b.querySelector('.f19lm')||{}).textContent||'',d:(b.querySelector('.f19ld')||{}).textContent||''}));
  const sp=opts.filter(o=>F19[o.v]);return {n:opts.length,sp:sp.length,withD:sp.filter(o=>o.d.length>20&&o.lm).length,ex:sp.slice(0,3)}});
ck(r.sp>0&&r.withD===r.sp,'Level-up picker: all '+r.sp+' spell choices show a meta line and the description',JSON.stringify(r).slice(0,900),'picker');
r=await E(async()=>{const c=DM.cur;for(let k=0;k<8;k++){const id=lvCur(c);if(!id)break;const pl=lvPlan(c,id);pl.picks=lvAuto(c,id,5);c.party.lvl.step=lvSteps(c,id).length-1;lvConfirm(c);await W(20)}await idle();popClose({now:true});
  pbMount(c,nm('Hilda'));f5Open(c,nm('Hilda'));await W(60);const rows=[...document.querySelectorAll('#ddpop .f5pop [data-act=popxf5tog]')].map(b=>({v:b.dataset.v,row:b.classList.contains('f19pc'),d:(b.querySelector('.f19ld')||{}).textContent||''}));popClose({now:true});return {n:rows.length,ok:rows.filter(x=>x.row&&x.d.length>20).length,miss:rows.filter(x=>!x.row).map(x=>x.v)}});
ck(r.n>5&&r.ok===r.n,'Prepare spells picker (Hilda): all '+r.n+' spells are rows with the meta line and the description',JSON.stringify(r),'picker');
console.log('errors',JSON.stringify(errs));if(errs.length)bad++;
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
await b.close();console.log(bad?'FAILS '+bad:'ALL OK');process.exit(bad?1:0);
