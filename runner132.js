(function(){
'use strict';
const W=960,H=460,GROUND=355,PLAYER_X=162,PLAYER_W=52,PLAYER_H=48,DURATION=60,GRAVITY=1800,JUMP_SPEED=640;
const MIN_SPEED=270,MAX_SPEED=595;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function speedAt(time){
 const p=clamp(time/DURATION,0,1);
 return MIN_SPEED+(MAX_SPEED-MIN_SPEED)*(.18*p+.82*Math.pow(p,1.17));
}
function gapAt(time,rng){const p=clamp(time/DURATION,0,1);return 1.72-.79*p+rng()*(.35-.20*p);}
function phaseAt(time){return Math.min(4,1+Math.floor(time/15));}
const PHASES=['Primeiros passos','Aceleração','Trilha intensa','Sprint final'];
function makeRun(){
 return {elapsed:0,y:0,vy:0,score:0,distance:0,passed:0,obstacles:[],next:.70,done:false,reason:''};
}
function hop(s){
 if(!s||s.done||s.y>.01||s.vy>0)return false;
 s.vy=JUMP_SPEED;return true;
}
function obstacle(s,rng){
 const stage=phaseAt(s.elapsed),pick=rng();
 const type=stage===1?(pick<.58?'log':'rock'):stage===2?(pick<.37?'log':pick<.73?'rock':'root'):(pick<.28?'log':pick<.52?'rock':pick<.78?'root':'twin');
 // Wider silhouettes only appear as the runner accelerates. Their clearance
 // length decreases in time as the speed rises; the 0.93s minimum spawn gap
 // still leaves a landing window between discrete jumps.
 let w,h;
 if(type==='log'){w=64+Math.round(rng()*18);h=36+Math.round(rng()*8);}
 else if(type==='rock'){w=47+Math.round(rng()*16);h=stage===1?42+Math.round(rng()*8):stage===2?49+Math.round(rng()*15):58+Math.round(rng()*(stage===4?23:14));}
 else if(type==='root'){w=103+Math.round(rng()*19)+Math.max(0,stage-2)*10;h=32+Math.round(rng()*12)+Math.max(0,stage-2)*5;}
 else {w=105+Math.round(rng()*15)+(stage===4?19:10);h=52+Math.round(rng()*12)+(stage===4?7:0);}
 return {x:W+18,w,h,type,passed:false};
}
function stepRun(s,dt,rng){
 const time=Math.min(DURATION,s.elapsed+dt),speed=speedAt(time);
 s.elapsed=time;s.distance+=speed*dt;
 if(s.y>0||s.vy>0){s.y+=s.vy*dt;s.vy-=GRAVITY*dt;if(s.y<=0&&s.vy<0){s.y=0;s.vy=0;}}
 s.next-=dt;if(s.next<=0){s.obstacles.push(obstacle(s,rng));s.next=gapAt(time,rng);}
 for(const o of s.obstacles){
  o.x-=speed*dt;
  // Conservative collision uses the visible main body; foliage and ground
  // shadows are never hazards. The outer ~7px edge is intentionally forgiving.
  if(o.x+7<PLAYER_X+PLAYER_W-7&&o.x+o.w-7>PLAYER_X+7&&s.y+9<o.h&&s.y+PLAYER_H-5>0){
   s.done=true;s.reason='hit';break;
  }
  if(!o.passed&&o.x+o.w<PLAYER_X){o.passed=true;s.passed++;}
 }
 s.obstacles=s.obstacles.filter(o=>o.x+o.w>-20);
 s.score=s.passed;
 if(!s.done&&s.elapsed>=DURATION){s.done=true;s.reason='complete';s.score+=3;}
}
function updateRun(s,dt,rng=Math.random){
 if(s.done)return s;
 let remaining=Math.min(.06,Math.max(0,Number(dt)||0));
 while(remaining>1e-7&&!s.done){const step=Math.min(remaining,1/120,DURATION-s.elapsed);if(step<=0){s.done=true;s.reason='complete';s.score=s.passed+3;break;}stepRun(s,step,rng);remaining-=step;}
 return s;
}
const color={gold:'#efcf9a',light:'#fff4d7',ink:'#0e2736',muted:'#c0d0d0'};
function readyImage(asset,key){
 const img=new Image();try{const url=asset(key);if(url)img.src=url;}catch(_){}
 return img;
}
const available=img=>img&&img.complete&&img.naturalWidth>0;
function drawCover(g,img,x,y,w,h){
 if(!available(img))return false;
 const sc=Math.max(w/img.naturalWidth,h/img.naturalHeight),sw=w/sc,sh=h/sc;
 g.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,x,y,w,h);return true;
}
function sprite(g,img,x,y,w,h,flip=false){
 if(!available(img))return false;
 let sw=img.naturalWidth,sh=img.naturalHeight;
 // Support either a four-frame local sheet or a single transparent cut-out.
 if(sw>=sh*3.4&&sw<=sh*4.2)sw=Math.round(sw/4);
 g.save();if(flip){g.translate(x+w,y);g.scale(-1,1);x=0;y=0;}g.imageSmoothingEnabled=false;
 g.drawImage(img,0,0,sw,sh,x,y,w,h);g.restore();return true;
}
const RATTATA134_BOXES=[[88,57,232,198],[91,57,232,197],[91,65,231,197],[91,70,232,196],[90,65,232,197],[76,102,231,212],[56,115,239,218],[52,96,247,217],[64,95,250,216],[79,94,251,214],[101,95,251,213],[112,96,249,211],[111,97,248,208],[102,96,248,208],[75,119,238,216],[20,125,227,208],[5,94,237,188],[12,101,236,188],[69,66,239,192],[85,73,232,195],[72,69,233,203],[57,66,229,198],[58,70,235,197],[84,38,233,196],[97,44,231,195],[94,73,232,196]];
function drawRattata134(g,img,s,mode,y,bob){
 if(!available(img)||img.naturalWidth!==1280||img.naturalHeight!==1536)return false;
 const elapsed=s?.elapsed||0,jumping=(s?.y||0)>0||(s?.vy||0)>0;
 // Authentic rendered leap poses adapted to the runner's existing jump.
 // Grounded movement cycles the latter part of the leap; atlas stays fixed
 // to the collision lane, not the original animation's root translation.
 const jumpProgress=clamp((JUMP_SPEED-(s?.vy||0))/(2*JUMP_SPEED),0,1);
 const frame=mode!=='running'?0:jumping?5+Math.min(20,Math.floor(jumpProgress*21)):16+Math.floor(elapsed*(19+speedAt(elapsed)/85))%10;
 const [l,t,r,b]=RATTATA134_BOXES[frame],sw=r-l,sh=b-t,scale=.72;
 const w=sw*scale,h=sh*scale;
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(img,(frame%5)*256+l,Math.floor(frame/5)*256+t,sw,sh,PLAYER_X+PLAYER_W+9-w,y-h+bob,w,h);g.restore();
 return true;
}
const GROUND_TOP=302,GROUND_DEPTH=H-GROUND_TOP,TILE_W=W*2;
function seededNoise(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function groundLayer(images){
 if(images.ground||typeof document.createElement!=='function'||!available(images.forest))return images.ground;
 const texture=document.createElement('canvas'),frame=document.createElement('canvas');
 texture.width=TILE_W;texture.height=GROUND_DEPTH;frame.width=W;frame.height=GROUND_DEPTH;
 const tg=texture.getContext('2d'),fg=frame.getContext('2d');if(!tg||!fg)return null;
 const img=images.forest,sy=Math.round(img.naturalHeight*.592),sh=Math.round(img.naturalHeight*.27);
 // Use the actual painted ground in the supplied forest, not flat striping.
 // Mirroring the neighboring tile preserves the edge pixels at both seams.
 tg.drawImage(img,0,sy,img.naturalWidth,sh,0,0,W,GROUND_DEPTH);
 tg.save();tg.translate(W*2,0);tg.scale(-1,1);tg.drawImage(img,0,sy,img.naturalWidth,sh,0,0,W,GROUND_DEPTH);tg.restore();
 // Small hand-painted-style gravel glints and scattered leaf silhouettes.
 // Kept below/behind the collision lane so they cannot look like obstacles.
 const rand=seededNoise(132),tones=['#e3d09a','#acb57c','#607f52','#c1aa76','#515d3b','#d2bc8a'];
 for(let i=0;i<230;i++){
  const x=6+rand()*(TILE_W-12),y=26+rand()*(GROUND_DEPTH-31),w=1+rand()*5,h=.7+rand()*2.4;
  tg.globalAlpha=.22+rand()*.27;tg.fillStyle=tones[Math.floor(rand()*tones.length)];
  tg.beginPath();tg.ellipse(x,y,w,h,rand()*.8,0,Math.PI*2);tg.fill();
 }
 tg.globalAlpha=1;
 return images.ground={texture,frame,fg};
}
function drawGround(g,images,d){
 const layer=groundLayer(images);if(layer){
  const {texture,frame,fg}=layer,offset=Math.floor(d%TILE_W);
  fg.clearRect(0,0,W,GROUND_DEPTH);fg.globalCompositeOperation='source-over';
  const first=Math.min(W,TILE_W-offset);fg.drawImage(texture,offset,0,first,GROUND_DEPTH,0,0,first,GROUND_DEPTH);
  if(first<W)fg.drawImage(texture,0,0,W-first,GROUND_DEPTH,first,0,W-first,GROUND_DEPTH);
  fg.globalCompositeOperation='destination-in';
  const blend=fg.createLinearGradient(0,0,0,GROUND_DEPTH);blend.addColorStop(0,'#0000');blend.addColorStop(.25,'#000');blend.addColorStop(1,'#000');fg.fillStyle=blend;fg.fillRect(0,0,W,GROUND_DEPTH);fg.globalCompositeOperation='source-over';
  g.drawImage(frame,0,GROUND_TOP);
 }else if(!available(images.forest)){
  // Independent fallback, still organic and no repeating geometric stripe.
  const mud=g.createLinearGradient(0,GROUND_TOP,0,H);mud.addColorStop(0,'#69834b');mud.addColorStop(.30,'#a59362');mud.addColorStop(.75,'#887a51');mud.addColorStop(1,'#4b5d3b');g.fillStyle=mud;
  g.beginPath();g.moveTo(0,GROUND_TOP+6);for(let x=0;x<=W;x+=22)g.lineTo(x,GROUND_TOP+Math.sin((x+d)*.032)*4);g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.fill();
  const off=d%64;for(let i=-1;i<18;i++){const rand=seededNoise(i+170),x=i*64-off+rand()*30,y=GROUND+20+rand()*76;
   g.fillStyle=['#d3c28c70','#8d79516e','#475f3270','#bcaa756b'][(i+4)%4];g.beginPath();g.ellipse(x,y,6+rand()*22,3+rand()*6,rand()*.25,0,Math.PI*2);g.fill();}
 }
}
function poly(g,pts,fill,stroke=null,width=1){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}}
function rockArt(g,x,y,w,h,variant=0){
 const stone=g.createLinearGradient(0,y,0,y+h);stone.addColorStop(0,'#c7c9ad');stone.addColorStop(.32,'#8f9a86');stone.addColorStop(.68,'#68776f');stone.addColorStop(1,'#3c514c');
 const pts=[[x,y+h*.94],[x+w*.045,y+h*.48],[x+w*.24,y+h*.15],[x+w*.52,y+h*.015],[x+w*.81,y+h*.14],[x+w*.96,y+h*.46],[x+w,y+h*.91],[x+w*.73,y+h],[x+w*.25,y+h]];
 poly(g,pts,stone,'#293b38',2);
 poly(g,[[x+w*.045,y+h*.48],[x+w*.24,y+h*.15],[x+w*.52,y+h*.015],[x+w*.81,y+h*.14],[x+w*.65,y+h*.33],[x+w*.34,y+h*.37]],'#d1d4b1a8');
 poly(g,[[x+w*.65,y+h*.33],[x+w*.81,y+h*.14],[x+w*.96,y+h*.46],[x+w,y+h*.91],[x+w*.73,y+h],[x+w*.67,y+h*.69]],'#394f4eb8');
 poly(g,[[x+w*.045,y+h*.48],[x+w*.34,y+h*.37],[x+w*.65,y+h*.33],[x+w*.67,y+h*.69],[x+w*.27,y+h*.80]],'#98a18c99');
 g.strokeStyle='#405a518f';g.lineWidth=1.6;g.beginPath();g.moveTo(x+w*.3,y+h*.23);g.lineTo(x+w*.37,y+h*.45);g.lineTo(x+w*.26,y+h*.61);g.lineTo(x+w*.34,y+h*.73);g.stroke();
 g.strokeStyle='#edf0c68b';g.lineWidth=1.1;g.beginPath();g.moveTo(x+w*.23,y+h*.18);g.lineTo(x+w*.52,y+h*.06);g.lineTo(x+w*.73,y+h*.16);g.stroke();
 // Tufts of moss follow the upper facet, visually distinct from the trail.
 g.fillStyle='#728a47';g.beginPath();g.ellipse(x+w*.25,y+h*.22,w*.12,h*.05,-.27,0,Math.PI*2);g.fill();
 g.fillStyle='#b2c36b';g.beginPath();g.ellipse(x+w*.24,y+h*.20,w*.075,h*.026,-.23,0,Math.PI*2);g.fill();
}
function logArt(g,x,y,w,h){
 const wood=g.createLinearGradient(0,y,0,y+h);wood.addColorStop(0,'#b68f58');wood.addColorStop(.28,'#8e693e');wood.addColorStop(.52,'#714f30');wood.addColorStop(.82,'#62452c');wood.addColorStop(1,'#3a3128');
 g.beginPath();g.moveTo(x+6,y+h*.24);g.quadraticCurveTo(x-1,y+h*.55,x+5,y+h*.86);g.quadraticCurveTo(x+w*.30,y+h*1.02,x+w*.85,y+h*.92);g.lineTo(x+w*.94,y+h*.12);g.quadraticCurveTo(x+w*.40,y-h*.02,x+6,y+h*.24);g.closePath();g.fillStyle=wood;g.fill();g.strokeStyle='#46392b';g.lineWidth=2.4;g.stroke();
 // Bark grooves, a knot and a snapped limb outline.
 for(let k=0;k<5;k++){
  const yy=y+9+k*(h-13)/5;g.strokeStyle=k%2?'#403c2b8e':'#e1b97d7d';g.lineWidth=k%2?2:1;g.beginPath();g.moveTo(x+7,yy);g.bezierCurveTo(x+w*.27,yy+3,x+w*.52,yy-4,x+w*.79,yy+1);g.stroke();
 }
 g.fillStyle='#5e442c';g.beginPath();g.ellipse(x+w*.35,y+h*.56,7,4,-.2,0,Math.PI*2);g.fill();g.strokeStyle='#b9955b';g.lineWidth=1;g.stroke();
 const cut=g.createLinearGradient(0,y,0,y+h);cut.addColorStop(0,'#e6c17e');cut.addColorStop(1,'#9e7248');g.fillStyle=cut;g.strokeStyle='#503b2a';g.lineWidth=2.4;g.beginPath();g.ellipse(x+w-10,y+h*.53,11,h*.44,0,0,Math.PI*2);g.fill();g.stroke();
 for(let i=1;i<4;i++){g.strokeStyle=i%2?'#986438':'#e6bd80';g.lineWidth=1.15;g.beginPath();g.ellipse(x+w-10.5,y+h*.53,i*2.3,i*h*.085,0,0,Math.PI*2);g.stroke();}
 g.strokeStyle='#81613a';g.lineWidth=1.3;g.beginPath();g.moveTo(x+w-16,y+h*.37);g.lineTo(x+w-10,y+h*.53);g.lineTo(x+w-5,y+h*.61);g.stroke();
 g.fillStyle='#74864d';g.beginPath();g.ellipse(x+w*.27,y+h*.07,w*.14,3,0,0,Math.PI*2);g.fill();
}
function rootArt(g,x,y,w,h){
 const wood=g.createLinearGradient(0,y,0,y+h);wood.addColorStop(0,'#c1a164');wood.addColorStop(.28,'#9f8049');wood.addColorStop(.55,'#7b5934');wood.addColorStop(1,'#493a29');
 // Gnarled root with split tendrils and a raised twisted section, not a dirt mound.
 g.beginPath();g.moveTo(x+1,y+h*.87);g.bezierCurveTo(x+w*.13,y+h*.82,x+w*.13,y+h*.50,x+w*.22,y+h*.43);g.bezierCurveTo(x+w*.32,y+h*.33,x+w*.29,y+h*.10,x+w*.40,y+h*.08);
 g.bezierCurveTo(x+w*.50,y-h*.035,x+w*.58,y+h*.09,x+w*.62,y+h*.37);g.bezierCurveTo(x+w*.69,y+h*.56,x+w*.80,y+h*.63,x+w*.98,y+h*.72);
 g.quadraticCurveTo(x+w*1.02,y+h*.83,x+w*.92,y+h*.84);g.lineTo(x+w*.76,y+h*.77);g.quadraticCurveTo(x+w*.70,y+h*.79,x+w*.79,y+h*.96);
 g.quadraticCurveTo(x+w*.74,y+h*1.00,x+w*.65,y+h*.96);g.lineTo(x+w*.52,y+h*.81);g.quadraticCurveTo(x+w*.44,y+h*.66,x+w*.35,y+h*.73);
 g.quadraticCurveTo(x+w*.20,y+h*.94,x+w*.06,y+h*.98);g.closePath();g.fillStyle=wood;g.fill();g.strokeStyle='#443b2c';g.lineWidth=2.3;g.stroke();
 // Branch-to-branch bark ridges and the root's characteristic fork.
 g.strokeStyle='#d6b67b';g.lineWidth=1.9;g.beginPath();g.moveTo(x+7,y+h*.86);g.bezierCurveTo(x+w*.29,y+h*.71,x+w*.29,y+h*.095,x+w*.43,y+h*.20);g.bezierCurveTo(x+w*.60,y+h*.24,x+w*.51,y+h*.55,x+w*.69,y+h*.62);g.quadraticCurveTo(x+w*.78,y+h*.68,x+w*.93,y+h*.77);g.stroke();
 g.strokeStyle='#5b4932';g.lineWidth=1.75;g.beginPath();g.moveTo(x+w*.23,y+h*.69);g.bezierCurveTo(x+w*.42,y+h*.49,x+w*.40,y+h*.28,x+w*.49,y+h*.38);g.bezierCurveTo(x+w*.55,y+h*.50,x+w*.56,y+h*.76,x+w*.71,y+h*.91);g.stroke();
 g.strokeStyle='#c0a16e';g.lineWidth=1;g.beginPath();g.moveTo(x+w*.40,y+h*.47);g.quadraticCurveTo(x+w*.54,y+h*.7,x+w*.62,y+h*.74);g.stroke();
 g.strokeStyle='#5e4b37';g.lineWidth=1;g.beginPath();g.moveTo(x+w*.34,y+h*.34);g.quadraticCurveTo(x+w*.32,y+h*.48,x+w*.26,y+h*.5);g.stroke();
 g.fillStyle='#65502d';g.beginPath();g.ellipse(x+w*.46,y+h*.30,5,2.2,.2,0,Math.PI*2);g.fill();
 g.fillStyle='#748849';for(const [tx,ty,ww] of [[.29,.29,4],[.39,.09,8],[.48,.12,5],[.65,.48,6]]){g.beginPath();g.ellipse(x+w*tx,y+h*ty,ww,2.2,-.28,0,Math.PI*2);g.fill();}
 g.fillStyle='#c1cb78';g.beginPath();g.ellipse(x+w*.39,y+h*.07,3.5,1.1,0,0,Math.PI*2);g.fill();
}
function renderObstacle(g,o,stage){
 const x=o.x,y=GROUND-o.h,w=o.w,h=o.h;
 g.fillStyle='#182d258b';g.beginPath();g.ellipse(x+w*.52,GROUND+4,w*.57,6.5,0,0,Math.PI*2);g.fill();
 if(o.type==='log')logArt(g,x,y,w,h);
 else if(o.type==='root')rootArt(g,x,y,w,h);
 else if(o.type==='twin'){rockArt(g,x,y+h*.11,w*.51,h*.89);rockArt(g,x+w*.44,y,w*.56,h);}
 else rockArt(g,x,y,w,h);
 // Compact, readable obstacle nameplates help all four shapes stay distinct.
 // They vanish near the player, so the jump lane remains uncluttered.
 if(x>PLAYER_X+w*.45){
  const label={log:'TRONCO',rock:'ROCHA',root:'RAIZ',twin:'PEDRAS'}[o.type],bw=55;
  g.fillStyle='#132d2abd';g.beginPath();g.roundRect(x+w*.5-bw*.5,y-19,bw,14,5);g.fill();g.fillStyle='#f8e6aa';g.textAlign='center';g.font='700 9px system-ui';g.fillText(label,x+w*.5,y-8);g.textAlign='start';
 }
}
function drawScene(g,s,images,mode){
 const d=s?.distance||0,elapsed=s?.elapsed||0;
 g.clearRect(0,0,W,H);
 if(!drawCover(g,images.forest,0,0,W,H)){
  let sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#416b86');sky.addColorStop(.74,'#a6a98a');sky.addColorStop(1,'#263e32');g.fillStyle=sky;g.fillRect(0,0,W,H);
  g.fillStyle='#35504c';g.beginPath();g.moveTo(0,260);for(let x=0;x<W;x+=100)g.lineTo(x,180+35*Math.sin(x/112));g.lineTo(W,GROUND);g.lineTo(0,GROUND);g.fill();
 }
 const tint=['#10242f0b','#376d6618','#4b456b22','#29506933'][Math.max(0,phaseAt(elapsed)-1)];const shade=g.createLinearGradient(0,0,0,GROUND);shade.addColorStop(0,tint);shade.addColorStop(.8,'#09212e09');shade.addColorStop(1,'#17372d12');g.fillStyle=shade;g.fillRect(0,0,W,GROUND);
 drawGround(g,images,d);
 // Sparse airborne seeds complement the scrolling natural path.
 g.fillStyle='rgba(255,227,161,.56)';for(let i=0;i<11;i++){const x=(i*93+elapsed*9)%W,y=68+(i*69)%210+Math.sin(elapsed+i)*9;g.beginPath();g.arc(x,y,1.5+(i%3)*.3,0,Math.PI*2);g.fill();}
 const stage=phaseAt(elapsed);for(const o of s?.obstacles||[])renderObstacle(g,o,stage);
 const y=GROUND-(s?.y||0),bob=mode==='running'&&s?.y===0?Math.sin(elapsed*23)*2:0;
 g.fillStyle='rgba(6,18,20,.35)';g.beginPath();g.ellipse(PLAYER_X+PLAYER_W/2,GROUND+4,Math.max(9,28-(s?.y||0)*.1),5,0,0,Math.PI*2);g.fill();
 if(!drawRattata134(g,images.rattata3d,s,mode,y,bob)&&!sprite(g,images.rattata,PLAYER_X-21,y-79+bob,96,96,true)){
  g.fillStyle='#a574b8';g.beginPath();g.ellipse(PLAYER_X+27,y-19+bob,27,19,0,0,Math.PI*2);g.fill();g.beginPath();g.arc(PLAYER_X+45,y-32+bob,15,0,Math.PI*2);g.fill();g.fillStyle='#dbc8ed';g.beginPath();g.arc(PLAYER_X+51,y-37+bob,5,0,Math.PI*2);g.fill();
 }
 g.font='700 12px system-ui,sans-serif';g.fillStyle='#f6e4bd';g.textAlign='center';g.fillText('RATTATA',PLAYER_X+PLAYER_W/2,y-111+bob);g.textAlign='start';
 // Top route marker and lightweight progress strip.
 g.fillStyle='#112534d9';g.beginPath();g.roundRect(24,20,252,54,11);g.fill();g.strokeStyle='#d8be7a95';g.lineWidth=1.2;g.stroke();
 g.font='700 13px system-ui,sans-serif';g.fillStyle=color.gold;g.fillText('TRILHA DO BOSQUE',40,42);
 g.font='12px system-ui,sans-serif';g.fillStyle=color.muted;g.fillText('Ritmo '+stage+'/4 · '+PHASES[stage-1],40,61);
 g.fillStyle='#122638c9';g.beginPath();g.roundRect(W-252,21,228,54,10);g.fill();
 g.fillStyle='#c2d2d1';g.font='12px system-ui';g.fillText('Percurso · '+Math.floor(elapsed/DURATION*100)+'%',W-234,41);
 g.fillStyle='#48656a';g.beginPath();g.roundRect(W-234,50,192,7,4);g.fill();
 const progress=Math.max(0,Math.min(1,elapsed/DURATION));if(progress>0){g.fillStyle=color.gold;g.beginPath();g.roundRect(W-234,50,192*progress,7,4);g.fill();}
}
function mount(root,ctx){
 root.innerHTML='<section class="runner132" aria-label="Corrida dos Rattata"><div class="runner-stage132"><canvas width="'+W+'" height="'+H+'" tabindex="0" aria-label="Pista de corrida. Pressione Espaço ou toque para saltar."></canvas><div class="runner-overlay132" role="status"><small>VALE DOS ECOS · BOSQUE</small><h2>Corrida dos Rattata</h2><p>60 segundos, quatro ritmos. Pule troncos, raízes e pedras enquanto a trilha vai ficando mais rápida.</p><button type="button" class="runner-start132">Começar corrida</button></div></div><div class="runner-hud132"><div><strong class="runner-score132">0</strong><small>PONTOS</small></div><div><strong class="runner-time132">60,0 s</strong><small>TEMPO RESTANTE</small></div><button type="button" class="runner-jump132" aria-label="Pular">↑ PULAR</button></div><div class="runner-pace132"><div><small>RITMO DA TRILHA</small><strong class="runner-phase132">1/4 · Primeiros passos</strong></div><div class="runner-pace-track132" aria-hidden="true"><i></i></div><span class="runner-speed132">Início</span></div><p class="runner-tip132">Toque na pista ou pressione <kbd>Espaço</kbd> / <kbd>↑</kbd> para pular. Um pulo por vez. 1 ponto por obstáculo; +3 ao concluir os 60 segundos.</p></section>';
 const canvas=root.querySelector('canvas'),g=canvas.getContext('2d'),overlay=root.querySelector('.runner-overlay132'),startB=root.querySelector('.runner-start132'),jumpB=root.querySelector('.runner-jump132');
 const scoreEl=root.querySelector('.runner-score132'),timeEl=root.querySelector('.runner-time132'),h=overlay.querySelector('h2'),p=overlay.querySelector('p');
 const images={forest:readyImage(ctx.asset,'forest'),rattata:readyImage(ctx.asset,'rattata'),rattata3d:readyImage(ctx.asset,'rattata3d')};
 const phaseEl=root.querySelector('.runner-phase132'),paceEl=root.querySelector('.runner-pace-track132 i'),speedEl=root.querySelector('.runner-speed132');
 let s=makeRun(),mode='ready',raf=null,last=0,ended=false,destroyed=false,reported=-1,lastTenth=-1;
 function draw(){if(g)drawScene(g,s,images,mode);}
 function report(force=false){
  const left=Math.max(0,DURATION-s.elapsed),tenth=Math.ceil(left*10);
  if(!force&&reported===s.score&&lastTenth===tenth)return;
  reported=s.score;lastTenth=tenth;scoreEl.textContent=String(s.score);timeEl.textContent=(tenth/10).toFixed(1).replace('.',',')+' s';
  const stage=phaseAt(s.elapsed),pace=(speedAt(s.elapsed)-MIN_SPEED)/(MAX_SPEED-MIN_SPEED);
  if(phaseEl)phaseEl.textContent=stage+'/4 · '+PHASES[stage-1];if(paceEl?.style)paceEl.style.width=(16+pace*84).toFixed(1)+'%';if(speedEl)speedEl.textContent=stage===4?'Velocidade alta':stage===1?'Ritmo inicial':'Acelerando';
  ctx.update(s.score,timeEl.textContent);
 }
 function finish(){
  if(ended||destroyed)return;ended=true;mode='ended';if(raf!=null)cancelAnimationFrame(raf);raf=null;report(true);
  overlay.hidden=false;h.textContent=s.reason==='complete'?'Percurso concluído!':'Rattata tropeçou!';
  p.textContent=s.reason==='complete'?'Você chegou ao fim da trilha. '+s.score+' pontos · '+s.passed+' obstáculos superados.':'Você fez '+s.score+' pontos e superou '+s.passed+' obstáculo'+(s.passed===1?'':'s')+'. Tente mais uma vez!';
  startB.textContent=ctx.ticketCost?'Jogar novamente · ₽ '+ctx.ticketCost:'Jogar novamente';jumpB.disabled=true;
  ctx.finish(s.score,s.reason==='complete'?'Corrida concluída · '+s.passed+' obstáculos':'Corrida encerrada · '+s.passed+' obstáculos');
 }
 function frame(now){
  if(destroyed||mode!=='running')return;
  const dt=last?Math.min(.04,Math.max(0,(now-last)/1000)):0;last=now;
  updateRun(s,dt);draw();report();
  if(s.done){finish();return;}
  raf=requestAnimationFrame(frame);
 }
 function start(){if(destroyed||mode==='running')return;if(typeof ctx.begin==='function')return ctx.begin(startPaid);return startPaid();}
 function startPaid(){
  if(destroyed||mode==='running')return;
  s=makeRun();mode='running';ended=false;reported=-1;lastTenth=-1;last=0;
  overlay.hidden=true;jumpB.disabled=false;report(true);draw();canvas.focus?.({preventScroll:true});raf=requestAnimationFrame(frame);
 }
 function input(){
  if(mode==='ready'||mode==='ended'){if(typeof ctx.begin!=='function')start();}else hop(s);
 }
 function key(e){
  if(e.key!==' '&&e.code!=='Space'&&e.key!=='ArrowUp')return;
  if(e.repeat||destroyed||!root.isConnected)return;
  if(e.target?.matches?.('input,textarea,select,[contenteditable]'))return;
  // Space on a visible button uses its native click; do not double-start/jump.
  if(e.key===' '&&e.target?.closest?.('button'))return;
  e.preventDefault();input();
 }
 function touch(e){if(e.button!=null&&e.button!==0)return;e.preventDefault();input();}
 function visibility(){last=0;}
 if(ctx.ticketCost)startB.textContent='Começar · ₽ '+ctx.ticketCost;canvas.addEventListener('pointerdown',touch);startB.addEventListener('click',start);jumpB.addEventListener('click',input);
 window.addEventListener('keydown',key);document.addEventListener('visibilitychange',visibility);
 for(const img of [images.forest,images.rattata,images.rattata3d]){img.addEventListener('load',draw);img.addEventListener('error',draw);}
 jumpB.disabled=true;draw();report(true);
 return ()=>{
  if(destroyed)return;destroyed=true;mode='closed';if(raf!=null)cancelAnimationFrame(raf);raf=null;
  canvas.removeEventListener('pointerdown',touch);startB.removeEventListener('click',start);jumpB.removeEventListener('click',input);
  window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',visibility);
  for(const img of [images.forest,images.rattata,images.rattata3d]){img.removeEventListener('load',draw);img.removeEventListener('error',draw);}
 };
}
(window.prototypeGames132||(window.prototypeGames132=[])).push({id:'runner',title:'Corrida dos Rattata',tag:'CORRIDA',desc:'Atravesse o Bosque em 60 segundos. O ritmo acelera, a distância entre obstáculos diminui e a trilha exige mais precisão.',controls:'Toque na pista ou use Espaço / ↑ para pular. A velocidade aumenta gradualmente em quatro ritmos. 60 segundos, 1 ponto por obstáculo e +3 pela conclusão; um impacto encerra a corrida.',art:'forest',mount,
 __core:{makeRun,hop,updateRun,speedAt,gapAt,phaseAt,constants:{W,H,GROUND,PLAYER_X,PLAYER_W,PLAYER_H,DURATION}}});
})();
