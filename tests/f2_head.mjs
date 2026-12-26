/* Leveling part 2a test helpers: a level 3 party, a flat map, turn control, forced dice */
import {pbOpen,pbSetup} from './pb_head.mjs';
export const PARTY_A=[['halforc','barbarian',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Grom'],['human','paladin',{str:15,dex:10,con:13,int:8,wis:12,cha:14},'Seren'],['human','monk',{str:10,dex:15,con:13,int:8,wis:14,cha:12},'Lin'],['halfelf','bard',{str:8,dex:14,con:13,int:10,wis:12,cha:15},'Tam']];
export const PARTY_B=[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['halfling','rogue',{str:8,dex:15,con:14,int:12,wis:10,cha:13},'Pip'],['elf','ranger',{str:12,dex:15,con:13,int:10,wis:14,cha:8},'Ash'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda']];
export async function f2Open(opt){
  const o=await pbOpen(opt);await pbSetup(o.p,{heroes:opt.heroes});
  await o.p.evaluate(()=>{
    {const _dl=dmLog;dmLog=function(r,t){if(window.CAPL)window.CAPL.push(String(t));return _dl.apply(this,arguments)}}
    window.nm=n=>pbIds(DM.cur).find(id=>pbName(DM.cur,id)===n);
    window.ch=n=>pbCS(DM.cur,nm(n)).character;window.st=n=>pbSt(DM.cur,n?nm(n):DM.cur.party.captain);
    window.lv3=async(over)=>{const c=DM.cur;c.party.members.forEach(m=>m.control='manual');
      for(const L of [2,3]){lvGiveXp(c,LV_XP[L]-lvXp(c),'test');lvStart(c);await W(10);
        for(let k=0;k<6;k++){const id=lvCur(c);if(!id)break;const pl=lvPlan(c,id);pl.picks=lvAuto(c,id,L);if(over)over(pbName(c,id),L,pl.picks);c.party.lvl.step=lvSteps(c,id).length-1;lvConfirm(c);await W(20)}
        await idle();popClose({now:true})}
      pbIds(c).forEach(id=>{const s=pbSt(c,id);s.hp=s.hpMax});dmSave()};
    window.fight=async(enemies)=>{const c=DM.cur;PLAN=()=>({action:'hold',move:'hold'});cbBegin(c,{terrain:'open',enemies});await idle();
      const cb=c.combat,M=cb.map;M.g='.'.repeat(M.w*M.h);return cb};
    window.place=(n,x,y)=>{const c=DM.cur,cb=c.combat,id=nm(n);if(id===cb.mount)cb.map.pc={x,y};else cb.hs[id].pos={x,y}};
    window.foeAt=(fid,x,y)=>{const f=cbFoe(DM.cur,fid);f.x=x;f.y=y;f.alt=0};
    /* go to a hero's own turn: other heroes end their turns, enemies hold */
    window.toTurn=async(n)=>{for(let g=0;g<60;g++){const c=DM.cur,cb=c.combat;if(!cb)return false;
      if(cb.prompt){cbUi('cbno',{});await idle();continue}
      if(cb.cur==='pc'&&pbName(c,cb.mount)===n&&!cb.pc.ask)return true;
      if(cb.cur==='pc'){if(cb.pc.ask)pxsAct('popxf2ans',{v:'no'});if(cb.dsave){pxsAct('popxpbds',{});await idle();continue}cbUi('cb',{v:'end'});await idle();continue}
      if(cb.autoHold){pbAutoGo(c,false);await idle();continue}
      pbRun(c);await idle();await W(10)}return false};
    window.logFrom=i=>DM.cur.log.slice(i).map(e=>e.text);
    window.LL=()=>DM.cur.log.length;
    window.Q=(...v)=>{F2.q=v};
    /* one enemy turn right now, aimed at a hero */
    window.foeGo=(fid,hero,attack,move)=>{const c=DM.cur,cb=c.combat,f=cbFoe(c,fid);cb.plans[fid]={action:'attack',attack:attack||MON[f.key].atk[0].n,move:move||'hold',hit:'',miss:''};cb.targets[fid]=hero;cb.intents[fid]='';
      const was=cb.cur;cb.cur=f.id;cb.hero=null;const r=pbFoeTurn(c,f);return r};
  });
  return o;
}
