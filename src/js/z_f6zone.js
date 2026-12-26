/* ===== LEVELING part 2d: 2nd-level spells with map zones (Web, Spike Growth, Darkness, Moonbeam, Silence, Gust of Wind) =====
   Zones live in combat.map.zones next to Fog Cloud, Entangle and Grease: {id,k,cells,by,conc,dc,...}. They are saved with the fight.
   The app rolls every die. Effects that touch a creature are switches like the other spells (f.fx.webbed, fx.webbedMe). */
const F6={go:null};
const F6_NOV=['Minor Illusion','True Strike','Illusory Script']; /* SRD 5.1 spells (cantrip to 2nd level) cast without spoken words */
const F6_DIFF=['web','spike','gust'];
const F6_HAZ=['web','spike','moon'];
Object.assign(F3_ZN,{web:'Web',spike:'Spike Growth',dark:'Darkness',moon:'Moonbeam',silence:'Silence',gust:'Gust of Wind'});
Object.assign(F3_SP,{
 'Web':{st:'auto',cat:'combat',rg:60,tgt:'area',area:{s:'cube',n:20,o:'point'},conc:true,sum:'Thick sticky webs fill a 20-ft cube. They are difficult terrain. A creature caught in them when they appear, that enters them, or that starts its turn there makes a Dexterity save or is stuck (restrained). A stuck creature can use its action on a Strength check to pull free. Concentration, 1 hour.'},
 'Spike Growth':{st:'auto',cat:'combat',rg:150,tgt:'area',area:{s:'sphere',n:20,o:'point',lbl:'20-ft radius'},conc:true,sum:'The ground in a 20-ft radius sprouts hard spikes. It is difficult terrain, and every 5 ft a creature walks through it deals 2d4 piercing damage (allies too). Concentration, 10 minutes.'},
 'Darkness':{st:'auto',cat:'combat',rg:60,tgt:'area',area:{s:'sphere',n:15,o:'point',lbl:'15-ft radius'},conc:true,sum:'Magical darkness fills a 15-ft radius. Nobody can see into, out of or inside it, not even with darkvision. Attacks into or out of it have both advantage and disadvantage (they cancel), and spells that need sight cannot target creatures inside. Concentration, 10 minutes.'},
 'Moonbeam':{st:'auto',cat:'combat',rg:120,tgt:'area',area:{s:'sphere',r:5,n:40,o:'point',lbl:'5-ft-radius beam'},conc:true,up:{d:'1d10'},sum:'A beam of silver light (5-ft radius). A creature that enters it for the first time on a turn, or starts its turn there, makes a Constitution save: 2d10 radiant, half on a success. On later turns your action can move the beam up to 60 ft. Concentration, 1 minute.'},
 'Silence':{st:'auto',cat:'utility',rg:120,tgt:'area',area:{s:'sphere',n:20,o:'point',lbl:'20-ft radius'},conc:true,sum:'No sound exists in a 20-ft radius. Creatures inside cannot cast spells that need spoken words and take no thunder damage. Concentration, 10 minutes.'},
 'Gust of Wind':{st:'auto',cat:'combat',rg:0,tgt:'area',area:{s:'line',n:60,o:'self',w:10,lbl:'60-ft line, 10 ft wide'},conc:true,sum:'A strong wind blows from you in a 60-ft line, 10 ft wide. Each creature in it makes a Strength save or is pushed 15 ft along the line; this repeats for a creature that starts its turn there. The line is hard to walk through, and it blows away fog. Concentration, 1 minute.'}
});
['Web','Spike Growth','Darkness','Moonbeam','Silence','Gust of Wind'].forEach(n=>delete F4_NOTYET[n]);
Object.assign(SPX,{
 'Web':{l:2,t:'action',k:'f6',save:'dex',conc:true},
 'Spike Growth':{l:2,t:'action',k:'f6',d:'2d4',dt:'piercing',conc:true},
 'Darkness':{l:2,t:'action',k:'f6',conc:true},
 'Moonbeam':{l:2,t:'action',k:'f6',d:'2d10',dt:'radiant',save:'con',conc:true},
 'Silence':{l:2,t:'action',k:'f6',conc:true},
 'Gust of Wind':{l:2,t:'action',k:'f6',save:'str',conc:true}
});
Object.assign(FX_CONC_R,{'Web':600,'Spike Growth':100,'Darkness':100,'Moonbeam':10,'Silence':100,'Gust of Wind':10});

/* ---------- where the zones are ---------- */
function f6Zs(c,k){const M=c.combat&&c.combat.map;return (M&&Array.isArray(M.zones)?M.zones:[]).filter(z=>!k||(Array.isArray(k)?k.includes(z.k):z.k===k))}
function f6Key(M,p){return p.y*M.w+p.x}
/* the zones of kind k that hold a creature at p (height counts: webs 20 ft, the beam 40 ft, spikes only on the ground) */
function f6At(c,p,k,walker){const M=c.combat.map,key=f6Key(M,p),alt=p.alt||0;
  return f6Zs(c,k).filter(z=>z.cells.includes(key)&&(z.k==='spike'?alt===0&&walker!==false:z.k==='web'?alt<=20:z.k==='moon'?alt<=40:z.k==='gust'?alt<=10:true))}
function f6Haz(c){return f6Zs(c,F6_HAZ).length>0}
function f6Walker(f){return !MON[f.key].fly}
function f6Cap(x){return x.charAt(0).toUpperCase()+x.slice(1)}
/* save texts without the repeated name ("Orc Constitution save: …" → "Constitution save: …") */
function f6SvF(f,s){return String(s.text).replace(f.name+' ','')}
function f6SvH(s){return String(s.text).replace(/^Your /,'')}
/* run with the caster mounted, so damage is credited to them (party fights) */
function f6As(c,by,fn){const cb=c.combat;return pbCb(c)&&by&&by!=='_'&&by!==cb.mount&&cb.hs[by]?pbWith(c,by,fn):fn()}
function f6Range(M,cells){if(!cells.length)return '';let x0=99,y0=99,x1=-1,y1=-1;cells.forEach(k=>{const x=k%M.w,y=(k/M.w)|0;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)});return mapName(x0,y0)+'–'+mapName(x1,y1)}
function f6Obsc(c,a,b){const M=c.combat.map;return (f3ZoneAt(M,a.x,a.y,'fog')||f3ZoneAt(M,b.x,b.y,'fog'))?'fog':'darkness'}

