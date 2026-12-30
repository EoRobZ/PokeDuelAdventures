// Stadium-derived textures plus original Canvas choreography. No gameplay calls or state writes.
'use strict';
const BattleFX147=(()=>{
 const DATA=FX147_DATA,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,pulse=(q,a,b)=>q>a&&q<b?Math.sin(Math.PI*(q-a)/(b-a)):0,ease=t=>1-(1-clamp(t))**3,tau=Math.PI*2;
 let atlas=null,ready=false,failed=false,loading=false,current=null;
 const tintCache=new Map();
 function preload(){if(ready||loading||failed||typeof Image!=='function')return;loading=true;try{const im=new Image();im.onload=()=>{atlas=im;ready=true;loading=false};im.onerror=()=>{failed=true;loading=false};im.src='assets/fx147/atlas.png';}catch(_){failed=true;loading=false}}
 function available(){return ready&&!failed&&typeof requestAnimationFrame==='function'&&typeof document?.createElement==='function'}
 function tinted(rect,color){const k=rect.join(',')+'|'+color;if(tintCache.has(k))return tintCache.get(k);try{const [x,y,w,h]=rect,cv=document.createElement('canvas');cv.width=w;cv.height=h;const cx=cv.getContext('2d');if(!cx)return null;cx.drawImage(atlas,x,y,w,h,0,0,w,h);cx.globalCompositeOperation='multiply';cx.fillStyle=color;cx.fillRect(0,0,w,h);cx.globalCompositeOperation='destination-in';cx.drawImage(atlas,x,y,w,h,0,0,w,h);if(tintCache.size>=144)tintCache.delete(tintCache.keys().next().value);tintCache.set(k,cv);return cv;}catch(_){return null}}
const strikes=new Set(['punch','elemental-contact','cut','claw','kick','ram','slam','stomp','thrust','dash','jaws','dive','tongue']);

function paint(ctx,m,q,geo){
 function sprite(key,x,y,w,h,t,color,alpha=1,rot=0,mode='lighter'){if(alpha<.01||!atlas)return;const g=DATA.groups[key];if(!g)return;const r=g.frames[Math.floor(Math.max(0,t)*30/Math.max(1,g.period||1))%g.frames.length];if(!r)return;ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=clamp(alpha);ctx.globalCompositeOperation=mode;const im=color?tinted(r,color):null;if(im)ctx.drawImage(im,-w/2,-h/2,w,h);else ctx.drawImage(atlas,...r,-w/2,-h/2,w,h);ctx.restore()}
function halo(x,y,r,c,a){if(a<.005||r<1)return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=clamp(a);let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#0000');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
function line(points,color,width,a=1,mode='source-over'){if(a<.01)return;ctx.save();ctx.globalAlpha=clamp(a);ctx.globalCompositeOperation=mode;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(...points[0]);for(let z of points.slice(1))ctx.lineTo(...z);ctx.stroke();ctx.restore()}
function ellipse(x,y,rx,ry,color,a=1,w=0,rot=0){if(a<.01||rx<=0||ry<=0)return;ctx.save();ctx.globalAlpha=clamp(a);ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,tau);if(w){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}else{ctx.fillStyle=color;ctx.fill()}ctx.restore()}
function poly(x,y,points,color,a=1,rot=0,scale=1,stroke=null){if(a<.01)return;ctx.save();ctx.globalAlpha=clamp(a);ctx.translate(x,y);ctx.rotate(rot);ctx.scale(scale,scale);ctx.beginPath();ctx.moveTo(...points[0]);for(let z of points.slice(1))ctx.lineTo(...z);ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}ctx.restore()}
const star=[[0,-24],[6,-7],[23,-6],[10,4],[14,22],[0,12],[-14,22],[-10,4],[-23,-6],[-6,-7]];
const rock=[[-23,-11],[-8,-29],[20,-23],[31,-3],[16,22],[-17,24],[-30,7]];
function burst(x,y,r,c,l,a,t,n=9,shape='spark'){if(a<.01)return;sprite('1/105/0/0',x,y,r*1.38,r*1.38,t,l,a*.65);halo(x,y,r,c,a*.32);for(let i=0;i<n;i++){let ang=i*tau/n+.35,r0=r*(.3+.5*(1-a)),xx=x+Math.cos(ang)*r0,yy=y+Math.sin(ang)*r0;line([[x+Math.cos(ang)*r*.25,y+Math.sin(ang)*r*.25],[xx,yy]],l,2.8,a*.8,'lighter');sprite(shape,xx,yy,24,24,t+i*.013,c,a*.8,ang)}}
function slash(x,y,r,c,l,a,ang,thick=16){if(a<.01)return;ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.globalAlpha=a;ctx.beginPath();ctx.moveTo(-r*.71,r*.6);ctx.quadraticCurveTo(-r*.25,-r*.92,r*.79,-r*.58);ctx.quadraticCurveTo(-r*.13,-r*.45,-r*.71,r*.6);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=l;ctx.lineWidth=2;ctx.stroke();ctx.restore();sprite('arc',x,y,r*1.7,r*1.7,0,l,a*.5,ang)}
function beam(x,y,X,Y,w,c,l,a){if(a<.01)return;line([[x,y],[X,Y]],c,w,a*.35,'lighter');line([[x,y],[X,Y]],c,w*.55,a*.78,'lighter');line([[x,y],[X,Y]],l,Math.max(2,w*.16),a,'lighter')}
function zig(x,y,X,Y,w,c,l,a,phase,branches=0){let ps=[[x,y]];let dx=X-x,dy=Y-y,len=Math.max(1,Math.hypot(dx,dy));for(let i=1;i<9;i++){let f=i/9,j=Math.sin(i*2.44+phase*18)*20;ps.push([mix(x,X,f)-dy/len*j,mix(y,Y,f)+dx/len*j])}ps.push([X,Y]);line(ps,c,w,a*.45,'lighter');line(ps,l,w*.28,a,'lighter');for(let i=1;i<=branches;i++){let k=ps[i*2],ang=phase*3+i*1.7;line([k,[k[0]+40*Math.cos(ang),k[1]+40*Math.sin(ang)],[k[0]+64*Math.cos(ang+.3),k[1]+64*Math.sin(ang+.3)]],l,2.3,a*.8,'lighter')}}


 const t=q*m.duration,d=geo.direction,a=geo.source.x,b=geo.target.x,ax=a+d*geo.source.offset,ay=geo.source.y,bx=b-d*geo.target.offset,by=geo.target.y,fy=geo.target.ground,
 c=DATA.colors[m.type]?.[0]||DATA.colors.N[0],l=DATA.colors[m.type]?.[1]||DATA.colors.N[1],v=m.variant,style=m.style,s=m.size,k=m.strength,n=m.count,
 imp=pulse(q,.48,.92),pre=pulse(q,.015,.32),act=pulse(q,.16,.76),u=clamp((q-.17)/.54),targetSelf=geo.self,tx=targetSelf?a:bx,ty=targetSelf?ay:by;
 let lunge=0,hop=0,rot=0;
 if(!targetSelf&&strikes.has(style)&&!['tongue','cut','claw'].includes(style)){
   let p=clamp((q-.10)/.60), travel=Math.max(0,Math.abs(b-a)-Math.max(geo.target.width*.47+geo.source.width*.3,90))*d;
   lunge=travel*pulse(p,0,1);if(style==='dash')lunge=travel*pulse(p,0,.86);
   if(style==='dive')hop=120*pulse(p,0,1);if(style==='kick')hop=(v==='high'?85:v==='low'?8:35)*pulse(p,0,1);if(style==='slam'||style==='stomp')hop=66*pulse(p,0,1);
 }
 if(!targetSelf&&(style==='cut'||style==='claw'))lunge=(b-a-d*Math.min(130,Math.abs(b-a)*.4))*pulse(q,.11,.70)*.75;
 if(style==='splash')hop=46*Math.abs(Math.sin(q*n*Math.PI))*act;
 if(style==='aura'&&v==='agility')lunge=d*40*Math.sin(q*30)*act;
 // Use the approved visual choreography with actual sprite coordinates.
 const mirror=d<0;
 const fly=(p,arc=0)=>[mix(ax,bx,ease(p)),mix(ay,by,p)-Math.sin(p*Math.PI)*arc];
 const sparkAt=(x,y,alpha=1,r=35)=>sprite('spark',x,y,r,r,t,c,alpha);
 if(style==='punch'||style==='kick'||style==='ram'||style==='slam'||style==='stomp'||style==='thrust'||style==='dash'||style==='elemental-contact'){
  if(style==='dash'||style==='ram'){for(let j=1;j<=4;j++){const f=j/5;line([[a+lunge-d*(28+j*20),ay-25+j*17],[a+lunge-d*(70+j*25),ay-22+j*17]],l,3+j*.4,act*.7*f,'lighter');if(v==='spark')sprite('electric',a+lunge-d*j*34,ay,50,50,t,c,act*.4)}}
  if(style==='elemental-contact'){let g=v==='fire'?'fire':v==='ice'?'ice':v==='electric'?'electric':v==='outrage'?'fireball':'punch';sprite(g,a+lunge+d*48,ay-15,95*s,95*s,t,c,act,.2*d);halo(a+lunge+d*48,ay-15,72*s,c,act*.3)}
  for(let i=0;i<n;i++){let h=.31+i*.35/Math.max(1,n),e=pulse(q,h,h+.34),sy=by+(i%2?22:-12);if(e<=0)continue;let xx=bx+(i%2?11:-6)*d;if(style==='thrust'){line([[xx-d*105,sy],[xx,sy]],l,6*s,e,'lighter');poly(xx,sy,[[24,0],[-34,-8],[-34,8]],c,e,mirror?Math.PI:0,s)}if(style==='kick'){slash(xx,sy+(v==='low'?58:0),62*s,c,l,e,(v==='spin'?q*8:i%2?1.1:-.9)*d)}if(style==='slam'||style==='stomp'){ellipse(xx,fy,100*s*(1-e*.2),18*s,c,e*.8,5);sprite('112/104/0/0',xx,fy-20,120*s,72*s,t,'#c89f6b',e*.42,0,'source-over')}
   burst(xx,sy,90*s*k,c,l,e,t,5+i%3,style==='elemental-contact'&&v==='electric'?'electric':style==='elemental-contact'&&v==='fire'?'fireball':'spark');}
  if(v==='recoil')halo(a+lunge,ay,86,c,pulse(q,.55,.87)*.3);
 }else if(style==='cut'||style==='claw'||style==='windblade'){
   for(let i=0;i<n;i++){let h=.19+i*.31/Math.max(1,n),e=pulse(q,h,h+.60),f=clamp((q-h)/.42),xx=style==='windblade'?mix(ax,bx,f):style==='claw'?bx+(i-1)*20:bx,yy=style==='windblade'?mix(ay,by,f)-Math.sin(f*Math.PI)*45:by+(i%3-1)*23,ang=(v==='vertical'||v==='brick'?1.4:v==='guillotine'?i*Math.PI+1.3:v==='cross'||v==='x'?(i?-.77:.77):v==='night'?-.55:v==='wings'?i?1.3:-1.3:(i%2?-.52:.42));slash(xx,yy,80*s,c,l,e,ang*d);if(style==='claw')line([[xx-30,yy-43],[xx+22,yy+33]],l,4,e,'lighter')}
   burst(bx,by,80*s,c,l,imp*.6,t,6);
 }else if(style==='jaws'){
  let e=pulse(q,.23,.82),gap=56*(1-e)+12,teeth=[[-54,-15],[-31,-15],[-24,12],[-9,-11],[3,15],[18,-11],[32,12],[40,-15],[54,-15],[54,-27],[-54,-27]];
  for(let sign of [-1,1]){ctx.save();ctx.translate(bx,by+sign*gap);ctx.scale(1,-sign);poly(0,0,teeth,v==='bug'?'#c9e38d':l,e,0,s,c);ctx.restore()}if(v.startsWith('clamp')){ellipse(bx,by,75*s,45*s,c,e*.65,7)}burst(bx,by,72*s,c,l,imp*.65,t,5);
 }else if(style==='tongue'){
   let f=pulse(q,.10,.78),X=mix(ax,bx,f);ctx.save();ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo(mix(ax,X,.5),ay+37,X,by);ctx.strokeStyle='#e97b92';ctx.lineWidth=20*s;ctx.lineCap='round';ctx.globalAlpha=f;ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle='#ffc3ce';ctx.stroke();ctx.restore();burst(bx,by,45*s,c,l,imp*.5,t,4)
 }else if(style==='stream'||style==='embers'){
  let g=v==='flame'||v==='embers'||v==='wisp'?'fire':v==='dragon'?'fireball':'water',accent=v==='dragon'?'#a36af1':c;halo(ax,ay,50*s,accent,pre*.5);
  for(let i=0;i<n;i++){let h=.12+i*.33/Math.max(n,1),f=(q-h)/.45;if(f<=0||f>=1)continue;let e=pulse(f,0,1),[xx,yy]=fly(f,v==='wisp'?80:style==='embers'?32:5);yy+=Math.sin(i*2.4+f*8)*(v==='hydro'?22:style==='embers'?18:8);let sz=(v==='hydro'?56:style==='embers'?32:42)*s;let ang=Math.atan2(by-ay,bx-ax);sprite(g,xx,yy,sz,sz*(g==='fire'?1.5:1),t+i*.03,accent,e*.92,g==='fire'?ang+Math.PI/2:ang);if(g==='water')sprite('spray',xx-d*10,yy+8,sz,sz,t+i*.01,l,e*.8,ang)}
  if(style==='stream'&&g==='water'){let f=clamp((q-.1)/.34);beam(ax,ay,mix(ax,bx,f),mix(ay,by,f),25*s*(v==='hydro'?1.6:.7),c,l,act*.68)}burst(bx,by,98*s,c,l,imp*.7,t,8,g==='fire'?'fireball':'splash');
 }else if(style==='beam'){
  let charge=pulse(q,.025,.38),launch=clamp((q-.23)/.22);halo(ax,ay,90*s,c,charge*.7);sprite(v==='ice'?'ice':'fireball',ax,ay,75*s,75*s,t,l,charge);let endx=mix(ax,bx,launch),endy=mix(ay,by,launch),a0=pulse(q,.23,.76);beam(ax,ay,endx,endy,33*s*k,c,l,a0);
  for(let i=0;i<n;i++){let f=(q-(.22+i*.018))/.36;if(f>0&&f<1){let [xx,yy]=fly(f,0);yy+=Math.sin(i*2.1+f*9)*12*s;let col=v==='aurora'?['#8af5f4','#e0a3ff','#9aff99'][i%3]:v==='solar'?'#ffff91':c;sprite(v==='ice'?'ice':v==='aurora'?'spark':'fireball',xx,yy,38*s,38*s,t,col,pulse(f,0,1)*.8)}}
  if(v==='aurora'||v==='psybeam'||v==='psychic'){for(let i=0;i<4;i++)ellipse(mix(ax,endx,(i+1)/5),mix(ay,endy,(i+1)/5),12*s,37*s,['#d9b4ff','#b7faff','#efb6e6'][i%3],a0*.86,4)}burst(bx,by,115*s,c,l,imp*.9,t,10,v==='ice'?'ice':'spark');
 }else if(style==='lightning'){
  let e=pulse(q,.14,.77);if(v==='vertical'){for(let i=0;i<n;i++){let X=bx+(i-1)*45*s;zig(X-20,Math.max(4,by-260),X,by,16*s,c,l,e,t+i*.12,2);sprite('lightning',X,by-115,72*s,240*s,t+i*.03,c,e)}}else{zig(ax,ay,bx,by,13*s,c,l,e,t,v==='small'?1:3);let count=v==='small'?2:5;for(let i=0;i<count;i++){let f=(i+.5)/count;let x=mix(ax,bx,f),y=mix(ay,by,f);sprite('lightning',x,y,42*s,Math.abs(bx-ax)/count+16,t+i*.03,c,e*.8,-d*Math.PI/2)}}sprite('electric',bx,by,120*s,120*s,t,l,imp);burst(bx,by,105*s,c,l,imp*.6,t,8,'electric');
 }else if(style==='wave'){
  let f=clamp((q-.12)/.60),xx=mix(ax-100*d,bx,f),y=fy-35;ctx.save();ctx.translate(xx,y);ctx.scale(d,1);ctx.globalAlpha=act;let gr=ctx.createLinearGradient(0,-150*s,0,40);gr.addColorStop(0,l);gr.addColorStop(.35,c);gr.addColorStop(1,'#225ea0');ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(-130*s,35);ctx.quadraticCurveTo(-75*s,-145*s,0,-125*s);ctx.quadraticCurveTo(86*s,-161*s,113*s,-66*s);ctx.quadraticCurveTo(45*s,-95*s,72*s,35);ctx.closePath();ctx.fill();ctx.strokeStyle=l;ctx.lineWidth=6;ctx.stroke();ctx.restore();for(let i=0;i<12;i++)sprite('spray',xx+d*Math.sin(i)*92*s,y-20-Math.abs(Math.cos(i))*78*s,42,42,t+i*.04,l,act*.7,i);burst(bx,by,100*s,c,l,imp*.8,t,9,'splash')
 }else if(style==='bubbles'){
  for(let i=0;i<n;i++){let f=(q-(.08+i*.035))/.56;if(f<=0||f>=1)continue;let [xx,yy]=fly(f,20+15*(i%3)),r=(15+5*(i%3))*s;ellipse(xx,yy,r,r,c,pulse(f,0,1)*.4);ellipse(xx,yy,r,r,l,pulse(f,0,1)*.8,2);ellipse(xx-r*.28,yy-r*.3,r*.22,r*.22,'#fff',.7*pulse(f,0,1));sprite('water',xx,yy,r*1.2,r*1.2,t,l,pulse(f,0,1)*.45)}burst(bx,by,83*s,c,l,imp*.7,t,9,'splash')
 }else if(style==='cyclone'||style==='weather'){
  let xx=style==='weather'?bx:mix(ax,bx,u),yy=style==='weather'?by:by-22,fl=v==='fire'||v==='wheel';let alpha=pulse(q,.13,.86);
  if(v==='wheel'){let x=mix(ax,bx,u);for(let i=0;i<12;i++){let ang=i*tau/12+q*17;let r=68*s;sprite('fire',x+Math.cos(ang)*r,yy+Math.sin(ang)*r,38*s,62*s,t+i*.03,c,alpha,ang+Math.PI/2)}ellipse(x,yy,58*s,58*s,l,alpha,.9+7*s)}else{for(let i=0;i<n*2;i++){let phi=i*1.9+q*18,r=(35+(i%4)*20)*s,X=xx+Math.cos(phi)*r,Y=yy-68+(i%7)*25+Math.sin(phi)*14;let g=fl?'fire':style==='weather'?'ice':'25/15/0/0';sprite(g,X,Y,36*s,fl?62*s:36*s,t+i*.02,fl?c:l,alpha*.9,phi);if(style==='weather')line([[X-d*55,Y-13],[X,Y]],l,2,alpha*.75,'lighter')}for(let j=0;j<3;j++)ellipse(xx,yy-80+j*38,56*s+j*20,13*s+j*3,c,alpha*.75,5,q*.7)}burst(bx,by,92*s,c,l,imp*.55,t,8,fl?'fireball':'ice');
 }else if(style==='vine'||style==='bind'){
  let e=pulse(q,.10,.86),f=clamp((q-.12)/.29);for(let i=0;i<n;i++){let ps=[];for(let j=0;j<19;j++){let u=j/18;ps.push([mix(ax,mix(ax,bx,f),u),mix(ay,by,u)+Math.sin(u*10+i*2+q*13)*24*s])}line(ps,v==='coils'||v==='wrap'?'#b4a064':'#377b29',13*s,e);line(ps,l,3*s,e);if(style==='bind')ellipse(bx,by+(i-1)*20,69*s,19*s,c,e,7,.17*i)}if(style==='vine')for(let j=0;j<6;j++)sprite('leaf',mix(ax,bx,j/6),ay+Math.sin(j*2)*18,28,28,t,null,e*.6,j,'source-over');burst(bx,by,65*s,c,l,imp*.5,t,5)
 }else if(style==='leaves'||style==='needles'||style==='stars'){
   for(let i=0;i<n;i++){let f=(q-(.10+i*.035))/.55;if(f<=0||f>=1)continue;let [xx,yy]=fly(f,style==='leaves'?28+i%3*35:style==='stars'?24+i%4*20:5),e=pulse(f,0,1);if(style==='leaves')sprite('leaf',xx,yy,42*s,42*s,t,null,e,f*9+i,'source-over');else if(style==='stars'){poly(xx,yy,star,l,e,f*5+i,s,c);sprite('ice',xx,yy,55*s,55*s,t,c,e*.65)}else{poly(xx,yy,[[32,0],[-20,-5],[-11,0],[-20,5]],l,e,mirror?Math.PI:0,s,c);sprite('99/88/0/0',xx,yy,35*s,12*s,t,c,e,.0)} }burst(bx,by,89*s,c,l,imp*.75,t,9,style==='leaves'?'arc':'spark');
 }else if(style==='glob'||style==='orb'||style==='tri'){
  halo(ax,ay,66*s,c,pre*.5);for(let i=0;i<n;i++){let f=(q-(.12+i*.09/Math.max(1,n)))/.58;if(f<=0||f>=1)continue;let [xx,yy]=fly(f,style==='glob'?45+i%3*12:style==='tri'?50-i*40:0),e=pulse(f,0,1),r=(style==='orb'?35:style==='tri'?26:22)*s,cc=style==='tri'?['#f7a034','#90dcff','#ffe54d'][i%3]:c;
   if(v==='shadow'||v==='shade'){ellipse(xx,yy,r,r,'#151025',e);ellipse(xx,yy,r+4,r+4,c,e,4);sprite('punch',xx,yy,r*2.4,r*2.4,t,c,e,.4)}else{halo(xx,yy,r*2,cc,e*.42);ellipse(xx,yy,r,r,cc,e*.85);sprite(v==='zap'?'electric':v==='moon'?'ice':'water',xx,yy,r*2,r*2,t,l,e*.68);if(v==='moon')ellipse(xx,yy,r*.74,r*.74,l,e*.9,3)}for(let j=1;j<=4;j++)sprite('splash',xx-d*j*16,yy+Math.sin(j)*10,r*.65,r*.65,t+j*.03,cc,e*(1-j/5));}
  burst(bx,by,105*s,c,l,imp*.85,t,10,style==='glob'?'splash':v==='zap'?'electric':'spark');
 }else if(style==='psychic'||style==='rings'||style==='sound'){
  let alpha=pulse(q,.1,.84);for(let i=0;i<n;i++){let f=(q-(.10+i*.06))/.56;if(f<0||f>1)continue;let e=pulse(f,0,1),xx=mix(ax,bx,f),yy=mix(ay,by,f),r=(23+(v==='hypnosis'?50:35)*f)*s;ellipse(xx,yy,r*(style==='sound'?.48:1),r,c,e*.85,5,style==='psychic'?Math.sin(i)*.8:0);ellipse(xx,yy,r*.8,r*.8,l,e*.58,2);if(style==='psychic')sprite('95/120/0/0',xx,yy,52*s,52*s,t,l,e*.42,i)}if(v==='future'){let p=pulse(q,.5,.91);ellipse(bx,by,112*s,62*s,c,p,5,.65);ellipse(bx,by,112*s,62*s,l,p,4,-.65)}if(v==='hypnosis')sprite('0/18/0/0',bx,by-45,46,46,t,l,imp);if(v==='wave')sprite('electric',bx,by,89,89,t,c,imp);halo(bx,by,110*s,c,alpha*.25);
 }else if(style==='powder'||style==='notes'||style==='hearts'){
  for(let i=0;i<n;i++){let f=(q-(.07+i*.03))/.72;if(f<=0||f>=1)continue;let [xx,yy]=fly(f,24+i%4*26),e=pulse(f,0,1),g=style==='notes'?(v==='yawn'?'0/18/0/0':i%2?'17/162/0/0':'17/160/0/0'):style==='hearts'?'28/121/0/0':v==='smoke'||v==='smog'?'112/104/0/0':'58/302/0/0';yy+=Math.sin(i*2.4+f*5)*13;let sz=(style==='powder'?54:40)*s;sprite(g,xx,yy,sz,sz,t+i*.045,style==='hearts'?null:v==='smoke'?'#87949e':l,e*.93,Math.sin(i)*.25,style==='hearts'||v==='smoke'?'source-over':'lighter');if(style==='powder')ellipse(xx,yy,4*s,4*s,c,e*.8)}if(style==='hearts'&&v==='drainkiss')sprite('28/121/0/0',mix(bx,ax,clamp((q-.55)/.35)),by-24,60,60,t,null,imp,0,'source-over');halo(bx,by,95*s,c,imp*.4);
 }else if(style==='rocks'||style==='quake'){
  if(style==='quake'){let e=pulse(q,.18,.89),r=120*s*u;for(let i=0;i<5;i++){let xx=mix(ax,bx,(i+1)/6),y=fy+(i%2?8:-6);line([[xx-75,y],[xx-42,y-10],[xx-10,y+16],[xx+34,y-9],[xx+78,y+10]],'#53372f',7,e);line([[xx-75,y],[xx-42,y-10],[xx-10,y+16],[xx+34,y-9],[xx+78,y+10]],l,2,e*.7)}ellipse(bx,fy,60+r,16+r*.17,c,e,6);}
  for(let i=0;i<n;i++){let f=(q-(.13+i*.047))/.60;if(f<=0||f>=1)continue;let e=pulse(f,0,1),xx,yy;if(v==='slide'||v==='tomb'||v==='edge'||style==='quake'){xx=bx+(i-(n-1)/2)*30*s;yy=v==='slide'||v==='tomb'?mix(Math.max(8,by-210),fy,f):fy-Math.sin(f*Math.PI)*(v==='edge'?151:95)*s}else{[xx,yy]=fly(f,v==='ancient'?72:88);if(v==='boomerang'&&i===1)[xx,yy]=[mix(bx,ax,f),mix(by,ay,f)-Math.sin(f*Math.PI)*60]}
    if(v==='bone'||v==='boomerang'){ctx.save();ctx.translate(xx,yy);ctx.rotate(f*tau);ellipse(0,0,34*s,8*s,l,e);ellipse(-29*s,0,10*s,12*s,l,e);ellipse(29*s,0,10*s,12*s,l,e);ctx.restore()}else if(v==='edge'||v==='earthpower'){poly(xx,yy,[[0,-47],[-19,12],[0,25],[20,12]],c,e,0,s,l)}else{poly(xx,yy,rock,c,e,f*3+i,s*(v==='slide'?.72:1),l);line([[xx-12*s,yy-15*s],[xx+12*s,yy-8*s],[xx-3*s,yy+14*s]],'#6d5842',3,e)}sprite('112/104/0/0',xx,yy+18,55*s,44*s,t,'#bfa384',e*.45,0,'source-over')}
  burst(bx,style==='quake'?fy-28:by,96*s,c,l,imp*.75,t,7,'splash')
 }else if(style==='drain'){
  let e=pulse(q,.22,.89);ellipse(bx,by,62*s,64*s,c,e,5);for(let i=0;i<n;i++){let f=(q-(.20+i*.03))/.53;if(f<=0||f>=1)continue;let xx=mix(bx,ax,f),yy=mix(by,ay,f)-Math.sin(f*Math.PI)*36+Math.sin(i*2.8)*13;sprite('leaf',xx,yy,27*s,27*s,t,null,pulse(f,0,1),i+q*5,'source-over');halo(xx,yy,30*s,c,pulse(f,0,1)*.5)}halo(a,ay,100*s,c,imp*.6);for(let i=0;i<4;i++)poly(a+(i-1.5)*25,ay-imp*46,star,l,imp,.25*i,.5)
 }else if(style==='heal'||style==='aura'||style==='shield'||style==='transform'||style==='gesture'){
  let e=pulse(q,.12,.89);if(style==='shield'){for(let i=0;i<n;i++){let xx=a+d*(25+i*18),yy=ay;poly(xx,yy,[[0,-65],[48,-39],[43,29],[0,65],[-43,29],[-48,-39]],c,e*.36,0,s,l);ellipse(xx,yy,54*s,70*s,l,e*.8,4);if(v==='reflect')line([[xx-30,yy+30],[xx+30,yy-30]],l,5,e,'lighter')}if(v==='acid')sprite('112/104/0/0',a,ay,146,146,t,c,e*.54)}else if(style==='heal'){let cc='#72dd9c',ll='#d7ffcf';halo(a,ay,118*s,cc,e*.6);ellipse(a,fy,75*s,19*s,ll,e,5);for(let i=0;i<n;i++){let f=(q-.11-i*.06)/.63;if(f<0||f>1)continue;let X=a+Math.sin(i*2.4)*65*s,Y=fy-f*138*s,alpha=pulse(f,0,1);if(v==='egg'&&i===0)ellipse(a,ay-40,22*s,30*s,'#fff2d3',alpha);line([[X-11,Y],[X+11,Y]],ll,6,alpha);line([[X,Y-11],[X,Y+11]],ll,6,alpha);sprite('17/160/0/0',X,Y,22,22,t,ll,alpha*.5)}
   }else if(style==='transform'){halo(a,ay,136*s,l,e*.6);for(let i=0;i<6;i++)ellipse(a,ay,36+i*12,48+i*9,c,e*.65,2,q*2+i*.2);if(q>.46){halo(a,ay,104*s,l,pulse(q,.46,1)*.38)}}
   else if(style==='gesture'){let X=v==='tail'?a:bx;for(let i=0;i<n;i++)ellipse(X,by-15+i*12,55*s+i*16,34*s,c,e*.75,3,i*.3);if(v==='scary'){poly(bx,by-35,[[-30,-12],[-7,-4],[-3,8],[-27,8]],'#ff6272',e,.1,s);poly(bx,by-35,[[30,-12],[7,-4],[3,8],[27,8]],'#ff6272',e,-.1,s)}else slash(a,ay+40,80*s,c,l,e,d*.7)}
   else{halo(a,ay,110*s,c,e*.4);ellipse(a,fy,62*s,22*s,l,e,4);for(let i=0;i<n;i++){let f=(q-.10-i*.04)/.6;if(f<0||f>1)continue;let X=a+Math.sin(i*2.5+q*4)*55*s,Y=fy-f*140*s,alpha=pulse(f,0,1);if(v==='swords')poly(X,Y,[[0,-34],[8,5],[20,10],[4,15],[4,30],[-4,30],[-4,15],[-20,10],[-8,5]],l,alpha,.65*i,s,c);else if(v==='curl')ellipse(X,Y,46*s,30*s,c,alpha,5);else if(v==='agility')line([[X-d*65,Y],[X,Y]],l,4,alpha,'lighter');else if(v==='calm')ellipse(a,ay,65*s+i*18,39*s+i*12,l,e*.7,3,q*3+i*.6);else poly(X,Y,[[0,-25],[14,-5],[5,-5],[5,20],[-5,20],[-5,-5],[-14,-5]],l,alpha,0,s,c)}}
 }else if(style==='blast'){
  let e=pulse(q,.28,.92),X=v==='explosion'?a:bx,Y=v==='explosion'?ay:by;halo(X,Y,210*s,c,e*.7);if(v==='firestar'){poly(X,Y,star,c,e,0,4.9*s,l);poly(X,Y,star,l,e*.8,.2,2.8*s)}for(let i=0;i<n;i++){let ang=i*tau/n,r=(34+170*clamp((q-.28)/.64))*s;sprite(v==='firestar'?'fire':'fireball',X+Math.cos(ang)*r,Y+Math.sin(ang)*r,70*s,70*s,t+i*.04,c,e*.9,ang)}ellipse(X,Y,(42+145*u)*s,(42+145*u)*s,l,e*.75,6);if(v==='explosion')burst(bx,by,95*s,c,l,imp*.8,t,8);else burst(X,Y,110*s,c,l,e*.7,t,8)
 }else if(style==='dive'){
   for(let i=0;i<6;i++){let f=(i+1)/7;line([[a+lunge-d*18*i,ay-hop+i*8],[a+lunge-d*30*i,ay-hop+20+i*9]],l,3,act*(1-f),'lighter')}slash(bx,by,94*s,c,l,imp,-d*.72);burst(bx,by,100*s,c,l,imp*.8,t,10)
 }else if(style==='shadow'){
  let e=pulse(q,.16,.88);halo(bx,by,90*s,c,e*.4);for(let i=0;i<n;i++)ellipse(bx,by,65*s+i*12,55*s+i*12,'#211532',e*.45);sprite('punch',bx,by,142*s,142*s,t,c,e);burst(bx,by,85*s,c,l,imp*.65,t,7)
 }else if(style==='splash'){for(let i=0;i<7;i++){let e=pulse(q,.12+i*.04,.70+i*.025);sprite('splash',a+Math.cos(i)*35,fy-8-Math.sin(q*Math.PI)*40,38,38,t,l,e*.8)}}

 // Lightweight accents from the source material where the texture is visually suitable.
 if(!targetSelf&&m.mode!=='vetorial'&&imp>.02&&['punch','ram','thrust','kick','stomp','slam'].includes(style))sprite('1/7/0/0',bx,by,75*s,75*s,t,l,imp*.8);

 return {dx:lunge,dy:-hop,hit:targetSelf?0:d*imp*5*Math.sin(q*85)};
}
 function reduced(){try{return typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches}catch(_){return false}}
 function stop(fallback=false){const rec=current;if(!rec)return;current=null;if(rec.raf!=null&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(rec.raf);try{rec.ctx.setTransform(1,0,0,1,0,0);rec.ctx.clearRect(0,0,rec.canvas.width,rec.canvas.height)}catch(_){}for(const item of rec.motions){try{if(item.el.style.getPropertyValue('translate')===item.last){if(item.before)item.el.style.setProperty('translate',item.before,item.priority);else item.el.style.removeProperty('translate')}}catch(_){}}if(fallback){try{rec.overlay.classList.remove('fx147-ready');rec.canvas.remove()}catch(_){}}}
 function mount(overlay,stage,f,a,b,valid){
  preload();const recipe=DATA.rows[f?.moveId];if(!available()||!recipe||!overlay||!stage||!a||!b||reduced()||(!f.tactical&&f.m===0)||document.hidden===true)return false;
  if(current?.overlay===overlay)return true;
  // One overlay, one RAF loop; the combat engine remains the sole authority over turn timing.
  stop(false);let cv,ctx,rec;
  try{
   const box=stage.getBoundingClientRect(),w=box.width,h=box.height;if(w<80||h<80)return false;
   const speed=Math.max(1,Math.min(3,Number(f.speed)||1)),duration=Math.min(Math.round(610/speed),Math.max(0,Number(f.until)-Date.now()));if(duration<80)return false;
   const small=w<650,mobile=small||h<290,ratio=Math.min(mobile?1.15:1.5,Math.max(1,Number(globalThis.devicePixelRatio)||1),Math.sqrt(1050000/(w*h)));
   const scale=Math.min(1.35,w/1000,h/465);if(scale<=0)return false;
   const pt=(p)=>({x:p.x/scale,y:p.y/scale,ground:(p.y+p.h*.46)/scale,width:p.w/scale,offset:Math.max(9,Math.min(48,p.w*.21/scale))});
   const geo={source:pt(a),target:pt(b),direction:f.source==='enemy'?-1:1,self:f.source===f.target};
   // Tiny sprites may have an unusual bounding rectangle; never draw outside a plausible arena.
   for(const v of [geo.source.x,geo.source.y,geo.target.x,geo.target.y])if(!Number.isFinite(v))return false;
   cv=document.createElement('canvas');cv.className='battle-canvas147';cv.setAttribute('aria-hidden','true');cv.width=Math.max(1,Math.round(w*ratio));cv.height=Math.max(1,Math.round(h*ratio));ctx=cv.getContext('2d',{alpha:true,desynchronized:true});if(!ctx)return false;
   const m={...recipe,type:DATA.colors[f.type]?f.type:recipe.type};if(f.tactical&&f.heal)m.style='heal';
   let motions=[];for(const p of a===b?[a]:[a,b]){const el=p.sprite||p.actor;if(el?.style?.setProperty&&el.style.getPropertyValue&&!motions.some(o=>o.el===el))motions.push({el,before:el.style.getPropertyValue('translate'),priority:el.style.getPropertyPriority?.('translate')||'',last:''})}
   const first=Date.now(),frac=scale*ratio,frameMs=mobile?1000/30:1000/48;
   rec={overlay,canvas:cv,ctx,motions,raf:null,start:first,drawn:0};current=rec;
   const setMotion=(idx,x,y)=>{const o=motions[idx];if(!o)return;const dx=Math.max(-w*.72,Math.min(w*.72,x*scale)),dy=Math.max(-h*.36,Math.min(h*.36,y*scale));o.last=dx.toFixed(1)+'px '+dy.toFixed(1)+'px';o.el.style.setProperty('translate',o.last);o.last=o.el.style.getPropertyValue('translate')};
   const draw=(q)=>{ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(frac,0,0,frac,0,0);const motion=paint(ctx,m,q,geo);if(!geo.self){setMotion(0,motion.dx,motion.dy);setMotion(1,motion.hit,0)}else setMotion(0,motion.dx,motion.dy);};
   const tick=()=>{
    if(current!==rec)return;
    if(overlay.isConnected===false||document.hidden===true||reduced()||!valid?.()){stop(false);return}
    let now=Date.now(),q=clamp((now-first)/duration);if(q>=1){stop(false);return}
    if(now-rec.drawn>=frameMs){try{draw(q);rec.drawn=now}catch(_){stop(true);return}}
    rec.raf=requestAnimationFrame(tick);
   };
   // Test the canvas before suppressing the SVG. Failed render keeps the legacy visual path.
   draw(0);overlay.appendChild(cv);overlay.classList.add('fx147-ready');rec.raf=requestAnimationFrame(tick);return true;
  }catch(_){if(rec&&current===rec)stop(true);else try{cv?.remove()}catch(__){}return false}
 }
 if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(false)});
 // Single local atlas request; old devices and missing asset use the preceding SVG engine.
 try{if(!reduced()&&typeof state!=='undefined'&&!state.polish30?.reduced&&state.presentation33?.moveFx!==false&&state.visual45?.mode!=='economy')preload()}catch(_){}
 return Object.freeze({mount,preload,stop,available,recipes:DATA.rows,paintForTest:paint,stats:()=>({ready,failed,active:!!current,tints:tintCache.size,recipes:Object.keys(DATA.rows).length})});
})();
