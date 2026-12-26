/* ===================== BATTLE LOG (V34) =====================
   A second view next to the Chat log on the combat screen. It only WRITES DOWN what the combat code already logged
   (the same lines the Chat log shows) and the real damage numbers; it never changes a rule, a roll or the Chat log. */

/* ---------- 1. the record (saved with the campaign as c.blog) ---------- */
const BL_PAST_MAX=5,BL_ENT_MAX=120;
function blEnsure(c){return c.blog||(c.blog={cn:0,n:0,cur:null,past:[],tab:'chat',seenB:0,seenC:0})}
function blNewCombat(c){
  const b=blEnsure(c);b.n++;
  const loc=String(c.state&&c.state.loc||'').trim();
  return {n:b.n,title:'Combat '+b.n+(loc?', '+loc.charAt(0).toUpperCase()+loc.slice(1):''),ents:[],sum:{r:0,d:0,t:0,f:[]}};
}
function blTurnOf(c){
  const cb=c.combat;if(!cb)return {r:0,t:''};
  if(cb.cur==='pc')return {r:cb.round||1,t:'You'};
  const f=cb.cur&&cbFoe(c,cb.cur);
  return {r:cb.round||1,t:f?f.name:'Enemy'};
}
const BL_KINDS={
  init:{ico:'rs_bolt',n:'Initiative'},atk:{ico:'sword',n:'Attack'},spell:{ico:'spark',n:'Spell'},heal:{ico:'rs_plus',n:'Healing'},
  save:{ico:'shield',n:'Saving throw'},move:{ico:'rs_boot',n:'Movement'},react:{ico:'rs_hand',n:'Reaction'},death:{ico:'rs_minus',n:'Death save'},
  act:{ico:'rs_dash',n:'Action'},fx:{ico:'info',n:'Effect'},xp:{ico:'hero',n:'Experience'}
};
function blKindOf(t){
  if(/^Initiative:/.test(t))return 'init';
  if(/death saving throw/.test(t))return 'death';
  if(/Opportunity attack|opportunity attack/.test(t))return 'react';
  if(/^You cast (Shield|Hellish Rebuke)/.test(t))return 'react';
  if(/ attacks you with |^You attack |^Off-hand attack |^Martial Arts bonus strike /.test(t))return 'atk';
  if(/^Second Wind|Potion of Healing|^Lay on Hands|^Heroism: you gain/.test(t))return 'heal';
  if(/^You cast /.test(t))return /→ \+\d+ HP/.test(t)?'heal':/ (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) save:/.test(t)?'save':'spell';
  if(/^(You RAGE|Your Rage|You Dash|You Disengage|You take the Dodge|You use your)/.test(t))return 'act';
  if(/saving throw|(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) (save|check)|: (Str|Dex|Con|Int|Wis|Cha) save/i.test(t))return 'save';
  if(/^You move|moves from|^You stand up|stands up| falls \d+ ft| drops \d+ ft|flees the fight|surrenders/.test(t))return 'move';
  return 'act';
}
function blFxKey(c,t){ /* which status effect a "begins / ends" line is about (so it can use the same badge and colour) */
  let rest=t,foe=null;
  if(c.combat)c.combat.foes.forEach(f=>{if(t.indexOf(f.name+': ')===0){foe=f;rest=t.slice(f.name.length+2)}});
  let best=null,len=0;
  Object.keys(EFX).forEach(k=>{let nm='';try{nm=fxName(k,c)}catch(e){nm=EFX[k].n||''}
    if(nm&&rest.indexOf(nm+' ')===0&&nm.length>len){best=k;len=nm.length}});
  return {fk:best,foe:!!foe};
}
function blWho(t,k,tn){
  if(k==='init'||k==='xp')return 'sys';
  if(/^Opportunity attack!/.test(t))return 'foe';
  if(/^(You|Your)\b|^Second Wind|^Lay on Hands|^Heroism/.test(t))return 'you';
  return tn==='You'?'you':'foe';
}
function blCur(c){
  const b=blEnsure(c);
  if(b.cur&&c.combat&&c.combat.bid!==b.cur.n)blClose(c,'ended',null);
  if(!b.cur){b.cur=blNewCombat(c)}
  if(c.combat&&c.combat.bid==null)c.combat.bid=b.cur.n;
  return b.cur;
}
function blPush(c,cur,e){
  cur.ents.push(e);if(cur.ents.length>BL_ENT_MAX)cur.ents.shift();
}
function blClose(c,why,text){
  const b=c.blog;if(!b||!b.cur)return;const cur=b.cur;
  cur.why=why;
  b.past.push(cur);while(b.past.length>BL_PAST_MAX)b.past.shift();
  b.cur=null;
}
function blRecord(role,text,extra){
  const c=DM.cur;if(!c)return;
  const L=c.log,le=L[L.length-1];if(!le)return;
  text=String(text||'');
  if(role==='sys'&&/^(Combat over|Your character has died)/.test(text)){
    const b=c.blog;if(!b||!b.cur)return;
    const cur=b.cur,tn=blTurnOf(c);le.bn=++b.cn;
    if(/^Combat over/.test(text)){
      const why=(text.match(/^Combat over \(([^)]*)\)/)||[])[1]||'over';
      const m=text.match(/\+(\d+) XP \(total (\d+) XP\)/);
      blPush(c,cur,{b:le.bn,k:'xp',r:-1,t:'',w:'sys',x:text});
      cur.xp=m?+m[1]:0;cur.tot=m?+m[2]:null;blClose(c,why);
    }else{
      blPush(c,cur,{b:le.bn,k:'death',r:-1,t:'',w:'you',x:'Your character has died.'});blClose(c,'you died');
    }
    return;
  }
  if(!c.combat)return;
  const cur=blCur(c),b=c.blog;le.bn=++b.cn;
  const isFx=!!(extra&&extra.fx);
  if(role!=='roll'&&!isFx)return;
  const tn=blTurnOf(c);let k=isFx?'fx':blKindOf(text);
  const e={b:le.bn,k,r:k==='init'?0:tn.r,t:k==='init'?'':tn.t,w:'',x:text};
  if(isFx){
    const fx=blFxKey(c,text);e.f=fx.fk||'';e.w=fx.foe?'foe':'you';
    const dk=EFX[e.f];
    if(/ begins/.test(text)&&(e.w==='foe'||(dk&&dk.k==='help'))){const nm=text.replace(/ begins.*$/,'').replace(/ \(.*$/,'');if(cur.sum.f.indexOf(nm)<0)cur.sum.f.push(nm)}
  }else e.w=blWho(text,k,tn.t);
  if(tn.r>cur.sum.r)cur.sum.r=tn.r;
  blPush(c,cur,e);
}
(function(){const base=dmLog;dmLog=function(role,text,extra){const r=base.apply(this,arguments);try{blRecord(role,text,extra)}catch(e){}return r}})();
/* the real damage numbers, read from what the rules code actually applied (nothing is changed) */
(function(){
  const bf=cbFoeDamage;cbFoeDamage=function(c,f,n,type,opt){
    const h=f.hp,M=MON[f.key]||{};let a=n;if(M.imm&&M.imm.includes(type))a=0;else if(M.vuln&&M.vuln.includes(type))a=n*2;
    const r=bf.apply(this,arguments);
    try{if(a>0&&c.combat)blCur(c).sum.d+=f.hp>0?Math.max(0,h-f.hp):a}catch(e){}return r};
  const bp=cbPcDamage;cbPcDamage=function(c,n,type,crit){
    const st=c.state,cb=c.combat,skip=st.death.dead||st.hp===0;let a=n;
    if(cb&&cb.fx.rage&&['bludgeoning','piercing','slashing'].includes(type))a=Math.floor(n/2);
    const r=bp.apply(this,arguments);
    try{if(a>0&&!skip&&cb)blCur(c).sum.t+=a}catch(e){}return r};
})();

