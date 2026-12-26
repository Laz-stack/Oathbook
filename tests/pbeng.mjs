import {pbOpen,pbSetup} from './pb_head.mjs';
const {b,p,errs}=await pbOpen({seed:+(process.argv[2]||7)});
await pbSetup(p,{});
const r=await p.evaluate(async()=>{
  const c=DM.cur;PBX.noPace=true;
  c.party.members.forEach(m=>m.control='auto_rules');
  NAV.screen='home';render(true);
  cbBegin(c,{terrain:'forest',enemies:[{type:'goblin'},{type:'goblin'},{type:'goblin'},{type:'goblin'},{type:'goblin'}]});
  await idle();
  for(let i=0;i<200&&c.combat;i++){if(c.combat.cur==='pc'){cbEndTurn(c)}else if(!DM.busy&&!c.combat.aiWait&&!c.combat.autoHold&&!c.combat.prompt){cbRun(c)}await idle()}
  return {log:c.log.map(e=>(e.hero?'['+pbName(c,e.hero)+'] ':'')+e.role+': '+e.text).slice(-80),combat:!!c.combat,wipe:!!c.pbWipe,
    heroes:c.party.members.map(m=>{const s=pbSt(c,m.id);return pbName(c,m.id)+' '+s.hp+'/'+s.hpMax+' xp '+s.xp+(s.death.dead?' DEAD':'')})}});
console.log(r.log.join('\n'));console.log(JSON.stringify({combat:r.combat,wipe:r.wipe,heroes:r.heroes}));
console.log('errors',JSON.stringify(errs));
await b.close();
