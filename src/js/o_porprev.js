/* ===== PORTRAIT PREVIEW SCREEN (Settings → Portrait preview): look only, changes nothing in your game =====
   Shows every race × class portrait (9 × 12 = 108), the 10 dragonborn colours and the 14 monster tokens. */
const PORV={view:'race',looks:{},shuffled:false};
const PORV_DRAGONS=['Black','Blue','Brass','Bronze','Copper','Gold','Green','Red','Silver','White'];
function porvKeys(){return {races:Object.keys(RACES),classes:Object.keys(CLASSES).filter(k=>POR_ART.cls.includes(k)||k!=='custom')}}
function porvLook(r,c){
  if(!PORV.shuffled)return {bg:'night'};
  const k=r+'/'+c;
  if(!PORV.looks[k]){const pick=a=>a[rndInt(a.length)];PORV.looks[k]={skin:pick(LOOK_SKIN)[0],hair:pick(LOOK_HAIR)[0],hairColor:pick(LOOK_HAIRC)[0],beard:pick(['auto','auto','none','short','long']),accent:pick(LOOK_ACC)[0],bg:pick(LOOK_BG.filter(b=>b[0]!=='none'))[0]}}
  return PORV.looks[k];
}
function porvTile(r,c,label){
  const p={race:r,cls:c,look:porvLook(r,c),dragon:PORV_DRAGONS[(Object.keys(RACES).indexOf(r)+Object.keys(CLASSES).indexOf(c))%10]};
  return '<figure class="pvt'+(porHasArt(p)?'':' pvbad')+'">'+portraitSVG(p,'bust',porLabel(p))+'<figcaption>'+esc(label)+'</figcaption></figure>';
}
function porvCount(){
  const {races,classes}=porvKeys();let ok=0,n=0;
  races.forEach(r=>classes.forEach(c=>{n++;try{const p={race:r,cls:c,look:{}};if(porHasArt(p)&&portraitSVG(p,'bust').indexOf('class="por"')>0)ok++}catch(e){}}));
  return [ok,n];
}
function porvShort(n){return n.replace(/ \(.*\)/,'')}
function portraitPreviewHTML(){
  const {races,classes}=porvKeys(),cnt=porvCount();
  let h='<div class="spage pvpage"><section class="panel"><h2>Portrait preview</h2>'+
    '<p class="small muted">Every portrait the app can draw, so you can check them quickly. This is only a picture gallery. It does not change your characters or your game.</p>'+
    '<p class="'+(cnt[0]===cnt[1]?'ok':'warn')+'" role="status"><b>'+cnt[0]+' of '+cnt[1]+'</b> race and class combinations are drawn'+(cnt[0]===cnt[1]?'. None show a placeholder.':'. The rest show a grey placeholder with a “!” badge.')+'</p>'+
    '<div class="field"><span class="lbl">Group by</span>'+navSeg('navpv',[['view=race','Race (9 groups)'],['view=class','Class (12 groups)']],'view='+PORV.view)+'</div>'+
    '<div class="chips"><button type="button" class="btn" data-act="navpv" data-v="shuffle">'+ICO_DICE+'<span>Shuffle looks</span></button><button type="button" class="btn" data-act="navpv" data-v="reset"'+(PORV.shuffled?'':' disabled')+'>Plain looks</button></div>'+
    '<p class="small muted">Shuffle gives every tile a different skin, hair and colours (using the app’s random numbers), to test that the gear lines up on every look.</p></section>';
  if(PORV.view==='race'){
    races.forEach(r=>{h+='<section class="panel"><h3>'+esc(RACES[r].name)+'</h3><div class="pvgrid">'+classes.map(c=>porvTile(r,c,CLASSES[c].name)).join('')+'</div></section>'});
  }else{
    classes.forEach(c=>{h+='<section class="panel"><h3>'+esc(CLASSES[c].name)+'</h3><div class="pvgrid">'+races.map(r=>porvTile(r,c,porvShort(RACES[r].name))).join('')+'</div></section>'});
  }
  h+='<section class="panel"><h3>Expressions</h3><p class="small muted">In play the portrait changes by itself: Hurt below half HP, Badly wounded below a quarter, Unconscious at 0 HP, Victorious after winning a fight. Every race is shown in all five.</p>'+
    races.map(r=>'<h4 class="small">'+esc(RACES[r].name)+'</h4><div class="pvexp">'+POR_MOODS.map(m=>'<figure class="pvt">'+portraitSVG({race:r,cls:'fighter',look:{bg:'night'},dragon:'Red',mood:m[0]},'bust',RACES[r].name+', '+m[1])+'<figcaption>'+m[1]+'</figcaption></figure>').join('')+'</div>').join('')+'</section>';
  h+='<section class="panel"><h3>Dragonborn scale colours</h3><p class="small muted">The scales follow the draconic ancestry you pick for a Dragonborn.</p><div class="pvgrid">'+
    PORV_DRAGONS.map(d=>'<figure class="pvt">'+portraitSVG({race:'dragonborn',cls:'fighter',look:{bg:'night'},dragon:d},'bust',d+' dragonborn')+'<figcaption>'+d+'</figcaption></figure>').join('')+'</div></section>';
  h+='<section class="panel"><h3>Monster tokens</h3><p class="small muted">Shown large, then at the size they have on the battle map.</p><div class="pvgrid">'+
    Object.keys(MON).map(k=>'<figure class="pvt pvmon">'+(monHasArt(k)?monsterSVG(k,MON[k].name):'<span class="pvbad">No art</span>')+'<figcaption>'+esc(MON[k].name)+'</figcaption><span class="pvsm">'+[40,28].map(s=>'<i style="width:'+s+'px;height:'+s+'px">'+monsterSVG(k,MON[k].name)+'</i>').join('')+'</span></figure>').join('')+'</div></section></div>';
  return h;
}
function porvAct(v){
  if(v==='shuffle'){PORV.shuffled=true;PORV.looks={}}
  else if(v==='reset'){PORV.shuffled=false;PORV.looks={}}
  else if(v.indexOf('view=')===0)PORV.view=v.slice(5)==='class'?'class':'race';
  render(false);
}
