/* WORLD_CREATOR_INTERIORS_45 */
'use strict';
// Separate indoor scenes: save remains at the outdoor entrance; no change to campaign rules.
const buildings10=Chapter20.buildings;
let room10=null,roomPlayer10={x:5,y:5};
// Free indoor movement: continuous world coordinates, tile grid retained only for collision.
const RoomMotion203=(()=>{let dir='down',walking=false;
 function position(){const p=roomPlayer10,wx=Number.isFinite(p.wx)?p.wx:p.x+.5,wy=Number.isFinite(p.wy)?p.wy:p.y+.5;return {x:wx-.5,y:wy-.5,dir,walking};}
 function drive(dx,dy,active=true){if(typeof dx==='string'){dir=dx;walking=false;return;}if(dx||dy)dir=Math.abs(dx)>=Math.abs(dy)?(dx<0?'left':'right'):dy<0?'up':'down';walking=!!active&&(Math.abs(dx)+Math.abs(dy)>.001);}
 function animate(old,ref,dx,dy){drive(dx,dy,true);if(ref===room10&&room10)renderRoom10();}
 function face(next){dir=next;walking=false;}
 function remaining(){return 0;}function busy(){return false;}
 return {position,animate,drive,face,remaining,busy};})();
// Original 16x9 training interior; independent of the ROM and existing save.
const TrainingRoom227=(()=>{const w=16,h=9,image=new Image(),collision=Array.from({length:w*h},(_,i)=>{const x=i%w,y=Math.floor(i/w);return x===0||x===15||y<4||y===8||y===6&&(x===1||x===14)||y===7&&(x<=3||x>=12)?1:0;});image.onload=()=>{if(room10?.id==='training')renderRoom10();};image.src='assets/training/central.png?v=0227';return {w,h,image,collision};})();
function nativeRoom15(){if(!room10||Story20.isRoom(room10.id))return null;const base=room10.id==='training'?TrainingRoom227:RomArt14.rooms[room10.id==='gym'?'Ginásio':room10.id==='shop'?'Loja Pokémon':'Centro Pokémon']||null,custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10.map??S.map)+':'+room10.id];return base&&custom?.collision?{...base,collision:custom.collision.slice()}:base;}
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
const roomConfig15Base45=roomConfig15;function __wcRepairCommonCollision298(baseCollision,custom,w,h){if(!custom||!Array.isArray(baseCollision)||!Array.isArray(custom.collision)||custom.collision.length!==baseCollision.length)return custom?.collision;const collision=custom.collision.slice(),objects=custom.objects||[],manualBlocks=Array.isArray(custom.manualBlocks)?custom.manualBlocks:[];for(let i=0;i<collision.length;i++){if(baseCollision[i]!==0||collision[i]!==1||manualBlocks.includes(i))continue;const x=i%w,y=Math.floor(i/w),wall=objects.some(o=>o.x===x&&o.y===y&&o.type==='tile'&&/(?:^|[_\s-])(?:wall|parede)(?:[_\s-]|$)/i.test(String(o.asset_name||o.name||'')));if(!wall)collision[i]=0;}custom.collision=collision;return collision;}roomConfig15=function(){const base=roomConfig15Base45(),custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10?.map??S.map)+':'+room10?.id],sourceRoom=room10?.id==='training'?TrainingRoom227:RomArt14.rooms[room10?.id==='gym'?'Ginásio':room10?.id==='shop'?'Loja Pokémon':'Centro Pokémon']||null,baseCollision=sourceRoom?.collision||base.collision,w=sourceRoom?.w||base.w,h=sourceRoom?.h||base.h;if(custom?.collision)__wcRepairCommonCollision298(baseCollision,custom,w,h);return custom?{...base,...custom,start:custom.start?custom.start.slice():base.start,exit:custom.exit?custom.exit.map(q=>Array.isArray(q)?(custom.exitY!==undefined?q[0]:q.slice()):q):base.exit,npc:custom.npc?custom.npc.slice():base.npc,service:custom.service?custom.service.slice():base.service,collision:custom.collision?custom.collision.slice():base.collision}:base;};
function nativeService15(){const q=roomConfig15(),p=roomPlayer10,px=Number.isFinite(p.wx)?p.wx:p.x+.5,py=Number.isFinite(p.wy)?p.wy:p.y+.5;return Math.hypot(px-(q.service[0]+.5),py-(q.service[1]+.5))<=.82;}
function drawNativeRoom15(){const room=nativeRoom15();if(!room)return false;const q=roomConfig15(),c=$('interior-canvas').getContext('2d'),cw=c.canvas.width,ch=c.canvas.height,k=Math.min(cw/room.w,ch/room.h),ox=(cw-room.w*k)/2,oy=(ch-room.h*k)/2;c.fillStyle='#172726';c.fillRect(0,0,cw,ch);c.imageSmoothingEnabled=false;if(!(room.image instanceof HTMLImageElement)||room.image.complete&&room.image.naturalWidth)c.drawImage(room.image,ox,oy,room.w*k,room.h*k);else{c.fillStyle='#c8a778';c.fillRect(ox,oy,room.w*k,room.h*k);}RomArt14.actor(c,room10.id==='training'?56:q.npc[2],ox+(q.npc[0]+.5)*k,oy+(q.npc[1]+1)*k,q.npcDir||'down',false,k/16);const p=RoomMotion203.position();RomArt14.actor(c,S.avatar===7?7:0,ox+(p.x+.5)*k,oy+(p.y+1)*k,p.dir,p.walking,k/16);c.fillStyle='#ffdb85';c.fillRect(ox+q.service[0]*k+2,oy+q.service[1]*k+k-3,k-4,2);$('interior-service').disabled=!nativeService15();$('interior-hint').textContent=nativeService15()?(room10.id==='shop'?'Abra a loja para comprar.':room10.id==='training'?'Abra a Central para gerenciar o treinamento.':'Pressione E para interagir.'):'Siga até a marca dourada para falar com o atendente. Saída pelo tapete.';return true;}


