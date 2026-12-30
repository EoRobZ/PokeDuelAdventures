(function(){
'use strict';
const W=760,H=420,COUNT=12,DT=1/120,HP=100,ENERGY=100,DRAIN=29,REGEN=15,COST=8; 
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
function actor(){return {hp:100,energy:100,held:false,shield:false,age:0,exhausted:false,blocks:0,perfect:0,damage:0,last:'',effect:0};}
function make(seed=123){let r=rng(seed>>>0),at=2.4,rounds=[];
 for(let i=0;i<COUNT;i++){const fall=1.18-i*.035,heavy=i>=7&&r()<.37,damage=heavy?24:16+Math.floor(i/4)*2;let lead=.18+r()*.35;
  // Rival reacts from visible rock timing: intentional small/large mistakes, not cheating.
  if(r()<.20)lead=(r()<.5?.015:1.0+r()*.37);
  rounds.push({impact:at,fall,damage,heavy,cpuOn:at-lead,cpuOff:at+(lead<.08?.21:.10),done:false});
  at+=2.35-i*.052+r()*.40;
 }
 return {time:0,p:actor(),cpu:actor(),rounds,next:0,ended:false,winner:'',reason:'',resultT:0};}
function input(a,hold,dt){
 if(!hold){a.held=false;a.shield=false;a.age=0;a.exhausted=false;a.energy=clamp(a.energy+REGEN*dt,0,ENERGY);return;}
 a.held=true;
 if(a.exhausted||a.energy<=0){a.shield=false;a.age=0;a.exhausted=true;return;}
 a.shield=true;a.age+=dt;a.energy=clamp(a.energy-DRAIN*dt,0,ENERGY);
 if(a.energy<=0){a.exhausted=true;a.shield=false;a.age=0;}
}
function hit(a,damage){
 if(a.shield&&a.age>=.075&&a.energy>=COST){a.energy-=COST;a.blocks++;if(a.age<=.42){a.perfect++;a.last='DEFESA PERFEITA!';}else a.last='DEFENDEU!';}
 else{a.hp=clamp(a.hp-damage,0,HP);a.damage+=damage;a.last='−'+damage+' PV';}
 a.effect=.65;
}
function result(s){
 s.ended=true;
 if(s.p.hp!==s.cpu.hp){s.winner=s.p.hp>s.cpu.hp?'player':'cpu';s.reason='Quem preservou mais PV venceu.';}
 else if(s.p.perfect!==s.cpu.perfect){s.winner=s.p.perfect>s.cpu.perfect?'player':'cpu';s.reason='Desempate pelas defesas perfeitas.';}
 else if(s.p.blocks!==s.cpu.blocks){s.winner=s.p.blocks>s.cpu.blocks?'player':'cpu';s.reason='Desempate pela quantidade de pedras bloqueadas.';}
 else{s.winner='draw';s.reason='Empate! Os dois resistiram igualmente.';}
}
function step(s,dt,held){
 if(s.ended||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.05);
 s.time+=dt;const r=s.rounds[s.next];
 const cpuHeld=!!r&&s.time>=r.cpuOn&&s.time<=r.cpuOff;
 input(s.p,!!held,dt);input(s.cpu,cpuHeld,dt);
 for(const a of [s.p,s.cpu])a.effect=Math.max(0,a.effect-dt);
 if(r&&s.time>=r.impact){hit(s.p,r.damage);hit(s.cpu,r.damage);r.done=true;s.next++;if(s.p.hp<=0||s.cpu.hp<=0||s.next===COUNT){s.resultT=s.time+.65;}}
 if(s.resultT&&s.time>=s.resultT)result(s);
}
function reward(s){return s.ended?1+(s.winner==='player'?1:0)+(s.p.perfect===COUNT?1:0):0;}
function layoutFor(w,h){return (w<=600&&h>w)?{w:500,h:475,ground:430,centers:[130,370],size:203,portrait:true}:{w:760,h:420,ground:375,centers:[185,575],size:213,portrait:false};}
function spriteFrame(a,time,count,ms){const live=Math.floor(time/(ms/1000||.067))%count;if(a.shield){if(a.frozenFrame==null)a.frozenFrame=a.lastVisualFrame??live;return a.frozenFrame;}a.frozenFrame=null;a.lastVisualFrame=live;return live;}

const score=s=>s.p.blocks*10+s.p.perfect*20;
const meta=[{"count":42,"cols":5,"tile":320,"frameMs":66.66666666666667,"anchor":[0.5078125,0.953125]},{"count":15,"cols":5,"tile":320,"frameMs":66.66666666666667,"anchor":[0.5,0.95625]}];
function mount(root,ctx){
 const ticket=ctx.ticketCost?' · ₽ '+ctx.ticketCost:'';
 root.innerHTML=`<section class="def134" aria-label="Duelo da Fortaleza"><div class="def134-match">
<div role="group" class="def134-fighter"><div class="def134-fighter-head"><h2>Metapod</h2><small>VOCÊ</small></div><div class="def134-row"><span>PV</span><div class="def134-bar"><b data-def134="php"></b></div><strong data-def134="phpv">100 PV</strong></div><div class="def134-row"><span>ENER.</span><div class="def134-bar def134-energy"><b data-def134="pen"></b></div><strong data-def134="penv">100%</strong></div><div class="def134-metrics"><span>Bloqueios <b data-def134="pblocks">0</b></span><span>Perfeitas <b data-def134="pperfect">0</b></span></div></div>
<div class="def134-vs"><span>VS</span><b data-def134="round">1 / 12</b><small data-def134="timer">30s</small></div>
<div role="group" class="def134-fighter def134-cpu"><div class="def134-fighter-head"><h2>Kakuna</h2><small>RIVAL CPU</small></div><div class="def134-row"><span>PV</span><div class="def134-bar"><b data-def134="chp"></b></div><strong data-def134="chpv">100 PV</strong></div><div class="def134-row"><span>ENER.</span><div class="def134-bar def134-energy"><b data-def134="cen"></b></div><strong data-def134="cenv">100%</strong></div><div class="def134-metrics"><span>Bloqueios <b data-def134="cblocks">0</b></span><span>Perfeitas <b data-def134="cperfect">0</b></span></div></div>
</div><div class="def134-stage">
<canvas data-def134="game" width="760" height="420" tabindex="0" aria-label="Duelo de defesa. Segure Espaço ou toque e segure para endurecer. Solte para recuperar energia."></canvas><span class="def134-side-label def134-left">METAPOD · VOCÊ</span><span class="def134-side-label def134-right">KAKUNA · CPU</span>
<div class="def134-overlay" data-def134="intro"><div class="def134-story"><img class="def134-portrait" data-def134="portrait" alt="Guia da Central"><div><span class="def134-eyebrow">IA · MESTRE DOS JOGOS</span><h2>Quem aguenta mais?</h2><div class="def134-speaker"><p>Segure Espaço ou o botão Endurecer pouco antes da pedra atingir Metapod. Solte logo depois para recuperar energia. Kakuna vai tentar resistir também!</p></div><button class="def134-primary" data-def134="play">✦ Começar duelo</button><p class="def134-micro">12 pedras · 1–7 fichas ao concluir</p></div></div></div>
<div class="def134-overlay" data-def134="result" hidden><div class="def134-summary"><span class="def134-eyebrow">DISPUTA ENCERRADA</span><h2 data-def134="resultTitle">Metapod venceu!</h2><div class="def134-tally" data-def134="tally"></div><p data-def134="resultDetail"></p><p class="def134-medals" data-def134="medals"></p><div class="def134-rewards"><strong data-def134="earned">+0 fichas</strong><span data-def134="receipt"></span></div><button class="def134-primary" data-def134="retry">Jogar novamente</button></div></div>
<div class="def134-overlay" data-def134="pausePanel" hidden><div class="def134-summary"><h2>Duelo pausado</h2><p>Respire! O duelo continua de onde parou.</p><button class="def134-primary" data-def134="resume">Continuar duelo</button></div></div>
</div>
<div class="def134-bottom"><div class="def134-tip"><b>DICA DO IA</b><span data-def134="tip">Solte para recuperar energia.</span></div><button data-def134="hold" class="def134-hold" disabled>✦ ENDURECER<small>Segure Espaço ou toque</small></button><button data-def134="pause" class="def134-secondary" disabled>Pausar</button></div>
<div class="def134-note-row"><span>✦ <b>Perfeita:</b> proteja no último instante.</span><span>⚠ Segurar demais esgota energia.</span><span>10 pontos por bloqueio · +20 por defesa perfeita</span></div></section>`;
 const by=id=>root.querySelector('[data-def134="'+id+'"]'),panel=root.querySelector('.def134'),canvas=by('game'),g=canvas?.getContext?.('2d');
 if(!g){root.innerHTML='<p>Não foi possível abrir a arena neste navegador. Nenhum ingresso foi cobrado.</p>';return ()=>{};}
 const land=new Image(),sprites=[new Image(),new Image()];
 const dom={intro:by('intro'),result:by('result'),pause:by('pause'),pauser:by('pausePanel'),start:by('play'),retry:by('retry'),resume:by('resume'),hold:by('hold'),round:by('round'),timer:by('timer'),tip:by('tip')};
 let state=make(),active=false,paused=false,heldKey=false,heldTouch=false,raf=0,last=0,acc=0,animationTime=0,countdown=0,session=0,disposed=false,reported=false,lastScore=-1,lastLabel='';
 const dpr=Math.min(window.devicePixelRatio||1,2);let layout=layoutFor(window.innerWidth||760,window.innerHeight||420);
 const listeners=[];
 function listen(target,type,fn,options){target.addEventListener(type,fn,options);listeners.push(()=>target.removeEventListener(type,fn,options));}
 function sizeCanvas(){if(disposed)return;const w=root.clientWidth||window.innerWidth||760,h=window.innerHeight||420;layout=layoutFor(w,h);canvas.width=Math.round(layout.w*dpr);canvas.height=Math.round(layout.h*dpr);panel.classList?.toggle('portrait134',layout.portrait);}
 function publish(){const points=score(state),label=state.ended?'Fim':countdown>0?'Preparar…':active?'Pedra '+Math.min(COUNT,state.next+1)+'/'+COUNT:'Pronto';if(points!==lastScore||label!==lastLabel){lastScore=points;lastLabel=label;ctx.update(points,label);}}
 dom.start.textContent='✦ Começar duelo'+ticket;dom.retry.textContent='Jogar novamente'+ticket;
 const ia=ctx.asset?.('ia');if(ia)by('portrait').src=ia;else by('portrait').hidden=true;
function poly(points,fill,stroke,lw=1){g.beginPath();for(let i=0;i<points.length;i++){if(i)g.lineTo(...points[i]);else g.moveTo(...points[i]);}g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
function oval(x,y,rx,ry,fill,stroke,lw=1){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
function txt(t,x,y,size,color='#ffefc7'){g.font='900 '+size+'px system-ui';g.textAlign='center';g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#102432';g.strokeText(t,x,y);g.fillStyle=color;g.fillText(t,x,y);}
function stone(x,y,r,heavy,rot){
 g.save();g.translate(x,y);g.rotate(rot);
 const col=g.createLinearGradient(-r,-r,r,r);col.addColorStop(0,heavy?'#d3a784':'#c7c4af');col.addColorStop(.45,'#7c8178');col.addColorStop(1,'#34424a');
 const shape=[[-r*.9,-r*.22],[-r*.7,-r*.65],[-r*.12,-r],[r*.61,-r*.73],[r*.93,-r*.06],[r*.55,r*.85],[-r*.32,r*.92],[-r*.94,r*.38]];
 poly(shape,col,'#21333d',2.4);poly([[-r*.68,-r*.63],[-r*.1,-r*.89],[r*.25,-r*.25],[-r*.3,r*.19]],'#e1d4b46f');poly([[r*.25,-r*.25],[r*.86,-r*.05],[r*.52,r*.75],[-r*.3,r*.19]],'#414f4f9c');g.strokeStyle='#bdb9a78a';g.lineWidth=1.6;g.beginPath();g.moveTo(-r*.12,-r*.85);g.lineTo(r*.25,-r*.25);g.lineTo(-r*.3,r*.19);g.stroke();g.restore();
}
const goldCache=new Map();
function statueFilter(i){return i===0?'grayscale(1) sepia(1) saturate(2.25) hue-rotate(57deg) contrast(1.12) brightness(1.10)':'grayscale(1) sepia(1) saturate(3.1) contrast(1.08) brightness(1.15)';}
function goldFrame(i,im,index,tile,col){
 const key=i+':'+index;let shade=goldCache.get(key);if(shade)return shade;
 if(typeof document.createElement!=='function')return null; shade=document.createElement('canvas');shade.width=tile;shade.height=tile;const c=shade.getContext('2d');if(!c)return null;
 c.filter=statueFilter(i);c.drawImage(im,(index%col)*tile,Math.floor(index/col)*tile,tile,tile,0,0,tile,tile);c.filter='none';
 c.globalCompositeOperation='source-atop';const gradient=c.createLinearGradient(0,0,tile*.88,tile);const tones=i===0?['rgba(216,255,218,.40)','rgba(148,216,166,.23)','rgba(76,167,116,.17)','rgba(19,85,55,.27)','rgba(8,53,43,.24)']:['rgba(255,244,190,.34)','rgba(255,226,126,.20)','rgba(255,209,82,.18)','rgba(143,83,20,.20)','rgba(76,42,12,.18)'];[0,.37,.52,.75,1].forEach((v,j)=>gradient.addColorStop(v,tones[j]));c.fillStyle=gradient;c.fillRect(0,0,tile,tile);c.globalCompositeOperation='source-over';goldCache.set(key,shade);return shade;
}
function drawCreature(i,a,x,ground){
 const m=meta[i],im=sprites[i],size=layout.size,fx=!a.shield&&a.effect&&a.last.startsWith('−')?Math.sin(a.effect*45)*4:0;
 oval(x,ground+1,66,13,'#0a192388');
 if(im.complete&&im.naturalWidth){
  const count=m.count||1,col=m.cols||1,tile=m.tile||320,index=spriteFrame(a,animationTime,count,m.frameMs);
  const anchor=m.anchor||[.5,.88],left=x-size*anchor[0]+fx,yy=ground-size*anchor[1];
  g.save();g.shadowBlur=a.shield?5:3;g.shadowColor=a.shield?(i===0?'#bdf4c58a':'#ffdf9c91'):'#ffe0ac65';
  if(a.shield){const gold=goldFrame(i,im,index,tile,col);if(gold)g.drawImage(gold,left,yy,size,size);else{g.filter=statueFilter(i);g.drawImage(im,(index%col)*tile,Math.floor(index/col)*tile,tile,tile,left,yy,size,size);}}
  else{g.filter='brightness(1.20) saturate(1.19) contrast(1.04)';g.drawImage(im,(index%col)*tile,Math.floor(index/col)*tile,tile,tile,left,yy,size,size);}
  g.restore();
 }else{oval(x,ground-80,42,80,a.shield?(i?'#d5a343':'#63b681'):i?'#b6a34a':'#85b579','#4b6346',3);}
 // No shield bubble. The original pose freezes and the body itself turns into a gold statue.
 if(a.shield){
  const gy=ground-size*.66;
  const gleam=.4+.5*Math.sin(animationTime*4);
  g.save();g.globalAlpha=clamp(gleam,.22,.85);poly([[x-23,gy-9],[x-20,gy],[x-11,gy+3],[x-20,gy+6],[x-23,gy+15],[x-26,gy+6],[x-35,gy+3],[x-26,gy]],i===0?'#d9ffe1':'#fff2c3');g.restore();
 }
 if(a.effect){const ok=!a.last.startsWith('−'),radius=21+(1-a.effect/.65)*41,impact=ground-size*.87;
  g.save();g.globalAlpha=Math.min(1,a.effect/.35);
  for(let j=0;j<8;j++){const angle=j*Math.PI/4+animationTime*.3,px=x+Math.cos(angle)*radius,py=impact+Math.sin(angle)*radius*.5;poly([[px,py-4],[px+4,py],[px,py+4],[px-4,py]],ok?'#ffe1a3':'#d9ad88');}
  txt(a.last,x,impact-41-(.65-a.effect)*18,layout.portrait?18:19,ok?'#ffedac':'#ff9792');g.restore();
 }
}
function draw(){
 const W=layout.w,H=layout.h,F=layout.ground,CENTERS=layout.centers,impact=F-layout.size*.87;
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 if(land.complete&&land.naturalWidth){const r=Math.max(W/land.naturalWidth,H/land.naturalHeight),w=land.naturalWidth*r,h=land.naturalHeight*r;g.drawImage(land,(W-w)/2,(H-h)*.65,w,h);}else{g.fillStyle='#304a50';g.fillRect(0,0,W,H);}
 let fade=g.createLinearGradient(0,0,0,H);fade.addColorStop(0,'#10273795');fade.addColorStop(.7,'#152b3522');fade.addColorStop(1,'#112c3caa');g.fillStyle=fade;g.fillRect(0,0,W,H);
 g.strokeStyle='#d5bc7c66';g.setLineDash([6,8]);g.lineWidth=2;g.beginPath();g.moveTo(W/2,0);g.lineTo(W/2,H);g.stroke();g.setLineDash([]);
 for(let i=0;i<2;i++){let x=CENTERS[i];oval(x,F,layout.portrait?96:111,24,'#19313d62','#d5c28b88',2);oval(x,F,layout.portrait?76:90,15,null,'#b4bdab66',1);drawCreature(i,i?state.cpu:state.p,x,F);}
 const r=state.rounds[state.next];
 if(r&&!state.resultT&&state.time>=r.impact-r.fall){let p=clamp(1-(r.impact-state.time)/r.fall,0,1),rr=r.heavy?29:23,y=-25+(impact-rr+25)*p*p;
  for(let i=0;i<2;i++){let x=CENTERS[i];g.save();let warn=clamp((p-.56)/.44,0,1);g.globalAlpha=.25+.55*warn;g.strokeStyle=warn>.5?'#ffcc83':'#e4e8bf';g.setLineDash([5,6]);g.lineWidth=1.5;g.beginPath();g.moveTo(x,y+rr+4);g.lineTo(x,impact);g.stroke();g.setLineDash([]);g.restore();
   stone(x,y,rr,r.heavy,p*1.6*(i?-1:1));if(warn>.64){txt('!',x+39,y+5,27,'#ffdb89');}}
 }
 if(countdown>0){txt(String(Math.ceil(countdown)),W/2,H*.42,72);}
 for(const [a,prefix] of [[state.p,'p'],[state.cpu,'c']]){by(prefix+'hp').style.width=a.hp+'%';by(prefix+'hpv').textContent=Math.round(a.hp)+' PV';by(prefix+'en').style.width=a.energy+'%';by(prefix+'env').textContent=Math.round(a.energy)+'%';by(prefix+'blocks').textContent=a.blocks;by(prefix+'perfect').textContent=a.perfect;}
 dom.round.textContent=Math.min(COUNT,state.next+1)+' / '+COUNT;dom.timer.textContent=state.ended?'Fim':Math.ceil(Math.max(0,state.rounds.at(-1).impact-state.time))+'s';
 dom.hold.classList?.toggle('def134-held',state.p.shield);
 publish();
 dom.tip.textContent=state.p.exhausted?'Energia esgotada! Solte o botão.':state.p.shield?'Endurecendo… solte após o impacto.':r&&r.impact-state.time<.4&&r.impact-state.time>0?'AGORA! Defenda-se.':'Deixe a energia recuperar entre as pedras.';
}

function stopInput(){heldKey=heldTouch=false;}
function startPaid(){
 if(disposed||active)return false;
 cancelAnimationFrame(raf);state=make((Date.now()^++session*87117)>>>0);active=true;paused=false;reported=false;stopInput();last=0;acc=0;countdown=2;animationTime=0;lastScore=-1;lastLabel='';dom.intro.hidden=true;dom.result.hidden=true;dom.pauser.hidden=true;dom.pause.disabled=false;dom.hold.disabled=false;canvas.focus?.({preventScroll:true});draw();raf=requestAnimationFrame(loop);return true;
}
function start(){if(disposed||active)return false;return typeof ctx.begin==='function'?ctx.begin(startPaid):startPaid();}
function end(){
 if(disposed||reported)return;
 reported=true;active=false;stopInput();dom.hold.disabled=true;dom.pause.disabled=true;dom.result.hidden=false;
 by('resultTitle').textContent=state.winner==='player'?'Metapod venceu!':state.winner==='cpu'?'Kakuna venceu!':'Empate!';
 by('resultDetail').textContent=state.reason;by('tally').textContent=Math.round(state.p.hp)+' × '+Math.round(state.cpu.hp)+' PV';by('medals').textContent='Defesas perfeitas: '+state.p.perfect+' × '+state.cpu.perfect;
 const earned=reward(state),total=ctx.previewReward?.(score(state),earned)||earned;by('earned').textContent='+'+total+' '+(total===1?'ficha':'fichas');by('receipt').textContent='Participação +1'+(state.winner==='player'?' · Vitória +1':'')+(state.p.perfect===COUNT?' · 12 perfeitas +1':'')+(total>earned?' · desempenho +'+(total-earned):'');dom.retry.focus?.({preventScroll:true});
 publish();ctx.finish(score(state),(state.winner==='player'?'Vitória':state.winner==='cpu'?'Derrota':'Empate')+' · '+state.p.perfect+' perfeitas · '+state.p.blocks+' bloqueios · '+Math.round(state.p.hp)+' PV',earned);
}
function loop(now){if(disposed||!active||paused)return;let dt=last?Math.min(.05,Math.max(0,(now-last)/1000)):0;last=now;animationTime+=dt;if(countdown>0){countdown=Math.max(0,countdown-dt);}else{acc+=dt;while(acc>=DT&&!state.ended){step(state,DT,heldKey||heldTouch);acc-=DT;}}draw();if(state.ended){end();return;}raf=requestAnimationFrame(loop);}
function pause(){if(disposed||!active||paused)return;paused=true;stopInput();cancelAnimationFrame(raf);dom.pauser.hidden=false;dom.resume.focus?.({preventScroll:true});}
function resume(){if(disposed||!active||!paused)return;paused=false;dom.pauser.hidden=true;last=0;acc=0;stopInput();canvas.focus?.({preventScroll:true});raf=requestAnimationFrame(loop);}
listen(dom.start,'click',start);listen(dom.retry,'click',start);listen(dom.pause,'click',pause);listen(dom.resume,'click',resume);
const press=e=>{if(!active||paused||disposed)return;heldTouch=true;e.currentTarget.setPointerCapture?.(e.pointerId);e.preventDefault();};
for(const target of [canvas,dom.hold]){listen(target,'pointerdown',press);for(const k of ['pointerup','pointercancel','lostpointercapture'])listen(target,k,()=>heldTouch=false);}
listen(document,'keydown',e=>{if(disposed||!active||paused)return;if([' ','ArrowUp'].includes(e.key)&&!(/^(BUTTON|INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||'')&&e.target!==dom.hold)){heldKey=true;e.preventDefault();}if(e.key==='Escape'||e.key==='p'||e.key==='P'){e.preventDefault();pause();}});
listen(document,'keyup',e=>{if([' ','ArrowUp'].includes(e.key)){heldKey=false;if(active)e.preventDefault();}});
listen(window,'resize',()=>{sizeCanvas();if(!disposed)draw();});listen(window,'blur',stopInput);listen(document,'visibilitychange',()=>{if(document.hidden&&active)pause();});
for(const im of [land,...sprites])listen(im,'load',()=>{if(!disposed)draw();});
land.src='assets/scenery/ecos64_cristais.webp';sprites[0].src='assets/ui/arcade134/metapod.webp';sprites[1].src='assets/ui/arcade134/kakuna.webp';
sizeCanvas();dom.start.disabled=false;draw();
return ()=>{if(disposed)return;disposed=true;active=false;paused=false;stopInput();cancelAnimationFrame(raf);for(const unlisten of listeners.splice(0))unlisten();goldCache.clear();};
}
if(typeof document==='undefined'&&typeof module!=='undefined'){module.exports={make,input,hit,step,result,COUNT,layoutFor,spriteFrame,reward,score};return;}
window.prototypeGames132=window.prototypeGames132||[];
window.prototypeGames132.push({id:'defense',title:'Duelo da Fortaleza',tag:'REFLEXOS',desc:'Metapod e Kakuna resistem à mesma chuva de pedras. Endureça no momento certo para preservar PV e vencer.',controls:'Segure Espaço, seta para cima ou o botão Endurecer pouco antes da pedra. Solte logo após para recuperar energia. 1–7 fichas ao concluir.',art:'forest',mount});
})();
