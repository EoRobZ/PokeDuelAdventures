'use strict';
// Only selected transparent, small sprites are applied. The full pack is a library.
const ExtraArt12=(()=>{
 const catalog=Array.isArray(window.VALE_EXTRA_ART)?window.VALE_EXTRA_ART:[],roles=['grass','flower','rock','bush'];let selection={};try{selection=JSON.parse(localStorage.getItem('vale-decor12')||'{}')||{}}catch{};const active={};
 const srcFor=e=>e.src.split('/').map(encodeURIComponent).join('/');
 function validSource(e){return e&&typeof e.src==='string'&&e.src.startsWith('assets/biblioteca-extra/')&&!e.src.split('/').some(x=>x==='..'||x==='.')&&/\.png$/i.test(e.src)}
 function load(e){return new Promise(resolve=>{if(!validSource(e)){resolve(null);return;}const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=srcFor(e)})}
 function transparent(im){if(!im||im.width<8||im.height<8||im.width>96||im.height>96)return false;try{let cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;let c=cv.getContext('2d');c.drawImage(im,0,0);let d=c.getImageData(0,0,cv.width,cv.height).data,n=0,solid=0;for(let i=3;i<d.length;i+=4){if(d[i]<32)n++;if(d[i]>180)solid++}return n>=cv.width*cv.height*.12&&solid>=cv.width*cv.height*.10}catch{return false}}
 // file:// canvases may deny pixel reads. Reject unverified alpha, keep original.
 async function validate(e){let im=await load(e);if(!im)return null;if(transparent(im))return im;
   // Importer records transparent pixel count from the source PNG (works offline / file://).
   return e.alpha===true&&im.width===e.w&&im.height===e.h&&im.width>=8&&im.height>=8&&im.width<=96&&im.height<=96?im:null;
 }
 function persist(){try{localStorage.setItem('vale-decor12',JSON.stringify(selection))}catch{}}
 const ready=Promise.all(roles.map(async role=>{const e=catalog.find(a=>a.src===selection[role]);if(e){const im=await validate(e);if(im)active[role]=im}}));
 async function set(role,e){if(!roles.includes(role))return false;const im=await validate(e);if(!im)return false;selection[role]=e.src;active[role]=im;persist();return true}
 function clear(role){delete active[role];delete selection[role];persist()}
 const enabled=()=>typeof ExternalArt11==='undefined'||ExternalArt11.enabled();
 return {catalog:catalog.filter(validSource),ready,roles,srcFor,enabled,get:role=>active[role],selected:role=>selection[role],set,clear};
})();
