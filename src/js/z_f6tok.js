/* ===== LEVELING part 2d: 2nd-level spells with tokens and counters (Flaming Sphere, Spiritual Weapon, Mirror Image) =====
   The sphere and the weapon are one-square tokens in combat.map.zones ({k:'fsphere'|'sweapon', cells:[square], pt}); they are saved with the fight.
   Mirror Image is a counter on the hero (combat fx.mirror = images left). The app rolls every die. */
PX_ICO.f6orb=['...###...','..#####..','.##...##.','##.....##','##.....##','##.....##','.##...##.','..#####..','...###...'];
Object.assign(F3_ZN,{fsphere:'Flaming Sphere',sweapon:'Spiritual Weapon'});
Object.assign(F3_SP,{
 'Flaming Sphere':{st:'auto',cat:'combat',rg:60,tgt:'spot',conc:true,up:{d:'1d6'},sum:'A 5-ft ball of fire appears in an empty square. A creature that ends its turn within 5 ft of it makes a Dexterity save: 2d6 fire, half on a success (allies too). As a bonus action you can roll it up to 30 ft; rolling it into a creature makes that creature save. Concentration, 1 minute.'},
 'Spiritual Weapon':{st:'auto',cat:'combat',rg:60,tgt:'spot',att:true,sum:'Bonus action: a floating spectral weapon appears and strikes a creature within 5 ft of it: melee spell attack, 1d8 + your spell modifier force. On later turns your bonus action moves it up to 20 ft and strikes again. No concentration, 1 minute.'},
 'Mirror Image':{st:'auto',cat:'combat',rg:0,tgt:'self',sum:'Three illusory copies of you. When a creature attacks you, a d20 decides whether it attacks a copy instead (6+ with three, 8+ with two, 11+ with one). A copy has AC 10 + your Dexterity modifier and vanishes when hit. Creatures that cannot see you are not fooled. 1 minute.'}
});
['Flaming Sphere','Spiritual Weapon','Mirror Image'].forEach(n=>delete F4_NOTYET[n]);
Object.assign(SPX,{
 'Flaming Sphere':{l:2,t:'action',k:'f6',d:'2d6',dt:'fire',save:'dex',conc:true},
 'Spiritual Weapon':{l:2,t:'bonus',k:'f6',d:'1d8',dt:'force'},
 'Mirror Image':{l:2,t:'action',k:'f6'}
});
Object.assign(FX_CONC_R,{'Flaming Sphere':10});
const F6_TOK=['fsphere','sweapon'];
const F6_MI_NEED={3:6,2:8,1:11};

function f6Tok(c,k,by){return f6Zs(c,k).find(z=>!by||z.by===by)||null}
function f6TokPos(z){return {x:z.pt.x,y:z.pt.y,alt:0}}
/* a square the token can appear in or move to: on the map, not a wall or object, within range of a point; empty unless allowed */
function f6SpotErr(c,pt,from,rg,what,empty){
  const cb=c.combat,M=cb.map;if(!pt)return 'Tap a square for the '+what+'.';if(pt.x<0||pt.y<0||pt.x>=M.w||pt.y>=M.h)return 'Choose a square on the map.';
  const ch=mapAt(M,pt.x,pt.y);if(ch==='#'||MAP_OBJ[ch])return 'That square is blocked.';
  const d=mapDist({x:from.x,y:from.y,alt:0},{x:pt.x,y:pt.y,alt:0});if(d>rg)return 'That square is '+d+' ft away: the '+what+' reaches '+rg+' ft.';
  if(empty&&mapWho(c,pt.x,pt.y))return 'Someone is in that square: choose an empty one.';
  return '';
}
/* enemies within 5 ft of a square (Spiritual Weapon's reach) */
function f6Near(c,pt){return c.combat.foes.filter(f=>cbActive(f)&&f.x!=null&&mapDist({x:pt.x,y:pt.y,alt:0},{x:f.x,y:f.y,alt:f.alt||0})<=5)}
function f6HeroesNear(c,pt){return f3HeroIds(c).filter(id=>mapDist({x:pt.x,y:pt.y,alt:0},f3HeroPos(c,id))<=5)}

/* ---------- Spiritual Weapon: one strike from the weapon's square ---------- */
function f6SwHit(c,z,f){
  const cb=c.combat,S2=cbSpellStats(c,{}),pi=Object.assign({},dmSpellInfo('Spiritual Weapon'),{name:'Spiritual Weapon',k:'atk',r:'melee'});
  return pbAt(c,z.pt.x,z.pt.y,()=>{const ex=cbSpellEx(c,f,pi);if(ex&&ex.err)return {err:ex.err};const h=cbPcHit(c,f,S2.atk,false,'normal',ex);
    let t='melee spell attack on '+f.name+' '+h.txt;if(h.hit){const d=cbRoll((z.d||'1d8')+'+'+Math.max(0,S2.mod),h.crit);t+='. Damage '+d.text+' = '+d.total+' force'+cbFoeDamage(c,f,d.total,'force',{crit:h.crit,byPc:true})}
    return {t,hit:h.hit}});
}
/* ---------- Flaming Sphere: one creature's Dexterity save ---------- */
function f6FsFoe(c,z,f,how){const s=cbFoeSave(c,f,'dex',z.dc,null),d=cbRoll(z.d||'2d6',false),n=s.ok?Math.floor(d.total/2):d.total;
  return 'Flaming Sphere: '+f.name+' '+how+': '+f6SvF(f,s)+', '+d.text+(s.ok?' halved':'')+' = '+n+' fire'+f6As(c,z.by,()=>cbFoeDamage(c,f,n,'fire',{byPc:true}))}