/* ---------- 2. text for one line and its breakdown ---------- */
function blShort(e){
  const t=e.x;
  if(e.k==='fx')return esc(t.replace(/\.$/,''));
  if(e.k==='xp'){const m=t.match(/^Combat over \(([^)]*)\)/),xp=t.match(/\+(\d+) XP \(total (\d+) XP\)/);return esc(cap(m?m[1]:'Combat over')+'. ')+(xp?'<b>+'+xp[1]+'</b>'+esc(' XP (total '+xp[2]+')'):'')}
  let h=pxCbShort(t);
  const half=t.match(/halved by Rage to (\d+)/);
  if(half)h=h.replace(/, (\d+) (\w+) damage/,(m,a,ty)=>', '+a+' '+ty+' damage, halved to <b>'+half[1]+'</b> by Rage');
  return h;
}
function blRoll(s,orig){ /* "d20 [8] +1" -> "d20 8, +1" */
  let x=pxCbDice(s).replace(/^(\S+(?: \((?:advantage|disadvantage)\))?) ([+-]\d+)$/,'$1, $2');
  return 'd20 '+x;
}
function blRest(s){
  s=String(s||'');const out=[];
  s=s.replace(/\(halved by Rage to \d+\)/g,' ');
  s=s.replace(/\(([^()]*)\)/g,(m,x)=>{out.push(x.replace(/^you: /,'You: '));return ' '});
  s=s.replace(/→/g,' ').replace(/\s+/g,' ').trim();
  if(s)s.split(/(?<=[.!])\s+/).forEach(x=>{if(x)out.push(x)});
  return out.map(x=>String(x).trim().replace(/\.+$/,'')).filter(Boolean).map(x=>x+(/[!]$/.test(x)?'':'.'));
}
function blModLabel(c,n){ /* names the ability only when exactly one of Strength / Dexterity matches the number */
  try{const s=cbMod(c,'str'),d=cbMod(c,'dex');if(n===s&&n!==d)return 'Str';if(n===d&&n!==s)return 'Dex'}catch(e){}return '';
}
function blDmgSentence(txt,onYou){
  /* "Damage 1d12 [6] + Rage 2 = 7 slashing (halved ...) rest" */
  const m=String(txt).match(/Damage (.*?) = (\d+) (\w+)(.*)$/);if(!m)return null;
  const dterm=x=>x.replace(/(\d*)d(\d+)\s*\[([\d,\s]+)\]/g,(mm,n,d,v)=>(+n>1?n:'')+'d'+d+' '+v.split(',').map(y=>y.trim()).filter(Boolean).join(' + '));
  const c=DM.cur;
  const expr=m[1].split(' + ').map((tk,i)=>{
    tk=tk.trim();
    if(/\d*d\d+\s*\[/.test(tk))return dterm(tk).replace(/^(Sneak Attack|Hex|[A-Za-z ]+?) (?=\d*d\d)/,'$1 ');
    if(/^\d+$/.test(tk)){const lab=onYou&&c?blModLabel(c,+tk):'';return (lab?lab+' ':'')+'+'+tk}
    const q=tk.match(/^([A-Za-z][A-Za-z ]*?) (\d+)$/);return q?q[1]+' +'+q[2]:tk;
  }).join(', ');
  const hv=m[4].match(/halved by Rage to (\d+)/);
  let s='Damage: '+expr+' = '+m[2]+' '+m[3];
  if(hv)s+=', halved by Rage resistance = '+hv[1];
  return {s:s+'.',rest:blRest(m[4])};
}
function blBreak(e){
  const t=e.x;let m,L=[];
  const p=x=>'<p>'+x+'</p>';
  const res=r=>/CRITICAL/.test(r)?'critical hit':/natural 1/.test(r)?'natural 1, miss':/would HIT/.test(r)?'it would hit':/HIT/.test(r)?'hit':/MISS/.test(r)?'miss':'';
  const adv=x=>{const a=x.match(/with (advantage|disadvantage)(?: \(([^)]*)\))?/);return a?cap(a[1])+(a[2]?': '+a[2]:'')+'.':''};
  if((m=t.match(/^(You attack|Off-hand attack|Martial Arts bonus strike) (.+?) with (.+?): (.+?) = (\d+) vs AC (\d+)(?: \(([^)]*)\))? → (.*)$/))){
    L.push(p('<b>'+esc(m[3])+'</b>: '+esc(blRoll(m[4])+' = '+m[5]+' vs AC '+m[6]+(m[7]?' ('+m[7]+')':'')+', '+res(m[8])+'.')));
    if(adv(m[4]))L.push(p(esc(adv(m[4]))));
    const d=blDmgSentence(m[8],true);if(d){L.push(p(esc(d.s)));d.rest.forEach(x=>L.push(p(esc(x))))}
    else blRest(m[8].replace(/^(CRITICAL HIT!|HIT\.|MISS\.?|natural 1, MISS\.?)\s*/,'')).forEach(x=>L.push(p(esc(x))));
    return L.join('');
  }
  if((m=t.match(/^(.+?) attacks you with (.+?): (.+?) = (\d+) vs your AC (\d+)(?: \(([^)]*)\))? → (.*)$/))){
    L.push(p('<b>'+esc(m[1]+', '+m[2])+'</b>: '+esc(blRoll(m[3])+' = '+m[4]+' vs your AC '+m[5]+(m[6]?' ('+m[6]+')':'')+', '+res(m[7])+'.')));
    if(adv(m[3]))L.push(p(esc(adv(m[3]))));
    const d=blDmgSentence(m[7]);if(d){L.push(p(esc(d.s)));d.rest.forEach(x=>L.push(p(esc(x))))}
    else blRest(m[7].replace(/^(CRITICAL HIT!|HIT\.|MISS\.?|natural 1, MISS\.?)\s*/,'')).forEach(x=>L.push(p(esc(x))));
    return L.join('');
  }
  if(e.k==='fx'){
    const d=EFX[e.f];L.push(p(esc(t)));
    if(d&&d.sum)L.push(p(esc(d.sum)));
    return L.join('');
  }
  if(e.k==='init'){
    const mm=t.match(/^Initiative: (.*?)\. Turn order: (.*)$/);
    if(mm){return p(esc(mm[1].replace(/\(d20 \[(\d+)\] ([+-]\d+)\)/g,'(d20 $1, $2)').replace(/\(d20 with [^)]*\) \[[^\]]*\],? (?:keeps|kept) (\d+) ([+-]\d+)\)/g,'(d20 $1, $2)')))+p('<b>Order:</b> '+esc(mm[2]))}
  }
  /* everything else: the same sentence the game logged, with the dice written plainly */
  const clean=pxCbDice(t).replace(/(?<![\w.])(\d+) ([+-]\d+) = (\d+) vs (DC)/g,'d20 $1, $2 = $3 vs $4').replace(/\s*→\s*(SUCCESS|FAIL\w*|HIT|MISS)/g,(m,w)=>', '+w.toLowerCase()).replace(/\s*→\s*/g,', ').replace(/\s+/g,' ');
  const parts=clean.split(/(?<=[.!])\s+/).filter(Boolean);
  return parts.map(x=>p(esc(x))).join('');
}

