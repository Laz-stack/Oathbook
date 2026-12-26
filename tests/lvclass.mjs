/* every class from level 1 to 2 to 3, compared with the SRD 5.1 tables */
import {pbOpen,pbSetup} from './pb_head.mjs';
const {b,p,errs}=await pbOpen({seed:5});
const PRI={barbarian:'str',bard:'cha',cleric:'wis',druid:'wis',fighter:'str',monk:'dex',paladin:'str',ranger:'dex',rogue:'dex',sorcerer:'cha',warlock:'cha',wizard:'int'};
const SEC={barbarian:'con',bard:'dex',cleric:'con',druid:'con',fighter:'con',monk:'wis',paladin:'cha',ranger:'wis',rogue:'con',sorcerer:'con',warlock:'con',wizard:'con'};
/* SRD 5.1 class tables, levels 1-3 */
const SLOTS={full:[[2,0],[3,0],[4,2]],half:[[0,0],[2,0],[3,0]],pact:[[1,0],[2,0],[2,0]]};
const KIND={bard:'full',cleric:'full',druid:'full',sorcerer:'full',wizard:'full',paladin:'half',ranger:'half',warlock:'pact'};
const PACTLV=[1,1,2];
const CANT={bard:[2,2,2],cleric:[3,3,3],druid:[2,2,2],sorcerer:[4,4,4],warlock:[2,2,2],wizard:[3,3,3]};
const KNOWN={bard:[4,5,6],sorcerer:[2,3,4],warlock:[2,3,4],ranger:[0,2,3]};
const HD={barbarian:12,bard:8,cleric:8,druid:8,fighter:10,monk:8,paladin:10,ranger:10,rogue:8,sorcerer:6,warlock:8,wizard:6};
const RES={barbarian:{rage:[2,2,3]},monk:{ki:[0,2,3]},sorcerer:{sp:[0,2,3]},cleric:{cd:[0,1,1]},paladin:{loh:[5,10,15],cd:[0,0,1]},fighter:{surge:[0,1,1]},druid:{ws:[0,2,2]}};
let bad=0;const out=[];
for(const cls of Object.keys(PRI)){
  const std={str:10,dex:10,con:10,int:10,wis:10,cha:10};std[PRI[cls]]=15;std[SEC[cls]]=14;const rest=['str','dex','con','int','wis','cha'].filter(a=>a!==PRI[cls]&&a!==SEC[cls]);[13,12,10,8].forEach((v,i)=>std[rest[i]]=v);
  await pbSetup(p,{heroes:[['human',cls,std,'T'+cls]]});
  const r=await p.evaluate(async(cls)=>{const c=DM.cur,rows=[];
    const snap=()=>{const ch=c.character,st=c.state,sp=ch.spellcasting,F=dmFeat(c);
      return {L:ch.level,hp:ch.hitPointMax,stHp:st.hpMax,hdMax:st.hd.max,hdStr:ch.hitDice,prof:ch.proficiencyBonus,s1:st.slots?st.slots.max:0,pact:st.slots&&st.slots.pact?st.slots.lvl||1:0,s2:st.slots2?st.slots2.max:0,
        cant:sp?(sp.cantrips||[]).length:0,known:sp?(sp.firstLevelSpells||[]).concat(sp.secondLevelSpells||[]).length:0,prep:sp?(sp.firstLevelSpells||[]).concat(sp.secondLevelSpells||[]).filter(s=>s.prepared!==false&&!s.always).length:0,
        always:sp?(sp.firstLevelSpells||[]).concat(sp.secondLevelSpells||[]).filter(s=>s.always).length:0,
        res:Object.assign({},F),sneak:lvSneak(c),con:ch.abilityScores.con.modifier,mod:ch.abilityScores,feats:(ch.features||[]).filter(f=>f.lvl).map(f=>f.name+'|'+f.status),speed:ch.speed,sub:ch.subclass||''}};
    rows.push(snap());
    for(const L of [2,3]){
      lvGiveXp(c,LV_XP[L]-lvXp(c),'test');
      if(!lvReady(c))return {err:'not ready at '+L};
      lvStart(c);await W(10);
      const id=lvCur(c),pl=lvPlan(c,id);pl.picks=lvAuto(c,id,L);
      const cs=lvChoices(c,id,L,pl.picks);if(!lvChoiceOk(cs,pl.picks))return {err:'auto picks invalid at '+L+': '+JSON.stringify(pl.picks)+' '+JSON.stringify(cs.map(x=>[x.key,x.n]))};
      c.party.lvl.step=lvSteps(c,id).length-1;lvConfirm(c);await W(20);
      rows.push(snap());
    }
    return {rows};
  },cls);
  if(r.err){console.log('FAIL',cls,r.err);bad++;continue}
  const R=r.rows,probs=[],K=KIND[cls],F1=R[0];
  for(let i=1;i<3;i++){const x=R[i],L=i+1,avg=HD[cls]/2+1+x.con+(cls==='sorcerer'?1:0);
    if(x.L!==L)probs.push('level '+x.L);
    if(x.hp-R[i-1].hp!==Math.max(1,avg))probs.push('L'+L+' HP +'+(x.hp-R[i-1].hp)+' (want +'+avg+')');
    if(x.stHp!==x.hp)probs.push('state HP max differs');
    if(x.hdMax!==L||x.hdStr!==L+'d'+HD[cls])probs.push('hit dice '+x.hdStr+' / '+x.hdMax);
    if(x.prof!==2)probs.push('prof '+x.prof);
    if(K){const s=SLOTS[K][i];if(K==='pact'){if(x.s1!==s[0]||x.pact!==PACTLV[i])probs.push('pact slots '+x.s1+' at level '+x.pact)}else if(x.s1!==s[0]||x.s2!==s[1])probs.push('slots '+x.s1+'/'+x.s2+' (want '+s.join('/')+')')}
    if(CANT[cls]){let want=CANT[cls][i];if(cls==='druid'&&L>=2)want++;if(cls==='warlock'&&L>=3)want+=3;if(x.cant!==want)probs.push('L'+L+' cantrips '+x.cant+' (want '+want+')')}
    if(KNOWN[cls]){if(x.known!==KNOWN[cls][i])probs.push('L'+L+' spells known '+x.known+' (want '+KNOWN[cls][i]+')')}
    if(cls==='wizard'){if(x.known!==6+2*i)probs.push('spellbook '+x.known);const want=Math.max(1,x.mod.int.modifier+L);if(x.prep!==want)probs.push('prepared '+x.prep+' (want '+want+')')}
    if(cls==='cleric'||cls==='druid'){const want=Math.max(1,x.mod.wis.modifier+L);if(x.prep!==want)probs.push('L'+L+' prepared '+x.prep+' (want '+want+')');const al=cls==='cleric'?(L>=3?4:2):(L>=3?2:0);if(x.always!==al)probs.push('always prepared '+x.always+' (want '+al+')')}
    if(cls==='paladin'){const want=Math.max(1,x.mod.cha.modifier+Math.floor(L/2));if(x.prep!==want)probs.push('L'+L+' prepared '+x.prep+' (want '+want+')');if(x.always!==(L>=3?2:0))probs.push('oath spells '+x.always)}
    if(RES[cls])Object.keys(RES[cls]).forEach(k=>{if((x.res[k]||0)!==RES[cls][k][i])probs.push('L'+L+' '+k+' '+x.res[k]+' (want '+RES[cls][k][i]+')')});
    if(cls==='rogue'&&x.sneak!==(L>=3?'2d6':'1d6'))probs.push('sneak '+x.sneak);
    if(cls==='monk'&&L===2&&x.speed!==R[0].speed+10)probs.push('monk speed '+x.speed);
  }
  const sub=R[2].sub;
  const line=cls.padEnd(9)+' HP '+R.map(x=>x.hp).join('→')+' · HD '+R.map(x=>x.hdStr).join('→')+(K?' · slots '+R.map(x=>x.s1+(x.s2?'+'+x.s2:'')+(x.pact?'@'+x.pact:'')).join('→'):'')+(CANT[cls]?' · cantrips '+R.map(x=>x.cant).join('→'):'')+(KNOWN[cls]||cls==='wizard'?' · spells '+R.map(x=>x.known).join('→'):'')+(['cleric','druid','paladin','wizard'].includes(cls)?' · prepared '+R.map(x=>x.prep+(x.always?'+'+x.always:'')).join('→'):'')+(RES[cls]?' · '+Object.keys(RES[cls]).map(k=>k+' '+R.map(x=>x.res[k]||0).join('→')).join(', '):'')+(cls==='rogue'?' · sneak '+R.map(x=>x.sneak).join('→'):'')+(sub?' · '+sub:'');
  console.log((probs.length?'FAIL ':'ok   ')+line+(probs.length?'\n       '+probs.join('; '):''));
  if(process.env.V)console.log('       features: '+R[2].feats.join(', '));
  if(probs.length)bad++;
}
console.log('errors',JSON.stringify(errs));
console.log(bad?bad+' CLASSES WITH MISMATCHES':'ALL 12 CLASSES MATCH THE SRD TABLES');
await b.close();