/* ---------- difficult terrain, darkness, the wide wind line ---------- */
(function(){
  const ma=mapAt;mapAt=function(M,x,y){const ch=ma.apply(this,arguments);if(ch==='.'&&M.zones&&M.zones.length&&M.zones.some(z=>F6_DIFF.includes(z.k)&&z.cells.includes(y*M.w+x)))return '~';return ch};
  const inf=f3InFog;f3InFog=function(c,p){return inf.apply(this,arguments)||!!f3ZoneAt(c.combat.map,p.x,p.y,'dark')};
  const fc=f3Cells;f3Cells=function(c,area,from,pt,dir){
    if(!(area.s==='line'&&area.w===10))return fc.apply(this,arguments);
    const M=c.combat.map,out=[],[dx,dy]=dir||[1,0],len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,nx=-uy,ny=ux;
    const ox=5*from.x+2.5+2.5*dx+2.5*nx,oy=5*from.y+2.5+2.5*dy+2.5*ny;
    for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){const vx=5*x+2.5-ox,vy=5*y+2.5-oy,al=vx*ux+vy*uy,pe=Math.abs(-vx*uy+vy*ux);if(al<=0||al>area.n+0.01)continue;if(pe<5-0.01)out.push({x,y})}
    return out.filter(q=>mapAt(M,q.x,q.y)!=='#');
  };
  const mt=f3Meta;f3Meta=function(c,raw){let t=mt.apply(this,arguments);const S=f3S(dmSpellInfo(raw).name);if(S.area&&S.area.lbl)t=t.replace(S.area.n+'-ft '+S.area.s,S.area.lbl);return t};
  /* the words in the fog rules say "darkness" when it is darkness */
  const fix=(c,a,b,arr)=>{if(!arr||f6Obsc(c,a,b)==='fog')return;for(let i=0;i<arr.length;i++)arr[i]=String(arr[i]).replace('(fog)','(darkness)')};
  const am=cbPcAtkMods;cbPcAtkMods=function(c,f){const m=am.apply(this,arguments),cb=c.combat;if(cb&&cb.map&&f6Zs(c,'dark').length){const P=mapTok(c,'pc');fix(c,f,P,m.adv);fix(c,f,P,m.dis)}return m};
  const ap=cbMapFoeAtkPick;cbMapFoeAtkPick=function(c,f){const r=ap.apply(this,arguments),cb=c.combat;if(r&&!r.err&&cb&&f6Zs(c,'dark').length){const P=mapTok(c,'pc');fix(c,f,P,r.adv);fix(c,f,P,r.dis)}return r};
  const se=cbSpellEx;cbSpellEx=function(c,f){const e=se.apply(this,arguments);if(e&&e.err&&/^Nobody can see through the fog/.test(e.err)&&f6Obsc(c,f,mapTok(c,'pc'))==='darkness')return {err:e.err.replace('Nobody can see through the fog','Nobody can see through the magical darkness')};return e};
  const mc=f4MistyCheck;f4MistyCheck=function(c,pt){const e=mc.apply(this,arguments);if(e==='You cannot see that square through the fog.'&&f6Obsc(c,pt,mapTok(c,'pc'))==='darkness')return 'You cannot see that square through the magical darkness.';return e};
})();

/* ---------- pushing along the wind ---------- */
function f6Push(c,who,dir,ft){
  const cb=c.combat,M=cb.map,dx=Math.sign(dir[0]),dy=Math.sign(dir[1]);let m=0;if(!dx&&!dy)return 0;
  if(typeof who==='object'){const f=who,fly=!!MON[f.key].fly;for(let i=0;i<ft/5;i++){const x=f.x+dx,y=f.y+dy;if(!mapPass(M,x,y,fly)||!mapEndOk(c,f.id,x,y))break;f.x=x;f.y=y;m+=5}return m}
  const mounted=!pbCb(c)||who===cb.mount||who==='_',p=mounted?M.pc:cb.hs[who].pos;
  for(let i=0;i<ft/5;i++){const x=p.x+dx,y=p.y+dy;if(!mapPass(M,x,y,false))break;const w=mapWho(c,x,y);if(w&&w!==(mounted?'pc':who))break;p.x=x;p.y=y;m+=5}return m;
}

/* ---------- what a zone does to an enemy or a hero (saves and damage rolled by the app) ---------- */
function f6FoeWeb(c,f,z,how){
  const s=cbFoeSave(c,f,'dex',z.dc,null);if(!s.ok&&cbActive(f)){cbAddCond(f,'restrained');f.fx.webbed={by:z.by,dc:z.dc}}
  return 'Web: '+f.name+' '+how+': '+f6SvF(f,s)+(s.ok?'.':'. It is stuck in the webs (restrained).');
}
function f6FoeMoon(c,f,z,how){
  f._mbR=c.combat.round;const s=cbFoeSave(c,f,'con',z.dc,null),d=cbRoll(z.d||'2d10',false),n=s.ok?Math.floor(d.total/2):d.total;
  return 'Moonbeam: '+f.name+' '+how+': '+f6SvF(f,s)+', '+d.text+(s.ok?' halved':'')+' = '+n+' radiant'+f6As(c,z.by,()=>cbFoeDamage(c,f,n,'radiant',{byPc:true}))+'.';
}
function f6FoeSpike(c,f,z){const d=cbRoll('2d4',false);return 'Spike Growth: '+f.name+' moves 5 ft through the spikes ('+mapName(f.x,f.y)+'): '+d.text+' = '+d.total+' piercing'+f6As(c,z.by,()=>cbFoeDamage(c,f,d.total,'piercing',{byPc:true}))+'.'}
function f6FoeGust(c,f,z){const s=cbFoeSave(c,f,'str',z.dc,null);let t='Gust of Wind: '+f.name+' starts its turn in the wind: '+f6SvF(f,s);if(!s.ok){const m=f6Push(c,f,z.dir,15);t+=m?', pushed '+m+' ft to '+mapName(f.x,f.y):', but something blocks the push'}return t+'.'}
function f6HeroWeb(c,z,how){
  const st=c.state,cb=c.combat,me=f3Me(c),s=cbPcSave(c,'dex',z.dc,'Web');
  if(!s.ok){if(!st.cond.includes('restrained'))st.cond.push('restrained');cb.fx.webbedMe=z.dc;cb.links=f3Links(c).filter(L=>!(L.to===me&&L.k==='webbedMe'));f3Links(c).push({by:z.by,to:me,k:'webbedMe',conc:true})}
  return 'Web: you '+how+': '+f6SvH(s)+(s.ok?'.':'. You are stuck in the webs (restrained).');
}
function f6HeroMoon(c,z,how){
  const cb=c.combat;cb.f6mb=cb.f6mb||{};cb.f6mb[f3Me(c)]=cb.round;const s=cbPcSave(c,'con',z.dc,'Moonbeam'),d=cbRoll(z.d||'2d10',false),n=s.ok?Math.floor(d.total/2):d.total;
  return 'Moonbeam: you '+how+': '+f6SvH(s)+', '+d.text+(s.ok?' halved':'')+' = '+n+' radiant'+cbPcDamage(c,n,'radiant',false)+'.';
}
function f6HeroSpike(c){const d=cbRoll('2d4',false),P=mapTok(c,'pc');return 'Spike Growth: you move 5 ft through the spikes ('+mapName(P.x,P.y)+'): '+d.text+' = '+d.total+' piercing'+cbPcDamage(c,d.total,'piercing',false)+'.'}
function f6HeroGust(c,z){const s=cbPcSave(c,'str',z.dc,'Gust of Wind');let t='Gust of Wind: you start your turn in the wind: '+f6SvH(s);if(!s.ok){const m=f6Push(c,f3Me(c),z.dir,15),P=mapTok(c,'pc');t+=m?', pushed '+m+' ft to '+mapName(P.x,P.y):', but something blocks the push'}return t+'.'}
/* a stuck creature that is no longer in any web is free */
function f6WebCheckFoe(c,f){if(f.fx.webbed&&!f6At(c,f,'web').length){delete f.fx.webbed;cbDelCond(f,'restrained');const FR=fxRecs(f);if(FR.webbed)FR.webbed.why='it is out of the webs'}}
function f6WebCheckHero(c){const cb=c.combat;if(cb.fx.webbedMe&&!f6At(c,mapTok(c,'pc'),'web').length)f6Unweb(c,f3Me(c),'you are out of the webs')}
function f6Unweb(c,id,why){
  const cb=c.combat,run=()=>{const st=c.state,fx=c.combat.fx;st.cond=st.cond.filter(x=>x!=='restrained');const R=fxRecs(st);if(R.webbedMe&&why)R.webbedMe.why=why;delete fx.webbedMe};
  if(pbCb(c)&&id!==cb.mount&&id!=='_')pbWith(c,id,run);else run();
  cb.links=f3Links(c).filter(L=>!(L.to===id&&L.k==='webbedMe'));
}