/* ---------- 3. one line, groups, the whole list ---------- */
function blEntryHTML(e,open){
  const kd=BL_KINDS[e.k]||BL_KINDS.act;
  let ico;
  if(e.k==='fx'){const d=EFX[e.f];ico='<i class="pxfxb fk-'+(d?d.k:'cond')+'" aria-hidden="true">'+pxIco(d?d.ico:'info')+'</i>'}
  else ico='<span class="pxbi" aria-hidden="true">'+pxIco(kd.ico)+'</span>';
  const o=!!open;
  return '<div class="pxbe k-'+e.k+' w-'+(e.w||'sys')+(o?' open':'')+'" data-bn="'+e.b+'">'+
    '<button type="button" class="pxbeb" data-act="popxbe" data-b="'+e.b+'" aria-expanded="'+o+'">'+ico+'<span class="pxbt"><span class="sr">'+kd.n+': </span>'+blShort(e)+'</span><span class="pxchev" aria-hidden="true">'+pxIco('right')+'</span></button>'+
    '<div class="pxbd"'+(o?'':' hidden')+'>'+(o?blBreak(e):'')+'</div></div>';
}
function blPass(e,f){return f==='all'||(f==='fx'?e.k==='fx':e.w===f)}
function blGroupsHTML(ents,flt,openMap){
  let out='',last=null;
  ents.filter(e=>blPass(e,flt||'all')).forEach(e=>{
    const key=e.r+'|'+e.t;
    if(key!==last){last=key;out+='<div class="pxbh" role="heading" aria-level="3">'+esc(e.r<0?'End of combat':e.r===0?'Start of combat':'Round '+e.r+' · '+e.t)+'</div>'}
    out+=blEntryHTML(e,!!(openMap&&openMap[e.b]));
  });
  return out;
}
function blSumText(p){
  const s=p.sum||{r:0,d:0,t:0,f:[]},w=p.why;
  const head=!w||w==='ended'?'Combat ended':({victory:'Victory','you escaped':'You escaped','the fight ended peacefully':'Peaceful end','you were knocked out':'You were knocked out','you died':'You died'}[w]||cap(w));
  const fx=s.f.length?'effects used: '+s.f.slice(0,4).join(', ')+(s.f.length>4?' +'+(s.f.length-4)+' more':''):'no effects used';
  return head+' · '+s.r+' round'+(s.r===1?'':'s')+' · you dealt '+s.d+' damage · you took '+s.t+' damage · '+fx+(p.xp!=null?' · +'+p.xp+' XP':'');
}
function blBound(c,upto){
  const L=c.log;if(upto>=L.length)return (c.blog&&c.blog.cn)||0;
  for(let i=Math.min(upto,L.length)-1;i>=0;i--)if(L[i].bn)return L[i].bn;
  return 0;
}
function blVisible(c,upto){
  const b=c.blog;if(!b||!b.cur)return [];const B=blBound(c,upto);
  return b.cur.ents.filter(e=>e.b<=B);
}
function blTabs(c,upto,tab){
  const b=blEnsure(c),B=blBound(c,upto);
  const newB=tab!=='battle'&&blVisible(c,upto).some(e=>e.b>b.seenB);
  const newC=tab!=='chat'&&B>b.seenC;
  const dot=(on,what)=>on?'<i class="pxbdot" aria-hidden="true"></i><span class="sr"> (new '+what+')</span>':'';
  return '<div class="pxbtabs" role="group" aria-label="Log view">'+
    '<button type="button" class="pxbtab'+(tab==='chat'?' on':'')+'" data-act="popxbtab" data-v="chat" aria-pressed="'+(tab==='chat')+'">Chat'+dot(newC,'messages')+'</button>'+
    '<button type="button" class="pxbtab'+(tab==='battle'?' on':'')+'" data-act="popxbtab" data-v="battle" aria-pressed="'+(tab==='battle')+'">Battle'+dot(newB,'battle entries')+'</button></div>';
}
(function(){
  const base=pxCbLogHTML;
  pxCbLogHTML=function(c,upto,card){
    const b=blEnsure(c),tab=b.tab==='battle'?'battle':'chat';
    if(tab==='chat'){
      const h=base.apply(this,arguments);
      return h.replace('<span class="pxcbtt">Log</span>',blTabs(c,upto,'chat'));
    }
    const ents=blVisible(c,upto);
    const open=VIS.blOpen||(VIS.blOpen={});
    const body=ents.length?blGroupsHTML(ents,'all',open):'<p class="pxblempty">Nothing has happened yet. Each roll, move and effect in this fight shows up here.</p>';
    const tools='<div class="pxcbtools">'+blTabs(c,upto,'battle')+
      '<button type="button" class="pxtiny" data-act="popxbfull" aria-haspopup="dialog">'+pxIco('rs_expand')+'<span>Full battle log</span></button></div>';
    return '<section class="narr pxcblog pxbl'+(card?' hascard':'')+'" aria-label="Battle log">'+tools+'<div class="dmlog pxbllist" id="dmlog" role="log" aria-live="polite">'+body+'</div>'+(card||'')+
      '<button type="button" class="pxnewpill" data-act="popxbottom" hidden>'+pxIco('down')+'<span>New entry</span></button><button type="button" class="pxtobottom" data-act="popxbottom" aria-label="Scroll to the newest entry" title="Newest entry" hidden>'+pxIco('down')+'</button></section>';
  };
})();

