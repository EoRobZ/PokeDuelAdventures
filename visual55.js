'use strict';
// Layout layer only. No additional timers, state changes, or asset requests.
const adventure55Base=adventure;
adventure=function(){
 let h=adventure55Base();
 // Retain existing journey controls, arena nodes and order; minimize the introductory heading.
 h=h.replace('<div class="pagehead">','<div class="pagehead adventure-heading55">')
 .replace('Jornada automática</h1>','<span class="journey-kicker55">Aventura</span> Jornada automática</h1>')
 .replace('Prepare a equipe e acompanhe o percurso. Não é necessário iniciar batalhas manualmente.','O Chamado do Silêncio · Temporada 01')
 .replace('<div class="card stage-card">','<div class="card stage-card arena-card55">');
 return h;
};
const arena55Base=arena;arena=function(){
 const h=arena55Base(),b=state.battle;
 return h.replace(/<div class="arena ([^"]*)"/, '<div class="arena $1 arena55"')
 .replace('<div class="arena-top">','<div class="arena-top arena-top55">')
 .replace('<div class="battle-caption">','<div class="battle-caption battle-caption55">')
 .replace(/<div class="weather-layer"><\/div>/,'<div class="weather-layer"></div><span class="arena-corner55 tl" aria-hidden="true"></span><span class="arena-corner55 tr" aria-hidden="true"></span><span class="arena-corner55 bl" aria-hidden="true"></span><span class="arena-corner55 br" aria-hidden="true"></span>');
};
const right55Base=rightPanel;rightPanel=function(){
 let h=right55Base();if(tab!=='adventure')return h;
 h=h.replace('<div class="card compact party-panel">','<div class="card compact party-panel party-panel55">')
 .replace('<h2>Equipe atual</h2>','<h2>Meus companheiros</h2>')
 .replace('<h2>Suprimentos</h2>','<h2>Suprimentos</h2>')
 .replace('<h2>Adversários possíveis nesta etapa</h2>','<h2>Encontros da região</h2>')
 .replace('<h2>Diário de jornada</h2>','<h2>Minha jornada</h2>');
 return h;
};
const settings55Base=settings;settings=function(){return settings55Base().replace(/Gameplay Híbrido 0\.54\.0[^<]*/,'Gameplay Híbrido 0.55.0 · nova identidade da aventura.');};
// Keep the new icon and original unread count; only update when the count changes.
const dexBadgeMarkup55='<span class="nav-icon55" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 12h8M8 16h5"/></svg></span><span class="nav-text55">Pokédex</span>';
updateDexBadge16=function(){
 const button=document.querySelector('.navbtn[data-tab="dex"]');if(!button)return;
 const count=state?.dexNew?.length||0,shown=count>99?'99+':String(count);
 if(button.dataset.dexCount55!==String(count)||!button.querySelector?.('.nav-icon55')){button.innerHTML=dexBadgeMarkup55+(count?' <span class="dex-nav-badge16">'+shown+'</span>':'');button.dataset.dexCount55=String(count);}
 button.setAttribute('aria-label',count?'Pokédex, '+count+' novos registros':'Pokédex');
};
if(state.team.length)render();else updateDexBadge16();