function f6FsHero(c,z,how){const s=cbPcSave(c,'dex',z.dc,'Flaming Sphere'),d=cbRoll(z.d||'2d6',false),n=s.ok?Math.floor(d.total/2):d.total;
  return 'Flaming Sphere: you '+how+': '+f6SvH(s)+', '+d.text+(s.ok?' halved':'')+' = '+n+' fire'+cbPcDamage(c,n,'fire',false)}

/* ---------- casting ---------- */
function f6TokResolve(c,raw,tids){
  const chk=cbCastCheck(c,raw);if(chk.err)return chk.err;
  const info=chk.info,cb=c.combat,pc=cb.pc,S2=cbSpellStats(c,info),o=Object.assign({},F3.o||{},F4.o||{}),me=f3Me(c),N=info.name,M=cb.map,P=mapTok(c,'pc');
  if(N!=='Mirror Image'&&!M)return N+' needs the battle map.';
  let pt=o.pt;if(N!=='Mirror Image'&&!pt){const b=N==='Flaming Sphere'?f6FsSpot(c):f6SwSpot(c);pt=b&&b.pt;if(N==='Spiritual Weapon'&&b&&!(tids||[]).length)tids=b.tid?[b.tid]:[]}
  if(N==='Flaming Sphere'){const e=f6SpotErr(c,pt,P,60,'sphere',true);if(e)return e}
  if(N==='Spiritual Weapon'){const e=f6SpotErr(c,pt,P,60,'weapon',false);if(e)return e;const t=(tids||[])[0]&&cbFoe(c,tids[0]);if(t&&(!cbActive(t)||!f6Near(c,pt).includes(t)))return t.name+' is not within 5 ft of the weapon.'}
  /* spend */
  if(info.t==='bonus'){pc.bonus=true;pc.bonusSpell=true}else{pc.act=true;pc.leveledAction=true}
  let t='You cast '+N+cbSpendSlot(c,info),concEnd='';const ev=[];
  if(info.conc){if(cb.conc)concEnd=cbEndConc(c,'you started concentrating on '+N);cb.conc={spell:N}}
  if(N==='Flaming Sphere'){
    f3Zones(c).push({id:'z'+Math.floor(Math.random()*1e6),k:'fsphere',cells:[pt.y*M.w+pt.x],pt:{x:pt.x,y:pt.y},by:me,conc:true,dc:S2.dc,d:info.d||'2d6'});
    t+=': a ball of fire appears at '+mapName(pt.x,pt.y)+'. A creature that ends its turn within 5 ft of it makes a Dexterity save (DC '+S2.dc+'): '+(info.d||'2d6')+' fire, half on a success. Bonus action: roll it up to 30 ft (Features → Flaming Sphere).';
    const hn=f6HeroesNear(c,pt);if(hn.length)t+=' Careful: '+hn.map(id=>id===me?'you are':f3HeroName(c,id)+' is').join(', ')+' within 5 ft of it.';
    ev.push('Flaming Sphere at '+mapName(pt.x,pt.y));
  }
  if(N==='Spiritual Weapon'){
    f6Zs(c,'sweapon').filter(z=>z.by===me).forEach(z=>{M.zones=M.zones.filter(q=>q!==z)});
    const z={id:'z'+Math.floor(Math.random()*1e6),k:'sweapon',cells:[pt.y*M.w+pt.x],pt:{x:pt.x,y:pt.y},by:me,conc:false,left:10,d:'1d8'};f3Zones(c).push(z);pc.swCast=true;
    const f=(tids||[])[0]&&cbFoe(c,tids[0]);t+=': a spectral weapon appears at '+mapName(pt.x,pt.y);
    if(f){const r=f6SwHit(c,z,f);t+=r.err?'. It cannot strike '+f.name+': '+r.err:' and makes a '+r.t;ev.push('Spiritual Weapon at '+f.name+': '+(r.hit?'hit':'missed')+(f.status==='dead'?', defeated':''))}
    else{t+='. No enemy is within 5 ft of it, so it does not strike yet';ev.push('Spiritual Weapon at '+mapName(pt.x,pt.y))}
    t+='. On later turns your bonus action moves it up to 20 ft and strikes again (Features → Spiritual Weapon).';
  }
  if(N==='Mirror Image'){cb.fx.mirror=3;const R=fxRecs(c.state);if(R.mirror)delete R.mirror;t+=': three illusory copies of you appear. When a creature attacks you, a d20 decides whether it hits a copy instead (6 or higher while three are left). A copy has AC '+(10+cbMod(c,'dex'))+' and vanishes when hit.';ev.push('Mirror Image')}
  if(N==='Spiritual Weapon')t+=cbEndSanctuary(c);if(concEnd)t+=concEnd;
  cbLog(c,t);ev.forEach(e=>cbEv(c,e));
  if(pbCb(c)){pbSyncAll(c);pbWatch(c)}
  return '';
}
/* bonus action: roll the sphere (and ram a creature) */
function f6FsMove(c,pt){
  const cb=c.combat,pc=cb.pc,me=f3Me(c),z=cb.conc&&cb.conc.spell==='Flaming Sphere'?f6Tok(c,'fsphere',me):null,M=cb.map;
  if(!z)return 'You are not concentrating on Flaming Sphere.';if(!cbCanAct(c))return 'You cannot act right now.';if(pc.bonus)return 'You already used your bonus action.';
  const e=f6SpotErr(c,pt,z.pt,30,'sphere',false);if(e)return e;if(pt.x===z.pt.x&&pt.y===z.pt.y)return 'The sphere is already there.';
  const who=mapWho(c,pt.x,pt.y),from=mapName(z.pt.x,z.pt.y);
  if(!who){pc.bonus=true;z.pt={x:pt.x,y:pt.y};z.cells=[pt.y*M.w+pt.x];cbLog(c,'Flaming Sphere (bonus action): you roll the sphere from '+from+' to '+mapName(pt.x,pt.y)+'.');cbEv(c,'Rolled Flaming Sphere to '+mapName(pt.x,pt.y));return ''}
  /* ram: it stops in the free square next to the creature that is closest to where it came from */
  let best=null;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;const q={x:pt.x+dx,y:pt.y+dy};if(q.x<0||q.y<0||q.x>=M.w||q.y>=M.h)continue;const ch=mapAt(M,q.x,q.y);if(ch==='#'||MAP_OBJ[ch]||mapWho(c,q.x,q.y))continue;
    const d=mapDist({x:z.pt.x,y:z.pt.y,alt:0},{x:q.x,y:q.y,alt:0}),e=Math.hypot(q.x-z.pt.x,q.y-z.pt.y);if(d>30)continue;if(!best||d<best.d||(d===best.d&&e<best.e))best={x:q.x,y:q.y,d,e}}
  if(!best)return 'There is no free square next to that creature for the sphere to stop in.';
  pc.bonus=true;z.pt={x:best.x,y:best.y};z.cells=[best.y*M.w+best.x];
  let t='Flaming Sphere (bonus action): you roll the sphere'+(best.d===0?'':' from '+from)+' into ';
  if(who==='pc'||(pbCb(c)&&cb.hs[who])){const id=who==='pc'?me:who,nm=f3HeroName(c,id);t+=(id===me?'yourself':nm)+' (friendly fire) and it stops at '+mapName(best.x,best.y)+'. '+f3Third(f3HeroArea(c,id,()=>f6FsHero(c,z,'are rammed')),id===me?'you':nm)}
  else{const f=cbFoe(c,who);t+=f.name+(best.d===0?' (it stays at '+mapName(best.x,best.y)+')':' and it stops at '+mapName(best.x,best.y))+'. '+f6FsFoe(c,z,f,'is rammed')+cbEndSanctuary(c);cbEv(c,'Rammed '+f.name+' with Flaming Sphere'+(f.status==='dead'?' (defeated)':''))}
  cbLog(c,t+'.');if(pbCb(c))pbSyncAll(c);return '';
}
/* bonus action on a later turn: move the weapon up to 20 ft and strike */
function f6SwStrike(c,pt,tid){
  const cb=c.combat,pc=cb.pc,me=f3Me(c),z=f6Tok(c,'sweapon',me);
  if(!z)return 'You have no Spiritual Weapon.';if(!cbCanAct(c))return 'You cannot act right now.';if(pc.bonus)return 'You already used your bonus action.';if(pc.swCast)return 'It already struck this turn.';
  pt=pt||z.pt;const e=f6SpotErr(c,pt,z.pt,20,'weapon',false);if(e)return e.replace('reaches 20 ft','moves up to 20 ft');
  const f=tid&&cbFoe(c,tid);if(!f||!cbActive(f))return 'Choose an enemy within 5 ft of the weapon.';if(!f6Near(c,pt).includes(f))return f.name+' is not within 5 ft of that square.';
  pc.bonus=true;const from=mapName(z.pt.x,z.pt.y),moved=pt.x!==z.pt.x||pt.y!==z.pt.y;z.pt={x:pt.x,y:pt.y};z.cells=[pt.y*cb.map.w+pt.x];
  const r=f6SwHit(c,z,f);
  cbLog(c,'Spiritual Weapon (bonus action): '+(moved?'it moves from '+from+' to '+mapName(pt.x,pt.y)+' and makes a ':'it makes a ')+(r.err?'… but cannot: '+r.err:r.t)+cbEndSanctuary(c)+'.');
  cbEv(c,'Spiritual Weapon at '+f.name+': '+(r.hit?'hit':'missed')+(f.status==='dead'?', defeated':''));if(pbCb(c))pbSyncAll(c);return '';
}
/* ---------- Mirror Image: an attack may go to a copy instead ---------- */
function f6MiBlind(c,f){const cb=c.combat,P=mapTok(c,'pc');if(f.cond.includes('blinded'))return 'it cannot see';if(cb.map&&(f3InFog(c,f)||f3InFog(c,P)))return 'it cannot see you';if(cb.map&&f4BS(f,P))return 'it senses you without sight';return ''}
function f6MiRoll(c,f,atk){
  const cb=c.combat,n=cb.fx.mirror,need=F6_MI_NEED[n];if(!n||!need)return null;const why=f6MiBlind(c,f);
  if(why)return {skip:'Mirror Image does not fool '+f.name+' ('+why+').'};
  const r=dmDie(20);if(r<need)return {skip:'Mirror Image: d20 ['+r+'] vs '+need+' → '+f.name+' picks the real you.'};
  const dis=['poisoned','prone','restrained','frightened'].filter(x=>f.cond.includes(x)).map(x=>f.name+' '+x),a=cbD20(cbMode([],dis),false),ac=10+cbMod(c,'dex'),tot=a.kept+atk.b,hit=a.kept!==1&&(a.kept===20||tot>=ac);
  let t='Mirror Image: d20 ['+r+'] vs '+need+' → '+f.name+' attacks one of your copies with '+atk.n+': '+cbD20Text(a,[],dis)+' '+sg(atk.b)+' = '+tot+' vs AC '+ac+' → '+(hit?'HIT: the copy vanishes ('+(n-1)+' left).':'MISS.');
  if(hit){cb.fx.mirror=n-1;if(!cb.fx.mirror){delete cb.fx.mirror;const R=fxRecs(c.state);if(R.mirror)R.mirror.why='every copy is gone'}}
  cbEv(c,f.name+' attacked a mirror image'+(hit?' (destroyed it)':''));
  return {copy:true,t};
}
(function(){
  const rs=f6Resolve;f6Resolve=function(c,raw,tids){const N=dmSpellInfo(raw).name;if(N==='Flaming Sphere'||N==='Spiritual Weapon'||N==='Mirror Image')return f6TokResolve(c,raw,tids);return rs.apply(this,arguments)};
  const cast=cbCast;cbCast=function(c,raw,tids){const G=F6.go;if(G&&c&&c.combat&&(G.k==='fsphere'||G.k==='sweapon')){F6.go=null;return G.k==='fsphere'?f6FsMove(c,G.pt):f6SwStrike(c,G.pt,G.tid)}return cast.apply(this,arguments)};
  /* the attack on a hero: a copy may take it (the attack roll then goes against the copy) */
  const ap=cbMapFoeAtkPick;cbMapFoeAtkPick=function(c,f,atk){const r=ap.apply(this,arguments);const cb=c.combat;if(!r||r.err||!cb||!cb.fx.mirror)return r;
    const m=f6MiRoll(c,f,r.atk||atk);if(!m)return r;if(m.skip){cbLog(c,m.skip);return r}if(r.note)cbLog(c,r.note);return {err:m.t}};
  const oa=cbMapFoeOA;cbMapFoeOA=function(c,f){const cb=c.combat;if(!cb||!cb.fx.mirror)return oa.apply(this,arguments);const M=MON[f.key],atk=M.atk.find(a=>a.r==='melee')||M.atk[0];
    const m=f6MiRoll(c,f,atk);if(!m)return oa.apply(this,arguments);if(m.skip){cbLog(c,m.skip);return oa.apply(this,arguments)}f.react=true;cbLog(c,'Opportunity attack! '+m.t);};
  /* the end of an enemy's turn next to the sphere */
  const fe=cbFoeEnd;cbFoeEnd=function(c,f){const cb=c.combat;
    if(cb&&cb.map&&cbActive(f)&&f._fsT!==f._f4t){const L=[];f6Zs(c,'fsphere').forEach(z=>{if(cbActive(f)&&mapDist(f6TokPos(z),{x:f.x,y:f.y,alt:f.alt||0})<=5){f._fsT=f._f4t;L.push(f6FsFoe(c,z,f,'ends its turn next to the sphere')+'.')}});L.forEach(t=>cbLog(c,t))}
    return fe.apply(this,arguments)};
  const te=fxPcTurnEnd;fxPcTurnEnd=function(c){const cb=c.combat;
    if(cb&&cb.map&&!c.state.death.dead){const P=mapTok(c,'pc'),L=[];f6Zs(c,'fsphere').forEach(z=>{if(!c.state.death.dead&&mapDist(f6TokPos(z),P)<=5)L.push(f6FsHero(c,z,'end your turn next to the sphere')+'.')});L.forEach(t=>cbLog(c,t))}
    return te.apply(this,arguments)};
  /* Mirror Image is the hero's own effect, shown in the effects strip */
  const pk=fxPcKeys;fxPcKeys=function(c){let r=pk.apply(this,arguments);const cb=c.combat;if(cb&&cb.fx.mirror&&!r.includes('mirror'))r.push('mirror');return r};
})();
Object.assign(EFX,{
 mirror:{n:'Mirror Image',k:'help',ico:'fx_ghost',sum:'Illusory copies of you dance around you.',chg:c=>{const n=(c.combat&&c.combat.fx.mirror)||0;return [n+' cop'+(n===1?'y':'ies')+' left: an attacker that rolls '+(F6_MI_NEED[n]||'—')+' or higher on a d20 attacks a copy instead','A copy has AC 10 + your Dexterity modifier and vanishes when hit','Creatures that cannot see you are not fooled']},d:{t:'rounds',n:10},end:'Every copy is gone, or 1 minute passes.',rule:'Mirror Image, 2nd level, 1 minute (SRD 5.1).'}
});
FX_PC_FX.push('mirror');FX_SPELL.mirror='Mirror Image';

