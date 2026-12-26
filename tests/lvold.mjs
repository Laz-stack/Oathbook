/* A campaign saved by an older version opens unchanged.
   REWRITTEN for this repo: the first version of this test saved a campaign in the real Version 38 page, and that old page is gone.
   This one saves a level 1 party in the current page, takes out everything that later versions added, and opens it again. */
import {pbOpen,pcSetup} from './pc_head.mjs';
const {b,p,errs}=await pbOpen({seed:3});
await pcSetup(p,{});
const snap=await p.evaluate(async()=>{const c=DM.cur;pbIds(c).forEach(id=>{pbSt(c,id).xp=150});c.party.members.forEach(m=>{if(m.state)m.state.xp=150});c.state.xp=150;dmSave();await W(100);await DM.chain;
  const all=dmLocalRead(),d=all.find(x=>x.id===c.id);['mem','arc','blog','restLock','postCombat'].forEach(k=>delete d[k]);
  const strip=ch=>{if(!ch)return;['equip','magic','items'].forEach(k=>delete ch[k]);if(ch.spellcasting)delete ch.spellcasting.thirdLevelSpells};strip(d.character);d.party.members.forEach(m=>strip(m.character));
  return JSON.stringify({id:c.id,key:DM_KEY,all})});
const S=JSON.parse(snap);
await p.addInitScript(S=>{try{if(/keep=1/.test(location.search))localStorage.setItem(S.key,JSON.stringify(S.all))}catch(e){}},S);
await p.goto('file://'+process.cwd()+'/oathbook.html?keep=1');await p.waitForTimeout(500);
const r=await p.evaluate(()=>{DM.mode='local';DM.ai='on';navAct('navcont',{});const c=DM.cur;return {id:c.id,lv:lvLevel(c),xp:lvXp(c),ready:lvReady(c),card:!!document.querySelector('.lvcard'),names:pbIds(c).map(id=>pbName(c,id)),hp:pbIds(c).map(id=>pbSt(c,id).hpMax),sheets:pbIds(c).map(id=>pbCS(c,id).character.level).join(),shown:!!document.getElementById('dmlog')}});
const d=S.all.find(x=>x.id===S.id);let bad=0;const ck=(ok,m,x)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(ok?'':' '+JSON.stringify(x)));if(!ok)bad++};
ck(r.id===S.id&&r.names.length===d.party.members.length&&r.shown,'the old party campaign opens on the play screen with every hero',r);
ck(r.lv===1&&r.xp===150&&!r.ready&&!r.card&&/^1(,1)*$/.test(r.sheets),'it is level 1 with 150 XP and no level up is offered',r);
ck(r.hp.every(x=>x>0),'every hero has hit points',r.hp);
ck(!errs.length,'no page errors',errs);
console.log(bad?'FAILS '+bad:'ALL OK');await b.close();process.exit(bad?1:0);
