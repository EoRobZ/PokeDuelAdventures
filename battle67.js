/* Pokémon Laços · directional elemental combat art. Visual only; no combat scheduling. */
(function(){
'use strict';
const palette={
 N:['#ffeac7','#b49b78','M-66 0H66 M0-66V66 M-46-46L46 46 M46-46L-46 46','M-38-13L-12-38 13-20 37-3 13 32-16 26Z','impact'],
 F:['#ffdf82','#ff5938','M0 61C-62 39-48-14-23-20C-30 5 0 10-4-29C-2-45 12-55 19-73C57-35 71 34 0 61Z','M0 37C-30 20-19-4-5-18C-4-2 7-5 13-30C29-10 40 25 0 37Z','comet'],
 W:['#bcfcff','#28a9ec','M-66 26Q-25-55 15-16Q47 18 68-21 M-56 43Q-17-5 22 31Q48 52 74 15','M0-45C14-25 32-4 32 14A32 32 0 1 1-32 14C-32-4-13-25 0-45Z','wave'],
 G:['#d9ff9e','#46c974','M-54 39Q-57-16 0-11Q-2 36-54 39 M-5-5Q-6-61 55-48Q48 4-5-5 M5 54Q3 12 67 11Q57 66 5 54','M-47 32Q3-42 47-28Q47 31-47 32 M-47 32L34-20','leaf'],
 E:['#fff9a8','#f7b829','M10-82L-50 4H-13L-33 81 62-22H19Z','M-64-6L-23-40-26-3 32-42 27-7 66-12 8 63 11 24-42 53Z','bolt'],
 I:['#eaffff','#72cfff','M0-75V75 M-65-37L65 37 M-65 37L65-37 M0-48L-23-62 M0-48L23-62 M0 48L-23 62 M0 48L23 62','M0-52L28-15 25 29 0 57-25 29-28-15Z','crystal'],
 L:['#ffd6aa','#e46f45','M-66 6H66 M-48-46L46 48 M-48 48L46-46','M-39 29L-42-9-28-35-13-32-11-45 5-43 19-31 32-32 44-11 36 18 15 43-16 43Z','impact'],
 P:['#f7c2ff','#b751e4','M-42-26a22 22 0 1 0 0 44a22 22 0 1 0 0-44 M30-56a18 18 0 1 0 0 36a18 18 0 1 0 0-36 M30 14a34 34 0 1 0 0 68a34 34 0 1 0 0-68','M-27 23C-44-1-2-46 4-45C11-27 40 4 28 26C17 45-12 48-27 23Z','orb'],
 T:['#fce1b1','#b27548','M-76 12L-46 24-19 5 7 30 34 11 76 26 M-19 5L-32-31-11-54 M7 30L-7 61 M34 11L51-23','M-60 35L-42-25 0-43 45-15 65 35Z','quake'],
 V:['#f1faff','#8fbcf6','M-76-12Q-23-62 28-25Q66 8 21 25Q-19 43-32 5 M-61 29Q-22 72 26 45 M-25-43Q22-66 60-33','M-56 18Q-7-64 64-32Q27 1-56 18Z','slash'],
 S:['#ffe2fe','#ed72da','M-68 0C-28-59 28-59 68 0C28 59-28 59-68 0Z M0-29A29 29 0 1 0 0 29A29 29 0 1 0 0-29','M0-72C49-61 76-25 76 0S49 61 0 72-76 25-76 0-49-61 0-72Z','orb'],
 B:['#eaff9c','#8dbb45','M-62 42L-9-65 16-25 59-43 28 9 67 46 11 37-20 69Z','M-42-24L-5-51 39-27 56 4 25 44-19 47-52 12Z','slash'],
 R:['#ffe2ad','#b8976a','M-61-18L-32-45-9-17-36 12Z M20-65L53-47 61-12 26-1 6-30Z M-17 22L20 9 47 37 17 66-18 54Z','M-42 33L-47-8-16-46 23-39 49-9 37 32 4 49Z','quake'],
 H:['#f0d8ff','#8973e0','M-59 35Q-89-20-30-41Q-45-10-4-2Q33 6 14-50Q80-13 51 27Q22 62-59 35Z','M0-49Q47-35 29 11Q12 39-25 45Q-7 23-26-14Q-31-34 0-49Z','orb'],
 D:['#ffe6af','#dc79ef','M-58 44Q-23-64 21-48L61-75 51-34 76-2 35-8 12 24-6 56Z','M-62 24Q-5-61 67-31L24-4-6 40Z','comet'],
 M:['#f0ffff','#9caec2','M-72 29L44-66 M-42 59L74-36 M-8-65L62 5','M-66 35L-12-41 69-65 15 11Z','slash'],
 Y:['#fff5dc','#ff84cb','M0-75L16-18 72 0 16 18 0 75-16 18-72 0-16-18Z','M-48-46L-42-20-18-12-42-4-48 22-54-4-77-12-54-20Z M42 4L49 24 69 30 49 37 42 56 35 37 15 30 35 24Z','star'],
 K:['#e4b9ff','#634575','M-56 50Q-96-45 24-69Q-23-42-13 7Q4 46 67 21Q39 86-56 50Z','M-58-19L48-55 5-12 63-7-28 60-9 13Z','slash']
};
const escapeText=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let frame=null,lastPaint=null;
const premium=()=>!(state.polish30?.reduced||state.presentation33?.moveFx===false||state.visual45?.mode==='economy')&&!(typeof captureFx15!=='undefined'&&captureFx15);
const hitBaseBattle67=hit;
hit=function(a,e,t,power,name,move,...rest){
 const b=state.battle;
 const source=b&&a===b.enemy?'enemy':'ally';
 const before=Number(a?.hp)||0;
 const result=hitBaseBattle67.call(this,a,e,t,power,name,move,...rest);
 if(result&&b&&moveFx33?.b===b){
 frame={b,enemy:b.enemy,allyUid:(source==='ally'?a:e)?.uid,seq:moveFx33.seq45,source,target:moveFx33.target,type:t in palette?t:'N',category:move?.category||'',
 moveId:move?.id||'',drain:Number(move?.drain)||0,d:Number(result.d)||0,m:Number(result.m),critical:!!result.critical,tactical:!!moveFx33.tactical,heal:(Number(a?.hp)||0)>before,typeName:name||move?.name||'',until:Math.max(moveFx33.until,Date.now()+Math.round(610/Math.max(1,Math.min(3,Number(state.speed)||1))))};
 }
 return result;
};
function artwork(f){
 if(typeof BattleFX115!=='undefined')try{return BattleFX115.art({...f,speed:state.speed});}catch(_){/* Legacy effect fallback. */}
 const [light,base,motif,core,shape]=palette[f.type], tag='lc67'+f.seq;
 const status=f.tactical||f.category==='status';
 const defended=f.m===0&&!status;
 const sourceX=f.source==='ally'?270:730,targetX=f.target==='ally'?270:730;
 const same=f.source===f.target;
 const line=same?'M'+sourceX+' 410q-55-105 0-90q55-15 0 90':'M'+sourceX+' 415Q500 285 '+targetX+' 405';
 const strength=defended?'immune':status?'status':f.critical?'critical':f.m>1?'super':f.m>0&&f.m<1?'resist':'regular';
 const label=defended?'IMUNE':f.critical?'CRÍTICO':status?(f.heal?'RECUPERAÇÃO':'TÁTICO'):f.m>1?'SUPER EFICAZ':f.m<1&&f.m>0?'POUCO EFICAZ':'';
 const time=Math.max(160,Math.min(420,350/(state.speed||1)));
 let dust='';
 for(let i=0;i<12;i++){const angle=(i*137.5+f.seq*21)*Math.PI/180,r=55+((i*19)%45),x=(Math.cos(angle)*r).toFixed(1),y=(Math.sin(angle)*r).toFixed(1);
 dust+='<circle class="dust67" cx="0" cy="0" r="'+(2+i%4)+'" style="--dx:'+x+'px;--dy:'+y+'px;--delay:'+((i%4)*13)+'ms" fill="'+(i%3?light:base)+'"/>';
 }
 return '<div class="combat-art67 '+strength+'" data-fx45="cine67-'+f.seq+'" aria-hidden="true" style="--energy-light67:'+light+';--energy67:'+base+';--time67:'+time+'ms"><svg class="battle-svg67" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" preserveAspectRatio="none"><defs><radialGradient id="'+tag+'a"><stop stop-color="'+light+'" stop-opacity=".68"/><stop offset=".4" stop-color="'+base+'" stop-opacity=".26"/><stop offset="1" stop-color="'+base+'" stop-opacity="0"/></radialGradient><linearGradient id="'+tag+'b" x1="0%" x2="100%" y1="100%" y2="0%"><stop stop-color="'+base+'"/><stop offset="1" stop-color="'+light+'"/></linearGradient></defs>'
 +'<path class="trail-halo67" d="'+line+'" pathLength="100" fill="none" stroke="'+base+'"/><path class="trail67 shape-'+shape+'67" d="'+line+'" pathLength="100" fill="none" stroke="url(#'+tag+'b)"/>'
 +'<g class="source-pos67" transform="translate('+sourceX+' 415)"><g class="source-bloom67"><circle r="67" fill="url(#'+tag+'a)"/><circle r="29" fill="none" stroke="'+light+'" opacity=".6"/></g></g>'
 +'<g class="target-pos67" transform="translate('+targetX+' 405)"><g class="impact67"><circle r="94" fill="url(#'+tag+'a)"/><circle class="impact-ring67" r="53" fill="none" stroke="'+light+'" stroke-width="2"/><path class="motif67" d="'+motif+'" fill="none" stroke="url(#'+tag+'b)" stroke-linejoin="round" stroke-linecap="round"/><path class="core67" d="'+core+'" fill="'+base+'" fill-opacity=".35" stroke="'+light+'" stroke-linejoin="round" stroke-width="2"/>'+dust+'</g></g>'
 +'</svg><div class="battle-move67"><span class="move-type67"><img src="assets/ui/icons65/type-'+f.type+'.webp" alt="" onerror="this.style.display=\'none\'"/></span><strong>'+escapeText(f.typeName)+'</strong>'+(label?'<span class="move-result67">'+label+'</span>':'')+'</div></div>';
}
const arenaBaseBattle67=arena;
arena=function(...args){
 const markup=arenaBaseBattle67.apply(this,args),f=frame;
 if(!f||!premium()||f.b!==state.battle||f.enemy!==f.b.enemy||(f.allyUid&&current()?.uid!==f.allyUid)||Date.now()>f.until)return markup;
 return markup.replace(/(<div class="arena [^"]*"[^>]*>)/, '$1'+artwork(f));
};
function actualPoint(stage,side){
 if(typeof window.PokemonLacosScale89?.apply==='function')window.PokemonLacosScale89.apply(stage);
 const actor=stage.querySelector('.stage-actor.'+side),sprite=actor?.querySelector('.sprite[data-pokemon-asset]')||actor?.querySelector('img.sprite')||actor?.querySelector('img')||actor;
 const box=sprite?.getBoundingClientRect(),s=stage.getBoundingClientRect();
 if(!box||box.width<5||box.height<5||s.width<5)return null;
 return {actor,sprite,x:box.left-s.left+box.width*.5,y:box.top-s.top+box.height*.54,w:box.width,h:box.height};
}
function animateHit(f){
 const stage=document.querySelector('.arena .combat-art67')?.parentElement;
 if(!stage)return;
 const overlay=stage.querySelector('.combat-art67'),svg=overlay?.querySelector('svg');
 if(!svg||overlay===lastPaint)return;
 if(typeof BattleFX147!=='undefined')BattleFX147.stop(false);
 const a=actualPoint(stage,f.source),b=actualPoint(stage,f.target),s=stage.getBoundingClientRect();
 if(!a||!b||!s.width||!s.height)return;
 lastPaint=overlay;
 svg.setAttribute('viewBox','0 0 '+s.width+' '+s.height);
 const sc=Math.max(.57,Math.min(1.12,Math.max(b.w,b.h)/135));
 if(overlay.classList.contains('fx115'))BattleFX115.position(overlay,svg,a,b);
 const path=f.source===f.target?'M '+a.x+' '+a.y+'q-42-85 0-72q42-13 0 72':'M '+a.x+' '+a.y+' Q '+((a.x+b.x)/2)+' '+(Math.min(a.y,b.y)-Math.min(130,s.height*.25))+' '+b.x+' '+b.y;
 for(const edge of svg.querySelectorAll('.trail67,.trail-halo67'))edge.setAttribute('d',path);
 svg.querySelector('.source-pos67')?.setAttribute('transform','translate('+a.x+' '+a.y+') scale('+sc+')');
 svg.querySelector('.target-pos67')?.setAttribute('transform','translate('+b.x+' '+b.y+') scale('+sc+')');
 if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if(typeof BattleFX147!=='undefined'&&BattleFX147.mount(overlay,stage,{...f,speed:state.speed},a,b,()=>premium()&&state.battle===f.b&&f.b.enemy===f.enemy&&(!f.allyUid||current()?.uid===f.allyUid)&&Date.now()<f.until&&tab==='adventure'))return;

 const motion=Math.max(120, Math.min(220,220/(state.speed||1))),sign=f.source==='ally'?1:-1;
 if(f.tactical){a.actor?.animate?.([{filter:'brightness(1)'},{filter:'brightness(1.17)'},{filter:'brightness(1)'}],{duration:motion,easing:'ease-out'});return;}
 if(f.m!==0){
 a.actor?.animate?.([{transform:'translateX(0)'},{transform:'translateX('+sign*10+'px) scale(1.018)',offset:.35},{transform:'translateX(0)'}],{duration:motion,easing:'ease-out'});
 b.actor?.animate?.([{transform:'translateX(0)'},{transform:'translateX('+sign*8+'px) rotate('+sign*1.5+'deg)',filter:'brightness(1.20)',offset:.4},{transform:'translateX(0)',filter:'brightness(1)'}],{duration:motion,easing:'ease-out'});
 if(f.critical||f.m>1)stage.animate?.([{transform:'translate(0,0)'},{transform:'translate('+sign*2+'px,-1px)',offset:.25},{transform:'translate('+(-sign)+'px,1px)',offset:.55},{transform:'translate(0,0)'}],{duration:motion,easing:'ease-out'});
 }
}
 const renderBaseBattle67=render;
 render=function(...args){const result=renderBaseBattle67.apply(this,args);if(frame&&premium()&&Date.now()<frame.until&&state.battle===frame.b&&frame.b.enemy===frame.enemy){try{animateHit(frame);}catch(err){/* Art must never interrupt a turn. */}}return result;};
})();