/* ---------- where to put a token (also the card's first suggestion) ---------- */
function f6FreeAround(c,f){const M=c.combat.map,o=[];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;const q={x:f.x+dx,y:f.y+dy};if(q.x<0||q.y<0||q.x>=M.w||q.y>=M.h)continue;const ch=mapAt(M,q.x,q.y);if(ch==='#'||MAP_OBJ[ch]||mapWho(c,q.x,q.y))continue;o.push(q)}return o}
/* the sphere: an empty square next to as many enemies as possible, with no hero within 5 ft */
function f6FsSpot(c,from,rg){
  const cb=c.combat;from=from||mapTok(c,'pc');rg=rg||60;let best=null;
  cb.foes.filter(f=>cbActive(f)&&f.x!=null&&!f.alt).forEach(f=>f6FreeAround(c,f).forEach(q=>{if(f6SpotErr(c,q,from,rg,'sphere',true))return;if(f6HeroesNear(c,q).length)return;
    const n=cb.foes.filter(g=>cbActive(g)&&g.x!=null&&mapDist({x:q.x,y:q.y,alt:0},{x:g.x,y:g.y,alt:g.alt||0})<=5).length,d=mapDist({x:from.x,y:from.y,alt:0},{x:q.x,y:q.y,alt:0});
    if(!best||n>best.n||(n===best.n&&d<best.d))best={pt:q,n,d}}));
  return best;
}
/* the weapon: a square next to the weakest enemy in reach (within range + 5 ft) */
function f6SwSpot(c,from,rg){
  const cb=c.combat;from=from||mapTok(c,'pc');rg=rg||60;let best=null;
  cb.foes.filter(f=>cbActive(f)&&f.x!=null).sort((a,b)=>a.hp-b.hp||a.id.localeCompare(b.id)).forEach(f=>{if(best)return;
    const cand=[{x:f.x,y:f.y}].concat(f6FreeAround(c,f)).filter(q=>!f6SpotErr(c,q,from,rg,'weapon',false)&&f6Near(c,q).includes(f)).sort((a,b)=>mapDist({x:from.x,y:from.y,alt:0},{x:a.x,y:a.y,alt:0})-mapDist({x:from.x,y:from.y,alt:0},{x:b.x,y:b.y,alt:0}));
    if(cand.length){const q=cand.find(q=>!mapWho(c,q.x,q.y))||cand[0];best={pt:{x:q.x,y:q.y},tid:f.id,f}}});
  return best;
}
/* the sphere's bonus move for the auto heroes: ram the weakest enemy in reach whose stop square has no hero nearby */
function f6FsRam(c){const me=f3Me(c),z=f6Tok(c,'fsphere',me);if(!z)return null;const cb=c.combat;
  const fs=cb.foes.filter(f=>cbActive(f)&&f.x!=null&&!f.alt&&mapDist(f6TokPos(z),{x:f.x,y:f.y,alt:0})<=35).sort((a,b)=>a.hp-b.hp);
  for(const f of fs){const stop=f6FreeAround(c,f).filter(q=>mapDist(f6TokPos(z),{x:q.x,y:q.y,alt:0})<=30&&!f6HeroesNear(c,q).length);if(stop.length&&mapDist(f6TokPos(z),{x:f.x,y:f.y,alt:0})<=30)return {pt:{x:f.x,y:f.y},f}}
  return null}

