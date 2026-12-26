/* visual audit of the older screens: home, creator steps, random generator, AI helper, library, settings, testing tools, level up, prepare, campaign start, Story Bible */
import {open,audit,SIZES} from './f20_head.mjs';
import {H13} from './f13_head.mjs';
import fs from 'fs';try{fs.mkdirSync('shots')}catch(e){}
const VPS=(process.argv[2]||Object.keys(SIZES).join(',')).split(',');
const ONLY=process.argv[3]?process.argv[3].split(','):null;
const SCR={
 home:async()=>{popClose&&popClose({now:true});navAct('navhome');await W(150)},
 c_race:async()=>{libNewDo();navAct('navcreate');S.step=0;render(true);await W(500)},
 c_class:async()=>{S.race='elf';resetRace&&resetRace();S.step=1;render(true)},
 c_bg:async()=>{S.cls='wizard';resetClass&&resetClass();S.step=2;render(true)},
 c_abil:async()=>{S.step=3;render(true)},
 c_skills:async()=>{S.step=4;render(true)},
 c_equip:async()=>{S.step=5;render(true)},
 c_spells:async()=>{S.step=6;render(true)},
 c_details:async()=>{S.step=7;render(true)},
 c_scroll:async()=>{S.step=7;render(true);window.scrollTo(0,99999);await W(50)},
 c_random:async()=>{S.step=0;render(true);const b=document.querySelector('[data-act=rndall]')||document.querySelector('[data-act*=rnd]');if(b)b.click();await W(400)},
 c_ai:async()=>{RND.shown=false;S.step=7;render(true);const b=document.querySelector('[data-act=aisuggest],[data-act=aistory]');if(b)b.click();await W(150)},
 lib:async()=>{popClose&&popClose({now:true});navAct('navlib');await W(100)},
 lib_open:async()=>{const b=document.querySelector('.pxcc[data-act=popxlib]');if(b)b.click();await W(400)},
 lib_dl:async()=>{const b=document.querySelector('#ddpop [data-act=libcopy]');if(b)b.click();await W(300)},
 lib_del:async()=>{popClose&&popClose({now:true});navAct('navlib');await W(60);document.querySelector('.pxcc[data-act=popxlib]').click();await W(200);const b=document.querySelector('#ddpop [data-act=libdel]');if(b)b.click();await W(300)},
 lib_import:async()=>{popClose&&popClose({now:true});await W(50);const b=document.querySelector('[data-act=libimport]');if(b)b.click();await W(400)},
 sheet:async()=>{popClose&&popClose({now:true});if(NAV.modal){NAV.modal=null;navModalDraw()}S.view='sheet';render(true)},
 settings:async()=>{popClose&&popClose({now:true});if(NAV.modal){NAV.modal=null;navModalDraw()}navAct('navsettings');await W(100)},
 setup:async()=>{popClose&&popClose({now:true});if(NAV.modal){NAV.modal=null;navModalDraw()}navAct('navlib');await W(50);NAV.screen='app';S.view='play';DM.screen='setup';render(true);await W(100)},
 camps:async()=>{const b=document.querySelector('[data-act=dmback]');if(b)b.click();await W(150)},
 story:async()=>{NAV.screen='app';S.view='play';DM.screen='setup';render(true);await W(50);const b=document.querySelector('[data-act=popxstuse][data-v=mine]');if(b)b.click();await W(80);const s=document.querySelector('.pxststep');if(s)s.scrollIntoView();await W(80)},
 bible:async()=>{const b=document.querySelector('[data-act=popxstedit]');if(b)b.click();await W(500)},
 levelup:async()=>{popClose&&popClose({now:true});if(typeof STY!=='undefined'){STY.view=null}navAct('navcont');await W(300);popClose({now:true});const c=DM.cur;c.party.members.forEach(m=>m.control='manual');lvGiveXp(c,LV_XP[(lvLevel(c)||1)+1]-lvXp(c),'test');lvStart(c);await W(500)},
 lv_choice:async()=>{const c=DM.cur;for(let k=0;k<6;k++){const id=lvCur(c);if(!id)return;const st=lvSteps(c,id);if(st.includes('choice')){c.party.lvl.step=st.indexOf('choice');lvOpen(c);await W(500);return}const pl=lvPlan(c,id);pl.picks=lvAuto(c,id,lvLevel(c)+1);c.party.lvl.step=st.length-1;lvConfirm(c);await W(30)}},
 prepare:async()=>{const c=DM.cur;popClose({now:true});await W(50);const ids=pbIds(c);const h=ids.find(id=>/cleric/i.test(pbCS(c,id).character.class))||ids[1];f5Open(c,h);await W(500)},
 testing:async()=>{popClose({now:true});await W(50);VIS.setPop=true;render(false);await W(400);const d=document.querySelector('#ddpop details.lvtools');if(d){d.open=true;d.scrollIntoView()}await W(100)},
 bak_backup:async()=>{popClose({now:true});navAct('navsettings');await W(150);document.querySelector('[data-act=popxbaknow]').click();await W(400)},
 bak_text:async()=>{document.querySelector('#ddpop [data-act=popxbakshow]').click();await W(150)},
 bak_restore:async()=>{bakOpen('restore');await W(300)},
 bak_sum:async()=>{BAK.text=bakBuild('backup');bakDoCheck();await W(150)},
 bak_confirm:async()=>{document.querySelector('#ddpop [data-act=popxbakrep]').click();await W(150)},
 bak_bad:async()=>{BAK.stage='paste';BAK.text='{"app":"Oathbook","kind":"backup","form';bakDoCheck();await W(150)},
 camps_list:async()=>{popClose({now:true});navShow('camps');await W(300)},
 camp_menu:async()=>{document.querySelector('.pxcc[data-act=popxcamp]').click();await W(400)},
 camp_export:async()=>{document.querySelector('#ddpop [data-act=popxbakexp]').click();await W(300)},
 mem_jour:async()=>{popClose({now:true});navAct('navcont');await W(300);popClose({now:true});const c=DM.cur;const m=memEnsure(c);
   if(!m.chapters.length){memAdd(c,'npc',{name:'Vela',role:'ferryman of the drowned city',att:'friendly',seen:'Day 2 at Saltmarsh Docks'},1,10);memAdd(c,'promise',{text:'Return the silver bell to Vela before the spring tide',who:'Vela',status:'open'},1,10);
     memAdd(c,'item',{name:'Moonstone key',qty:1,how:'found'},1,10);memAdd(c,'place',{name:'Saltmarsh Docks'},1,10);memAdd(c,'quest',{title:'Find the drowned choir',status:'active'},1,10);
     for(let i=1;i<=4;i++)m.chapters.push({no:i,from:i*8-7,to:i*8,day0:i,day1:i+1,loc0:'',loc1:'Saltmarsh Docks',why:'arrived at Saltmarsh Docks',title:'The bells under the water '+i,recap:'The party reached the docks at dusk and met Vela, an old ferryman who remembers the city before the flood. He asked them to bring back the silver bell stolen from the chapel, and gave them a moonstone key that opens the sea gate. They promised to return before the spring tide. A storm rolled in as they made camp.',line:'The party met Vela and promised to return the silver bell.',at:new Date().toISOString(),app:i===2});
     m.chapters[0].pin=true;m.pins.push({id:'p1',text:'The bell tolls only at midnight',at:''});m.cur.no=5}
   VIS.rtab=null;if(document.querySelector('.pxrail')&&getComputedStyle(document.querySelector('.pxrail')).display!=='none')pxsAct('popxrail',{k:'jour'});else pxsAct('popxsheet',{k:'jour'});await W(400);const o=document.querySelector('.memopen');if(o){const r=o.parentElement;r.id='memroot'}},
 mem_screen:async()=>{pxsAct('popxmem',{});await W(400)},
 mem_edit:async()=>{document.querySelector('#ddpop [data-act=popxmemedit][data-k^="ch:"]').click();await W(200)},
 arc_setup:async()=>{popClose({now:true});navAct('navlib');await W(50);NAV.screen='app';S.view='play';DM.screen='setup';DM.setup.length='medium';render(true);await W(150);const s=document.querySelector('.pxarclen');if(s)s.scrollIntoView();await W(100)},
 arc_jour:async()=>{popClose({now:true});navAct('navcont');await W(300);popClose({now:true});const c=DM.cur;memEnsure(c);arcInit(c,'medium');c.arc.plan=arcAppPlan(c);c.arc.beats=c.arc.plan.beats.map(()=>false);c.arc.counted=4;c.arc.act=2;
   VIS.rtab=null;if(document.querySelector('.pxrail')&&getComputedStyle(document.querySelector('.pxrail')).display!=='none')pxsAct('popxrail',{k:'jour'});else pxsAct('popxsheet',{k:'jour'});await W(400);const o=document.querySelector('.arcprog');if(o)o.parentElement.id='arcroot'},
 arc_card:async()=>{popClose({now:true});await dmSave();await DM.chain;navShow('camps');await W(300)},
 arc_epi:async()=>{navAct('navcont');await W(300);popClose({now:true});const c=DM.cur;c.arc.act=3;c.arc.counted=9;arcEnd(c,'good');arcOpenEpi(c);await W(400)},
 boss_enc:async()=>{popClose({now:true});navAct('navcont');await W(300);popClose({now:true});const c=DM.cur;c.ended=false;if(c.arc)c.arc.epi=null;c.settings.difficulty='hard';
   let spec=null;for(let i=0;i<40;i++){spec=f15Build(c,{difficulty:'deadly',theme:'giants',boss:true},{n:4,L:5});if(spec.enc.keys.length>=3)break}
   PLAN=()=>({action:'hold',move:'hold'});cbBegin(c,spec);await W(500)},
 boss_map:async()=>{popClose({now:true});render(false);await W(400);const m=document.querySelector('.pxcbmap');if(m)m.id='bossroot'},
 /* the grapple, shove and Ready popups were re-added for this repo; the Help screens are the originals */
 g24_more:async()=>{popClose({now:true});const c=DM.cur,cb=c.combat;const ids=pbFighters(c);pbHeroTurn(c,ids[0]);cb.prompt=null;render(false);await W(200);pxsAct('popxcbmore',{});await W(300)},
 g24_grap:async()=>{popClose({now:true});pxsAct('popxg24',{k:'grapple'});await W(300)},
 g24_ready:async()=>{popClose({now:true});pxsAct('popxg24',{k:'ready'});await W(300)},
 g25_help:async()=>{popClose({now:true});const c=DM.cur,cb=c.combat;const ids=pbFighters(c);pbHeroTurn(c,ids[0]);cb.prompt=null;render(false);await W(200);pxsAct('popxg25',{});await W(300)},
 g25_badge:async()=>{popClose({now:true});const c=DM.cur,cb=c.combat;const ids=pbFighters(c);pbHeroTurn(c,ids[0]);cb.prompt=null;cbUi('cb',{v:'g25',mode:'chk',id:ids[1]});pbHeroTurn(c,ids[2]||ids[1]);cb.prompt=null;render(false);await W(400);const f=document.querySelector('.pxcbar .cbo');if(f)f.id='g25root'},
 m26_inv:async()=>{popClose({now:true});const c=DM.cur;if(c.combat){c.combat.foes.forEach(f=>{f.status='dead';f.hp=0});cbFinish(c,'victory');await W(300);popClose({now:true})}if(c.party)c.party.loot=null;
   const st=pbCapState(c),cl=g26Make('cloak'),sw=g26Make('w1','longsword'),wd=g26Make('wand');st.inv.push(cl,sw,wd);pcInvAdd(st,'Potion of superior healing',2);
   pbWith(c,c.party?c.party.captain:'_',()=>{g26Equip(c,cl.mi.u);cl.mi.att=true;g26Equip(c,sw.mi.u);g26Sync(c)});window.M26U=cl.mi.u;render(false);await W(200);
   if(document.querySelector('.pxrail')&&getComputedStyle(document.querySelector('.pxrail')).display!=='none')pxsAct('popxrail',{k:'inv'});else pxsAct('popxsheet',{k:'inv'});await W(400);const d=document.querySelector('#dbody');if(d&&!document.querySelector('#ddpop'))d.id='m26root'},
 m26_card:async()=>{popClose({now:true});const c=DM.cur;g26Pop(c,c.party?c.party.captain:'_',window.M26U);await W(300)},
 m26_mem:async()=>{popClose({now:true});const c=DM.cur,id=pbIds(c)[1];const it=g26Make('ring');pbSt(c,id).inv.push(it);pcMemOpen(c,id);await W(300)},
 m26_loot:async()=>{popClose({now:true});const c=DM.cur;c.party.loot=null;F26.q=[3,3,3,3,3,3,3,3,1,1,1,1,1,1];g26Treasure(c,'dm','hoard','the dragon’s nest');pcSuggest(c);pcLootOpen(c);await W(300)}
};
let fails=0;const rep=[];
const TAG=process.env.THEME?'_'+process.env.THEME:'';
for(const v of VPS){const {b,p,errs}=await open(v,{heroes:H13});
  if(process.env.THEME)await p.evaluate(t=>{t.split('+').forEach(x=>{if(x==='calm')NAV.calm=true;else NAV.theme=x});navLook()},process.env.THEME);
  for(const k of Object.keys(SCR)){if(ONLY&&!ONLY.includes(k))continue;
    try{await p.evaluate(`(${SCR[k].toString()})()`);}catch(e){console.log(v,k,'STEP ERROR',String(e.message).slice(0,200));fails++;continue}
    await p.waitForTimeout(150);
    const r=await audit(p,k==='mem_jour'?'#memroot':k==='arc_jour'?'#arcroot':k==='boss_map'?'#bossroot':k==='m26_inv'?'#m26root':k==='g25_badge'?'#g25root':undefined);await p.screenshot({path:'shots/f20_'+v+TAG+'_'+k+'.png'});
    if(r.bad){fails++;rep.push(v+' '+k+' '+JSON.stringify({h:r.hscroll,small:r.small,thin:r.thin,tap:r.tap,cut:r.cut,off:r.off,overlap:r.overlap}))}
    console.log(v,k,r.bad?'ISSUES':'clean')}
  if(errs.length)console.log('errors',errs);await b.close()}
rep.forEach(x=>console.log(x.slice(0,900)));console.log(fails?fails+' PROBLEMS':'ALL CLEAN');
