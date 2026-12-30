(function(){
'use strict';
/* Private standalone proof: fixed-camera renders of genuine ROM motion.
   Only game movement, food, hit effects and interface are our new code. */
const FRAME_DATA={"tile":320,"cols":6,"frames":[{"source":60,"mouth":[0.4995,0.3628,459,[146,106,174,126]],"aux":[2,12]},{"source":63,"mouth":[0.4999,0.4528,217,[153,135,167,154]],"aux":[2,11]},{"source":66,"mouth":[0.5039,0.4179,218,[154,124,168,143]],"aux":[2,11]},{"source":69,"mouth":[0.5085,0.4055,225,[156,120,170,139]],"aux":[2,11]},{"source":72,"mouth":[0.5156,0.3954,230,[158,116,172,136]],"aux":[2,11]},{"source":75,"mouth":[0.523,0.3826,229,[160,112,175,132]],"aux":[2,11]},{"source":78,"mouth":[0.5307,0.3757,232,[163,110,177,130]],"aux":[2,11]},{"source":81,"mouth":[0.536,0.37,224,[165,108,179,128]],"aux":[2,11]},{"source":84,"mouth":[0.5408,0.3695,227,[166,108,180,128]],"aux":[2,11]},{"source":87,"mouth":[0.5407,0.373,226,[166,109,180,129]],"aux":[2,11]},{"source":90,"mouth":[0.5348,0.3794,223,[164,111,178,131]],"aux":[2,11]},{"source":93,"mouth":[0.5224,0.3885,224,[160,114,174,134]],"aux":[2,11]},{"source":96,"mouth":[0.5062,0.3983,230,[155,117,169,137]],"aux":[2,11]},{"source":99,"mouth":[0.4885,0.407,226,[149,120,163,140]],"aux":[2,11]},{"source":102,"mouth":[0.4718,0.4158,219,[144,123,158,142]],"aux":[2,11]},{"source":105,"mouth":[0.4588,0.4246,213,[140,126,154,145]],"aux":[2,11]},{"source":108,"mouth":[0.4536,0.4315,213,[138,128,152,147]],"aux":[2,11]},{"source":111,"mouth":[0.4586,0.4355,213,[140,130,154,149]],"aux":[2,11]},{"source":114,"mouth":[0.4719,0.4408,217,[144,131,158,150]],"aux":[2,11]},{"source":117,"mouth":[0.4914,0.4424,215,[150,132,164,151]],"aux":[2,11]},{"source":120,"mouth":[0.5124,0.4375,218,[157,130,171,149]],"aux":[2,11]},{"source":123,"mouth":[0.5295,0.4308,218,[162,128,177,147]],"aux":[2,11]},{"source":126,"mouth":[0.54,0.4185,222,[166,124,180,143]],"aux":[2,11]},{"source":129,"mouth":[0.5411,0.3946,224,[166,116,180,136]],"aux":[2,11]},{"source":132,"mouth":[0.5326,0.3352,229,[160,100,181,114]],"aux":[2,9]},{"source":135,"mouth":null,"aux":[2,6]},{"source":138,"mouth":null,"aux":[2,6]},{"source":141,"mouth":null,"aux":[2,6]},{"source":144,"mouth":null,"aux":[2,6]},{"source":147,"mouth":null,"aux":[2,6]},{"source":150,"mouth":null,"aux":[2,6]},{"source":153,"mouth":null,"aux":[2,6]},{"source":156,"mouth":null,"aux":[2,6]},{"source":159,"mouth":null,"aux":[2,6]}]};
const W=720,H=420,SIZE=270,GROUND=393,MOUTH_ASSIST=9,MOUTH_VERTICAL=6;
const top=GROUND-SIZE*.89;
const frames=FRAME_DATA.frames;
const bySource=new Map(frames.map((f,i)=>[f.source,i]));
const index=n=>bySource.get(n);
const CLIPS={
 idle:[144,147,150,153,156,159,156,153,150,147].map(index),
 opening:[150,144,138,135,132,129,126].map(index),
 open:[69,72,75,78,81,84,87,90,93,96,99,102,105,108,111,114,117,120,123,126,123,120,117,114,111,108,105,102,99,96,93,90,87,84,81,78,75,72].map(index),
 chew:[129,132,135,138,141,144,147].map(index)
};
const frameAt=(clip,t)=>CLIPS[clip][Math.min(CLIPS[clip].length-1,Math.floor(t/(clip==='opening'?0.030:clip==='chew'?0.045:.08)))];
const wrapFrame=(clip,t)=>CLIPS[clip][Math.floor(t/.08)%CLIPS[clip].length];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function mouthPoint(x,frame){
 const m=frames[frame]?.mouth;if(!m)return null;
 return {x:x-SIZE/2+m[0]*SIZE,y:top+m[1]*SIZE,rx:(m[3][2]-m[3][0]+1)*SIZE/FRAME_DATA.tile*.5};
}
function didCatch(food,oldY,mouth,previousMouth){
 if(!mouth || !previousMouth || food.y<=oldY)return false;
 // Intersect relative swept motion with the mouth, not the model/body bounds.
 const start=oldY-previousMouth.y,end=food.y-mouth.y;
 // Small vertical acceptance window around the mouth only. It never extends to the belly.
 if(Math.min(start,end)>MOUTH_VERTICAL||Math.max(start,end)<-MOUTH_VERTICAL)return false;
 const time=end===start?1:clamp(-start/(end-start),0,1);
 const mx=previousMouth.x+(mouth.x-previousMouth.x)*time;
 const rx=previousMouth.rx+(mouth.rx-previousMouth.rx)*time;
 // A fruit is edible only if its radius actually overlaps the mouth horizontally.
 return Math.abs(food.x-mx)<=rx+food.r*.72+MOUTH_ASSIST;
}
function makeGame(random=Math.random){
 return {time:0,score:0,combo:0,peak:0,caught:0,bad:0,miss:0,x:W/2,target:W/2,foods:[],texts:[],spark:[],spawn:.30,phase:'idle',phaseT:0,frame:CLIPS.idle[0],random,ended:false};
}
function spawnFood(s){
 const roll=s.random(),type=roll<.19?'bad':roll>.88?'gold':'berry';
 const r=type==='gold'?13:12;
 const x=92+s.random()*(W-184),v=120+100*s.time/35+s.random()*23;
 s.foods.push({type,x,y:-r-7,r,v,spin:(s.random()-.5)*1.6,a:s.random()*6.28});
}
function setPhase(s,p){s.phase=p;s.phaseT=0;s.frame=CLIPS[p][0]}
function award(s,food,m){
 let delta;
 if(food.type==='bad'){s.bad++;s.combo=0;delta=-15;}
 else {s.caught++;s.combo++;s.peak=Math.max(s.peak,s.combo);delta=(food.type==='gold'?25:10)+(s.combo%3===0?10:0);}
 s.score=Math.max(0,s.score+delta);
 s.texts.push({x:m.x,y:m.y-24,text:delta>0?'+'+delta:'−15',color:delta>0?'#ffdf89':'#ff858b',ttl:.9});
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;s.spark.push({x:m.x,y:m.y,vx:Math.cos(a)*80,vy:Math.sin(a)*65-30,ttl:.5,color:food.type==='bad'?'#81cc85':'#ffdf89'});}
 setPhase(s,'chew');
}
function step(s,dt,keys={}){
 if(s.ended)return;
 dt=clamp(dt,0,.033);const previous=mouthPoint(s.x,s.frame);
 s.time+=dt;
 if(keys.left||keys.right){s.target=clamp(s.target+(keys.right?1:-1)*340*dt,88,W-88);}
 const movement=clamp(s.target-s.x,-480*dt,480*dt);s.x=clamp(s.x+movement,88,W-88);
 s.spawn-=dt;if(s.spawn<=0&&s.time<32.0){spawnFood(s);s.spawn+=Math.max(.62,1.03-s.time*.011);}
 const baseline=top+.45*SIZE;
 const approaching=s.foods.some(f=>f.y>baseline-155 && f.y<baseline+24);
 s.phaseT+=dt;
 if(s.phase==='idle'&&approaching){setPhase(s,'opening');}
 else if(s.phase==='opening'&&s.phaseT>=CLIPS.opening.length*.03){setPhase(s,'open');}
 else if(s.phase==='open'&&!approaching){setPhase(s,'chew');}
 else if(s.phase==='chew'&&s.phaseT>=CLIPS.chew.length*.045){setPhase(s,approaching?'opening':'idle');}
 s.frame=s.phase==='idle'||s.phase==='open'?wrapFrame(s.phase,s.phaseT):frameAt(s.phase,s.phaseT);
 let mouth=mouthPoint(s.x,s.frame);
 const remaining=[];
 for(const food of s.foods){
  const old=food.y;food.y+=food.v*dt;food.a+=food.spin*dt;
  // During the actual closing frames, new food cannot be scored.
  if(s.phase==='open'&&didCatch(food,old,mouth,previous)){award(s,food,mouth);mouth=null;continue;}
  if(food.y-food.r>H){if(food.type!=='bad'){s.miss++;s.combo=0;}continue;}
  remaining.push(food);
 }
 s.foods=remaining;
 for(const t of s.texts){t.y-=38*dt;t.ttl-=dt;}s.texts=s.texts.filter(t=>t.ttl>0);
 for(const p of s.spark){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=110*dt;p.ttl-=dt;}s.spark=s.spark.filter(p=>p.ttl>0);
 if(s.time>=35){s.time=35;s.ended=true;s.foods=[];setPhase(s,'idle');}
}
if(typeof document==='undefined'&&typeof module!=='undefined'&&module.exports){module.exports={makeGame,step,mouthPoint,didCatch,award,CLIPS,frames,W,H,SIZE,GROUND,top};}
else{
 const register={id:'snack',title:'Lanche do Snorlax',tag:'COLETA',desc:'Ajude Snorlax a pegar as frutas no pomar em 35 segundos. Acerte a boca, evite brócolis e acumule combos!',controls:'Arraste, toque na arena ou use as setas. Mire na boca aberta.',art:'meadow',
 mount(root,host){
 root.innerHTML=`<section class="snack134" aria-label="Lanche do Snorlax 3D">
 <div class="s134-hud"><div><span>PONTOS</span><b data-s134="score">0</b></div><div><span>COMBO</span><b data-s134="combo">0×</b></div><div><span>TEMPO</span><b data-s134="timer">35s</b></div><div><span>FRUTAS</span><b data-s134="count">0</b></div></div>
 <div class="s134-stage"><canvas data-s134="game" width="720" height="420" tabindex="0" aria-label="Arena: arraste ou toque para mover Snorlax; use setas esquerda e direita."></canvas>
 <div class="s134-badge">● POMAR DOS ECOS</div>
 <div class="s134-overlay" data-s134="intro"><div class="s134-story"><img class="s134-portrait" data-s134="ia" alt="IA"><div><small>IA · MESTRE DOS JOGOS</small><h2>Hora do lanche!</h2><p>Quando as frutas caírem, leve o Snorlax até elas. Ele abre a boca e só come o alimento que acertar a boca de verdade. Evite brócolis!</p><button type="button" class="s134-primary" data-s-start data-s134="play" disabled>Carregando animação…</button><small class="s134-micro" data-s134="cost">35 segundos · 1–8 fichas ao concluir</small></div></div></div>
 <div class="s134-overlay" data-s134="result" hidden><div class="s134-summary"><small>DESAFIO CONCLUÍDO</small><h2>Que banquete!</h2><strong data-s134="finalScore">0</strong><p data-s134="finalDetails"></p><button type="button" class="s134-primary" data-s134="retry">Jogar novamente</button></div></div>
 </div><div class="s134-actions"><button class="s134-move" data-s134="left" aria-label="Mover para esquerda">←</button><div class="s134-help"><b data-s134="hint">Alinhe a boca com a fruta.</b>Arraste, toque na arena ou use ← →.</div><button class="s134-move" data-s134="right" aria-label="Mover para direita">→</button></div>
 <div class="s134-legend"><div><span>🍓 <b>+10</b></span><span>🍊 fruta dourada <b>+25</b></span><span>🥦 <b class="s134-minus">−15</b></span><span>3 acertos = bônus</span></div><label><input type="checkbox" data-s134="guide" checked> Mostrar mira da boca</label></div>
 </section>`;
 const $=s=>root.querySelector('[data-s134="'+s.replace(/^#/,'')+'"]'),canvas=$('#game'),g=canvas.getContext('2d'),sprite=new Image(),berry=new Image(),land=new Image(),ctx={left:false,right:false};
 const ids={score:$('#score'),combo:$('#combo'),timer:$('#timer'),count:$('#count'),intro:$('#intro'),panel:$('#result'),btn:$('#play'),guide:$('#guide'),hint:$('#hint')};
 const handlers=[];let disposed=false,reportedScore=-1,reportedTime=-1;
 function on(el,type,fn){el.addEventListener(type,fn);handlers.push(()=>el.removeEventListener(type,fn));}
 function report(force=false){const t=Math.ceil(35-s.time);if(force||s.score!==reportedScore||t!==reportedTime){reportedScore=s.score;reportedTime=t;host.update(s.score,t+'s');}}
 let s=makeGame(),running=false,raf=0,prev=0,aim=false,guide=true,startDelay=0;
 const DPR=Math.min(window.devicePixelRatio||1,2);
 canvas.width=W*DPR;canvas.height=H*DPR;
 function text(v,x,y,size,color='#ffefc0'){g.font='800 '+size+'px system-ui';g.textAlign='center';g.lineJoin='round';g.strokeStyle='#142434';g.lineWidth=3;g.strokeText(v,x,y);g.fillStyle=color;g.fillText(v,x,y);}
 function drawFood(f){
  g.save();g.translate(f.x,f.y);g.rotate(f.a);g.shadowColor='#0a1526';g.shadowBlur=6;
  if(f.type==='bad'){
   g.fillStyle='#8ab15b';g.beginPath();g.roundRect(-3,-1,6,15,2);g.fill();g.shadowBlur=2;
   for(const [x,y,r,c] of [[-8,-3,7,'#2e733e'],[7,-4,8,'#3e9551'],[0,-9,9,'#286b43'],[1,-3,7,'#529f52'],[-5,-9,5,'#65ad67']]){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
  }else if(f.type==='gold'){
   g.shadowColor='#ffca4e';g.shadowBlur=12;g.fillStyle='#f5b440';g.beginPath();g.arc(0,0,12,0,Math.PI*2);g.fill();
   g.shadowBlur=0;g.fillStyle='#ffe99a';g.beginPath();g.arc(-3,-4,5,0,Math.PI*2);g.fill();g.fillStyle='#467d47';g.beginPath();g.ellipse(3,-12,7,4,-.55,0,Math.PI*2);g.fill();
  }else if(berry.complete&&berry.naturalWidth){g.drawImage(berry,-16,-16,32,32);}
  else{g.fillStyle='#ef657b';g.beginPath();g.arc(0,0,11,0,Math.PI*2);g.fill();}
  g.restore();
 }
 function draw(){
  g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
  if(land.complete&&land.naturalWidth){
   const r=Math.max(W/land.naturalWidth,H/land.naturalHeight),w=land.naturalWidth*r,h=land.naturalHeight*r;g.drawImage(land,(W-w)/2,(H-h)*.55,w,h);
  }else {g.fillStyle='#2b5d5a';g.fillRect(0,0,W,H);}
  const fade=g.createLinearGradient(0,0,0,H);fade.addColorStop(0,'#0f203a33');fade.addColorStop(.65,'#183a2b0b');fade.addColorStop(1,'#172b2c66');g.fillStyle=fade;g.fillRect(0,0,W,H);
  g.fillStyle='#0d252b66';g.beginPath();g.ellipse(s.x,GROUND-3,109,17,0,0,Math.PI*2);g.fill();
  if(sprite.complete&&sprite.naturalWidth){let i=s.frame,col=i%FRAME_DATA.cols,row=Math.floor(i/FRAME_DATA.cols),t=FRAME_DATA.tile;g.save();g.filter='brightness(1.24) saturate(1.19) contrast(1.03)';g.shadowBlur=4;g.shadowColor='#ffedac66';g.drawImage(sprite,col*t,row*t,t,t,s.x-SIZE/2,top,SIZE,SIZE);g.restore();}else{g.fillStyle='#396b69';g.beginPath();g.ellipse(s.x,GROUND-84,100,88,0,0,Math.PI*2);g.fill();g.fillStyle='#e6d3a7';g.beginPath();g.ellipse(s.x,GROUND-82,65,63,0,0,Math.PI*2);g.fill();}
  for(const food of s.foods)drawFood(food);
  const m=mouthPoint(s.x,s.frame);
  if(guide&&running&&m&&s.phase==='open'){
   g.strokeStyle='#fff2b37d';g.lineWidth=1.5;g.beginPath();g.ellipse(m.x,m.y,Math.max(12,m.rx+MOUTH_ASSIST),15,0,0,Math.PI*2);g.setLineDash([4,4]);g.stroke();g.setLineDash([]);
  }
  for(const p of s.spark){g.globalAlpha=clamp(p.ttl/.5,0,1);g.fillStyle=p.color;g.beginPath();g.arc(p.x,p.y,3,0,Math.PI*2);g.fill();}g.globalAlpha=1;
  for(const p of s.texts){g.globalAlpha=clamp(p.ttl/.35,0,1);text(p.text,p.x,p.y,21,p.color);}g.globalAlpha=1;
  if(startDelay>0)text(String(Math.ceil(startDelay)),W/2,H/2-18,72);
  ids.score.textContent=s.score;ids.combo.textContent=s.combo+'×';ids.timer.textContent=Math.ceil(35-s.time)+'s';ids.count.textContent=s.caught;
  report();
  ids.hint.textContent=running?(s.phase==='chew'?'Nhac!':s.phase==='open'?'Boca aberta · mire as frutas':'Aguardando as frutas…'):'Mova o Snorlax para alinhar a boca com a fruta.';
 }
 function frame(now){
  if(disposed||!running)return;let dt=prev?Math.min(.033,(now-prev)/1000):0;prev=now;
  if(startDelay>0){startDelay=Math.max(0,startDelay-dt);if(startDelay===0)prev=now;}else step(s,dt,ctx);
  draw();
  if(s.ended){running=false;ids.panel.hidden=false;$('#finalScore').textContent=s.score;$('#finalDetails').textContent=s.caught+' frutas comidas · melhor combo '+s.peak+'× · '+s.bad+' brócolis';host.finish(s.score,s.caught+' frutas comidas · melhor combo '+s.peak+'× · '+s.bad+' brócolis');$('#retry').focus({preventScroll:true});return;}
  raf=requestAnimationFrame(frame);
 }
 function start(){if(disposed||running||!sprite.complete||!sprite.naturalWidth)return;return typeof host.begin==='function'?host.begin(startPaid):startPaid();}
 function startPaid(){
  if(disposed||running)return;
  cancelAnimationFrame(raf);s=makeGame();running=true;ctx.left=ctx.right=aim=false;reportedScore=reportedTime=-1;prev=0;startDelay=2;ids.intro.hidden=true;ids.panel.hidden=true;canvas.focus({preventScroll:true});draw();raf=requestAnimationFrame(frame);
 }
 function setTarget(e){const b=canvas.getBoundingClientRect();if(!b.width)return;const x=(e.clientX-b.left)*W/b.width;const m=mouthPoint(s.x,s.frame);s.target=clamp(x-(m?m.x-s.x:0),88,W-88);}
 on(canvas,'pointerdown',e=>{if(!running)return;aim=true;canvas.setPointerCapture?.(e.pointerId);setTarget(e);e.preventDefault();});
 on(canvas,'pointermove',e=>{if(aim&&running)setTarget(e);});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(canvas,type,()=>aim=false);
 const keys={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};
 on(root,'keydown',e=>{const k=keys[e.key];if(k&&running){ctx[k]=true;e.preventDefault();}});
 on(root,'keyup',e=>{const k=keys[e.key];if(k)ctx[k]=false;});
 for(const k of ['left','right']){const b=$('#'+k);on(b,'pointerdown',e=>{if(!running)return;ctx[k]=true;b.setPointerCapture?.(e.pointerId);e.preventDefault();});for(const type of ['pointerup','pointercancel','lostpointercapture'])on(b,type,()=>ctx[k]=false);on(b,'blur',()=>ctx[k]=false);on(b,'click',e=>{if(running&&e.detail===0)s.target=clamp(s.x+(k==='left'?-1:1)*76,88,W-88);});}
 on(window,'blur',()=>{ctx.left=ctx.right=aim=false;prev=0;});on(root,'focusout',()=>{ctx.left=ctx.right=false;});
 on(ids.guide,'change',()=>{guide=ids.guide.checked;draw();});
 on(ids.btn,'click',start);on($('#retry'),'click',start);
 const price=host.ticketCost?' · ₽ '+host.ticketCost:'';
 $('#cost').textContent='35 segundos'+(host.ticketCost?' · Ingresso ₽ '+host.ticketCost+' · 1–8 fichas ao concluir.':' · Treino livre.');
 $('#retry').textContent='Jogar novamente'+price;
 function spriteReady(){if(disposed)return;ids.btn.disabled=false;ids.btn.textContent='✦ Começar'+price;draw();}
 function spriteFailed(){if(disposed)return;ids.btn.disabled=true;ids.btn.textContent='Animação indisponível';$('#cost').textContent='Não é possível iniciar sem os frames do Snorlax.';}
 on(sprite,'load',spriteReady);on(sprite,'error',spriteFailed);on(land,'load',()=>{if(!disposed)draw()});on(berry,'load',()=>{if(!disposed)draw()});
 const ia=host.asset('ia');if(ia)$('#ia').src=ia;
 const bs=host.asset('berry');if(bs)berry.src=bs;
 const ls=host.asset('meadow');if(ls)land.src=ls;
 sprite.src='assets/ui/arcade134/snorlax.webp';
 if(sprite.complete&&sprite.naturalWidth)spriteReady();else draw();
 return()=>{if(disposed)return;disposed=true;running=false;cancelAnimationFrame(raf);handlers.forEach(fn=>fn());ctx.left=ctx.right=aim=false;s.foods=[];s.texts=[];s.spark=[];};
 }};
 const games=window.prototypeGames132||(window.prototypeGames132=[]);const i=games.findIndex(g=>g.id==='snack');if(i<0)games.push(register);else games[i]=register;
}
})();
