'use strict';
// Visual-only capture sequence. Outcome is rolled once by the existing battle engine.
const Capture19=(()=>{
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 async function animate(el,frames,ms){if(reduced())ms= Math.min(ms,80); if(!el.animate){await pause(ms);return;}const a=el.animate(frames,{duration:ms,easing:'ease-in-out',fill:'none'});try{await a.finished}catch{}}
 function sound(kind){Audio222.play(({hit:'ball-hit',shake:'shake',success:'capture',escape:'escape',throw:'throw',land:'ball-land'})[kind]);}
 async function play(success,roll,chance,name,ballType='ball'){
  const battle=document.getElementById('battle'),enemy=document.getElementById('enemyimg'),own=document.getElementById('ownimg'),log=document.getElementById('combatlog');
  if(!battle||!enemy||!own)return;
  const prevScroll=battle.scrollTop;let layer;
  try{
   battle.scrollTop=0;
   const br=battle.getBoundingClientRect(),er=enemy.getBoundingClientRect(),or=own.getBoundingClientRect();
   const size=Math.max(28,Math.min(52,br.width*.085)),x0=or.left+or.width*.65-br.left,y0=or.top+or.height*.53-br.top,x1=er.left+er.width*.5-br.left,y1=er.top+er.height*.5-br.top,ground=Math.min(br.height-size*.55,er.bottom-br.top-size*.30);
   layer=document.createElement('div');layer.className='capture-layer19';layer.setAttribute('aria-hidden','true');
   const ball=document.createElement('div');ball.className='capture-ball19';ball.style.width=ball.style.height=size+'px';ball.innerHTML='<span class="ball-glint19"></span><span class="ball-latch19"></span>';layer.append(ball);battle.append(layer);const original=ballType==='ball'&&typeof RomArt14!=='undefined'&&RomArt14.pack?.itemIcons?.ball;if(ballType!=='ball'){const im=document.createElement('img');im.className='capture-native22';im.src=itemIcon18(ballType);im.alt='';ball.append(im);ball.classList.add('capture-native-ball22');}if(typeof original==='string'&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(original)&&original.length<30000){const native=document.createElement('img');native.className='capture-native22';native.src=original;native.alt='';ball.append(native);ball.classList.add('capture-native-ball22');}
   const at=(x,y)=>{ball.style.left=x+'px';ball.style.top=y+'px'};at(x0,y0);
   const t=(x,y,r=0,scale=1)=>`translate(${x}px,${y}px) rotate(${r}deg) scale(${scale})`;
   // The ball travels in an arc from the player's side to the wild Pokémon.
   sound('throw');await animate(ball,[{transform:t(-size/2,-size/2)},{transform:t((x1-x0)*.48-size/2,(y1-y0)*.48-size/2-Math.min(65,br.height*.18),160,1.1),offset:.48},{transform:t(x1-x0-size/2,y1-y0-size/2,360)}],520);at(x1,y1);
   sound('hit');layer.classList.add('capture-impact19');
   const flash=document.createElement('span');flash.className='capture-flash19';flash.style.left=x1+'px';flash.style.top=y1+'px';layer.append(flash);const halo=document.createElement('span');halo.className='capture-halo22';halo.style.left=x1+'px';halo.style.top=y1+'px';layer.append(halo);animate(halo,[{transform:'translate(-50%,-50%) scale(.3)',opacity:1},{transform:'translate(-50%,-50%) scale(2.3)',opacity:0}],360).then(()=>halo.remove());
   await Promise.all([animate(flash,[{transform:'translate(-50%,-50%) scale(.3)',opacity:.85},{transform:'translate(-50%,-50%) scale(2.8)',opacity:0}],320),animate(enemy,[{opacity:1,filter:'brightness(1)'},{opacity:0,filter:'brightness(4)'}],270)]);flash.remove();enemy.classList.add('capture-hidden19');
   await animate(ball,[{transform:t(-size/2,-size/2)},{transform:t(-size/2,ground-y1-size/2),offset:.75},{transform:t(-size/2,ground-y1-size/2-6),offset:.88},{transform:t(-size/2,ground-y1-size/2)}],330);at(x1,ground);sound('land');
   // Failure may break out before the third shake; no extra probability roll.
   const shakes=success?3:Math.min(2,Math.floor(Math.max(0,1-(roll-chance)/Math.max(.000001,1-chance))*3));
   for(let i=0;i<shakes;i++){log.textContent=`A Pokébola balançou… (${i+1}/3)`;await pause(reduced()?45:170);sound('shake');await animate(ball,[{transform:t(-size/2,-size/2)},{transform:t(-size/2-3,-size/2,-24)},{transform:t(-size/2+3,-size/2,24)},{transform:t(-size/2,-size/2)}],330);}
   if(success){sound('success');ball.classList.add('capture-locked19');log.textContent=`Clique! ${name} foi capturado!`;const stars=document.createElement('span');stars.className='capture-stars19';stars.style.left=x1+'px';stars.style.top=ground+'px';stars.textContent='✦  ✧  ✦';layer.append(stars);await animate(stars,[{transform:'translate(-50%,-50%) scale(.4)',opacity:0},{transform:'translate(-50%,-105%) scale(1)',opacity:1,offset:.35},{transform:'translate(-50%,-180%) scale(1.15)',opacity:0}],650);await pause(reduced()?80:260);}
   else{sound('escape');log.textContent=`${name} escapou!`;await animate(ball,[{opacity:1,transform:t(-size/2,-size/2)},{opacity:0,transform:t(-size/2,-size/2,35,1.6)}],230);enemy.classList.remove('capture-hidden19');await animate(enemy,[{opacity:0,filter:'brightness(3)'},{opacity:1,filter:'brightness(1)'}],250);}
  }catch(err){console.warn('Animação de captura indisponível; resultado preservado.',err)}finally{layer?.remove();enemy.classList.remove('capture-hidden19');if(!success)battle.scrollTop=prevScroll;}
 }
 return {play};
})();
