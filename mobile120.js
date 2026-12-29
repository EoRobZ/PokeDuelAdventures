'use strict';
// Mobile navigation is a visual-only layer. Never change battle, timers, save or capture rules.
(function(){
 const mobileQuery120='(max-width: 900px), (max-height: 600px) and (max-width: 1200px) and (orientation: landscape)';
 const small=()=>typeof window.matchMedia==='function'?window.matchMedia(mobileQuery120).matches:(Number(window.innerWidth)||1024)<=900;
 const panel=()=>document.body?.dataset?.mobilePanel120||'';
 let opener=null;
 let details121=false;
 function simple121(){return small()&&!details121;}
 function syncHud121(){document.body.dataset.mobileHud121=simple121()?'simple':'detail';for(const b of document.querySelectorAll?.('[data-act="mobileHud121"]')||[]){b.setAttribute?.('aria-pressed',String(details121));const label=b.querySelector?.('span');if(label)label.textContent=details121?'Resumir':'Detalhes';}}
 function setPanel(kind,trigger=null,restore=true){
  if(!['menu','support'].includes(kind)||!small()||kind==='support'&&tab!=='adventure')kind='';
  const old=panel();if(kind&&trigger)opener=trigger;
  document.body.dataset.mobilePanel120=kind;
  for(const el of document.querySelectorAll?.('[data-act="mobileMenu120"]:not([data-id="close"]),[data-act="mobileSupport120"]:not([data-id="close"])')||[]){
   const open=el.dataset.act==='mobileMenu120'?kind==='menu':kind==='support';
   el.setAttribute?.('aria-expanded',String(open));
  }
  const nav=document.getElementById('mainNav120'),right=document.getElementById('right');
  if(small()){nav?.setAttribute?.('aria-hidden',String(kind!=='menu'));right?.setAttribute?.('aria-hidden',String(kind!=='support'));}
  else{nav?.removeAttribute?.('aria-hidden');right?.removeAttribute?.('aria-hidden');}
  if(kind==='support'&&kind!==old&&typeof hydrateAssets16==='function')hydrateAssets16();
  if(kind&&kind!==old){const close=document.querySelector?.((kind==='menu'?'#mainNav120':'#right')+' [data-id="close"]');close?.focus?.({preventScroll:true});}
  if(!kind&&old&&restore)opener?.focus?.({preventScroll:true});
  if(!kind)opener=null;
  return kind;
 }
 function sync(){
  syncHud121();  if((!small()&&panel())||(panel()==='support'&&tab!=='adventure'))setPanel('',null,false);
  const page=tab==='center'?'adventure':tab;
  let visible=false;
  for(const b of document.querySelectorAll?.('.mobile-tab120[data-tab]')||[]){
   const active=b.dataset.tab===page;
   b.classList.toggle('active',active);if(active){visible=true;b.setAttribute?.('aria-current','page');}else b.removeAttribute?.('aria-current');
  }
  const more=document.querySelector?.('.mobile-more120');more?.classList?.toggle?.('active',!visible);if(!visible)more?.setAttribute?.('aria-current','page');else more?.removeAttribute?.('aria-current');
  const count=document.getElementById('mobileDexCount120'),n=state?.dexNew?.length||0;
  if(count){count.textContent=n>99?'99+':String(n);count.hidden=!n;}
  // The right sidebar is rebuilt on battle turns, but its expanded state and close control stay coherent.
  const r=document.getElementById('right'),nav=document.getElementById('mainNav120');
  if(small()){r?.setAttribute?.('aria-hidden',String(panel()!=='support'));nav?.setAttribute?.('aria-hidden',String(panel()!=='menu'));}
  else {r?.removeAttribute?.('aria-hidden');nav?.removeAttribute?.('aria-hidden');}
 }
 const previousArena122=arena;
 arena=function(...args){
   const h=previousArena122.apply(this,args),b=state.battle,j=state.journey;
   if(!j||!Number.isInteger(j.progress)||!Number.isInteger(j.total)||b&&(!b.journeyNode||b.investigation91||b.storyFinal97||b.rematch103||b.tower100||b.expedition106))return h;
   const index=b&&Number.isInteger(b.journeyIndex)?b.journeyIndex:j.progress;
   if(index<0||index>=j.total)return h;
   return h.replace(/(<span class="arena-title">)(Treinador · )?Etapa\s+\d+(?=<(?:small|\/span)\b)/,(_,tag,prefix)=>tag+(prefix||'')+'Etapa '+(index+1));
 };
 const previousAdventure120=adventure;
 adventure=function(...args){
  let h=previousAdventure120.apply(this,args);
  const buttons='<div class="mobile-combat-actions120"><button type="button" data-act="mobileSupport120" aria-controls="right" aria-expanded="'+String(panel()==='support')+'">'+icon65('team',24)+'<span>Apoio</span></button><button type="button" data-act="mobileHud121" aria-pressed="'+String(details121)+'" aria-label="Alternar detalhes do combate">'+icon65('dex',20)+'<span>'+(details121?'Resumir':'Detalhes')+'</span></button></div>';
  // Collapse only duplicated explanatory text, never capture/recovery buttons or special alerts.
  const b=state.battle,ordinary=b&&b.journeyNode&&!b.paused&&!b.enemy?.shiny&&!b.storyFinal97&&!b.investigation91&&!b.events85&&!b.encounter85&&!b.expedition106&&!b.tower100&&!b.rematch103&&!state.captureRules16?.awaitingStock;
  if(ordinary)h=h.replace('<div class="auto-status">','<div class="auto-status mobile-repeat122">');
  return h.replace('<div class="battle-toolbar">','<div class="battle-toolbar">'+buttons).replace('<div class="journey-actions68">','<div class="journey-actions68"><button type="button" class="mobile-jump120" data-act="mobileArena120">Ver batalha</button>');
 };
 const previousRight120=rightPanel;
 rightPanel=function(...args){
  const h=previousRight120.apply(this,args);
  if(tab!=='adventure')return h;
  return '<div class="mobile-drawer-head120"><div><span>AVENTURA AO VIVO</span><b>Apoio da jornada</b></div><button type="button" data-act="mobileSupport120" data-id="close" aria-label="Fechar apoio">×</button></div>'+h;
 };
 const previousNavigate120=navigate77;
 navigate77=function(next){setPanel('',null,false);const result=previousNavigate120(next);try{sync()}catch(_){}return result;};
 const openTeamBefore120=openTeam63;openTeam63=function(...args){setPanel('',null,false);return openTeamBefore120.apply(this,args)};
 const openPowersBefore120=openPowers79;openPowers79=function(...args){setPanel('',null,false);return openPowersBefore120.apply(this,args)};
 const previousAction120=action;
 action=function(el){
  const a=el?.dataset?.act;
  if(a==='assetAuditStart120'){auditAssets16();return true;}
  if(a==='mobileMenu120'){return setPanel(el.dataset.id==='close'||panel()==='menu'?'':'menu',el);}
  if(a==='mobileSupport120'){return setPanel(el.dataset.id==='close'||panel()==='support'?'':'support',el);}
  if(a==='mobileHud121'){if(!small())return false;details121=!details121;syncHud121();try{window.PokemonLacosScale89?.observe?.()}catch(_){}return details121;}
  if(a==='mobileClose120'){return setPanel('');}
  if(a==='mobileArena120'){document.querySelector?.('.arena55')?.scrollIntoView?.({behavior:'instant',block:'start'});return true;}
  return previousAction120(el);
 };
 const previousRender120=render;
 render=function(...args){try{syncHud121()}catch(_){}const result=previousRender120.apply(this,args);try{sync()}catch(_){}return result;};
 // No game-loop callbacks are touched by these listeners. Keyboard and orientation are presentation only.
 document.addEventListener('keydown',e=>{
  const p=panel();if(!p||document.querySelector?.('#modal:not(.hidden)'))return;
  if(e.key==='Escape'){e.preventDefault?.();setPanel('');return;}
  if(e.key!=='Tab')return;
  const region=document.getElementById(p==='menu'?'mainNav120':'right');
  const focusables=[...(region?.querySelectorAll?.('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled)')||[])].filter(x=>x.getClientRects?.().length);
  if(!focusables.length)return;const first=focusables[0],last=focusables.at(-1);
  if(e.shiftKey&&document.activeElement===first){e.preventDefault?.();last.focus?.();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault?.();first.focus?.();}
 });
 window.addEventListener?.('resize',()=>{try{if(!small())setPanel('',null,false);sync();}catch(_){}});
 // Existing boot executed before this final layout layer; refresh once without rescheduling.
 window.PokemonLacosMobile120={panel,setPanel,small,sync,simple:simple121};
 if(state?.team?.length)try{render()}catch(_){}else try{sync()}catch(_){}
})();
