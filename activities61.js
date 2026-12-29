'use strict';
// Remove duplicate page titles; keep original activity controls, timing and save rules.
const tr61Base=training;training=function(){
 return tr61Base().replace(title('Central de Treinamento','Prepare a reserva para a próxima etapa.','ATIVIDADES'),'')
 .replace('<div class="activity-content49 training-content49">','<div class="activity-content49 training-content49 training61">');
};
const care61Base=daycarePage;daycarePage=function(){
 return care61Base().replace(title('Creche Pokémon','Recanto dos Laços · cuide, aproxime e descubra novos companheiros.','ATIVIDADES'),'')
 .replace('<div class="activity-content49 nursery-content49">','<div class="activity-content49 nursery-content49 nursery61">');
};
const center61Base=centerPage;centerPage=function(){
 return center61Base().replace('<div class="pagehead">','<div class="pagehead center-heading61">')
 .replace('<div class="card center-card">','<div class="card center-card center61">')
 .replace('<div class="center-scene">','<div class="center-scene"><span class="center-label61"><b>✚ Centro Pokémon</b><small>Posto de recuperação · Vale dos Ecos</small></span>');
};
const arena61Base=arena;arena=function(){
 // A trainer stands beside the companion between encounters (display only).
 const h=arena61Base();if(state.battle||!state.profile)return h;
 const p=state.profile,look=PROFILE_LOOKS.some(x=>x.id===p.look)?p.look:'classic';
 return h.replace('<div class="battle-ground enemy-ground">','<div class="trainer-field61" aria-hidden="true"><img src="'+profileImagePath62(look)+'" data-profile-image62="1" alt="" decoding="async"><span>'+esc(p.name)+'</span></div><div class="battle-ground enemy-ground">');
};
const settings61Base=settings;settings=function(){return settings61Base().replace(/Gameplay Híbrido 0\.60\.0[^<]*/,'Gameplay Híbrido 0.61.0 · atividades e Centro Pokémon.');};
if(state.team.length)render();