/* stepping from prev onto q: does a zone react? (spikes every step, webs and the beam when entering) */
function f6FoeTrig(c,f,prev,q){
  const p={x:q.x,y:q.y,alt:q.alt||0},o={x:prev.x,y:prev.y,alt:prev.alt||0};
  if(f6At(c,p,'spike',f6Walker(f)).length)return true;
  if(!f.fx.webbed&&f6At(c,p,'web').length&&!f6At(c,o,'web').length)return true;
  if(f._mbR!==c.combat.round){const was=f6At(c,o,'moon').map(z=>z.id);if(f6At(c,p,'moon').some(z=>!was.includes(z.id)))return true}
  return false;
}
function f6FoeEnter(c,f,prev){
  const p={x:f.x,y:f.y,alt:f.alt||0},o={x:prev.x,y:prev.y,alt:prev.alt||0},L=[];
  f6At(c,p,'spike',f6Walker(f)).slice(0,1).forEach(z=>{if(cbActive(f))L.push(f6FoeSpike(c,f,z))});
  if(cbActive(f)&&!f.fx.webbed&&!f6At(c,o,'web').length){const z=f6At(c,p,'web')[0];if(z)L.push(f6FoeWeb(c,f,z,'walks into the webs'))}
  if(cbActive(f)&&f._mbR!==c.combat.round){const was=f6At(c,o,'moon').map(z=>z.id),z=f6At(c,p,'moon').find(z=>!was.includes(z.id));if(z)L.push(f6FoeMoon(c,f,z,'enters the beam'))}
  L.forEach(t=>cbLog(c,t));
}
function f6HeroTrig(c,prev,q){
  const cb=c.combat;
  if(f6At(c,q,'spike').length)return true;
  if(!cb.fx.webbedMe&&f6At(c,q,'web').length&&!f6At(c,prev,'web').length)return true;
  if(!cb.f6mb||cb.f6mb[f3Me(c)]!==cb.round){const was=f6At(c,prev,'moon').map(z=>z.id);if(f6At(c,q,'moon').some(z=>!was.includes(z.id)))return true}
  return false;
}
function f6HeroEnter(c,prev){
  const cb=c.combat,st=c.state,P=mapTok(c,'pc'),L=[],up=()=>st.hp>0&&!st.death.dead;
  if(f6At(c,P,'spike').length)L.push(f6HeroSpike(c));
  if(up()&&!cb.fx.webbedMe&&!f6At(c,prev,'web').length){const z=f6At(c,P,'web')[0];if(z)L.push(f6HeroWeb(c,z,'walk into the webs'))}
  if(up()&&(!cb.f6mb||cb.f6mb[f3Me(c)]!==cb.round)){const was=f6At(c,prev,'moon').map(z=>z.id),z=f6At(c,P,'moon').find(z=>!was.includes(z.id));if(z)L.push(f6HeroMoon(c,z,'enter the beam'))}
  L.forEach(t=>cbLog(c,t));if(pbCb(c))pbSyncAll(c);
}