/* ---------- 4. the full battle log sheet ---------- */
function blSecHTML(c,p,isCur,F){
  const open=F.open[p.n]!=null?F.open[p.n]:isCur;
  const ents=p.ents.filter(e=>isCur?e.b<=blBound(c,(pxCbRevCur()?pxCbRevCur().groups[pxCbRevCur().k].to:c.log.length)):true);
  const body=open?(blGroupsHTML(ents,F.f,VIS.blOpen||(VIS.blOpen={}))||'<p class="pxblempty">Nothing here for this filter.</p>')+(isCur?'':'<p class="pxbsum" role="note">'+esc(blSumText(p))+'</p>'):'';
  return '<section class="pxbsec'+(open?' open':'')+'"><button type="button" class="pxbsech" data-act="popxbsec" data-n="'+p.n+'" aria-expanded="'+open+'"><span>'+esc(p.title)+(isCur?' (now)':'')+'</span><span class="pxchev" aria-hidden="true">'+pxIco('right')+'</span></button>'+
    '<div class="pxbsecb"'+(open?'':' hidden')+'>'+body+'</div></section>';
}
function blFullInner(c){
  const b=blEnsure(c),F=VIS.blF||(VIS.blF={f:'all',open:{}});
  const chips=[['all','All'],['you','Mine'],['foe','Enemies'],['fx','Effects']].map(x=>'<button type="button" class="pxtiny pxblchip" data-act="popxbflt" data-v="'+x[0]+'" aria-pressed="'+(F.f===x[0])+'"><span>'+x[1]+'</span></button>').join('');
  let h='<div class="pxblchips" role="group" aria-label="Show">'+chips+'</div>';
  b.past.forEach(p=>{h+=blSecHTML(c,p,false,F)});
  if(b.cur)h+=blSecHTML(c,b.cur,true,F);
  else if(!b.past.length)h+='<p class="pxblempty">No battles yet.</p>';
  return h;
}
function blFull(c){
  VIS.blF={f:'all',open:{}};
  const el=popOpen({title:'Full battle log',body:'<div class="pxcalm pxcb pxcbfull pxblfull" id="pxblfull">'+blFullInner(c)+'</div>',foot:'',cls:'pxvpop pxcbfullpop'});
  const b=el.querySelector('.ddbody');if(b)b.scrollTop=b.scrollHeight;
}
function blFullRefresh(c){
  const w=document.getElementById('pxblfull'),b=document.getElementById('ddbody');if(!w)return;
  const top=b?b.scrollTop:0;w.innerHTML=blFullInner(c);if(b)b.scrollTop=top;
}

