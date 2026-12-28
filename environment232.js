'use strict';
// A single world render loop drives screen-space rain and world-space grass particles.
const Environment232=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const frame=document.getElementById('camera-window202');
 const rain=document.createElement('canvas');rain.id='rain232';rain.setAttribute('aria-hidden','true');frame.append(rain);
 const rc=rain.getContext('2d');
 const clock=document.createElement('div');clock.id='world-clock232';clock.innerHTML='<span class="clock-icon232" aria-hidden="true"></span><span class="clock-info232"><strong></strong><small></small></span>';
 clock.setAttribute('aria-label','Horário do mundo');document.querySelector('.world-tools202').prepend(clock);
 const phaseIcon=clock.querySelector('.clock-icon232'),clockTime=clock.querySelector('strong'),clockText=clock.querySelector('small');
 let weather='Claro',leaves=[],lastMap=-1,lastRain=0,drops=[],rw=0,rh=0,ratio=1,lastLabel='';
 const random=(a,b)=>a+Math.random()*(b-a);
 function refresh(time,night,kind){
  weather=kind;const label=time+' · '+(night?'Noite':'Dia')+' · '+kind;
  if(label!==lastLabel){lastLabel=label;clockTime.textContent=time;clockText.textContent=(night?'Noite':'Dia')+' · '+kind;phaseIcon.textContent=night?'☾':'☀';clock.dataset.night=String(night);clock.setAttribute('aria-label','Horário do mundo: '+label);clock.title='Horário da aventura · o tempo avança ao caminhar';}
  const guide=document.getElementById('encounter-period232');if(guide){const a=encounterArea(S.map,encounterHabitatName(S.map));const all=a?[...a.common,...a.uncommon,...a.rare]:[];const names=p=>all.filter(n=>encounterPeriod232(n)===p).map(n=>species[byNumber[n]].name).join(', ');const day=names('day'),noct=names('night');const text=a?(day?'Só de dia: '+day+'. ':'')+(noct?'Só à noite: '+noct+'.':'')||'Espécies desta rota aparecem em ambos os períodos.':'';if(guide.textContent!==text)guide.textContent=text;guide.hidden=!a;}
 }
 function rustle(x,y,dx,dy,map,tile){
  if(reduced.matches)return;if(map!==lastMap){leaves=[];lastMap=map;}
  const now=performance.now();for(let i=0;i<6;i++)leaves.push({x:(x+.5)*tile+random(-7,7),y:(y+.82)*tile+random(-2,3),vx:random(-27,27)-dx*13,vy:random(-44,-19)-dy*5,rot:random(0,Math.PI*2),spin:random(-5,5),size:random(2,4.5),life:random(320,570),born:now,color:['#92bc54','#d0df80','#5b9b47','#b3cd65'][i%4]});
  if(leaves.length>36)leaves.splice(0,leaves.length-36);
 }
 function renderRain(now,visible){
  const show=visible&&weather==='Chuva'&&!reduced.matches;rain.hidden=!show;
  if(!show){lastRain=0;return;}
  const w=frame.clientWidth,h=frame.clientHeight;if(!w||!h)return;
  const dpr=Math.min(1.5,devicePixelRatio||1);
  if(w!==rw||h!==rh||ratio!==dpr){rw=w;rh=h;ratio=dpr;rain.width=Math.round(w*dpr);rain.height=Math.round(h*dpr);rc.setTransform(dpr,0,0,dpr,0,0);drops=[];}
  const count=Math.max(12,Math.min(68,Math.round(w*h/11000)));
  const newDrop=initial=>({x:random(0,w+30),y:initial?random(-10,h):random(-65,-8),speed:random(220,420),len:random(5,12),opacity:random(.12,.31),splash:0});
  while(drops.length<count)drops.push(newDrop(true));if(drops.length>count)drops.length=count;
  const dt=lastRain?Math.max(0,Math.min(.05,(now-lastRain)/1000)):0;lastRain=now;
  rc.clearRect(0,0,w,h);rc.lineWidth=1;rc.lineCap='round';
  for(let i=0;i<drops.length;i++){
   const d=drops[i];d.x-=d.speed*.18*dt;d.y+=d.speed*dt;
   if(d.y>h+12||d.x<-18){drops[i]=newDrop(false);continue;}
   rc.strokeStyle=`rgba(218,241,255,${d.opacity})`;rc.beginPath();rc.moveTo(d.x,d.y);rc.lineTo(d.x+d.len*.18,d.y-d.len);rc.stroke();
   // A few tiny, short-lived splashes near the lower part of the view, never a repeating texture.
   if(d.y>h*.62&&d.y<h*.94&&Math.random()<dt*.42){rc.strokeStyle='rgba(218,241,255,.22)';rc.beginPath();rc.ellipse(d.x,d.y,2.5,1,0,0,Math.PI*2);rc.stroke();}
  }
 }
 function draw(ctx,now,map){
  if(map!==lastMap){leaves=[];lastMap=map;}
  const visible=!B&&$('interior').hidden&&$('starter').hidden&&$('rpg-overlay').hidden&&!Story20.blocked()&&!document.hidden;
  renderRain(now,visible);
  if(!visible||reduced.matches){leaves=[];return;}
  leaves=leaves.filter(p=>now-p.born<p.life);
  ctx.save();for(const p of leaves){const age=Math.max(0,now-p.born),t=age/1000;ctx.save();ctx.globalAlpha=Math.min(1,(1-age/p.life)*1.8);ctx.translate(Math.round(p.x+p.vx*t),Math.round(p.y+p.vy*t+65*t*t));ctx.rotate(p.rot+p.spin*t);ctx.fillStyle=p.color;ctx.beginPath();ctx.moveTo(-p.size,0);ctx.lineTo(0,-p.size*.55);ctx.lineTo(p.size,0);ctx.lineTo(0,p.size*.55);ctx.closePath();ctx.fill();ctx.restore();}ctx.restore();
 }
 return{refresh,rustle,draw,particleCount:()=>leaves.length};
})();
