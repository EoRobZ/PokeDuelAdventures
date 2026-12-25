'use strict';
// Shared, frame-driven walking for keyboard and touch; never rely on OS key repeat.
(()=>{
 const vectors={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
 const keys=new Map();let touch=null,nextAt=0,scene=null,activeMap=S.map;
 const editable=e=>e.target instanceof Element&&!!e.target.closest('input,select,textarea,[contenteditable="true"]');
 function allowed(){if(TeamChoice227.visible()||document.hidden||document.documentElement.classList.contains('boot192')||Story20.blocked()||B||!S.mode||!$('starter').hidden||!$('rpg-overlay').hidden||!$('evolution').hidden)return null;return $('interior').hidden?'world':room10?'room':null;}
 function highlight(pad,dir){if(!pad)return;for(const b of pad.querySelectorAll('button'))b.classList.toggle('held19',!!dir&&(b.dataset.dir||b.dataset.roomDir)===dir.join(','));pad.style.setProperty('--stick-x203',dir?`${dir[0]*11}px`:'0px');pad.style.setProperty('--stick-y203',dir?`${dir[1]*11}px`:'0px');}
 function releaseTouch(){if(touch){const {pad,id}=touch;touch=null;highlight(pad,null);try{if(pad.hasPointerCapture(id))pad.releasePointerCapture(id)}catch{}}}
 function clear(){keys.clear();releaseTouch();scene=null;nextAt=0;}
 function current(){return touch?.dir||[...keys.values()].at(-1)||null;}
 function tick(){const a=allowed();if(!a){if(keys.size||touch)clear();return;}
  // A map transition must never carry a held pointer/key or an old movement cadence
  // into the next map. Require a fresh press after arrival/return.
  if(a==='world'&&S.map!==activeMap){activeMap=S.map;clear();return;}
  if(scene&&scene!==a){clear();return;}scene=a;const d=current(),now=performance.now();if(!d||now<nextAt)return;
  // A turn changes the next tile, not the cadence. Avoid dropping turns to a second timer.
  if(a==='world'&&now-lastMove<WALK203)return;
  nextAt=now+WALK203;if(a==='world')move(...d);else stepRoom10(...d);
  if(allowed()!==a)clear();
 }
 function frame(){tick();requestAnimationFrame(frame);}requestAnimationFrame(frame);
 window.addEventListener('keydown',e=>{if(editable(e)||e.ctrlKey||e.altKey||e.metaKey)return;const k=e.key.toLowerCase(),d=vectors[k];if(d){if(!allowed())return;e.preventDefault();if(e.repeat)return;keys.delete(k);keys.set(k,d);tick();return;}
  const a=allowed();if(!a||e.repeat)return;
  if(k==='e'){e.preventDefault();clear();if(a==='room')serviceRoom10();else interact();}
  else if(k==='escape'&&a==='room'){e.preventDefault();clear();closeRoom10();}
  else if(k==='r'&&a==='world'&&!$('enter-building').hidden){e.preventDefault();clear();openRoom10();}
 },true);
 window.addEventListener('keyup',e=>{if(vectors[e.key.toLowerCase()])keys.delete(e.key.toLowerCase());},true);
 window.addEventListener('blur',clear);window.addEventListener('pagehide',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 document.addEventListener('focusin',e=>{if(editable(e))clear()});
 function bind(pad,attr,mode){
  function direction(e){const r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);if(Math.hypot(x,y)<.19)return null;
   // Dominant axis, with a small diagonal tolerance to avoid flicker near corners.
   const prev=touch?.dir;if(prev&&Math.abs(Math.abs(x)-Math.abs(y))<.10){if(prev[0]&&Math.abs(x)>.19)return [Math.sign(x),0];if(prev[1]&&Math.abs(y)>.19)return [0,Math.sign(y)];}
   return Math.abs(x)>Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)];}
  pad.addEventListener('pointerdown',e=>{if(touch||e.button!==0||allowed()!==mode)return;e.preventDefault();touch={id:e.pointerId,pad,dir:direction(e)};scene=mode;try{pad.setPointerCapture(e.pointerId)}catch{}highlight(pad,touch.dir);tick();});
  pad.addEventListener('pointermove',e=>{if(touch?.pad!==pad||e.pointerId!==touch.id)return;e.preventDefault();touch.dir=direction(e);highlight(pad,touch.dir);tick();});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,e=>{if(touch?.pad===pad&&touch.id===e.pointerId){if(e.cancelable)e.preventDefault();releaseTouch();}});
  // Keyboard/screen-reader activation of an actual button is still supported.
  for(const b of pad.querySelectorAll('button'))b.addEventListener('click',e=>{if(e.detail===0&&allowed()===mode){const d=b.getAttribute(attr).split(',').map(Number);if(mode==='world')move(...d);else stepRoom10(...d);}});
 }
 bind($('world-dpad19'),'data-dir','world');bind($('room-dpad19'),'data-room-dir','room');
 // Suppress native text selection, image dragging and long-press menus only in gameplay.
 for(const el of [document.querySelector('.world'),$('interior')]){for(const name of ['selectstart','dragstart','contextmenu'])el.addEventListener(name,e=>{if(!editable(e))e.preventDefault()});}
 const entry=$('enter-building'),mobile=$('enter-mobile19');const sync=()=>{mobile.hidden=entry.hidden;mobile.title=entry.title;};new MutationObserver(sync).observe(entry,{attributes:true,attributeFilter:['hidden','title']});sync();mobile.onclick=()=>{if(allowed()==='world'&&!entry.hidden){clear();entry.click()}};
})();
