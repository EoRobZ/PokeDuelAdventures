'use strict';
// Gallery is presentation-only; detailed mode retains all original actions.
// Reserve cards in gallery keep quick portrait/details and transfer actions visible.
let pcGallery59=true;
function gallerySwitch59(){return '<section class="pc-view59" aria-label="Modo de visualização da reserva"><div><b>Exibição do PC</b><small>Galeria para localizar Pokémon rapidamente. Fichas para gerenciar todos os atributos.</small></div><div class="pc-viewbuttons59"><button data-act="pcGallery59" data-id="gallery" aria-pressed="'+pcGallery59+'">▦ Galeria</button><button data-act="pcGallery59" data-id="detail" aria-pressed="'+!pcGallery59+'">☷ Fichas</button></div></section>';}
const team59Base=team;team=function(){return team59Base().replace('<div class="card reserve56">','<div class="card reserve56 '+(pcGallery59?'gallery59':'details59')+'">'+gallerySwitch59());};
const card59Base=monCard;monCard=function(p,inTeam){
 let h=card59Base(p,inTeam);if(inTeam)return h;
 const stateText=state.training?.uid===p.uid?'Treinando':nurseryHas(p.uid)?'Na creche':state.favorites.includes(p.uid)?'Favorito':state.locked24.includes(p.uid)?'Protegido':'';
 return h.replace('<div class="mon-quality">','<div class="gallery-meta59"><b>CP '+cp13(p)+'</b><span>IV '+ivPercent13(p)+'%</span>'+(stateText?'<small>'+stateText+'</small>':'')+'</div><div class="mon-quality">');
};
const act59Base=action;action=function(el){if(el.dataset.act==='pcGallery59'){if(['gallery','detail'].includes(el.dataset.id)){pcGallery59=el.dataset.id==='gallery';render();}return;}return act59Base(el);};
const settings59Base=settings;settings=function(){return settings59Base().replace(/Gameplay Híbrido 0\.58\.0[^<]*/,'Gameplay Híbrido 0.59.0 · galeria de companheiros.');};
if(state.team.length)render();