/* ---------- the resolver: casting a zone spell ---------- */
function f6Resolve(c,raw,tids){
  const chk=cbCastCheck(c,raw);if(chk.err)return chk.err;
  const info=chk.info,cb=c.combat,pc=cb.pc,S=f3S(info.name),S2=cbSpellStats(c,info),o=Object.assign({},F3.o||{},F4.o||{}),me=f3Me(c),dc=S2.dc,N=info.name,M=cb.map;
  if(!M)return N+' needs the battle map.';
  let ar=o.area;if(!ar){const b=f3BestArea(c,raw,F3.lv);ar=b&&b.a}if(!ar)return 'Choose where '+N+' goes on the map.';
  const A=f3AreaHits(c,info,ar);if(A.err)return A.err;
  /* spend */
  pc.act=true;pc.leveledAction=true;
  let t='You cast '+N+cbSpendSlot(c,info),concEnd='';
  if(cb.conc)concEnd=cbEndConc(c,'you started concentrating on '+N);cb.conc={spell:N};
  const k={'Web':'web','Spike Growth':'spike','Darkness':'dark','Moonbeam':'moon','Silence':'silence','Gust of Wind':'gust'}[N];
  const z={id:'z'+Math.floor(Math.random()*1e6),k,cells:A.cells.map(q=>q.y*M.w+q.x),by:me,conc:true,dc,pt:ar.pt||null,dir:ar.dir||null,org:{x:A.org.x,y:A.org.y}};
  if(k==='moon')z.d=info.d||'2d10';
  f3Zones(c).push(z);
  const parts=[],ev=[],where=' ('+A.cells.length+' squares, '+f6Range(M,z.cells)+')';
  const hn=id=>id===me?'you':f3HeroName(c,id);
  switch(k){
    case 'web':{
      A.foes.forEach(f=>{const cv=f3CovFrom(c,A.org,f),s=cbFoeSave(c,f,'dex',dc,{cover:cv&&cv.lvl?cv:null});let x=s.text;if(!s.ok&&cbActive(f)){cbAddCond(f,'restrained');f.fx.webbed={by:me,dc};x+=': stuck (restrained)'}parts.push(x)});
      A.heroes.forEach(id=>{const nm=hn(id),hcv=f3HCov(c,A.org,id);parts.push(f6Cap(nm)+' (friendly fire): '+f3Third(f3HeroArea(c,id,()=>{const st=c.state,s=cbPcSave(c,'dex',dc,N,hcv);let x=s.text.replace(/^Your /,'');
        if(!s.ok){if(!st.cond.includes('restrained'))st.cond.push('restrained');c.combat.fx.webbedMe=dc;x+=': stuck (restrained)'}return x}),nm));if(f3HFx(c,id).webbedMe)f3Links(c).push({by:me,to:id,k:'webbedMe',conc:true})});
      t+=where+(parts.length?': '+parts.join('; '):': nobody is inside')+'. The webs are difficult terrain. A creature that enters them or starts its turn there makes a Dexterity save (DC '+dc+') or gets stuck; a stuck creature can use its action on a Strength check to pull free.';
      ev.push('Web: '+(A.foes.map(f=>f.name+(f.fx.webbed?' (stuck)':'')).concat(A.heroes.map(id=>f3HeroName(c,id)+' (ally!)')).join(', ')||'nobody'));break;
    }
    case 'spike':t+=where+': hard spikes cover the ground. It is difficult terrain, and every 5 ft a creature walks through it deals 2d4 piercing damage.'+(A.heroes.length?' Careful: '+A.heroes.map(hn).join(', ')+' '+(A.heroes.length>1||A.heroes[0]===me?'are':'is')+' inside too.':'');ev.push('Spike Growth around '+(A.foes.map(f=>f.name).join(', ')||'an empty area'));break;
    case 'dark':t+=where+': magical darkness. Nobody can see into, out of or inside it (darkvision does not help). Attacks into or out of it cancel out (advantage and disadvantage), and spells that need sight cannot target creatures inside.';ev.push('Darkness over '+(A.foes.map(f=>f.name).concat(A.heroes.map(id=>f3HeroName(c,id)+' (ally)')).join(', ')||'an empty area'));break;
    case 'moon':t+=where+': a beam of silver light. A creature that enters it for the first time on a turn, or starts its turn there, makes a Constitution save (DC '+dc+'): '+z.d+' radiant, half on a success. Creatures already inside are hit when their turn starts. On later turns your action can move the beam up to 60 ft (Features → Moonbeam).';ev.push('Moonbeam on '+(A.foes.map(f=>f.name).join(', ')||'an empty area'));break;
    case 'silence':t+=where+': no sound at all. Creatures inside cannot cast spells that need spoken words and take no thunder damage.';ev.push('Silence over '+(A.foes.map(f=>f.name).concat(A.heroes.map(id=>f3HeroName(c,id)+' (ally)')).join(', ')||'an empty area'));break;
    case 'gust':{
      const lineSet=new Set(z.cells);
      A.foes.forEach(f=>{const s=cbFoeSave(c,f,'str',dc,null);let x=s.text;if(!s.ok&&cbActive(f)){const m=f6Push(c,f,z.dir,15);x+=m?': pushed '+m+' ft to '+mapName(f.x,f.y):': something blocks the push'}parts.push(x)});
      A.heroes.forEach(id=>{const nm=hn(id);parts.push(f6Cap(nm)+' (friendly fire): '+f3Third(f3HeroArea(c,id,()=>{const s=cbPcSave(c,'str',dc,N);let x=s.text.replace(/^Your /,'');if(!s.ok){const m=f6Push(c,id,z.dir,15),P=f3HeroPos(c,id);x+=m?': pushed '+m+' ft to '+mapName(P.x,P.y):': something blocks the push'}return x}),nm))});
      let fog=0;M.zones.forEach(q=>{if(q.k==='fog'){const n=q.cells.length;q.cells=q.cells.filter(k2=>!lineSet.has(k2));fog+=n-q.cells.length}});M.zones=M.zones.filter(q=>q.k!=='fog'||q.cells.length);
      t+=where+(parts.length?': '+parts.join('; '):': nobody is in the line')+'. While it lasts, a creature that starts its turn in the line makes a Strength save (DC '+dc+') or is pushed 15 ft, and the line is difficult terrain.'+(fog?' The wind blows away '+fog+' squares of fog.':'');
      ev.push('Gust of Wind: '+(A.foes.map(f=>f.name).concat(A.heroes.map(id=>f3HeroName(c,id)+' (ally!)')).join(', ')||'nobody'));break;
    }
  }
  if(A.foes.length&&(k==='web'||k==='gust'))t+=cbEndSanctuary(c);if(concEnd)t+=concEnd;
  cbLog(c,t);ev.forEach(e=>cbEv(c,e));
  if(pbCb(c)){pbSyncAll(c);pbWatch(c)}
  return '';
}
/* Moonbeam: move the beam (action) */
function f6MoonZone(c){const me=f3Me(c),cb=c.combat;return cb.conc&&cb.conc.spell==='Moonbeam'?f6Zs(c,'moon').find(z=>z.by===me):null}
function f6MoonMove(c,pt){
  const cb=c.combat,pc=cb.pc,z=f6MoonZone(c);if(!z)return 'You are not concentrating on Moonbeam.';if(!cbCanAct(c))return 'You cannot act right now.';if(pc.act)return 'You already used your action.';
  if(!pt)return 'Tap where the beam should go.';const M=cb.map,old=z.pt||{x:0,y:0},d=mapDist({x:old.x,y:old.y,alt:0},{x:pt.x,y:pt.y,alt:0});
  if(pt.x<0||pt.y<0||pt.x>M.w||pt.y>M.h)return 'Choose a point on the map.';if(!d)return 'The beam is already there.';if(d>60)return 'That is '+d+' ft away: the beam moves up to 60 ft.';
  const cells=f3Cells(c,{s:'sphere',r:5,n:40},mapTok(c,'pc'),pt,null);if(!cells.length)return 'The beam cannot go there.';
  pc.act=true;z.pt={x:pt.x,y:pt.y};z.cells=cells.map(q=>q.y*M.w+q.x);
  const inside=cb.foes.filter(f=>cbActive(f)&&f6At(c,f,'moon').some(q=>q.id===z.id));
  cbLog(c,'Moonbeam (action): you move the beam '+d+' ft to '+f6Range(M,z.cells)+'.'+(inside.length?' '+inside.map(f=>f.name).join(', ')+' '+(inside.length>1?'are':'is')+' now inside and will be hit when '+(inside.length>1?'their turns start':'its turn starts')+'.':''));
  cbEv(c,'Moved Moonbeam to '+f6Range(M,z.cells));if(pbCb(c))pbSyncAll(c);return '';
}
function f6WebFree(c){
  const cb=c.combat,pc=cb.pc,me=f3Me(c);if(!cbCanAct(c))return 'You cannot act right now.';if(pc.act)return 'You already used your action.';const dc=cb.fx.webbedMe;if(!dc)return 'You are not stuck in a web.';
  pc.act=true;const r=dmDoRoll(c,{kind:'check',ab:'str',skill:'Athletics',dc});
  cbLog(c,'You try to pull free of the webs: '+dmRollText(r)+(r.success?'. You are free.':'.'));if(r.success)f6Unweb(c,me,'you pulled free');return '';
}

