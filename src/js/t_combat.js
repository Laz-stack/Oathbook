/* ===== CALM COMBAT SCREEN (revamp step 2D) =====
   Look, layout and structure only. Every button still runs the same combat action as before
   (cb, cbpick, cbgo, cbyes, cbno, cbsimple, mapcell, visobj, cbar, dmstop, dmretry ...).
   Rules, dice, enemy AI, map logic and saved data live in k2_combat.js, k3_cui.js and k4_map.js and are not touched.
   The enemy-turn replay only shows lines and positions the app already worked out, one enemy at a time. */

/* ---------- more 9 x 9 pixel icons ---------- */
Object.assign(PX_ICO,{
  rs_bolt:['.....##..','....##...','...##....','..#####..','....##...','...##....','..##.....','.##......','.........'],
  rs_boot:['..###....','..###....','..###....','..###....','..###....','..######.','.########','.########','.........'],
  rs_hand:['...#.#...','..#.#.#..','..#.#.#.#','..#####.#','..#######','.########','.#######.','..######.','...####..'],
  rs_end:['.#.......','.#######.','.#######.','.######..','.#######.','.#.......','.#.......','.#.......','###......'],
  rs_dash:['.........','..######.','.........','#######..','.........','...######','.........','.#####...','.........'],
  rs_away:['....#....','...###...','..#.#.#..','....#....','....#....','.#.....#.','#.......#','#.......#','.........'],
  rs_dots:['.........','.........','.........','.........','##.##.##.','##.##.##.','.........','.........','.........'],
  rs_target:['....#....','..#####..','.#..#..#.','.#.....#.','###.#.###','.#.....#.','.#..#..#.','..#####..','....#....'],
  rs_plus:['.........','....#....','....#....','....#....','#########','....#....','....#....','....#....','.........'],
  rs_minus:['.........','.........','.........','.........','#########','.........','.........','.........','.........'],
  rs_expand:['#####....','#........','#........','#........','#...#...#','........#','........#','........#','....#####'],
  rs_key:['.........','.###.....','#...#....','#...######','#...#..#.','.###...#.','.........','.........','.........']
});

/* ---------- remembered choices ---------- */
const PX_FS=[['slow','Slow'],['normal','Normal'],['fast','Fast']],PX_FS_MS={slow:1800,normal:1100,fast:550};
VIS.foeSpeed=PX_FS.some(o=>o[0]===pxGet('oathbook.foespeed',''))?pxGet('oathbook.foespeed',''):'normal';
VIS.cbarCollapsed=pxGet('oathbook.cbar','open')==='closed';
VIS.cbMarks=[];VIS.cbRev=null;VIS.mz={s:1,x:0,y:0};VIS.mzMap=null;VIS.oaAsk=null;VIS.cbmsg='';
function pxCbWide(){try{return !!(window.matchMedia&&window.matchMedia('(orientation:landscape) and (min-width:640px)').matches)}catch(e){return false}}
function pxCbPhone(){return window.innerWidth<600&&!pxCbWide()}
function pxPaceOn(){return !!(VIS.anim&&!visReduced())}

/* ---------- pixel tiles for the battle map, drawn with code (no images, no randomness) ---------- */
const PX_TILE_PAL={
  cave:{a:'#3b3450',b:'#342e47',c:'#443c5c',d:'#4c4466',w1:'#1d1829',w2:'#2a2339',w3:'#3a3150',w4:'#16121f'},
  forest:{a:'#2c3a35',b:'#27332f',c:'#33443c',d:'#3f5547',w1:'#1f1d27',w2:'#2c2a36',w3:'#3a3746',w4:'#17151d'},
  tavern:{a:'#4a3b37',b:'#42342f',c:'#382b28',d:'#55443e',w1:'#241b22',w2:'#3a2b30',w3:'#4b3940',w4:'#1a1318'},
  dungeon:{a:'#363244',b:'#302c3d',c:'#262231',d:'#3f3a50',w1:'#1c1826',w2:'#2b2638',w3:'#3a344b',w4:'#14111b'},
  street:{a:'#3a3a48',b:'#323240',c:'#292935',d:'#46465a',w1:'#1e1c28',w2:'#2d2a3a',w3:'#3c384c',w4:'#16141e'},
  open:{a:'#383a33',b:'#32342e',c:'#2b2e29',d:'#44473d',w1:'#1f1d25',w2:'#2d2b34',w3:'#3b3843',w4:'#17151b'}
};
const PX_TILE_ART={
  floor:{cave:['aaaabaaa','abaaaaca','aaacaaaa','aaaaaaba','caaaaaaa','aaabaaaa','aaaaacaa','abaaaaaa'],
         forest:['aaabaaaa','aadaaaba','aaaaaaaa','abaaadaa','aaaaaaaa','aadaabaa','aaaaaaaa','baaaaada'],
         tavern:['aaaaaaac','aaaaaaac','ddaaaaac','aaaaaaac','cccccccc','aaacaaaa','aaacaadd','aaacaaaa'],
         dungeon:['aaaacaaa','abaacaaa','aaaacaba','cccccccc','acaaaaaa','acaabaaa','acaaaaab','cccccccc'],
         street:['abbacabb','abbacabb','aaaacaaa','cccccccc','bacabbab','bacabbab','aacaaaaa','cccccccc'],
         open:['aaaaaaba','abaaaaaa','aaaacaaa','aaaaaaaa','aaabaaaa','aaaaaaca','acaaaaaa','aaaaabaa']},
  wall:{cave:['wwvwwwww','wvvvwwvw','wwwwwvvw','wwxwwwww','wwwwwwww','wvwwwxww','wwwwwwww','wwwwvwww'],
        brick:['vvvvvvvv','wwwxwwww','wwwxwwww','xxxxxxxx','wxwwwwxw','wxwwwwxw','xxxxxxxx','wwwxwwww']},
  diff:['........','.ss...s.','.sS.....','......sS','..s.....','.sS..s..','.....sS.','s.......'],
  obj:{L:['............','............','............','............','hhhhhhhhhhhh','gggkgggkgggk','ggkgggkgggkg','kkkkkkkkkkkk','............','............','............','............'],
       P:['............','....hhhh....','...hgggggk..','..hgggggggk.','..hgggggggk.','..ggggggggk.','..ggggggggk.','..gggggggkk.','...ggggkkk..','....kkkk....','............','............'],
       B:['............','....bbbb....','...bnnnnb...','..bnbbbbnb..','..bbnnnnbb..','..bnbbbbnb..','..bbnnnnbb..','..bnbbbbnb..','...bnnnnb...','....bbbb....','............','............'],
       C:['............','.kkkkkkkkkk.','.knnnnnnnnk.','.kbnbbbbnbk.','.kbbnbbnbbk.','.kbbbnnbbbk.','.kbbbnnbbbk.','.kbbnbbnbbk.','.kbnbbbbnbk.','.knnnnnnnnk.','.kkkkkkkkkk.','............'],
       T:['....tttt....','..tttuuttt..','.ttuuuttttt.','.tuuuttttvt.','ttuutttttvtt','tttttttvvttt','tttttttttvtt','.ttvtttvvtt.','.tttvvtttt..','..ttttttt...','....tttt....','............']}
};
const PX_OBJ_PAL={h:'#9b93ad',g:'#7a7290',k:'#4d4660',b:'#7a5236',n:'#4e331f',t:'#3f6a4f',u:'#5f8f6c',v:'#2c4a38'};
function pxSvgArt(rows,pal,w,h){
  let r='';rows.forEach((row,y)=>{let x=0;while(x<row.length){const ch=row[x];if(!pal[ch]){x++;continue}let n=1;while(row[x+n]===ch)n++;r+='<rect x="'+x+'" y="'+y+'" width="'+n+'" height="1" fill="'+pal[ch]+'"/>';x+=n}});
  return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" shape-rendering="crispEdges">'+r+'</svg>')+'")';
}
function pxTileCSS(){
  let css='';
  Object.keys(PX_TILE_PAL).forEach(k=>{
    const P=PX_TILE_PAL[k],fp={a:P.a,b:P.b,c:P.c,d:P.d},floor=pxSvgArt(PX_TILE_ART.floor[k],fp,8,8);
    const wp={w:'#1a1624',v:'#2c263a',x:'#0c0a12'},wall=pxSvgArt(k==='cave'||k==='forest'||k==='open'?PX_TILE_ART.wall.cave:PX_TILE_ART.wall.brick,wp,8,8);
    const diff=pxSvgArt(PX_TILE_ART.diff,{s:'#7d7397',S:'#5c5474'},8,8);
    css+='.pxcb .bmap.k-'+k+' .mc{background:'+floor+' 0 0/100% 100%,'+P.a+'}';
    css+='.pxcb .bmap.k-'+k+' .mc.tdiff{background:'+diff+' 0 0/100% 100%,'+floor+' 0 0/100% 100%,'+P.a+'}';
    css+='.pxcb .bmap.k-'+k+' .mc.twall{background:'+wall+' 0 0/100% 100%,#1a1624}';
  });
  Object.keys(PX_TILE_ART.obj).forEach(o=>{css+='.pxcb .mc.ob'+o+' .og{background:'+pxSvgArt(PX_TILE_ART.obj[o],PX_OBJ_PAL,12,12)+' 50% 50%/100% 100% no-repeat}'});
  return css;
}
(function(){try{const s=document.createElement('style');s.id='pxtiles';s.textContent=pxTileCSS();document.head.appendChild(s)}catch(e){}})();

