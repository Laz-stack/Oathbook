/* ===== LEVELING part 2c: the 2nd-level spell engine (attacks, saves, conditions, healing, buffs, Misty Step) =====
   Effects are switches on enemies (f.fx) and heroes (combat fx). The value is the caster's id, so the right
   effects end when that caster's concentration ends. The app rolls every die. */
const F4={o:null,dmg:null,inBond:false};
const F4_FOE_CONC=['held','enfeebled','heated','reduced'];
const F4_OWN=['blur','pwt','fblade','bark','invis4','enh','mweap','enl'];
const F4_ENH={con:'Bear’s Endurance',str:'Bull’s Strength',dex:'Cat’s Grace',cha:'Eagle’s Splendor',int:'Fox’s Cunning',wis:'Owl’s Wisdom'};
const F4_SPELL_KEYS={'Hold Person':['held'],'Ray of Enfeeblement':['enfeebled'],'Heat Metal':['heated'],'Enlarge/Reduce':['reduced','enl'],'Invisibility':['invis4'],'Barkskin':['bark'],'Enhance Ability':['enh'],'Magic Weapon':['mweap']};
function f4By(v){return v&&typeof v==='object'?v.by:v}
function f4On(c,id,fn){return f3HeroArea(c,id,fn)}
function f4BS(f,p){const r=F4_BLINDSIGHT[f.key];return !!r&&!!p&&mapDist({x:f.x,y:f.y,alt:f.alt||0},{x:p.x,y:p.y,alt:p.alt||0})<=r}
function f4Unarmed(f){const s=MON[f.key].ab.str;return {n:'Unarmed strike',b:2+s,d:String(Math.max(1,1+s)),t:'bludgeoning',r:'melee'}}
/* does a monster attack use Strength? (SRD monsters of CR 4 or lower add +2 proficiency) */
function f4StrAtk(f,atk){if(atk.n==='Unarmed strike')return true;const M=MON[f.key],m=atk.b-2,s=M.ab.str,d=M.ab.dex;if(m===s&&m!==d)return true;if(m===d&&m!==s)return false;return atk.r!=='ranged'}
function f4Pseudo(name,kind,r){return Object.assign(dmSpellInfo(name),{k:kind||'atk',r:r||'ranged'})}
function f4MetalOf(f){const m=F4_METAL[f.key];if(!m)return null;if(m.a)return {obj:m.a,armor:true};if(m.w&&f.fx.dropped!==m.w)return {obj:m.w,armor:false};return null}
function f4Wpn(c,want){const ws=(c.character.attacks||[]).map(a=>a.name).filter(n=>n!=='Unarmed Strike'&&cbWeapon(c,n));return want&&ws.includes(want)?want:ws[0]||''}
const F4_RESTORE=['paralyzed','blinded','poisoned','deafened'];
function f4Restore(c,dry){
  const st=c.state,x=F4_RESTORE.find(k=>st.cond.includes(k));if(dry||!x)return x||'';
  st.cond=st.cond.filter(k=>k!==x);const cb=c.combat,me=pbCb(c)?cb.mount:'_',fx=cb?cb.fx:null;
  if(fx&&x==='blinded'&&fx.blindMe){delete fx.blindMe;delete fx.blindN;if(cb.links)cb.links=cb.links.filter(L=>!(L.to===me&&L.k==='blindMe'))}
  return x;
}
/* Misty Step: an empty square you can see, up to 30 ft away */
function f4MistyCheck(c,pt){
  const cb=c.combat;if(!cb.map)return 'Misty Step needs the battle map.';if(!pt)return 'Tap the square you want to teleport to.';
  const M=cb.map,P=mapTok(c,'pc');if(pt.x<0||pt.y<0||pt.x>=M.w||pt.y>=M.h)return 'Choose a square on the map.';
  const d=mapDist(P,{x:pt.x,y:pt.y,alt:0});if(!d)return 'Choose a square other than your own.';if(d>30)return 'That square is '+d+' ft away: Misty Step reaches 30 ft.';
  if(!mapEndOk(c,'pc',pt.x,pt.y))return mapWho(c,pt.x,pt.y)?'Someone is already in that square.':'That square is blocked.';
  if(mapCoverAt(M,{x:P.x,y:P.y,alt:0},{x:pt.x,y:pt.y,alt:0}).lvl===3)return 'You cannot see that square: walls block the view.';
  if(f3InFog(c,pt)||f3InFog(c,P))return 'You cannot see that square through the fog.';
  return '';
}
/* the effect a hero's concentration spell still has: none left means the spell is over */
function f4ConcEmpty(c,by,sp){
  const keys=F4_SPELL_KEYS[sp];if(!keys)return;const cb=c.combat;if(!cb)return;
  const live=cb.foes.some(f=>cbActive(f)&&keys.some(k=>f.fx[k]&&f4By(f.fx[k])===by))||f3HeroIds(c).some(id=>keys.some(k=>{const v=f3HFx(c,id)[k];return v&&f4By(v)===by}));
  if(live)return;
  const end=()=>{if(c.combat.conc&&c.combat.conc.spell===sp){const t=cbEndConc(c,'it has no target left');if(t)cbLog(c,t.trim())}};
  pbCb(c)&&by!==cb.mount?pbWith(c,by,end):end();
}
function f4FoeOff(c,f,k,why){
  const FR=fxRecs(f);if(FR[k]&&why)FR[k].why=why;
  if(k==='held')cbDelCond(f,'paralyzed');if(k==='blind2')cbDelCond(f,'blinded');
  delete f.fx[k];
}

