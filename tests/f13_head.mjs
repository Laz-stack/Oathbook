/* 3rd-level spells test helpers: a level 5 party */
import {f2Open} from './f2_head.mjs';
export const H13=[['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['human','sorcerer',{str:8,dex:14,con:13,int:10,wis:12,cha:15},'Sora'],['halfling','rogue',{str:8,dex:15,con:14,int:12,wis:10,cha:13},'Pip']];
export async function f13Open(seed,heroes){
  const o=await f2Open({seed,heroes:heroes||H13});
  await o.p.evaluate(async()=>{
    window.lvTo=async(Lmax,over)=>{const c=DM.cur;c.party.members.forEach(m=>m.control='manual');
      for(let L=lvLevel(c)+1;L<=Lmax;L++){lvGiveXp(c,LV_XP[L]-lvXp(c),'test');lvStart(c);await W(10);
        for(let k=0;k<6;k++){const id=lvCur(c);if(!id)break;const pl=lvPlan(c,id);pl.picks=lvAuto(c,id,L);if(over)over(pbName(c,id),L,pl.picks,id);c.party.lvl.step=lvSteps(c,id).length-1;lvConfirm(c);await W(20)}
        await idle();popClose({now:true})}
      pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax});dmSave()};
    window.LL=()=>{window.CAPL=window.CAPL||[];return window.CAPL.length};window.lines=(i,re)=>(window.CAPL||[]).slice(i).filter(t=>!re||re.test(t));
    window.fo=id=>cbFoe(DM.cur,id);window.W9=(n,fn)=>pbWith(DM.cur,nm(n),()=>fn(DM.cur));
    window.set3=(n,l3)=>{const sp=ch(n).spellcasting;const keep=(sp.thirdLevelSpells||[]).filter(s=>s.always||s.extra);sp.thirdLevelSpells=keep.concat(l3.filter(x=>!keep.some(k=>k.name===x)).map(x=>({name:x,prepared:true})))};
    window.fresh=()=>{const c=DM.cur,cb=c.combat;if(cb)cb.links=[];pbIds(c).forEach(id=>pbWith(c,id,()=>{const s=c.state;s.hp=s.hpMax;s.cond=[];s.temp=0;s.death={s:0,f:0,stable:false,dead:false};delete s.diedR;['slots','slots2','slots3'].forEach(k=>{if(s[k])s[k].used=0});if(c.combat){if(c.combat.conc)cbEndConc(c,'test');c.combat.fx={};}}));
      if(cb){pbIds(c).forEach(id=>{if(cb.hs&&cb.hs[id])cb.hs[id].fx={}});cb.fx={};Object.assign(cb.pc,cbFresh(c));cb.react=false;cb.map.zones=[];cb.map.g='.'.repeat(cb.map.w*cb.map.h)}};
    window.foes=(hp)=>{const cb=DM.cur.combat;cb.foes.forEach(f=>{f.status='active';f.hp=f.max=hp||60;f.cond=[];f.fx={};f.efx={};f.alt=0;f.dodge=false;f._f13r=-1})};
    window.park=()=>{const cb=DM.cur.combat,M=cb.map;cb.foes.forEach((f,k)=>foeAt(f.id,M.w-1-(k%2),k%M.h))};
    window.pick=(raw,o)=>{const c=DM.cur;f3Pick(c,raw);Object.assign(DM.cui,o||{});const i=LL();cbUi('cbgo',{});return {i,err:DM.cuiErr}};
  });
  return o;
}