/* ---------- what the screen shows during the enemy-turn replay ---------- */
function pxCbSnap(c){
  const st=c.state,cb=c.combat;
  return {hp:st.hp,temp:st.temp,cond:st.cond.slice(),death:Object.assign({},st.death),react:cb.react,round:cb.round,
    pc:cb.map?{x:cb.map.pc.x,y:cb.map.pc.y}:null,foes:cb.foes.map(f=>({x:f.x,y:f.y,alt:f.alt,hp:f.hp,status:f.status,cond:f.cond.slice(),fx:Object.assign({},f.fx),dodge:f.dodge}))};
}
/* puts a snapshot on screen for one render and gives back a function that restores the real state */
function pxCbShow(c,s){
  const st=c.state,cb=c.combat,now=pxCbSnap(c),keep={cond:st.cond,death:st.death,foes:cb.foes.map(f=>({cond:f.cond,fx:f.fx}))};
  const put=(v,raw)=>{st.hp=v.hp;st.temp=v.temp;st.cond=raw?raw.cond:v.cond;st.death=raw?raw.death:v.death;cb.react=v.react;cb.round=v.round;
    if(cb.map&&v.pc){cb.map.pc.x=v.pc.x;cb.map.pc.y=v.pc.y}
    cb.foes.forEach((f,i)=>{const o=v.foes[i];if(!o)return;f.x=o.x;f.y=o.y;f.alt=o.alt;f.hp=o.hp;f.status=o.status;f.cond=raw?raw.foes[i].cond:o.cond;f.fx=raw?raw.foes[i].fx:o.fx;f.dodge=o.dodge})};
  put(s,null);
  return ()=>put(now,keep);
}
/* each enemy turn leaves a mark: where its lines start in the log and what the board looked like before it */
(function(){
  const base=cbFoeTurn;
  cbFoeTurn=function(c,f){
    try{if(c&&c.combat&&DM.cur===c)VIS.cbMarks.push({cid:c.id,i:c.log.length,id:f.id,name:f.name,snap:pxCbSnap(c)})}catch(e){}
    return base.apply(this,arguments);
  };
})();
function pxCbRevStart(c){
  const fresh=VIS.cbMarks.filter(m=>m.cid===c.id&&!m.used&&m.i<=c.log.length);
  VIS.cbMarks=[];
  if(!fresh.length||!pxPaceOn()||!c.combat)return;
  fresh.sort((a,b)=>a.i-b.i);
  const groups=fresh.map((m,k)=>({from:m.i,to:k+1<fresh.length?fresh[k+1].i:c.log.length,id:m.id,name:m.name,snap:m.snap}));
  /* the board after group k is the snapshot taken before group k+1 (the last group shows the real state) */
  VIS.cbRev={cid:c.id,groups,k:0,timer:null,len:c.log.length};
}
function pxCbRevCur(){const r=VIS.cbRev;return r&&DM.cur&&r.cid===DM.cur.id?r:null}
function pxCbRevStep(){
  const r=pxCbRevCur();if(!r)return;clearTimeout(r.timer);r.timer=null;
  if(r.k>=r.groups.length-1){VIS.cbRev=null}else r.k++;
  render(false);
}
function pxCbRevSkip(){const r=pxCbRevCur();if(r)clearTimeout(r.timer);VIS.cbRev=null;visFinish();render(false)}
function pxCurId(c){const r=pxCbRevCur();return r?r.groups[r.k].id:visCurId(c)}

