'use strict';
// Separate indoor scenes: save remains at the outdoor entrance; no change to campaign rules.
const buildings10=Chapter20.buildings;
let room10=null,roomPlayer10={x:5,y:5};
// Visual interpolation only; collision, story and save stay on the original grid.
const RoomMotion203=(()=>{let motion=null,dir='down',raf=0;
 function position(){const m=motion,p=roomPlayer10;if(!m||m.room!==room10)return {...p,dir,walking:false};const t=Math.min(1,(performance.now()-m.time)/WALK203);return {x:m.x+(p.x-m.x)*t,y:m.y+(p.y-m.y)*t,dir,walking:t<1};}
 function animate(old,ref,dx,dy){dir=dx<0?'left':dx>0?'right':dy<0?'up':'down';if(ref!==room10||!room10){motion=null;return;}if(old.x===roomPlayer10.x&&old.y===roomPlayer10.y){renderRoom10();return;}motion={...old,room:ref,time:performance.now()};cancelAnimationFrame(raf);const frame=()=>{if(motion?.room!==room10||$('interior').hidden){motion=null;return;}renderRoom10();if(position().walking)raf=requestAnimationFrame(frame);else motion=null;};frame();}
 function face(next){dir=next;motion=null;cancelAnimationFrame(raf);}
 return {position,animate,face};})();
// Original 16x9 training interior; independent of the ROM and existing save.
const TrainingRoom227=(()=>{const w=16,h=9,image=new Image(),collision=Array.from({length:w*h},(_,i)=>{const x=i%w,y=Math.floor(i/w);return x===0||x===15||y<4||y===8||y===6&&(x===1||x===14)||y===7&&(x<=3||x>=12)?1:0;});image.onload=()=>{if(room10?.id==='training')renderRoom10();};image.src='assets/training/central.png?v=0227';return {w,h,image,collision};})();
function nativeRoom15(){if(!room10||Story20.isRoom(room10.id))return null;if(room10.id==='training')return TrainingRoom227;return RomArt14.rooms[room10.id==='gym'?'Ginásio':room10.id==='shop'?'Loja Pokémon':'Centro Pokémon']||null;}
function roomConfig15(){
 if(room10.id==='training')return {start:[8,7],exit:[7,8,9],exitY:8,npc:[8,2,56],service:[8,4]};
 if(room10.id==='gym'){
  const r=nativeRoom15(),fallback={start:[6,13],exit:[5,6,7],exitY:14,npc:[6,5,S.map===10?81:80],service:[6,6]};
  if(!r||!Array.isArray(r.collision)||r.collision.length!==r.w*r.h)return fallback;
  const walkable=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<r.w&&y<r.h&&r.collision[y*r.w+x]===0;
  const cells=[];
  for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++)if(walkable(x,y))cells.push([x,y]);
  const nearest=(target,used=[],pool=cells)=>{
   const candidates=pool.filter(([x,y])=>!used.some(([ux,uy])=>ux===x&&uy===y));
   candidates.sort((a,b)=>(Math.abs(a[0]-target[0])+Math.abs(a[1]-target[1]))-(Math.abs(b[0]-target[0])+Math.abs(b[1]-target[1])));
   return candidates[0]||target;
  };
  const start=nearest([6,Math.min(13,r.h-2)]);
  const reachable=[],queue=[start],seen=new Set([start.join(',')]);
  for(let i=0;i<queue.length;i++){
   const [x,y]=queue[i];reachable.push([x,y]);
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const nx=x+dx,ny=y+dy,key=nx+','+ny;
    if(walkable(nx,ny)&&!seen.has(key)){seen.add(key);queue.push([nx,ny]);}
   }
  }
  const npc=nearest([6,5],[start],reachable);
  const service=nearest([6,6],[start,npc],reachable);
  return {start,exit:fallback.exit,exitY:fallback.exitY,npc:[npc[0],npc[1],S.map===10?81:80],service};
 }
 if(room10.id==='shop')return {start:[4,6],exit:[3,4,5],exitY:7,npc:[2,3,68],service:[4,3],npcDir:'right'};
 return {start:[7,7],exit:[6,7,8],exitY:8,npc:[7,2,64],service:[7,4]};
}
function nativeService15(){const q=roomConfig15(),p=roomPlayer10;return p.x===q.service[0]&&p.y===q.service[1];}
function drawNativeRoom15(){const room=nativeRoom15();if(!room)return false;const q=roomConfig15(),c=$('interior-canvas').getContext('2d'),cw=c.canvas.width,ch=c.canvas.height,k=Math.min(cw/room.w,ch/room.h),ox=(cw-room.w*k)/2,oy=(ch-room.h*k)/2;c.fillStyle='#172726';c.fillRect(0,0,cw,ch);c.imageSmoothingEnabled=false;if(!(room.image instanceof HTMLImageElement)||room.image.complete&&room.image.naturalWidth)c.drawImage(room.image,ox,oy,room.w*k,room.h*k);else{c.fillStyle='#c8a778';c.fillRect(ox,oy,room.w*k,room.h*k);}RomArt14.actor(c,room10.id==='training'?56:q.npc[2],ox+(q.npc[0]+.5)*k,oy+(q.npc[1]+1)*k,q.npcDir||'down',false,k/16);const p=RoomMotion203.position();RomArt14.actor(c,S.avatar===7?7:0,ox+(p.x+.5)*k,oy+(p.y+1)*k,p.dir,p.walking,k/16);c.fillStyle='#ffdb85';c.fillRect(ox+q.service[0]*k+2,oy+q.service[1]*k+k-3,k-4,2);$('interior-service').disabled=!nativeService15();$('interior-hint').textContent=nativeService15()?(room10.id==='shop'?'Abra a loja para comprar.':room10.id==='training'?'Abra a Central para gerenciar o treinamento.':'Pressione E para interagir.'):'Siga até a marca dourada para falar com o atendente. Saída pelo tapete.';return true;}