function f4Resolve(c,raw,tids){
  const chk=cbCastCheck(c,raw);if(chk.err)return chk.err;
  const info=chk.info,cb=c.combat,pc=cb.pc,st=c.state,S=f3S(info.name),S2=cbSpellStats(c,info),o=Object.assign({},F3.o||{},F4.o||{}),me=f3Me(c),dc=S2.dc,P=mapTok(c,'pc'),N=info.name;
  const foes=(tids||[]).map(id=>cbFoe(c,id)).filter(f=>f&&cbActive(f));let aids=[];
  const mode=N==='Enlarge/Reduce'?(o.opt==='reduce'?'reduce':'enlarge'):N==='Blindness/Deafness'?(o.opt==='deaf'?'deaf':'blind'):N==='Enhance Ability'?(F4_ENH[o.opt]?o.opt:'con'):'';
  const enemy=S.tgt==='enemy'||mode==='reduce',ally=S.tgt==='ally'&&mode!=='reduce';
  const cap=x=>x.charAt(0).toUpperCase()+x.slice(1);
  /* targets first: nothing is spent on an invalid cast */
  if(enemy){
    const max=N==='Scorching Ray'?(info.rays||3):(info.n||1);
    if(!foes.length)return 'Pick a target.';if(foes.length>max)return N+' can target at most '+max+' creature'+(max>1?'s':'')+'.';
    const pi=f4Pseudo(N,F4_ATK.includes(N)?'atk':'save');
    for(const f of foes){const e=cb.map?cbSpellEx(c,f,pi):null;if(e&&e.err)return e.err;
      if(N==='Hold Person'&&MON[f.key].type!=='humanoid')return f.name+' is not a humanoid: Hold Person only works on humanoids.';
      if(N==='Heat Metal'&&!f4MetalOf(f))return f.name+' carries no metal weapon or metal armor'+(f.fx.dropped?' (it dropped its '+f.fx.dropped+')':'')+'.';}
    if(foes.length>1&&N!=='Scorching Ray'&&cb.map)for(const a of foes)for(const b of foes)if(mapDist(a,b)>30)return 'With more than one target, they must be within 30 ft of each other.';
  }
  if(ally){
    aids=(o.aids&&o.aids.length?o.aids:[me]).slice(0,info.n||S.n||1);
    for(const id of aids){
      const s=id==='_'?st:pbSt(c,id),Nm=cap(f3HeroName(c,id));if(!s||pbDead(s))return Nm+' cannot be targeted.';
      const d=id===me?0:mapDist(P,f3HeroPos(c,id)),rg=S.rg||5;if(d>rg)return Nm+' is '+d+' ft away: '+N+' reaches '+(rg<=5?'only by touch (5 ft)':rg+' ft')+'.';
      if(f3AllyBlocked(c,id))return Nm+' has total cover, so '+N+' cannot target them.';
      if(N==='Warding Bond'&&id===me)return 'Warding Bond needs another creature: choose an ally.';
      if(N==='Lesser Restoration'&&!f4On(c,id,()=>f4Restore(c,true)))return Nm+' has no condition Lesser Restoration can end (paralyzed, blinded, poisoned or deafened).';
      if(N==='Aid'&&f4On(c,id,()=>(c.state.aid||0)>=(info.hp||5)))return Nm+' already has Aid.';
      if(N==='Magic Weapon'&&!f4On(c,id,()=>f4Wpn(c,o.wpn)))return Nm+' has no weapon to enchant.';
    }
  }
  if(S.tgt==='point'){const e=f4MistyCheck(c,o.pt);if(e)return e}
  let A=null;if(S.tgt==='area'){let ar=o.area;if(!ar&&cb.map&&typeof f3BestArea==='function'){const b=f3BestArea(c,raw,F3.lv);ar=b&&b.a}if(!ar)return 'Choose where the area goes on the map.';A=f3AreaHits(c,info,ar);if(A.err)return A.err}
  /* spend */
  if(info.t==='bonus'){pc.bonus=true;pc.bonusSpell=true}else{pc.act=true;pc.leveledAction=true}
  let t='You cast '+N+cbSpendSlot(c,info),concEnd='';
  if(info.conc){if(cb.conc)concEnd=cbEndConc(c,'you started concentrating on '+N);cb.conc={spell:N}}
  const ev=[],parts=[],names=ids=>ids.map(id=>id===me?'you':f3HeroName(c,id)).join(', ');
  const link=(id,k)=>{if(id!==me&&info.conc)f3Link(c,id,k,true)};
  switch(N){
    case 'Scorching Ray':{
      const n=info.rays||3,pi=f4Pseudo(N,'atk');
      const pick=k=>{const f=foes[k%foes.length];if(cbActive(f))return {f};const a=foes.find(cbActive);if(a)return {f:a,why:' (its first target is down)'};
        const near=cb.foes.filter(x=>cbActive(x)&&!(cbSpellEx(c,x,pi)||{}).err).sort((a,b)=>mapD(c,'pc',a.id)-mapD(c,'pc',b.id))[0];return near?{f:near,why:' (redirected to the nearest enemy in range)'}:null};
      t+=': '+({3:'three',4:'four',5:'five'}[n]||n)+' rays of fire';
      for(let k=0;k<n;k++){const p=pick(k);if(!p){parts.push('ray '+(k+1)+': no enemy left in range');continue}
        const f=p.f,ex=cb.map?cbSpellEx(c,f,pi):null,h=cbPcHit(c,f,S2.atk,true,'normal',ex);let x='ray '+(k+1)+' at '+f.name+(p.why||'')+': '+h.txt;
        if(h.hit){const d=cbRoll(info.d,h.crit);x+=', '+d.text+' = '+d.total+' fire'+cbFoeDamage(c,f,d.total,'fire',{crit:h.crit,byPc:true})}parts.push(x)}
      t+='. '+parts.join('; ');ev.push('Scorching Ray at '+[...new Set(foes.map(f=>f.name))].join(', ')+(foes.some(f=>f.status==='dead')?' ('+foes.filter(f=>f.status==='dead').map(f=>f.name).join(', ')+' defeated)':''));break;
    }
    case 'Acid Arrow':{
      const f=foes[0],ex=cb.map?cbSpellEx(c,f,f4Pseudo(N,'atk')):null,h=cbPcHit(c,f,S2.atk,true,'normal',ex),d=cbRoll(info.d,h.crit);
      t+=' at '+f.name+': spell attack '+h.txt;
      if(h.hit){t+='. Damage '+d.text+' = '+d.total+' acid'+cbFoeDamage(c,f,d.total,'acid',{crit:h.crit,byPc:true});if(cbActive(f)){f.fx.acid4={d:info.later||'2d4',by:me};t+='. The acid keeps burning: '+(info.later||'2d4')+' more at the end of its next turn'}}
      else{const n=Math.floor(d.total/2);t+='. The splash still burns: '+d.text+' halved = '+n+' acid'+cbFoeDamage(c,f,n,'acid',{byPc:true})}
      ev.push('Acid Arrow at '+f.name+': '+(h.hit?'hit':'missed (half damage)')+(f.status==='dead'?', defeated':''));break;
    }
    case 'Ray of Enfeeblement':{
      const f=foes[0],ex=cb.map?cbSpellEx(c,f,f4Pseudo(N,'atk')):null,h=cbPcHit(c,f,S2.atk,true,'normal',ex);
      t+=' at '+f.name+': spell attack '+h.txt;
      if(h.hit){f.fx.enfeebled={by:me,dc};t+='. Its weapon attacks that use Strength deal half damage. At the end of each of its turns it makes a Constitution save (DC '+dc+') to end this.'}
      else{t+='. The ray misses.';concEnd+=cbEndConc(c,'the ray missed')}
      ev.push('Ray of Enfeeblement at '+f.name+': '+(h.hit?'hit':'missed'));break;
    }
    case 'Hold Person':case 'Blindness/Deafness':{
      const ab=N==='Hold Person'?'wis':'con';
      foes.forEach(f=>{const s=cbFoeSave(c,f,ab,dc,null);let x=s.text;
        if(!s.ok&&cbActive(f)){if(N==='Hold Person'){cbAddCond(f,'paralyzed');f.fx.held={by:me,dc};x+=': paralyzed'}
          else if(mode==='blind'){cbAddCond(f,'blinded');f.fx.blind2={by:me,dc};x+=': blinded'+(F4_BLINDSIGHT[f.key]?' (it still senses what is within '+F4_BLINDSIGHT[f.key]+' ft without sight)':'')}
          else{f.fx.deaf2={by:me,dc};x+=': deafened (no effect on the fight here)'}}
        parts.push(x)});
      t+=(N==='Blindness/Deafness'?' ('+(mode==='blind'?'Blindness':'Deafness')+')':'')+': '+parts.join('; ')+(foes.some(f=>f.fx.held||f.fx.blind2||f.fx.deaf2)?'. An affected creature repeats the save at the end of each of its turns.':'.');
      ev.push(N+' on '+foes.map(f=>f.name+(f.fx.held||f.fx.blind2||f.fx.deaf2?'':' (resisted)')).join(', '));
      if(N==='Hold Person'&&!foes.some(f=>f.fx.held))concEnd+=cbEndConc(c,'every target resisted');
      break;
    }
    case 'Heat Metal':{
      const f=foes[0],m=f4MetalOf(f),d=cbRoll(info.d,false);
      t+=' on '+f.name+'’s '+m.obj+': '+d.text+' = '+d.total+' fire'+cbFoeDamage(c,f,d.total,'fire',{byPc:true});
      f.fx.heated={by:me,obj:m.obj,armor:m.armor,dc,d:info.d};pc.heatCast=true;
      if(cbActive(f))t+='. '+f4HeatGrip(c,f);
      ev.push('Heat Metal on '+f.name+'’s '+m.obj+(f.status==='dead'?', defeated':''));break;
    }
    case 'Enlarge/Reduce':{
      if(mode==='reduce'){const f=foes[0],s=cbFoeSave(c,f,'con',dc,null);t+=' (Reduce) on '+f.name+': '+s.text;
        if(!s.ok){f.fx.reduced=me;t+=': it shrinks to half its size. Its weapon attacks deal 1d4 less damage (at least 1) and it has disadvantage on Strength checks and saves.'}
        else{t+='. The spell has no effect.';concEnd+=cbEndConc(c,'the target resisted')}
        ev.push('Reduce on '+f.name+': '+(s.ok?'resisted':'shrunk'))}
      else{const id=aids[0];f3HFx(c,id).enl=me;link(id,'enl');t+=' (Enlarge) on '+names([id])+': twice the size, +1d4 damage on weapon hits, advantage on Strength checks and saves (the token stays one square).';ev.push('Enlarge on '+f3HeroName(c,id))}
      break;
    }
    case 'Shatter':{
      const d=cbRoll(info.d,false);
      t+=': '+d.text+' = '+d.total+' thunder'+(A.foes.length+A.heroes.length?'':', nobody in the area');
      A.foes.forEach(f=>{const s=cbFoeSave(c,f,'con',dc,null),n=s.ok?Math.floor(d.total/2):d.total;parts.push(s.text+', '+n+' thunder'+cbFoeDamage(c,f,n,'thunder',{byPc:true}))});
      A.heroes.forEach(id=>{const nm=f3HeroName(c,id);parts.push(cap(nm)+' (friendly fire): '+f3Third(f4On(c,id,()=>{const s=cbPcSave(c,'con',dc,N),n=s.ok?Math.floor(d.total/2):d.total;return s.text.replace(/^Your /,'')+', '+n+' thunder'+cbPcDamage(c,n,'thunder',false)}),nm))});
      if(parts.length)t+='. '+parts.join('; ');
      ev.push('Shatter: '+(A.foes.map(f=>f.name+(f.status==='dead'?' (defeated)':'')).concat(A.heroes.map(id=>f3HeroName(c,id)+' (ally!)')).join(', ')||'nobody'));
      if(A.foes.length)t+=cbEndSanctuary(c);break;
    }
    case 'Aid':{
      const n=info.hp||5;aids.forEach(id=>f4On(c,id,()=>{const s=c.state,old=s.aid||0,add=n-old,was=s.hp;s.aid=n;s.aidLeft=480;s.hpMax+=add;s.hp=Math.min(s.hpMax,s.hp+add);if(was===0&&s.hp>0)dmRevive(s);parts.push(cap(id===me?'you':f3HeroName(c,id))+' '+was+' → '+s.hp+'/'+s.hpMax+' HP'+(was===0?' (back on their feet)':''))}));
      t+=' on '+names(aids)+': +'+n+' hit points and maximum hit points for 8 hours. '+parts.join('; ')+'.';ev.push('Aid on '+aids.map(id=>id===me?'themself':f3HeroName(c,id)).join(', '));break;
    }
    case 'Lesser Restoration':{const id=aids[0],x=f4On(c,id,()=>f4Restore(c,false));t+=' on '+names([id])+': '+x+' ends.';ev.push('Lesser Restoration on '+f3HeroName(c,id)+' ('+x+' ends)');break}
    case 'Warding Bond':{
      const id=aids[0];f3HeroIds(c).forEach(h=>{const fx=f3HFx(c,h);if(fx.wbond===me&&h!==id)delete fx.wbond});
      f3HFx(c,id).wbond=me;cb.fx.wbondOn=id;
      t+=' on '+names([id])+': +1 AC and saving throws, and half damage from everything. Each time '+f3HeroName(c,id)+' takes damage, you take the same amount. It ends if you drop to 0 HP, you are more than 60 ft apart, or the fight ends.';
      ev.push('Warding Bond on '+f3HeroName(c,id));break;
    }
    case 'Barkskin':case 'Invisibility':case 'Magic Weapon':case 'Enhance Ability':{
      const k={'Barkskin':'bark','Invisibility':'invis4','Magic Weapon':'mweap','Enhance Ability':'enh'}[N];
      aids.forEach(id=>{const fx=f3HFx(c,id);
        if(k==='mweap'){const w=f4On(c,id,()=>f4Wpn(c,o.wpn));fx.mweap={by:me,w};parts.push((id===me?'your ':f3HeroName(c,id)+'’s ')+w+' becomes magical: +1 to attack and damage rolls')}
        else if(k==='enh'){fx.enh={by:me,ab:mode};if(mode==='con'){const d=cbRoll('2d6',false);f4On(c,id,()=>{const s=c.state;if(d.total>s.temp)s.temp=d.total});parts.push(cap(id===me?'you':f3HeroName(c,id))+': '+d.text+' = '+d.total+' temporary HP')}}
        else fx[k]=me;
        link(id,k)});
      const txt={bark:'AC at least 16 (concentration, 1 hour).',invis4:'invisible until they attack or cast a spell (concentration, 1 hour). Attacks against them have disadvantage, their attacks have advantage.',enh:F4_ENH[mode]+': advantage on '+ABN[mode]+' checks'+(mode==='str'?' (carrying capacity doubles)':mode==='dex'?' (no damage from falls of 20 ft or less)':'')+' (concentration, 1 hour).',mweap:''}[k];
      t+=' on '+names(aids)+(txt?': '+txt:parts.length?':':'')+(parts.length?' '+parts.join('; ')+'.':'');
      ev.push(N+' on '+aids.map(id=>id===me?'themself':f3HeroName(c,id)).join(', '));break;
    }
    case 'Blur':{cb.fx.blur=true;t+=': attacks against you have disadvantage (except from creatures that sense you without sight). Concentration, 1 minute.';ev.push('Blur');break}
    case 'Pass without Trace':{cb.fx.pwt=true;t+=': you and allies within 30 ft of you get +10 to Stealth checks. Concentration, 1 hour.';ev.push('Pass without Trace');break}
    case 'Flame Blade':{cb.fx.fblade=info.d||'3d6';t+=': a blade of fire forms in your hand. Each action on a later turn you can strike with it (Features → Flame Blade): melee spell attack, '+(info.d||'3d6')+' fire.';ev.push('Flame Blade');break}
    case 'Misty Step':{
      const was={x:P.x,y:P.y};cb.map.pc={x:o.pt.x,y:o.pt.y};const d=mapDist({x:was.x,y:was.y,alt:0},{x:o.pt.x,y:o.pt.y,alt:0});
      t+=': you vanish in silver mist and reappear '+d+' ft away ('+mapName(o.pt.x,o.pt.y)+'). Teleporting provokes no opportunity attacks.';ev.push('Misty Step to '+mapName(o.pt.x,o.pt.y));
      f4BondRange(c);break;
    }
    default:t+='.';
  }
  if(enemy&&N!=='Shatter')t+=cbEndSanctuary(c);if(concEnd)t+=concEnd;
  cbLog(c,t);ev.forEach(e=>cbEv(c,e));
  if(pbCb(c)){pbSyncAll(c);pbWatch(c)}
  return '';
}
/* Heat Metal: what the heat does to the creature holding or wearing the object */
function f4HeatGrip(c,f){
  const H=f.fx.heated,me=H.by;if(!H)return '';
  if(H.armor){f.fx.heatDis=me;return 'It cannot take off its '+H.obj+' in time: disadvantage on attack rolls and ability checks until the start of your next turn.'}
  const s=cbFoeSave(c,f,'con',H.dc,null);
  if(!s.ok){f.fx.dropped=H.obj;H.held=false;delete f.fx.heatDis;return s.text+': it drops the '+H.obj+' (it has to fight with something else).'}
  f.fx.heatDis=me;H.held=true;return s.text+': it keeps hold of the '+H.obj+', with disadvantage on attack rolls and ability checks until the start of your next turn.';
}
/* Warding Bond: more than 60 ft apart ends it */
function f4BondRange(c){
  const cb=c.combat;if(!cb||!pbCb(c))return;
  f3HeroIds(c).forEach(id=>{const fx=f3HFx(c,id);if(!fx.wbond)return;const by=fx.wbond;if(!cb.hs[by]&&by!==cb.mount){delete fx.wbond;return}
    const d=mapDist(f3HeroPos(c,id),f3HeroPos(c,by));if(d>60){delete fx.wbond;const cfx=f3HFx(c,by);if(cfx.wbondOn===id)delete cfx.wbondOn;cbLog(c,'Warding Bond between '+f3HeroName(c,by)+' and '+f3HeroName(c,id)+' ends (more than 60 ft apart).')}});
}