// WORLD_CREATOR_INTERIOR_ASSETS_290 — imported furniture and props in native service rooms.
const __wcInteriorImagesCommon290=new Map();
function __wcInteriorImageCommon290(ref){
 if(!ref)return null;let im=__wcInteriorImagesCommon290.get(ref);if(im)return im;
 im=new Image();__wcInteriorImagesCommon290.set(ref,im);im.onload=()=>{if(room10&&!$('interior').hidden)renderRoom10()};
 im.src=new URL(ref+'?v=2.9.0',document.baseURI).href;return im;
}
const __wcDrawNativeRoomBaseCommon290=drawNativeRoom15;
drawNativeRoom15=function(){
 const ok=__wcDrawNativeRoomBaseCommon290();if(!ok)return ok;
 const room=nativeRoom15(),q=roomConfig15();if(!room)return ok;
 const c=$('interior-canvas').getContext('2d'),cw=c.canvas.width,ch=c.canvas.height,k=Math.min(cw/room.w,ch/room.h),ox=(cw-room.w*k)/2,oy=(ch-room.h*k)/2;
 const prop=(o,px,py,scale)=>{const x=px,y=py,t=scale;c.save();c.fillStyle='#725b43';c.strokeStyle='#332c24';c.lineWidth=Math.max(1,t/16);if(o.type==='plant'){c.fillStyle='#386d48';c.beginPath();c.arc(x+t/2,y+t*.42,t*.31,0,Math.PI*2);c.fill();c.fillStyle='#8a6847';c.fillRect(x+t*.42,y+t*.62,t*.16,t*.28)}else if(o.type==='table'||o.type==='counter'){c.fillRect(x+t*.1,y+t*.3,t*.8,t*.45);c.fillStyle='#c79b62';c.fillRect(x+t*.06,y+t*.2,t*.88,t*.2)}else if(o.type==='chair'){c.fillRect(x+t*.25,y+t*.2,t*.5,t*.18);c.fillRect(x+t*.25,y+t*.38,t*.15,t*.5);c.fillRect(x+t*.6,y+t*.38,t*.15,t*.5)}else if(o.type==='bookshelf'){c.fillRect(x+t*.1,y+t*.1,t*.8,t*.8);c.fillStyle='#d7ae73';for(let n=0;n<3;n++)c.fillRect(x+t*(.2+n*.22),y+t*.2,t*.12,t*.6)}else if(o.type==='computer'){c.fillRect(x+t*.12,y+t*.1,t*.76,t*.55);c.fillStyle='#8dc2c5';c.fillRect(x+t*.2,y+t*.18,t*.6,t*.38);c.fillStyle='#76583e';c.fillRect(x+t*.42,y+t*.65,t*.16,t*.2)}else if(o.type==='sofa'){c.fillRect(x+t*.08,y+t*.28,t*.84,t*.5);c.fillRect(x+t*.16,y+t*.12,t*.68,t*.25);c.fillStyle='#c87970';c.fillRect(x+t*.2,y+t*.32,t*.6,t*.35)}else if(o.type==='lamp'){c.fillRect(x+t*.44,y+t*.42,t*.12,t*.48);c.fillStyle='#e9d18d';c.beginPath();c.arc(x+t/2,y+t*.28,t*.24,Math.PI,0);c.fill()}else if(o.type==='pot'){c.fillRect(x+t*.25,y+t*.52,t*.5,t*.36);c.fillStyle='#386d48';c.fillRect(x+t*.45,y+t*.12,t*.1,t*.45);c.fillRect(x+t*.25,y+t*.25,t*.28,t*.1)}else{c.fillRect(x+t*.18,y+t*.18,t*.64,t*.64)}c.restore()};
 for(const o of q.objects||[]){if(o.actor!=null)RomArt14.actor(c,o.actor,ox+(o.x+.5)*k,oy+(o.y+1)*k,'down',false,k/16);if(o.sprite_ref){const im=__wcInteriorImageCommon290(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){const w=Number(o.w_px)||32,h=Number(o.h_px)||32;c.imageSmoothingEnabled=false;c.drawImage(im,ox+(o.x+.5)*k-w*k/64,oy+(o.y+1)*k-h*k/32,w*k/32,h*k/32)}}else if(o.actor==null)prop(o,ox+o.x*k,oy+o.y*k,k)}
 return ok;
};
const __wcRenderRoomBaseCommon290=renderRoom10;
renderRoom10=function(){
 __wcRenderRoomBaseCommon290();
 if(!room10||Story20.isRoom(room10.id)||nativeRoom15())return;
 const custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10.map??S.map)+':'+room10.id];if(!custom)return;
 const c=$('interior-canvas').getContext('2d'),tile=48;
 if(custom.npc)RomArt14.actor(c,custom.npc[2],custom.npc[0]*tile+tile/2,custom.npc[1]*tile+40,'down',false,2);
 for(const o of custom.objects||[]){if(o.actor!=null)RomArt14.actor(c,o.actor,o.x*tile+tile/2,o.y*tile+40,'down',false,2);if(o.sprite_ref){const im=__wcInteriorImageCommon290(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){const w=Number(o.w_px)||32,h=Number(o.h_px)||32;c.imageSmoothingEnabled=false;c.drawImage(im,o.x*tile+(tile-w)/2,o.y*tile+tile-h+(Number(o.offset_y)||0),w,h)}}else if(o.actor==null){c.fillStyle='#725b43';c.fillRect(o.x*tile+7,o.y*tile+7,34,34)}}
};


