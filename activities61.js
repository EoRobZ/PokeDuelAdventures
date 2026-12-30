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
// The previous field portrait appeared only while state.battle was null. At the
// automatic encounter cadence this was a brief, repeated flash. Human opponents
// already have the persistent VS strip, and the selected trainer remains in
// the header. Do not inject a portrait into the combat field during idle gaps.
const settings61Base=settings;settings=function(){return settings61Base().replace(/Gameplay Híbrido 0\.60\.0[^<]*/,'Gameplay Híbrido 0.61.0 · atividades e Centro Pokémon.');};
if(state.team.length)render();