/* ---------- casting: 2nd-level spells go to the resolver above; Invisibility ends when its target casts ---------- */
(function(){
  const core=cbCastCore;
  cbCastCore=function(c,raw,tids){const info=dmSpellInfo(raw);if(info.k==='f4'&&c.combat)return f4Resolve(c,raw,tids||[]);
    const S=f3S(info.name);if(S.st==='no'&&c.combat)return 'Not yet in fights: '+(F4_NOTYET[info.name]||'coming later')+'.';
    return core.apply(this,arguments)};
  const cast=cbCast;
  cbCast=function(c,raw,tids){
    const cb=c&&c.combat;if(!cb)return cast.apply(this,arguments);
    const me=f3Me(c),inv=cb.fx.invis4,o=Object.assign({},F3.opt||{});const r=cast.apply(this,arguments);
    if(!r&&inv&&c.combat&&cb.fx.invis4){const i=dmSpellInfo(raw);if(!(i.name==='Invisibility'&&(o.aids||[me]).includes(me)))f4InvisEnd(c,me,'you cast a spell')}
    return r};
  /* the spell list in fights includes 2nd-level spells (outside fights the message box casts them, as before) */
  const sl=cbSpellList;
  cbSpellList=function(c){const r=sl.apply(this,arguments);const sp=c.character.spellcasting;if(!sp||!c.combat)return r;
    return r.concat((sp.secondLevelSpells||[]).filter(s=>s.prepared!==false).map(s=>({raw:s.name,lv:2})))};
  /* concentration ends: enemies and heroes lose this caster's 2nd-level effects */
  const ec=cbEndConc;
  cbEndConc=function(c,why){
    const cb=c.combat;if(!cb||!cb.conc)return ec.apply(this,arguments);
    const me=f3Me(c),r=ec.apply(this,arguments);if(!c.combat)return r;
    cb.foes.forEach(f=>{F4_FOE_CONC.forEach(k=>{const v=f.fx[k];if(v&&f4By(v)===me)f4FoeOff(c,f,k,why)})});
    F4_OWN.forEach(k=>{const v=cb.fx[k];if(v&&(v===true||f4By(v)===me||typeof v==='string'&&k==='fblade')){const R=fxRecs(c.state);if(R[k])R[k].why=why;delete cb.fx[k]}});
    return r;
  };
})();
/* Invisibility ends for one hero (they attacked or cast a spell); the caster's concentration ends when nobody is left.
   The switch goes off at once (a second ray gets no advantage); the log line can wait until the action's own line is written. */