/* ---------- 2. slim combat bar ---------- */
function pxCbEco(c,mini){
  const cb=c.combat,pc=cb.pc,left=cbMoveLeft(c),tot=cbSpeed(c)+pc.dash,obj=VIS.objFor===pc;
  const t=(k,ico,label,on,sub,tip)=>'<span class="eco2 e-'+k+' '+(on?'on':'used')+'" role="img" aria-label="'+esc(tip+': '+(on?sub:'used'))+'" title="'+esc(tip)+'">'+pxIco(ico)+(mini?'':'<small>'+sub+'</small>')+'</span>';
  const o=mini?t('obj','rs_hand','Object',!obj,'Object','Free object interaction')
    :'<button type="button" class="eco2 e-obj '+(obj?'used':'on')+'" data-act="visobj" aria-pressed="'+obj+'" title="Free object interaction: one per turn, such as drawing a weapon. Tap to mark it used.">'+pxIco('rs_hand')+'<small>Object</small></button>';
  return '<div class="ecos2'+(mini?' mini':'')+'" role="group" aria-label="What you can still do this turn">'+
    t('act','sword','Action',!pc.act,'Action','Action: attack, cast a spell, dodge, dash, disengage, use an item')+
    t('bonus','rs_bolt','Bonus',!pc.bonus,'Bonus','Bonus action')+
    t('react','shield','Reaction',!cb.react,'Reaction','Reaction: used on enemy turns, comes back at the start of your turn')+
    t('move','rs_boot','Move',left>0,'<span class="pxnum">'+left+'/'+tot+'</span> ft','Movement left this turn')+o+'</div>';
}
function pxCbAv(c,id){
  const f=id==='pc'?null:cbFoe(c,id);
  if(!f)return '<span class="pxav me">'+portraitSVG(porFromCampaign(c),'head',c.character.name||'You')+'</span>';
  return '<span class="pxav foe">'+(monHasArt(f.key)?monsterSVG(f.key,f.name):'<b>'+esc(visTokInit(f.name))+'</b>')+'</span>';
}
function pxCbBar(c,curId){
  const cb=c.combat,me=curId==='pc',r=pxCbRevCur();
  const who=me?'Your turn':(cbFoe(c,curId)||{}).name?cbFoe(c,curId).name+'’s turn':'';
  const turn='<span class="turnnow'+(me?' me':'')+(r?' foe':'')+'"><span class="pxrnd">Round <span class="pxnum">'+Math.max(1,cb.round)+'</span></span><b>'+esc(who)+'</b></span>';
  if(VIS.cbarCollapsed)return '<div class="cbar collapsed pxcbar"><button type="button" class="cbhandle" data-act="cbar" aria-expanded="false" aria-label="Show the combat bar">'+turn+pxCbEco(c,true)+'<span class="pxchev" aria-hidden="true">'+pxIco('down')+'</span></button></div>';
  const chips=cb.order.map(o=>{
    const f=o.id==='pc'?null:cbFoe(c,o.id),cur=curId===o.id,hp=f?f.hp:c.state.hp,mx=f?f.max:c.state.hpMax,tg=f?visFoeTags(f):c.state.cond.map(cap);
    const name=o.id==='pc'?'You':f.name;
    return '<button type="button" class="cbo-c'+(cur?' cur':'')+(f&&!cbActive(f)?' out':'')+(o.id==='pc'?' me':'')+'" data-act="popxcbchip" data-k="'+o.id+'" aria-haspopup="dialog"'+(cur?' aria-current="true"':'')+' aria-label="'+esc(name+', '+(f&&!cbActive(f)?f.status:hp+' of '+mx+' hit points')+(typeof fxAria==='function'?fxAria(c,o.id):(tg.length?', '+tg.join(', '):''))+(cur?', acting now':'')+'. Show details')+'">'+
      pxCbAv(c,o.id)+'<span class="cn"><span class="nm">'+esc(name)+'</span>'+miniBar(hp,mx)+'</span>'+(typeof fxBadges==='function'?fxBadges(c,o.id):(tg.length?'<i class="pxcdot" aria-hidden="true"></i>':''))+'</button>';
  }).join('');
  return '<div class="cbar pxcbar" role="region" aria-label="Combat">'+turn+'<div class="cbo" role="group" aria-label="Turn order">'+chips+'</div>'+pxCbEco(c,false)+
    '<button type="button" class="cbhandle" data-act="cbar" aria-expanded="true" aria-label="Make the combat bar smaller" title="Make smaller"><span class="pxchev up" aria-hidden="true">'+pxIco('down')+'</span></button></div>';
}
function pxCbChipPop(c,id){
  const cb=c.combat;if(!cb)return;const f=id==='pc'?null:cbFoe(c,id),st=c.state,o=cb.order.find(x=>x.id===id);
  const row=(k,v)=>'<p><span class="k">'+k+'</span><b>'+v+'</b></p>';
  let body='<div class="pxscinfo pxcbinfo">';
  if(!f){
    const ch=c.character,cs=st.cond.map(cap).concat(st.exh?['Exhaustion '+st.exh]:[]);
    body+=row('Hit points','<span class="pxnum">'+st.hp+'/'+st.hpMax+'</span>'+(st.temp?' (+'+st.temp+' temporary)':''))+row('Armor Class','<span class="pxnum">'+cbAC(c)+'</span>')+row('Speed','<span class="pxnum">'+cbSpeed(c)+'</span> ft')+row('Initiative','<span class="pxnum">'+o.init+'</span>')+row('Conditions',cs.length?esc(cs.join(', ')):'None')+'</div>';
    body+='<h3 class="pxh3">Attacks</h3><ul class="pxlist">'+(ch.attacks||[]).map(a=>{const w=cbWeapon(c,a.name);return '<li><span>'+esc(a.name)+'</span><b>'+(w?sg(w.bonus)+' · '+esc(w.dice+' '+w.type):esc(a.damage||''))+'</b></li>'}).join('')+'</ul>';
  }else{
    const M=MON[f.key],tg=visFoeTags(f),d=cb.map&&f.x!=null&&f.status!=='fled'?mapD(c,'pc',f.id):null,cv=d!=null&&cbActive(f)?mapCover(c,'pc',f.id):null;
    body+=row('Hit points',cbActive(f)?'<span class="pxnum">'+f.hp+'/'+f.max+'</span>':esc(cap(f.status)))+row('Armor Class','<span class="pxnum">'+f.ac+'</span>')+
      row('Speed','<span class="pxnum">'+M.speed+'</span> ft'+(M.fly?', flies <span class="pxnum">'+M.fly+'</span> ft':''))+row('Initiative','<span class="pxnum">'+o.init+'</span>')+
      row('Conditions',tg.length?esc(tg.join(', ')):'None')+(f.alt?row('Height','<span class="pxnum">'+f.alt+'</span> ft up'):'')+
      (d!=null?row('Distance','<span class="pxnum">'+d+'</span> ft from you'):'')+(cv?row('Cover from you',esc(cap(cv.label))+(cv.bonus?' (+'+cv.bonus+' AC)':'')):'')+'</div>';
    body+='<h3 class="pxh3">Attacks</h3><ul class="pxlist">'+M.atk.map(a=>'<li><span>'+esc(a.n)+' <small>'+(a.r==='ranged'?'ranged'+(a.rng?' '+a.rng[0]+'/'+a.rng[1]+' ft':''):'melee, 5 ft')+'</small></span><b>'+sg(a.b)+' · '+esc(a.d+' '+a.t)+'</b></li>').join('')+'</ul>';
  }
  if(typeof fxListButtons==='function')body+='<h3 class="pxh3">Effects</h3>'+fxListButtons(c,id);
  const el=popOpen({title:f?f.name:(c.character.name||'You'),body:'<div class="ddtext">'+body+'</div>',foot:'',cls:'pxvpop'});el.dataset.autoclose='1';
}