/* ---------- hooks: casting, movement, turns, damage, concentration ---------- */
(function(){
  const core=cbCastCore;cbCastCore=function(c,raw,tids){const info=dmSpellInfo(raw);if(info.k==='f6'&&c.combat)return f6Resolve(c,raw,tids||[]);return core.apply(this,arguments)};
  /* the card's "Move the beam" button goes through the same Cast path */
  const cast=cbCast;cbCast=function(c,raw,tids){const G=F6.go;if(G&&c&&c.combat){F6.go=null;if(G.k==='moon')return f6MoonMove(c,G.pt)}return cast.apply(this,arguments)};
  /* Silence: no spells with spoken words from inside it; no Shield or Hellish Rebuke either */
  const ck=cbCastCheck;cbCastCheck=function(c,raw){const r=ck.apply(this,arguments);if(r.err||!c.combat||!c.combat.map)return r;const i=dmSpellInfo(raw);
    if(!F6_NOV.includes(i.name)&&f6At(c,mapTok(c,'pc'),'silence').length)return {err:'You are inside Silence: '+i.name+' needs spoken words.'};return r};
  const kn=cbKnows;cbKnows=function(c,name){const r=kn.apply(this,arguments);if(r&&c&&c.combat&&c.combat.map&&(name==='Shield'||name==='Hellish Rebuke')&&f6At(c,mapTok(c,'pc'),'silence').length)return false;return r};
  /* Silence: no thunder damage inside */
  const fd=cbFoeDamage;cbFoeDamage=function(c,f,n,type){if(type==='thunder'&&n>0&&c.combat&&c.combat.map&&f.x!=null&&f6At(c,f,'silence').length)return ' ('+f.name+' is inside Silence: no thunder damage)';return fd.apply(this,arguments)};
  const pd=cbPcDamage;cbPcDamage=function(c,n,type){if(type==='thunder'&&n>0&&c.combat&&c.combat.map&&f6At(c,mapTok(c,'pc'),'silence').length)return ' (inside Silence: no thunder damage)';return pd.apply(this,arguments)};
  /* enemies walking: stop at each square where a zone reacts, then go on */
  const bw=cbMapWalk;cbMapWalk=function(c,f){
    const cb=c.combat,S=cb&&cb.fstate;if(!cb||!cb.map||!S||!S.steps||!S.steps.length||!f6Haz(c))return bw.apply(this,arguments);
    for(let g=0;g<60;g++){
      const all=S.steps;let prev={x:f.x,y:f.y,alt:f.alt||0},cut=-1;
      for(let i=0;i<all.length;i++){if(f6FoeTrig(c,f,prev,all[i])){cut=i;break}prev=all[i]}
      if(cut<0)return bw.apply(this,arguments);
      const rest=all.slice(cut+1),tgt=all[cut];S.steps=all.slice(0,cut+1);
      const r=bw.apply(this,arguments);
      if(r==='paused'){S.steps=S.steps.concat(rest);return r}
      if(f.x!==tgt.x||f.y!==tgt.y||!cbActive(f)){S.steps=[];return r}
      f6FoeEnter(c,f,prev);
      if(!cbActive(f)||cbHelpless(f)||f.fx.webbed||c.state.death.dead){S.steps=[];return r}
      S.steps=rest;if(!rest.length)return r;
    }
    return bw.apply(this,arguments);
  };
  /* heroes walking: the same, one stretch at a time */
  const pm=cbMapPcMove;cbMapPcMove=function(c,x,y){
    const cb=c.combat;if(!cb||!cb.map||!f6Haz(c)||!cbCanAct(c))return pm.apply(this,arguments);
    const M=cb.map,st=c.state,opts=cbMapPcOptions(c),k=y*M.w+x;if(!opts[k])return pm.apply(this,arguments);
    const D=mapDij(c,'pc',cbMoveLeft(c),{mult:st.cond.includes('prone')?2:1}),keys=mapPathKeys(D,k);
    let prev={x:M.pc.x,y:M.pc.y},cut=-1;
    for(let i=0;i<keys.length;i++){const q={x:keys[i]%M.w,y:(keys[i]/M.w)|0};if(f6HeroTrig(c,prev,q)){cut=i;break}prev=q}
    if(cut<0)return pm.apply(this,arguments);
    const qx=keys[cut]%M.w,qy=(keys[cut]/M.w)|0,from={x:prev.x,y:prev.y};
    const e=pm.call(this,c,qx,qy);if(e)return e;
    if(M.pc.x!==qx||M.pc.y!==qy)return '';
    f6HeroEnter(c,from);
    if(!c.combat||st.hp===0||st.death.dead||c.combat.fx.webbedMe||(qx===x&&qy===y))return '';
    return cbMapPcMove(c,x,y);
  };
  /* the start of an enemy's turn: the beam, the webs, the wind; a stuck enemy uses its action to pull free */
  const ft=cbFoeTurn;cbFoeTurn=function(c,f){
    const cb=c.combat;if(!cb||!cb.map||!cbActive(f)||!f6Zs(c,['web','moon','gust']).length&&!f.fx.webbed)return ft.apply(this,arguments);
    const L=[];f6WebCheckFoe(c,f);
    const mz=f6At(c,f,'moon').find(()=>f._mbR!==cb.round);if(mz)L.push(f6FoeMoon(c,f,mz,'starts its turn in the beam'));
    if(cbActive(f)&&!f.fx.webbed){const wz=f6At(c,f,'web')[0];if(wz)L.push(f6FoeWeb(c,f,wz,'starts its turn in the webs'))}
    if(cbActive(f)&&!f.fx.webbed){const gz=f6At(c,f,'gust')[0];if(gz){L.push(f6FoeGust(c,f,gz));f6WebCheckFoe(c,f)}}
    L.forEach(t=>cbLog(c,t));
    if(!cbActive(f))return cbFoeEnd(c,f);
    if(f.fx.webbed&&f.cond.includes('restrained')&&!f.fx.entangled){
      /* the same action as pulling free of Entangle's vines, against the web's DC */
      const dc=f.fx.webbed.dc;f.fx.entangled=dc;const cl=cbLog,fl=fxLog,en=f.name+': Entangle ';cbLog=function(cc,t){return cl.call(this,cc,String(t).replace('struggles against the vines','struggles against the webs'))};fxLog=function(cc,t){if(String(t).indexOf(en)===0)return;return fl.apply(this,arguments)};
      let r;try{r=ft.apply(this,arguments)}finally{cbLog=cl;fxLog=fl}
      const FR=fxRecs(f);if(FR.entangled){FR.entangled.silent=true;delete FR.entangled}
      if(f.fx.entangled===dc){delete f.fx.entangled;if(!f.cond.includes('restrained')&&f.fx.webbed)cbAddCond(f,'restrained')}
      else if(f.fx.webbed){delete f.fx.webbed;if(FR.webbed)FR.webbed.why='it pulled free'}
      return r;
    }
    return ft.apply(this,arguments);
  };
  /* the start of a hero's turn */
  const ts=fxPcTurnStart;fxPcTurnStart=function(c){
    const cb=c.combat;if(cb&&cb.map&&f6Zs(c,['web','moon','gust']).length||(cb&&cb.fx.webbedMe)){const st=c.state,me=f3Me(c),L=[],up=()=>!st.death.dead;
      f6WebCheckHero(c);const P=mapTok(c,'pc');
      const mz=f6At(c,P,'moon')[0];if(mz&&up()&&(!cb.f6mb||cb.f6mb[me]!==cb.round))L.push(f6HeroMoon(c,mz,'start your turn in the beam'));
      if(up()&&st.hp>0&&!cb.fx.webbedMe){const wz=f6At(c,P,'web')[0];if(wz)L.push(f6HeroWeb(c,wz,'start your turn in the webs'))}
      if(up()&&st.hp>0&&!cb.fx.webbedMe){const gz=f6At(c,P,'gust')[0];if(gz){L.push(f6HeroGust(c,gz));f6WebCheckHero(c)}}
      L.forEach(t=>cbLog(c,t));
    }
    return ts.apply(this,arguments)};
  /* concentration ends: stuck enemies are free (zones and heroes are handled by the earlier hooks) */
  const ec=cbEndConc;cbEndConc=function(c,why){const cb=c.combat;if(!cb||!cb.conc)return ec.apply(this,arguments);const me=f3Me(c),r=ec.apply(this,arguments);if(!c.combat)return r;
    cb.foes.forEach(f=>{if(f.fx.webbed&&f.fx.webbed.by===me&&!f6Zs(c,'web').some(z=>z.by!==me&&z.cells.includes(f6Key(cb.map,f)))){delete f.fx.webbed;cbDelCond(f,'restrained');const FR=fxRecs(f);if(FR.webbed)FR.webbed.why=why}});
    return r};
  const ul=f3Unlink;f3Unlink=function(c,L,why){if(L.k!=='webbedMe')return ul.apply(this,arguments);const cb=c.combat;if(!cb)return;
    const run=()=>{const st=c.state;st.cond=st.cond.filter(x=>x!=='restrained');const R=fxRecs(st);if(R.webbedMe&&why)R.webbedMe.why=why;delete c.combat.fx.webbedMe;fxSync(c)};
    if(pbCb(c)&&L.to!==cb.mount&&L.to!=='_')pbWith(c,L.to,run);else run()};
  /* the fight ends: a hero stuck in a web is free */
  const fin=cbFinish;cbFinish=function(c,why){const cb=c.combat;if(cb){f3HeroIds(c).forEach(id=>{const fx=f3HFx(c,id);if(fx.webbedMe){const run=()=>{c.state.cond=c.state.cond.filter(x=>x!=='restrained')};pbCb(c)&&id!==cb.mount?pbWith(c,id,run):run()}})}return fin.apply(this,arguments)};
  /* effect chips */
  const fk=fxFoeKeys;fxFoeKeys=function(f){let r=fk.apply(this,arguments);if(f.fx.webbed)r=r.filter(k=>k!=='c_restrained');return r};
  const pk=fxPcKeys;fxPcKeys=function(c){let r=pk.apply(this,arguments);const cb=c.combat;if(cb){if(cb.fx.webbedMe)r=r.filter(k=>k!=='c_restrained');if(cb.map&&f6At(c,mapTok(c,'pc'),'silence').length&&!r.includes('f6sil'))r.push('f6sil')}return r};
})();
Object.assign(EFX,{
 webbed:{n:'Web',k:'harm',ico:'fx_chain',sum:'Sticky webs hold it fast.',chg:()=>['Restrained: speed 0, its attacks have disadvantage, attacks against it have advantage, disadvantage on Dexterity saves','It can use its action on a Strength check to pull free'],d:{t:'conc'},end:'It pulls free, leaves the webs, or the caster’s concentration ends.',rule:'Web, 2nd level, concentration, up to 1 hour (SRD 5.1).'},
 webbedMe:{n:'Stuck in a web',k:'harm',ico:'fx_chain',sum:'Sticky webs hold you fast.',chg:()=>['Restrained: speed 0, your attacks have disadvantage, attacks against you have advantage','Action: Strength check to pull free (Features → Pull free of the web)'],d:{t:'conc'},end:'You pull free, leave the webs, or the caster’s concentration ends.',rule:'Web, 2nd level (SRD 5.1).'},
 f6sil:{n:'In Silence',k:'harm',ico:'fx_deaf',sum:'No sound reaches you here.',chg:()=>['You cannot cast spells that need spoken words','You take no thunder damage','You are deafened'],d:{t:'removed'},end:'You leave the area, or the caster’s concentration ends.',rule:'Silence, 2nd level (SRD 5.1).'}
});
FX_PC_FX.push('webbedMe','f6sil');FX_FOE_FX.push('webbed');FX_SPELL.webbed='Web';SPX_NOTE.webbed='stuck in a web (restrained)';

