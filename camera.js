'use strict';
const Camera202=(()=>{
 const frameEl=document.getElementById('camera-window202'),stage=document.getElementById('camera-stage202');
 const minus=document.getElementById('zoom-out202'),plus=document.getElementById('zoom-in202'),reset=document.getElementById('zoom-reset202');
 const levels=[1,1.5,2,2.5,3,4];
 const mobile=matchMedia('(max-width:760px), (pointer:coarse)');
 let storageKey='',zoom=1,lastRatio='',lastTransform='',bounds={left:0,top:0,right:Infinity,bottom:Infinity};
 function readProfile(){
  const k='pokemon-lacos-camera-'+(mobile.matches?'touch':'desktop');
  if(k===storageKey)return;storageKey=k;
  let saved;try{saved=Number(localStorage.getItem(k))}catch{}
  set(levels.includes(saved)?saved:mobile.matches?3:1,false);
 }
 function set(z,persist=true){
  if(!levels.includes(z))return;zoom=z;frameEl.dataset.zoomed=String(z>1);
  reset.textContent=Math.round(z*100)+'%';reset.title='Ver mapa inteiro · Zoom atual '+reset.textContent;
  minus.disabled=z===levels[0];plus.disabled=z===levels.at(-1);reset.disabled=z===1;
  if(persist){try{localStorage.setItem(storageKey,String(z))}catch{}}
 }
 function shift(delta){set(levels[Math.max(0,Math.min(levels.length-1,levels.indexOf(zoom)+delta))]);}
 minus.addEventListener('click',()=>shift(-1));plus.addEventListener('click',()=>shift(1));reset.addEventListener('click',()=>set(1));
 readProfile();mobile.addEventListener('change',readProfile);
 const clamp=(p,view,size)=>size<=view?(view-size)/2:Math.max(view-size,Math.min(0,p));
 function frame(x,y,w,h){
  const ratio=w+'/'+h;if(lastRatio!==ratio){frameEl.style.setProperty('--map-ratio202',ratio);lastRatio=ratio;}
  const sw=stage.clientWidth,sh=stage.clientHeight,vw=frameEl.clientWidth,vh=frameEl.clientHeight;
  if(!sw||!sh||!vw||!vh){bounds={left:0,top:0,right:Infinity,bottom:Infinity};return;}
  const sx=(x+.5)/w*sw*zoom,sy=(y+.5)/h*sh*zoom;
  const dx=Math.round(clamp(vw/2-sx,vw,sw*zoom)),dy=Math.round(clamp(vh/2-sy,vh,sh*zoom));
  const transform=`translate(${dx}px,${dy}px) scale(${zoom})`;
  if(lastTransform!==transform){stage.style.transform=transform;lastTransform=transform;}
  const mapCanvas=document.getElementById('map'),mw=mapCanvas?.width||sw,mh=mapCanvas?.height||sh;
  const kx=mw/sw,ky=mh/sh;
  bounds={left:Math.max(0,(-dx/zoom)*kx-24),top:Math.max(0,(-dy/zoom)*ky-24),right:Math.min(mw,((vw-dx)/zoom)*kx+24),bottom:Math.min(mh,((vh-dy)/zoom)*ky+24)};
 }
 function visibleBounds(){return bounds;}
 return {frame,visibleBounds};
})();