/* ---------- 5. actions ---------- */
function blFind(c,bn){
  const b=c.blog;if(!b)return null;
  const all=(b.cur?[b.cur]:[]).concat(b.past);
  for(const p of all){const e=p.ents.find(x=>x.b===bn);if(e)return e}
  return null;
}
(function(){
  const base=pxsAct;
  pxsAct=function(a,ds){
    const c=DM.cur;
    if(c&&c.combat){
      if(a==='popxbtab'){
        const b=blEnsure(c),v=ds.v==='battle'?'battle':'chat';
        if(b.tab!==v){b.tab=v;VIS.forceBottom=true;VIS.follow=false;VIS.pill=false;VIS.logTop=0;try{dmSave()}catch(e){}render(false)}
        return;
      }
      if(a==='popxbfull'){blFull(c);return}
      if(a==='popxbflt'){const F=VIS.blF||(VIS.blF={f:'all',open:{}});F.f=['all','you','foe','fx'].indexOf(ds.v)>=0?ds.v:'all';blFullRefresh(c);return}
      if(a==='popxbsec'){const F=VIS.blF||(VIS.blF={f:'all',open:{}}),n=+ds.n,b=blEnsure(c),isCur=b.cur&&b.cur.n===n;F.open[n]=!(F.open[n]!=null?F.open[n]:isCur);blFullRefresh(c);return}
      if(a==='popxbe'){
        const bn=+ds.b,e=blFind(c,bn);if(!e)return;
        const o=VIS.blOpen||(VIS.blOpen={});o[bn]=!o[bn];
        [].forEach.call(document.querySelectorAll('.pxbe[data-bn="'+bn+'"]'),el=>{
          el.classList.toggle('open',!!o[bn]);
          const btn=el.querySelector('.pxbeb'),d=el.querySelector('.pxbd');
          if(btn)btn.setAttribute('aria-expanded',o[bn]?'true':'false');
          if(d){if(o[bn]&&!d.innerHTML)d.innerHTML=blBreak(e);d.hidden=!o[bn]}
        });
        const l=document.getElementById('dmlog');if(l&&typeof pxPillUpdate==='function'){VIS.follow=false;pxPillUpdate()}
        return;
      }
    }
    return base.apply(this,arguments);
  };
})();
/* after every render: remember what has been seen in the tab that is showing (this is what clears the dots) */
(function(){
  const base=dmAfterRender;
  dmAfterRender=function(){
    const r=base.apply(this,arguments);
    try{
      const c=DM.cur;
      if(c&&c.combat&&document.querySelector('.pxcb')){
        const b=blEnsure(c),rev=pxCbRevCur(),upto=rev?rev.groups[rev.k].to:c.log.length,B=blBound(c,upto);
        if(document.querySelector('.pxcblog.pxbl')){const v=blVisible(c,upto);if(v.length)b.seenB=Math.max(b.seenB,v[v.length-1].b)}
        else if(document.querySelector('.pxcblog'))b.seenC=Math.max(b.seenC,B);
      }
    }catch(e){}
    return r;
  };
})();