/* ---------- the card: Moonbeam's "move the beam" mode; the map: zones drawn, hint ---------- */
(function(){
  const ph=f3PanelHTML;f3PanelHTML=function(c){
    const U=DM.cui;if(U.f6mv!=='moon')return ph.apply(this,arguments);
    const cb=c.combat,z=f6MoonZone(c),M=cb.map,i=f3Info(U.spell,U.lv),A=U.area?f3AreaHits(c,i,U.area):null,old=z&&z.pt,d=old&&U.area&&U.area.pt?mapDist({x:old.x,y:old.y,alt:0},{x:U.area.pt.x,y:U.area.pt.y,alt:0}):0;
    const err=!z?'You are not concentrating on Moonbeam.':!U.area||!d?'Tap where the beam should go.':d>60?'That is '+d+' ft away: the beam moves up to 60 ft.':'';
    let h='<div class="cbsub f3card"><div class="f3ch"><b>Move Moonbeam</b>'+helpBtn('f6moon','How Moonbeam works')+'<span class="f3meta">Action · up to 60 ft</span></div>';
    h+='<span class="small">Tap the map to place the beam.</span>';
    if(A)h+='<p class="f3hits"><span>In the beam: <b>'+(A.foes.length?esc(A.foes.map(f=>f.name).join(', ')):'no enemies')+'</b></span>'+(A.heroes.length?'<span class="f3ff">Friendly fire: '+esc(A.heroes.map(id=>id===f3Me(c)?'you':f3HeroName(c,id)).join(', '))+'</span>':'')+(err&&U.area?'<span class="warn">'+esc(err)+'</span>':'')+'</p>';
    h+='<div class="chips"><button type="button" class="btn primary" data-act="cbgo"'+(err?' disabled':'')+'>Move the beam</button><button type="button" class="btn sm" data-act="cb" data-v="close">Cancel</button></div></div>';
    return h};
  const ui=cbUi;cbUi=function(a,ds){const c=DM.cur,U=DM.cui||{};if(c&&c.combat&&a==='cbgo'&&U.f6mv==='moon'){F6.go={k:'moon',pt:U.area&&U.area.pt};try{return ui.apply(this,arguments)}finally{F6.go=null}}return ui.apply(this,arguments)};
  const bm=pxCbMapHTML;pxCbMapHTML=function(c){
    let h=bm.apply(this,arguments);const cb=c.combat,M=cb&&cb.map;if(!M||!f6Zs(c,['web','spike','dark','moon','silence','gust']).length&&(DM.cui||{}).f6mv!=='moon')return h;
    const ov={},lab={};f6Zs(c,['web','spike','dark','moon','silence','gust']).forEach(z=>z.cells.forEach(k=>{ov[k]=(ov[k]||'')+'<i class="f6zv f6zv-'+z.k+'" aria-hidden="true"></i>';lab[k]=(lab[k]||'')+', '+F3_ZN[z.k]}));
    h=h.replace(/(<button type="button" class="mc [^"]*" data-act="mapcell" data-x="(\d+)" data-y="(\d+)" aria-label=")([^"]*)(">)/g,(m,a,x,y,l,e)=>{const k=+y*M.w+(+x);return ov[k]?a+l+esc(lab[k])+e+ov[k]:m});
    const U=DM.cui||{};if(U.f6mv==='moon')h=h.replace(/<p class="pxmaphint">[^]*?<\/p>/,'<p class="pxmaphint">Tap the map to move Moonbeam (up to 60 ft) · orange = friendly fire</p>');
    return h};
})();
/* the map key lists the spell areas that are on the map now */
(function(){const mk=pxMapKeyPop;pxMapKeyPop=function(){mk.apply(this,arguments);const c=DM.cur;if(!c||!c.combat||!c.combat.map)return;const ks=[...new Set(f6Zs(c,['web','spike','dark','moon','silence','gust']).map(z=>z.k))];if(!ks.length)return;
  const T={web:'Web: difficult terrain; Dexterity save or stuck',spike:'Spike Growth: difficult terrain; 2d4 piercing per 5 ft walked',dark:'Darkness: nobody sees in, out or inside',moon:'Moonbeam: Constitution save or radiant damage',silence:'Silence: no sound, no spells with spoken words',gust:'Gust of Wind: Strength save or pushed; hard to walk through'};
  const b=document.querySelector('#ddpop .pxkeys');if(b)b.insertAdjacentHTML('afterend','<h4>Spell areas on the map</h4><ul class="pxkeys">'+ks.map(k=>'<li><span class="pxkey f6key" aria-hidden="true"><i class="f6zv f6zv-'+k+'"></i></span><span>'+esc(T[k])+'</span></li>').join('')+'</ul>')}})();