/* ---------- 3. battle map ---------- */
function pxCbTargeting(c){
  const U=DM.cui||{};if(U.mode==='attack'||U.mode==='bonus')return true;
  if(U.mode==='spell'&&U.spell){const i=dmSpellInfo(U.spell);return ['atk','save','mark','missile'].includes(i.k)}
  return false;
}
function pxCbTok(c,id,curId,sel,tg){
  let h=visTokHTML(c,id,curId,sel);
  if(typeof fxBadges==='function'){const fb=fxBadges(c,id),gone=(VIS.fxPulse||{})[id+':-'];h=h.replace(/<\/span>$/,fb+'</span>');if(gone&&pxPaceOn())h=h.replace('class="tok ','class="tok pxpulse ')}
  if(tg)h=h.replace('class="tok ','class="tok '+tg+' ');
  if(tg==='nogo')h=h.replace(/<\/span>$/,'<em class="pxno" aria-hidden="true">'+pxIco('close')+'</em></span>');
  return h;
}
function pxCbCoverText(f,cv){return cv.lvl===0?'No cover':cv.lvl===3?'Total cover: cannot be targeted':cap(cv.label)+': +'+cv.bonus+' AC (AC '+(f.ac+cv.bonus)+')'}
function pxCbPos(M,x,y){return 'left:'+((x+.5)/M.w*100).toFixed(2)+'%;top:'+(y/M.h*100).toFixed(2)+'%'}
function pxCbMapHTML(c,curId){
  const cb=c.combat,M=cb.map,rev=pxCbRevCur(),my=visCanAct(c)&&!rev,U=DM.cui||{};
  if(VIS.mapMode==='move'&&!my)VIS.mapMode='';
  if(!my)VIS.oaAsk=null;
  const opt=VIS.mapMode==='move'?cbMapPcOptions(c):null;
  let sel=VIS.mapSel?cbFoe(c,VIS.mapSel):null;if(sel&&(sel.status==='fled'||sel.x==null)){VIS.mapSel=null;sel=null}
  const tgt=my&&pxCbTargeting(c);
  const tokAt={};
  cb.foes.forEach(f=>{if(f.status==='fled'||f.x==null)return;const k=f.y*M.w+f.x;if(f.status==='dead'&&tokAt[k])return;
    let tg='';if(tgt&&cbActive(f)){const n=cbMapTgtNote(c,f);tg=n.err?'nogo':((U.targets||[]).includes(f.id)?'picked':'cango')}
    tokAt[k]={h:pxCbTok(c,f.id,curId,sel,tg),fly:f.alt>0&&f.status==='active',name:f.name+(f.status!=='active'?' ('+f.status+')':'')+(f.alt?', '+f.alt+' ft up':'')+(typeof fxAria==='function'?fxAria(c,f.id):'')}});
  tokAt[M.pc.y*M.w+M.pc.x]={h:pxCbTok(c,'pc',curId,sel,''),name:'you'+(typeof fxAria==='function'?fxAria(c,'pc'):'')};
  let cells='';
  for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){
    const k=y*M.w+x,ch=M.g[k],o=opt&&opt[k],ob=MAP_OBJ[ch],t=tokAt[k];
    const cls='mc '+(ch==='#'?'twall':ch==='~'?'tdiff':ob?'tobj ob'+ch:'tfloor')+(o?' reach'+(o.prov.length?' prov':''):'')+(opt&&!o&&!t?' dim':'')+(t&&t.fly?' aloft':'')+((x*7+y*3)%3===0?' v1':'');
    const lab=mapName(x,y)+': '+(t?t.name+', ':'')+(ch==='#'?'wall':ch==='~'?'difficult terrain':ob?ob.n+' (blocks movement, gives cover)':'open ground')+(o?', move here for '+o.cost+' ft'+(o.prov.length?', provokes an opportunity attack from '+o.prov.join(', '):''):'');
    cells+='<button type="button" class="'+cls+'" data-act="mapcell" data-x="'+x+'" data-y="'+y+'" aria-label="'+esc(lab)+'">'+(ob?'<i class="og"></i>':'')+(t&&t.fly?'<i class="pxshadow" aria-hidden="true"></i>':'')+(t?t.h:'')+
      (o&&!t?'<small class="mcost" aria-hidden="true">'+o.cost+'</small>'+(o.prov.length?'<em class="pxprov" aria-hidden="true">!</em>':''):'')+'</button>';
  }
  /* floating notes on the map */
  let over='';
  if(sel&&!rev){const d=mapD(c,'pc',sel.id),cv=mapCover(c,'pc',sel.id);
    over+='<div class="pxtchip pxanch" data-ax="'+sel.x+'" data-ay="'+sel.y+'" role="status"><b>'+esc(sel.name)+'</b><span><span class="pxnum">'+d+'</span> ft'+(sel.alt?' · <span class="pxnum">'+sel.alt+'</span> ft up':'')+'</span><span>'+esc(pxCbCoverText(sel,cv))+'</span>'+
      '<button type="button" class="pxq2" data-act="popxcov" data-k="'+sel.id+'" aria-label="How cover was decided" title="How cover was decided">?</button></div>'}
  if(VIS.oaAsk&&my){const a=VIS.oaAsk,n=a.prov;
    over+='<div class="pxoapop pxanch" data-ax="'+a.x+'" data-ay="'+a.y+'" role="alertdialog" aria-labelledby="pxoat"><b id="pxoat">Opportunity attack</b><p>Moving to '+mapName(a.x,a.y)+' (<span class="pxnum">'+a.cost+'</span> ft) lets '+esc(n.join(' and '))+' attack you as you leave '+(n.length>1?'their':'its')+' reach.</p><p class="pxsmall">Disengage first to move safely.</p>'+
      '<div class="pxnbtns"><button type="button" class="btn primary" data-act="popxoago">Move anyway</button><button type="button" class="btn" data-act="popxoano">Cancel</button></div></div>'}
  if(cb.prompt&&cb.prompt.kind==='oa'&&!rev){const p=cb.prompt,f=cbFoe(c,p.foe),o=cbMapPcCanOA(c,f),w=o&&o.w;
    over+='<div class="pxoapop react pxanch" data-ax="'+f.x+'" data-ay="'+f.y+'" role="alertdialog" aria-labelledby="pxoar"><b id="pxoar">Opportunity attack?</b><p>'+esc(f.name)+(p.why==='flee'?' is fleeing and':' is')+' moving out of your reach.'+(w?' Attack it once with '+esc(w.name)+' (<span class="pxnum">'+sg(w.bonus)+'</span>, '+esc(w.dice+' '+w.type)+')? This uses your reaction.':'')+'</p>'+
      '<div class="pxnbtns"><button type="button" class="btn primary" data-act="cbyes"'+(w?'':' disabled')+'>Attack</button><button type="button" class="btn" data-act="cbno">Let it go</button></div></div>'}
  /* a short hint at the top of the map */
  let hint='';
  if(my&&opt){const prov=Object.values(opt).some(o=>o.prov.length);hint='Tap a blue square to move · <span class="pxnum">'+cbMoveLeft(c)+'</span> ft left'+(cb.pc.disengage?' · disengaged':prov?' · <em class="pxprov" aria-hidden="true">!</em> = opportunity attack':'')}
  else if(my&&tgt)hint='Tap an enemy to pick your target';
  else if(my&&!sel&&!VIS.oaAsk)hint='Tap your token to move, or an enemy for range and cover';
  else if(sel&&!rev)hint='Tap '+esc(sel.name)+' again to close';
  const tool=(act,ico,label,extra)=>'<button type="button" class="pxmt" data-act="'+act+'"'+(extra||'')+' aria-label="'+label+'" title="'+label+'">'+pxIco(ico)+'</button>';
  return '<div class="pxmapv" id="pxmapv"><div class="pxmapz" id="pxmapz"><div class="pxmapfit"><div class="bmap k-'+esc(M.kind)+(opt?' moving':'')+(tgt?' targeting':'')+'" role="group" aria-label="Battle map, '+M.w+' by '+M.h+' squares of 5 feet">'+cells+'</div></div></div>'+over+
    '</div><div class="pxmapstrip"><p class="pxmaphint">'+hint+'</p>'+
    '<div class="pxmtools" role="group" aria-label="Map view">'+(pxCbPhone()?'':tool('popxmapz','rs_plus','Zoom in',' data-k="in"')+tool('popxmapz','rs_minus','Zoom out',' data-k="out"'))+tool('popxmapz','rs_target','Center on me',' data-k="me"')+tool('popxmapkey','help','Map key and cover rules',' aria-haspopup="dialog"')+'</div></div>';
}
function pxCbCovPop(c,id){
  const f=c.combat&&cbFoe(c,id);if(!f||!c.combat.map)return;
  const d=mapD(c,'pc',f.id),cv=mapCover(c,'pc',f.id),back=mapCover(c,f.id,'pc');
  const ws=(c.character.attacks||[]).map(a=>{const w=cbWeapon(c,a.name),ex=w&&cbAtkEx(c,f,w);if(!w||!ex)return '';return '<li><span>'+esc(w.name)+'</span><b>'+(ex.err?'No: '+esc(ex.err.indexOf('total cover')>=0?'total cover':ex.err.indexOf('reaches only')>=0?'out of reach':'out of range'):'Yes'+(ex.dis.length?' (disadvantage: '+esc(ex.dis.join(', '))+')':''))+'</b></li>'}).join('');
  const body='<div class="pxscinfo"><p><span class="k">Distance</span><b><span class="pxnum">'+d+'</span> ft'+(f.alt?' (<span class="pxnum">'+f.alt+'</span> ft up)':'')+'</b></p><p><span class="k">Its cover from you</span><b>'+esc(pxCbCoverText(f,cv))+'</b></p><p><span class="k">Your cover from it</span><b>'+esc(cap(back.label))+'</b></p></div>'+
    (ws?'<h3 class="pxh3">Can you hit it?</h3><ul class="pxlist">'+ws+'</ul>':'')+
    '<h3 class="pxh3">How cover was decided</h3><p>'+esc('From the clearest corner of your square, '+cv.lines+' of the 4 lines to its square '+(cv.lines===1?'is':'are')+' blocked'+(cv.by&&cv.by.length?' (by '+cv.by.join(' and ')+')':'')+'. So it has '+cv.label+(cv.bonus?': +'+cv.bonus+' to its AC and Dexterity saves.':'.'))+'</p><p>'+esc(COVER_NOTE)+'</p>';
  const el=popOpen({title:'Cover: '+f.name,body:'<div class="ddtext">'+body+'</div>',foot:'',cls:'pxvpop'});el.dataset.autoclose='1';
}
function pxMapKeyPop(){
  const sw=(cls,t)=>'<li><span class="pxkey '+cls+'" aria-hidden="true"></span><span>'+t+'</span></li>';
  const body='<ul class="pxkeys">'+sw('kfloor','Open ground: 5 ft per square, diagonals too')+sw('kwall','Wall: blocks movement and sight')+sw('kdiff','Difficult terrain: 10 ft per square')+sw('kobj','Low wall, barrel, crate, pillar or tree: blocks movement and gives cover')+
    sw('kreach','Blue with a number: you can move here for that many feet')+sw('kprov','Dashed amber with !: moving here lets an enemy make an opportunity attack')+sw('kfly','Height tag and shadow: a flying creature')+'</ul><p>'+esc(COVER_NOTE)+'</p>';
  const el=popOpen({title:'Map key',body:'<div class="ddtext">'+body+'</div>',foot:'',cls:'pxvpop'});el.dataset.autoclose='1';
}

