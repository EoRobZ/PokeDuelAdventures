'use strict';
// One held pointer per D-pad. Drag between directions, release/cancel to stop.
(()=>{
 function bind(pad,attr,step,allowed){let pointer=null,timer=null,direction=null;
  const buttons=[...pad.querySelectorAll('button')];
  function clear(){clearInterval(timer);timer=null;direction=null;buttons.forEach(b=>b.classList.remove('held19'));}
  function stop(){clear();pointer=null;}
  function setDir(b){if(!b||!allowed()){clear();return}const v=b.getAttribute(attr);if(direction===v)return;clear();direction=v;b.classList.add('held19');const d=v.split(',').map(Number);step(...d);timer=setInterval(()=>{if(!allowed()){stop();return}step(...d)},150);}
  function under(e){const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('button');return b&&pad.contains(b)&&b.hasAttribute(attr)?b:null;}
  pad.addEventListener('pointerdown',e=>{if(pointer!==null||e.button!==0||!allowed())return;const b=e.target.closest('button');if(!b||!pad.contains(b))return;e.preventDefault();pointer=e.pointerId;pad.setPointerCapture(pointer);setDir(b)});
  pad.addEventListener('pointermove',e=>{if(e.pointerId===pointer){e.preventDefault();setDir(under(e))}});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,e=>{if(e.pointerId===pointer)stop()});
  window.addEventListener('blur',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  buttons.forEach(b=>{b.addEventListener('click',e=>{if(e.detail===0&&allowed())step(...b.getAttribute(attr).split(',').map(Number))});});
 }
 const worldAllowed=()=>!B&&$('starter').hidden&&$('interior').hidden&&$('evolution').hidden&&$('rpg-overlay').hidden&&!!S.mode&&!!S.team.length;
 bind($('world-dpad19'),'data-dir',move,worldAllowed);
 bind($('room-dpad19'),'data-room-dir',stepRoom10,()=>!!room10&&!$('interior').hidden&&$('rpg-overlay').hidden);
 const entry=$('enter-building'),mobile=$('enter-mobile19');const sync=()=>{mobile.hidden=entry.hidden;mobile.title=entry.title;};new MutationObserver(sync).observe(entry,{attributes:true,attributeFilter:['hidden','title']});sync();mobile.onclick=()=>{if(worldAllowed()&&!entry.hidden)entry.click()};
})();