/* ---------- the card: placing a token, moving it ---------- */
(function(){
  const pk=f3Pick;f3Pick=function(c,raw){pk.apply(this,arguments);const U=DM.cui,N=dmSpellInfo(raw).name;
    if(N==='Flaming Sphere'){const b=f6FsSpot(c);U.pt=b?b.pt:null}
    if(N==='Spiritual Weapon'){const b=f6SwSpot(c);U.pt=b?b.pt:null;U.targets=b?[b.tid]:[]}};
  const ph=f3PanelHTML;f3PanelHTML=function(c){
    const U=DM.cui,S=f3S(dmSpellInfo(U.spell||'').name),mv=U.f6mv==='fsphere'||U.f6mv==='sweapon';if(S.tgt!=='spot'&&!mv)return ph.apply(this,arguments);
    const cb=c.combat,i=f3Info(U.spell,U.lv),N=i.name,me=f3Me(c),P=mapTok(c,'pc'),z=mv?f6Tok(c,U.f6mv,me):null,isW=N==='Spiritual Weapon';
    const from=z?z.pt:P,rg=!mv?60:isW?20:30,pt=U.pt;let err=f6SpotErr(c,pt,from,rg,isW?'weapon':'sphere',!mv&&!isW);if(err&&mv)err=err.replace('reaches '+rg+' ft','moves up to '+rg+' ft');
    if(mv&&!err&&pt&&pt.x===z.pt.x&&pt.y===z.pt.y&&!isW)err='Tap a new square, or an enemy to ram it.';
    const near=pt?f6Near(c,pt):[];if(isW&&pt&&!near.some(f=>f.id===(U.targets||[])[0]))U.targets=near.length?[near.slice().sort((a,b)=>a.hp-b.hp)[0].id]:[];
    if(isW&&mv&&!err&&!(U.targets||[]).length)err='No enemy within 5 ft of that square.';
    const ram=!isW&&mv&&pt&&mapWho(c,pt.x,pt.y);
    HELP.f6tok={t:N,h:'<p>'+esc(S.sum)+'</p><p>The app rolls every die.</p>'};
    let h='<div class="cbsub f3card"><div class="f3ch"><b>'+(mv?(isW?'Spiritual Weapon: move and strike':'Move Flaming Sphere'):esc(N))+'</b>'+helpBtn('f6tok','About '+N)+'<span class="f3meta">'+(mv?'Bonus action · up to '+rg+' ft':esc(f3Meta(c,U.spell)))+'</span></div>';
    h+='<span class="small">'+(mv?(isW?'Tap a square within 20 ft of the weapon, then the enemy it strikes.':'Tap an empty square within 30 ft, or an enemy to ram it (it saves).'):(isW?'Tap a square within 60 ft. The weapon strikes an enemy within 5 ft of it.':'Tap an empty square within 60 ft.'))+'</span>';
    if(isW&&pt)h+='<div class="chips" role="group" aria-label="Target"><span class="small muted">Strikes:</span>'+(near.length?near.map(f=>'<button type="button" class="chip" data-act="popxf6tgt" data-id="'+f.id+'" aria-pressed="'+((U.targets||[]).includes(f.id))+'">'+esc(f.name)+' <span class="muted">'+f.hp+' HP</span></button>').join(''):'<span class="small muted">nobody within 5 ft</span>')+'</div>';
    h+='<p class="f3hits">'+(pt?'<span>'+(ram?'Ram: <b>'+esc(cbFoe(c,ram)?cbFoe(c,ram).name:f3HeroName(c,ram==='pc'?me:ram))+'</b>':'Square: <b>'+mapName(pt.x,pt.y)+'</b>')+' ('+mapDist({x:from.x,y:from.y,alt:0},{x:pt.x,y:pt.y,alt:0})+' ft)</span>':'')+
      (!isW&&pt&&!err?(()=>{const hn=f6HeroesNear(c,pt).filter(id=>!(ram&&(ram==='pc'?me:ram)===id));return hn.length?'<span class="f3ff">Within 5 ft of the sphere: '+esc(hn.map(id=>id===me?'you':f3HeroName(c,id)).join(', '))+'</span>':''})():'')+(pt&&err?'<span class="warn">'+esc(err)+'</span>':'')+'</p>';
    const lab=mv?(isW?'Move and strike':'Roll the sphere'):'Cast '+esc(N)+' ('+F3_ORD[U.lv||i.l]+')';
    h+='<div class="chips"><button type="button" class="btn primary" data-act="cbgo"'+(err||!pt?' disabled':'')+'>'+lab+'</button><button type="button" class="btn sm" data-act="cb" data-v="close">Cancel</button></div></div>';
    return h};
  const bt=visMapTap;visMapTap=function(c,x,y){const U=DM.cui||{},cb=c&&c.combat;
    if(cb&&U.mode==='spell'&&U.f3&&visCanAct(c)&&(f3S(dmSpellInfo(U.spell||'').name).tgt==='spot'||U.f6mv==='fsphere'||U.f6mv==='sweapon')){
      const w=mapWho(c,x,y);if(dmSpellInfo(U.spell).name==='Spiritual Weapon'&&U.pt&&w&&w!=='pc'&&cbFoe(c,w)&&f6Near(c,U.pt).some(f=>f.id===w)&&!(U.pt.x===x&&U.pt.y===y)){U.targets=[w];render(false);return}
      U.pt={x,y};render(false);return}
    return bt.apply(this,arguments)};
  const ui=cbUi;cbUi=function(a,ds){const c=DM.cur,U=DM.cui||{};
    if(c&&c.combat&&a==='cbgo'&&U.mode==='spell'&&U.f3&&(U.f6mv==='fsphere'||U.f6mv==='sweapon')){F6.go={k:U.f6mv,pt:U.pt,tid:(U.targets||[])[0]};try{return ui.apply(this,arguments)}finally{F6.go=null}}
    if(c&&c.combat&&a==='cbgo'&&U.mode==='spell'&&U.f3&&f3S(dmSpellInfo(U.spell||'').name).tgt==='spot'){F4.o=Object.assign({},F4.o||{},{pt:U.pt});try{return ui.apply(this,arguments)}finally{F4.o=null}}
    return ui.apply(this,arguments)};
  const px=pxsAct;pxsAct=function(a,ds){if(a==='popxf6tgt'){const U=DM.cui||{};U.targets=[ds.id];render(false);return}return px.apply(this,arguments)};
  /* the map: the tokens, the chosen square, the reach of a move */
  const bm=pxCbMapHTML;pxCbMapHTML=function(c){
    let h=bm.apply(this,arguments);const cb=c.combat,M=cb&&cb.map;if(!M)return h;const U=DM.cui||{},toks=f6Zs(c,F6_TOK),mine=U.mode==='spell'&&U.f3&&visCanAct(c);
    const spot=mine&&(f3S(dmSpellInfo(U.spell||'').name).tgt==='spot'||U.f6mv==='fsphere'||U.f6mv==='sweapon');if(!toks.length&&!spot)return h;
    const add={},lab={},cls={};
    toks.forEach(z=>{const k=z.cells[0];add[k]=(add[k]||'')+'<i class="f6tok f6tok-'+z.k+'" aria-hidden="true">'+pxIco(z.k==='fsphere'?'f6orb':'sword')+'</i>';lab[k]=(lab[k]||'')+', '+F3_ZN[z.k]+' of '+f3HeroName(c,z.by)});
    if(spot){const z=U.f6mv?f6Tok(c,U.f6mv,f3Me(c)):null,from=z?z.pt:mapTok(c,'pc'),rg=!U.f6mv?60:U.f6mv==='sweapon'?20:30;
      h=h.replace(/ f3far/g,'');for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){if(mapDist({x:from.x,y:from.y,alt:0},{x,y,alt:0})>rg)cls[y*M.w+x]=' f3far'}
      if(U.pt)cls[U.pt.y*M.w+U.pt.x]=(cls[U.pt.y*M.w+U.pt.x]||'')+' f3o'}
    h=h.replace(/(<button type="button" class="mc [^"]*)(" data-act="mapcell" data-x="(\d+)" data-y="(\d+)" aria-label=")([^"]*)(">)/g,(m,a,b,x,y,l,e)=>{const k=+y*M.w+(+x);if(!add[k]&&!cls[k])return m;return a+(cls[k]||'')+b+l+esc(lab[k]||'')+e+(add[k]||'')});
    if(spot){const N=dmSpellInfo(U.spell).name;h=h.replace(/<p class="pxmaphint">[^]*?<\/p>/,'<p class="pxmaphint">'+(U.f6mv==='fsphere'?'Tap a square within 30 ft, or an enemy to ram it':U.f6mv==='sweapon'?'Tap a square within 20 ft for the weapon':'Tap a square for '+esc(N))+'</p>')}
    return h};
})();

