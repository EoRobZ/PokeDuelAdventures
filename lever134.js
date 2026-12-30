'use strict';
// Approved V6: rigid perspective shaft rotating around a fixed axle.
(function(){
 const SVG134='<svg viewBox="0 0 128 300" preserveAspectRatio="xMinYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Alavanca basculante em perspectiva, com eixo fixo"><defs><linearGradient id="arcadeLever134-mountSide" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#d9bc80"/><stop offset=".23" stop-color="#7b5e46"/><stop offset=".45" stop-color="#f0d39e"/><stop offset=".75" stop-color="#644338"/><stop offset="1" stop-color="#b58b59"/></linearGradient><linearGradient id="arcadeLever134-shaft" x1="0" x2="1"><stop stop-color="#363e43"/><stop offset=".16" stop-color="#7e8d95"/><stop offset=".34" stop-color="#f4f9fa"/><stop offset=".49" stop-color="#b1c2c9"/><stop offset=".74" stop-color="#495967"/><stop offset=".93" stop-color="#dee4e6"/><stop offset="1" stop-color="#31404e"/></linearGradient><radialGradient id="arcadeLever134-ruby" cx=".32" cy=".24" r=".86"><stop stop-color="#ffd5cc"/><stop offset=".15" stop-color="#ff9694"/><stop offset=".38" stop-color="#e94755"/><stop offset=".65" stop-color="#a02043"/><stop offset=".86" stop-color="#651b37"/><stop offset="1" stop-color="#35182b"/></radialGradient><radialGradient id="arcadeLever134-hub" cx=".36" cy=".28" r=".8"><stop stop-color="#ffebbd"/><stop offset=".3" stop-color="#c4a05e"/><stop offset=".6" stop-color="#6f4e36"/><stop offset=".88" stop-color="#3b2a2f"/><stop offset="1" stop-color="#b88c56"/></radialGradient><linearGradient id="arcadeLever134-plate" x1="0" x2="1"><stop stop-color="#181623"/><stop offset=".4" stop-color="#5c4b5b"/><stop offset="1" stop-color="#2d2232"/></linearGradient><filter id="arcadeLever134-leverDrop" x="-30%" y="-20%" width="180%" height="155%"><feGaussianBlur in="SourceAlpha" stdDeviation="3.5" result="blur"/><feOffset in="blur" dx="3" dy="5" result="off"/><feFlood flood-color="#100916" flood-opacity=".8" result="shade"/><feComposite in="shade" in2="off" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>\n<!-- The axle is attached at the side and never moves vertically. -->\n<g filter="url(#arcadeLever134-leverDrop)">\n <path d="M0 140H36Q54 140 61 156V223Q61 239 42 241H0Z" fill="url(#arcadeLever134-mountSide)" stroke="#50362f" stroke-width="2"/>\n <path d="M0 150H31Q45 150 48 161V221Q48 230 34 232H0Z" fill="url(#arcadeLever134-plate)" stroke="#c6a978" stroke-width="1.5"/>\n <g fill="#d8c9ae" stroke="#4b3e3e" stroke-width="1.7"><circle cx="14" cy="159" r="5"/><circle cx="14" cy="221" r="5"/></g>\n <g stroke="#6b5751" stroke-width="1.2"><path d="M11 159h6"/><path d="M11 221h6"/></g>\n <circle cx="48" cy="188" r="29" fill="url(#arcadeLever134-hub)" stroke="#352330" stroke-width="2"/>\n <circle cx="48" cy="188" r="19" fill="url(#arcadeLever134-shaft)" stroke="#a48c6e" stroke-width="1.4"/>\n <circle cx="48" cy="188" r="11" fill="#4b4150" stroke="#251f29"/>\n</g>\n<path d="M100 74 Q114 137 108 204" stroke="#d4b580" stroke-opacity=".63" stroke-width="1.7" stroke-dasharray="4 6" fill="none"/>\n<path d="M102 199 108 208 114 198" fill="none" stroke="#e5c78e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>\n<!-- Rigid shaft pivots toward the viewer. Projected endpoints change, axle remains fixed. -->\n<g filter="url(#arcadeLever134-leverDrop)">\n <path id="arcadeLever134-shaftRod" d="M55 188 L55 46 L41 46 L41 188 Z" fill="url(#arcadeLever134-shaft)" stroke="#364551" stroke-width="1.3" stroke-linejoin="round"/>\n <path id="arcadeLever134-shaftGlint" d="M51 188 L51 46" stroke="#f4f8fb" stroke-opacity=".85" stroke-width="1.5" stroke-linecap="round"/>\n</g>\n<g id="arcadeLever134-arm" transform="translate(48 46) scale(1)" filter="url(#arcadeLever134-leverDrop)">\n <rect x="-12" y="20" width="24" height="10" rx="4" fill="url(#arcadeLever134-mountSide)" stroke="#684938" stroke-width="1"/>\n <circle cx="0" cy="0" r="27" fill="url(#arcadeLever134-ruby)" stroke="#521d34" stroke-width="1.8"/>\n <ellipse class="arcade-lever-glint134" cx="-10" cy="-12" rx="12" ry="7" transform="rotate(-28 -10 -12)" fill="#fff0dc" opacity=".70"/>\n <circle cx="-15" cy="-17" r="3" fill="#fff6e6" opacity=".94"/>\n</g></svg>';
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const motionReduced=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 const clock=()=>typeof performance!=='undefined'&&typeof performance.now==='function'?performance.now():Date.now();
 let binding=null,ignoreClickUntil=0,carryPose=null;
 function projectLever134(travel){
  const a=clamp(travel,0,112)*1.85/112,L=142,D=490,PX=48,PY=188;
  const wy=-L*Math.cos(a),wz=L*Math.sin(a),scale=D/(D-wz),x=PX+.12*wz*scale,y=PY+wy*scale;
  const dx=x-PX,dy=y-PY,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len,a0=7,b0=7*scale;
  const pt=(u,v)=>u.toFixed(2)+' '+v.toFixed(2);
  return {x,y,scale,pivotX:PX,pivotY:PY,path:'M '+pt(PX+nx*a0,PY+ny*a0)+' L '+pt(x+nx*b0,y+ny*b0)+' L '+pt(x-nx*b0,y-ny*b0)+' L '+pt(PX-nx*a0,PY-ny*a0)+' Z',shine:'M '+pt(PX+nx*2.7,PY+ny*2.7)+' L '+pt(x+nx*3.5,y+ny*3.5)};
 }
 function priceText(cost){
  const n=Number(cost);return Number.isFinite(n)&&n>=0?new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0}).format(n):'—';
 }
 window.arcadeLeverMarkup134=function({disabled=false,anim=false,waiting=false,cost=0}={}){
  const blocked=!!(disabled||anim||waiting),price=priceText(cost);
  return '<div class="arcade-lever-bay134"><button type="button" class="arcade-lever134 '+(anim?'is-anim134':'')+'" data-act="arcadeSpin130" data-lever-anim134="'+(!!anim)+'" data-lever-wait134="'+(!!waiting)+'" aria-label="Puxar alavanca. Rodada de '+price+' moedas fictícias. Arraste para baixo ou pressione Enter." aria-busy="'+(!!(anim||waiting))+'" '+(blocked?'disabled':'')+'>'+SVG134+'<span class="arcade-lever-label134"><span>↓</span> PUXE PARA BAIXO</span></button><div class="arcade-lever-price134"><span>VALOR DA RODADA</span><b>₽ '+price+'</b></div></div>';
 };
 function busy(b){return !b||b.el.disabled||b.el.dataset?.leverAnim134==='true'||b.el.dataset?.leverWait134==='true';}
 function attached(b){return !!b&&b===binding&&b.el.isConnected!==false;}
 function cancelFrame(b){
  if(b?.raf!=null&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(b.raf);
  if(b)b.raf=null;
 }
 function pose(b,v){
  if(!b)return;b.angle=clamp(v,0,112);const p=projectLever134(b.angle);
  b.rod?.setAttribute('d',p.path);b.glint?.setAttribute('d',p.shine);
  b.arm?.setAttribute('transform','translate('+p.x.toFixed(2)+' '+p.y.toFixed(2)+') scale('+p.scale.toFixed(4)+')');
 }
 function animate(b,to,ms,after){
  cancelFrame(b);
  if(!attached(b))return;
  const from=b.angle;
  if(motionReduced()||typeof requestAnimationFrame!=='function'||ms<=0){pose(b,to);after?.();return;}
  let began=null;
  function tick(t){
   b.raf=null;if(!attached(b))return;
   if(began===null)began=t;const f=clamp((t-began)/ms,0,1),eased=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;
   pose(b,from+(to-from)*eased);
   if(f<1)b.raf=requestAnimationFrame(tick);else after?.();
  }
  b.raf=requestAnimationFrame(tick);
 }
 function animatePaid(b){animate(b,112,170,()=>animate(b,0,420));}
 function suppress(ms=650){ignoreClickUntil=Math.max(ignoreClickUntil,clock()+ms);}
 function releaseCapture(b,pid){
  b.pointer=null;b.el.classList.remove('grabbing134');
  try{if(b.el.hasPointerCapture?.(pid))b.el.releasePointerCapture?.(pid);}catch(_){}
 }
 function clearBinding(){
  if(!binding)return;
  const b=binding;binding=null;cancelFrame(b);
  if(b.pointer!==null){suppress();releaseCapture(b,b.pointer);}
  for(const [event,fn] of Object.entries(b.listeners))b.el.removeEventListener?.(event,fn);
 }
 // Native click remains the sole click/keyboard path through the core. Only a
 // qualifying pointer drag invokes its action directly, then suppresses the
 // browser's synthetic click even if render() has just replaced the button.
 document.addEventListener('click',e=>{
  if(e.detail===0||clock()>=ignoreClickUntil)return;
  if(!e.target?.closest?.('.arcade-lever134'))return;
  e.preventDefault?.();e.stopImmediatePropagation?.();e.stopPropagation?.();
 },true);
 window.arcadeLeverDragging134=function(){return attached(binding)&&binding.pointer!==null;};
 window.arcadeLeverBind134=function(){
  const el=document.querySelector?.('.arcade-lever134')||null;
  if(binding?.el===el){if(busy(binding)&&binding.pointer!==null){const p=binding.pointer;suppress();releaseCapture(binding,p);pose(binding,0);}return;}
  clearBinding();if(!el)return;
  const b={el,arm:el.querySelector('#arcadeLever134-arm'),rod:el.querySelector('#arcadeLever134-shaftRod'),glint:el.querySelector('#arcadeLever134-shaftGlint'),svg:el.querySelector('svg'),angle:0,raf:null,pointer:null,startX:0,startY:0,dy:0,moved:false,ratio:1,listeners:{}};
  binding=b;
  b.listeners.pointerdown=e=>{
   if(busy(b)||b.pointer!==null||(e.pointerType==='mouse'&&e.button!==0))return;
   ignoreClickUntil=0;b.pointer=e.pointerId;b.startX=e.clientX;b.startY=e.clientY;b.dy=0;b.moved=false;
   const h=b.svg?.getBoundingClientRect?.().height;b.ratio=Number.isFinite(h)&&h>0?clamp(300/h,.65,1.8):1;
   cancelFrame(b);pose(b,0);b.el.classList.add('grabbing134');
   try{b.el.setPointerCapture?.(e.pointerId);}catch(_){}
  };
  b.listeners.pointermove=e=>{
   if(b.pointer!==e.pointerId)return;
   const dy=e.clientY-b.startY,dx=e.clientX-b.startX;b.dy=dy*b.ratio;
   if(Math.abs(dy)>5||Math.abs(dx)>8)b.moved=true;
   if(busy(b)){suppress();releaseCapture(b,e.pointerId);animate(b,0,130);return;}
   if(b.moved){e.preventDefault?.();pose(b,clamp(b.dy*2.8,0,112));}
  };
  b.listeners.pointerup=e=>{
   if(b.pointer!==e.pointerId)return;
   // Use the final coordinates as browsers may omit a last pointermove.
   const dy=e.clientY-b.startY,dx=e.clientX-b.startX;b.dy=dy*b.ratio;
   b.moved=b.moved||Math.abs(dy)>5||Math.abs(dx)>8;
   const pull=b.moved&&b.dy>=24&&!busy(b);
   releaseCapture(b,e.pointerId);
   if(b.moved)suppress();
   if(!pull){animate(b,0,160);return;}
   e.preventDefault?.();
   // Do not draw or debit here. Core decides immediate/queued/rejected payment.
   // A confirmed animation is started only by markup's actual anim flag.
   carryPose={angle:b.angle};
   try{
    if(typeof window.arcadeLeverTrigger134==='function')window.arcadeLeverTrigger134(b.el);
    else if(typeof action==='function')action(b.el);
   }catch(_){}
   carryPose=null;
   if(attached(b))animate(b,0,160);
  };
  const cancel=e=>{
   if(b.pointer!==e.pointerId)return;
   suppress();releaseCapture(b,e.pointerId);animate(b,0,160);
  };
  b.listeners.pointercancel=cancel;b.listeners.lostpointercapture=cancel;
  for(const [event,fn] of Object.entries(b.listeners))el.addEventListener(event,fn);
  pose(b,el.dataset?.leverAnim134==='true'&&carryPose?carryPose.angle:0);if(el.dataset?.leverAnim134==='true')animatePaid(b);
 };
 // Call when leaving the slots page, in addition to normal rebind-on-render.
 window.arcadeLeverLeave134=clearBinding;
 window.arcadeLeverPhysics134=Object.freeze({project:projectLever134,dragTravel:dy=>clamp(dy*2.8,0,112),dragTriggers:dy=>dy>=24,status:()=>({bound:!!binding,dragging:!!(binding&&binding.pointer!==null),angle:binding?.angle||0})});
})();
