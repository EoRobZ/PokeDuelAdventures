'use strict';
// Pokémon Laços 0.89: presentation-only species scale. No save, damage, capture or progression changes.
// Reference snapshot: PokeAPI pokemon.csv, default Kanto species IDs 1–151.
// Source: https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon.csv
// Stored units: decimetres and hectograms. Pokédex measure is not always upright height.
const HEIGHT_DM89=Object.freeze([0,7,10,20,6,11,17,5,10,16,3,7,11,3,6,10,3,11,15,3,7,3,12,20,35,4,8,6,10,4,8,13,5,9,14,6,13,6,11,5,10,8,16,5,8,12,3,10,10,15,2,7,4,10,8,17,5,10,7,19,6,10,13,9,13,15,8,15,16,7,10,17,9,16,4,10,14,10,17,12,16,3,10,8,14,18,11,17,9,12,3,15,13,16,15,88,10,16,4,13,5,12,4,20,4,10,15,14,12,6,12,10,19,11,10,22,4,12,6,13,8,11,13,15,14,11,13,15,14,9,65,25,3,3,10,8,9,8,4,10,5,13,18,21,17,16,20,18,40,22,20,4]);
const MASS_HG89=Object.freeze([0,69,130,1000,85,190,905,90,225,855,29,99,320,32,100,295,18,300,395,35,185,20,380,69,650,60,300,120,295,70,200,600,90,195,620,75,400,99,199,55,120,75,550,54,86,186,54,295,300,125,8,333,42,320,196,766,280,320,190,1550,124,200,540,195,565,480,195,705,1300,40,64,155,455,550,200,1050,3000,300,950,360,785,60,600,150,392,852,900,1200,300,300,40,1325,1,1,405,2100,324,756,65,600,104,666,25,1200,65,450,498,502,655,10,95,1150,1200,346,350,800,80,250,150,390,345,800,545,560,406,300,445,550,884,100,2350,2200,40,65,290,245,250,365,75,350,115,405,590,4600,554,526,600,33,165,2100,1220,40]);
const LONG_SPECIES89=new Set([23,24,95,130,147,148]);
const AIR_SPECIES89=new Set([12,15,16,17,18,21,22,41,42,49,81,82,92,93,109,110,120,121,137,142,144,145,146,151]);
const SWIM_SPECIES89=new Set([72,73,90,91,116,117,118,119,129,130,131]);
// Compression keeps the difference unmistakable without a 22x sprite scale for Onix and Pikachu.
function sizeFacts89(n){
 n=Number(n);
 if(!Number.isInteger(n)||!HEIGHT_DM89[n])return null;
 const metres=HEIGHT_DM89[n]/10,kg=MASS_HG89[n]/10;
 const ratio=Math.max(.37,Math.min(1,.34+.66*Math.log1p(metres/.7)/Math.log1p(8.8/.7)));
 return {metres,kg,ratio,measure:LONG_SPECIES89.has(n)?'Medida (corpo alongado)':'Altura',mode:AIR_SPECIES89.has(n)?'air':SWIM_SPECIES89.has(n)?'swim':'ground'};
}
function sizeBox89(n,width,height){
 const facts=sizeFacts89(n);
 const w=Number(width),h=Number(height);
 const available=Number.isFinite(w)&&Number.isFinite(h)?Math.max(1,Math.min(w,h,320)):180;
 // A single diameter keeps square spritesheets and image containment intact.
 // Never exceed either the visible stage slot or the space between the HUD and the battle floor.
 return Math.round(Math.min(available,Math.max(Math.min(52,available),available*(facts?.ratio??.65))));
}
function sizeFormat89(n){return Number(n).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});}
function measureLine89(n){
 const f=sizeFacts89(n);if(!f)return '';
 return '<div class="species-measure89"><div><small>'+f.measure+' · Pokédex</small><b>'+sizeFormat89(f.metres)+' m</b></div><div><small>Peso da espécie</small><b>'+sizeFormat89(f.kg)+' kg</b></div></div><small class="size-note89">Medidas de referência da espécie (PokéAPI). Em corpos alongados, a medida não equivale necessariamente à altura em pé. A escala da arena é comprimida para manter a leitura.</small>';
}
function actorMarkup89(open,p){
 const f=sizeFacts89(p?.n);if(!f)return open;
 const shadow=f.mode==='air'?'.57':LONG_SPECIES89.has(p.n)?'.85':'.70';
 const lift=f.mode==='air'?32:f.mode==='swim'?18:0;
 const additional='--ratio89:'+f.ratio.toFixed(4)+';--shadow-ratio89:'+shadow+';--lift89:'+lift+'px;';
 const oldStyle=open.match(/\sstyle="([^"]*)"/);
 if(oldStyle)open=open.replace(oldStyle[0],' style="'+oldStyle[1].replace(/;?$/,';')+additional+'"');
 else open=open.slice(0,-1)+' style="'+additional+'">';
 return open.slice(0,-1)+' data-scale89="'+Number(p.n)+'" data-scale-mode89="'+f.mode+'">';
}
const arenaBefore89=arena;
arena=function(...args){
 const html=arenaBefore89.apply(this,args);
 if(typeof html!=='string'||!state?.team?.length)return html;
 // Modify the opening tags only; all existing artwork, keyed sprite nodes, FX and battle-side attributes remain.
 return html.replace(/<div class="arena(?: [^"]*)?"[^>]*>/,m=>m.slice(0,-1)+' data-scale-stage89="1">')
  .replace(/<div class="stage-actor (ally|enemy)(?: [^"]*)?"[^>]*>/g,(open,side)=>actorMarkup89(open,side==='ally'?current():state.battle?.enemy));
};
let scaleObserver89=null,observedStage89=null;
function applyScale89(stage){
 if(!stage?.querySelectorAll||!stage?.getBoundingClientRect)return;
 const s=stage.getBoundingClientRect();
 if(!(s.width>0&&s.height>0))return;
 const actors=[...stage.querySelectorAll('.stage-actor[data-scale89]')];
 if(!actors.length)return;
 // The tighter of the two battle slots defines a shared scale for BOTH combatants.
 // Ground and hovering creatures of equal size remain comparable instead of shrinking flyers independently.
 let shared=320;
 // The new arena keeps its compact HUDs anchored to the top, not to sprite positions.
 const compact=typeof window.PokemonLacosMobile120?.simple==='function'&&window.PokemonLacosMobile120.simple()&&!stage.classList?.contains?.('hud-compact174');
 const actorsInfo=[];
 for(const actor of actors){
  const rect=actor.getBoundingClientRect?.();
  if(!rect||!(rect.width>0&&rect.height>0))continue;
  const opponent=actor.classList.contains('enemy');
  const hud=stage.querySelector(opponent?'.battle-hud-opponent18':'.battle-hud-player18');
  const h=hud?.getBoundingClientRect?.();
  // Actor bottom is the sprite's feet line. Guard the HUD, stage border, and transient lunge.
  const ceiling=compact?s.top+78:Math.max(s.top+34,h?.bottom||s.top+70)+9;
  const room=Math.min(rect.height,rect.bottom-ceiling);
  if(!(room>0))continue;
  const lift=actor.dataset.scaleMode89==='air'?32:actor.dataset.scaleMode89==='swim'?18:0;
  // Allocate extra air clearance to a small sprite, while retaining the shared ground reference.
  shared=Math.min(shared,Math.max(1,rect.width-18),Math.max(1,room+lift));
  actorsInfo.push({actor,room,rect,hud,h});
 }
 for(const {actor,room,rect,hud,h} of actorsInfo){
  const intended=sizeBox89(Number(actor.dataset.scale89),shared,shared);
  const box=Math.max(1,Math.min(intended,Math.max(1,rect.width-14),Math.max(1,room)));
  const value=(box/64).toFixed(3);
  if(actor.style.getPropertyValue('--actual-scale89')!==value)actor.style.setProperty('--actual-scale89',value);
  if(hud){if(compact){const top=Math.max(36,rect.bottom-s.top-box-(h?.height||34)-6);hud.style?.setProperty?.('--mobile-hud-top121',Math.round(top)+'px');}else hud.style?.removeProperty?.('--mobile-hud-top121');}
 }
}
function observeScale89(){
 const stage=document.querySelector?.('.arena[data-scale-stage89]')||null;
 if(stage!==observedStage89){
  scaleObserver89?.disconnect?.();scaleObserver89=null;observedStage89=stage;
  if(stage&&typeof ResizeObserver!=='undefined'){
   scaleObserver89=new ResizeObserver(()=>applyScale89(stage));scaleObserver89.observe(stage);
  }
 }
 if(stage)applyScale89(stage);
}
const renderBefore89=render;
render=function(...args){
 const result=renderBefore89.apply(this,args);
 try{observeScale89();}catch(_){/* a presentation fault must not interrupt the automatic journey */}
 return result;
};
if(typeof statSheet73==='function'){
 const statSheetBefore89=statSheet73;
 statSheet73=function(p){const h=statSheetBefore89(p);return h.replace('<div class="stats-summary73">',measureLine89(p?.n)+'<div class="stats-summary73">');};
}
if(typeof speciesGuide76==='function'){
 const guideBefore89=speciesGuide76;
 speciesGuide76=function(n){return guideBefore89(n).replace('<h3>Atributos-base da espécie</h3>','<h3>Atributos-base da espécie</h3>'+measureLine89(n));};
}
window.PokemonLacosScale89={facts:sizeFacts89,box:sizeBox89,apply:applyScale89,observe:observeScale89};