/* ---------- 5. combat log: one short line per roll, details in a popup ---------- */
function pxCbDice(s){
  return String(s)
    .replace(/(\d*)d(\d+) with (advantage|disadvantage)(?: \(([^)]*)\))? \[([\d,\s]+)\],? (?:keeps|kept) (\d+)/g,(m,n,d,mode,why,vals,k)=>k+' ('+mode+')')
    .replace(/(\d*)d(\d+)\s*\[([\d,\s]+)\]/g,(m,n,d,vals)=>vals.split(',').map(x=>x.trim()).filter(Boolean).join(' + '))
    .replace(/ \(rolled by the app\)/g,'');
}
function pxCbShort(t){
  t=String(t||'');let m;
  const res=r=>/CRITICAL/.test(r)?'critical hit':/natural 1/.test(r)?'natural 1, miss':/would HIT/.test(r)?'it would hit':/HIT/.test(r)?'hit':/MISS/.test(r)?'miss':'';
  const dmg=r=>{const d=r.match(/Damage [^=]*= (\d+) (\w+)/);return d?', '+d[1]+' '+d[2]+' damage':''};
  const tail=r=>{const x=[];if(/falls!/.test(r)){const f=r.match(/→ ([^.→]+ falls!)/);if(f)x.push(f[1])}
    const hp=r.match(/\((you: \d+\/\d+ HP|[^()]+ \d+\/\d+ HP)\)/);if(hp)x.push(hp[1].replace(/^you: /,'You: '));
    if(/drop to 0 HP/.test(r))x.push('You drop to 0 HP!');if(/knocked (\w+)/.test(r))x.push('You are knocked '+r.match(/knocked (\w+)/)[1]+'!');
    if(/you die/i.test(r))x.push('You die.');else if(/death save failure/.test(r)){const f=r.match(/(two|one) (?:death save )?failures?/);if(f)x.push('Death save: '+f[0]+'.')}
    return x.length?' '+x.join(' '):''};
  /* you attack */
  if((m=t.match(/^You attack (.+?) with (.+?): (.+?) = (\d+) vs AC (\d+)(?: \(([^)]*)\))? → (.*)$/))){const r=m[7];
    return esc(m[2]+' at '+m[1]+': '+pxCbDice(m[3])+' = ')+'<b>'+m[4]+'</b>'+esc(' vs AC '+m[5]+(m[6]?' ('+m[6]+')':'')+', '+res(r)+dmg(r)+'.'+tail(r))}
  /* an enemy attacks you, or makes an opportunity attack */
  if((m=t.match(/^(.+?) attacks you with (.+?): (.+?) = (\d+) vs your AC (\d+)(?: \(([^)]*)\))? → (.*)$/))){const r=m[7];
    return esc(m[1]+', '+m[2]+': '+pxCbDice(m[3])+' = ')+'<b>'+m[4]+'</b>'+esc(' vs your AC '+m[5]+(m[6]?' ('+m[6]+')':'')+', '+res(r)+dmg(r)+'.'+tail(r))}
  if((m=t.match(/^Opportunity attack! You leave (.+?)’s reach and it uses its reaction: (\S+) (.+?) = (\d+) vs your AC (\d+).*?→ (.*)$/))){const r=m[6];
    return esc('Opportunity attack, '+m[1]+': '+pxCbDice(m[3])+' = ')+'<b>'+m[4]+'</b>'+esc(' vs your AC '+m[5]+', '+res(r)+dmg(r)+'.'+tail(r))}
  if((m=t.match(/^Your turn, round \d+: death saving throw (.+?) = (\d+) → (.*)$/))){
    return esc('Death save: ')+'<b>'+m[2]+'</b>'+esc(', '+m[3].replace(/\((\d+) successes, (\d+) failures\)/,'(successes $1, failures $2)'))}
  if((m=t.match(/^Initiative: (.*?)\. Turn order: (.*)$/))){
    return esc('Initiative: '+m[1].replace(/ \(d20 [^)]*\)/g,'')+'. Order: '+m[2])}
  if((m=t.match(/^Second Wind: (.+?) = (\d+) → (.*)$/)))return esc('Second Wind: '+pxCbDice(m[1])+' = ')+'<b>'+m[2]+'</b>'+esc(', '+m[3]);
  return esc(pxCbDice(t));
}
function pxCbRollEntry(e,i){
  const gs=rollParse(e.text),key='roll:'+i,short=pxCbShort(e.text);
  const dice=gs.length?'<span class="dtray">'+gs.map(g=>g.dice.map(d=>dieSVG(d.n,d.v,d.cls)).join('')).join('')+'</span>':'';
  const nat=gs.some(g=>g.nat==='nat20')?' nat20':gs.some(g=>g.nat==='nat1')?' nat1':'';
  const title=(String(e.text).split(':')[0]||'Roll').slice(0,48);
  VIS.dmap[key]={main:title,detail:(gs.length?rollHTML(e.text):'')+'<p>'+esc(e.text)+'</p>',extra:''};
  return '<div class="dme roll pxcbl'+(dice?' hasdice':'')+nat+'" data-i="'+i+'"><button type="button" class="pxcblb" data-act="popxvis" data-k="'+key+'" aria-haspopup="dialog">'+dice+'<span class="pxcbt">'+short+'</span><span class="pxchev" aria-hidden="true">'+pxIco('right')+'</span></button>'+
    (dice?'<button type="button" class="skipdice" data-act="diceskip">Skip</button>':'')+'</div>';
}
function pxCbEntry(e,i){return e.role==='roll'?pxCbRollEntry(e,i):dmEntryHTML(e,i)}
function pxCbDeathCard(c){
  const d=c.state.death,dots=(n,cls)=>[0,1,2].map(k=>'<i class="pxdd'+(k<n?' '+cls:'')+'"></i>').join('');
  HELP.death={t:'Death saves',h:'<p>At 0 HP you are dying. At the start of each of your turns the app rolls a d20 for you: 10 or higher is a success, below 10 a failure. A natural 20 brings you back with 1 HP, a natural 1 counts as two failures.</p><p>Three successes: you are stable. Three failures: you die. Taking damage while dying adds a failure (two for a critical hit).</p>'};
  return '<div class="dme pxnote pxdeath" role="status"><div class="pxnoteh"><b>'+(d.stable?'You are stable':'You are dying')+'</b>'+helpBtn('death','Death saves')+'</div><p class="pxrline">Successes '+dots(d.s,'ok')+' <span class="sr">'+d.s+' of 3</span> · Failures '+dots(Math.min(3,d.f),'bad')+' <span class="sr">'+Math.min(3,d.f)+' of 3</span></p></div>';
}
function pxCbCardHTML(c){
  const U=DM.cui||{};if(!['attack','bonus','spell','item','move'].includes(U.mode))return '';
  const h=cbPanelHTML(c);if(!h)return '';
  return '<div class="pxcbcard" role="group" aria-label="'+({attack:'Attack',bonus:'Bonus attack',spell:'Cast a spell',item:'Use an item',move:'Move'}[U.mode])+'">'+h+(DM.cuiErr?'<p class="pxqmsg" role="alert">'+esc(DM.cuiErr)+'</p>':'')+'</div>';
}
function pxCbLogHTML(c,upto,card){
  const phone=pxCbPhone(),rev=pxCbRevCur();
  let idx=[];for(let i=0;i<upto;i++)idx.push(i);
  if(phone)idx=idx.slice(-3);
  let log=idx.map(i=>pxCbEntry(c.log[i],i)).join('');
  if(c.state.hp===0&&!c.state.death.dead&&!rev)log+=pxCbDeathCard(c);
  const my=c.combat.cur==='pc'&&!rev&&!DM.busy;
  const talkWhy=!my?'You can talk or try something else on your turn.':!cbCanAct(c)?'You cannot act this turn.':'';
  const tools='<div class="pxcbtools"><span class="pxcbtt">Log</span>'+
    '<button type="button" class="pxtiny" data-act="'+(talkWhy?'popxcbwhy':'popxcbtalk')+'"'+(talkWhy?' aria-disabled="true" data-why="'+esc(talkWhy)+'"':'')+' aria-pressed="'+((DM.cui||{}).mode==='other')+'">'+pxIco('talk')+'<span>Talk</span></button>'+
    '<button type="button" class="pxtiny" data-act="popxcbexpand" aria-haspopup="dialog">'+pxIco('rs_expand')+'<span>Full log</span></button></div>';
  return '<section class="narr pxcblog'+(card?' hascard':'')+'" aria-label="Combat log">'+tools+'<div class="dmlog" id="dmlog" aria-live="polite">'+log+'</div>'+(card||'')+
    '<button type="button" class="pxnewpill" data-act="popxbottom" hidden>'+pxIco('down')+'<span>New message</span></button><button type="button" class="pxtobottom" data-act="popxbottom" aria-label="Scroll to the newest message" title="Newest message" hidden>'+pxIco('down')+'</button></section>';
}
function pxCbFullLog(c){
  const r=pxCbRevCur(),upto=r?r.groups[r.k].to:c.log.length;
  const body='<div class="pxcalm pxcb pxcbfull">'+c.log.slice(0,upto).map((e,i)=>pxCbEntry(e,i)).join('')+'</div>';
  const el=popOpen({title:'Combat log',body,foot:'',cls:'pxvpop pxcbfullpop'});
  const b=el.querySelector('.ddbody');if(b)b.scrollTop=b.scrollHeight;
}

