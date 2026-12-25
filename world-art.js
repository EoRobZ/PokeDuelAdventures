'use strict';
// Original pixel-art environment. World geometry and encounters remain independent.
const WorldArt=(()=>{
 let W=30,H=18;const T=32,p=document.createElement('canvas');p.width=W*T;p.height=H*T;const c=p.getContext('2d');
 let effects=[],canopies=[];const r=(x,y,k=0)=>{const a=Math.sin(x*127.1+y*311.7+k*79.3)*43758.5453;return a-Math.floor(a)};
 const f=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.max(0,Math.round(w)),Math.max(0,Math.round(h)))};
 function poly(pts,col){c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill()}
 function oval(x,y,rx,ry,col){for(let j=-ry;j<=ry;j++){const w=Math.round(rx*Math.sqrt(1-j*j/(ry*ry)));f(x-w,y+j,w*2+1,1,col)}}
 function clump(x,y,w,h,col){poly([[x+3,y],[x+w-4,y],[x+w-1,y+3],[x+w,y+h-4],[x+w-4,y+h],[x+3,y+h],[x,y+h-3],[x,y+4]],col)}
 const wet=t=>t==='water'||t==='bridge';const road=t=>t==='path';const get=(a,x,y)=>a[y]?.[x];
 // Grass floor compositor: keeps the FireRed foliage pixels but replaces its opaque green tile floor
 // with the same plain-ground tile used by the surrounding map.
 const grassBaseBuffer=document.createElement('canvas'),grassTopBuffer=document.createElement('canvas');
 let grassUnderlayKinds=new Map();
 function prepareGrassUnderlays(a){
  grassUnderlayKinds=new Map();const H=a.length,W=a[0]?.length||0,seen=new Set(),dirs=[[0,-1],[1,0],[0,1],[-1,0]],priority={path:6,shorepath:6,gravel:5,sand:4,paving:4,plain:1};
  const id=(x,y)=>y*W+x;
  for(let sy=0;sy<H;sy++)for(let sx=0;sx<W;sx++){
   if(get(a,sx,sy)!=='grass'||seen.has(id(sx,sy)))continue;
   const cells=[],queue=[[sx,sy]];seen.add(id(sx,sy));
   for(let qi=0;qi<queue.length;qi++){const [x,y]=queue[qi];cells.push([x,y]);for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H||get(a,nx,ny)!=='grass'||seen.has(id(nx,ny)))continue;seen.add(id(nx,ny));queue.push([nx,ny]);}}
   const dist=new Map(),kind=new Map(),front=[];
   for(const [x,y] of cells){let best=null,bp=-1;for(const [dx,dy] of dirs){const k=get(a,x+dx,y+dy),p=priority[k]??-1;if(k!=='grass'&&p>bp){best=k;bp=p;}}if(best){const n=id(x,y);dist.set(n,0);kind.set(n,best);front.push([x,y]);}}
   if(!front.length){for(const [x,y] of cells)grassUnderlayKinds.set(id(x,y),'plain');continue;}
   for(let qi=0;qi<front.length;qi++){const [x,y]=front[qi],n=id(x,y),d=dist.get(n),k=kind.get(n);for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy,nn=id(nx,ny);if(get(a,nx,ny)!=='grass')continue;const old=dist.get(nn);if(old===undefined||d+1<old){dist.set(nn,d+1);kind.set(nn,k);front.push([nx,ny]);}else if(d+1===old&&(priority[k]??0)>(priority[kind.get(nn)]??0)){kind.set(nn,k);}}}
   for(const [x,y] of cells)grassUnderlayKinds.set(id(x,y),kind.get(id(x,y))||'plain');
  }
 }
 grassBaseBuffer.width=grassBaseBuffer.height=grassTopBuffer.width=grassTopBuffer.height=T;
 const grassBaseCtx=grassBaseBuffer.getContext('2d',{willReadFrequently:true}),grassTopCtx=grassTopBuffer.getContext('2d',{willReadFrequently:true});
 function drawRomCell(ctx,a,x,y,kind){const old=a[y][x];a[y][x]=kind;ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(-x*T,-y*T);let ok=false;try{ok=RomArt14.draw(ctx,a,x,y)}finally{ctx.restore();a[y][x]=old}return !!ok}
 function drawGrassWithoutFloor(target,a,x,y,m){
  if(typeof RomArt14==='undefined'||!RomArt14||typeof RomArt14.draw!=='function')return false;
  grassBaseCtx.clearRect(0,0,T,T);grassTopCtx.clearRect(0,0,T,T);
  const underlay=(typeof HeartGold251!=='undefined'&&HeartGold251.active(m))?'plain':(grassUnderlayKinds.get(y*(a[0]?.length||0)+x)||'plain');if(!drawRomCell(grassBaseCtx,a,x,y,underlay)||!drawRomCell(grassTopCtx,a,x,y,'grass'))return false;
  let base,top;try{base=grassBaseCtx.getImageData(0,0,T,T);top=grassTopCtx.getImageData(0,0,T,T)}catch(_){return false}
  const b=base.data,g=top.data,out=grassTopCtx.createImageData(T,T),d=out.data;
  for(let i=0;i<d.length;i+=4){
   const br=b[i],bg=b[i+1],bb=b[i+2],tr=g[i],tg=g[i+1],tb=g[i+2];
   const baseLum=br*.2126+bg*.7152+bb*.0722,topLum=tr*.2126+tg*.7152+tb*.0722;
   const green=tg>tr*1.08&&tg>tb*.92;
   const foliage=green&&topLum<baseLum-17&&Math.abs(tg-bg)>10;
   if(foliage){d[i]=tr;d[i+1]=tg;d[i+2]=tb;d[i+3]=255}else d[i+3]=0;
  }
  grassTopCtx.putImageData(out,0,0);
  // HeartGold mode: the grass tile is foliage only. Reuse the exact same plain-ground
  // tile as neighboring cells, then composite the FireRed foliage with transparency.
  // This prevents the opaque green floor baked into the FireRed grass metatile from
  // appearing as a rectangular patch on routes, shores and clearings.
  if(typeof HeartGold251!=='undefined'&&HeartGold251.active(m)&&HeartGold251.grassBase(target,x,y,m)){
   target.drawImage(grassTopBuffer,x*T,y*T);return true;
  }
  target.drawImage(grassBaseBuffer,x*T,y*T);target.drawImage(grassTopBuffer,x*T,y*T);return true;
 }
 function softenPathEdge(X,Y,dx,dy,P,strength=1){
  for(let k=0;k<4;k++){
   const d=1+Math.floor(r(X/T+dx,Y/T+dy,k+241)*3*strength),q=4+k*7,col=k%2?P.soil:P.light;
   if(dx)f(X+(dx>0?T-d:0),Y+q,d,4,col);else f(X+q,Y+(dy>0?T-d:0),4,d,col);
  }
 }
 function softenWaterEdge(X,Y,dx,dy,P){
  for(let k=0;k<4;k++){
   const d=2+Math.floor(r(X/T+dx,Y/T+dy,k+341)*3),q=3+k*7,hi=k%2?'#dff8ef':P.shallow,mid=k%2?'#8ed4d6':'#74c6c6';
   if(dx){f(X+(dx>0?T-d-1:1),Y+q,d,4,mid);f(X+(dx>0?T-d-1:1),Y+q,Math.max(1,d-1),1,hi);}else{f(X+q,Y+(dy>0?T-d-1:1),4,d,mid);f(X+q,Y+(dy>0?T-d-1:1),1,Math.max(1,d-1),hi);}
  }
 }
 function forestEdgeFringe(x,y,P){
  const X=x*T,Y=y*T,v=r(x,y,481);oval(X+16,Y+29,12,4,'#26432f38');for(let i=0;i<3;i++){const px=X+6+i*8+Math.floor(r(x,y,482+i)*3),py=Y+26+Math.floor(r(x,y,491+i)*4);grassBlade(px,py+4,P,.75);}if(v>.55){oval(X+10,Y+18,7,4,P.grass);oval(X+22,Y+16,8,5,P.dark);if(v>.8)blossom(X+16,Y+18,P===palettes[1]?'#c6b9ee':'#f8b8ca');}
 }
 function treeShadePatch(x,y,P){
  const X=x*T,Y=y*T,v=r(x,y,571);if(v<.34)return;
  oval(X+16,Y+22,11,5,'#17312614');
  if(v>.56)oval(X+11,Y+17,8,4,'#2d533118');
  if(v>.74){grassBlade(X+11,Y+25,P,.36);if(v>.88)grassBlade(X+20,Y+24,P,.32);}
 }
 function meadowDetail(x,y,P){
  const X=x*T,Y=y*T,v=r(x,y,701);
  if(v<.28)return;
  const px=X+5+Math.floor(r(x,y,702)*22),py=Y+17+Math.floor(r(x,y,703)*11);
  if(v>.94){pebble(px,py,.42);return;}
  if(v>.86){blossom(px,py,mColor(P));return;}
  const s=.30+r(x,y,704)*.20;
  grassBlade(px,py,P,s);
  if(r(x,y,705)>.58)grassBlade(px+4,py+1,P,s*.82);
 }
 function pathWear(x,y,P){
  const X=x*T,Y=y*T,v=r(x,y,711);
  for(let k=0;k<5;k++){
   const px=X+3+Math.floor(r(x,y,712+k)*26),py=Y+3+Math.floor(r(x,y,722+k)*26);
   const tone=r(x,y,732+k);
   f(px,py,1+(tone>.72?2:0),1,tone>.84?'#f0d7ae':tone>.52?'#b99b76':'#8d795f');
  }
  if(v>.72){
   const side=r(x,y,741)>.5?5:25,yy=Y+8+Math.floor(r(x,y,742)*16);
   f(X+side,yy,2,1,P.edge);
   if(v>.91)f(X+side+2,yy+2,2,1,P.light);
  }
 }
 function mColor(P){return P===palettes[1]?'#e7d5f1':'#f8d18a';}
 // Larger environmental clusters: composed from existing pixel primitives and
 // placed deterministically so the scene stays stable between redraws.
 function meadowCluster(x,y,P){
  const X=x*T,Y=y*T,v=r(x,y,801);
  if(v<.22)return;
  const count=v>.78?3:2;
  for(let i=0;i<count;i++){
   const px=X+5+Math.floor(r(x,y,802+i)*22),py=Y+17+Math.floor(r(x,y,812+i)*10);
   const s=.34+r(x,y,822+i)*.22;
   grassBlade(px,py,P,s);
   if(i===0&&v>.67)grassBlade(px+4,py+1,P,s*.82);
  }
  if(v>.89)blossom(X+10+Math.floor(r(x,y,833)*14),Y+20+Math.floor(r(x,y,834)*6),mColor(P));
  else if(v>.82)pebble(X+8+Math.floor(r(x,y,835)*16),Y+25,.5);
 }
 function forestFloorShade(x,y,P){
  const X=x*T,Y=y*T,v=r(x,y,841);
  oval(X+16,Y+26,13,4,'#1c332b20');
  if(v>.52)oval(X+9,Y+22,6,3,'#1b382a18');
  if(v>.74)grassBlade(X+8+Math.floor(r(x,y,842)*15),Y+28,P,.30);
 }
 function pathTexture(x,y,P){
  const X=x*T,Y=y*T,v=r(x,y,851);
  // A few compressed, irregular soil marks create a worn trail surface.
  for(let i=0;i<9;i++){
   const px=X+3+Math.floor(r(x,y,852+i)*26),py=Y+4+Math.floor(r(x,y,862+i)*24);
   const tone=r(x,y,872+i);
   f(px,py,tone>.8?3:1,1,tone>.8?'#f2d5a5':tone>.45?'#b79a75':'#9b8264');
  }
  if(v>.78){
   const side=r(x,y,883)>.5?3:27,yy=Y+8+Math.floor(r(x,y,884)*16);
   f(X+side,yy,2,2,P.edge);
  }
 }
 const palettes=[{soil:'#9dca6c',light:'#b4d981',dark:'#88b35c',grass:'#559446',blade:['#36713a','#4c8e3c','#77b94a','#a4d966'],water:'#2388a8',shallow:'#4cb9bc',shore:'#b9d18e',path:'#e5bb83',edge:'#c19b64'}, {soil:'#8fba83',light:'#a9cda0',dark:'#7ba673',grass:'#4c875f',blade:['#32684a','#438553','#68ad6c','#a7cf83'],water:'#286e96',shallow:'#519fb2',shore:'#a9cbb2',path:'#d3ba90',edge:'#b1a17e'}];
 function grassBlade(x,y,pal,s=1){poly([[x-4*s,y-9*s],[x,y-5*s],[x+1*s,y-15*s],[x+4*s,y-6*s],[x+9*s,y-12*s],[x+6*s,y],[x-1*s,y]],pal.blade[0]);poly([[x-4*s,y-8*s],[x,y-4*s],[x+1*s,y-13*s],[x+2*s,y-2*s],[x-1*s,y-1*s]],pal.blade[2]);poly([[x+3*s,y-2*s],[x+8*s,y-11*s],[x+5*s,y-1*s]],pal.blade[3]);}
 function blossom(x,y,color){f(x,y+2,2,5,'#447b46');f(x-3,y,8,3,color);f(x,y-3,2,9,color);f(x,y+1,2,2,'#f0d05f')}
 function pebble(x,y,s=1){oval(x+1,y+2,5*s,2*s,'#5b765257');poly([[x-5*s,y],[x-3*s,y-4*s],[x+3*s,y-5*s],[x+6*s,y-1*s],[x+4*s,y+3*s],[x-3*s,y+3*s]],'#8a9691');poly([[x-3*s,y-3*s],[x+3*s,y-4*s],[x+4*s,y-1*s],[x-3*s,y]],'#c0c7ac')}
 function ground(a,x,y,m){const cell=get(a,x,y);if(cell==='grass'&&drawGrassWithoutFloor(c,a,x,y,m))return;if(cell==='grass'&&RomArt14.draw(c,a,x,y))return;if(HeartGold251.tileDraw(c,a,x,y,m))return;if(GeographyArt24.tileDraw(c,a,x,y,m))return;if(RomArt14.draw(c,a,x,y))return;const P=palettes[m?1:0],X=x*T,Y=y*T,t=get(a,x,y),v=r(x,y),n=[[0,-1],[1,0],[0,1],[-1,0]];f(X,Y,T,T,P.soil);
  for(let k=0;k<23;k++){let dx=Math.floor(r(x,y,k+10)*30),dy=Math.floor(r(y,x,k+50)*30);f(X+dx,Y+dy,1+(k%3===0?2:0),k%7===0?2:1,k%3?P.dark:P.light)}
  const atlas=m?'tiles_forest':'tiles_village';
  if(['plain','tree','house','path','grass'].includes(t)&&ExternalArt11.get(atlas)){
    const path=t==='path', corner=(dx,dy)=>{const cells=[[0,0],[dx,0],[0,dy],[dx,dy]];return cells.filter(([i,j])=>road(get(a,x+i,y+j))).length>=2?1:0};
    const idx=corner(-1,-1)*8+corner(1,-1)*4+corner(-1,1)*2+corner(1,1);
    if(t==='tree'){ExternalArt11.drawTile(c,atlas,Math.floor(v*4),0,X,Y);return;}
    if(path||t==='plain'||t==='grass'){
      if(idx>0&&idx<15){ExternalArt11.drawTile(c,atlas,idx%8,1+Math.floor(idx/8),X,Y);return;}
      if(path){ExternalArt11.drawTile(c,atlas,Math.floor(v*4),3,X,Y);return;}
    }
    ExternalArt11.drawTile(c,atlas,(t==='plain'||t==='grass')&&v>.72?4+Math.floor(v*4):Math.floor(v*4),0,X,Y);return;
  }
  if(t==='tree'){f(X,Y,T,T,m?'#52785d':'#548748');for(let k=0;k<12;k++)f(X+r(x,y,k)*29,Y+r(y,x,k+30)*29,3,2,m?'#476f53':'#45713c');return}
  if(road(t)){
   f(X,Y,T,T,P.path);for(const [dx,dy] of n){if(road(get(a,x+dx,y+dy))||get(a,x+dx,y+dy)==='bridge')continue;for(let k=0;k<8;k++){let z=1+Math.floor(r(x+dx*k,y+dy*k,k+18)*3);if(dx)f(X+(dx>0?32-z:0),Y+k*4,z,4,P.edge);else f(X+k*4,Y+(dy>0?32-z:0),4,z,P.edge)}}
   for(let k=0;k<8;k++){const xx=X+4+r(x,y,k+72)*24,yy=Y+3+r(y,x,k+78)*24;f(xx,yy,k%3===0?4:2,1,k%3===0?'#f7d7a4':'#c9a36f');if(k===1&&v>.5)f(xx+1,yy+1,3,1,'#c5a16e')}
   return
  }
  if(wet(t)){f(X,Y,T,T,P.water);for(let k=0;k<12;k++){const xx=X+2+Math.floor(r(x,y,k+1)*26),yy=Y+2+Math.floor(r(y,x,k+34)*28);f(xx,yy,2+Math.floor(r(x,y,k+80)*5),1,k%3?'#3c9db7':'#70c9cb')}
   for(const [dx,dy] of n){if(wet(get(a,x+dx,y+dy)))continue;for(let k=0;k<8;k++){let q=4+Math.floor(r(x,y,k+dx*17+dy*41)*3);if(dx){const at=X+(dx>0?32-q:0);f(at,Y+k*4,q,4,P.shallow);f(X+(dx>0?30:0),Y+k*4,2,4,P.shore)}else{const at=Y+(dy>0?32-q:0);f(X+k*4,at,4,q,P.shallow);f(X+k*4,Y+(dy>0?30:0),4,2,P.shore)}}}
   if(t==='water'&&v>.84){oval(X+15,Y+20,6,4,'#366e59');oval(X+14,Y+18,5,3,'#7aaf66');f(X+15,Y+17,5,1,P.water);if(v>.94)blossom(X+11,Y+14,'#f3a9cf')}
   if(t==='water'&&v>.45)effects.push({kind:'ripple',x:X+8+r(x,y,123)*12,y:Y+10+r(x,y,124)*12,phase:r(x,y,13)*8});return
  }
  if(t==='grass')return; // same ground as surrounding meadow; foliage is composited separately.

  if(t==='plain'&&v>.64){for(let k=0;k<3;k++)blossom(X+7+r(x,y,k+30)*18,Y+7+r(y,x,k+80)*18,v>.83?(m?'#bdb1e6':'#f8b8ca'):'#f8f0cb');if(v>.96)effects.push({kind:'petal',x:X+16,y:Y+10,phase:v*9})}else if(t==='plain'&&v>.55){pebble(X+16,Y+18,.7)}
 }
 const oak=[['#1c4d36','#29633c','#43863f','#71b348','#9dd061'],['#234c42','#326c52','#4c9060','#78ad72','#adcf8e'],['#70465b','#9b5178','#c77299','#eea1be','#ffd0dc'],['#5e5236','#9a733b','#c79642','#e2b852','#f5d879']];
 function crown(X,Y,sz,P,seed){const S=sz;oval(X+3,Y+S*.55,Math.round(S*.88),Math.round(S*.25),'#284f3866');poly([[X-4,Y-3],[X+4,Y-3],[X+5,Y+S*.62],[X+11,Y+S*.8],[X-11,Y+S*.8],[X-4,Y+S*.55]],'#624530');f(X-2,Y,3,S*.6,'#a67848');f(X+2,Y+3,2,S*.47,'#835534');
  // Overlapping lobes, irregular stepped outlines and small foliage clusters.
  const centers=[[-.65,-.1,.43],[-.35,-.45,.49],[.14,-.55,.53],[.56,-.29,.46],[.63,.14,.39],[-.1,.12,.58],[-.55,.25,.35]];
  for(let i=0;i<centers.length;i++){const [u,v,z]=centers[i],xx=X+u*S,yy=Y+v*S,rx=z*S,ry=z*S*.84;clump(xx-rx-2,yy-ry-2,rx*2+4,ry*2+4,P[0]);clump(xx-rx,yy-ry,rx*2,ry*2,P[1]);clump(xx-rx+1,yy-ry+1,rx*1.75,ry*1.55,P[2]);clump(xx-rx+2,yy-ry+1,rx*1.2,ry*.78,P[3]);for(let j=0;j<7;j++){let px=xx-rx+3+r(seed,i,j+1)*Math.max(1,rx*1.5),py=yy-ry+2+r(i,seed,j+22)*Math.max(1,ry*.85);f(px,py,2+(j%2),2,j%4===0?P[4]:P[3])}}
  for(let i=0;i<16;i++){const dx=(r(seed,i,61)-.5)*S*1.5,dy=(r(seed,i,62)-.5)*S*.9-S*.28;if(Math.abs(dx)<S*.68)f(X+dx,Y+dy,2,2,i%4?P[3]:P[4])}
 }
 function pine(X,Y,s,seed,m){oval(X,Y+s*.6,s*.72,s*.2,'#294c3a66');f(X-3,Y-2,6,s*.72,'#735037');f(X-1,Y,2,s*.6,'#a77b4f');for(let k=0;k<4;k++){const top=Y-s*1.32+k*s*.40,w=s*(.28+k*.17);poly([[X,top],[X-w-3,top+s*.65],[X-w+2,top+s*.72],[X+w+3,top+s*.72],[X+w,top+s*.61]],'#1d5044');poly([[X-1,top+2],[X-w,top+s*.59],[X-2,top+s*.47],[X+2,top+s*.60],[X+2,top+5]],m?'#518c6b':'#4b9761');for(let j=0;j<5;j++)f(X-w+3+r(seed,k,j)*w,top+s*.4+r(k,seed,j+8)*s*.13,3,2,'#83bd7c')}}
 function forest(a,m){
  if(RomArt14.tree||WorldTextures10.oak&&WorldTextures10.pine || ExternalArt11.get('tree_oak')){
   // The art is not the collision map: large, irregular trees sit over the unchanged forest cells.
   const drawTree=(x,y,v,edge)=>{if(HeartGold251.tree(c,x,y,v,edge,m))return;let kind=v<.27?'pine':!m&&v>.89?'blossom':'oak',im=RomArt14.tree||ExternalArt11.get(kind==='pine'?'tree_pine':kind==='blossom'?'tree_cherry':m&&v>.78?'tree_autumn':m?'tree_big':'tree_oak')||WorldTextures10[kind]||WorldTextures10.oak;if(!im)return;const w=(kind==='blossom'?66:kind==='pine'?43:57)*(edge?.87:1.06),h=w*im.height/im.width;const X=x*T+16+(v-.5)*11,Y=y*T+26;oval(X,Y,Math.round(w*.34),5,'#294a354d');c.save();if(v>.5){c.translate(X,Y);c.scale(-1,1);c.drawImage(im,-w/2,-h,w,h)}else c.drawImage(im,X-w/2,Y-h,w,h);c.restore()};
   for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(get(a,x,y)==='tree'){
     const edge=[[0,-1],[1,0],[0,1],[-1,0]].some(([dx,dy])=>get(a,x+dx,y+dy)!=='tree'),v=r(x,y,4);
     if(!edge&&(x+y)%2===1)continue;
     drawTree(x,y,v,edge);
   }
   return;
  }
for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(get(a,x,y)==='tree'){
  // Dense blocks of forest: skip alternating interior cells, keep solid edges.
  const edge=[[0,-1],[1,0],[0,1],[-1,0]].some(([dx,dy])=>get(a,x+dx,y+dy)!=='tree'),v=r(x,y,4);if(!edge&&((x+y)%2)&&v<.7)continue;
  const X=x*T+16+(v-.5)*8,Y=y*T+18+(r(x,y,9)-.5)*5,sz=edge?15+v*7:19+v*7;
  if(v<.26)pine(X,Y,sz,x*43+y,m);else crown(X,Y,sz,oak[!m&&v>.94?2:!m&&v>.88?3:m?1:0],x*53+y);
 }}
 function stone(x,y,w,h){if(WorldTextures10.boulder&&w>=23){c.drawImage(WorldTextures10.boulder,x,y-6,w,h+7);return}poly([[x,y+4],[x+w*.3,y],[x+w*.75,y+2],[x+w,y+h*.4],[x+w-2,y+h],[x+2,y+h],[x-2,y+h*.55]],'#536862');poly([[x,y+4],[x+w*.3,y],[x+w*.75,y+2],[x+w-2,y+h*.36],[x+w*.3,y+h*.42]],'#a2aaa0');poly([[x+2,y+h*.5],[x+w*.3,y+h*.42],[x+w*.6,y+h*.56],[x+w*.5,y+h-1],[x+3,y+h-1]],'#788781')}
 function house(x,y,w,h,colors,kind){const X=x*T,Y=y*T,A=w*T,B=h*T,[roof,shade,hi]=colors,wall='#f1d7aa';
  const native=RomArt14.buildings[kind];if(native){const base=Y+B,scale=kind==='gym'?1:1.25,ww=native.width*scale,hh=native.height*scale;const door=kind==='shop'?2.5/4:kind==='gym'?2.5/6:.5;const anchor=(x+(kind==='gym'?1.5:.5))*T;c.drawImage(native,Math.round(anchor-ww*door),Math.round(base-hh),ww,hh);return;}
  const external=ExternalArt11.get(kind==='shop'?'shop_general':kind==='gym'?'house_large_manor':S.map===1?'house_small_log':'shop_potion');
  if(external){const ww=A,hh=Math.min(B+48,ww*external.height/external.width);c.drawImage(external,X,Y+B-hh,ww,hh);const label=kind==='heal'?'✚':kind==='shop'?'$':'★';f(X+A/2-8,Y+B-hh+5,16,13,'#233c3b');c.fillStyle='#fff4cf';c.font='bold 10px system-ui';c.textAlign='center';c.fillText(label,X+A/2,Y+B-hh+15);return}
  // Footprint aligned to blocked house tiles; eaves extend north only.
  f(X-2,Y+B-2,A+6,5,'#355d4366');f(X+1,Y+2,A-2,B-2,'#614e41');f(X+4,Y+5,A-8,B-8,wall);f(X+4,Y+B-7,A-8,4,'#b99670');
  for(let i=0;i<Math.floor(A/16);i++)f(X+5+i*16,Y+6,2,B-12,'#c3a17a');
  const top=Y-23,base=Y+7;poly([[X-5,base],[X+4,top+4],[X+10,top],[X+A-10,top],[X+A-4,top+4],[X+A+5,base]],shade);
  poly([[X-2,base-4],[X+8,top+3],[X+A-8,top+3],[X+A+2,base-4]],roof);
  for(let j=0;j<6;j++){let yy=top+4+j*4;const inset=Math.max(0,8-j*2);f(X+inset,yy,A-inset*2,1,hi);f(X+inset,yy+3,A-inset*2,1,shade);for(let i=0;i<A/8;i++){const xx=X+inset+i*8+(j%2)*4;if(xx<X+A-inset-3)f(xx,yy+1,1,3,shade)}}
  f(X-4,base-1,A+8,4,shade);f(X-2,base-2,A+4,2,hi);
  let doorX=X+A/2-8,doorY=Y+B-20;f(doorX-1,doorY-1,18,20,'#624c3a');f(doorX+1,doorY+1,14,18,'#9b6c46');f(doorX+3,doorY+3,2,15,'#bd895c');f(doorX+11,doorY+10,2,2,'#f8db86');f(doorX-2,Y+B-3,20,3,'#a6a89c');
  for(let xx of [X+8,X+A-20]){let yy=Y+11;f(xx-1,yy-1,14,12,'#685341');f(xx+1,yy+1,10,8,'#6db4c7');f(xx+2,yy+2,2,6,'#cfefe6');f(xx+5,yy,1,10,'#534f44');f(xx,yy+4,12,1,'#534f44');f(xx-2,yy+10,16,2,'#ae8d6b');}
  if(kind==='heal'||kind==='shop'){f(X+A/2-7,top+7,14,14,'#f9e3b3');if(kind==='heal'){f(X+A/2-2,top+9,4,10,'#bc4d49');f(X+A/2-5,top+12,10,4,'#bc4d49')}else{f(X+A/2-4,top+12,8,6,'#537b9b');f(X+A/2-2,top+10,4,3,'#537b9b')}}else{f(X+A/2-10,top+9,20,10,'#dab981');f(X+A/2-6,top+12,12,4,'#815a42')}
 }
 function sign(x,y,dir){const X=x*T+16,Y=y*T+13;if(RomArt14.actor(c,103,X,Y+12,'down',false,1.5))return;if(WorldTextures10.woodsign){c.drawImage(WorldTextures10.woodsign,X-12,Y-12,24,29);return}f(X-2,Y+3,4,13,'#765034');f(X-10,Y-4,20,10,'#65452f');f(X-8,Y-3,16,7,'#d6ae67');f(X-6,Y,12,2,'#715033');f(X+(dir>0?4:-6),Y-2,2,6,'#715033')}
 function bridge(x,y){let X=x*T,Y=y*T;f(X+2,Y,28,32,'#704b32');for(let j=0;j<32;j+=6){f(X+5,Y+j,22,5,j%12?'#b57a4c':'#c8955d');f(X+5,Y+j,22,1,'#e4b27a')}f(X+1,Y,4,32,'#d2a26a');f(X+27,Y,4,32,'#d2a26a');f(X+1,Y+2,6,5,'#70492d');f(X+25,Y+2,6,5,'#70492d')}
 function cascade(x,y){const X=x*T,Y=y*T;stone(X-9,Y-6,25,35);stone(X+20,Y-7,24,37);f(X+4,Y-4,24,9,'#b6cab2');f(X+7,Y+1,20,31,'#5ebad0');f(X+10,Y+1,13,31,'#a4e0e4');f(X+13,Y+1,5,31,'#e6f7ed');oval(X+17,Y+32,19,6,'#7ed9da');oval(X+17,Y+34,13,3,'#e9f8e5');effects.push({kind:'falls',x:X+8,y:Y+1,phase:0})}
 function paint(target,a,m){H=a.length;W=a[0].length;prepareGrassUnderlays(a);if(p.width!==W*T||p.height!==H*T){p.width=W*T;p.height=H*T;}effects=[];c.imageSmoothingEnabled=false;for(let y=0;y<H;y++)for(let x=0;x<W;x++)ground(a,x,y,m);
  // Irregular transition details soften the tile grid, while leaving collision footprints untouched.
  const P=palettes[m?1:0];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
   const t=get(a,x,y),X=x*T,Y=y*T;
   if(t==='path')for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
    const n=get(a,x+dx,y+dy);if(!['plain','grass'].includes(n))continue;
    if(!RomArt14.has('path')&&!ExternalArt11.get(m?'tiles_forest':'tiles_village')){
     for(let k=0;k<8;k++){const d=Math.floor(r(x+dx,y+dy,k+201)*4),q=k*4;
      if(!d)continue;const col=P.soil;
      if(dx)f(X+(dx>0?T-d:0),Y+q,d,3,col);else f(X+q,Y+(dy>0?T-d:0),3,d,col);
     }
    }
    softenPathEdge(X,Y,dx,dy,P,HeartGold251.active(m)?.8:1);
   }
   if(t==='water')for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){if(wet(get(a,x+dx,y+dy)))continue;if(!RomArt14.has('water'))for(let k=0;k<4;k++){const d=2+Math.floor(r(x+dx,y+dy,k+141)*3),q=k*8+1;const col=k%2?'#74c6c6':P.shallow;if(dx)f(X+(dx>0?T-d-2:2),Y+q,d,5,col);else f(X+q,Y+(dy>0?T-d-2:2),5,d,col)}softenWaterEdge(X,Y,dx,dy,P)}
  }
  if(RomArt14.has('water'))for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(get(a,x,y)==='water'&&r(x,y,190)>.84)effects.push({kind:'ripple',x:x*T+7,y:y*T+12,phase:r(x,y,191)*8});
  // HeartGold water glints: sparse, slow highlights that animate over the existing
  // water tiles without replacing their texture or changing map/gameplay data.
  if(typeof HeartGold251!=='undefined'&&HeartGold251.active(m)){
   for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    if(get(a,x,y)!=='water')continue;
    if(r(x,y,611)>.82){
     effects.push({kind:'hgRipple',x:x*T+5+Math.floor(r(x,y,612)*18),y:y*T+7+Math.floor(r(x,y,613)*18),phase:r(x,y,614)*6});
    }
    if(r(x,y,618)>.94){
     effects.push({kind:'waterGlint',x:x*T+4+Math.floor(r(x,y,619)*19),y:y*T+5+Math.floor(r(x,y,620)*20),phase:r(x,y,621)*7});
    }
    if(r(x,y,622)>.90){
     effects.push({kind:'waterCurrent',x:x*T+3+Math.floor(r(x,y,623)*18),y:y*T+5+Math.floor(r(x,y,624)*20),phase:r(x,y,625)*7,wide:Math.floor(r(x,y,626)*4)+3});
    }
    const shores=[[0,-1],[1,0],[0,1],[-1,0]].filter(([dx,dy])=>['plain','path','grass'].includes(get(a,x+dx,y+dy)));
    if(shores.length&&r(x,y,615)>.72){
     const [dx,dy]=shores[Math.floor(r(x,y,616)*shores.length)];
     effects.push({kind:'shoreFoam',x:x*T+16-dx*11,y:y*T+16-dy*11,phase:r(x,y,617)*8,dir:[dx,dy]});
    }
   }
  }
  const plants=RomArt14.has('grass')?[]:NaturalGrass12.paint(c,a,m);
  for(let i=0;i<plants.length;i+=19){const p=plants[i];effects.push({kind:'grass',x:p.x,y:p.y,phase:r(p.x,p.y,99)*8,pal:P.blade});}
  // Non-blocking, small decoration on selected plain cells, also with imported floor art.
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    if(get(a,x,y)!=='plain')continue;const v=r(x,y,301);const X=x*T+Math.round(8+r(x,y,303)*16),Y=y*T+Math.round(12+r(x,y,304)*14);
    const role=v>.91?'flower':v>.86?'rock':v>.83?'bush':null;if(!role)continue;
    const im=!RomArt14.enabled()&&ExtraArt12.enabled()?ExtraArt12.get(role):null;
    if(im){const w=role==='bush'?22:15,h=Math.min(30,Math.round(w*im.height/im.width));c.drawImage(im,X-w/2,Y-h,w,h)}
    else if(!RomArt14.enabled()&&ExternalArt11.get(m?'tiles_forest':'tiles_village')){if(role==='flower')blossom(X,Y,m?'#c6b9ee':'#f8b8ca');else if(role==='rock')pebble(X,Y,.7);else{oval(X,Y,7,3,'#326448');oval(X-2,Y-3,5,4,'#6ba153');f(X-4,Y-5,3,1,'#a8c97d')}}
  }
  // Rocks remain within impassable cells. The top-left woodland is a natural wall.
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){if(get(a,x,y)==='tree'&&get(a,x,y+1)==='plain'&&r(x,y,40)>.72)stone(x*T+3,y*T+11,25,17);if(get(a,x,y)==='bridge')GeographyArt24.bridge(c,a,x,y)}
  GeographyArt24.extras(c,a,m);
  forest(a,m);
  // Forest-edge fringe softens the transition between tree walls and open paths/clearings.
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    if(get(a,x,y)!=='plain')continue;
    const nearTree=[[0,-1],[1,0],[0,1],[-1,0]].some(([dx,dy])=>get(a,x+dx,y+dy)==='tree');
    if(!nearTree||r(x,y,471)<.38)continue;
    forestEdgeFringe(x,y,P);
  }
  // Small shoreline accents: decorative only, restricted to plain cells beside water.
  // They do not change map cells, collision, movement, or encounter logic.
  if(typeof HeartGold251!=='undefined'&&HeartGold251.active(m)){
   for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    if(get(a,x,y)!=='plain')continue;
    const waterDirs=[[0,-1],[1,0],[0,1],[-1,0]].filter(([dx,dy])=>get(a,x+dx,y+dy)==='water');
    if(!waterDirs.length)continue;
    const chance=r(x,y,526);if(chance<.76)continue;
    const [dx,dy]=waterDirs[Math.floor(r(x,y,527)*waterDirs.length)];
    const X=x*T+16,Y=y*T+16;
    const sx=X-dx*10,sy=Y-dy*10;
    if(chance>.91){pebble(sx+Math.round((r(x,y,528)-.5)*7),sy+Math.round((r(x,y,529)-.5)*5),.48);}
    else{
     grassBlade(sx-3,sy+3,P,.48);
     grassBlade(sx+2,sy+4,P,.42);
     if(r(x,y,530)>.55)blossom(sx+Math.round((r(x,y,531)-.5)*5),sy+2,m?'#c6b9ee':'#f2d18b');
    }
   }
  }
  if(typeof HeartGold251!=='undefined'&&HeartGold251.active(m)){
   // Full environmental composition pass: meadow clusters, woodland shade and worn trails.
   for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    const cell=get(a,x,y);
    if(cell==='plain'){
     const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
     const nearTree=dirs.some(([dx,dy])=>get(a,x+dx,y+dy)==='tree');
     const nearPath=dirs.some(([dx,dy])=>get(a,x+dx,y+dy)==='path');
     const nearWater=dirs.some(([dx,dy])=>get(a,x+dx,y+dy)==='water');
     if(nearTree){if(r(x,y,573)>.22)forestFloorShade(x,y,P);}
     else if(!nearPath&&!nearWater)meadowCluster(x,y,P);
     else if(nearPath&&r(x,y,891)>.72)meadowDetail(x,y,P);
    }else if(cell==='path'){
     pathTexture(x,y,P);
     if(r(x,y,892)>.78){
      const edge=r(x,y,893)>.5?4:27,yy=y*T+8+Math.floor(r(x,y,894)*16);
      grassBlade(x*T+edge,yy,P,.28);
     }
    }
   }
  }
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){if(get(a,x,y)!=='tree'||get(a,x,y+1)!=='plain'||r(x,y,83)<.83)continue;const prop=RomArt14.enabled()?null:ExternalArt11.get(m?'mushroom_giant':'lamp_post');if(prop)c.drawImage(prop,x*T+8,y*T-9,16,32);}
  // Biome identity pass: distinctive environmental props are decorative only.
  // Placement is deterministic and restricted to safe plain cells away from paths.
  const biomeMap=(typeof S!=='undefined'&&Number.isInteger(S.map))?S.map:0;
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
   if(get(a,x,y)!=='plain')continue;
   const X=x*T,Y=y*T,v=r(x,y,941),dirs=[[0,-1],[1,0],[0,1],[-1,0]];
   const nearPath=dirs.some(([dx,dy])=>get(a,x+dx,y+dy)==='path');
   const nearWater=dirs.some(([dx,dy])=>get(a,x+dx,y+dy)==='water');
   const nearTree=dirs.some(([dx,dy])=>get(a,x+dx,y+dy)==='tree');
   if(biomeMap===2&&nearTree&&v>.72){
    if(v>.9){f(X+7,Y+24,18,4,'#624d37');f(X+9,Y+22,14,2,'#9b8052');f(X+12,Y+21,7,2,'#668b50');}
    else{oval(X+13,Y+26,4,2,'#658c55');f(X+12,Y+22,2,4,'#e7d9bd');oval(X+13,Y+21,4,2,'#c56c65');}
   }else if([3,8,10].includes(biomeMap)&&nearWater&&v>.58){
    for(let k=0;k<3;k++){const px=X+8+k*7+Math.floor(r(x,y,942+k)*3),py=Y+24+Math.floor(r(x,y,946+k)*3);f(px,py-7,1,7,'#527b4d');f(px-2,py-7,4,2,k===1?'#b9a16a':'#8e9d61');}
    if(v>.86)pebble(X+25,Y+27,.62);
   }else if([4,5,7].includes(biomeMap)&&!nearPath&&v>.76){
    poly([[X+5,Y+27],[X+9,Y+18],[X+17,Y+15],[X+25,Y+21],[X+27,Y+28]],'#66756f');
    poly([[X+8,Y+24],[X+11,Y+19],[X+17,Y+17],[X+23,Y+22]],'#aab4a5');f(X+13,Y+21,7,1,'#d1d0b7');
   }else if(biomeMap===9&&!nearPath&&v>.66){
    oval(X+14,Y+25,4,2,'#e5d5b4');f(X+12,Y+24,5,1,'#fff0d1');
    if(v>.87){f(X+23,Y+27,5,1,'#b98b62');f(X+24,Y+25,3,1,'#d4b18a');}
   }else if([0,6,10].includes(biomeMap)&&!nearPath&&!nearWater&&v>.91){
    oval(X+16,Y+26,9,3,'#5d7949');blossom(X+12,Y+22,biomeMap===6?'#e8c77e':'#dca6b8');blossom(X+22,Y+23,'#e9d18b');
   }
  }
  // Biome composition pass II: larger readable landmark clusters on safe plain cells.
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
   if(get(a,x,y)!=='plain')continue;
   const X=x*T,Y=y*T,v=r(x,y,1001),dirs=[[0,-1],[1,0],[0,1],[-1,0]];
   const nearPath=dirs.some(([dx,dy])=>get(a,x+dx,y+dy)==='path');
   const nearWater=dirs.some(([dx,dy])=>get(a,x+dx,y+dy)==='water');
   const nearTree=dirs.some(([dx,dy])=>get(a,x+dx,y+dy)==='tree');
   const crowded=dirs.some(([dx,dy])=>!['plain','grass'].includes(get(a,x+dx,y+dy)));
   if(crowded||nearPath&&nearWater)continue;
   if(biomeMap===2&&nearTree&&v>.80){
    oval(X+15,Y+27,11,3,'#253a2a35');
    f(X+5,Y+24,17,3,'#654b35');f(X+7,Y+23,13,1,'#a17a4e');
    f(X+10,Y+22,5,2,'#65884e');f(X+18,Y+21,4,2,'#76985a');
    if(v>.92){f(X+24,Y+22,2,5,'#54794c');f(X+22,Y+23,6,1,'#7f9e5c');}
   }else if([3,8].includes(biomeMap)&&nearWater&&v>.76){
    for(let k=0;k<4;k++){const px=X+5+k*7+Math.floor(r(x,y,1002+k)*3),py=Y+28;f(px,py-9-Math.floor(r(x,y,1010+k)*5),1,10,'#456f4d');f(px-2,py-10-Math.floor(r(x,y,1010+k)*5),4,2,k%2?'#b9a36c':'#8a9a5d');}
    if(v>.9){oval(X+24,Y+27,5,2,'#718079');f(X+21,Y+25,4,1,'#aeb8a9');}
   }else if([4,5,7].includes(biomeMap)&&!nearPath&&v>.78){
    poly([[X+3,Y+28],[X+7,Y+18],[X+15,Y+13],[X+25,Y+17],[X+29,Y+28]],'#4f625d');
    poly([[X+7,Y+25],[X+10,Y+19],[X+16,Y+16],[X+24,Y+19],[X+27,Y+26]],'#7f9086');
    poly([[X+11,Y+21],[X+16,Y+17],[X+22,Y+19],[X+18,Y+21]],'#c2c9b5');f(X+8,Y+26,15,1,'#43564f');
   }else if(biomeMap===9&&!nearPath&&v>.72){
    f(X+5,Y+25,17,2,'#98704f');f(X+8,Y+23,12,1,'#c49a6b');
    f(X+10,Y+22,2,2,'#e7d6b2');f(X+20,Y+24,3,2,'#f4e7c9');
    if(v>.9)oval(X+25,Y+27,3,1,'#d5b78f');
   }else if([0,6,10].includes(biomeMap)&&!nearPath&&!nearWater&&v>.86){
    f(X+5,Y+27,22,3,'#6d8050');f(X+7,Y+26,18,1,'#9aa66a');
    blossom(X+10,Y+23,biomeMap===6?'#e8c77e':'#dca6b8');blossom(X+17,Y+22,'#e9d18b');blossom(X+23,Y+24,'#f1d7df');
   }
  }
  // ALPHA 0.50 — world-wide biome art pass.
  // Larger multi-tile-feeling clusters are composed from native pixel primitives.
  // All placements are deterministic and decorative: logical map cells stay untouched.
  const edgeDirs=[[0,-1],[1,0],[0,1],[-1,0]];
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
   if(get(a,x,y)!=='plain')continue;
   const X=x*T,Y=y*T,v=r(x,y,1201),near=(type)=>edgeDirs.some(([dx,dy])=>get(a,x+dx,y+dy)===type);
   const np=near('path'),nw=near('water'),nt=near('tree'),nr=near('rock'),nf=near('fence');
   const open=![np,nw,nt,nr,nf].filter(Boolean).length;
   // Meadow routes: flower/grass clumps with varied silhouettes.
   if([0,1,6,10].includes(biomeMap)&&!np&&!nw&&v>.70){
    const bx=X+6+Math.floor(r(x,y,1202)*17),by=Y+20+Math.floor(r(x,y,1203)*7);
    for(let q=0;q<3;q++){const ox=bx+q*4-3,oy=by+Math.floor(r(x,y,1204+q)*3);grassBlade(ox,oy,P,.34+r(x,y,1208+q)*.14);}
    if(v>.86){blossom(bx-3,by-2,biomeMap===6?'#e8c77e':'#dca6b8');blossom(bx+5,by-1,'#ead18b');}
    if(v>.95)pebble(bx+10,by+4,.42);
   }
   // Forest: substantial fallen timber, moss caps and small mushroom groups.
   if(biomeMap===2&&nt&&v>.62){
    oval(X+16,Y+28,12,3,'#1c30272c');
    f(X+4,Y+22,22,5,'#59412f');f(X+6,Y+22,18,2,'#936b45');f(X+7,Y+21,15,1,'#b08a5b');
    f(X+9,Y+20,6,2,'#64854d');f(X+19,Y+20,5,2,'#78985b');
    if(v>.82){f(X+24,Y+19,2,3,'#e5d7bd');oval(X+25,Y+18,4,2,'#c66f68');}
   }
   // Lake/river: reeds, layered pebbles and a subtle wet shoreline.
   if([3,8,10].includes(biomeMap)&&nw&&v>.58){
    for(let q=0;q<4;q++){const rx=X+5+q*6+Math.floor(r(x,y,1210+q)*3),rh=7+Math.floor(r(x,y,1220+q)*6);f(rx,Y+27-rh,1,rh,'#456d4b');f(rx-2,Y+26-rh,4,2,q%2?'#b9a36c':'#899b61');}
    if(v>.76){oval(X+23,Y+27,6,3,'#687b79');oval(X+22,Y+26,3,1,'#b2c0b4');}
   }
   // Rock biomes: layered outcrops with mineral seams and gravel at the base.
   if([4,5,7].includes(biomeMap)&&!np&&v>.60){
    poly([[X+3,Y+29],[X+6,Y+20],[X+13,Y+15],[X+22,Y+17],[X+29,Y+27]],'#4d5d58');
    poly([[X+7,Y+26],[X+10,Y+20],[X+15,Y+17],[X+23,Y+20],[X+27,Y+26]],'#7d8b80');
    poly([[X+12,Y+21],[X+16,Y+17],[X+21,Y+19],[X+18,Y+21]],'#c5c9b3');
    f(X+8,Y+27,17,1,'#384a45');if(v>.84){pebble(X+5,Y+29,.5);pebble(X+27,Y+29,.42);}
   }
   // Coastal sand: driftwood, shells and scattered pale stones.
   if(biomeMap===9&&!np&&v>.56){
    f(X+4,Y+25,19,2,'#8c684b');f(X+7,Y+23,13,1,'#c09a6b');f(X+9,Y+22,2,2,'#e8d8b8');
    oval(X+24,Y+26,3,2,'#ead9b9');f(X+23,Y+24,2,1,'#fff0d3');
    if(v>.82){pebble(X+5,Y+28,.42);pebble(X+28,Y+27,.38);}
   }
   // Town/harbor: low planters, flower beds and small paving accents.
   if([0,6,10].includes(biomeMap)&&np&&v>.82){
    f(X+7,Y+26,18,3,'#71523a');f(X+8,Y+25,16,2,'#78935b');
    blossom(X+11,Y+23,'#d99eaf');blossom(X+18,Y+22,'#e8cb7b');blossom(X+24,Y+23,'#f0d9dc');
   }
   // Open spaces get subtle ground variation, not a green wash.
   if(open>=3&&v>.88){f(X+8,Y+28,2,1,'#9a886f');f(X+21,Y+25,1,1,'#c2ad8b');}
  }
  Chapter20.paintBuildings(c,m);
  target.imageSmoothingEnabled=false;target.clearRect(0,0,W*T,H*T);target.drawImage(p,0,0);
 }
 function animate(ctx,time,map,view){const t=time/1000;ctx.save();for(const e of effects){if(view&&(e.x<view.left-32||e.x>view.right+32||e.y<view.top-32||e.y>view.bottom+32))continue;if(e.kind==='ripple'){const k=t*1.5+e.phase;ctx.globalAlpha=.22+.18*Math.sin(k);ctx.fillStyle='#d9f8ed';ctx.fillRect(Math.round(e.x+Math.sin(k)*3),Math.round(e.y),5+Math.round(3*Math.abs(Math.sin(k))),1)}else if(e.kind==='grass'){ctx.globalAlpha=.32;ctx.fillStyle=e.pal[3];ctx.fillRect(Math.round(e.x+Math.sin(t*2+e.phase)*2),e.y-9,1,5)}else if(e.kind==='hgRipple'){const k=t*.72+e.phase;ctx.globalAlpha=.16+.13*Math.sin(k);ctx.fillStyle='#e6fff8';const xx=Math.round(e.x+Math.sin(k)*2);ctx.fillRect(xx,e.y,4,1);ctx.fillRect(xx+1,e.y+1,2,1)}else if(e.kind==='waterCurrent'){const k=t*.36+e.phase;ctx.globalAlpha=.10+.08*Math.sin(k);ctx.fillStyle='#c5f3e8';const xx=Math.round(e.x+Math.sin(k)*3),yy=Math.round(e.y+Math.cos(k*.7));ctx.fillRect(xx,yy,e.wide,1)}else if(e.kind==='waterGlint'){const k=t*.48+e.phase;ctx.globalAlpha=.12+.10*Math.sin(k);ctx.fillStyle='#f1fffb';const xx=Math.round(e.x+Math.sin(k)*2);ctx.fillRect(xx,e.y,7,1);ctx.fillRect(xx+2,e.y+1,4,1)}else if(e.kind==='shoreFoam'){const k=t*1.3+e.phase;ctx.globalAlpha=.22+.15*Math.sin(k);ctx.fillStyle='#f7fffd';const dx=e.dir[0],dy=e.dir[1];const sx=Math.round(e.x+Math.sin(k)*1.5),sy=Math.round(e.y+Math.cos(k)*1.2);if(dx!==0){ctx.fillRect(sx,sy-3,1,7);ctx.fillRect(sx-dx,sy-2,1,5);}else{ctx.fillRect(sx-3,sy,7,1);ctx.fillRect(sx-2,sy-dy,5,1);}}else if(e.kind==='falls'){ctx.globalAlpha=.8;ctx.fillStyle='#f2fff5';for(let i=0;i<5;i++)ctx.fillRect(e.x+i*3,e.y+(t*34+i*8)%26,2,6)}else if(e.kind==='petal'){ctx.globalAlpha=.55;ctx.fillStyle=map?'#e9e2ff':'#fff1cc';ctx.fillRect(e.x+Math.sin(t*.7+e.phase)*9,e.y+Math.sin(t+e.phase)*5,2,2)}}ctx.restore()}
 return {paint,animate};
})();
