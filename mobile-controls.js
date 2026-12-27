'use strict';
// Pokémon Laços 0.50.4 — continuous 360° input for keyboard and analog touch pad.
(()=>{
 const codeVectors={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
 const keyVectors={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
 const keys=new Map();let touch=null,scene=null,activeMap=S.map,lastFrame=performance.now();
 const editable=e=>e.target instanceof Element&&!!e.target.closest('input,select,textarea,[contenteditable="true"]');
 function allowed(){if(TeamChoice227.visible()||document.hidden||document.documentElement.classList.contains('boot192')||Story20.blocked()||B||!S.mode||!$('starter').hidden||!$('rpg-overlay').hidden||!$('evolution').hidden)return null;return $('interior').hidden?'world':room10?'room':null;}
 function normalize(x,y){const m=Math.hypot(x,y);if(m<.0001)return null;const k=Math.min(1,m);return [x/m*k,y/m*k];}
 function keyboardDirection(){let x=0,y=0;for(const d of keys.values()){x+=d[0];y+=d[1]}return normalize(x,y);}
 function current(){return touch?.dir||keyboardDirection();}
 function highlight(pad,dir){if(!pad)return;const oct=dir?Math.round(Math.atan2(dir[1],dir[0])/(Math.PI/4)):NaN;const snap=Number.isFinite(oct)?[Math.round(Math.cos(oct*Math.PI/4)),Math.round(Math.sin(oct*Math.PI/4))]:null;for(const b of pad.querySelectorAll('button'))b.classList.toggle('held19',!!snap&&(b.dataset.dir||b.dataset.roomDir)===snap.join(','));pad.style.setProperty('--stick-x203',dir?`${Math.round(dir[0]*15)}px`:'0px');pad.style.setProperty('--stick-y203',dir?`${Math.round(dir[1]*15)}px`:'0px');}
 function releaseTouch(){if(touch){const {pad,id}=touch;touch=null;highlight(pad,null);try{if(pad.hasPointerCapture(id))pad.releasePointerCapture(id)}catch{}}}
 function clear(){keys.clear();releaseTouch();scene=null;}
 function stop(mode){if(mode==='world')playerWalkingFree=false;else if(mode==='room'&&typeof RoomMotion203!=='undefined')RoomMotion203.drive(0,0,false);}
 function frame(now){const mode=allowed(),dt=Math.max(0,Math.min(.05,(now-lastFrame)/1000));lastFrame=now;
  if(!mode){if(keys.size||touch)clear();stop(scene);requestAnimationFrame(frame);return;}
  if(mode==='world'&&S.map!==activeMap){activeMap=S.map;clear();stop(mode);requestAnimationFrame(frame);return;}
  if(scene&&scene!==mode){stop(scene);clear();}scene=mode;
  const dir=current();
  if(!dir){stop(mode);requestAnimationFrame(frame);return;}
  if(mode==='world')moveFree(dir[0],dir[1],dt);else moveRoomFree(dir[0],dir[1],dt);
  if(allowed()!==mode){stop(mode);clear();}
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
 function keyIdentity(e){return codeVectors[e.code]?e.code:(e.key||'').toLowerCase();}
 function keyDirection(e){return codeVectors[e.code]||keyVectors[(e.key||'').toLowerCase()]||null;}
 window.addEventListener('keydown',e=>{
  if(editable(e)||e.ctrlKey||e.altKey||e.metaKey)return;
  const dir=keyDirection(e);
  if(dir){const mode=allowed();if(!mode||touch)return;e.preventDefault();keys.set(keyIdentity(e),dir);scene=mode;return;}
  const mode=allowed();if(!mode||e.repeat)return;
  const k=(e.key||'').toLowerCase();
  if(k==='e'){e.preventDefault();clear();if(mode==='room')serviceRoom10();else interact();}
  else if(k==='escape'&&mode==='room'){e.preventDefault();clear();closeRoom10();}
  else if(k==='r'&&mode==='world'&&!$('enter-building').hidden){e.preventDefault();clear();openRoom10();}
 },true);
 function releaseKey(e){const id=keyIdentity(e);if(!keys.has(id))return;keys.delete(id);}
 window.addEventListener('keyup',releaseKey,true);document.addEventListener('keyup',releaseKey,true);
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 function bind(pad,attr,mode){
  function direction(e){const r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2),mag=Math.hypot(x,y);if(mag<.14)return null;const strength=Math.min(1,(mag-.14)/.86);return [x/mag*strength,y/mag*strength];}
  pad.addEventListener('pointerdown',e=>{if(touch||e.button!==0||allowed()!==mode)return;clear();e.preventDefault();touch={id:e.pointerId,pad,dir:direction(e)};scene=mode;try{pad.setPointerCapture(e.pointerId)}catch{}highlight(pad,touch.dir);});
  pad.addEventListener('pointermove',e=>{if(touch?.pad!==pad||e.pointerId!==touch.id)return;e.preventDefault();touch.dir=direction(e);highlight(pad,touch.dir);});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,e=>{if(touch?.pad===pad&&touch.id===e.pointerId){if(e.cancelable)e.preventDefault();releaseTouch();}});
  for(const b of pad.querySelectorAll('button'))b.addEventListener('click',e=>{if(e.detail===0&&allowed()===mode){const d=b.getAttribute(attr).split(',').map(Number),m=Math.hypot(...d)||1;if(mode==='world')moveFree(d[0]/m,d[1]/m,.22);else moveRoomFree(d[0]/m,d[1]/m,.22);}});
 }
 bind($('world-dpad19'),'data-dir','world');bind($('room-dpad19'),'data-room-dir','room');
 for(const el of [document.querySelector('.world'),$('interior')]){for(const name of ['selectstart','dragstart','contextmenu'])el.addEventListener(name,e=>{if(!editable(e))e.preventDefault()});}
 const entry=$('enter-building'),mobile=$('enter-mobile19');const sync=()=>{mobile.hidden=entry.hidden;mobile.title=entry.title;};new MutationObserver(sync).observe(entry,{attributes:true,attributeFilter:['hidden','title']});sync();mobile.onclick=()=>{if(allowed()==='world'&&!entry.hidden){clear();entry.click()}};
})();
