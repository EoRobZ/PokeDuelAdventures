'use strict';
// Purely presentation: never modifies combat state, HP, PP, outcome, or gameplay RNG.
const BattleFX22=(()=>{
 const $=id=>document.getElementById(id), scene=()=>$('battle')?.querySelector('.fighters');
 const palettes={N:['#fff2c8','#e0a46e','slash'],F:['#ffe59a','#f45d29','fire'],W:['#d0fcff','#31aee6','water'],G:['#d9f69d','#69bd52','leaf'],E:['#fffbd0','#ffcf35','bolt'],I:['#e8ffff','#87d9ed','ice'],L:['#fff0d2','#ed8963','slash'],P:['#f2b0ff','#a353c9','bubble'],T:['#f1cc90','#ad7943','rock'],V:['#ecffff','#9fcae8','wind'],S:['#ffb5f4','#c568e3','ring'],B:['#e7f59b','#9bc344','leaf'],R:['#f5dfb8','#a38b75','rock'],H:['#dad1ff','#8e6dd9','ring'],D:['#d4b9ff','#796dec','fire'],M:['#ecf7ff','#92bbc8','slash'],Y:['#fff0d7','#f39cdb','star'],K:['#d6c2e8','#654b9d','ring']};
 let frame=0,canvas=null,animations=[],generation=0;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function clear(){generation++;cancelAnimationFrame(frame);frame=0;canvas?.remove();canvas=null;animations.forEach(a=>a.cancel());animations=[];scene()?.querySelectorAll('.battle-number22').forEach(n=>n.remove());}
 function anchor(id){const r=$(id).getBoundingClientRect(),s=scene().getBoundingClientRect();return {x:r.left+r.width*.5-s.left,y:r.top+r.height*.62-s.top};}
 function colorHP(){for(const h of $('battle').querySelectorAll('.hp')){let v=parseFloat(h.firstElementChild?.style.width)||0;h.dataset.health=v<=25?'low':v<=50?'mid':'high';}}
 function text(pos,word,col){const e=document.createElement('span');e.className='battle-number22';e.textContent=word;e.style.left=pos.x+'px';e.style.top=pos.y+'px';e.style.setProperty('--fx-number',col);scene().append(e);setTimeout(()=>e.remove(),680);}
 function motion(el,frames,duration){if(reduced()||!el?.animate)return;try{const a=el.animate(frames,{duration,easing:'ease-in-out'});animations.push(a);a.finished.catch(()=>{}).finally(()=>{animations=animations.filter(x=>x!==a)});}catch{}}
 function line(c,x,y,x2,y2,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();}
 function shape(c,kind,x,y,s,a,primary,secondary){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=secondary;c.strokeStyle=primary;c.lineWidth=Math.max(1,s*.18);
  switch(kind){
   case 'fire':c.beginPath();c.moveTo(-s*.5,s*.4);c.lineTo(-s*.8,-s*.3);c.lineTo(-s*.3,-s*.1);c.lineTo(0,-s);c.lineTo(s*.4,-s*.3);c.lineTo(s*.7,-s*.5);c.lineTo(s*.65,s*.45);c.closePath();c.fill();c.fillStyle=primary;c.fillRect(-s*.22,-s*.12,s*.44,s*.45);break;
   case 'water':case 'bubble':c.beginPath();c.arc(0,0,s*.65,0,Math.PI*2);c.fill();c.stroke();c.fillStyle=primary;c.fillRect(-s*.28,-s*.32,s*.25,s*.25);break;
   case 'leaf':c.beginPath();c.moveTo(-s,0);c.quadraticCurveTo(0,-s,s,0);c.quadraticCurveTo(0,s,-s,0);c.fill();line(c,-s*.6,0,s*.7,0,1.2,primary);break;
   case 'ice':case 'star':c.beginPath();for(let i=0;i<8;i++){let ang=i*Math.PI/4,r=i%2?s*.27:s;c[i?'lineTo':'moveTo'](Math.cos(ang)*r,Math.sin(ang)*r);}c.closePath();c.fill();c.stroke();break;
   case 'rock':c.beginPath();c.moveTo(-s*.8,-s*.3);c.lineTo(-s*.2,-s*.8);c.lineTo(s*.55,-s*.6);c.lineTo(s*.8,s*.2);c.lineTo(s*.15,s*.75);c.lineTo(-s*.65,s*.5);c.closePath();c.fill();c.stroke();break;
   case 'ring':case 'wind':c.beginPath();c.ellipse(0,0,s,s*.5,0,0,Math.PI*2);c.stroke();break;
   case 'bolt':line(c,-s,-s*.3,0,0,Math.max(2,s*.22),primary);line(c,0,0,s*.3,-s*.6,Math.max(2,s*.22),secondary);line(c,s*.3,-s*.6,s,s*.2,Math.max(2,s*.22),primary);break;
   default:line(c,-s,s*.6,s,-s*.6,Math.max(2,s*.22),primary);line(c,-s*.8,s*.95,s*.7,s*.1,Math.max(1,s*.13),secondary);
  }c.restore();}
 function play(targetId,type,amount=0,crit=false,outcome='hit',category='physical'){
  if(!scene()||$('battle').hidden)return;clear();const token=generation,target=$(targetId),source=$(targetId==='ownimg'?'enemyimg':'ownimg');const from=anchor(source.id),to=anchor(targetId),[p,q,k]=palettes[type]||palettes.N;
  const status=outcome==='status',miss=outcome==='miss',immune=outcome==='immune',hit=outcome==='hit'&&amount>0;
  if(reduced()){Audio222.attack(type,outcome,crit);text(to,hit?(crit?'CRÍTICO · ':'')+'−'+amount:miss?'ERROU':immune?'SEM EFEITO':'',hit?p:'#fff4d6');return;}
  const s=scene().getBoundingClientRect();canvas=document.createElement('canvas');canvas.className='fx22';canvas.setAttribute('aria-hidden','true');const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.ceil(s.width*dpr);canvas.height=Math.ceil(s.height*dpr);scene().append(canvas);const c=canvas.getContext('2d');c.scale(dpr,dpr);const started=performance.now();const duration=490,impactAt=.47;let impacted=false;const direction=Math.sign(to.x-from.x)||1;const size=Math.max(5,Math.min(15,s.width/50));
  if(category==='physical'&&!status)motion(source,[{translate:'0px 0px'},{translate:`${direction*Math.min(s.width*.055,38)}px -4px`,offset:.45},{translate:'0px 0px'}],310);
  function tick(now){if(token!==generation||$('battle').hidden||!canvas?.isConnected)return;const t=Math.min(1,(now-started)/duration);c.clearRect(0,0,s.width,s.height);const u=Math.min(1,t/impactAt),ix=from.x+(to.x-from.x)*u,iy=from.y+(to.y-from.y)*u-Math.sin(u*Math.PI)*size*2;
   if(t<impactAt&&!status){if(k==='bolt'){for(let j=0;j<2;j++){c.strokeStyle=j?p:q;c.lineWidth=j?2:5;c.beginPath();c.moveTo(from.x,from.y);for(let i=1;i<=7;i++){let f=i/7*u;c.lineTo(from.x+(to.x-from.x)*f,from.y+(to.y-from.y)*f+Math.sin(i*5+t*30)*size*(i===7?0:1));}c.stroke();}}else{for(let i=0;i<7;i++){const v=Math.max(0,u-i*.055);c.globalAlpha=(1-i/8)*.95;shape(c,k,from.x+(to.x-from.x)*v,from.y+(to.y-from.y)*v-Math.sin(v*Math.PI)*size*2,size*(1-i*.06),i*.8+u*3,p,q);}c.globalAlpha=1;}}
   if(t>=impactAt||status){const v=status?t:Math.max(0,(t-impactAt)/(1-impactAt));if(!impacted){impacted=true;Audio222.attack(type,outcome,crit);if(hit){motion(target,[{filter:'brightness(1)',translate:'0px 0px'},{filter:'brightness(1.65)',translate:`${direction*7}px 0px`,offset:.3},{filter:'brightness(1)',translate:'0px 0px'}],220);text(to,(crit?'CRÍTICO · ':'')+'−'+amount,p);}else if(miss||immune)text(to,miss?'ERROU':'SEM EFEITO','#fff0cb');}
    if(!miss&&!immune){c.globalAlpha=Math.max(0,1-v);c.strokeStyle=p;c.lineWidth=2;c.beginPath();c.ellipse(to.x,to.y,size*(.6+v*3.4),size*(.4+v*2.4),0,0,Math.PI*2);c.stroke();for(let i=0;i<12;i++){const angle=i*Math.PI*2/12;const radius=size*(.5+v*(2.1+(i%3)*.55));shape(c,k,to.x+Math.cos(angle)*radius,to.y+Math.sin(angle)*radius,size*(.7-v*.35),angle+v,p,q);}c.globalAlpha=1;}}
   if(t<1)frame=requestAnimationFrame(tick);else{canvas?.remove();canvas=null;frame=0;}}
  frame=requestAnimationFrame(tick);
 }
 function init(){const s=scene();if(!s)return;for(const e of ['own','enemy']){const d=document.createElement('span');d.className='battle-shadow22 '+(e==='enemy'?'enemy22':'');d.setAttribute('aria-hidden','true');s.prepend(d);}const ob=new MutationObserver(()=>{if($('battle').hidden)clear();});ob.observe($('battle'),{attributes:true,attributeFilter:['hidden']});}
 return {play,clear,colorHP,init};
})();
BattleFX22.init();
