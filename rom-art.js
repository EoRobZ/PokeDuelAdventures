'use strict';
// Local art cache; never changes campaign data or the ROM.
const RomArt14=(()=>{
 const STORE='vale-rom-art-014',ENABLE='vale-rom-art-enabled-014';let pack=null,image=null,tree=null,on=true,origin='none';let characters={},buildings={},rooms={},monsters={};
 const getStore=k=>{try{return localStorage.getItem(k)}catch{return null}};const setStore=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}};
 const validIndex=(p,n)=>Number.isInteger(n)&&n>=0&&n<p.catalog.length;
 function validate(p){if(!p||p.version!==1||!['BPRE0 / DD88761C','BPRE1 / 84EE4776'].includes(p.source)||!Array.isArray(p.catalog)||p.catalog.length<1||p.catalog.length>2048||typeof p.atlas!=='string'||!p.atlas.startsWith('data:image/png;base64,')||p.atlas.length>2000000||!p.roles||!p.variants||!Array.isArray(p.previews)||p.previews.length!==2)throw Error('Biblioteca gráfica inválida.');for(const k of ['plain','grass'])if(!validIndex(p,p.roles[k]))throw Error('Biblioteca incompleta.');return p;}
 async function load(p){validate(p);const im=new Image();im.src=p.atlas;await im.decode();if(im.width!==256||im.height!==Math.ceil(p.catalog.length/16)*16)throw Error('Dimensões inesperadas da biblioteca.');let tr=null;if(typeof p.nativeTree==='string'&&p.nativeTree.startsWith('data:image/png;base64,')&&p.nativeTree.length<100000){try{const t=new Image();t.src=p.nativeTree;await t.decode();if(t.width===32&&t.height===48)tr=t;}catch{}}const cs={},bs={},rs={},ms={};async function readImage(src,max=4000000){if(typeof src!=='string'||!src.startsWith('data:image/png;base64,')||src.length>max)throw Error('Imagem inválida.');const i=new Image();i.src=src;await i.decode();return i;}
 for(const [id,q] of Object.entries(p.characters||{})){try{const i=await readImage(q.png,200000);if(![16,32,64].includes(q.w)||![16,32,64].includes(q.h)||!Number.isInteger(q.count)||q.count<1||q.count>9||i.width!==q.w*q.count||i.height!==q.h)continue;cs[id]={...q,image:i};}catch{}}
 // Repair older cached/exported libraries from the complete original city map.
 if(p.buildingLayout!==3){const city=(p.extraMaps||[]).find(q=>q.name==='Viridian City'&&q.w===48&&q.h===40);if(city){try{const source=await readImage(city.png);if(source.width===city.w*16&&source.height===city.h*16)p={...p,buildings:{...p.buildings,...FireRed14.buildingsFromCity(source)},buildingLayout:3};}catch{}}}
 for(const [id,src] of Object.entries(p.buildings||{})){try{bs[id]=await readImage(src,300000)}catch{}}
 for(const q of p.extraMaps||[]){if(!['Centro Pokémon','Loja Pokémon','Ginásio'].includes(q.name))continue;try{const i=await readImage(q.png);if(i.width!==q.w*16||i.height!==q.h*16)continue;rs[q.name]={...q,image:i};}catch{}}
 for(const [id,src] of Object.entries(p.monsters||{})){if(!/^[0-9]+$/.test(id)||+id<1||+id>151)continue;try{const i=await readImage(src,100000);if(i.width!==256||i.height!==64)continue;const frames=[];const c=document.createElement('canvas');c.width=c.height=64;const cx=c.getContext('2d');for(let j=0;j<4;j++){cx.clearRect(0,0,64,64);cx.drawImage(i,j*64,0,64,64,0,0,64,64);frames.push(c.toDataURL('image/png'));}ms[id]=frames;}catch{}}
 pack=p;image=im;tree=tr;characters=cs;buildings=bs;rooms=rs;monsters=ms;on=true;return true;}
 function db15(){return new Promise((resolve,reject)=>{try{const req=indexedDB.open('vale-firered-library',1);req.onupgradeneeded=()=>req.result.createObjectStore('art');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Armazenamento bloqueado'));}catch(e){reject(e)}})}
 async function cache15(value){const db=await db15();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('art',value?'readwrite':'readonly'),store=tx.objectStore('art'),req=value?store.put(value,'native'):store.get('native');tx.oncomplete=()=>resolve(value?true:req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close()}}
 // The optional installation file is a data-only assignment produced by our exporter.
 // A bundled library can be used on a fresh browser, including file:// and GitHub Pages.
 const ready=(async()=>{let saved=null;try{saved=await cache15()}catch{}if(!saved){try{const old=getStore(STORE);if(old)saved=JSON.parse(old)}catch{}}
 const installed=window.VALE_FIRERED_LIBRARY;delete window.VALE_FIRERED_LIBRARY;
 const complete=p=>p&&Object.keys(p.monsters||{}).length>=151&&Object.keys(p.characters||{}).length>=80;
 const candidates=complete(saved)?[[saved,'cache'],[installed,'installed']]:[[installed,'installed'],[saved,'cache']];
 for(const [p,from] of candidates){if(!p)continue;try{await load(p);origin=from;return;}catch(e){console.warn('Biblioteca FireRed indisponível:',from,e.message);}}
 pack=null;image=null;origin='none';})();
 function installationSource(){return origin;}
 function exportInstallation(){if(!pack)throw Error('Importe uma biblioteca primeiro.');return '// Biblioteca local FireRed — gerada a partir da ROM fornecida. Não publique sem autorização dos titulares.\nwindow.VALE_FIRERED_LIBRARY = '+JSON.stringify(pack).replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')+';\n';}

 function enabled(){return !!(pack&&image)}function has(role){return enabled()&&validIndex(pack,pack.roles[role]);}
 function draw(c,a,x,y){if(!enabled())return false;const t=a[y]?.[x];const role=t==='tree'||t==='house'?'plain':t==='bridge'?'water':t;if(!has(role))return false;let n=pack.roles[role];if(!pack.manual?.[role]&&['grass','path','water'].includes(role)){let mask=0;[[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy],i)=>{let q=a[y+dy]?.[x+dx];if(q===t||(role==='water'&&q==='bridge'))mask|=1<<i});let candidate=pack.variants[role]?.[mask];if(validIndex(pack,candidate))n=candidate;}c.save();c.imageSmoothingEnabled=false;c.drawImage(image,n%16*16,Math.floor(n/16)*16,16,16,x*32,y*32,32,32);c.restore();return true;}
 async function save(){if(!pack)return false;try{await cache15(pack);return true}catch{return setStore(STORE,JSON.stringify(pack));}}
 function setEnabled(){on=true;setStore(ENABLE,'1');}
 function role(k,n){if(!pack||!validIndex(pack,n))return;pack.roles[k]=n;(pack.manual??={})[k]=true;save();}
 function remove(){pack=null;image=null;tree=null;try{localStorage.removeItem(STORE);localStorage.removeItem(ENABLE)}catch{}}
 function actor(c,id,x,y,direction='down',walking=false,scale=2){const q=characters[id];if(!q)return false;let base=direction==='up'?1:direction==='left'||direction==='right'?2:0;let frame=base;if(walking&&q.count>=9){const phase=Math.floor(performance.now()/110)%4;frame=phase===1?3+base*2:phase===3?4+base*2:base;}frame=Math.min(q.count-1,frame);c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));if(direction==='right')c.scale(-1,1);c.drawImage(q.image,frame*q.w,0,q.w,q.h,-q.w*scale/2,-q.h*scale,q.w*scale,q.h*scale);c.restore();return true;}
 return {ready,load,enabled,has,draw,save,installationSource,exportInstallation,setEnabled,role,remove,actor,get buildings(){return buildings},get rooms(){return rooms},get characters(){return characters},get monsters(){return monsters},get pack(){return pack},get image(){return image},get tree(){return enabled()?tree:null}};
})();
