/* The Help action in fights (V69) */
import {f13Open} from './f13_head.mjs';
const H=[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Bram'],['halfling','rogue',{str:8,dex:15,con:14,int:12,wis:10,cha:13},'Pip'],['elf','wizard',{str:8,dex:14,con:13,int:15,wis:12,cha:10},'Mira'],['dwarf','cleric',{str:13,dex:10,con:14,int:8,wis:15,cha:12},'Hilda']];
const {b,p,errs,URL}=await f13Open(+(process.argv[2]||7),H);
let bad=0;const T=[];const ck=(ok,m,extra,type)=>{console.log((ok?'ok  ':'FAIL')+' '+m+(extra&&(!ok||process.env.V)?'\n       '+String(extra).slice(0,2000):''));if(!ok)bad++;if(type)T.push([type,m,ok])};
const E=(f,a)=>p.evaluate(f,a);
await E(async()=>{const c=DM.cur;await lvTo(3);await fight([{type:'goblin'},{type:'orc'}]);foes(60);park();
  window.clean=()=>{fresh();const cb=DM.cur.combat;cb.foes.forEach(f=>{f.status='active';f.cond=[];f.fx={};f.efx={};f.alt=0;f.react=false;f.hp=f.max=60});cb.plans={}};
  window.me=n=>{const c=DM.cur;pbMount(c,nm(n));const cb=c.combat;cb.cur='pc';cb.hero=nm(n);cb.prompt=null;Object.assign(cb.pc,cbFresh(c));cb.react=false};
  window.go=o=>{const i=LL();cbUi('cb',Object.assign({v:'g25'},o));return {err:DM.cuiErr,L:lines(i)}};
  window.wpn=n=>{const c=DM.cur;return pbWith(c,nm(n),()=>(c.character.attacks||[]).map(a=>cbWeapon(c,a.name)).filter(w=>w&&!w.ranged&&w.name!=='Unarmed Strike')[0].name)};
  window.spots=()=>{['Bram','Pip','Mira','Hilda'].forEach((n,k)=>place(n,0,1+2*k))}});

/* help with an attack, then it is used */
let r=await E(()=>{const c=DM.cur,cb=c.combat,a={};clean();spots();place('Mira',4,4);place('Pip',6,4);foeAt('e1',5,4);foeAt('e2',10,8);me('Mira');
  render(false);pxsAct('popxcbmore',{});a.more=[...document.querySelectorAll('.pxqpop .pxqp')].filter(x=>/^Help/.test(x.querySelector('b').textContent)).map(x=>x.disabled);pxsAct('popxg25',{});
  a.rows=[...document.querySelectorAll('.g24pop .pxqp')].map(x=>x.querySelector('b').textContent+(x.disabled?' (off)':''));popClose({now:true});
  a.h=go({mode:'atk',id:nm('Pip'),tid:'e1'});a.act=cb.pc.act;a.sum=f3Summary(c);a.badge=pbWith(c,nm('Pip'),()=>fxBadges(c,'pc'));render(false);a.chip=document.querySelectorAll('.pxfxb[data-fx="help25"]').length;
  me('Pip');a.adv=cbPcAtkMods(c,fo('e1'),false,'normal',null).adv;a.adv2=cbPcAtkMods(c,fo('e2'),false,'normal',null).adv;
  const i=LL();Q(3,15,2,2,2);cbAttack(c,wpn('Pip'),'e1','normal','action');fxSync(c);a.L=lines(i);a.left=!!cb.fx.help25;return a});
ck(r.more.join()==='false'&&r.rows.some(x=>/^Help Pip attack Goblin$/.test(x))&&!r.h.err&&r.act&&r.h.L.some(t=>/^You take the Help action: Pip’s next attack roll against Goblin has advantage \(until the start of your next turn\)/.test(t))&&/Pip’s next attack roll against Goblin has advantage \(Help from Mira/.test(r.sum)&&/help25/.test(r.badge)&&r.chip>0,'Help an attack: More → Help → "Help Pip attack Goblin"; battle log line, the DM is told, a star badge on Pip’s turn picture',JSON.stringify(r).slice(0,1600),'attack');
ck(r.adv.some(x=>/Help from Mira/.test(x))&&!r.adv2.length&&r.L.some(t=>/with advantage \(Help from Mira\) \[3, 15\]/.test(t))&&!r.left,'Pip’s next attack on the goblin has advantage (d20 3 and 15), not against the orc; then the bonus is used up',JSON.stringify(r.L)+JSON.stringify([r.adv,r.adv2]),'attack');

/* help with a check; help expiring; a helper with no enemy within 5 ft */
r=await E(async()=>{const c=DM.cur,cb=c.combat,a={};clean();spots();place('Hilda',4,4);place('Bram',5,4);foeAt('e1',8,8);foeAt('e2',10,8);me('Hilda');
  pxsAct('popxg25',{});a.rows=[...document.querySelectorAll('.g24pop .pxqp')].map(x=>x.querySelector('b').textContent+' | '+x.querySelector('span').textContent+(x.disabled?' (off)':''));popClose({now:true});
  a.noreach=go({mode:'atk',id:nm('Bram'),tid:'e1'}).err;a.chk=go({mode:'chk',id:nm('Bram')});
  me('Bram');a.m=dmRollMath(c,{kind:'check',skill:'Athletics',ab:'str',dc:10}).mode;Q(4,16);const r1=dmDoRoll(c,{kind:'check',skill:'Athletics',ab:'str',dc:10});a.kept=r1.kept;fxSync(c);a.left=!!cb.fx.help25;
  /* expiring: Hilda helps Pip, nobody attacks, Hilda's next turn starts */
  clean();place('Hilda',4,4);place('Pip',6,4);foeAt('e1',5,4);me('Hilda');go({mode:'atk',id:nm('Pip'),tid:'e1'});const i=LL();pbHeroTurn(c,nm('Hilda'));a.exp=lines(i);a.gone=!f3HFx(c,nm('Pip')).help25;
  return a});
ck(r.rows.filter(x=>/No enemy within 5 ft of you/.test(x)&&/\(off\)/.test(x)).length>=1&&/within 5 ft of you/.test(r.noreach)&&!r.chk.err,'A helper with no enemy within 5 ft: "help an attack" is greyed out and refused; helping a check still works',JSON.stringify(r).slice(0,1400),'reach');
ck(r.m==='adv'&&r.kept===16&&!r.left,'Help with a check: Bram’s next Athletics check has advantage (4 and 16, keeps 16), then it is used up',JSON.stringify(r),'check');
ck(r.exp.some(t=>/^Help from Hilda was not used and ends \(Pip’s next attack roll against Goblin\)/.test(t))&&r.gone,'Unused Help ends at the start of the helper’s next turn',JSON.stringify(r.exp),'expire');

/* Auto with rules and Auto with AI */
r=await E(async()=>{const c=DM.cur,cb=c.combat,a={};clean();spots();place('Hilda',4,4);place('Pip',6,4);foeAt('e1',5,4);foeAt('e2',12,9);me('Hilda');
  const ws=(c.character.attacks||[]).map(x=>[x.name,cbWeapon(c,x.name)&&pbAvg(cbWeapon(c,x.name).dice)]);a.ws=ws;
  c.state.slots.used=c.state.slots.max;a.plan=pbActPlan(c);a.opts=pbOptions(c).map(o=>o.label);
  me('Bram');place('Bram',4,6);place('Pip',6,6);foeAt('e2',5,6);a.bram=pbActPlan(c);
  /* a real auto turn */
  me('Hilda');place('Pip',6,4);c.party.members.forEach(m=>m.control='auto_rules');cb.tctl='auto_rules';let i=LL();pbAutoRules(c);a.L=lines(i);a.pipH=!!f3HFx(c,nm('Pip')).help25;
  c.party.members.forEach(m=>m.control='manual');cb.tctl='manual';return a});
ck(r.plan&&r.plan.steps[0].t==='g25'&&r.L.some(t=>/You take the Help action: Pip’s next attack roll against Goblin/.test(t))&&r.pipH&&r.bram&&r.bram.steps[0].t!=='g25','Auto with rules: Hilda (mace and Sacred Flame, about 4.5 damage) helps Pip’s Sneak Attack on the goblin next to both; Bram (strong attack) attacks instead',JSON.stringify(r).slice(0,1400),'auto');
ck(r.opts.some(x=>/^Help Pip attack Goblin/.test(x)),'Auto with AI: Help is one of the options',JSON.stringify(r.opts),'auto');

/* close and reopen mid-fight */
r=await E(async()=>{const c=DM.cur,cb=c.combat;clean();place('Mira',4,4);place('Pip',6,4);foeAt('e1',5,4);me('Mira');go({mode:'atk',id:nm('Pip'),tid:'e1'});dmSave();await DM.chain;return JSON.stringify(f3HFx(c,nm('Pip')).help25)});
const snap=r;
{const __ls=await p.evaluate(()=>DM.chain.then(()=>JSON.stringify(Object.assign({},localStorage))));await p.addInitScript(s=>{try{if(/keep=1/.test(location.search)&&!localStorage.length){const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}}catch(e){}},__ls)}
await p.goto(URL+'?keep=1');
await E(()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));DM.mode='local';DM.ai='on';VIS.anim=false;navAct('navcont',{})});await p.waitForFunction(()=>{if(typeof DM==='undefined')return false;if(!DM.cur){try{navAct('navcont',{})}catch(e){}return false}return !!DM.cur.combat},null,{timeout:20000,polling:300});await p.waitForTimeout(300);
r=await E(()=>{const c=DM.cur;const nm=n=>pbIds(c).find(id=>pbName(c,id)===n);render(false);return {s:JSON.stringify(f3HFx(c,nm('Pip')).help25),dm:pbStateText(c),chip:document.querySelectorAll('.pxfxb[data-fx="help25"]').length}});
ck(r.s===snap&&/Pip’s next attack roll against Goblin has advantage \(Help from Mira/.test(r.dm)&&r.chip>0,'Close and reopen mid-fight: the Help comes back, the DM is told, the badge is still on Pip',r.s+' '+snap+' '+r.chip,'save');
console.log('errors',JSON.stringify(errs));if(errs.length)bad++;await b.close();

/* solo hero: Help greyed out */
{const o=await f13Open(5,[['human','fighter',{str:15,dex:13,con:14,int:8,wis:12,cha:10},'Solo']]);
  r=await o.p.evaluate(async()=>{const c=DM.cur;PLAN=()=>({action:'hold',move:'hold'});cbBegin(c,{terrain:'open',enemies:[{type:'goblin'}]});await idle();const cb=c.combat;for(let g=0;g<20&&cb.cur!=='pc';g++){cbRun(c);await idle()}
    render(false);pxsAct('popxcbmore',{});const b=[...document.querySelectorAll('.pxqpop .pxqp')].find(x=>x.querySelector('b').textContent==='Help');const a={dis:b&&b.disabled,why:b&&b.querySelector('span').textContent};popClose({now:true});
    cbUi('cb',{v:'g25',mode:'chk',id:'x'});a.err=DM.cuiErr;a.act=cb.pc.act;return a});
  ck(r.dis&&/No allies/.test(r.why)&&/No allies/.test(r.err)&&!r.act,'Solo hero: Help is greyed out ("No allies in this fight") and does nothing',JSON.stringify(r),'solo');
  console.log('errors',JSON.stringify(o.errs));if(o.errs.length)bad++;await o.b.close()}
console.log('TYPES '+JSON.stringify(T.map(x=>[x[0],x[2]?1:0])));
console.log(bad?'FAILS '+bad:'ALL OK');process.exit(bad?1:0);