/* ---------- Features: roll the sphere, move and strike with the weapon ---------- */
(function(){
  const bl=f2List;f2List=function(c){
    const L=bl.apply(this,arguments),cb=c.combat,pc=cb.pc,me=f3Me(c),can=cbCanAct(c),noB=pc.bonus?'Bonus action already used':'';
    const add=(k,name,cost,sub,why)=>L.push({k,name,cost,uses:'',sub,why:can?why:(why||'You cannot act right now')});
    const s=cb.conc&&cb.conc.spell==='Flaming Sphere'&&f6Tok(c,'fsphere',me);if(s)add('fsmove','Flaming Sphere: roll or ram','Bonus action','Move it up to 30 ft (now at '+mapName(s.pt.x,s.pt.y)+'); roll it into an enemy to make it save.',noB);
    const w=f6Tok(c,'sweapon',me);if(w)add('swstrike','Spiritual Weapon: move and strike','Bonus action','Move it up to 20 ft (now at '+mapName(w.pt.x,w.pt.y)+', '+w.left+' rounds left) and strike: 1d8 + '+Math.max(0,cbSpellStats(c,{}).mod)+' force.',pc.swCast?'It already struck this turn':noB);
    return L};
  const bu=f2Use;f2Use=function(c,k,ds){
    const cb=c.combat;if(!cb)return bu.apply(this,arguments);const me=f3Me(c);
    if(k==='fsmove'||k==='swstrike'){
      if(ds&&ds.pt)return k==='fsmove'?f6FsMove(c,ds.pt):f6SwStrike(c,ds.pt,ds.tid);
      const kk=k==='fsmove'?'fsphere':'sweapon',z=f6Tok(c,kk,me);if(!z)return 'It is gone.';if(!cbCanAct(c))return 'You cannot act right now.';if(cb.pc.bonus)return 'You already used your bonus action.';if(k==='swstrike'&&cb.pc.swCast)return 'It already struck this turn.';
      const near=f6Near(c,z.pt).sort((a,b)=>a.hp-b.hp);
      DM.cui={mode:'spell',spell:k==='fsmove'?'Flaming Sphere':'Spiritual Weapon',f3:true,f6mv:kk,lv:2,targets:k==='swstrike'&&near.length?[near[0].id]:[],aids:[],pt:k==='swstrike'?{x:z.pt.x,y:z.pt.y}:null,sit:'normal'};DM.cuiErr='';VIS.mapMode='';VIS.drawer=false;popClose({now:true});return ''}
    return bu.apply(this,arguments)};
})();