/* ---------- 4. thin combat footer ---------- */
function pxCbWhy(c,v){
  const cb=c.combat,pc=cb.pc,st=c.state,noA=pc.act?'You already used your action this turn.':'';
  switch(v){
    case 'attack':return noA||((c.character.attacks||[]).length?'':'You have no weapons.');
    case 'spell':return !c.character.spellcasting?'Your class does not cast spells.':!cbSpellList(c).length?'You have no spells you can cast.':pc.act&&pc.bonus?'You already used your action and bonus action.':'';
    case 'move':return cbMoveLeft(c)?'':'You have no movement left this turn.';
    case 'dodge':case 'dash':case 'disengage':return noA;
    case 'item':return noA||(st.inv.length?'':'You have no items.');
  }
  return '';
}
function pxCbBtn(c,v,ico,label,extra){
  const why=pxCbWhy(c,v),on=(v==='move'&&VIS.mapMode==='move')||((DM.cui||{}).mode===v&&['attack','spell','item'].includes(v));
  if(why)return '<button type="button" class="pxq pxcbq q-'+v+'" data-act="popxcbwhy" data-why="'+esc(why)+'" aria-disabled="true">'+pxIco(ico)+'<span>'+label+'</span></button>';
  return '<button type="button" class="pxq pxcbq q-'+v+(on?' on':'')+'" data-act="cb" data-v="'+v+'"'+(extra||'')+(['attack','spell','item','move'].includes(v)?' aria-pressed="'+on+'"':'')+'>'+pxIco(ico)+'<span>'+label+'</span></button>';
}
function pxCbMoreList(c){
  const cb=c.combat,pc=cb.pc,st=c.state,F=dmFeat(c),noB=pc.bonus?'Bonus action already used':'',noA=pc.act?'Action already used':'',L=[];
  const it=(v,label,sub,why,k)=>L.push('<button type="button" class="pxqp" data-act="cb" data-v="'+v+'"'+(k?' data-k="'+k+'"':'')+(why?' disabled':'')+'><b>'+esc(label)+'</b><span>'+esc(why||sub)+'</span></button>');
  cbBonusAttacks(c).forEach(b=>it('bonusatk',b.label,'Bonus action attack','',b.kind));
  if(st.cond.includes('prone'))it('stand','Stand up','Uses half your movement',cbMoveLeft(c)>=Math.ceil(cbSpeed(c)/2)?'':'Not enough movement');
  if(cbCls(c)==='Barbarian')it('rage','Rage ('+F.rage+' left)','Bonus action: extra damage and resistance',cb.fx.rage?'Already raging':F.rage<=0?'No rages left':noB);
  if(cb.fx.rage)it('endrage','End your Rage','Bonus action: stop raging now',noB);
  if(cbCls(c)==='Fighter')it('secondwind','Second Wind','Bonus action: heal 1d10 + your level',!F.secondWind?'Used until you rest':st.hp>=st.hpMax?'You are at full HP':noB);
  if(cbCls(c)==='Paladin')it('loh','Lay on Hands ('+F.loh+' left)','Action: heal from your pool',F.loh<=0?'Pool empty':st.hp>=st.hpMax?'You are at full HP':noA);
  if(cb.fx.expRetreat)it('dashbonus','Dash (bonus action)','Expeditious Retreat',noB);
  L.push('<button type="button" class="pxqp" data-act="popxcbtalk"><b>Talk or try something else</b><span>Shout, look around, try a trick. The Dungeon Master answers when your turn ends.</span></button>');
  return L.join('');
}
function pxCbFootHTML(c){
  const cb=c.combat,rev=pxCbRevCur();let h='<footer class="dmfoot pxfoot pxcbfoot"><div class="cbt">';
  if(rev){const g=rev.groups[rev.k];
    h+='<div class="pxcbstat" role="status"><span class="pxetag">Enemy turn</span><b>'+esc(g.name)+'</b><span class="pxsmall">'+(rev.k+1)+' of '+rev.groups.length+'</span><button type="button" class="btn sm" data-act="popxcbskip">Skip</button></div>';
    return h+'</div></footer>';
  }
  if(cb.prompt&&cb.prompt.kind!=='oa'){
    const p=cb.prompt,f=cbFoe(c,p.foe),st=c.state;
    if(p.kind==='shield')h+='<div class="dmroll pxnote" role="alertdialog" aria-label="Reaction"><div class="pxnoteh"><b>Reaction: cast Shield?</b></div><p class="pxrline">'+esc(f.name)+'’s '+esc(p.atk)+' would hit: <span class="pxnum">'+p.roll.total+'</span> vs your AC <span class="pxnum">'+cbAC(c)+'</span>. Shield gives +5 AC until your next turn (AC <span class="pxnum">'+(cbAC(c)+5)+'</span>), so it would miss. Uses your reaction and a spell slot (<span class="pxnum">'+(st.slots.max-st.slots.used)+'</span> left).</p><div class="pxnbtns"><button type="button" class="btn primary" data-act="cbyes">Cast Shield</button><button type="button" class="btn" data-act="cbno">Take the hit</button></div></div>';
    else h+='<div class="dmroll pxnote" role="alertdialog" aria-label="Reaction"><div class="pxnoteh"><b>Reaction: cast Hellish Rebuke?</b></div><p class="pxrline">'+esc(f.name)+' just hurt you. It makes a Dexterity save (DC <span class="pxnum">'+cbSpellStats(c,{}).dc+'</span>) or takes 2d10 fire damage (half on a success). Uses your reaction and a spell slot (<span class="pxnum">'+(st.slots.max-st.slots.used)+'</span> left).</p><div class="pxnbtns"><button type="button" class="btn primary" data-act="cbyes">Cast Hellish Rebuke</button><button type="button" class="btn" data-act="cbno">No</button></div></div>';
    return h+'</div></footer>';
  }
  if(cb.prompt&&cb.prompt.kind==='oa'){h+='<div class="pxcbstat" role="status"><span class="pxetag">Reaction</span><span>Decide on the map: opportunity attack?</span></div>';return h+'</div></footer>'}
  if(DM.busy){h+='<div class="pxcbstat" role="status"><span class="pxthink">The Dungeon Master is thinking<span class="px-caret" aria-hidden="true"></span></span><button type="button" class="btn sm" data-act="dmstop">Stop</button></div>';return h+'</div></footer>'}
  if(DM.err||(cb.cur!=='pc')){
    h+='<div class="pxcbstat'+(DM.err?' err':'')+'" role="'+(DM.err?'alert':'status')+'"><span>'+(DM.err?esc(DM.err):'The enemies are waiting to act.')+'</span>'+(DM.err&&DM.canRetry&&c.awaiting?'<button type="button" class="btn sm primary" data-act="dmretry">Try again</button>':'')+(cb.cur!=='pc'?'<button type="button" class="btn sm" data-act="cbsimple">Continue with simple enemy tactics</button>':'')+'</div>';
    return h+'</div></footer>';
  }
  h+='<div class="cbturn">';
  const U=DM.cui||{};
  if(U.mode==='other'){
    h+='<div class="pxcbtalk"><label class="lbl sr" for="cbother">Say or try something</label><div class="dmin"><button type="button" class="btn pxtback" data-act="cb" data-v="close" aria-label="Back to the action buttons" title="Back to actions">'+pxIco('left')+'<span>Back</span></button><textarea id="cbother" rows="1" maxlength="300" placeholder="Say or try something"></textarea><button type="button" class="btn primary pxsend" data-act="cbgo">'+pxIco('send')+'<span>Add</span></button></div>'+
      '<p class="pxsmall">The Dungeon Master answers when your turn ends. It does not use your action unless the DM says so.</p></div>';
  }else if(!cbCanAct(c)){
    h+='<div class="pxcbstat"><span>You cannot act this turn.</span><button type="button" class="btn sm primary" data-act="cb" data-v="end">End turn</button></div>';
  }else{
    h+='<div class="pxquick pxcbrow1" role="group" aria-label="Main actions">'+pxCbBtn(c,'attack','sword','Attack')+pxCbBtn(c,'spell','spark','Cast')+pxCbBtn(c,'move','rs_boot','Move')+
      '<button type="button" class="pxq pxcbq q-end" data-act="cb" data-v="end">'+pxIco('rs_end')+'<span>End turn</span></button></div>'+
      '<div class="pxquick pxcbrow2" role="group" aria-label="Other actions">'+pxCbBtn(c,'dodge','shield','Dodge')+pxCbBtn(c,'dash','rs_dash','Dash')+pxCbBtn(c,'disengage','rs_away','Disengage')+pxCbBtn(c,'item','bag','Use item')+
      '<button type="button" class="pxq pxcbq q-more" data-act="popxcbmore" aria-haspopup="dialog">'+pxIco('rs_dots')+'<span>More</span></button></div>';
  }
  const msg=VIS.cbmsg||((U.mode&&U.mode!=='other')?'':DM.cuiErr);
  if(msg)h+='<p class="pxqmsg" role="'+(VIS.cbmsg?'status':'alert')+'">'+esc(msg)+'</p>';
  return h+'</div></div></footer>';
}

