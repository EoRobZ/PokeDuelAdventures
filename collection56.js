'use strict';
// Visual collection refinements. Keep all action handlers and existing filter/pagination state.
const card56Base=monCard;monCard=function(p,inTeam){
 const h=card56Base(p,inTeam),accent=colors[DB[p.n].code[0]]||'#e3c389';
 return h.replace(/<div class="mon-card ([^"]*)"/,'<div class="mon-card $1 collection-card56" style="--mon-accent56:'+accent+'"');
};
const team56Base=team;team=function(){
 let h=team56Base();
 h=h.replace(title('Coleção Pokémon','Compare CP, IV e raridade, organize a equipe e venda exemplares comuns que não deseja manter.','COLEÇÃO'),'')
 .replace('<div class="team-content47">','<div class="team-content47 collection-content56">')
 .replace('<div class="card team-panel">','<div class="card team-panel active-team56">')
 .replace('<div class="card"><div class="cardhead"><h2>PC · Reserva</h2>','<div class="card reserve56"><div class="cardhead"><h2>PC · Reserva</h2>');
 return h;
};
const dex56Base=dex;dex=function(){
 return dex56Base().replace(title('Pokédex','Cada descoberta faz parte da sua jornada.','COLEÇÃO'),'')
 .replace('<div class="dex-content50">','<div class="dex-content50 dex-content56">');
};
const settings56Base=settings;settings=function(){return settings56Base().replace(/Gameplay Híbrido 0\.55\.0[^<]*/,'Gameplay Híbrido 0.56.0 · coleção e Pokédex renovadas.');};
if(state.team.length)render();