// WORLD_CREATOR_INTERIOR_ASSETS_295 — original props and full-room backgrounds for common interiors.
const __wcInteriorImagesCommon295=new Map();
function __wcInteriorImageCommon295(ref){if(!ref)return null;let im=__wcInteriorImagesCommon295.get(ref);if(im)return im;im=new Image();__wcInteriorImagesCommon295.set(ref,im);im.onload=()=>{if(room10&&!$('interior').hidden)renderRoom10()};im.src=new URL(ref+'?v=2.9.5',document.baseURI).href;return im;}
/* WORLD_CREATOR_COMMON_OBJECT_RENDER_219 */
const __wcDrawCommonObjects295=(c,objects,ox,oy,k,fullW,fullH)=>{
 const list=objects||[];
 for(const o of list){if(o.type!=='background'||!o.sprite_ref)continue;const im=__wcInteriorImageCommon295(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){c.imageSmoothingEnabled=false;c.drawImage(im,ox+(Number(o.x)||0)*k,oy+(Number(o.y)||0)*k,fullW,fullH)}}
 for(const o of list){if(o.type==='background'||o.actor!=null)continue;if(['tv','stairs','bed'].includes(o.type)&&room10&&!globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10.map??S.map)+':'+room10.id])continue;if(o.sprite_ref){const im=__wcInteriorImageCommon295(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){const w=Math.max(1,Math.min(512,Number(o.w_px)||32)),h=Math.max(1,Math.min(512,Number(o.h_px)||32));c.imageSmoothingEnabled=false;c.drawImage(im,ox+(o.x+.5)*k-w*k/64,oy+(o.y+1)*k-h*k/32,w*k/32,h*k/32)}continue}if(o.type==='tile')continue;
  const w=Math.max(1,Math.min(512,Number(o.w_px)||32)),h=Math.max(1,Math.min(512,Number(o.h_px)||32)),x=ox+(o.x+.5)*k-w*k/64,y=oy+(o.y+1)*k-h*k/32;c.save();c.translate(x,y);c.scale(w*k/1024,h*k/1024);c.fillStyle='#725b43';c.strokeStyle='#332c24';c.lineWidth=1.5;
  if(o.type==='tv'){c.fillStyle='#34434a';c.fillRect(2,2,28,24);c.fillStyle='#75aebf';c.fillRect(5,5,22,17);c.fillStyle='#d8c17e';c.fillRect(7,18,8,2);c.fillStyle='#76583e';c.fillRect(10,27,12,3)}
  else if(o.type==='balls'){for(let i=0;i<2;i++){c.fillStyle=i?'#f1eadb':'#d65b50';c.beginPath();c.arc(11+i*11,18,7,0,Math.PI*2);c.fill();c.fillStyle='#34434a';c.fillRect(4+i*11,17,14,2)}}
  else if(o.type==='stairs'){c.fillStyle='#715f49';c.fillRect(2,2,28,28);for(let i=0;i<5;i++){c.fillStyle='#cfad7b';c.fillRect(4,4+i*5,24,3)}}
  else if(o.type==='bed'){c.fillStyle='#6c5342';c.fillRect(2,2,28,28);c.fillStyle='#fff1d4';c.fillRect(5,5,22,8);c.fillStyle='#ba7371';c.fillRect(5,14,22,14)}
  else if(o.type==='plant'){c.fillStyle='#386d48';c.beginPath();c.arc(16,13,10,0,Math.PI*2);c.fill();c.fillStyle='#8a6847';c.fillRect(13,20,6,9)}
  else if(o.type==='table'||o.type==='counter'){c.fillRect(3,9,26,15);c.fillStyle='#c79b62';c.fillRect(2,6,28,7)}
  else if(o.type==='chair'){c.fillRect(8,7,16,5);c.fillRect(8,12,5,15);c.fillRect(21,12,5,15)}
  else if(o.type==='bookshelf'){c.fillRect(3,3,26,26);c.fillStyle='#d7ae73';for(let n=0;n<3;n++)c.fillRect(6+n*7,6,4,19)}
  else if(o.type==='computer'){c.fillRect(4,4,24,17);c.fillStyle='#8dc2c5';c.fillRect(7,7,18,11);c.fillStyle='#76583e';c.fillRect(13,21,7,7)}
  else if(o.type==='sofa'){c.fillRect(2,9,28,15);c.fillRect(4,5,24,8);c.fillStyle='#c87970';c.fillRect(7,9,18,12)}
  else if(o.type==='lamp'){c.fillRect(14,15,4,13);c.fillStyle='#e9d18d';c.beginPath();c.arc(16,10,8,Math.PI,0);c.fill()}
  else if(o.type==='pot'){c.fillRect(8,17,16,11);c.fillStyle='#386d48';c.fillRect(14,5,4,14);c.fillRect(8,9,8,4)}
  else{c.fillRect(5,5,22,22)}c.restore();
 }
};
/* END_WORLD_CREATOR_COMMON_OBJECT_RENDER_219 */
const __wcDrawCommonActors295=(c,q,ox,oy,k)=>{const p=RoomMotion203.position(),actors=(q.objects||[]).filter(o=>o.actor!=null).map(o=>({...o,id:o.actor,dir:o.dir||'down',walking:!!o.walking}));if(q.npc)actors.push({x:q.npc[0],y:q.npc[1],id:q.npc[2],dir:q.npcDir||'down',walking:false});actors.push({...p,id:S.avatar===7?7:0,dir:p.dir||'down',walking:!!p.walking});actors.sort((a,b)=>a.y-b.y).forEach(o=>RomArt14.actor(c,o.id,ox+(o.x+.5)*k,oy+(o.y+1)*k,o.dir||'down',!!o.walking,k/16))};
const __wcDrawNativeRoomBase295=drawNativeRoom15;drawNativeRoom15=function(){const ok=__wcDrawNativeRoomBase295();if(!ok)return ok;const room=nativeRoom15(),q=roomConfig15();if(!room)return ok;const c=$('interior-canvas').getContext('2d'),cw=c.canvas.width,ch=c.canvas.height,k=Math.min(cw/room.w,ch/room.h),ox=(cw-room.w*k)/2,oy=(ch-room.h*k)/2;__wcDrawCommonObjects295(c,q.objects,ox,oy,k,room.w*k,room.h*k);__wcDrawCommonActors295(c,q,ox,oy,k);return ok};
const __wcRenderRoomBase295=renderRoom10;renderRoom10=function(){__wcRenderRoomBase295();if(!room10||Story20.isRoom(room10.id)||nativeRoom15())return;const custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10.map??S.map)+':'+room10.id];if(!custom)return;const c=$('interior-canvas').getContext('2d'),tile=48;__wcDrawCommonObjects295(c,custom.objects,0,0,tile,c.canvas.width,c.canvas.height);__wcDrawCommonActors295(c,custom,0,0,tile)};
/* END_WORLD_CREATOR_INTERIOR_ASSETS_295 */

