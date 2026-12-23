'use strict';
// Separate indoor scenes: save remains at the outdoor entrance; no change to campaign rules.
const buildings10=[{map:0,x:4,y:8,id:'center',name:'Centro da Vila Aurora',service:'Recuperar equipe'},{map:0,x:8,y:9,id:'shop',name:'Mercado do Vale',service:'Abrir loja'},{map:0,x:25,y:3,id:'gym',name:'Ginásio de Pedra',service:'Falar com Brock'},{map:1,x:18,y:4,id:'shelter',name:'Abrigo das Névoas',service:'Recuperar equipe'}];
let room10=null,roomPlayer10={x:5,y:5};
function buildingNear10(){return buildings10.find(b=>b.map===S.map&&Math.abs(b.x-S.x)+Math.abs(b.y-S.y)<=1)}
function updateInteriorEntry(){const button=$('enter-building');let b=buildingNear10();button.hidden=!(b&&S.team.length&&S.mode&&!B&&$('starter').hidden&&$('evolution').hidden&&$('rpg-overlay').hidden&&$('interior').hidden);if(b)button.title='Entrar em '+b.name;const h=$('map-hud-name');if(h)h.textContent=S.map===1?'Rota das Névoas':'Vale dos Ecos';}
function openRoom10(){const b=buildingNear10();if(!b||B||!S.team.length||!S.mode||!$('starter').hidden||!$('rpg-overlay').hidden||!$('evolution').hidden)return;room10=b;roomPlayer10={x:5,y:5};$('interior-title').textContent=b.name;$('interior').hidden=false;$('interior-service').textContent=b.service+' · E';renderRoom10();updateInteriorEntry()}
function closeRoom10(){$('interior').hidden=true;room10=null;update();save()}
function roomPass10(x,y){return x>=1&&x<=10&&y>=3&&y<=6&&!(y===3&&(x<=2||x>=9))}
function stepRoom10(dx,dy){if(!room10)return;let x=roomPlayer10.x+dx,y=roomPlayer10.y+dy;if(y===6&&x===5){closeRoom10();return}if(!roomPass10(x,y))return;roomPlayer10={x,y};renderRoom10()}
function nearCounter10(){return roomPlayer10.y===3&&roomPlayer10.x>=4&&roomPlayer10.x<=7}
function serviceRoom10(){if(!room10||!nearCounter10())return;const id=room10.id;if(id==='center'||id==='shelter'){S.team.forEach(restore08);$('interior-hint').textContent='Equipe recuperada! HP, condições e PP restaurados.';save();update();return}closeRoom10();if(id==='shop'){openRpg08('shop');return}if(!S.trainer){msg('Brock: primeiro derrote Lia na Trilha Verde.');return}if(S.leader){msg('Brock: parabéns, campeão do Vale dos Ecos!');return}start('rhy',7,'leader')}
function renderRoom10(){if(!room10)return;const canvas=$('interior-canvas'),c=canvas.getContext('2d'),tile=48,id=room10.id,theme=id==='gym'?['#6e7775','#87918c','#b3b9a9','#68615c']:id==='shop'?['#b68c5f','#cda575','#e5c393','#6b5b44']:id==='shelter'?['#6c9691','#85a9a0','#d5d7bf','#4c736e']:['#b7c6bb','#d6dfce','#f5e9d1','#b9655d'];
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
 function sprite(x,y,player){let X=x*48+24,Y=y*48+23;f(X-9,Y+10,18,5,'#42564f66');f(X-9,Y-3,18,14,'#364448');f(X-7,Y-2,14,11,player?'#e2c18b':theme[3]);f(X-8,Y-17,16,15,'#f3c79f');f(X-10,Y-19,20,6,player?'#b54745':'#67594b');f(X-5,Y-10,3,4,'#233d45');f(X+2,Y-10,3,4,'#233d45');f(X-7,Y+10,5,6,'#37434a');f(X+2,Y+10,5,6,'#37434a')}
 sprite(5,1,false);sprite(roomPlayer10.x,roomPlayer10.y,true);
 $('interior-service').disabled=!nearCounter10();$('interior-hint').textContent=nearCounter10()?'Você está diante do balcão. Pressione E para interagir.':'Caminhe até o balcão. Para sair, use o botão ou o tapete da entrada.';
}
$('enter-building').onclick=openRoom10;$('interior-exit').onclick=closeRoom10;$('interior-service').onclick=serviceRoom10;document.querySelectorAll('[data-room-dir]').forEach(b=>b.onclick=()=>stepRoom10(...b.dataset.roomDir.split(',').map(Number)));
window.addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea'))return;const k=e.key.toLowerCase();if(!$('interior').hidden){const d={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]}[k];if(d||k==='e'||k==='escape'){e.preventDefault();e.stopImmediatePropagation();if(d)stepRoom10(...d);else if(k==='e'&&!e.repeat)serviceRoom10();else if(k==='escape')closeRoom10();}}else if(k==='r'&&!e.repeat&&!$('enter-building').hidden){e.preventDefault();openRoom10()}},true);
updateInteriorEntry();