/* ---------- the whole combat screen ---------- */
function pxCombatHTML(c){
  const cb=c.combat;
  if(VIS.mzMap!==cb.map){VIS.mzMap=cb.map;VIS.mz={s:1,x:0,y:0};VIS.mapSel=null;VIS.oaAsk=null}
  if(!pxCbRevCur())pxCbRevStart(c);
  const rev=pxCbRevCur();VIS.docked=false;VIS.dmap={};
  if(rev&&!cb){VIS.cbRev=null}
  let restore=null;
  if(rev&&rev.k<rev.groups.length-1){try{restore=pxCbShow(c,rev.groups[rev.k+1].snap)}catch(e){restore=null}}
  let h='';
  try{
    const curId=pxCurId(c),wide=pxCbWide(),my=cb.cur==='pc'&&!rev&&!DM.busy&&!cb.prompt;
    const card=my?pxCbCardHTML(c):'';
    const upto=rev?rev.groups[rev.k].to:c.log.length;
    h='<div class="shellwrap pxplay pxcalm incombat pxcb'+(wide?' cbwide':' cbtall')+(pxCbPhone()?' cbphone':'')+(VIS.focus?' focus':'')+' tw-'+(VIS.tw||'auto')+(VIS.cbarCollapsed?' cbmin':'')+(card?' cbcard':'')+'" style="--mw:'+(cb.map?cb.map.w:10)+';--mh:'+(cb.map?cb.map.h:8)+'">'+
      visTopBar(c)+pxCbBar(c,curId)+(cb.map?'<section class="pxcbmap" aria-label="Battle map">'+pxCbMapHTML(c,curId)+'</section>':'<section class="pxcbmap nomap"></section>')+
      pxCbLogHTML(c,upto,card)+pxCbFootHTML(c)+visDrawerHTML(c)+'</div>';
  }finally{if(restore)restore()}
  return h;
}
(function(){
  const base=dmPlayHTML;
  dmPlayHTML=function(){const c=DM.cur;if(c&&c.combat&&!c.ended)return pxCombatHTML(c);VIS.cbRev=null;VIS.oaAsk=null;return base.apply(this,arguments)};
})();

/* ---------- zoom and pan (look only) ---------- */
function pxMzClamp(v){const m=VIS.mz,W=v.clientWidth,H=v.clientHeight;m.s=Math.max(1,Math.min(3,m.s||1));m.x=Math.min(0,Math.max(W-W*m.s,m.x||0));m.y=Math.min(0,Math.max(H-H*m.s,m.y||0))}
function pxMapApply(){
  const v=document.getElementById('pxmapv'),z=document.getElementById('pxmapz');if(!v||!z)return;
  pxMzClamp(v);const m=VIS.mz;
  z.style.transform='translate('+m.x+'px,'+m.y+'px) scale('+m.s+')';
  v.classList.toggle('zoomed',m.s>1.01);
  /* floating notes sit next to their square and always stay inside the map area */
  const V=v.getBoundingClientRect();
  v.querySelectorAll('.pxanch').forEach(el=>{
    const cell=z.querySelector('.mc[data-x="'+el.dataset.ax+'"][data-y="'+el.dataset.ay+'"]');if(!cell)return;
    let r=cell.getBoundingClientRect();
    if(m.s>1.01&&(r.left<V.left||r.right>V.right||r.top<V.top||r.bottom>V.bottom)){ /* pan so the square is in view */
      m.x+=V.left+V.width/2-(r.left+r.width/2);m.y+=V.top+V.height/2-(r.top+r.height/2);pxMzClamp(v);
      z.style.transform='translate('+m.x+'px,'+m.y+'px) scale('+m.s+')';r=cell.getBoundingClientRect();
    }
    const W=V.width,H=V.height,pw=el.offsetWidth,ph=el.offsetHeight,ax=r.left+r.width/2-V.left;
    let top=r.top-V.top-ph-6;if(top<4)top=r.bottom-V.top+6;if(top+ph>H-4)top=Math.max(4,H-ph-4);
    el.style.left=Math.round(Math.max(4,Math.min(W-pw-4,ax-pw/2)))+'px';el.style.top=Math.round(top)+'px';el.classList.add('placed');
  });
}
function pxMapZoom(k){
  const v=document.getElementById('pxmapv'),z=document.getElementById('pxmapz'),c=DM.cur;if(!v||!z)return;const m=VIS.mz,W=v.clientWidth,H=v.clientHeight;
  if(k==='me'){
    const t=z.querySelector('.tok.me');if(!t)return;const Z=z.getBoundingClientRect(),r=t.getBoundingClientRect();
    const cx=(r.left+r.width/2-Z.left)/m.s,cy=(r.top+r.height/2-Z.top)/m.s;m.s=Math.max(m.s,1.8);m.x=W/2-cx*m.s;m.y=H/2-cy*m.s;
  }else{const s0=m.s,s1=Math.max(1,Math.min(3,k==='in'?s0*1.4:s0/1.4));m.x=W/2-(W/2-m.x)*(s1/s0);m.y=H/2-(H/2-m.y)*(s1/s0);m.s=s1}
  pxMapApply();
}
(function(){
  const P={pts:new Map(),st:null,pin:null,moved:false};
  const inMap=e=>e.target&&e.target.closest&&e.target.closest('#pxmapv')&&!e.target.closest('.pxmtools,.pxanch');
  const apply=()=>{const v=document.getElementById('pxmapv'),z=document.getElementById('pxmapz');if(!v||!z)return;pxMzClamp(v);const m=VIS.mz;z.style.transform='translate('+m.x+'px,'+m.y+'px) scale('+m.s+')';v.classList.toggle('zoomed',m.s>1.01)};
  document.addEventListener('pointerdown',e=>{
    if(!inMap(e))return;P.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(P.pts.size===1){P.st={x:e.clientX,y:e.clientY,mx:VIS.mz.x,my:VIS.mz.y};P.moved=false;P.pin=null}
    else if(P.pts.size===2){const [a,b]=[...P.pts.values()],V=document.getElementById('pxmapv').getBoundingClientRect();P.pin={d:Math.max(10,Math.hypot(a.x-b.x,a.y-b.y)),s:VIS.mz.s,mx:VIS.mz.x,my:VIS.mz.y,cx:(a.x+b.x)/2-V.left,cy:(a.y+b.y)/2-V.top};P.moved=true}
  },true);
  document.addEventListener('pointermove',e=>{
    if(!P.pts.has(e.pointerId))return;P.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(P.pts.size>=2&&P.pin){const [a,b]=[...P.pts.values()],V=document.getElementById('pxmapv');if(!V)return;const R=V.getBoundingClientRect(),q=P.pin;
      const s=Math.max(1,Math.min(3,q.s*Math.hypot(a.x-b.x,a.y-b.y)/q.d)),cx=(a.x+b.x)/2-R.left,cy=(a.y+b.y)/2-R.top;
      VIS.mz.x=cx-(q.cx-q.mx)*(s/q.s);VIS.mz.y=cy-(q.cy-q.my)*(s/q.s);VIS.mz.s=s;apply();e.preventDefault();return}
    if(P.st){const dx=e.clientX-P.st.x,dy=e.clientY-P.st.y;if(!P.moved&&Math.hypot(dx,dy)>8&&VIS.mz.s>1.01)P.moved=true;
      if(P.moved){VIS.mz.x=P.st.mx+dx;VIS.mz.y=P.st.my+dy;apply();e.preventDefault()}}
  },{capture:true,passive:false});
  const up=e=>{if(!P.pts.has(e.pointerId))return;P.pts.delete(e.pointerId);if(!P.pts.size){if(P.moved){VIS.mzSuppress=Date.now()+350;pxMapApply()}P.st=null;P.pin=null}};
  ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,up,true));
  document.addEventListener('click',e=>{if(VIS.mzSuppress&&Date.now()<VIS.mzSuppress&&inMap(e)){e.stopImmediatePropagation();e.preventDefault();VIS.mzSuppress=0}},true);
  document.addEventListener('wheel',e=>{if(!inMap(e))return;const v=document.getElementById('pxmapv');if(!v)return;e.preventDefault();
    const R=v.getBoundingClientRect(),fx=e.clientX-R.left,fy=e.clientY-R.top,m=VIS.mz,s0=m.s,s1=Math.max(1,Math.min(3,s0*Math.exp(-e.deltaY*0.0015)));
    m.x=fx-(fx-m.x)*(s1/s0);m.y=fy-(fy-m.y)*(s1/s0);m.s=s1;pxMapApply()},{passive:false,capture:true});
  window.addEventListener('resize',()=>{if(document.getElementById('pxmapv'))pxMapApply()});
})();