function f4InvisEnd(c,id,why,later){
  const cb=c.combat;if(!cb)return;const fx=f3HFx(c,id),by=fx.invis4;if(!by)return;
  const R=f4On(c,id,()=>fxRecs(c.state));if(R.invis4)R.invis4.why=why;
  const msg=[];
  if(by===id){const t=cbEndConc(c,why);if(t)msg.push(t.trim())}
  else{delete fx.invis4;cb.links=f3Links(c).filter(L=>!(L.to===id&&L.k==='invis4'));msg.push('Invisibility ends for '+(id===f3Me(c)?'you':f3HeroName(c,id))+' ('+why+').');
    const was=FX.quiet;const lines=[];const cl=cbLog;cbLog=function(cc,t){lines.push(t)};try{f4ConcEmpty(c,by,'Invisibility')}finally{cbLog=cl}lines.forEach(t=>msg.push(t))}
  if(later){F4.pend=(F4.pend||[]).concat(msg)}else msg.forEach(t=>cbLog(c,t));
}
(function(){const cl=cbLog;cbLog=function(c,t){cl.apply(this,arguments);if(F4.pend&&F4.pend.length&&!F4.flushing){const P=F4.pend;F4.pend=null;F4.flushing=true;try{P.forEach(x=>cl.call(this,c,x))}finally{F4.flushing=false}}}})();
/* ---------- new effects ---------- */
Object.assign(EFX,{
 blur:{n:'Blur',k:'help',ico:'fx_ward',sum:'Your outline shimmers and wavers.',chg:()=>['Attacks against you have disadvantage (not from creatures that sense you without sight, like blindsight)'],d:{t:'conc'},end:'Your concentration ends, or 1 minute passes.',rule:'Blur, 2nd level, concentration, up to 1 minute (SRD 5.1).'},
 pwt:{n:'Pass without Trace',k:'help',ico:'eye',sum:'Shadows and silence wrap around your group.',chg:()=>['You and allies within 30 ft of you get +10 to Stealth checks'],d:{t:'conc'},end:'Your concentration ends, or 1 hour passes.',rule:'Pass without Trace, 2nd level, concentration, up to 1 hour (SRD 5.1).'},
 fblade:{n:'Flame Blade',k:'help',ico:'fire',sum:'A blade of fire burns in your hand.',chg:c=>['Action: melee spell attack for '+((c.combat&&c.combat.fx.fblade)||'3d6')+' fire (Features → Flame Blade)'],d:{t:'conc'},end:'Your concentration ends, or 10 minutes pass.',rule:'Flame Blade, 2nd level, bonus action, concentration, up to 10 minutes (SRD 5.1).'},
 bark:{n:'Barkskin',k:'help',ico:'fx_stone',sum:'Your skin is as tough as bark.',chg:()=>['Your AC is at least 16'],d:{t:'conc'},end:'The caster’s concentration ends, or 1 hour passes.',rule:'Barkskin, 2nd level, concentration, up to 1 hour (SRD 5.1).'},
 invis4:{n:'Invisible',k:'help',ico:'eye',sum:'Nobody can see you.',chg:()=>['Attacks against you have disadvantage, your attacks have advantage (not against creatures that sense you without sight)','It ends when you attack or cast a spell'],d:{t:'conc'},end:'You attack or cast a spell, or the caster’s concentration ends.',rule:'Invisibility, 2nd level, concentration, up to 1 hour (SRD 5.1).'},
 enh:{n:'Enhance Ability',k:'help',ico:'star',sum:'Magic sharpens one of your abilities.',chg:c=>{const e=c.combat&&c.combat.fx.enh;return [e?F4_ENH[e.ab]+': advantage on '+ABN[e.ab]+' checks':'Advantage on checks with one ability']},d:{t:'conc'},end:'The caster’s concentration ends, or 1 hour passes.',rule:'Enhance Ability, 2nd level, concentration, up to 1 hour (SRD 5.1).'},
 mweap:{n:'Magic Weapon',k:'help',ico:'fx_rune',sum:'Your weapon hums with magic.',chg:c=>{const m=c.combat&&c.combat.fx.mweap;return ['+1 to attack and damage rolls with '+(m?m.w:'the weapon')]},d:{t:'conc'},end:'The caster’s concentration ends, or 1 hour passes.',rule:'Magic Weapon, 2nd level, bonus action, concentration, up to 1 hour (SRD 5.1).'},
 enl:{n:'Enlarged',k:'help',ico:'up',sum:'You grow to twice your size.',chg:()=>['+1d4 damage on weapon hits','Advantage on Strength checks and Strength saves','(the map token stays one square)'],d:{t:'conc'},end:'The caster’s concentration ends, or 1 minute passes.',rule:'Enlarge/Reduce, 2nd level, concentration, up to 1 minute (SRD 5.1).'},
 wbond:{n:'Warding Bond',k:'help',ico:'fx_shieldp',sum:'A protective bond links you to an ally.',chg:()=>['+1 AC and +1 to saving throws','Resistance to all damage (half damage)','The caster takes the same damage you take'],d:{t:'removed'},end:'The caster drops to 0 HP, you are more than 60 ft apart, or the fight ends.',rule:'Warding Bond, 2nd level, 1 hour (SRD 5.1). The app ends it when the fight ends.'},
 wbondOn:{n:'Warding Bond (caster)',k:'harm',ico:'fx_shieldp',sum:'You share an ally’s wounds.',chg:()=>['Each time your bonded ally takes damage, you take the same amount'],d:{t:'removed'},end:'You drop to 0 HP, you are more than 60 ft apart, or the fight ends.',rule:'Warding Bond, 2nd level (SRD 5.1).'},
 aid:{n:'Aid',k:'help',ico:'fx_heart',sum:'Divine strength bolsters you.',chg:c=>['+'+(c.state.aid||5)+' hit points and maximum hit points'],d:{t:'minutes',n:480},end:'8 hours pass (a long rest).',rule:'Aid, 2nd level, 8 hours (SRD 5.1).'},
 held:{n:'Hold Person',k:'harm',ico:'fx_stone',sum:'Magic locks its body in place.',chg:()=>['Paralyzed: it cannot move or act; attacks against it have advantage, hits from within 5 ft are critical hits; it fails Strength and Dexterity saves','A Wisdom save at the end of each of its turns ends it'],d:{t:'conc'},end:'It saves, or the caster’s concentration ends.',rule:'Hold Person, 2nd level, concentration, up to 1 minute (SRD 5.1).'},
 blind2:{n:'Blindness',k:'harm',ico:'fx_blind',sum:'Its eyes see nothing.',chg:()=>['Blinded: its attacks have disadvantage, attacks against it have advantage','A Constitution save at the end of each of its turns ends it'],d:{t:'rounds',n:10},end:'It saves, or 1 minute passes.',rule:'Blindness/Deafness, 2nd level, 1 minute (SRD 5.1).'},
 deaf2:{n:'Deafness',k:'harm',ico:'talk',sum:'It hears nothing.',chg:()=>['Deafened: it cannot hear (no effect on the app’s fight rules)','A Constitution save at the end of each of its turns ends it'],d:{t:'rounds',n:10},end:'It saves, or 1 minute passes.',rule:'Blindness/Deafness, 2nd level, 1 minute (SRD 5.1).'},
 enfeebled:{n:'Ray of Enfeeblement',k:'harm',ico:'down',sum:'Its strength drains away.',chg:()=>['Its weapon attacks that use Strength deal half damage','A Constitution save at the end of each of its turns ends it'],d:{t:'conc'},end:'It saves, or the caster’s concentration ends.',rule:'Ray of Enfeeblement, 2nd level, concentration, up to 1 minute (SRD 5.1).'},
 heated:{n:'Heat Metal',k:'harm',ico:'fire',sum:'Its metal glows red-hot.',chg:f=>['The caster can burn it again as a bonus action (2d8 fire) while it holds or wears the object'],d:{t:'conc'},end:'The caster’s concentration ends.',rule:'Heat Metal, 2nd level, concentration, up to 1 minute (SRD 5.1).'},
 heatDis:{n:'Searing metal',k:'harm',ico:'fire',sum:'The heat makes it flinch.',chg:()=>['Disadvantage on attack rolls and ability checks'],d:{t:'removed'},end:'The start of the caster’s next turn.',rule:'Heat Metal, 2nd level (SRD 5.1).'},
 reduced:{n:'Reduced',k:'harm',ico:'down',sum:'It has shrunk to half its size.',chg:()=>['Its weapon attacks deal 1d4 less damage (at least 1)','Disadvantage on Strength checks and Strength saves'],d:{t:'conc'},end:'The caster’s concentration ends.',rule:'Enlarge/Reduce, 2nd level, concentration, up to 1 minute (SRD 5.1).'},
 acid4:{n:'Acid Arrow',k:'harm',ico:'fx_drop',sum:'Acid still eats at it.',chg:f=>['More acid damage at the end of its next turn'],d:{t:'itsTurnEnd'},end:'The end of its next turn (the damage happens then).',rule:'Melf’s Acid Arrow, 2nd level (SRD 5.1).'},
 dropped:{n:'Dropped weapon',k:'harm',ico:'down',sum:'It dropped its red-hot weapon.',chg:()=>['It fights with another attack (or unarmed)'],d:{t:'removed'},end:'The fight ends.',rule:'Heat Metal, 2nd level (SRD 5.1).'}
});
FX_PC_FX.push('blur','pwt','fblade','bark','invis4','enh','mweap','enl','wbond','wbondOn');
FX_FOE_FX.push('held','blind2','deaf2','enfeebled','heated','heatDis','reduced','acid4','dropped');
Object.assign(FX_SPELL,{blur:'Blur',pwt:'Pass without Trace',fblade:'Flame Blade',held:'Hold Person',blind2:'Blindness/Deafness',deaf2:'Blindness/Deafness',enfeebled:'Ray of Enfeeblement',heated:'Heat Metal',reduced:'Enlarge/Reduce',acid4:'Acid Arrow'});
(function(){
  /* a new concentration spell: its time left is shown right away (not the old spell's) */
  const sy=fxSync;fxSync=function(c){const cb=c&&c.combat;if(cb&&c.state){const R=fxRecs(c.state);if(R.conc&&cb.conc&&R.conc.spell!==cb.conc.spell)R.conc=fxNewRec(c,'pc','conc')}return sy.apply(this,arguments)};
  const fk=fxFoeKeys;fxFoeKeys=function(f){let r=fk.apply(this,arguments);if(f.fx.held)r=r.filter(k=>k!=='c_paralyzed');if(f.fx.blind2)r=r.filter(k=>k!=='c_blinded');return r};
  const pk=fxPcKeys;fxPcKeys=function(c){const r=pk.apply(this,arguments);if(c.state.aid&&!r.includes('aid'))r.push('aid');return r};
  const ef=fxEndFoe;fxEndFoe=function(c,f,k,why){if(['blind2','deaf2','held'].includes(k)){f4FoeOff(c,f,k,why);return}return ef.apply(this,arguments)};
  /* Aid ends after 8 hours, for every hero (time passes outside fights) */
  const ps=fxPass;fxPass=function(c,mins,why){
    if(c&&c.state&&!c.combat&&mins>0){const cap=pbOn(c)?c.party.captain:null;const tick=id=>{const s=c.state;if(!s.aid)return;s.aidLeft=(s.aidLeft||480)-mins;if(id&&id!==cap){const R0=fxRecs(s);if(R0.aid&&s.aidLeft>0)R0.aid.left=s.aidLeft}if(s.aidLeft<=0){const n=s.aid;s.hpMax-=n;s.hp=Math.min(s.hp,s.hpMax);delete s.aid;delete s.aidLeft;const R=fxRecs(s);if(R.aid)R.aid.why=why||'8 hours have passed';fxSync(c)}};
      if(pbOn(c))pbIds(c).forEach(id=>pbWith(c,id,()=>tick(id)));else tick()}
    return ps.apply(this,arguments)};
  /* AC: Barkskin (at least 16), Warding Bond (+1) */
  const ac=cbAC;cbAC=function(c){let v=ac.apply(this,arguments);const cb=c.combat;if(cb){if(cb.fx.wbond)v+=1;if(cb.fx.bark)v=Math.max(v,16)}return v};
  /* weapons: Magic Weapon +1 */
  const bw=cbWeapon;cbWeapon=function(c,name){const o=bw.apply(this,arguments);const cb=c&&c.combat;
    if(o&&cb&&cb.fx.mweap&&cb.fx.mweap.w===name){o.bonus+=1;o.dice=String(o.dice).replace(/^(\d+d\d+)([+-]\d+)?$/,(m,a,b)=>{const n=(b?+b:0)+1;return a+(n?(n>0?'+':'')+n:'')});o.magic=true}return o};
  /* the hero's checks and saves: Enhance Ability, Enlarge; Pass without Trace on Stealth */
  const rm=dmRollMath;dmRollMath=function(c,q){const m=rm.apply(this,arguments),cb=c.combat;if(!cb)return m;
    const add=w=>{m.adv.push(w);m.mode=m.adv.length&&m.dis.length?'normal':m.adv.length?'adv':m.dis.length?'dis':'normal'};
    if(cb.fx.enh&&(q.kind==='check'||q.kind==='tool')&&q.ab===cb.fx.enh.ab)add(F4_ENH[cb.fx.enh.ab]);
    if(cb.fx.enl&&(q.kind==='check'||q.kind==='tool'||q.kind==='save')&&q.ab==='str')add('Enlarge');
    return m};
  const dr=dmDoRoll;dmDoRoll=function(c,q){const r=dr.apply(this,arguments),cb=c&&c.combat;
    if(cb&&q.skill==='Stealth'&&!r.autoFail){const P=mapTok(c,'pc');const src=f3HeroIds(c).find(id=>f3HFx(c,id).pwt&&(!cb.map||mapDist(P,f3HeroPos(c,id))<=30));if(src){r.pwt=10;r.total+=10;r.success=q.dc!=null?r.total>=q.dc:r.success}}
    return r};
  const rt=dmRollText;dmRollText=function(r){let t=rt.apply(this,arguments);if(r&&r.pwt)t=t.replace(/ = (-?\d+)( vs DC|$)/,' + Pass without Trace 10 = $1$2');return t};
  /* the hero's saves: Warding Bond +1 */
  const sv=cbPcSave;cbPcSave=function(c,ab,dc){const s=sv.apply(this,arguments),cb=c.combat;
    if(cb&&cb.fx.wbond&&!/automatic FAILURE/.test(s.text)){const m=s.text.match(/ = (-?\d+) vs DC (\d+) → (SUCCESS|FAILURE)/);if(m){const tot=+m[1]+1,ok=tot>=+m[2];return {ok,text:s.text.replace(m[0],' + 1 Warding Bond = '+tot+' vs DC '+m[2]+' → '+(ok?'SUCCESS':'FAILURE'))}}}
    return s};
  /* the hero's attacks: Invisibility gives advantage (then ends); Enlarge adds 1d4 to weapon hits */
  const am=cbPcAtkMods;cbPcAtkMods=function(c,f){const m=am.apply(this,arguments),cb=c.combat;if(cb&&cb.fx.invis4&&!(cb.map&&f4BS(f,mapTok(c,'pc'))))m.adv.push('you are invisible');return m};
  const ph=cbPcHit;cbPcHit=function(c){const cb=c.combat,inv=cb&&cb.fx.invis4;const h=ph.apply(this,arguments);if(inv&&c.combat&&c.combat.fx.invis4)f4InvisEnd(c,f3Me(c),'you attacked',true);return h};
  const enl=(c,before)=>{const cb=c.combat,H=F2.hit;if(!cb||!cb.fx.enl||!H||!H.hit)return;const f=cbFoe(c,H.fid);if(!f||!cbActive(f))return;const d=cbRoll('1d4',H.crit);cbLog(c,'Enlarge: '+d.text+' = '+d.total+' more damage'+cbFoeDamage(c,f,d.total,before.type||'bludgeoning',{crit:H.crit,byPc:true}))};
  const at=cbAttack;cbAttack=function(c,name,tid){const cb=c&&c.combat;if(!cb)return at.apply(this,arguments);const w=cbWeapon(c,name),had=cb.fx.enl;F2.hit=null;const r=at.apply(this,arguments);if(!r&&had&&w&&c.combat)enl(c,w);return r};
  const os=cbMapPcStrike;cbMapPcStrike=function(c,f,w){const had=c.combat&&c.combat.fx.enl;F2.hit=null;const r=os.apply(this,arguments);if(had&&w&&c.combat)enl(c,w);return r};
  /* enemy attacks on a hero: Blur, Invisibility, Heat Metal, a dropped weapon */
  const ap=cbMapFoeAtkPick;cbMapFoeAtkPick=function(c,f,atk){
    if(f.fx.dropped&&atk&&atk.n===f.fx.dropped){const alt=MON[f.key].atk.find(a=>a.n!==f.fx.dropped)||f4Unarmed(f);atk=alt}
    let r=ap.call(this,c,f,atk);
    if(f.fx.dropped&&r&&!r.err&&r.atk&&r.atk.n===f.fx.dropped){const u=cbMapFoeAtkCheck(c,f,f4Unarmed(f));r=u.err?{err:f.name+' has no weapon it can use from there.'}:u}
    if(r&&!r.err&&c.combat){const cb=c.combat,P=mapTok(c,'pc'),bs=f4BS(f,P);
      if(cb.fx.blur&&!bs)r.dis.push('Blur');if(cb.fx.invis4&&!bs)r.dis.push('you are invisible');if(f.fx.heatDis)r.dis.push('Heat Metal')}
    return r};
  /* a blinded creature with blindsight still fights normally within that range */
  const fa=cbFoeAttack;cbFoeAttack=function(c,f){const cb=c.combat;let lift=false;
    if(cb&&cb.map&&f.fx.blind2&&f.cond.includes('blinded')&&f4BS(f,mapTok(c,'pc'))){lift=true;cbDelCond(f,'blinded')}
    try{return fa.apply(this,arguments)}finally{if(lift&&cbActive(f)&&f.fx.blind2&&!f.cond.includes('blinded'))f.cond.push('blinded')}};
  /* enemy damage: Reduce (−1d4, at least 1) and Ray of Enfeeblement (half, Strength attacks) */
  const fr=cbFoeResolve;cbFoeResolve=function(c,f,atk,roll,hit){if(hit&&(f.fx.reduced||(f.fx.enfeebled&&f4StrAtk(f,atk))))F4.dmg={f,atk};try{return fr.apply(this,arguments)}finally{F4.dmg=null}};
  const rl=cbRoll;cbRoll=function(expr,crit,opt){const d=rl.apply(this,arguments);const D=F4.dmg;if(!D)return d;F4.dmg=null;
    let tot=d.total,txt=d.text;if(D.f.fx.reduced){const x=rl('1d4',false);tot=Math.max(1,tot-x.total);txt+=' − Reduce '+x.text+' (at least 1)'}
    if(D.f.fx.enfeebled&&f4StrAtk(D.f,D.atk)){txt+=(D.f.fx.reduced?' = '+tot:' = '+tot)+', halved by Ray of Enfeeblement';tot=Math.floor(tot/2)}
    return {total:tot,text:txt}};
  /* enemy saves and checks: Reduce (Strength, disadvantage), Heat Metal (checks, disadvantage) */
  const fs=cbFoeSave;cbFoeSave=function(c,f,ab,dc,opt){if(ab==='str'&&f.fx.reduced&&!(opt&&opt.dis))opt=Object.assign({},opt||{},{dis:'Reduce'});return fs.call(this,c,f,ab,dc,opt)};
  const fc=cbFoeCheckMods;cbFoeCheckMods=function(c,f,ab){const m=fc.apply(this,arguments);if(f.fx.heatDis)m.dis.push('Heat Metal');if(ab==='str'&&f.fx.reduced)m.dis.push('Reduce');return m};
  /* the hero takes damage: Warding Bond (half, and the caster takes the same) */
  const pd=cbPcDamage;cbPcDamage=function(c,n,type,crit){
    const cb=c.combat;if(!cb||!cb.fx.wbond||F4.inBond||!(n>0)||c.state.death.dead)return pd.apply(this,arguments);
    const by=cb.fx.wbond,me=f3Me(c),rage=cb.fx.rage&&['bludgeoning','piercing','slashing'].includes(type);
    const n2=rage?n:Math.floor(n/2);let t=rage?'':' (Warding Bond: resistance, halved to '+n2+')';
    t+=pd.call(this,c,n2,type,crit);const took=rage?Math.floor(n/2):n2;
    if(took>0&&(cb.hs?cb.hs[by]:true)){const nm=f3HeroName(c,by);F4.inBond=true;try{const x=f4On(c,by,()=>{const s=c.state;if(pbDead(s))return null;const y=pd.call(this,c,took,type,false);return {y,down:s.hp===0}});
        if(x){t+='. Warding Bond: '+nm+' takes the same '+took+' '+type+f3Third(x.y,nm);if(x.down){delete cb.fx.wbond;f4On(c,by,()=>{delete c.combat.fx.wbondOn});t+='. The bond ends ('+nm+' dropped to 0 HP)'}}}finally{F4.inBond=false}}
    return t};
  /* the start of a hero's turn: their Heat Metal flinch ends; bonds too far apart end */
  const ts=fxPcTurnStart;fxPcTurnStart=function(c){const cb=c.combat;if(cb){const me=f3Me(c);cb.foes.forEach(f=>{if(f.fx.heatDis===me){const FR=fxRecs(f);if(FR.heatDis)FR.heatDis.why='the caster’s turn started';delete f.fx.heatDis}});f4BondRange(c)}return ts.apply(this,arguments)};
  /* the end of an enemy's turn: the acid burns, and it repeats its saves */
  const ft=cbFoeTurn;cbFoeTurn=function(c,f){f._f4t=(f._f4t||0)+1;return ft.apply(this,arguments)};
  const fe=cbFoeEnd;cbFoeEnd=function(c,f){
    const cb=c.combat;if(cb&&cbActive(f)&&f._f4d!==f._f4t){f._f4d=f._f4t;
      if(f.fx.acid4){const A=f.fx.acid4;delete f.fx.acid4;const FR=fxRecs(f);if(FR.acid4)FR.acid4.why='it burned out';const d=cbRoll(A.d,false);cbLog(c,'Acid Arrow burns '+f.name+' at the end of its turn: '+d.text+' = '+d.total+' acid'+cbFoeDamage(c,f,d.total,'acid',{byPc:true}))}
      [['held','wis','Hold Person','paralyzed'],['blind2','con','Blindness','blinded'],['deaf2','con','Deafness','deafened'],['enfeebled','con','Ray of Enfeeblement','weakened']].forEach(([k,ab,nm,what])=>{
        const v=f.fx[k];if(!v||!cbActive(f))return;const s=cbFoeSave(c,f,ab,v.dc,null);
        cbLog(c,'End of its turn, '+nm+': '+s.text+(s.ok?'. It is no longer '+what+'.':'.'));
        if(s.ok){f4FoeOff(c,f,k,'it saved');if(k==='held'||k==='enfeebled')f4ConcEmpty(c,v.by,k==='held'?'Hold Person':'Ray of Enfeeblement')}});
    }
    return fe.apply(this,arguments)};
  /* the fight ends: Warding Bond and dropped weapons end with it (Aid stays) */
  const fin=cbFinish;cbFinish=function(c,why){const cb=c.combat;if(cb&&why!=='dead'){const L=[];f3HeroIds(c).forEach(id=>{const fx=f3HFx(c,id);if(fx.wbond)L.push('Warding Bond on '+f3HeroName(c,id)+' ends (the fight is over).')});L.forEach(t=>dmLog('sys',t,{fx:true}))}return fin.apply(this,arguments)};
})();