HELP.f6moon={t:'Moonbeam',h:'<p>The beam hurts a creature that enters it for the first time on a turn, or that starts its turn inside: a Constitution save, then radiant damage (half on a success). The app rolls both.</p><p>Moving the beam onto a creature does not hurt it at once: it is hit when its own turn starts there.</p><p>Moving the beam takes your action, up to 60 ft each time.</p>'};

/* ---------- Features: move the beam, pull free of a web ---------- */
(function(){
  const bl=f2List;f2List=function(c){
    const L=bl.apply(this,arguments),cb=c.combat,pc=cb.pc,can=cbCanAct(c),noA=pc.act?'Action already used':'';
    const add=(k,name,cost,sub,why)=>L.push({k,name,cost,uses:'',sub,why:can?why:(why||'You cannot act right now')});
    const z=f6MoonZone(c);if(z)add('moonmove','Moonbeam: move the beam','Action','Move it up to 60 ft (now at '+f6Range(cb.map,z.cells)+').',noA);
    if(cb.fx.webbedMe&&c.state.cond.includes('restrained'))add('webfree','Pull free of the web','Action','Strength check against DC '+cb.fx.webbedMe+'.',noA);
    return L};
  const bu=f2Use;f2Use=function(c,k,ds){
    const cb=c.combat;if(!cb)return bu.apply(this,arguments);
    if(k==='moonmove'){if(ds&&ds.pt)return f6MoonMove(c,ds.pt);const z=f6MoonZone(c);if(!z)return 'You are not concentrating on Moonbeam.';if(!cbCanAct(c))return 'You cannot act right now.';if(cb.pc.act)return 'You already used your action.';
      DM.cui={mode:'spell',spell:'Moonbeam',f3:true,f6mv:'moon',lv:2,targets:[],aids:[],area:{pt:z.pt},sit:'normal'};DM.cuiErr='';VIS.mapMode='';VIS.drawer=false;popClose({now:true});return ''}
    if(k==='webfree')return f6WebFree(c);
    return bu.apply(this,arguments)};
})();

