(function(){
'use strict';
const W=800,H=450,X=155,R=15,PIPE=68,GRAV=630,FLAP=-250,DT=1/120;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function next(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
function addGate(s,x){const gap=Math.max(162,214-s.score*2.3),min=gap*.5+43,max=H-gap*.5-43;let c=(min+max)/2+(next(s)-.5)*(max-min);if(s.gates.length)c=clamp(c,s.lastCenter-85,s.lastCenter+85);s.lastCenter=clamp(c,min,max);s.gates.push({x,c:s.lastCenter,gap,passed:false});}
function make(seed=123){let s={y:H*.48,vy:-FLAP*.12,gates:[],lastCenter:H*.5,seed:seed>>>0,score:0,elapsed:0,dead:false,reason:'',distance:0,boost:0,pulse:0};addGate(s,W-35);addGate(s,W+268);return s;}
function flap(s){if(!s.dead){s.vy=FLAP;s.boost=.24;}}
function step(s,dt){if(s.dead||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.05,dt);s.elapsed+=dt;s.vy=Math.min(355,s.vy+GRAV*dt);s.y+=s.vy*dt;s.boost=Math.max(0,s.boost-dt);s.pulse=Math.max(0,s.pulse-dt);
 if(s.y-R<0||s.y+R>H){s.dead=true;s.reason='Você tocou o limite do céu.';return;}
 const speed=160+Math.min(90,s.score*4.2);s.distance+=speed*dt;
 for(const p of s.gates){p.x-=speed*dt;const t=p.c-p.gap/2,b=p.c+p.gap/2;
  if(X+R>p.x-4&&X-R<p.x+PIPE+4&&(s.y-R<t||s.y+R>b)){s.dead=true;s.reason='Você esbarrou em um arco.';return;}
  if(!p.passed&&p.x+PIPE+4<X-R){p.passed=true;s.score++;s.pulse=.6;}
 }
 s.gates=s.gates.filter(p=>p.x+PIPE+4>-20);if(s.gates.at(-1).x<W+55)addGate(s,s.gates.at(-1).x+303);
}
const META={"frameMs":66.66666666666667,"count":28,"cols":5,"tileW":320,"tileH":320,"anchors":[[0.5893,0.6407],[0.5544,0.597],[0.525,0.5268],[0.5657,0.6188],[0.5584,0.619],[0.5068,0.5663],[0.5511,0.605],[0.5726,0.6311],[0.4995,0.5965],[0.5305,0.5957],[0.5654,0.5992],[0.5254,0.6047],[0.4808,0.5468],[0.4922,0.5629],[0.5479,0.5987],[0.536,0.5673],[0.5021,0.5077],[0.5739,0.5803],[0.5472,0.5828],[0.5141,0.5314],[0.5208,0.5512],[0.5847,0.6003],[0.5407,0.5719],[0.5485,0.5226],[0.5971,0.6199],[0.5811,0.6207],[0.5331,0.5555],[0.5394,0.5809]]};
function mount(root,ctx){
root.innerHTML=`<section class="flight134">
<div class="flight134-hud" aria-label="Estatísticas do voo">
<div><span>PORTAIS</span><b data-f-score>0</b></div><div><span>RECORDE DA SESSÃO</span><b data-f-best>0</b></div><div><span>DISTÂNCIA</span><b data-f-distance>0 m</b></div><div><span>RITMO</span><b data-f-speed>Suave</b></div>
</div>
<div class="flight134-stage"><canvas data-f-canvas width="800" height="450" tabindex="0" aria-label="Voo dos Ecos. Toque ou use Espaço e seta para cima para ganhar altitude."></canvas><div class="flight134-badge"><i></i> VENTOS DO VALE · PIDGEOT</div>
<div class="flight134-overlay" data-f-intro><div class="flight134-summary"><span>DESAFIO DO VALE</span><h3>Pronto para voar?</h3><p data-f-load>Preparando Pidgeot…</p><button type="button" data-f-start disabled>✦ Começar voo · ₽ 1.000</button><small>1 ficha ao terminar a partida.</small></div></div>
<div class="flight134-overlay" data-f-result hidden><div class="flight134-summary"><span>VOO CONCLUÍDO</span><h3>Até a próxima!</h3><strong data-f-final>0</strong><p data-f-details></p><button type="button" data-f-retry>Voar novamente · ₽ 1.000</button></div></div>
<div class="flight134-overlay" data-f-pauser hidden><div class="flight134-summary"><span>FAÇA UMA PAUSA</span><h3>Voo pausado</h3><p>Retome exatamente de onde parou, sem novo ingresso.</p><button type="button" data-f-resume>Continuar voo</button></div></div>
</div>
<div class="flight134-actions"><div><b>Pidgeot · piloto fixo</b><small>Toque na pista ou Espaço para bater asas.</small></div><button type="button" data-f-flap disabled>↑ VOAR</button><button type="button" data-f-pause disabled>Pausar</button></div>
<div class="flight134-legend"><span>✦ Um ponto a cada arco · velocidade progressiva</span><label><input type="checkbox" data-f-target> Mostrar área de colisão</label></div>
</section>`;
const $=s=>root.querySelector('[data-f-'+s+']'),canvas=$('canvas'),g=canvas.getContext('2d'),sheet=new Image(),land=new Image(),pillarArt=new Image();
const el={score:$('score'),best:$('best'),distance:$('distance'),speed:$('speed'),intro:$('intro'),result:$('result'),pause:$('pause'),start:$('start'),retry:$('retry'),resume:$('resume'),pauser:$('pauser'),flap:$('flap')};
let state=make(),active=false,paused=false,last=0,acc=0,raf=0,sessionBest=0,countdown=0,session=0,showTarget=false,wingTime=0,disposed=false,lastScore=-1,lastLabel='',ready=false;
const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=W*dpr;canvas.height=H*dpr;
el.start.disabled=true;el.flap.disabled=true;el.pause.disabled=true;
const listeners=[];function on(t,n,fn){t.addEventListener(n,fn);listeners.push(()=>t.removeEventListener(n,fn));}
function saveBest(){sessionBest=Math.max(sessionBest,state.score);}
function polygon(pts,fill,stroke,lw=1){g.beginPath();for(const [i,p] of pts.entries()){if(i)g.lineTo(...p);else g.moveTo(...p);}g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
function rounded(x,y,w,h,r,fill,stroke){if(w<=0||h<=0)return;g.beginPath();if(typeof g.roundRect==='function')g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}}
function pillar(x,y,w,h,upper){
 if(h<1)return;
 // Painted relic atlas: the 76px cap follows the exact existing collision
 // edge (PIPE + 4px on each side). Crop the stone shaft, never stretch it.
 if(pillarArt.complete&&pillarArt.naturalWidth===228&&pillarArt.naturalHeight===1350){
  const srcH=Math.min(1350,h*3);
  g.save();
  if(upper){g.translate(x-4,y+h);g.scale(1,-1);}
  else g.translate(x-4,y);
  g.drawImage(pillarArt,0,0,228,srcH,0,0,w+8,h);
  g.restore();return;
 }
 const grd=g.createLinearGradient(x,0,x+w,0);grd.addColorStop(0,'#203843');grd.addColorStop(.13,'#69847d');grd.addColorStop(.28,'#3b5c61');grd.addColorStop(.8,'#29464d');grd.addColorStop(1,'#142d39');g.fillStyle=grd;g.fillRect(x,y,w,h);
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 for(let j=0,yy=y+20;yy<y+h;yy+=31,j++){
  g.strokeStyle='#142d3c9c';g.lineWidth=1.6;g.beginPath();g.moveTo(x,yy);g.lineTo(x+w,yy);g.stroke();
  g.strokeStyle='#8ea8995a';g.lineWidth=1;g.beginPath();g.moveTo(x+1,yy+2);g.lineTo(x+w-1,yy+2);g.stroke();
  let xx=x+(j%2?23:47);g.strokeStyle='#223d43ba';g.beginPath();g.moveTo(xx,yy-30);g.lineTo(xx,yy);g.stroke();
 }
 g.fillStyle='#9a7852a0';g.fillRect(x+5,y,3,h);g.fillStyle='#111f2e77';g.fillRect(x+w-6,y,5,h);
 const cy=upper?y+h-22:y+22;
 for(let i=0;i<3;i++){let tx=x+10+i*18,ty=upper?y+h-42-i%2*12:y+42+i%2*12;polygon([[tx,ty],[tx+6,ty-11],[tx+12,ty],[tx+7,ty+7]],'#478482','#9dcbb0',1);}
 g.restore();
 const cap=upper?y+h-14:y;
 const metal=g.createLinearGradient(0,cap,0,cap+14);metal.addColorStop(0,'#d4be86');metal.addColorStop(.22,'#ad8f5a');metal.addColorStop(.7,'#795d43');metal.addColorStop(1,'#bca16c');
 rounded(x-4,cap,w+8,14,3,metal,'#d8bf87');
 g.fillStyle='#5adacfaa';g.fillRect(x+7,upper?cap+9:cap+3,w-14,2);
}
function drawGate(p){const t=p.c-p.gap/2,b=p.c+p.gap/2;pillar(p.x,0,PIPE,t,true);pillar(p.x,b,PIPE,H-b,false);}
function drawBird(y,tilt,time){
 let idx=Math.floor(time/(META.frameMs/1000))%META.count;let srcX=idx%META.cols*META.tileW,srcY=Math.floor(idx/META.cols)*META.tileH;
 g.save();g.translate(X,y);g.rotate(tilt);g.shadowBlur=5;g.shadowColor='#ffe2a478';g.filter='brightness(1.19) saturate(1.25) contrast(1.04)';
 if(sheet.complete&&sheet.naturalWidth){const w=156,h=w*META.tileH/META.tileW;const a=META.anchors[idx]||[.5,.5];g.drawImage(sheet,srcX,srcY,META.tileW,META.tileH,-w*a[0],-h*a[1],w,h);}
 
 else{polygon([[-34,-2],[-20,-12],[14,-5],[24,0],[4,9],[-17,7]],'#ddad64','#593c2a',2);}
 g.restore();
 if(showTarget&&active){g.strokeStyle='#ffefb977';g.lineWidth=1;g.setLineDash([3,4]);g.beginPath();g.arc(X,y,R,0,Math.PI*2);g.stroke();g.setLineDash([]);}
}
function draw(){
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 if(land.complete&&land.naturalWidth){const ratio=Math.max((W+52)/land.naturalWidth,H/land.naturalHeight),w=land.naturalWidth*ratio,h=land.naturalHeight*ratio;const drift=(Math.sin(state.distance/1250)*15);g.drawImage(land,(W-w)/2+drift,(H-h)*.48,w,h);}else{g.fillStyle='#49808c';g.fillRect(0,0,W,H)}
 const veil=g.createLinearGradient(0,0,0,H);veil.addColorStop(0,'#3e87b317');veil.addColorStop(.50,'#07132500');veil.addColorStop(1,'#14304450');g.fillStyle=veil;g.fillRect(0,0,W,H);
 g.fillStyle='#fff7d533';for(let i=0;i<16;i++){let x=((i*131+42-state.distance*.32)%W+W)%W,y=34+(i*73)%H;g.beginPath();g.ellipse(x,y,2.4,1.25,0,0,Math.PI*2);g.fill();}
 for(const p of state.gates)drawGate(p);
 if(state.boost>0){g.strokeStyle='#fff3c777';g.lineWidth=2;for(let i=0;i<4;i++){let x=X-29-i*8,y=state.y+5+i*4;g.beginPath();g.moveTo(x,y);g.lineTo(x-14,y+3);g.stroke();}}
 drawBird(state.y,clamp(state.vy/1550,-.22,.23),wingTime);
 if(state.pulse){g.save();g.globalAlpha=Math.min(1,state.pulse/.2);g.fillStyle='#fff1ac';g.font='900 28px system-ui';g.textAlign='center';g.strokeStyle='#18384c';g.lineWidth=4;g.strokeText('+1',X+29,state.y-44-(.6-state.pulse)*18);g.fillText('+1',X+29,state.y-44-(.6-state.pulse)*18);g.restore();}
 if(countdown>0){g.font='900 66px system-ui';g.textAlign='center';g.lineWidth=6;g.strokeStyle='#1c3448';let v=String(Math.ceil(countdown));g.strokeText(v,W/2,H*.44);g.fillStyle='#ffe9ac';g.fillText(v,W/2,H*.44);}
 const distance=Math.floor(state.distance/10)+' m',speed=state.score>=20?'Rápido':state.score>=8?'Crescente':'Suave';el.score.textContent=state.score;el.best.textContent=sessionBest;el.distance.textContent=distance;el.speed.textContent=speed;const label=paused?'Pausado':active?(countdown>0?'Prepare-se…':distance+' · '+speed):state.dead?'Concluído':'Pronto';if(lastScore!==state.score||lastLabel!==label){lastScore=state.score;lastLabel=label;ctx.update(state.score,label);}
}
function end(){if(disposed||!active)return;active=false;paused=false;saveBest();draw();el.result.hidden=false;$('final').textContent=state.score;const detail=state.reason+' · '+Math.floor(state.distance/10)+' m · '+state.score+' portais';$('details').textContent=detail;el.pause.disabled=true;el.flap.disabled=true;ctx.finish(state.score,detail);el.retry.focus({preventScroll:true});}
function loop(now){if(disposed||!active||paused)return;
 const dt=last?Math.min(.05,Math.max(0,(now-last)/1000)):0;last=now;wingTime+=dt;
 if(countdown>0){countdown=Math.max(0,countdown-dt);if(countdown===0){state.y=H*.48;flap(state);acc=0;}}
 else{acc+=dt;while(acc>=DT&&!state.dead){step(state,DT);acc-=DT;}saveBest();}
 draw();if(state.dead){end();return;}raf=requestAnimationFrame(loop);
}
function startPaid(){if(disposed||active||!ready)return;cancelAnimationFrame(raf);state=make((Date.now()^++session*98713)>>>0);active=true;paused=false;last=0;acc=0;countdown=1.5;wingTime=0;el.intro.hidden=true;el.result.hidden=true;el.pauser.hidden=true;el.pause.disabled=false;el.flap.disabled=false;canvas.focus({preventScroll:true});draw();raf=requestAnimationFrame(loop);}
function start(){if(disposed||active||!ready)return;ctx.begin(startPaid);}
function hop(){if(active&&!paused&&countdown<=0)flap(state);}
function pause(){if(disposed||!active||paused)return;paused=true;cancelAnimationFrame(raf);el.pauser.hidden=false;el.flap.disabled=true;draw();el.resume.focus({preventScroll:true});}
function resume(){if(disposed||!active||!paused)return;paused=false;last=0;acc=0;el.pauser.hidden=true;el.flap.disabled=false;canvas.focus({preventScroll:true});draw();raf=requestAnimationFrame(loop);}
on(el.start,'click',start);on(el.retry,'click',start);on(el.pause,'click',()=>paused?resume():pause());on(el.resume,'click',resume);
on(canvas,'pointerdown',e=>{e.preventDefault();hop();});on(el.flap,'pointerdown',e=>{e.preventDefault();hop();});on(el.flap,'click',e=>{if(e.detail===0)hop();});
on(document,'keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!active)return;const target=e.target?.tagName||'';if([' ','ArrowUp','w','W'].includes(e.key)&&!paused&&!/^(BUTTON|INPUT|TEXTAREA|SELECT)$/.test(target)){e.preventDefault();hop();}if(['p','P'].includes(e.key)&&!/^(INPUT|TEXTAREA|SELECT)$/.test(target)){e.preventDefault();paused?resume():pause();}});
on(document,'visibilitychange',()=>{if(document.hidden&&active&&!paused)pause();});
on($('target'),'change',e=>{showTarget=e.target.checked;draw();});
function loaded(){if(disposed)return;ready=!!sheet.naturalWidth;el.start.disabled=!ready;$('load').textContent=ready?'Ganhe altitude e atravesse os arcos sem bater.':'Não foi possível carregar Pidgeot. Feche e abra o jogo novamente.';draw();}
on(sheet,'load',loaded);on(sheet,'error',loaded);on(land,'load',()=>{if(!disposed)draw();});on(pillarArt,'load',()=>{if(!disposed)draw();});
sheet.src='assets/ui/arcade134/pidgeot.png';land.src='assets/scenery/ecos106_arquipelago.webp';pillarArt.src='assets/ui/arcade134/pillar.webp';if(sheet.complete&&sheet.naturalWidth)loaded();else draw();
return ()=>{if(disposed)return;disposed=true;active=false;paused=false;cancelAnimationFrame(raf);for(const remove of listeners)remove();};
}
(window.prototypeGames132||(window.prototypeGames132=[])).push({id:'flight',title:'Voo dos Ecos 3D',tag:'VOO',desc:'Voe com Pidgeot pelos arcos do arquipélago. Um ponto por portal, com velocidade progressiva.',controls:'Toque na arena, pressione Espaço ou ↑ para voar mais alto. Use o botão Pausar ou P para pausar e retomar.',art:'islands',mount});
})();