function buildingNear10(){const px=Number.isFinite(S.wx)?S.wx:S.x+.5,py=Number.isFinite(S.wy)?S.wy:S.y+.5;return buildings10.map(b=>({b,d:Math.hypot(px-(b.x+.5),py-(b.y+.5))})).filter(q=>q.b.map===S.map&&q.d<=1.42).sort((a,b)=>a.d-b.d)[0]?.b||null}
function updateInteriorEntry(){const button=$('enter-building');let b=buildingNear10();button.hidden=!(b&&(S.team.length||Story20.isRoom(b.id))&&S.mode&&!B&&!Story20.blocked()&&$('starter').hidden&&$('evolution').hidden&&$('rpg-overlay').hidden&&$('interior').hidden);if(b)button.title='Entrar em '+b.name;const h=$('map-hud-name');if(h)h.textContent=Chapter20.names[S.map];}
function openRoom10(){const b=buildingNear10();if(!b||B||Story20.blocked()||!S.mode||!$('starter').hidden||!$('rpg-overlay').hidden||!$('evolution').hidden)return;if(Story20.isRoom(b.id)){Story20.room(b.id,undefined);return;}if(!S.team.length){msg('Visite o Professor Carvalho primeiro.');return;}Audio222.play('door');room10=b;const n=nativeRoom15()?roomConfig15().start:[5,5];roomPlayer10={x:n[0],y:n[1],wx:n[0]+.5,wy:n[1]+.5};RoomMotion203.face('down');$('interior-title').textContent=b.name;$('interior').hidden=false;$('interior-service').textContent=b.service+' · E';renderRoom10();updateInteriorEntry()}
function closeRoom10(){if(Story20.blocked()||!$('rpg-overlay').hidden)return;if(room10&&Story20.isRoom(room10.id)){Story20.exit();return;}Audio222.play('door');$('interior').hidden=true;room10=null;update();save()}
const roomCollisionCache10=new WeakMap();
function roomPass10(x,y){const n=nativeRoom15(),q=roomConfig15(),custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10?.map??S.map)+':'+room10?.id],w=q.w||n?.w,h=q.h||n?.h;let collision=q.collision||n?.collision;if(custom&&Array.isArray(custom.collision)&&w&&h){let cached=roomCollisionCache10.get(custom);if(!cached||cached.collision!==custom.collision||cached.manualBlocks!==custom.manualBlocks||cached.manualWalks!==custom.manualWalks||cached.objects!==custom.objects||cached.schema!==custom.collisionSchema){const baseRoom=room10?.id==='training'?TrainingRoom227:RomArt14.rooms[room10?.id==='gym'?'Ginásio':room10?.id==='shop'?'Loja Pokémon':'Centro Pokémon']||null;const fixed=globalThis.__wcNormalizeInteriorCollision299(custom.collision,custom.objects,custom.manualBlocks,w,h,baseRoom?.collision||null,custom.collisionSchema,custom.manualWalks);custom.collision=fixed.collision;custom.manualBlocks=fixed.manualBlocks;custom.manualWalks=fixed.manualWalks;custom.collisionSchema=314;cached={collision:custom.collision,manualBlocks:custom.manualBlocks,manualWalks:custom.manualWalks,objects:custom.objects,schema:custom.collisionSchema};roomCollisionCache10.set(custom,cached);}collision=custom.collision;}if(Array.isArray(collision)&&w&&h)return x>=0&&x<w&&y>=0&&y<h&&collision[y*w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1])&&!(q.objects||[]).some(o=>o.actor!=null&&o.x===x&&o.y===y);if(n)return x>=0&&x<n.w&&y>=0&&y<n.h&&n.collision[y*n.w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1]);return x>=1&&x<=10&&y>=3&&y<=6&&!(y===3&&(x<=2||x>=9))}
function stepRoom10(dx,dy){const m=Math.hypot(dx,dy)||1;return moveRoomFree(dx/m,dy/m,.22);}
function stepRoomGrid203(dx,dy){if(!room10||Story20.blocked()||!$('starter').hidden||!$('rpg-overlay').hidden)return;if(Story20.isRoom(room10.id)){Story20.step(dx,dy);return;}if(dx&&dy&&(!roomPass10(roomPlayer10.x+dx,roomPlayer10.y)||!roomPass10(roomPlayer10.x,roomPlayer10.y+dy)))return;let x=roomPlayer10.x+dx,y=roomPlayer10.y+dy;const roomQ=roomConfig15();if(Number.isInteger(roomQ.exitY)?y===roomQ.exitY&&roomQ.exit.includes(x):nativeRoom15()?y===roomQ.exitY&&roomQ.exit.includes(x):y===6&&x===5){closeRoom10();return}if(!roomPass10(x,y))return;roomPlayer10={x,y,wx:x+.5,wy:y+.5};Audio222.play('step');renderRoom10()}
function roomCanOccupyFree0504(wx,wy,r=.21){const q=roomConfig15(),n=nativeRoom15(),w=q.w||n?.w||12,h=q.h||n?.h||7;if(wx<r||wy<r||wx>w-r||wy>h-r)return false;for(let ty=Math.floor(wy-r);ty<=Math.floor(wy+r);ty++)for(let tx=Math.floor(wx-r);tx<=Math.floor(wx+r);tx++)if(!roomPass10(tx,ty)){const cx=Math.max(tx,Math.min(tx+1,wx)),cy=Math.max(ty,Math.min(ty+1,wy)),dx=wx-cx,dy=wy-cy;if(dx*dx+dy*dy<r*r-1e-8)return false;}return true;}
let roomFootstepFree0504=0,roomRenderFree0504=0;
function moveRoomFree(dx,dy,dt){if(!room10||Story20.blocked()||!$('starter').hidden||!$('rpg-overlay').hidden||!$('evolution').hidden)return false;if(Story20.isRoom(room10.id))return Story20.moveFree(dx,dy,dt);let vx=Number(dx)||0,vy=Number(dy)||0,mag=Math.hypot(vx,vy);if(mag<.015){RoomMotion203.drive(0,0,false);return false;}if(mag>1){vx/=mag;vy/=mag;mag=1;}const seconds=Math.max(0,Math.min(.25,Number(dt)||0)),distance=3.62*seconds*mag;if(!distance)return false;let wx=roomPlayer10.wx??roomPlayer10.x+.5,wy=roomPlayer10.wy??roomPlayer10.y+.5;const parts=Math.max(1,Math.ceil(distance/.055)),sx=vx*distance/parts,sy=vy*distance/parts;let moved=false;const tryAt=(nx,ny)=>{if(!roomCanOccupyFree0504(nx,ny))return false;wx=nx;wy=ny;return true;};for(let i=0;i<parts;i++){if(tryAt(wx+sx,wy+sy))moved=true;else if(tryAt(wx+sx,wy))moved=true;else if(tryAt(wx,wy+sy))moved=true;const cellX=Math.floor(wx),cellY=Math.floor(wy),oldX=Math.floor(roomPlayer10.wx??roomPlayer10.x+.5),oldY=Math.floor(roomPlayer10.wy??roomPlayer10.y+.5);if(cellX!==oldX||cellY!==oldY){const q=roomConfig15(),exit=Number.isInteger(q.exitY)?cellY===q.exitY&&q.exit.includes(cellX):nativeRoom15()?cellY===q.exitY&&q.exit.includes(cellX):cellY===6&&cellX===5;if(exit){closeRoom10();return true;}}roomPlayer10.wx=wx;roomPlayer10.wy=wy;roomPlayer10.x=cellX;roomPlayer10.y=cellY;}
 RoomMotion203.drive(vx,vy,moved);if(moved){if(performance.now()-roomFootstepFree0504>260){Audio222.play('step');roomFootstepFree0504=performance.now();}if(performance.now()-roomRenderFree0504>25){roomRenderFree0504=performance.now();renderRoom10();}if(typeof scheduleMovementSave34==='function')scheduleMovementSave34();}return moved;}

