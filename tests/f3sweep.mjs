/* cast every spell in scope once (automatic ones resolve, story ones spend the slot), check the log and errors */
import {f2Open} from './f2_head.mjs';
const H=[['human','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda'],['halfling','rogue',{str:8,dex:15,con:14,int:12,wis:10,cha:13},'Pip']];
const {b,p,errs}=await f2Open({seed:5,heroes:H});
await p.evaluate(async()=>{await lv3()});
const r=await p.evaluate(async()=>{
  const ALL=Object.keys(F3_SP),out=[];
  for(const n of ALL){
    const c=DM.cur;if(!c.combat){await fight([{type:'goblin'},{type:'wolf'},{type:'skeleton'},{type:'guard'}]);await toTurn('Mira')}
    const cb=c.combat;if(cb.cur!=='pc'||pbName(c,cb.mount)!=='Mira')await toTurn('Mira');
    const sp=ch('Mira').spellcasting,L=dmSpellInfo(n).l;sp.cantrips=L?[]:[n];sp.firstLevelSpells=L?[{name:n,prepared:true}]:[];
    if(n==='Shillelagh')ch('Mira').attacks.push({name:'Quarterstaff',attackBonus:1,damage:'1d6-1 bludgeoning'});
    const s=st('Mira');s.cond=[];s.temp=0;s.mageArmor=false;pbIds(c).forEach(id=>{const q=pbSt(c,id);q.cond=[];if(cb.hs[id])Object.keys(cb.hs[id].fx).forEach(k=>delete cb.hs[id].fx[k])});s.slots.used=0;if(s.slots2)s.slots2.used=0;s.hp=s.hpMax;
    Object.assign(cb.pc,cbFresh(c));cb.conc=null;cb.react=false;Object.keys(cb.fx).forEach(k=>delete cb.fx[k]);
    cb.foes.forEach((f,k)=>{f.hp=f.max=60;f.status='active';f.cond=[];f.fx={};f.x=3+k;f.y=4;f.alt=0});cb.map.zones=[];cb.links=[];
    place('Mira',2,4);place('Bram',2,5);place('Hilda',1,4);place('Pip',1,5);
    if(n==='Spare the Dying'){const b=st('Bram');b.hp=0;b.death={s:0,f:0,stable:false,dead:false};if(!b.cond.includes('unconscious'))b.cond.push('unconscious')}
    const i=LL();const why=f3Why(c,n);f3Pick(c,n);const U=DM.cui,S=f3S(n);
    if(S.tgt==='enemy'){const t=n==='Animal Friendship'?'e2':n==='Charm Person'||n==='Shocking Grasp'?'e4':n==='Inflict Wounds'||n==='Shocking Grasp'?'e1':'e1';if(n==='Shocking Grasp'){cbFoe(c,'e4').x=3;cbFoe(c,'e1').x=9}U.targets=[t]}
    if(n==='Spare the Dying'||n==='Guidance'||n==='Resistance'||n==='Heroism'||n==='Longstrider'||n==='Protection from Evil and Good')U.aids=[nm('Bram')];
    if(n==='Mage Armor')U.aids=[nm('Mira')];
    let err='';if(!why||why.indexOf('reaction')<0)cbUi('cbgo',{});err=DM.cuiErr;
    out.push({n,st:S.st,why,err,lines:logFrom(i).filter(t=>!/begins|ends ·|^Steel/.test(t)).slice(0,2)});
    DM.cui={};
    if(n==='Witch Bolt'){const t=cbFoe(c,'e1');const e=f2Use(c,'witch');out.push({n:'Witch Bolt again',err:e,lines:logFrom(i).slice(-1)})}
  }
  return out});
r.forEach(x=>console.log((x.err?'ERR  ':'ok   ')+x.n.padEnd(30)+' ['+x.st+'] '+(x.err||x.why||'')+'\n       '+x.lines.join('\n       ').slice(0,400)));
console.log('errors',JSON.stringify(errs));await b.close();
