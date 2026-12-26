/* every 2nd-level spell the app knows, cast once in a party fight; then a few in a solo fight */
import {f2Open} from './f2_head.mjs';
const H=[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['human','druid',{str:10,dex:14,con:13,int:12,wis:15,cha:8},'Wren']];
let {b,p,errs}=await f2Open({seed:3,heroes:H});
await p.evaluate(async()=>{await lv3()});
const r=await p.evaluate(async()=>{
  const ALL=[...new Set(Object.values(LV_L2).flat())].sort(),out=[];
  for(const n of ALL){
    const c=DM.cur;if(!c.combat){await fight([{type:'guard'},{type:'wolf'},{type:'goblin'},{type:'orc'}]);await toTurn('Mira')}
    const cb=c.combat;if(cb.cur!=='pc'||pbName(c,cb.mount)!=='Mira')await toTurn('Mira');
    const sp=ch('Mira').spellcasting;sp.secondLevelSpells=[{name:n,prepared:true}];
    pbIds(c).forEach(id=>pbWith(c,id,()=>{const s=c.state;s.hp=s.hpMax;s.cond=[];s.temp=0;if(s.slots)s.slots.used=0;if(s.slots2){s.slots2.used=0;s.slots2.max=3}if(c.combat.conc)cbEndConc(c,'sweep')}));
    Object.assign(cb.pc,cbFresh(c));cb.links=[];cb.map.zones=[];
    cb.foes.forEach((f,k)=>{f.hp=f.max=60;f.status='active';f.cond=[];f.fx={};f.x=4+k;f.y=4;f.alt=0});
    place('Mira',2,4);place('Bram',3,4);place('Hilda',1,4);place('Wren',2,5);
    if(n==='Lesser Restoration')st('Bram').cond.push('poisoned');
    const i=LL(),why=f3Why(c,n),S=f3S(n);f3Pick(c,n);const U=DM.cui;
    if(S.tgt==='enemy'||n==='Enlarge/Reduce'&&U.opt==='reduce')U.targets=['e1'];
    if(S.tgt==='ally'&&n!=='Aid')U.aids=[nm('Bram')];
    if(n==='Misty Step')U.pt={x:2,y:7};
    if(n==='Suggestion')U.sug='Leave this place and walk home.';
    cbUi('cbgo',{});const lines=logFrom(i).filter(t=>/^You cast|^Not yet/.test(t));
    out.push({n,st:S.st,why,err:DM.cuiErr||'',line:(lines[0]||'').slice(0,150),slot:st('Mira').slots2.used});
    DM.cui={};if(c.combat&&!c.combat.foes.some(cbActive)){c.combat=null}
  }
  return out});
const S={auto:[],narr:[],no:[]};let bad=0;
r.forEach(x=>{const ok=x.st==='auto'?(!x.err&&/^You cast/.test(x.line)&&x.slot===1):x.st==='narr'?(/^You cast .*story effect only/.test(x.line)||/Takes .* to cast: use it outside a fight/.test(x.err)):(/Not yet in fights/.test(x.why+x.err)&&x.slot===0);
  if(!ok)bad++;S[x.st||'?']=(S[x.st||'?']||[]).concat(x.n);console.log((ok?'ok  ':'FAIL')+' '+x.n.padEnd(26)+' ['+x.st+'] '+(x.err||x.line))});
console.log('\nAutomatic ('+S.auto.length+'): '+S.auto.join(', ')+'\nNarrative ('+S.narr.length+'): '+S.narr.join(', ')+'\nNot yet ('+S.no.length+'): '+S.no.join(', '));
await b.close();
/* solo: one hero, no party */
({b,p,errs}=await f2Open({seed:4,heroes:[H[1]]}));
const s=await p.evaluate(async()=>{await lv3();const c=DM.cur,sp=c.character.spellcasting;sp.secondLevelSpells=['Scorching Ray','Misty Step','Hold Person','Blur','Invisibility','Shatter'].map(n=>({name:n,prepared:true}));c.state.slots2.max=9;
  dmCombatStart(c,{enemies:[{type:'bandit'},{type:'goblin'}]});await idle();const cb=c.combat;cb.map.g='.'.repeat(cb.map.w*cb.map.h);for(let g=0;g<20&&cb.cur!=='pc';g++){cbRun(c);await idle()}
  cb.map.pc={x:2,y:4};cb.foes.forEach((f,k)=>{f.hp=f.max=60;f.x=4+k;f.y=4});const L=[];const go=(n,o)=>{Object.assign(cb.pc,cbFresh(c));f3Pick(c,n);Object.assign(DM.cui,o||{});const i=c.log.length;cbUi('cbgo',{});L.push((DM.cuiErr||'')+c.log.slice(i).map(e=>e.text).filter(t=>/^You cast|ends/.test(t)).join(' / '))};
  go('Scorching Ray',{targets:['e1']});go('Hold Person',{targets:['e1']});go('Blur');go('Invisibility',{aids:['_']});go('Misty Step',{pt:{x:2,y:7}});go('Shatter',{area:{pt:{x:5,y:4}}});
  return {L,pos:cb.map.pc,fx:Object.keys(cb.fx)}});
s.L.forEach(t=>console.log('solo · '+t.slice(0,220)));
const soloOk=s.L.every(t=>/^You cast/.test(t))&&s.pos.y===7;console.log((soloOk?'ok  ':'FAIL')+' solo fight: Scorching Ray, Hold Person, Blur, Invisibility, Misty Step and Shatter work without a party');if(!soloOk)bad++;
console.log('errors',JSON.stringify(errs),bad?'FAILS '+bad:'ALL OK');await b.close();process.exit(bad?1:0);