function nearCounter10(){if(nativeRoom15())return nativeService15();const px=roomPlayer10.wx??roomPlayer10.x+.5,py=roomPlayer10.wy??roomPlayer10.y+.5;return py>=2.75&&py<=4.35&&px>=3.75&&px<=8.15}
/* WORLD_CREATOR_OBJECT_INTERACTIONS_219 */
function nearCustomInteraction10(){const q=roomConfig15(),p=roomPlayer10,px=p.wx??p.x+.5,py=p.wy??p.y+.5;return (q.objects||[]).map(o=>({o,d:Array.isArray(o?.interaction_point)?Math.hypot(px-(o.interaction_point[0]+.5),py-(o.interaction_point[1]+.5)):Infinity})).filter(v=>v.o?.interactable===true&&v.d<=.88).sort((a,b)=>a.d-b.d)[0]?.o||null}
/* END_WORLD_CREATOR_OBJECT_INTERACTIONS_219 */
function serviceRoom10(){if(!room10||Story20.blocked()||!$('starter').hidden||!$('rpg-overlay').hidden)return;if(Story20.isRoom(room10.id)){Story20.service();return;}const action=nearCustomInteraction10();if(action){const dx=action.x-roomPlayer10.x,dy=action.y-roomPlayer10.y;RoomMotion203.face(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));renderRoom10();Story20.dialogue([[action.name||'Interação',action.text||'Você interagiu com '+(action.name||'este objeto')+'.',action.portrait||'neighbor']]);return;}if(!nearCounter10())return;const id=room10.id;if(id==='center'||id==='shelter'){S.team.forEach(restore08);Audio222.play('heal');$('interior-hint').textContent='Equipe recuperada! HP, condições e PP restaurados.';save();update();Story20.dialogue([['Enfermeira','Pronto! Seus Pokémon estão recuperados. Cuide bem de seus companheiros!']]);return}if(id==='training'){RoomMotion203.face('up');renderRoom10();Story20.dialogue([['Instrutor','Bem-vindo à Central de Treinamento! Vamos desenvolver o potencial de seus companheiros.']],()=>openRpg08('training'));return}if(id==='shop'){RoomMotion203.face(nativeRoom15()?'left':'up');renderRoom10();Story20.dialogue([['Mercador','Bem-vindo! Confira os itens para sua aventura.']],()=>openRpg08('shop'));return}closeRoom10();challengeBrock20()}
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
