(function(){
'use strict';
window.prototypeGames132=window.prototypeGames132||[];
window.prototypeGames132.push({
 id:'snack',title:'Lanche do Snorlax',tag:'COLETA',desc:'Ajude Snorlax a pegar as frutas que caem do pomar. Evite os brócolis que Snorlax não quer e mantenha a sequência de acertos!',controls:'Arraste, toque na arena ou use ← →. Botões de movimento também disponíveis.',art:'meadow',
 mount(root,ctx){
 const W=720,H=400,DURATION=30,FLOOR=362,ART={w:196,h:190},MOVE_MIN=45;
 // Normalized mouth ellipse in the dedicated front-facing artwork. Keep this aligned
 // with the image's true open cavity, not the character's bounding box.
 const MOUTH={cx:105/210,cy:58/200,rx:32/210,ry:17/200};
 // Self-contained, original vector artwork; no external requests or raster dependency.
 const snorlaxArt='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="210" height="200" viewBox="0 0 210 200">
<defs>
  <linearGradient id="fur" x1=".15" y1="0" x2=".85" y2="1" gradientUnits="objectBoundingBox">
    <stop offset="0" stop-color="#6aa39a"/><stop offset=".5" stop-color="#417b79"/><stop offset="1" stop-color="#28545d"/>
  </linearGradient>
  <linearGradient id="cream" x1=".12" y1="0" x2=".75" y2="1" gradientUnits="objectBoundingBox">
    <stop offset="0" stop-color="#fff3ce"/><stop offset=".52" stop-color="#f3dbad"/><stop offset="1" stop-color="#d8b98b"/>
  </linearGradient>
  <linearGradient id="mouth" x2="0" y2="1" gradientUnits="objectBoundingBox">
    <stop offset="0" stop-color="#3a2532"/><stop offset="1" stop-color="#100f19"/>
  </linearGradient>
  <linearGradient id="tongue" x2="0" y2="1" gradientUnits="objectBoundingBox">
    <stop offset="0" stop-color="#e88e95"/><stop offset="1" stop-color="#b35366"/>
  </linearGradient>
  <clipPath id="cavity"><ellipse cx="105" cy="58" rx="32" ry="17"/></clipPath>
</defs>
<!-- Round, seated shape: heavy painterly outlines and warm, subtle highlights. -->
<g stroke="#153b43" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
 <path fill="url(#fur)" d="M64 83c-20 2-34 17-43 35C9 142 8 164 26 167c12 2 24-9 33-25l13-31zm82 0c20 2 34 17 43 35 12 24 13 46-5 49-12 2-24-9-33-25l-13-31z"/>
 <path fill="url(#fur)" d="M105 69c46 0 77 28 81 68 3 32-9 51-37 55-12 2-28 0-44 0-16 0-32 2-44 0-28-4-40-23-37-55C28 97 59 69 105 69z"/>
 <path fill="url(#cream)" d="M105 99c-34 0-58 25-58 53 0 25 18 35 58 35s58-10 58-35c0-28-24-53-58-53z"/>
 <path fill="none" stroke="#fff4d8" stroke-width="3" opacity=".6" d="M61 139c7-13 16-21 30-25"/>
 <path fill="url(#cream)" d="M43 170c-18 0-28 10-28 18 0 10 19 10 35 10 13 0 21-5 21-12 0-8-12-16-28-16zM167 170c18 0 28 10 28 18 0 10-19 10-35 10-13 0-21-5-21-12 0-8 12-16 28-16z"/>
 <path fill="#fff5d2" stroke-width="2" d="M26 183l-2-7 9 4m8-2 3-8 5 8m135 5 2-7-9 4m-8-2-3-8-5 8"/>
 <path fill="url(#fur)" d="M48 38 42 6c7-1 18 3 29 16 10-6 21-9 34-9s24 3 34 9c11-13 22-17 29-16l-6 32c8 10 13 21 13 32 0 25-24 37-70 37S35 95 35 70c0-11 5-22 13-32z"/>
 <path fill="#89b6a8" stroke="none" opacity=".43" d="m47 11 5 20 10-8c-4-5-9-10-15-12zm116 0-5 20-10-8c4-5 9-10 15-12z"/>
 <path fill="url(#cream)" stroke-width="2.6" d="M46 62c1-18 14-32 30-34 13-2 21 5 29 10 8-5 16-12 29-10 16 2 29 16 30 34 2 24-17 37-59 37S44 86 46 62z"/>
 <!-- A happy closed-eye expression, broad opening and two tiny fangs. -->
 <path d="M58 46q8-8 17 0m60 0q8-8 17 0" fill="none" stroke="#28515a" stroke-width="3.2"/>
 <ellipse cx="67" cy="59" rx="8" ry="3.2" fill="#e9ad9e" stroke="none" opacity=".58"/>
 <ellipse cx="143" cy="59" rx="8" ry="3.2" fill="#e9ad9e" stroke="none" opacity=".58"/>
 <ellipse cx="105" cy="58" rx="33.5" ry="18.5" fill="#132a31" stroke="#253b42" stroke-width="2.8"/>
 <ellipse cx="105" cy="58" rx="32" ry="17" fill="url(#mouth)" stroke="none"/>
 <g clip-path="url(#cavity)" stroke="none">
  <ellipse cx="105" cy="70" rx="21" ry="8.5" fill="url(#tongue)"/>
  <path d="M82 42h8l-5 8zm38 0h8l-3 8z" fill="#fff2d2"/>
  <path d="M95 70q10-5 20 0" fill="none" stroke="#f4a4aa" stroke-width="1.4" opacity=".65"/>
 </g>
 <path fill="none" stroke="#fff4df" opacity=".7" stroke-width="2" d="M92 85q13 3 26 0"/>
</g>
</svg>`);
 root.innerHTML='<section class="snack132" aria-label="Lanche do Snorlax"><div class="snack132-hud"><div><small>POMAR DO VALE</small><b>O lanche da tarde</b></div><div class="snack132-meters"><span>🍓 <b data-snack-score>0</b> pts</span><span>✦ <b data-snack-combo>0</b> combo</span><span>◷ <b data-snack-time>30</b>s</span></div></div><div class="snack132-field"><canvas width="720" height="400" tabindex="0" aria-label="Arena de coleta. Use as setas esquerda e direita para mover Snorlax."></canvas><div class="snack132-overlay"><small>DESAFIO DE 30 SEGUNDOS</small><h3>Um banquete de frutas!</h3><p>Mire na boca aberta do Snorlax!<br>🍓 +10 · ✦ fruta dourada +25<br>🥦 brócolis −15 e perde a sequência.</p><button class="snack132-play">Começar</button></div><div class="snack132-toast" role="status" aria-live="polite"></div></div><div class="snack132-controls"><button data-snack-dir="-1" aria-label="Mover para esquerda">←</button><span>Alinhe a boca com a fruta<br><small>3 acertos seguidos dão bônus</small></span><button data-snack-dir="1" aria-label="Mover para direita">→</button></div><small class="snack132-note">'+(ctx.ticketCost?'Ingresso de ₽ '+ctx.ticketCost+' · 1 ficha ao concluir.':'Protótipo independente · sem moedas, prêmios ou alteração do save.')+'</small></section>';
 const canvas=root.querySelector('canvas'),g=canvas.getContext('2d'),overlay=root.querySelector('.snack132-overlay'),play=root.querySelector('.snack132-play'),scoreNode=root.querySelector('[data-snack-score]'),comboNode=root.querySelector('[data-snack-combo]'),timeNode=root.querySelector('[data-snack-time]'),toast=root.querySelector('.snack132-toast');
 const assets={}; let disposed=false;
 for(const key of ['meadow','snorlaxMouth','berry','star']){
   const src=key==='snorlaxMouth'?snorlaxArt:ctx.asset(key);if(src){const im=new Image();im.onload=()=>{if(!disposed&&!running)drawIdle();};im.src=src;assets[key]=im;}
 }
 let x=W/2,target=x,keys=new Set(),held=0,pointer=false,items=[],particles=[],score=0,combo=0,best=0,caught=0,bad=0,start=0,last=0,next=0,running=false,raf=0,remaining=DURATION,toastUntil=0,lastText='',reportTime=-1,reportScore=-1;
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const ready=im=>im&&im.complete&&im.naturalWidth>0;
 const srcBox=(im,x,y,w,h)=>{if(!ready(im))return false;const scale=Math.min(w/im.naturalWidth,h/im.naturalHeight),dw=im.naturalWidth*scale,dh=im.naturalHeight*scale;g.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);return true;};
 function circle(cx,cy,r,c){g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.fillStyle=c;g.fill();}
 function drawBackground(){
  if(ready(assets.meadow)){
   const im=assets.meadow,s=Math.max(W/im.naturalWidth,H/im.naturalHeight),dw=im.naturalWidth*s,dh=im.naturalHeight*s;g.drawImage(im,(W-dw)/2,(H-dh)/2,dw,dh);
  }else{const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#214560');sky.addColorStop(.65,'#65b7a8');sky.addColorStop(1,'#438052');g.fillStyle=sky;g.fillRect(0,0,W,H);for(let i=0;i<9;i++){circle(i*105,282,90,'#326f51');}}
  const fog=g.createLinearGradient(0,0,0,H);fog.addColorStop(0,'rgba(3,17,30,.12)');fog.addColorStop(.65,'rgba(3,17,30,.12)');fog.addColorStop(1,'rgba(3,17,30,.7)');g.fillStyle=fog;g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(247,213,133,.36)';g.lineWidth=2;g.setLineDash([7,9]);g.beginPath();g.moveTo(0,FLOOR+12);g.lineTo(W,FLOOR+12);g.stroke();g.setLineDash([]);
 }
 function mouthAt(px){
  const im=assets.snorlaxMouth;
  if(!ready(im))return {cx:px,cy:FLOOR-135,rx:30,ry:14};
  const k=Math.min(ART.w/im.naturalWidth,ART.h/im.naturalHeight),dw=im.naturalWidth*k,dh=im.naturalHeight*k;
  return {cx:px-dw/2+dw*MOUTH.cx,cy:FLOOR-ART.h+(ART.h-dh)/2+dh*MOUTH.cy,rx:dw*MOUTH.rx,ry:dh*MOUTH.ry};
 }
 // The fruit's centre must cross the opening's horizontal centreline. Interpolate
 // the moving mouth's x at the precise crossing time; do not score body overlaps,
 // rim grazes, or a fruit already passing below the mouth.
 function mouthCross(o,oldY,newY,oldX,newX){
  const a=mouthAt(oldX),b=mouthAt(newX),dy=newY-oldY;
  if(dy<=0||oldY>=a.cy||newY<b.cy)return false;
  const u=(a.cy-oldY)/dy,cx=a.cx+(b.cx-a.cx)*u;
  return Math.abs(o.x-cx)<=Math.max(0,b.rx-o.r*.55);
 }
 function drawSnorlax(){
  g.save();g.translate(x,FLOOR);g.fillStyle='rgba(0,0,0,.30)';g.beginPath();g.ellipse(0,7,64,10,0,0,Math.PI*2);g.fill();
  if(!srcBox(assets.snorlaxMouth,-ART.w/2,-ART.h,ART.w,ART.h)){
    // Original fallback: a front-facing Snorlax with a clearly visible mouth
    // whose centre/radius are the exact same numbers used by collision.
    const oval=(cx,cy,rx,ry,col)=>{g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);g.fillStyle=col;g.fill();};
    oval(0,-67,77,70,'#315d65');oval(0,-53,53,51,'#f0d1a0');
    oval(-66,-63,24,40,'#315d65');oval(66,-63,24,40,'#315d65');
    oval(-42,-9,33,16,'#e7c9a1');oval(42,-9,33,16,'#e7c9a1');
    circle(-39,-163,22,'#315d65');circle(39,-163,22,'#315d65');
    oval(0,-142,57,42,'#315d65');oval(0,-140,42,31,'#efcf9f');
    g.strokeStyle='#1d3139';g.lineWidth=4;g.beginPath();g.moveTo(-32,-151);g.lineTo(-17,-154);g.moveTo(17,-154);g.lineTo(32,-151);g.stroke();
    oval(0,-135,30,14,'#211f29');oval(0,-129,18,5,'#c26a78');
  }
  g.restore();
 }
 function drawItem(o){
  g.save();g.translate(o.x,o.y);g.rotate(Math.sin(o.y/32+o.phase)*.12);
  const col=o.type==='gold'?'#ffcf4f':o.type==='bad'?'#bd6d9e':'#ff6b75';
  g.shadowColor=col;g.shadowBlur=15;circle(0,0,o.r+3,col+'44');g.shadowBlur=0;circle(0,0,o.r,'rgba(12,23,32,.88)');
  if(o.type==='bad'){g.save();g.scale(o.r/12,o.r/12);g.fillStyle='#83bb69';g.fillRect(-2,1,4,8);circle(-5,-3,5,'#25864e');circle(1,-6,5.5,'#35a45b');circle(6,-2,4.5,'#21764a');circle(-2,-4,3,'#68c975');circle(2,-7,2,'#a6db83');g.restore();}
  else if(!srcBox(o.type==='gold'?assets.star:assets.berry,-o.r+2,-o.r+2,o.r*2-4,o.r*2-4)){g.font='21px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(o.type==='gold'?'✦':'🍓',0,0);}
  g.restore();
 }
 function draw(){
   drawBackground();
   drawSnorlax();
   // The small gold ellipse outlines the real opening; a subtle guide above it
   // makes aiming legible, especially on mobile. Fruit is drawn in front.
   const m=mouthAt(x);
   g.strokeStyle='rgba(255,232,153,.7)';g.lineWidth=1.8;g.setLineDash([4,5]);
   g.beginPath();g.moveTo(m.cx,m.cy-m.ry-4);g.lineTo(m.cx,m.cy-m.ry-55);g.stroke();
   g.setLineDash([]);g.beginPath();g.ellipse(m.cx,m.cy,m.rx+2,m.ry+2,0,0,Math.PI*2);g.stroke();
   for(const o of items)drawItem(o);
   for(const p of particles){g.globalAlpha=clamp(p.life/.75,0,1);g.fillStyle=p.color;g.font='bold 19px sans-serif';g.textAlign='center';g.strokeStyle='#102130';g.lineWidth=3;g.strokeText(p.text,p.x,p.y);g.fillText(p.text,p.x,p.y);g.globalAlpha=1;}
 }
 function drawIdle(){if(!disposed)draw();}
 function stats(t,force=false){scoreNode.textContent=score;comboNode.textContent=combo;timeNode.textContent=Math.ceil(remaining);if(force||score!==reportScore||Math.ceil(remaining)!==reportTime){reportScore=score;reportTime=Math.ceil(remaining);ctx.update(score,reportTime+'s');}if(t>toastUntil&&lastText){toast.textContent='';lastText='';}}
 function spawn(elapsed){
   const roll=Math.random(),type=roll<.20?'bad':roll<.30?'gold':'berry';
   items.push({x:26+Math.random()*(W-52),y:-22,r:type==='gold'?13:12,type,phase:Math.random()*6,vy:125+Math.random()*55+elapsed*3.0});
 }
 function feedback(text,color,pos,t){
   particles.push({text,color,x:pos,y:mouthAt(x).cy-12,life:.75});toast.textContent=text;lastText=text;toastUntil=t+900;
 }
 function catchItem(o,t){
   if(o.type==='bad'){bad++;score=Math.max(0,score-15);combo=0;feedback('−15 · Brócolis!', '#ff9bab',o.x,t);return;}
   caught++;combo++;best=Math.max(best,combo);const bonus=combo%3===0?15:0,base=o.type==='gold'?25:10;
   score+=base+bonus;feedback('+'+(base+bonus)+(bonus?' · Combo!':''),o.type==='gold'?'#fadc75':'#b6ffbe',o.x,t);
 }
 function finish(t){
   if(!running)return;
   running=false;remaining=0;raf=0;keys.clear();held=0;pointer=false;stats(t,true);
   overlay.querySelector('small').textContent='RESULTADO DO POMAR';overlay.querySelector('h3').textContent=score+' pontos';overlay.querySelector('p').textContent=caught+' frutas boas · '+bad+' brócolis · melhor sequência: '+best;play.textContent=ctx.ticketCost?'Jogar novamente · ₽ '+ctx.ticketCost:'Jogar novamente';overlay.hidden=false;
   ctx.finish(score,caught+' frutas boas · sequência '+best);
 }
 function frame(t){
   if(!running||disposed)return;
   const elapsed=(t-start)/1000,dt=Math.min(.06,Math.max(0,(t-last)/1000));last=t;remaining=Math.max(0,DURATION-elapsed);
   if(remaining<=0){finish(t);return;}
   const direction=(keys.has('ArrowRight')||keys.has('d')?1:0)-(keys.has('ArrowLeft')||keys.has('a')?1:0)||held;
   const previousX=x;
   if(direction){x=clamp(x+direction*385*dt,MOVE_MIN,W-MOVE_MIN);target=x;}else{x+=clamp(target-x,-460*dt,460*dt);}
   if(t>=next){spawn(elapsed);next=t+Math.max(390,800-elapsed*11);}
   for(let i=items.length-1;i>=0;i--){const o=items[i],prev=o.y;o.y+=o.vy*dt;
    // Only a downward mouth crossing can resolve a catch.
    if(mouthCross(o,prev,o.y,previousX,x)){catchItem(o,t);items.splice(i,1);continue;}
    if(o.y>H+o.r){if(o.type!=='bad')combo=0;items.splice(i,1);}
   }
   particles=particles.filter(p=>{p.life-=dt;p.y-=38*dt;return p.life>0;});
   stats(t);draw();raf=requestAnimationFrame(frame);
 }
 function begin(){if(disposed||running)return;if(typeof ctx.begin==='function')return ctx.begin(beginPaid);return beginPaid();}
 function beginPaid(){
   if(disposed)return;if(raf)cancelAnimationFrame(raf);
   x=target=W/2;keys.clear();held=0;pointer=false;items=[];particles=[];score=combo=best=caught=bad=0;remaining=DURATION;toast.textContent='';lastText='';toastUntil=0;reportTime=reportScore=-1;
   overlay.hidden=true;running=true;start=last=performance.now();next=start+250;stats(start,true);canvas.focus({preventScroll:true});draw();raf=requestAnimationFrame(frame);
 }
 function movePointer(e){const r=canvas.getBoundingClientRect();if(r.width>0)target=clamp((e.clientX-r.left)*W/r.width,MOVE_MIN,W-MOVE_MIN);}
 const handlers=[];
 function on(el,event,fn,options){el.addEventListener(event,fn,options);handlers.push(()=>el.removeEventListener(event,fn,options));}
 if(ctx.ticketCost)play.textContent='Começar · ₽ '+ctx.ticketCost;on(play,'click',begin);
 on(canvas,'pointerdown',e=>{if(!running)return;e.preventDefault();pointer=true;canvas.setPointerCapture?.(e.pointerId);movePointer(e);canvas.focus({preventScroll:true});});
 on(canvas,'pointermove',e=>{if(running&&pointer)movePointer(e);});
 on(canvas,'pointerup',()=>pointer=false);on(canvas,'pointercancel',()=>pointer=false);on(canvas,'lostpointercapture',()=>pointer=false);
 on(root,'keydown',e=>{if(!running)return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(['ArrowLeft','ArrowRight','a','d'].includes(k)){e.preventDefault();keys.add(k);}});
 on(root,'keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
 on(window,'blur',()=>{keys.clear();held=0;pointer=false;});
 on(root,'focusout',()=>{keys.clear();held=0;});
 for(const btn of root.querySelectorAll('[data-snack-dir]')){
  const dir=Number(btn.dataset.snackDir);
  on(btn,'pointerdown',e=>{if(!running)return;e.preventDefault();held=dir;btn.setPointerCapture?.(e.pointerId);target=x;});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])on(btn,event,()=>{if(held===dir)held=0;});
  on(btn,'click',e=>{if(running&&e.detail===0){target=clamp(x+dir*76,MOVE_MIN,W-MOVE_MIN);}});
 }
 drawIdle();
 return ()=>{disposed=true;running=false;if(raf)cancelAnimationFrame(raf);handlers.forEach(f=>f());for(const im of Object.values(assets))im.onload=null;keys.clear();items.length=particles.length=0;};
 }
});
})();