/* ---------- Auto with rules / Auto with AI ---------- */
(function(){
  /* Flaming Sphere next to two or more enemies (no hero within 5 ft), after the area and control spells; Mirror Image when enemies close in */
  const ap=pbActPlan;pbActPlan=function(c,onlyFoe){
    const cb=c.combat;
    if(!onlyFoe&&cb&&c.character.spellcasting&&!cb.pc.act&&cbCanAct(c)&&f4SlotOk(c)){
      const first=(typeof f4RestorePlan==='function'&&f4RestorePlan(c))||f3AreaPlan(c)||f4ControlPlan(c);if(first)return first;
      if(!cb.conc){const raw=f4Ready(c,'Flaming Sphere'),b=raw&&f6FsSpot(c);if(b&&b.n>=2)return {steps:[{t:'f4',raw,lv:2,pt:b.pt}],label:'Cast Flaming Sphere next to '+b.n+' enemies'}}
      const mi=f4Ready(c,'Mirror Image');if(mi&&!cb.fx.mirror){const P=mapTok(c,'pc'),fs=cb.foes.filter(f=>cbActive(f)&&!cbHelpless(f)&&f.x!=null);if(fs.some(f=>mapDist(P,{x:f.x,y:f.y,alt:f.alt||0})<=5)||fs.filter(f=>mapDist(P,{x:f.x,y:f.y,alt:f.alt||0})<=30).length>=2)return {steps:[{t:'f4',raw:mi,lv:2}],label:'Cast Mirror Image'}}
    }
    return ap.apply(this,arguments)};
  /* bonus actions after the action: strike with the weapon, roll the sphere into an enemy, or cast Spiritual Weapon */
  const bb=pbBonusAfter;pbBonusAfter=function(c){
    const cb=c.combat;if(cb&&cbCanAct(c)&&!cb.pc.bonus){const me=f3Me(c);
      const w=f6Tok(c,'sweapon',me);if(w&&!cb.pc.swCast){const b=f6SwSpot(c,w.pt,20);if(b)f2Do(c,'swstrike',{pt:b.pt,tid:b.tid})}
      if(c.combat&&!cb.pc.bonus&&cb.conc&&cb.conc.spell==='Flaming Sphere'){const r=f6FsRam(c);if(r)f2Do(c,'fsmove',{pt:r.pt})}
      if(c.combat&&!cb.pc.bonus&&!w&&f4SlotOk(c)){const raw=f4Ready(c,'Spiritual Weapon'),b=raw&&f6SwSpot(c);if(b)pbExec(c,{steps:[{t:'f4',raw,lv:2,pt:b.pt,tids:[b.tid]}]})}
      if(!c.combat)return}
    return bb.apply(this,arguments)};
  /* Auto with AI: the token spells and their bonus actions */
  const po=pbOptions;pbOptions=function(c){
    let out=po.apply(this,arguments);const cb=c.combat;if(!c.character.spellcasting)return out;
    out=out.filter(o=>!(o.steps||[]).some(s=>s.t==='f3'&&dmSpellInfo(s.raw).k==='f6'));
    const add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};const me=f3Me(c);
    if(!cb.pc.act){
      let raw=f4Ready(c,'Flaming Sphere'),b=raw&&f6FsSpot(c);if(b)add([{t:'f4',raw,lv:2,pt:b.pt}],'Cast Flaming Sphere at '+mapName(b.pt.x,b.pt.y)+' (next to '+b.n+' enem'+(b.n>1?'ies':'y')+', concentration)');
      raw=f4Ready(c,'Mirror Image');if(raw&&!cb.fx.mirror)add([{t:'f4',raw,lv:2}],'Cast Mirror Image (three copies of you)');
    }
    if(!cb.pc.bonus){
      let raw=f4Ready(c,'Spiritual Weapon'),b=raw&&f6SwSpot(c);if(b)add([{t:'f4',raw,lv:2,pt:b.pt,tids:[b.tid]}],'Cast Spiritual Weapon next to '+b.f.name+' and strike it (bonus action)');
      const w=f6Tok(c,'sweapon',me);if(w&&!cb.pc.swCast){b=f6SwSpot(c,w.pt,20);if(b)add([{t:'f2',k:'swstrike',pt:b.pt,tid:b.tid}],'Spiritual Weapon strikes '+b.f.name+' (bonus action)')}
      const r=cb.conc&&cb.conc.spell==='Flaming Sphere'&&f6FsRam(c);if(r)add([{t:'f2',k:'fsmove',pt:r.pt}],'Roll Flaming Sphere into '+r.f.name+' (bonus action)');
    }
    out=out.slice(0,30);out.forEach((o,i)=>{o.id='A'+(i+1)});return out};
  /* feature steps can carry a target too */
  const ex=pbExec;pbExec=function(c,plan){
    if(!plan||!(plan.steps||[]).some(s=>s.t==='f2'&&s.tid))return ex.apply(this,arguments);
    for(const s of plan.steps){if(!c.combat||c.state.death.dead||!cbCanAct(c))break;if(s.t==='f2'&&s.tid){f2Do(c,s.k,{pt:s.pt,tid:s.tid});continue}ex.call(this,c,{steps:[s]})}};
})();
HELP.pbauto.h+='<p><b>Token spells (Auto with rules)</b>, never in trivial fights:</p><ul><li>Flaming Sphere next to two or more enemies with no ally within 5 ft, when not concentrating (after the area and control spells). Each turn after, the bonus action rolls it into the weakest enemy it can reach, if it would stop away from allies.</li><li>Mirror Image when the hero has no copies and an enemy is next to them, or two are within 30 ft.</li><li>Spiritual Weapon as the bonus action after the action (not after a leveled spell cast with the action). On later turns its bonus action moves it to the weakest enemy within reach and strikes.</li></ul>';

