'use strict';
// Pokémon Laços 0.17.0 — resolvedor de assets com prioridade para sprites animados.
// Todos os caminhos são relativos à pasta que contém index.html.
const ASSET_LAYOUT16 = Object.freeze({
  pokemon: 'assets/pokemon/{id}.png',
  pokemonAnimated: 'assets/pokemon/animated/{id}.gif',
  pokemonAnimatedShiny: 'assets/pokemon/animated-shiny/{id}.gif',
  pokemonShiny: 'assets/pokemon/shiny/{id}.png',
  sprites: 'assets/sprites/',
  trainers: 'assets/trainers/',
  arenas: 'assets/arenas/',
  images: 'assets/images/',
  ui: 'assets/ui/',
  badges: 'assets/badges/',
  cards: 'assets/cards/',
  boosters: 'assets/boosters/',
  achievements: 'assets/achievements/',
  profile: 'assets/profile/',
  scenery: 'assets/scenery/'
});
const assetCache16 = new Map();
const assetPending16 = new Map();
const assetHydrated16 = new WeakMap();
const probeCache120=new Map();
const probePending120=new Map();
let assetAuditStarted16 = false;
let assetAuditResult16 = null;
let assetAuditPromise16 = null;

function assetSlug16(value){
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/♀/g,'-f').replace(/♂/g,'-m').replace(/mr\.?\s*/g,'mr-').replace(/jr\.?/g,'jr')
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}
function uniqueAssetPaths16(paths){return [...new Set(paths.filter(Boolean))];}
function isAnimatedAssetPath16(path){return /\/(?:animated|animated-shiny|animated_shiny)\//i.test(path)||/\.(?:gif|apng)$/i.test(path);}
function isShinyAssetPath16(path){return /\/(?:shiny|animated-shiny|animated_shiny)\//i.test(path)||/-shiny\./i.test(path);}
function assetCandidates16(kind,key,options={}){
  const raw=String(key ?? ''), slug=assetSlug16(raw), n=Number(raw), id=Number.isInteger(n)&&n>0?n:null;
  if(kind==='pokemon'&&id){
    const padded=String(id).padStart(3,'0'), name=DB?.[id]?.name||raw, nameSlug=assetSlug16(name);
    const bases=['assets/pokemon','pokemon'];
    const files=uniqueAssetPaths16([String(id),padded,nameSlug]);
    const inFolders=(folders,extensions)=>bases.flatMap(base=>folders.flatMap(folder=>files.flatMap(file=>extensions.map(ext=>`${base}/${folder}/${file}.${ext}`))));
    const animatedExt=['gif','webp','png','apng'];
    const normalAnimated=inFolders(['animated'],animatedExt);
    const shinyAnimated=inFolders(['animated-shiny','animated_shiny'],animatedExt);
    const shinyStatic=inFolders(['shiny'],['png','webp','gif']);
    const normalStatic=bases.flatMap(base=>files.flatMap(file=>['png','webp','gif'].map(ext=>`${base}/${file}.${ext}`)));
    const legacy=uniqueAssetPaths16([
      `assets/sprites/pokemon/${id}.png`,`assets/sprites/pokemon/${padded}.png`,`assets/sprites/${id}.png`,`assets/sprites/${nameSlug}.png`,
      `assets/images/pokemon/${id}.png`,`assets/images/pokemon/${nameSlug}.png`,`assets/${nameSlug}.png`
    ]);
    if(options.animatedOnly)return uniqueAssetPaths16(options.shiny?shinyAnimated:normalAnimated);
    if(options.shiny){
      const shinyNamed=bases.flatMap(base=>[
        `${base}/${id}-shiny.png`,`${base}/${padded}-shiny.png`,`${base}/${nameSlug}-shiny.png`,
        `${base}/shiny-${id}.png`,`${base}/shiny-${padded}.png`
      ]);
      // Para um Pokémon Shiny: animação Shiny > arte Shiny estática > animação normal > PNG normal.
      return uniqueAssetPaths16([...shinyAnimated,...shinyStatic,...shinyNamed,...normalAnimated,...normalStatic,...legacy]);
    }
    // Para Pokémon normais: GIF/WebP/APNG animado sempre vem antes dos PNGs estáticos.
    return uniqueAssetPaths16([...normalAnimated,...normalStatic,...legacy]);
  }
  if(kind==='trainer')return uniqueAssetPaths16([
    `assets/trainers/${slug}.png`,`assets/trainers/${raw}.png`,`assets/sprites/trainers/${slug}.png`,
    `assets/images/trainers/${slug}.png`,`assets/profile/${slug}.png`,`assets/images/${slug}.png`
  ]);
  if(kind==='arena')return uniqueAssetPaths16([
    `assets/arenas/${slug}.png`,`assets/arenas/arena_${slug}.png`,`assets/images/arenas/${slug}.png`,
    `assets/scenery/arena_${slug}.png`,`assets/scenery/${slug}.png`
  ]);
  const folder={badge:'badges',card:'cards',booster:'boosters',achievement:'achievements',ui:'ui',image:'images',profile:'profile',scenery:'scenery'}[kind];
  if(!folder)return [];
  return uniqueAssetPaths16([
    `assets/${folder}/${slug}.png`,`assets/${folder}/${raw}.png`,`assets/images/${folder}/${slug}.png`,
    `assets/sprites/${folder}/${slug}.png`,`assets/${folder}/${slug}.webp`,`assets/${folder}/${raw}.webp`
  ]);
}
function probeAsset16(url){
  if(probeCache120.has(url))return Promise.resolve(probeCache120.get(url));
  if(probePending120.has(url))return probePending120.get(url);
  const request=new Promise(resolve=>{
    if(typeof Image==='undefined'){resolve(null);return;}
    const img=new Image();img.decoding='async';
    img.onload=()=>resolve({url,width:img.naturalWidth||img.width||0,height:img.naturalHeight||img.height||0,animated:isAnimatedAssetPath16(url),shiny:isShinyAssetPath16(url)});
    img.onerror=()=>resolve(null);img.src=url;
  });
  probePending120.set(url,request);
  request.then(value=>{probePending120.delete(url);if(probeCache120.size>=2800)probeCache120.delete(probeCache120.keys().next().value);probeCache120.set(url,value);});
  return request;
}
function resolveAsset16(kind,key,options={}){
  const variant=kind==='pokemon'?`${options.shiny?'shiny':'normal'}:${options.animatedOnly?'animated':'any'}`:'default';
  const cacheKey=`${kind}:${String(key)}:${variant}`;
  if(assetCache16.has(cacheKey))return Promise.resolve(assetCache16.get(cacheKey));
  if(assetPending16.has(cacheKey))return assetPending16.get(cacheKey);
  const paths=assetCandidates16(kind,key,options);
  const task=(async()=>{
    for(const path of paths){const found=await probeAsset16(path);if(found){assetCache16.set(cacheKey,found);return found;}}
    assetCache16.set(cacheKey,null);return null;
  })();
  assetPending16.set(cacheKey,task);
  task.finally(()=>assetPending16.delete(cacheKey));
  return task;
}
function hydratePokemonSprite16(node){
  const id=Number(node.dataset.pokemonAsset),shiny=node.dataset.pokemonShiny==='1',back=node.dataset.pokemonBack==='1';
  if(!id)return;
  const identity=id+':'+shiny+':'+back;
  if(assetHydrated16.get(node)?.identity===identity)return;
  const token={identity,final:false,frame:node.style.getPropertyValue?.('--frame')||String((shiny?2:0)+(back?1:0))};
  assetHydrated16.set(node,token);
  const current=()=>node.isConnected&&assetHydrated16.get(node)===token&&Number(node.dataset.pokemonAsset)===id&&(node.dataset.pokemonShiny==='1')===shiny&&(node.dataset.pokemonBack==='1')===back;
  const apply=found=>{
    if(!found||!current())return;
    node.style.backgroundImage='url("'+found.url+'")';
    node.dataset.assetSource16=found.url;node.dataset.assetMotion16=found.animated?'animated':'static';
    node.classList.toggle('sprite-animated16',!!found.animated);
    const ratio=found.width/Math.max(1,found.height);
    const horizontalSheet=found.width>=200&&found.height<=100&&ratio>=2.5;
    if(horizontalSheet){node.style.setProperty('--frame',token.frame);node.style.backgroundSize='calc('+found.width+'px * var(--s,1)) calc('+found.height+'px * var(--s,1))';node.style.backgroundPosition='calc(-'+found.width/4+'px * var(--s,1) * var(--frame,0)) 0';}
    else {node.style.setProperty('--frame','0');node.style.backgroundSize='contain';node.style.backgroundPosition='center';}
    node.style.backgroundRepeat='no-repeat';
  };
  const cacheKey='pokemon:'+id+':'+(shiny?'shiny':'normal')+':any';
  if(!assetCache16.has(cacheKey)&&node.closest?.('.arena,.party-panel55')){
    // Fast static placeholder in parallel; authoritative animated/shiny resolver still decides final art.
    const fallback=shiny?['assets/pokemon/shiny/'+id+'.png','pokemon/shiny/'+id+'.png']:['assets/pokemon/'+id+'.png','pokemon/'+id+'.png'];
    let painted=false;
    for(const url of fallback)probeAsset16(url).then(found=>{if(!token.final&&!painted&&found&&current()){painted=true;apply(found);}});
  }
  resolveAsset16('pokemon',id,{shiny}).then(found=>{if(!current())return;token.final=!!found;if(found)apply(found);});
}
function hydrateTrainerImages16(){
  const imgs=[...document.querySelectorAll('#trainerAvatar, img.trainer-art')];
  for(const img of imgs){
    if(img.dataset.assetFallback16==='done'||img.dataset.assetFallback16==='watch')continue;
    img.dataset.assetFallback16='watch';
    const original=img.getAttribute('src')||'';
    const key=original.split('/').pop()?.replace(/\.(png|webp|jpg)$/i,'')||'classic';
    const candidates=uniqueAssetPaths16([original,...assetCandidates16('trainer',key),...assetCandidates16('profile',key)]);
    let index=1;
    const tryNext=()=>{
      if(index>=candidates.length){img.dataset.assetFallback16='failed';return;}
      const path=candidates[index++];
      img.onerror=tryNext;
      img.onload=()=>{img.dataset.assetFallback16='done';img.onerror=null;};
      if(img.getAttribute('src')!==path)img.src=path;
    };
    img.onerror=tryNext;
    img.onload=()=>{img.dataset.assetFallback16='done';img.onerror=null;};
    if(img.complete){if(img.naturalWidth>0)img.dataset.assetFallback16='done';else tryNext();}
  }
}
function hydrateArenaImages16(){
  for(const el of document.querySelectorAll('.arena')){
    if(el.dataset.arenaAsset16)continue;
    const key=el.classList.contains('lake')?'lake':el.classList.contains('cave')?'cave':'forest';
    el.dataset.arenaAsset16='loading';
    resolveAsset16('arena',key).then(found=>{
      if(found&&el.isConnected){el.style.backgroundImage=`url("${found.url}")`;el.dataset.arenaAsset16=found.url;}
      else if(el.isConnected)el.dataset.arenaAsset16='fallback-css';
    });
  }
}
function hydrateAssets16(){
  const mobile=window.PokemonLacosMobile120;const deferRight=mobile?.small?.()&&mobile?.panel?.()!=='support';
  document.querySelectorAll('.sprite[data-pokemon-asset]').forEach(node=>{if(!deferRight||!node.closest?.('#right'))hydratePokemonSprite16(node);});
  hydrateTrainerImages16();
  hydrateArenaImages16();
}
async function auditAssets16(){
  const output=document.getElementById('assetAudit16');
  if(!output)return;
  if(assetAuditResult16){output.innerHTML=assetAuditResult16;return;}
  if(!assetAuditPromise16){
    assetAuditStarted16=true;
    output.textContent='Verificando sprites animados e variantes Shiny (151 espécies)…';
    assetAuditPromise16=(async()=>{
      let found=0,animated=0,shinyFound=0,shinyAnimated=0;
      const missing=[];let next=1;
      const workers=Array.from({length:3},async()=>{
        while(next<=151){
          const id=next++;
          const normal=await resolveAsset16('pokemon',id);
          if(normal){found++;if(normal.animated)animated++;}else missing.push(id);
          const shiny=await resolveAsset16('pokemon',id,{shiny:true});
          if(shiny?.shiny)shinyFound++;
          if(shiny?.shiny&&shiny?.animated&&/animated[-_]shiny/i.test(shiny.url))shinyAnimated++;
        }
      });
      await Promise.all(workers);
      const profile=await resolveAsset16('profile','classic');
      const forest=await resolveAsset16('arena','forest');
      assetAuditResult16=`<b>${found}/151 sprites localizados</b><div>${animated}/151 com animação normal · ${shinyAnimated}/151 com animação Shiny · ${shinyFound}/151 com arte Shiny específica.</div>Perfil: ${profile?'OK':'não localizado'} · Arena: ${forest?'OK':'fallback de cenário'}${missing.length?`<div class="asset-missing16">Arquivos ausentes: ${missing.sort((a,b)=>a-b).slice(0,24).join(', ')}${missing.length>24?'…':''}</div>`:'<div class="asset-ok16">Biblioteca numérica completa.</div>'}<small>Prioridade: pokemon/animated → PNG normal; para Shiny: animated-shiny → shiny → animação/PNG normal. Pastas aceitas em assets/pokemon ou pokemon.</small>`;
    })();
  }
  await assetAuditPromise16;
  const latest=document.getElementById('assetAudit16');if(latest)latest.innerHTML=assetAuditResult16;
}

const sprBase16=spr;
spr=function(p,scale=1,back=false){
  const html=sprBase16(p,scale,back);
  return html.replace('<span class="sprite"',`<span class="sprite" data-pokemon-asset="${Number(p?.n)||0}" data-pokemon-shiny="${p?.shiny?'1':'0'}" data-pokemon-back="${back?'1':'0'}"`);
};
const renderAssetsBase16=render;
render=function(){
  const result=renderAssetsBase16();
  const hydrate=()=>{hydrateAssets16();const audit=document.getElementById('assetAudit16');if(audit&&assetAuditResult16)audit.innerHTML=assetAuditResult16;else if(audit&&assetAuditStarted16)audit.textContent='Verificação em andamento…';};
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(hydrate);else setTimeout(hydrate,0);
  return result;
};
const showModalAssetsBase16=showModal;
showModal=function(html){const result=showModalAssetsBase16(html);setTimeout(hydrateAssets16,0);return result;};

window.PokemonLacosAssetManager16={layout:ASSET_LAYOUT16,candidates:assetCandidates16,resolve:resolveAsset16,audit:auditAssets16,hydrate:hydrateAssets16};
