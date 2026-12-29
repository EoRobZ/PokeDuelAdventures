'use strict';
// 1.0.10 — Camada exclusivamente visual: o relógio de movimento não controla encontros,
// recompensas, batalhas nem saves. As fases continuam mesmo se o DOM da arena for recriado.
(function(){
 const epoch=Date.now(), heroes='.journey68,.market-hero46,.mission-hero58,.creche103-hero,.activity-hero49,.training-scene,.nursery-banner,.style-hero96,.projects-hero104,.research-hero102,.manual-hero105,.exp106-art,.map-head68,.starter-hero97,.story-scene72,.cinema-art97';
 const motionSettings=()=>!state?.polish30?.reduced&&!(typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const age=()=>Math.max(0,Date.now()-epoch);
 function phase(node,property,ms,offset=0){node.style.setProperty(property,'-'+((age()+offset)%ms)+'ms');}
 function mood(arena){
  const key=(arena.dataset.arenaKey20||'')+' '+(arena.dataset.arenaFile20||'');
  if(/volcano|blaine|vulc/.test(key))return 'embers';
  if(/surge|usina|lab|laboratorio|tower100/.test(key))return 'energy';
  if(/lake|river|misty|lago|arquipelago|lorelei/.test(key))return 'water';
  if(/sanctuary|sabrina|agatha|temple|templo/.test(key))return 'echoes';
  if(/desert|deserto/.test(key))return 'dust';
  if(arena.dataset.interior42==='1'||/cave|cristais|brock|caverna|fortress|giovanni/.test(key))return 'crystal';
  if(arena.dataset.arenaWeather18==='Chuva')return 'rain';
  return arena.dataset.arenaNight18==='1'?'fireflies':'pollen';
 }
 function ambient(arena){
  const kind=mood(arena);let layer=arena.querySelector('.ambient110');
  if(layer){if(layer.dataset.motionMood110!==kind)layer.dataset.motionMood110=kind;return;}
  layer=document.createElement('div');layer.className='ambient110';layer.dataset.motionMood110=kind;
  layer.setAttribute('aria-hidden','true');phase(layer,'--mist-clock110',18500);
  // Two paint-only sprite fields, no canvas, external images, new RAF/setIntervals or layout work.
  phase(layer,'--particle-clock110',12000,3600);
  arena.appendChild(layer);
  const rain=arena.querySelector('.weather-layer');
  if(rain)phase(rain,'--rain-clock110',1050);
 }
 function accent(host){
  if(host.querySelector('.scene-glow110'))return;
  const light=document.createElement('span');light.className='scene-glow110';light.setAttribute('aria-hidden','true');
  host.classList.add('motion-scene110');
  phase(light,'--scene-clock110',14000,5000);host.appendChild(light);
 }
 function initialize(){
  // In headless DOM implementations decorative nodes may not be supported; gameplay remains intact.
  if(typeof document.createElement!=='function')return;
  const enabled=motionSettings();
  document.body.classList.toggle('motion-disabled110',!enabled);
  if(!enabled)return;
  for(const arena of document.querySelectorAll('.arena[data-arena-file20]'))if(typeof arena.appendChild==='function')ambient(arena);
  for(const hero of document.querySelectorAll(heroes))if(typeof hero.appendChild==='function')accent(hero);
  for(const item of document.querySelectorAll('.journey-mode68.auto i,.route-line68 .current')){
   if(!item.dataset.motionClock110){phase(item,'--ui-clock110',3200);item.dataset.motionClock110='1';}
  }
 }
 let lastView=null;
 const before=render;
 render=function(...args){
  const result=before.apply(this,args);
  try{
   initialize();
   const view=document.body.dataset.view||null,main=$('main');
   if(view&&lastView&&view!==lastView&&motionSettings()&&typeof main?.animate==='function'){
    // No fill or persistent transform: transition only when changing tabs, not for each turn.
    main.animate([{opacity:.89,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'cubic-bezier(.18,.65,.2,1)'});
   }
   lastView=view;
  }catch(_){/* Presentation must never interrupt the automatic journey. */}
  return result;
 };
 // Atlas and character/scene dialogs are opened without necessarily running render().
 // Observe only the persistent modal root, not the battle DOM. No per-frame callbacks.
 const modal=$('modal');
 if(typeof MutationObserver==='function'&&modal){
  let open=false;
  const observer=new MutationObserver(()=>{
   try{
    const visible=!modal.classList.contains('hidden');
    if(visible&&motionSettings()){
     for(const host of modal.querySelectorAll(heroes))if(typeof host.appendChild==='function')accent(host);
     const card=modal.querySelector('.card');
     if(!open&&card&&typeof card.animate==='function')card.animate([{opacity:.8,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,easing:'ease-out'});
    }
    open=visible;
   }catch(_){}
  });
  observer.observe(modal,{attributes:true,attributeFilter:['class'],childList:true});
 }
 window.PokemonLacosMotion110={refresh:initialize,mood};
 try{initialize();}catch(_){}
})();