/* ---------- Auto with rules / Auto with AI ---------- */
function f6Best(c,n,need){const raw=f4Ready(c,n);if(!raw)return null;const b=f3BestArea(c,raw,2);if(!b||b.heroes||b.n<need)return null;return {raw,b}}
/* where to move the beam: most enemies, no hero, within 60 ft of where it is */
function f6MoonSpot(c){const z=f6MoonZone(c);if(!z||!z.pt)return null;const cb=c.combat,M=cb.map,raw=f4Raw(c,'Moonbeam')||'Moonbeam',i=f3Info(raw,2);let best=null;
  for(let y=0;y<=M.h;y++)for(let x=0;x<=M.w;x++){if(mapDist({x,y,alt:0},{x:z.pt.x,y:z.pt.y,alt:0})>60)continue;const cells=f3Cells(c,{s:'sphere',r:5,n:40},mapTok(c,'pc'),{x,y},null),ks=new Set(cells.map(q=>q.y*M.w+q.x));
    const n=cb.foes.filter(f=>cbActive(f)&&!cbHelpless(f)&&f.x!=null&&f18InKs(M,f,ks)&&(f.alt||0)<=40).length,h=f3HeroIds(c).filter(id=>ks.has(f6Key(M,f3HeroPos(c,id)))).length;if(h||!n)continue;
    if(!best||n>best.n)best={pt:{x,y},n}}
  return best;
}
(function(){
  const ap=f3AreaPlan;f3AreaPlan=function(c){
    const r=ap.apply(this,arguments);if(r)return r;const cb=c.combat;if(cb.conc||f3Trivial(c)||!f4SlotOk(c))return null;
    for(const [n,need] of [['Web',2],['Moonbeam',1],['Spike Growth',2]]){const x=f6Best(c,n,need);if(!x)continue;if(n==='Moonbeam'&&!x.b.foes.some(f=>f.hp>=10))continue;
      return {steps:[{t:'f4',raw:x.raw,lv:2,area:x.b.a}],label:'Cast '+n+' (2nd-level slot) on '+x.b.foes.map(f=>f.name).join(', ')}}
    return null};
  const ar=pbAutoRules;pbAutoRules=function(c){
    const cb=c.combat;if(!cb||!cbCanAct(c))return ar.apply(this,arguments);const pc=cb.pc;
    if(!pc.act&&cb.fx.webbedMe&&c.state.cond.includes('restrained'))f2Do(c,'webfree');
    if(c.combat&&!pc.act&&cbCanAct(c)){const z=f6MoonZone(c);if(z&&!cb.foes.some(f=>cbActive(f)&&f6At(c,f,'moon').some(q=>q.id===z.id))){const s=f6MoonSpot(c);if(s)f2Do(c,'moonmove',{pt:s.pt})}}
    return ar.apply(this,arguments)};
  /* auto heroes do not walk into webs, spikes or the beam on their own */
  const sq=pbSquares;pbSquares=function(c){const out=sq.apply(this,arguments),cb=c.combat;if(!cb||!cb.map||!f6Haz(c)||out.length<2)return out;
    const M=cb.map,st=c.state,D=mapDij(c,'pc',cbMoveLeft(c),{mult:st.cond.includes('prone')?2:1});
    return out.filter(s=>{if(s.here)return true;let prev={x:M.pc.x,y:M.pc.y};for(const k of mapPathKeys(D,s.y*M.w+s.x)){const q={x:k%M.w,y:(k/M.w)|0};if(f6HeroTrig(c,prev,q))return false;prev=q}return true})};
  const po=pbOptions;pbOptions=function(c){
    let out=po.apply(this,arguments);const cb=c.combat;if(!c.character.spellcasting)return out;
    const add=(steps,label)=>{const key=JSON.stringify(steps);if(out.some(o=>o.key===key))return;out.push({id:'A'+(out.length+1),key,steps,label})};
    if(!cb.pc.act){
      [['Web','stuck (Dexterity save)'],['Moonbeam','in the beam'],['Spike Growth','in the spikes'],['Darkness','in the darkness'],['Gust of Wind','in the wind (Strength save or pushed)']].forEach(([n,w])=>{const raw=f4Ready(c,n);if(!raw)return;const b=f3BestArea(c,raw,2);if(!b||!b.n)return;
        add([{t:'f4',raw,lv:2,area:b.a}],'Cast '+n+' (concentration): '+b.foes.map(f=>f.name).join(', ')+' '+w+(b.heroes?' and '+b.heroes+' of your allies (friendly fire!)':''))});
      const s=f6MoonSpot(c);if(s)add([{t:'f2',k:'moonmove',pt:s.pt}],'Move Moonbeam onto '+s.n+' enem'+(s.n>1?'ies':'y')+' (action)');
      if(cb.fx.webbedMe&&c.state.cond.includes('restrained'))add([{t:'f2',k:'webfree'}],'Pull free of the web (Strength check)');
    }
    out=out.slice(0,28);out.forEach((o,i)=>{o.id='A'+(i+1)});return out};
  /* plan steps for features can carry a point (moving the beam) */
  const ex=pbExec;pbExec=function(c,plan){
    if(!plan||!(plan.steps||[]).some(s=>s.t==='f2'&&s.pt))return ex.apply(this,arguments);
    for(const s of plan.steps){if(!c.combat||c.state.death.dead||!cbCanAct(c))break;if(s.t==='f2'&&s.pt){f2Do(c,s.k,{pt:s.pt});continue}ex.call(this,c,{steps:[s]})}};
})();
HELP.pbauto.h+='<p><b>Zone spells (Auto with rules)</b>, after the other area spells, only when not concentrating and never in trivial fights:</p><ul><li>Web where it catches two or more enemies and no ally; then Moonbeam on an enemy with 10 HP or more (no ally in the beam); then Spike Growth around two or more enemies (no ally inside).</li><li>While Moonbeam lasts and nobody is in it, the hero moves the beam onto enemies (action).</li><li>A hero stuck in a web uses the action to pull free.</li><li>Auto heroes never walk into webs, spikes or the beam on their own.</li><li>Not used by Auto with rules: Darkness, Silence and Gust of Wind. Auto with AI can choose Web, Moonbeam, Spike Growth, Darkness and Gust of Wind (not Silence: no enemy here casts spells).</li></ul>';

/* ---------- the Dungeon Master: where each zone is ---------- */
(function(){
  const fs=f3Summary;f3Summary=function(c){let t=fs.apply(this,arguments);const cb=c.combat;if(!cb||!cb.map)return t;const L=[];
    f6Zs(c,['web','spike','dark','moon','silence','gust']).forEach(z=>L.push(F3_ZN[z.k]+' from '+f3HeroName(c,z.by)+' at '+f6Range(cb.map,z.cells)+({web:': difficult terrain, Dexterity save or stuck',spike:': difficult terrain, 2d4 piercing per 5 ft moved',dark:': nobody sees in or out',moon:': Constitution save or '+(z.d||'2d10')+' radiant on entering or starting a turn',silence:': no sound, no spells with spoken words',gust:': Strength save or pushed 15 ft'}[z.k]||'')));
    cb.foes.forEach(f=>{if(cbActive(f)&&f.fx.webbed)L.push(f.name+' is stuck in a web')});
    if(!L.length)return t;return t?t+'; '+L.join('; '):'SPELLS (tracked by the app; describe them, never change them): '+L.join('; ')};
})();