/* ---------- the Dungeon Master: tokens and copies ---------- */
(function(){
  const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);const cb=c.combat;if(!cb||!cb.map)return t;const L=[];
    f6Zs(c,F6_TOK).forEach(z=>L.push(F3_ZN[z.k]+' of '+f3HeroName(c,z.by)+' at '+mapName(z.pt.x,z.pt.y)+(z.k==='fsphere'?': Dexterity save or '+(z.d||'2d6')+' fire for anyone ending a turn within 5 ft':': '+z.left+' rounds left')));
    f3HeroIds(c).forEach(id=>{const fx=f3HFx(c,id);if(fx.mirror)L.push(f3HeroName(c,id)+' has '+fx.mirror+' mirror image'+(fx.mirror>1?'s':''))});
    if(!L.length)return t;return t?t+'; '+L.join('; '):'SPELLS (tracked by the app; describe them, never change them): '+L.join('; ')};
  /* the map key lists the tokens too */
  const mk=pxMapKeyPop;pxMapKeyPop=function(){mk.apply(this,arguments);const c=DM.cur;if(!c||!c.combat||!c.combat.map)return;const ks=[...new Set(f6Zs(c,F6_TOK).map(z=>z.k))];if(!ks.length)return;
    const b=document.querySelector('#ddpop #ddbody .ddtext');if(b)b.insertAdjacentHTML('beforeend','<h4>Spell tokens on the map</h4><ul class="pxkeys">'+ks.map(k=>'<li><span class="pxkey f6key" aria-hidden="true"><i class="f6tok f6tok-'+k+'">'+pxIco(k==='fsphere'?'f6orb':'sword')+'</i></span><span>'+(k==='fsphere'?'Flaming Sphere: anyone ending a turn next to it saves or burns':'Spiritual Weapon: strikes with a bonus action')+'</span></li>').join('')+'</ul>')};
})();