function buildingNear10(){return buildings10.find(b=>b.map===S.map&&Math.abs(b.x-S.x)+Math.abs(b.y-S.y)<=1)}
function updateInteriorEntry(){const button=$('enter-building');let b=buildingNear10();button.hidden=!(b&&(S.team.length||Story20.isRoom(b.id))&&S.mode&&!B&&!Story20.blocked()&&$('starter').hidden&&$('evolution').hidden&&$('rpg-overlay').hidden&&$('interior').hidden);if(b)button.title='Entrar em '+b.name;const h=$('map-hud-name');if(h)h.textContent=Chapter20.names[S.map];}
function openRoom10(){const b=buildingNear10();if(!b||B||Story20.blocked()||!S.mode||!$('starter').hidden||!$('rpg-overlay').hidden||!$('evolution').hidden)return;if(Story20.isRoom(b.id)){Story20.room(b.id,b.id==='home'?(RomArt14.rooms['Casa Aurora — térreo']?[4,7]:[5,5]):undefined);return;}if(!S.team.length){msg('Visite o Professor Carvalho primeiro.');return;}Audio222.play('door');room10=b;const n=nativeRoom15()?roomConfig15().start:[5,5];roomPlayer10={x:n[0],y:n[1]};$('interior-title').textContent=b.name;$('interior').hidden=false;$('interior-service').textContent=b.service+' · E';renderRoom10();updateInteriorEntry()}
function closeRoom10(){if(Story20.blocked()||!$('rpg-overlay').hidden)return;if(room10&&Story20.isRoom(room10.id)){Story20.exit();return;}Audio222.play('door');$('interior').hidden=true;room10=null;update();save()}
function roomPass10(x,y){const n=nativeRoom15();if(n){const q=roomConfig15();return x>=0&&x<n.w&&y>=0&&y<n.h&&n.collision[y*n.w+x]===0&&!(x===q.npc[0]&&y===q.npc[1]);}return x>=1&&x<=10&&y>=3&&y<=6&&!(y===3&&(x<=2||x>=9))}
function stepRoom10(dx,dy){const ref=room10,old={...roomPlayer10};stepRoomGrid203(dx,dy);if(ref&&ref===room10&&!Story20.blocked())RoomMotion203.animate(old,ref,dx,dy);}
function stepRoomGrid203(dx,dy){if(!room10||Story20.blocked()||!$('starter').hidden||!$('rpg-overlay').hidden)return;if(Story20.isRoom(room10.id)){Story20.step(dx,dy);return;}let x=roomPlayer10.x+dx,y=roomPlayer10.y+dy;if(nativeRoom15()?y===roomConfig15().exitY&&roomConfig15().exit.includes(x):y===6&&x===5){closeRoom10();return}if(!roomPass10(x,y))return;roomPlayer10={x,y};Audio222.play('step');renderRoom10()}
function nearCounter10(){if(nativeRoom15())return nativeService15();return roomPlayer10.y===3&&roomPlayer10.x>=4&&roomPlayer10.x<=7}
function serviceRoom10(){if(!room10||Story20.blocked()||!$('starter').hidden||!$('rpg-overlay').hidden)return;if(Story20.isRoom(room10.id)){Story20.service();return;}if(!nearCounter10())return;const id=room10.id;if(id==='center'||id==='shelter'){S.team.forEach(restore08);Audio222.play('heal');$('interior-hint').textContent='Equipe recuperada! HP, condições e PP restaurados.';save();update();Story20.dialogue([['Enfermeira','Pronto! Seus Pokémon estão recuperados. Cuide bem de seus companheiros!']]);return}if(id==='training'){RoomMotion203.face('up');renderRoom10();Story20.dialogue([['Instrutor','Bem-vindo à Central de Treinamento! Vamos desenvolver o potencial de seus companheiros.']],()=>openRpg08('training'));return}if(id==='shop'){RoomMotion203.face(nativeRoom15()?'left':'up');renderRoom10();Story20.dialogue([['Mercador','Bem-vindo! Confira os itens para sua aventura.']],()=>openRpg08('shop'));return}closeRoom10();challengeBrock20()}
function renderRoom10(){if(!room10)return;if(Story20.isRoom(room10.id)){Story20.render();return;}if(drawNativeRoom15())return;const canvas=$('interior-canvas'),c=canvas.getContext('2d'),tile=48,id=room10.id,theme=id==='gym'?['#6e7775','#87918c','#b3b9a9','#68615c']:id==='shop'?['#b68c5f','#cda575','#e5c393','#6b5b44']:id==='shelter'?['#6c9691','#85a9a0','#d5d7bf','#4c736e']:['#b7c6bb','#d6dfce','#f5e9d1','#b9655d'];
 const f=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};c.imageSmoothingEnabled=false;f(0,0,576,336,'#193136');
 for(let y=1;y<7;y++)for(let x=1;x<11;x++){const X=x*tile,Y=y*tile;f(X,Y,tile,tile,(x+y)%2?theme[1]:theme[2]);f(X,Y+46,48,2,theme[0]);f(X+46,Y,2,48,theme[0]);if(id==='shop'||id==='shelter'){f(X+5,Y+13,26,2,theme[0]);f(X+20,Y+34,22,2,theme[0]);}}
 // Back wall, pillars, windows and furniture on blocked tiles.
 f(24,16,528,82,theme[3]);f(24,16,528,7,'#edd6ab');f(24,88,528,8,'#4c5550');f(24,96,528,7,'#a58b66');
 for(const X of [88,422]){f(X,30,66,48,'#414e51');f(X+5,35,56,38,'#78b5c9');f(X+9,40,12,28,'#c7e7dd');f(X+32,35,4,38,'#596a66');f(X+5,52,56,4,'#596a66');f(X-4,77,74,5,'#d0ac7d')}
 const shelf=(X,Y)=>{f(X,Y,80,44,'#564a3b');f(X+4,Y+3,72,38,'#a67b50');for(let j=0;j<2;j++){f(X+5,Y+20+j*18,70,3,'#5d4939');for(let k=0;k<6;k++)f(X+8+k*10,Y+8+j*18,7,10,['#dba863','#96b5b0','#bd6660'][k%3])}};
 shelf(52,104);shelf(444,104);
 // Counter with service icon.
 f(190,100,198,48,'#5d5144');f(194,104,190,40,'#b18a61');f(190,100,198,10,'#e2c39a');f(198,140,182,5,'#7a5d48');f(273,112,30,24,'#f1e4c6');if(id==='center'||id==='shelter'){f(285,115,6,18,'#bb5750');f(279,121,18,6,'#bb5750')}else if(id==='shop'){f(279,119,18,12,'#6b8d9b');f(284,115,8,5,'#6b8d9b')}else{f(279,118,18,14,'#8d7965')}
 // Rug/exit; paths kept open.
 f(240,252,96,73,'#76564a');f(244,256,88,69,id==='gym'?'#a7aaa0':'#b46c61');f(248,260,80,3,'#e2bc8c');f(248,321,80,3,'#e2bc8c');f(263,316,50,10,'#f1d3a0');
 function sprite(x,y,player){if(RomArt14.actor(c,player?(S.avatar===7?7:0):id==='shop'?68:id==='gym'?80:64,x*48+24,y*48+40,'down',false,2))return;let X=x*48+24,Y=y*48+23;f(X-9,Y+10,18,5,'#42564f66');f(X-9,Y-3,18,14,'#364448');f(X-7,Y-2,14,11,player?'#e2c18b':theme[3]);f(X-8,Y-17,16,15,'#f3c79f');f(X-10,Y-19,20,6,player?'#b54745':'#67594b');f(X-5,Y-10,3,4,'#233d45');f(X+2,Y-10,3,4,'#233d45');f(X-7,Y+10,5,6,'#37434a');f(X+2,Y+10,5,6,'#37434a')}
 sprite(5,1,false);const p=RoomMotion203.position();if(!RomArt14.actor(c,S.avatar===7?7:0,p.x*48+24,p.y*48+40,p.dir,p.walking,2))sprite(p.x,p.y,true);
 $('interior-service').disabled=!nearCounter10();$('interior-hint').textContent=nearCounter10()?'Você está diante do balcão. Pressione E para interagir.':'Caminhe até o balcão. Para sair, use o botão ou o tapete da entrada.';
}
// Clicking the clerk/counter also works when standing at the service tile.
$('interior-canvas').addEventListener('click',e=>{
 if(!room10||!['shop','training'].includes(room10.id)||!$('rpg-overlay').hidden||Story20.blocked())return;
 const canvas=$('interior-canvas'),r=canvas.getBoundingClientRect(),cx=(e.clientX-r.left)*canvas.width/r.width,cy=(e.clientY-r.top)*canvas.height/r.height,n=nativeRoom15();
 let hit=false;
 if(n){const k=Math.min(canvas.width/n.w,canvas.height/n.h),x=Math.floor((cx-(canvas.width-n.w*k)/2)/k),y=Math.floor((cy-(canvas.height-n.h*k)/2)/k);hit=room10.id==='training'?x>=7&&x<=9&&y>=2&&y<=4:x>=1&&x<=3&&y>=2&&y<=4;}
 else hit=cx>=190&&cx<=388&&cy>=48&&cy<=148;
 if(hit){if(nearCounter10())serviceRoom10();else $('interior-hint').textContent='Aproxime-se do balcão para falar com o atendente.';}
});
$('enter-building').onclick=openRoom10;$('interior-exit').onclick=closeRoom10;$('interior-service').onclick=serviceRoom10;
updateInteriorEntry();
