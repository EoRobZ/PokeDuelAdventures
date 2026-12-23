'use strict';
const ExternalArt11=(()=>{
 const catalog=window.VALE_EXTERNAL_ART||{}, images={};let enabled=true;try{enabled=localStorage.getItem('vale-art11')!=='original'}catch{}
 const ready=Promise.all(Object.entries(catalog).map(([id,entry])=>new Promise(resolve=>{let im=new Image();im.onload=()=>{images[id]=im;resolve()};im.onerror=()=>resolve();im.src=entry.data}))) ;
 const get=id=>enabled?images[id]:null;
 const count=()=>Object.keys(images).length;
 function toggle(){enabled=!enabled;try{localStorage.setItem('vale-art11',enabled?'external':'original')}catch{};return enabled}
 function drawTile(c,id,col,row,x,y){const im=get(id);if(!im||im.width!==256||im.height!==128)return false;c.drawImage(im,col*32,row*32,32,32,x,y,32,32);return true}
 return {get,ready,count,toggle,drawTile,images,catalog,enabled:()=>enabled};
})();
