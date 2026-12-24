'use strict';
// Terrain art drawn at native 16 px resolution and scaled without interpolation.
// Rock, paving, sand, fences and bridges are original procedural pixel tiles.
const GeographyArt24=(()=>{
 const tile=document.createElement('canvas');tile.width=tile.height=16;const c=tile.getContext('2d');
 const hash=(x,y,k)=>{const a=Math.sin(x*113.7+y*79.1+k*51.9)*43758.5453;return a-Math.floor(a);};
 const get=(a,x,y)=>a[y]?.[x];
 const px=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
 function tileDraw(target,a,x,y,m){const t=get(a,x,y);if(!['rock','sand','paving','fence','gravel','earth','mineral','path','shorepath'].includes(t))return false;
  c.clearRect(0,0,16,16);const v=hash(x,y,2),r=k=>hash(x,y,k);const isRock=(dx,dy)=>get(a,x+dx,y+dy)==='rock';
  if(t==='path'||t==='shorepath'){
   // Draw native grass under the trail, then soften the edge using stepped pixel corners.
   const grid=a.slice();grid[y]=a[y].slice();grid[y][x]=t==='shorepath'?'sand':'plain';
   if(t==='shorepath'){target.fillStyle='#e8cc91';target.fillRect(x*32,y*32,32,32);}
   else if(!RomArt14.draw(target,grid,x,y)){target.fillStyle='#96bc77';target.fillRect(x*32,y*32,32,32);}
   const palette=m===2?['#b6a184','#c5b18c','#a58f73','#d3c19d']:m===9?['#d3b988','#ddc69c','#bda37b','#ecd5a7']:m===3||m===8?['#c6b08a','#d0bb96','#b49c79','#e1cda9']:['#c3aa82','#d1b894','#ad9470','#e3cba8'];
   const linked=(dx,dy)=>['path','shorepath','bridge','paving','gravel','house'].includes(get(a,x+dx,y+dy));
   for(let j=0;j<16;j++)for(let i=0;i<16;i++){
    const l=linked(-1,0)?0:1+Math.floor(hash(x,y,301+Math.floor(j/4))*3),rr=linked(1,0)?0:1+Math.floor(hash(x,y,401+Math.floor(j/4))*3),u=linked(0,-1)?0:1+Math.floor(hash(x,y,501+Math.floor(i/4))*3),d=linked(0,1)?0:1+Math.floor(hash(x,y,601+Math.floor(i/4))*3);
    if(i<l||i>=16-rr||j<u||j>=16-d)continue;
    if((!linked(-1,0)&&!linked(0,-1)&&i+j<6)||(!linked(1,0)&&!linked(0,-1)&&15-i+j<6)||(!linked(-1,0)&&!linked(0,1)&&i+15-j<6)||(!linked(1,0)&&!linked(0,1)&&30-i-j<6))continue;
    const z=hash(x*16+i,y*16+j,61);px(i,j,1,1,z>.97?palette[3]:z<.055?palette[2]:z>.84?palette[1]:palette[0]);
   }
  }else if(t==='rock'){
   const tones=m===4?['#827568','#a79783','#c7b39a','#675d59','#50484b']:m===5||m===6?['#777a79','#989e96','#c1c0aa','#5e6264','#464b50']:['#95796c','#bb9c80','#dac3a0','#755d58','#58474b'];
   px(0,0,16,16,tones[1]);
   // Broken stratification across the plateau; contiguous rock, not a repeating boulder.
   for(let i=0;i<12;i++){const xx=Math.floor(r(i+11)*16),yy=Math.floor(r(i+33)*16);px(xx,yy,2+Math.floor(r(i+71)*4),1+(i%5===0?1:0),i%3?tones[0]:tones[2]);}
   if(v>.58){const yy=3+Math.floor(r(91)*7);px(2,yy,7,1,tones[0]);px(8,yy+1,5,1,tones[0]);px(2,yy-1,5,1,tones[2]);}
   if(!isRock(0,-1)){px(0,0,16,1,tones[3]);px(0,1,16,2,tones[2]);}
   if(!isRock(-1,0)){px(0,0,2,16,tones[3]);px(2,2,1,13,tones[2]);}
   if(!isRock(1,0)){px(14,0,2,16,tones[3]);px(13,2,1,13,tones[0]);}
   if(!isRock(0,1)){
    px(0,8,16,8,tones[3]);px(0,7,16,2,tones[2]);px(0,15,16,1,tones[4]);
    for(let i=0;i<5;i++){let xx=i*3+Math.floor(r(80+i)*2);px(xx,9,1,5+Math.floor(r(i+90)*2),tones[4]);px(xx+1,10,1,4,tones[0]);}px(3,12,4,1,tones[0]);px(10,11,4,1,tones[0]);
   }
   // Moss only along selected upper edges.
   if(v>.82&&isRock(0,1)){px(3,4,5,2,'#749064');px(4,3,3,1,'#a6b27b');px(6,6,3,1,'#5c795b');}
  }else if(t==='gravel'||t==='earth'||t==='mineral'){
   const p=m===5?['#aaa992','#c9c4ad','#8b8c7d','#dad3b9']:m===7?['#c5a586','#e0c19b','#a78970','#eed1aa']:['#bdab88','#d7c59d','#9e9076','#e8d5ad'];
   px(0,0,16,16,t==='gravel'?p[1]:t==='mineral'?p[2]:p[0]);for(let i=0;i<13;i++){const xx=Math.floor(r(i+1)*16),yy=Math.floor(r(i+30)*16);px(xx,yy,1+(i%5===0?2:0),1,i%3===0?p[3]:p[2]);}
   if(t==='mineral')for(let k=0;k<4;k++){const xx=2+Math.floor(r(k+80)*11),yy=2+Math.floor(r(k+90)*11);px(xx,yy,3,2,p[0]);px(xx,yy,2,1,p[3]);}if(t==='gravel')for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])if(get(a,x+dx,y+dy)!=='gravel'){for(let i=0;i<8;i++){const z=r(i+50)>0.5?2:1;if(dx)px(dx<0?0:16-z,i*2,z,2,p[0]);else px(i*2,dy<0?0:16-z,2,z,p[0]);}}
  }else if(t==='sand'){
   px(0,0,16,16,'#e8cc91');for(let i=0;i<9;i++)px(Math.floor(r(i+1)*16),Math.floor(r(i+28)*16),i%3===0?2:1,1,i%2?'#f5dfa8':'#cba873');
   for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])if(get(a,x+dx,y+dy)==='water'){if(dx)px(dx<0?0:14,0,2,16,'#f3e0b4');else px(0,dy<0?0:14,16,2,'#f3e0b4');}
   if(v>.94){px(5,9,3,2,'#bb9671');px(6,8,2,2,'#fff0d0');px(8,9,1,1,'#a98675');}
  }else if(t==='paving'){
   const p=m===6?['#a6a6a0','#8b8d87','#c1c1b5','#747a77']:m===10?['#b5c9c9','#9baeb0','#d6e0d8','#7b979a']:['#cdbb91','#b5a27e','#e5d3aa','#a28d6a'];
   px(0,0,16,16,p[1]);for(let row=0;row<2;row++){const off=row===0?0:4;for(let xx=-8+off;xx<16;xx+=8){px(xx+1,row*8+1,7,7,p[0]);px(xx+1,row*8+1,7,1,p[2]);px(xx+7,row*8+2,1,6,p[3]);if(r(xx+80+row)>.6)px(xx+3,row*8+4,2,1,p[1]);}}
  }else if(t==='fence'){
   // Use the HeartGold ground tile beneath the fence when the HeartGold world
   // layer is active. This avoids the bright FireRed/legacy green patch around
   // fence segments while keeping the original FireRed fallback untouched.
   if(typeof HeartGold251!=='undefined'&&HeartGold251.active(m)&&typeof HeartGold251.grassBase==='function'){
    HeartGold251.grassBase(target,x,y,m);
   }else{
    const grid=a.map(row=>row);
    grid[y]=a[y].slice();grid[y][x]='plain';RomArt14.draw(target,grid,x,y);
   }
   const horiz=get(a,x-1,y)==='fence'||get(a,x+1,y)==='fence'||get(a,x,y-1)!=='fence'&&get(a,x,y+1)!=='fence';
   if(horiz){px(0,10,16,2,'#487456');px(0,6,16,2,'#805a39');px(0,5,16,1,'#d8b47a');px(0,11,16,2,'#956b44');px(0,10,16,1,'#d1ab70');}else{px(7,0,4,16,'#805a39');px(8,0,2,16,'#c79b64');}
   px(6,3,5,12,'#65462f');px(7,3,3,11,'#b3834e');px(7,2,3,2,'#e1b679');px(8,6,1,7,'#cc9d63');
  }
  target.imageSmoothingEnabled=false;target.drawImage(tile,x*32,y*32,32,32);return true;
 }
 function bridge(target,a,x,y){const horiz=get(a,x-1,y)==='bridge'||get(a,x+1,y)==='bridge';const vert=get(a,x,y-1)==='bridge'||get(a,x,y+1)==='bridge';let horizontal=horiz;if(horiz&&vert){const hr=['path','paving','sand','gravel','earth'].includes(get(a,x-1,y))||['path','paving','sand','gravel','earth'].includes(get(a,x+1,y));const vr=['path','paving','sand','gravel','earth'].includes(get(a,x,y-1))||['path','paving','sand','gravel','earth'].includes(get(a,x,y+1));horizontal=hr||!vr;}
  c.clearRect(0,0,16,16);c.save();if(!horizontal){c.translate(16,0);c.rotate(Math.PI/2);}px(0,1,16,14,'#5c4130');for(let i=0;i<16;i+=4){px(i,2,3,12,'#b38455');px(i,2,1,12,'#e0b77b');px(i+2,3,1,10,'#97633f');}px(0,0,16,2,'#7d5638');px(0,0,16,1,'#dfb77c');px(0,14,16,2,'#82583c');px(0,14,16,1,'#d7a970');for(let i=0;i<16;i+=8){px(i,0,2,3,'#543e30');px(i,13,2,3,'#543e30');}c.restore();target.drawImage(tile,x*32,y*32,32,32);
 }
 function extras(target,a,m){ // Native flower/rock props are selected by the original metatile IDs, rather than hard-coded atlas offsets.
  const draw=(asset,x,y,w,h)=>{if(asset)target.drawImage(asset,x,y,w,h);};
  for(let y=1;y<a.length-1;y++)for(let x=1;x<a[y].length-1;x++){
   const t=a[y][x],v=hash(x,y,201+m*17);
   if(t==='rock'&&v>.80&&[[0,-1],[1,0],[0,1],[-1,0]].every(([dx,dy])=>a[y+dy]?.[x+dx]==='rock')){
    // Large rocky formations sit entirely inside impassable terrain.
    const w=28+Math.round(hash(x,y,15)*22),h=Math.round(w*.83);draw(WorldTextures10.boulder,x*32+16-w/2,y*32+22-h,w,h);continue;
   }
   if(t==='sand'&&v>.94){target.fillStyle='#9e805b';target.fillRect(x*32+12,y*32+19,7,2);target.fillStyle='#f7e5bd';target.fillRect(x*32+13,y*32+14,5,5);target.fillStyle='#d1ad7d';target.fillRect(x*32+15,y*32+15,2,3);continue;}
   if(!['plain','earth','mineral'].includes(t))continue;
   if((m===4||m===5||m===7)&&v>.94)draw(WorldTextures10.boulder,x*32+10,y*32+13,15,13);
   if((m===0||m===1||m===2||m===10)&&v>.96){const colors=['#edb4c8','#f3e5b4','#d4bfdc'];const col=colors[Math.floor(hash(x,y,21)*3)];target.fillStyle='#437a55';target.fillRect(x*32+15,y*32+17,2,5);target.fillStyle=col;target.fillRect(x*32+12,y*32+14,8,3);target.fillRect(x*32+15,y*32+11,2,8);target.fillStyle='#e3b95f';target.fillRect(x*32+15,y*32+14,2,2);}
  }
 }
 return{tileDraw,bridge,extras};
})();