/* ---------- dice: smaller and faster during combat (about 0.6 s), always skippable ---------- */
function pxDiceRun(els,dur){
  visFinish();if(!els.length)return;
  const dice=[];
  els.forEach(el=>{el.classList.add('rolling');[].forEach.call(el.querySelectorAll('svg.die'),(s,k)=>{s.style.animationDelay=(k%6*30)+'ms';s.classList.add('tumble');const t=s.querySelector('text');dice.push({s,t,fin:t.textContent,n:+s.getAttribute('data-n')||6})})});
  VIS.run={els,dice};let tick=0;
  VIS.timer=setInterval(()=>{tick++;dice.forEach((d,k)=>{d.t.textContent=((tick*5+k*3)%d.n)+1})},60);
  VIS.stop=setTimeout(()=>{visFinish();els.forEach(el=>{if(el.classList.contains('nat20')||el.classList.contains('nat1'))el.classList.add('pxflash')})},dur);
}
visAnimate=function(c){
  const log=document.getElementById('dmlog');
  if(VIS.cid!==c.id){VIS.cid=c.id;VIS.seen=c.log.length;return}
  const from=VIS.seen;VIS.seen=c.log.length;
  if(!log||!VIS.anim||visReduced()||c.log.length<=from)return;
  const els=[].slice.call(log.querySelectorAll('.dme.roll[data-i]')).filter(e=>+e.dataset.i>=from&&e.querySelector('svg.die')).slice(-4);
  pxDiceRun(els,c.combat?600:1000);
  if(els.length)log.scrollTop=log.scrollHeight;
};
function pxCbAnimate(from,to){
  const log=document.getElementById('dmlog');if(!log||!pxPaceOn())return;
  pxDiceRun([].slice.call(log.querySelectorAll('.dme.roll[data-i]')).filter(e=>+e.dataset.i>=from&&+e.dataset.i<to&&e.querySelector('svg.die')),600);
}
function pxCbTypeGroup(c,g){
  if(typeof pxTypeOn!=='function'||!pxTypeOn())return;
  for(let k=g.to-1;k>=g.from;k--){if(c.log[k]&&c.log[k].role==='dm'){pxTypeStop(true);VIS.ty={i:k,shown:0,timer:null};pxTypeRun();return}}
}

/* ---------- after every render of the combat screen ---------- */
(function(){
  const base=dmAfterRender;
  dmAfterRender=function(){
    const r=base.apply(this,arguments);
    try{
      const c=DM.cur;
      if(c&&c.combat&&document.querySelector('.pxcb')){
        pxMapApply();
        const rev=pxCbRevCur();
        if(rev){
          if(rev.shownK!==rev.k){if(rev.shownK!=null){const g=rev.groups[rev.k];pxCbAnimate(g.from,g.to);pxCbTypeGroup(c,g)}else pxCbTypeGroup(c,rev.groups[0]);rev.shownK=rev.k}
          if(!rev.timer)rev.timer=setTimeout(pxCbRevStep,PX_FS_MS[VIS.foeSpeed]||1100);
        }
        if(VIS.focusCb){VIS.focusCb=false;const t=document.getElementById('cbother');if(t)try{t.focus({preventScroll:true})}catch(e){t.focus()}}
      }
    }catch(e){}
    return r;
  };
})();

/* ---------- actions added by this layer ---------- */
(function(){
  const base=visAct;
  visAct=function(a,ds){
    const c=DM.cur;
    if(a==='cbar'){VIS.cbarCollapsed=!VIS.cbarCollapsed;pxSet('oathbook.cbar',VIS.cbarCollapsed?'closed':'open');render(false);return}
    if(a==='mapcell'&&c&&c.combat&&c.combat.map){
      VIS.oaAsk=null;VIS.cbmsg='';
      if(pxCbRevCur())return;
      const x=+ds.x,y=+ds.y,M=c.combat.map;
      if(VIS.mapMode==='move'&&!mapWho(c,x,y)&&visCanAct(c)){const o=cbMapPcOptions(c)[y*M.w+x];if(o&&o.prov.length){VIS.oaAsk={x,y,cost:o.cost,prov:o.prov};render(false);return}}
    }
    return base.apply(this,arguments);
  };
})();
(function(){const base=cbUi;cbUi=function(a,ds){VIS.cbmsg='';if(a==='cb'&&ds&&ds.v!=='move')VIS.oaAsk=null;return base.apply(this,arguments)}})();
(function(){
  const base=pxsAct;
  pxsAct=function(a,ds){
    const c=DM.cur;
    if(a==='popxfspeed'){if(PX_FS.some(o=>o[0]===ds.v)){VIS.foeSpeed=ds.v;pxSet('oathbook.foespeed',ds.v)}render(false);return}
    if(c&&c.combat){
      if(a==='popxcbchip'){pxCbChipPop(c,ds.k);return}
      if(a==='popxcov'){pxCbCovPop(c,ds.k);return}
      if(a==='popxmapkey'){pxMapKeyPop();return}
      if(a==='popxmapz'){pxMapZoom(ds.k);return}
      if(a==='popxcbexpand'){pxCbFullLog(c);return}
      if(a==='popxcbskip'){pxCbRevSkip();return}
      if(a==='popxcbwhy'){VIS.cbmsg=String(ds.why||'');render(false);return}
      if(a==='popxcbtalk'){if(c.combat.cur!=='pc'||!cbCanAct(c)||DM.busy)return;VIS.mapMode='';DM.cui={mode:'other'};DM.cuiErr='';VIS.cbmsg='';VIS.focusCb=true;render(false);return}
      if(a==='popxcbmore'){const el=popOpen({title:'More actions',body:'<div class="ddtext"><div class="pxqps">'+pxCbMoreList(c)+'</div></div>',foot:'',cls:'pxqpop'});el.dataset.autoclose='1';return}
      if(a==='popxoago'){const o=VIS.oaAsk;VIS.oaAsk=null;if(o&&visCanAct(c)){VIS.mapMode='move';visMapTap(c,o.x,o.y)}else render(false);return}
      if(a==='popxoano'){VIS.oaAsk=null;render(false);return}
    }
    return base(a,ds);
  };
})();
/* Settings: enemy turn speed */
(function(){
  const base=pxSetRows;
  pxSetRows=function(){return base.apply(this,arguments)+pxsRow('Enemy turn speed',navSeg('popxfspeed',PX_FS,VIS.foeSpeed),'How fast enemy turns play in a fight')};
})();
/* typing in the Talk box counts as typing for the on-screen keyboard rules */
(function(){
  const base=pxKb;
  pxKb=function(){const r=base.apply(this,arguments);const a=document.activeElement,vv=window.visualViewport,h=vv?vv.height:window.innerHeight;
    if(a&&a.id==='cbother')document.body.classList.toggle('pxkb',h<window.innerHeight*0.82||h<520);return r};
  document.addEventListener('focusin',()=>pxKb());
  if(window.visualViewport)window.visualViewport.addEventListener('resize',()=>pxKb());window.addEventListener('resize',()=>pxKb());
})();
/* the layout changes between wide and tall when the screen turns */
(function(){
  try{const mq=window.matchMedia('(orientation:landscape) and (min-width:640px)'),mq2=window.matchMedia('(max-width:599px)');
    const f=()=>{if(DM.cur&&DM.cur.combat&&document.querySelector('.pxcb'))render(false)};
    [mq,mq2].forEach(m=>{if(m.addEventListener)m.addEventListener('change',f);else if(m.addListener)m.addListener(f)})}catch(e){}
})();
