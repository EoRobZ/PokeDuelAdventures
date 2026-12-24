'use strict';
// Vale Vivo: biblioteca visual integrada ao jogo. Nenhum JSON externo é solicitado.
const HeartGold251=(()=>{
 const MODE='lacos-hg251-enabled',sizes={ground:[16,16],grass:[16,16],tuft:[16,16],detail:[16,16],trail:[32,32],treeA:[32,43],treeB:[32,43]};
 let imgs=null,enabled=true,loading=false,note='';const by=id=>document.getElementById(id);
 const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
 const put=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}};
 const noise=(x,y,k=0)=>{const n=Math.sin(x*127.1+y*311.7+k*79.3)*43758.5453;return n-Math.floor(n)};
 const active=m=>!!(imgs&&enabled);
 function status(){const el=by('hg251-status'),btn=by('hg251-toggle');if(!el||!btn)return;el.textContent=note||(imgs?(enabled?'Visual HeartGold integrado · ativo em todas as rotas.':'Visual original ativo · HeartGold disponível.'):'Preparando biblioteca visual integrada…');btn.disabled=!imgs||loading;btn.textContent=enabled?'Usar visual original':'Usar visual HeartGold';btn.setAttribute('aria-pressed',String(enabled));}
 function repaint(){try{if(typeof paintMap==='function')paintMap();}catch(e){console.warn('Pokémon Laços: não foi possível redesenhar o mapa após trocar o visual.',e)}}
 async function load(pack){if(!pack||pack.format!=='lacos-heartgold-pilot-1'||!pack.images)throw Error('Biblioteca visual integrada inválida.');const next={};await Promise.all(Object.entries(sizes).map(async([k,[w,h]])=>{const v=pack.images[k];if(typeof v!=='string'||v.length>80000||!/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(v))throw Error('Recurso visual inválido: '+k);const im=new Image();im.src=v;await im.decode();if(im.width!==w||im.height!==h)throw Error('Dimensão inválida: '+k);next[k]=im;}));imgs=next;enabled=get(MODE)!=='0';note='';status();repaint();return true;}
 function toggle(){if(!imgs)return false;enabled=!enabled;put(MODE,enabled?'1':'0');note='';status();repaint();return enabled;}
 function tileDraw(c,a,x,y,m){if(!active(m))return false;const t=a[y]?.[x],X=x*32,Y=y*32;if(!['plain','tree','house','path'].includes(t))return false;c.save();c.imageSmoothingEnabled=false;c.drawImage(imgs.ground,X,Y,32,32);
  if(t==='grass'){c.drawImage(imgs.grass,X,Y,32,32);c.drawImage(imgs.tuft,X+2,Y+1,28,28);}
  if(t==='plain'&&noise(x,y,11)>.7)c.drawImage(imgs.detail,X,Y,32,32);
  if(t==='path'){const linked=(dx,dy)=>['path','shorepath','bridge','paving','gravel','house'].includes(a[y+dy]?.[x+dx]);const mask=new Path2D();for(let j=0;j<16;j++)for(let i=0;i<16;i++){const l=linked(-1,0)?0:1+Math.floor(noise(x,y,301+Math.floor(j/4))*3),r=linked(1,0)?0:1+Math.floor(noise(x,y,401+Math.floor(j/4))*3),u=linked(0,-1)?0:1+Math.floor(noise(x,y,501+Math.floor(i/4))*3),d=linked(0,1)?0:1+Math.floor(noise(x,y,601+Math.floor(i/4))*3);if(i<l||i>=16-r||j<u||j>=16-d)continue;if((!linked(-1,0)&&!linked(0,-1)&&i+j<6)||(!linked(1,0)&&!linked(0,-1)&&15-i+j<6)||(!linked(-1,0)&&!linked(0,1)&&i+15-j<6)||(!linked(1,0)&&!linked(0,1)&&30-i-j<6))continue;mask.rect(X+i*2,Y+j*2,2,2);}c.clip(mask);c.drawImage(imgs.trail,X,Y,32,32);}
  c.restore();return true;
 }
 // HeartGold ground tile used beneath transparent FireRed tall-grass foliage.
 function grassBase(c,x,y,m){
  if(!active(m))return false;
  const X=x*32,Y=y*32;
  c.save();
  c.imageSmoothingEnabled=false;
  c.drawImage(imgs.ground,X,Y,32,32);
  c.restore();
  return true;
 }
 function tree(c,x,y,v,edge,m){if(!active(m))return false;const sway=noise(x,y,29),im=imgs[v>.5?'treeA':'treeB'];const w=(edge?45:49)+(sway>.66?2:0)-(sway<.18?1:0),h=Math.round(w*im.height/im.width),X=x*32+16+Math.round((sway-.5)*2),Y=y*32+29+Math.round((noise(x,y,31)-.5)*2);c.save();c.fillStyle=edge?'#1f38264f':'#24432c5c';c.beginPath();c.ellipse(X,Y-2,edge?16:18,edge?5:6,0,0,Math.PI*2);c.fill();c.imageSmoothingEnabled=false;c.drawImage(im,Math.round(X-w/2),Y-h,w,h);if(edge&&noise(x,y,37)>.58){c.globalAlpha=.14;c.drawImage(imgs.detail,Math.round(X-w*.18),Math.round(Y-h*.1),Math.round(w*.32),Math.round(w*.32));}c.restore();return true;}
 function init(){const btn=by('hg251-toggle');if(btn)btn.onclick=toggle;const pack=typeof HeartGold251Data!=='undefined'?HeartGold251Data:null;if(!pack){note='Biblioteca visual não encontrada no pacote. O visual original continua disponível.';status();return;}loading=true;status();load(pack).catch(e=>{note='Não foi possível preparar o visual integrado: '+e.message;console.error(e);}).finally(()=>{loading=false;status();});}
 return {active,tileDraw,grassBase,tree,load,toggle,init};
})();
