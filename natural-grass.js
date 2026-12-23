'use strict';
// Alpha 0.13 — sparse, irregular meadow silhouettes. Encounter cells remain unchanged.
const NaturalGrass12=(()=>{
 const images={},data=window.VALE_GRASS12||{};
 const ready=Promise.all(Object.entries(data).map(([id,src])=>new Promise(resolve=>{const im=new Image();im.onload=()=>{images[id]=im;resolve()};im.onerror=resolve;im.src=src})))
 const noise=(x,y,k=0)=>{const n=Math.sin(x*127.1+y*311.7+k*79.3)*43758.5453;return n-Math.floor(n)};
 const tile=(a,x,y)=>a[Math.floor(y/32)]?.[Math.floor(x/32)];
 const grass=(a,x,y)=>tile(a,x,y)==='grass';
 function paint(ctx,a,m){
  const spots=[],step=13,custom=ExtraArt12.enabled()?ExtraArt12.get('grass'):null;
  for(let gy=0;gy<Math.ceil(576/step);gy++)for(let gx=0;gx<Math.ceil(960/step);gx++){
   const x=Math.round(gx*step+noise(gx,gy,1)*12),y=Math.round(gy*step+noise(gx,gy,2)*12);
   if(!grass(a,x,y))continue;
   let edge=0;for(const [dx,dy] of [[-10,0],[10,0],[0,-10],[0,10],[-8,-8],[8,-8],[-8,8],[8,8]])if(!grass(a,x+dx,y+dy))edge++;
   // Broad patches of longer and shorter plants instead of the same tuft every cell.
   const meadow=(Math.sin(x*.073+y*.025)+Math.sin(y*.083-x*.019)+2)/4;
   const v=noise(gx,gy,3);if(v<.11+edge*.075+(1-meadow)*.25)continue;
   const size=Math.round((edge?13:19)+meadow*5+noise(gx,gy,4)*6);
   spots.push({x,y,size,id:`meadow_${m?1:0}_${Math.floor(noise(gx,gy,5)*12)}`,flip:v>.55});
  }
  spots.sort((a,b)=>a.y-b.y);ctx.save();ctx.imageSmoothingEnabled=false;
  for(const p of spots){ctx.fillStyle=m?'#467c5430':'#537c3d28';ctx.fillRect(p.x-3,p.y-1,6,2);ctx.fillRect(p.x-5,p.y,10,1)}
  for(const p of spots){const im=custom||images[p.id];if(im){const w=p.size,h=Math.max(8,Math.round(w*im.height/im.width));ctx.save();ctx.translate(p.x,p.y);if(p.flip)ctx.scale(-1,1);ctx.drawImage(im,-Math.round(w/2),-h,w,h);ctx.restore()}else{ctx.fillStyle=m?'#598f5d':'#61984a';ctx.fillRect(p.x-3,p.y-7,2,7);ctx.fillRect(p.x,p.y-11,2,11);ctx.fillRect(p.x+3,p.y-5,2,5)}}
  ctx.restore();return spots;
 }
 return {ready,paint,images};
})();
