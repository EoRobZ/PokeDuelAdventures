'use strict';
// Alpha 0.4: o acervo Duel está em sprites/pokemon, não na raiz de sprites.
const spriteKey='vale-sprite-index-v04';
let spriteIndex={},spriteEpoch=0,objectSprites={},resolved={},verifiedGif=new Set();
const spriteExt=['gif','png','webp','avif','jpg','jpeg'], knownLegacy=['sand','meow','cat','rhy'];
const normal=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/♀/g,'female').replace(/♂/g,'male').replace(/[^a-z0-9]/g,'');
const extension=s=>(s.split('.').pop()||'').toLowerCase();
const names=Object.entries(species).map(([id,d])=>({id,num:d.num,aliases:[normal(d.name),...(d.num===29?['nidoranf','nidoranfemale']:d.num===32?['nidoranm','nidoranmale']:[])]}));
function identify(file){
 const stem=file.replace(/\.[^.]+$/,'');const raw=normal(stem);
 const n=raw.replace(/^(?:pokemon|pkmn|pokedex|poke|sprite|animated|front|normal|idle)+/,'').replace(/(?:sprite|animated|animation|animado|anim|ani|idle|front|default|normal|battle)+$/,'');
 for(const a of names)if(a.aliases.some(s=>n===s||n.replace(/^\d+/,'')===s||n.replace(/\d+$/,'')===s||raw===s))return a.id;
 const m=n.match(/^p?0*(\d{1,4})$/)||stem.match(/^(?:pokemon[-_ ]?|pkmn[-_ ]?|sprite[-_ ]?)?0*(\d{1,4})(?:[-_ .]|$)/i);return m?names.find(a=>a.num===+m[1])?.id:null;
}
function pathId(path){const parts=path.split('/'),file=parts.pop();const cleaned=file.replace(/(?:^|[-_ .])(?:shiny|back|rear|costas|front|frente|left|right|esquerda|direita)(?=[-_ .]|$)/gi,'').replace(/^(?:shiny|back|rear|front)(?=\d)/i,'');return identify(file)||identify(cleaned)||parts.slice(2).reverse().map(identify).find(Boolean)||null}
function variant(path){return {shiny:/(?:^|[\/_ .-])shiny(?:[\/_ .-]|$)/i.test(path)||/\/shiny\d/i.test(path),back:/(?:^|[\/_ .-])(?:back|rear|costas)(?:[\/_ .-]|$)/i.test(path)||/\/back\d/i.test(path)}}
function validPath(path){return typeof path==='string'&&/^sprites\//i.test(path)&&!path.split('/').includes('..')&&spriteExt.includes(extension(path))}
function score(path){return (extension(path)==='gif'?1000:0)+(/^sprites\/pokemon\//i.test(path)?100:0)+(/front|idle|normal/i.test(path)?5:0)}
function indexPaths(paths){let idx={};for(const path of paths){if(!validPath(path))continue;const isPokemon=/^sprites\/pokemon\//i.test(path),isLegacy=path.split('/').length===2;if(!isPokemon&&!isLegacy)continue;if(/(?:^|[\/_ .-])(?:icon|thumb|miniature|miniatura)(?:[\/_ .-]|$)/i.test(path))continue;const id=pathId(path);if(id)(idx[id]??=[]).push(path)}for(const id in idx)idx[id]=[...new Set(idx[id])].sort((a,b)=>score(b)-score(a));return idx}
try{const saved=JSON.parse(localStorage.getItem(spriteKey));if(saved&&typeof saved==='object')spriteIndex=indexPaths(Object.values(saved).flat())}catch{}
if(Array.isArray(window.DUEL_SPRITE_PATHS))spriteIndex=indexPaths([...window.DUEL_SPRITE_PATHS,...Object.values(spriteIndex).flat()]);
const encodedPath=p=>p.split('/').map(encodeURIComponent).join('/');
const missingArt='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="35" fill="#29414b" stroke="#78909a" stroke-width="2" stroke-dasharray="5 4"/><path d="M15 50h70" stroke="#78909a" stroke-width="2"/><circle cx="50" cy="50" r="12" fill="#29414b" stroke="#78909a" stroke-width="2"/><text x="50" y="55" text-anchor="middle" fill="#d6e0df" font-size="16" font-family="sans-serif">?</text></svg>');
// Front art in the Duel collection normally faces left; back art faces right.
// Explicit directional filename/folder tags can override that convention.
function spriteSourceFacing(path,back=false){
 const left=/(?:^|[\/_ .-])(?:left|esquerda)(?=[\/_ .-]|$)/i.test(path),right=/(?:^|[\/_ .-])(?:right|direita)(?=[\/_ .-]|$)/i.test(path);
 return left&&!right?'left':right&&!left?'right':back?'right':'left';
}
function facePokemon(img,direction){
 if(!img||!['left','right'].includes(direction))return;
 img.dataset.facing=direction;
 const source=img.dataset.sourceFacing||'left';
 img.style.setProperty('--pokemon-flip',source===direction?'1':'-1');
}
function applyPokemonFacing(img){
 const direction=img.id==='ownimg'?'right':img.id==='enemyimg'?'left':img.dataset.facing;
 if(direction)facePokemon(img,direction);
}
function candidates(id,shiny=false,back=false){
 const d=species[id],n=d.name.toLowerCase(),p=String(d.num).padStart(3,'0'),num=String(d.num),arr=[],seen=new Set();
 const push=(path,ext,auth=shiny)=>{for(const url of [objectSprites[path],encodedPath(path)])if(url&&!seen.has(url)){seen.add(url);arr.push({url,ext,auth,facing:spriteSourceFacing(path,variant(path).back)})}};
 const indexed=spriteIndex[id]||[];
 const gif=indexed.filter(q=>extension(q)==='gif'&&variant(q).shiny===shiny);
 // Real back GIF preferred; a front GIF remains animated if no back GIF exists.
 for(const q of gif.filter(q=>variant(q).back===back))push(q,'gif');
 if(back)for(const q of gif.filter(q=>!variant(q).back))push(q,'gif');
 if(!gif.length){
  const stems=[n,d.name,p,num,`pokemon_${p}`,`pokemon_${num}`,`${p}-${n}`,`${p}_${n}`,`${n}_front`,`${n}_animated`];
  const dirs=shiny?['sprites/pokemon/shiny','sprites/pokemon/animated/shiny','sprites/pokemon/gif/shiny']:['sprites/pokemon','sprites/pokemon/gif','sprites/pokemon/animated','sprites/pokemon/front','sprites'];
  if(back)for(const stem of [n,p,num])for(const dir of shiny?['sprites/pokemon/shiny/back','sprites/pokemon/back/shiny']:['sprites/pokemon/back','sprites/pokemon/animated/back'])push(`${dir}/${stem}.gif`,'gif');
  for(const stem of new Set(stems))for(const dir of dirs){push(`${dir}/${stem}.gif`,'gif');if(!shiny&&dir==='sprites/pokemon')push(`${dir}/${stem}.GIF`,'gif')}
  if(shiny)for(const stem of [n,p,num])push(`sprites/pokemon/${stem}_shiny.gif`,'gif');
  else for(const folder of [n,p,num])for(const stem of ['front','idle','normal',n,p,num])push(`sprites/pokemon/${folder}/${stem}.gif`,'gif');
 }
 const rom=typeof RomArt14!=='undefined'&&RomArt14.monsters[d.num];
 if(rom)arr.push({url:rom[(shiny?2:0)+(back?1:0)],ext:'rom',auth:shiny,facing:back?'right':'left'});
 for(const ext of spriteExt.filter(e=>e!=='gif'))for(const q of indexed.filter(q=>extension(q)===ext&&variant(q).shiny===shiny&&(!variant(q).back||back)))push(q,ext);
 if(!shiny&&!rom)for(const stem of [n,p,num])for(const dir of ['sprites/pokemon','sprites'])push(`${dir}/${stem}.png`,'png');
 // If no authentic shiny art exists, keep the old visual effect on the normal sprite.
 if(shiny&&!rom)for(const item of candidates(id,false,back))if(!seen.has(item.url)){seen.add(item.url);arr.push({...item,auth:false})}
 return arr;
}
function setSprite(img,id){
 if(!img||!species[id])return;
 const sh=!!img.closest('.shiny-sprite'),back=img.id==='ownimg',native=typeof RomArt14!=='undefined'&&!!RomArt14.monsters[species[id].num];
 const key=`${id}:${+sh}:${+back}`,epoch=`${spriteEpoch}:${+native}`;
 if(img.dataset.spriteKey===key&&img.dataset.epoch===epoch){applyPokemonFacing(img);return;}
 // Loading the ROM must never reset a running GIF.
 if(img.dataset.spriteKey===key&&img.dataset.epoch?.split(':')[0]===String(spriteEpoch)&&img.dataset.format==='gif'&&(!sh||img.classList.contains('authentic-shiny'))){img.dataset.epoch=epoch;applyPokemonFacing(img);return;}
 img.classList.remove('native-pokemon','authentic-shiny');img.dataset.sprite=id;img.dataset.spriteKey=key;img.dataset.epoch=epoch;img.alt=species[id].name;img.dataset.format='loading';img.title='Carregando sprite…';
 const list=candidates(id,sh,back);if(resolved[key]?.ext==='gif'&&list.some(q=>q.url===resolved[key].url)&&!(native&&sh&&!resolved[key].auth))list.unshift(resolved[key]);let i=0;
 const current=()=>img.dataset.spriteKey===key&&img.dataset.epoch===epoch;
 function next(){if(!current())return;if(i>=list.length){img.onerror=img.onload=null;img.dataset.format='missing';img.dataset.sourceFacing='left';applyPokemonFacing(img);img.src=missingArt;img.title='Sprite não localizado. Selecione sprites/pokemon.';spriteStatus();return}
  const item=list[i++];img.onload=()=>{if(!current())return;resolved[key]=item;img.dataset.format=item.ext;img.dataset.sourceFacing=item.facing||'left';applyPokemonFacing(img);img.classList.toggle('native-pokemon',item.ext==='rom');img.classList.toggle('authentic-shiny',sh&&item.auth);img.title=species[id].name+(item.ext==='gif'?' · GIF':item.ext==='rom'?' · FireRed (reserva)':' · imagem estática');if(item.ext==='gif')verifiedGif.add(id);img.onerror=img.onload=null;spriteStatus()};img.onerror=next;img.src=item.url;
 }applyPokemonFacing(img);next();
}
function refreshSprites(){document.querySelectorAll('img[data-pokemon]').forEach(img=>setSprite(img,img.dataset.pokemon))}
function indexedGifs(){return Object.keys(spriteIndex).filter(id=>species[id]&&spriteIndex[id].some(p=>extension(p)==='gif'))}
function spriteStatus(extra=''){
 const n=Object.keys(spriteIndex).length,g=new Set([...indexedGifs(),...verifiedGif]).size;
 const native=typeof RomArt14!=='undefined'?Object.keys(RomArt14.monsters).length:0;const message=extra||`${g} espécie(s) com GIF identificado(s) · ${n} indexada(s). ${native?native+' espécies FireRed como reserva.':'Selecione a pasta sprites/pokemon se necessário.'}`;
 document.querySelectorAll('.sprite-status').forEach(e=>e.textContent=message);
 const starters=[...document.querySelectorAll('#choices img')],note=document.getElementById('starter-note');if(note)note.textContent=starters.some(img=>img.dataset.format==='loading')?'Localizando seus parceiros…':starters.some(img=>img.dataset.format!=='gif')?'GIFs têm prioridade. Alguns parceiros usam arte de reserva; selecione a pasta pokemon se necessário.':'Os quatro parceiros têm GIF localizado. Escolha seu inicial.';
}
function importSprites(files){
 let paths=[],objects={};
 for(const f of files){if(!spriteExt.includes(extension(f.name)))continue;const parts=(f.webkitRelativePath||f.name).split('/');const root=parts[0].toLowerCase();let path;
  if(root==='sprites')path='sprites/'+parts.slice(1).join('/');else if(root==='pokemon')path='sprites/pokemon/'+parts.slice(1).join('/');else if(parts.length===1)path='sprites/pokemon/'+f.name;else continue;
  paths.push(path);objects[path]=f;
 }
 const index=indexPaths(paths);if(!Object.keys(index).length){spriteStatus('Nenhum Pokémon de Kanto reconhecido. Selecione a pasta pokemon dentro de sprites.');return false}
 const old=objectSprites;objectSprites={};for(const path of Object.values(index).flat())if(objects[path])objectSprites[path]=URL.createObjectURL(objects[path]);spriteIndex=indexPaths([...Object.values(spriteIndex).flat(),...paths]);resolved={};verifiedGif.clear();spriteEpoch++;
 try{localStorage.setItem(spriteKey,JSON.stringify(spriteIndex))}catch{}
 refreshSprites();setTimeout(()=>Object.values(old).forEach(url=>URL.revokeObjectURL(url)),1500);spriteStatus();return true;
}
function availableWild(x,y){
 const gifs=[...new Set([...indexedGifs(),...verifiedGif])].filter(id=>species[id]?.wild);
 const staticIds=Object.keys(spriteIndex).filter(id=>species[id]?.wild);
 const keys=gifs.length?gifs:staticIds.length?staticIds:knownLegacy;
 let codes=x>=20?'TRFE':'GBNVP';if(y>=12)codes='GBPN';let pool=keys.filter(id=>codes.includes(species[id].code[0]));return pool.length?pool:keys;
}
